"""Verify section provenance, lossless code rendering and repository mappings."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
import sys
from urllib.parse import urlsplit
from bs4 import BeautifulSoup
from markdown_it import MarkdownIt
from rebuild import HERE, ROOT, render, select_sections


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--manifest", type=Path,
        default=ROOT / "assets" / "source-lessons" / "azure.json",
        help="Lesson source manifest; defaults to the repository's Azure manifest.",
    )
    args = parser.parse_args()
    provenance = json.loads((HERE / "provenance.json").read_text(encoding="utf-8"))
    code_count, snapshots = 0, {}
    for source in provenance["sources"]:
        original = (ROOT / source["original_file"]).read_bytes()
        assert sha256(original).hexdigest() == source["original_sha256"]
        html = (ROOT / source["path"]).read_bytes()
        assert sha256(html).hexdigest() == source["sha256"]
        assert html == render(source, original), source["path"]
        soup = BeautifulSoup(html, "html.parser")
        assert len(soup.select("#unit")) == 1
        unit = soup.select_one("#unit")
        assert not unit.select("img,script,iframe,object,form,input,button")
        assert "[!INCLUDE" not in unit.get_text()
        selected = select_sections(original.decode("utf-8-sig"), source["sections"])
        tokens = MarkdownIt("commonmark").enable("table").parse(selected)
        expected = [t.content for t in tokens if t.type == "fence"]
        observed = [code.get_text() for code in unit.select("pre code")]
        assert observed == expected, f"Code changed: {source['path']}"
        code_count += len(observed)
        for a in unit.select("a[href]"):
            assert urlsplit(a["href"]).scheme in {"https", "http"}, a["href"]
        for key in ["license", "code_license"]:
            assert (ROOT / source[key]).is_file()
        snapshots[source["path"]] = html
    for license in provenance["licenses"]:
        data = (ROOT / license["path"]).read_bytes()
        assert sha256(data).hexdigest() == license["sha256"]
    manifest = json.loads(args.manifest.read_text(encoding="utf-8"))
    prefixes = tuple(f"guide-{number}-" for number in [21, 22, 23, 24, 25, 41, 42, 43, 44, 45, 46])
    lessons = [lesson for lesson in manifest["lessons"]
               if lesson["lesson"].startswith(prefixes)]
    sys.path.insert(0, str(ROOT / "scripts"))
    from source_lessons import imported_html, highlight_prose
    highlights = 0
    for lesson in lessons:
        per_lesson = 0
        for index, source in enumerate(lesson["sources"]):
            output = imported_html(ROOT, source, f"verify-{index}-")
            marked = highlight_prose(output, source.get("highlights", []))
            before, after = (BeautifulSoup(v, "html.parser") for v in [output, marked])
            assert before.get_text() == after.get_text(), source["path"]
            assert [x.get_text() for x in before.select("pre code")] == [
                x.get_text() for x in after.select("pre code")]
            assert not after.select("pre mark,code mark"), source["path"]
            per_lesson += len(source.get("highlights", []))
        assert 1 <= per_lesson <= 3, lesson["lesson"]
        highlights += per_lesson
    assert len(lessons) == len(prefixes)
    print(json.dumps({
        "state": "passed", "snapshots": len(snapshots),
        "losslessly_preserved_code_blocks": code_count,
        "repository_lessons": len(lessons),
        "exact_unique_prose_highlights": highlights,
        "new_media": 0, "source_examples_executed": 0,
    }, indent=2))


if __name__ == "__main__":
    main()
