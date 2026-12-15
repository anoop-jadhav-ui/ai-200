from html import escape
from pathlib import Path
from textwrap import wrap


CORNER_RADIUS = 4

STYLE = """
svg { --bg:#f8f0df; --panel:#fffaf0; --ink:#402a29; --muted:#725c50; --line:#d9c3a5; --accent:#802c40; --tint:#f2dedc; font-family:Segoe UI,Arial,sans-serif; }
@media (prefers-color-scheme:dark) { svg { --bg:#24191c; --panel:#302126; --ink:#f6ead7; --muted:#cfb8a4; --line:#6b4c52; --accent:#f1b3bd; --tint:#522f3b; } }
@media print { svg { --bg:#ffffff; --panel:#ffffff; --ink:#111111; --muted:#333333; --line:#777777; --accent:#802c40; --tint:#f7e9e3; } }
.backdrop { fill:var(--bg); } .node { fill:var(--panel); stroke:var(--line); stroke-width:1.5; }
.node.primary { fill:var(--tint); stroke:var(--accent); } .title { fill:var(--ink); font-size:23px; font-weight:650; }
.label { fill:var(--ink); font-size:16px; font-weight:600; } .detail { fill:var(--muted); font-size:12px; }
.note { fill:var(--muted); font-size:13px; } .edge { fill:none; stroke:var(--accent); stroke-width:2; marker-end:url(#arrow); }
.branch { stroke-dasharray:6 4; } .step { fill:var(--accent); font-size:11px; font-weight:700; letter-spacing:1px; }
"""


def text_lines(value, x, y, css, width, line_height):
    return "".join(
        f'<text class="{css}" x="{x}" y="{y + index * line_height}">{escape(line)}</text>'
        for index, line in enumerate(wrap(value, width=width))
    )


def node(label, detail, x, y, width, index, numbered=True):
    titles = wrap(label, width=22 if width >= 200 else 19)
    title_y = y + (38 if len(titles) == 1 else 28)
    return (
        f'<rect class="node{" primary" if index == 0 else ""}" x="{x}" y="{y}" width="{width}" height="96" rx="{CORNER_RADIUS}"/>'
        + (f'<text class="step" x="{x + 15}" y="{y - 12}">{index + 1:02}</text>' if numbered else "")
        + "".join(
            f'<text class="label" text-anchor="middle" x="{x + width / 2}" y="{title_y + row * 21}">{escape(line)}</text>'
            for row, line in enumerate(titles)
        )
        + f'<text class="detail" text-anchor="middle" x="{x + width / 2}" y="{y + 77}">{escape(detail)}</text>'
    )


def svg(title, description, body, height=330, width=1000, compact=False):
    layout = ' data-layout="compact"' if compact else ""
    heading = (
        text_lines(title, 24, 40, "learning-title", 40, 32)
        if compact else f'<text class="title" x="35" y="46">{escape(title)}</text>'
    )
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}"{layout} role="img" aria-labelledby="diagram-title diagram-description">'
        f'<title id="diagram-title">{escape(title)}</title><desc id="diagram-description">{escape(description)}</desc>'
        f'<style>{STYLE}{LEARNING_STYLE if compact else ""}</style><defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto-start-reverse"><path d="M1 1L7 4L1 7" fill="none" stroke="var(--accent)" stroke-width="1.5"/></marker></defs>'
        f'<rect class="backdrop" width="{width}" height="{height}" rx="{CORNER_RADIUS}"/>'
        f'{heading}{body}</svg>\n'
    )


def flow(title, nodes, note, branch=False):
    width = 206 if len(nodes) == 4 else 260
    gap = (930 - len(nodes) * width) / (len(nodes) - 1)
    positions = [35 + index * (width + gap) for index in range(len(nodes))]
    body = "".join(
        f'<path class="edge" d="M{x + width} 154H{positions[index + 1] - 8}"/>'
        for index, x in enumerate(positions[:-1])
    )
    if branch:
        start = positions[1] + width / 2
        end = positions[-1] + width / 2
        body += (
            f'<path class="edge branch" d="M{start} 202V246H{end}V210"/>'
            f'<text class="detail" text-anchor="middle" x="{(start + end) / 2}" y="237">cache hit: bypass the database</text>'
        )
    body += "".join(
        node(label, detail, x, 106, width, index)
        for index, ((label, detail), x) in enumerate(zip(nodes, positions, strict=True))
    )
    body += text_lines(note, 35, 285 if branch else 259, "note", 128, 20)
    return svg(title, note, body, 355 if branch else 315)


FLOWS = {
    "python-api-roundtrip": (
        "From Python values to a validated API result",
        [("Python caller", "values + function arguments"), ("HTTP request", "method + URL + headers"), ("Local API", "validate + process + respond"), ("Python result", "status + JSON + schema")],
        "Serialize JSON to UTF-8 bytes before sending. Decode and validate the response. A timeout does not prove the server did nothing.",
    ),
    "container-release": (
        "Build once. Deploy an identified artifact.",
        [("Source code", "code + Dockerfile"), ("ACR Tasks", "build + explicit tests"), ("ACR image", "push + record digest"), ("Application host", "App Service / ACA / AKS")],
        "Push stores the image in ACR; record its digest. Deployment is separate. The runtime needs image-pull access and a listening app.",
    ),
    "aks-routing": (
        "Follow the network path before restarting pods",
        [("Client", "incoming request"), ("Ingress", "optional HTTP routing"), ("Service", "selector + targetPort"), ("Application pod", "listening container port")],
        "Check each hop. Service selectors identify pods; readiness determines traffic eligibility. Liveness serves a different purpose.",
    ),
    "vector-retrieval": (
        "A vector query is more than similarity",
        [("Authorized request", "trusted tenant context"), ("Query embedding", "compatible model space"), ("Scoped query", "vector + metadata filters"), ("Vector store", "Cosmos DB or pgvector")],
        "Keep model version, dimensions, metric and index compatible. Similarity does not replace authorization or partition-aware routing.",
    ),
    "cache-aside": (
        "Cache-aside: two read paths, one authorization boundary",
        [("Application", "trusted request scope"), ("Redis lookup", "scoped cache key"), ("Source database", "read on a cache miss"), ("Response", "authorized result")],
        "On a miss, read the source and populate the cache deliberately. Plan for TTLs, invalidation races and optional-cache failures.",
        True,
    ),
    "messaging-path": (
        "Separate acceptance, processing and durable effects",
        [("HTTP Function", "accept operation ID"), ("Service Bus", "buffer work"), ("ACA worker", "receive + process"), ("PostgreSQL", "durable business effect")],
        "Settle after durable success. Consumer replay still needs an idempotency strategy; bound replicas and connection pools.",
    ),
    "identity-path": (
        "Identity, authorization and reachability are separate checks",
        [("Runtime principal", "which identity?"), ("Service token", "correct audience?"), ("Data-plane role", "right action + scope?"), ("Network path", "DNS + endpoint + rules")],
        "A successful sign-in does not grant data access. A correct role assignment does not repair DNS or a blocked private endpoint.",
    ),
    "tracing-path": (
        "Keep a trace connected across asynchronous work",
        [("API producer", "instrument + inject"), ("Service Bus", "carry trace context"), ("Worker consumer", "extract + start span"), ("Insights / Logs", "export and query")],
        "W3C trace context connects spans. Business correlation IDs alone do not create parentage. Query relevant time/resource bounds with KQL.",
    ),
    "case-1": (
        "Case 1 / Artifact and secret access",
        [("ACR", "ABAC repository mode"), ("App Service API", "container runtime"), ("Key Vault", "secret data plane")],
        "Image-pull identity: pull-mi. Application secret-access identity: app-mi. These are separate stages in the release.",
    ),
    "case-2": (
        "Case 2 / Queue-backed processing",
        [("HTTP Function", "accept operation ID"), ("Service Bus queue", "PeekLock delivery"), ("ACA workers", "one pool per process"), ("PostgreSQL", "connection budget")],
        "Scaler identity: scale-mi. Application receiver identity: work-mi. Rollout overlap contributes to the peak process count.",
    ),
    "case-3": (
        "Case 3 / Maintaining a derived representation",
        [("Cosmos DB", "tenant + document + version"), ("Python Function", "Cosmos trigger + leases"), ("Managed Redis", "derived representation")],
        "The source contains a monotonic application version per document. The downstream handler can encounter replays and stale attempts.",
    ),
    "case-4": (
        "Case 4 / Notifications become independent work streams",
        [("Event Grid", "route CloudEvents"), ("Function", "event handler"), ("Service Bus topic", "application properties"), ("Subscriptions", "audit / indexing")],
        "The Event Grid subscription selects relevant notifications. Audit and indexing require independent downstream streams.",
    ),
    "case-5": (
        "Case 5 / Optional cache, authoritative vector source",
        [("AKS retrieval API", "authenticated tenant"), ("Managed Redis", "optional cache"), ("PostgreSQL", "authoritative pgvector"), ("API response", "retrieval result")],
        "Exact-answer and semantic reuse paths both have scope requirements. PostgreSQL can serve correct retrieval without Redis.",
        True,
    ),
}


def configuration_diagram():
    title = "Case 6 / Configuration and telemetry are different paths"
    note = "The API reads settings and resolves vault references using its own access. API and worker export telemetry separately."
    positions = [(35, 112), (370, 112), (705, 112), (35, 320), (370, 320), (705, 320)]
    labels = [
        ("Container Apps API", "request producer"), ("Service Bus", "message properties"), ("Worker", "message consumer"),
        ("App Configuration", "settings + references"), ("Key Vault", "secret resolution"), ("Insights / Logs", "export destination"),
    ]
    services = ("api", "bus", "worker", "configuration", "vault", "telemetry")
    paths = [
        ("api", "bus", "M295 160H362"),
        ("bus", "worker", "M630 160H697"),
        ("api", "configuration", "M115 208V312"),
        ("api", "vault", "M245 208V274H500V312"),
        ("worker", "telemetry", "M835 208V312"),
        ("api", "telemetry", "M35 160H15V434H835V424"),
    ]
    body = "".join(
        f'<path class="edge" data-source="{source}" data-target="{target}" d="{path}"/>'
        for source, target, path in paths
    )
    body += '<text class="detail" x="125" y="246">read settings</text>'
    body += '<text class="detail" x="365" y="261">resolve secret</text>'
    body += '<text class="detail" x="845" y="268">telemetry</text>'
    body += '<text class="detail" x="350" y="451">API telemetry</text>'
    body += "".join(
        f'<g id="service-{service}">{node(label, detail, x, y, 260, index, numbered=False)}</g>'
        for index, (service, (label, detail), (x, y)) in enumerate(zip(services, labels, positions, strict=True))
    )
    body += text_lines(note, 35, 466, "note", 128, 20)
    return svg(title, note, body, 525)


LEARNING_STYLE = """
.learning-title { fill:var(--ink); font-size:26px; font-weight:650; }
.learning-heading { fill:var(--ink); font-size:24px; font-weight:650; }
.learning-body { fill:var(--muted); font-size:22px; }
.learning-small { fill:var(--muted); font-size:20px; }
.learning-number { fill:var(--accent); font-size:24px; font-weight:700; }
.learning-line { fill:none; stroke:var(--line); stroke-width:2; }
.learning-dot { fill:var(--tint); stroke:var(--accent); stroke-width:2; }
.learning-bar { fill:var(--accent); }
.learning-other { fill:var(--line); }
.learning-outline { fill:none; stroke:var(--accent); stroke-width:2; }
"""


def card_size(heading, lines, width):
    heading_lines = wrap(heading, max(10, int((width - 36) / 13)))
    body_lines = [part for line in lines for part in wrap(line, max(10, int((width - 36) / 11.5)))]
    return heading_lines, body_lines, 38 + 28 * (len(heading_lines) + len(body_lines))


def learning_card(heading, lines, x, y, width=592, height=None, primary=False):
    headings, details, minimum = card_size(heading, lines, width)
    height = max(minimum, height or 0)
    body = (
        f'<g class="learning-card"><rect class="node{" primary" if primary else ""}" '
        f'x="{x}" y="{y}" width="{width}" height="{height}" rx="{CORNER_RADIUS}"/>'
    )
    for index, line in enumerate(headings):
        body += f'<text class="learning-heading" x="{x + 18}" y="{y + 32 + index * 28}">{escape(line)}</text>'
    start = y + 32 + len(headings) * 28
    for index, line in enumerate(details):
        body += f'<text class="learning-body" x="{x + 18}" y="{start + index * 28}">{escape(line)}</text>'
    return body + "</g>", height


def finish_learning(title, note, body, bottom):
    footer = wrap(note, 48)
    body += text_lines(note, 24, bottom + 42, "learning-body", 48, 28)
    return svg(title, note, body, bottom + 66 + len(footer) * 28, width=640, compact=True)


def learning_flow(title, steps, note):
    body, y = "", 116
    for index, (heading, lines) in enumerate(steps):
        if index:
            body += f'<path class="edge" d="M320 {y - 28}V{y - 7}"/>'
        panel, height = learning_card(heading, lines, 24, y, primary=index == 0)
        body += panel
        y += height + 30
    return finish_learning(title, note, body, y - 30)


def learning_panels(title, panels, note, columns=2):
    body, y = "", 116
    for index in range(0, len(panels), columns):
        row = panels[index:index + columns]
        width = 592 if len(row) == 1 else 286
        height = max(card_size(heading, lines, width)[2] for heading, lines in row)
        for column, (heading, lines) in enumerate(row):
            body += learning_card(heading, lines, 24 + column * 306, y, width, height)[0]
        y += height + 18
    return finish_learning(title, note, body, y - 18)


def learning_branch(title, question, no, yes, note):
    body, height = learning_card(question, [], 24, 116, primary=True)
    split, child_y = 116 + height + 44, 116 + height + 100
    child_height = max(card_size(heading, lines, 286)[2] for heading, lines in (no, yes))
    for x, label, panel in ((24, "NO", no), (330, "YES", yes)):
        center = x + 143
        body += f'<path class="edge" d="M320 {116 + height}V{split}H{center}V{child_y - 7}"/>'
        body += f'<text class="learning-small" text-anchor="middle" x="{(320 + center) / 2}" y="{split - 12}">{label}</text>'
        body += learning_card(*panel, x, child_y, 286, child_height)[0]
    return finish_learning(title, note, body, child_y + child_height)


def learning_timeline(title, events, note):
    body, y, centers = "", 116, []
    for index, (heading, lines) in enumerate(events):
        panel, height = learning_card(heading, lines, 90, y, 526, primary=index == len(events) - 1)
        centers.append(y + 32)
        body += panel
        body += f'<circle class="learning-dot" cx="48" cy="{y + 32}" r="22"/>'
        body += f'<text class="learning-number" text-anchor="middle" x="48" y="{y + 40}">{index + 1}</text>'
        y += height + 22
    line = f'<path class="learning-line" d="M48 {centers[0]}V{centers[-1]}"/>'
    return finish_learning(title, note, line + body, y - 22)


def learning_sequence(title, actors, messages, note):
    body, actor_heights = "", []
    for x, actor in zip((30, 390), actors, strict=True):
        panel, height = learning_card(actor, [], x, 116, 220, primary=True)
        body += panel
        actor_heights.append(height)
    y = 116 + max(actor_heights) + 52
    arrows = ""
    for sender, label in messages:
        rows = wrap(label, 31)
        for index, row in enumerate(rows):
            arrows += f'<text class="learning-small" text-anchor="middle" x="320" y="{y + 24 * index}">{escape(row)}</text>'
        arrow_y = y + 24 * len(rows) + 4
        start, end = (140, 492) if sender == 0 else (500, 148)
        arrows += f'<path class="edge" d="M{start} {arrow_y}H{end}"/>'
        y = arrow_y + 46
    for x, height in zip((140, 500), actor_heights, strict=True):
        body += f'<path class="learning-line branch" d="M{x} {116 + height}V{y - 20}"/>'
    return finish_learning(title, note, body + arrows, y - 16)


def learning_lanes(title, lanes, note):
    body, y = "", 156
    for x, (label, _) in zip((24, 330), lanes, strict=True):
        body += f'<text class="learning-number" x="{x}" y="119">{escape(label)}</text>'
    for index in range(max(len(steps) for _, steps in lanes)):
        row = [(x, steps[index]) for x, (_, steps) in zip((24, 330), lanes, strict=True) if index < len(steps)]
        height = max(card_size(*step, 286)[2] for _, step in row)
        for x, step in row:
            if index:
                body += f'<path class="edge" d="M{x + 143} {y - 30}V{y - 7}"/>'
            body += learning_card(*step, x, y, 286, height, primary=index == 0)[0]
        y += height + 32
    return finish_learning(title, note, body, y - 32)


CONCEPT_VISUALS = {
    "py-environment": ("flow", "Run the interpreter that owns your packages", [
        ("Project folder", ["Your .py source files"]),
        ("Selected environment", ["Its Python interpreter + installed packages"]),
        ("Import resolution", ["Run that interpreter; check module and package names"]),
    ], "Installing into one environment does not install into every Python interpreter. A local file can also shadow a package."),
    "py-values": ("flow", "Follow a path through nested Python values", [
        ("documents: a list", ["Choose an item by position: documents[0]"]),
        ("The item: a dictionary", ['Choose a named key: documents[0]["id"]']),
        ("The value: a string", ['Use the value, for example "d1"']),
    ], "A list position and a dictionary key are different operations. Loop over items when processing the entire collection."),
    "py-functions": ("flow", "A function call moves values, not source files", [
        ("Arguments", ["Caller supplies values by position or keyword"]),
        ("Function body", ["Parameters name those values inside the call"]),
        ("Return value", ["Caller receives the result; no return means None"]),
    ], "A module contains definitions. An object method is called through an object. Type hints alone do not validate inputs."),
    "py-json": ("flow", "Python values, JSON text, and bytes differ", [
        ("Python dictionary", ["Structured values in memory"]),
        ("JSON string", ["json.dumps serializes supported values"]),
        ("UTF-8 bytes", ['text.encode("utf-8") produces an HTTP payload']),
        ("Validated result", ["Decode, json.loads, then check the schema"]),
    ], "Valid JSON can still have the wrong fields or types. Parsing is not application-level validation."),
    "py-config": ("branch", "Validate configuration at the boundary",
        "Is the required setting present and valid?",
        ("Stop with a clear error", ["Name the setting, never its secret value"]),
        ("Use the parsed value", ["Check types, ranges and allowed values"]),
        "Do not replace missing required production configuration with a success-shaped default."),
    "py-errors": ("panels", "Classify the failure before handling it", [
        ("Code or import", ["Read the traceback", "Fix the cause"]),
        ("Input or schema", ["Reject invalid data", "Explain the contract"]),
        ("Network or timeout", ["Check reachability", "Outcome may be unknown"]),
        ("HTTP failure", ["Read status + safe details", "Retry only when justified"]),
    ], "Catch specific failures at a useful boundary. Preserve the traceback; redact credentials, tokens and sensitive payloads."),
    "py-lifetime": ("timeline", "Own a resource for its intended lifetime", [
        ("Enter a managed scope", ["with or async with acquires the resource"]),
        ("Use or reuse it", ["A client or pool can serve many operations"]),
        ("Leave the scope", ["Cleanup still runs when the body raises"]),
    ], "Avoid opening a new network client for every item. The correct scope depends on the client and application lifetime."),
    "py-pagination": ("sequence", "A lazy iterator fetches as you consume it", ("Caller", "Service API"), [
        (0, "Iteration asks for page 1"),
        (1, "Items + next-page cursor"),
        (0, "Iteration follows that cursor"),
        (1, "More items; stop at final page"),
    ], "Creating a generator does not run its body. A network or parsing error can arise later, during iteration."),
    "py-http": ("panels", "HTTP has two separate message contracts", [
        ("REQUEST to API", ["Method + URL", "Headers", "Optional encoded body"]),
        ("RESPONSE to caller", ["Status code", "Headers", "Optional encoded body"]),
    ], "Content-Type describes the body being sent. Accept requests a response format. Check status before assuming success."),
    "identity-gates": ("flow", "Four independent checks for service access", [
        ("Identity", ["Which runtime principal is obtaining the token?"]),
        ("Token audience", ["Is this token intended for the target service?"]),
        ("Data authorization", ["Does the principal have this action at this scope?"]),
        ("Network access", ["Can DNS, routes and endpoint rules reach it?"]),
    ], "All applicable checks must succeed. Identity, data permissions and reachability are not interchangeable fixes."),
    "py-local-api": ("sequence", "See the local Python client talk to its API", ("Python client", "Local API"), [
        (0, "GET /health"), (1, "200: service health JSON"),
        (0, "GET /documents"), (1, "200: items + cursor"),
        (0, "GET next page with cursor"), (1, "200: remaining items"),
        (0, "POST /echo with JSON bytes"), (1, "200: echoed validated JSON"),
    ], "Run the complete API and client below in separate terminals. The client must check statuses, decode JSON and validate fields."),
    "py-retry": ("branch", "Retry policy needs two independent permissions",
        "Is the operation safe to retry AND the failure transient?",
        ("Do not blindly retry", ["Surface the error or reconcile the uncertain effect"]),
        ("Retry within a budget", ["The local GET helper allows at most 3 attempts"]),
        "A timeout does not prove that a write failed. The example rejects retry delays above 5 seconds rather than sleeping without bounds."),
    "py-binding": ("flow", "Bind SQL data separately from SQL structure", [
        ("SQL template", ["The statement contains parameter placeholders"]),
        ("Bound values", ["The driver sends user values as data"]),
        ("Database execution", ["Values cannot become SQL syntax"]),
    ], "Do not interpolate values into SQL. Identifier selection needs an allowlist; value parameters do not stand in for table names."),
    "py-diagnosis": ("flow", "Locate the first failed boundary", [
        ("Local execution", ["Syntax, import, interpreter and required settings"]),
        ("Connection", ["DNS, TCP and TLS"]),
        ("HTTP or SDK result", ["Status, service error and permitted action"]),
        ("Application contract", ["JSON shape, types and business rules"]),
    ], "Keep the original error evidence. Fix the failed layer rather than changing several unrelated settings."),
    "study-loop": ("flow", "Read the source, then prove it without notes", [
        ("1 / Read Microsoft Learn", ["Start with the official text and examples"]),
        ("2 / Add explanation", ["Open our notes and diagrams where needed"]),
        ("3 / Build and break", ["Run a small example; diagnose a controlled failure"]),
        ("4 / Explain and apply", ["Answer a new scenario without copying the guide"]),
    ], "Reading is the starting point, not proof of readiness. Return to the missing skill when your explanation or implementation fails."),
    "relational-data": ("panels", "Connect records using related keys", [
        ("Tenants table", ["id: tenant-a", "name: Design team"]),
        ("Documents table", ["id: 1; tenant_id: tenant-a", "title: Introduction"]),
        ("JOIN result", ["Introduction | Design team", "Match documents.tenant_id to tenants.id"]),
    ], "A foreign key can enforce the relationship. A JOIN matches these related values. Your query still needs the authorized tenant filter. Sample records shown.", 1),
    "container-lifecycle": ("flow", "Build an image, then create containers", [
        ("Application files", ["Python code + dependencies", "Dockerfile: build instructions"]),
        ("Container image", ["Packaged template", "A tag names it; a digest identifies content"]),
        ("Container instances", ["Create A and B from the same image", "Each has its own writable layer"]),
    ], "The runtime creates and manages containers. When started, each runs application processes. Use persistent storage for data that must outlive a removed container."),
    "acr-gate": ("branch", "A successful build is not yet a release",
        "Build the image, then test it: did the tests pass?",
        ("Stop the release", ["Do not push the failed artifact"]),
        ("Publish the tested image", ["Record its digest; deploy that image separately"]),
        "Tags can move; a digest identifies content. The build principal and the runtime image-pull principal need different permissions."),
    "appservice-start": ("flow", "A container must clear more than image pull", [
        ("Reach the registry", ["Runtime pull identity + registry network access"]),
        ("Pull the intended image", ["Correct repository, tag or digest"]),
        ("Start the process", ["Required configuration and healthy dependencies"]),
        ("Receive HTTP traffic", ["Listen on the configured port and interface"]),
    ], "A pulled image can still fail startup or routing. Classic container settings and sidecar target-port configuration are different models."),
    "aca-concepts": ("panels", "Separate Container Apps deployment and scale", [
        ("Environment", ["Shared hosting boundary", "Network and environment configuration"]),
        ("Revision", ["Versioned app template", "Image and revision-scope changes"]),
        ("Replica", ["An executing instance", "Count changes with scale"]),
        ("KEDA rule", ["Signal drives scaling", "Scaler auth is not worker auth"]),
    ], "Traffic can move between active revisions. Replica scaling does not itself produce a new revision. Bound downstream concurrency."),
    "aks-probes": ("panels", "Three probes answer three different questions", [
        ("Startup: has it started?", ["When configured, startup success allows readiness and liveness probes to begin."]),
        ("Readiness: send traffic?", ["A failed readiness check removes normal Service traffic eligibility."]),
        ("Liveness: restart it?", ["A failed liveness check can restart the container."]),
    ], "A restart is not a universal fix. Probes cannot repair an incorrect Service selector, registry access or application port.", 1),
    "container-connectivity": ("flow", "Trace the request across real boundaries", [
        ("DNS + routing", ["Resolve the expected endpoint; verify the route"]),
        ("TCP + TLS", ["Check port reachability and certificate trust"]),
        ("Ingress + Service", ["Match host, path, selector and target port"]),
        ("Application + dependency", ["Readiness, listener, identity and data access"]),
    ], "Find the first failed hop. The existence of a private endpoint or a role assignment does not prove end-to-end connectivity."),
    "retrieval-lanes": ("lanes", "Ingestion and retrieval must agree", [
        ("INGESTION", [
            ("Prepare content", ["Split documents into useful chunks"]),
            ("Embed chunks", ["Use the chosen model and dimensions"]),
            ("Store vectors", ["Keep scope, text and model metadata"]),
        ]),
        ("RETRIEVAL", [
            ("Authorize scope", ["Derive the trusted tenant or user context"]),
            ("Embed the query", ["Use a compatible embedding space"]),
            ("Filter + search", ["Apply authorized scope and the matching metric"]),
        ]),
    ], "Semantic similarity is not permission. A dimension match alone does not make vectors from different model spaces compatible."),
    "cosmos-model": ("flow", "Cosmos identity includes the partition", [
        ("Account", ["Contains databases"]),
        ("Database", ["Contains containers"]),
        ("Container", ["Partition-key and indexing policies"]),
        ("Item", ["A point read supplies BOTH id and partition key"]),
    ], "A filtered query is not automatically a point read. A good partition key distributes work and supports important access patterns."),
    "cosmos-consistency": ("panels", "Do not treat five read guarantees as synonyms", [
        ("Strong", ["Read the latest committed version under the service guarantee."]),
        ("Bounded staleness", ["Configured version and time limits bound the lag."]),
        ("Session", ["Preserve the session context or token for session guarantees."]),
        ("Consistent prefix", ["Observe a prefix that preserves write order."]),
        ("Eventual", ["Replicas converge when no new updates occur."]),
    ], "This is a guarantee comparison, not a workflow or a numeric latency scale. Do not assume another client automatically shares your session token.", 1),
    "cosmos-ru": ("flow", "Account for the whole query, not one page", [
        ("Route the request", ["Partition choice and the query shape affect work"]),
        ("Consume every page", ["Each response can report its own request charge"]),
        ("Sum the charges", ["Total RU = RU(page 1) + RU(page 2) + ..."]),
    ], "An empty page can still have a continuation token and a charge. Index policy and consistency also affect request cost."),
    "vector-policy-index": ("panels", "A vector contract is not a search index", [
        ("Vector policy", ["Path and data type", "Dimensions", "Similarity metric"]),
        ("Index policy", ["Indexed path", "Index structure", "Search behavior and cost"]),
    ], "The stored vector, query vector, policy, index and chosen metric must agree. Adding an index does not repair malformed vectors."),
    "changefeed-replay": ("timeline", "Commit-before-checkpoint still permits replay", [
        ("Read a change batch", ["The processor resumes from its checkpoint"]),
        ("Apply the durable effect", ["Use a stable operation or item version"]),
        ("Persist the checkpoint", ["A crash BEFORE this step can replay the effect"]),
        ("Continue processing", ["Idempotency makes repeated delivery safe"]),
    ], "Default/latest-version change feed is not a universal delete stream. Use supported Python trigger or SDK APIs; do not copy another language's processor API."),
    "postgres-contract": ("flow", "A safe PostgreSQL path has several layers", [
        ("Define the schema", ["Types, keys, constraints and vector dimensions"]),
        ("Open a secure connection", ["TLS, credential or token, and network access"]),
        ("Bind the query values", ["Preserve tenant filters and parameter binding"]),
        ("Finish the transaction", ["Commit or roll back; return the connection"]),
    ], "A connection pool is not a transaction boundary. Relational constraints and safe SQL remain relevant when a vector column is added."),
    "pgvector-operators": ("panels", "Match the distance operator and index class", [
        ("Cosine", ["Operator: <=>", "Class: vector_cosine_ops"]),
        ("Euclidean / L2", ["Operator: <->", "Class: vector_l2_ops"]),
        ("Inner product", ["Operator: <#>", "Class: vector_ip_ops"]),
    ], "pgvector's inner-product operator returns the negative inner product for ascending index scans. A metric mismatch can prevent the intended index use.", 1),
    "cache-race": ("timeline", "TTL does not make cache-aside atomic", [
        ("Reader: cache miss", ["Reads the old value v1 from the database"]),
        ("Writer: commit v2", ["The source database now contains v2"]),
        ("Writer: invalidate", ["Deletes the cache key"]),
        ("Reader: fill cache", ["Writes its older v1 after that invalidation"]),
    ], "Final state: source v2, cache v1. TTL can bound the stale period, but stronger freshness needs a deliberate version or coordination strategy."),
    "redis-ttl": ("panels", "Read Redis TTL results correctly", [
        ("TTL = -2", ["The key does not exist."]),
        ("TTL = -1", ["The key exists with no expiry."]),
        ("TTL >= 0", ["Remaining lifetime in seconds."]),
    ], "A timeout is not a cache miss. An optional cache may be bypassed deliberately, but do not hide an unexpected failure as a normal hit or miss.", 1),
    "redis-vectors": ("flow", "Redis vector search needs an explicit contract", [
        ("Define the search schema", ["Vector type, dimensions, metric and metadata fields"]),
        ("Encode the vector", ["FLOAT32 uses 4 bytes per component"]),
        ("Run a scoped KNN query", ["Bind the vector bytes and filter authorized metadata"]),
        ("Interpret the result", ["Distance, selected fields and top-k ordering"]),
    ], "A Python list is not the vector's required binary representation. A stored embedding is not automatically an indexed vector field."),
    "notes-redis-vectors": ("lanes", "Storage and query encoding are different", [
        ("INDEX AND STORE", [
            ("Define the vector index", ["Choose field, dimensions, type and metric"]),
            ("Store the vector field", ["JSON: numeric array", "HASH: packed FLOAT32 bytes"]),
        ]),
        ("QUERY", [
            ("Encode the query vector", ["Bind packed FLOAT32 bytes as a query parameter"]),
            ("Run a scoped KNN query", ["Keep authorized tenant filters and inspect distances"]),
        ]),
    ], "FLOAT32 example: 4 bytes per component. JSON storage remains an array; the query parameter is binary. Match the index's dimensions, type and metric."),
    "data-service-choice": ("panels", "Choose by the application's dominant contract", [
        ("Cosmos DB", ["JSON items, partition-aware access and change processing"]),
        ("PostgreSQL", ["SQL, joins, transactions, constraints and pgvector"]),
        ("Managed Redis", ["Caching, expiry and deliberate Redis vector indexing"]),
    ], "All three can participate in vector solutions. Do not select solely because a service can store an array of numbers.", 1),
    "servicebus-settlement": ("panels", "PeekLock delivery is a temporary processing claim", [
        ("Complete", ["Remove after durable success", "An ambiguous settlement can still lead to replay"]),
        ("Abandon", ["Release for another delivery", "Does not repair the failure"]),
        ("Defer", ["Postpone explicitly", "Retrieve later by sequence number"]),
        ("Dead-letter", ["Quarantine a bad message", "Inspect, repair, controlled replay"]),
    ], "Renew a lock when appropriate. Message TTL and lock duration differ. None of these settlement choices replaces durable idempotency."),
    "servicebus-routing": ("panels", "Ordering, filtering and replay solve different problems", [
        ("Sessions", ["Ordered processing within a session", "Not global ordering"]),
        ("Subscription rules", ["Match message properties", "Not arbitrary body JSON"]),
        ("Independent streams", ["One subscription per consumer stream", "Remove an unwanted default true rule"]),
        ("Replay control", ["Inspect the DLQ and failure cause", "Repair before resubmitting"]),
    ], "Duplicate detection is bounded broker-side send protection. It is not a guarantee of exactly-once business effects."),
    "eventgrid-delivery": ("flow", "Event Grid push: at-least-once delivery", [
        ("Publish an event", ["Choose the supported event envelope and endpoint"]),
        ("Match a subscription", ["Event type, subject and advanced filters"]),
        ("Invoke the handler", ["Validate the contract; tolerate duplicates"]),
        ("Apply delivery policy", ["Retry eligible failures within TTL and attempt bounds"]),
    ], "Push delivery shown; namespace pull consumers initiate receives. No ordering guarantee. Configure dead-lettering; endpoint validation is not event authorization."),
    "notes-eventgrid-delivery": ("lanes", "Who initiates Event Grid delivery?", [
        ("PUSH DELIVERY", [
            ("Publish and route", ["An event matches the push subscription"]),
            ("Service calls handler", ["Validate the event and tolerate repeats"]),
            ("Handler returns HTTP", ["Response and delivery policy govern retries"]),
        ]),
        ("NAMESPACE PULL", [
            ("Publish into namespace", ["An event matches the pull subscription"]),
            ("Consumer receives", ["Received events have a temporary lock"]),
            ("Consumer settles", ["Acknowledge, release or reject explicitly"]),
        ]),
    ], "Use the endpoint and envelope for the chosen mode. Push responses and pull settlements are different contracts; neither makes business effects exactly once."),
    "functions-ownership": ("lanes", "Know who owns the send and its failure", [
        ("OUTPUT BINDING", [
            ("One trigger", ["Optional inputs provide extra data"]),
            ("Handler returns", ["The handler sets its output value"]),
            ("Host may send later", ["Send failure may occur outside the handler"]),
        ]),
        ("EXPLICIT SDK", [
            ("One trigger", ["The handler owns the client call"]),
            ("Await the send", ["Observe the send result inside the handler"]),
            ("Handle or propagate", ["Catch a specific error if the design requires it"]),
        ]),
    ], "A function has exactly one trigger and may have bindings. Retry behavior depends on the trigger and extension; neither path guarantees exactly-once effects."),
    "keyvault-rotation": ("timeline", "Rotation is a consumer migration, not just a vault edit", [
        ("Create a valid backing credential", ["The target system must accept the new value"]),
        ("Publish the vault version", ["Do not log or embed the secret"]),
        ("Refresh and verify consumers", ["Test that applications actually use the new credential"]),
        ("Retire the old credential safely", ["Only after required consumers have migrated"]),
    ], "A pinned secret version stays pinned. Versionless references can still be cached; refresh behavior depends on the consumer."),
    "config-overlay": ("timeline", "Load, override and refresh in the right order", [
        ("Load unlabelled defaults", ["Base settings enter the configuration view"]),
        ("Apply the chosen label", ["Specific values override matching defaults"]),
        ("Update settings, sentinel LAST", ["The sentinel marks the completed configuration change"]),
        ("Invoke refresh, then read", ["Consumers must actually refresh their cached view"]),
    ], "App Configuration stores nonsecret settings and can refer to Key Vault. A vault reference is not permission to read the referenced secret."),
    "notes-config-overlay": ("lanes", "Publishing is not consumer refresh", [
        ("PUBLISHER", [
            ("Update setting values", ["Use the intended keys and labels"]),
            ("Update sentinel LAST", ["Mark the completed configuration change"]),
        ]),
        ("CONSUMER", [
            ("Load once at startup", ["Defaults, then the chosen label's overrides"]),
            ("Repeat refresh checks", ["An eligible check can reload watched settings"]),
            ("Read live values", ["Use the refreshed provider view, not an old copy"]),
        ]),
    ], "A sentinel update does not push values into a process. Consumers must request refresh and read the refreshed values. Key Vault access remains a separate permission."),
    "kql-pipeline": ("flow", "Query the telemetry contract, not just its name", [
        ("Choose the table", ["Workspace and application query contexts can differ"]),
        ("Bound the data", ["Filter time, resource and relevant operation"]),
        ("Transform deliberately", ["Summarize, project or join with known cardinality"]),
        ("Interpret the numbers", ["Rows, represented requests and metric weights differ"]),
    ], "count() counts stored rows. Under sampling, sum(ItemCount) can estimate represented requests. A join can multiply rows."),
    "diagnosis-loop": ("flow", "Use evidence to narrow a failure", [
        ("Observe and scope", ["Capture the actual error and affected boundary"]),
        ("Form a testable hypothesis", ["Choose one plausible failure layer"]),
        ("Make one controlled change", ["Fix the cause with the smallest safe change"]),
        ("Verify the original symptom", ["Check the result and explain why it changed"]),
    ], "If the hypothesis fails, return to the evidence. Do not broaden permissions, disable TLS or restart everything as a substitute for diagnosis."),
}


def relational_relationship():
    body = ""
    for name, y, columns, rows in (
        ("tenants", 116, [("id", 42), ("name", 290)],
         [("tenant-a", "Design team")]),
        ("documents", 332, [("id", 42), ("tenant_id", 190), ("title", 390)],
         [("1", "tenant-a", "Introduction"), ("2", "tenant-a", "API guide")]),
    ):
        height = 98 + 30 * len(rows)
        body += (
            f'<g id="{name}-table" class="learning-card"><rect class="node" x="24" y="{y}" width="592" height="{height}" rx="{CORNER_RADIUS}"/>'
            f'<text class="learning-heading" x="42" y="{y + 32}">{name}</text>'
        )
        for label, x in columns:
            body += f'<text class="learning-small" x="{x}" y="{y + 66}">{label}</text>'
        for index, row in enumerate(rows):
            body += f'<g data-tenant-id="{row[0] if name == "tenants" else row[1]}">'
            for value, (_, x) in zip(row, columns, strict=True):
                body += f'<text class="learning-small" x="{x}" y="{y + 98 + index * 30}">{escape(value)}</text>'
            body += "</g>"
        body += "</g>"
    body += (
        '<path class="edge" data-source="documents.tenant_id" data-target="tenants.id" d="M260 332V286H126V252"/>'
        '<text class="learning-small" x="290" y="286">many documents</text>'
        '<text class="learning-small" x="290" y="314">one tenant</text>'
        '<text class="learning-heading" x="24" y="548">JOIN result</text>'
        '<text class="learning-small" x="42" y="584">Introduction | Design team</text>'
        '<text class="learning-small" x="42" y="616">API guide | Design team</text>'
    )
    return finish_learning(
        "Join documents to their tenant",
        "Illustrative rows: both documents match tenant-a. A foreign key can enforce this relationship; the query still needs the authorized tenant filter.",
        body, 642,
    )


def container_apps_hierarchy():
    body = (
        f'<g id="aca-environment" class="learning-card"><rect class="node" x="24" y="116" width="592" height="672" rx="{CORNER_RADIUS}"/>'
        '<text class="learning-heading" x="42" y="150">Environment</text>'
        f'<g id="aca-api" class="learning-card"><rect class="node primary" x="44" y="180" width="552" height="326" rx="{CORNER_RADIUS}"/>'
        '<text class="learning-heading" x="62" y="216">API app</text>'
    )
    for revision, x, traffic, replicas in (("A", 64, 90, 2), ("B", 330, 10, 1)):
        body += (
            f'<g id="aca-revision-{revision.lower()}" class="learning-card"><rect class="node" x="{x}" y="246" width="244" height="232" rx="{CORNER_RADIUS}"/>'
            f'<text class="learning-heading" x="{x + 18}" y="280">Revision {revision}</text>'
            f'<text class="learning-small" x="{x + 18}" y="314">{traffic}% HTTP traffic</text>'
            f'<text class="learning-small" x="{x + 18}" y="344">HTTP scale rule</text>'
        )
        for index in range(replicas):
            left = x + 18 + index * 108
            body += (
                f'<g class="aca-replica"><rect class="node primary" x="{left}" y="370" width="100" height="64" rx="{CORNER_RADIUS}"/>'
                f'<text class="learning-small" x="{left + 14}" y="410">Replica {index + 1}</text></g>'
            )
        body += "</g>"
    body += (
        "</g>"
        f'<g id="aca-worker" class="learning-card"><rect class="node" x="44" y="536" width="552" height="222" rx="{CORNER_RADIUS}"/>'
        '<text class="learning-heading" x="62" y="574">Worker app</text>'
        f'<g id="aca-worker-revision" class="learning-card"><rect class="node" x="64" y="598" width="512" height="132" rx="{CORNER_RADIUS}"/>'
        '<text class="learning-heading" x="82" y="632">Worker revision</text>'
        '<text class="learning-small" x="82" y="670">Queue scale rule</text>'
        f'<g class="aca-replica"><rect class="node primary" x="432" y="646" width="126" height="56" rx="{CORNER_RADIUS}"/>'
        '<text class="learning-small" x="446" y="682">Replica 1</text></g>'
        "</g></g></g>"
    )
    return finish_learning(
        "Environment > app > revision > replica",
        "Illustrative replica counts, not traffic weights. Each revision has scale settings. Scaling replicas does not create a revision; the worker scales independently of API HTTP traffic.",
        body, 788,
    )


def async_timeline():
    body = ""
    for group, base, tasks in (
        ("SERIAL I/O", 180, [(0, 1, "A"), (1, 2, "B"), (2, 3, "C")]),
        ("ASYNC: AT MOST 2 IN FLIGHT", 430, [(0, 1, "A"), (0, 1, "B"), (1, 2, "C")]),
    ):
        body += f'<text class="learning-heading" x="24" y="{base - 38}">{group}</text>'
        for index, (start, end, label) in enumerate(tasks):
            y = base + index * 52
            body += f'<text class="learning-body" x="30" y="{y + 27}">{label}</text>'
            body += f'<path class="learning-line" d="M90 {y + 16}H594"/>'
            body += f'<rect class="node primary" x="{90 + start * 168}" y="{y}" width="{(end - start) * 168}" height="34" rx="{CORNER_RADIUS}"/>'
        body += f'<text class="learning-small" x="90" y="{base + 164}">time progresses to the right</text>'
    return finish_learning(
        "Async overlaps waits; it is not CPU parallelism",
        "Schematic scheduling for 3 tasks with the same I/O wait and a semaphore limit of 2. Not measured latency. Blocking calls still block the event loop.",
        body, 616,
    )


def vector_geometry():
    body = '<circle class="learning-line branch" cx="320" cy="320" r="180"/>'
    body += '<path class="learning-line" d="M100 320H550M320 100V540"/>'
    points = [("query", 1, 0), ("A", .8, .6), ("B", 0, 1), ("C", -1, 0)]
    for label, x, y in points:
        px, py = 320 + x * 180, 320 - y * 180
        body += f'<path class="edge" d="M320 320L{px} {py}"/>'
        body += f'<circle class="learning-dot" cx="{px}" cy="{py}" r="7"/>'
        body += f'<text class="learning-heading" x="{px + 12}" y="{py - 12}">{label}</text>'
    body += text_lines("Unit query (1,0): A=(0.8,0.6), B=(0,1), C=(-1,0).", 24, 582, "learning-body", 48, 28)
    body += text_lines("Cosine distance: A=0.2, B=1, C=2. Smaller is closer.", 24, 664, "learning-body", 48, 28)
    return finish_learning(
        "Similarity compares vectors in the same space",
        "Synthetic 2D mathematical illustration, not real embedding quality. All vectors here have length 1; cosine distance is 1 minus cosine similarity.",
        body, 718,
    )


def index_structures():
    body = ""
    descriptions = [
        ("Exact search", "Evaluate the authorized candidate set.", 154),
        ("HNSW", "Walk a graph; tune approximate search effort.", 334),
        ("IVFFlat", "Probe selected lists; training matters.", 534),
    ]
    for heading, description, y in descriptions:
        body += f'<text class="learning-heading" x="24" y="{y - 32}">{heading}</text>'
        body += text_lines(description, 24, y, "learning-small", 51, 24)
    for x in range(80, 600, 80):
        body += f'<circle class="learning-dot" cx="{x}" cy="221" r="16"/>'
        body += f'<path class="learning-line" d="M{x - 7} 221l5 5 10 -12"/>'
    points = [(80, 420), (180, 385), (260, 440), (360, 390), (470, 440), (570, 385)]
    for first, second in [(0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (1, 3), (2, 4), (0, 3)]:
        a, b = points[first], points[second]
        body += f'<path class="learning-line" d="M{a[0]} {a[1]}L{b[0]} {b[1]}"/>'
    body += '<path class="edge" d="M80 420L180 385L360 390L454 433"/>'
    for x, y in points:
        body += f'<circle class="learning-dot" cx="{x}" cy="{y}" r="12"/>'
    for center in (115, 320, 525):
        body += f'<ellipse class="learning-{"outline" if center != 525 else "line"}" cx="{center}" cy="610" rx="72" ry="42"/>'
        for dx, dy in ((-25, -10), (15, -17), (0, 17), (35, 10)):
            body += f'<circle class="learning-dot" cx="{center + dx}" cy="{610 + dy}" r="6"/>'
    return finish_learning(
        "Compare search structures, not only index names",
        "Schematic structures, not measured recall or latency. Keep authorization filters. Approximate search can return fewer filtered candidates than requested.",
        body, 675,
    )


def capacity_budget():
    body = text_lines("120 total connections = 96 for app pools + 24 reserved.", 24, 128, "learning-heading", 39, 30)
    body += f'<rect class="learning-bar" x="24" y="222" width="473.6" height="70" rx="{CORNER_RADIUS}" data-value="96"/>'
    body += f'<rect class="learning-other" x="497.6" y="222" width="118.4" height="70" rx="{CORNER_RADIUS}" data-value="24"/>'
    body += '<text class="learning-heading" text-anchor="middle" x="557" y="267">24</text>'
    body += '<text class="learning-body" x="24" y="337">App budget: 8 replicas x 12 = 96</text>'
    body += '<text class="learning-body" x="24" y="375">Other users and reserve: 24</text>'
    body += '<text class="learning-small" x="24" y="407">Assumes one 12-connection pool per replica.</text>'
    panel, height = learning_card(
        "Raw vector payload only",
        ["1,000,000 vectors x 1,536 dimensions x 4 bytes = 6,144,000,000 bytes"],
        24, 423,
    )
    return finish_learning(
        "Budget capacity across all running processes",
        "Planning arithmetic from this lesson, not a throughput guarantee. Add index, row, metadata, replication and memory headroom. Include rollout overlap in the actual pool budget.",
        body + panel, 423 + height,
    )


def weighted_mean():
    body = learning_card("Group 1", ["Sum 100, count 1: mean 100"], 24, 116)[0]
    panel, height = learning_card("Group 2", ["Sum 2,700, count 9: mean 300"], 24, 242)
    body += panel
    y = 242 + height + 60
    for label, value, css in (
        ("WRONG: mean of means = 200", 200, "learning-other"),
        ("CORRECT: weighted mean = 280", 280, "learning-bar"),
    ):
        body += f'<text class="learning-heading" x="24" y="{y}">{label}</text>'
        body += f'<rect class="{css}" x="24" y="{y + 20}" width="{592 * value / 300}" height="42" rx="{CORNER_RADIUS}" data-value="{value}"/>'
        y += 132
    body += text_lines("(100 + 2,700) / (1 + 9) = 280", 24, y, "learning-heading", 39, 30)
    return finish_learning(
        "Weight metric aggregates by their sample counts",
        "Synthetic arithmetic example, not measured performance. Each group is an aggregate; the individual underlying sample values are not specified.",
        body, y + 30,
    )


def trace_tree():
    body, _ = learning_card("API: span A", ["Trace T; root span"], 186, 116, 268, primary=True)
    root_bottom = 116 + card_size("API: span A", ["Trace T; root span"], 268)[2]
    child_y = root_bottom + 80
    for x, heading, lines in (
        (24, "DB: span B", ["Trace T; parent A"]),
        (330, "Publish: span C", ["Trace T; parent A"]),
    ):
        body += f'<path class="edge" d="M320 {root_bottom}V{child_y - 40}H{x + 143}V{child_y - 7}"/>'
        panel, height = learning_card(heading, lines, x, child_y, 286)
        body += panel
    worker_y = child_y + height + 88
    body += f'<path class="edge" d="M473 {child_y + height}V{worker_y - 7}"/>'
    body += f'<text class="learning-small" x="330" y="{worker_y - 30}">inject / extract context</text>'
    panel, worker_height = learning_card("Worker: span D", ["Trace T; parent C"], 330, worker_y, 286, primary=True)
    body += panel
    return finish_learning(
        "One trace, distinct spans, explicit parentage",
        "Instrument and export in each participating service. Trace context can connect the producer and consumer; a business correlation ID alone does not create these edges.",
        body, worker_y + worker_height,
    )


def broker_topology():
    body = ""
    for base, title in ((116, "QUEUE: competing workers"), (440, "TOPIC: independent streams")):
        body += f'<text class="learning-heading" x="24" y="{base}">{title}</text>'
        for heading, lines, x, y, width in (
            ("Sender", [], 24, base + 82, 150),
            ("Queue" if base == 116 else "Topic", [], 220, base + 82, 150),
            ("Worker A" if base == 116 else "Audit sub", [], 416, base + 40, 200),
            ("Worker B" if base == 116 else "Index sub", [], 416, base + 166, 200),
        ):
            body += learning_card(heading, lines, x, y, width)[0]
        body += f'<path class="edge" d="M174 {base + 115}H212"/>'
        for y, label in ((base + 73, "M1"), (base + 199, "M2" if base == 116 else "M1")):
            body += f'<path class="edge" d="M370 {base + 115}H392V{y}H408"/>'
            body += f'<text class="learning-small" x="373" y="{y - 10}">{label}</text>'
    return finish_learning(
        "Queue delivery and topic fan-out differ",
        "Queue example: M1 and M2 go to different workers, not to both. Topic example: matching independent subscriptions each receive M1. Delivery and settlement can still replay.",
        body, 700,
    )


def capstone_paths():
    body = ""
    paths = [
        ("INGESTION", [("HTTP Function", ["Accept operation ID"]), ("Service Bus", ["Buffer durable work"]), ("Worker", ["Apply an idempotent update"])]),
        ("RETRIEVAL", [("Container Apps API", ["Authorize trusted tenant"]), ("Query embedding", ["Use compatible model space"]), ("Scoped search", ["Keep tenant authorization"])]),
    ]
    y = 156
    for x, (label, _) in zip((24, 330), paths, strict=True):
        body += f'<text class="learning-number" x="{x}" y="119">{label}</text>'
    for index in range(3):
        height = max(card_size(*steps[index], 286)[2] for _, steps in paths)
        for x, (_, steps) in zip((24, 330), paths, strict=True):
            if index:
                body += f'<path class="edge" d="M{x + 143} {y - 32}V{y - 7}"/>'
            body += learning_card(*steps[index], x, y, 286, height, primary=index == 0)[0]
        y += height + 32
    store_y = y + 58
    body += f'<path class="edge" d="M167 {y - 32}V{store_y - 7}"/>'
    body += f'<path class="edge" marker-start="url(#arrow)" d="M473 {y - 24}V{store_y - 7}"/>'
    body += f'<text class="learning-small" x="190" y="{store_y - 28}">write</text>'
    body += f'<text class="learning-small" x="378" y="{store_y - 28}">query / result</text>'
    panel, height = learning_card("ONE chosen vector store", ["Cosmos DB OR PostgreSQL OR Managed Redis"], 24, store_y, primary=True)
    return finish_learning(
        "Capstone: two paths share one chosen backend",
        "Managed identity, Key Vault, App Configuration and OpenTelemetry cross these paths. Add optional caching only after uncached retrieval is correct. Do not deploy every store.",
        body + panel, store_y + height,
    )


SPECIAL_VISUALS = {
    "notes-relational-data": relational_relationship,
    "notes-aca-concepts": container_apps_hierarchy,
    "py-async": async_timeline,
    "vector-geometry": vector_geometry,
    "index-structures": index_structures,
    "capacity-budget": capacity_budget,
    "weighted-mean": weighted_mean,
    "trace-tree": trace_tree,
    "broker-topology": broker_topology,
    "capstone-paths": capstone_paths,
}


def write_diagrams(root: Path):
    target = root / "assets" / "diagrams"
    target.mkdir(parents=True, exist_ok=True)
    for name, arguments in FLOWS.items():
        (target / f"{name}.svg").write_text(flow(*arguments), encoding="utf-8")
    (target / "case-6.svg").write_text(configuration_diagram(), encoding="utf-8")
    renderers = {
        "flow": learning_flow, "panels": learning_panels, "branch": learning_branch,
        "timeline": learning_timeline, "sequence": learning_sequence, "lanes": learning_lanes,
    }
    for name, (kind, *arguments) in CONCEPT_VISUALS.items():
        (target / f"{name}.svg").write_text(renderers[kind](*arguments), encoding="utf-8")
    for name, render in SPECIAL_VISUALS.items():
        (target / f"{name}.svg").write_text(render(), encoding="utf-8")
