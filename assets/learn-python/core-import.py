"""Refresh the licensed Microsoft Learn teaching bodies for Python P1-P8."""

import concurrent.futures
import hashlib
import html
import json
import posixpath
import re
import subprocess
import threading
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

import requests
from bs4 import BeautifulSoup


ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "assets" / "learn-python"
MANIFEST = ROOT / "assets" / "source-lessons" / "python-core.json"
LEARN = "https://learn.microsoft.com/en-us/"
REPOS = ("learn", "azure-docs", "sql-docs")
PUBLIC_REVISIONS = {}
REVISION_LOCK = threading.Lock()


def training(module, unit):
    return LEARN + "training/modules/" + module + "/" + unit


URLS = {
    "environments": training("install-configure-visual-studio-code-python", "3-understand-environments-packages"),
    "variables": training("work-with-data-python", "2-understand-variables-dynamic-typing"),
    "lists": training("organize-data-with-collections-python", "2-store-manage-data-with-lists"),
    "dictionaries": training("organize-data-with-collections-python", "3-store-organize-data-with-dictionaries"),
    "loops": training("repeat-actions-loops-python", "2-choose-between-for-while-loops"),
    "loop-control": training("repeat-actions-loops-python", "3-controlling-loop-execution-with-break-continue"),
    "functions": training("write-reusable-code-python", "2-create-functions-with-parameters"),
    "returns": training("write-reusable-code-python", "3-return-values-from-functions"),
    "scope": training("write-reusable-code-python", "4-manage-variable-scope"),
    "modules": training("write-reusable-code-python", "5-create-importable-modules"),
    "strings": training("write-first-python-code", "4-manipulate-strings"),
    "unicode": LEARN + "sql/connect/python/mssql-python/string-unicode?view=sql-server-ver17",
    "configuration": LEARN + "azure/azure-functions/functions-reference-python",
    "required-configuration": LEARN + "azure/app-service/configure-language-python",
    "exceptions": training("code-defensively-with-best-practices", "4-implement-error-handling"),
    "context-managers": training("read-write-files-python", "2-open-files-safely-with-context-managers"),
    "file-iteration": training("read-write-files-python", "3-read-data-from-files"),
    "pagination": LEARN + "sql/connect/python/mssql-python/pagination?view=sql-server-ver17",
}

SECTIONS = {
    "unicode": ["handle-binary-strings-separately"],
    "configuration": ["environment-variables"],
    "required-configuration": ["access-app-settings-as-environment-variables"],
    "pagination": ["generator-based-iteration"],
}

HIGHLIGHTS = {
    "environments": ["Before installing packages, it's good practice to set up a virtual environment so that your project's dependencies stay organized and don't interfere with other projects."],
    "dictionaries": ["A dictionary stores data as key-value pairs."],
    "functions": ["Parameters are named inputs listed inside the parentheses."],
    "unicode": ["Distinguish between text strings (Python str, SQL nvarchar) and binary data (Python bytes, SQL varbinary) to avoid encoding problems."],
    "configuration": ["Access the variables directly in your code by using os.environ or os.getenv."],
    "exceptions": ["Catching specific exceptions lets you tell the user what went wrong."],
    "context-managers": ["It uses a feature called a context manager that automatically closes the file when the block finishes—even if an error occurs."],
    "file-iteration": ["This pattern is recommended for large files because only one line is held in memory at a time."],
}

LESSONS = [
    ("guide-p1-environment-packages-and-imports.html", ["environments", "modules"],
     "Complete Microsoft Learn units introduce isolated environments, pip, imports, and importable modules. Installation and package troubleshooting beyond these units belong in optional annotations."),
    ("guide-p2-values-dictionaries-lists-and-loops.html", ["variables", "lists", "dictionaries", "loops", "loop-control"],
     "Complete beginner units cover values and types, lists, dictionaries, for/while loops, break, and continue. Additional application-specific validation examples are optional annotations."),
    ("guide-p3-functions-arguments-modules-and-methods.html", ["functions", "returns", "scope", "modules"],
     "Complete beginner units teach parameters, positional/keyword/default arguments, return values, scope, and modules. Instance methods and advanced argument unpacking are not taught by these units and require optional annotations."),
    ("guide-p4-json-text-bytes-and-validation.html", ["strings", "unicode", "exceptions"],
     "Primary material is the complete beginner Manipulate strings and Validate input and handle exceptions units, plus only the complete Handle binary strings separately subsection from the Microsoft Learn Unicode article. No SQL statements, driver setup, or database execution are included. Precise source gap: no suitable publicly licensed, beginner Microsoft Learn unit/independent conceptual section teaching general Python json.dumps/json.loads or encode/decode was verified; the available SQL JSON sections depend on database operations and are deliberately excluded. JSON serialization/parsing, explicit encoding/decoding, and schema validation therefore remain separately labeled optional annotations, not claimed as imported Learn instruction."),
    ("guide-p5-environment-variables-and-required-configuration.html", ["configuration", "required-configuration"],
     "Selected complete conceptual sections only, not full articles: Environment variables from the Azure Functions Python reference and Access app settings as environment variables from Configure a Linux Python app on Azure App Service. They teach os.getenv with a default and required os.environ indexing using genuine official prose/code. Azure App Configuration setup and cloud deployment steps are excluded; no Azure account or resource is needed to read the Python patterns. Whitespace validation, startup fail-fast errors, and local shell-setting examples require optional annotations."),
    ("guide-p6-exceptions-tracebacks-and-safe-logging.html", ["exceptions"],
     "The complete beginner unit teaches traceback reading, specific try/except handlers, input validation, and raising useful exceptions. Redaction, safe production logging, and service-specific Azure exception handling require optional annotations."),
    ("guide-p7-with-async-with-and-client-lifetime.html", ["context-managers"],
     "The complete beginner unit teaches with, automatic file cleanup, error paths, and file modes. It does not teach async with or Azure SDK client ownership/lifetimes; those are explicitly additional optional annotations."),
    ("guide-p8-iterators-generators-and-pagination.html", ["file-iteration", "pagination"],
     "The complete beginner Read data from files unit introduces memory-friendly iteration. Only the complete Generator-based iteration section, including Iterate all results in pages, is selected from the Microsoft Learn pagination article; all other SQL pagination/driver sections are excluded. Its single example uses an existing database cursor as a concrete page source; read it to follow yield, empty-page termination, and page-size progression, not as a required SQL Server exercise. Running that optional database example would require SQL Server. General iterator protocol and Azure SDK continuation tokens are not taught by these sources and need optional annotations."),
]


def fetch(url):
    response = requests.get(url, timeout=90)
    response.raise_for_status()
    return response


def git_blob(data):
    return hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()


def public_file(repo, path):
    with REVISION_LOCK:
        if repo not in PUBLIC_REVISIONS:
            result = subprocess.run(
                ["git", "ls-remote", f"https://github.com/MicrosoftDocs/{repo}.git", "refs/heads/main"],
                check=True, capture_output=True, text=True, timeout=60,
            )
            revision = result.stdout.split()[0]
            assert re.fullmatch(r"[a-f0-9]{40}", revision)
            PUBLIC_REVISIONS[repo] = revision
    url = f"https://raw.githubusercontent.com/MicrosoftDocs/{repo}/{PUBLIC_REVISIONS[repo]}/{path}"
    data = fetch(url).content
    return {
        "url": url,
        "path": path,
        "blob_sha": git_blob(data),
        "sha256": hashlib.sha256(data).hexdigest(),
    }, data


def licenses():
    records = []
    for repo in REPOS:
        for remote, local in (("LICENSE", "core-LICENSE"), ("LICENSE-CODE", "core-LICENSE-CODE")):
            record, data = public_file(repo, remote)
            text = data.decode("utf-8-sig")
            assert ("Attribution 4.0 International" if remote == "LICENSE" else "The MIT License") in text
            destination = OUT / (local if repo == "learn" else local + "-" + repo)
            destination.write_bytes(data)
            record.update(repository="MicrosoftDocs/" + repo, local_path=destination.relative_to(ROOT).as_posix())
            records.append(record)
        # Preserve repository-specific third-party notices when present.
        for notice in ("ThirdPartyNotices", "ThirdPartyNotices.md", "ThirdPartyNotices.txt"):
            try:
                record, data = public_file(repo, notice)
            except requests.HTTPError as error:
                if error.response.status_code == 404:
                    continue
                raise
            destination = OUT / ("core-ThirdPartyNotices-" + repo + Path(notice).suffix)
            destination.write_bytes(data)
            record.update(repository="MicrosoftDocs/" + repo, local_path=destination.relative_to(ROOT).as_posix())
            records.append(record)
            break
    return records


def import_unit(item):
    key, url = item
    response = fetch(url)
    soup = BeautifulSoup(response.content, "html.parser")
    meta = {tag.get("name"): tag.get("content") for tag in soup.select("meta[name]")}
    source_url = meta["github_feedback_content_git_url"]
    match = re.fullmatch(r"https://github.com/MicrosoftDocs/(learn|azure-docs|sql-docs)/blob/main/(.+)", source_url)
    assert match, (url, source_url)
    repo, source_path = match.groups()
    source, source_bytes = public_file(repo, source_path)
    public_sources = [source]
    source_text = source_bytes.decode("utf-8-sig")
    if source_path.endswith(".yml"):
        assert re.search(r"^uid:\s*" + re.escape(meta["uid"]) + r"\s*$", source_text, re.M), url
        include = re.search(r"\[!include\[[^\]]*\]\(([^)]+\.md)\)\]", source_text)
        assert include, url
        teaching_path = posixpath.normpath(posixpath.join(posixpath.dirname(source_path), include.group(1)))
        teaching, teaching_bytes = public_file(repo, teaching_path)
        public_sources.append(teaching)
        teaching_text = teaching_bytes.decode("utf-8-sig")
        body = soup.select_one("#module-unit-content")
        heading = soup.select_one("#module-unit-title")
    else:
        teaching_path = source_path
        teaching_text = source_text
        candidates = soup.select("main .content")
        body = max(candidates, key=lambda tag: len(tag.get_text()))
        heading = soup.select_one("main h1")
    assert body is not None and heading is not None, url
    title = heading.get_text(" ", strip=True)
    selected_titles = []
    if key in SECTIONS:
        selected = soup.new_tag("div")
        for section_id in SECTIONS[key]:
            section = body.find(id=section_id)
            assert section is not None, (url, section_id)
            selected_titles.append(section.get_text(" ", strip=True))
            level = int(section.name[1])
            nodes = [section]
            for sibling in section.next_siblings:
                if sibling.name and re.fullmatch(r"h[1-6]", sibling.name) and int(sibling.name[1]) <= level:
                    break
                nodes.append(sibling)
            for node in nodes:
                selected.append(node.extract())
        body = selected
    # Video pivots contain a player and a portal-only prompt to use the text tab.
    # Retain the complete text-and-images pivot instead, never a video transcript.
    for tag in list(body.select('[data-pivot="video"]')):
        tag.decompose()
    for tag in list(body.select("script,style,iframe,object,embed,form,input,button,select,textarea,nav,video,audio")):
        tag.decompose()
    for tag in list(body.select(".feedback-section,.metadata,.contributors,.ms--collapsible,.heading-anchor")):
        tag.decompose()
    for tag in list(body.find_all(True)):
        for attr in list(tag.attrs):
            if attr.lower().startswith("on") or attr in ("style", "hidden", "aria-hidden", "data-src", "srcdoc"):
                del tag[attr]
        for attr in ("href", "src", "poster"):
            if tag.has_attr(attr):
                tag[attr] = urljoin(response.url, tag[attr])
                assert urlsplit(tag[attr]).scheme in ("https", "http"), (url, tag[attr])
        if tag.has_attr("srcset"):
            del tag["srcset"]
        if tag.has_attr("class"):
            tag["class"] = [c for c in tag["class"] if c.startswith(("lang-", "language-")) or c.upper() in ("NOTE", "TIP", "WARNING", "IMPORTANT", "CAUTION")]
            if not tag["class"]:
                del tag["class"]
    images = []
    for index, image in enumerate(body.select("img[src]"), 1):
        image_url = image["src"]
        filename = unquote(posixpath.basename(urlsplit(image_url).path))
        # Require the image to be explicitly referenced by this licensed public
        # teaching file and present in the same public repository.
        references = re.findall(r"(?:\]\(|source=[\"'])([^)\"']+)", teaching_text)
        candidates = [ref for ref in references if posixpath.basename(ref.split("?")[0]) == filename]
        assert candidates, ("Unconfirmed image license", url, image_url)
        reference = candidates[0]
        assert not urlsplit(reference).scheme, ("External media requires separate license", reference)
        media_path = posixpath.normpath(posixpath.join(posixpath.dirname(teaching_path), reference))
        media, media_bytes = public_file(repo, media_path)
        local_name = f"core-{key}-media-{index}" + Path(filename).suffix
        (OUT / local_name).write_bytes(media_bytes)
        image["src"] = local_name
        image["loading"] = "lazy"
        media.update(local_path="assets/learn-python/" + local_name, published_url=image_url)
        images.append(media)
    # Public includes must actually contain the published unit's examples,
    # rather than merely sharing a module name.
    fences = re.findall(r"```[^\n]*\n(.*?)```", teaching_text, re.S)
    published_code = re.sub(r"\s+", "", "".join(tag.get_text() for tag in body.select("pre code")))
    for fence in fences if key not in SECTIONS else []:
        fence = re.sub(r"^:::\s*zone-end\s*$", "", fence, flags=re.M)
        normalized = re.sub(r"\s+", "", fence)
        if normalized and "[!INCLUDE" not in fence:
            assert normalized in published_code, ("Public/published code mismatch", url, fence[:80])
    assert len(body.get_text(" ", strip=True)) > (100 if key in SECTIONS else 700), ("Incomplete teaching body", url)
    body.name = "article"
    body["id"] = "unit"
    if selected_titles:
        notice = soup.new_tag("aside")
        label = soup.new_tag("p")
        label.string = "Source-selection notice (local edition): only these complete conceptual sections are reproduced, not the full article: " + "; ".join(selected_titles) + ". Original instructional prose and examples below are unchanged."
        notice.append(label)
        body.insert(0, notice)
    completeness = "Selected complete conceptual sections retained" if selected_titles else "Complete instructional text retained"
    attribution = (
        f'<footer><p>Source: <a href="{html.escape(url)}">Microsoft Learn: {html.escape(title)}</a>. '
        f'Copyright Microsoft Corporation and contributors. Documentation: '
        f'<a href="core-LICENSE">CC BY 4.0</a>; code examples: '
        f'<a href="core-LICENSE-CODE">MIT</a>. '
        f'Adapted for offline study: {completeness}; portal navigation, '
        'account/completion UI, video players and scripts removed; links made absolute and '
        'licensed instructional images stored locally. No endorsement implied.</p></footer>'
    )
    document = (
        '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">'
        f'<title>{html.escape(title)}</title></head><body>'
        f'<h1>{html.escape(title)}</h1>{body}{attribution}</body></html>\n'
    ).encode("utf-8")
    destination = OUT / f"core-{key}.html"
    destination.write_bytes(document)
    revision = meta.get("gitcommit", source["blob_sha"])
    result = {
        "path": destination.relative_to(ROOT).as_posix(),
        "fragment": "unit",
        "url": url,
        "title": title,
        "license": "assets/learn-python/core-LICENSE",
        "revision": revision,
        "sha256": hashlib.sha256(document).hexdigest(),
    }
    if key in HIGHLIGHTS:
        prose = " ".join(body.get_text().split())
        for excerpt in HIGHLIGHTS[key]:
            assert prose.count(excerpt) == 1, (key, excerpt)
        result["highlights"] = HIGHLIGHTS[key]
    provenance = {
        **result,
        "uid": meta.get("uid"),
        "repository": "MicrosoftDocs/" + repo,
        "public_source_url": source_url,
        "public_files": public_sources,
        "images": images,
        "documentation_license": "CC-BY-4.0",
        "code_license": "MIT",
        "teaching_characters": len(body.get_text()),
        "code_blocks": len(body.select("pre")),
        "selected_sections": selected_titles,
        "selection": {"section_ids": SECTIONS[key]} if key in SECTIONS else {"whole_unit": True},
        "adaptation": completeness + "; noninstructional portal UI and video pivot removed; semantic HTML, text, code, tables, and licensed instructional images retained.",
    }
    print(f"{key}: {len(body.get_text())} characters; {len(body.select('pre'))} code blocks", flush=True)
    return key, result, provenance


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    license_records = licenses()
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
        imported = list(executor.map(import_unit, URLS.items()))
    sources = {key: result for key, result, _ in imported}
    manifest = {"lessons": [
        {"lesson": lesson, "sources": [sources[key] for key in keys], "note": note}
        for lesson, keys, note in LESSONS
    ]}
    api_manifest = json.loads((ROOT / "assets" / "source-lessons" / "python-api.json").read_text(encoding="utf-8"))
    credential_source = next(
        source for lesson in api_manifest["lessons"] for source in lesson["sources"]
        if source["path"] == "assets/learn-python/api-async-lifetime.html"
    )
    lifetime_lesson = manifest["lessons"][6]
    lifetime_lesson["sources"].append(credential_source)
    lifetime_lesson["note"] = (
        "The complete beginner file unit teaches with, automatic cleanup, error paths, and file modes. "
        "The additional complete Azure Identity Async credentials section teaches await close() and async with "
        "using genuine Python credential examples. This shared offline snapshot and its repository licenses "
        "are maintained by api-import.py; refresh that importer first. SDK examples require their packages/runtime; "
        "the local standard-library exercise does not. Client reuse, ownership, shutdown ordering, and the "
        "difference between resource cleanup and transactions are explained separately in optional annotations."
    )
    MANIFEST.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    notices = {
        "publisher": "Microsoft Corporation and contributors",
        "licenses_checked_per_repository": license_records,
        "sources": [provenance for _, _, provenance in imported],
        "limitations": [
            "The public MicrosoftDocs/azure-dev-docs repository could not be verified and no content from it was copied.",
            "Retired Python training module URLs redirect to browse; current published beginner units were used instead.",
            "Whole SQL Server JSON/Unicode/pagination articles and the App Configuration quickstart are deliberately excluded from primary teaching.",
            "P4 imports beginner strings/input-validation units and one standalone str/bytes subsection. Suitable independent beginner Learn JSON serialization/parsing and encoding/decoding instruction could not be verified; those topics remain optional annotations, not imported Learn text.",
            "P5 imports only complete environment-variable sections, without service provisioning or deployment.",
            "P8 imports only the generator-based iteration section from the pagination article. Its example's database cursor is contextual, not a required SQL Server exercise; continuation tokens and the iterator protocol need annotations.",
            "Video/audio players are omitted; complete published text-and-images teaching is retained.",
        ],
    }
    (OUT / "core-NOTICES.json").write_text(json.dumps(notices, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    (OUT / "core-json.html").unlink(missing_ok=True)
    for lesson in manifest["lessons"]:
        assert (ROOT / lesson["lesson"]).is_file(), lesson["lesson"]
        for source in lesson["sources"]:
            data = (ROOT / source["path"]).read_bytes()
            assert hashlib.sha256(data).hexdigest() == source["sha256"]
            document = BeautifulSoup(data, "html.parser")
            assert document.select_one("#unit")
            assert not document.select("script,iframe,object,embed,form")
            assert all(not any(attr.lower().startswith("on") for attr in tag.attrs) for tag in document.find_all(True))
            for image in document.select("img[src]"):
                assert (OUT / image["src"]).is_file()
    print(f"Verified {len(manifest['lessons'])} lessons, {len(sources)} teaching bodies, including {len(SECTIONS)} explicitly selected complete conceptual sections.")


if __name__ == "__main__":
    main()
