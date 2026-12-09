from html.parser import HTMLParser
from pathlib import Path
import re
import sys
import unittest


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from guide_lessons import split_guide


class CodeAndHighlights(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.code = []
        self.text = []
        self.images = []
        self.in_pre = False
        self.highlights = 0

    def handle_starttag(self, tag, attrs):
        if tag == "img":
            self.images.append(dict(attrs)["src"])
        if tag == "pre":
            self.in_pre = True
            self.code.append("")
        if tag == "mark":
            if self.in_pre:
                raise AssertionError("Curated highlighting must not modify code")
            self.highlights += 1

    def handle_endtag(self, tag):
        if tag == "pre":
            self.in_pre = False

    def handle_data(self, data):
        self.text.append(data)
        if self.in_pre:
            self.code[-1] += data


class GuideLessonsTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        source = (ROOT / "02-study-guide-full.html").read_text(encoding="utf-8")
        cls.body = re.search(r'<article class="study-article"[^>]*>(.*?)</article>', source, re.S)[1]
        cls.plan = split_guide(cls.body)

    def test_splitting_preserves_all_original_html_in_order(self):
        rebuilt = self.plan["prefix"]
        for group in self.plan["groups"]:
            rebuilt += group["heading"] + group["intro"]
            rebuilt += "".join(lesson["body"] for lesson in self.plan["lessons"]
                               if lesson["group"] == group["id"])
        self.assertEqual(rebuilt, self.body)

    def test_each_lesson_keeps_its_anchor_content_code_and_curated_key_points(self):
        original = CodeAndHighlights()
        original.feed(self.body)
        snippets = []
        self.assertEqual(len(self.plan["lessons"]), 36)
        for lesson in self.plan["lessons"]:
            with self.subTest(lesson=lesson["id"]):
                page = (ROOT / lesson["path"]).read_text(encoding="utf-8")
                self.assertIn(f'<h1 id="{lesson["id"]}"', page)
                self.assertIn('data-complete-lesson', page)
                self.assertIn('data-highlight-toggle', page)
                self.assertIn('assets/guide-learning.js', page)
                parsed = CodeAndHighlights()
                parsed.feed(page)
                self.assertGreater(parsed.highlights, 0)
                snippets.extend(parsed.code)
                teaching = re.search(r'<article class="study-article"[^>]*>(.*?)</article>', page, re.S)[1]
                teaching = re.sub(r'<section class="lesson-(?:status|finish)".*?</section>', "", teaching, flags=re.S)
                teaching = teaching.replace('<p><a href="02-study-guide.html">All lessons and progress</a></p>', "", 1)
                rendered_content, original_content = CodeAndHighlights(), CodeAndHighlights()
                rendered_content.feed(teaching)
                original_content.feed(lesson["body"])
                self.assertEqual(" ".join("".join(rendered_content.text).split()),
                                 " ".join("".join(original_content.text).split()))
                self.assertEqual(rendered_content.images, original_content.images)
                for section in lesson["sections"]:
                    self.assertIn(f'id="{section}"', page)
                    self.assertEqual(self.plan["sections"][section], lesson["path"])
        self.assertEqual(snippets, original.code)


if __name__ == "__main__":
    unittest.main()
