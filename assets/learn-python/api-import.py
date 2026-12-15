"""Import licensed, public Microsoft Learn reading for Python lessons P9-P16."""

import hashlib
import html
import json
import re
from copy import deepcopy
from pathlib import Path
from urllib.parse import urljoin, urlsplit

import requests
from bs4 import BeautifulSoup


ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT / "assets" / "learn-python"
SESSION = requests.Session()
SESSION.headers["User-Agent"] = "AI200-public-learning-source-import/1.0"

PAGES = {
    "blob-clients": (
        "https://learn.microsoft.com/en-us/python/api/overview/azure/storage-blob-readme?view=azure-python",
        "azure-docs-sdk-python",
        "docs-ref-services/latest/storage-blob-readme.md",
    ),
    "rest": (
        "https://learn.microsoft.com/en-us/training/modules/build-web-api-aspnet-core/2-what-is-rest-in-aspnet",
        "learn",
        "learn-pr/aspnetcore/build-web-api-aspnet-core/2-what-is-rest-in-aspnet.yml",
    ),
    "identity": (
        "https://learn.microsoft.com/en-us/python/api/overview/azure/identity-readme?view=azure-python",
        "azure-docs-sdk-python",
        "docs-ref-services/latest/identity-readme.md",
    ),
    "network-boundaries": (
        "https://learn.microsoft.com/en-us/azure/storage/common/storage-network-security",
        "azure-docs",
        "articles/storage/common/storage-network-security.md",
    ),
    "python-handler": (
        "https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-http-webhook-trigger?pivots=programming-language-python",
        "azure-docs",
        "articles/azure-functions/functions-bindings-http-webhook-trigger.md",
    ),
    "core-policies": (
        "https://learn.microsoft.com/en-us/python/api/overview/azure/core-readme?view=azure-python",
        "azure-docs-sdk-python",
        "docs-ref-services/latest/core-readme.md",
    ),
    "sql-values": (
        "https://learn.microsoft.com/en-us/sql/connect/python/mssql-python/python-sql-driver-mssql-python-quickstart",
        "sql-docs",
        "docs/connect/python/mssql-python/python-sql-driver-mssql-python-quickstart.md",
    ),
    "python-errors": (
        "https://learn.microsoft.com/en-us/python/api/overview/azure/core-readme?view=azure-python",
        "azure-docs-sdk-python",
        "docs-ref-services/latest/core-readme.md",
    ),
    "async-lifetime": (
        "https://learn.microsoft.com/en-us/python/api/overview/azure/identity-readme?view=azure-python",
        "azure-docs-sdk-python",
        "docs-ref-services/latest/identity-readme.md",
    ),
    "pytest-basics": (
        "https://learn.microsoft.com/en-us/training/modules/test-python-with-pytest/2-pytest-basics",
        "learn",
        "learn-pr/language/test-python-with-pytest/2-pytest-basics.yml",
    ),
    "pytest-exercise": (
        "https://learn.microsoft.com/en-us/training/modules/test-python-with-pytest/5-exercise",
        "learn",
        "learn-pr/language/test-python-with-pytest/5-exercise.yml",
    ),
}

SELECTIONS = {
    "blob-clients": {"sections": ["clients", "async-clients", "create-a-container"]},
    "async-lifetime": {"sections": ["async-credentials"]},
    "rest": {"intro": True, "sections": ["rest-a-common-pattern-for-building-apis-with-http"]},
    "identity": {"sections": ["authenticate-the-client", "key-concepts", "error-handling"]},
    "network-boundaries": {"intro": True, "sections": ["virtual-network-rules", "ip-network-rules"]},
    "python-handler": {
        "selector": '[data-pivot="programming-language-python"] section[data-tab="python-v1"]',
        "contains-code": "req.get_json()",
        "label": "Python v1 HTTP trigger example: query parameters, JSON body, and HTTP response",
    },
    "core-policies": {"sections": ["configurations"]},
    "python-errors": {"sections": ["azure-core-library-exceptions", "logging"]},
    "sql-values": {"whole-unit": True},
    "pytest-basics": {"whole-unit": True},
    "pytest-exercise": {"whole-unit": True},
}

LESSONS = [
    (
        "guide-p9-synchronous-calls-async-and-bounded-concurrency.html",
        ["blob-clients", "async-lifetime"],
        "Selected complete Microsoft Learn sections compare synchronous and asynchronous container creation, explain async clients, and demonstrate await close()/async with credential lifetime. Storage setup, blob types, encryption, uploading, downloads, and unrelated product configuration are omitted. These are Python SDK examples, not beginner semaphore training. The optional local explanation adds event-loop and bounded-concurrency practice without Azure.",
    ),
    (
        "guide-p10-http-request-and-response-contracts.html",
        ["rest"],
        "Only the introductory HTTP/JSON prose and complete REST conceptual section from the Microsoft Learn introductory API unit are selected. ASP.NET benefits, .NET implementation/testing instructions, and quizzes are excluded. The conceptual source retains its pizza/controller routing illustration, not Python code. A current, equally focused beginner Python Learn HTTP-methods unit was not found; the optional Python notes provide the concrete request/response, validation, and status-code examples.",
    ),
    (
        "guide-p11-api-authentication-authorization-and-network-boundaries.html",
        ["identity", "network-boundaries"],
        "Selected complete Azure Identity sections explain client authentication, credentials, DefaultAzureCredential, and authentication errors. Selected Azure Storage introductory/firewall sections distinguish authorization from virtual-network/IP access. AKS identity, credential catalogs, certificate configuration, and unrelated network exceptions are omitted. These remain Azure-specific concepts, not instructions for securing the local teaching API. Reading is public; cloud execution requires resources and permissions. Optional local notes connect authentication, authorization, and reachability.",
    ),
    (
        "guide-p12-complete-local-api-and-client.html",
        ["python-handler"],
        "This selected complete official Python HTTP-handler example reads a query parameter, parses a JSON body with ValueError handling, and returns success or HTTP 400. It includes its binding declaration for context but no cloud deployment, Copilot, C#, or ASP.NET instructions. The source explicitly uses Azure Functions' Python v1 model; this is a request/handler/response comparison, not a recommendation to adopt that legacy model or a replacement for the guide's runnable local API/client, preserved in the optional worked explanation. No account is needed to read the example.",
    ),
    (
        "guide-p13-timeouts-retries-and-idempotency.html",
        ["core-policies"],
        "The complete selected Azure Core Configurations section preserves its table of retry counts, backoff, timeout budgets, transport options, and the warning that read failures can follow server-side effects. Unrelated shared-module internals and logging are omitted. Defaults belong to this published Azure Core version, not every service/HTTP library. The optional local explanation adds operation budgets and application-level idempotency, explicitly as additional teaching.",
    ),
    (
        "guide-p14-transfer-these-skills-to-sdks-and-parameterized-queries.html",
        ["sql-values"],
        "The complete Microsoft Learn Python SQL quickstart teaches connection setup, queries, returned rows, bound parameter values, transactions, and cleanup. This current source uses mssql-python and named %(name)s placeholders; the guide's optional local SQLite/other-driver examples use their own driver-specific parameter syntax. Do not interchange placeholder styles or use parameters for SQL identifiers. Reading is public; executing the official example requires a prepared SQL database and authentication.",
    ),
    (
        "guide-p15-diagnose-the-failure-layer.html",
        ["python-errors"],
        "Only the complete Azure Core Library Exceptions and Logging conceptual sections are selected: request creation/transport, response interpretation, HTTP status, decoding, resource, and authentication errors. Functions packaging/deployment troubleshooting, SDK configuration tables, and shared-module internals are excluded. These exception names are Azure SDK-specific; the optional local checklist maps the failure-layer method to ordinary Python APIs. The original logging example is preserved; do not enable unredacted debug logs in production or log credentials.",
    ),
    (
        "guide-p16-foundation-check-with-worked-solutions.html",
        ["pytest-basics", "pytest-exercise"],
        "These complete Microsoft Learn Python teaching units explain assertions, test discovery, classes, failure output, exception testing, and an exercise that fixes a real function bug. They are non-quiz practice, not an official P1-P15 assessment. The optional guide checks retain the local API, concurrency, retry, and SQL worked solutions. In the upstream exercise's TestAdminCommand snippet, indent the methods inside the class before running; the original source is preserved rather than silently corrected.",
    ),
]


def fetch(url):
    response = SESSION.get(url, timeout=60)
    response.raise_for_status()
    return response


def digest(content):
    return hashlib.sha256(content).hexdigest()


def select_content(document, original, selection):
    if selection.get("whole-unit"):
        return original, ["Complete teaching unit/article"]
    selected = document.new_tag("article", id="unit")
    labels = []
    if selection.get("intro"):
        labels.append("Introductory conceptual prose")
        for node in original.children:
            if getattr(node, "name", None) in {"h2", "h3", "h4"}:
                break
            selected.append(deepcopy(node))
    for section_id in selection.get("sections", []):
        heading = original.find(id=section_id)
        assert heading is not None and re.fullmatch(r"h[2-6]", heading.name), section_id
        labels.append(heading.get_text(" ", strip=True))
        selected.append(deepcopy(heading))
        for node in heading.next_siblings:
            name = getattr(node, "name", None)
            if name and re.fullmatch(r"h[2-6]", name) and int(name[1]) <= int(heading.name[1]):
                break
            selected.append(deepcopy(node))
    if selection.get("selector"):
        matches = original.select(selection["selector"])
        if selection.get("contains-code"):
            matches = [
                node for node in matches
                if any(selection["contains-code"] in code.get_text() for code in node.select("pre code"))
            ]
        assert len(matches) == 1, (selection, len(matches))
        selected.append(deepcopy(matches[0]))
        labels.append(selection["label"])
    assert labels
    return selected, labels


def main():
    DEST.mkdir(parents=True, exist_ok=True)
    provenance = []
    licenses = []
    for repo in sorted({page[1] for page in PAGES.values()}):
        for filename in ["LICENSE", "LICENSE-CODE"]:
            url = f"https://raw.githubusercontent.com/MicrosoftDocs/{repo}/main/{filename}"
            response = fetch(url)
            text = response.content.decode("utf-8-sig")
            expected = "Attribution 4.0 International" if filename == "LICENSE" else "MIT"
            assert expected in text, (url, "Unexpected license")
            licenses.append(f"\n===== MicrosoftDocs/{repo}/{filename} =====\nSource: {url}\n\n{text}\n")

    sources = {}
    for slug, (url, repo, source_path) in PAGES.items():
        response = fetch(url)
        document = BeautifulSoup(response.content, "html.parser")
        metadata = {m.get("name"): m.get("content") for m in document.select("meta[name]")}
        assert metadata["source_path"] == source_path, (url, metadata.get("source_path"))
        public_url = f"https://raw.githubusercontent.com/MicrosoftDocs/{repo}/main/{source_path}"
        public_bytes = fetch(public_url).content
        public_text = public_bytes.decode("utf-8-sig")
        include_evidence = []
        if source_path.endswith(".yml"):
            assert metadata["uid"] in public_text, (url, "Public UID mismatch")
            for include in re.findall(r"\[!include\[\]\(([^)]+)\)\]", public_text):
                include_url = urljoin(public_url, include)
                included_bytes = fetch(include_url).content
                assert len(included_bytes) > 500
                include_evidence.append((include_url, digest(included_bytes)))
        else:
            assert len(public_bytes) > 1000

        title = document.select_one("h1").get_text(" ", strip=True)
        unit = document.select_one("#module-unit-content")
        if unit is None:
            unit = max(document.select("main .content"), key=lambda node: len(node.get_text()))
        selection = SELECTIONS[slug]
        unit, selected_labels = select_content(document, unit, selection)
        if not selection.get("whole-unit"):
            title += " — selected sections: " + "; ".join(selected_labels)
        unit.name = "article"
        unit.attrs = {"id": "unit"}
        for node in unit.select("script,style,link,meta,form,button,nav,noscript,.xp-tag,.metadata,.next-unit"):
            node.decompose()
        for node in unit.select("iframe,video,audio"):
            replacement = document.new_tag("p")
            link = document.new_tag("a", href=url)
            link.string = "View the original media on Microsoft Learn."
            replacement.append(link)
            node.replace_with(replacement)
        for comment in unit.find_all(string=lambda text: isinstance(text, __import__("bs4").Comment)):
            comment.extract()
        for node in [unit, *unit.find_all(True)]:
            for attribute in list(node.attrs):
                if attribute.startswith("on") or attribute.startswith("data-") or attribute in {
                    "hidden", "aria-hidden", "style", "tabindex"
                }:
                    del node[attribute]
            if node.name == "a" and node.get("href"):
                node["href"] = urljoin(response.url, node["href"])
            if node.name in {"img", "source"}:
                node.attrs.pop("srcset", None)
            if node.name == "img":
                image_url = urljoin(response.url, node["src"])
                assert urlsplit(image_url).hostname == "learn.microsoft.com", image_url
                image_bytes = fetch(image_url).content
                extension = Path(urlsplit(image_url).path).suffix or ".png"
                image_name = f"api-{slug}-{digest(image_url.encode())[:12]}{extension}"
                (DEST / image_name).write_bytes(image_bytes)
                node["src"] = image_name
                node.attrs.pop("loading", None)

        seen_ids = set()
        for node in unit.select("[id]"):
            original_id = node["id"]
            if original_id not in seen_ids:
                seen_ids.add(original_id)
                continue
            references = [
                element
                for element in unit.find_all(True)
                if any(
                    original_id in str(element.get(attribute, "")).split()
                    for attribute in ("aria-controls", "aria-labelledby", "aria-describedby", "for")
                )
                or urlsplit(element.get("href", "")).fragment == original_id
            ]
            assert not references, (url, original_id, "Ambiguous duplicate-ID references need review")
            suffix = 2
            while f"{original_id}-source-{suffix}" in seen_ids:
                suffix += 1
            node["id"] = f"{original_id}-source-{suffix}"
            seen_ids.add(node["id"])

        assert len(unit.get_text()) > 600, (url, "Not a complete substantive conceptual section")
        revision = metadata["gitcommit"]
        updated = metadata["updated_at"]
        public_sha = digest(public_bytes)
        attribution = (
            f'<p class="source-attribution">Microsoft Learn: <a href="{html.escape(url)}">'
            f'{html.escape(title)}</a>. Copyright Microsoft Corporation. '
            'Documentation: CC BY 4.0; code samples: MIT. '
            '<a href="api-LICENSE">Licenses and provenance</a>. '
            'Complete selected instructional sections retained (selection listed in the title '
            'and source metadata); unrelated sections excluded. Website navigation, account/progress '
            'controls, and interactive quiz controls removed; links made absolute and '
            'licensed illustrations localized; duplicate unreferenced display IDs normalized. '
            'Original source examples are not corrected.</p>'
        )
        content = (
            '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">\n'
            f'<title>{html.escape(title)}</title>\n'
            f'<meta name="source-url" content="{html.escape(url)}">\n'
            f'<meta name="source-revision" content="{html.escape(revision)}">\n'
            f'<meta name="source-updated-at" content="{html.escape(updated)}">\n'
            f'<meta name="public-source-url" content="{html.escape(public_url)}">\n'
            f'<meta name="public-source-sha256" content="{public_sha}">\n'
            f'<meta name="source-selection" content="{html.escape(json.dumps(selection))}">\n'
            f'</head><body><h1>{html.escape(title)}</h1>\n{attribution}\n{unit}\n</body></html>\n'
        ).encode("utf-8")
        filename = f"api-{slug}.html"
        (DEST / filename).write_bytes(content)
        sources[slug] = {
            "path": f"assets/learn-python/{filename}",
            "fragment": "unit",
            "url": url,
            "title": title,
            "license": "assets/learn-python/api-LICENSE",
            "revision": f"{revision}; updated_at={updated}",
            "sha256": digest(content),
        }
        provenance.append(
            f"\n{filename}\nPublished URL: {url}\nPublished revision: {revision}\n"
            f"Published updated_at: {updated}\nPublic licensed source: {public_url}\n"
            f"Public source SHA256: {public_sha}\n"
            f"Selected scope: {json.dumps(selection)}\n"
            f"Complete selected headings: {'; '.join(selected_labels)}\n"
            + "".join(f"Included teaching source: {u}\nIncluded SHA256: {sha}\n" for u, sha in include_evidence)
        )
        print(f"{filename}: {len(unit.get_text())} characters; {len(unit.select('pre'))} code blocks")

    license_text = (
        "Microsoft Learn source snapshots for Python lessons P9-P16\n"
        "Attribution: Microsoft Corporation and Microsoft documentation contributors.\n"
        "Documentation is reused under CC BY 4.0; code samples under MIT.\n"
        "These are official teaching snapshots, not a claim that Microsoft authored this guide's optional notes.\n"
        "Each snapshot retains complete selected conceptual sections (or the explicitly named\n"
        "whole teaching unit), with original instructional text, code, lists, and tables.\n"
        "Selection boundaries and selectors are recorded below and in each HTML snapshot.\n"
        "Unrelated product/framework/deployment sections are not imported.\n"
        "Changes: account/navigation/progress/script/interactive-quiz chrome removed;\n"
        "links made absolute; media localized; all static tab panels made visible;\n"
        "duplicate unreferenced display IDs normalized without changing teaching text.\n"
        "No access-control bypass, private repository access, or account content is used.\n"
        "The published metadata may name a private authoring repository. In every case,\n"
        "the exact source path (and training UID/include where applicable) was verified in\n"
        "the public MicrosoftDocs repository named below, whose complete license notices follow.\n"
        "Source snippets are unchanged, including upstream exercise formatting defects;\n"
        "the manifest notes identify known indentation corrections for learners.\n"
        "\nSOURCE PROVENANCE\n"
        + "".join(provenance)
        + "\nFULL LICENSE NOTICES\n"
        + "".join(licenses)
    )
    (DEST / "api-LICENSE").write_text(license_text, encoding="utf-8")
    manifest = {
        "lessons": [
            {"lesson": lesson, "sources": [sources[slug] for slug in slugs], "note": note}
            for lesson, slugs, note in LESSONS
        ]
    }
    manifest_path = ROOT / "assets" / "source-lessons" / "python-api.json"
    manifest_path.parent.mkdir(parents=True, exist_ok=True)
    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
