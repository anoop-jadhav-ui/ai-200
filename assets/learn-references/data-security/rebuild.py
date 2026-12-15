"""Rebuild bounded, licensed reference sections without executing their examples.

Requires requests, beautifulsoup4 and markdown-it-py. These are import-time tools,
not application dependencies. With --download, refresh only immutable source URLs.
"""

from hashlib import sha256
from html import escape
from pathlib import Path
from urllib.parse import urljoin, urlsplit, urlunsplit
import argparse
import json
import re
import requests
from bs4 import BeautifulSoup
from markdown_it import MarkdownIt

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
OLD = "05fe0634c8df2a78d3380856e00c51082219d034"
CURRENT = "b256ce8fc5058564c0fa2b4a77791680de38cb12"
SPECS = [
    dict(slug="vector-store-concepts", original="vector-search", revision=OLD,
         source_path="articles/cosmos-db/nosql/vector-search.md",
         url="https://learn.microsoft.com/en-us/azure/cosmos-db/vector-search",
         title="Vector stores and embedding search: complete conceptual sections",
         sections=["What is a vector store?", "How does a vector store work?"],
         scope="Historical public source: only stable vector-store concepts are selected. "
               "The 2024 preview setup, limits and policy instructions are deliberately not imported."),
    dict(slug="cosmos-query-metrics", original="query-metrics-performance-python", revision=OLD,
         source_path="articles/cosmos-db/nosql/query-metrics-performance-python.md",
         url="https://learn.microsoft.com/en-us/azure/cosmos-db/query-metrics-performance-python",
         title="Profile Cosmos DB Python queries: metrics, request charge, and index utilization",
         sections=["Enable query metrics", "Get the query request charge", "Get the index utilization"],
         scope="Complete diagnostic sections from the public 2024 source, compared with the live article. "
               "Lazy iteration and last-response headers matter: a last-page request charge is not a "
               "multi-page total. The published prose repeats populate_query_metrics where its code "
               "correctly enables populate_index_metrics; its index-header prose also differs from the "
               "x-ms-cosmos-index-utilization name shown in code. These source defects are preserved, "
               "not recommended as interchangeable API names. Use the installed SDK contract. "
               "Do not execute this sample as a benchmark."),
    dict(slug="cosmos-point-read-cost", original="optimize-cost-reads-writes", revision=OLD,
         source_path="articles/cosmos-db/optimize-cost-reads-writes.md",
         url="https://learn.microsoft.com/en-us/azure/cosmos-db/optimize-cost-reads-writes",
         title="Cosmos DB point reads and the RU effect of consistency",
         sections=["Role of the consistency level", "Point reads"],
         scope="Complete point-read and consistency-cost subsections from a historical public source. "
               "RU examples are scoped to point reads and item size, not universal query pricing. "
               "Traditional consistency overrides relax only; preview stronger-read strategies are "
               "separate supported .NET/Java Direct-SDK features, not Python functionality."),
    dict(slug="pgbouncer-connection-boundary", original="concepts-pgbouncer", revision=OLD,
         source_path="articles/postgresql/flexible-server/concepts-pgbouncer.md",
         url="https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-pgbouncer",
         title="PgBouncer benefits and the application connection boundary",
         sections=["Benefits", "Switching your application to use PgBouncer"],
         scope="Complete stable pooling-benefits and client-switch sections from the public 2024 source. "
               "Check current SKU, availability and transaction-pooling compatibility separately. "
               "Failover can break existing connections even when the endpoint stays the same; clients must reconnect. "
               "The literal myPassword is a published placeholder; use securely supplied credentials "
               "and certificate/hostname validation appropriate to production, not a copied password."),
    dict(slug="redis-vector-concepts", original="overview-vector-similarity",
         revision="083cf312090d9b805ebd9defb63b7422c0431bce",
         source_path="articles/redis/overview-vector-similarity.md",
         url="https://learn.microsoft.com/en-us/azure/redis/overview-vector-similarity",
         title="Azure Managed Redis: vector prerequisites, retrieval, and service choice",
         sections=["Scope of availability", "What are vector embeddings?", "What is a vector database?",
                   "Vector search key scenarios", "Why choose Azure Managed Redis for storing and searching vectors?",
                   "What are my other options for storing and searching vectors?"],
         scope="Complete relevant conceptual sections; no provisioning commands or unrelated product book. "
               "The embedding model, vector store, and optional answer-generation host remain different "
               "components. Module/tier requirements belong to Azure Managed Redis, not every Redis service. "
               "The public snapshot's older planning section is excluded: the live article now supports "
               "EnterpriseCluster or NoCluster for RediSearch, not OSSCluster. Verify current provisioning settings."),
    dict(slug="keyvault-python-retrieval", original="quick-create-python",
         revision="22e0ade52c247e5d306a78dc9e392d901eb9c198",
         source_path="articles/key-vault/secrets/quick-create-python.md",
         url="https://learn.microsoft.com/en-us/azure/key-vault/secrets/quick-create-python",
         title="Key Vault Python client authentication and secret retrieval",
         sections=["Authenticate and create a client", "Retrieve a secret"],
         scope="Complete code-detail subsections from the licensed public source. Client construction "
               "does not grant data-plane permission, a retrieved value must not be logged, and "
               "token renewal does not refresh an application's cached secret value."),
    dict(slug="appservice-keyvault-access", original="app-service-key-vault-references", revision=CURRENT,
         source_path="articles/app-service/app-service-key-vault-references.md",
         url="https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references",
         title="App Service Key Vault reference identity, data access, and network gates",
         sections=["Grant your app access to a key vault"],
         scope="Complete access section including network-restricted vaults and user-assigned identities. "
               "These are platform reference lookups, not DefaultAzureCredential calls from Python. "
               "Published Bash/Azure CLI and PowerShell alternatives are retained, not executed."),
    dict(slug="appservice-keyvault-rotation", original="app-service-key-vault-references", revision=CURRENT,
         source_path="articles/app-service/app-service-key-vault-references.md",
         url="https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references",
         title="App Service reference rotation and evidence-led troubleshooting",
         sections=["Understand rotation", "Troubleshoot Key Vault references"],
         scope="Complete rotation and troubleshooting sections. The 24-hour refetch cycle and "
               "management refresh endpoint belong specifically to App Service platform references, "
               "not direct SecretClient calls or every other configuration provider."),
    dict(slug="appconfiguration-python-provider", original="quickstart-python-provider",
         revision="d77902b47ba1c9b5a09c24a0bc73c829422f541e",
         source_path="articles/azure-app-configuration/quickstart-python-provider.md",
         url="https://learn.microsoft.com/en-us/azure/azure-app-configuration/quickstart-python-provider",
         title="Python App Configuration provider: a complete console connection sequence",
         sections=["Console applications"],
         scope="Complete console-app section, preserving both the recommended Entra and connection-string "
               "alternatives. Select one supported authentication path; do not infer Key Vault authorization "
               "from App Configuration Data Reader access."),
    dict(slug="appconfiguration-python-refresh", original="enable-dynamic-configuration-python",
         revision="9888a17f79966bb541c754ce9f1bb09d67676c9e",
         source_path="articles/azure-app-configuration/enable-dynamic-configuration-python.md",
         url="https://learn.microsoft.com/en-us/azure/azure-app-configuration/enable-dynamic-configuration-python",
         title="Python dynamic configuration: complete sentinel refresh and expected-output sequence",
         sections=["Console applications"],
         scope="Complete console-app refresh sequence including output, both authentication alternatives, "
               "and publishing settings before the sentinel. refresh_interval is a check threshold, "
               "not an autonomous push timer. The source's connection-string comment in its Entra "
               "example is retained verbatim; the endpoint/credential arguments define the actual authentication."),
    dict(slug="otel-existing-distro-options", original="monitor-opentelemetry-readme",
         revision="cc53c9f38fc9ca5f40db30e61cdd95fbf606e3aa",
         repo="MicrosoftDocs/azure-docs-sdk-python",
         source_path="docs-ref-services/latest/monitor-opentelemetry-readme.md",
         url="https://learn.microsoft.com/en-us/python/api/overview/azure/monitor-opentelemetry-readme?view=azure-python",
         title="Supported existing Azure Monitor Distro: instrumentations and configuration options",
         sections=["Officially supported instrumentations", "Usage"],
         scope="Complete instrumentation-support and configuration sections for the still-supported "
               "azure-monitor-opentelemetry/configure_azure_monitor path. Current new-adoption guidance "
               "recommends microsoft-opentelemetry/use_microsoft_opentelemetry instead. These are "
               "alternatives: never initialize both. Exporter examples with ellipses are fragments, "
               "not standalone programs. No host-specific Functions configuration is imported."),
]


def digest(data):
    return sha256(data).hexdigest()


def heading_name(value):
    value = re.sub(r"<[^>]*>", "", value).strip()
    value = re.sub(r"\[([^]]+)\]\([^)]*\)", r"\1", value)
    return value.replace("`", "")


def select_sections(text, wanted):
    fence, headings = None, []
    for line in re.finditer(r"^.*$", text, re.M):
        boundary = re.match(r"\s*(`{3,}|~{3,})", line[0])
        if boundary:
            marker = boundary[1][0]
            fence = None if fence == marker else marker if fence is None else fence
            continue
        if fence is None:
            heading = re.match(r"^(#{1,6}) (.+)$", line[0])
            if heading:
                headings.append((heading[1], heading[2], line.start()))
    selected = []
    for name in wanted:
        found = [i for i, h in enumerate(headings) if heading_name(h[1]) == name]
        if len(found) != 1:
            raise ValueError(f"Expected one section {name!r}: {found}")
        i = found[0]
        level = len(headings[i][0])
        end = next((h[2] for h in headings[i + 1:] if len(h[0]) <= level), len(text))
        selected.append(text[headings[i][2]:end].rstrip() + "\n")
    return "\n".join(selected)


def render(spec, original):
    text = original.decode("utf-8-sig")
    selected = select_sections(text, spec["sections"])
    if "[!INCLUDE" in selected or ":::" in selected:
        raise ValueError(f"Unresolved include or docs directive: {spec['slug']}")
    definitions = "\n".join(re.findall(r"^\[[^\n]+\]:[^\n]+$", text, re.M))
    html = MarkdownIt("commonmark").enable("table").render(selected + "\n\n" + definitions)
    soup = BeautifulSoup(html, "html.parser")
    if soup.select("img,script,iframe,object"):
        raise ValueError(f"Media or active content needs independent permission review: {spec['slug']}")
    source_route = spec["source_path"].removeprefix("articles/").removesuffix(".md")
    base = "https://learn.microsoft.com/en-us/azure/" + source_route
    for a in soup.select("a[href]"):
        href = a["href"]
        if href.startswith("#"):
            a["href"] = spec["url"].split("?")[0] + href
        else:
            href = urljoin(base, href)
            parts = urlsplit(href)
            if parts.netloc == "learn.microsoft.com" and parts.path.endswith(".md"):
                href = urlunsplit(parts._replace(path=parts.path[:-3]))
            a["href"] = href
    for tag in soup.select("p"):
        if tag.contents and isinstance(tag.contents[0], str):
            tag.contents[0].replace_with(re.sub(
                r"^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*",
                lambda m: m[1].title() + ": ", str(tag.contents[0])))
    license_path = spec["license"].split("/")[-1]
    attribution = (
        f'<p>Microsoft and contributors. <a href="{escape(spec["revision_url"])}">Pinned original</a> · '
        f'<a href="licenses/{license_path}">CC BY 4.0 text license</a> · '
        f'<a href="licenses/{escape(spec["code_license"].split("/")[-1])}">MIT code license</a>.</p>'
        '<p>Modification notice: complete named sections selected; Markdown rendered as HTML; '
        'links made absolute and notice labels formatted. Teaching text and code retained.</p>'
        f'<p>{escape(spec["scope"])}</p>'
    )
    return (
        '<!doctype html><html lang="en"><meta charset="utf-8">'
        f'<title>{escape(spec["title"])}</title><body><main>'
        f'{attribution}<section id="unit"><div class="official-source-text">{soup}</div></section>'
        '</main></body></html>\n'
    ).encode("utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--download", action="store_true")
    args = parser.parse_args()
    records, licenses = [], {}
    for original_spec in SPECS:
        spec = dict(original_spec)
        repo = spec.setdefault("repo", "MicrosoftDocs/azure-docs")
        revision = spec["revision"]
        spec["revision_url"] = f"https://github.com/{repo}/blob/{revision}/{spec['source_path']}"
        raw_url = spec["revision_url"].replace("https://github.com/", "https://raw.githubusercontent.com/").replace("/blob/", "/")
        source = HERE / "originals" / (spec["original"] + ".md")
        if args.download:
            response = requests.get(raw_url, timeout=90)
            response.raise_for_status()
            source.parent.mkdir(exist_ok=True)
            source.write_bytes(response.content)
        for filename, field in [("LICENSE", "license"), ("LICENSE-CODE", "code_license"),
                                ("ThirdPartyNotices.md", "notices")]:
            key = (repo, revision, filename)
            if key not in licenses:
                # Check the actual source revision, not a generic Learn footer.
                url = f"https://raw.githubusercontent.com/{repo}/{revision}/{filename}"
                name = repo.split("/")[-1] + "-" + revision[:8] + "-" + filename
                output = HERE / "licenses" / name
                if (not args.download and not output.exists()
                        and filename == "ThirdPartyNotices.md"
                        and repo == "MicrosoftDocs/azure-docs-sdk-python"):
                    licenses[key] = None
                    continue
                if args.download:
                    response = requests.get(url, timeout=90)
                    if response.status_code == 404 and filename == "ThirdPartyNotices.md":
                        licenses[key] = None
                        continue
                    response.raise_for_status()
                    output.parent.mkdir(exist_ok=True)
                    output.write_bytes(response.content)
                licensed = output.read_bytes()
                licenses[key] = {"url": url, "path": output.relative_to(ROOT).as_posix(),
                                 "sha256": digest(licensed)}
            spec[field] = licenses[key]["path"] if licenses[key] else None
        data = source.read_bytes()
        spec["original_sha256"] = digest(data)
        spec["raw_url"] = raw_url
        spec["original_file"] = source.relative_to(ROOT).as_posix()
        rendered = render(spec, data)
        output = HERE / (spec["slug"] + ".html")
        output.write_bytes(rendered)
        spec["path"] = output.relative_to(ROOT).as_posix()
        spec["fragment"] = "unit"
        spec["sha256"] = digest(rendered)
        records.append(spec)
        print(spec["slug"], len(rendered), "bytes")
    provenance = {
        "checked": "2026-12-15", "selection_policy": "Complete relevant named conceptual sections only.",
        "media": "No media was selected; no image/logo/trademark reuse is asserted. Existing course media is unchanged.",
        "code_execution": "No source examples, cloud commands, credential requests or telemetry exporters executed.",
        "requirements": ["requests", "beautifulsoup4", "markdown-it-py"],
        "sources": records, "licenses": [v for v in licenses.values() if v],
    }
    (HERE / "provenance.json").write_text(json.dumps(provenance, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
