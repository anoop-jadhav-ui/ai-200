from html.parser import HTMLParser
from pathlib import Path
import re
import sys
import unittest


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from guide_lessons import split_guide
from build_study_html import render_content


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


class ShellExamplesTests(unittest.TestCase):
    def test_adjacent_shell_variants_preserve_code_and_have_independent_ids(self):
        source = (
            "```bash\nprintf 'one\\n'\n```\n\n```powershell\nWrite-Output 'one'\n```\n\n"
            "A different task.\n\n"
            "```bash\nprintf 'two\\n'\n```\n\n```powershell\nWrite-Output 'two'\n```\n"
        )
        html, _ = render_content("README.md", source)
        parsed = CodeAndHighlights()
        parsed.feed(html)
        self.assertEqual(parsed.code, [
            "printf 'one\\n'\n", "Write-Output 'one'\n",
            "printf 'two\\n'\n", "Write-Output 'two'\n",
        ])
        self.assertEqual(html.count("data-shell-tabs"), 2)
        controls = re.findall(r'aria-controls="([^"]+)"', html)
        self.assertEqual(len(set(controls)), 4)
        for target in controls:
            self.assertIn(f'id="{target}"', html)
        self.assertEqual(html.count("data-copy-code"), 2)

    def test_unrelated_or_single_shell_examples_are_not_grouped(self):
        for separator in ("Explanation between samples.", "```python\nprint('other task')\n```"):
            with self.subTest(separator=separator):
                html, _ = render_content(
                    "README.md",
                    f"```bash\nprintf 'hello'\n```\n\n{separator}\n\n```powershell\nGet-Date\n```\n",
                )
                self.assertNotIn("data-shell-tabs", html)

    def test_every_powershell_example_keeps_an_adjacent_bash_alternative(self):
        examples = 0
        for path in ROOT.glob("*.md"):
            source = path.read_text(encoding="utf-8")
            blocks = list(re.finditer(r"```([^\n]*)\n(.*?)```", source, re.S))
            for index, block in enumerate(blocks):
                if block[1].strip() != "powershell":
                    continue
                with self.subTest(source=path.name, example=index):
                    self.assertGreater(index, 0)
                    self.assertEqual(blocks[index - 1][1].strip(), "bash")
                    self.assertFalse(source[blocks[index - 1].end():block.start()].strip())
                    self.assertTrue(blocks[index - 1][2].strip())
                examples += 1
        self.assertGreater(examples, 0)


if __name__ == "__main__":
    unittest.main()
