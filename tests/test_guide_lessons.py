from html import unescape
from html.parser import HTMLParser
from pathlib import Path
import re
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from guide_lessons import dashboard_body, split_guide
from build_study_html import LESSON_NOTES, OUTPUTS, asset_url, exam_version, render_content, supplementary_plan
from source_lessons import DROP, SourceHTML, load_sources, validate_source
from study_annotations import PILOT_ID, annotation_tools


class AssetUrlTests(unittest.TestCase):
    def test_manifest_url_is_independent_of_checkout_line_endings(self):
        with TemporaryDirectory() as directory, patch("build_study_html.ROOT", Path(directory)):
            name = "study.webmanifest"
            manifest = Path(directory) / name
            contents = b'{\n  "name": "Study guide"\n}\n'
            manifest.write_bytes(contents)
            lf_url = asset_url(name)
            manifest.write_bytes(contents.replace(b"\n", b"\r\n"))
            self.assertEqual(asset_url(name), lf_url)
            manifest.write_bytes(contents.replace(b"Study guide", b"New study guide"))
            self.assertNotEqual(asset_url(name), lf_url)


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
        cls.reference_plan = split_guide(cls.body)
        cls.plan = supplementary_plan((ROOT / LESSON_NOTES).read_text(encoding="utf-8"), cls.reference_plan)
        dashboard = SourceHTML()
        dashboard.feed(dashboard_body({**cls.plan, "prefix": cls.plan["prefix"].lstrip()}))
        cls.dashboard = dashboard.root

    def test_dashboard_separates_python_and_azure_without_losing_lessons(self):
        parsed = SourceHTML()
        published = (ROOT / "02-study-guide.html").read_text(encoding="utf-8")
        parsed.feed(published)
        self.assertIn('href="#python"><span class="contents-entry-label">Python</span>', published)
        self.assertIn('href="#azure"><span class="contents-entry-label">Azure</span>', published)
        tracks = [node for node in parsed.root.walk() if "data-learning-track" in node.attrs]
        self.assertEqual([node.attrs["data-learning-track"] for node in tracks], ["python", "azure"])
        members = []
        for track, count in zip(tracks, [16, 20]):
            self.assertEqual(track.tag, "details")
            self.assertNotIn("open", track.attrs)
            self.assertEqual(track.children[0].tag, "summary")
            self.assertEqual(next(node for node in track.walk() if node.tag == "progress").attrs["max"], str(count))
            members.append([node.attrs["data-lesson-badge"] for node in track.walk()
                            if "data-lesson-badge" in node.attrs])
            self.assertEqual(len(members[-1]), count)
        self.assertTrue(all(re.match(r"p\d+-", section) for section in members[0]))
        self.assertIn("relational-and-container-basics", members[1])
        self.assertFalse(set(members[0]) & set(members[1]))
        self.assertEqual(set(members[0] + members[1]), {lesson["id"] for lesson in self.plan["lessons"]})
        ids = {node.attrs["id"] for node in parsed.root.walk() if "id" in node.attrs}
        self.assertTrue({group["section"] for group in self.plan["groups"]}.issubset(ids))

    def test_splitting_preserves_all_original_html_in_order(self):
        rebuilt = self.reference_plan["prefix"]
        for group in self.reference_plan["groups"]:
            rebuilt += group["heading"] + group["intro"]
            rebuilt += "".join(lesson["body"] for lesson in self.reference_plan["lessons"]
                               if lesson["group"] == group["id"])
        self.assertEqual(rebuilt, self.body)

    def test_dashboard_chapters_do_not_repeat_overviews_or_diagrams(self):
        parsed = SourceHTML()
        parsed.feed((ROOT / "02-study-guide.html").read_text(encoding="utf-8"))
        chapters = [node for node in parsed.root.walk()
                    if "guide-group" in node.attrs.get("class", "").split()]
        self.assertTrue(chapters)
        for chapter in chapters:
            with self.subTest(chapter=chapter.attrs["data-learning-group"]):
                self.assertFalse(any(node.tag in {"details", "figure", "img", "pre"}
                                     for node in chapter.walk()))
        legacy = next(node for node in parsed.root.walk()
                      if node.attrs.get("id") == "python-and-api-fluency")
        self.assertEqual(legacy.tag, "ol")
        self.assertIn("lesson-list", legacy.attrs["class"].split())

    def test_optional_practice_cards_follow_both_lesson_tracks_without_progress(self):
        cards = [node for node in self.dashboard.walk()
                 if "guide-track" in node.attrs.get("class", "").split()]
        self.assertEqual(len(cards), 4)
        self.assertEqual([node.attrs["data-learning-track"] for node in cards[:2]], ["python", "azure"])
        self.assertTrue(all(card in self.dashboard.children for card in cards))

        practice = (("03-lab-workbook.html", "Hands-on Labs"), ("12-exam-center.html", "Exam Center"))
        for card, (destination, label) in zip(cards[2:], practice):
            with self.subTest(destination=destination):
                link, = card.children
                self.assertEqual(link.tag, "a")
                self.assertEqual(link.attrs.get("href"), destination)
                self.assertEqual([child.children for child in link.children], [["Optional practice"], [label]])
                for node in card.walk():
                    self.assertNotIn(node.tag, {"details", "progress"})
                    self.assertTrue(all(not key.startswith("data-learning-") for key in node.attrs))
                    self.assertNotIn("data-group-progress", node.attrs)
                    self.assertNotIn("data-lesson-badge", node.attrs)

    def test_study_guide_progress_explains_which_destinations_count(self):
        panel = next(node for node in self.dashboard.walk() if "data-learning-panel" in node.attrs)
        self.assertEqual(panel.attrs.get("aria-label"), "Study guide progress")
        self.assertTrue(any(node.tag == "h2" and node.children == ["Study guide progress"] for node in panel.walk()))
        scope = next(node for node in panel.walk() if node.attrs.get("class") == "guide-summary")
        self.assertIn("Only Python and Azure lessons count.", "".join(scope.children))
        self.assertIn("Hands-on Labs and Exam Center are optional", "".join(scope.children))

    def test_every_published_lesson_displays_official_instruction_before_closed_notes(self):
        mappings = load_sources(ROOT, [lesson["path"] for lesson in self.plan["lessons"]])

        def instruction(node):
            if isinstance(node, str):
                return unescape(node)
            if node.tag in DROP or set(node.attrs.get("class", "").split()) & {"code-toolbar", "code-line-numbers"}:
                return ""
            return "".join(instruction(child) for child in node.children)

        for lesson in self.plan["lessons"]:
            with self.subTest(lesson=lesson["path"]):
                page = (ROOT / lesson["path"]).read_text(encoding="utf-8")
                body = re.search(r'<article class="study-article"[^>]*>(.*?)</article>', page, re.S)[1]
                primary, notes = body.split('<details class="lesson-annotations">', 1)
                self.assertNotIn("Source-first lesson", primary)
                self.assertNotIn('class="source-scope"', primary)
                self.assertNotIn('class="study-diagram', primary)
                self.assertIn("<summary>Extra explanation, diagrams, and practice</summary>", notes)
                self.assertNotRegex(body, r'<details class="lesson-annotations"[^>]*\bopen\b')
                self.assertEqual(primary.count("data-official-source="), len(mappings[lesson["path"]]["sources"]))
                self.assertRegex(primary, r'<div class="official-unit"[^>]*>[\s\S]*<(?:p|pre|ul|ol)\b')
                self.assertNotIn("<iframe", primary)
                parsed = SourceHTML()
                parsed.feed(primary)
                units = [node for node in parsed.root.walk()
                         if "official-unit" in node.attrs.get("class", "").split()]
                for source, unit in zip(mappings[lesson["path"]]["sources"], units):
                    self.assertIn(f'href="{source["url"]}"', primary)
                    self.assertIn(f'data-source-sha256="{source["sha256"]}"', primary)
                    self.assertIn(f'data-source-fragment="{source["fragment"]}"', primary)
                    self.assertEqual(instruction(unit), instruction(validate_source(ROOT, source)))
                self.assertEqual(len(units), len(mappings[lesson["path"]]["sources"]))
                self.assertNotIn("Source-first lesson", lesson["body"])

    def test_practice_reasoning_stays_inside_closed_native_disclosures(self):
        answers = []
        for lesson in self.plan["lessons"]:
            parsed = SourceHTML()
            parsed.feed((ROOT / lesson["path"]).read_text(encoding="utf-8"))
            notes = next(node for node in parsed.root.walk()
                         if "lesson-annotations" in node.attrs.get("class", "").split())
            for node in notes.walk():
                if node.tag != "details":
                    continue
                elements = [child for child in node.children if not isinstance(child, str)]
                if not elements or elements[0].tag != "summary":
                    continue
                label = "".join(child for child in elements[0].children if isinstance(child, str))
                if label != "Answer and reasoning":
                    continue
                answers.append(node)
                with self.subTest(lesson=lesson["path"], answer=len(answers)):
                    self.assertNotIn("open", node.attrs)
                    self.assertGreater(len(elements), 1)
                    self.assertFalse(any(child.tag == "details" for child in node.walk()
                                         if child is not node))
        self.assertTrue(answers)

    def test_supplementary_notes_preserve_reference_and_primary_teaching(self):
        for reference, updated in zip(self.reference_plan["lessons"], self.plan["lessons"], strict=True):
            with self.subTest(lesson=reference["path"]):
                boundary = '<details class="lesson-annotations">'
                self.assertEqual(reference["body"].split(boundary)[0],
                                 updated["body"].split(boundary)[0])
        notes = (ROOT / LESSON_NOTES).read_text(encoding="utf-8")
        renamed = notes.replace("#### P1. Environment, packages, and imports",
                                "#### P1. Renamed lesson", 1)
        with self.assertRaisesRegex(ValueError, "preserve the main guide"):
            supplementary_plan(renamed, self.reference_plan)

    def test_functions_extensions_are_separate_optional_disclosures(self):
        lesson = next(lesson for lesson in self.plan["lessons"]
                      if lesson["id"] == "33-azure-functions-i3-i4")
        parsed = SourceHTML()
        parsed.feed((ROOT / lesson["path"]).read_text(encoding="utf-8"))
        notes = next(node for node in parsed.root.walk()
                     if "lesson-annotations" in node.attrs.get("class", "").split())
        extensions = {}
        for detail in notes.walk():
            if detail.tag != "details":
                continue
            summary = next(child for child in detail.children
                           if not isinstance(child, str) and child.tag == "summary")
            label = "".join(child for child in summary.children if isinstance(child, str))
            for prefix in ("Durable Functions:", "Web PubSub:", "Functions MCP tools:"):
                if label.startswith(prefix):
                    extensions[prefix] = detail
        self.assertEqual(len(extensions), 3)
        for detail in extensions.values():
            self.assertNotIn("open", detail.attrs)
            self.assertIn(detail, notes.children)

    def test_scenario_choices_render_as_separate_list_items(self):
        labels = []
        for lesson in self.plan["lessons"]:
            parsed = SourceHTML()
            published = (ROOT / lesson["path"]).read_text(encoding="utf-8")
            parsed.feed(published.split('<details class="lesson-annotations">', 1)[1])
            for node in parsed.root.walk():
                if node.tag != "ul":
                    continue
                items = [child for child in node.children
                         if not isinstance(child, str) and child.tag == "li"]
                choices = []
                for item in items:
                    strong = next((child for child in item.children
                                   if not isinstance(child, str) and child.tag == "strong"), None)
                    choices.append("".join(child for child in strong.children if isinstance(child, str))
                                   if strong is not None else "")
                if choices and choices[0] == "A.":
                    labels.append(choices)
                    self.assertEqual(choices, ["A.", "B.", "C."], lesson["path"])
        self.assertTrue(labels)

    def test_each_lesson_keeps_its_anchor_content_code_and_curated_key_points(self):
        original = CodeAndHighlights()
        original.feed("".join(lesson["body"] for lesson in self.plan["lessons"]))
        snippets = []
        self.assertEqual(len(self.plan["lessons"]), 36)
        for lesson in self.plan["lessons"]:
            with self.subTest(lesson=lesson["id"]):
                page = (ROOT / lesson["path"]).read_text(encoding="utf-8")
                self.assertIn(f'<h1 id="{lesson["id"]}"', page)
                self.assertIn('data-complete-lesson', page)
                self.assertIn('data-highlight-review', page)
                self.assertNotIn('data-highlight-toggle', page)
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
                teaching = teaching.replace(annotation_tools(lesson["id"]), "")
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

    def test_renumbering_keeps_legacy_anchors_and_contents_links(self):
        cases = [
            ("02-study-guide.md", "1. Developer foundation", "0-developer-foundation"),
            ("02-study-guide.md", "2.1 Azure Container Registry and ACR Tasks - C1, C2", "11-azure-container-registry-and-acr-tasks-c1-c2"),
            ("02-study-guide.md", "5.6 A reusable troubleshooting method", "46-a-reusable-troubleshooting-method"),
            ("03-lab-workbook.md", "1. A separate numbered heading", "1-a-separate-numbered-heading"),
            ("03-lab-workbook.md", "Implementation code", "worked-implementation-companion"),
        ]
        for source, title, section in cases:
            with self.subTest(source=source, title=title):
                html, toc = render_content(source, f"## {title}\n")
                self.assertIn(f'id="{section}">{title}</h2>', html)
                self.assertIn(f'href="#{section}">{title}</a>', toc)

    def test_exam_versions_ignore_navigation_and_remediation_but_not_question_changes(self):
        old = (
            "# Paper\n\n[References](07-reference-library.md)\n\n### Q1\n\n"
            "Choose a service.\n\nA. First  \nB. Second  \nC. Third  \nD. Fourth\n\n"
            "## Answers\n\n| Q | Answer | Objective | Explanation | Read |\n"
            "|---|---|---|---|---|\n"
            "| 1 | C | C1 | Correct answer. | Guide 1.1-1.2; [C-ACR](07-reference-library.md#c-acr) |\n"
        )
        current = old.replace("[References](07-reference-library.md)", "[Labs](03-lab-workbook.md)")
        current = current.replace("Guide 1.1-1.2", "Guide 2.1-2.2").replace(
            "(07-reference-library.md#c-acr)", "(https://learn.microsoft.com/en-us/azure/container-registry/)")
        current = current.replace("Correct answer.", "[Correct answer.](03-lab-workbook.md)")
        self.assertEqual(exam_version(current), exam_version(old))
        for before, after in [
            ("| C |", "| B |"), ("Correct answer.", "Changed rationale."),
            ("Choose a service.", "Choose a different service."), ("A. First", "A. Changed"),
            ("### Q1", "### Q1 - Choose TWO"), ("| C1 |", "| D1 |"),
        ]:
            with self.subTest(change=before):
                self.assertNotEqual(exam_version(current.replace(before, after)), exam_version(current))

    def test_published_exams_preserve_pre_cleanup_saved_attempt_versions(self):
        previous = {
            "04-practice-exam-a": "77c1b057297a05968c40e679019eb8cf8dea7f0a5ee805f8e02ededc0caf616c",
            "05-practice-exam-b": "3d733f23fcfef1b606db2b36d59fc04961598c6655952436f9008d8ece81910c",
            "09-practice-exam-c": "3b6d7d295413e128f177c9cea176ddf1931da3c851f375749b4d441835e25b36",
            "11-service-and-integration-scenarios": "ca3b8617ea0ff450e113cd735a27a4634bb61ba426f0c44165c6604bedb78282",
        }
        for name, version in previous.items():
            with self.subTest(paper=name):
                source = (ROOT / f"{name}.md").read_text(encoding="utf-8")
                self.assertEqual(exam_version(source), version)
                self.assertIn(f'data-exam-version="{version}"', (ROOT / f"{name}.html").read_text(encoding="utf-8"))
                self.assertNotEqual(exam_version(source.replace("| 1 |", "| 999 |").replace("| 1.1 |", "| 999.1 |")), version)

    def test_exam_versions_include_shared_and_case_context(self):
        for name, heading in [
            ("05-practice-exam-b.md", "### Shared scenario for Q10-Q15"),
            ("11-service-and-integration-scenarios.md", "## Case 1 - A release crosses image, runtime, and secret boundaries"),
        ]:
            with self.subTest(paper=name):
                source = (ROOT / name).read_text(encoding="utf-8")
                changed = source.replace(heading + "\n", heading + "\n\nA changed architecture constraint.\n", 1)
                self.assertNotEqual(source, changed)
                self.assertNotEqual(exam_version(source), exam_version(changed))

    def test_callouts_stay_in_their_lessons_without_overloading_the_page(self):
        counts = []
        for lesson in self.plan["lessons"]:
            count = lesson["body"].count('class="admonition ')
            counts.append(count)
            aids = lesson["body"].count('data-guide-callout=')
            self.assertLessEqual(count - aids, 2, lesson["path"])
            self.assertEqual(aids, 3 if lesson["id"] == PILOT_ID else 0)
            self.assertNotRegex(lesson["body"], r'</div>\s*<div class="admonition ')
        self.assertGreater(sum(counts), 0)

    def test_every_lesson_has_its_own_personal_highlight_tools_and_dialog(self):
        for lesson in self.plan["lessons"]:
            with self.subTest(lesson=lesson["id"]):
                page = (ROOT / lesson["path"]).read_text(encoding="utf-8")
                self.assertIn(f'data-annotation-lesson="{lesson["id"]}"', page)
                self.assertIn('src="assets/study-annotations.js', page)
                self.assertIn('href="assets/study-annotations.css', page)
                self.assertIn('aria-controls="personal-highlights"', page)
                self.assertIn('data-personal-confirm-reset', page)
                self.assertNotIn('id="annotation-tools-title"', page)
                dialog = re.search(r'<dialog\b[^>]*data-personal-dialog[^>]*>(.*?)</dialog>', page, re.S)[1]
                self.assertIn('data-personal-empty', dialog)
                self.assertNotIn('How highlights work', dialog)
                self.assertNotIn('data-contents-target="personal-dialog-title"', page)
                self.assertNotIn('data-contents-target="annotation-tools-title"', page)

    def test_callouts_preserve_rich_text_and_use_static_accessible_labels(self):
        source = "\n\n".join(
            f"!!! {kind}\n    Keep **{kind} guidance** with `code` and [labs](03-lab-workbook.md)."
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
        self.assertIn('href="03-lab-workbook.html"', html)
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
        for name in OUTPUTS:
            path = ROOT / name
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
