from hashlib import sha256
from html.parser import HTMLParser
import json
from pathlib import PurePosixPath
import re
from urllib.parse import unquote, urlsplit
import xml.etree.ElementTree as ET
from source_lessons import load_sources
from build_study_html import ARTIFACTS, PAGES, RETIRED_PAGES, ROOT

VOID_TAGS = {"area", "base", "br", "col", "embed", "hr", "img", "input",
             "link", "meta", "param", "source", "track", "wbr"}
PRIMARY_LINKS = [
    ("02-study-guide.html", "Home"),
    ("03-lab-workbook.html", "Labs"),
    ("12-exam-center.html", "Exam Center"),
]
FOOTER_LINKS = [
    ("#page-top", "Back to top ↑"),
]


class InspectPage(HTMLParser):
    def __init__(self, *, include_official=True):
        super().__init__(convert_charrefs=True)
        self.include_official = include_official
        self.official_depth = 0
        self.official_sources = []
        self.annotations = []
        self.ids = set()
        self.links = []
        self.assets = []
        self.stack = []
        self.errors = []
        self.code_blocks = []
        self.pre_depth = 0
        self.headings = []
        self.heading = None
        self.rows = []
        self.cell = None
        self.row = None
        self.details = []
        self.detail_stack = []
        self.current_pages = 0
        self.article_count = 0
        self.in_article = False
        self.in_header = False
        self.in_footer = False
        self.in_topic_menu = False
        self.header_links = []
        self.footer_links = []
        self.topic_links = []
        self.navigation_link = None
        self.top_navigation = 0
        self.contents_sidebars = 0
        self.exam_count = None
        self.code_languages = []
        self.copy_buttons = 0
        self.shell_groups = 0
        self.line_gutters = []
        self.gutter_depth = 0
        self.line_number = None
        self.exam_templates = 0
        self.template_depth = 0
        self.heading_in_template = False

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if not self.include_official and ("data-official-source" in attrs or self.official_depth):
            self.official_depth += int(tag not in VOID_TAGS)
            return
        if "data-official-source" in attrs:
            self.official_sources.append(attrs)
        self.current_pages += attrs.get("aria-current") == "page"
        if tag not in VOID_TAGS:
            self.stack.append(tag)
        if "id" in attrs:
            if attrs["id"] in self.ids:
                self.errors.append(f"Duplicate ID: {attrs['id']}")
            self.ids.add(attrs["id"])
        if tag == "nav" and attrs.get("id") == "topic-menu":
            self.in_topic_menu = True
        if tag == "a":
            self.links.append(attrs.get("href", ""))
            if self.in_topic_menu:
                self.topic_links.append(attrs)
            elif self.in_header or self.in_footer:
                self.navigation_link = {"attrs": attrs, "text": []}
                (self.header_links if self.in_header else self.footer_links).append(self.navigation_link)
        if tag in {"link", "script", "img"}:
            target = attrs.get("href") if tag == "link" else attrs.get("src")
            if target:
                self.assets.append(target)
        if tag == "article":
            self.article_count += 1
            self.in_article = True
            if "data-exam-id" in attrs:
                self.exam_count = int(attrs["data-exam-count"])
                if not re.fullmatch(r"[a-f0-9]{64}", attrs.get("data-exam-version", "")):
                    self.errors.append("Missing or invalid exam version fingerprint")
        if tag == "header":
            self.in_header = True
        if tag == "footer" and attrs.get("class") == "site-footer":
            self.in_footer = True
        if tag == "nav" and attrs.get("aria-label") == "Study sections":
            self.top_navigation += int(self.in_header)
        if tag == "aside" and attrs.get("class") == "sidebar":
            self.errors.append("Legacy study-library sidebar remains")
        if tag == "template":
            self.template_depth += 1
            self.exam_templates += int("data-exam-source" in attrs)
        if tag == "div" and attrs.get("class") == "code-block":
            self.code_languages.append(attrs.get("data-language"))
        if tag == "div" and "data-shell-tabs" in attrs:
            self.shell_groups += 1
        if tag == "button" and "data-copy-code" in attrs:
            self.copy_buttons += 1
        if tag == "div" and attrs.get("class") == "code-line-numbers":
            self.gutter_depth = len(self.stack)
            self.line_gutters.append([])
            if attrs.get("aria-hidden") != "true":
                self.errors.append("Line numbers must be hidden from assistive technology")
        if tag == "span" and self.gutter_depth:
            self.line_number = []
        if re.fullmatch(r"h[1-6]", tag):
            self.heading = []
            self.heading_in_template = self.template_depth > 0
        if tag == "pre":
            self.pre_depth += 1
            self.code_blocks.append([])
        if tag == "details":
            if attrs.get("class") in {"page-contents", "lesson-annotations", "topic-details"}:
                self.detail_stack.append(None)
                self.contents_sidebars += int(attrs.get("class") == "page-contents" and not self.in_article)
                if attrs.get("class") == "lesson-annotations":
                    self.annotations.append(attrs)
            else:
                detail = {"open": "open" in attrs, "tables": 0, "summaries": 0}
                self.details.append(detail)
                self.detail_stack.append(detail)
        if tag == "table":
            for detail in self.detail_stack:
                if detail is not None:
                    detail["tables"] += 1
        if tag == "summary" and self.detail_stack and self.detail_stack[-1] is not None:
            self.detail_stack[-1]["summaries"] += 1
        if tag == "tr":
            self.row = []
        if tag in {"td", "th"}:
            self.cell = []

    def handle_endtag(self, tag):
        if self.official_depth and not self.include_official:
            self.official_depth -= int(tag not in VOID_TAGS)
            return
        if not self.stack or self.stack[-1] != tag:
            self.errors.append(f"Mismatched closing tag: {tag}")
        else:
            self.stack.pop()
        if tag == "span" and self.line_number is not None:
            self.line_gutters[-1].append("".join(self.line_number))
            self.line_number = None
        if tag == "div" and self.gutter_depth and len(self.stack) < self.gutter_depth:
            self.gutter_depth = 0
        if re.fullmatch(r"h[1-6]", tag):
            heading = "".join(self.heading or [])
            self.headings.append(heading)
            if self.exam_count is not None and re.fullmatch(r"(?:Q\d+|S\d+\.\d+)(?: - Choose TWO)?", heading) and not self.heading_in_template:
                self.errors.append("A static exam question is exposed outside its inert source template")
            self.heading = None
        if tag == "template":
            self.template_depth -= 1
        if tag == "pre":
            self.pre_depth -= 1
        if tag == "details":
            self.detail_stack.pop()
        if tag == "article":
            self.in_article = False
        if tag == "header":
            self.in_header = False
        if tag == "nav":
            self.in_topic_menu = False
        if tag == "footer":
            self.in_footer = False
        if tag == "a":
            self.navigation_link = None
        if tag in {"td", "th"}:
            self.row.append("".join(self.cell or []))
            self.cell = None
        if tag == "tr":
            self.rows.append(self.row)
            self.row = None

    def handle_data(self, data):
        if self.official_depth and not self.include_official:
            return
        if self.pre_depth:
            self.code_blocks[-1].append(data)
        if self.heading is not None:
            self.heading.append(data)
        if self.cell is not None:
            self.cell.append(data)
        if self.line_number is not None:
            self.line_number.append(data)
        if self.navigation_link is not None:
            self.navigation_link["text"].append(data)

    def navigation_errors(self, output_name):
        errors = []
        for label, links, expected in (
            ("primary", self.header_links, PRIMARY_LINKS),
            ("footer", self.footer_links, FOOTER_LINKS),
        ):
            actual = [
                (link["attrs"].get("href"),
                 link["attrs"].get("aria-label") or "".join(link["text"]).strip())
                for link in links
            ]
            if actual != expected:
                errors.append(f"Unexpected {label} navigation: {actual}")
            for link in links:
                target = link["attrs"].get("href")
                if target == "#page-top":
                    continue
                expected_current = "page" if target == output_name else None
                if target == "02-study-guide.html" and (
                    output_name.startswith("guide-") or output_name in {"02-study-guide-full.html", "index.html"}
                ):
                    expected_current = "page"
                if target == "12-exam-center.html" and self.exam_count is not None:
                    expected_current = "true"
                if target == "03-lab-workbook.html" and (
                    output_name.startswith("lab-") or output_name == "03-lab-workbook-full.html"
                ):
                    expected_current = "page"
                if link["attrs"].get("aria-current") != expected_current:
                    errors.append(f"Incorrect active {label} link: {target}")
        return errors


def main():
    manifest = json.loads((ARTIFACTS / "html-conversion-manifest.json").read_text(encoding="utf-8"))
    pages = {}
    errors = []
    for source_name, source_hash in manifest["source_hashes"].items():
        if sha256((ROOT / source_name).read_bytes()).hexdigest() != source_hash:
            errors.append(f"{source_name}: original changed")
    published = set(manifest["outputs"].values()) | set(manifest["extra_outputs"])
    for retired in RETIRED_PAGES:
        if retired in published:
            errors.append(f"{retired}: retired supplemental page must not be published")
    summary = {"pages": 0, "preserved_code_blocks": 0, "table_rows": 0,
               "paper_questions": 0, "case_questions": 0, "collapsed_answer_keys": 0,
               "top_navigation_pages": 0, "contents_sidebars": 0, "interactive_exams": 0,
               "editor_style_code_blocks": 0, "inert_exam_banks": 0, "architecture_diagrams": 0,
               "collapsed_teaching_sections": 0, "shell_tab_groups": 0}
    for source_name, output_name in manifest["outputs"].items():
        source_bytes = (ROOT / source_name).read_bytes()
        source = source_bytes.decode("utf-8").replace("\r\n", "\n").replace("\r", "\n")
        rendered_html = (PAGES / output_name).read_text(encoding="utf-8")
        # Compare the original Markdown against only the preserved annotation layer.
        # Imported instruction is independently checked below, not mistaken for loss
        # or reordering of the original code, tables, and answer disclosures.
        page = InspectPage(include_official=False)
        page.feed(rendered_html)
        page.close()
        complete = InspectPage()
        complete.feed(rendered_html)
        complete.close()
        pages[output_name] = complete
        asset_paths = {urlsplit(asset).path for asset in page.assets}
        errors.extend(f"{output_name}: {error}" for error in page.errors)
        if page.stack:
            errors.append(f"{output_name}: unclosed tags {page.stack}")
        errors.extend(f"{output_name}: {error}" for error in page.navigation_errors(output_name))
        if page.current_pages != 1 or page.article_count != 1:
            errors.append(f"{output_name}: invalid page/navigation structure")
        if page.top_navigation != 1 or page.contents_sidebars != 1:
            errors.append(f"{output_name}: missing top navigation or collapsible contents sidebar")
        snippet_matches = list(re.finditer(r"```([^\n]*)\n(.*?)```", source, re.S))
        source_snippets = [(match[1], match[2]) for match in snippet_matches]
        shell_pairs = sum(
            first[1].strip() == "bash" and second[1].strip() == "powershell"
            and not source[first.end():second.start()].strip()
            for first, second in zip(snippet_matches, snippet_matches[1:])
        )
        source_blocks = [code for _, code in source_snippets]
        actual_blocks = ["".join(block) for block in page.code_blocks]
        if [block.rstrip("\n") for block in source_blocks] != [
            block.rstrip("\n") for block in actual_blocks
        ]:
            errors.append(f"{output_name}: code content changed")
        if page.code_languages != [language.strip() or "text" for language, _ in source_snippets]:
            errors.append(f"{output_name}: missing code panel or incorrect language label")
        if page.shell_groups != shell_pairs:
            errors.append(f"{output_name}: missing paired Bash/PowerShell tabs")
        if page.copy_buttons != len(source_blocks) - shell_pairs:
            errors.append(f"{output_name}: missing code copy controls")
        expected_gutters = [
            [str(number) for number in range(1, max(1, len(code.splitlines())) + 1)]
            for code in source_blocks
        ]
        if page.line_gutters != expected_gutters:
            errors.append(f"{output_name}: incorrect line numbers")
        if source_blocks and "assets/code-snippets.js" not in asset_paths:
            errors.append(f"{output_name}: missing code copy script")
        without_code = re.sub(r"```[^\n]*\n.*?```", "", source, flags=re.S)
        source_rows = [
            line for line in without_code.splitlines()
            if line.strip().startswith("|") and line.strip().endswith("|")
            and not re.fullmatch(r"\|(?:\s*:?-+:?\s*\|)+", line.strip())
        ]
        if len(page.rows) != len(source_rows):
            errors.append(f"{output_name}: table row loss {len(page.rows)} != {len(source_rows)}")
        paper_questions = sum(bool(re.fullmatch(r"Q\d+(?: - Choose TWO)?", heading))
                              for heading in page.headings)
        case_questions = sum(bool(re.fullmatch(r"S\d+\.\d+", heading))
                             for heading in page.headings)
        expected_paper = len(re.findall(r"^### Q\d+(?: - Choose TWO)?$", source, re.M))
        expected_case = len(re.findall(r"^### S\d+\.\d+$", source, re.M))
        if paper_questions != expected_paper or case_questions != expected_case:
            errors.append(f"{output_name}: question heading loss")
        question_count = expected_paper + expected_case
        if question_count and (
            page.exam_count != question_count or "assets/practice-exam.js" not in asset_paths
            or page.exam_templates != 1
        ):
            errors.append(f"{output_name}: missing interactive exam metadata or script")
        if not question_count and page.exam_count is not None:
            errors.append(f"{output_name}: unexpected interactive exam")
        expected_answers = re.findall(
            r"^\| (\d+(?:\.\d+)?) \| ([A-E](?:, [A-E])*) \| ([CDIS]\d+(?:, [CDIS]\d+)*) \|",
            source, re.M,
        )
        actual_answers = [
            tuple(cell.strip() for cell in row[:3])
            for row in page.rows if len(row) >= 3
            and re.fullmatch(r"\d+(?:\.\d+)?", row[0].strip())
            and re.fullmatch(r"[A-E](?:, [A-E])*", row[1].strip())
            and re.fullmatch(r"[CDIS]\d+(?:, [CDIS]\d+)*", row[2].strip())
        ]
        if actual_answers != expected_answers:
            errors.append(f"{output_name}: answer key changed")
        if len(page.details) != source.count("<details>"):
            errors.append(f"{output_name}: answer disclosure loss")
        if any(detail["open"] or detail["summaries"] != 1
               for detail in page.details):
            errors.append(f"{output_name}: answer disclosure not collapsed/structured correctly")
        if question_count and any(detail["tables"] < 1 for detail in page.details):
            errors.append(f"{output_name}: exam answer disclosure is missing its table")
        summary["pages"] += 1
        summary["preserved_code_blocks"] += len(actual_blocks)
        summary["table_rows"] += len(page.rows)
        summary["paper_questions"] += paper_questions
        summary["case_questions"] += case_questions
        summary["collapsed_answer_keys" if question_count else "collapsed_teaching_sections"] += len(page.details)
        summary["top_navigation_pages"] += page.top_navigation
        summary["contents_sidebars"] += page.contents_sidebars
        summary["interactive_exams"] += int(page.exam_count is not None)
        summary["editor_style_code_blocks"] += len(page.code_languages)
        summary["shell_tab_groups"] += page.shell_groups
        summary["inert_exam_banks"] += page.exam_templates
    summary["lesson_pages"] = 0
    for output_name in manifest.get("extra_outputs", []):
        page = InspectPage()
        page.feed((PAGES / output_name).read_text(encoding="utf-8"))
        page.close()
        pages[output_name] = page
        errors.extend(f"{output_name}: {error}" for error in page.errors)
        errors.extend(f"{output_name}: {error}" for error in page.navigation_errors(output_name))
        if page.stack or page.current_pages != 1 or page.article_count != 1:
            errors.append(f"{output_name}: invalid lesson/page structure")
        expected_contents = 0 if output_name in {"02-study-guide.html", "index.html"} else 1
        if page.top_navigation != 1 or page.contents_sidebars != expected_contents:
            errors.append(f"{output_name}: unexpected navigation or Contents disclosure count")
        if page.copy_buttons != len(page.code_blocks) - page.shell_groups:
            errors.append(f"{output_name}: missing lesson copy controls")
        summary["shell_tab_groups"] += page.shell_groups
        summary["pages"] += 1
        summary["lesson_pages"] += int(output_name.startswith("guide-"))
        summary["top_navigation_pages"] += page.top_navigation
        summary["contents_sidebars"] += page.contents_sidebars
    lesson_paths = [name for name in manifest.get("extra_outputs", []) if name.startswith("guide-")]
    for name, page in pages.items():
        topics = [entry.get("href") for entry in page.topic_links]
        current = [entry.get("href") for entry in page.topic_links if entry.get("aria-current") == "true"]
        if topics != lesson_paths:
            errors.append(f"{name}: topic menu does not list every lesson in order")
        if current != ([name] if name in lesson_paths else []):
            errors.append(f"{name}: topic menu marks the wrong current lesson")
    mappings = load_sources(ROOT, lesson_paths)
    for name in ["02-study-guide-full.html"] + lesson_paths:
        page = pages[name]
        expected = [source for lesson in lesson_paths if name == lesson or name == "02-study-guide-full.html"
                    for source in mappings[lesson]["sources"]]
        actual = [(entry["data-official-source"], entry.get("data-source-fragment"), entry.get("data-source-sha256"))
                  for entry in page.official_sources]
        if actual != [(entry["path"], entry["fragment"], entry["sha256"]) for entry in expected]:
            errors.append(f"{name}: inline official source provenance/order mismatch")
        if len(page.annotations) != (36 if name == "02-study-guide-full.html" else 1):
            errors.append(f"{name}: missing extra explanation disclosure")
        if any("open" in entry for entry in page.annotations):
            errors.append(f"{name}: extra explanations must be initially closed")
        errors.extend(f"{name}: {error}" for error in page.errors)
    diagrams = set()
    for name, page in pages.items():
        for href in page.links + page.assets:
            parts = urlsplit(href)
            if parts.scheme or parts.netloc:
                if href in page.assets:
                    errors.append(f"{name}: remote asset prevents offline use: {href}")
                continue
            target_name = unquote(parts.path) or name
            path = PurePosixPath(target_name)
            target = ROOT.joinpath(*path.parts)
            exists = target_name in published if len(path.parts) == 1 and path.suffix == ".html" else target.is_file()
            if not exists:
                errors.append(f"{name}: missing local target {href}")
            if target.is_file() and target_name.startswith("assets/diagrams/") and target_name.endswith(".svg"):
                diagrams.add(target_name)
            if target_name.endswith(".md"):
                errors.append(f"{name}: unconverted Markdown link {href}")
            if parts.fragment and target_name in pages:
                if unquote(parts.fragment) not in pages[target_name].ids:
                    errors.append(f"{name}: missing anchor {href}")
    namespace = {"svg": "http://www.w3.org/2000/svg"}
    for diagram in sorted(diagrams):
        root = ET.parse(ROOT.joinpath(*PurePosixPath(diagram).parts)).getroot()
        if not root.get("viewBox") or root.find("svg:title", namespace) is None or root.find("svg:desc", namespace) is None:
            errors.append(f"{diagram}: missing scalable dimensions or accessible description")
        if root.findall(".//svg:script", namespace):
            errors.append(f"{diagram}: unexpected diagram script")
    summary["architecture_diagrams"] = len(diagrams)
    if summary["paper_questions"] != 120 or summary["case_questions"] != 18:
        errors.append("Expected all 138 questions")
    summary["markdown_originals"] = "unchanged" if not any(
        "original changed" in error for error in errors
    ) else "changed"
    summary["errors"] = errors
    (ARTIFACTS / "html-validation.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))
    if errors:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
