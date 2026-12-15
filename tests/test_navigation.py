import json
from pathlib import Path
import re
import sys
import unittest
from unittest.mock import patch


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import build_study_html as renderer
from validate_study_html import CONTEXTUAL_PAGES, InspectPage


class NavigationTests(unittest.TestCase):
    def render(self, source, **kwargs):
        labels = dict(renderer.SECTIONS)
        position = [name for name, _ in renderer.SECTIONS].index(source)
        with patch.object(renderer, "GUIDE", {"sections": {}, "lessons": []}):
            return renderer.render_page(
                source, labels[source], "# Test page\n\n## Sample\n\nStudy content.",
                position, **kwargs,
            )

    def test_primary_destinations_and_footer_discovery_on_every_section(self):
        for source, _ in renderer.SECTIONS:
            with self.subTest(source=source):
                html = self.render(source)
                page = InspectPage()
                page.feed(html)
                output = renderer.OUTPUTS[source]
                self.assertEqual(page.navigation_errors(output), [])
                self.assertEqual(page.current_pages, int(output not in CONTEXTUAL_PAGES))
                self.assertEqual(page.top_navigation, 1)
                self.assertIn('aria-controls="study-navigation" aria-expanded="false"', html)
                self.assertIn('aria-label="Site information"', html)
                self.assertIn('aria-label="Saved study library"', html)
                self.assertIn('class="theme-toggle"', html)

    def test_navigation_simplification_keeps_all_saved_page_targets(self):
        html = self.render("README.md")
        metadata = json.loads(re.search(
            r'<script type="application/json" id="study-library-data">(.*?)</script>', html,
        )[1])
        pages = {page["path"]: page["label"] for page in metadata["pages"]}
        self.assertTrue(set(renderer.OUTPUTS.values()).issubset(pages))
        self.assertEqual(pages["10-review-findings.html"], "Content coverage")
        self.assertEqual(pages["08-worked-implementation-examples.html"], "Worked examples")
        self.assertEqual(pages["06-revision-and-readiness.html"], "Revision and readiness")

    def test_full_guide_retains_its_header_entry(self):
        page = InspectPage()
        page.feed(self.render("02-study-guide.md", output_name="02-study-guide-full.html"))
        self.assertEqual(page.navigation_errors("02-study-guide-full.html"), [])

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
        self.assertIn(f'"path": "{lesson["path"]}"', html)

    def test_validator_rejects_primary_clutter_and_missing_footer_discovery(self):
        html = self.render("README.md")
        variants = [
            html.replace('<nav class="site-nav"', '<a href="08-worked-implementation-examples.html">Examples</a><nav class="site-nav"'),
            html.replace('<a href="10-review-findings.html">Content coverage</a>', ""),
        ]
        for variant in variants:
            with self.subTest(html=variant[:50]):
                page = InspectPage()
                page.feed(variant)
                self.assertTrue(page.navigation_errors("index.html"))


if __name__ == "__main__":
    unittest.main()
