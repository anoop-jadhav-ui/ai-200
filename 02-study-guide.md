# AI-200 study guide

**Visual + text:** Begin each teaching section with its visual overview, then read the complete explanation and examples underneath. Arrows show a flow or relationship; comparison panels show alternatives, not sequential steps. Open a diagram at full size when useful. All existing explanations, code, tables, questions, and references are retained.

[Start page](README.md) | [Objective tracker](01-topic-based-plan.md) | [Hands-on labs](03-lab-workbook.md) | [References](07-reference-library.md)

**How to study:** read a section, close it, explain the decision in your own words, and complete its lab. Examples are learning fragments unless explicitly marked as a complete file. Azure examples require existing resources, installed packages, configured environment variables, network access, and appropriate data-plane permissions. They have not been executed against your subscription.

**Required implementation companion:** work through [W1-W14 in the worked examples](08-worked-implementation-examples.md). They bridge the explanations and implementation: SDKs, task/scaling configuration, bindings, propagation, shared idempotency, durable change recovery, rotation, and measured vector tuning. Reading this document alone is not evidence of exam readiness.

## 1. Developer foundation

AZ-900/AI-900 establish useful vocabulary. AI-200 asks what you would implement, configure, and investigate when that implementation fails.

### Python and API fluency

**Start here if you understand cloud terminology but cannot yet read and write the SDK examples confidently.** This is a self-contained foundation lesson, not a list of things to research elsewhere. Read P1-P11, build the complete local example in P12, add the bounded retry example in P13, and check yourself in P16. All local examples use Python's standard library: no Azure subscription, paid service, or third-party package is required.

Use Python **3.12 or later** for this local lesson. A version that runs these examples is not automatically supported by a particular Azure Functions runtime or hosting plan; those are separate compatibility decisions.

| Lesson | What you will be able to explain and do |
|---|---|
| [P1. Environment and packages](#p1-environment-packages-and-imports) | Run the intended interpreter; isolate dependencies; recognize import failures |
| [P2. Values and collections](#p2-values-dictionaries-lists-and-loops) | Read and transform the dictionaries/lists returned by SDKs |
| [P3. Functions and modules](#p3-functions-arguments-modules-and-methods) | Pass arguments correctly; return values; recognize methods and entry points |
| [P4. JSON and bytes](#p4-json-text-bytes-and-validation) | Serialize requests, decode responses, and validate their shape |
| [P5. Configuration](#p5-environment-variables-and-required-configuration) | Fail clearly on missing/invalid settings without embedding credentials |
| [P6. Exceptions](#p6-exceptions-tracebacks-and-safe-logging) | Separate input, transport, HTTP, parsing, and service failures |
| [P7. Resource lifetime](#p7-with-async-with-and-client-lifetime) | Close resources, understand context managers, and reuse clients |
| [P8. Iteration](#p8-iterators-generators-and-pagination) | Understand lazy execution and follow every page deliberately |
| [P9. Async](#p9-synchronous-calls-async-and-bounded-concurrency) | Use `await` correctly and avoid blocking an event loop |
| [P10. HTTP](#p10-http-request-and-response-contracts) | Interpret methods, URLs, headers, bodies, and status codes |
| [P11. Identity and boundaries](#p11-api-authentication-authorization-and-network-boundaries) | Distinguish tokens, permissions, TLS, and reachability |
| [P12. Complete API exercise](#p12-complete-local-api-and-client) | Run a server and client, page through results, and send JSON |
| [P13. Safe retries](#p13-timeouts-retries-and-idempotency) | Apply a bounded GET retry policy without duplicating writes |
| [P14. SDK and query fluency](#p14-transfer-these-skills-to-sdks-and-parameterized-queries) | Recognize SDK patterns and bind SQL values safely |
| [P15. Troubleshooting](#p15-diagnose-the-failure-layer) | Diagnose common failures in a deliberate order |
| [P16. Check and solutions](#p16-foundation-check-with-worked-solutions) | Demonstrate the skills without relying on remembered definitions |

![Python/API round trip: Python values become an HTTP request; the API responds; the caller checks and validates the result.](assets/diagrams/python-api-roundtrip.svg)

#### P1. Environment, packages, and imports

![Python environments: run the interpreter that owns the installed packages, then resolve imports from that environment.](assets/diagrams/py-environment.svg)

An **interpreter** runs Python code. A **module** is an importable unit, often one `.py` file. A **package** groups modules. <mark class="study-highlight">A **virtual environment** gives a project its own interpreter entry point and installed-package directory</mark>; it does not create a virtual machine or isolate the operating system.

Create a new, disposable exercise folder. Choose a different name if this one already exists. Shell examples offer **Bash** (Linux, macOS, or WSL) first and **PowerShell** (Windows) alongside it; the web pages show them as tabs. Bash uses `python3` to create the environment and `.venv/bin/python` afterward. PowerShell keeps the Windows interpreter path; do not mix the two path conventions.

```bash
mkdir python-api-study &&
cd python-api-study &&
python3 --version &&
python3 -m venv .venv &&
.venv/bin/python -c "import sys; print(sys.executable)" &&
.venv/bin/python -m pip --version
```

```powershell
New-Item -ItemType Directory -Path .\python-api-study
Set-Location .\python-api-study
python --version
python -m venv .venv
.\.venv\Scripts\python.exe -c "import sys; print(sys.executable)"
.\.venv\Scripts\python.exe -m pip --version
```

`python3 -m venv .venv` (Bash) or `python -m venv .venv` (PowerShell) asks the selected interpreter to run its `venv` module. The printed executable should end with your exercise folder's `/.venv/bin/python` on Linux/macOS/WSL or `\.venv\Scripts\python.exe` on Windows. The pip output should point inside the same environment. Using the full environment interpreter path avoids activation-policy problems and accidentally running a globally installed Python. If your Linux installation reports that `venv` is unavailable, install your distribution's Python venv support before continuing.

The standard library ships with Python: `json`, `os`, `asyncio`, `sqlite3`, and the HTTP modules below need **no pip installation**. Later, `.venv/bin/python -m pip install azure-identity` (Bash) or `.\.venv\Scripts\python.exe -m pip install azure-identity` (PowerShell) installs an external distribution into this environment, not every Python on the machine. Distribution names and import names can differ: `azure-identity` is installed, but `azure.identity` is imported.

`requirements.txt` records the external dependencies a project needs. A virtual environment you happen to have locally is not a deployment artifact or a replacement for declaring dependencies. Record tested compatible versions for a reproducible project; do not infer them from an unrelated example. `pip freeze` reports installed distributions, including transitive dependencies; it does not explain which ones your application actually needs.

!!! tip
    If `ModuleNotFoundError` occurs, check the exact interpreter, whether the distribution is installed there, and the import spelling. Do not immediately install a package named after an unknown import. Do not name your own files `json.py`, `asyncio.py`, or `azure.py`: they can hide the intended modules. Run Python snippets in this chapter as scripts or in a Python interactive prompt, not as Bash or PowerShell syntax.

If Windows does not recognize `python` but has the Python launcher, try `py -3 --version` and `py -3 -m venv .venv`; use the environment's full interpreter path afterward. If neither command exists, install a supported Python interpreter before this lesson. To run a short snippet, save it in the exercise folder as `practice.py` and use `.venv/bin/python practice.py` (Bash) or `.\.venv\Scripts\python.exe .\practice.py` (PowerShell); replace only that disposable file when moving to the next independent example.

#### P2. Values, dictionaries, lists, and loops

![Nested values: select a list item by position, then a dictionary field by key, then use its value.](assets/diagrams/py-values.svg)

Python values have types. `"5"` is a string, `5` an integer, `0.5` a float, `True` a Boolean, and `None` represents an absent value. `"5" + "2"` produces `"52"`; `int("5") + 2` produces `7`. Converting `"five"` to an integer raises `ValueError` rather than guessing.

<mark class="study-highlight">A **dictionary** maps keys to values; a **list** is an ordered collection.</mark> JSON objects commonly become dictionaries and JSON arrays commonly become lists:

```python
documents = [
    {"id": "d1", "score": 0.9, "tags": ["azure", "python"]},
    {"id": "d2", "score": 0.4, "tags": []},
]

print(documents[0]["id"])
print(documents[0].get("summary"))
print(documents[0].get("summary", "not supplied"))
print([row["id"] for row in documents if row["score"] >= 0.8])

for position, row in enumerate(documents, start=1):
    print(f"{position}: {row['id']}")
```

Expected output: `d1`, `None`, `not supplied`, `['d1']`, then `1: d1` and `2: d2`, each on its own line. List indexes start at zero. `row["id"]` requires that key and raises `KeyError` if absent; `row.get("summary")` treats absence as optional. A supplied value of `None` does **not** make `.get(key, default)` use the default. Choose required versus optional behavior intentionally.

The bracketed expression is a **list comprehension**: iterate, filter, then build a result. The ordinary `for` loop is easier when several steps or explicit error handling are needed. `enumerate` adds a position without changing the original list. An **f-string** inserts values into text; this is useful for safe display but not a reason to build SQL by interpolation.

Dictionaries and lists are **mutable**. `second = documents` makes another reference to the same list, not an independent copy. `documents.copy()` copies only the outer list; its nested dictionaries are still shared. A **set**, such as `{"d1", "d2"}`, stores unique values and is useful for detecting repeated pagination tokens, but do not depend on its iteration order.

`if value:` tests truthiness: `None`, `False`, zero, empty strings, and empty collections are false. `if value is None:` tests absence specifically. Do not write `timeout = configured_value or 30` when zero must be rejected explicitly rather than silently replaced. Python also treats Boolean values as a kind of integer; when an API requires an actual integer, `type(value) is int` avoids accepting `True` as `1`.

#### P3. Functions, arguments, modules, and methods

![Function calls: arguments enter named parameters, the function runs, and its return value goes back to the caller.](assets/diagrams/py-functions.svg)

A function names a reusable operation. <mark class="study-highlight">Parameters receive inputs; `return` gives its result to the caller. `print` displays something but does not replace a return value</mark>:

```python
def select_ids(rows: list[dict], *, minimum_score: float = 0.8) -> list[str]:
    return [row["id"] for row in rows if row["score"] >= minimum_score]

sample = [{"id": "d1", "score": 0.9}, {"id": "d2", "score": 0.4}]
print(select_ids(sample))
print(select_ids(sample, minimum_score=0.3))
```

Expected output: `['d1']` and `['d1', 'd2']`. `rows` can be passed positionally. The `*` makes `minimum_score` **keyword-only**, so `select_ids(sample, 0.3)` is invalid. The default is used only when the argument is omitted. Annotations such as `float` and `-> list[str]` communicate intent to readers/tools; Python does not automatically validate incoming JSON against them.

Avoid mutable defaults such as `def collect(items=[]): ...`: the same default list is reused across calls. Use `None` as the default and create a fresh list inside when necessary. Prefer returning a result to modifying a global variable; it makes behavior easier to test.

`from urllib.request import Request` imports a particular name. In `Request(...)`, you construct an **object** from a **class**. In `response.read()`, you call a **method** attached to an object. In a class definition, `self` refers to the current instance; Python supplies it when a caller invokes an instance method. You need to recognize these patterns to read SDK code; you do not need to invent a class for every helper.

Put reusable definitions in a module, for example `foundation_client.py`. Another file in the same folder can use `from foundation_client import request_json`. Guard script-only execution:

```python
def main():
    print("Script entry point")

if __name__ == "__main__":
    main()
```

Running this file prints the message. Importing it defines `main` without running it. This prevents a test or importing module from unexpectedly starting a server, making API calls, or provisioning resources.

#### P4. JSON, text, bytes, and validation

![Serialization boundaries: Python values become JSON text and UTF-8 bytes; received data must be decoded, parsed, and validated.](assets/diagrams/py-json.svg)

**Serialization** converts a Python value into a transferable representation. **Deserialization** converts that representation back. <mark class="study-highlight">JSON is a text format, not a Python dictionary</mark>:

```python
import json

original = {"id": "d1", "enabled": True, "note": None, "tags": ["study"]}
text = json.dumps(original, allow_nan=False)
body = text.encode("utf-8")
restored = json.loads(body.decode("utf-8"))
print(restored == original)
print(len("caf\u00e9"), len("caf\u00e9".encode("utf-8")))
```

Expected output: `True`, then `4 5`. `dumps` returns a Python string; `loads` parses a string into Python values. `dump`/`load` operate on a file-like object instead. JSON uses `true`, `false`, and `null`, whereas Python uses `True`, `False`, and `None`. A Python dictionary's printed form, with single quotes, is not valid JSON.

HTTP sends **bytes**. UTF-8 encodes text as bytes, and non-ASCII characters can occupy more than one byte. `Content-Length` is the encoded byte length, not the number of characters. Do not serialize twice: `json.dumps(json.dumps(original))` describes a JSON **string containing JSON text**, not the original JSON object.

Parsing succeeds only if the syntax is valid; it does not prove that the expected fields and types exist. For example, `{"items": "not a list"}` is syntactically valid JSON but an invalid page for our client. Validate the response shape before using it. A missing required field is an error, not an empty successful result.

`datetime` objects are not automatically JSON serializable: convert a timestamp to a documented format, normally an ISO-8601 string with a timezone. Binary content may require a service-defined encoding rather than JSON. `allow_nan=False` prevents emitting non-standard `NaN`/infinity values; vector validation must also check numeric types, finite values, and the required dimensions before sending data.

#### P5. Environment variables and required configuration

![Configuration decision: stop clearly for missing or invalid required settings; use only values that pass validation.](assets/diagrams/py-config.svg)

Configuration changes by environment; application code should not contain a production endpoint or credentials as a convenient fallback. <mark class="study-highlight">Environment variables arrive as **strings**, not integers or Booleans</mark>:

```python
import os

def required_setting(name: str) -> str:
    value = os.environ[name].strip()
    if not value:
        raise ValueError(f"{name} must not be empty")
    return value

endpoint = required_setting("SERVICE_ENDPOINT")
top_k = int(os.environ.get("TOP_K", "5"))
if not 1 <= top_k <= 100:
    raise ValueError("TOP_K must be between 1 and 100")
```

This is a **configuration fragment** to use after setting the named variables, not a command that contacts a service. Missing `SERVICE_ENDPOINT` raises `KeyError` with the setting name; a blank value raises an explicit `ValueError`. A missing `TOP_K` uses an intentional optional default; `"many"` fails conversion, and `"0"` fails the range check. `bool("false")` is `True` because the string is nonempty: validate an allowed set such as `"true"`/`"false"` before converting a Boolean setting.

For the complete local project we use the more specific `STUDY_API_ENDPOINT`, so it does not replace an existing application's `SERVICE_ENDPOINT`. In Bash, use `export NAME='value'`; in PowerShell, use `$env:NAME = 'value'`. Both change the current process environment and what new child processes inherit. Another terminal has its own environment. Changing a setting does not automatically update an already constructed SDK client or a previously copied Python variable.

An endpoint is not a secret, but it can still be environment-specific. Passwords, keys, connection strings, and tokens are sensitive: keep them outside source, images, notebooks, screenshots, logs, and command history. Managed identity/token credentials are preferable where the service supports them. A `.env` file is not automatically loaded by Python and is not a secret vault.

#### P6. Exceptions, tracebacks, and safe logging

![Failure classification: code, input, network, and HTTP failures need different handling and safe diagnostic evidence.](assets/diagrams/py-errors.svg)

An exception interrupts normal control flow. A traceback shows the calls leading to the failure; read the final exception type/message, then the relevant frames in your own code. <mark class="study-highlight">Do not replace every failure with `None`, `[]`, or `"success"`</mark>: that hides broken configuration and unavailable dependencies.

```python
def parse_limit(raw: str) -> int:
    try:
        value = int(raw)
    except ValueError as error:
        raise ValueError("limit must be an integer") from error
    if not 1 <= value <= 100:
        raise ValueError("limit must be between 1 and 100")
    return value

print(parse_limit("5"))
```

Expected output: `5`. Calling `parse_limit("five")` fails with the clearer message and preserves the original conversion failure through `from error`. Catch only exceptions you can handle at that boundary. Put cleanup in `finally` or a context manager so it also happens on failure.

| Failure family | Meaning | First investigation |
|---|---|---|
| `KeyError`, `ValueError`, `TypeError` | Missing key, invalid value, or inappropriate operation/type | Configuration, schema, calling code |
| `ModuleNotFoundError` | Import cannot be resolved | Interpreter/environment/distribution/import name |
| `urllib.error.URLError`, `TimeoutError` | Connection, DNS, TLS, or timeout-related transport failure | Endpoint/network/certificate/timeouts; inspect the cause |
| `urllib.error.HTTPError` | Server returned an HTTP error response | Status, error contract, request ID; this is a subclass of `URLError` |
| `json.JSONDecodeError`, `UnicodeDecodeError` | Response is not the expected JSON/text representation | Content type, bytes, proxy/error page, service contract |
| SDK-specific service exception | SDK interpreted a service/transport failure | Typed error, status, service diagnostics and request ID |

Catch `HTTPError` **before** `URLError` if handling both, otherwise the more general handler consumes the HTTP-specific case. Do not assume an HTTP error means there was no response; the error object can contain response headers and a body.

Use Python's `logging` module for diagnostics; include operation name, status, duration, and a safe request/correlation ID. Avoid tokens, full authorization headers, secrets, personal data, and unrestricted request/response bodies. Exception text can itself contain a URL or payload, so even `logger.exception(...)` needs an appropriate redaction/data-handling policy in real applications.

#### P7. `with`, `async with`, and client lifetime

![Resource lifetime: acquire a resource, use or reuse it within its intended scope, then release it even when an exception occurs.](assets/diagrams/py-lifetime.svg)

<mark class="study-highlight">Resources such as files, sockets, and connection pools need deliberate cleanup.</mark> A **context manager** implements enter/exit behavior:

```python
from pathlib import Path

path = Path("study-note.txt")
with path.open("x", encoding="utf-8") as handle:
    handle.write("Synthetic study data\n")
print(handle.closed)
path.unlink()
```

Run this in your disposable exercise folder. It creates and then removes the specifically named study file. Mode `"x"` refuses to overwrite an existing file. Expected output: `True`. The file closes when execution leaves `with`, including when the body raises an exception. Closing a resource does not magically make completed external effects roll back.

For an HTTP response, `with urlopen(...) as response:` releases the response resource on exit. For clients/pools, follow the particular API's lifecycle contract: some support `with`, some expose `close()`, and async versions may require `async with` or an awaited `close()`.

**Reuse the service client/pool across many operations** when its documented concurrency model allows it. Open a shared client outside a per-document loop and close it when the application component shuts down, not after every item. This preserves connection pooling and avoids repeated setup/token work. Do not share a client across threads or event loops unless the library supports that usage.

`async with` awaits asynchronous enter/exit operations; it is not a decorator that makes an arbitrary synchronous client nonblocking. Also, a transaction context and a resource context are not always the same: a SQLite connection's `with` manages commit/rollback but does not itself close the connection. P14 makes both boundaries explicit.

#### P8. Iterators, generators, and pagination

![Lazy pagination sequence: iteration requests a page, consumes its items, and follows a continuation cursor until completion.](assets/diagrams/py-pagination.svg)

An **iterable** can supply an iterator; an **iterator** produces values one at a time. Calling `iter(...)` obtains an iterator, and `next(...)` requests its next value. A list can be iterated repeatedly; a particular iterator can be exhausted:

```python
def document_ids():
    print("fetch starts")
    yield "d1"
    yield "d2"

ids = document_ids()
print("created")
print(next(ids))
print(list(ids))
print(list(ids))
```

Expected output: `created`, `fetch starts`, `d1`, `['d2']`, then `[]`. A function containing `yield` is a **generator function**. <mark class="study-highlight">Its body does not run when the generator is created; it runs as the caller requests values.</mark>

This explains a common SDK surprise: `results = container.query_items(...)` can succeed, but a permission, query, throttling, or network error may occur **while iterating**, when the first or a later service page is fetched. Put the relevant error boundary around consumption, not just iterator creation. `list(results)` forces consumption and loads all returned items into memory; it is not free pagination.

An API may return a page plus a continuation token, for example `{"items": [...], "next_cursor": "second-page"}`. Request the next page using that token until the documented completion signal, here `null`. Treat tokens as **opaque**: do not infer an offset or modify their contents. URL-encode them with a query-parameter helper, not string concatenation.

P12 implements the full loop, validates every page, detects repeated tokens, and uses an explicit safety limit. In real large jobs, checkpoint deliberately after durable processing; fetching a page is not proof its business effects committed. Concurrent changes can affect pagination consistency; consult the particular service's snapshot/continuation contract rather than assuming every API gives a frozen dataset.

#### P9. Synchronous calls, async, and bounded concurrency

![Schematic I/O timeline: three tasks run serially or overlap their waits with a semaphore limit of two; this is not measured latency or CPU parallelism.](assets/diagrams/py-async.svg)

A synchronous call finishes or raises before that thread continues. <mark class="study-highlight">An `async def` call creates a **coroutine**; the async code must be awaited or scheduled on an event loop to run.</mark> At an `await`, the task can yield while an asynchronous operation waits, allowing other tasks to run.

```python
import asyncio

async def main():
    slots = asyncio.Semaphore(2)

    async def read_one(name):
        async with slots:
            await asyncio.sleep(0.01)
            return name.upper()

    values = await asyncio.gather(*(read_one(name) for name in ["a", "b", "c"]))
    print(values)

if __name__ == "__main__":
    asyncio.run(main())
```

Expected output: `['A', 'B', 'C']`. `sleep` stands in for nonblocking I/O, not a real API call. `gather` runs the coroutines concurrently and returns results in input order. The semaphore permits at most two operations inside that protected section at once. This small example has only three tasks; for millions of items use a bounded queue/worker design rather than first creating millions of waiting tasks.

`asyncio.run` creates and closes an event loop for a script entry point. In a notebook or runtime that already owns a loop, use its supported async entry pattern, often `await main()`, rather than nesting `asyncio.run`.

Putting `time.sleep(...)`, `urllib.request.urlopen(...)`, or a synchronous SDK operation inside `async def` **still blocks the event-loop thread**. Prefer the library's real async client. If a synchronous, I/O-bound call must be used and its thread-safety contract permits it, it can be offloaded:

```python
import asyncio

async def read_via_sync_client(client, document_id):
    return await asyncio.to_thread(client.read_document, document_id)
```

This is a **translation pattern** for a supplied synchronous client, not a standalone Azure SDK call: method names vary. Offloading does not remove connection limits, service quotas, or thread-safety requirements, and cancellation of the awaiting task does not guarantee that the underlying thread/server operation stops. Async concurrency is not the same as CPU parallelism. Under failure, arrange cleanup and cancellation deliberately; do not catch cancellation just to report success.

Do not mix sync and async package variants. For example, `azure.cosmos.CosmosClient` and `azure.cosmos.aio.CosmosClient` have different consumption/lifetime patterns. An async pageable result typically uses `async for`; an ordinary synchronous iterator uses `for`. Follow the specific SDK signature instead of adding or removing `await` at random.

#### P10. HTTP request and response contracts

![HTTP comparison: requests have a method and URL; responses have a status; both can carry headers and an encoded body.](assets/diagrams/py-http.svg)

<mark class="study-highlight">An **API contract** specifies what a caller sends and what the service promises to return.</mark> For an HTTP API:

| Part | Example | Meaning |
|---|---|---|
| Scheme and authority | `https://api.example.test:443` | Transport scheme, host, optional port; HTTPS uses TLS |
| Path | `/documents/d1` | Resource/operation route, not a local filesystem path |
| Query string | `?limit=2&cursor=next%2Fpage` | Encoded query parameters; `%2F` represents a slash inside a value |
| Method | `GET` | Operation semantics |
| Request headers | `Accept: application/json` | Metadata, such as desired representation, credentials, or preconditions |
| Request body | `{"text":"study"}` | Optional payload, encoded as bytes |
| Response status | `200` | Result category and protocol outcome |
| Response headers/body | Content type, request ID, JSON | Response metadata and representation |

`Accept` says which response representation you prefer. `Content-Type` says what the body you actually sent contains. Set the latter when sending JSON; do not assume naming a Python variable `json` changes the HTTP encoding.

| Method | Typical purpose | Important qualification |
|---|---|---|
| `GET` | Retrieve a representation | Defined as safe/idempotent; do not design business writes into a GET |
| `POST` | Create or execute an operation | Not inherently idempotent; repetitions may create duplicate effects |
| `PUT` | Create/replace the representation at a known target | Idempotent intended effect, not necessarily identical responses each time |
| `PATCH` | Partially modify a resource | Idempotency depends on the patch operation; "increment" can repeat an effect |
| `DELETE` | Remove the target resource | Idempotent intended effect; a repeated delete can return 404 after initial success |

**Idempotent** means repeating the same operation has the same intended server-state effect as doing it once. It does not mean every response is identical, the network cannot fail, or authorization can be skipped.

| Status | Interpret it as | Appropriate next thought |
|---|---|---|
| `200 OK` | Successful response | Validate the expected content type and body shape |
| `201 Created` | Resource created | Inspect the contract and often `Location`; creation is not necessarily a GET-style response |
| `202 Accepted` | Work accepted, not necessarily finished | Follow the operation-status contract; acceptance is not completion |
| `204 No Content` | Successful response with no body | Do not blindly parse JSON from an empty body |
| `400 Bad Request` | Request rejected as invalid | Inspect field validation, encoding, query, and service error detail |
| `401 Unauthorized` | Authentication is missing/invalid for this request | Check token acquisition, expiry, audience and credential selection |
| `403 Forbidden` | Operation/access denied | Check actual principal, data-plane permission/scope and service/network restrictions |
| `404 Not Found` | Resource/route not found, or sometimes deliberately concealed | Check host, API route/version, resource identity and applicable access policy |
| `409 Conflict` | Conflict with current resource state | Inspect conflict semantics; repeating unchanged is not a general repair |
| `412 Precondition Failed` | A condition such as `If-Match` did not hold | Re-read/reconcile rather than blindly overwriting another update |
| `413`, `415`, `422` | Payload too large, unsupported media type, or semantic validation failure | Repair the payload/contract; exact usage varies by API |
| `429 Too Many Requests` | Throttling | Honor retry guidance; reduce/constrain demand and investigate quota/partition pressure |
| `500`, `502`, `503`, `504` | Server/internal, gateway, unavailable, or gateway-timeout failure | Inspect diagnostics; retry only under a safe bounded policy |

A status is a clue, not a complete diagnosis. A proxy can generate an HTML 502 instead of the service's JSON error, and service-specific codes add detail. A **request ID** identifies an operation for diagnostics; a **trace context** links spans across operations; an **idempotency key** identifies repeated business work. One is not a substitute for the others.

An **ETag** is an opaque representation/version validator. Sending the previously read ETag in `If-Match` can make an update conditional; a stale value may produce 412. A **webhook** reverses who initiates the HTTP call: the service calls your receiver, which must validate/authenticate the delivery and implement its documented acknowledgement/retry contract. Neither pattern removes the need to handle failures.

#### P11. API authentication, authorization, and network boundaries

![Access gates: runtime identity, token audience, data-plane permission, and network reachability must be checked separately.](assets/diagrams/identity-gates.svg)

<mark class="study-highlight">**Authentication** establishes an identity. **Authorization** decides whether that identity can perform this operation on this resource.</mark> **Network reachability** and TLS are additional checks, not permissions.

For a token-authenticated service, a caller obtains a token for the intended service/audience and sends it through the service's supported mechanism, commonly the `Authorization: Bearer ...` header over HTTPS. A token for one audience is not a universal Azure password. API keys use the service-defined header/mechanism; do not guess that every service uses the same header.

An Azure **token credential object**, such as `DefaultAzureCredential`, is not itself a static token string. The service client uses it to acquire/refresh suitable tokens. Local developer authentication and a deployed managed identity can select different principals. A successful local request does not prove the deployed principal has access. A role for managing a resource does not necessarily authorize reading its data.

Keep TLS certificate verification enabled. Check the hostname, certificate chain/trust, DNS, firewall, private endpoint, proxy configuration, and port when a request cannot reach the service. Disabling verification or making a private service public is not a general troubleshooting fix. Set both the intended data permissions and the intended network access.

!!! warning
    Our P12 server has **no authentication and binds only to loopback** for synthetic local study. It is not a production server or a demonstration of Azure identity. Do not place real secrets in it or bind it to a public interface.

Do not put credentials in query strings: URLs commonly appear in access logs/history. Do not forward authorization headers to an arbitrary host supplied in a pagination URL.

#### P12. Complete local API and client

![Local API sequence: the Python client checks health, follows document pages, and posts encoded JSON to the echo endpoint.](assets/diagrams/py-local-api.svg)

Create these files in the exercise folder from P1. Both files below are complete. Leave the existing container lab's `app.py` separate.

**API contract:** `GET /health` returns an object; `GET /documents` returns a page of synthetic documents; its `next_cursor` is a string or `null`. `POST /echo` accepts exactly one nonempty string field, `text`, up to 80 characters. It returns an echo and **does not create durable data**. Additional failure routes let you diagnose malformed JSON, unavailability, and one throttled request.

**Complete file: `foundation_api.py`**

```python
import json
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Lock
from urllib.parse import parse_qs, urlsplit
from uuid import uuid4

DOCUMENTS = [
    {"id": "d1", "title": "Containers"},
    {"id": "d2", "title": "Data"},
    {"id": "d3", "title": "Integration"},
]
STATE_LOCK = Lock()

class Handler(BaseHTTPRequestHandler):
    throttle_seen = False

    def send_json(self, status, value, headers=None):
        body = json.dumps(value, allow_nan=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Request-ID", f"study-{uuid4().hex}")
        for name, value in (headers or {}).items():
            self.send_header(name, value)
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        route = urlsplit(self.path)
        if route.path == "/health":
            self.send_json(200, {"status": "ok"})
        elif route.path == "/documents":
            try:
                query = parse_qs(route.query, keep_blank_values=True, max_num_fields=4)
            except ValueError:
                self.send_json(400, {"error": "Too many query fields"})
                return
            cursors = query.get("cursor", [""])
            if set(query) - {"cursor"} or len(cursors) != 1:
                self.send_json(400, {"error": "Only one cursor parameter is supported"})
                return
            if cursors[0] == "":
                self.send_json(200, {"items": DOCUMENTS[:2], "next_cursor": "second/page"})
            elif cursors[0] == "second/page":
                self.send_json(200, {"items": DOCUMENTS[2:], "next_cursor": None})
            else:
                self.send_json(400, {"error": "Unknown cursor"})
        elif route.path == "/throttle-once":
            with STATE_LOCK:
                first = not Handler.throttle_seen
                Handler.throttle_seen = True
            if first:
                self.send_json(429, {"error": "Study throttle"}, {"Retry-After": "0"})
            else:
                self.send_json(200, {"status": "recovered"})
        elif route.path == "/unavailable":
            self.send_json(503, {"error": "Study service unavailable"})
        elif route.path == "/bad-json":
            body = b"not-json"
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        else:
            self.send_json(404, {"error": "Route not found"})

    def do_POST(self):
        if self.path != "/echo":
            self.send_json(404, {"error": "Route not found"})
            return
        if self.headers.get("Transfer-Encoding"):
            self.send_json(400, {"error": "Chunked requests are not supported by this fixture"})
            return
        if self.headers.get_content_type() != "application/json":
            self.send_json(415, {"error": "Send application/json"})
            return
        raw_length = self.headers.get("Content-Length")
        if raw_length is None:
            self.send_json(411, {"error": "Content-Length is required"})
            return
        try:
            length = int(raw_length)
        except ValueError:
            self.send_json(400, {"error": "Invalid Content-Length"})
            return
        if not 1 <= length <= 4096:
            self.send_json(413, {"error": "Body must contain 1 to 4096 bytes"})
            return
        try:
            value = json.loads(self.rfile.read(length).decode("utf-8"))
        except (json.JSONDecodeError, UnicodeDecodeError):
            self.send_json(400, {"error": "Body must be UTF-8 JSON"})
            return
        if (not isinstance(value, dict) or set(value) != {"text"}
                or not isinstance(value["text"], str) or not 1 <= len(value["text"]) <= 80):
            self.send_json(400, {"error": "Expected exactly one text field, length 1 to 80"})
            return
        self.send_json(200, {"echo": value["text"]})

def main():
    port = int(os.environ.get("STUDY_API_PORT", "8765"))
    if not 1 <= port <= 65535:
        raise ValueError("STUDY_API_PORT must be between 1 and 65535")
    with ThreadingHTTPServer(("127.0.0.1", port), Handler) as server:
        print(f"Study API listening at http://127.0.0.1:{port}", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("Study API stopped")

if __name__ == "__main__":
    main()
```

**Read the implementation:** `Handler` inherits the standard library's request parsing and response machinery. The server calls `do_GET` or `do_POST` based on the incoming method. Each branch validates its part of the contract and returns an explicit status. `send_json` serializes once, calculates the **byte** length, sends headers, then writes bytes. `headers=None` avoids a shared mutable default. The lock protects only the demonstration's process-local throttle flag; it is not distributed state, a database transaction, or an idempotency ledger. Ctrl+C exits the server and its context closes the listening socket.

The fixture intentionally uses the standard-library development server, a tiny in-memory dataset, and limited request parsing. It is not hardened for untrusted traffic, a complete HTTP implementation, or a recommendation to host production APIs with `http.server`.

**Complete file: `foundation_client.py`**

```python
import json
import os
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen

def endpoint_from_environment():
    endpoint = os.environ["STUDY_API_ENDPOINT"].strip()
    parts = urlsplit(endpoint)
    if (parts.scheme not in {"http", "https"} or not parts.hostname
            or parts.username is not None or parts.password is not None
            or parts.path not in {"", "/"} or parts.query or parts.fragment):
        raise ValueError("STUDY_API_ENDPOINT must be a root HTTP(S) URL without credentials")
    if parts.scheme == "http" and parts.hostname not in {"localhost", "127.0.0.1", "::1"}:
        raise ValueError("Plain HTTP is allowed only for a loopback study endpoint")
    return endpoint.rstrip("/")

def request_json(endpoint, path, *, params=None, payload=None):
    url = endpoint + path
    if params:
        url += "?" + urlencode(params)
    headers = {"Accept": "application/json"}
    body = None
    method = "GET"
    if payload is not None:
        body = json.dumps(payload, allow_nan=False).encode("utf-8")
        headers["Content-Type"] = "application/json"
        method = "POST"
    request = Request(url, data=body, headers=headers, method=method)
    with urlopen(request, timeout=3.0) as response:
        if response.headers.get_content_type() != "application/json":
            raise ValueError("API did not return application/json")
        raw = response.read(65537)
        if len(raw) > 65536:
            raise ValueError("Study response exceeds the 64 KiB limit")
        value = json.loads(raw.decode("utf-8"))
    if not isinstance(value, dict):
        raise ValueError("API must return a JSON object")
    return value

def iter_documents(endpoint):
    cursor = None
    seen = set()
    for _ in range(20):
        params = {"cursor": cursor} if cursor is not None else None
        page = request_json(endpoint, "/documents", params=params)
        items = page.get("items")
        token = page.get("next_cursor")
        if "next_cursor" not in page or not isinstance(items, list):
            raise ValueError("Page requires items and next_cursor")
        if token is not None and (not isinstance(token, str) or not token):
            raise ValueError("next_cursor must be a nonempty string or null")
        if token is not None and token in seen:
            raise RuntimeError("Pagination repeated a cursor")
        if any(not isinstance(item, dict) or not isinstance(item.get("id"), str) for item in items):
            raise ValueError("Each document must have a string id")
        yield from items
        if token is None:
            return
        seen.add(token)
        cursor = token
    raise RuntimeError("Study pagination limit of 20 pages exceeded")

def main():
    endpoint = endpoint_from_environment()
    print(request_json(endpoint, "/health"))
    print([item["id"] for item in iter_documents(endpoint)])
    print(request_json(endpoint, "/echo", payload={"text": "study"}))

if __name__ == "__main__":
    try:
        main()
    except HTTPError as error:
        with error:
            print(f"HTTP {error.code}; request ID: {error.headers.get('X-Request-ID', 'not supplied')}")
        raise SystemExit(1)
    except KeyError as error:
        if error.args != ("STUDY_API_ENDPOINT",):
            raise
        print("Study client failed: STUDY_API_ENDPOINT is required")
        raise SystemExit(1)
    except (URLError, TimeoutError, ValueError) as error:
        print(f"Study client failed: {type(error).__name__}; check configuration, transport, or response contract")
        raise SystemExit(1)
```

**Read the implementation:** `Request` holds the method, URL, headers, and optional bytes. The library sends it when `urlopen` is called; an HTTP 4xx/5xx raises `HTTPError` rather than taking the successful response path. This helper supports **JSON-object responses**, not every HTTP representation: a 204, binary download, or streaming API needs its own contract-aware branch. It does not retry automatically.

The response-size limit prevents this study client from loading an unlimited response body. The pagination loop fetches every page, URL-encodes the literal slash in `second/page`, validates required fields, and ends only at `null`. An empty `items` page with a valid next token would **not** mean completion. A repeated token or the 20-page study safety bound fails explicitly rather than returning a success-shaped partial result. Production bulk jobs need their own deliberate paging/checkpoint limits.

The top-level handlers print only a diagnostic category/status and the synthetic request ID, then exit unsuccessfully. Imported functions still raise their original exceptions so a caller/test can inspect them. HTTP error responses are closed with `with error`. The helpers accept paths chosen by your own code; this is not an arbitrary-URL fetch service or a complete redirect/authentication policy.

**Run the server in terminal 1**, from the exercise folder:

```bash
.venv/bin/python foundation_api.py
```

```powershell
.\.venv\Scripts\python.exe .\foundation_api.py
```

Leave it running. **In terminal 2**, in the same folder:

```bash
export STUDY_API_ENDPOINT='http://127.0.0.1:8765'
.venv/bin/python foundation_client.py
```

```powershell
$env:STUDY_API_ENDPOINT = 'http://127.0.0.1:8765'
.\.venv\Scripts\python.exe .\foundation_client.py
```

Expected client output:

```text
{'status': 'ok'}
['d1', 'd2', 'd3']
{'echo': 'study'}
```

These are printed Python values, not the literal JSON wire representation. The server terminal also logs the requests. <mark class="study-highlight">You should see two document-page GETs, including an encoded cursor, not just the first two documents.</mark>

Try a request without Python as a comparison:

```bash
curl --fail-with-body 'http://127.0.0.1:8765/health'
curl --fail-with-body --request POST 'http://127.0.0.1:8765/echo' \
  --header 'Content-Type: application/json' --data '{"text":"study"}'
```

```powershell
Invoke-RestMethod -Uri 'http://127.0.0.1:8765/health'
$body = @{ text = 'study' } | ConvertTo-Json -Compress
Invoke-RestMethod -Method Post -Uri 'http://127.0.0.1:8765/echo' -ContentType 'application/json' -Body $body
```

`curl` prints the JSON response body; `--fail-with-body` also returns a nonzero exit code for HTTP errors (requires curl 7.76 or later). `Invoke-RestMethod` parses JSON into PowerShell objects; the display format differs from Python. The underlying contract is the same. If port 8765 is already occupied, set `export STUDY_API_PORT='8766'` (Bash) or `$env:STUDY_API_PORT = '8766'` (PowerShell) **in terminal 1 before starting the server**, and use port 8766 in terminal 2's endpoint. Do not kill another application's listener.

**Controlled failures:** these shell commands invoke the helper without changing either source file. Run each line separately: each intentionally exits with an exception traceback; the last line identifies the expected failure.

```bash
.venv/bin/python -c "from foundation_client import endpoint_from_environment, request_json; request_json(endpoint_from_environment(), '/missing')"
.venv/bin/python -c "from foundation_client import endpoint_from_environment, request_json; request_json(endpoint_from_environment(), '/echo', payload={'text': 123})"
.venv/bin/python -c "from foundation_client import endpoint_from_environment, request_json; request_json(endpoint_from_environment(), '/bad-json')"
.venv/bin/python -c "from foundation_client import endpoint_from_environment, request_json; request_json(endpoint_from_environment(), '/unavailable')"
```

```powershell
.\.venv\Scripts\python.exe -c "from foundation_client import endpoint_from_environment, request_json; request_json(endpoint_from_environment(), '/missing')"
.\.venv\Scripts\python.exe -c "from foundation_client import endpoint_from_environment, request_json; request_json(endpoint_from_environment(), '/echo', payload={'text': 123})"
.\.venv\Scripts\python.exe -c "from foundation_client import endpoint_from_environment, request_json; request_json(endpoint_from_environment(), '/bad-json')"
.\.venv\Scripts\python.exe -c "from foundation_client import endpoint_from_environment, request_json; request_json(endpoint_from_environment(), '/unavailable')"
```

In order, expect HTTP 404, HTTP 400, `JSONDecodeError` despite HTTP 200, and HTTP 503. Run these only against the synthetic local server, not with real credentials/payloads. Stop that server with Ctrl+C, then rerun `foundation_client.py` to see a transport failure rather than an HTTP response. Finally, run `unset STUDY_API_ENDPOINT` (Bash) or `Remove-Item Env:STUDY_API_ENDPOINT` (PowerShell) in terminal 2 and rerun the client: it names the missing required setting and exits unsuccessfully. Restore the endpoint before P13.

**Cleanup:** stop only the server you started. Remove the `STUDY_API_ENDPOINT`/`STUDY_API_PORT` variables only in the terminals where you created them. Keep or remove your specifically named exercise files as appropriate; no Azure resources were created.

#### P13. Timeouts, retries, and idempotency

![Retry decision: retry only when the operation is safe to repeat and the failure is transient, with bounded attempts and delays.](assets/diagrams/py-retry.svg)

!!! important
    A timeout means the caller stopped waiting or a particular I/O stage timed out. <mark class="study-highlight">It **does not prove the server did nothing**. A write may commit before its response is lost.</mark>

Connect, socket/read, per-attempt, and overall-operation time budgets are distinct. Our `urlopen(..., timeout=3.0)` supplies a socket timeout, not a strict three-second wall-clock deadline for an entire multi-page job.

Use a finite number of attempts, a delay/backoff policy, and a retryable operation/status. **Exponential backoff** increases waits after repeated failures; **jitter** randomizes waits so many clients do not retry in lockstep. Honor a service's `Retry-After` guidance, expressed as seconds or an HTTP date. If the required wait exceeds your operation's budget, stop/defer rather than retrying earlier than instructed.

**Complete file: `safe_get.py`** in the same folder as the two P12 files:

```python
import logging
import random
import time
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from urllib.error import HTTPError
from foundation_client import endpoint_from_environment, request_json

logger = logging.getLogger(__name__)
MAX_DELAY = 5.0

def retry_delay(header, attempt):
    if header is None:
        return random.uniform(0.0, min(MAX_DELAY, 0.25 * 2 ** attempt))
    value = header.strip()
    if value.isdecimal():
        delay = int(value)
    else:
        try:
            moment = parsedate_to_datetime(value)
        except (TypeError, ValueError, OverflowError) as error:
            raise ValueError("Invalid Retry-After header") from error
        if moment.tzinfo is None:
            raise ValueError("Retry-After date must include a timezone")
        delay = max(0.0, (moment - datetime.now(timezone.utc)).total_seconds())
    if delay > MAX_DELAY:
        raise TimeoutError("Server requires a longer wait; stop or defer the operation")
    return float(delay)

def get_json_with_retry(endpoint, path):
    for attempt in range(3):
        try:
            return request_json(endpoint, path)
        except HTTPError as error:
            with error:
                if error.code not in {429, 502, 503, 504} or attempt == 2:
                    raise
                delay = retry_delay(error.headers.get("Retry-After"), attempt)
                logger.warning("GET retry after HTTP %s; delay %.2fs", error.code, delay)
            time.sleep(delay)
    raise RuntimeError("No GET attempt completed")

if __name__ == "__main__":
    logging.basicConfig(level=logging.WARNING)
    print(get_json_with_retry(endpoint_from_environment(), "/throttle-once"))
```

Run `.venv/bin/python safe_get.py` (Bash) or `.\.venv\Scripts\python.exe .\safe_get.py` (PowerShell) from terminal 2 while the P12 server is running. On the first `/throttle-once` request **since that server started**, expect one visible 429 retry warning and then `{'status': 'recovered'}`. Later calls succeed immediately. Restarting this disposable server resets that demonstration flag.

The wrapper makes **at most three GET attempts**, closes HTTP error responses, delays only for the selected statuses, and does not retry 400/401/403/404 or JSON/schema errors. Its five-second maximum accepted delay is a deliberate study budget, not an Azure limit. Malformed retry guidance fails explicitly. It conservatively lets transport errors propagate rather than blindly treating DNS/certificate problems as transient. Production SDKs may already retry; avoid multiplying retries at multiple layers and use the particular service's policy, deadlines, and diagnostics.

Do **not** add the same wrapper around an arbitrary POST. For example: a server commits order 17, its response is lost, and the caller times out. Sending the same create request again can create order 18. An idempotency design needs a stable operation key and a server-side contract that atomically recognizes/replays previously committed work. Reusing the key with a different payload must not silently overwrite the original operation. A random new key on each retry defeats the design.

Our `/echo` is deliberately side-effect-free and has no durable idempotency mechanism. It does not prove that retrying message sends, database writes, external payments, or output bindings is safe. Service Bus duplicate detection, consumer idempotency, and a database transaction protect different boundaries; the service chapters explain those distinctions.

#### P14. Transfer these skills to SDKs and parameterized queries

![Parameterized SQL: keep the statement structure separate from bound values so input remains data rather than executable SQL.](assets/diagrams/py-binding.svg)

An SDK packages a service contract into language-level clients, request builders, paging, authentication, and typed errors. It does not remove HTTP/network failures, permissions, consistency, or billing. Recognize this pattern in later chapters: configure endpoint -> select credential -> construct/reuse client -> perform/consume operation -> inspect safe diagnostics -> close resources.

Do not confuse a package's **sync client**, **async client**, **database client**, and **container/collection proxy**. Read the actual method signature: names such as `query`, `query_items`, and `execute` are not interchangeable. Bindings and SDK calls are also different: a Functions output binding may perform its send after your handler returns.

Here is a **complete, local, in-memory SQL example**:

```python
import sqlite3
from contextlib import closing

with closing(sqlite3.connect(":memory:")) as connection:
    with connection:
        connection.execute("CREATE TABLE documents (id TEXT PRIMARY KEY, tenant TEXT)")
        connection.executemany(
            "INSERT INTO documents (id, tenant) VALUES (?, ?)",
            [("d1", "tenant-a"), ("d2", "tenant-b")],
        )
    tenant = "tenant-a"
    rows = connection.execute(
        "SELECT id FROM documents WHERE tenant = ? ORDER BY id",
        (tenant,),
    ).fetchall()
    print(rows)
```

Expected output: `[('d1',)]`. The `?` is a **value placeholder**; `(tenant,)` is a one-element tuple. <mark class="study-highlight">The driver binds the value instead of interpreting it as SQL syntax.</mark> The inner `with connection` commits on success or rolls back on an exception; `closing` closes the connection when the outer scope exits. The database disappears when this in-memory connection closes.

Driver placeholder syntax differs: SQLite uses `?`, `psycopg` commonly uses `%s` with a separate argument tuple, and Cosmos SQL uses named parameters such as `@tenant`. Do not substitute Python's `%` operator or f-strings for the driver's binding API. Values and schema identifiers are different: binding a value does not let you safely substitute an arbitrary table name. Use fixed/allowlisted identifiers or the driver's identifier-composition facility when required.

A tenant filter is not authentication. In a real API, derive the authorized tenant from validated identity/context rather than trusting a caller's arbitrary `tenant` value. SQL injection prevention and tenant authorization are separate requirements. The PostgreSQL/vector and Cosmos chapters build on these fundamentals.

#### P15. Diagnose the failure layer

![Diagnostic boundaries: local execution, network connection, service response, and application contract are different failure layers.](assets/diagrams/py-diagnosis.svg)

<mark class="study-highlight">Work in this order; preserve safe status/request-ID evidence rather than changing several settings at once</mark>:

| Observation | Likely layer | Deliberate action |
|---|---|---|
| Script/import fails before a request | Python/environment | Check interpreter, dependencies, syntax, required settings, value types |
| Connection refused | Listener/host/port | Confirm the intended local server is running and the endpoint port matches |
| DNS resolution or TLS failure | Name/network/trust | Verify endpoint/DNS/certificate/proxy; do not disable verification |
| 404 on an otherwise reachable service | Routing/resource identity | Check path, method, resource IDs, service API version and response details |
| 400 or 415 after POST | Request contract | Inspect JSON encoding, types, required fields and `Content-Type` |
| 401 versus 403 | Identity versus access restriction | Check chosen principal/token/audience, then role/scope and service/network policy |
| 429/503 under load | Capacity/transient service condition | Inspect retry guidance and diagnostics; bound concurrency and safe retries |
| 200 followed by JSON/schema failure | Representation/contract | Check content type, empty/non-JSON body, required fields/types |
| Only the first results appear | Pagination/iteration | Follow continuation to completion and account for lazy errors |
| Async app stalls | Blocking/concurrency | Find synchronous I/O in the event loop; use a compatible async path and bounds |
| Duplicate business effects after timeout | Retry/commit ambiguity | Investigate committed state and idempotency; do not replay writes blindly |

For the local project, change one thing, predict the failure category, observe it, and restore the correct setting. A useful diagnosis explains **why** an attempted fix changes that layer.

#### P16. Foundation check with worked solutions

![Learning loop: see the visual, read the full details, build and diagnose, then explain and apply without notes.](assets/diagrams/study-loop.svg)

Try these without opening the solution. They are a teaching checkpoint, **not additional items in the 138-question exam bank**.

1. A response is `{"items": "d1", "next_cursor": null}`. JSON parsing succeeds. Is the page valid for our client?
2. `bool(os.environ.get("ENABLED", "false"))` enables a feature unexpectedly. Explain and repair it.
3. You create a query iterator successfully, but access is denied when the `for` loop starts. Where should handling go?
4. An `async def` handler calls `urlopen` and `time.sleep`. Does the handler become nonblocking?
5. A POST times out after the server commits. Does retrying with a new operation key prevent duplicates?
6. A page contains zero items but a non-null cursor. Should the client stop?
7. Turn the SQL tenant value into `"tenant-a' OR 1=1 --"` while keeping parameter binding. Should it become SQL syntax?
8. Run all three complete files. Demonstrate success, 400, 404, malformed JSON, a transport error, and bounded throttling recovery. Explain each failure layer.
9. The service says `Retry-After: 30`, but your remaining wait budget is five seconds. Should you sleep five and retry?
10. A token is valid and has the right audience, but data access returns 403. Does another successful sign-in establish the missing data permission?

<details>
<summary>Show worked solutions after attempting the checkpoint</summary>

1. **No.** `items` must be a list; syntactic JSON validity does not establish schema validity. Reject the response rather than pretending it is an empty page.
2. **The nonempty string `"false"` is truthy.** Normalize and validate an explicit allowed set, then compare to `"true"`; reject unknown values. Do not use the Boolean constructor to parse text.
3. **Around iteration/consumption as well as setup.** The SDK may fetch its first service page lazily. Treat later-page errors as possible too; partial output is not proof of overall success.
4. **No.** Both calls block the event-loop thread. Use genuine asynchronous I/O and `asyncio.sleep`; a documented thread-safe synchronous I/O call can be offloaded when necessary.
5. **No.** A new key describes new work. Stable-key reuse needs the server's durable, atomic idempotency contract; a client timeout does not determine commit outcome.
6. **No.** Follow the documented token until the completion marker, here `null`. Keep repeated-token/budget safeguards and validate each page.
7. **No.** It remains one literal value and matches no tenant in this dataset. If it changes query structure, the code is interpolating rather than binding values.
8. **Run and diagnose, not just recite.** Success prints the three P12 outputs. Wrong text type -> 400; missing route -> 404; `/bad-json` -> parsing error despite 200; stopped server -> transport failure; the first `/throttle-once` -> one 429 warning then recovery. `/unavailable` remains 503 and exhausts the three-attempt policy rather than becoming success.
9. **No.** Do not retry earlier than the service instructed. Stop/defer or use an explicitly larger authorized budget; the study helper raises `TimeoutError`.
10. **No.** Verify the actual caller's relevant data-plane role/scope and other access restrictions. Authentication and authorization remain separate.

</details>

**Completion evidence:** <mark class="study-highlight">explain the code and expected outputs, write a small variation without copying, diagnose at least three intentional failures, and justify why your retry is safe.</mark> None of this requires an external article. F-PYTHON is optional for broader language study; F-IDENTITY is optional for deeper/current Azure credential-chain details. The rest of this guide applies these skills to the exam's services.

### Relational and container basics

![Foundation comparison: relational databases own rows, constraints and transactions; containers package and run application processes.](assets/diagrams/relational-container.svg)

A **relational database** stores related records in tables. A table has named columns; each row is one record. For example, a `tenants` table describes customers, while a `documents` table records which customer's documents the app may retrieve.

| Term | Plain-language meaning | Example |
|---|---|---|
| `SELECT` | Choose which columns to return | Return a document's title, not every column |
| `WHERE` | Keep only rows that match a condition | Keep documents belonging to the authorized tenant |
| `JOIN` | Match rows from two tables using related values | Match each document's `tenant_id` to a tenant's `id` |
| `ORDER BY` | Put the matching rows in a specified order | Highest document ID first |
| `LIMIT` | Return at most this many rows | Return the first two rows after sorting |
| Constraint | A rule the database enforces when data changes | A primary key is unique; a foreign key requires a matching parent row |
| Index | An extra lookup structure that can reduce search work | Look up a tenant's documents without checking every document |
| Transaction | A group of changes that commits together or rolls back | Save an order and its payment record together, or save neither |
| Query plan | The database's chosen steps for answering a query | Read the whole table, or use an index and then sort |

An index accelerates some reads but costs storage, write work, and maintenance. A **primary key** identifies one row; a **foreign key** links a row to a row in another table. Neither replaces the application's authorization checks.

<details>
<summary>Walk through a two-table query with local Python</summary>

Run this complete script with the Python environment from P1. It uses Python's built-in SQLite library: no Azure subscription or database server is needed.

```python
import sqlite3
from contextlib import closing

with closing(sqlite3.connect(":memory:")) as db:
    db.executescript("""
        PRAGMA foreign_keys = ON;
        CREATE TABLE tenants (id TEXT PRIMARY KEY, name TEXT NOT NULL);
        CREATE TABLE documents (
            id INTEGER PRIMARY KEY,
            tenant_id TEXT NOT NULL REFERENCES tenants(id),
            title TEXT NOT NULL
        );
        INSERT INTO tenants VALUES ('tenant-a', 'Design team'), ('tenant-b', 'Other team');
        INSERT INTO documents VALUES
            (1, 'tenant-a', 'Introduction'),
            (2, 'tenant-a', 'Safety guide'),
            (3, 'tenant-b', 'Private notes');
        CREATE INDEX documents_by_tenant ON documents(tenant_id);
    """)
    rows = db.execute("""
        SELECT d.title, t.name
        FROM documents AS d
        JOIN tenants AS t ON d.tenant_id = t.id
        WHERE t.id = ?
        ORDER BY d.id DESC
        LIMIT 2
    """, ("tenant-a",)).fetchall()
    print(rows)
```

Expected output: `[('Safety guide', 'Design team'), ('Introduction', 'Design team')]`.

Read the query as a sequence of questions: start with documents (`FROM`); find each document's tenant (`JOIN ... ON`); keep tenant A (`WHERE`); return title and team name (`SELECT`); sort descending by document ID (`ORDER BY ... DESC`); keep at most two (`LIMIT`). This is a way to understand the result, not a promise about the database's physical execution order. `d` and `t` are short aliases for table names. The `?` is a bound value, as taught in P14.

Document 3 is excluded even though it has the highest ID, because filtering happens before the final limit. Without `ORDER BY`, the database does not promise which two rows come first. A join can return several rows for one input row if several matches exist; that matters when counting results.

Try changing the tenant value to `tenant-b`: the result is `[('Private notes', 'Other team')]`. An insert referring to a nonexistent tenant fails the enabled foreign-key constraint. In a real API, obtain the tenant from validated identity rather than trusting an arbitrary request value.

SQLite's `EXPLAIN QUERY PLAN` and PostgreSQL's `EXPLAIN` expose the chosen access steps. A tiny table may still be read in full even when an index exists; index creation is not proof of index use. W14 provides the larger PostgreSQL plan walkthrough. P14 explains committing and rolling back changes with a connection context manager.

</details>

<mark class="study-highlight">An image is a packaged artifact; a container is a running instance. An image tag is a movable name; a digest identifies specific content.</mark> `EXPOSE` documents a port but does not publish it or make the process listen. The app must bind to a reachable interface, commonly `0.0.0.0`, rather than only loopback.

**Explain without notes:** why can a container run locally yet fail behind cloud ingress? Consider port, listening address, environment, filesystem, registry credentials, platform architecture, and startup behavior.

**References:** F-PYTHON, F-DOCKER, F-IDENTITY.

## 2. Develop containerized solutions

![Container release flow: source code, ACR Tasks, an image identified by digest, and its application host.](assets/diagrams/container-release.svg)

### 2.1 Azure Container Registry and ACR Tasks - C1, C2

![Release gate: build and test before publishing; a passing image is pushed by digest and deployed separately.](assets/diagrams/acr-gate.svg)

**Azure Container Registry (ACR)** stores container images and other **OCI artifacts**: packages following the Open Container Initiative's format. Think of the registry as a private image library. A **repository**, such as `study-api`, groups related images. A **tag**, such as `v1`, names a version. A **manifest** describes an image and the layers that make it up; its digest identifies its content.

These six operations do different jobs:

| Operation | What happens | What does not happen |
|---|---|---|
| Build | Read a Dockerfile and its source files to create an image, locally or through ACR Tasks | A local Docker build does not automatically upload the image |
| Push | Upload a local image's layers and manifest to a registry | It does not start or update an application |
| Pull | Download an image from a registry to the machine or host that needs it | It does not rebuild the image or start a container |
| Import | Ask ACR to copy an existing image from a source registry into the destination ACR | It does not require building the image or first downloading it to your laptop |
| Retag | Give an existing image another name/tag without rebuilding its contents | A local `docker tag` does not publish that tag; a later push does |
| Delete | Remove a registry tag or image content, depending on the operation chosen | Removing one tag is not the same as deleting the manifest and its associated tags |

An image name such as `studyregistry.azurecr.io/study-api:v1` contains the registry login server, repository, and tag. An image reference ending in `@sha256:...` uses a digest instead of a movable tag.

<details>
<summary>Worked example: build locally, name the image, push, and pull</summary>

**Prerequisites:** a running Docker engine, the L2 Dockerfile and its files in the current directory, Azure CLI signed in, and an existing disposable ACR with permission to push. Replace `YOUR_EXISTING_ACR_NAME` with that registry's name. These commands use the actual login server returned by Azure rather than guessing it. Cloud resources can incur charges; this is a learner-run exercise, not a claim that the commands were executed during authoring.

```bash
registry="YOUR_EXISTING_ACR_NAME"
server=$(az acr show --name "$registry" --query loginServer --output tsv)
az acr login --name "$registry"
docker build -t study-api:v1 .
docker tag study-api:v1 "$server/study-api:v1"
docker push "$server/study-api:v1"
docker pull "$server/study-api:v1"
```

```powershell
$registry = "YOUR_EXISTING_ACR_NAME"
$server = az acr show --name $registry --query loginServer --output tsv
az acr login --name $registry
docker build -t study-api:v1 .
docker tag study-api:v1 "${server}/study-api:v1"
docker push "${server}/study-api:v1"
docker pull "${server}/study-api:v1"
```

The build produces a local image. Tagging adds the registry-qualified name and normally prints no output. Pushing reports the uploaded image's digest. Pulling then retrieves or verifies that registry image; already-present layers can be reused. No application has been deployed by these commands.

For comparison, `az acr build --registry REGISTRY_NAME --image study-api:v1 .` sends the build context to ACR Tasks and, on success, pushes its result by default. It combines work that the local example performs separately.

**Import example:** `az acr import --name DESTINATION_REGISTRY --source SOURCE_SERVER/study-api:v1 --image study-api:imported` copies an existing source image into a destination repository/tag. Replace the uppercase placeholders. A private source can need additional authorization and network configuration; an existing source image is required.

**Retag example:** after pulling the image, `docker tag REGISTRY_SERVER/study-api:v1 REGISTRY_SERVER/study-api:tested` adds a local alias. Push `REGISTRY_SERVER/study-api:tested` to publish that alias. Both tags can point to the same manifest digest; a new name does not imply new application code.

**Deletion safety:** `az acr repository untag --name REGISTRY_NAME --image study-api:tested` removes only that tag. It does not remove the manifest or its layers. In contrast, `az acr repository delete` can remove a manifest and every tag pointing to it. Do not practise manifest deletion on an image needed for deployment or rollback. Deleting a registry image does not instantly stop an already-running container, but a later restart or scale-out may fail to pull it.

**Check your understanding:** your local build succeeds, but a new cloud host cannot find `study-api:v1`. First check whether that exact repository/tag was pushed to the registry the host uses. A successful local build alone is insufficient.

</details>

Prefer meaningful immutable release tags, such as a build identifier, and use digests where reproducibility is required. Reusing `latest` makes rollback and audit harder: it does not identify a fixed release. <mark class="study-highlight">Do not assume changing a registry tag automatically updates all running consumers.</mark>

An image should contain application code and dependencies, not environment-specific secrets. Reduce attack surface and size with an appropriate base image, a non-root runtime where feasible, and a `.dockerignore` that excludes credentials and unnecessary files. Multi-stage builds separate build tools from runtime contents.

**ACR Tasks** move builds and containerized workflow steps into Azure:

| Requirement | Relevant capability |
|---|---|
| Build from a source directory without a local Docker daemon | Quick build, for example `az acr build` |
| Rebuild after a source commit | Source-triggered task |
| Rebuild when a tracked base image changes | Base-image update trigger |
| Periodic rebuild/maintenance | Scheduled task |
| Build, run tests in a container, then push | Multi-step task |

ACR Tasks build/run workflow steps; they are not a replacement for a long-running application host. Rebuilding an image and rolling out that image are separate operations.

!!! important
    Image pulling requires authorization for the **runtime's** identity. A developer successfully pushing an image does not establish that App Service, Container Apps, or AKS can pull it. ACR supports different authorization modes; use the repository/registry role appropriate to that mode instead of assuming one role name always applies.

| Registry permissions mode | Pull-access distinction |
|---|---|
| RBAC Registry Permissions | `AcrPull` is the familiar pull role |
| RBAC Registry + ABAC Repository Permissions | Legacy `AcrPull`/`AcrPush`/`AcrDelete` are not honored; use roles such as Container Registry Repository Reader, with repository conditions where needed |

Listing the registry's repository catalog is a separate permission in ABAC mode. Do not grant catalog listing merely to solve a known-image pull unless the actual workflow requires it. Tasks also need their own appropriate data access in this mode. This is a concrete example of why an old role assignment can stop working after a permissions-mode change.

See W1 for a **build -> run a test container -> push only after success** task, including `id`/`when` dependencies. A trigger initiates a task; step dependencies determine when a step may run inside that task.

**Troubleshooting order:** image/repository/tag exists -> runtime identity -> role scope -> registry network access -> image architecture -> container startup.

**References:** C-ACR, C-TASKS, C-ACR-AUTH, C-TASK-YAML.

### 2.2 Containerized Azure App Service - C3

![App Service startup path: registry access, image pull, process startup, and HTTP routing each have their own failure conditions.](assets/diagrams/appservice-start.svg)

Choose App Service for a web/API workload that fits its managed hosting model and does not require direct Kubernetes control. An **app** is the deployed website/API, with its own code, hostname, and settings. An **App Service plan** supplies the machines that run one or more apps. <mark class="study-highlight">The plan is the compute/billing boundary: its tier, machine size, and instance count determine the hosting capacity you pay for.</mark>

**Scale up** means choosing more capable machines or a higher tier. **Scale out** means adding instances. In the usual dedicated-plan model, apps in one plan share its CPU and memory and normally scale with it. Separate plans provide separate capacity and scaling boundaries; they also have separate costs. Sharing a plan is not the same as giving every app its own reserved machine.

<details>
<summary>Example: two apps share one plan</summary>

Suppose `design-api` and `admin-ui` share a dedicated plan with two instances. In the default shared-plan scaling arrangement, both apps run on those two instances. You pay for the plan's two instances, not two extra instances for every app.

If `design-api` consumes most of the CPU, `admin-ui` can slow down too. Scaling the plan to three instances adds shared capacity and cost. Moving the busy app into another suitable plan separates that capacity boundary. Specialized per-app scaling settings can change placement; this example describes the ordinary arrangement, not every possible plan configuration.

Stopping or deleting only an app does not necessarily remove the paid plan. For a disposable lab, review the plan as well as the app during cleanup. Exact prices and available features vary by tier and region.

**Check:** two apps in the same plan show high CPU at the same time. Investigate shared plan capacity before assuming both apps have independent machine failures.

</details>

Deployment needs a reachable image, valid registry authentication, correct application port, and environment configuration. App settings become environment variables in the container. A Key Vault reference can keep a secret value out of a literal app setting, but the app identity still needs permission and network access to the vault.

!!! note
    Port configuration is hosting-model dependent. Classic custom-container guidance may use `WEBSITES_PORT`; sidecar-enabled apps use their container target-port settings. Do not apply a memorized classic setting blindly to a different configuration model. Check the current C-APP article.

Do not treat a container's writable local filesystem as durable shared application storage. A file written to one instance's temporary disk can disappear when that instance is replaced; another instance is not guaranteed to see it.

**Persistent** means data survives the relevant app restarts or instance replacement. **Shared** means multiple instances can access the same backing storage. A **mount** makes external storage appear at a directory inside the container; writing to that directory writes to the attached storage, not merely to the container's temporary disk.

| Location in a Linux custom container | Suitable use | Important boundary |
|---|---|---|
| Ordinary local paths, such as `/tmp` | Temporary downloads and rebuildable working files | Do not depend on these files surviving or appearing on another instance |
| App Service's `/home` with persistent app storage enabled | Files that should survive restarts and be shared across the app's instances | Linux custom containers disable this storage by default; enabling it consumes plan storage quota |
| A configured Azure Storage mount, such as an Azure Files share mounted at `/data` | Explicitly managed shared files | The mount needs its own correct access/network configuration; a directory named `/data` alone is not a mount |
| A database or object store accessed through its API | Application records or uploaded documents | Use the store's authorization and concurrency model; a shared directory is not a database transaction |

<details>
<summary>Try persistence safely in the Linux custom-container lab</summary>

For the Linux custom-container app used in L3, replace `STUDY_RG` and `STUDY_APP` with your existing disposable resource group and app. Enable the documented App Service storage setting:

```bash
az webapp config appsettings set --resource-group STUDY_RG --name STUDY_APP --settings WEBSITES_ENABLE_APP_SERVICE_STORAGE=true
```

```powershell
az webapp config appsettings set --resource-group STUDY_RG --name STUDY_APP --settings WEBSITES_ENABLE_APP_SERVICE_STORAGE=true
```

After the configuration takes effect, use the app's supported SSH/console access to write a harmless test file under `/home`, restart the app, reconnect, and read it again. A successful write before restart proves only that the path is writable; reading it afterward provides the persistence evidence. If testing sharing with multiple instances, verify the reads come from different instances.

Keep application binaries in the image rather than relying on files baked into a mount point: mounted contents can hide image contents at that path. Do not write real secrets or personal files for this exercise. Shared storage also does not prevent two processes from overwriting each other's files.

This example is for the Linux custom-container path. Windows containers use `C:\home` and different defaults. Check C-APP for the storage/mount support of your selected hosting model; the principle is to identify the actual backing store, not memorize one directory name for every host.

</details>

If startup fails, inspect platform/container logs, image-pull errors, startup command, missing settings, listening port, and startup time. Increasing a timeout will not fix a wrong port.

**References:** C-APP, S-VAULT.

### 2.3 Container Apps environments, revisions, and KEDA - C4, C5

![Container Apps concept map: environment, revision, replica, and scale rule describe different parts of hosting and deployment.](assets/diagrams/aca-concepts.svg)

<mark class="study-highlight">Container Apps provides managed container execution and scaling without exposing a full cluster administration model.</mark> An environment groups apps with shared infrastructure/networking characteristics.

Separate environment networking from app ingress. An environment can have its own virtual network/access configuration; an app can use external/internal ingress or no ingress. A queue-only worker does not need a public HTTP endpoint. Correct RBAC cannot repair a private DNS name resolving incorrectly or a blocked outbound path to a dependency. Do not turn on public access before establishing which layer is failing.

A **revision** is an immutable version of an app's revision-scoped configuration. A **replica** is an executing instance of a revision. These are not synonyms.

Settings have two scopes. **Revision-scoped** settings belong to a saved version: changing them creates a new revision. **Application-scoped** settings belong to the app across revisions: changing them does not by itself create a new revision.

| Setting | Resource-template location | Effect of a change |
|---|---|---|
| Container image, environment variables, CPU/memory, scale rules | `properties.template` | Creates a new revision with those settings |
| Ingress, traffic weights, revision mode, registry credentials | `properties.configuration` | Updates application-wide configuration without creating a revision |
| Secret definitions/values | `properties.configuration.secrets` | Does not create a revision; restart an existing revision that must load the changed secret |

The environment-variable **reference** to a secret belongs to the revision's container template; the named secret's **value** belongs to application configuration. This distinction explains why changing an image creates a new version while rotating the referenced secret value does not.

<details>
<summary>Example: distinguish a release, a traffic change, and a secret update</summary>

Start with healthy revision `r1`, running image `v1`. Change the image to `v2`: the platform creates revision `r2`. In multiple-revision mode, changing HTTP traffic from 100% `r1` to 90% `r1` / 10% `r2` changes application configuration; it does not create `r3`.

Now update the named secret `db-password`. That changes the application-level secret, not the immutable revision template. Existing processes do not automatically reread an environment variable. Restart the affected revisions, or deploy a suitable new revision, following the selected secret mechanism's behavior. Changing the environment-variable reference itself is a template change and creates a revision.

**Common mistake:** moving traffic back to `r1` restores its image/template, not yesterday's application-wide secret value. A rollback needs compatible database and secret/configuration changes too. W2 provides the full YAML nesting for this distinction.

</details>

In single-revision mode, the platform manages the active revision transition. Multiple-revision mode enables HTTP traffic splitting and canary scenarios. Keep an older healthy revision available when planning a rollback. Traffic rollback does not roll back a database migration or external side effect.

**KEDA** drives scaling from HTTP concurrency or supported event sources such as Service Bus queue length. A useful queue-backed scaling configuration needs the correct event source, authentication/identity, metadata, threshold, and min/max replicas.

Scaling a worker and authorizing the worker to receive messages are separate concerns. Even a scaler that can read queue metrics does not prove that the application has the permissions it needs.

Scale-to-zero requires a rule that can reactivate the app from an external signal. CPU/memory alone are not suitable for waking a completely stopped workload. The current scaling guidance calls for single-revision mode with non-HTTP event scale rules; use multiple-revision traffic splitting for a separate HTTP canary exercise.

Set maximum replicas to protect downstream systems, not just to maximize throughput. More consumers can overwhelm a database or exhaust its connection limit. Minimum one replica can reduce cold-start exposure but adds idle cost.

W2 shows the actual `configuration`/`template` nesting, a Service Bus scaler's queue metadata, and the difference between scaler identity and the worker's SDK access.

**References:** C-REV, C-SCALE, C-TROUBLE.

### 2.4 AKS manifests and application management - C6

![Probe comparison: startup allows initialization; readiness controls traffic eligibility; liveness can restart an unhealthy container.](assets/diagrams/aks-probes.svg)

![AKS request path: client through optional ingress and a Service to the application pod.](assets/diagrams/aks-routing.svg)

<mark class="study-highlight">Choose AKS when the scenario requires Kubernetes APIs, custom controllers, or cluster-level control.</mark> That control comes with operational responsibilities beyond Container Apps.

Know these resources:

| Resource | Purpose | Common mistake |
|---|---|---|
| Deployment | Desired replicas and rolling updates for pods | Selector does not match pod-template labels |
| Pod | Unit of scheduled containers | Treating a pod IP or local file as permanent |
| Service | Stable access to selected pods | Selector or `targetPort` is wrong |
| ConfigMap | Nonsecret application configuration | Putting secrets in it |
| Secret | Kubernetes secret object | Assuming base64 encoding alone is encryption/security |
| Namespace | Logical scope for resources | Diagnosing the wrong namespace |

**Requests** inform scheduling; **limits** constrain runtime resource usage. Insufficient requests/available capacity can leave pods Pending. Excessively low memory limits can produce OOM kills. CPU limits may throttle rather than terminate a process.

A readiness probe controls eligibility to receive traffic. A liveness probe can restart a stuck container. A startup probe allows slow startup before liveness/readiness checks take over. A pod being Running does not mean it is Ready or reachable.

Image-pull permission belongs to the identity used for pulling images, which is not necessarily the application's workload identity used to call data services.

**References:** C-MANIFEST, C-SERVICE, C-AKS.

### 2.5 Diagnose end-to-end connectivity - C7

![Connectivity ladder: trace DNS and routing, TCP and TLS, ingress and Service routing, then application and dependency access.](assets/diagrams/container-connectivity.svg)

<mark class="study-highlight">Follow the request path rather than randomly restarting components</mark>:

**Client -> DNS -> network/TLS -> ingress -> service/routing -> ready endpoint -> container port -> process -> dependency.**

Read-only Kubernetes commands worth recognizing:

```bash
kubectl get deployments,pods,services -n ai200-lab
kubectl describe pod YOUR_POD_NAME -n ai200-lab
kubectl logs YOUR_POD_NAME -n ai200-lab
kubectl logs YOUR_POD_NAME -n ai200-lab --previous
kubectl get events -n ai200-lab --sort-by=.metadata.creationTimestamp
kubectl get endpointslices -n ai200-lab
```

```powershell
kubectl get deployments,pods,services -n ai200-lab
kubectl describe pod <pod-name> -n ai200-lab
kubectl logs <pod-name> -n ai200-lab
kubectl logs <pod-name> -n ai200-lab --previous
kubectl get events -n ai200-lab --sort-by=.metadata.creationTimestamp
kubectl get endpointslices -n ai200-lab
```

| Symptom | First useful evidence |
|---|---|
| `ImagePullBackOff` | Pod events; image name/tag, permissions, registry connectivity |
| `CrashLoopBackOff` | Current/previous logs; startup/configuration/exit status |
| Pending | Scheduler events; capacity, requests, affinity, volumes |
| Running but no traffic | Readiness, Service selectors/endpoints, target port, ingress |
| Container Apps revision unhealthy | Revision system logs, console logs, probes, port |
| Slow requests after scale-out | Dependency latency, connection pool usage, throttling |

Do not start by widening firewalls or granting broad roles. First distinguish networking, identity, routing, and process errors.

## 3. Develop AI solutions with data management services

![Vector retrieval combines an authorized request, a compatible embedding, scoped filters, and a vector store.](assets/diagrams/vector-retrieval.svg)

### 3.1 Embeddings, similarity, and retrieval

![Parallel retrieval paths: ingestion stores scoped compatible embeddings; retrieval authorizes scope, embeds the query, and performs filtered search.](assets/diagrams/retrieval-lanes.svg)

![Synthetic 2D vector geometry: query is 1,0; A is 0.8,0.6; B is 0,1; C is -1,0. Their cosine distances are 0.2, 1, and 2, respectively.](assets/diagrams/vector-geometry.svg)

An embedding is a numeric representation produced by a model. Semantically related inputs should occupy nearby positions in that model's vector space. <mark class="study-highlight">A vector index accelerates finding neighbors; it does not create embeddings or generate an answer.</mark>

The ingestion pipeline is usually **parse -> chunk -> embed -> store text/vector/metadata**. The query pipeline is **authorize -> embed query -> retrieve filtered candidates -> assemble context -> optionally generate -> cite sources**.

Keep the embedding model/version, dimensions, preprocessing, and distance metric consistent. Two vectors can have equal lengths yet come from incompatible embedding spaces. A model change generally requires a controlled re-embedding/index migration, not merely changing one environment variable.

| Metric | Interpretation | Watch out for |
|---|---|---|
| Cosine similarity | Directional similarity; larger is more similar | Distinguish similarity from cosine distance |
| Cosine distance | Commonly `1 - cosine similarity`; smaller is nearer | Do not sort descending when you want closest |
| L2/Euclidean distance | Geometric distance; smaller is nearer | Magnitude and normalization affect ranking |
| Inner product | Dot-product affinity under the model's conventions | Some databases expose negative inner product for ascending index order |

**Exact search** compares against all relevant vectors and gives an exact nearest-neighbor baseline for that metric. **Approximate nearest-neighbor search** trades some recall for speed/resources. Quantization introduces another possible source of ranking differences.

Measure recall@k against exact results on a representative dataset, along with p95 latency, throughput, memory, and cost. A fast query returning unauthorized documents or irrelevant chunks is not a successful retrieval system.

!!! warning
    For tenant isolation, derive the tenant/access filter from trusted authorization context. Do not trust a caller-supplied tenant ID by itself. Keep access filters in retrieval; fetching globally and hiding forbidden results afterward risks leakage and poor recall.

**References:** D-COSMOS-VECTOR, D-PGVECTOR, D-REDIS-VECTOR.

### 3.2 Cosmos DB for NoSQL - D1-D4

#### Data model, SDK, and partition-aware queries

![Cosmos DB hierarchy: account, database, container, item; a point read requires both item ID and partition key.](assets/diagrams/cosmos-model.svg)

Understand account -> database -> container -> item. The partition-key choice affects distribution, request routing, and hot-partition risk. <mark class="study-highlight">A point read identifies an item by both its ID and partition-key value</mark>; `id` alone is not a global lookup mechanism.

Illustrative Python against an existing container partitioned by `/tenantId`:

```python
import os
from azure.cosmos import CosmosClient
from azure.identity import DefaultAzureCredential

with CosmosClient(
    os.environ["COSMOS_ENDPOINT"],
    credential=DefaultAzureCredential(),
) as client:
    container = client.get_database_client("ai200").get_container_client("chunks")
    item = container.read_item(item="chunk-1", partition_key="tenant-a")
    results = container.query_items(
        query="SELECT c.id, c.text FROM c WHERE c.tenantId = @tenant",
        parameters=[{"name": "@tenant", "value": "tenant-a"}],
        partition_key="tenant-a",
    )
    for row in results:
        print(row["id"])
```

This prints only synthetic document IDs; do not dump production documents or credentials during diagnosis. Query iterators may fetch multiple pages, so measure the total cost of the logical operation rather than only one response.

#### RUs, indexing, and consistency

![Request-charge accounting: consume every page and sum its reported RU, including pages that contain no items but have a continuation token.](assets/diagrams/cosmos-ru.svg)

![Consistency comparison: strong, bounded staleness, session, consistent prefix, and eventual provide different read guarantees.](assets/diagrams/cosmos-consistency.svg)

A request unit measures normalized resource work. Optimize the operation before buying more throughput:

1. Use a point read when ID and partition key are known.
2. Route a query to the relevant partition when appropriate.
3. Filter on indexed properties and project only needed fields.
4. Review indexing policy; indexing every large property increases write cost.
5. Inspect query metrics, RU charges, throttling, and hot partition behavior.
6. Increase throughput only when justified by the measured workload.

Know the five consistency levels: **strong, bounded staleness, session, consistent prefix, eventual**. Session consistency offers session-scoped guarantees such as read-your-writes when the session context/token is preserved. It is not the same as globally strong consistency. Strong/bounded-staleness reads can have higher RU costs than weaker levels. Choose a level that meets correctness requirements, not simply the cheapest one.

| Level | Requirement it addresses | What not to assume |
|---|---|---|
| Strong | Read the latest committed version under the service's linearizability guarantee | It is not an unlimited, zero-latency guarantee across arbitrary application operations |
| Bounded staleness | Bound replication lag by configured versions/time under documented topology rules | Ordered but indefinitely stale reads are not sufficient |
| Session | Session-scoped read-your-writes and related guarantees with the relevant session context | Another independent client automatically has your latest session token |
| Consistent prefix | Reads observe an ordered prefix of writes | A configured maximum age or latest-write guarantee |
| Eventual | Replicas converge when there are no new writes | An immediate bound on staleness or read-your-writes |

For writes A -> B -> C, seeing A -> B while temporarily missing C illustrates an ordered prefix; seeing C before its preceding sequence is not that guarantee. Consistency does not create an atomic business transaction spanning unrelated partitions/services. Per-request consistency overrides cannot arbitrarily strengthen a weaker account guarantee.

Indexing also includes scalar/composite choices. A query ordering by multiple properties can require a matching composite index; a vector index is not a substitute. Keep the specific query shape and required filter/order paths in view when changing indexing policy.

SDK queries are lazy and paged. Constructing an iterator is not the same as executing the full query. A page/continuation boundary is not necessarily a business batch boundary, and a final response's RU header is not automatically the sum of all requests. W3 demonstrates writes, parameterized vector retrieval, and per-response RU accumulation.

429s can indicate insufficient throughput or uneven partition pressure. Unlimited immediate retries worsen the problem. Honor SDK backoff and investigate request distribution.

#### Vector policy versus index policy

![Vector-policy comparison: the vector contract defines representation and similarity; the index policy defines the search structure.](assets/diagrams/vector-policy-index.svg)

<mark class="study-highlight">The vector embedding policy states vector path, type, dimension count, and distance function. The vector index policy states how that path is indexed.</mark> They must agree with the stored vectors.

For a tiny three-dimensional mechanics exercise:

```json
{
  "vectorEmbeddings": [
    {
      "path": "/embedding",
      "dataType": "float32",
      "dimensions": 3,
      "distanceFunction": "cosine"
    }
  ]
}
```

The corresponding `indexing_policy` can include:

```json
{
  "indexingMode": "consistent",
  "automatic": true,
  "includedPaths": [{"path": "/*"}],
  "excludedPaths": [{"path": "/embedding/*"}],
  "vectorIndexes": [{"path": "/embedding", "type": "flat"}]
}
```

These are two separate container-creation arguments, not two complete deployment templates. Check current API/SDK requirements before changing an existing container.

Query shape:

```sql
SELECT TOP 5 c.id, c.text, VectorDistance(c.embedding, @queryVector) AS score
FROM c
WHERE c.tenantId = @tenant
ORDER BY VectorDistance(c.embedding, @queryVector)
```

Pass both parameters through the SDK; pass the partition key when it matches the query scope. Keep `TOP N` bounded.

Current documented index distinctions:

| Index | Characteristic | Current documented caution |
|---|---|---|
| `flat` | Exact brute-force over unquantized vectors | Up to 505 dimensions |
| `quantizedFlat` | Exhaustive search over compressed vectors | Quantization can change recall; up to 4096 dimensions |
| `diskANN` | Approximate nearest neighbors | Recall/latency/RU tradeoff; up to 4096 dimensions |

Current documentation says quantizedFlat/diskANN need at least 1,000 indexed vectors for quantization; smaller datasets fall back to a scan. A tiny teaching dataset is therefore not a useful performance benchmark. Verify live limits rather than treating this table as permanent.

#### Change feed processing

![Change-feed replay window: a durable effect may commit before its checkpoint; a crash between them can repeat the effect.](assets/diagrams/changefeed-replay.svg)

Change feed can drive downstream embedding updates, projections, and cache invalidation when source items change.

Know the processor architecture: **monitored container + lease container + compute instances + change handler/delegate**. Leases coordinate partition-range work and checkpoint progress. Multiple instances cooperate; they do not each need to process every change.

Delivery is at least once. Make the handler idempotent and checkpoint only after the durable side effect succeeds. A crash after the side effect but before checkpointing can replay the batch.

!!! note
    **Python caveat:** the processor library is documented for .NET/Java, not Python. For Python, study the pull model with your own continuation/checkpoint management or use the Azure Functions Cosmos DB trigger, which manages processor integration for you. Recognize the processor concepts even when your implementation language uses a different entry point.

For the Functions alternative, configure the supported retry policy and plan for exhausted retries/terminal failures. An uncaught exception is not proof of indefinite replay. W7 explains trigger ownership; **W12 implements** the bounded retry decorator, durable Blob batch journal, PostgreSQL version-aware projection, pending-batch recovery, and source reconciliation when an outage prevented journaling. Retained versioned tombstones prevent stale replay from resurrecting deleted content.

The default/latest-version feed concerns inserts and updates, not a complete audit trail of every intermediate version or a universal delete stream. All-versions-and-deletes support has separate prerequisites/status. Do not assume every deletion will invalidate a cache through the default mode.

**References:** D-COSMOS-PY, D-COST, D-CONSISTENCY, D-COSMOS-VECTOR, D-FEED, D-PULL, I-FUNC-FEED, I-RETRIES.

### 3.3 Azure Database for PostgreSQL and pgvector - D5-D10

#### Schema and secure client access

![PostgreSQL path: define constraints and vector types, connect securely, bind query values, then finish the transaction and return the connection.](assets/diagrams/postgres-contract.svg)

Use PostgreSQL when relational integrity, joins, transactions, and SQL access belong alongside the vectors. A useful chunk table contains a stable chunk ID, tenant/document ID, text, embedding, source metadata, timestamps, and an embedding model/version marker.

Use suitable column types and constraints. Store frequently filtered fields such as tenant ID as typed columns where appropriate; avoid placing everything in unindexed JSON. A B-tree metadata index and a vector index solve different access patterns.

In Python, `psycopg` is a PostgreSQL driver; the `pgvector` adapter can register vector serialization. Use bound parameters, TLS validation, and credentials supplied securely. If using Entra tokens, connection establishment must handle token acquisition and expiry correctly; do not bake a short-lived access token into a permanent connection string.

#### Extension and query syntax

![pgvector metric pairs: cosine uses vector_cosine_ops, L2 uses vector_l2_ops, and negative inner product uses vector_ip_ops with their matching operators.](assets/diagrams/pgvector-operators.svg)

In Azure PostgreSQL, allowlist the extension first and then run `CREATE EXTENSION vector` in each database that needs it. The SQL extension name is **vector**, not `pgvector`.

Three-dimensional teaching schema:

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE ai200_chunks (
    tenant_id text NOT NULL,
    chunk_id text NOT NULL,
    content text NOT NULL,
    embedding vector(3) NOT NULL,
    PRIMARY KEY (tenant_id, chunk_id)
);

CREATE INDEX ai200_chunks_tenant_idx ON ai200_chunks (tenant_id);
```

This toy dimension count is not a production embedding recommendation.

```sql
SELECT chunk_id, content, embedding <=> '[1,0,0]'::vector AS distance
FROM ai200_chunks
WHERE tenant_id = 'tenant-a'
ORDER BY embedding <=> '[1,0,0]'::vector
LIMIT 5;
```

Use parameter binding for tenant/vector values in application code. The literal above is for explaining SQL interactively.

| Operator | Meaning | Matching common operator class |
|---|---|---|
| `<->` | L2 distance | `vector_l2_ops` |
| `<=>` | Cosine distance | `vector_cosine_ops` |
| `<#>` | Negative inner product | `vector_ip_ops` |

<mark class="study-highlight">An index with the wrong operator class does not automatically accelerate another distance metric.</mark> Keep the nearest-neighbor distance expression directly in ascending `ORDER BY` with `LIMIT` when expecting an index-compatible query.

#### Index tradeoffs and filtered retrieval

![Search-structure comparison: exact evaluation, HNSW graph traversal, and IVFFlat list probing; schematic, not a measured performance comparison.](assets/diagrams/index-structures.svg)

```sql
CREATE INDEX ai200_chunks_embedding_hnsw
ON ai200_chunks USING hnsw (embedding vector_cosine_ops);
```

**HNSW** builds a graph. It generally has a strong speed/recall tradeoff but costs build time and memory. It does not need IVFFlat-style training data.

**IVFFlat** partitions vectors into lists. It is typically cheaper to build and lighter on memory, but list/probe tuning and representative data matter. Build/training quality matters when the dataset distribution changes.

Increasing `hnsw.ef_search` or `ivfflat.probes` can improve recall at additional work/latency. Do not increase every parameter without a measured target. Settings and newer iterative-scan support depend on installed extension versions.

!!! important
    A metadata `WHERE` clause does not mean every ANN plan will efficiently search only authorized rows first. With selective filters, ANN candidate retrieval can return too few matching rows. Investigate query plans, candidate/search settings, supported iterative scans, partial indexes, partitioning, or exact search for small filtered sets. Never remove the access filter just to obtain k results.

**Run the tuning exercise:** W14 contains the complete 12,000-row/30-query generator and exact-versus-HNSW/IVFFlat recall@10 and p50/p95 benchmark. It checks the actual plan, includes a 1%-selective tenant, prints exact result IDs, and supplies annotated scan/filter/buffer interpretation. A lower latency with poor authorized-result recall is not a successful optimization.

**Azure PostgreSQL DiskANN is a separate extension, `pg_diskann`, not a pgvector index alias.** On a supported server, allowlist `vector` and `pg_diskann`, enable both in the target database, then create `USING diskann (embedding vector_cosine_ops)` for a cosine query. Inspect installed versions and the plan. Query search list `diskann.l_value_is` trades search work against recall; build `max_neighbors`/`l_value_ib` change graph/build resources. Iterative ordering and optional product quantization have separate version/capability constraints; current product quantization documentation marks it Preview. Do not copy Azure-only extension syntax into an ordinary local pgvector image or infer one universal dimension limit across types/versions. W14 explains the controlled comparison and reranking boundary.

#### Compute, memory, storage, and connections

![Capacity arithmetic: 120 connections comprise 96 app connections and 24 reserved; one million 1536-dimensional FLOAT32 vectors contain 6144000000 raw bytes before overhead.](assets/diagrams/capacity-budget.svg)

Use `EXPLAIN (ANALYZE, BUFFERS)` on a safe representative read to inspect actual execution and I/O. `ANALYZE` executes the statement; do not use it casually on expensive or mutating production statements.

| Evidence | Possible response to evaluate |
|---|---|
| CPU-bound distance computations | Reduce unnecessary candidates/dimensions where valid; tune query/index; evaluate more CPU |
| Index/data repeatedly read from disk | Review memory/cache working set and I/O/storage sizing |
| Index build spills or takes excessive time | Review maintenance memory and resource headroom |
| Too many concurrent connections | Reuse clients/pools; bound app concurrency; use PgBouncer where supported |
| ANN misses relevant filtered matches | Tune search effort/filter strategy and measure recall |

Do not assume more vCores fix a wrong query plan or a connection leak.

PostgreSQL connection setup is not free. A function/worker fleet creating one new connection per operation can overwhelm the server. Use a bounded application pool and/or supported PgBouncer. Built-in PgBouncer is documented for General Purpose and Memory Optimized tiers; do not assume the cheapest Burstable option includes it.

An **application pool** lets code borrow and return a limited number of client connections instead of opening one for every request. **PgBouncer** sits between those clients and PostgreSQL and can reuse a smaller set of server connections. These are related but separate layers; keeping many client connections open does not necessarily mean PgBouncer keeps the same number of database sessions assigned.

In **session pooling**, a client keeps one server connection for its connected session. In **transaction pooling**, it keeps one only until its transaction ends. The next transaction can use another server session. A transaction's statements stay together, but state intended to survive *between* transactions becomes unsafe to assume.

| Session-dependent behavior | Why transaction pooling needs care |
|---|---|
| Setting a session option with `SET` and expecting it on later transactions | The next transaction can use a different backend; use a supported transaction-local setting when appropriate |
| Keeping a temporary table for later transactions | The next transaction may not use the session holding that table; a transaction-local, `ON COMMIT DROP` table has a different lifetime |
| `LISTEN` notifications or session-level advisory locks | These require session continuity; do not assume transaction pooling preserves that continuity |
| Prepared statements created by the driver | Protocol-level prepared-statement support depends on PgBouncer version/configuration and driver behavior; it is not the same as SQL `PREPARE` across transactions |

<details>
<summary>Follow two transactions through the pool</summary>

Request A borrows a client connection. PgBouncer assigns server session 7 for `BEGIN ... COMMIT`. At commit, session 7 returns to the server pool. The same client connection's next transaction may use session 12.

That is useful because session 7 can now serve another waiting client. It also explains why "I configured this session earlier" is not a reliable promise about the next transaction. A supported transaction-local setting keeps its intended lifetime explicit:

```sql
BEGIN;
SET LOCAL statement_timeout = '2s';
SELECT 1;
COMMIT;
```

This PostgreSQL example sets a two-second statement timeout only for that transaction. It does not set a permanent option on every connection. It also does not make every session feature compatible with transaction pooling.

Test the actual driver/PgBouncer combination before deployment, including automatic statement preparation. Modern protocol-level support can be enabled in suitable configurations; neither "all prepared statements always work" nor "all prepared statements must always be disabled" is a safe universal rule. See D-POOL and D-POOL-COMPAT for the version/configuration-specific feature matrix.

</details>

Establish a total connection budget across replicas rather than sizing each pool independently.

For example, 120 allowed application connections minus 24 reserved for other users leaves 96. With at most 8 replicas, a pool of at most 12 connections per replica fits that simple budget: `8 * 12 + 24 = 120`. This is a planning ceiling, not a latency or throughput guarantee; also account for deployment overlap and admin/headroom needs.

Estimate raw vector payload as `rows * dimensions * bytes_per_element`. One million 1,536-dimensional float32 vectors alone require 6,144,000,000 bytes, before rows, metadata, indexes, replicas, and headroom. It is a lower bound, not a recommended database memory/storage size. Higher dimensionality increases distance-computation and storage work; reduce it only with a model-supported, quality-validated strategy.

W4 supplies a real Python parameterized query with vector adaptation and a bounded pool. Know which values are parameters, which names are schema identifiers, when a transaction commits/rolls back, and when a borrowed connection returns to the pool.

W14 supplies the next step: inspect the Azure server/SKUs, correlate plans with memory/I/O/connection metrics over one load interval, review price and restart/storage-growth implications, then change one justified resource and repeat the same workload. More resources do not repair an operator-class mismatch, stale statistics, or an unbounded pool.

**References:** D-PG-PATH, D-PGVECTOR, D-PG-TUNE, D-PG-UPSTREAM, D-PG-DISKANN, D-PG-CLI, D-POOL.

### 3.4 Azure Managed Redis - D11, D12

![Cache-aside read paths: cache hits bypass the database; misses read the authoritative source.](assets/diagrams/cache-aside.svg)

#### Cache operations and correctness

![Cache race timeline: a reader fetches v1, a writer commits v2 and invalidates, then the reader repopulates stale v1.](assets/diagrams/cache-race.svg)

![Redis TTL comparison: minus two means missing, minus one means no expiry, and nonnegative values are remaining seconds.](assets/diagrams/redis-ttl.svg)

Redis stores values under **keys**, such as `ai200:tenant-a:document-17`. A string key holds one value; a **hash** holds several named fields under one key, similar to a small dictionary. Commands are the operations sent to Redis; a Python client exposes methods that send those commands.

| Command | What it does | Example |
|---|---|---|
| `SET` | Store or replace a string value | `SET ai200:demo:title "Introduction" EX 60` also expires it after 60 seconds |
| `GET` | Read a string value | `GET ai200:demo:title` returns the text, or a missing-value reply if absent |
| `DEL` | Remove the specified key if present | `DEL ai200:demo:title` returns the number of keys removed |
| `EXPIRE` | Attach/change a key's expiry | `EXPIRE ai200:demo:title 30` expires an existing key in 30 seconds; it does not create a missing key |
| `TTL` | Inspect the remaining expiry in seconds | `TTL ai200:demo:title` distinguishes an expiring key, a persistent key, and a missing key |
| `HSET` / `HGET` | Write/read a named field inside a hash | `HSET ai200:demo:doc title "Introduction"` then `HGET ai200:demo:doc title` |

A **missing key** has no stored value. An **empty string** is a value that exists but contains zero characters. With a decoded Python client, `None` represents a missing string key and `""` represents an existing empty string. Test `value is None`, not just `if not value`, when that distinction matters. <mark class="study-highlight">A cache miss is not a service error.</mark>

<details>
<summary>Read a Redis transcript: missing, empty, expired, and hash values</summary>

These are Redis commands, not Bash/PowerShell commands or Python statements. Enter them into `redis-cli` connected to the disposable local Redis instance from L10. Use only these demonstration keys.

```text
SET ai200:demo:empty ""
GET ai200:demo:empty
GET ai200:demo:missing
SET ai200:demo:short "hello" EX 60
TTL ai200:demo:short
EXPIRE ai200:demo:short 30
HSET ai200:demo:doc title "Introduction" tenant "tenant-a"
HGET ai200:demo:doc title
DEL ai200:demo:empty ai200:demo:short ai200:demo:doc
```

On a fresh run, the first `SET` returns `OK`; its `GET` returns `""`. The missing key returns `(nil)`, not `""`. The second `SET` returns `OK`; an immediate `TTL` is between 0 and 60, depending on elapsed time. `EXPIRE` returns 1 if that key still exists, or 0 if it has already expired. The fresh `HSET` creates two fields and returns 2; `HGET` returns `"Introduction"`. `DEL` reports how many of the named keys still existed, so its result can change if the short-lived key has expired.

A hash is not a JSON document automatically, and `GET` is not the right command for reading a hash field. Use the command matching the stored type; otherwise Redis can report a wrong-type error. Python uses methods such as `cache.get(key)`, `cache.set(key, value, ex=60)`, and `cache.hget(key, "title")`. Binary vector values need the binary-safe client handling shown in L10 rather than the decoded text client below.

</details>

`TTL` returns remaining seconds, **-1** for an existing key without expiry, and **-2** for a missing key. Overwriting a value with ordinary `SET` normally removes the old expiry unless a relevant option preserves/replaces it. A `SET ... EX ...` keeps value and expiry assignment atomic.

**Cache-aside:** read cache -> on miss read source -> populate with a suitable TTL. On a committed source update, invalidate or update the relevant cache entry according to the design. TTL limits staleness; it does not make cache/source updates atomic.

Use namespaced keys such as tenant/document/version, not one global key for different users. Semantic-cache keys/search filters must account for tenant/access policy, model version, and relevant request settings. Similar prompts are not necessarily authorized to share an answer.

Use atomic expiry where appropriate, for example `SET key value EX seconds`, rather than a failure-prone gap between setting a value and attaching its expiry. Add TTL jitter for large populations and control concurrent cache fills to avoid a stampede.

!!! important
    Invalidation has concurrency limits. A reader can fetch an old source value, a writer can commit and delete the cache key, then that reader can repopulate the old value. Deleting after commit alone does not prove linearizable freshness. Versioned keys/validated versions, coordinated writes, or bypassing the cache for strict reads are options depending on the requirement. W5 demonstrates the race locally and explains the guarantees a proposed repair must have.

Expiry is policy-based removal; **eviction** is removal under memory pressure according to the configured policy. Inspect memory/eviction evidence when cache misses suddenly rise. A cache miss is expected; a Redis connection failure should not silently be counted as a healthy hit/miss.

Managed Redis Python connection fragment:

```python
import os
import redis
from redis_entraid.cred_provider import create_from_default_azure_credential

provider = create_from_default_azure_credential(
    ("https://redis.azure.com/.default",),
)

with redis.Redis(
    host=os.environ["REDIS_HOST"],
    port=10000,
    ssl=True,
    credential_provider=provider,
    decode_responses=True,
    socket_connect_timeout=5,
    socket_timeout=5,
) as cache:
    cache.set("ai200:tenant-a:demo", "synthetic-value", ex=60)
    assert cache.get("ai200:tenant-a:demo") == "synthetic-value"
```

Use the port/endpoint supplied by the actual resource. Entra authentication also requires the principal to be authorized as a Redis user; subscription visibility alone is not enough. This text-only example uses decoded responses; binary vector storage needs binary-safe handling.

#### Vector indexing and similarity search

![Redis vector contract: define the schema, encode the required binary vector, apply authorized metadata filters, and interpret the returned distance.](assets/diagrams/redis-vectors.svg)

RediSearch indexes vector fields and metadata over hashes/JSON. You need a vector schema specifying algorithm, numeric type, dimensions, and distance metric. <mark class="study-highlight">Merely storing an array does not create a vector index.</mark>

**FLAT** is exact; **HNSW** is approximate. Query top-k nearest vectors with metadata filters. Ensure stored/query float buffers match the declared type and dimensions. For a `FLOAT32` vector of dimension d, the raw payload contains 4d bytes.

Current Managed Redis documentation says to enable **RediSearch at creation**, select a supported in-memory tier, and use a supported clustering policy. Flash Optimized and OSS clustering are not supported for RediSearch in the checked article. You cannot add the module to an existing instance afterward. Verify these deployment constraints before paying for a cache.

Memory sizing must include vector payload, metadata, index structure, and headroom. Eviction/expiry can change retrieval contents. Decide what is authoritative and what can be rebuilt; do not treat an expiring cache as an unquestioned permanent record.

**References:** D-REDIS-PY, D-REDIS-VECTOR, D-REDIS-MEMORY.

### 3.5 Choose a data service from requirements

![Data-service comparison: choose Cosmos DB, PostgreSQL, or Managed Redis from application contracts, not merely their ability to store vectors.](assets/diagrams/data-service-choice.svg)

| Requirement | Strong starting candidate | Still check |
|---|---|---|
| Operational JSON data and embeddings, partitioned scale | Cosmos DB for NoSQL | Partition design, RUs, index/policy constraints |
| Relational data, transactions/joins, SQL, vectors | PostgreSQL with supported vector extension | Query plan, memory/I/O, pools, extension version |
| Very low-latency cache/session/semantic lookup | Azure Managed Redis | Memory, expiry, durability needs, RediSearch prerequisites |

<mark class="study-highlight">No service wins every workload.</mark> The exam-relevant skill is connecting a requirement to a capability and recognizing its operational costs.

## 4. Connect to and consume Azure services

![Asynchronous processing separates HTTP acceptance, Service Bus buffering, worker execution, and a durable database effect.](assets/diagrams/messaging-path.svg)

### 4.1 Service Bus - I1

![Broker topology: queue workers compete for messages; independent topic subscriptions each receive matching messages.](assets/diagrams/broker-topology.svg)

![Service Bus settlement choices: complete, abandon, defer, and dead-letter have different effects under a temporary PeekLock.](assets/diagrams/servicebus-settlement.svg)

<mark class="study-highlight">Use a **queue** for competing consumers processing work. Use a **topic with subscriptions** when independent consumer groups each need their own copy.</mark> Workers on the same subscription compete for its messages; they do not each receive a separate broadcast copy.

Important fields include message ID, correlation ID, content type, application properties, session ID when used, and time-to-live.

| Receive/settlement choice | Effect |
|---|---|
| PeekLock | Temporarily locks the received message; settle after processing |
| Receive-and-delete | Removes during transfer; failure can lose work |
| Complete | Successful processing; remove message |
| Abandon | Release for another delivery |
| Defer | Set aside for later explicit retrieval, not normal immediate redelivery |
| Dead-letter | Move unprocessable work to the DLQ with diagnostic reason |

Lock duration and message TTL are different. A long-running processor may need lock renewal; giving the message a long TTL does not renew its processing lock. Excessive prefetch can cause locks to expire before work begins.

!!! important
    Process a durable business side effect, then complete. Even then, if completion fails after the side effect succeeded, the message can return. Use stable operation IDs and an idempotency strategy. Broker duplicate detection concerns duplicate sends within its configured window; it does not remove all consumer replay scenarios.

Repeated failures/abandonment or lock expiry can reach the maximum delivery count and move the message to its DLQ. Inspect reason and data, repair the cause, and deliberately replay or dispose of work. Do not blindly loop every DLQ message back into a broken handler.

A minimal processing design should distinguish permanent validation errors from transient dependency failures. Do not catch every exception, complete the message, and report success.

#### Ordering, subscription filters, and replay

![Service Bus reliability map: sessions order within a session, rules filter message properties, subscriptions form independent streams, and repaired messages can be replayed.](assets/diagrams/servicebus-routing.svg)

When related messages require ordered processing, use a session-enabled queue/subscription and a `SessionId` representing the ordered stream, such as a document ID. A session receiver holds the session lock; different sessions can be processed concurrently. Sessions do not remove retries or make external side effects exactly once. Preserve ordering in the handler as well; do not process one session's ordered steps concurrently and assume completion order is guaranteed.

Service Bus subscription filters evaluate **message properties, not the body**. Use application properties for routing metadata. A correlation filter handles equality matches efficiently; SQL filters express more complex supported predicates. Multiple matching no-action rules combine as OR. A new subscription's default true rule admits all messages: remove/replace it when introducing a restrictive filter, or the new restriction will appear ineffective. This is distinct from Event Grid subscription filtering.

Deferred messages are retrieved explicitly using their sequence numbers. A DLQ is a separate subqueue of the queue/subscription, not merely a property queried on normal receive. W6 shows sender/receiver methods, lock renewal, explicit validation dead-lettering, and selecting that subqueue.

**References:** I-BUS, I-BUS-PY, I-BUS-SDK, I-BUS-FILTER, I-BUS-SESSIONS.

### 4.2 Event Grid - I2

![Event Grid delivery lifecycle: publish an envelope, filter a subscription, invoke an idempotent handler, and apply bounded retry or dead-letter policy.](assets/diagrams/eventgrid-delivery.svg)

Event Grid routes notifications that something happened, such as a new document becoming available. <mark class="study-highlight">An event producer publishes to a topic; subscriptions select events and route them to handlers.</mark>

Use event-type filters for kinds of events, subject prefix/suffix filters for resource paths, and advanced filters for supported data/metadata fields. Apply filters at the subscription rather than forcing every handler to receive everything.

For a custom publisher, know the chosen event schema. Event Grid events and CloudEvents use different envelope fields. A CloudEvent typically includes `specversion`, `id`, `source`, `type`, and `data`; an Event Grid schema event has its documented topic/subject/eventType/dataVersion structure. Use the SDK type appropriate to the endpoint/schema.

Push delivery is at least once and has no ordering guarantee. Deduplicate using stable event IDs/operation IDs and design update handlers to tolerate out-of-order data.

Retry policy has limits such as TTL and maximum attempts; the first exhausted bound stops retrying. Not every 4xx is retried. The checked push-delivery article lists webhook 400/401/403/413 as nonretryable. A permanently unauthorized endpoint needs a permission/configuration fix, not a larger retry count.

Configure supported dead-letter storage if event loss on exhausted/nonretryable delivery is unacceptable. Its permissions and availability also matter.

For a **custom webhook**, delivery setup also needs endpoint validation. Under Event Grid schema, handle the documented subscription-validation handshake. CloudEvents uses its documented OPTIONS-based abuse-protection handshake instead. Managed handlers such as a correctly configured Event Grid-triggered Function can handle integration details for you. Validation demonstrates willingness to receive; it does not replace event authentication/authorization.

W8 gives a concrete custom-event publisher and filter configuration. Distinguish publishing permissions, subscription management permissions, and handler/dead-letter destination permissions.

**References:** I-EVENT, I-FILTER, I-EVENT-PY, I-VALIDATE, I-VALIDATE-CLASSIC.

### 4.3 Azure Functions - I3, I4

![Function send ownership: output bindings may send after a handler returns, while an explicit awaited SDK send exposes its outcome inside the handler.](assets/diagrams/functions-ownership.svg)

<mark class="study-highlight">A function has exactly **one trigger**. It can have zero or more input/output bindings.</mark> A trigger initiates execution; an output binding writes data as part of the function's binding behavior.

For Python, understand the recommended v2 decorator model and distinguish it from older `function.json` examples. A typical project has `function_app.py`, `host.json`, `requirements.txt`, and local configuration in `local.settings.json`. Local settings are not automatically your cloud app settings and must not be committed with secrets.

!!! note
    **Do not mix version systems:** Python programming model v2 is not Azure Functions runtime v2. Runtime version, Python language version, programming model, and binding extension/bundle version are separate compatibility choices.

Complete small HTTP function file:

```python
import azure.functions as func

app = func.FunctionApp(http_auth_level=func.AuthLevel.FUNCTION)

@app.route(route="health", methods=["GET"])
def health(req: func.HttpRequest) -> func.HttpResponse:
    return func.HttpResponse('{"status":"ok"}', mimetype="application/json")
```

Function-key authorization is not the same as Microsoft Entra user authentication. Use an identity-based design when the scenario requires user identity or claims.

For bindings, understand the name of the configuration setting, the target entity/resource, direction, trigger behavior, and identity/connection format. Do not hard-code a connection string into a decorator. Where bindings cannot express required behavior or error handling, use an SDK deliberately rather than guessing at binding semantics.

Before deploying, validate the Python/runtime/hosting-plan combination, publish required dependencies, configure cloud app settings, grant data-plane permissions, configure storage requirements for that hosting model, and verify network access. Diagnose indexing/startup failures before changing business code.

| Hosting choice | Study-level decision to recognize |
|---|---|
| Consumption/Flex Consumption options | Event-driven execution/scaling; check Python, networking, deployment, timeout, and cold-start behavior for the actual plan |
| Premium | Prewarmed capacity and richer hosting capabilities when justified by workload requirements/cost |
| Dedicated App Service plan | Allocated plan capacity; configure required always-running behavior rather than assuming consumption semantics |
| Container-based Functions hosting | Container/runtime management and supported deployment/scaling behavior differ from code-only publishing |

An `async def` handler calling a blocking synchronous SDK still blocks its event loop. Use an asynchronous SDK and `await` for the relevant I/O, or the appropriate synchronous execution model. Declaring async alone is not a throughput optimization.

`host.json` configures the Functions host/extensions; `requirements.txt` declares Python dependencies; local/cloud app settings provide environment and binding connections. W7 includes an HTTP-to-Service Bus output binding, identity-setting prefix, and Cosmos DB trigger with a precreated lease container.

Retries depend on trigger and extension behavior; an HTTP error, Service Bus redelivery, and Event Grid retry are different mechanisms. Know who owns each retry.

**References:** I-FUNCTIONS, I-BINDINGS, I-FUNC-OUTPUT, I-FUNC-FEED.

## 5. Secure, monitor, and troubleshoot

![Diagnose the runtime identity, token audience, data-plane permissions, and network path as separate checks.](assets/diagrams/identity-path.svg)

### 5.1 Identity and authorization

![Independent access gates: identify the principal, target the correct audience, authorize the data action, and verify reachability.](assets/diagrams/identity-gates.svg)

Prefer secretless connections with managed identities where supported. <mark class="study-highlight">`DefaultAzureCredential` is a credential chain, not a promise that the same principal is selected everywhere.</mark> A local Azure CLI identity differs from a deployed managed identity.

For a user-assigned managed identity, configure the intended identity explicitly using the supported client-ID settings. Avoid accidentally testing with a more privileged developer principal.

Separate these questions:

1. Which principal obtained a token?
2. Is the token for the correct service/audience?
3. Does that principal have the required **data-plane** access at the right scope?
4. Can the network path reach the service?

!!! important
    Subscription Contributor is not a universal grant to read every service's data or secret. Least-privilege data roles and service-specific authorization remain necessary.

Examples to recognize: **Key Vault Secrets User** reads secret contents in the vault RBAC model; **App Configuration Data Reader** reads configuration data; **Azure Service Bus Data Sender/Receiver** grant the corresponding messaging operations. Cosmos DB for NoSQL has its own native data-plane role assignments; PostgreSQL and Redis also require their service-specific user/database/data permissions. Do not mechanically apply an Azure management role name to every service.

**Reference:** F-IDENTITY.

### 5.2 Key Vault retrieval and rotation - S1

![Credential-rotation timeline: prepare the backing credential, publish a vault version, refresh and verify consumers, then safely retire the old credential.](assets/diagrams/keyvault-rotation.svg)

Use Key Vault for secrets, not as a substitute for every configuration setting. A secret can have multiple versions. <mark class="study-highlight">A version-pinned reference intentionally stays on that version; a versionless retrieval can obtain the current version, subject to client/platform caching.</mark>

!!! warning
    Do not print `value`. The executing principal needs permission to read secrets and a permitted network path.

```python
import os
from azure.identity import DefaultAzureCredential
from azure.keyvault.secrets import SecretClient

with SecretClient(
    vault_url=os.environ["KEY_VAULT_URL"],
    credential=DefaultAzureCredential(),
) as client:
    secret = client.get_secret("ai200-demo")
    value = secret.value
```

Rotation is a workflow, not merely writing a new random value to Key Vault. Coordinate the real backing credential, the vault version, application refresh, overlap/rollback where supported, and verification. A database password stored in Key Vault is useless if it does not match the database's actual password.

W13 implements this coordination as a persistent local simulator: inject crashes between stages, resume in a new process, and verify old credentials cannot be retired until consumers use the new credential successfully. Its two-credential overlap is a capability requirement, not a feature of every service. Real rotation needs authorized service/vault operations, durable job ownership, duplicate-notification handling, consumer verification, and explicit mismatch recovery; it is not one transaction across Azure services.

Identity and token-based authentication can eliminate some secrets, but not every external system supports them.

For App Service platform references, recognize the actual nonsecret reference string:

```text
@Microsoft.KeyVault(SecretUri=https://YOUR_VAULT.vault.azure.net/secrets/ai200-demo)
```

Current App Service documentation says versionless references are cached/refetched on a platform cycle of up to 24 hours; configuration changes or the documented authenticated refresh operation can trigger earlier resolution. This behavior is **not** a universal cache duration for direct `SecretClient` reads, Container Apps references, or every App Configuration provider. Specify the consumer before diagnosing rotation delay.

**References:** S-VAULT, S-ROTATE, S-KV-REF.

### 5.3 App Configuration - S2

![Configuration overlay timeline: load defaults, apply the chosen label, update the sentinel last, then invoke refresh before reading the new view.](assets/diagrams/config-overlay.svg)

Use App Configuration for centralized nonsecret settings, labels/environment variants, and supported feature-management scenarios. A Key Vault reference points to a secret; it is not itself a general permission grant to read that secret.

Labels distinguish variants such as test and production. Avoid selecting an overly broad set that accidentally overlays production with the wrong values.

An overlay commonly loads unlabeled defaults first and then environment-labeled values for the same keys. Selector order matters. A Key Vault reference also requires secret-resolution configuration and the resolver identity's vault access; App Configuration read permission alone cannot fetch the referenced secret. See W9 for selectors and a repeatable refresh example.

Dynamic configuration is not automatically pushed into every Python variable. Configure a refresh policy and invoke the provider's refresh mechanism:

```python
import os
from azure.appconfiguration.provider import WatchKey, load
from azure.identity import DefaultAzureCredential

with load(
    endpoint=os.environ["APPCONFIG_ENDPOINT"],
    credential=DefaultAzureCredential(),
    refresh_on=[WatchKey("sentinel")],
    refresh_interval=30,
) as config:
    config.refresh()
    retrieval_k = int(config["retrieval:k"])
```

The example assumes `retrieval:k` and `sentinel` already exist and the identity has App Configuration Data Reader access. In a long-running application, perform supported refresh checks at request/work boundaries rather than constructing the provider for each request.

<mark class="study-highlight">A sentinel key is changed **after** related configuration updates.</mark> Watching it can trigger a coherent refresh of the loaded collection. A refresh interval controls how often a check can reach the service; it is not a guarantee of an autonomous background poll.

**References:** S-CONFIG, S-REFRESH.

### 5.4 OpenTelemetry and distributed tracing - S3

![Trace tree: one trace has separate API, database, producer, and consumer spans; propagated context connects the consumer to its producer.](assets/diagrams/trace-tree.svg)

![Cross-service tracing connects the producer, message context, worker span, and observability export pipeline.](assets/diagrams/tracing-path.svg)

**OpenTelemetry** helps an application describe what it is doing so you can diagnose behavior across services. It is not the monitoring database itself: the application produces telemetry, and an exporter sends it to a destination such as Azure Monitor.

| Term | Plain-language meaning | Example |
|---|---|---|
| Trace | The connected record of one operation across services | Follow one "answer this question" request through API, database, and worker |
| Span | One timed piece of work inside a trace | A database lookup with start/end time and an outcome |
| Parent and child spans | A relationship showing which work started other work | An API span is parent to the database-call span it starts |
| Attribute | A named value describing a span or resource | `app.retrieval.store = "postgresql"` |
| Span event / status | A timestamped occurrence / the span's outcome marker | Record an exception event and mark a failed operation as an error |
| Resource / service identity | Information identifying the application that produced telemetry | `service.name = "retrieval-api"`; not the managed identity used for authorization |
| Instrumentation | Code or a library that creates telemetry | HTTP instrumentation creates spans around supported requests |
| Processor | SDK logic that handles finished spans before export | A batch processor buffers spans and exports them in groups |
| Exporter | The component that sends telemetry to a destination | Send spans to Azure Monitor, or print them locally with a console exporter |
| Sampling | A policy deciding which traces/spans to record or retain at a particular stage | Keep a fraction of ordinary requests to control telemetry volume |
| Log | An individual recorded event/message | "Request failed" with safe diagnostic fields |
| Metric | A numeric measurement, often aggregated over time | Request count, queue length, or a latency distribution |

Traces answer "where did this operation spend time?", logs help answer "what happened?", and metrics answer "how often/how much over time?". They complement each other; one is not automatically a replacement for the others.

A trace follows one distributed operation. Spans represent work within it. A new random trace for every hop fragments the investigation. **Context propagation** carries identifiers and trace information across a boundary so the next service can continue the same trace. Supported HTTP instrumentation can carry this in headers; a queue producer and consumer need an appropriate message-property propagation path.

<details>
<summary>Follow one request through the tracing pipeline</summary>

Suppose API request A starts a trace. Inside its request span, the API starts a database span and then a message-producer span. The producer injects trace context into the message. Later, the worker extracts it and creates a consumer span in that context. These spans can have different span IDs while sharing the same trace ID and meaningful parent relationships.

An instrumented library or your own code creates the spans. The SDK's provider controls tracing configuration, a processor handles completed spans, and an exporter sends them to the destination. A console exporter prints locally; it does not send anything to Application Insights. A batched exporter pipeline can introduce delay before a completed span appears remotely.

Sampling is another reason a span may not appear. If a hypothetical policy retains only 10 of 100 request spans, counting those stored spans returns 10, not the original 100. Sampling behavior and weights depend on the configured pipeline; use suitable metrics or documented sampling-aware aggregation rather than guessing a multiplier. Keeping every error is not guaranteed merely because sampling is enabled.

**Common mistake:** adding a business field such as `order_id` to two unrelated spans helps search for both but does not connect their trace parents. Propagate the tracing context as well. W10 supplies the runnable local producer/consumer example and shows the actual trace and parent IDs.

</details>

Current documentation describes more than one supported distro path. This illustrative setup uses the existing documented Azure Monitor Python package:

```python
import os
from azure.monitor.opentelemetry import configure_azure_monitor
from opentelemetry import trace

configure_azure_monitor(
    connection_string=os.environ["APPLICATIONINSIGHTS_CONNECTION_STRING"],
)

tracer = trace.get_tracer("ai200.retrieval")
with tracer.start_as_current_span("retrieve-chunks") as span:
    span.set_attribute("app.retrieval.store", "postgresql")
```

Initialize once early in the process. Review framework/library instrumentation support; installing a package does not prove that all downstream calls are captured.

!!! warning
    Use bounded, non-sensitive attributes. Never put secrets, raw prompts, or customer document content into telemetry by default.

For asynchronous workers, propagate/extract context in message properties using the supported framework/SDK path, then create the consumer span in that context. <mark class="study-highlight">A business correlation ID is useful, but by itself does not establish OpenTelemetry parentage.</mark>

Sampling and ingestion delay affect what is visible. Duplicate instrumentation/export pipelines can duplicate telemetry. Missing spans can mean broken propagation, sampling, unsupported instrumentation, exporter configuration, or network/auth problems.

W10 demonstrates a local producer/consumer trace with real inject/extract calls, a service resource name, and a captured error. It also distinguishes a propagated parent context from a user/business identifier and shows why a no-op tracing API alone exports nothing.

**References:** S-OTEL, S-OTEL-PY, S-PROPAGATION.

### 5.5 KQL for logs and metrics - S4

![KQL interpretation pipeline: select the correct table, filter time and resource, transform with known cardinality, and interpret sampling and aggregation weights.](assets/diagrams/kql-pipeline.svg)

![Synthetic metric arithmetic: group sums 100 and 2700 with counts 1 and 9 yield a weighted mean of 280, not the unweighted mean of means 200.](assets/diagrams/weighted-mean.svg)

KQL is a pipeline language, not SQL. Filter early, select useful columns, aggregate with `summarize`, and use time bins for trends.

!!! note
    These examples use **Log Analytics workspace tables** such as `AppRequests` and `AppDependencies`. Application Insights resource-context queries may use `requests`/`dependencies` with different column names. Do not mix schemas.

Failed requests:

```kusto
AppRequests
| where TimeGenerated > ago(1h)
| where Success == false
| project TimeGenerated, Name, ResultCode, DurationMs, OperationId
| order by TimeGenerated desc
```

Request latency trend:

```kusto
AppRequests
| where TimeGenerated > ago(24h)
| summarize ObservedRows=count(),
            P95Ms=percentile(DurationMs, 95)
    by bin(TimeGenerated, 5m), AppRoleName
| order by TimeGenerated asc
```

Sampling-aware estimated request failure rate:

```kusto
AppRequests
| where TimeGenerated > ago(1h)
| summarize Requests=sum(ItemCount),
            Failures=sumif(ItemCount, Success == false)
    by AppRoleName
| extend FailureRatePct = 100.0 * Failures / Requests
```

`count()` counts stored rows. `ItemCount` can represent multiple source items when sampling is applied. The simple percentile query describes observed durations; it is not an unsampled ground truth.

Correlate requests and failed dependencies:

```kusto
let FailedDependencies =
    AppDependencies
    | where TimeGenerated > ago(1h) and Success == false
    | project OperationId, Dependency=Name, Target,
              DependencyDurationMs=DurationMs;
AppRequests
| where TimeGenerated > ago(1h)
| project OperationId, Request=Name, RequestDurationMs=DurationMs
| join kind=inner FailedDependencies on OperationId
| project OperationId, Request, Dependency, Target,
          RequestDurationMs, DependencyDurationMs
```

A join can return several dependency rows per request. <mark class="study-highlight">Do not count those rows as unique requests without aggregation/deduplication.</mark> Use narrower time/resource filters when needed.

Log-based metric analysis requires the relevant metrics/telemetry to have been exported or collected into queryable tables. Not every Azure platform metric appears automatically in `AppRequests`.

Use **AppMetrics** for collected application metric aggregates, with fields such as `Sum`, `ItemCount`, `Min`, and `Max`; use **AzureMetrics** for supported exported platform metrics, with fields such as `MetricName`, `Total`, `Average`, and `Count`. Do not calculate an average of unequal-sized aggregate averages when `sum(Sum) / sum(ItemCount)` is the required mean. W10 includes actual metric queries and a synthetic weighted example with known output.

**References:** S-KQL, S-SCHEMA, S-APPMETRICS, S-AZUREMETRICS.

### 5.6 A reusable troubleshooting method

![Evidence-led diagnosis loop: observe, test a hypothesis, make one controlled change, and verify the original symptom.](assets/diagrams/diagnosis-loop.svg)

State the symptom and scope. Check recent changes. Trace one affected operation. Compare platform health, application logs, dependency telemetry, and service metrics. <mark class="study-highlight">Form a specific hypothesis, make the smallest justified correction, and verify both recovery and the absence of a new failure.</mark>

| Symptom | Distinguish before fixing |
|---|---|
| 403 after deployment | Principal, data-plane role/scope, policy, network restrictions |
| Slow vector retrieval | Connection setup, query plan, filters, index/metric, memory/I/O |
| Repeated messages | Side-effect failure, lock expiry, settlement failure, replay/idempotency |
| Missing trace continuation | Propagation versus sampling versus exporter failure |
| New setting not visible | Label/selection, refresh invocation/interval, cached process variable |
| Stale answer after document update | Source update, index update, cache invalidation, versioned key |

When you can explain these distinctions and reproduce their fixes in the workbook, you are moving beyond fundamentals toward the developer proficiency AI-200 measures.
