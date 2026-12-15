"""Focused regressions for the Python teaching audit, without cloud dependencies."""

import io
import json
import os
from pathlib import Path
import re
import sys
from types import ModuleType
import unittest
from unittest.mock import patch


ROOT = Path(__file__).resolve().parents[1]
GUIDE = (ROOT / "02-study-guide.md").read_text(encoding="utf-8")
FILES = dict(re.findall(
    r"\*\*Complete file: `([^`]+)`\*\*[^\n]*\n\n```python\n(.*?)```",
    GUIDE, re.S,
))


def load_example(name, code):
    module = ModuleType(name)
    exec(compile(code, f"guide-{name}", "exec"), module.__dict__)
    return module


class PythonTeachingRegressions(unittest.TestCase):
    def test_explicit_invalid_endpoint_ports_fail_during_configuration(self):
        client = load_example("foundation_client", FILES["foundation_client.py"])
        for authority in (
            "127.0.0.1:0", "127.0.0.1:", "127.0.0.1:words",
            "127.0.0.1:65536", "[::1]:0", "[::1]:",
        ):
            with self.subTest(authority=authority), patch.dict(
                os.environ, {"STUDY_API_ENDPOINT": "http://" + authority}
            ), self.assertRaises(ValueError):
                client.endpoint_from_environment()
        for endpoint in (
            "http://127.0.0.1:8765", "http://[::1]:8765",
            "https://example.test", "https://example.test:443/",
        ):
            with self.subTest(endpoint=endpoint), patch.dict(
                os.environ, {"STUDY_API_ENDPOINT": endpoint}
            ):
                self.assertEqual(client.endpoint_from_environment(), endpoint.rstrip("/"))

    def test_new_learner_contract_tests_pass_without_network_or_sleep(self):
        client = load_example("foundation_client", FILES["foundation_client.py"])
        with patch.dict(sys.modules, {"foundation_client": client}):
            retry = load_example("safe_get", FILES["safe_get.py"])
            section = GUIDE.split("#### P16. ", 1)[1].split(
                "### Relational and container basics", 1
            )[0]
            tests = re.findall(r"```python\n(.*?)```", section, re.S)[0]
            with patch.dict(sys.modules, {"safe_get": retry}):
                learner_tests = load_example("test_foundation_contract", tests)
                suite = unittest.defaultTestLoader.loadTestsFromModule(learner_tests)
                output = io.StringIO()
                with patch.object(client, "urlopen", side_effect=AssertionError("Unexpected network")), \
                        patch.object(retry.time, "sleep", side_effect=AssertionError("Unexpected retry")):
                    result = unittest.TextTestRunner(stream=output).run(suite)
                self.assertTrue(result.wasSuccessful(), output.getvalue())

    def test_curated_highlights_match_unique_primary_prose_not_code(self):
        from html.parser import HTMLParser

        class Prose(HTMLParser):
            def __init__(self):
                super().__init__(convert_charrefs=True)
                self.parts = []
                self.skipping = 0

            def handle_starttag(self, tag, attrs):
                if tag in {"pre", "h1", "h2", "h3", "h4", "h5", "h6"}:
                    self.skipping += 1
                if tag in {"p", "li", "td"}:
                    self.parts.append(" ")

            def handle_endtag(self, tag):
                if tag in {"pre", "h1", "h2", "h3", "h4", "h5", "h6"}:
                    self.skipping -= 1
                if tag in {"p", "li", "td"}:
                    self.parts.append(" ")

            def handle_data(self, data):
                if not self.skipping:
                    self.parts.append(data)

        for filename in ("python-core.json", "python-api.json"):
            manifest = json.loads((ROOT / "assets" / "source-lessons" / filename).read_text(encoding="utf-8"))
            for lesson in manifest["lessons"]:
                count = 0
                prose_chars = 0
                highlighted_chars = 0
                for source in lesson["sources"]:
                    parser = Prose()
                    parser.feed((ROOT / source["path"]).read_text(encoding="utf-8"))
                    prose = " ".join("".join(parser.parts).split())
                    prose_chars += len(prose)
                    for excerpt in source.get("highlights", []):
                        with self.subTest(lesson=lesson["lesson"], excerpt=excerpt):
                            self.assertEqual(prose.count(excerpt), 1)
                            self.assertLessEqual(len(excerpt.split()), 50)
                        highlighted_chars += len(excerpt)
                        count += 1
                with self.subTest(lesson=lesson["lesson"]):
                    self.assertGreaterEqual(count, 1)
                    self.assertLessEqual(highlighted_chars, prose_chars / 4)


if __name__ == "__main__":
    unittest.main()
