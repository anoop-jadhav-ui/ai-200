import re
import unittest
from pathlib import Path
from xml.etree import ElementTree

from scripts import study_visuals


ROOT = Path(__file__).resolve().parents[1]
SVG_NS = {"svg": "http://www.w3.org/2000/svg"}
DIAGRAM = re.compile(r"!\[[^\n]+\]\((assets/diagrams/[^\n]+\.svg)\)")


class VisualTeachingTests(unittest.TestCase):
    def assert_section_visuals(self, filename, heading_pattern, leaves_only=False):
        source = (ROOT / filename).read_text(encoding="utf-8")
        headings = list(re.finditer(r"^(#{2,4}) (.+)$", source, re.MULTILINE))
        checked = []
        for index, heading in enumerate(headings):
            if not re.match(heading_pattern, heading[2]):
                continue
            level = len(heading[1])
            if leaves_only and index + 1 < len(headings) and len(headings[index + 1][1]) > level:
                continue
            end = next(
                (other.start() for other in headings[index + 1:] if len(other[1]) <= level),
                len(source),
            )
            match = DIAGRAM.search(source, heading.end(), end)
            self.assertIsNotNone(match, f"{filename}: no visual for {heading[2]}")
            self.assertTrue((ROOT / match[1]).is_file(), match[1])
            checked.append(heading[2])
        self.assertTrue(checked, filename)
        return checked

    def test_every_leaf_teaching_section_has_a_visual(self):
        checked = self.assert_section_visuals(
            "02-study-guide.md", r"(?![0-4]\. )", leaves_only=True
        )
        self.assertEqual(len(checked), 44)

    def test_every_foundation_lesson_has_a_visual_near_its_start(self):
        source = (ROOT / "02-study-guide.md").read_text(encoding="utf-8")
        lessons = list(re.finditer(r"^#### P(\d+)\. .+$", source, re.MULTILINE))
        self.assertEqual([int(lesson[1]) for lesson in lessons], list(range(1, 17)))
        for lesson in lessons:
            following = source[lesson.end():].lstrip()
            self.assertTrue(following.startswith("!["), lesson[0])

    def test_all_labs_and_worked_examples_have_visual_maps(self):
        labs = self.assert_section_visuals("03-lab-workbook.md", r"L\d+ - ")
        examples = self.assert_section_visuals("03-lab-workbook.md", r"W\d+ - ")
        self.assertEqual(len(labs), 13)
        self.assertEqual(len(examples), 14)

    def test_diagrams_are_local_accessible_and_referenced(self):
        used = {
            match[1]
            for path in [*ROOT.glob("*.md"), ROOT / "assets" / "lesson-notes.md"]
            for match in DIAGRAM.finditer(path.read_text(encoding="utf-8"))
        }
        assets = {path.relative_to(ROOT).as_posix() for path in (ROOT / "assets" / "diagrams").glob("*.svg")}
        self.assertEqual(used, assets)
        for name in assets:
            svg = ElementTree.parse(ROOT / name).getroot()
            self.assertEqual(svg.get("role"), "img", name)
            for tag in ("title", "desc"):
                node = svg.find(f"svg:{tag}", SVG_NS)
                self.assertIsNotNone(node, name)
                self.assertTrue(node.text and node.text.strip(), name)
            ids = {node.get("id") for node in svg.iter()}
            self.assertTrue(set(svg.get("aria-labelledby", "").split()) <= ids, name)
            self.assertIsNone(svg.find(".//svg:script", SVG_NS), name)
            self.assertIsNone(svg.find(".//svg:image", SVG_NS), name)
            width, height = (float(svg.get(attribute)) for attribute in ("width", "height"))
            self.assertEqual(svg.get("viewBox"), f"0 0 {int(width)} {int(height)}")

    def test_connection_budget_chart_matches_the_lesson_arithmetic(self):
        svg = ElementTree.parse(ROOT / "assets" / "diagrams" / "capacity-budget.svg")
        bars = [node for node in svg.iter() if node.get("data-value")]
        self.assertEqual([int(node.get("data-value")) for node in bars], [8 * 12, 24])
        self.assertEqual(sum(int(node.get("data-value")) for node in bars), 120)
        for bar in bars:
            self.assertAlmostEqual(float(bar.get("width")) / 592, int(bar.get("data-value")) / 120)
        text = " ".join(svg.getroot().itertext())
        self.assertIn(f"{1_000_000 * 1536 * 4:,}", text)
        self.assertIn("not a throughput guarantee", text)

    def test_relational_diagram_connects_multiple_documents_to_the_same_tenant(self):
        root = ElementTree.fromstring(study_visuals.relational_relationship())
        tenant = root.find(".//svg:g[@id='tenants-table']/svg:g", SVG_NS).get("data-tenant-id")
        documents = root.findall(".//svg:g[@id='documents-table']/svg:g", SVG_NS)
        self.assertGreater(len(documents), 1)
        self.assertTrue(all(row.get("data-tenant-id") == tenant for row in documents))
        edge = root.find("svg:path[@data-source='documents.tenant_id']", SVG_NS)
        self.assertEqual(edge.get("data-target"), "tenants.id")

    def test_container_apps_diagram_nests_replicas_in_revisions_and_apps(self):
        root = ElementTree.fromstring(study_visuals.container_apps_hierarchy())
        environment = root.find("svg:g[@id='aca-environment']", SVG_NS)
        api = environment.find("svg:g[@id='aca-api']", SVG_NS)
        worker = environment.find("svg:g[@id='aca-worker']", SVG_NS)
        api_revisions = api.findall("svg:g", SVG_NS)
        worker_revision = worker.find("svg:g[@id='aca-worker-revision']", SVG_NS)
        self.assertEqual(len(api_revisions), 2)
        for revision in [*api_revisions, worker_revision]:
            self.assertTrue(revision.findall("svg:g[@class='aca-replica']", SVG_NS))
        self.assertIn("90% HTTP traffic", "".join(api.itertext()))
        self.assertNotIn("HTTP traffic", "".join(worker.itertext()))

    def test_authored_assets_match_their_generator(self):
        rendered = {
            name: study_visuals.flow(*arguments)
            for name, arguments in study_visuals.FLOWS.items()
        }
        rendered["case-6"] = study_visuals.configuration_diagram()
        for name, (kind, *arguments) in study_visuals.CONCEPT_VISUALS.items():
            rendered[name] = getattr(study_visuals, f"learning_{kind}")(*arguments)
        rendered.update(
            (name, render()) for name, render in study_visuals.SPECIAL_VISUALS.items()
        )
        self.assertEqual(
            {f"{name}.svg" for name in rendered},
            {path.name for path in (ROOT / "assets" / "diagrams").glob("*.svg")},
        )
        for name, content in rendered.items():
            with self.subTest(diagram=name):
                self.assertEqual(
                    (ROOT / "assets" / "diagrams" / f"{name}.svg").read_text(encoding="utf-8"),
                    content,
                    "Regenerate authored diagrams after changing study_visuals.py",
                )

    def test_configuration_references_are_resolved_by_the_consumer(self):
        root = ElementTree.parse(ROOT / "assets" / "diagrams" / "case-6.svg").getroot()
        edges = root.findall("svg:path[@data-source]", SVG_NS)
        connections = {(edge.get("data-source"), edge.get("data-target")) for edge in edges}
        self.assertIn(("api", "configuration"), connections)
        self.assertIn(("api", "vault"), connections)
        self.assertNotIn(("configuration", "vault"), connections)
        for source in ("api", "worker"):
            self.assertIn((source, "telemetry"), connections)
        for edge in edges:
            target = root.find(f"svg:g[@id='service-{edge.get('data-target')}']/svg:rect", SVG_NS)
            self.assertIsNotNone(target)
            x, y = float(target.get("x")), float(target.get("y"))
            width, height = float(target.get("width")), float(target.get("height"))
            end = re.search(r"([HV])(\d+(?:\.\d+)?)$", edge.get("d"))
            self.assertIsNotNone(end)
            # Routes stop just outside their destination, not at an unrelated floating point.
            if end[1] == "H":
                self.assertIn(float(end[2]), (x - 8, x + width + 8))
            else:
                self.assertIn(float(end[2]), (y - 8, y + height + 8))

    def test_diagram_rectangles_share_the_apps_sharp_corners(self):
        for path in (ROOT / "assets" / "diagrams").glob("*.svg"):
            svg = ElementTree.parse(path)
            rectangles = svg.findall(".//svg:rect", SVG_NS)
            self.assertTrue(rectangles, path.name)
            for rectangle in rectangles:
                with self.subTest(diagram=path.name, shape=rectangle.get("class")):
                    self.assertEqual(float(rectangle.get("rx", "0")), 4)
                    self.assertEqual(float(rectangle.get("ry", rectangle.get("rx", "0"))), 4)

    def test_graph_walk_arrowhead_is_not_hidden_by_a_vertex(self):
        root = ElementTree.parse(ROOT / "assets" / "diagrams" / "index-structures.svg").getroot()
        walk = root.find("svg:path[@class='edge']", SVG_NS)
        end = re.search(r"L([\d.]+) ([\d.]+)$", walk.get("d"))
        self.assertIsNotNone(end)
        x, y = float(end[1]), float(end[2])
        for vertex in root.findall("svg:circle", SVG_NS):
            distance_squared = (x - float(vertex.get("cx"))) ** 2 + (y - float(vertex.get("cy"))) ** 2
            self.assertGreater(distance_squared, float(vertex.get("r")) ** 2)

    def test_metric_chart_uses_counts_not_an_average_of_row_means(self):
        svg = ElementTree.parse(ROOT / "assets" / "diagrams" / "weighted-mean.svg")
        bars = [node for node in svg.iter() if node.get("data-value")]
        wrong, correct = (float(bar.get("data-value")) for bar in bars)
        self.assertEqual(wrong, (100 / 1 + 2700 / 9) / 2)
        self.assertEqual(correct, (100 + 2700) / (1 + 9))
        self.assertNotEqual(wrong, correct)
        self.assertAlmostEqual(float(bars[0].get("width")) / float(bars[1].get("width")), wrong / correct)
        text = " ".join(svg.getroot().itertext())
        self.assertIn("Synthetic arithmetic example, not measured performance", text)


if __name__ == "__main__":
    unittest.main()
