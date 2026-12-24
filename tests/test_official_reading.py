from hashlib import sha256
from html.parser import HTMLParser
import json
from pathlib import Path
import unittest
from urllib.parse import unquote, urlsplit
from zipfile import ZipFile


ROOT = Path(__file__).resolve().parents[1]
READING = ROOT / "assets" / "official-learn"


class ReadingPage(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.unit = None
        self.pre = False
        self.blocks = []
        self.unit_blocks = {}
        self.unit_images = {}
        self.ids = set()
        self.links = []
        self.scripts = []
        self.event_handlers = []
        self.questions = 0
        self.source_depth = 0
        self.source_text = {}
        self.question_depth = 0
        self.question_text = {}
        self.question_code = []
        self.question_code_depth = 0

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.ids.add(attrs["id"])
        if tag == "section" and attrs.get("class") == "official-unit":
            self.unit = attrs["id"]
            self.unit_blocks[self.unit] = []
            self.unit_images[self.unit] = []
            self.question_text[self.unit] = []
        if tag == "div":
            if self.source_depth:
                self.source_depth += 1
            elif attrs.get("class") == "official-source-text":
                self.source_depth = 1
                self.source_text[self.unit] = []
        if tag == "section" and attrs.get("class") == "official-question":
            self.questions += 1
            self.question_depth = 1
            self.question_text[self.unit].append([])
        elif tag == "section" and self.question_depth:
            self.question_depth += 1
        if tag == "code" and self.question_depth:
            self.question_code_depth += 1
            self.question_code.append("")
        if tag == "pre":
            self.pre = True
            self.blocks.append("")
        if tag == "img" and self.unit:
            self.unit_images[self.unit].append(attrs["src"])
        for attribute in ("src", "href"):
            if attrs.get(attribute):
                self.links.append(attrs[attribute])
        if tag in {"script", "iframe", "object", "embed"}:
            self.scripts.append(tag)
        self.event_handlers.extend(name for name in attrs if name.startswith("on"))

    def handle_endtag(self, tag):
        if tag == "div" and self.source_depth:
            self.source_depth -= 1
        if tag == "section" and self.question_depth:
            self.question_depth -= 1
        if tag == "code" and self.question_code_depth:
            self.question_code_depth -= 1
        if tag == "pre":
            if self.unit:
                self.unit_blocks[self.unit].append(self.blocks[-1])
            self.pre = False

    def handle_data(self, value):
        if self.source_depth:
            self.source_text[self.unit].append(value)
        if self.question_depth:
            self.question_text[self.unit][-1].append(value)
        if self.question_code_depth:
            self.question_code[-1] += value
        if self.pre:
            self.blocks[-1] += value


class OfficialReadingTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.inventory = json.loads((READING / "inventory.json").read_text(encoding="utf-8"))
        cls.pages = {}
        for path in READING.glob("*.html"):
            page = ReadingPage()
            page.feed(path.read_text(encoding="utf-8"))
            cls.pages[path.name] = page

    def test_every_inventoried_unit_preserves_its_source_code_and_images(self):
        units = self.inventory["units"]
        self.assertEqual(len(units), 228)
        self.assertEqual(len({unit["url"] for unit in units}), len(units))
        actual = {
            (filename, anchor)
            for filename, page in self.pages.items()
            for anchor in page.unit_blocks
        }
        expected = set()
        for unit in units:
            filename, anchor = unit["local"].split("#")
            expected.add((filename, anchor))
            page = self.pages[filename]
            text = " ".join(" ".join(page.source_text[anchor]).split())
            self.assertEqual(sha256(text.encode()).hexdigest(), unit["instruction_text_sha256"], unit["url"])
            questions = [
                sha256(" ".join(" ".join(parts).split()).encode()).hexdigest()
                for parts in page.question_text[anchor]
            ]
            self.assertEqual(questions, unit["knowledge_check_text_sha256"], unit["url"])
            blocks = page.unit_blocks[anchor]
            self.assertEqual(
                [sha256(block.encode()).hexdigest() for block in blocks],
                unit["code_sha256"], unit["url"],
            )
            self.assertEqual(len(blocks), unit["code_blocks"], unit["url"])
            self.assertEqual(len(page.unit_images[anchor]), unit["image_references"], unit["url"])
            for source in page.unit_images[anchor]:
                self.assertFalse(urlsplit(source).scheme, source)
                self.assertTrue((READING / source).is_file(), source)
            self.assertIn("MicrosoftDocs/learn/blob/", unit["licensed_source"])
        self.assertEqual(actual, expected)
        self.assertEqual(sum(unit["code_blocks"] for unit in units), 535)
        self.assertEqual(sum(page.questions for page in self.pages.values()), 138)

    def test_every_lab_preserves_its_published_code(self):
        labs = self.inventory["labs"]
        self.assertEqual(len(labs), 28)
        for lab in labs:
            blocks = self.pages[lab["local"]].blocks
            self.assertEqual(
                [sha256(block.encode()).hexdigest() for block in blocks],
                lab["code_sha256"], lab["url"],
            )
            self.assertEqual(len(blocks), lab["code_blocks"])
        self.assertEqual(sum(lab["code_blocks"] for lab in labs), 665)

    def test_audited_structure_and_page_bytes_match_the_inventory(self):
        modules = {module["local"]: module for module in self.inventory["modules"]}
        self.assertEqual(
            [filename for path in self.inventory["paths"] for filename in path["modules"]],
            list(modules),
        )
        for module in modules.values():
            units = [unit for unit in self.inventory["units"] if unit["module"] == module["url"]]
            self.assertEqual(module["unit_uids"], [unit["uid"] for unit in units], module["url"])
        for item in [*modules.values(), *self.inventory["labs"]]:
            self.assertEqual(
                sha256((READING / item["local"]).read_bytes()).hexdigest(),
                item["sha256"], item["local"],
            )
        counts = self.inventory["verification"]["counts"]
        self.assertEqual(counts["paths"], len(self.inventory["paths"]))
        self.assertEqual(counts["modules"], len(modules))
        self.assertEqual(counts["units"], len(self.inventory["units"]))
        self.assertEqual(counts["course_code_blocks"], sum(unit["code_blocks"] for unit in self.inventory["units"]))
        self.assertEqual(counts["assessment_questions"], sum(page.questions for page in self.pages.values()))
        self.assertEqual(counts["labs"], len(self.inventory["labs"]))
        self.assertEqual(counts["lab_code_blocks"], sum(lab["code_blocks"] for lab in self.inventory["labs"]))

    def test_assessment_markdown_renders_inline_code_without_losing_placeholders(self):
        codes = [code for page in self.pages.values() for code in page.question_code]
        self.assertIn("WEBSITES_PORT", codes)
        self.assertIn("<=>", codes)
        for filename, page in self.pages.items():
            for questions in page.question_text.values():
                for parts in questions:
                    self.assertNotIn("`", "".join(parts), filename)

    def test_audited_images_downloads_and_licenses_preserve_full_source_hashes(self):
        course_assets = self.inventory["course_assets"]
        self.assertCountEqual(
            [asset["local"] for asset in course_assets],
            [
                image for page in self.pages.values()
                for images in page.unit_images.values() for image in images
            ],
        )
        for asset in [*course_assets, *self.inventory["lab_assets"], *self.inventory["license_assets"]]:
            payload = (READING / asset["local"]).read_bytes()
            self.assertEqual(sha256(payload).hexdigest(), asset["sha256"], asset["local"])
            if "size_bytes" in asset:
                self.assertEqual(len(payload), asset["size_bytes"], asset["local"])
        counts = self.inventory["verification"]["counts"]
        self.assertEqual(counts["course_image_references"], len(course_assets))
        self.assertEqual(counts["course_image_files"], len({asset["local"] for asset in course_assets}))
        self.assertEqual(
            counts["starter_archives"],
            len([asset for asset in self.inventory["lab_assets"] if asset["local"].endswith(".zip")]),
        )

    def test_local_links_and_fragments_resolve_without_active_portal_content(self):
        public = ROOT / "dist"
        reading = public / READING.relative_to(ROOT)
        for filename, page in self.pages.items():
            self.assertFalse(page.scripts, filename)
            self.assertFalse(page.event_handlers, filename)
            for link in page.links:
                parsed = urlsplit(link)
                if parsed.scheme or parsed.netloc:
                    self.assertIn(parsed.scheme, {"https", "http", "mailto"}, link)
                    continue
                target = (reading / unquote(parsed.path)).resolve() if parsed.path else reading / filename
                self.assertTrue(target.is_relative_to(public), link)
                self.assertTrue(target.is_file(), f"{filename}: {link}")
                if parsed.fragment and target.parent == reading and target.suffix == ".html":
                    self.assertIn(unquote(parsed.fragment), self.pages[target.name].ids, f"{filename}: {link}")

    def test_starter_archives_are_intact_and_references_are_not_mislabeled_local(self):
        archives = [asset for asset in self.inventory["lab_assets"] if asset["local"].endswith(".zip")]
        self.assertEqual(len(archives), 27)
        for asset in archives:
            path = READING / asset["local"]
            digest = sha256(path.read_bytes()).hexdigest()
            self.assertIn(digest[:16], path.name)
            with ZipFile(path) as archive:
                self.assertIsNone(archive.testzip(), asset["url"])
                self.assertTrue(archive.namelist(), asset["url"])
        references = self.inventory["references"]
        self.assertEqual(len(references), 65)
        self.assertTrue(all(ref["status"] == "linked-not-imported" for ref in references))
        for license_name in ("LICENSE", "LICENSE-CODE", "LICENSE-LABS", "ThirdPartyNotices"):
            self.assertTrue((READING / license_name).is_file(), license_name)


if __name__ == "__main__":
    unittest.main()
