from hashlib import sha256
from html.parser import HTMLParser
from pathlib import Path
import re
import sys
import unittest


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from guide_lessons import split_guide
from build_study_html import exam_version, render_content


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
                teaching = re.sub(
                    r'<section class="lesson-(?:status|finish)".*?</section>|<p class="lesson-progress".*?</p>',
                    "", teaching, flags=re.S,
                )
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

    def test_one_based_chapters_and_references_keep_published_lesson_paths(self):
        self.assertEqual([group["title"].split(".")[0] for group in self.plan["groups"]], ["1", "2", "3", "4", "5"])
        for lesson in self.plan["lessons"]:
            number = re.match(r"(\d+)\.\d+", lesson["title"])
            if number:
                self.assertTrue(lesson["groupTitle"].startswith(f"{number[1]}. "))
        titles = {lesson["path"]: lesson["title"] for lesson in self.plan["lessons"]}
        self.assertTrue(titles["guide-11-azure-container-registry-and-acr-tasks-c1-c2.html"].startswith("2.1 "))
        self.assertTrue(titles["guide-46-a-reusable-troubleshooting-method.html"].startswith("5.6 "))
        guide = (ROOT / "02-study-guide.md").read_text(encoding="utf-8")
        plan = (ROOT / "01-topic-based-plan.md").read_text(encoding="utf-8")
        sections = set(re.findall(r"^### (\d+\.\d+) ", guide, re.M))
        references = re.findall(r"^\| \[ \] \| [CDIS]\d+ \| .*? \| (\d+\.\d+) \|", plan, re.M)
        self.assertTrue(references)
        self.assertTrue(set(references).issubset(sections))
        self.assertEqual(re.findall(r"^## Stage (\d+) ", plan, re.M), [str(number) for number in range(1, 8)])

    def test_renumbering_keeps_legacy_anchors_and_contents_links(self):
        cases = [
            ("02-study-guide.md", "1. Developer foundation", "0-developer-foundation"),
            ("02-study-guide.md", "2.1 Azure Container Registry and ACR Tasks - C1, C2", "11-azure-container-registry-and-acr-tasks-c1-c2"),
            ("02-study-guide.md", "5.6 A reusable troubleshooting method", "46-a-reusable-troubleshooting-method"),
            ("01-topic-based-plan.md", "Stage 1 - Bridge from fundamentals to developer skills", "stage-0-bridge-from-fundamentals-to-developer-skills"),
            ("01-topic-based-plan.md", "Stage 7 - End-to-end synthesis and examination", "stage-6-end-to-end-synthesis-and-examination"),
            ("03-lab-workbook.md", "1. A separate numbered heading", "1-a-separate-numbered-heading"),
        ]
        for source, title, section in cases:
            with self.subTest(source=source, title=title):
                html, toc = render_content(source, f"## {title}\n")
                self.assertIn(f'id="{section}">{title}</h2>', html)
                self.assertIn(f'href="#{section}">{title}</a>', toc)

    def test_citation_renumbering_preserves_attempts_but_answer_changes_do_not(self):
        old = "| 1.1 | C | Correct answer. | Guide 1.1-1.2; Guide 4.2; Guide 2.1/2.4 |\r\n"
        current = "| 1.1 | C | Correct answer. | Guide 2.1-2.2; Guide 5.2; Guide 3.1/3.4 |\r\n"
        self.assertEqual(exam_version(current), sha256(old.encode("utf-8")).hexdigest())
        self.assertNotEqual(exam_version(current.replace("| C |", "| B |")), exam_version(current))
        self.assertNotEqual(exam_version(current.replace("Correct answer.", "Changed rationale.")), exam_version(current))

    def test_callouts_stay_in_their_lessons_without_overloading_the_page(self):
        counts = []
        for lesson in self.plan["lessons"]:
            count = lesson["body"].count('class="admonition ')
            counts.append(count)
            self.assertLessEqual(count, 2, lesson["path"])
            self.assertNotRegex(lesson["body"], r'</div>\s*<div class="admonition ')
        self.assertGreater(sum(counts), 0)

    def test_callouts_preserve_rich_text_and_use_static_accessible_labels(self):
        source = "\n\n".join(
            f"!!! {kind}\n    Keep **{kind} guidance** with `code` and [references](07-reference-library.md)."
            for kind in ("note", "tip", "important", "warning")
        ) + "\n\n> An ordinary quotation.\n"
        html, _ = render_content("02-study-guide.md", source)
        for kind in ("note", "tip", "important", "warning"):
            self.assertIn(f'class="admonition {kind}"', html)
            self.assertIn(f'{kind.title()}</p>', html)
            self.assertIn(f"<strong>{kind} guidance</strong>", html)
        self.assertEqual(html.count('class="admonition-title"'), 4)
        self.assertEqual(html.count('aria-hidden="true"'), 4)
        self.assertEqual(html.count("</svg>"), 4)
        self.assertIn('<code>code</code>', html)
        self.assertIn('href="07-reference-library.html"', html)
        self.assertIn("<blockquote>", html)
        self.assertNotIn('role="alert"', html)
        self.assertNotIn('aria-live=', html)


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
