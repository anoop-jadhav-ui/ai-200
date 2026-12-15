from copy import deepcopy
from hashlib import sha256
from html import unescape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import shutil
import sys
import unittest
from unittest.mock import patch
from uuid import uuid4


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from build_study_html import render_code_samples, source_anchor_script, transform_html, write_page
from guide_lessons import lesson_body, split_guide
from source_lessons import SourceHTML, compose_sources, highlight_prose, imported_html, load_sources, rebuild_guide, validate_source


class Teaching(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.text, self.code, self.ids, self.hrefs, self.images = [], [], [], [], []
        self.pre = False

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if "id" in attrs:
            self.ids.append(attrs["id"])
        if "href" in attrs:
            self.hrefs.append(attrs["href"])
        if tag == "img":
            self.images.append(attrs["src"])
        if tag == "pre":
            self.pre = True
            self.code.append("")

    def handle_endtag(self, tag):
        if tag == "pre":
            self.pre = False

    def handle_data(self, data):
        self.text.append(data)
        if self.pre:
            self.code[-1] += data


class SourceLessonsTests(unittest.TestCase):
    def setUp(self):
        # Keep synthetic source material inside the checkout, never in system temp.
        self.root = ROOT / ".build" / ("source-fixture-" + uuid4().hex)
        self.assets = self.root / "assets"
        self.units = self.assets / "official-learn"
        self.units.mkdir(parents=True)
        (self.assets / "source-lessons").mkdir()
        (self.units / "LICENSE").write_text("CC BY 4.0 text; MIT code; Copyright Microsoft.", encoding="utf-8")
        (self.units / "diagram.svg").write_text("<svg/>", encoding="utf-8")
        (self.units / "other.html").write_text("<p id='next'>Next</p>", encoding="utf-8")
        self.html = (
            '<html><body><p>Unused attribution shell</p><section id="2-unit">'
            '<p>Unused unit attribution</p><div class="official-source-text">'
            '<h2 id="concept">Official &amp; exact instruction</h2>'
            '<p>Learn this first. <em>Preserve emphasis.</em> © Microsoft and contributors.</p>'
            '<pre><code class="lang-python">  print("&lt;value&gt;")\n\n</code></pre>'
            '<pre><code class="lang-azurecli">az group list</code></pre>'
            '<pre><code class="lang-bash">echo hello\n</code></pre>\n'
            '<pre><code class="lang-powershell">Write-Output hello\n</code></pre>'
            '<a href="#concept">Within unit</a><a href="#2-unit">Unit start</a>'
            '<a href="other.html#next">Next unit</a><img src="diagram.svg" alt="Diagram">'
            '<table><tr><th>Concept</th><td>Official value</td></tr></table>'
            '</div></section></body></html>'
        )
        self.path = self.units / "module.html"
        self.path.write_text(self.html, encoding="utf-8")
        self.source = {
            "path": "assets/official-learn/module.html", "fragment": "2-unit",
            "url": "https://learn.microsoft.com/en-us/training/modules/example/2-unit",
            "title": "Official unit", "license": "assets/official-learn/LICENSE",
            "revision": "0123456789abcdef", "sha256": sha256(self.path.read_bytes()).hexdigest(),
            "highlights": ["Learn this first."],
        }
        body = '<h1 id="guide">Guide</h1>'
        number = 0
        for group in range(5):
            body += f'<h2 id="group-{group}">{group + 1}. Group</h2>'
            for _ in range(8 if group == 0 else 7):
                number += 1
                body += (
                    f'<h3 id="lesson-{number}">Lesson {number}</h3>'
                    f'<p>Old explanation {number}.</p>'
                    f'<h4 id="saved-{number}">Saved subsection</h4>'
                    '<pre><code class="language-python">old_example()\n</code></pre>'
                )
        self.plan = split_guide(body)
        self.paths = [lesson["path"] for lesson in self.plan["lessons"]]
        self.manifest = {"lessons": [
            {"lesson": name, "sources": [deepcopy(self.source)], "note": "Snapshot scope; extra practice follows."}
            for name in self.paths
        ]}
        self.save_manifest()

    def tearDown(self):
        shutil.rmtree(self.root)

    def save_manifest(self):
        (self.assets / "source-lessons" / "test.json").write_text(json.dumps(self.manifest), encoding="utf-8")

    def write_source(self, html):
        self.path.write_text(html, encoding="utf-8")
        self.source["sha256"] = sha256(self.path.read_bytes()).hexdigest()

    def compose(self):
        return compose_sources(self.plan, self.root, render_code_samples, transform_html)

    def test_instruction_and_exact_code_are_inline_first_and_notes_are_closed(self):
        full = self.compose()
        self.assertEqual(full.count("data-official-source="), 36)
        for lesson in self.plan["lessons"]:
            with self.subTest(lesson=lesson["path"]):
                body = lesson_body(lesson)
                primary, notes = body.split('<details class="lesson-annotations">', 1)
                self.assertNotIn("Source-first lesson", primary)
                self.assertNotIn('class="source-scope"', primary)
                self.assertNotIn("Snapshot scope; extra practice follows.", primary)
                self.assertIn('<strong>Microsoft Learn</strong>', primary)
                self.assertIn(f'<a href="{self.source["url"]}">{self.source["title"]}</a>', primary)
                self.assertIn("Learn this first.", primary)
                self.assertIn("Official &amp; exact instruction", primary)
                self.assertNotIn("Old explanation", primary)
                self.assertNotIn("Unused", primary)
                self.assertNotIn('<iframe', primary)
                self.assertIn("<summary>Extra explanation, diagrams, and practice</summary>", notes)
                self.assertIn("Old explanation", notes)
                self.assertNotRegex(body, r'<details class="lesson-annotations"[^>]*\bopen\b')
                self.assertIn(f'id="saved-{self.paths.index(lesson["path"]) + 1}"', notes)
                parsed = Teaching()
                parsed.feed(primary)
                self.assertEqual(parsed.code, [
                    '  print("<value>")\n\n', "az group list", "echo hello\n", "Write-Output hello\n",
                ])
                self.assertEqual(primary.count("data-copy-code"), 3)
                self.assertIn("Source revision:", primary)
                self.assertIn("CC BY 4.0 text / MIT code", primary)
                self.assertIn("Display modifications:", primary)
                source_details = re.search(
                    r'<details class="source-details"><summary>Source and license details</summary>'
                    r'(<p class="source-license">.*?)</details>', primary, re.S,
                )
                self.assertIsNotNone(source_details)
                self.assertIn("© Microsoft and contributors.", source_details[1])
                self.assertIn("CC BY 4.0 text / MIT code", source_details[1])
                self.assertIn("Source revision:", source_details[1])
                self.assertIn("Display modifications:", source_details[1])
                self.assertNotIn("Learn this first.", source_details[1])
                self.assertNotRegex(primary, r'<details class="source-details"[^>]*\bopen\b')
                self.assertIn('<mark class="study-highlight">Learn this first.</mark>', primary)

    def test_full_reference_and_individual_lessons_share_the_same_composition(self):
        full = self.compose()
        split = split_guide(full)
        self.assertEqual(len(split["lessons"]), 36)
        self.assertEqual(rebuild_guide(split), full)
        self.assertEqual([lesson["path"] for lesson in split["lessons"]], self.paths)
        for before, after in zip(self.plan["lessons"], split["lessons"]):
            self.assertEqual(before["body"], after["body"])
        parsed = Teaching()
        parsed.feed(full)
        self.assertEqual(len(parsed.ids), len(set(parsed.ids)))
        self.assertEqual(len(parsed.code), 36 * 5)

    def test_pilot_can_preserve_callout_type_without_changing_its_text(self):
        self.write_source(self.html.replace(
            '<p>Learn this first.',
            '<div class="WARNING extra" onclick="untrusted()"><p>Warning</p><p>Learn this first.',
        ).replace('<pre><code class="lang-python">', '</div><pre><code class="lang-python">', 1))
        normal = imported_html(self.root, self.source, "test-")
        pilot = imported_html(self.root, self.source, "test-", preserve_callouts=True)
        self.assertNotIn('official-callout', normal)
        self.assertIn('class="admonition warning official-callout"', pilot)
        self.assertNotIn('onclick', pilot)
        before, after = Teaching(), Teaching()
        before.feed(normal)
        after.feed(pilot)
        self.assertEqual(before.text, after.text)
        self.assertEqual(before.code, after.code)

    def test_instructional_text_including_code_and_interblock_whitespace_is_unchanged(self):
        def text(node):
            if isinstance(node, str):
                return unescape(node)
            if set(node.attrs.get("class", "").split()) & {"code-toolbar", "code-line-numbers"}:
                return ""
            return "".join(text(child) for child in node.children)

        source_text = text(validate_source(self.root, self.source))
        rendered = transform_html(render_code_samples(imported_html(self.root, self.source, "exact-")))
        parsed = SourceHTML()
        parsed.feed(rendered)
        self.assertEqual(text(parsed.root), source_text)

    def test_primary_highlights_preserve_entities_whitespace_and_inline_formatting_without_marking_code(self):
        source = '<p>Keep  this <strong>exact &amp; useful</strong>\n rule with <code>client.close()</code>.</p><pre><code>Keep this exact</code></pre>'
        result = highlight_prose(source, ["this exact & useful rule with client.close()."])
        original, marked = Teaching(), Teaching()
        original.feed(source)
        marked.feed(result)
        self.assertEqual("".join(original.text), "".join(marked.text))
        self.assertEqual(original.code, marked.code)
        self.assertIn('<strong><mark class="study-highlight">exact </mark>', result)
        self.assertIn('<code>client.close()</code>', result)
        self.assertNotRegex(result, r'<code>[^<]*<mark')
        self.assertIn("\n", result)

    def test_reading_time_metadata_remains_targetable_without_changing_service_durations(self):
        self.write_source(
            '<section id="2-unit"><ul class="metadata page-metadata">'
            '<li>8 minutes</li></ul><p>Retries can take 8 minutes.</p>'
            '<ul class="service-behavior"><li>Wait 8 minutes before retrying.</li></ul>'
            '<pre><code>timeout_minutes = 8</code></pre></section>'
        )
        rendered = imported_html(self.root, self.source, "reading-time-")
        self.assertIn('<ul class="page-metadata"><li>8 minutes</li></ul>', rendered)
        self.assertIn('<p>Retries can take 8 minutes.</p>', rendered)
        self.assertIn('<ul><li>Wait 8 minutes before retrying.</li></ul>', rendered)
        self.assertIn('timeout_minutes = 8', rendered)

    def test_highlight_selection_errors_are_explicit_and_never_fall_back_to_hidden_notes(self):
        for source, selected, error in [
            ("<p>One definition.</p>", ["Missing definition."], "found 0"),
            ("<p>Same definition.</p><p>Same definition.</p>", ["Same definition."], "found 2"),
            ("<p><code>client.close()</code></p>", ["client.close()"], "not only code"),
            ("<h2>Heading only</h2>", ["Heading only"], "found 0"),
        ]:
            with self.subTest(selected=selected):
                with self.assertRaisesRegex(ValueError, error):
                    highlight_prose(source, selected)
        for lesson in self.manifest["lessons"]:
            del lesson["sources"][0]["highlights"]
        self.save_manifest()
        with self.assertRaisesRegex(ValueError, "primary prose highlight"):
            self.compose()

    def test_ids_and_local_links_are_namespaced_and_rebased(self):
        html = imported_html(self.root, self.source, "unit-one-")
        parsed = Teaching()
        parsed.feed(html)
        self.assertIn("unit-one-concept", parsed.ids)
        self.assertIn("#unit-one-concept", parsed.hrefs)
        self.assertIn("#unit-one-unit", parsed.hrefs)
        self.assertIn("assets/official-learn/other.html#next", parsed.hrefs)
        self.assertEqual(parsed.images, ["assets/official-learn/diagram.svg"])
        self.assertIn('role="heading"', html)
        self.assertNotRegex(html, r"<h[1-4]\b")

    def test_python_standalone_unit_is_extracted_without_page_shell(self):
        self.write_source(
            '<html><body><header>Not teaching</header><main id="unit">'
            '<h1>Python source</h1><p>Actual Python instruction.</p>'
            '<pre><code>with resource:\n    work()</code></pre></main></body></html>'
        )
        self.source["fragment"] = "unit"
        html = imported_html(self.root, self.source, "python-")
        self.assertIn("Actual Python instruction.", html)
        self.assertNotIn("Not teaching", html)
        parsed = Teaching()
        parsed.feed(render_code_samples(html))
        self.assertEqual(parsed.code, ["with resource:\n    work()"])

    def test_pre_highlight_markup_is_not_mistaken_for_literal_source_code(self):
        self.write_source(
            '<section id="2-unit"><div class="language-python highlighter-rouge">'
            '<pre class="highlight" id="sample"><code><span class="nb">print</span>'
            '(<span class="s">"&lt;exact&gt;"</span>)\n\n</code></pre>'
            '</div><pre>plain &amp; exact</pre></section>'
        )
        html = imported_html(self.root, self.source, "highlight-")
        rendered = render_code_samples(html)
        parsed = Teaching()
        parsed.feed(rendered)
        self.assertEqual(parsed.code, ['print("<exact>")\n\n', "plain & exact"])
        self.assertIn('data-language="python"', rendered)
        self.assertIn('id="highlight-sample"', rendered)
        self.assertEqual(rendered.count("data-copy-code"), 2)

    def test_active_markup_events_and_dangerous_urls_are_sanitized(self):
        self.write_source(
            '<section id="2-unit"><h2 onclick="evil()">Safe teaching</h2>'
            '<script>evil()</script><iframe src="https://evil.test"></iframe>'
            '<a href="java&#115;cript:evil()" onmouseover="evil()">Safe link text</a>'
            '<a href="data:text/html,evil">Data link</a>'
            '<a href="https://learn.microsoft.com/docs">Good link</a>'
            '<p style="display:none" hidden>Visible instruction</p></section>'
        )
        html = imported_html(self.root, self.source, "safe-")
        self.assertNotRegex(html, r"evil|onclick|onmouseover|javascript:|data:text|<iframe|<script|style=|hidden")
        self.assertIn("Safe link text", html)
        self.assertIn("Visible instruction", html)
        self.assertIn('href="https://learn.microsoft.com/docs"', html)

    def test_missing_duplicate_unknown_and_incomplete_mappings_fail_explicitly(self):
        variants = [
            (lambda: self.manifest["lessons"].pop(), "Missing official source mappings"),
            (lambda: self.manifest["lessons"].append(deepcopy(self.manifest["lessons"][0])), "Duplicate source lesson"),
            (lambda: self.manifest["lessons"][0].update(lesson="guide-unknown.html"), "Unknown source lesson"),
            (lambda: self.manifest["lessons"][0].update(sources=[]), "no official sources"),
            (lambda: self.manifest["lessons"][0].update(note=""), "scope note"),
        ]
        original = deepcopy(self.manifest)
        for mutation, error in variants:
            with self.subTest(error=error):
                self.manifest = deepcopy(original)
                mutation()
                self.save_manifest()
                with self.assertRaisesRegex(ValueError, error):
                    load_sources(self.root, self.paths)
        with self.assertRaisesRegex(ValueError, "36 published"):
            load_sources(self.root, self.paths[:-1])

    def test_hash_fragment_license_source_url_and_path_failures_are_explicit(self):
        variants = [
            ("sha256", "0" * 64, "SHA256 mismatch"),
            ("fragment", "missing", "one official source fragment"),
            ("license", "assets/missing-license", "Missing or unsafe"),
            ("path", "../outside.html", "Unsafe source asset"),
            ("path", "assets/../outside.html", "Unsafe source asset"),
            ("path", "assets\\official-learn\\module.html", "site-relative"),
            ("path", "assets/%2e%2e/outside.html", "Unsafe source asset"),
            ("url", "javascript:alert(1)", r"HTTP\(S\)"),
            ("url", "file:///local", r"HTTP\(S\)"),
            ("highlights", "not-a-list", "invalid prose highlights"),
            ("highlights", [""], "invalid prose highlights"),
        ]
        for field, value, error in variants:
            with self.subTest(field=field, value=value):
                source = dict(self.source, **{field: value})
                with self.assertRaisesRegex(ValueError, error):
                    imported_html(self.root, source, "bad-")

    def test_duplicate_source_ids_unsafe_and_missing_local_links_fail(self):
        for content, error in [
            ('<p id="x">One</p><p id="x">Two</p>', "Duplicate source ID"),
            ('<a href="../../../outside.html">Outside</a>', "Unsafe imported local URL"),
            ('<a href="missing.html">Missing</a>', "Missing imported local URL"),
            ('<img src="https://example.org/img.png" alt="Remote">', "available offline"),
        ]:
            with self.subTest(content=content):
                self.write_source('<section id="2-unit">' + content + '</section>')
                with self.assertRaisesRegex(ValueError, error):
                    imported_html(self.root, self.source, "bad-")

    def test_saved_anchor_reveal_handles_nested_details_without_touching_storage(self):
        script = source_anchor_script()
        self.assertIn('node.tagName === "DETAILS"', script)
        self.assertIn("node.open = true", script)
        self.assertIn('addEventListener("hashchange"', script)
        self.assertIn('addEventListener("click"', script)
        self.assertNotIn("Storage", script)

    def test_publishing_a_page_keeps_existing_content_when_replacement_fails(self):
        destination = self.root / "lesson.html"
        destination.write_text("Old page", encoding="utf-8")
        with patch("build_study_html.ARTIFACTS", self.root):
            with patch.object(Path, "replace", side_effect=OSError("Page is busy")):
                with self.assertRaisesRegex(OSError, "Page is busy"):
                    write_page(destination, "New page")
            self.assertEqual(destination.read_text(encoding="utf-8"), "Old page")
            self.assertEqual(list(self.root.glob("tmp*.html")), [])
            write_page(destination, "New page")
        self.assertEqual(destination.read_text(encoding="utf-8"), "New page")


if __name__ == "__main__":
    unittest.main()
