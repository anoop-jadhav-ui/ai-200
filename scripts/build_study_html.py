from hashlib import sha256
from html import escape, unescape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from tempfile import NamedTemporaryFile
from urllib.parse import urlsplit, urlunsplit
from xml.etree import ElementTree

import markdown
from markdown.extensions.toc import slugify
import pygments
from pygments import highlight
from pygments.formatters import HtmlFormatter
from pygments.lexers import get_lexer_by_name
from pygments.util import ClassNotFound
from study_visuals import write_diagrams
from guide_lessons import H2_TO_H4, chapter_position, dashboard_body, lesson_body, plain, split_guide, topic_menu
from source_lessons import SourceHTML, compose_sources

ROOT = Path(__file__).resolve().parents[1]
APP_VERSION = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))["version"]
ARTIFACTS = ROOT / ".build"
PAGES = ARTIFACTS / "pages"
LESSON_NOTES = "assets/lesson-notes.md"
LAB_SOURCE = "03-lab-workbook.md"
LAB_INDEX = "03-lab-workbook.html"
LAB_FULL = "03-lab-workbook-full.html"
LABS = []
LAB_SECTIONS = {}
SECTIONS = [
    ("02-study-guide.md", "Study guide"),
    ("03-lab-workbook.md", "Lab workbook"),
    ("12-exam-center.md", "Exam Center"),
    ("04-practice-exam-a.md", "Paper A: foundations"),
    ("05-practice-exam-b.md", "Paper B: scenarios"),
    ("09-practice-exam-c.md", "Paper C: challenge"),
    ("11-service-and-integration-scenarios.md", "Integrated case studies"),
]
OUTPUTS = {
    source: Path(source).with_suffix(".html").name
    for source, _ in SECTIONS
}
RETIRED_PAGES = {
    "overview.html": "Overview",
    "01-topic-based-plan.html": "Topic-based plan",
    "08-worked-implementation-examples.html": "Worked examples",
    "06-revision-and-readiness.html": "Revision and readiness",
    "07-reference-library.html": "Reference library",
    "10-review-findings.html": "Content coverage",
}
PRIMARY_MENU = [
    ("03-lab-workbook.md", "Labs", "labs"),
]
FOOTER_LINKS = []
EXAMS = {
    "04-practice-exam-a.md": 40,
    "05-practice-exam-b.md": 40,
    "09-practice-exam-c.md": 40,
    "11-service-and-integration-scenarios.md": 18,
}
# Preserve deployed attempt IDs only for these exact question-bank fingerprints.
LEGACY_EXAM_VERSIONS = {
    "49a178431539988104a22badbf970780a282ce8424146c0ad64936d3bb1de0a3":
        "77c1b057297a05968c40e679019eb8cf8dea7f0a5ee805f8e02ededc0caf616c",
    "d5fc7c358806d5f5402fd20002499cd9721049ad0c364bed9bcc6ef3df4f24de":
        "3d733f23fcfef1b606db2b36d59fc04961598c6655952436f9008d8ece81910c",
    "f9a051f3c9aaf1050e7e84a2a326a2582b3684f37e57871ab82868f342441c7c":
        "3b6d7d295413e128f177c9cea176ddf1931da3c851f375749b4d441835e25b36",
    "e34dac11453dbe41f584c3503d5f21f34c530c7b2ce8225225597ce87c125544":
        "ca3b8617ea0ff450e113cd735a27a4634bb61ba426f0c44165c6604bedb78282",
}
LANGUAGE_LABELS = {
    "python": "Python", "bash": "Bash", "powershell": "PowerShell", "json": "JSON", "sql": "SQL",
    "yaml": "YAML", "dockerfile": "Dockerfile", "text": "Plain text", "kusto": "KQL / Kusto",
}
EXAM_NAMES = {
    "04-practice-exam-a.md": "Paper A / Foundations",
    "05-practice-exam-b.md": "Paper B / Scenarios",
    "09-practice-exam-c.md": "Paper C / Challenge",
    "11-service-and-integration-scenarios.md": "Integrated case practice",
}
GUIDE = None
SECTION_LABELS = {}

ICONS = {
    "brand": '<path fill="currentColor" d="M7 19a4.5 4.5 0 0 1-.7-8.95 6 6 0 0 1 11.45-1.4A5.2 5.2 0 0 1 18 19Z"></path><path class="brand-code" d="m10 11-2 2 2 2m4-4 2 2-2 2"></path>',
    "guide": '<path d="M12 5v15M3 4h5a4 4 0 0 1 4 2 4 4 0 0 1 4-2h5v15h-5a4 4 0 0 0-4 2 4 4 0 0 0-4-2H3z"></path>',
    "menu": '<path d="M4 6h16M4 12h16M4 18h16"></path>',
    "saved": '<path d="M6 3h12v18l-6-4-6 4z"></path>',
    "highlights": '<path d="m9 11 8-8 4 4-8 8m-4-4 4 4-3 3H6v-4zM3 21h9"></path>',
    "settings": '<path d="M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3M2 14h4m4-6h4m4 8h4"></path>',
    "download": '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"></path>',
    "person": '<circle cx="12" cy="8" r="4"></circle><path d="M4 21a8 8 0 0 1 16 0"></path>',
    "exams": '<path d="M8 3H5v18h14V3h-3M8 2h8v4H8zM8 11h8M8 16h5"></path>',
    "home": '<path d="m3 10 9-7 9 7M5 9v12h14V9M9 21v-8h6v8"></path>',
    "plan": '<path d="M8 5h13M8 12h13M8 19h13M3 5h.01M3 12h.01M3 19h.01"></path>',
    "code": '<path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18"></path>',
    "labs": '<path d="M9 3h6M10 3v6L4 19a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2L14 9V3M7 15h10"></path>',
    "check": '<path d="m4 12 5 5L20 6"></path>',
    "review": '<circle cx="10" cy="10" r="6"></circle><path d="m15 15 6 6"></path>',
    "info": '<circle cx="12" cy="12" r="9"></circle><path d="M12 11v6M12 7h.01"></path>',
    "tip": '<path d="M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0c-1 1-1 2-1 4H9c0-2 0-3-1-4"></path>',
    "warning": '<path d="m12 3 10 18H2zM12 9v5M12 17h.01"></path>',
}


def action_icon(name, css=""):
    return (
        f'<svg class="action-icon {css}" aria-hidden="true" focusable="false" '
        'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
        f'stroke-linecap="round" stroke-linejoin="round">{ICONS[name]}</svg>'
    )


def asset_url(name):
    data = (ROOT / name).read_bytes()
    if name.endswith((".js", ".css", ".svg", ".webmanifest")):
        # Line endings depend on the checkout, so hash text assets without them.
        data = data.replace(b"\r\n", b"\n")
    digest = sha256(data).hexdigest()[:12]
    return f"{name}?v={digest}"


def render_diagram(match):
    image = match[1]
    caption = re.search(r'alt="([^"]*)"', image)
    if caption is None:
        raise ValueError("A study diagram needs alternative text")
    text = caption[1]
    original = re.search(r'src="([^"]*)"', image)[1]
    target = asset_url(original)
    compact = ElementTree.parse(ROOT / original).getroot().get("data-layout") == "compact"
    css = "study-diagram diagram-compact" if compact else "study-diagram"
    kicker = "Scenario map" if "/case-" in original else "Visual overview"
    image = image.replace(f'src="{original}"', f'src="{target}"')
    return (
        f'<figure class="{css}"><div class="diagram-scroll" role="region" '
        f'aria-label="{text}" tabindex="0">{image}</div>'
        f'<figcaption><span class="diagram-kicker">{kicker}</span><span>{text}</span><a href="{target}" target="_blank" rel="noopener noreferrer">Open diagram &nearr;</a></figcaption></figure>'
    )


def code_copy_controls(label):
    return (
        '<span class="code-copy-status" role="status" aria-atomic="true"></span>'
        f'<button type="button" class="code-copy" data-copy-code aria-label="Copy {label} code">'
        '<svg class="action-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="9" y="9" width="12" height="12" rx="2"></rect><path d="M5 15H3V3h12v2"></path></svg><span>Copy</span></button>'
    )


def render_code_block(match, *, copy=True):
    language = match[1] or "text"
    code = unescape(match[2])
    aliases = {"azurecli": "bash", "azcli": "bash", "console": "text", "kusto": "text"}
    try:
        lexer = get_lexer_by_name(aliases.get(language, language), stripnl=False, ensurenl=False)
    except ClassNotFound:
        lexer = get_lexer_by_name("text", stripnl=False, ensurenl=False)
    label = escape(LANGUAGE_LABELS.get(language, lexer.name))
    formatted = highlight(code, lexer, HtmlFormatter(nowrap=True))
    if not code.endswith("\n") and formatted.endswith("\n"):
        formatted = formatted[:-1]
    numbers = "".join(f"<span>{number}</span>" for number in range(1, max(1, len(code.splitlines())) + 1))
    return (
        f'<div class="code-block" data-language="{escape(language, quote=True)}">'
        '<div class="code-toolbar">'
        f'<span class="code-language">{label}</span>'
        f'{code_copy_controls(label) if copy else ""}'
        '</div>'
        f'<div class="code-scroll" role="region" aria-label="{label} code sample" tabindex="0">'
        f'<div class="code-content"><div class="code-line-numbers" aria-hidden="true">{numbers}</div>'
        f'<pre><code class="language-{escape(language, quote=True)}">{formatted}</code></pre>'
        '</div></div></div>'
    )


def render_code_samples(content):
    blocks = list(re.finditer(
        r'<pre><code(?: class="language-([^"]+)")?>([\s\S]*?)</code></pre>', content,
    ))
    output = []
    cursor = index = groups = 0
    while index < len(blocks):
        first = blocks[index]
        second = blocks[index + 1] if index + 1 < len(blocks) else None
        output.append(content[cursor:first.start()])
        if (first[1] == "bash" and second is not None and second[1] == "powershell"
                and not content[first.end():second.start()].strip()):
            groups += 1
            prefix = f"code-shell-{groups}"
            tabs, panels = [], []
            for block, label in ((first, "Bash"), (second, "PowerShell")):
                panel_id = f"{prefix}-{block[1]}"
                tabs.append(
                    f'<button type="button" class="shell-tab" data-shell-tab="{block[1]}" '
                    f'id="{panel_id}-tab" aria-controls="{panel_id}">{label}</button>'
                )
                panels.append(
                    f'<div class="shell-panel" id="{panel_id}" data-shell-panel="{block[1]}">'
                    f'{render_code_block(block, copy=False)}</div>'
                )
            output.append(
                '<div class="shell-tabs" data-shell-tabs>'
                '<div class="code-toolbar shell-toolbar" hidden>'
                f'<div class="shell-tablist" aria-label="Shell language">{"".join(tabs)}</div>'
                f'{code_copy_controls("Bash")}</div>{content[first.end():second.start()].join(panels)}</div>'
            )
            cursor = second.end()
            index += 2
        else:
            output.append(render_code_block(first))
            cursor = first.end()
            index += 1
    return "".join(output) + content[cursor:]


class StudyHTML(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.output = []

    def handle_starttag(self, tag, attrs):
        if tag == "table":
            self.output.append(
                '<div class="table-wrap" role="region" '
                'aria-label="Scrollable study table" tabindex="0">'
            )
        updated = []
        for key, value in attrs:
            if tag == "a" and key == "href":
                parts = urlsplit(value)
                if not parts.scheme and not parts.netloc and parts.path.endswith(".md"):
                    if parts.path not in OUTPUTS:
                        raise ValueError(f"Unknown Markdown target: {value}")
                    value = urlunsplit(("", "", OUTPUTS[parts.path], parts.query, parts.fragment))
                parts = urlsplit(value)
                if GUIDE and not parts.scheme and not parts.netloc and parts.path == "02-study-guide.html" and parts.fragment in GUIDE["sections"]:
                    value = urlunsplit(("", "", GUIDE["sections"][parts.fragment], parts.query, parts.fragment))
            updated.append((key, value))
        attributes = "".join(
            f" {key}" if value is None else f' {key}="{escape(value, quote=True)}"'
            for key, value in updated
        )
        self.output.append(f"<{tag}{attributes}>")

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)

    def handle_endtag(self, tag):
        self.output.append(f"</{tag}>")
        if tag == "table":
            self.output.append("</div>")

    def handle_data(self, data):
        self.output.append(data)

    def handle_entityref(self, name):
        self.output.append(f"&{name};")

    def handle_charref(self, name):
        self.output.append(f"&#{name};")

    def handle_comment(self, data):
        self.output.append(f"<!--{data}-->")


def transform_html(content):
    transformed = StudyHTML()
    transformed.feed(content)
    transformed.close()
    return "".join(transformed.output)


def source_anchor_script():
    return """<script>
(() => {
  function reveal(hash) {
    let id;
    try { id = decodeURIComponent(hash.replace(/^#/, "")); } catch (_) { return; }
    const target = document.getElementById(id);
    if (!target) return;
    for (let node = target.parentElement; node; node = node.parentElement) {
      if (node.tagName === "DETAILS") node.open = true;
    }
  }
  reveal(location.hash);
  window.addEventListener("hashchange", () => reveal(location.hash));
  document.addEventListener("click", event => {
    const anchor = event.target.closest("a[href]");
    if (!anchor) return;
    const url = new URL(anchor.href, location.href);
    if (url.pathname === location.pathname && url.search === location.search) reveal(url.hash);
  });
})();
</script>"""


def page_kind_for(source_name):
    if source_name in EXAMS:
        return "exam"
    return "center" if source_name == "12-exam-center.md" else "reading"


def exam_version(content):
    parser = SourceHTML()
    parser.feed(markdown.markdown(
        content.replace("<details>", '<details markdown="1">'),
        extensions=["fenced_code", "tables", "md_in_html", "sane_lists"],
    ))

    def text(node):
        return unescape(node) if isinstance(node, str) else "".join(text(child) for child in node.children)

    def canonical(node):
        return [node.tag, text(node),
                [[image.attrs.get("src"), image.attrs.get("alt")]
                 for image in node.walk() if image.tag == "img"]]

    children = [node for node in parser.root.children if not isinstance(node, str)]
    payload = []
    # Match the question and shared-context boundaries used by the exam simulator.
    for index, node in enumerate(children):
        title = text(node).strip()
        if ((node.tag == "h3" and re.match(
                r"^(?:Q\d+|S\d+\.\d+)(?: - Choose TWO)?$|^Shared scenario for Q\d+[-\u2013]Q\d+$", title))
                or (node.tag == "h2" and re.match(r"^Case \d+ - ", title))):
            section = [canonical(node)]
            for sibling in children[index + 1:]:
                if sibling.tag in {"h1", "h2", "h3", "hr"}:
                    break
                section.append(canonical(sibling))
            payload.append(section)
    for row in parser.root.walk():
        if row.tag != "tr":
            continue
        cells = [child for child in row.children if not isinstance(child, str) and child.tag == "td"]
        if (len(cells) >= 5 and re.fullmatch(r"\d+(?:\.\d+)?", text(cells[0]).strip())
                and re.fullmatch(r"[A-E](?:, [A-E])*", text(cells[1]).strip())):
            payload.append(["key", *[canonical(cell) for cell in cells[:4]]])
    version = sha256(json.dumps(payload, separators=(",", ":")).encode("utf-8")).hexdigest()
    return LEGACY_EXAM_VERSIONS.get(version, version)


def render_content(source_name, content):
    def legacy_heading_slug(value, separator):
        # Keep published anchors and saved section IDs when headings are renamed.
        if source_name == "02-study-guide.md":
            value = re.sub(r"^([1-5])(?=\.)", lambda match: str(int(match[1]) - 1), value)
        elif source_name == "03-lab-workbook.md" and value == "Implementation code":
            value = "Worked implementation companion"
        elif source_name == "03-lab-workbook.md" and value == "Hands-on labs":
            value = "Low-cost, step-by-step lab workbook"
        return slugify(value, separator)

    prepared = content.replace("<details>", '<details markdown="1">')
    renderer = markdown.Markdown(
        extensions=["fenced_code", "tables", "md_in_html", "toc", "sane_lists", "admonition"],
        extension_configs={"toc": {
            "toc_depth": "2-4" if source_name == "02-study-guide.md" else "2-3",
            "slugify": legacy_heading_slug,
        }},
        output_format="html",
    )
    converted = renderer.convert(prepared)
    callout_icons = {"note": "info", "tip": "tip", "important": "info", "warning": "warning"}
    converted = re.sub(
        r'(<div class="admonition (note|tip|important|warning)">\s*<p class="admonition-title">)',
        lambda match: match[1] + action_icon(callout_icons[match[2]]),
        converted,
    )
    converted = render_code_samples(converted)
    converted = re.sub(
        r'<p>(<img\b[^>]*src="assets/diagrams/[^"]+\.svg"[^>]*>)</p>',
        render_diagram,
        converted,
    )
    body = transform_html(converted)
    return body, renderer.toc


def guide_links(body, current):
    def replace(match):
        target = unescape(match[1])
        parts = urlsplit(target)
        if not parts.scheme and not parts.netloc and parts.path in ("", "02-study-guide.html"):
            page = GUIDE["sections"].get(parts.fragment)
            if page:
                target = urlunsplit(("", "", "" if page == current else page, parts.query, parts.fragment))
        return f'href="{escape(target, quote=True)}"'
    return re.sub(r'href="([^"]+)"', replace, body)


def split_labs(body):
    headings = list(re.finditer(r'^<h2 id="([^"]+)">(L\d+ - .+?)</h2>$', body, re.M))
    if [match[2].split(" ", 1)[0] for match in headings] != [f"L{i}" for i in range(13)]:
        raise ValueError("Expected one section each for labs L0-L12")
    evidence = body.index('<h2 id="evidence-sheet">', headings[-1].end())
    labs, sections = [], {"evidence-sheet": LAB_FULL}
    for index, heading in enumerate(headings):
        end = headings[index + 1].start() if index + 1 < len(headings) else evidence
        path = f"lab-{heading[1]}.html"
        content = heading[0].replace("<h2 ", "<h1 ", 1).replace("</h2>", "</h1>") + body[heading.end():end]
        parser = SourceHTML()
        parser.feed(content)
        for node in parser.root.walk():
            if identifier := node.attrs.get("id"):
                if identifier in sections:
                    raise ValueError(f"Duplicate lab anchor: {identifier}")
                sections[identifier] = path
        labs.append({"path": path, "title": plain(heading[2]), "body": content})
    return body[:headings[0].start()], labs, sections


def lab_links(body, current):
    def replace(match):
        url = urlsplit(unescape(match[1]))
        if url.scheme or url.netloc or url.path not in ("", LAB_INDEX) or not url.fragment:
            return match[0]
        target = LAB_SECTIONS.get(url.fragment, LAB_INDEX if url.path or current != LAB_INDEX else "")
        return f'href="{escape(urlunsplit(("", "", "" if target == current else target, url.query, url.fragment)), quote=True)}"'
    return re.sub(r'href="([^"]+)"', replace, body)


def lab_redirect_script():
    routes = json.dumps(LAB_SECTIONS).replace("<", "\\u003c")
    return f"""<script>
(() => {{
  const routes = {routes};
  function redirect() {{
    let id;
    try {{ id = decodeURIComponent(location.hash.slice(1)); }} catch (_) {{ return; }}
    if (!Object.hasOwn(routes, id)) return;
    document.documentElement.dataset.guideRedirecting = "true";
    location.replace(routes[id] + location.search + location.hash);
  }}
  redirect();
  window.addEventListener("hashchange", redirect);
}})();
</script>"""


def lab_fragment_fallback():
    links = "".join(
        f'<p class="lab-legacy-target" id="{escape(section, quote=True)}">'
        f'This workbook section has moved. <a href="{path}#{escape(section, quote=True)}">'
        'Open the linked section</a>.</p>'
        for section, path in LAB_SECTIONS.items()
    )
    return f"<noscript>{links}</noscript>"


def supplementary_plan(content, reference):
    plan = split_guide(render_content("02-study-guide.md", content)[0])
    fields = ("id", "path", "title", "group", "groupTitle", "sections")
    if ([{key: lesson[key] for key in fields} for lesson in plan["lessons"]]
            != [{key: lesson[key] for key in fields} for lesson in reference["lessons"]]):
        raise ValueError("Supplementary notes must preserve the main guide's lesson identities and sections")
    plan["prefix"] = reference["prefix"]
    plan["groups"] = reference["groups"]
    compose_sources(plan, ROOT, render_code_samples, transform_html)
    return plan


def page_contents(body):
    parser = SourceHTML()
    parser.feed(body)
    entries = []

    def visit(node, collapsed=False, summary=False):
        if isinstance(node, str):
            return
        if node.tag == "dialog" or "data-annotation-tools" in node.attrs:
            return
        is_summary = node.tag == "summary"
        hidden = collapsed and not (summary or is_summary)
        heading = re.fullmatch(r"h([1-4])", node.tag)
        level = int(heading[1]) if heading else (
            int(node.attrs.get("aria-level", "6")) if node.attrs.get("role") == "heading" else 6
        )
        if level <= 4 and node.attrs.get("id"):
            label = plain("".join(text(child) for child in node.children))
            if label:
                identifier = escape(node.attrs["id"], quote=True)
                entries.append(
                    f'<li data-contents-target="{identifier}" data-contents-level="{level}"{" hidden" if hidden else ""}>'
                    f'<a href="#{identifier}"><span class="contents-entry-label">{escape(label)}</span>'
                    '<span class="contents-current" aria-hidden="true">Current</span></a></li>'
                )
        child_collapsed = hidden or (node.tag == "details" and "open" not in node.attrs)
        for child in node.children:
            visit(child, child_collapsed, is_summary or summary)

    def text(node):
        if isinstance(node, str):
            return node
        if "data-group-progress" in node.attrs:
            return ""
        return "".join(text(child) for child in node.children)

    visit(parser.root)
    return "<ul>" + "".join(entries) + "</ul>"


def render_page(source_name, label, content, position, *, output_name=None,
                body_override=None, lesson=None, guide_hub=False, lab=None):
    output_name = output_name or OUTPUTS[source_name]
    if body_override is None:
        body, toc = render_content(source_name, content)
    elif source_name == LAB_SOURCE:
        body = body_override
    else:
        body = guide_links(body_override, output_name)
    if lab:
        heading_end = body.index("</h1>") + len("</h1>")
        body = body[:heading_end] + (
            '<div class="hero-actions lab-actions">'
            f'<a class="ui-button" href="{LAB_INDEX}#lab-index">Back to labs</a>'
            '<button class="ui-button" type="button" data-lab-refresh hidden>Refresh page</button>'
            '</div>'
            + ('<p class="lab-safety">Using Azure? Read '
               f'<a href="{LAB_INDEX}#before-any-azure-lab">Before any Azure lab</a> '
               'for cost, subscription, and cleanup checks.</p>'
               if not lab["path"].startswith("lab-l0-") else "")
        ) + body[heading_end:]
        body = body.replace('<p><a href="#lab-index">Back to labs</a></p>', "", 1)
    if output_name == LAB_FULL:
        body = re.sub(r'href="03-lab-workbook\.html#', 'href="#', body)
    if LAB_SECTIONS and output_name != LAB_FULL:
        if source_name == LAB_SOURCE:
            body = lab_links(body, output_name)
        else:
            # Only explicit legacy workbook links are eligible on other pages.
            body = re.sub(r'href="03-lab-workbook\.html#[^"]+"',
                          lambda match: lab_links(match[0], output_name), body)
    if LAB_SECTIONS and output_name == LAB_INDEX:
        body += lab_fragment_fallback()
    code_script = (
        f'\n  <script src="{asset_url("assets/code-snippets.js")}" defer></script>'
        if 'class="code-block"' in body else ""
    )
    is_exam = source_name in EXAMS
    page_kind = page_kind_for(source_name)
    library_data = json.dumps({
        "current": output_name,
        "kind": page_kind,
        "guideHub": guide_hub,
        "guideSections": {**(GUIDE["sections"] if GUIDE else {}),
                          **{f"{LAB_INDEX}#{section}": path for section, path in LAB_SECTIONS.items()}},
        "sectionLabels": SECTION_LABELS,
        "retiredPages": RETIRED_PAGES,
        "pages": [
            {"path": OUTPUTS[name], "label": page_label, "kind": page_kind_for(name)}
            for name, page_label in SECTIONS
        ] + [
            {"path": entry["path"], "label": entry["title"], "kind": "reading",
             "lessonId": entry["id"], "highlightSections": entry.get("highlightSections", {})}
            for entry in (GUIDE["lessons"] if GUIDE else [])
        ] + [{"path": "02-study-guide-full.html", "label": "Full guide (reference)", "kind": "reading"}] + (
            [{"path": LAB_FULL, "label": "Full lab workbook", "kind": "reading"}]
            + [{"path": entry["path"], "label": entry["title"], "kind": "reading"} for entry in LABS]
            if LABS else []
        ),
    }).replace("<", "\\u003c")
    toc = page_contents(body)
    toc = (
        '<p class="contents-hint"><a href="#main-content">Practice exam</a></p>'
        '<p class="contents-hint">Use the numbered question navigator inside the exam. '
        'Explanations unlock after submission.</p>'
        if is_exam else toc
    )
    contents = "" if guide_hub else f"""<details class="page-contents">
      <summary title="Expand or collapse page contents">
        <svg class="contents-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="18" rx="2"></rect><path d="M9 3v18M13 8h4M13 12h4M13 16h4"></path></svg>
        <span class="contents-label">On this page</span>
      </summary>
      <nav aria-label="Page contents">{toc}</nav>
    </details>"""
    title_match = re.search(r"^# (.+)$", content, re.M)
    if title_match is None:
        raise ValueError(f"{source_name}: missing page title")
    title = escape(lesson["title"] if lesson else lab["title"] if lab else
                   "Full lab workbook" if output_name == LAB_FULL else title_match[1].strip())
    nav_items = []
    for nav_source, nav_label, icon in PRIMARY_MENU:
        current = ' aria-current="page"' if nav_source == source_name else ""
        nav_items.append(
            f'<li><a href="{OUTPUTS[nav_source]}" title="{escape(nav_label)}"{current}>'
            f'{action_icon(icon, "nav-icon")}<span>{escape(nav_label)}</span></a></li>'
        )
    footer_links = []
    for nav_source, nav_label in FOOTER_LINKS:
        current = ' aria-current="page"' if nav_source == source_name else ""
        footer_links.append(
            f'<a href="{OUTPUTS[nav_source]}"{current}>{escape(nav_label)}</a>'
        )
    if position:
        previous_source, previous_label = SECTIONS[position - 1]
        previous = (
            f'<a class="previous" href="{OUTPUTS[previous_source]}">'
            f"<small>&larr; Previous</small>{escape(previous_label)}</a>"
        )
    else:
        previous = "<span></span>"
    if position + 1 < len(SECTIONS):
        next_source, next_label = SECTIONS[position + 1]
    else:
        next_source, next_label = "02-study-guide.md", "Back to study guide"
    following = (
        f'<a class="next" href="{OUTPUTS[next_source]}">'
        f"<small>Next &rarr;</small>{escape(next_label)}</a>"
    )
    if lesson:
        index = GUIDE["lessons"].index(lesson)
        previous_lesson = GUIDE["lessons"][index - 1] if index else {"path": "02-study-guide.html", "title": "All lessons"}
        next_lesson = GUIDE["lessons"][index + 1] if index + 1 < len(GUIDE["lessons"]) else {"path": "12-exam-center.html", "title": "Exam Center"}
        next_caption = "Next lesson" if index + 1 < len(GUIDE["lessons"]) else "Practice"
        previous = f'<a class="previous" href="{previous_lesson["path"]}"><small>&larr; Previous lesson</small>{escape(previous_lesson["title"])}</a>'
        following = f'<a class="next" href="{next_lesson["path"]}"><small>{next_caption} &rarr;</small>{escape(next_lesson["title"])}</a>'
    elif lab:
        index = LABS.index(lab)
        previous = (f'<a class="previous" href="{LABS[index - 1]["path"]}"><small>&larr; Previous lab</small>'
                    f'{escape(LABS[index - 1]["title"])}</a>' if index else
                    f'<a class="previous" href="{LAB_INDEX}">Back to labs</a>')
        following = (f'<a class="next" href="{LABS[index + 1]["path"]}"><small>Next lab &rarr;</small>'
                     f'{escape(LABS[index + 1]["title"])}</a>' if index + 1 < len(LABS) else
                     f'<a class="next" href="{LAB_INDEX}">Back to labs</a>')
    elif guide_hub:
        previous = "<span></span>"
        following = '<a class="next" href="guide-p1-environment-packages-and-imports.html"><small>Start learning &rarr;</small>Python foundations</a>'
    else:
        previous = '<a class="previous" href="02-study-guide.html">Back to study guide</a>'
        if next_source == "02-study-guide.md":
            following = "<span></span>"
    exam_attributes = ""
    exam_script = ""
    no_script = ""
    if is_exam:
        version = exam_version(content)
        kind = "cases" if EXAMS[source_name] == 18 else "paper"
        exam_attributes = (
            f' data-exam-id="{Path(source_name).stem}" data-exam-count="{EXAMS[source_name]}"'
            f' data-exam-version="{version}" data-exam-kind="{kind}"'
            f' data-exam-name="{escape(EXAM_NAMES[source_name])}"'
        )
        exam_script = f'\n  <script src="{asset_url("assets/practice-exam.js")}" defer></script>'
        no_script = (
            '<noscript><p class="exam-warning">JavaScript is disabled. The interactive exam '
            'requires JavaScript. Enable it and open this HTML file in a browser. '
            'The Markdown papers are separate manual-study resources, not the simulator.</p></noscript>'
        )
        body = (
            '<div class="exam-loading" role="status"><h1>Interactive exam</h1>'
            '<p>Loading the exam interface. JavaScript and the local assets folder are required. '
            'If this message remains, enable JavaScript or reopen the HTML file in a browser.</p>'
            '<a href="12-exam-center.html">Back to Exam Center</a></div>'
            f'<template data-exam-source>{body}</template>'
        )
    print_hint = (
        "Submit your attempt to unlock explanations before printing results."
        if is_exam else "Open a collapsed answer key before printing if you want to include it."
    )
    center_current = ' aria-current="page"' if page_kind == "center" else ' aria-current="true"' if is_exam else ""
    guide_current = ' aria-current="page"' if source_name == "02-study-guide.md" else ""
    page_label = (
        f'<nav class="page-breadcrumb" aria-label="Breadcrumb"><a href="12-exam-center.html">Exam Center</a><span aria-hidden="true">/</span><span aria-current="page">{escape(label)}</span></nav>'
        if is_exam else f'<p class="eyebrow">{escape(label)}</p>'
    )
    if lesson:
        page_label = (
            f'<p class="eyebrow lesson-context">{escape(lesson["groupTitle"])}'
            f' <span aria-hidden="true">/</span> Lesson {chapter_position(GUIDE["lessons"], lesson)}</p>'
        )
    document_title = f"{title} | AI-200 learning materials"
    learning_script = ""
    if source_name == "02-study-guide.md":
        learning_data = json.dumps({
            "current": output_name, "lesson": lesson["id"] if lesson else None,
            "sections": GUIDE["sections"],
            "lessons": [{key: entry[key] for key in ("id", "path", "title", "group", "groupTitle")} for entry in GUIDE["lessons"]],
        }).replace("<", "\\u003c")
        learning_script = (
            f'<script type="application/json" id="guide-learning-data">{learning_data}</script>\n'
            f'  <script src="{asset_url("assets/guide-learning.js")}" defer></script>\n  '
        )
    annotation_assets = ""
    if lesson or output_name == "02-study-guide-full.html":
        annotation_assets = f'\n  <link rel="stylesheet" href="{asset_url("assets/study-annotations.css")}">'
    annotation_assets += f'\n  <script src="{asset_url("assets/study-annotations.js")}" defer></script>'
    lab_assets = ""
    if source_name == LAB_SOURCE:
        lab_assets = f'\n  <link rel="stylesheet" href="{asset_url("assets/study-labs.css")}">'
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="color-scheme" content="light dark">
  <meta name="description" content="AI-200 study plan, implementation guide, labs, practice questions and integrated service scenarios.">
  <title>{document_title}</title>
  <link rel="icon" type="image/png" sizes="180x180" href="{asset_url("assets/study-icon-180.png")}">
  <link rel="icon" type="image/svg+xml" href="{asset_url("assets/favicon.svg")}">
  <link rel="manifest" href="{asset_url("assets/study.webmanifest")}">
  <link rel="apple-touch-icon" sizes="180x180" href="{asset_url("assets/study-icon-180.png")}">
  <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">
  {lab_redirect_script() if LABS and output_name == LAB_INDEX else ""}
  <script src="{asset_url("assets/theme.js")}"></script>
  <script src="{asset_url("assets/text-size.js")}"></script>
  <link rel="stylesheet" href="{asset_url("assets/study-pack.css")}">
  <script type="application/json" id="study-library-data">{library_data}</script>
  <script src="{asset_url("assets/study-sync.js")}" defer></script>
  <script src="{asset_url("assets/pull-to-refresh.js")}" defer></script>
  {learning_script}<script src="{asset_url("assets/study-library.js")}" defer></script>{code_script}{exam_script}{annotation_assets}{lab_assets}
</head>
<body id="page-top" class="page-{page_kind}">
  <p class="app-loading" role="status" data-app-loading hidden>{action_icon("brand")} Loading AI-200&hellip;</p>
  <script src="{asset_url("assets/study-startup.js")}" async></script>
  <a class="skip-link" href="#main-content">Skip to content</a>
  <header class="site-header">
    <div class="header-inner">
      <a class="brand" href="02-study-guide.html" aria-label="Home"{guide_current} title="Home">{action_icon("brand")}<span class="header-home-icon">{action_icon("home")}</span></a>
      <button class="theme-toggle" type="button" aria-label="Switch to light mode" hidden>
        <svg class="theme-sun" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>
        <svg class="theme-moon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20.5 13.5A9 9 0 0 1 10.5 3.5a9 9 0 1 0 10 10z"/></svg>
      </button>
      <button class="profile-button" type="button" aria-label="Account" aria-haspopup="dialog" data-sync-account hidden><span class="profile-avatar" data-sync-avatar aria-hidden="true">{action_icon("person")}</span></button>
      <button class="site-menu-toggle" type="button" aria-label="More options" title="Labs, exams, study topics, saved items and reading settings" aria-controls="quick-access topic-menu text-size-settings" aria-expanded="false" hidden>{action_icon("menu")}</button>
    </div>
    <section class="menu-section" id="quick-access" aria-labelledby="quick-access-title">
      <h2 class="menu-section-title" id="quick-access-title">Quick access</h2>
      <div class="menu-surface quick-access-rows">
        <nav class="site-nav menu-navigation" id="study-navigation" aria-label="Study sections">
          <ul>{"".join(nav_items)}</ul>
        </nav>
        <nav class="menu-navigation" id="exam-navigation" aria-label="Exams">
          <a class="menu-exams" href="12-exam-center.html" aria-label="Exam Center"{center_current}>{action_icon("exams")}<span>Exam Center</span></a>
        </nav>
        <section id="reading-settings" aria-label="Bookmarks" hidden>
          <button class="study-library-toggle" type="button" title="Bookmarks" aria-haspopup="dialog" aria-controls="study-saved-dialog" hidden>{action_icon("saved")}<span>Bookmarks</span><span class="saved-count" hidden></span></button>
        </section>
        <div>
          <button class="highlight-library-toggle" type="button" data-all-highlights aria-haspopup="dialog" aria-controls="all-highlights-dialog" hidden>{action_icon("highlights")}<span>Highlights</span></button>
        </div>
      </div>
    </section>
    {topic_menu(GUIDE["lessons"] if GUIDE else [], lesson["id"] if lesson else None)}
    <section class="menu-section" id="text-size-settings" aria-labelledby="menu-settings-title" hidden>
      <h2 class="menu-section-title" id="menu-settings-title">Settings</h2>
      <div class="menu-surface settings-rows">
        <div class="settings-row text-size-controls" data-text-size-controls>
          <span class="settings-label" id="text-size-label">{action_icon("settings")}Text size</span>
          <div class="text-size-actions" role="group" aria-labelledby="text-size-label">
            <div class="text-size-stepper">
              <button type="button" class="ui-button" data-text-smaller aria-label="Decrease text size">A&minus;</button>
              <output data-text-size-value aria-label="Current text size" aria-live="polite" aria-atomic="true">100%</output>
              <button type="button" class="ui-button" data-text-larger aria-label="Increase text size">A+</button>
            </div>
            <button type="button" class="ui-button" data-text-reset aria-label="Reset text size to default">Reset</button>
          </div>
          <p data-text-size-issue role="alert" hidden></p>
        </div>
        <div class="settings-row offline-study-controls" data-offline-study hidden>
          <span class="settings-label">{action_icon("download")}Offline study</span>
          <div class="settings-actions">
            <button type="button" class="ui-button" data-offline-download>Download for offline</button>
            <button type="button" class="ui-button" data-offline-remove hidden>Remove download</button>
          </div>
          <p role="status" data-offline-status></p>
          <div class="offline-study-progress" data-offline-progress hidden>
            <progress aria-label="Offline study download progress" max="100"></progress>
            <span aria-hidden="true" data-offline-percent></span>
          </div>
        </div>
      </div>
    </section>
    <p class="menu-section menu-version">App version <span data-app-version>{escape(APP_VERSION)}</span></p>
    <p class="theme-storage-issue" id="theme-storage-issue" role="alert" hidden></p>
  </header>
  <div class="layout">
    {contents}
    <main id="main-content" tabindex="-1">
      {page_label}
      {no_script}
      <article class="study-article"{exam_attributes}>
{body}
      </article>
      <nav class="page-nav" aria-label="Previous and next sections">{previous}{following}</nav>
      <footer class="site-footer">
        {f'<nav class="footer-nav" aria-label="Site information">{"".join(footer_links)}</nav>' if footer_links else ""}
        Works locally without a server. Use your browser's Find or Print commands.
        {print_hint}
        <a href="#page-top">Back to top &uarr;</a>
      </footer>
    </main>
  </div>
  {source_anchor_script() if source_name == "03-lab-workbook.md" or 'class="lesson-annotations"' in body or 'data-learning-track=' in body else ""}
</body>
</html>
"""


def write_page(path, content):
    with NamedTemporaryFile(mode="w", encoding="utf-8", suffix=".html", dir=ARTIFACTS, delete=False) as handle:
        handle.write(content)
        staged = Path(handle.name)
    try:
        staged.replace(path)
    finally:
        staged.unlink(missing_ok=True)


def validate_study_sources():
    actual = {path.name for path in ROOT.glob("*.md")} - {"README.md", "AGENTS.md"}
    if actual != set(OUTPUTS):
        raise ValueError(f"Update the navigation for changed sources: {actual ^ set(OUTPUTS)}")


def main():
    global GUIDE, SECTION_LABELS, LABS, LAB_SECTIONS
    PAGES.mkdir(parents=True, exist_ok=True)
    write_diagrams(ROOT)
    validate_study_sources()
    sources = {name: (ROOT / name).read_bytes() for name, _ in SECTIONS}
    sources[LESSON_NOTES] = (ROOT / LESSON_NOTES).read_bytes()
    full_guide, _ = render_content("02-study-guide.md", sources["02-study-guide.md"].decode("utf-8"))
    GUIDE = split_guide(full_guide)
    full_guide = compose_sources(GUIDE, ROOT, render_code_samples, transform_html)
    GUIDE = supplementary_plan(sources[LESSON_NOTES].decode("utf-8"), GUIDE)
    full_labs, _ = render_content(LAB_SOURCE, sources[LAB_SOURCE].decode("utf-8"))
    lab_index, LABS, LAB_SECTIONS = split_labs(full_labs)
    lab_index += f'<p><a href="{LAB_FULL}">Open the full lab workbook for reference or printing</a>.</p>'
    SECTION_LABELS = {}
    for heading in H2_TO_H4.finditer(full_guide):
        section, title = heading[2], plain(heading[3])
        target = GUIDE["sections"].get(section, "02-study-guide-full.html")
        if target == "02-study-guide.html":
            target = "02-study-guide-full.html"
        SECTION_LABELS[f"{target}#{section}"] = title
    manifest_outputs = dict(OUTPUTS)
    manifest_outputs["02-study-guide.md"] = "02-study-guide-full.html"
    manifest_outputs[LAB_SOURCE] = LAB_FULL
    manifest = {
        "renderer": f"Python-Markdown {markdown.__version__}",
        "syntax_highlighter": f"Pygments {pygments.__version__}",
        "source_hashes": {name: sha256(value).hexdigest() for name, value in sources.items()},
        "outputs": manifest_outputs,
        "extra_outputs": ["index.html", "02-study-guide.html", LAB_INDEX]
        + [entry["path"] for entry in GUIDE["lessons"] + LABS],
    }
    for position, (source_name, label) in enumerate(SECTIONS):
        content = sources[source_name].decode("utf-8")
        if source_name == "02-study-guide.md":
            page = render_page(source_name, label, content, position,
                               output_name="02-study-guide-full.html", body_override=full_guide)
            write_page(PAGES / "02-study-guide-full.html", page)
            page = render_page(source_name, label, content, position,
                               body_override=dashboard_body(GUIDE), guide_hub=True)
            write_page(PAGES / "index.html", page)
            for lesson in GUIDE["lessons"]:
                rendered = render_page(
                    source_name, lesson["title"], content, position,
                    output_name=lesson["path"], body_override=lesson_body(lesson), lesson=lesson,
                )
                write_page(PAGES / lesson["path"], rendered)
        elif source_name == LAB_SOURCE:
            write_page(PAGES / LAB_FULL, render_page(source_name, "Full lab workbook", content, position,
                                                      output_name=LAB_FULL, body_override=full_labs))
            page = render_page(source_name, "Lab index", content, position, body_override=lab_index)
            for lab in LABS:
                write_page(PAGES / lab["path"], render_page(source_name, "Hands-on Labs", content, position,
                                                           output_name=lab["path"], body_override=lab["body"], lab=lab))
        else:
            page = render_page(source_name, label, content, position)
        write_page(PAGES / OUTPUTS[source_name], page)
    for name, original in sources.items():
        if (ROOT / name).read_bytes() != original:
            raise RuntimeError(f"Source changed while rendering: {name}")
    (ARTIFACTS / "html-conversion-manifest.json").write_text(
        json.dumps(manifest, indent=2), encoding="utf-8"
    )
    print(json.dumps({"pages": len(manifest_outputs) + len(manifest["extra_outputs"]), "lessons": len(GUIDE["lessons"]), "rendered_pages": str(PAGES),
                      "renderer": manifest["renderer"], "markdown_originals": "unchanged"}, indent=2))


if __name__ == "__main__":
    main()
