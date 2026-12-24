import json
from pathlib import Path
import re
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import build_study_html as renderer
from guide_lessons import chapter_position, topic_menu
from validate_study_html import InspectPage


class NavigationTests(unittest.TestCase):
    def test_source_inventory_excludes_project_docs_but_rejects_unknown_study_pages(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            for name in (*renderer.OUTPUTS, "README.md", "AGENTS.md"):
                (root / name).write_text("# Document\n", encoding="utf-8")
            (root / "docs").mkdir()
            (root / "docs" / "learning-improvements.md").write_text(
                "# Proposals\n", encoding="utf-8",
            )
            with patch.object(renderer, "ROOT", root):
                renderer.validate_study_sources()
                (root / "unregistered-study-page.md").write_text(
                    "# New lesson\n", encoding="utf-8",
                )
                with self.assertRaisesRegex(ValueError, "unregistered-study-page.md"):
                    renderer.validate_study_sources()

    def render(self, source, **kwargs):
        labels = dict(renderer.SECTIONS)
        position = [name for name, _ in renderer.SECTIONS].index(source)
        with patch.object(renderer, "GUIDE", {"sections": {}, "lessons": []}):
            return renderer.render_page(
                source, labels[source], "# Test page\n\n## Sample\n\nStudy content.",
                position, **kwargs,
            )

    def test_primary_destinations_and_footer_discovery_on_every_section(self):
        version = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))["version"]
        for source, _ in renderer.SECTIONS:
            with self.subTest(source=source):
                html = self.render(source)
                page = InspectPage()
                page.feed(html)
                output = renderer.OUTPUTS[source]
                self.assertEqual(page.navigation_errors(output), [])
                self.assertEqual(page.current_pages, 1)
                self.assertEqual(page.top_navigation, 1)
                self.assertIn('aria-controls="quick-access topic-menu text-size-settings" aria-expanded="false"', html)
                self.assertRegex(html, r'<link rel="icon" type="image/svg\+xml" href="assets/favicon\.svg\?v=[a-f0-9]{12}">')
                png = r'assets/study-icon-180\.png\?v=[a-f0-9]{12}'
                self.assertRegex(html, rf'<link rel="icon" type="image/png" sizes="180x180" href="{png}">')
                self.assertRegex(html, rf'<link rel="apple-touch-icon" sizes="180x180" href="{png}">')
                self.assertIn('aria-label="More options"', html)
                self.assertIn('id="topic-menu"', html)
                self.assertLess(html.index('id="reading-settings"'), html.index('id="topic-menu"'))
                self.assertLess(html.index('id="exam-navigation"'), html.index('id="reading-settings"'))
                self.assertNotIn('class="header-exams"', html)
                self.assertIn('class="menu-exams" href="12-exam-center.html"', html)
                self.assertLess(html.index('id="topic-menu"'), html.index('id="text-size-settings"'))
                self.assertLess(html.index('class="profile-button"'), html.index('class="site-menu-toggle"'))
                self.assertIn('data-text-size-controls', html)
                self.assertRegex(html, rf'</section>\s*<p class="menu-section menu-version">App version <span data-app-version>{re.escape(version)}</span></p>')
                self.assertIn('class="brand" href="02-study-guide.html" aria-label="Home"', html)
                self.assertNotIn('class="header-guide"', html)
                self.assertIn('assets/text-size.js', html)
                self.assertNotIn('aria-label="Site information"', html)
                self.assertIn('id="reading-settings" aria-label="Bookmarks"', html)
                self.assertIn('class="theme-toggle"', html)

    def test_navigation_keeps_only_retained_destinations_and_recognizes_retired_saves(self):
        html = self.render("03-lab-workbook.md")
        metadata = json.loads(re.search(
            r'<script type="application/json" id="study-library-data">(.*?)</script>', html,
        )[1])
        pages = {page["path"]: page["label"] for page in metadata["pages"]}
        self.assertTrue(set(renderer.OUTPUTS.values()).issubset(pages))
        self.assertEqual(metadata["retiredPages"], renderer.RETIRED_PAGES)
        for retired in renderer.RETIRED_PAGES:
            self.assertNotIn(retired, pages)
            self.assertFalse((ROOT / retired).exists(), retired)
            self.assertNotIn(f'href="{retired}', html)
        self.assertNotIn("README.md", renderer.OUTPUTS)

    def test_full_guide_keeps_its_brand_home_link(self):
        page = InspectPage()
        html = self.render("02-study-guide.md", output_name="02-study-guide-full.html")
        page.feed(html)
        self.assertEqual(page.navigation_errors("02-study-guide-full.html"), [])
        self.assertIn('class="brand" href="02-study-guide.html" aria-label="Home" aria-current="page"', html)

    def test_lesson_keeps_guide_active_and_saved_lesson_url(self):
        lesson = {
            "id": "p1-existing-lesson", "path": "guide-p1-existing-lesson.html",
            "title": "Existing lesson", "group": "python", "groupTitle": "Python",
        }
        with patch.object(renderer, "GUIDE", {"sections": {lesson["id"]: lesson["path"]}, "lessons": [lesson]}):
            html = renderer.render_page(
                "02-study-guide.md", "Study guide", "# Guide",
                2, output_name=lesson["path"], body_override="<h1>Existing lesson</h1>",
                lesson=lesson,
            )
        page = InspectPage()
        page.feed(html)
        self.assertEqual(page.navigation_errors(lesson["path"]), [])
        self.assertEqual([link["href"] for link in page.topic_links], [lesson["path"]])
        self.assertEqual(page.current_pages, 1)
        self.assertIn(f'"path": "{lesson["path"]}"', html)

    def test_menu_lists_every_lesson_by_chapter_and_marks_only_the_current_one(self):
        def lesson(identifier, title, group, group_title):
            return {"id": identifier, "path": f"guide-{identifier}.html", "title": title,
                    "group": group, "groupTitle": group_title}
        lessons = [
            lesson("p1-first", "P1. First", "foundation", "1. Developer foundation"),
            lesson("relational-basics", "Relational basics", "foundation", "1. Developer foundation"),
            lesson("21-embeddings", "3.1 Embeddings & search", "data", "3. Develop AI solutions"),
            lesson("22-cosmos", "3.2 Cosmos DB", "data", "3. Develop AI solutions"),
        ]
        menu = topic_menu(lessons, "21-embeddings")
        self.assertEqual(
            re.findall(r'<span class="topic-number">(\d+)\.</span> <span>([^<]+)</span>', menu),
            [("1", "Developer foundation"), ("3", "Develop AI solutions")],
        )
        self.assertEqual(re.findall(r'<a href="([^"]+)"', menu), [entry["path"] for entry in lessons])
        self.assertEqual(re.findall(r'<a href="([^"]+)" aria-current="true"', menu), ["guide-21-embeddings.html"])
        self.assertIn('<span class="topic-status-badge" aria-hidden="true">Current</span>', menu)
        self.assertIn("3.1 Embeddings &amp; search", menu)
        self.assertEqual(re.findall(r'aria-current', topic_menu(lessons)), [])

    def test_menu_opens_only_the_chapter_of_the_current_lesson(self):
        def lesson(identifier, group, group_title):
            return {"id": identifier, "path": f"guide-{identifier}.html", "title": identifier,
                    "group": group, "groupTitle": group_title}
        lessons = [
            lesson("p1-first", "foundation", "1. Developer foundation"),
            lesson("21-embeddings", "data", "3. Develop AI solutions"),
            lesson("22-cosmos", "data", "3. Develop AI solutions"),
        ]
        menu = topic_menu(lessons, "22-cosmos")
        self.assertEqual(re.findall(r'<details class="topic-details"( open)?>', menu), ["", " open"])
        self.assertNotIn(" open>", topic_menu(lessons))

    def test_lesson_position_counts_within_the_chapter_so_it_matches_the_title_number(self):
        def lesson(identifier, group):
            return {"id": identifier, "group": group}
        lessons = [lesson("p1", "foundation"), lesson("basics", "foundation"),
                   lesson("21", "containers"), lesson("22", "containers"), lesson("23", "containers")]
        self.assertEqual([chapter_position(lessons, entry) for entry in lessons],
                         ["1 of 2", "2 of 2", "1 of 3", "2 of 3", "3 of 3"])

    def test_validator_rejects_primary_and_footer_clutter(self):
        html = self.render("03-lab-workbook.md")
        variants = [
            html.replace('<nav class="site-nav menu-navigation"', '<a href="08-worked-implementation-examples.html">Examples</a><nav class="site-nav menu-navigation"'),
            html.replace('<footer class="site-footer">', '<footer class="site-footer"><a href="10-review-findings.html">Content coverage</a>'),
        ]
        for variant in variants:
            with self.subTest(html=variant[:50]):
                page = InspectPage()
                page.feed(variant)
                self.assertTrue(page.navigation_errors("index.html"))

    def test_root_entry_renders_the_guide_without_a_redirect(self):
        html = (renderer.PAGES / "index.html").read_text(encoding="utf-8")
        self.assertIn('data-learning-panel aria-label="Study guide progress"', html)
        self.assertNotIn('http-equiv="refresh"', html)
        self.assertEqual(html, (renderer.PAGES / "02-study-guide.html").read_text(encoding="utf-8"))

    def test_contents_include_official_headings_and_hide_collapsed_sections(self):
        toc = renderer.page_contents(
            '<h1 id="lesson">Lesson</h1>'
            '<div id="primary" role="heading" aria-level="3">Official concept</div>'
            '<details><summary><h2 id="track">Azure</h2></summary>'
            '<h3 id="chapter">Chapter</h3></details>'
            '<details open><summary>Open notes</summary><h2 id="visible">Visible</h2></details>'
        )
        self.assertIn('<li data-contents-target="primary" data-contents-level="3">', toc)
        self.assertIn('<a href="#primary"><span class="contents-entry-label">Official concept</span>', toc)
        self.assertIn('<li data-contents-target="track" data-contents-level="2">', toc)
        self.assertIn('<li data-contents-target="chapter" data-contents-level="3" hidden>', toc)
        self.assertIn('<li data-contents-target="visible" data-contents-level="2">', toc)


if __name__ == "__main__":
    unittest.main()
