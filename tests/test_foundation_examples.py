import ast
import asyncio
from contextlib import closing, redirect_stdout
from datetime import datetime, timedelta, timezone
from email.message import Message
from email.utils import format_datetime
import importlib.util
import io
import json
import os
from pathlib import Path
import re
import socket
import subprocess
import sys
import tempfile
import time
import unittest
from unittest.mock import patch
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parents[1]
GUIDE = (ROOT / "assets" / "lesson-notes.md").read_text(encoding="utf-8")
FILES = dict(re.findall(
    r"\*\*Complete file: `([^`]+)`\*\*[^\n]*\n\n```python\n(.*?)```",
    GUIDE, re.S,
))


def load_module(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def lesson_code(number):
    section = GUIDE.split(f"#### P{number}. ", 1)[1].split("\n#### ", 1)[0]
    return re.findall(r"```python\n(.*?)```", section, re.S)[0]


class FoundationExamples(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory(prefix="ai200-foundation-")
        cls.addClassCleanup(cls.temp.cleanup)
        cls.folder = Path(cls.temp.name)
        for name, code in FILES.items():
            (cls.folder / name).write_text(code, encoding="utf-8")
        cls.client = load_module("foundation_client", cls.folder / "foundation_client.py")
        with patch.dict(sys.modules, {"foundation_client": cls.client}):
            cls.retry = load_module("safe_get", cls.folder / "safe_get.py")
        with closing(socket.socket()) as sock:
            sock.bind(("127.0.0.1", 0))
            port = sock.getsockname()[1]
        cls.endpoint = f"http://127.0.0.1:{port}"
        cls.environment = dict(os.environ, STUDY_API_PORT=str(port), STUDY_API_ENDPOINT=cls.endpoint)
        cls.process = subprocess.Popen(
            [sys.executable, str(cls.folder / "foundation_api.py")],
            cwd=cls.folder, env=cls.environment,
            stdout=subprocess.DEVNULL, stderr=subprocess.PIPE,
        )
        cls.addClassCleanup(cls.stop_server)
        deadline = time.monotonic() + 8
        while True:
            try:
                cls.client.request_json(cls.endpoint, "/health")
                break
            except URLError:
                if cls.process.poll() is not None or time.monotonic() >= deadline:
                    raise RuntimeError("The documented foundation server did not start")
                time.sleep(0.03)

    @classmethod
    def stop_server(cls):
        if cls.process.poll() is None:
            cls.process.terminate()
        cls.process.communicate(timeout=5)

    def run_snippet(self, number, code=None):
        output = io.StringIO()
        namespace = {"__name__": "__main__"}
        with redirect_stdout(output):
            exec(compile(code or lesson_code(number), f"guide-P{number}", "exec"), namespace)
        return output.getvalue().strip(), namespace

    def test_complete_files_and_all_python_fences_parse(self):
        self.assertEqual(set(FILES), {"foundation_api.py", "foundation_client.py", "safe_get.py"})
        for index, code in enumerate(re.findall(r"```python\n(.*?)```", GUIDE, re.S)):
            with self.subTest(block=index):
                ast.parse(code)

    def test_teaching_outputs(self):
        cases = {
            2: "d1\nNone\nnot supplied\n['d1']\n1: d1\n2: d2",
            3: "['d1']\n['d1', 'd2']",
            4: "True\n4 5",
            6: "5",
            8: "created\nfetch starts\nd1\n['d2']\n[]",
            9: "['A', 'B', 'C']\nPeak in flight: 2 (limit 2)",
            14: "[('d1',)]",
        }
        for number, expected in cases.items():
            with self.subTest(lesson=number):
                self.assertEqual(self.run_snippet(number)[0], expected)
        injected = lesson_code(14).replace(
            'tenant = "tenant-a"', 'tenant = "tenant-a\' OR 1=1 --"'
        )
        self.assertEqual(self.run_snippet(14, injected)[0], "[]")

    def test_async_example_observes_changed_concurrency_limits(self):
        namespace = {"__name__": "foundation_async_example"}
        exec(compile(lesson_code(9), "guide-P9", "exec"), namespace)
        for limit in (1, 3):
            with self.subTest(limit=limit):
                output = io.StringIO()
                with redirect_stdout(output):
                    asyncio.run(namespace["main"](limit=limit))
                self.assertEqual(
                    output.getvalue().strip(),
                    f"['A', 'B', 'C']\nPeak in flight: {limit} (limit {limit})",
                )

    def test_documented_contract_tests_run_without_network_or_real_sleep(self):
        namespace = {"__name__": "foundation_contract_checkpoint"}
        with patch.dict(sys.modules, {"foundation_client": self.client, "safe_get": self.retry}):
            exec(compile(lesson_code(16), "guide-P16", "exec"), namespace)
            suite = unittest.defaultTestLoader.loadTestsFromTestCase(namespace["FoundationContractTests"])
            result = unittest.TestResult()
            with patch.object(self.client, "urlopen", side_effect=AssertionError("Unexpected network call")), \
                    patch.object(self.retry.time, "sleep", side_effect=AssertionError("Unexpected real wait")):
                suite.run(result)
        self.assertEqual(result.errors, [])
        self.assertEqual(result.failures, [])

    def test_relational_walkthrough_matches_its_results_and_tenant_boundary(self):
        section = GUIDE.split("### Relational and container basics\n", 1)[1].split("\n## ", 1)[0]
        code = re.findall(r"```python\n(.*?)```", section, re.S)[0]
        cases = [
            ("tenant-a", "[('Safety guide', 'Design team'), ('Introduction', 'Design team')]"),
            ("tenant-b", "[('Private notes', 'Other team')]"),
            ("tenant-a' OR 1=1 --", "[]"),
        ]
        for tenant, expected in cases:
            with self.subTest(tenant=tenant):
                variant = code.replace('("tenant-a",)', f"({tenant!r},)")
                self.assertEqual(self.run_snippet("SQL", variant)[0], expected)

    def test_resource_example_cleans_up_its_own_file(self):
        previous = Path.cwd()
        try:
            os.chdir(self.folder)
            self.assertEqual(self.run_snippet(7)[0], "True")
            self.assertFalse((self.folder / "study-note.txt").exists())
            note = self.folder / "study-note.txt"
            note.write_text("keep existing content", encoding="utf-8")
            with self.assertRaises(FileExistsError):
                self.run_snippet(7)
            self.assertEqual(note.read_text(encoding="utf-8"), "keep existing content")
            note.unlink()
        finally:
            os.chdir(previous)

    def test_configuration_rejects_missing_blank_and_invalid_values(self):
        with patch.dict(os.environ, {"SERVICE_ENDPOINT": self.endpoint, "TOP_K": "5"}, clear=True):
            _, namespace = self.run_snippet(5)
            self.assertEqual(namespace["top_k"], 5)
        cases = [
            ({}, KeyError),
            ({"SERVICE_ENDPOINT": " "}, ValueError),
            ({"SERVICE_ENDPOINT": self.endpoint, "TOP_K": "many"}, ValueError),
            ({"SERVICE_ENDPOINT": self.endpoint, "TOP_K": "0"}, ValueError),
            ({"SERVICE_ENDPOINT": self.endpoint, "TOP_K": "101"}, ValueError),
        ]
        for values, expected in cases:
            with self.subTest(values=values), patch.dict(os.environ, values, clear=True):
                with self.assertRaises(expected):
                    self.run_snippet(5)

    def test_client_main_matches_documented_output(self):
        completed = subprocess.run(
            [sys.executable, str(self.folder / "foundation_client.py")],
            cwd=self.folder, env=self.environment, capture_output=True, text=True, timeout=8,
        )
        self.assertEqual(completed.returncode, 0, completed.stderr)
        self.assertEqual(completed.stdout.strip(), "{'status': 'ok'}\n['d1', 'd2', 'd3']\n{'echo': 'study'}")

    def test_required_client_configuration_and_unsafe_endpoint_fail(self):
        with patch.dict(os.environ, {}, clear=True), self.assertRaises(KeyError):
            self.client.endpoint_from_environment()
        for endpoint in ["", "http://example.test", "https://user:pass@example.test", self.endpoint + "/health"]:
            with self.subTest(endpoint=endpoint), patch.dict(os.environ, {"STUDY_API_ENDPOINT": endpoint}):
                with self.assertRaises(ValueError):
                    self.client.endpoint_from_environment()
        environment = dict(self.environment)
        environment.pop("STUDY_API_ENDPOINT")
        completed = subprocess.run(
            [sys.executable, str(self.folder / "foundation_client.py")],
            env=environment, capture_output=True, text=True, timeout=5,
        )
        self.assertNotEqual(completed.returncode, 0)
        self.assertIn("STUDY_API_ENDPOINT is required", completed.stdout)

    def test_bad_requests_statuses_and_error_response_cleanup(self):
        cases = [
            ("/missing", None, 404),
            ("/echo", {"text": 123}, 400),
            ("/echo", {"text": ""}, 400),
            ("/echo", {"text": "study", "unexpected": True}, 400),
            ("/echo", {"text": "x" * 5000}, 413),
            ("/unavailable", None, 503),
        ]
        for path, payload, expected in cases:
            with self.subTest(path=path, expected=expected):
                with self.assertRaises(HTTPError) as raised:
                    self.client.request_json(self.endpoint, path, payload=payload)
                with raised.exception as error:
                    self.assertEqual(error.code, expected)
                    self.assertTrue(error.headers["X-Request-ID"].startswith("study-"))
        with self.assertRaises(json.JSONDecodeError):
            self.client.request_json(self.endpoint, "/bad-json")
        request = Request(self.endpoint + "/echo", data=b"text=study", method="POST")
        with self.assertRaises(HTTPError) as raised:
            urlopen(request, timeout=3)
        with raised.exception as error:
            self.assertEqual(error.code, 415)

    def test_pagination_empty_page_validation_loop_and_bound(self):
        self.assertEqual([item["id"] for item in self.client.iter_documents(self.endpoint)], ["d1", "d2", "d3"])
        pages = [{"items": [], "next_cursor": "next"}, {"items": [{"id": "d4"}], "next_cursor": None}]
        with patch.object(self.client, "request_json", side_effect=pages):
            self.assertEqual(list(self.client.iter_documents(self.endpoint)), [{"id": "d4"}])
        invalid = [
            {"items": "wrong", "next_cursor": None},
            {"items": []},
            {"items": [], "next_cursor": 7},
            {"items": [], "next_cursor": ""},
            {"items": [{"id": 7}], "next_cursor": None},
        ]
        for page in invalid:
            with self.subTest(page=page), patch.object(self.client, "request_json", return_value=page):
                with self.assertRaises(ValueError):
                    list(self.client.iter_documents(self.endpoint))
        with patch.object(self.client, "request_json", return_value={"items": [], "next_cursor": "same"}):
            with self.assertRaisesRegex(RuntimeError, "repeated"):
                list(self.client.iter_documents(self.endpoint))
        pages = [{"items": [], "next_cursor": str(index)} for index in range(20)]
        with patch.object(self.client, "request_json", side_effect=pages):
            with self.assertRaisesRegex(RuntimeError, "20 pages"):
                list(self.client.iter_documents(self.endpoint))

    def test_response_type_shape_and_size_are_validated(self):
        for body, content_type in [
            (b"[]", "application/json"),
            (b"<html>not JSON</html>", "text/html"),
            (json.dumps({"padding": "x" * 65536}).encode(), "application/json"),
        ]:
            response = io.BytesIO(body)
            response.headers = Message()
            response.headers["Content-Type"] = content_type
            with self.subTest(content_type=content_type, size=len(body)):
                with patch.object(self.client, "urlopen", return_value=response):
                    with self.assertRaises(ValueError):
                        self.client.request_json(self.endpoint, "/health")
                self.assertTrue(response.closed)

    def test_retry_recovers_once_and_exhausts_three_attempts(self):
        with patch.object(self.retry, "time") as clock:
            with patch.object(self.retry, "request_json", wraps=self.client.request_json) as calls:
                with self.assertLogs("safe_get", level="WARNING"):
                    self.assertEqual(self.retry.get_json_with_retry(self.endpoint, "/throttle-once"), {"status": "recovered"})
                self.assertEqual(calls.call_count, 2)
                clock.sleep.assert_called_once_with(0.0)
            clock.sleep.reset_mock()
            with patch.object(self.retry, "request_json", wraps=self.client.request_json) as calls:
                with self.assertLogs("safe_get", level="WARNING"):
                    with self.assertRaises(HTTPError) as raised:
                        self.retry.get_json_with_retry(self.endpoint, "/unavailable")
                self.assertEqual(raised.exception.code, 503)
                self.assertTrue(raised.exception.closed)
                self.assertEqual(calls.call_count, 3)
                self.assertEqual(clock.sleep.call_count, 2)

    def test_permanent_parsing_and_transport_errors_do_not_retry(self):
        for path, expected in [("/missing", HTTPError), ("/bad-json", json.JSONDecodeError)]:
            with self.subTest(path=path), patch.object(
                self.retry, "request_json", wraps=self.client.request_json
            ) as calls, patch.object(self.retry.time, "sleep") as sleep:
                with self.assertRaises(expected) as raised:
                    self.retry.get_json_with_retry(self.endpoint, path)
                if isinstance(raised.exception, HTTPError):
                    self.assertTrue(raised.exception.closed)
                self.assertEqual(calls.call_count, 1)
                sleep.assert_not_called()
        with patch.object(self.retry, "request_json", side_effect=URLError("study transport error")) as calls:
            with self.assertRaises(URLError):
                self.retry.get_json_with_retry(self.endpoint, "/health")
            self.assertEqual(calls.call_count, 1)

    def test_retry_after_seconds_dates_invalid_and_budget(self):
        self.assertEqual(self.retry.retry_delay("0", 0), 0.0)
        self.assertEqual(self.retry.retry_delay("3", 0), 3.0)
        past = format_datetime(datetime.now(timezone.utc) - timedelta(seconds=30), usegmt=True)
        self.assertEqual(self.retry.retry_delay(past, 0), 0.0)
        future = format_datetime(datetime.now(timezone.utc) + timedelta(seconds=2), usegmt=True)
        self.assertGreaterEqual(self.retry.retry_delay(future, 0), 0.0)
        self.assertLessEqual(self.retry.retry_delay(future, 0), 2.0)
        with self.assertRaises(TimeoutError):
            self.retry.retry_delay("30", 0)
        with self.assertRaises(ValueError):
            self.retry.retry_delay("not a date", 0)
        with patch.object(self.retry.random, "uniform", return_value=0.1) as jitter:
            self.assertEqual(self.retry.retry_delay(None, 1), 0.1)
            jitter.assert_called_once_with(0.0, 0.5)

    def test_invalid_server_port_fails_at_startup(self):
        completed = subprocess.run(
            [sys.executable, str(self.folder / "foundation_api.py")],
            env=dict(self.environment, STUDY_API_PORT="0"),
            capture_output=True, text=True, timeout=5,
        )
        self.assertNotEqual(completed.returncode, 0)
        self.assertIn("STUDY_API_PORT must be between 1 and 65535", completed.stderr)


if __name__ == "__main__":
    unittest.main()
