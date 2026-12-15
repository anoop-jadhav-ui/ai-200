# AI-200 study guide

**Microsoft Learn first:** the HTML lesson pages begin with selected official text, code, and examples. Our additional explanations, diagrams, and practice are kept below them in **Extra explanation, diagrams, and practice**. Open those notes when a concept or step needs more detail. In this Markdown source, the content below is our annotated teaching layer; the source manifests select the official material used by the HTML build.

[Study guide](02-study-guide.md) | [Labs](03-lab-workbook.md) | [Exam Center](12-exam-center.md)

**Official source layer:** selected Microsoft Learn units are displayed directly in each HTML lesson. The [Microsoft Learn reading companion](assets/official-learn/index.html) also preserves the 28 official Azure course modules, lab instructions, and public knowledge checks. Source links, revisions, and license notices distinguish Microsoft's material from our annotations. This is not a complete offline mirror of all linked documentation.

**How to study:** read a section, close it, explain the decision in your own words, and complete its lab. Examples are learning fragments unless explicitly marked as a complete file. Azure examples require existing resources, installed packages, configured environment variables, network access, and appropriate data-plane permissions. They have not been executed against your subscription.

**Put the concepts into practice:** the [lab workbook](03-lab-workbook.md) includes the required implementation code alongside each lab, collapsed until needed. Practise calling services from Python, configuring builds and scaling, connecting functions to data, and recovering safely from failures. Reading this document alone is not evidence of exam readiness.

**Finding practice and references:** `L` labels identify labs; `W` labels identify their implementation sections. Source links open the relevant documentation directly. Objective labels such as `C1` identify the assessed skill, not additional commands or prerequisites to memorize. Learn the explanation here first, practise in Labs, and consult the linked sources for optional depth and current configuration details.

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

**Local exercise prerequisites:** use Python **3.12 or later**. Our foundation examples run locally with the standard library only: no Azure account, paid service, or third-party package is required. The selected official SDK examples have their own package/runtime prerequisites.

An **interpreter** runs your Python code. <mark class="study-highlight">A virtual environment does not create a virtual machine or isolate the operating system.</mark> The terminal, editor, notebook, and test runner can each select a different interpreter, even when they open the same source file.

An **import** makes a module and its names available to your code; installing a distribution makes library files available to an environment. Those are different operations. `pip` is an installer, not the program that executes your application. <mark class="study-highlight">Running `python -m pip` asks that particular Python to execute its pip module, linking the installation command to the intended interpreter.</mark> A bare `pip` command can accidentally refer to another installation.

Create and enter a new, disposable exercise folder named `python-api-study`, or choose a fresh name if it exists. Follow the official environment-creation steps above once, inside that folder, using Python 3.12 or later and the name `.venv`. Then check which interpreter and pip you will actually use:

```bash
.venv/bin/python --version &&
.venv/bin/python -c "import sys; print(sys.executable)" &&
.venv/bin/python -m pip --version
```

```powershell
.\.venv\Scripts\python.exe --version
.\.venv\Scripts\python.exe -c "import sys; print(sys.executable)"
.\.venv\Scripts\python.exe -m pip --version
```

Choose **Bash** on Linux, macOS, or WSL, or **PowerShell** on Windows; do not mix their path conventions. These checks do not install anything. `-c` runs the quoted Python statement; `sys.executable` reports the interpreter running it. Compare that path with the interpreter selected in your editor, notebook, or test runner.

The executable should end with your exercise folder's `/.venv/bin/python` on Linux/macOS/WSL or `\.venv\Scripts\python.exe` on Windows; pip's location should be inside the same environment. Full interpreter paths avoid activation-policy problems and accidental use of a global Python. **Activation changes shell command lookup; it is not required to use the environment.** The Bash `&&` sequence stops on failure; in PowerShell, check each result before continuing. If environment creation reports that `venv` is unavailable on Linux, install your distribution's Python venv support first.

The standard library ships with Python: `json`, `os`, `asyncio`, `sqlite3`, and the HTTP modules below need **no pip installation**. Later, `.venv/bin/python -m pip install azure-identity` (Bash) or `.\.venv\Scripts\python.exe -m pip install azure-identity` (PowerShell) installs an external distribution into this environment, not every Python on the machine. Distribution names and import names can differ: `azure-identity` is installed, but `azure.identity` is imported. You do not need that external package for this local foundation.

`requirements.txt` records the external dependencies a project needs. <mark class="study-highlight">A virtual environment you happen to have locally is not a deployment artifact or a replacement for declaring dependencies.</mark> Record tested compatible versions for a reproducible project; do not infer them from an unrelated example. `pip freeze` reports installed distributions, including transitive dependencies: libraries installed because another library needs them. It does not explain which ones your application actually needs. Keep your source outside `.venv`; recreate the environment on a new machine instead of copying its directory.

!!! tip
    If `ModuleNotFoundError` occurs, check the exact interpreter, whether the distribution is installed there, and the import spelling. Do not immediately install a package named after an unknown import. Do not name your own files `json.py`, `asyncio.py`, or `azure.py`: they can hide the intended modules. Run Python snippets in this chapter as scripts or in a Python interactive prompt, not as Bash or PowerShell syntax.

If Windows does not recognize `python` but has the Python launcher, try `py -3 --version` and `py -3 -m venv .venv`; use the environment's full interpreter path afterward. If neither command exists, install a supported Python interpreter before this lesson. To run a short snippet, save it in the exercise folder as `practice.py` and use `.venv/bin/python practice.py` (Bash) or `.\.venv\Scripts\python.exe .\practice.py` (PowerShell); replace only that disposable file when moving to the next independent example.

**Check your understanding.** A library imports successfully in the terminal but fails in your editor. What evidence would you compare before changing the installation?

<details>
<summary>Answer and reasoning</summary>

First compare `sys.executable` in the two places. If the editor uses a different interpreter, select the project's environment there. If both use the same interpreter, inspect the installed distribution, import name, and conflicting local filenames. Reinstalling the whole runtime does not address an interpreter-selection mistake.

</details>

**Official reading:** [Python virtual environments](https://docs.python.org/3.12/library/venv.html).

#### P2. Values, dictionaries, lists, and loops

![Nested values: select a list item by position, then a dictionary field by key, then use its value.](assets/diagrams/py-values.svg)

For an API limit, `"5" + "2"` produces `"52"`, while `int("5") + 2` produces `7`. Converting `"five"` raises `ValueError`. A value that looks numeric on screen may still be text; validate or convert the documented representation before using it in a calculation.

`None` commonly represents no value. It is not the text `"None"`, and a field containing it is not the same as a missing field.

The next example combines the lists and dictionaries taught above: one list holds result cards, and each card has named fields. JSON objects commonly become dictionaries and JSON arrays commonly become lists:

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

**Follow the data through the example.** The input is a list of two dictionaries. `documents[0]` selects the first dictionary because list indexes start at zero; `["id"]` then selects that dictionary's ID. Neither document contains a `summary` key. The next two statements therefore produce the implicit `.get` default, `None`, and the explicitly supplied default, `"not supplied"`. These statements do not add a summary to the document.

The bracketed expression is a **list comprehension**, a compact way to build a new list. Read it as: for each `row` in `documents`, keep the row if its score is at least `0.8`, then place its ID in the new list. Only `d1` qualifies. The ordinary `for` loop subsequently visits **both original documents**; the comprehension did not remove anything from the source. `enumerate(..., start=1)` supplies human-facing positions while leaving zero-based list indexes unchanged. An **f-string** evaluates the expressions in braces and inserts their values into display text.

Expected output: `d1`, `None`, `not supplied`, `['d1']`, then `1: d1` and `2: d2`, each on its own line. Use an ordinary `for` loop rather than a comprehension when each item needs several steps or explicit error handling. F-strings are useful for display but not a reason to build SQL by interpolation.

**Required, optional, and explicitly empty are different contracts.**

| Expression or state | Meaning and consequence |
|---|---|
| `row["id"]` | The key must exist; absence raises `KeyError`, exposing an invalid required field |
| `row.get("summary")` | Return the value if present, otherwise `None`; missing and explicit `None` now look alike |
| `row.get("summary", "not supplied")` | <mark class="study-highlight">Use the default only when the key is absent, not when it contains `None`</mark> |
| `"summary" in row` | Test whether the key exists, independently of its value |
| `"summary": ""` | The field exists and contains empty text, not `None` |

If a service returns JSON `null`, parsing turns that value into Python `None`; it does not remove the key. Choose how your UI handles missing, null, and empty values according to the service contract rather than assuming they are interchangeable. Replacing every required lookup with `.get` can turn an informative `KeyError` into a confusing failure much later.

Dictionaries and lists are **mutable**: their contents can change after creation. `second = documents` makes another reference to the same list, not an independent copy. Changing an item through `second` therefore changes what `documents` sees too. `documents.copy()` copies only the outer list; its nested dictionaries are still shared. A **set**, such as `{"d1", "d2"}`, stores unique values. Later we use a set to detect whether an API has returned the same page token twice; do not depend on a set's iteration order.

<mark class="study-highlight">`if value:` tests **truthiness**, not just absence: `None`, `False`, zero, empty strings, and empty collections are false.</mark> `if value is None:` tests for that particular value. Do not write `timeout = configured_value or 30` when zero must be rejected explicitly rather than silently replaced. Python also treats Boolean values as a kind of integer; when an API requires an actual integer, `type(value) is int` avoids accepting `True` as `1`.

**Diagnose the access step, not just the line.** An `IndexError` from `documents[0]` can mean the result list is empty; check whether an empty result is valid before selecting the first item. A `KeyError` from `["id"]` means the selected dictionary lacks that field. A `TypeError` during the score comparison can mean a score arrived as text or `None`. These need different fixes: handle empty results, reject an invalid document shape, or validate/convert a documented numeric representation.

**Check your understanding.** Predict `.get("summary", "not supplied")` for three documents: the key is absent, its value is `None`, and its value is `""`. How would you distinguish all three states?

<details>
<summary>Answer and reasoning</summary>

The results are `"not supplied"`, `None`, and `""`, respectively. The default applies only when the key is absent. Test key membership first, then inspect the value to distinguish missing, null, and empty text. To require a usable ID, keep a required lookup and also validate its type and allowed content.

</details>

**Official reading:** [Python built-in types: dictionaries, truth values, and sequences](https://docs.python.org/3.12/library/stdtypes.html).

#### P3. Functions, arguments, modules, and methods

Apply the function basics above to document filtering. Here the `*` makes the score threshold **keyword-only**, preventing an unexplained positional number in the call:

```python
def select_ids(rows: list[dict], *, minimum_score: float = 0.8) -> list[str]:
    return [row["id"] for row in rows if row["score"] >= minimum_score]

sample = [{"id": "d1", "score": 0.9}, {"id": "d2", "score": 0.4}]
print(select_ids(sample))
print(select_ids(sample, minimum_score=0.3))
```

**Definition is not execution.** The `def` statement creates the function; it does not immediately filter documents. In the first call, `sample` becomes the value referenced by the local parameter `rows`, and the omitted threshold uses `0.8`. The comprehension tests `0.9` and `0.4`, builds `["d1"]`, and `return` sends that list to the caller. Only then does the outer `print` display it. In the second call, `minimum_score=0.3` replaces the default for that call; both documents pass, so the output is `['d1', 'd2']`. The source list is unchanged.

Expected output: `['d1']` and `['d1', 'd2']`. `rows` can be passed **positionally**, meaning its position matches the parameter's position. The `*` makes `minimum_score` **keyword-only**: supply its name, as in the second call. `select_ids(sample, 0.3)` is invalid and raises `TypeError` before the function body runs. This design makes a call easier to read when several options might otherwise be mistaken for one another. The default is used only when the argument is omitted; explicitly passing `None` does not request the default.

**Local names do not guarantee independent data.** Passing a list does not copy it: the caller and `rows` refer to the same object. This helper only reads it and builds a new result. A helper that modified a dictionary inside `rows` would change the caller's document too.

Try replacing this helper's `return` with `print`. The matching IDs appear on screen, but `selected = select_ids(sample)` stores `None`, not that list. This is how a helper can look successful in console output yet fail when another component needs its result.

<mark class="study-highlight">Annotations such as `float` and `-> list[str]` communicate intent to readers and development tools; Python does not automatically validate incoming JSON against them.</mark> The annotation `list[dict]` also does not specify which keys a dictionary must contain. If a score is `"high"` rather than numeric, this function can fail during comparison despite its annotations. Validate external data at the boundary, then let small helpers work with trusted shapes.

<mark class="study-highlight">Avoid mutable defaults such as `def collect(items=[]): ...`: the default list is created when the definition executes and reused across calls.</mark> Use `None` as the default and create a fresh list inside when necessary. Defaults describe a deliberate API choice, not a way to silently repair invalid arguments.

`from urllib.request import Request` imports a particular name. A **class** defines a kind of object and its behavior; an **object**, also called an instance, is a particular value of that kind. In `Request(...)`, you construct an object describing one HTTP request. In `response.read()`, you call a **method**, an operation attached to an object. In a class definition, `self` refers to the current instance; Python supplies it when a caller invokes an instance method. These patterns appear throughout a **software development kit (SDK)**, a library for using a service from code. You do not need to invent a class for every helper.

P12 puts reusable definitions in `foundation_client.py`, imported with `from foundation_client import request_json`. Use the entry-point guard shown in the official module example above for script-only work. Importing still runs unguarded top-level statements: a test importing the HTTP helper must not unexpectedly start a server, make API calls, or provision resources.

**Check your understanding.** Predict `select_ids(sample, 0.3)` and `select_ids(sample, minimum_score=0.3)`. Explain whether adding type hints changes either outcome.

<details>
<summary>Answer and reasoning</summary>

The positional threshold raises `TypeError` before the body runs; the keyword call returns `['d1', 'd2']`. The function deliberately requires a keyword for the threshold. Type hints do not change argument-binding rules or convert inputs. If a correctly called function instead returns `None`, inspect whether every intended success path actually returns a result.

</details>

**Official reading:** [Python function definitions and arguments](https://docs.python.org/3.12/tutorial/controlflow.html#defining-functions) and [scopes and namespaces](https://docs.python.org/3.12/tutorial/classes.html#python-scopes-and-namespaces).

#### P4. JSON, text, bytes, and validation

![Serialization boundaries: Python values become JSON text and UTF-8 bytes; received data must be decoded, parsed, and validated.](assets/diagrams/py-json.svg)

**Serialization** converts a Python value into a transferable representation. **Deserialization** converts that representation back. <mark class="study-highlight">JSON is a text format, not a Python dictionary</mark>. A dictionary exists inside your running Python process; a JSON document is text another process can parse, even if it is written in a different language.

Imagine sending the dictionary `{"id": "d1"}` to an API. The receiver cannot read your program's memory. Your code first creates JSON text, then **encodes** that text as bytes for the network. An encoding, here UTF-8, defines how characters map to bytes. The receiver reverses those steps and checks the result. The example below follows that round trip without contacting a server.

```python
import json

original = {"id": "d1", "enabled": True, "note": None, "tags": ["study"]}
text = json.dumps(original, allow_nan=False)
body = text.encode("utf-8")
restored = json.loads(body.decode("utf-8"))
print(restored == original)
print(len("caf\u00e9"), len("caf\u00e9".encode("utf-8")))
```

**Track the representation at each step.** `original` is a Python dictionary containing text, a Boolean, `None`, and a list. `json.dumps` returns a Python string containing JSON text: the Boolean is represented as `true`, and `None` as `null`. `text.encode("utf-8")` returns a `bytes` value. On the way back, `decode` recovers text and `json.loads` parses that text into Python values. Equality is `True` because this dictionary contains types that round-trip as shown; this is equality of contents, not proof that both names refer to the same object.

Expected output: `True`, then `4 5`. In the second print, `"caf\u00e9"` is the four-character text `café`; the `\u00e9` escape denotes one character, `é`. Its UTF-8 representation occupies two bytes, so all four characters occupy five bytes. <mark class="study-highlight">HTTP sends **bytes**: `Content-Length` is the encoded byte length, not the number of characters.</mark> Counting characters can work accidentally for plain ASCII and fail when a user enters accented text.

`dumps` returns a string; `loads` parses a representation into Python values. `dump`/`load` operate on a file-like object instead. JSON uses `true`, `false`, and `null`, whereas Python uses `True`, `False`, and `None`. A Python dictionary's printed form, with single quotes, is not valid JSON. Do not repair it by replacing quote characters; use the serializer, which also handles escaping correctly.

**Three boundaries can fail independently.**

| Boundary | What success proves | What it does not prove |
|---|---|---|
| Decode bytes using UTF-8 | The bytes are valid for that encoding | The text is JSON |
| Parse JSON text | The text has valid JSON syntax | The value is an object or contains the fields your app needs |
| Validate the application shape | Required containers, fields, types, and limits match your contract | The data is authorized for this user or factually correct |

For example, `{"items": "not a list"}` is syntactically valid JSON but an invalid page for our client. A valid JSON array is also not a valid response if the contract requires an object containing `items`. <mark class="study-highlight">Check the outer type, required fields, nested item types, and permitted limits before accessing them.</mark> A missing required field is an error, not an empty successful result. Limit untrusted response sizes before parsing, as the complete local client does in P12.

Do not serialize twice: `json.dumps(json.dumps(original))` describes a JSON **string containing JSON text**, not the original JSON object. One parse then produces text where the receiver expected a dictionary. When an HTTP library offers a parameter that serializes JSON for you, pass it the Python value according to that library's contract; do not also serialize it yourself.

`datetime` objects are not automatically JSON serializable: convert a timestamp to a documented format, normally an ISO-8601 string with a timezone, such as `2026-01-15T10:00:00+00:00`. Binary content may require a service-defined encoding rather than JSON. `allow_nan=False` prevents **emitting** non-standard `NaN`/infinity values; it does not turn the decoder into a complete schema or numeric validator. Later, embeddings will use lists of numbers: validate that every element is numeric and finite, and that the list has the required number of elements, before sending it.

**Check your understanding.** A response parses successfully but its `items` field contains a string. Identify the last successful boundary and the check that should reject it. Would retrying or treating the string as a list repair the contract?

<details>
<summary>Answer and reasoning</summary>

Parsing succeeded: neither a network failure nor invalid JSON is established. The application shape is wrong. Reject it with a clear validation error and investigate the endpoint/version and response contract rather than iterating characters as documents. Retrying an unchanged invalid representation is not a contract repair.

</details>

**Official reading:** [Python JSON encoding and decoding](https://docs.python.org/3.12/library/json.html).

#### P5. Environment variables and required configuration

![Configuration decision: stop clearly for missing or invalid required settings; use only values that pass validation.](assets/diagrams/py-config.svg)

A missing test setting must not silently redirect a learning script to production. Require the intended service address, or **endpoint**, rather than embedding a production address or credential as a fallback.

An **environment variable** is a named setting made available to a process by its environment, often by its parent shell or hosting platform. It is not a Python variable, although Python can read it and assign its value to one. <mark class="study-highlight">Environment variables arrive as **strings**, not integers or Booleans</mark>. Reading a value, parsing its representation, and validating its meaning are separate steps:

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

**Walk through the success path.** This is a **configuration fragment** to use after setting the named variables, not a command that contacts a service. With `SERVICE_ENDPOINT` set to an intended service address and `TOP_K` set to `"5"`, `os.environ[name]` reads the endpoint text. `.strip()` removes leading and trailing whitespace; the helper returns the nonempty result. `int(...)` converts the result-limit text to the integer `5`, and the range check accepts it. There is no printed output: the resulting Python variables are ready for later code.

**Follow each rejection path.** Missing `SERVICE_ENDPOINT` raises `KeyError` with the setting name before `.strip()` runs. A whitespace-only value becomes empty and raises the explicit `ValueError`. A missing `TOP_K` uses an intentional optional default; `"many"` fails integer conversion, and `"0"` or `"101"` converts successfully but fails the permitted range. These checks serve different purposes. A parsed integer is not automatically a safe or meaningful limit.

The helper only proves that the endpoint is nonempty, **not** that it is a valid, trusted URL. Before building a real client, apply the service's rules for scheme, host, and permitted paths; P12 validates the local example's endpoint. `.strip()` is appropriate for these settings, but do not trim an arbitrary password or token unless its documented format permits it: whitespace might be meaningful.

<mark class="study-highlight">`bool("false")` is `True` because the string is nonempty.</mark> For a Boolean setting, normalize text deliberately if the contract permits it, validate an allowed set such as `"true"`/`"false"`, then compare with the accepted true value. Reject unrecognized values such as `"flase"` instead of quietly disabling a feature. Configuration mistakes are easier to diagnose at startup than halfway through a user's request.

For the complete local project we use the more specific `STUDY_API_ENDPOINT`, so it does not replace an existing application's `SERVICE_ENDPOINT`. In Bash, use `export NAME='value'`; in PowerShell, use `$env:NAME = 'value'`. Both change the current process environment and what new child processes inherit. Another terminal has its own environment. Changing a setting does not automatically update an already constructed SDK client or a previously copied Python variable. Set it in the terminal that launches the program, then restart the program if necessary.

**Separate configuration storage from secret protection.** An endpoint is not a credential, but it can reveal internal names and remains environment-specific. Passwords, keys, connection strings, and tokens are sensitive: keep them outside source, images, notebooks, screenshots, logs, and command history. <mark class="study-highlight">Environment variables separate values from source code; they do not encrypt them or prevent a process/debugging tool with sufficient access from reading them.</mark> Logging the entire environment defeats that separation.

Managed identity/token credentials are preferable where the service supports them: a workload can obtain a token without an embedded long-lived application secret. Identity still needs the correct permissions, which later Azure lessons explain. A `.env` file is not automatically loaded by Python and is not a secret vault. If a development tool loads one, keep secrets out of version control; ignoring the file does not erase a secret already committed.

**Check your understanding.** Predict the outcomes of `TOP_K="0"` and `TOP_K="many"`. Which check rejects each, and why not silently replace either with `5`?

<details>
<summary>Answer and reasoning</summary>

`"0"` converts to an integer but fails the permitted range of 1–100; `"many"` fails integer conversion. Both raise `ValueError` at different checks. Do not substitute `5` just because zero is falsey or parsing failed: that would conceal a configuration error. Fix the setting and restart the process rather than adding a broad catch that makes startup appear healthy.

</details>

**Official reading:** [Python process environment](https://docs.python.org/3.12/library/os.html#os.environ).

#### P6. Exceptions, tracebacks, and safe logging

![Failure classification: code, input, network, and HTTP failures need different handling and safe diagnostic evidence.](assets/diagrams/py-errors.svg)

A **traceback** shows the calls leading to the failure. Each listed frame identifies a file, line, and function involved in the call chain. Read the final exception type/message to identify the failure category, then inspect the relevant entries in your own code and the values/contract at that boundary. A line inside a library can be where an invalid input is discovered, not where your application made the original mistake. <mark class="study-highlight">Do not replace every failure with `None`, `[]`, or `"success"`</mark>: that hides broken configuration and unavailable dependencies. An empty document search should mean "no matches," not "the database could not be contacted."

The input-validation pattern above can give callers a clearer message **without losing the original cause**:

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

Expected output is `5`. Now call `parse_limit("five")`: `raise ... from error` adds the limit-specific message and preserves the conversion failure in the exception chain. Compare it with `"0"`, which fails the later range check without that chained cause. Passing `None` raises an uncaught `TypeError`; the string annotation does not validate callers. Use these differences to find the failed step rather than treating every rejected input as the same error.

**Choose a boundary that can make a decision.** This helper can explain a conversion failure but cannot decide whether a user should retry a form or whether a server should refuse to start. Its caller owns that policy. Catch only exceptions you can handle at that boundary: show an input correction, translate to an appropriate API error, release a resource, or let the failure propagate. Keep a `try` block focused so that a handler intended for one conversion does not accidentally disguise an unrelated bug from many lines later.

Put cleanup in `finally` or a context manager so it also happens on failure. Cleanup and recovery are different: closing a response does not mean the request succeeded. In a handler, bare `raise` propagates the current exception when the caller still needs to know about it. Returning a success-shaped value instead destroys that evidence.

| Failure family | Meaning | First investigation |
|---|---|---|
| `KeyError`, `ValueError`, `TypeError` | Missing key, invalid value, or inappropriate operation/type | Configuration, schema, calling code |
| `ModuleNotFoundError` | Import cannot be resolved | Interpreter/environment/distribution/import name |
| `urllib.error.URLError`, `TimeoutError` | Connection, DNS, TLS, or timeout-related transport failure | Endpoint/network/certificate/timeouts; inspect the cause |
| `urllib.error.HTTPError` | Server returned an HTTP error response | Status, error contract, request ID; this is a subclass of `URLError` |
| `json.JSONDecodeError`, `UnicodeDecodeError` | Response is not the expected JSON/text representation | Content type, bytes, proxy/error page, service contract |
| SDK-specific service exception | SDK interpreted a service/transport failure | Typed error, status, service diagnostics and request ID |

<mark class="study-highlight">Catch `HTTPError` **before** `URLError` if handling both, otherwise the more general handler consumes the HTTP-specific case.</mark> Do not assume an HTTP error means there was no response; the error object can contain response headers and a body. Similarly, a parsing error after a response arrives does not prove that the service was unreachable. Retrying every exception confuses permanent input/code errors with potentially temporary service conditions.

Use Python's `logging` module for diagnostics; include operation name, status, duration, and a safe request/correlation ID, an identifier that helps connect evidence from the same operation. <mark class="study-highlight">Avoid tokens, full authorization headers, secrets, personal data, and unrestricted request/response bodies.</mark> Exception text can itself contain a URL or payload, so even `logger.exception(...)`, which includes exception information, needs an appropriate redaction/data-handling policy in real applications. Give the user a safe explanation while retaining permitted technical evidence for diagnosis.

**Check your understanding.** A search raises a timeout and your handler returns `[]`. Which two outcomes now look identical to the UI, and what should the handler preserve instead?

<details>
<summary>Answer and reasoning</summary>

The UI can no longer distinguish a successful search with no matches from a failed search. Preserve a failure path so it can offer an honest retry/error state. First identify the failed layer and operation; do not "fix" the display by making every failure look like empty data.

</details>

**Official reading:** [Python errors, exception handlers, chaining, and cleanup](https://docs.python.org/3.12/tutorial/errors.html).

#### P7. `with`, `async with`, and client lifetime

![Resource lifetime: acquire a resource, use or reuse it within its intended scope, then release it even when an exception occurs.](assets/diagrams/py-lifetime.svg)

<mark class="study-highlight">Resources such as files, sockets, and connection pools need deliberate cleanup.</mark> A Python value can refer to something outside ordinary program memory: an open operating-system file, a network connection, or a database session. A **socket** is a network communication endpoint; leaving many open can exhaust the process's resources. A **connection pool** keeps reusable service connections so each operation does not need to create everything again.

Extend the official file example with two observable checks: create without overwriting an existing file, then distinguish **closing** from **deleting** it.

```python
from pathlib import Path

path = Path("study-note.txt")
with path.open("x", encoding="utf-8") as handle:
    handle.write("Synthetic study data\n")
print(handle.closed)
path.unlink()
```

**Walk through ownership and effects.** Run this in your disposable exercise folder. `Path(...)` describes a relative filename; constructing that object does not open or create a file. `path.open("x", encoding="utf-8")` creates the specifically named file exclusively and opens it for text writing. Mode `"x"` refuses to overwrite an existing file. `as handle` names the open file object, and the indented statement writes the synthetic text and newline.

Leaving the indented block closes the file. The variable `handle` still refers to the file object, but that object is now closed; the next statement prints `True`. Finally, `path.unlink()` removes the file. Closing and deleting are separate operations: closing releases the open resource; deleting removes the filesystem entry. Expected output is `True`, and the study file no longer exists after successful completion.

**Cleanup does not mean success or rollback.** If the write raises an exception after opening, the file still closes, but the ordinary file context manager does not swallow the exception. The print and unlink statements after the `with` are then skipped as the exception propagates, so a partially written study file can remain. If the file already exists, opening raises `FileExistsError` before the body runs and the existing file is preserved. Inspect or choose a fresh disposable folder rather than switching to overwrite mode to hide the failure.

This distinction matters even more for services: closing a connection does not undo a document already created or a message already sent. Some context managers deliberately suppress certain exceptions, so `with` is not a universal promise of either suppression or propagation; read the resource's contract. The file example demonstrates deterministic closing, not a transaction that reverses all effects.

For an HTTP response, `with urlopen(...) as response:` releases the response resource on exit. For clients/pools, follow the particular API's lifecycle contract: some support `with`, some expose `close()`, and async versions may require `async with` or an awaited `close()`. <mark class="study-highlight">The component that creates and owns a shared client should arrange its shutdown; a helper borrowing that client should not close it while other callers still need it.</mark>

**Reuse the service client/pool across many operations** when its documented concurrency model allows it. Open a shared client outside a per-document loop and close it when the application component shuts down, not after every item. This preserves connection pooling and avoids repeated setup/token work. A response usually has the short lifetime of one request; a reusable service client can have the longer lifetime of an application component. Do not share a client across threads or event loops unless the library supports that usage.

`async with` awaits asynchronous enter/exit operations; it is not a decorator that makes an arbitrary synchronous client nonblocking. Also, a transaction context and a resource context are not always the same: a SQLite connection's `with` manages commit/rollback but does not itself close the connection. P14 makes both boundaries explicit. Always ask **what exactly is acquired and what exactly does exit do?**

**Read the official async credential example with ownership in mind.** `azure.identity.aio.DefaultAzureCredential` is the asynchronous variant; it owns resources that must be closed with `await credential.close()` or its supported `async with`. If you create both an async service client and a credential, manage both lifetimes: keep the credential alive while the client needs it, close the client first, then close the credential. <mark class="study-highlight">Closing a service client does not generally close a separately supplied credential.</mark> Reuse them within their documented event-loop/application scope rather than creating a new pair for every document. Those official SDK fragments require their packages and a compatible async runtime; they are not extra dependencies for our standard-library local API.

The final official `SecretClient` fragment demonstrates construction only; it does not show shutdown. Likewise, the Blob container-creation fragments in P9 omit their surrounding resource scope. Apply the documented cleanup to both successful and failing operations rather than copying these fragments as complete applications.

**Check your understanding.** If `handle.write(...)` raises, will `handle` close, will the file necessarily disappear, and should the caller receive a success result?

<details>
<summary>Answer and reasoning</summary>

The successfully entered file context closes it; deletion after the block is skipped, so the file may remain. The error still propagates. Cleanup protects resources, not the fiction that the operation succeeded.

</details>

**Official reading:** [Python predefined cleanup actions](https://docs.python.org/3.12/tutorial/errors.html#predefined-clean-up-actions) and [SQLite connection context-manager behavior](https://docs.python.org/3.12/library/sqlite3.html#how-to-use-the-connection-context-manager).

#### P8. Iterators, generators, and pagination

![Lazy pagination sequence: iteration requests a page, consumes its items, and follows a continuation cursor until completion.](assets/diagrams/py-pagination.svg)

An **iterable** can supply an iterator; an **iterator** produces values one at a time and remembers its current position. Calling `iter(...)` obtains an iterator, and `next(...)` requests its next value. A list can be iterated repeatedly by obtaining new iterators; a particular iterator can be exhausted. A `for` loop handles the repeated requests and the normal end-of-iteration signal for you.

This is useful for a search that returns thousands of documents. **Pagination** splits results into smaller pages so the client does not have to receive everything at once. **Lazy execution** delays work until results are requested. These concepts are related but not identical: a local list has no network pages, and a lazy iterator does not by itself guarantee low service cost. The small generator below demonstrates execution timing without making any network request.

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

**Walk through the pauses.** `document_ids()` creates a generator object and assigns it to `ids`; the print inside the function has not happened. The caller therefore prints `created` first. `next(ids)` starts the body, which prints `fetch starts`, reaches `yield "d1"`, supplies that value, and pauses with its position preserved. The outer print displays `d1`. Unlike `return`, `yield` leaves the generator ready to resume.

`list(ids)` repeatedly requests the **remaining** values. Execution resumes after the first yield, supplies `"d2"`, and then reaches the end. The resulting list is `['d2']`, not both IDs. A second `list(ids)` has nothing left to consume and returns `[]`. Calling `next(ids)` without a default after exhaustion would raise `StopIteration`; `for` and `list` treat that as normal completion. To repeat this local sequence, call `document_ids()` again to create a fresh generator; reusing the exhausted object does not rewind it.

**The fetch boundary moves when execution is lazy.** `results = container.query_items(...)` can succeed, but a permission, query, throttling, or network error may occur **while iterating**, when the first or a later service page is fetched. Exact timing depends on the SDK. <mark class="study-highlight">Put the relevant error boundary around consumption, not just iterator creation.</mark> Successful iterator creation is not evidence that every result is accessible.

`list(results)` forces consumption and loads all returned items into memory; it is not free pagination. A UI that needs twenty result cards should not automatically materialize an entire large result set merely to display the first twenty. Conversely, stopping after the first item does not necessarily mean only one item was fetched or billed: an SDK may already have retrieved a whole page, and some clients may prefetch. Item consumption, page requests, memory use, and service billing are different boundaries.

**Do not mix pagination contracts.** The official SQL generator stops when `fetchall()` returns no rows and advances a numeric offset. Our local API instead returns `{"items": [...], "next_cursor": "second-page"}`: follow that token until `null`. <mark class="study-highlight">An empty `items` list need not mean completion if a next token is present.</mark> Treat tokens as **opaque**: do not infer an offset or modify their contents. URL-encode them with a query-parameter helper, not string concatenation.

Keep the query and other required request context consistent when following a token, according to the service's rules. A token is not automatically an authorization credential or a permanent bookmark, and it may expire. Avoid exposing token contents unnecessarily. Page-size options may be hints or maximums rather than a promise that every page has that many items; consult the particular API.

P12 implements the full loop, validates every page, detects repeated tokens, and uses an explicit safety limit. A repeated token can otherwise cause an endless request loop. Page, item, time, and retry budgets help bound work; a page limit alone does not establish a universal currency cost. Inspect the service's request/throughput charging model and diagnostics when estimating cost.

In real large jobs, **checkpoint** deliberately: record safe progress after the corresponding processing is durable, meaning it will survive the failure you are recovering from. Fetching a page is not proof its business effects committed. Saving its next token before processing succeeds can skip work on restart; saving progress later can replay work, so handlers may need to tolerate duplicates. Concurrent changes can affect pagination consistency; consult the particular service's snapshot/continuation contract rather than assuming every API gives a frozen dataset.

**Check your understanding.** A page contains no items but includes a next token. Should the loop finish, and does converting the iterator to a list reduce the number of requests?

<details>
<summary>Answer and reasoning</summary>

Follow the token because this contract signals completion with `null`, not an empty page. Converting to a list requests all remaining results and can trigger every remaining page; it changes when work happens and how much is retained in memory, not whether that work costs anything.

</details>

**Official reading:** [Python iterators and generators](https://docs.python.org/3.12/tutorial/classes.html#iterators) and [Azure SDK page iterators](https://learn.microsoft.com/en-us/python/api/azure-core/azure.core.paging.itempaged?view=azure-python).

#### P9. Synchronous calls, async, and bounded concurrency

![Schematic I/O timeline: three tasks run serially or overlap their waits with a semaphore limit of two; this is not measured latency or CPU parallelism.](assets/diagrams/py-async.svg)

A **synchronous** call finishes or raises before that thread continues. A **thread** is one path of execution inside a process. While a synchronous database call waits, that thread cannot continue to its next statement.

**Start with a familiar screen.** A results page might need a document title, an author profile, and a thumbnail from three services. If your code requests them one after another, it spends time waiting for each response before starting the next. If the requests are independent, their waits can overlap. This is **concurrency**: several operations are in progress during the same period. It does not require three Python instructions to execute at exactly the same instant.

Asynchronous I/O lets other work proceed during supported waits. An **event loop** coordinates these tasks on its thread. <mark class="study-highlight">An `async def` call creates a **coroutine**; the async code must be awaited or scheduled on an event loop to run.</mark> At an `await`, the task can yield while an asynchronous operation waits, allowing other tasks to run. This helps an API wait for several document reads without making every read wait for the previous one; it does not make the database itself faster.

**What yields, and what does not?** Think of the loop as one coordinator moving between work that is ready to continue. When an async network operation is waiting, the coordinator can give another task a turn. Ordinary Python statements between suspension points still run on that thread. An expensive image transformation or a long calculation does not become nonblocking because its function starts with `async def`. Likewise, `await` is not a promise to switch tasks at every occurrence: an awaitable that is already complete may continue immediately.

```python
import asyncio

async def main(limit=2):
    slots = asyncio.Semaphore(limit)
    active = 0
    peak = 0

    async def read_one(name):
        nonlocal active, peak
        async with slots:
            active += 1
            peak = max(peak, active)
            try:
                await asyncio.sleep(0)
                return name.upper()
            finally:
                active -= 1

    values = await asyncio.gather(*(read_one(name) for name in ["a", "b", "c"]))
    assert active == 0
    assert 0 < peak <= limit
    print(values)
    print(f"Peak in flight: {peak} (limit {limit})")

if __name__ == "__main__":
    asyncio.run(main())
```

Expected output: `['A', 'B', 'C']`, then `Peak in flight: 2 (limit 2)`. `sleep(0)` deliberately yields to other tasks; it stands in for a supported I/O suspension, not a real API call or measured latency. `gather` runs the coroutines concurrently and returns results in input order. A **semaphore** limits how many tasks can enter a section: here at most two operations run inside it at once, and the third waits for a slot. That limit protects the service from unlimited simultaneous calls. This small example has only three tasks; for millions of items use a bounded queue/worker design rather than first creating millions of waiting tasks.

**Read the example as a sequence.** `main` creates one shared semaphore, not a separate limit for every document. The generator expression creates three coroutine objects; `*` passes them as separate arguments to `gather`, which schedules them. Two tasks can acquire slots and yield; the remaining task waits for a released slot. `active` counts work **inside** the semaphore, and `peak` records its highest value. `nonlocal` lets the helper update those names in the enclosing function. `finally` decrements the count even on failure; leaving `async with` releases the slot. The assertions check cleanup and the observed bound, not speed. `gather` preserves the input `a`, `b`, `c` order regardless of completion order.

**Bound active work and queued work separately.** <mark class="study-highlight">A semaphore limits work inside its protected region, not the total number of task objects you create.</mark> A bounded worker queue limits how much pending work is held in memory as well. If a million-document import schedules a million coroutines first, a semaphore of two still leaves almost a million objects waiting. Prefer a fixed set of workers taking items from a queue whose maximum size makes the producer wait when it is full. Also distinguish concurrency from a rate limit: two active requests can still produce many requests per second when responses are fast.

`asyncio.run` creates and closes an event loop for a script entry point. In a notebook or runtime that already owns a loop, use its supported async entry pattern, often `await main()`, rather than nesting `asyncio.run`.

<mark class="study-highlight">Putting `time.sleep(...)`, `urllib.request.urlopen(...)`, or a synchronous SDK operation inside `async def` **still blocks the event-loop thread**.</mark> Prefer the library's real async client. If a synchronous, I/O-bound call must be used and its thread-safety contract permits it, it can be offloaded:

```python
import asyncio

async def read_via_sync_client(client, document_id):
    return await asyncio.to_thread(client.read_document, document_id)
```

This is a **translation pattern** for a supplied synchronous client, not a standalone Azure SDK call: method names vary. Offloading does not remove connection limits, service quotas, or thread-safety requirements, and cancellation of the awaiting task does not guarantee that the underlying thread/server operation stops. Async concurrency is not the same as CPU parallelism. Under failure, arrange cleanup and cancellation deliberately; do not catch cancellation just to report success.

**A useful boundary for CPU work.** Ordinary CPU-heavy Python code on the event-loop thread prevents other tasks on that loop from progressing until it yields. Moving suitable work to a process pool, or using a library with a documented execution model, can be a separate design choice; adding more async tasks is not that choice. `to_thread` is primarily a way to keep blocking I/O off the loop, not a general promise of faster CPU calculations.

Do not mix sync and async package variants. For example, `azure.cosmos.CosmosClient` and `azure.cosmos.aio.CosmosClient` have different consumption/lifetime patterns. An async pageable result typically uses `async for`; an ordinary synchronous iterator uses `for`. Follow the specific SDK signature instead of adding or removing `await` at random.

**Read historical version wording cautiously.** The imported Blob README's “Python 3.5+” description of async support is not the supported Python range for a current package release. Check that release's `Requires-Python` metadata and the target host's supported versions before installing or deploying. Our local examples deliberately use Python 3.12 or later; the original Learn wording is preserved rather than silently rewritten.

**Check your reasoning.** Before running again, predict both output lines when you change the final call to `main(limit=1)` and then `main(limit=3)`. What would a stalled async API after adding `urlopen` tell you instead?

<details>
<summary>Answer and reasoning</summary>

The result list stays `['A', 'B', 'C']`; this deliberately yielding three-task example reports peaks of one and three, respectively. The counter makes overlap observable without claiming faster CPU execution or a latency guarantee. A stall after adding synchronous HTTP suggests a blocked event-loop thread: use a compatible async call or a carefully bounded offload, not more tasks. Ordinary `gather` propagates a first exception without itself cancelling every other submitted task; do not assume one failure stopped all outstanding work.

</details>

**Source basis:** the official Python documentation explains [coroutines, tasks, `gather`, and running blocking work in a thread](https://docs.python.org/3/library/asyncio-task.html). The explanations above apply those rules to this small example; they are not performance measurements.

#### P10. HTTP request and response contracts

![HTTP comparison: requests have a method and URL; responses have a status; both can carry headers and an encoded body.](assets/diagrams/py-http.svg)

<mark class="study-highlight">An **API contract** specifies what a caller sends and what the service promises to return.</mark> For an HTTP API:

**HTTP** is the request/response protocol used by these APIs. The client asks for an operation, and the server returns a status plus any response data. Read the next table as one example: a client asks for documents with `GET`; the URL selects the API and resource; headers describe the request; the response tells the client what happened. **HTTPS** adds transport protection using TLS, which encrypts the connection and verifies the server's certificate when correctly configured.

**Connect the contract to a user action.** A user presses "Open document"; your UI calls an endpoint; the service locates and authorizes the document; the UI turns the response into visible content or an error state. The endpoint is the network address at which the API is exposed. In client configuration it often means a base URL; a specific operation adds a route such as `/documents/d1`. Neither "the button worked" nor "the server returned 200" proves that the correct document was shown. You must check the request target and the returned data.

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

**Read the pieces together, not as interchangeable fields.** Host and port choose the destination listener. The path and method select a supported operation; `GET /echo` need not mean the same thing as `POST /echo`. Query parameters supply additional inputs according to that route's contract. Headers describe the message and carry metadata; the body carries the submitted representation. The sample body in the table belongs to a JSON-accepting operation, not automatically to the document GET. A Python dictionary is an in-memory object, whereas an HTTP request body is bytes. Serialization and encoding bridge those two forms.

<mark class="study-highlight">`Accept` says which response representation you prefer. `Content-Type` says what the body you actually sent contains.</mark> Set the latter when sending JSON; do not assume naming a Python variable `json` changes the HTTP encoding.

**Why two representation headers?** Sending JSON does not require the server to respond with JSON unless the API contract says so. For the local echo route, the client serializes a dictionary with `json.dumps`, encodes the resulting text with UTF-8, and declares `Content-Type: application/json`. It also asks for JSON with `Accept`. On return, it checks the actual response content type before decoding. A header can still be wrong: P12 intentionally includes a response claiming to be JSON whose body is not valid JSON.

| Method | Typical purpose | Important qualification |
|---|---|---|
| `GET` | Read a document | Defined as safe/idempotent; do not design business writes into a GET |
| `POST` | Submit a new order | Repetition may create a second order unless the service prevents it |
| `PUT` | Set a document's complete representation | Repeating the same replacement has the same intended effect, not necessarily the same response |
| `PATCH` | Increment a document's view count | Repetition can increment again; retry safety depends on the patch operation |
| `DELETE` | Delete a document | Repetition can return 404 after initial success without changing the intended final state |

<mark class="study-highlight">**Idempotent** means repeating the same operation has the same intended server-state effect as doing it once.</mark> It does not mean every response is identical, the network cannot fail, or authorization can be skipped.

**Separate intended effect from response.** "Set the display title to Study" can have the same final effect when repeated. "Append Study to the activity log" can add a new entry every time. These descriptions help you reason about retry safety; the service's actual contract still decides it. "Safe" for a GET refers to its intended read-only semantics, not a guarantee of no logging, no cost, or unrestricted access.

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

**Make the UI state match the evidence.** A 202 can justify "Upload accepted; processing" but not "Document indexed." A 204 can justify success without a response document. A 200 with a malformed body is a failed contract for a client that requires a JSON object; do not display fabricated empty results as if the search genuinely returned nothing. Preserve the distinction between "no matching documents" and "could not read the response" so a user knows whether to change their search or try again later.

An **ETag** is an opaque representation/version validator. Sending the previously read ETag in `If-Match` can make an update conditional; a stale value may produce 412. A **webhook** reverses who initiates the HTTP call: the service calls your receiver, which must validate/authenticate the delivery and implement its documented acknowledgement/retry contract. Neither pattern removes the need to handle failures.

**Contract checkpoint.** A POST reaches `/echo` with `{"text":123}` and declares JSON correctly. Predict its status and the first repair. How would the evidence differ if the server were stopped?

<details>
<summary>Answer and reasoning</summary>

The transport and JSON syntax are valid, but the field type violates the route's string requirement, so this fixture returns 400. Send a permitted string; changing the port or adding retries cannot repair the type. A connection refusal from a stopped listener has no API status at all: the client never received an HTTP response to interpret.

</details>

#### P11. API authentication, authorization, and network boundaries

![Access gates: runtime identity, token audience, data-plane permission, and network reachability must be checked separately.](assets/diagrams/identity-gates.svg)

<mark class="study-highlight">**Authentication** establishes an identity. **Authorization** decides whether that identity can perform this operation on this resource.</mark> **Network reachability** and TLS are additional checks, not permissions.

**Use three independent questions.** Can the caller reach the correct service securely? Can the service establish who is calling? Is that caller allowed to do this particular operation? A staff badge is a useful identity analogy, but a valid badge does not unlock every room or build a road to the building. In an API, DNS/firewall/routing address reachability; the credential/token mechanism addresses identity; roles and service policies address permission. Their implementation order can vary, and one error message does not reveal the whole chain.

For a token-authenticated service, a caller obtains a token for the intended service/audience and sends it through the service's supported mechanism, commonly the `Authorization: Bearer ...` header over HTTPS. A token for one audience is not a universal Azure password. API keys use the service-defined header/mechanism; do not guess that every service uses the same header.

A **principal** is the user or application identity being granted access. The token's **audience** identifies the service it is meant for. Think of these as separate questions: "Who is calling?" and "Which service should accept this proof?" **Data-plane** permissions allow operations on contents, such as reading a document. **Management-plane** permissions allow resource administration, such as changing the database account's configuration. A deployed app needs the former even when its developer already has the latter.

**Trace a realistic deployment.** Your local script may use a signed-in developer account. The same code deployed to an Azure app may use that app's managed identity: an identity Azure manages for the workload, avoiding an application secret in your code. Granting the developer data access does not grant the workload access. Equally, seeing a database account in the portal does not prove that the workload can query its contents. Check the actual caller, the service's required data permission, and the scope at which that permission is assigned. Start with the narrow operation/resource needed; a broad administrative role is not a sensible default repair.

**Reason from a failed call.** If the deployed app receives 403 while the local script succeeds, record which principal each environment actually selected and compare the relevant role/scope and service restrictions. Repeating your own developer sign-in does not assign the deployed identity a role. If the app instead cannot resolve the private endpoint name, no role assignment fixes that DNS path. If token acquisition fails before the data request, distinguish that failure from a response returned by the target data service. Record safe credential-source/principal metadata where supported, never bearer tokens or secret values.

<mark class="study-highlight">Keep TLS certificate verification enabled.</mark> Check the hostname, certificate chain/trust, DNS, firewall, private endpoint, proxy configuration, and port when a request cannot reach the service. Disabling verification or making a private service public is not a general troubleshooting fix. Set both the intended data permissions and the intended network access.

!!! warning
    Our P12 server has **no authentication and binds only to loopback** for synthetic local study. It is not a production server or a demonstration of Azure identity. Do not place real secrets in it or bind it to a public interface.

Do not put credentials in query strings: URLs commonly appear in access logs/history. Do not forward authorization headers to an arbitrary host supplied in a pagination URL.

**Checkpoint.** A request has a valid token for the database, and the app can reach the endpoint, but its identity has only a resource-management role. What would you verify and change before trying the same data read again?

<details>
<summary>Answer and reasoning</summary>

Data access is not established by that role: determine the database's data-plane role requirements and assign the intended identity the least privilege needed. Signing in again does not grant the missing permission. The reverse is also possible: correct data permissions with a blocked private-network path still produce a failed call. Keep both tests rather than treating successful authentication as an all-purpose connectivity test.

</details>

**Source basis:** Microsoft Learn's [Python application authentication overview](https://learn.microsoft.com/en-us/azure/developer/python/sdk/authentication/overview) explains the distinction between local developer credentials and Azure-hosted workload identities. This local lab does not connect to Microsoft Entra ID or verify an Azure role assignment.

#### P12. Complete local API and client

![Local API sequence: the Python client checks health, follows document pages, and posts encoded JSON to the echo endpoint.](assets/diagrams/py-local-api.svg)

Create these files in the exercise folder from P1. Both files below are complete. Leave the existing container lab's `app.py` separate.

**Keep the official comparisons distinct.** The preserved Functions v1 example uses a separate `function.json` and demonstrates query input, JSON parsing, and a response; v2 is recommended for new Functions apps. The additional official v2 route-parameter section demonstrates decorators and `req.route_params`. Neither is our local server implementation. In particular, the v1 sample assumes that a successfully parsed body has a `.get` method: a valid JSON list or scalar violates that assumption and is not translated into its intended 400 response. Our local `/echo` checks the outer dictionary type before field access. Parsing JSON and validating its application shape are different responsibilities; do not treat the official fragment as a complete production-validation example.

**What you are building:** the server receives HTTP requests; the client makes them. They run in separate terminals so the server can keep listening while the client works. `127.0.0.1` is the **loopback** address, meaning this machine only. You will first see a successful exchange, then deliberately break one part at a time to connect the earlier Python concepts to visible behavior.

**Read the two programs as two roles.** The server owns the supported routes and validation rules. The client owns the request it sends and checks whether the response satisfies its expectations. They do not share Python variables: `DOCUMENTS` stays in the server process, and the client receives newly decoded values from response bytes. This is why a local call can teach a genuine API boundary without an Azure account, a browser, or a remote database.

**API contract:** `GET /health` returns an object; `GET /documents` returns a page of synthetic documents; its `next_cursor` is a string or `null`. `POST /echo` accepts exactly one nonempty string field, `text`, up to 80 characters. It returns an echo and **does not create durable data**. Additional failure routes let you diagnose malformed JSON, unavailability, and one throttled request.

**Predict the successful journey before running it.** There will be four application requests: one health GET, two document-page GETs, and one echo POST. The first page contains `d1` and `d2`; its continuation token is an instruction to fetch another page, not another document ID. The second page contains `d3` and the completion marker `null`. The echo exchanges JSON but stores nothing. These predictions give you something more useful to verify than "the script did not crash."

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

**Walk one GET through the server.** For `/documents?cursor=second%2Fpage`, `urlsplit` separates the route from the query; the route remains `/documents`. `parse_qs` decodes the query value to `second/page` and represents its values as a list, which lets the code reject duplicate cursor parameters. The matching branch selects `DOCUMENTS[2:]`, a list containing the third document. `None` becomes JSON `null` during serialization. That marker tells the client there is no further page. The token happens to be readable here; a real continuation token should normally be treated as opaque, not decoded into a page-number formula.

**Walk submitted text through the server.** On `/echo`, method dispatch reaches `do_POST`. The server checks the route, supported transfer format, declared media type, and byte count before decoding UTF-8 and parsing JSON. Only then can it ask whether the parsed value is a dictionary with exactly one `text` key and a string of length 1–80. <mark class="study-highlight">These are separate gates: valid UTF-8 is not necessarily JSON, valid JSON is not necessarily an object, and an object is not necessarily valid for this route.</mark> The fixture checks string length rather than stripping whitespace; it therefore accepts a space-only string of permitted length. This is a deliberately small contract, not a claim of complete product validation.

**Why bytes and characters have separate limits.** The 4096-byte request bound controls what the fixture will read, whereas the 80-character field rule controls the parsed value. UTF-8 can use multiple bytes for a character, and JSON syntax/escaping contributes additional bytes. `Content-Length` must describe the encoded message, not `len` of the original text field. The `send_json` method gets this right by measuring the finished byte string.

The fixture intentionally uses the standard-library development server, a tiny in-memory dataset, and limited request parsing. <mark class="study-highlight">It is not hardened for untrusted traffic, a complete HTTP implementation, or a recommendation to host production APIs with `http.server`.</mark>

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
    port = parts.port
    if port == 0 or parts.netloc.endswith(":"):
        raise ValueError("STUDY_API_ENDPOINT requires a port between 1 and 65535 when supplied")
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

**Follow the client boundary by boundary.** First, `endpoint_from_environment` requires a root HTTP(S) URL, rather than quietly inventing a missing endpoint. Next, `request_json` combines that root with a caller-chosen route. With no payload it selects GET; with a supplied payload it selects POST and produces JSON bytes. `urlopen` performs the exchange. Inside the response context, the client checks the representation, reads a bounded number of bytes, decodes UTF-8, and parses JSON. Afterward it checks that the result is an object. Successful completion means those checks passed; it does not imply the helper verified every route-specific field. `iter_documents` supplies the extra checks for a page.

Reading `parts.port` validates an explicitly supplied port's numeric syntax and upper bound; the following check rejects zero and an empty explicit port. An omitted port is allowed and uses the scheme's default. Rejecting these configuration mistakes before creating a request keeps them separate from a real network failure. This does not resolve DNS, verify reachability, or authorize an arbitrary host.

The response-size limit prevents this study client from loading an unlimited response body. The pagination loop fetches every page, URL-encodes the literal slash in `second/page`, validates required fields, and ends only at `null`. An empty `items` page with a valid next token would **not** mean completion. <mark class="study-highlight">A repeated token or the 20-page study safety bound fails explicitly rather than returning a success-shaped partial result.</mark> Production bulk jobs need their own deliberate paging/checkpoint limits.

**Trace the lazy page iterator.** Calling `iter_documents(endpoint)` creates a generator; the list comprehension in `main` is what starts consuming it. Initially the cursor is `None`, so the first GET has no cursor query. After validating the first page, `yield from items` produces `d1` and `d2` one at a time. When the consumer asks for more, the generator records `second/page`, fetches the second page using `urlencode`, and produces `d3`. Seeing `next_cursor` equal to `None` returns from the generator. Three items came from two responses; page boundaries and item boundaries are different. If the second request fails, previously yielded items do not make the whole import successful.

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

**Choose the commands for your shell, not both sets.** The Bash and PowerShell blocks do the same work with different path and environment-variable syntax. Setting the endpoint in terminal 1 does not configure terminal 2: each shell has its own environment, inherited by the process it launches. A "required setting" failure in the client can therefore happen even while a correctly configured server is listening. Confirm the listening message before launching the client; a waiting server is expected to stay running rather than return you to the prompt.

Expected client output:

```text
{'status': 'ok'}
['d1', 'd2', 'd3']
{'echo': 'study'}
```

These are printed Python values, not the literal JSON wire representation. The server terminal also logs the requests. <mark class="study-highlight">You should see two document-page GETs, including an encoded cursor, not just the first two documents.</mark>

**Connect each output line to its cause.** The first dictionary is the parsed health response. The list is assembled by the client from both page responses; the server never sends that exact three-ID list as one response. The final dictionary is parsed from the POST's response. JSON uses double-quoted strings and `null`; Python's printed dictionary can use single quotes and represents JSON `null` as `None`. A display difference between tools does not by itself mean the wire data changed.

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

**Transfer this to a document-upload interface without inventing behavior.** This fixture receives a small JSON body, not a file upload: it has no `/upload` route, multipart parser, storage, indexing job, or progress endpoint. In a real upload flow, first distinguish the local file selected in the UI from bytes actually sent. The API then validates the request and its permissions, accepts or rejects the content, and may persist a file before scheduling later processing. A returned job ID or 202 represents a later stage to track, not proof that search can already retrieve the document. Use the actual service's upload/status contract to decide when "Sending," "Accepted," "Processing," and "Ready" are true. Our echo proves only that validated text crossed the HTTP boundary and came back.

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

**Turn each failure into a specific repair.** For `/missing`, compare the route to the implemented branches, then use an existing route; a successful health request establishes reachability, not that every path exists. For numeric `text`, repair the caller's field type rather than bypassing server validation. For `/bad-json`, the successful HTTP status narrows the failure to the returned representation; inspect the controlled body and fix the producing route in a real system, rather than pretending it is an empty object. For `/unavailable`, the route deliberately always returns 503; no local payload change makes it healthy. For a stopped server, restart your own listener with the matching port. For a missing endpoint, restore that variable in the client shell. After each repair, rerun the same observation to show that the predicted layer changed.

**Cleanup:** stop only the server you started. Remove the `STUDY_API_ENDPOINT`/`STUDY_API_PORT` variables only in the terminals where you created them. Keep or remove your specifically named exercise files as appropriate; no Azure resources were created.

**Source basis:** Python's [`urllib.request` reference](https://docs.python.org/3/library/urllib.request.html) describes `Request`, `urlopen`, response contexts, and blocking-operation timeouts. Its [`http.server` reference](https://docs.python.org/3/library/http.server.html) documents the standard-library server and its production-security limitations. The route and validation rules here belong to this teaching fixture, not to all Azure APIs.

#### P13. Timeouts, retries, and idempotency

![Retry decision: retry only when the operation is safe to repeat and the failure is transient, with bounded attempts and delays.](assets/diagrams/py-retry.svg)

!!! important
    A timeout means the caller stopped waiting or a particular I/O stage timed out. <mark class="study-highlight">It **does not prove the server did nothing**. A write may commit before its response is lost.</mark>

**Separate three decisions.** A timeout answers "How long may this wait last?" A retry policy answers "Under which conditions may we try again, how often, and after what delay?" An idempotency contract answers "What prevents another attempt from applying the business effect twice?" You need all three questions for a reliable write workflow. A shorter timeout alone does not make the operation safer; it may simply create more uncertain outcomes.

**Why several timeouts exist:** connecting to a server, waiting for bytes, and completing a whole job are different waits. A **per-attempt** limit applies to one try; an **overall** limit must also account for later tries, delays, and pages. Our `urlopen(..., timeout=3.0)` supplies a socket timeout, not a strict three-second wall-clock deadline for an entire multi-page job.

**Work a budget on paper.** Suppose a design genuinely enforces at most two seconds per attempt and permits three attempts with delays of one and two seconds. Its planned request-and-delay allowance is up to nine seconds: `2 + 1 + 2 + 2 + 2`, before other overhead. A five-second overall deadline cannot accommodate that full plan. The caller must stop or reduce the permitted work when the remaining budget is insufficient, not restart a fresh five seconds on every attempt. Do not apply that arithmetic as a strict guarantee to the P12 socket timeout: several blocking stages and body reads can make its total elapsed time different.

Use a finite number of attempts, a delay/backoff policy, and a retryable operation/status. **Exponential backoff** increases waits after repeated failures; **jitter** randomizes waits so many clients do not retry in lockstep. Honor a service's `Retry-After` guidance, expressed as seconds or an HTTP date. <mark class="study-highlight">If the required wait exceeds your operation's budget, stop/defer rather than retrying earlier than instructed.</mark>

**Why waiting can help.** If many callers receive 429 together and all immediately repeat the request, they recreate the overload. Backoff reduces pressure and jitter spreads the next wave. Neither technique fixes a permanently wrong route, missing data role, or invalid field. Repeated throttling is evidence to inspect demand, partition pressure, concurrency, or service capacity, not a reason to remove limits.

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

**Read one recovery in order.** On attempt index zero, the GET raises `HTTPError(429)`. The code allows that status, parses the server's `Retry-After: 0`, logs a zero-second delay, and closes the error response. `time.sleep(0.0)` does not add a positive backoff here because the fixture explicitly said zero. Attempt index one receives the successful object and returns immediately; there is no third attempt after success. Against `/unavailable`, indexes zero and one can retry, but index two re-raises 503. "Three attempts" means the original request plus at most two retries, not three retries after the original.

The wrapper makes **at most three GET attempts**, closes HTTP error responses, delays only for the selected statuses, and does not retry 400/401/403/404 or JSON/schema errors. Its five-second maximum accepted delay is a deliberate study budget, not an Azure limit. Malformed retry guidance fails explicitly. It conservatively lets transport errors propagate rather than blindly treating DNS/certificate problems as transient. Production SDKs may already retry; avoid multiplying retries at multiple layers and use the particular service's policy, deadlines, and diagnostics.

**Keep this example's limits visible.** `MAX_DELAY` limits each accepted server-directed delay, not the complete operation's elapsed time. This wrapper has an attempt bound but does not implement a strict overall deadline. It is synchronous code, so its `time.sleep` is appropriate for this script but must not be copied directly into an async event-loop handler. If an outer wrapper makes three attempts and an SDK makes three underlying attempts each time, one user action can trigger up to nine service calls. Set ownership of retries deliberately and include that work in your latency/cost budget.

Do **not** add the same wrapper around an arbitrary POST. For example: a server commits order 17, its response is lost, and the caller times out. Sending the same create request again can create order 18. <mark class="study-highlight">An idempotency design needs a stable operation key and a server-side contract that atomically recognizes/replays previously committed work.</mark> Reusing the key with a different payload must not silently overwrite the original operation. A random new key on each retry defeats the design.

**Trace the ambiguous write.** The client sends operation key K and payload P. The server records the business result and the key/result association consistently, then the response is lost. The client knows only that it did not receive confirmation; the server may already have succeeded. Under a documented idempotency contract, a repeated K with the same P can return the recorded result rather than creating a second order. This depends on the server's storage, concurrency handling, and key-retention rules; a client-generated header alone establishes none of them. When no such contract exists, reconcile with recorded business state or use the service's supported recovery path before replaying a write.

Our `/echo` is deliberately side-effect-free and has no durable idempotency mechanism. It does not prove that retrying message sends, database writes, external payments, or output bindings is safe. Service Bus duplicate detection, consumer idempotency, and a database transaction protect different boundaries; the service chapters explain those distinctions.

**Checkpoint.** A read receives 429 with `Retry-After: 30`, but you can wait only five seconds. What should the caller do? If a write instead times out with an unknown commit outcome, what evidence would make another attempt safe?

<details>
<summary>Answer and reasoning</summary>

Sleeping five and retrying violates the service's instruction; stop or defer. Calling an uncertain write a "temporary network error" does not make repetition safe: first establish how duplicate effects are prevented or how the original result can be checked. P16's mocked tests check both the attempt bound and refusal of an excessive server-directed delay without waiting or making network requests.

</details>

**Source basis:** Microsoft Learn's [Retry pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/retry) explains transient-fault handling, delay strategies, retry limits, and the importance of considering repeated side effects. These examples intentionally stop short of implementing a production deadline manager or idempotency store.

#### P14. Transfer these skills to SDKs and parameterized queries

![Parameterized SQL: keep the statement structure separate from bound values so input remains data rather than executable SQL.](assets/diagrams/py-binding.svg)

An SDK packages a service contract into Python clients, request builders, paging, authentication, and typed errors. A **client** is an object your code calls to use a service; a driver serves a similar role for a database. Instead of manually building every HTTP request, you call a method such as `read_item`. The library handles supported protocol details, but it does not remove network failures, permissions, data-consistency rules, or billing. Recognize this pattern in later chapters: configure endpoint -> select credential -> construct/reuse client -> perform/consume operation -> inspect safe diagnostics -> close resources.

**Translate, rather than memorize a new world.** P12 manually assembles a request and validates its response. An SDK can do much of that protocol work, yet the boundary remains: your inputs become service operations, a remote system may reject or delay them, and returned values still have meaning you must check. A successful client constructor may establish only local configuration; the first real network call or first page consumption can fail later. For a UX-facing application, "client object created" is not a reason to display "Connected" or "Data loaded."

Do not confuse a package's **sync client**, **async client**, **database client**, and **container/collection proxy**. Read the actual method signature: names such as `query`, `query_items`, and `execute` are not interchangeable. Bindings and SDK calls are also different: a Functions output binding may perform its send after your handler returns.

Apply the parameter binding shown above in a **complete, local, in-memory SQL example**. A SQL parameter is supplied to the database driver; it is not an HTTP query parameter in a URL:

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

**Read the output from the inside out.** `executemany` supplies two pairs of values to one INSERT shape. The later SELECT binds `tenant-a`, so only the row whose tenant equals that complete value qualifies. It selects only `id`, so each result row has one column. SQLite returns each row as a tuple by default: `('d1',)`. `fetchall` returns a list of those rows, giving `[('d1',)]`. The comma creates a one-element tuple in `(tenant,)`; `(tenant)` alone is merely a parenthesized string, not the required one-value argument tuple.

**Read the imported SQL fragments as fragments.** They assume an existing `conn`, a cursor, the sample schema, and the `mssql-python` driver; the named placeholders are not SQLite syntax. Their final `cursor.close()`/`conn.close()` calls demonstrate success-path cleanup, not guaranteed cleanup if an earlier statement raises. In a real driver-specific implementation, use supported resource contexts or `try/finally` and deliberate commit/rollback. Our local example keeps the SQLite transaction scope inside an outer closing scope, so a failed operation does not skip connection cleanup. Do not copy the omitted provisioning/connection setup merely to run this in-memory exercise.

**Make a safe variation and predict it.** Keep parameter binding and change the tenant first to `tenant-b`, then to `tenant-a' OR 1=1 --`. Predict each result before running the script.

<details>
<summary>Answer and reasoning</summary>

`tenant-b` returns `[('d2',)]`: the query shape stays the same and a different value matches. The SQL-looking string returns `[]`, because neither stored tenant equals that whole string. The quote, `OR`, and comment marker remain characters in a value. If that variation returns every row, inspect how the statement was constructed: string interpolation has likely crossed the data/code boundary.

</details>

Driver placeholder syntax differs: SQLite uses `?`, `psycopg` commonly uses `%s` with a separate argument tuple, and Cosmos SQL uses named parameters such as `@tenant`. Do not substitute Python's `%` operator or f-strings for the driver's binding API. <mark class="study-highlight">Values and schema identifiers are different: binding a value does not let you safely substitute an arbitrary table name.</mark> Use fixed/allowlisted identifiers or the driver's identifier-composition facility when required.

**Why an identifier needs another strategy.** In this statement, `documents`, `tenant`, and `id` identify database objects; the placeholder stands for the tenant value to compare. Replacing the table name with `?` does not turn the value-binding mechanism into a table selector. If a UI offers a sort choice, map a small set of user-facing choices to fixed trusted column names and directions. Do not paste arbitrary user text into `ORDER BY`, and do not assume manually adding quotes is equivalent to using a driver's identifier API.

A tenant filter is not authentication. In a real API, derive the authorized tenant from validated identity/context rather than trusting a caller's arbitrary `tenant` value. <mark class="study-highlight">SQL injection prevention and tenant authorization are separate requirements.</mark> The PostgreSQL/vector and Cosmos chapters build on these fundamentals.

**Checkpoint.** A query safely binds `tenant-b`, but the caller belongs to tenant A and supplied tenant B in a URL. Which boundary is still broken, and what must change without removing parameter binding?

<details>
<summary>Answer and reasoning</summary>

Parameterization prevents the string becoming SQL code; it does not make that cross-tenant read legitimate. Repair the authorization boundary so the query uses an authorized tenant, while retaining value binding. Removing the filter or escaping the string differently solves neither problem.

</details>

**Source basis:** the official [`sqlite3` reference and tutorial](https://docs.python.org/3/library/sqlite3.html) explain value placeholders, returned rows, transaction contexts, and connection closing. This in-memory exercise demonstrates those Python/database mechanics, not Azure database provisioning or a production tenant-isolation design.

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

**Find the last boundary with evidence of success.** An import traceback occurs before HTTP. <mark class="study-highlight">An HTTP error response means some HTTP-speaking component answered, but that component may be a gateway rather than your application.</mark> Parsed JSON proves the bytes were valid JSON; it does not prove the required fields were present or the user was shown the right content. This boundary-based method replaces broad guesses such as "Azure is broken" with a claim you can test.

For the local project, change one thing, predict the failure category, observe it, and restore the correct setting. A useful diagnosis explains **why** an attempted fix changes that layer.

For example, if the client says "connection refused," first check that your server is listening on the configured port. Changing the JSON field cannot start that server. If the server instead returns 400 for numeric `text`, the connection worked: inspect the payload. This distinction keeps a repair focused and prevents unrelated permission or network changes.

**Keep a small, safe evidence record.** Record the operation/method, a sanitized host/route, time and time zone, elapsed time, exception type, HTTP status if any, request ID if supplied, and attempt/page number. Include whether it happened locally or in the deployed workload and which safe principal identifier is relevant. Do not record bearer tokens, connection strings, sensitive query values, or whole user documents. <mark class="study-highlight">A request ID helps correlate with the service's diagnostics; its absence is not proof no request occurred, because a response can be lost or generated by another component.</mark>

**Worked investigation: "Only two documents appear."** Compare actual output with the known three-document fixture. If the first response has two items and `next_cursor: "second/page"`, two items is a valid first page, not a complete result. Check the server log for the second GET. If it is absent, inspect whether the caller consumed the iterator or stopped after the first page. If it is present but failed, preserve that failure instead of presenting earlier items as complete. Repair the loop or the later-page issue, then verify both GETs and all three IDs. Increasing the response-size limit would not repair a missing continuation request.

**Worked investigation: "Retry fixed the error."** One 429 warning followed by recovery at `/throttle-once` is expected fixture behavior. It proves the selected retry path worked in that controlled case, not that all failures are transient. Test `/unavailable` separately: three failed attempts must still surface failure. Returning `{}` after exhaustion would hide the outage as a successful empty result and mislead the screen's error state. A repair is verified when the intended behavior and failure visibility both match the contract.

**Close the loop.** State the observation, your narrow hypothesis, the one change made, and the new evidence. If the outcome did not change as predicted, restore the setting and revise the hypothesis; do not keep unrelated firewall, role, timeout, and payload changes together. Those changes obscure the cause and may weaken security without fixing the actual fault.

#### P16. Foundation check with worked solutions

Try these without opening the solution. They are a teaching checkpoint, **not additional items in the 138-question exam bank**.

**Upstream exercise formatting note.** The imported pytest exercise's `TestAdminCommand` snippet prints its methods without the class indentation. Indent those method definitions under the class and their bodies one level further before running that exercise. That formatting problem is separate from the intentional `admin_command` missing-return bug the exercise teaches you to detect. Later snippets are additions/replacements, not necessarily complete files. Original Microsoft source text/code remains unchanged; the local tests below avoid that formatting ambiguity.

**A useful answer has three parts:** the observation you rely on, the mechanism that explains it, and the action or expected outcome. For example, "400 means bad request" names a category; "JSON parsed, but `text` is numeric, so our route rejects its type; send a permitted string and repeat the same request" explains a testable cause and repair. Use that depth for the questions below.

1. A response is `{"items": "d1", "next_cursor": null}`. JSON parsing succeeds. Is the page valid for our client?
2. `bool(os.environ.get("ENABLED", "false"))` enables a feature unexpectedly. Explain and repair it.
3. You create a query iterator successfully, but access is denied when the `for` loop starts. Where should handling go?
4. An `async def` handler calls `urlopen` and `time.sleep`. Does the handler become nonblocking?
5. A POST times out after the server commits. Does retrying with a new operation key prevent duplicates?
6. A page contains zero items but a non-null cursor. Should the client stop?
7. Turn the SQL tenant value into `"tenant-a' OR 1=1 --"` while keeping parameter binding. Should it become SQL syntax?
8. Run all three complete files. Demonstrate success, 400, 404, malformed JSON, a transport error, and bounded throttling recovery. Explain each failure layer.
9. Predict requests, sleeps, and the final outcome in the tests below: every GET returns 503; alternatively, the first GET returns 429 with `Retry-After: 30`. Our helper accepts delays up to five seconds.
10. A token is valid and has the right audience, but data access returns 403. Does another successful sign-in establish the missing data permission?

<details>
<summary>Show worked solutions after attempting the checkpoint</summary>

1. **No: valid syntax is not a valid page.** JSON can represent strings as well as arrays, so parsing `"d1"` succeeds. Our page contract requires `items` to be a list and `next_cursor` to be a string or `null`. `iter_documents` rejects the string before yielding it. That protects the caller from accidentally iterating characters or reporting incomplete data. The producing service must return a correctly shaped page; silently replacing the string with an empty list would conceal a contract failure.
2. **The nonempty string `"false"` is truthy.** `os.environ` supplies text, and `bool` asks whether that text is empty, not whether its spelling means false. Strip surrounding whitespace, normalize case, validate an explicit allowed set such as `{"true", "false"}`, and then compare with `"true"`. A missing value can use a documented default; an unknown value such as `"flase"` should raise a clear configuration error. Otherwise a typo may silently change behavior.
3. **Around iteration/consumption as well as setup.** A lazy iterator can be created without contacting the service. Entering the loop may fetch page one, and later iterations may fetch later pages. Place error handling where those calls actually occur and preserve whether only part of the work was processed. If an export emits two pages and fails on page three, do not label it complete just because iterator construction succeeded. Recovery also needs a deliberate checkpoint/duplicate-handling policy if earlier items already caused effects.
4. **No: `async def` changes the calling contract, not those operations.** `urlopen` waits synchronously and `time.sleep` blocks the executing thread. While they run on the event-loop thread, unrelated tasks on that loop cannot progress. Use a genuine async HTTP client and `asyncio.sleep` in an async design; offload a documented thread-safe synchronous I/O call only when appropriate and with resource bounds. A semaphore can limit pressure but cannot convert blocking calls into nonblocking I/O.
5. **No: a new key describes new work.** The stated server commit already happened, even though its confirmation never reached the caller. A second create with a new key can therefore create a second result. Safe replay requires the same stable key and the server's durable, atomic idempotency contract, including compatible payload and retention rules. Without that contract, investigate the original business result before issuing another write. A timeout is uncertainty at the caller, not rollback at the server.
6. **No: emptiness is not the completion signal.** In this contract the continuation token, not page length, determines whether another request is required. Validate the page, yield its zero items, then request the next page with the returned token. Stop at `null`. Retain repeated-token and page-budget checks so a faulty service cannot loop indefinitely; fail visibly rather than returning a success-shaped partial result.
7. **No: it stays one literal value.** The driver binds the complete string to the one comparison value in `WHERE tenant = ?`. Neither stored tenant matches that whole string, so the demonstrated output is `[]`. The quote and `OR` do not become query instructions. If every row appears instead, inspect for interpolation into SQL text. This proves value separation, not tenant authorization: even a safely bound ordinary value must come from an authorized context.
8. **Run and diagnose, not just recite.** Start `foundation_api.py`, configure terminal 2, then run `foundation_client.py` and `safe_get.py`. Success prints the three P12 outputs; the middle list contains three IDs because the log shows two page GETs. Wrong text type -> 400 after request validation; missing route -> 404 after routing; `/bad-json` -> parsing error despite 200; stopped server -> transport failure with no HTTP status; the first `/throttle-once` -> one 429 warning then recovery. `/unavailable` remains 503 and exhausts the three-attempt policy rather than becoming success. Restore one changed setting at a time and verify the corresponding successful observation again.
9. **503: three requests, two sleeps, then the final `HTTPError`.** Exhaustion must remain a failure. **429 with a 30-second delay: one request, no sleeps, then `TimeoutError`.** Retrying after five seconds would send work 25 seconds too early; stop/defer instead. `MAX_DELAY` is the helper's deliberate bound, not an Azure limit or an implemented whole-job deadline. The mocked tests below verify these decisions without network calls or real waits.
10. **No: proving identity again does not grant a role.** Confirm which principal made the failed data call, then inspect its service-specific data-plane role, assignment scope, and any other access restrictions. A local developer and a deployed managed identity may differ. The stated valid audience narrows one identity question but does not settle permission or service policy. If required access is missing, grant the intended principal the least privilege needed and verify the same data operation rather than merely repeating sign-in.

</details>

**Completion evidence:** <mark class="study-highlight">explain the code and expected outputs, write a small variation without copying, diagnose at least three intentional failures, and justify why your retry is safe.</mark> None of this requires an external article. [F-PYTHON](https://docs.python.org/3/tutorial/) is optional for broader language study; [F-IDENTITY](https://learn.microsoft.com/en-us/azure/developer/python/sdk/authentication/overview) is optional for deeper/current Azure credential-chain details. The rest of this guide applies these skills to the exam's services.

**Turn the explanation into repeatable tests.** The imported Learn units teach pytest, an external test runner. For this standard-library-only project, save the following as `test_foundation_contract.py` beside the three complete files. `unittest` is included with Python; do not install pytest just to run these tests.

```python
import io
import unittest
from unittest.mock import patch
from urllib.error import HTTPError
from foundation_client import iter_documents
from safe_get import get_json_with_retry

class FoundationContractTests(unittest.TestCase):
    def test_empty_page_with_cursor_still_fetches_next_page(self):
        pages = [
            {"items": [], "next_cursor": "second/page"},
            {"items": [{"id": "d3"}], "next_cursor": None},
        ]
        with patch("foundation_client.request_json", side_effect=pages) as request:
            self.assertEqual(list(iter_documents("http://127.0.0.1:8765")), [{"id": "d3"}])
            self.assertEqual(request.call_count, 2)
            self.assertEqual(request.call_args.kwargs["params"], {"cursor": "second/page"})

    def test_missing_completion_field_is_not_success(self):
        with patch("foundation_client.request_json", return_value={"items": []}):
            with self.assertRaises(ValueError):
                list(iter_documents("http://127.0.0.1:8765"))

    def test_validation_failure_is_not_retried(self):
        with patch("safe_get.request_json", side_effect=ValueError("Invalid response")) as request:
            with self.assertRaises(ValueError):
                get_json_with_retry("http://127.0.0.1:8765", "/documents")
            request.assert_called_once()

    def test_503_exhausts_three_attempts(self):
        endpoint = "http://127.0.0.1:8765"
        errors = [
            HTTPError(endpoint + "/unavailable", 503, "Study unavailable", {}, io.BytesIO())
            for _ in range(3)
        ]
        with patch("safe_get.request_json", side_effect=errors) as request, \
                patch("safe_get.time.sleep") as sleep, \
                self.assertLogs("safe_get", level="WARNING"):
            with self.assertRaises(HTTPError) as raised:
                get_json_with_retry(endpoint, "/unavailable")
        self.assertIs(raised.exception, errors[-1])
        self.assertEqual(request.call_count, 3)
        self.assertEqual(sleep.call_count, 2)
        self.assertTrue(all(error.closed for error in errors))

    def test_excessive_retry_after_stops_before_another_request(self):
        endpoint = "http://127.0.0.1:8765"
        error = HTTPError(
            endpoint + "/throttle-once", 429, "Study throttle",
            {"Retry-After": "30"}, io.BytesIO(),
        )
        with patch("safe_get.request_json", side_effect=error) as request, \
                patch("safe_get.time.sleep") as sleep:
            with self.assertRaises(TimeoutError):
                get_json_with_retry(endpoint, "/throttle-once")
        request.assert_called_once()
        sleep.assert_not_called()
        self.assertTrue(error.closed)

if __name__ == "__main__":
    unittest.main()
```

Run `.venv/bin/python -m unittest -v test_foundation_contract` (Bash) or `.\.venv\Scripts\python.exe -m unittest -v test_foundation_contract` (PowerShell). Expect five passing tests without a running server or Azure account. Each `test_` method is a separate case. An **assertion** states an expected outcome; `assertRaises` fails if the expected exception does not occur. `patch` temporarily substitutes the named HTTP helper or sleep function, restoring it afterward. The first three cases check empty-page continuation, a missing completion signal, and a validation failure that must not retry. The last two feed synthetic HTTP errors to the **real** retry helper: one distinct error per 503 attempt, or a 429 requiring too long a wait. `io.BytesIO` supplies disposable in-memory error bodies; their closure is checked too. <mark class="study-highlight">These isolated tests verify client decisions, not HTTP encoding, actual server behavior, or live Azure permissions.</mark> Keep the P12 end-to-end run as separate evidence.

**One final transfer exercise.** Describe an upload button that sends data and then waits for indexing. Name the request target/method, the payload representation, the status that establishes acceptance, and the later evidence that establishes readiness. Identify which identity calls storage and which permission it needs. Explain what happens if the response is lost after storage succeeds, how the retry is bounded, and how duplicate work is prevented. A strong explanation does not need a new Azure deployment: it needs separate, accurate claims for transport, identity, authorization, data validation, processing state, and recovery. These are practical foundations, not a guarantee of an exam outcome.

### Relational and container basics

This lesson covers two separate prerequisites. A relational database answers "how do I store and query related records?" A container answers "how do I package and run my application?" They are not alternatives. For example, your Python API can run in a container and connect to a PostgreSQL database.

**One scenario to carry through these lessons:** a designer signs into a document portal, sees only their team's documents, and asks the Python API to process an uploaded file. The database remembers ownership; the API enforces access; an image packages the API; a registry stores that image; a host runs containers from it. A background worker may process queued documents. Losing an API instance must not lose the documents. Keep these responsibilities separate when deciding what to build or diagnosing a failure.

#### Relational database basics

![Relational example: documents refer to tenants through tenant_id; a join matches the related rows.](assets/diagrams/notes-relational-data.svg)

Apply the relational model above to the document portal: `tenants` holds teams and `documents.tenant_id` records ownership. A **tenant** here is a customer/team whose data the application separates from others, not necessarily a separate database or Azure subscription. The runnable example uses SQLite's `LIMIT 2` to return at most two rows after sorting; SQL dialects differ from the T-SQL examples above.

**Keys, relationships, and joins do different jobs.** `tenants.id` is unique, so `tenant-a` names one team. `documents.id` identifies one document, while `documents.tenant_id` may repeat: one team can own many documents. That is a **one-to-many relationship**. <mark class="study-highlight">A foreign-key constraint rejects a child value with no matching parent; it does not automatically return the parent's columns.</mark> A join performs that matching when reading. Joining on a nonunique value such as a display name can duplicate matches or combine unrelated teams. Join on the intended keys, not on text that merely looks similar.

**Integrity is not authorization.** A perfectly valid document can belong to a different tenant. The foreign key accepts it because the tenant exists; the API must still prevent the wrong user from reading it. Similarly, a bound parameter keeps a value separate from SQL syntax but does not decide which tenant the user is allowed to select. Identity validation, tenant selection, safe SQL, and database constraints are complementary safeguards.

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

**Follow the Python as well as the SQL.** `connect(":memory:")` creates a database held in this process's memory, so a new script run starts empty. `closing(...)` closes the connection on exit; it is not the transaction commit/rollback context used elsewhere. `executescript` sets up this disposable schema and sample data. `PRAGMA foreign_keys = ON` explicitly enables SQLite's foreign-key enforcement for this connection. `NOT NULL` rejects missing values; it does not mean a string cannot be empty. `fetchall()` collects result rows into a Python list, and each row here is a tuple. In `("tenant-a",)`, the trailing comma makes a one-element tuple; the database adapter receives one bound value rather than the characters of a string.

Read the query as a sequence of questions: start with documents (`FROM`); find each document's tenant (`JOIN ... ON`); keep tenant A (`WHERE`); return title and team name (`SELECT`); sort descending by document ID (`ORDER BY ... DESC`); keep at most two (`LIMIT`). This is a way to understand the result, not a promise about the database's physical execution order. `d` and `t` are short aliases for table names. The `?` is a bound value, as taught in P14.

Document 3 is excluded even though it has the highest ID, because filtering happens before the final limit. Without `ORDER BY`, the database does not promise which two rows come first. A join can return several rows for one input row if several matches exist; that matters when counting results.

**Trace one match:** document 2 contains `tenant_id='tenant-a'`. The join finds the tenant row whose `id` equals that value, adding `Design team` to the result. The tenant filter keeps it; descending document ID puts it before document 1. This is an inner join, so an unmatched row would not appear. The enabled constraint prevents such an orphan from being inserted through this connection, but the meaning of the join remains separate from that constraint.

Try changing the tenant value to `tenant-b`: the result is `[('Private notes', 'Other team')]`. An insert referring to a nonexistent tenant fails the enabled foreign-key constraint. In a real API, obtain the tenant from validated identity rather than trusting an arbitrary request value.

SQLite's `EXPLAIN QUERY PLAN` and PostgreSQL's `EXPLAIN` expose the chosen access steps. A tiny table may still be read in full even when an index exists; index creation is not proof of index use. [W14](03-lab-workbook.md#w14-reproducible-vector-recall-latency-and-plan-experiments) provides the larger PostgreSQL plan walkthrough. P14 explains committing and rolling back changes with a connection context manager.

</details>

**Checkpoint.** A query returns another team's document. What must change, and would adding an index repair the problem?

<details>
<summary>Answer and reasoning</summary>

The index changes how rows are found, not which rows the query is authorized to return. Correct the identity-to-tenant mapping and filter. If a valid insert fails instead, read the constraint error: a missing parent, duplicate key, and missing required value need different corrections.

</details>

**Microsoft Learn grounding:** [relational data](https://learn.microsoft.com/en-us/training/modules/explore-relational-data-offerings/2-understand-relational-data), [primary and foreign keys](https://learn.microsoft.com/en-us/training/modules/explore-relational-data-offerings/3-normalization), and [indexes and their costs](https://learn.microsoft.com/en-us/training/modules/explore-relational-data-offerings/5-database-objects). The SQLite walkthrough above is our own local teaching example; SQL dialects and parameter placeholders differ between database libraries.

#### Container basics

A tag can move to another image, as the official `latest` example shows; a **digest** identifies specific content. Record the deployed digest when investigating whether two replicas really use the same release.

**Separate the five objects:** source files are what you edit; a Dockerfile describes packaging steps; an image is the packaged result; a container is an instance with its own runtime state; a process is the executing program inside it. Changing a local `.py` file does not change an already-built image or a running cloud container. For a normal release, rebuild the image, publish it, and tell the host to run that release. A runtime mount can deliberately replace files, but it is a separate configuration, not automatic source synchronization.

The kernel-sharing explanation above describes the Linux examples here. With Docker Desktop on Windows, the Linux host can be a virtual machine. Windows containers also have different isolation modes; do not generalize this to "all containers share the physical machine's kernel."

Stopping a local container is not the same as removing it. Cloud restarts or scaling may replace instances, so a file that survived one local stop/start is not evidence of durable storage. <mark class="study-highlight">Store important application data in a deliberately configured persistent store, not an ordinary local path.</mark>

**Apply that distinction to the portal:** Python can write a temporary extracted-text file while processing an upload. Another replica does not automatically see it, and a replacement container cannot recover it from the image. Save the original upload and accepted result to an external store; keep the ownership row in the database. Package installed libraries into the image, rather than installing them by hand inside one running replica and expecting the next replica to inherit them.

A **port** identifies a listener within a machine's network address, such as 8765 in the local API. **Binding** tells the process which network interfaces and port to listen on. Loopback accepts only local connections; listening on `0.0.0.0` accepts connections on available IPv4 interfaces, subject to network rules. **Ingress** is the incoming traffic path to the app. A cloud host can route requests only if its target port matches a reachable listener. This is why a correct image alone is not yet a working web deployment.

<mark class="study-highlight">`EXPOSE` in a Dockerfile documents a port; it does not publish that port or make the application listen on it.</mark> Configure the listener and the host's routing separately.

`localhost` means the current network namespace, not "whichever machine has my API": a browser's localhost, the container's localhost, and a remote server's localhost are different contexts. A port mapping does not change that meaning. App Service sidecars intentionally share a network namespace; do not generalize that to unrelated containers or separate Container Apps.

**What keeps it running?** For a normal foreground web container, the startup command must launch the server and keep the main process alive. A syntax error, missing module, or required setting can make it exit; a command that starts a background task and exits can also end the container without serving requests. Check the process output and exit reason before treating every startup failure as a network problem. Also match image operating system and CPU architecture to the host: a Linux package is not made into a Windows image by changing a tag.

**Checkpoint.** A container starts, logs show `127.0.0.1:8000`, and ingress targets 8000, but the API cannot be reached. What would you change first, and why would changing `EXPOSE` not repair it?

<details>
<summary>Answer and reasoning</summary>

The port number matches, but the process accepts only loopback traffic. Configure a listener reachable through that host's routing model, commonly `0.0.0.0:8000` for these Linux API examples. Changing `EXPOSE` alone does not change the server's binding. For a different local-versus-cloud failure, inspect the actual listener, environment, filesystem, registry access, platform architecture, and startup evidence before rebuilding the image.

</details>

**Microsoft Learn grounding:** [container images and isolation](https://learn.microsoft.com/en-us/virtualization/windowscontainers/about/) and [registries, repositories, tags, and digests](https://learn.microsoft.com/en-us/azure/container-registry/container-registry-concepts). Use the Linux hosting instructions in the later lessons for their specific ports, storage, and identity settings.

**References:** [F-RELATIONAL](https://learn.microsoft.com/en-us/training/modules/explore-relational-data-offerings/), [F-CONTAINERS](https://learn.microsoft.com/en-us/virtualization/windowscontainers/about/), [F-PYTHON](https://docs.python.org/3/tutorial/), [F-DOCKER](https://docs.docker.com/get-started/), [F-IDENTITY](https://learn.microsoft.com/en-us/azure/developer/python/sdk/authentication/overview).

## 2. Develop containerized solutions

![Container release flow: source code, ACR Tasks, an image identified by digest, and its application host.](assets/diagrams/container-release.svg)

**Read this chapter as one release and one request.** First turn the document API into a traceable image and publish it. Next choose a host: App Service for its web-app model, Container Apps for managed container revisions and event-driven scaling, or AKS when Kubernetes control is required. These are alternative hosting choices, not three mandatory deployment stages. Finally follow a user's request through the chosen host to Python and the database. The same image can be reusable across compatible hosts, but each host has its own configuration contract.

### 2.1 Azure Container Registry and ACR Tasks - C1, C2

**A digest is a content fingerprint, not a verdict.** <mark class="study-highlight">It identifies the published manifest; it does not prove that tests passed, vulnerabilities are absent, or production use is approved.</mark> Record the test result alongside the image reference.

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

Before building, check that `az acr show` returned a hostname; stop on an empty or failed result. Run from the directory containing the Dockerfile and required Python files. `az acr login` authenticates your local Docker client, not the cloud host that will later pull the image.

The PowerShell `${server}` syntax makes the variable boundary explicit. A successful laptop pull tests your access, not the runtime's identity or private network. Compare the host's configured image reference with the digest you published.

The official quick-build example combines building and pushing in Azure; this local exercise keeps those steps separate so you can inspect what each completed.

**Import example:** `az acr import --name DESTINATION_REGISTRY --source SOURCE_SERVER/study-api:v1 --image study-api:imported` copies an existing source image into a destination repository/tag. Replace the uppercase placeholders. A private source can need additional authorization and network configuration; an existing source image is required.

**Deletion safety:** `az acr repository untag --name REGISTRY_NAME --image study-api:tested` removes only that tag. It does not remove the manifest or its layers. In contrast, `az acr repository delete` can remove a manifest and every tag pointing to it. Do not practise manifest deletion on an image needed for deployment or rollback. Deleting a registry image does not instantly stop an already-running container, but a later restart or scale-out may fail to pull it.

Before cleanup, check every deployment and rollback reference, including digest-pinned releases: they still need the registry content for future pulls. The `tested` name above is illustrative; use an existing disposable tag if trying the untag operation.

**Check your understanding:** your local build succeeds, but a new cloud host cannot find `study-api:v1`. Which evidence should you collect first: the local build log, the exact image reference in the destination registry, or the host's listening port? Explain what each can prove.

<details>
<summary>Answer and reasoning</summary>

Check whether the exact hostname/repository/tag configured on the host exists in its destination registry. A local build proves an image was built locally, not pushed there. The listening port matters after the image is pulled and started; it cannot explain a missing manifest. If the reference exists, use the actual pull error to distinguish runtime authorization and registry-network failures rather than rebuilding immediately.

</details>

</details>

<mark class="study-highlight">A tag named `build-42` is still movable unless your release process or registry controls prevent changes.</mark> "Unique" describes how you use the tag, not a special tag type. Changing a registry tag also does not automatically update every running consumer; rollout is a separate host operation.

An image should contain application code and dependencies, not environment-specific secrets. A **base image** provides the starting runtime and filesystem. A **non-root** runtime uses a less-privileged operating-system account where feasible; it is not the Azure identity used for database access. A `.dockerignore` excludes credentials and unnecessary files from the **build context**, the files made available to the builder. Multi-stage builds use separate build steps so compilers and other build-only tools do not have to remain in the final runtime image. Together these choices reduce image size and unnecessary exposure.

**A trigger is not a successful release.** A reusable task stores the recipe; a run is one execution with its own status, logs, and outputs. Inspect the run and its failed steps rather than treating "trigger received" as "release ready."

**Check where the test sits relative to publication.** The short multi-step example in the official reading pushes before running `pytest`: it can detect a failure after publication. If your policy forbids publishing an untested candidate, use [W1's test-before-push workflow](03-lab-workbook.md#w1-acr-build-container-test-and-conditional-push). Check that push waits for the test step, the test exits nonzero on failure, and errors are not ignored. A successful quick build alone is not that gate.

For the document API, a test run should exercise the image's Python imports and a representative authorized request, not just confirm that Docker created layers. A base-image rebuild can pick up patched runtime content, but it still needs testing: changed Python/native-library behavior can break the application. After a successful run, record the output digest, deploy it through the chosen host, and verify that host separately. A cancelled/failed run is not a deployment rollback; already-completed external actions are not automatically undone.

!!! important
    Image pulling requires authorization for the **runtime's** identity. A developer successfully pushing an image does not establish that App Service, Container Apps, or AKS can pull it. ACR supports different authorization modes; use the repository/registry role appropriate to that mode instead of assuming one role name always applies.

| Registry permissions mode | Pull-access distinction |
|---|---|
| RBAC Registry Permissions | `AcrPull` is the familiar pull role |
| RBAC Registry + ABAC Repository Permissions | Legacy `AcrPull`/`AcrPush`/`AcrDelete` are not honored; use roles such as Container Registry Repository Reader, with repository conditions where needed |

**Read the permissions table:** role-based access control (**RBAC**) grants permissions through assigned roles. Attribute-based access control (**ABAC**) can additionally restrict access using conditions, such as the repository name. The registry's selected mode determines which roles it honors; knowing an older role name is not enough.

Listing the registry's repository catalog is a separate permission in ABAC mode. A host pulling the known image `study-api@sha256:...` does not necessarily need to list every repository. Do not grant catalog listing merely to solve a known-image pull unless the actual workflow requires it. Tasks also need their own appropriate data access in this mode. This explains why an old role assignment can stop working after a permissions-mode change.

**Match evidence to action:** `manifest unknown` suggests a wrong/missing reference; compare the exact hostname, repository, tag/digest, and run's published output. An authorization denial suggests the actual pulling identity, its role, scope, and registry permissions mode. DNS failures or connection timeouts suggest the registry's network path instead. A Python import traceback occurs later, after image access; changing registry roles cannot install a missing dependency. In ABAC mode, permission to administer the registry resource does not automatically grant access to its repository content.

**Checkpoint — follow the release gate:** a base-image trigger starts a run, its test step fails, and the old API still serves requests. Which action is justified first?

- **A.** Update the host to the run's candidate tag, because the rebuild picked up the patched base image.
- **B.** Inspect the failed test and publish-step status before changing the deployed release.
- **C.** Restart the old API so it pulls the rebuilt image, because receiving the trigger completed the release.

<details>
<summary>Answer and reasoning</summary>

**B.** The trigger started a workflow; it did not prove that tests passed or deployment occurred. Confirm that the gate prevented publication, correct the incompatibility, and rerun before updating the host. A promotes an unverified candidate. C confuses a task trigger with publication and rollout; a restart is not evidence that the new image is safe or even available. The old API continuing to serve is compatible with a correctly functioning release gate.

</details>

**Official teaching and worked practice:** [image storage and addressing](https://learn.microsoft.com/en-us/training/modules/store-manage-containers-azure-container-registry/2-image-storage), [build/run task lifecycle and examples](https://learn.microsoft.com/en-us/training/modules/store-manage-containers-azure-container-registry/3-build-run-acr-tasks), and [tag/version decisions](https://learn.microsoft.com/en-us/training/modules/store-manage-containers-azure-container-registry/4-tag-version-images) are retained in the [local official module](assets/official-learn/store-manage-containers-azure-container-registry.html); the [local official ACR lab](assets/official-learn/lab-store-manage-containers-azure-container-registry.html) supplies the course exercise. For version-sensitive role behavior, use the [current RBAC/ABAC documentation](https://learn.microsoft.com/en-us/azure/container-registry/container-registry-rbac-abac-repository-permissions).

**References:** [C-ACR](https://learn.microsoft.com/en-us/azure/container-registry/), [C-TASKS](https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-overview), [C-ACR-AUTH](https://learn.microsoft.com/en-us/azure/container-registry/container-registry-rbac-abac-repository-permissions), [C-TASK-YAML](https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-reference-yaml).

### 2.2 Containerized Azure App Service - C3

Choose App Service for a web/API workload that fits its managed hosting model and does not require direct Kubernetes control. An **app** is the deployed website/API, with its own code, hostname, and settings. An **App Service plan** supplies the machines that run one or more apps. <mark class="study-highlight">The plan is the compute/billing boundary: its tier, machine size, and instance count determine the hosting capacity you pay for.</mark>

**Scale up** means choosing more capable machines or a higher tier. **Scale out** means adding instances. In the usual dedicated-plan model, apps in one plan share its CPU and memory and normally scale with it. Separate plans provide separate capacity and scaling boundaries; they also have separate costs. Sharing a plan is not the same as giving every app its own reserved machine.

<details>
<summary>Example: two apps share one plan</summary>

Suppose `design-api` and `admin-ui` share a dedicated plan with two instances. In the default shared-plan scaling arrangement, both apps run on those two instances. You pay for the plan's two instances, not two extra instances for every app.

If `design-api` consumes most of the CPU, `admin-ui` can slow down too. Scaling the plan to three instances adds shared capacity and cost. Moving the busy app into another suitable plan separates that capacity boundary. Specialized per-app scaling settings can change placement; this example describes the ordinary arrangement, not every possible plan configuration.

Stopping or deleting only an app does not necessarily remove the paid plan. For a disposable lab, review the plan as well as the app during cleanup. Exact prices and available features vary by tier and region.

</details>

**Authentication has several targets.** Registry authentication lets the platform fetch an image. Inbound application authentication identifies the person/client calling the API. A managed identity used by Python or a Key Vault reference accesses a dependency. Success at one boundary does not grant the others. <mark class="study-highlight">Also distinguish incoming private access from **VNet integration**, which supplies an outbound path to resources in a virtual network; integrating outbound networking is not, by itself, a rule that makes the public site private.</mark>

!!! warning
    Sidecars are course-extension material, not a separately named exam objective. Check hosting-plan support before using them.

    The exercise below is for classic Linux custom containers. Sidecar-enabled apps have different storage defaults: the default `/home` volume and additional sidecar mounts are not interchangeable. The latter share **non-persistent** files between containers. Check the [current sidecar storage guidance](https://learn.microsoft.com/en-us/azure/app-service/configure-sidecar#add-volume-mounts) for that model.

<details>
<summary>Try persistence safely in the classic Linux custom-container lab</summary>

Use only L3's existing disposable **classic Linux custom-container app**. You need a healthy running container, permission to access its SCM/Kudu endpoint, and network access to that endpoint. The L2/L3 Python image supplies Python and a shell. Replace `STUDY_RG` and `STUDY_APP` with your resource group and app. Enable `/home` persistence with the official runtime example above (`WEBSITES_ENABLE_APP_SERVICE_STORAGE=true`), then confirm the setting was applied. This can restart the app.

Wait for the setting to take effect and the app to become healthy. Follow the [current supported container-access instructions](https://learn.microsoft.com/en-us/azure/app-service/configure-linux-open-ssh-session): the newer portal terminal is **Development Tools -> SSH -> Go**. Alternatively, the documented preview CLI route requires Azure CLI 2.90.0 or later and opens an interactive shell:

```bash
az webapp exec --resource-group STUDY_RG --name STUDY_APP --shell /bin/sh
```

```powershell
az webapp exec --resource-group STUDY_RG --name STUDY_APP --shell /bin/sh
```

Use the **app container**, not `--target kudu`: Kudu is a different environment, even though it proxies access. The newer access route does not require adding an SSH server or exposing an SSH port in the image; legacy SSH routes have different requirements. If access fails, check those prerequisites before testing persistence.

Inside that app shell, create a synthetic marker. The first call refuses to reuse an existing file; if it reports `FileExistsError`, stop and choose another harmless filename consistently in all three Python commands.

```sh
python -c "from pathlib import Path; p=Path('/home/ai200-persistence-check.txt'); p.touch(exist_ok=False); p.write_text('ai200 persistence marker\n'); print(p.read_text(), end='')"
```

Expect exactly `ai200 persistence marker`. If creation/write fails with a permission or mount error, you have **not** established a before-restart result: inspect the path, effective permissions, and storage setting. Do not label an unwritable path as lost persistence or broaden permissions indiscriminately.

Leave the remote shell with `exit`. In your local terminal, restart only the disposable app, then wait for health and reconnect using the same access route:

```bash
az webapp restart --resource-group STUDY_RG --name STUDY_APP
```

```powershell
az webapp restart --resource-group STUDY_RG --name STUDY_APP
```

Inside the app container again, read the marker, then remove only that marker:

```sh
python -c "from pathlib import Path; print(Path('/home/ai200-persistence-check.txt').read_text(), end='')"
python -c "from pathlib import Path; Path('/home/ai200-persistence-check.txt').unlink()"
```

The read should print the same marker; cleanup normally prints nothing. A missing file after a **confirmed successful write** warrants checking that you reached the same app/slot and intended backing mount. The write proves writability; the later read supplies restart-persistence evidence, not proof of every replacement scenario.

**Optional sharing extension:** only if the disposable plan already has multiple instances, use `az webapp list-instances --resource-group STUDY_RG --name STUDY_APP --output table` and the documented `az webapp exec ... --instance YOUR_INSTANCE_ID --shell /bin/sh` option. Write a fresh marker on one selected instance, read it on a different identified instance, then clean it up. Reconnecting without recording distinct instance IDs does not establish sharing; do not scale out merely to complete the basic persistence check.

Keep application binaries in the image rather than relying on files baked into a mount point: mounted contents can hide image contents at that path. Do not write real secrets or personal files for this exercise. Shared storage also does not prevent two processes from overwriting each other's files.

This example is for the classic Linux custom-container path, not the sidecar configuration model. Windows containers use `C:\home` and different defaults. Check [C-APP](https://learn.microsoft.com/en-us/azure/app-service/configure-custom-container) and [C-SIDECAR](https://learn.microsoft.com/en-us/azure/app-service/configure-sidecar) for your selected model; identify the actual backing store rather than memorizing one directory name for every host.

</details>

**Checkpoint — separate the boundaries:** the main API responds, but its localhost helper call gets "connection refused." Which evidence should come first?

- **A.** The helper's startup logs, actual listener, and the API's configured helper URL.
- **B.** Public DNS and the main container's ingress target port.
- **C.** The `/home` storage setting and whether the helper's files survived its last restart.

<details>
<summary>Answer and reasoning</summary>

**A.** The public route already reaches Python; inspect helper startup, listener address/port, port collisions, and the URL used for the localhost call. B investigates a path that the successful API response already exercised, not the failed helper connection. C matters if a connected helper reports missing files, but file persistence does not establish a listening socket. If the helper later responds but an upload disappears on replacement, investigate storage durability separately. Connectivity and persistence require different evidence.

</details>

**Official teaching and practice:** [classic runtime configuration](https://learn.microsoft.com/en-us/training/modules/deploy-containers-azure-app-service/3-configure-runtime), [app settings and Key Vault references](https://learn.microsoft.com/en-us/training/modules/deploy-containers-azure-app-service/4-configure-settings), and [the sidecar pattern and configuration-model comparison](https://learn.microsoft.com/en-us/training/modules/deploy-sidecar-azure-app-service/2-choose-sidecar-pattern) accompany the [local classic module](assets/official-learn/deploy-containers-azure-app-service.html), [local sidecar module](assets/official-learn/deploy-sidecar-azure-app-service.html), and [official App Service lab](assets/official-learn/lab-deploy-containers-azure-app-service.html). Use the current classic/sidecar product links above when an older training example conflicts with the selected hosting model.

**References:** [C-APP](https://learn.microsoft.com/en-us/azure/app-service/configure-custom-container), [C-SIDECAR](https://learn.microsoft.com/en-us/azure/app-service/configure-sidecar), [S-VAULT](https://learn.microsoft.com/en-us/azure/key-vault/secrets/quick-create-python).

### 2.3 Container Apps environments, revisions, and KEDA - C4, C5

A secret reference supplies a value, not permission to the database or a working network route. Likewise, a queue worker needs outbound access to its queue, not public HTTP ingress. When a deployment fails, identify which of those requirements is missing before changing access.

<details>
<summary>Example: distinguish a release, a traffic change, and a secret update</summary>

Start with healthy revision `r1`, running image `v1`. Change the image to `v2`: the platform creates revision `r2`. In multiple-revision mode, changing HTTP traffic from 100% `r1` to 90% `r1` / 10% `r2` changes application configuration; it does not create `r3`.

Now update a directly stored Container Apps secret named `db-password`. Restart affected revisions, or deploy a suitable new revision, to load that value. Do not apply this manual-refresh rule to every secret mechanism: versionless Key Vault references have automatic retrieval/restart behavior, described in the official secret-rotation excerpt above. Changing the environment-variable reference itself changes the template and creates a revision.

**Common mistake:** moving traffic back to `r1` selects its image/template, not yesterday's application-wide secret value or database schema. Check that the old code works with today's credentials and schema before calling the rollback complete. [W2](03-lab-workbook.md#w2-read-an-actual-container-apps-event-scale-configuration) provides the full YAML nesting.

</details>

**Active does not guarantee ready replicas.** An active revision can be scaled to zero while awaiting a supported activation signal. Check active status, readiness, replica count, and traffic assignment separately.

**Work a bounded scale decision:** a queue has 60 waiting documents, a target of 10 messages per replica, and a maximum of four replicas. The backlog/target estimate suggests six, but the maximum caps scale at four. If backlog still grows with four healthy busy workers, measure processing time and downstream capacity before raising that cap; the threshold cannot promise a completion time. Polling, startup, and cooldown also mean this estimate is not an instantaneous replica count.

<mark class="study-highlight">Scaling a worker and authorizing the worker to receive messages are separate concerns.</mark> Even a scaler that can read queue metrics does not prove that the application has the permissions it needs.

The [current scaling guidance](https://learn.microsoft.com/en-us/azure/container-apps/scale-app) calls for single-revision mode with non-HTTP event scale rules. Do not copy the multiple-revision HTTP canary setup into the queue-worker exercise.

**Relate Python concurrency to replica count:** if each worker process can open a connection pool of 10 database connections, four replicas can collectively attempt roughly 40 connections before accounting for other processes/apps. Increasing replicas is not a substitute for bounded concurrency, sensible connection reuse, and retry handling. Queue processing also needs duplicate-safe behavior: a restarted worker may see a delivery again. Keep durable progress/results outside the replica so replacement does not erase the only evidence of completed work.

[W2](03-lab-workbook.md#w2-read-an-actual-container-apps-event-scale-configuration) shows the actual `configuration`/`template` nesting, a Service Bus scaler's queue metadata, and the difference between scaler identity and the worker's SDK access.

**Checkpoint: a rollback fixed the API, but not the conversation.** A new API revision writes a database change and creates an analysis file in a dynamic session. You later send traffic back to the old revision. After a long idle period, the returning user can call the API but cannot open the analysis file. Which state did the traffic rollback restore, and what must you investigate separately?

<details>
<summary>Answer and reasoning</summary>

Traffic rollback selects the old API template; it reverses neither the database change nor session expiry. First check whether the analysis was saved in durable application storage. If only temporary state is missing, recover authorized input/results and reinitialize the session; do not blindly rerun work with external side effects. Check the old API's compatibility with the current database separately. A healthy API revision is not evidence that either external state was restored.

</details>

**Official teaching and practice:** [environments and networking](https://learn.microsoft.com/en-us/training/modules/deploy-containers-azure-container-apps/2-container-apps-environments), [deployment template walkthrough](https://learn.microsoft.com/en-us/training/modules/deploy-containers-azure-container-apps/3-deploy-container-app), [revision lifecycle](https://learn.microsoft.com/en-us/training/modules/manage-containers-azure-container-apps/3-app-lifecycle-management), and [KEDA rules](https://learn.microsoft.com/en-us/training/modules/scale-containers-azure-container-apps/3-event-driven-scaling-keda) are retained in the [local deployment](assets/official-learn/deploy-containers-azure-container-apps.html), [management](assets/official-learn/manage-containers-azure-container-apps.html), and [scaling](assets/official-learn/scale-containers-azure-container-apps.html) modules. The [local deployment lab](assets/official-learn/lab-deploy-containers-azure-container-apps.html) and [scaling lab](assets/official-learn/lab-scale-containers-azure-container-apps.html) supply runnable course practice.

**Dynamic-session grounding:** [choose a pool](https://learn.microsoft.com/en-us/training/modules/dynamic-sessions-azure-container-apps/2-choose-dynamic-session-pool), [secure configuration](https://learn.microsoft.com/en-us/training/modules/dynamic-sessions-azure-container-apps/3-configure-secure-session-pool), [execute code and exchange files](https://learn.microsoft.com/en-us/training/modules/dynamic-sessions-azure-container-apps/4-execute-code-exchange-files), and [lifecycle/failures](https://learn.microsoft.com/en-us/training/modules/dynamic-sessions-azure-container-apps/5-manage-lifecycle-failures) are retained in the [local official module](assets/official-learn/dynamic-sessions-azure-container-apps.html) with the [local lab](assets/official-learn/lab-dynamic-sessions-azure-container-apps.html). Current product checks: [revisions](https://learn.microsoft.com/en-us/azure/container-apps/revisions), [scaling](https://learn.microsoft.com/en-us/azure/container-apps/scale-app), [session isolation/types](https://learn.microsoft.com/en-us/azure/container-apps/sessions), and [session API, authentication, and lifecycle](https://learn.microsoft.com/en-us/azure/container-apps/sessions-usage). Limits, region availability, API versions, and billing are deliberately not fixed from an older course example.

**References:** [C-REV](https://learn.microsoft.com/en-us/azure/container-apps/revisions), [C-SCALE](https://learn.microsoft.com/en-us/azure/container-apps/scale-app), [C-TROUBLE](https://learn.microsoft.com/en-us/azure/container-apps/troubleshooting).

### 2.4 AKS manifests and application management - C6

![Probe comparison: startup allows initialization; readiness controls traffic eligibility; liveness can restart an unhealthy container.](assets/diagrams/aks-probes.svg)

**Deleting a pod is not a lasting scale-down.** A Deployment that wants two replicas will try to replace the deleted pod. If the replacement cannot pull its image or be scheduled, inspect status/events: the desired count still exists even though it has not been reached. <mark class="study-highlight">Applying YAML successfully means the API accepted a resource definition; it does not prove the application is healthy.</mark>

The manifest does not reconfigure a listener inside your image. `containerPort: 8000` will not make Python bind to 8000 or publish a public endpoint. Likewise, an Ingress resource needs a running ingress controller to implement its rules; creating the object alone does not install one.

**Follow one document request:** DNS directs the portal's API hostname to the ingress entry address. TLS and the controller's host/path rule admit the request and select the `study-api` Service. The Service's selector and ready EndpointSlice entries identify eligible pods, and port routing reaches Python on 8000. Python validates the caller, derives the tenant, runs the bound SQL query, and formats the result. The database call has a separate outbound DNS/network/authentication path. An ingress-generated 404 before Python logs the request is a different failure from Python returning an authorized "document not found" result.

**Do not diagnose CPU and memory limits as the same failure.** Memory exhaustion can cause an out-of-memory (OOM) kill; hitting a CPU limit can throttle the process instead. For slow requests without restarts, compare CPU throttling and dependency latency rather than assuming an OOM event.

A **probe** is a configured health check. <mark class="study-highlight">A readiness probe controls eligibility to receive traffic: an API still loading its required state should not receive requests yet.</mark> A liveness probe can restart a stuck container. A startup probe allows slow initialization before liveness/readiness checks take over. Choose a check that answers the intended question; restarting every replica because a shared database is briefly unavailable can make an outage worse. A pod being Running does not mean it is Ready or reachable.

<mark class="study-highlight">Base64 is reversible encoding, not encryption.</mark> A Secret manifest containing encoded credentials is still sensitive; do not commit it or assume its object type makes it safe to share.

When a configuration update appears ineffective, check how Python receives it. The official ConfigMap example distinguishes environment variables from mounted files: restarting refreshes process environment values, while a file update still requires the application to reread it. Verify the referenced name/key and namespace before changing code or exposing secret values in diagnostics.

For a Pending PVC, inspect claim events, StorageClass, requested size/access mode, and zone/attachment constraints. A directory named `/data` does not prove the claim is mounted there; compare the applied pod volume and mount with the official storage example.

`ReadWriteOnce` means read-write access from one node, not a guarantee of one writer process. Even genuinely shared storage needs concurrency control when two replicas write the same file. Persistence across pod replacement is also not a backup or a promise of retention after PVC deletion: inspect the reclaim policy before cleanup.

Image-pull permission belongs to the identity used for pulling images, which is not necessarily the application's workload identity used to call data services.

**Checkpoint — Running is not Ready:** the Deployment wants two replicas, both pods are Running, but the Service has no ready endpoints. What should you inspect before changing capacity?

- **A.** Service selectors against actual pod labels, then readiness results and their failure evidence.
- **B.** The desired replica count, because Running pods necessarily accept Service traffic.
- **C.** The liveness thresholds, because increasing them makes pods eligible for Service traffic.

<details>
<summary>Answer and reasoning</summary>

**A.** Selection and readiness determine which pods are eligible; Running alone proves neither. Increasing replicas repeats the same template and can repeat the fault. Liveness governs restarts, not traffic eligibility, so changing its thresholds does not repair selection/readiness. Use the resulting evidence to distinguish mismatched labels from a failed probe, startup issue, or listener mismatch rather than disabling health checks.

If the API then works but replacement loses its only uploaded file, inspect the storage design/PVC mount or external object-store use. Service routing cannot preserve files.

</details>

**Official teaching and practice:** [Deployment manifest walkthrough](https://learn.microsoft.com/en-us/training/modules/deploy-apps-azure-kubernetes-service/2-create-deployment-manifests), [Service types and ports](https://learn.microsoft.com/en-us/training/modules/deploy-apps-azure-kubernetes-service/3-expose-applications), [ConfigMaps](https://learn.microsoft.com/en-us/training/modules/configure-apps-azure-kubernetes-service/2-define-configmaps), [Secrets](https://learn.microsoft.com/en-us/training/modules/configure-apps-azure-kubernetes-service/3-implement-secrets), and [PVC-to-mount walkthrough](https://learn.microsoft.com/en-us/training/modules/configure-apps-azure-kubernetes-service/4-persistent-storage) are retained in the [local deployment](assets/official-learn/deploy-apps-azure-kubernetes-service.html) and [configuration](assets/official-learn/configure-apps-azure-kubernetes-service.html) modules. Use the [official deployment lab](assets/official-learn/lab-deploy-apps-azure-kubernetes-service.html) and [configuration/storage lab](assets/official-learn/lab-configure-apps-azure-kubernetes-service.html) for the corresponding complete manifests.

**References:** [C-MANIFEST](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/), [C-SERVICE](https://kubernetes.io/docs/concepts/services-networking/service/), [C-AKS](https://learn.microsoft.com/en-us/azure/aks/troubleshooting).

### 2.5 Diagnose end-to-end connectivity - C7

**Compare the failing caller, not just your laptop.** The same hostname may resolve differently inside a private cluster. Record caller location, hostname/path, time, and whether every request fails. Intermittent failure can follow one replica or a canary traffic share; group evidence by pod/revision instead of treating one successful request as proof that all instances work. Use safe correlation identifiers, not tokens or document contents.

Use the official pod, Service, and EndpointSlice inspection commands above for current state. For a container that has restarted, compare current/previous logs and the event timeline. These read-only commands require an existing authorized cluster context and the lab namespace; replace `YOUR_POD_NAME` with the failing pod:

```powershell
kubectl logs YOUR_POD_NAME -n ai200-lab
kubectl logs YOUR_POD_NAME -n ai200-lab --previous
kubectl get events -n ai200-lab --sort-by=.metadata.creationTimestamp
```

`--previous` may contain the traceback from the container instance that exited; it can report no previous container when none is retained. For a multi-container pod, add `-c CONTAINER_NAME`. Events give a recent timeline, not a permanent audit history, so collect the original failure evidence promptly. Captured logs can contain sensitive application output; handle them safely.

No ready endpoints does not prove a selector mismatch: matching pods can be unready. Inspect the selected Service's EndpointSlice addresses, ports, and readiness conditions, then compare actual pod labels and probe results. Do not count unrelated slices in the namespace or disable readiness to make the count look healthy.

<mark class="study-highlight">An HTTP 401 usually points toward authentication, a 403 toward an authorization/policy decision, and a proxy 502/503 toward backend/routing/availability problems, but codes are evidence, not proof of origin.</mark> Determine which component generated the response. A database may report authentication through its own protocol exception rather than HTTP; preserve the real provider error instead of forcing every dependency failure into an HTTP category.

**Work one incident through the ladder:** after a release, the public API returns 503. DNS resolves and TLS completes, so they are not the first suspects. The ingress/controller reports no ready upstream. The Service has no ready endpoints; pod labels match the selector, but readiness fails on port 8000. Python's startup log says the new server listens on 8080. Restore a consistent intended listener/target/probe configuration through a corrected template or a known-good release. Verify readiness, then endpoints, then the external request, and finally one authorized database-backed operation. Restarting everything or granting database Owner would not address the observed mismatch.

**Be precise about what port-forward bypasses.** <mark class="study-highlight">A successful `kubectl port-forward` tests a selected pod, not the public ingress, normal Service data path, or every replica.</mark> Even `port-forward service/...` selects a pod behind that Service; it is not an end-to-end Service routing test. Compare with a normal authorized in-cluster request to the Service, then the external route. See the [Kubernetes port-forward walkthrough](https://kubernetes.io/docs/tasks/access-application-cluster/port-forward-access-application-cluster/). Use available lab tools; minimal images may lack a shell, `curl`, or DNS utilities. These checks are diagnostics, not alternate production routes.

**Close the evidence loop after a fix:** check the intended image/revision, healthy replicas, correct ready endpoints, external route, and a representative authenticated request with the right tenant result. <mark class="study-highlight">Recheck that unauthorized users still cannot read another tenant's document.</mark> If latency appeared only after scale-out, compare database connections/throttling before adding more replicas. "Health endpoint returns 200" proves only the dependencies that endpoint actually tests.

**Checkpoint — what did the test bypass?** A request through `kubectl port-forward` to one pod succeeds while the public hostname fails. Which conclusion is justified?

- **A.** The Service's selector and all ready endpoints are correct; inspect only public DNS.
- **B.** The selected pod answers through that diagnostic path; compare the normal Service and ingress paths next.
- **C.** Every replica runs a healthy release; the remaining failure must be TLS.

<details>
<summary>Answer and reasoning</summary>

**B.** Pod-level forwarding does not prove DNS, TLS, ingress rules, normal Service selection, or the behavior of other replicas. A assumes the test exercised the Service; C generalizes from one pod and invents a TLS diagnosis. Move outward with a normal in-cluster Service request and correlated ingress/client evidence, using available authorized diagnostics.

If the public API works but its database call fails instead, move inward to the outbound dependency boundary; continuing to change ingress would target the wrong path.

</details>

**Official teaching and practice:** [pod/Service troubleshooting](https://learn.microsoft.com/en-us/training/modules/monitor-apps-azure-kubernetes-service/3-troubleshoot-pods-services) and [connectivity/endpoints/port-forward walkthrough](https://learn.microsoft.com/en-us/training/modules/monitor-apps-azure-kubernetes-service/4-verify-connectivity) are retained in the [local monitoring module](assets/official-learn/monitor-apps-azure-kubernetes-service.html) and [official troubleshooting lab](assets/official-learn/lab-monitor-apps-azure-kubernetes-service.html). For other hosts, compare [App Service observation](https://learn.microsoft.com/en-us/training/modules/deploy-containers-azure-app-service/5-observe-troubleshoot) and [Container Apps deployment verification](https://learn.microsoft.com/en-us/training/modules/deploy-containers-azure-container-apps/6-verify-deployment). The [official source inventory](assets/official-learn/index.html) records the retained teaching layer and reuse attribution.

Do not start by widening firewalls or granting broad roles. First distinguish networking, identity, routing, and process errors. The next chapter follows the dependency end of this path: storing documents and retrieving the right ones.

## 3. Develop AI solutions with data management services

![Vector retrieval combines an authorized request, a compatible embedding, scoped filters, and a vector store.](assets/diagrams/vector-retrieval.svg)

**How to study this chapter.** Follow one support-document application through three possible data services. A customer uploads a password-reset guide; the application saves passages, searches the passages the customer is allowed to see, and may cache a result. The important questions are not just "Can this service store vectors?" but "Which record is the truth, what work happens for one request, and what happens if that work stops halfway?" The explanations and worked reasoning below are our teaching layer, not quotations from Microsoft Learn. The linked course units provide the official reading behind each topic.

**Reading versions.** The local official course/module and lab snapshots were checked on 11 December 2026. Version-sensitive product guidance noted here was checked against live Microsoft documentation on 15 December 2026. Preserve the distinction between an exercise's fixed setup and the current service; where the official pages disagree, the limitation is identified rather than turned into an unconditional rule.

### 3.1 Embeddings, similarity, and retrieval

![Synthetic 2D vector geometry: query is 1,0; A is 0.8,0.6; B is 0,1; C is -1,0. Their cosine distances are 0.2, 1, and 2, respectively.](assets/diagrams/vector-geometry.svg)

**Follow a document-search example:** a user asks "How can I reset my password?" A relevant paragraph may say "Change a forgotten sign-in password." A nearby vector is a candidate match, not proof that the paragraph is correct or authorized for this user. The coordinates are learned features, not a readable list of facts.

<mark class="study-highlight">A vector index accelerates finding neighbors; it does not create embeddings or generate an answer.</mark> Keep the jobs separate: the model creates the numbers, the database searches them, and an optional language model writes an answer from the retrieved text.

**A Python value is not a model call.** A list such as `[0.2, -0.1, 0.7]` illustrates the representation, but typing three numbers does not produce a meaningful embedding. In a real application, an embedding API accepts text and returns a numerical sequence. The application extracts that sequence from the response, checks its length against the chosen storage contract, and stores it with the original passage. A chat/completion deployment and an embedding deployment have different jobs; substituting the name of a chat model does not make it an embedding API. The three-dimensional literals later in this chapter teach database mechanics, not language understanding.

**Trace a complete retrieval.** Document `password-help`, source version 7, becomes passages `chunk-1` and `chunk-2`, each carrying `tenant-a`, source location, and the embedding contract. A signed-in caller asks a question. The API validates identity and determines allowed tenant/document scope on the server; it does not accept a replacement scope just because the JSON request contains one. It embeds the question with the compatible model, searches within that scope, and receives passage text, identifiers, and distances. It then supplies selected authorized passages to answer generation and uses their source locations for citations. If no suitable authorized passage remains, "not found in the available sources" is safer than silently searching another tenant.

**Check a chunk in isolation.** A passage containing only "follow these steps" may lose the heading that distinguishes an account password from a device PIN. Retrieve it with a real question and check whether the passage and its source metadata still identify the right procedure. Use that failure to adjust chunk boundaries rather than simply making every chunk larger.

Keep the embedding model/version, dimensions, preprocessing, and distance metric consistent. <mark class="study-highlight">Two vectors can have equal lengths yet come from incompatible embedding spaces.</mark> A model change generally requires a controlled re-embedding/index migration, not merely changing one environment variable.

For example, two different models can both output 1,536 numbers while assigning different meanings to those positions. Comparing them is like comparing coordinates from different maps without a conversion. **Preprocessing** means preparation such as text cleanup and chunking. Record the model and preparation choices so stored documents and new queries remain compatible.

**Make migration observable.** Build a new embedding generation beside the old one, track which source version each vector represents, test the new generation, and switch reads only when its required content is ready. Merely updating the dimension declaration can produce insertion errors; keeping the same dimensions while mixing models can be worse because the query succeeds but ranks meaningless comparisons. If a source passage changes while embeddings refresh asynchronously, keep its content/version and embedding/version relationship explicit rather than presenting an old vector as if it represented the new text.

**Check whether the returned score is a distance or a similarity.** The Cosmos storage reading above describes larger-is-better cosine similarity, while the pgvector reading describes smaller-is-better cosine distance. Do not copy a threshold or sort direction between them based on the label "score." Check the actual operation's contract and verify it with known vectors; the example below uses cosine distance, commonly `1 - cosine similarity`.

**Read the small diagram:** the synthetic query is `[1, 0]`. Vector A points mostly the same way, B points at a right angle, and C points the opposite way. Their cosine distances are 0.2, 1, and 2, so ascending distance puts A first. These two-dimensional numbers illustrate arithmetic only; real embedding coordinates do not usually correspond to visible concepts such as "password" and "billing." **Normalization** rescales a vector, commonly to length one; changing it can affect metrics that depend on vector magnitude.

**A score is not a probability.** <mark class="study-highlight">Cosine distance 0.2 does not mean an answer is "80% correct."</mark> It describes this comparison under this metric. Thresholds must be evaluated for the model, content, and questions being used; a threshold copied from another system is not a reliability guarantee. A nonzero vector is needed for a meaningful cosine comparison because a zero vector has no direction.

Use the exact search taught above as a baseline for approximate nearest-neighbor (ANN) search. Keep two sources of approximation separate: ANN can skip candidates, while **quantization** stores numbers with less precision and can change their distances. Neither changes how the embedding model originally created the vector.

**Measure the tradeoff:** `k` is the requested number of results. If exact search finds ten nearest IDs and ANN returns eight of those IDs, recall@10 is 8/10, or 0.8. This measures agreement with exact search, not whether all ten passages truly answer the question. Also evaluate relevance with representative questions. **p95 latency** is the duration at or below which 95% of measured queries finish; **throughput** is work completed per unit of time. Measure these alongside memory and cost under comparable conditions. A fast query returning unauthorized documents or irrelevant chunks is not a successful retrieval system.

!!! warning
    For tenant isolation, derive the tenant/access filter from trusted authorization context. Do not trust a caller-supplied tenant ID by itself. <mark class="study-highlight">Keep access filters in retrieval; fetching globally and hiding forbidden results afterward risks leakage and poor recall.</mark>

**Two authorization checks have different jobs.** An Azure identity may be permitted to connect to the database while the application still has to restrict which customer's documents the caller can retrieve. An application identity with broad data access does not automatically implement per-user access rules. If permissions change, update searchable access metadata and invalidate affected cached answers; an answer generated yesterday can still disclose revoked information today. Metadata filters and parameters also have separate jobs: the filter expresses allowed scope, while parameter binding safely supplies its values.

**Reasoning checkpoint.** An engineer changes the query model but keeps 1,536 dimensions and all queries still run. Has compatibility been proved? What evidence would you check before changing the index?

<details>
<summary>Answer and reasoning</summary>

**No:** matching length proves only one part of the representation contract. Compare known relevant results, check the recorded model/version and preprocessing, and re-embed/migrate where required. Changing the index algorithm cannot repair incompatible embeddings.

</details>

**Official course reading:** [store and retrieve embeddings](https://learn.microsoft.com/en-us/training/modules/implement-vector-search-azure-cosmos-db/2-store-retrieve-embeddings), [run semantic retrieval](https://learn.microsoft.com/en-us/training/modules/implement-vector-search-azure-database-postgresql/5-run-vector-similarity-search-semantic-retrieval), and [index and query Redis vectors](https://learn.microsoft.com/en-us/training/modules/implement-vector-storage-azure-managed-redis/2-index-query-vector-data).

**References:** [D-COSMOS-VECTOR](https://learn.microsoft.com/en-us/azure/cosmos-db/vector-search), [D-PGVECTOR](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgvector), [D-REDIS-VECTOR](https://learn.microsoft.com/en-us/azure/redis/overview-vector-similarity).

### 3.2 Cosmos DB for NoSQL - D1-D4

#### Data model, SDK, and partition-aware queries

**Path, value, and ID are different.** `/tenantId` names where the key is found inside an item. `tenant-a` is one item's value at that path. `chunk-1` is the item's required string `id`. Another tenant can also have `chunk-1`, because the `(partition-key value, id)` pair identifies the item. Different item shapes are allowed, but your application still needs a reliable contract for fields it depends on: an absent or differently spelled tenant field cannot be wished into the intended routing value.

A **cross-partition query** needs work from multiple partitions, often because the required scope spans several key values. It can be necessary; it is not automatically a mistake. The important distinction is deliberate scope: do not fan out across every tenant when the authorized request needs only one.

**Choose the operation from what you know.** An API route with an authorized tenant and exact chunk ID can do a point read. A route asking "find all chunks belonging to document 17" needs a query unless the data model supplies another direct lookup. Even `SELECT ... WHERE c.id = @id` is still a query, not the SDK's point-read operation. A not-found response to a point read may mean the supplied ID/key pair does not exist; verify the partition value as well as the ID before concluding that data was deleted.

**Why key choice matters:** grouping by tenant makes many tenant-scoped reads straightforward, but one extremely busy tenant can concentrate demand in a **hot partition** while other partitions have spare capacity. Consider how both data size and requests spread over key values, including service limits on logical partitions. A partition boundary is not an authorization boundary: the application must still validate which tenant the caller may access.

Use the official SDK setup above for these checks. In a tenant query, parameter binding safely supplies the tenant value, `WHERE` restricts eligible items, and `partition_key` routes the request. <mark class="study-highlight">None of those steps authorizes the caller.</mark> Establish the allowed tenant on the server.

**If no rows come back,** check the selected resource, actual key path/value, and item shape without removing the access filter. An empty result can be valid. Consume the full iterator before judging query cost.

**If the operation fails,** separate missing local configuration such as `COSMOS_ENDPOINT`, network reachability, and Cosmos data-plane permissions. Obtaining a credential or a container-client handle proves neither access nor resource existence. Reuse an appropriately managed client in a long-running API; do not dump production documents or credentials during diagnosis.

**Official course reading and exercise:** [explore the NoSQL model](https://learn.microsoft.com/en-us/training/modules/build-query-azure-cosmos-db/2-explore-cosmos-db-nosql), [use the SDK](https://learn.microsoft.com/en-us/training/modules/build-query-azure-cosmos-db/3-implement-cosmos-db-sdk), [query items](https://learn.microsoft.com/en-us/training/modules/build-query-azure-cosmos-db/4-query-cosmos-db-nosql), and [build a RAG document store](https://microsoftlearning.github.io/mslearn-azure-ai/instructions/cosmosdb/01-build-rag-document-store.html). The official document-store lab uses `/documentId`; this chapter uses `/tenantId` to illustrate tenant routing. Read the actual container definition before supplying a key—these are alternative teaching models, not interchangeable key paths.

#### RUs, indexing, and consistency

![Request-charge accounting: consume every page and sum its reported RU, including pages that contain no items but have a continuation token.](assets/diagrams/cosmos-ru.svg)

**Keep charge and capacity separate.** A request's RU charge measures work consumed; provisioned RU/s is an available rate, not a charge per returned document. Serverless uses a different capacity/billing model. A one-row query can still inspect many candidates, so its result count alone does not explain its cost.

**Measure one whole request.** Suppose a synthetic search consumes three service responses charged 3.2, 2.4, and 0.8 RU. Its measured response-charge total is 6.4 RU, even if the middle page contains no items. An empty page can still carry a continuation token and is not proof that iteration is finished. Record charge through the supported SDK response hook/diagnostics while consuming the query; do not repeatedly sample only the client's last response and assume it is a running total. Compare the same data, parameters, consistency, and number of consumed pages before and after tuning. Also inspect throttling/retry diagnostics so user-visible time is not hidden behind a small-looking final response.

**Why indexing changes both sides of the bill.** An index is another maintained representation of stored fields. A write that changes indexed values must maintain it; a read can then avoid inspecting as much source data. Removing every index may reduce write work but force scans for real queries. Conversely, scalar-indexing every embedding element adds work without replacing the dedicated vector index. Keep filters and sort fields indexed for the operations you actually run, remove unnecessary paths carefully, and measure writes as well as reads. Smaller result projections reduce returned data, but do not by themselves prove that candidate-search work fell proportionally.

**A signed-in session is not a Cosmos session token.** Suppose one API instance saves a corrected paragraph and another handles the next read. The second client's requests do not automatically inherit the first client's consistency context just because the browser user is the same. Preserve the supported session context when required. A session token carries consistency information, not authorization.

Strong consistency's **linearizability** means a read after a completed write sees that write or a later one within the guarantee's scope. <mark class="study-highlight">It does not make a multi-step workflow across partitions or services one atomic transaction.</mark>

**Fresh source data does not mean a fresh search projection.** <mark class="study-highlight">Even a correctly consistent read of an updated source item cannot make an asynchronous embedding worker finish sooner.</mark> Investigate separately: was the source write committed, did the read preserve its required consistency context, has the derived embedding caught up, and is an old answer still cached? Changing account consistency cannot repair a worker backlog or stale Redis value.

**Account default versus a read override:** the traditional `ConsistencyLevel` override lets a read use a weaker level than the account default; it does not upgrade a weaker account to strong consistency. Do not assume the Python examples gain stronger guarantees merely by changing a request option.

!!! note
    Microsoft also documents a separate **Preview** feature, `ReadConsistencyStrategy`, for supported .NET and Java SDK versions in **Direct** connection mode. It can request stronger reads than the account default. This is not the traditional override and is not a Python feature to copy into [W3](03-lab-workbook.md#w3-cosmos-sdk-write-point-read-filtered-vector-query-and-ru-accounting). See [manage consistency levels](https://learn.microsoft.com/en-us/azure/cosmos-db/how-to-manage-consistency) for the SDK/version and mode requirements. Keep this qualification separate from the five consistency-level definitions.

SDK queries are lazy and paged. Constructing an iterator is not the same as executing the full query. A page/continuation boundary is not necessarily a business batch boundary, and a final response's RU header is not automatically the sum of all requests. [W3](03-lab-workbook.md#w3-cosmos-sdk-write-point-read-filtered-vector-query-and-ru-accounting) demonstrates writes, parameterized vector retrieval, and per-response RU accumulation.

429s can indicate insufficient throughput or uneven partition pressure. Unlimited immediate retries worsen the problem. Honor SDK backoff and investigate request distribution.

**Official course reading:** [understand indexes](https://learn.microsoft.com/en-us/training/modules/optimize-query-performance-azure-cosmos-db/2-understand-indexes-cosmos-db), [reduce RU costs](https://learn.microsoft.com/en-us/training/modules/optimize-query-performance-azure-cosmos-db/5-reduce-ru-costs-strategic-indexing), and [choose consistency](https://learn.microsoft.com/en-us/training/modules/optimize-query-performance-azure-cosmos-db/6-choose-consistency-levels-performance).

#### Vector policy versus index policy

**Diagnose the policies from the field outward.** In the official setup above, check that the stored field, embedding-policy path, and vector-index path agree. Then compare actual type, dimensions, and metric with the model's output. <mark class="study-highlight">An embedding policy validates the representation; it does not call a model or populate the field.</mark> Excluding embedding elements from ordinary scalar indexing does not delete the vector or replace its dedicated vector index.

**Two uses of "consistent" are unrelated.** `"indexingMode": "consistent"` concerns index maintenance, not the account's strong/session/eventual read guarantee. Changing it is not a fix for a stale source read.

When reusing the official `VectorDistance` query, keep the authorized tenant filter, bound parameters, matching partition scope, and bounded `TOP N`. Check the actual score contract before choosing sort direction or thresholds; naming a column `score` does not make it a larger-is-better similarity.

**Trace one returned row.** A result with `id = chunk-1`, passage text, and a cosine distance of 0.2 is a candidate from the permitted scope, not an answer already verified as true. Five is an upper bound; fewer rows may exist or qualify. Check source/model versions and relevance before treating the passage as useful grounding. A dimension/path mismatch suggests a data-contract problem; high RU despite correct answers suggests a plan/index/scope problem. These need different fixes.

**Do not benchmark index selection with a handful of rows.** The official index unit explains the 1,000-vector minimum for effective quantizedFlat/diskANN indexing and the scan fallback below it. A tiny dataset can test query mechanics, not establish production recall, latency, or RU savings. Verify current dimension limits and minimum-data requirements for the actual index before drawing conclusions.

**When a rare error code matters,** use the hybrid approach from the course's [metadata and hybrid retrieval unit](https://learn.microsoft.com/en-us/training/modules/implement-vector-search-azure-cosmos-db/4-combine-vector-metadata-filtering) and the [current hybrid-search article](https://learn.microsoft.com/en-us/azure/cosmos-db/gen-ai/hybrid-search), but distinguish a good text match from required identifier equality.

**Follow a hybrid request without confusing scores.** For "password reset error E123", generate the compatible query vector and supply suitable lexical search terms. Keep the authorized tenant condition. Cosmos DB supports `ORDER BY RANK RRF(...)` combining `VectorDistance(...)` and `FullTextScore(...)`: **reciprocal rank fusion (RRF)** merges positions in ranked results rather than pretending that a vector distance and a text score share one numerical scale. Optional weights change the influence of those ranking components. They do not make results more authorized, guarantee literal code equality, or turn the final rank into a probability. If exact identifier equality is required, model and filter that identifier explicitly.

**Keep old labs and current provisioning distinct.** The local Cosmos labs enable `EnableNoSQLVectorSearch`; the [current vector overview](https://learn.microsoft.com/en-us/azure/cosmos-db/vector-search) says vector search is enabled by default. This is a snapshot/version difference, not a reason to require an obsolete setup step in every new deployment. Policy-change guidance also differs between current vector and hybrid articles. Plan a controlled replacement/reindexing workflow for changed vector contracts, validate the API operation supported by the actual service, and do not assume any policy can be edited in place without rebuilding.

**Official exercise:** [build semantic search](https://microsoftlearning.github.io/mslearn-azure-ai/instructions/cosmosdb/02-build-semantic-search.html) connects ingestion, `VectorDistance`, and metadata filtering; [compare query performance](https://microsoftlearning.github.io/mslearn-azure-ai/instructions/cosmosdb/03-optimize-query-performance.html) compares index choices and RU measurements. Its results are workload evidence, not universal promises that one index is always best.

#### Change feed processing

![Change-feed replay window: a durable effect may commit before its checkpoint; a crash between them can repeat the effect.](assets/diagrams/changefeed-replay.svg)

The official change-feed setup can refresh a **projection**, a derived search copy of the source data. Its lease/checkpoint state records ownership and progress, not proof that each external effect happened exactly once.

Delivery is **at least once**: the same change can be delivered again. Make the handler **idempotent**, so processing the same logical update again does not repeat an unwanted effect. <mark class="study-highlight">Save progress only after the **durable side effect**, a change that survives process failure, succeeds.</mark> For example, if the search-table update commits and the process crashes before its checkpoint is saved, the next run can receive that update again. Checkpointing first has the opposite risk: a crash can leave missing work marked as complete.

A **replay** is processing previously delivered work again. To protect a derived document from stale replay, a source can supply a **monotonic per-document version**: a value that increases with each change to that document. If version 9 is already applied, the handler must not replace it with version 8. The comparison and update need appropriate concurrency protection; reading a version and then unconditionally writing later can still race. An opaque ETag is useful for equality/conditional updates but is not automatically a sortable version number.

**Walk a failure through recovery.** The worker reads version 8 of `password-help`, obtains a new embedding, and conditionally updates the search projection. It crashes before recording progress. Its successor can see version 8 again, recognize that version 8 is already applied, and complete without creating duplicate chunks. If version 9 completed first, the version guard rejects the old version 8. If embedding generation fails before any durable update, the work must remain recoverable rather than be acknowledged as complete. Keep the source identity/version with retry records so operators can distinguish "never applied" from "applied but checkpoint uncertain."

!!! note
    **Python caveat:** the processor library is documented for .NET/Java, not Python. For Python, study the pull model with your own continuation/checkpoint management or use the Azure Functions Cosmos DB trigger, which manages processor integration for you. Recognize the processor concepts even when your implementation language uses a different entry point.

For the Functions alternative, configure the supported retry policy and plan for exhausted retries or failures that will not recover automatically. An uncaught exception is not proof of indefinite replay. [W7](03-lab-workbook.md#w7-actual-python-functions-bindings-and-retry-ownership) explains who owns trigger processing. **[W12](03-lab-workbook.md#w12-durable-change-projection-retry-exhaustion-and-reconciliation) implements** a bounded retry decorator, a durable Blob journal that records pending batches, and a PostgreSQL projection that checks source versions before applying updates. It recovers unfinished batches and compares against the source to repair gaps when an outage prevented journal writes. A retained, versioned **tombstone** records that an item was deleted; it lets the handler reject an older replay instead of recreating deleted content.

The default/latest-version feed concerns inserts and updates, not a complete audit trail of every intermediate version or a universal delete stream. All-versions-and-deletes support has separate prerequisites/status. Do not assume every deletion will invalidate a cache through the default mode.

**Observe the gap, not just whether the worker is running.** A live process can still be far behind the source. Track processing lag, repeated failures, last successful projection updates, and checkpoint progress. If a malformed item repeatedly fails, preserve enough durable context to repair or quarantine it under an explicit policy instead of silently skipping it. Recovery is complete only when the intended projection is repaired, not merely when an exception stops appearing. Ordering within a logical partition also should not be mistaken for one global event order across all tenants.

**Cosmos reasoning checkpoint.** You know a chunk's ID and authorized tenant, but see an old generated answer. Which read would you use first, and what evidence would distinguish a stale source read, delayed projection, and stale cache?

<details>
<summary>Answer and reasoning</summary>

**Start with the ID/key point read under the required read guarantee**, preserving session context where needed. Compare source version, projection version, and cache version. A broader cross-partition query will not make the cached answer fresh. If the projection is behind, examine feed processing/checkpoints; if it is current, examine cache invalidation. The symptom "old answer" does not identify a single database-consistency failure.

</details>

**Official course reading:** [refresh embeddings with the change feed](https://learn.microsoft.com/en-us/training/modules/implement-vector-search-azure-cosmos-db/5-change-feed-trigger-embedding-refresh). Read the processor's delivery guarantee separately from successful business effects: one source change is not a promise of exactly one external write.

**References:** [D-COSMOS-PY](https://learn.microsoft.com/en-us/azure/cosmos-db/nosql/quickstart-python), [D-COST](https://learn.microsoft.com/en-us/azure/cosmos-db/optimize-cost-reads-writes), [D-CONSISTENCY](https://learn.microsoft.com/en-us/azure/cosmos-db/consistency-levels), [D-CONSISTENCY-CONFIG](https://learn.microsoft.com/en-us/azure/cosmos-db/how-to-manage-consistency), [D-COSMOS-VECTOR](https://learn.microsoft.com/en-us/azure/cosmos-db/vector-search), [D-FEED](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-processor), [D-PULL](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-pull-model), [I-FUNC-FEED](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-cosmosdb-v2-trigger), [I-RETRIES](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-error-pages).

### 3.3 Azure Database for PostgreSQL and pgvector - D5-D10

#### Schema and secure client access

**Test the relationship across tenants.** Suppose tenants A and B both have document 17. A chunk's foreign key and joins must identify the intended tenant/document pair, not just document 17. Otherwise valid-looking local IDs can connect one tenant's passage to another tenant's document. Check this boundary when adapting the official schema.

**Schema also has a PostgreSQL-specific meaning.** A database can contain named namespaces called schemas, such as `public`; each can contain tables and other objects. Thus "design the data schema" describes the structure and rules, while `public.ai200_chunks` identifies a table inside a namespace. Selecting a database or namespace does not create row-level tenant authorization; that still needs a deliberate application/database policy.

**Keep important rules enforceable.** Use typed columns and constraints for tenant identity, required relationships, and dates when appropriate; reserve flexible JSONB for attributes that genuinely vary. If a frequently queried JSONB path is slow, inspect its expression and index rather than assuming every nested lookup is indexed automatically.

**A transaction groups changes into one commit or rollback.** Suppose ingestion must insert a document and its chunks together. If chunk insertion fails, rolling back the database transaction avoids leaving half of that database update committed. `COMMIT` makes the transaction's changes durable under the database's configured guarantees; `ROLLBACK` cancels its uncommitted changes. <mark class="study-highlight">This does not make a remote embedding API or Redis write part of the same PostgreSQL transaction.</mark> Usually obtain slow external results before opening a short transaction, then verify the source version and save the related database changes together. Long open transactions hold resources and can impair other work.

In Python, `psycopg` is a PostgreSQL driver; the `pgvector` adapter can register vector serialization, translating between Python values and the database's vector type. Use bound parameters, TLS validation, and credentials supplied securely. If using Microsoft Entra tokens, connection establishment must handle token acquisition and expiry correctly; a token is temporary proof of identity, not a permanent password to bake into a connection string.

**Parameters carry values, not SQL syntax.** In psycopg, pass a query with `%s` placeholders and a separate sequence of values to `execute`; do not interpolate with f-strings or put quote marks around the placeholder. The driver handles the value representation, including dangerous-looking text as data. Table/column names are identifiers, not ordinary value parameters: use fixed approved names or the driver's identifier-composition API when genuinely needed. Parameter binding prevents values from becoming SQL instructions; it does not decide which tenant the caller is allowed to select.

**Separate connection failures by layer.** A timeout can mean an unreachable endpoint, firewall/private-network route, or exhausted connection capacity. Certificate verification failure is not repaired safely by disabling TLS checks. Authentication/role errors call for checking the identity and database permissions. Once SQL runs, a failed statement can leave the transaction needing rollback before reuse. Return clean connections to the pool; repeatedly retrying the same failed transaction without correcting its state does not repair it.

**Official course reading and exercise:** [connect securely](https://learn.microsoft.com/en-us/training/modules/build-query-azure-database-postgresql/3-connect-to-postgresql), [create schemas](https://learn.microsoft.com/en-us/training/modules/build-query-azure-database-postgresql/4-create-manage-schemas), [query relational and JSONB data](https://learn.microsoft.com/en-us/training/modules/build-query-azure-database-postgresql/5-query-data), [integrate Python clients](https://learn.microsoft.com/en-us/training/modules/build-query-azure-database-postgresql/6-integrate-sdks-apps), and [build an agent-tool backend](https://microsoftlearning.github.io/mslearn-azure-ai/instructions/azure-database-postgresql/01-build-agent-tool-backend.html). The backend lab persists conversations, messages, and task checkpoints: database work here is broader than vector search.

#### Extension and query syntax

**If the official extension setup fails, check both levels.** Azure server configuration must allowlist the extension, and the target database must enable `vector`. Permission at server level does not enable every database. `CREATE EXTENSION IF NOT EXISTS vector` tolerates an already-installed extension; it does not upgrade its version or make later table creation safe to rerun.

**Check constraints against bad inputs.** `NOT NULL` rejects SQL null, not an empty string. A combined tenant/chunk key prevents duplicate pairs, while a tenant-leading ordinary index and an ANN vector index serve different access patterns. Keep bound tenant/vector values and the authorized filter when adapting the official query.

**Work out an expected result.** With query `[1,0,0]`, a stored vector `[1,0,0]` has cosine distance 0, `[0,1,0]` has distance 1, and `[-1,0,0]` has distance 2. If all three belong to tenant A, that is their ascending order. If the distance-0 row belongs only to tenant B, it must not appear in A's result. `LIMIT 5` does not demand five rows when fewer qualify. Equal distances do not establish a stable order between tied rows, so do not infer a permanent pagination order from distance alone.

<mark class="study-highlight">An index with the wrong operator class does not automatically accelerate another distance metric.</mark> Keep the nearest-neighbor distance expression directly in ascending `ORDER BY` with `LIMIT` when expecting an index-compatible query.

For a slow query, compare its distance operator with the index's operator class using the official mapping above, then inspect the chosen plan. Index existence alone is not evidence that the query uses it.

**Why negative inner product looks unusual.** A dot product of 0.9 is a better maximum-inner-product match than 0.4. `<#>` exposes their negatives, -0.9 and -0.4, so ascending order still places the preferred match first. Do not negate it again inside the nearest-neighbor `ORDER BY` merely to make the displayed number familiar; that changes the expression the index must support. If an application displays a transformed similarity, distinguish its presentation from the index-compatible search order.

**Official course reading and exercise:** [store and query pgvector embeddings](https://learn.microsoft.com/en-us/training/modules/implement-vector-search-azure-database-postgresql/2-store-query-embeddings-pgvector), [fast vector similarity search](https://learn.microsoft.com/en-us/training/modules/implement-vector-search-azure-database-postgresql/3-perform-fast-vector-similarity-search), and [implement product vector search](https://microsoftlearning.github.io/mslearn-azure-ai/instructions/azure-database-postgresql/02-implement-vector-search.html). That lab uses 384-dimensional product vectors; the three-element vectors here illustrate arithmetic only.

#### Index tradeoffs and filtered retrieval

Use the HNSW/IVFFlat setup and tradeoffs above; the additional question here is whether the index finds enough matches *inside the authorized scope*. Vary the relevant search setting (`hnsw.ef_search` or `ivfflat.probes`) against an exact baseline rather than changing both at once. Newer **iterative scans** can continue searching for candidates, but support depends on the installed extension version.

!!! important
    A metadata `WHERE` clause does not mean every ANN plan will efficiently search only authorized rows first. <mark class="study-highlight">With selective filters, ANN candidate retrieval can return too few matching rows.</mark> Investigate query plans, candidate/search settings, supported iterative scans, partial indexes, partitioning, or exact search for small filtered sets. Never remove the access filter just to obtain k results.

For example, the index may find ten promising vectors, then the tenant filter removes nine. Returning one authorized result is safer than returning forbidden rows, but it may miss other relevant authorized passages. A **selective filter** retains a small fraction of all rows. A **partial index** covers only rows meeting its declared condition; **table partitioning** divides data into separately managed parts. These can be useful strategies for appropriate workloads, but their definitions and query conditions must fit the actual access patterns. They are not reasons to trust a caller-supplied tenant.

**Compare like with like.** If the authorized scope contains 100 rows, compute the exact top ten over those same 100 rows, using the same vector, metric, and source snapshot. Compare ANN's authorized IDs with that baseline; comparing against an unfiltered global top ten tests the wrong question. An ordinary tenant index followed by exact distance sorting may be entirely reasonable for a small scope. If an expected ANN index is not selected on a tiny table, the planner may correctly judge a scan cheaper; index existence is not an instruction to use it.

**Index maintenance follows data maintenance.** Updating a vector updates the index representation, but it does not create the new embedding for changed text. Keep text, model marker, source version, and embedding coherent. Normal PostgreSQL maintenance such as `VACUUM` and `ANALYZE` addresses dead row versions and planner statistics; it is not a substitute for re-embedding incompatible data. Review rebuild needs after major data-distribution changes, especially IVFFlat's grouping, and budget build resources instead of assuming indexing is free background work.

**Run the tuning exercise:** [W14](03-lab-workbook.md#w14-reproducible-vector-recall-latency-and-plan-experiments) contains the complete 12,000-row/30-query generator and exact-versus-HNSW/IVFFlat recall@10 and p50/p95 benchmark. It checks the actual plan, includes a 1%-selective tenant, prints exact result IDs, and supplies annotated scan/filter/buffer interpretation. A lower latency with poor authorized-result recall is not a successful optimization.

**Azure PostgreSQL DiskANN is a separate extension, `pg_diskann`, not a pgvector index alias.** It provides another graph-based ANN option on supported servers. Allowlist `vector` and `pg_diskann`, enable both in the target database, then create `USING diskann (embedding vector_cosine_ops)` for a cosine query. Inspect installed versions and the plan.

Its query search-list setting, `diskann.l_value_is`, trades search work against recall; build settings `max_neighbors`/`l_value_ib` change graph/build resources. Iterative ordering and optional **product quantization** have separate version/capability constraints. Product quantization compresses vector portions into compact codes; this can reduce resource use but introduces approximation. **Reranking** recalculates distances for retrieved candidates using a more precise representation. It can improve their order, but cannot recover a relevant vector that never entered the candidate set. Current product quantization documentation marks it Preview. Do not copy Azure-only extension syntax into an ordinary local pgvector image or infer one universal dimension limit across types/versions. [W14](03-lab-workbook.md#w14-reproducible-vector-recall-latency-and-plan-experiments) explains the controlled comparison and reranking boundary.

**Official course reading:** [manage embedding/index lifecycle](https://learn.microsoft.com/en-us/training/modules/implement-vector-search-azure-database-postgresql/4-manage-index-lifecycle-embedding-updates), [choose vector indexes](https://learn.microsoft.com/en-us/training/modules/optimize-vector-search-azure-database-postgresql/3-choose-configure-vector-indexes), and [optimize data layout](https://learn.microsoft.com/en-us/training/modules/optimize-vector-search-azure-database-postgresql/4-optimize-data-layout). The [official optimization lab](https://microsoftlearning.github.io/mslearn-azure-ai/instructions/azure-database-postgresql/03-optimize-vector-search.html) supplies another workload for examining plans. For Azure-specific behavior, the [DiskANN article](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgdiskann) documents Preview product quantization starting with `pg_diskann` v0.6; this is not a promise about every installed extension.

#### Compute, memory, storage, and connections

![Capacity arithmetic: 120 connections comprise 96 app connections and 24 reserved; one million 1536-dimensional FLOAT32 vectors contain 6144000000 raw bytes before overhead.](assets/diagrams/capacity-budget.svg)

**Read evidence before buying capacity:** `EXPLAIN` shows the database's chosen steps. `EXPLAIN (ANALYZE, BUFFERS)` additionally runs the query and reports actual timing/row information plus buffer activity, helping you see work in memory versus reads needing I/O. **I/O** means reading or writing data to storage. Use a safe representative read; `ANALYZE` executes the statement, so do not use it casually on expensive or mutating production statements.

| Evidence | Possible response to evaluate |
|---|---|
| CPU-bound distance computations | Reduce unnecessary candidates/dimensions where valid; tune query/index; evaluate more CPU |
| Index/data repeatedly read from disk | Review memory/cache working set and I/O/storage sizing |
| Index build spills or takes excessive time | Review maintenance memory and resource headroom |
| Too many concurrent connections | Reuse clients/pools; bound app concurrency; use PgBouncer where supported |
| ANN misses relevant filtered matches | Tune search effort/filter strategy and measure recall |

Do not assume more vCores fix a wrong query plan or a connection leak.

**Distinguish a leak from a slow working set.** If borrowed connections never return, increasing their limit only postpones exhaustion. If they return normally but queries repeatedly read index/data pages from storage, inspect memory and I/O evidence. More CPU alone may fix neither.

**Check the actual pooling endpoint.** The [current Azure PgBouncer article](https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-pgbouncer) documents port 6432 and configuration through server parameters. Connecting to the same host on ordinary PostgreSQL port 5432 does not by itself send traffic through built-in PgBouncer. Inspect the resource's enabled setting, pooling mode, and prepared-statement configuration rather than inferring them from a tutorial's defaults.

**Follow one Python request through a pool.** A request waits for a slot within a bounded timeout, borrows a connection, executes a parameterized query in the driver's intended transaction scope, consumes its results, then commits or rolls back and returns the connection. A cursor is the handle for executing SQL and reading returned rows; closing a cursor is not the same as finishing its transaction. Context-manager behavior differs by object: a pool's connection context returns the connection, while a standalone connection's lifetime has its own rules. Know the actual driver's contract instead of assuming every `with` means the same cleanup.

**Bounded does not mean unlimited waiting.** When all pool slots are busy, additional requests queue or time out; increasing HTTP workers does not create database capacity. Keep transactions short, release connections before slow model calls where possible, and bound upstream concurrency. For Entra authentication, ensure newly opened physical connections can acquire fresh tokens; recreating the whole pool for each query defeats reuse, while storing one startup token forever can break later connection creation.

Apply the official pooling modes to the state your code actually keeps. In transaction mode, the next transaction can use a different backend even through the same client connection.

<details>
<summary>Follow two transactions through the pool</summary>

Request A borrows a client connection. PgBouncer assigns server session 7 for `BEGIN ... COMMIT`. At commit, session 7 returns to the server pool. The same client connection's next transaction may use session 12.

Session 7 can now serve another client, but a temporary table or setting that A left there is not a reliable dependency for its next transaction on session 12. Use the supported transaction-local settings shown above when their lifetime fits the operation. Features such as `LISTEN` and session-level advisory locks still need session continuity.

Test the actual driver/PgBouncer combination before deployment, including automatic statement preparation. Modern protocol-level support can be enabled in suitable configurations; neither "all prepared statements always work" nor "all prepared statements must always be disabled" is a safe universal rule. See [D-POOL](https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-pgbouncer) and [D-POOL-COMPAT](https://www.pgbouncer.org/features.html) for the version/configuration-specific feature matrix.

</details>

<mark class="study-highlight">Establish a total connection budget across replicas rather than sizing each pool independently.</mark>

For example, a 120-connection planning limit minus 24 reserved for other users leaves 96 for app pools. With at most 8 replicas, a pool of at most 12 connections per replica fits that simple budget: `8 * 12 + 24 = 120`. This is a planning ceiling, not a latency or throughput guarantee. **Headroom** is spare capacity kept for variation and administration; also account for deployment overlap, when old and new replicas may run together.

Estimate raw vector payload as `rows * dimensions * bytes_per_element`. One million 1,536-dimensional float32 vectors alone require 6,144,000,000 bytes, before rows, metadata, indexes, replicas, and headroom. It is a lower bound, not a recommended database memory/storage size. Higher dimensionality increases distance-computation and storage work; reduce it only with a model-supported, quality-validated strategy.

**Read the units in that estimate.** One float32 coordinate occupies 4 bytes, so one 1,536-coordinate vector contributes `1536 * 4 = 6144` raw bytes. A million contributes about 6.144 decimal GB, or 5.72 GiB. Neither number includes table/page overhead, text, graph links, extra copies, or free space for maintenance. Disk capacity and usable memory are also different budgets. A table can fit on disk while its actively searched index repeatedly misses memory cache.

**Memory settings are not one shared allowance.** `shared_buffers` caches database pages; `work_mem` can be used by individual sort/hash operations, with several operations and sessions active at once; `maintenance_work_mem` serves maintenance work such as applicable index builds. Setting every worker's memory allowance to the server's spare RAM can oversubscribe memory badly. Change settings from measured plans and concurrency, not a universal percentage copied out of a teaching example.

**A missing new chunk may be replica lag, not ANN recall.** Check whether the queried database replica has received the source commit before tuning search. Route writes to the primary and reads requiring immediate primary visibility accordingly. Database replicas are separate servers, not the application replicas counted in the pool example; each needs its own resource, connection, and cost budget.

**Pagination for ordinary records needs a stable order.** A conversation-history endpoint should not fetch every message into Python and then slice the list. SQL `LIMIT` bounds the returned page; a large `OFFSET` can still require scanning and discarding many earlier rows. **Keyset pagination** continues after a last-seen ordered key, such as `(created_at, message_id)`, with a matching comparison and order. The unique tie-breaker prevents equal timestamps from making the boundary ambiguous. Bind the cursor values and retain tenant/access filters. Concurrent changes still require an explicit consistency policy; this ordinary ordered-row technique is not automatically a stable paging protocol for changing ANN rankings.

[W4](03-lab-workbook.md#w4-postgresql-parameterized-retrieval-and-bounded-pooling) supplies a real Python parameterized query with vector adaptation and a bounded pool. Know which values are parameters, which names are schema identifiers, when a transaction commits/rolls back, and when a borrowed connection returns to the pool.

[W14](03-lab-workbook.md#w14-reproducible-vector-recall-latency-and-plan-experiments) supplies the next step: inspect the Azure server/SKUs, correlate plans with memory/I/O/connection metrics over one load interval, review price and restart/storage-growth implications, then change one justified resource and repeat the same workload. More resources do not repair an operator-class mismatch, stale statistics, or an unbounded pool.

**PostgreSQL reasoning checkpoint.** A global HNSW search is fast, but an authorized 1%-tenant query returns two rows when ten relevant tenant rows exist. Would you first investigate ANN search effort, an operator-class mismatch, or read-replica lag? What evidence would distinguish them?

<details>
<summary>Answer and reasoning</summary>

Keep the filter and compare with exact results over the same tenant and source snapshot. Inspect the plan: an ANN scan discarding many candidates supports investigating search effort, supported iterative scans, or an exact small-scope strategy. A metric/operator-class mismatch can prevent the intended index use; replica lag needs evidence that the replica lacks committed rows. Adding a replica distributes queries, not the missing candidate search; removing the filter leaks data.

</details>

**Official course reading:** [tune pgvector resources](https://learn.microsoft.com/en-us/training/modules/optimize-vector-search-azure-database-postgresql/2-tune-postgresql-pgvector), [scale read-heavy workloads](https://learn.microsoft.com/en-us/training/modules/optimize-vector-search-azure-database-postgresql/5-scale-high-volume-workloads), and [optimize connections](https://learn.microsoft.com/en-us/training/modules/optimize-vector-search-azure-database-postgresql/6-connection-optimization).

**References:** [D-PG-PATH](https://learn.microsoft.com/en-us/training/paths/develop-ai-solutions-azure-database-postgresql/), [D-PGVECTOR](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgvector), [D-PG-TUNE](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector), [D-PG-UPSTREAM](https://github.com/pgvector/pgvector), [D-PG-DISKANN](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgdiskann), [D-PG-CLI](https://learn.microsoft.com/en-us/cli/azure/postgres/flexible-server?view=azure-cli-latest), [D-POOL](https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-pgbouncer).

### 3.4 Azure Managed Redis - D11, D12

#### Cache operations and correctness

![Cache race timeline: a reader fetches v1, a writer commits v2 and invalidates, then the reader repopulates stale v1.](assets/diagrams/cache-race.svg)

**Decide what Redis owns before choosing a fallback.** Is it a rebuildable copy, or does it hold state that cannot simply be fetched again? The authoritative source is the record the application trusts as truth. A fast answer is not useful if it belongs to another tenant or is too old for the operation.

A **missing key** has no stored value. An **empty string** is a value that exists but contains zero characters. With a decoded Python client, `None` represents a missing string key and `""` represents an existing empty string. Test `value is None`, not just `if not value`, when that distinction matters. <mark class="study-highlight">A cache miss is not a service error.</mark>

**Check an overwrite as well as the first fill.** Ordinary `SET` normally removes an existing expiry unless an option preserves or replaces it. Use value-plus-expiry operations such as `SET ... EX ...` where appropriate to avoid a crash between storing a value and attaching its TTL. This atomic Redis operation still does not make the source write and cache update one transaction.

Use namespaced keys such as tenant/document/version, not one global key for different users. Semantic-cache keys/search filters must account for tenant/access policy, model version, and relevant request settings. <mark class="study-highlight">Similar prompts are not necessarily authorized to share an answer.</mark>

**Trace both the cache and authority.** A cache hit for `tenant-a:document-17` avoids a source read only after the API establishes that this caller may access that document. On a miss, the API reads the authorized source, serializes the needed result, stores it with expiry, and returns it. If the source says "not found," decide whether a short-lived negative result is appropriate; do not confuse that with a Redis timeout. Permission-sensitive misses and answers must not be shared across users whose document scopes differ.

**Protect the source during refills.** A cache stampede sends many simultaneous misses to the database. TTL **jitter** spreads expirations across different keys; bounding concurrent fills limits requests racing to refill the same key. They address different causes of load.

!!! important
    Invalidation has concurrency limits. A reader can fetch an old source value, a writer can commit and delete the cache key, then that reader can repopulate the old value. Deleting after commit alone does not prove linearizable freshness. Versioned keys/validated versions, coordinated writes, or bypassing the cache for strict reads are options depending on the requirement. [W5](03-lab-workbook.md#w5-reproduce-cache-invalidations-concurrency-trap-locally) demonstrates the race locally and explains the guarantees a proposed repair must have.

In that race, the source is correct and the delete succeeded, yet a later cache read can still return the old value. **Versioned keys** include a source version in the key; readers also need a trustworthy way to select the current version. Merely adding a timestamp to a key is not a complete freshness protocol. Match the strategy to whether brief stale reads are acceptable or reads must reflect completed writes.

**Why "TTL 60" is not "no data older than 60 seconds."** A delayed reader can fetch version 1, pause, and only later store version 1 with a fresh 60-second lifetime after version 2 already exists. <mark class="study-highlight">The TTL limits residence since that fill, not necessarily age since the source changed.</mark> If that distinction matters, validate source versions under an appropriate protocol or bypass the cache for the strict operation. A fill lock may reduce duplicate work but does not by itself make source/cache updates one atomic transaction.

Expiry is policy-based removal; **eviction** is removal under memory pressure according to the configured policy. Inspect memory/eviction evidence when cache misses suddenly rise. A cache miss is expected; a Redis connection failure should not silently be counted as a healthy hit/miss.

**Degrade deliberately on cache failure.** If Redis is only an optimization, a bounded fallback to the authoritative database may preserve service—but many simultaneous fallbacks can overload that database. Use short timeouts, limited concurrency, and separate hit/miss/error metrics. If Redis owns irreplaceable state instead, "just ignore the error" is not an acceptable fallback. Decide the role and recovery design before the incident.

**Harden the official connection example for its actual use.** Use the resource's endpoint/port, TLS, and the Redis-scoped credential provider shown above. Entra authentication also requires the principal to be authorized as a Redis user; subscription visibility alone is not enough. Keep binary vector operations binary-safe rather than using decoded text responses.

Set connection and socket timeouts deliberately: `socket_connect_timeout` bounds connection establishment and `socket_timeout` bounds socket operations, not the whole workflow including retries. Reuse an appropriately managed client/pool in a long-running service. A successful `SET`/`GET` round trip proves neither a durable authoritative-source write nor a cache freshness guarantee.

**Official course reading and exercise:** [client-library practices](https://learn.microsoft.com/en-us/training/modules/implement-data-operations-azure-managed-redis/3-client-libraries-best-practices), [data operations and expiry](https://learn.microsoft.com/en-us/training/modules/implement-data-operations-azure-managed-redis/4-implement-data-operations), and [practice hashes, TTL, and deletion](https://microsoftlearning.github.io/mslearn-azure-ai/instructions/azure-managed-redis/01-amr-data-operations.html).

**Apply the official event patterns to document processing.** The [event-messaging module](https://learn.microsoft.com/en-us/training/modules/implement-event-messaging-azure-managed-redis/) is course context, not a new D11/D12 blueprint bullet. A dashboard can use Pub/Sub for live hints if it reloads authoritative state after reconnecting. A document-processing task needs recoverable work instead. With Streams, `XACK` records group completion; it does not itself delete the retained entry or prove an exactly-once external effect.

**Trace an acknowledgment failure.** Worker A reads an "embed document 17 version 9" entry. If it crashes before committing the projection, the entry remains pending. If it commits but crashes before `XACK`, the entry is also pending—but the effect already happened. A recovery worker must safely handle both cases, using the document/version identity to avoid duplicate or stale effects. Workers reading only new entries with `>` do not automatically recover another worker's old pending work. Use pending inspection such as `XPENDING` and a deliberate idle-entry reclaim path such as `XCLAIM` in the supported client/service. Choose the idle threshold carefully: claiming a legitimately slow worker's entry can cause concurrent processing.

**Retention and recovery are separate settings.** Streams support tracked retry/recovery, not automatic exactly-once business effects. <mark class="study-highlight">Keep retry/reclaim handling, idempotency, and exhausted-retry policy explicit.</mark> Trimming controls retained stream size; trimming unprocessed or pending history too early can remove payloads still needed for recovery. Redis data persistence, high availability, memory/eviction policy, and outage recovery determine what can survive service failures; a Stream command alone is not an unlimited durability promise. Monitor group lag, pending count/age, and repeated delivery alongside memory.

**Official course reading and lab boundary:** [Pub/Sub](https://learn.microsoft.com/en-us/training/modules/implement-event-messaging-azure-managed-redis/2-redis-pub-sub), [Streams and consumer groups](https://learn.microsoft.com/en-us/training/modules/implement-event-messaging-azure-managed-redis/3-redis-streams), and [broadcast versus coordinated delivery](https://learn.microsoft.com/en-us/training/modules/implement-event-messaging-azure-managed-redis/4-coordinate-multiple-subscribers). The [official messaging lab](https://microsoftlearning.github.io/mslearn-azure-ai/instructions/azure-managed-redis/02-amr-pub-sub.html) demonstrates subscriptions and broadcasts; it does not by itself prove a Streams reclaim/recovery implementation.

#### Vector indexing and similarity search

**Use the official Hash/JSON examples to check a representation mismatch.** Hash vectors use binary values; JSON vector fields use numeric arrays, although the vector query parameter is binary. JSON text in an ordinary string is not a Redis JSON document. A printed string such as `"[1, 0, 0]"` is not a binary vector buffer. For three `FLOAT32` coordinates, expect 12 raw bytes before storage/index overhead.

<mark class="study-highlight">A successful key lookup does not prove search indexing succeeded.</mark> Keep the caller's authorized metadata scope while diagnosing the difference.

**Trace a Redis vector miss.** The application stores a passage under the index's configured key prefix, in the declared hash/JSON form, with its tenant metadata and compatible embedding. A search binds the encoded query vector and applies the authorized tenant filter before returning text, source identifiers, and distance. If key lookup works but search does not, check the index prefix, document type, field/path names, metadata schema, and indexing errors before changing similarity settings. A float64 buffer sent to a float32 schema can have the wrong byte length even when Python reports the expected number of coordinates. The [official vector lab](https://microsoftlearning.github.io/mslearn-azure-ai/instructions/azure-managed-redis/03-amr-vector-storage.html) uses eight-value teaching vectors; its dimension count must match its schema, not this chapter's three-value arithmetic examples.

**Check provisioning before diagnosing vectors.** Revisit the official prerequisites above for RediSearch-at-creation and supported in-memory tiers. The checked current article supports EnterpriseCluster or NoCluster, not OSSCluster; Flash Optimized is unsupported. An incompatible existing instance cannot be repaired merely by adding an index or changing the query.

Memory sizing must include vector payload, metadata, index structure, and headroom. Eviction/expiry can change retrieval contents. Decide what is authoritative and what can be rebuilt; do not treat an expiring cache as an unquestioned permanent record.

**Redis reasoning checkpoint.** A dashboard can reload status after reconnecting, but an embedding task must survive a worker restart. Which delivery pattern fits each? Separately, a hash lookup finds a vector record but search returns no candidates: what would you check before changing the similarity threshold?

<details>
<summary>Answer and reasoning</summary>

A dashboard can receive live Pub/Sub hints and reload its authoritative status after reconnecting. Task processing needs retained, recoverable work, such as a properly configured Stream/group workflow with acknowledgments, reclaim, and duplicate-safe effects; Pub/Sub alone does not provide that recovery. For the vector miss, investigate the index prefix, document type, field/path names, metadata schema, indexing errors, and authorized scope rather than assuming that storage created an index. Check stored/query type and dimensions before tuning similarity.

</details>

**Official course reading:** [vector types and index strategy](https://learn.microsoft.com/en-us/training/modules/implement-vector-storage-azure-managed-redis/3-vector-types-index-strategy), [hash versus JSON design](https://learn.microsoft.com/en-us/training/modules/implement-vector-storage-azure-managed-redis/4-optimize-redis-data-structure), and [current Managed Redis availability and prerequisites](https://learn.microsoft.com/en-us/azure/redis/overview-vector-similarity).

**References:** [D-REDIS-PY](https://learn.microsoft.com/en-us/azure/redis/python-get-started), [D-REDIS-VECTOR](https://learn.microsoft.com/en-us/azure/redis/overview-vector-similarity), [D-REDIS-MEMORY](https://learn.microsoft.com/en-us/azure/redis/tutorial-agent-memory).

### 3.5 Choose a data service from requirements

**Work a choice from the current application, not a product list.** If PostgreSQL already holds related conversations, messages, and task checkpoints, adding supported vector retrieval there may avoid a second copy. If well-partitioned operational JSON already lives in Cosmos DB, test retrieval beside those items before introducing another store. Add Redis only for a measured acceleration need with an agreed freshness policy. <mark class="study-highlight">Using all three adds synchronization, authorization, operating cost, and recovery obligations; it is not inherently a more complete design.</mark>

**Distinguish three clocks.** <mark class="study-highlight">Source commit, search/index/projection readiness, and cache expiry are different events.</mark> A write can be durable before its asynchronous embedding is ready; a search can be current while an old answer remains cached. For each boundary, name the source version, who advances progress, how duplicates are handled, and how the application exposes or tolerates lag. This makes "the answer is stale" an investigation with evidence rather than a guess that every problem needs a stronger consistency setting or bigger server.

**Service-selection checkpoint.** An agent stores related conversations, messages, and task checkpoints transactionally and searches vectors alongside them. Its current PostgreSQL retrieval meets the latency target. Which data service(s) would you start with? What evidence and freshness agreement would justify adding a cache?

<details>
<summary>Answer and reasoning</summary>

**Start with PostgreSQL and a supported vector extension.** It already supports the required relationships, transactions, and retrieval; Cosmos DB is not mandatory merely because the application uses JSON or embeddings. Redis is not mandatory when the uncached path meets the target. Each additional store adds copies, access rules, operating cost, and recovery work.

Consider Redis if representative load measurements show repeated authorized reads are a significant latency, throughput, or cost problem and caching improves the same workload. First agree what may be reused, acceptable staleness, invalidation/version handling, permission-change handling, and bounded cache-failure fallback. Keep PostgreSQL authoritative and the cache rebuildable; verify correctness and isolation as well as the measured benefit.

</details>

## 4. Connect to and consume Azure services

![Asynchronous processing separates HTTP acceptance, Service Bus buffering, worker execution, and a durable database effect.](assets/diagrams/messaging-path.svg)

**Start with the problem, not the product:** document 17 takes two minutes to extract, classify, and index. Holding the upload request open makes a browser timeout look like lost work, even if a worker is still running. Separate the short request that accepts work from the long operation that finishes it. **Asynchronous processing** means those two lifetimes need not coincide; it does not mean work automatically survives a crash.

Throughout this chapter, distinguish three things: a **request** asks a particular endpoint to do something now; a **command message** asks a worker to perform work later; an **event** announces a fact that has already happened. An HTTP `202 Accepted` means accepted for processing, not indexed successfully. A broker accepting a message means stored for delivery, not that a document changed. A live progress notification means a delivery was attempted, not that the browser saved it. We will trace the same document across these boundaries.

### 4.1 Service Bus - I1

Use the queue/topic and settlement rules from the official reading to follow a harder case: the database update succeeds, but the worker cannot confirm message completion.

**Choose identifiers for different jobs:** document `17`, source version `8`, and operation `document-17-v8-index` identify the intended update. Keep that operation key when retrying. Use the correlation ID to find the upload, send, worker, and database evidence; it does not prevent duplicate work. If the message carries a storage reference, the worker still needs permission to read it.

**A lock can expire before processing starts:** prefetched messages wait in a local buffer while their locks count down. A longer message TTL does not extend those locks. When settlement fails under load, inspect time spent waiting in that buffer as well as time spent in the handler.

!!! important
    <mark class="study-highlight">Process a durable business side effect, then complete. Even then, if completion fails after the side effect succeeded, the message can return.</mark> Use stable operation IDs and an idempotency strategy. <mark class="study-highlight">Broker duplicate detection concerns duplicate sends within its configured window; it does not remove all consumer replay scenarios.</mark>

**Trace broker state and document state separately:**

1. The API validates the upload and persists document 17/version 8 as `Accepted`. It sends the indexing command. A database write and a Service Bus send are separate effects; failure between them can leave an accepted record with no message. A **transactional outbox** stores a pending-send record in the same database transaction as acceptance; a dispatcher retries sending it. This closes the durable handoff gap but can still produce duplicate sends.
2. Service Bus accepts the command as available work. If the sender times out before seeing the acknowledgement, it cannot infer whether the broker stored it. Retry with the same operation/message identity, rather than inventing a new business operation.
3. Worker A receives under PeekLock. The message is locked, not removed; document state can now become `Processing` under the application's concurrency rules. Worker B cannot ordinarily receive that same locked message, but A must not assume its ownership lasts forever.
4. A validates the payload, reads the source, computes the index update, and durably commits the result and completed operation record. The document is now `Indexed`. Service Bus still holds the message until settlement succeeds.
5. A completes the message. Successful completion removes it. If the connection breaks after the commit but before A knows completion succeeded, another delivery is possible. The new worker checks the durable completed operation, avoids repeating the business effect, and completes that delivery.

With receive-and-delete, step 3 removes the message before processing is confirmed. A crash at step 4 can lose the work. Choose it only where that loss is acceptable, not merely because it avoids settlement code.

**Keep the record and the work distinct:** a **business effect** is the actual intended change, such as storing document 17's processed status. An **operation ID** names that logical work and stays the same when it is retried. An **operation ledger** is a durable database record of IDs and processing state; it survives worker restarts and is shared by replicas. An **operation claim** is an attempt to reserve one ID so competing workers do not both start the same work. A unique database constraint can make that claim atomic.

A claim alone is not evidence that the business effect finished. If a worker records "claimed," crashes, and every later worker skips the ID, the work is lost. If it updates the document and crashes before recording completion, a later worker may repeat the update. Where both records live in one transactional database, commit the ledger's completion and business update together, with safe handling of competing claims. Where they span services, one database transaction cannot cover everything: use a supported external idempotency contract, recoverable workflow, or durable handoff design. A Python set of seen IDs is not a shared durable ledger.

**Make replay safe for changing documents:** a **monotonic per-document version** increases with each source change, for example 7 -> 8 -> 9 for document 17. It need not increase by exactly one, but it must reliably order that document's changes. Record the applied version and condition the update so an older retry cannot replace a newer state. A message for version 8 arriving after version 9 is then recognizable as stale. Use a source-defined ordered version; a timestamp or opaque ETag is not automatically such a counter. Deduplicating an operation and rejecting an older document version solve related but different problems.

After repairing a DLQ item's cause, replay it with the same business-operation and version safeguards. Moving it back to the queue does not repair malformed input or a broken dependency.

A minimal processing design should distinguish permanent validation errors from transient dependency failures. Do not catch every exception, complete the message, and report success.

**Read the official lab's Python and output honestly:** in the [Service Bus lab](https://microsoftlearning.github.io/mslearn-azure-ai/instructions/integrate-services/01-svcbus-process-messages.html), the receiver's `max_wait_time=5` controls waiting for messages; it is not the message lock duration or a five-second processing deadline. `json.loads(str(msg))` decodes the JSON body into Python values. A `JSONDecodeError` leads to `dead_letter_message(..., reason="MalformedPayload", error_description=...)`; valid JSON leads to `complete_message(msg)`. The returned result includes `correlation_id`, selected payload fields, and `status`. Its `"completed"` means this sample parsed and settled the message, not that an AI model actually indexed a document.

Valid JSON can still contain invalid business data: a list instead of a dictionary, a missing document ID, or an unauthorized document path. Add schema/business validation in a production handler before any effect. The lab's DLQ inspection uses `ServiceBusSubQueue.DEAD_LETTER`, reads diagnostic properties, and then completes messages in that subqueue. That last call is destructive removal, not a read-only dashboard operation; preserve evidence before disposing of a failed item.

**Failure evidence -> cause -> remedy:**

| Evidence | Likely boundary to investigate | Deliberate remedy |
|---|---|---|
| Settlement reports a lost lock after slow processing | Ownership expired, possibly while prefetched work waited | Reduce prefetch/concurrency pressure, renew appropriately, bound work; check committed effects before replay |
| Increasing delivery count with dependency timeouts | Handler cannot finish before failure/redelivery | Repair dependency access/capacity; use bounded retries and idempotent work, not an infinite immediate abandon loop |
| DLQ reason `MalformedPayload` | Producer and consumer disagree about JSON | Inspect a safe redacted payload, fix the contract, validate, then deliberately resend/reprocess |
| Sender reports success but a topic subscriber sees no work | Its rules did not match, or another worker on that subscription already consumed it | Inspect application properties/rules and that subscription's metrics; a send acknowledgement is not proof of a match |

#### Ordering, subscription filters, and replay

**Test ordering at the database, not just at receive:** if a session handler starts version 8 and version 9 updates concurrently, version 8 can finish last. Keep ordered work ordered inside the handler and retain the conditional version check described above. A Service Bus session is not a Cosmos DB consistency session or a PostgreSQL connection.

**A filter that appears ineffective:** a subscription intended for manuals still receives invoices. Compare the message's application properties with all subscription rules, including the default true rule. A correct restrictive rule cannot cancel another rule that admits the message. Changing the JSON body alone will not change a property-based match.

Use the receive, renewal, and DLQ methods already shown in the official reading or [W6](03-lab-workbook.md#w6-service-bus-send-validate-renew-settle-and-inspect-dlq); the replay decisions below build on that setup.

**Why defer rather than abandon?** Suppose version 8 arrives before a required prerequisite has been applied. Abandon makes it immediately eligible for another unsuccessful delivery. Deferral holds it for a later explicit receive once the prerequisite is ready. Save its broker sequence number durably so the application can find it; a value stored only in worker memory is lost on restart. Deferral is not a built-in timer or automatic dependency scheduler.

**Why duplicate detection is not exactly-once processing:** when enabled on a supported entity, broker duplicate detection recognizes duplicate sends using the documented message identity within a configured time window. It does not record your database transaction, prevent lock-expiry redelivery, or reject every duplicate forever. A repaired DLQ message resent with an identity still in that window might be suppressed. Plan replay identities deliberately while retaining the same stable business operation key; do not defeat application idempotency just to force a new transport send.

**Checkpoint — explain the two records:** a worker commits document 17/version 8 and its completed operation record, then loses its message lock before confirming settlement. The message is delivered again. Which action preserves the intended business result?

- **A.** Rely on broker duplicate detection and treat the received message as already settled.
- **B.** Check the durable operation record, avoid repeating a completed matching effect, and settle the current delivery.
- **C.** Create a new operation ID for the new lock, then apply the update before completing it.

<details>
<summary>Answer and reasoning</summary>

**B.** Lock loss makes broker ownership uncertain, not the database commit nonexistent. Check the stable business operation and relevant version state; a completed matching operation can be recognized and the current delivery settled. If you find only an incomplete claim, recover it rather than unconditionally skipping work.

A confuses duplicate **sends** within a configured detection window with consumer redelivery; a newly received delivery still needs handling/settlement. C gives a retry a new business identity and can repeat an already committed effect. Retain the operation key, and do not let an older replay overwrite a newer document version.

</details>

**References:** [I-BUS](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-transfers-locks-settlement), [I-BUS-PY](https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-python-how-to-use-queues), [I-BUS-SDK](https://learn.microsoft.com/en-us/python/api/overview/azure/servicebus-readme?view=azure-python), [I-BUS-FILTER](https://learn.microsoft.com/en-us/azure/service-bus-messaging/topic-filters), [I-BUS-SESSIONS](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-sessions).

### 4.2 Event Grid - I2

**Choose the delivery path before following the diagram.** With **push**, Event Grid calls a configured handler, which responds to acknowledge delivery. With **namespace pull**, the consumer initiates receives and explicitly acknowledges, releases, or rejects events using delivery lock tokens. The local [Event Grid course module](https://learn.microsoft.com/en-us/training/modules/event-driven-workflows-event-grid/) and [official lab](https://microsoftlearning.github.io/mslearn-azure-ai/instructions/integrate-services/02-eventgrid-publish-receive-events.html) use a Standard namespace, a CloudEvents topic, and separate filtered **pull subscriptions**. That lab does not need a publicly reachable webhook or its validation handshake; do not apply a custom-topic webhook recipe to it.

**Scope deduplication and access separately:** CloudEvents identifies an event by `source` plus `id`; two publishers need not share a global ID allocator. For document 17/version 8, retain that event identity when checking repeated delivery, and separately check whether the handler may access the referenced document and tenant. A matching `subject` filter is not authorization.

**Continue the document trace:** after the worker durably changes `Processing -> Indexed`, it publishes the fact. If indexing and publishing must survive a crash between them, persist a notification/outbox record with the state update and dispatch it later. Otherwise the document can be correctly indexed without anyone learning about it.

1. Event Grid accepts the published event. This acknowledges publication, not every subscriber's business effect.
2. Each subscription evaluates its filter. An audit subscriber can match all events while a search-refresh subscriber matches only `DocumentIndexed`. Independent subscribers can succeed or fail independently.
3. Under push delivery, Event Grid invokes the destination. The handler validates the event, checks operation/version state, and commits its effect or a durable work handoff.
4. A successful response acknowledges delivery. <mark class="study-highlight">A handler that acknowledges and only then starts unrecorded in-memory work risks losing that work on restart.</mark> Conversely, if it commits but the acknowledgement is lost, Event Grid can deliver again. Make that repeated delivery safe.

Apply the official retry and validation rules to the failed boundary: an unauthorized webhook needs an access/configuration fix, not more attempts. The cited push policy treats webhook 400/401/403/413 as nonretryable. Check dead-letter destination access too; a configured destination that cannot accept writes is not a reliable recovery path.

Use the official handshake example for the configured schema rather than copying it here. A CloudEvents OPTIONS exchange and an Event Grid schema validation event are setup traffic, not documents to index. Successful validation still does not authorize later business deliveries. Out-of-order or repeated business events need the operation/version checks from the Service Bus example.

**Interpret the namespace pull lab's output:** a flagged event appearing on both the flagged and all-events audit subscriptions is intended fan-out, not duplicate delivery within one subscription. Compare subscription identity as well as event identity before diagnosing duplicates. Publishing and receiving also need their respective data roles; a successful publisher login does not test the receiver.

With pull delivery, receiving temporarily locks an event. A successful consumer **acknowledges** it using its delivery lock token; **release** makes it eligible for another attempt; **reject** ends normal delivery, subject to the configured dead-letter policy. Lock expiry can also permit redelivery. <mark class="study-highlight">These are Event Grid pull operations, not Service Bus `complete_message` calls and not webhook HTTP status codes.</mark> The lab's configured receive lock, maximum delivery count, and TTL belong to that pull subscription; the push retry article's schedule does not configure them.

**Diagnose the boundary:** a webhook subscription stuck validating suggests handshake, reachability, or validation-response problems. An established webhook returning 401/403 suggests delivery authorization, and those codes are nonretryable under the cited push policy. Repeated deliveries after a timeout can mean the handler committed but did not acknowledge promptly; inspect correlated handler/database evidence before replaying. An empty pull subscription suggests no matching events, a wrong subscription, or already locked/acknowledged events—not a missing inbound webhook route.

**Checkpoint — two different acknowledgements:** the publisher's `send()` succeeds, but the document notification never reaches a user. Which observation establishes delivery to the consumer rather than only publication?

- **A.** The publisher log contains the event's ID and a successful send result.
- **B.** The subscription's delivery evidence shows the push endpoint acknowledged it, or the pull consumer successfully acknowledged its delivery lock token.
- **C.** The subscription filter matches the event's type and subject.

Before opening the answer, explain what even the strongest observation still cannot prove about the user's result.

<details>
<summary>Answer and reasoning</summary>

**B** supplies evidence of consumer acknowledgement for the selected delivery mode. A stops at ingestion; C establishes eligibility, not that delivery or processing occurred. Check the actual matching subscription and its delivery outcome rather than inferring event loss from publisher success or silence in the UI.

Acknowledgement is still not proof of the handler's business effect or client delivery. A push handler that returns success before durably saving its work can satisfy the delivery contract and then lose its in-memory processing on restart. A pull consumer that acknowledges too early has the same application-level handoff risk. Trace the durable handoff and user-facing delivery separately before deciding whether replay is needed.

</details>

[W8](03-lab-workbook.md#w8-custom-event-grid-publishing-and-filtering) gives a concrete custom-event publisher and filter configuration. Distinguish publishing permissions, subscription management permissions, and handler/dead-letter destination permissions.

**Sources and scope:** [push delivery and retry](https://learn.microsoft.com/en-us/azure/event-grid/delivery-and-retry) describes bounded delivery, nonretryable errors, and dead-letter behavior for that delivery model. The [pull delivery overview](https://learn.microsoft.com/en-us/azure/event-grid/pull-delivery-overview) documents receive locks and acknowledgement/release/reject operations scoped to an individual subscription. Read the local course/lab alongside them rather than treating every Event Grid endpoint as interchangeable.

**References:** [I-EVENT](https://learn.microsoft.com/en-us/azure/event-grid/delivery-and-retry), [I-FILTER](https://learn.microsoft.com/en-us/azure/event-grid/event-filtering), [I-EVENT-PY](https://learn.microsoft.com/en-us/python/api/overview/azure/eventgrid-readme?view=azure-python), [I-VALIDATE](https://learn.microsoft.com/en-us/azure/event-grid/end-point-validation-cloud-events-schema), [I-VALIDATE-CLASSIC](https://learn.microsoft.com/en-us/azure/event-grid/end-point-validation-event-grid-events-schema).

### 4.3 Azure Functions - I3, I4

![Function send ownership: output bindings may send after a handler returns, while an explicit awaited SDK send exposes its outcome inside the handler.](assets/diagrams/functions-ownership.svg)

Use the HTTP handler and binding setup from the official reading. Two Python details help when debugging registration: `@app.route(...)` registers a handler when the module loads; `req: func.HttpRequest` describes a parameter type but does not validate its body or authenticate its caller. An import or decorator failure can prevent discovery before any request reaches your code. See the [programming-model reference](https://learn.microsoft.com/en-us/azure/azure-functions/functions-reference-python#programming-model).

!!! note
    **Do not mix version systems:** Python programming model v2 is not Azure Functions runtime v2. Runtime version, Python language version, programming model, and binding extension/bundle version are separate compatibility choices.

**What a local health response proves:** a route returning `{"status":"ok"}` without calling dependencies proves only that the route responds. It does not test the queue or database. Local Core Tools normally does not enforce HTTP authorization unless configured to do so, so a keyless local response is not evidence that deployed access is correct. A deployed function key also does not identify an individual user or establish tenant/document permissions.

**Read a binding configuration in order:** identify the target queue/container, whether data is read or written, and which setting name supplies connection information. That setting name is a lookup key, not the secret itself. Identity-based connection settings use their documented prefixes/fields; a plain endpoint string is not automatically an equivalent connection. Do not hard-code a connection string into a decorator.

<mark class="study-highlight">An output binding can perform its send after your handler returns, so a `try` around assigning its output may not catch the actual send failure.</mark> Where the handler must observe a service call's outcome, use an explicit awaited SDK operation or supported synchronous call as appropriate. That still does not make the send and a separate database update one transaction. [W7](03-lab-workbook.md#w7-actual-python-functions-bindings-and-retry-ownership) explains this ownership boundary.

**Follow the failure beyond `return`:** an HTTP-triggered function sets a Service Bus output, constructs an accepted response, and returns control to the host. Constructing that response is not proof the client received it or that the binding successfully sent. A later binding failure is an invocation/host failure outside the handler's assignment-level `try`. Inspect host telemetry and the binding error, not only the last successful application log line.

For HTTP, there is no general Functions policy that automatically replays the client's business request; the client may retry because of an error or uncertain response. For a Service Bus-triggered function, invocation failure can instead lead to broker redelivery according to trigger/settlement behavior. A binding or SDK can also retry its own service operation without rerunning all Python code. These are distinct retry owners. An explicit SDK send makes its returned error observable inside the handler, but a timeout can still leave the send outcome uncertain. Preserve operation identity and durable handoff logic in either design. This distinction follows the [Functions error-handling guidance](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-error-pages); it is not a blanket claim that output bindings cannot retry or that every trigger retries identically.

Before deploying, validate the Python/runtime/hosting-plan combination, publish required dependencies, configure cloud app settings, grant data-plane permissions, configure storage requirements for that hosting model, and verify network access. **Function indexing** is the host discovering/registering your functions, not building a database search index. If a function is not discovered because an import or decorator fails, diagnose that startup failure before changing business logic.

An `async def` handler calling a blocking synchronous SDK still blocks its event loop. Use an asynchronous SDK and `await` for the relevant I/O, or the appropriate synchronous execution model. Declaring async alone is not a throughput optimization.

Keep local settings out of source control when they contain secrets; they are not automatically published as cloud settings. For a runnable HTTP-to-Service Bus binding and a Cosmos DB trigger with its required precreated lease container, use [W7](03-lab-workbook.md#w7-actual-python-functions-bindings-and-retry-ownership) rather than repeating project setup here.

**Checkpoint — who owns the failed send?** An HTTP function calls `outgoing.set(...)` inside a `try`, logs "returning success," and returns. Host telemetry then reports a Service Bus output-binding failure. Which change lets the handler observe the send call's outcome?

- **A.** Await a supported asynchronous Service Bus SDK send inside the handler and handle or propagate its error.
- **B.** Put another `try` around `outgoing.set(...)`, because that assignment completes the remote send.
- **C.** Configure the HTTP trigger to use the Service Bus trigger's redelivery behavior.

<details>
<summary>Answer and reasoning</summary>

**A.** An explicit awaited SDK operation makes its result/error observable within the handler; an appropriate synchronous SDK call can do so in a synchronous execution model. B still surrounds output assignment, not the host-managed send that can fail after return. C transfers a retry policy between different trigger types: a plain HTTP invocation has no general automatic Functions replay of the client's business request.

Inspect host telemetry for binding failures. The binding/SDK can retry its service operation without replaying the whole handler, and an SDK timeout can still leave the send outcome uncertain. Preserve operation identity and durable handoff design; neither approach makes a database update and a send one transaction.

</details>

**Optional course extensions:** the following focused notes retain concepts from the [official integration learning path](https://learn.microsoft.com/en-us/training/paths/integrate-backend-services-ai-solutions/). They are course coverage, not newly asserted explicit I1–I4 blueprint bullets.

<details>
<summary>Durable Functions: remember workflow progress across restarts</summary>

**Do not read runtime status as business approval:** in the official approval pattern, a reviewer can reject document 17 and the orchestrator can handle that decision normally. Runtime status may then be `Completed` while business output is `Rejected`. Show the business result in the UI, not just a green runtime status. Protect status/control endpoints because they can expose inputs, results, or management operations.

Use the replay-safe orchestration structure already taught above. In Python, durable orchestrators use generator functions and `yield`, not arbitrary I/O in an `async def` handler. When deploying a changed workflow, also account for histories of instances already running; use supported compatibility/versioning strategies rather than assuming a fresh code path for every instance.

**Read the official lab's retries and recovery:** its `df.RetryOptions(2_000, 3)` sets a first retry interval of 2,000 milliseconds and up to three activity attempts in that pattern. `call_activity_with_retry(...)` schedules the activity under that policy; a handled transient error need not fail the whole orchestration. After retry exhaustion, the sample calls `compensate_document` and rethrows. **Compensation** is an explicit business repair, such as removing a provisional artifact or releasing a reservation; it is not a database rollback spanning every external service. Record which effects actually completed and make compensation safe to repeat and safe when an artifact is already absent.

<mark class="study-highlight">An activity can commit a blob/database effect and crash before its completion is recorded. It can therefore run again despite replay-aware orchestration.</mark> Make activities **idempotent**, meaning repeated execution of the same logical operation has the same intended effect. Reuse an operation key and a conditional write or destination idempotency contract. A new UUID per attempt creates new work instead of recognizing completed work. Compensation also needs idempotency and its own failure/reconciliation path; retries cannot undo an email already read.

External-event endpoints must authenticate the caller, authorize approval for this tenant/document, validate the event name/payload and instance, and handle duplicate/late signals. Knowing an instance ID is not permission to approve it. Do not assume a timed-out activity stopped its external work merely because the orchestrator chose a timeout branch.

The [Durable course module](https://learn.microsoft.com/en-us/training/modules/orchestrate-durable-functions/), [document workflow lab](https://microsoftlearning.github.io/mslearn-azure-ai/instructions/integrate-services/04-durable-functions-ai.html), and [orchestrator constraints](https://learn.microsoft.com/en-us/azure/azure-functions/durable/durable-functions-code-constraints) explain this model. A stuck approval instance calls for checking event name/instance ID/deadline/history, not repeatedly starting fresh workflows with new business IDs.

</details>

<details>
<summary>Web PubSub: deliver progress without making sockets your workflow store</summary>

**Check recovery with two observers:** use the official operation-group and snapshot pattern, then disconnect one observer while the other stays connected. Both should eventually show the same stored result without starting a second worker. Group membership is routing state, not permission to read the document: renewed negotiation must still authorize the user. Protect client access URLs/tokens and never expose the backend service connection string.

**Read the lab's evidence and its limit:** the [Web PubSub lab](https://microsoftlearning.github.io/mslearn-azure-ai/instructions/integrate-services/05-azure-web-pubsub.html) uses an investigation rather than a document, but the operation-group design transfers directly. `get_client_access_token()` returns a URL with limited group permissions; `record_event()` saves an event with stable identity and sequence; `send_to_group()` attempts delivery with bounded retries. Its two observers should show the same completed findings and `Worker starts: 1`. A reconnecting observer can show fewer live events but the same final state because a snapshot recovered missed information. The lab persists state in Blob Storage but runs its worker in a local Flask process: restarting that process does not automatically resume unfinished investigation work.

That is why connection recovery and workflow durability must not be equated. Reliable Web PubSub protocols offer bounded session recovery, not an indefinitely retained per-user Service Bus queue. If durable completion must eventually cause a notification, persist an outbox alongside completion and retry publication; clients still deduplicate and recover state. Bound buffers/batch frequent fragments for slow clients rather than letting an unresponsive browser exhaust worker memory.

If publication fails but stored progress advances, investigate live-delivery credentials/network/group/hub configuration and recover the UI from storage; do not falsely mark successful indexing as failed. If one tenant sees another's updates, repair negotiation/authorization and group scoping immediately—reconnect logic will not fix access control. See the [course module](https://learn.microsoft.com/en-us/training/modules/real-time-ai-web-pubsub/) and [reliable-client protocol guidance](https://learn.microsoft.com/en-us/azure/azure-web-pubsub/howto-develop-reliable-clients) for the distinction between connection recovery and application recovery.

</details>

<details>
<summary>Functions MCP tools: expose a bounded capability, not arbitrary authority</summary>

**Model Context Protocol (MCP)** standardizes how clients discover and invoke tools exposed by a server. A **tool** is a named operation with a description and input contract, such as classify a document. The Functions MCP extension maps a tool invocation to a trigger function. It still has one trigger and may use ordinary bindings/SDKs for data access.

An ordinary `@app.route(...)` function receives an application-defined HTTP request. An MCP tool trigger receives a protocol tool call through the extension's MCP endpoint and exposes metadata that MCP clients can discover. HTTP is a transport here, not evidence that the same route decorator or authorization setting controls both. Neither MCP discovery nor a tool's natural-language description validates permissions to a document.

**Follow the actual official lab instead of imagining an AI call:** the [Functions MCP lab](https://microsoftlearning.github.io/mslearn-azure-ai/instructions/integrate-services/03-azure-functions-mcp-server.html) registers `@app.generic_trigger(..., type="mcpToolTrigger", ...)`. `arg_name="context"` maps invocation data to the Python parameter; `toolName`, `description`, and `toolProperties` describe the discoverable tool and its arguments. The handler decodes the JSON context, extracts its `arguments` dictionary, then builds a response. The lab's `summarize_text` uses word counting and a text slice in a formatted string: it demonstrates plumbing, not model-based summarization. The current [tool-trigger reference](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-mcp-tool-trigger) also shows the dedicated `mcp_tool_trigger` decorator. These are version-specific registration examples, not lines to mix without checking the installed package/extension.

For document 17, the path is client tool selection -> authenticated MCP endpoint -> schema/business validation -> tenant/document authorization -> bounded activity/service call -> tool result or durable operation ID. A description saying "safe read-only classifier" does not prevent code from writing data. Treat document text, tool arguments, and model-generated choices as untrusted input. Validate types, sizes, allowed categories and resource IDs; use least-privilege service identities, rate/cost/time limits, redacted logs, and explicit approval/idempotency for consequential writes. Do not implement an unrestricted command runner or accept an arbitrary storage URL just because the caller is an agent.

**Separate two authentication directions:** inbound access decides which client/user can invoke the tool; outbound managed identity decides what Azure resources the handler can use. The [current MCP extension overview](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-mcp) documents Streamable HTTP at `/runtime/webhooks/mcp` and legacy SSE transport at `/runtime/webhooks/mcp/sse`. By default, deployed extension endpoints require the `mcp_extension` system key, not the health route's function key. Identity-based MCP authorization is a separate control; changing the extension's webhook authorization to `Anonymous` removes the key requirement and must not be mistaken for adding identity protection. Local success does not prove deployed endpoint protection. Verify current transport, SDK, extension bundle, host storage, and identity requirements before deployment rather than copying the lab's minimum versions as a production support guarantee.

</details>

**Final checkpoint — diagnose a complete document journey:** the caller gets acceptance, the document later becomes `Indexed`, a reviewer sees no progress, and a retry invokes the tool again. Before initiating recovery, which response is best supported?

- **A.** Resend the indexing command with its original operation ID to reconstruct the missing live progress.
- **B.** Correlate durable operation/version state with the notification path, and check whether the tool retry retained the same business operation key.
- **C.** Treat the Function's "returning success" log as proof of publication and investigate only the reviewer's browser.

<details>
<summary>Answer and reasoning</summary>

**B.** Correlate the stable document/operation/version with the accepted request, persisted handoff, broker/workflow history, committed result, and live notification. If indexing is durably complete, the absent UI update is not proof that Service Bus lost the command. Inspect Web PubSub membership and snapshot recovery without redoing the business effect. If a tool retry creates a fresh operation ID every time, fix that idempotency contract.

A preserves an important key but replays business work before establishing whether live-delivery recovery is the actual need; safe deduplication may also suppress the repeated effect without reconstructing notifications. C confuses a handler log with the outcome of a later host-managed send. If an output binding fails after that log, investigate host-level send evidence and the trigger's retry owner. Each observation proves one boundary, not the entire workflow.

</details>

<mark class="study-highlight">Retries depend on trigger and extension behavior; an HTTP error, Service Bus redelivery, and Event Grid retry are different mechanisms.</mark> For each boundary, identify who retries, how long they try, what survives exhaustion, and whether work may already have committed. Now that the execution path is clear, the next chapter follows its identity, settings, and diagnostic evidence.

**References:** [I-FUNCTIONS](https://learn.microsoft.com/en-us/azure/azure-functions/functions-reference-python), [I-BINDINGS](https://learn.microsoft.com/en-us/azure/azure-functions/functions-triggers-bindings), [I-FUNC-OUTPUT](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-service-bus-output), [I-FUNC-FEED](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-cosmosdb-v2-trigger).

## 5. Secure, monitor, and troubleshoot

![Diagnose the runtime identity, token audience, data-plane permissions, and network path as separate checks.](assets/diagrams/identity-path.svg)

**Connect the vocabulary to one user journey:** a user presses **Search** in a document application. The API accepts the request, obtains retrieval settings, reads an external-service credential if needed, queries the data store, and possibly queues follow-up work. Each outbound call needs its own correct identity, authorization, and reachable endpoint. Each timed step can produce telemetry. When the UI shows an error or spinner, your job is to follow this chain rather than treating “Azure failed” as one diagnosis. The browser user's identity, backend workload identity, and telemetry service name describe different things.

### 5.1 Identity and authorization

**Make a local/cloud comparison fair:** repeat the same service operation against the same target, then compare the principal selected by `DefaultAzureCredential`. A local success using your developer account does not test the deployed managed identity. Select the intended user-assigned identity explicitly with the supported client-ID setting when several are available; a client ID selects an identity but grants no access.

<mark class="study-highlight">A token issued for Azure Resource Manager cannot be reused for Key Vault, even for the same principal.</mark> Let the service SDK request the appropriate scope. Never copy a token into configuration or print it to diagnose the audience.

**Separate provisioning from runtime acquisition:** enabling or attaching the identity and assigning its roles are deployment/administration operations. <mark class="study-highlight">Calling `DefaultAzureCredential()` in Python does not create an identity, attach it, or grant access.</mark> At runtime a supported credential obtains a token through the host's identity mechanism; the service SDK requests the appropriate scope and attaches the resulting token to the service request. The credential implementation handles token acquisition and reuse/renewal, but that does not refresh your secret values or configuration. Deleting and recreating a resource with a system-assigned identity creates a different principal; an old role assignment is not automatically transferred just because the resource name looks the same. A separately managed user-assigned identity can retain its principal across host replacements when deliberately reused.

Separate these questions:

1. Which principal obtained a token?
2. Is the token for the correct service/audience?
3. Does that principal have the required **data-plane** access at the right scope?
4. Can the network path reach the service?

!!! important
    Subscription Contributor is not a universal grant to read every service's data or secret. Least-privilege data roles and service-specific authorization remain necessary.

For example, a worker able to manage Azure resources can still lack permission to receive queue messages. Inspect the receiver role on that queue for that workload principal. <mark class="study-highlight">Repeatedly signing in cannot repair a missing data role; grant only the needed operation at the smallest appropriate scope.</mark>

**Management plane versus data plane:** changing a vault's Azure resource settings is management-plane work; retrieving a secret's contents is data-plane work. Azure RBAC role definitions distinguish management actions from data actions. Check the actual role definition rather than deciding from a familiar name. The ability to see a vault in the portal does not prove that the app can read its secrets. Equally, a data reader role does not grant the ability to change firewall rules or assign roles. Some services use additional authorization systems, so these checks must match the service.

Examples to recognize: **Key Vault Secrets User** reads secret contents in the vault RBAC model; **App Configuration Data Reader** reads configuration data; **Azure Service Bus Data Sender/Receiver** grant the corresponding messaging operations. Cosmos DB for NoSQL has its own native data-plane role assignments; PostgreSQL and Redis also require their service-specific user/database/data permissions. Do not mechanically apply an Azure management role name to every service.

**Follow an actual secret read:** the backend creates a `SecretClient` for its vault URL. When `get_secret` needs authentication, the SDK asks its credential for a Key Vault token. Entra token issuance establishes the caller and target; the vault then evaluates its configured authorization model and network restrictions for the secret operation. Receiving a token is therefore an intermediate success, not proof the secret request will succeed. Likewise, reaching a private endpoint proves connectivity, not entitlement to read.

**Identity checkpoint.** A local secret read succeeds; the deployed app obtains a token but its secret read returns 403. Does the successful token identify the failed gate? Which evidence would you collect before changing access?

<details>
<summary>Answer and reasoning</summary>

**No:** compare the deployed identity's principal/object ID with the identity on the role assignment, the target vault, and the assignment scope. Use safe SDK diagnostic information and service audit records; do not print bearer tokens. A credential-unavailable error points toward credential selection/host setup; an authentication rejection can involve token validity, tenant, or audience; a 403 can involve authorization or service network rules. A DNS failure or connection timeout may occur before the service evaluates any token. Read the error code and request ID rather than granting broader roles based only on the HTTP number. Allow documented propagation time after a correct role change, then retry the same operation as the same caller.

</details>

**Reference:** [F-IDENTITY](https://learn.microsoft.com/en-us/azure/developer/python/sdk/authentication/overview).

**Official reading alongside this explanation:** [managed identity lifecycle](https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview), [Python credential acquisition](https://learn.microsoft.com/en-us/python/api/overview/azure/identity-readme?view=azure-python), and the original [Key Vault SDK retrieval unit](https://learn.microsoft.com/en-us/training/modules/manage-app-secrets-key-vault/3-retrieve-secrets-sdk). The [local official module](assets/official-learn/manage-app-secrets-key-vault.html) keeps the training source separate from this teaching.

### 5.2 Key Vault retrieval and rotation - S1

![Credential-rotation timeline: prepare the backing credential, publish a vault version, refresh and verify consumers, then safely retire the old credential.](assets/diagrams/keyvault-rotation.svg)

**Follow the credential beyond the vault:** publishing a new version of `ai200-demo` does not update the database password or replace a value already copied into an app process. An expiry property does not perform those jobs either. Name the automation responsible for changing the backing credential, updating the vault, and refreshing consumers.

!!! warning
    Do not print `value`. The executing principal needs permission to read secrets and a permitted network path.

Use the official `SecretClient` example with its packages, vault URL, existing secret, and data-read access already configured. A missing `KEY_VAULT_URL` raises a local `KeyError` before a service call. Constructing the client alone does not test retrieval, and closing it does not erase every in-memory copy of a retrieved value. In a long-running service, reuse and close clients/credentials deliberately rather than rebuilding them for each UI request.

**Locate the stale copy:** token caching, a cached secret value, and a database client constructed with that value have different lifetimes. <mark class="study-highlight">A versionless `get_secret` read is not a subscription to future changes.</mark> Even after a fresh read, a database connection pool can retain the old credential. Decide when to rebuild consumers, how to report refresh failure safely, and when stale credentials must stop being used. Silently keeping the old value forever hides a failed rotation.

**Check whether overlap is supported before choosing the rotation sequence:** a service with only one active password cannot use a two-valid-credentials transition unchanged. Plan its supported cutover and recovery. Whatever the mechanism, verify a real downstream operation with the new credential before declaring rotation successful; a new vault version alone is insufficient.

[W13](03-lab-workbook.md#w13-recoverable-rotation-with-overlapping-synthetic-credentials) implements this coordination as a persistent local simulator: inject crashes between stages, resume in a new process, and verify old credentials cannot be retired until consumers use the new credential successfully. Its two-credential overlap is a capability requirement, not a feature of every service. Real rotation needs authorized service/vault operations, durable job ownership, duplicate-notification handling, consumer verification, and explicit mismatch recovery; it is not one transaction across Azure services.

Identity and token-based authentication can eliminate some secrets, but not every external system supports them.

For App Service platform references, use the syntax and refresh operation in the official reference above. Its documented cache/refetch cycle of up to 24 hours is **not** a universal cache duration for direct `SecretClient` reads, Container Apps references, or App Configuration providers. Identify which consumer is stale before choosing a refresh mechanism.

**A reference changes who performs the lookup:** with an App Service Key Vault reference, the platform resolves the reference using its configured reference identity, and application code consumes the resolved app setting. That identity selection can differ from the credential chain in your Python code. A pinned `SecretUri` continues selecting its version even after a refresh; a versionless URI allows a newer version to resolve. Refreshing a platform reference still does not rebuild a database client holding a previously copied credential unless the application's lifecycle/reconfiguration handles that.

**Rotation checkpoint.** After a new secret version is published, only older app instances fail database authentication. Would you first change vault permissions, refresh consumers, or change the backing credential? What evidence distinguishes these repairs?

<details>
<summary>Answer and reasoning</summary>

First establish whether the vault read fails or the downstream service rejects a successfully retrieved value. A vault 403 calls for identity, authorization-model, scope, and network evidence. A successful read followed by a database authentication error points toward a mismatched backing credential or a consumer retaining an older value. Compare safe secret version identifiers and refresh timestamps across instances, not secret contents. If only some instances fail, investigate mixed refresh state before rotating yet again. Verify recovery with a real permitted downstream operation, then test that retirement of the old credential did not strand another consumer.

</details>

**References:** [S-VAULT](https://learn.microsoft.com/en-us/azure/key-vault/secrets/quick-create-python), [S-ROTATE](https://learn.microsoft.com/en-us/azure/key-vault/secrets/tutorial-rotation), [S-KV-REF](https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references).

**Official reading alongside this explanation:** [secret versioning and rotation](https://learn.microsoft.com/en-us/training/modules/manage-app-secrets-key-vault/4-handle-versioning-rotation), [caching strategies](https://learn.microsoft.com/en-us/training/modules/manage-app-secrets-key-vault/5-implement-caching-strategies), the [local official lab](assets/official-learn/lab-manage-app-secrets-key-vault.html), and [App Service reference identity and refresh behavior](https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references). The platform's cache guarantee belongs to that last integration, not to all secret consumers.

### 5.3 App Configuration - S2

**Trace a setting to the request that uses it:** the official provider example loads a local view, but application code must still validate values and decide what may reach the browser. Nonsecret does not mean safe for public disclosure. A Key Vault reference also crosses a second access boundary: a successful App Configuration read does not prove that the configured resolver can read the vault.

Use the official selectors or [W9](03-lab-workbook.md#w9-app-configuration-defaults-labels-and-repeated-refresh) to test precedence rather than inferring the selected label from a deployment name.

**Distinguish refresh failure from invalid data:** with the official provider and access prerequisites already configured, a missing selected `retrieval:k` produces `KeyError`; converting `"five"` with `int(...)` produces `ValueError`. Neither proves an identity outage. Validate bounds too: integer `-1` can be valid Python but invalid for retrieval.

A configured interval is the minimum time between eligible checks, not a promise to update the UI on a background timer. Publish related settings before the watched sentinel, and invoke refresh at suitable work boundaries. <mark class="study-highlight">After a successful provider refresh, an earlier Python variable or a client constructed from it can still hold the old value.</mark> Read the refreshed view and rebuild affected clients safely; the sentinel does not perform those application steps.

**Keep each request internally consistent:** after refreshing at a suitable boundary, read and validate the settings needed for that operation together. If a request reads one setting before a refresh and another afterward, it can mix generations. When refresh fails, distinguish a retained last-known view from a fresh read, and record a safe refresh-failure signal. Decide whether this application can continue with the last known configuration or must reject new work; do not silently assume all settings are safe indefinitely.

**A plausible-looking flag bug:** `bool("false")` is true in Python because the string is nonempty. Checking that a flag key exists is not evaluation either. Use the official feature-management evaluator with its configured filters and request context, not a home-made conversion of the stored definition.

**Connect flags to UX without confusing authorization:** a “new citations panel” flag can control presentation and backend behavior during rollout. <mark class="study-highlight">It must not replace permission checks on the document API: a hidden button does not prevent a direct HTTP call.</mark> Keep a request's flag decision consistent where needed so a user does not enter a new flow and finish under the old one. A stable targeting rule is also different from choosing a fresh random percentage independently for every widget. Flag definitions have their own provider loading/refresh options; do not assume the ordinary key-value sentinel snippet enables or evaluates them automatically.

**Refresh checkpoint.** Production still uses `k = 5` after publishing `8`. Which evidence would distinguish wrong label selection, a missed refresh, and a stale application variable?

<details>
<summary>Answer and reasoning</summary>

Check the stored key/label and selected overlay first; then confirm the sentinel changed after the values and the correct process invokes an eligible refresh. Finally compare the provider's current safe value with the Python variable/client actually used by the request. This progression separates a wrong selection from a stale local copy. For a Key Vault reference failure, inspect both the App Configuration read and the separate vault resolution: success at the first is not success at the second.

</details>

**References:** [S-CONFIG](https://learn.microsoft.com/en-us/azure/azure-app-configuration/quickstart-python-provider), [S-REFRESH](https://learn.microsoft.com/en-us/azure/azure-app-configuration/enable-dynamic-configuration-python).

**Official reading alongside this explanation:** [labels and feature flags](https://learn.microsoft.com/en-us/training/modules/manage-app-settings-app-config/3-organize-labels-feature-flags), [Key Vault references](https://learn.microsoft.com/en-us/training/modules/manage-app-settings-app-config/4-reference-key-vault-secrets), the [local official module](assets/official-learn/manage-app-settings-app-config.html) and [lab](assets/official-learn/lab-manage-app-settings-app-config.html), [Python refresh lifecycle](https://learn.microsoft.com/en-us/azure/azure-app-configuration/enable-dynamic-configuration-python), and [Python feature evaluation semantics](https://learn.microsoft.com/en-us/azure/azure-app-configuration/feature-management-python-reference).

### 5.4 OpenTelemetry and distributed tracing - S3

**Read a slow-search trace like a UX timeline:** an incoming API span measures the server request, a child dependency span measures the database call, and a producer span measures the send operation. A long database child suggests a dependency bottleneck; a long parent with short children suggests uninstrumented work, waits, or application processing. <mark class="study-highlight">Do not add all child durations as though they were sequential: concurrent calls overlap.</mark> Server duration is not the whole browser experience either; DNS, download time, rendering, and client-side work can exist outside that server span. A histogram/percentile describes a population of timings; a trace explains one particular timing.

**Keep identifiers straight:** the trace ID identifies the distributed operation; a span ID identifies one timed step; the propagated parent span ID tells the receiver which step preceded it. A business document/order ID answers a domain question, not a parentage question. Trace context is also not an access token and grants no data access. For messaging, supported instrumentation may represent batching or multiple causal relationships using links rather than a single simple parent tree; inspect the framework's actual behavior before declaring every non-parent relationship broken.

**Test a connection, not just a search match:** adding `order_id` to API and worker spans makes both searchable but does not connect them. Use [W10](03-lab-workbook.md#w10-real-local-trace-propagation-and-kql-metric-aggregates) to inspect actual carried context, trace IDs, and parent IDs. A console exporter provides local evidence only; it does not prove Azure Monitor received anything.

**Connect the example to a destination:** a **distribution**, often shortened to **distro**, bundles OpenTelemetry components and defaults. Microsoft's [current enablement guide](https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-enable?tabs=python) recommends the **Microsoft OpenTelemetry Distro** for new adoption. Its Python package is `microsoft-opentelemetry` (Python 3.10 or later), initialized with `use_microsoft_opentelemetry` from `microsoft.opentelemetry`.

The same documentation says existing **Azure Monitor OpenTelemetry Distro** users do not need to take action. The official training above uses that supported path: `azure-monitor-opentelemetry` with `configure_azure_monitor` from `azure.monitor.opentelemetry`. These are alternative setup paths. Do not install the new package and assume the old import belongs to it; see the [existing-distro API reference](https://learn.microsoft.com/en-us/python/api/overview/azure/monitor-opentelemetry-readme?view=azure-python).

Initialize the chosen pipeline once, early in the process. Do not add a second distro/exporter to repair missing spans. Azure Functions has host-specific guidance, so a standalone initializer is not a universal Function setup.

**Interpret the official custom-span example narrowly:** a span surrounding only an attribute assignment does not perform retrieval or create a database dependency. A successful run can print nothing while export happens later. An internal custom span also need not become an incoming `AppRequests` row; table placement depends on span kind and exporter mapping. The Application Insights connection string selects the destination, not the workload's managed identity.

**Resource attributes answer “which deployment?”:** use a stable service name, meaningful service version, and supported environment resource attributes so API and worker telemetry can be separated. A resource describes the producer of telemetry; a span attribute describes one operation. Naming every service `unknown_service` makes a distributed view difficult to interpret. Naming each request as a different service fragments it in the opposite direction. Set these deliberately through the chosen distro's supported configuration; the tracer's scope name does not replace them.

!!! warning
    <mark class="study-highlight">Use bounded, non-sensitive attributes. Never put secrets, raw prompts, or customer document content into telemetry by default.</mark>

**Privacy and cardinality are separate checks:** a safe field can still have **high cardinality**, meaning very many distinct values. Status categories such as `success`/`failure` or a small store-type set make useful metric dimensions; a unique request ID per metric series produces excessive series and poor aggregation. A trace ID can be appropriate for finding a particular operation without becoming a metric label. Conversely, a field with only a few values can still be sensitive. Review attributes, exception messages, URLs/query strings, and automatically collected fields, then apply redaction, retention, access controls, and collection limits. Do not propagate customer content as tracing baggage merely to make it convenient to search.

**Tracing checkpoint.** The API and worker both export spans, but a single-message operation appears as two unrelated traces. Which evidence distinguishes broken propagation from exporter failure or sampling? How would your investigation change if no remote spans appeared?

<details>
<summary>Answer and reasoning</summary>

First verify the operation actually ran and the spans ended. In the existing local [W10](03-lab-workbook.md#w10-real-local-trace-propagation-and-kql-metric-aggregates) path, inspect the captured trace/parent IDs; a no-op provider produces no exported record. If both services have spans but different trace IDs, inspect inject/extract, the intended parent/link relationship, and any message-property transformation between them. A shared business ID alone does not establish that relationship. If local spans exist but nothing arrives remotely, check the selected destination, exporter diagnostics, endpoint reachability, authentication where configured, and the query time/resource scope. <mark class="study-highlight">If only a subset is missing, examine sampling and instrumentation support before adding another exporter.</mark> Let the supported shutdown/flush lifecycle finish when testing short-lived processes; abruptly killing a process can discard buffered telemetry.

</details>

[W10](03-lab-workbook.md#w10-real-local-trace-propagation-and-kql-metric-aggregates) demonstrates a local producer/consumer trace with real inject/extract calls, a service resource name, and a captured error. It also distinguishes a propagated parent context from a user/business identifier and shows why a no-op tracing API alone exports nothing.

**References:** [S-OTEL](https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-enable?tabs=python), [S-OTEL-PY](https://learn.microsoft.com/en-us/python/api/overview/azure/monitor-opentelemetry-readme?view=azure-python), [S-PROPAGATION](https://opentelemetry.io/docs/languages/python/propagation/).

**Official reading alongside this explanation:** [spans and traces](https://learn.microsoft.com/en-us/training/modules/instrument-app-opentelemetry/4-configure-spans-traces), [export pipeline](https://learn.microsoft.com/en-us/training/modules/instrument-app-opentelemetry/5-export-telemetry-azure-monitor), the [local official module](assets/official-learn/instrument-app-opentelemetry.html) and [lab](assets/official-learn/lab-instrument-app-opentelemetry.html). Those training examples use the supported `azure-monitor-opentelemetry` path; the current enablement guide above governs the new-adoption recommendation. These are alternative setup paths, not consecutive initialization steps.

### 5.5 KQL for logs and metrics - S4

![Synthetic metric arithmetic: group sums 100 and 2700 with counts 1 and 9 yield a weighted mean of 280, not the unweighted mean of means 200.](assets/diagrams/weighted-mean.svg)

**Picture a row before writing a query:** one incoming request record might contain a timestamp, request name, result code `"500"`, duration `820` milliseconds, success `false`, service name, and operation ID. It is not the entire trace in one row. An outgoing database call is a separate dependency record, and a diagnostic log is another record again. A `Properties` dynamic column holds additional structured fields rather than adding a permanent column for every custom attribute. Inspect table schema and a few representative records before assuming a field's name, type, or meaning.

**Track the shape through the pipes:** `where` leaves the columns available but reduces rows; `project` can remove a column you later need; `summarize` replaces individual records with one row per grouping key and only the aggregates/group keys you requested. This is why a query cannot use a request's individual `ResultCode` after a summary that did not retain it. `extend` adds a value per current row, so extending after a summary computes a value per group, not per original request. These are analysis transformations, not updates to stored telemetry.

!!! note
    These examples use **Log Analytics workspace tables** such as `AppRequests` and `AppDependencies`. Application Insights resource-context queries may use `requests`/`dependencies` with different column names. Do not mix schemas.

**Challenge an empty result:** use the official failed-request query in the correct schema, then check whether any recent request rows exist without the failure filter. <mark class="study-highlight">An empty failure result is not proof of health: collection, scope, ingestion delay, and sampling can hide evidence.</mark>

**Challenge a latency chart:** a five-minute/service summary has one row per group, not per request. A P95 of 900 ms describes approximately 95% of observed durations at or below that value, not an average or a guarantee to each user. Sparse traffic makes tail estimates unstable; missing bins are not automatically zero-valued groups. The weighting example below explains another reason an observed-row chart can mislead.

**Account for sampling:** a stored row may represent more than one original item. The next query sums those represented counts rather than assuming every row represents one request. `sumif` includes the count only when its condition is true, and `extend` calculates a percentage for each application role.

```kusto
AppRequests
| where TimeGenerated > ago(1h)
| summarize Requests=sum(ItemCount),
            Failures=sumif(ItemCount, Success == false)
    by AppRoleName
| extend FailureRatePct = 100.0 * Failures / Requests
```

<mark class="study-highlight">`count()` counts stored rows. `ItemCount` can represent multiple source items when sampling is applied.</mark> The simple percentile query describes observed durations; it is not an unsampled ground truth.

For example, if a retained failure row has `ItemCount = 5` and a retained success row has `ItemCount = 15`, there are two stored rows representing an estimated 20 requests and five failures: 25%, not the 50% obtained by treating the two rows equally. Use the actual pipeline's documented weights. A rate with no represented requests has no meaningful denominator; handle empty intervals deliberately instead of treating absent telemetry as zero failures.

**Expected result and boundary:** the summary produces `AppRoleName`, represented `Requests`, represented `Failures`, and a calculated percentage per service. `100.0` expresses percentage scaling using a real number. Weighting corrects this count interpretation when the recorded weights apply; it does not reconstruct the exact duration of discarded requests or make missing telemetry reliable. Keep monitoring-pipeline health distinct from application health.

**Correlate requests and failed dependencies:** a dependency is an outgoing call, such as a database lookup, recorded separately from the incoming API request. `let` names the first query result so the second can refer to it. `join kind=inner` pairs rows with the same `OperationId`, retaining matches only. The projected names distinguish request and dependency durations.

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

**Read the two branches:** `FailedDependencies` first keeps recent failed outbound calls and renames their name/duration fields. The second branch selects recent incoming requests, joins matching operation IDs, then presents both sides. A successful request can appear here if a failed dependency was retried or handled successfully: the left branch does not filter request success. Conversely, a failed request without a recorded failed dependency is excluded by this inner join. This is a question about correlated recorded calls, not proof that every request failure came from a dependency.

**KQL checkpoint.** One request record matches three failed dependency records. Predict this inner join's row count. If the goal is requests with at least one failed dependency, rather than dependency details, how would you change the query? Would grouping by `OperationId` always count unique requests?

<details>
<summary>Answer and reasoning</summary>

The inner join produces **three rows**. Its `count()` counts request–dependency pairs, not requests. A shared operation can contain several request records, so an operation ID is not automatically a unique request ID. Choose grouping/deduplication keys that match what you are counting.

A **left-semi join**, written `join kind=leftsemi`, keeps left-side rows with at least one right-side match without multiplying them. Here the request appears once and a request without a match is excluded. It does not remove duplicates already present on the left; use appropriate distinct request identifiers if those exist. Keep the inner join when the right-side details are the purpose of the query.

</details>

**Operation correlation is broader than immediate parentage:** the join matches membership in an operation, not necessarily “this request directly called this dependency.” Parent/span identifiers provide the closer causal relationship when available. Choose service/resource filters to match the question without accidentally excluding another service that participates in the trace. If a long-running message operation crosses the one-hour boundary, a parent outside the window will not join to a child inside it. Missing matches can therefore reflect query scope or propagation gaps, not a missing database call.

Log-based metric analysis requires the relevant metrics/telemetry to have been exported or collected into queryable tables. Not every Azure platform metric appears automatically in `AppRequests`.

Use **AppMetrics** for collected application metric aggregates, with fields such as `Sum`, `ItemCount`, `Min`, and `Max`; use **AzureMetrics** for supported exported platform metrics, with fields such as `MetricName`, `Total`, `Average`, and `Count`. <mark class="study-highlight">Do not calculate an average of unequal-sized aggregate averages when `sum(Sum) / sum(ItemCount)` is the required mean.</mark> [W10](03-lab-workbook.md#w10-real-local-trace-propagation-and-kql-metric-aggregates) includes actual metric queries and a synthetic weighted example with known output.

**Why weighting matters:** suppose one group represents one observation with sum 100, and another represents nine observations with sum 2,700. Their means are 100 and 300. Averaging those two means gives 200, but the combined mean is `(100 + 2700) / (1 + 9) = 280`. The larger group must contribute more weight. Check units as well: a duration in milliseconds is not interchangeable with seconds. Missing groups can mean collection/export gaps, not necessarily no activity.

**The same column name can mean a different count:** in `AppRequests`, `ItemCount` can be a sampling weight; in `AppMetrics`, it is the number of measurements represented by that metric aggregate. Sum compatible metric sums and counts across the same metric, units, and intended dimensions before dividing. For compatible `AzureMetrics` rows, use supported `Total`/`Count` semantics or a count-weighted average as appropriate to the metric; do not sum gauges or average percentages across incompatible resources without defining the question. A metric stored in Azure Monitor's metrics system is not automatically present in a Logs table: supported export/collection must be configured.

**Test the screen and alert against known arithmetic:** the weighted example represents 20 requests and five failures. A chart should label that as a represented count and 25% failure rate, not two requests or 50%. A per-service summary for the whole hour is not a five-minute trend until the query groups by time.

When turning that query into the alert taught above, verify that the rule tests the numeric failure-rate column rather than merely the number of result rows. Add suitable minimum traffic/persistence: one failure out of one request is also 100% but may need a different response from thousands of failures. Test both the signal and notification route, and handle no-data separately from zero failures.

**References:** [S-KQL](https://learn.microsoft.com/en-us/kusto/query/tutorials/learn-common-operators), [S-SCHEMA](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/apprequests), [S-APPMETRICS](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/appmetrics), [S-AZUREMETRICS](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/azuremetrics).

**Official reading alongside this explanation:** [basic KQL](https://learn.microsoft.com/en-us/training/modules/analyze-telemetry-logs-metrics/2-write-basic-kql-queries), [dashboards](https://learn.microsoft.com/en-us/training/modules/analyze-telemetry-logs-metrics/4-build-dashboards-app-telemetry), [workbooks](https://learn.microsoft.com/en-us/training/modules/analyze-telemetry-logs-metrics/5-create-workbooks-interactive-analysis), [alerts](https://learn.microsoft.com/en-us/training/modules/analyze-telemetry-logs-metrics/6-set-alerts-app-failures-anomalies), the [local official module](assets/official-learn/analyze-telemetry-logs-metrics.html) and [lab](assets/official-learn/lab-analyze-telemetry-logs-metrics.html), and the [AppMetrics](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/appmetrics) / [AzureMetrics](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/azuremetrics) schema references. The local lab's resource-context names must be translated deliberately when using the workspace-schema examples here.

### 5.6 A reusable troubleshooting method

![Evidence-led diagnosis loop: observe, test a hypothesis, make one controlled change, and verify the original symptom.](assets/diagrams/diagnosis-loop.svg)

**Turn "it is slow" into a testable statement:** for example, "tenant A's document searches became slower after the new revision, while other tenants stayed stable." Choose a matching time interval, inspect one trace, and compare database query work, throttling, and connection usage. A **hypothesis** is a proposed cause that evidence can support or reject, such as "the new filter stopped the vector index being used." State what you expect to observe before changing the setting.

**Capture a small evidence packet:** note the UTC time range, affected endpoint/operation, deployment revision, safe request/operation ID, expected result, actual result, and whether all instances or only some are affected. Compare a working and failing request with similar inputs. <mark class="study-highlight">Avoid copying documents, prompts, credentials, or bearer tokens into tickets.</mark> Platform health narrows service incidents; application traces explain your workload's execution; audit records explain access decisions. One green platform status cannot prove your role assignments or query plan are correct.

**Use symptom → evidence → cause → repair, not symptom → guess:**

| Symptom | Smallest useful evidence/check | Cause supported by that evidence | Controlled repair and verification |
|---|---|---|---|
| Local secret read succeeds; deployed read returns 403 | Compare deployed principal ID, vault authorization model, matching role scope, and service error/audit details | Developer access differs from workload access, or network rules reject the host | Correct the specific missing data role or network path indicated; retry from that host without granting broad administration rights |
| New secret version exists; only older instances fail database authentication | Confirm vault read success, safe version identifiers, consumer refresh/rebuild times, and backing credential transition | Old value/client cached after rotation, or new value not accepted by the database | Follow the supported rotation recovery; refresh/recreate affected consumers and verify real database calls before retiring credentials |
| Production still uses `k = 5` after publishing `8` | Inspect selected label/order, watched sentinel label/version, eligible refresh calls, then the actual variable used | Wrong overlay or stale provider/process snapshot | Correct only the failed step, publish the sentinel last, and compare the selected value and next request's behavior |
| Worker span appears as a separate trace | Compare producer trace/span IDs, carried properties, extraction result, and consumer parent/link | Context lost or ignored between send and receive | Repair supported inject/extract integration and verify the causal connection with W10-style IDs; adding an order ID alone is insufficient |
| No requests shown on a dashboard after deployment | Check raw telemetry for the correct destination, role/resource, and time range before applying failure filters | Query scope/schema mismatch or collection/export failure | Correct the query or export configuration indicated; generate/observe one known safe request and confirm both raw row and chart |
| Failure rate spikes only after a join rewrite | Compare base request count/weights with join output cardinality and grouping keys | Counting request–dependency pairs as requests | Use appropriate aggregation or an existence join; verify expected arithmetic on a known small case before trusting the alert |

**Diagnostic checkpoint.** Search starts returning 500 after an identity change. The request exists in telemetry, its database child never starts, and the app records a safe vault access error. What is your next check, and what result would justify a role change rather than database tuning?

<details>
<summary>Answer and reasoning</summary>

Investigate the vault boundary before query performance. Compare the workload principal and service audit evidence with the intended data-read assignment. If the audit identifies the new principal but that role is still assigned to the old principal, correct the narrowly scoped assignment, allow propagation, and repeat the original search. Increasing database compute is not justified by this evidence. If the vault read then succeeds but the database rejects authentication, compare credential versions/backing acceptance rather than repeating the role change: the failed layer has changed.

</details>

**Check that recovery lasts:** for configuration and rotation, observe more than one consumer across the next refresh boundary. For tracing, verify the intended parent/link relationship, not merely the presence of two spans. For alerts, verify both the calculated signal and delivery to the action group.

<mark class="study-highlight">Repeat the original failing operation under comparable conditions and check correctness, authorization, performance, and other tenants/instances.</mark> Record safe evidence of that result so a temporary quiet period is not mistaken for a fix.
