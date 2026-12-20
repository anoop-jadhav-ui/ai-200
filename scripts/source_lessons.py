"""Compose verified, offline official instruction before the annotated study layer."""

from hashlib import sha256
from html import escape, unescape
from html.parser import HTMLParser
import json
from pathlib import Path, PurePosixPath
import posixpath
import re
from urllib.parse import quote, unquote, urlsplit, urlunsplit
from study_annotations import PILOT_ID, study_aid


VOID = {"br", "hr", "img", "wbr", "col"}
DROP = {"script", "style", "iframe", "object", "embed", "form", "input",
        "button", "textarea", "select", "template", "link", "meta", "base",
        "svg", "math", "noscript"}
ALLOWED = {
    "section", "article", "div", "span", "p", "a", "pre", "code", "br",
    "hr", "wbr", "strong", "em", "b", "i", "u", "s", "del", "ins", "small",
    "sub", "sup", "kbd", "samp", "var", "mark", "abbr", "blockquote",
    "ul", "ol", "li", "dl", "dt", "dd", "figure", "figcaption", "img",
    "table", "caption", "thead", "tbody", "tfoot", "tr", "th", "td",
    "colgroup", "col", "details", "summary",
}


class Node:
    def __init__(self, tag="", attrs=()):
        self.tag, self.attrs, self.children = tag, dict(attrs), []

    def walk(self):
        yield self
        for child in self.children:
            if isinstance(child, Node):
                yield from child.walk()


class SourceHTML(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.root = Node()
        self.stack = [self.root]

    def handle_starttag(self, tag, attrs):
        node = Node(tag, attrs)
        self.stack[-1].children.append(node)
        if tag not in VOID | {"area", "base", "embed", "input", "link", "meta",
                              "param", "source", "track"}:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if self.stack[-1].tag == tag:
            self.stack.pop()

    def handle_endtag(self, tag):
        for index in range(len(self.stack) - 1, 0, -1):
            if self.stack[index].tag == tag:
                del self.stack[index:]
                break

    def handle_data(self, data):
        self.stack[-1].children.append(data)

    def handle_entityref(self, name):
        self.handle_data(f"&{name};")

    def handle_charref(self, name):
        self.handle_data(f"&#{name};")


def asset_path(root, value):
    if not isinstance(value, str) or "\\" in value:
        raise ValueError(f"Source path must be a site-relative assets path: {value!r}")
    parts = PurePosixPath(unquote(value))
    if (parts.is_absolute() or not parts.parts or parts.parts[0] != "assets"
            or ".." in parts.parts or urlsplit(value).scheme
            or urlsplit(value).query or urlsplit(value).fragment):
        raise ValueError(f"Unsafe source asset path: {value!r}")
    path = (root / Path(*parts.parts)).resolve()
    if not path.is_relative_to((root / "assets").resolve()) or not path.is_file():
        raise ValueError(f"Missing or unsafe source asset: {value}")
    return path


def source_url(value):
    if not isinstance(value, str):
        raise ValueError("Source URL must be HTTP(S)")
    parsed = urlsplit(value)
    if parsed.scheme not in {"https", "http"} or not parsed.netloc or parsed.username or parsed.password:
        raise ValueError(f"Source URL must be HTTP(S): {value!r}")
    return value


def load_sources(root, lesson_paths):
    """Require one unambiguous mapping for each published lesson before rendering."""
    root = Path(root)
    expected = set(lesson_paths)
    if len(expected) != 36:
        raise ValueError(f"Expected 36 published lessons, got {len(expected)}")
    mappings = {}
    for path in sorted((root / "assets" / "source-lessons").glob("*.json")):
        manifest = json.loads(path.read_text(encoding="utf-8"))
        if not isinstance(manifest, dict) or not isinstance(manifest.get("lessons"), list):
            raise ValueError(f"Invalid source lesson manifest: {path.name}")
        for lesson in manifest["lessons"]:
            name = lesson.get("lesson")
            if name in mappings:
                raise ValueError(f"Duplicate source lesson mapping: {name}")
            if name not in expected:
                raise ValueError(f"Unknown source lesson mapping: {name}")
            if not isinstance(lesson.get("sources"), list) or not lesson["sources"]:
                raise ValueError(f"Lesson has no official sources: {name}")
            if not isinstance(lesson.get("note"), str) or not lesson["note"].strip():
                raise ValueError(f"Lesson is missing its source scope note: {name}")
            for source in lesson["sources"]:
                validate_source(root, source)
            mappings[name] = lesson
    missing = expected - mappings.keys()
    if missing:
        raise ValueError(f"Missing official source mappings: {', '.join(sorted(missing))}")
    return mappings


def validate_source(root, source):
    if not isinstance(source, dict):
        raise ValueError("Invalid official source entry")
    for field in ("path", "fragment", "url", "title", "license", "revision", "sha256"):
        if not isinstance(source.get(field), str) or not source[field].strip():
            raise ValueError(f"Official source is missing {field}")
    source_url(source["url"])
    if "highlights" in source and (
        not isinstance(source["highlights"], list)
        or any(not isinstance(text, str) or not text.strip() for text in source["highlights"])
    ):
        raise ValueError(f"Official source has invalid prose highlights: {source['path']}")
    path = asset_path(root, source["path"])
    asset_path(root, source["license"])
    if not re.fullmatch(r"[a-f0-9]{64}", source["sha256"]) or sha256(path.read_bytes()).hexdigest() != source["sha256"]:
        raise ValueError(f"Official source SHA256 mismatch: {source['path']}")
    parser = SourceHTML()
    parser.feed(path.read_text(encoding="utf-8"))
    parser.close()
    matches = [node for node in parser.root.walk() if node.attrs.get("id") == source["fragment"]]
    if len(matches) != 1:
        raise ValueError(f"Expected one official source fragment: {source['path']}#{source['fragment']}")
    unit = matches[0]
    inner = [node for node in unit.walk() if "official-source-text" in node.attrs.get("class", "").split()]
    if len(inner) > 1:
        raise ValueError(f"Ambiguous official source text: {source['path']}")
    return inner[0] if inner else unit


def imported_html(root, source, prefix, *, preserve_callouts=False):
    unit = validate_source(root, source)
    ids = {}
    for node in unit.walk():
        identifier = node.attrs.get("id")
        if identifier:
            if identifier in ids:
                raise ValueError(f"Duplicate source ID: {identifier}")
            ids[identifier] = prefix + quote(identifier, safe="-_.:")
    # Links to the selected outer section should land on this inline unit.
    ids.setdefault(source["fragment"], prefix + "unit")

    def link(value, image=False):
        clean = re.sub(r"[\x00-\x20\x7f]+", "", unescape(value))
        parts = urlsplit(clean)
        if parts.scheme or parts.netloc:
            if parts.scheme not in {"http", "https"} or not parts.netloc:
                return None
            return None if image else clean
        if clean.startswith("#") and unquote(parts.fragment) in ids:
            return "#" + ids[unquote(parts.fragment)]
        if "\\" in clean:
            raise ValueError(f"Unsafe imported local URL: {value}")
        target = posixpath.normpath(posixpath.join(posixpath.dirname(source["path"]), unquote(parts.path))) if parts.path else source["path"]
        if clean.startswith("/") or target == ".." or target.startswith("../"):
            raise ValueError(f"Unsafe imported local URL: {value}")
        local = (Path(root) / Path(*PurePosixPath(target).parts)).resolve()
        if not local.is_relative_to(Path(root).resolve()) or not local.is_file():
            raise ValueError(f"Missing imported local URL: {value} in {source['path']}")
        return urlunsplit(("", "", target, parts.query, parts.fragment))

    def code_text(node):
        if isinstance(node, str):
            return node
        if node.tag in DROP:
            return ""
        return "".join(code_text(child) for child in node.children)

    def render(node, inherited_language=None):
        if isinstance(node, str):
            return node
        if node.tag in DROP:
            return ""
        language = re.search(r"(?:^|\s)(?:lang|language)-([\w#+.-]+)", node.attrs.get("class", ""))
        language = language[1] if language else inherited_language
        if node.tag == "pre":
            code_nodes = [child for child in node.walk() if child.tag == "code"]
            if code_nodes:
                code_language = re.search(r"(?:^|\s)(?:lang|language)-([\w#+.-]+)", code_nodes[0].attrs.get("class", ""))
                language = code_language[1] if code_language else language
            anchors = "".join(
                f'<span id="{escape(ids[child.attrs["id"]], quote=True)}"></span>'
                for child in node.walk() if child.attrs.get("id")
            )
            css = f' class="language-{escape(language, quote=True)}"' if language else ""
            return anchors + f"<pre><code{css}>" + code_text(node) + "</code></pre>"
        heading = re.fullmatch(r"h([1-6])", node.tag)
        tag = "div" if heading else node.tag
        if tag not in ALLOWED:
            return "".join(render(child, language) for child in node.children)
        attrs = {}
        for key, value in node.attrs.items():
            if value is None:
                continue
            if key == "id":
                attrs[key] = ids[value]
            elif key in {"href", "src"} and ((tag == "a" and key == "href") or (tag == "img" and key == "src")):
                target = link(value, image=tag == "img")
                if target is not None:
                    attrs[key] = target
            elif key in {"alt", "title", "colspan", "rowspan", "scope", "start", "reversed"}:
                attrs[key] = value
            elif key in {"aria-label", "aria-describedby", "aria-labelledby"}:
                attrs[key] = " ".join(ids.get(part, prefix + part) for part in value.split()) if key != "aria-label" else value
            elif key == "class" and tag == "ul" and "page-metadata" in value.split():
                attrs[key] = "page-metadata"
            elif key == "class" and preserve_callouts and tag == "div":
                tones = {"NOTE": "note", "TIP": "tip", "IMPORTANT": "important", "WARNING": "warning", "CAUTION": "warning"}
                tone = next((tones[name] for name in value.split() if name in tones), None)
                if tone:
                    attrs[key] = f"admonition {tone} official-callout"
            elif key == "class" and tag == "code":
                language = re.search(r"(?:^|\s)(?:lang|language)-([\w#+.-]+)", value)
                if language:
                    attrs[key] = "language-" + language[1]
        if tag == "img" and "src" not in attrs:
            raise ValueError(f"Official source image must be available offline: {source['path']}")
        if heading:
            attrs.setdefault("id", prefix + f"heading-{heading_ids[id(node)]}")
            attrs.update({"class": "official-heading", "role": "heading", "aria-level": str(min(6, int(heading[1]) + 1))})
        attributes = "".join(f' {key}="{escape(value, quote=True)}"' for key, value in attrs.items())
        children = "".join(render(child, language) for child in node.children)
        return f"<{tag}{attributes}>" + ("" if tag in VOID else children + f"</{tag}>")

    heading_ids = {
        id(node): index for index, node in enumerate(unit.walk())
        if re.fullmatch(r"h[1-6]", node.tag)
    }
    return (
        f'<div class="official-unit" id="{prefix}unit">'
        + "".join(render(child) for child in unit.children) + "</div>"
    )


def highlight_prose(content, selections):
    """Mark selected existing prose without changing its text or touching code."""
    if not selections:
        return content
    parser = SourceHTML()
    parser.feed(content)
    entries, chunks = [], []
    length = 0

    def collect(node, prose=False, code=False):
        nonlocal length
        if node.tag == "pre":
            chunks.append("\0")
            length += 1
            return
        block = node.tag in {"p", "li", "dt", "dd", "th", "td", "blockquote"}
        if block:
            chunks.append("\0")
            length += 1
        for index, child in enumerate(node.children):
            if isinstance(child, Node):
                collect(child, prose or block, code or node.tag == "code")
            elif prose or block:
                decoded = unescape(child)
                entries.append((node, index, length, length + len(decoded), not (code or node.tag == "code")))
                chunks.append(decoded)
                length += len(decoded)
        if block:
            chunks.append("\0")
            length += 1

    collect(parser.root)
    text = "".join(chunks)
    # Keep offsets into the original whitespace while matching readable excerpts.
    tokens = list(re.finditer(r"\s+|\S", text))
    normalized = "".join(" " if token[0].isspace() else token[0] for token in tokens)
    ranges = {}
    for selection in selections:
        needle = " ".join(selection.split())
        matches = list(re.finditer(re.escape(needle), normalized)) if needle else []
        if len(matches) != 1:
            raise ValueError(f"Expected one prose highlight match, found {len(matches)}: {selection!r}")
        start = tokens[matches[0].start()].start()
        end = tokens[matches[0].end() - 1].end()
        marked = False
        for node, index, left, right, eligible in entries:
            if eligible and left < end and start < right:
                ranges.setdefault((id(node), index), []).append((max(start, left) - left, min(end, right) - left))
                marked = True
        if not marked:
            raise ValueError(f"Highlight must include prose, not only code: {selection!r}")

    def render(node):
        children = []
        for index, child in enumerate(node.children):
            if isinstance(child, Node):
                children.append(render(child))
                continue
            spans = sorted(ranges.get((id(node), index), []))
            if not spans:
                children.append(child)
                continue
            merged = []
            for start, end in spans:
                if merged and start <= merged[-1][1]:
                    merged[-1] = (merged[-1][0], max(end, merged[-1][1]))
                else:
                    merged.append((start, end))
            decoded, cursor = unescape(child), 0
            for start, end in merged:
                children.append(escape(decoded[cursor:start], quote=False))
                children.append('<mark class="study-highlight">' + escape(decoded[start:end], quote=False) + "</mark>")
                cursor = end
            children.append(escape(decoded[cursor:], quote=False))
        if not node.tag:
            return "".join(children)
        attrs = "".join(f' {key}="{escape(value, quote=True)}"' if value is not None else f" {key}"
                        for key, value in node.attrs.items())
        return f"<{node.tag}{attrs}>" + ("" if node.tag in VOID else "".join(children) + f"</{node.tag}>")

    return render(parser.root)


def compose_sources(plan, root, code_renderer, html_transform):
    mappings = load_sources(root, [lesson["path"] for lesson in plan["lessons"]])
    for lesson in plan["lessons"]:
        mapping = mappings[lesson["path"]]
        heading = re.match(r"<h([34])\b[^>]*>.*?</h\1>", lesson["body"], re.S)
        if heading is None:
            raise ValueError(f"Missing original lesson heading: {lesson['path']}")
        if not any(source.get("highlights") for source in mapping["sources"]):
            raise ValueError(f"Lesson needs a selected primary prose highlight: {lesson['path']}")
        lesson["highlightSections"] = {}
        primary = []
        for index, source in enumerate(mapping["sources"], 1):
            prefix = f"official-{lesson['id']}-{index}-"
            lesson["highlightSections"][f"{prefix}unit"] = source["title"]
            if lesson["id"] == PILOT_ID:
                lesson["highlightSections"][f"acr-study-aid-{index}"] = f"Study note: {source['title']}"
            teaching = imported_html(root, source, prefix, preserve_callouts=lesson["id"] == PILOT_ID)
            try:
                teaching = highlight_prose(teaching, source.get("highlights", []))
            except ValueError as error:
                raise ValueError(f"{lesson['path']} / {source['path']}#{source['fragment']}: {error}") from error
            # Each unit has its own namespace, including the renderer's shell tab IDs.
            teaching = code_renderer(teaching)
            teaching = re.sub(r'(?<=[="#])code-shell-(\d+)', prefix + r"code-shell-\1", teaching)
            teaching = html_transform(teaching)
            primary.append(
                f'<section class="official-source" data-official-source="{escape(source["path"], quote=True)}" '
                f'data-source-sha256="{source["sha256"]}" data-source-fragment="{escape(source["fragment"], quote=True)}">'
                '<p class="source-attribution"><strong>Microsoft Learn</strong> · '
                f'<a href="{escape(source["url"], quote=True)}">{escape(source["title"])}</a></p>'
                + teaching +
                '<details class="source-details"><summary>Source and license details</summary>'
                '<p class="source-license">© Microsoft and contributors. '
                f'<a href="{escape(source["license"], quote=True)}">CC BY 4.0 text / MIT code; license and notices</a>. '
                f'Source revision: <span>{escape(source["revision"])}</span>. '
                'Display modifications: source navigation removed; HTML sanitized; headings and IDs namespaced; '
                'local links rebased; reading-time metadata hidden; guide-selected prose highlights added; code highlighted and copy controls added. '
                'Instructional text and code retained.</p></details>'
                '</section>'
                + (study_aid(index, source["url"]) if lesson["id"] == PILOT_ID else "")
            )
        lesson["body"] = (
            heading[0] + "".join(primary)
            + '<details class="lesson-annotations"><summary>Extra explanation, diagrams, and practice</summary>'
            '<p class="annotations-label">Our extra explanations · Annotated examples, diagrams, and practice.</p>'
            + lesson["body"][heading.end():] + '</details>'
        )
    return rebuild_guide(plan)


def rebuild_guide(plan):
    return plan["prefix"] + "".join(
        group["heading"] + group["intro"]
        + "".join(lesson["body"] for lesson in plan["lessons"] if lesson["group"] == group["id"])
        for group in plan["groups"]
    )
