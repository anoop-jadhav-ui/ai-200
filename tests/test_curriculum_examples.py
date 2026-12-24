import ast
from contextlib import contextmanager
import json
from pathlib import Path
import re
import sqlite3
import subprocess
import sys
import tempfile
import unittest


ROOT = Path(__file__).resolve().parents[1]
SOURCE = (ROOT / "03-lab-workbook.md").read_text(encoding="utf-8")
FILES = dict(re.findall(
    r"\*\*Complete file: `([^`]+)`\*\*[^\n]*\n\n```python\n(.*?)```",
    SOURCE, re.S,
))


def load_definitions(filename, names, namespace=None):
    tree = ast.parse(FILES[filename], filename)
    selected = [
        node for node in tree.body
        if isinstance(node, (ast.FunctionDef, ast.ClassDef))
        and node.name in names
    ]
    scope = dict(namespace or {})
    exec(compile(ast.Module(body=selected, type_ignores=[]), filename, "exec"), scope)
    return scope


class SqlHarness:
    """Execute the examples' portable DML locally, not a PostgreSQL emulator."""

    def __init__(self, path=":memory:", fail_on=None):
        self.raw = sqlite3.connect(path, isolation_level=None)
        self.fail_on = fail_on

    def execute(self, query, values=()):
        if self.fail_on and self.fail_on in query:
            raise RuntimeError("Injected database write failure")
        return self.raw.execute(query.replace("%s", "?"), values)

    @contextmanager
    def transaction(self):
        self.raw.execute("BEGIN IMMEDIATE")
        try:
            yield
        except BaseException:
            self.raw.rollback()
            raise
        else:
            self.raw.commit()


class Journal:
    def __init__(self):
        self.records = {}

    def save(self, name, body):
        if name in self.records and self.records[name] != body:
            raise ValueError("Journal mismatch")
        self.records[name] = body

    def remove(self, name):
        self.records.pop(name, None)


class CurriculumExamplesTests(unittest.TestCase):
    def test_required_implementations_are_collapsed_within_their_labs(self):
        assignments = {1: [9, 13], 2: [1], 4: [2, 11], 6: [6], 7: [7, 8],
                       8: [3, 12], 9: [4, 14], 10: [5], 11: [10]}
        for lab, implementations in assignments.items():
            section = re.search(rf"^## L{lab} - .*?(?=^## |\Z)", SOURCE, re.M | re.S)
            self.assertIsNotNone(section, lab)
            for number in implementations:
                self.assertRegex(section[0], rf"<details>\s*<summary>Implementation W{number}:")
        html = (ROOT / ".build" / "pages" / "03-lab-workbook-full.html").read_text(encoding="utf-8")
        self.assertIn('window.addEventListener("hashchange", () => reveal(location.hash))', html)

    def setUp(self):
        self.worker = load_definitions(
            "worker.py", {"InvalidOperation", "parse_operation", "apply_operation"},
            {"json": json},
        )
        self.projection = {}
        exec(compile(FILES["projection.py"], "projection.py", "exec"), self.projection)
        self.rotation = {}
        exec(compile(FILES["rotation.py"], "rotation.py", "exec"), self.rotation)
        self.db = SqlHarness()
        self.addCleanup(self.db.raw.close)
        self.db.raw.executescript("""
            CREATE TABLE study_operations (
                operation_id TEXT PRIMARY KEY, document_id TEXT NOT NULL);
            CREATE TABLE study_effects (
                document_id TEXT PRIMARY KEY, applied_count INTEGER NOT NULL);
            CREATE TABLE study_projection (
                tenant_id TEXT, document_id TEXT, version INTEGER,
                content TEXT, deleted BOOLEAN,
                PRIMARY KEY (tenant_id, document_id));
        """)

    def test_complete_files_compile(self):
        for name, content in FILES.items():
            with self.subTest(file=name):
                compile(content, name, "exec")

    def test_worker_replay_and_conflicting_reuse(self):
        apply = self.worker["apply_operation"]
        self.assertTrue(apply(self.db, "op-1", "doc-1"))
        self.assertFalse(apply(self.db, "op-1", "doc-1"))
        self.assertTrue(apply(self.db, "op-2", "doc-1"))
        with self.assertRaises(self.worker["InvalidOperation"]):
            apply(self.db, "op-1", "doc-2")
        self.assertEqual(self.db.execute("SELECT * FROM study_effects").fetchall(),
                         [("doc-1", 2)])

    def test_worker_rolls_back_claim_when_effect_fails(self):
        self.db.fail_on = "INSERT INTO study_effects"
        with self.assertRaisesRegex(RuntimeError, "Injected"):
            self.worker["apply_operation"](self.db, "op-1", "doc-1")
        self.assertEqual(self.db.execute("SELECT * FROM study_operations").fetchall(), [])
        self.db.fail_on = None
        self.assertTrue(self.worker["apply_operation"](self.db, "op-1", "doc-1"))

    def test_worker_committed_claim_survives_a_new_connection(self):
        with tempfile.TemporaryDirectory() as temporary:
            path = Path(temporary) / "worker.sqlite"
            for attempt in range(2):
                db = SqlHarness(path)
                try:
                    if attempt == 0:
                        db.raw.executescript("""
                            CREATE TABLE study_operations
                                (operation_id TEXT PRIMARY KEY, document_id TEXT NOT NULL);
                            CREATE TABLE study_effects
                                (document_id TEXT PRIMARY KEY, applied_count INTEGER NOT NULL);
                        """)
                    self.assertEqual(self.worker["apply_operation"](db, "op", "doc"),
                                     attempt == 0)
                    self.assertEqual(db.execute(
                        "SELECT applied_count FROM study_effects"
                    ).fetchone()[0], 1)
                finally:
                    db.raw.close()

    def test_worker_rejects_malformed_or_ambiguous_identifiers(self):
        for raw in (b"{", b"[]", b'{"operation_id":true,"document_id":"d"}',
                    b'{"operation_id":"x","document_id":""}', b"\xff"):
            with self.subTest(raw=raw), self.assertRaises(self.worker["InvalidOperation"]):
                self.worker["parse_operation"](raw)
        self.assertEqual(self.worker["parse_operation"](
            b'{"operation_id":"op","document_id":"doc"}'), ("op", "doc"))

    def test_projection_replay_stale_version_tombstone_and_tenant_scope(self):
        project = self.projection["project"]
        row = {"tenantId": "a", "id": "1", "version": 2, "text": "new"}
        project(self.db, [row, row])
        project(self.db, [dict(row, version=1, text="stale")])
        project(self.db, [dict(row, version=3, deleted=True)])
        project(self.db, [row, dict(row, tenantId="b", text="other tenant")])
        self.assertEqual(self.db.execute(
            "SELECT tenant_id,version,content,deleted FROM study_projection ORDER BY tenant_id"
        ).fetchall(), [("a", 3, "", 1), ("b", 2, "other tenant", 0)])

    def test_equal_version_content_conflict_rolls_back_entire_batch(self):
        project = self.projection["project"]
        row = {"tenantId": "a", "id": "1", "version": 2, "text": "new"}
        project(self.db, [row])
        with self.assertRaisesRegex(ValueError, "reused"):
            project(self.db, [dict(row, id="2"), dict(row, text="conflict")])
        self.assertEqual(self.db.execute("SELECT document_id FROM study_projection").fetchall(),
                         [("1",)])
        with self.assertRaises(ValueError):
            project(self.db, [dict(row, version=True)])

    def test_failed_projection_leaves_journal_for_recovery(self):
        handle = self.projection["handle_batch"]
        journal = Journal()
        rows = [{"tenantId": "a", "id": "1", "version": 1, "text": "one"}]
        self.db.fail_on = "INSERT INTO study_projection"
        with self.assertRaises(RuntimeError):
            handle(rows, journal, lambda batch: self.projection["project"](self.db, batch))
        self.assertEqual(len(journal.records), 1)
        self.assertEqual(self.db.execute("SELECT * FROM study_projection").fetchall(), [])
        self.db.fail_on = None
        for name, body in list(journal.records.items()):
            self.projection["project"](self.db, json.loads(body))
            journal.remove(name)
        handle(rows, journal, lambda batch: self.projection["project"](self.db, batch))
        self.assertEqual(journal.records, {})
        self.assertEqual(self.db.execute("SELECT count(*) FROM study_projection").fetchone()[0], 1)

    def test_journal_failure_does_not_apply_unrecorded_work(self):
        class FailedJournal(Journal):
            def save(self, name, body):
                raise OSError("Journal unavailable")

        calls = []
        with self.assertRaises(OSError):
            self.projection["handle_batch"]([{"id": "1"}], FailedJournal(), calls.append)
        self.assertEqual(calls, [])

    def test_rotation_resumes_after_each_durable_stage_without_early_retirement(self):
        rotation = self.rotation
        with tempfile.TemporaryDirectory() as temporary:
            path = Path(temporary) / "rotation.sqlite"
            for stage in range(1, 5):
                with rotation["database"](path) as connection:
                    if stage == 1:
                        rotation["initialize"](connection)
                    with self.assertRaisesRegex(RuntimeError, "Injected crash"):
                        rotation["advance"](connection, fail_after=stage)
                    self.assertTrue(rotation["authenticated"](connection, "api"))
                    self.assertTrue(rotation["authenticated"](connection, "worker"))
            with rotation["database"](path) as connection:
                self.assertEqual(rotation["advance"](connection), 4)
                self.assertEqual(connection.execute("SELECT token FROM backing").fetchall(),
                                 [("synthetic-new",)])

    def test_rotation_blocks_retirement_when_consumers_have_not_refreshed(self):
        rotation = self.rotation
        with rotation["database"](":memory:") as connection:
            rotation["initialize"](connection)
            with self.assertRaisesRegex(RuntimeError, "refresh"):
                rotation["advance"](connection, refresh=False)
            self.assertEqual(connection.execute("SELECT COUNT(*) FROM backing").fetchone()[0], 2)
            self.assertTrue(rotation["authenticated"](connection, "api"))
            rotation["advance"](connection, fail_after=None)
            self.assertEqual(connection.execute("SELECT COUNT(*) FROM backing").fetchone()[0], 1)

    def test_rotation_complete_file_cli_recovers_without_reinitializing(self):
        with tempfile.TemporaryDirectory() as temporary:
            script = Path(temporary) / "rotation.py"
            script.write_text(FILES["rotation.py"], encoding="utf-8")
            database = str(Path(temporary) / "cli.sqlite")

            def invoke(*arguments):
                return subprocess.run(
                    [sys.executable, "-B", str(script), database, *arguments],
                    capture_output=True, text=True, timeout=10,
                )

            failed = invoke("--fail-after", "1")
            self.assertNotEqual(failed.returncode, 0)
            self.assertIn("Injected crash", failed.stderr)
            blocked = invoke("--no-refresh")
            self.assertNotEqual(blocked.returncode, 0)
            self.assertIn("refresh has not completed", blocked.stderr)
            for _ in range(2):
                success = invoke()
                self.assertEqual(success.returncode, 0, success.stderr)
                self.assertEqual(success.stdout.strip(), "stage 4 api True worker True")
            with self.rotation["database"](database) as connection:
                self.assertEqual(connection.execute("SELECT token FROM backing").fetchall(),
                                 [("synthetic-new",)])


if __name__ == "__main__":
    unittest.main()
