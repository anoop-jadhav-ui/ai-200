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

An **interpreter** is the program that reads and executes Python code. Your `.py` file is the instructions; the interpreter does the work. A **module** is an importable unit, often one `.py` file. A **package** groups modules. <mark class="study-highlight">A **virtual environment** gives a project its own interpreter entry point and installed-package directory</mark>; it does not create a virtual machine or isolate the operating system.

**Why separate environments exist.** Imagine two applications that need different versions of the same database library. Installing everything into one shared Python installation makes a change for one application a possible breaking change for the other. An environment gives each project a separate place for its dependencies, while still using a base Python installation. If you have used a project-specific JavaScript dependency folder, the motivation is familiar, but Python adds an important question: **which interpreter is running this file?** The terminal, editor, notebook, and test runner can each select a different interpreter.

An **import** makes a module and its names available to your code; installing a distribution makes library files available to an environment. Those are different operations. `pip` is an installer, not the program that executes your application. <mark class="study-highlight">Running `python -m pip` asks that particular Python to execute its pip module, linking the installation command to the intended interpreter.</mark> A bare `pip` command can accidentally refer to another installation.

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

**Walk through the commands.** The input is a working Python installation, not an Azure account. The first two commands create and enter the exercise folder; the version command confirms the Python chosen by the shell. `python3 -m venv .venv` (Bash) or `python -m venv .venv` (PowerShell) then asks that interpreter to create the environment. The `-c` option executes the short Python statement inside the quotation marks: import the standard `sys` module and print the running interpreter's executable path. Finally, `-m pip --version` identifies pip and its installation location; it does not install anything.

The printed executable should end with your exercise folder's `/.venv/bin/python` on Linux/macOS/WSL or `\.venv\Scripts\python.exe` on Windows. The pip output should point inside the same environment. Using the full environment interpreter path avoids activation-policy problems and accidentally running a globally installed Python. **Activation is a shell convenience that changes command lookup**, not a requirement for using the environment. The Bash `&&` sequence stops if a command fails; in the PowerShell example, check each result and stop if creation fails rather than continuing with a missing environment. If your Linux installation reports that `venv` is unavailable, install your distribution's Python venv support before continuing.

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

Python values have **types**, which determine the operations a value supports. A **string** holds text, an **integer** holds a whole number, a **float** represents a number that can have a fractional part, and a **Boolean** is `True` or `False`. Thus `"5"` is text, `5` is an integer, and `0.5` is a float. `"5" + "2"` joins text to produce `"52"`; `int("5") + 2` converts the first value and produces `7`. Converting `"five"` to an integer raises `ValueError` rather than guessing. Variables are names referring to values; a variable name such as `score` does not force its value to be numeric.

This matters when an API returns document scores or configuration supplies a result limit: values that look like numbers on screen may still be strings. Check the type before comparing, calculating, or using the value as a limit. `None` is a specific Python value commonly used to represent no value. It is not the text `"None"`, and a field containing `None` is not the same as a field that does not exist.

<mark class="study-highlight">A **dictionary** maps keys to values; a **list** is an ordered collection.</mark> Think of a dictionary as one document's named fields and a list as the ordered set of result cards you might render in a UI. JSON objects commonly become dictionaries and JSON arrays commonly become lists:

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

![Function calls: arguments enter named parameters, the function runs, and its return value goes back to the caller.](assets/diagrams/py-functions.svg)

A **function** names a reusable operation, such as selecting document IDs above a score. A **parameter** is a named input in the definition; an **argument** is the actual value supplied when calling it. <mark class="study-highlight">Parameters receive inputs; `return` gives its result to the caller. `print` displays something but does not replace a return value</mark>:

```python
def select_ids(rows: list[dict], *, minimum_score: float = 0.8) -> list[str]:
    return [row["id"] for row in rows if row["score"] >= minimum_score]

sample = [{"id": "d1", "score": 0.9}, {"id": "d2", "score": 0.4}]
print(select_ids(sample))
print(select_ids(sample, minimum_score=0.3))
```

**Definition is not execution.** The `def` statement creates the function; it does not immediately filter documents. In the first call, `sample` becomes the value referenced by the local parameter `rows`, and the omitted threshold uses `0.8`. The comprehension tests `0.9` and `0.4`, builds `["d1"]`, and `return` sends that list to the caller. Only then does the outer `print` display it. In the second call, `minimum_score=0.3` replaces the default for that call; both documents pass, so the output is `['d1', 'd2']`. The source list is unchanged.

Expected output: `['d1']` and `['d1', 'd2']`. `rows` can be passed **positionally**, meaning its position matches the parameter's position. The `*` makes `minimum_score` **keyword-only**: supply its name, as in the second call. `select_ids(sample, 0.3)` is invalid and raises `TypeError` before the function body runs. This design makes a call easier to read when several options might otherwise be mistaken for one another. The default is used only when the argument is omitted; explicitly passing `None` does not request the default.

**Scope explains where names are available.** A function call has its own local names, including its parameters. `rows` and `minimum_score` are meaningful inside this function, not automatically in the caller. Passing a list does not copy it: both the caller and the parameter can refer to the same mutable object. This particular helper only reads its input and builds a new result. A helper that modified a dictionary inside `rows` would change the caller's document too. Prefer explicit inputs and returned results over changing a global variable, which creates a hidden dependency between calls.

A `return` ends that function call immediately. If execution reaches the end without a `return` value, Python returns `None`. If you change the helper to print its result instead of returning it, a caller cannot use the printed text as a list; assigning the call's result would store `None`. In UI terms, rendering a value to the console and supplying data to another component are different responsibilities.

<mark class="study-highlight">Annotations such as `float` and `-> list[str]` communicate intent to readers and development tools; Python does not automatically validate incoming JSON against them.</mark> The annotation `list[dict]` also does not specify which keys a dictionary must contain. If a score is `"high"` rather than numeric, this function can fail during comparison despite its annotations. Validate external data at the boundary, then let small helpers work with trusted shapes.

<mark class="study-highlight">Avoid mutable defaults such as `def collect(items=[]): ...`: the default list is created when the definition executes and reused across calls.</mark> Use `None` as the default and create a fresh list inside when necessary. Defaults describe a deliberate API choice, not a way to silently repair invalid arguments.

`from urllib.request import Request` imports a particular name. A **class** defines a kind of object and its behavior; an **object**, also called an instance, is a particular value of that kind. In `Request(...)`, you construct an object describing one HTTP request. In `response.read()`, you call a **method**, an operation attached to an object. In a class definition, `self` refers to the current instance; Python supplies it when a caller invokes an instance method. These patterns appear throughout a **software development kit (SDK)**, a library for using a service from code. You do not need to invent a class for every helper.

Put reusable definitions in a module, for example `foundation_client.py`. Another file in the same folder can use `from foundation_client import request_json`. Guard script-only execution:

```python
def main():
    print("Script entry point")

if __name__ == "__main__":
    main()
```

**Follow the entry-point decision.** Running this file directly gives its special `__name__` variable the value `"__main__"`, so the condition calls `main` and prints `Script entry point`. Importing the file gives it its module name instead; the definition is created but the guarded call is skipped. Importing still executes other top-level statements, so place script-only work under the guard. This prevents a test or importing module from unexpectedly starting a server, making API calls, or provisioning resources.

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

**Configuration** is the set of values that tells the same code where and how to run. For example, a test deployment and production deployment use different service URLs. An **endpoint** is the address at which a service accepts requests; a **credential** helps prove who may call it. Application code should not contain a production endpoint or credentials as a convenient fallback. A missing test setting must not silently redirect a learning script to production.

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

An **exception** interrupts normal execution when an operation cannot complete. For example, converting `"five"` to an integer fails instead of producing a result. An exception is not just text to print: it changes which statements execute next. Python looks for a matching handler in the current call and then in its callers. Without one, the operation terminates with an error.

A **traceback** shows the calls leading to the failure. Each listed frame identifies a file, line, and function involved in the call chain. Read the final exception type/message to identify the failure category, then inspect the relevant entries in your own code and the values/contract at that boundary. A line inside a library can be where an invalid input is discovered, not where your application made the original mistake. <mark class="study-highlight">Do not replace every failure with `None`, `[]`, or `"success"`</mark>: that hides broken configuration and unavailable dependencies. An empty document search should mean "no matches," not "the database could not be contacted."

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

**Trace the success and failure branches.** The input `"5"` is text. `int(raw)` produces integer `5`, so the `except` block is skipped. The range check passes, `return` supplies the integer, and the outer print displays `5`. With `"five"`, conversion raises `ValueError`; the assignment never completes and Python jumps to the matching handler. That handler raises a clearer error, so the range check and return do not run. `from error` explicitly preserves the original conversion failure as the cause.

With `"0"`, conversion succeeds and the handler is skipped, but the later range check raises its own `ValueError`. With `None`, `int(None)` raises `TypeError`, which this `except ValueError` does not catch. These distinctions explain why the same function can fail along different paths. Its annotation communicates the intended string input; it does not prevent an incorrect caller from supplying `None`.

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

A **context manager** implements enter/exit behavior. The `with` statement uses that behavior to give a supported resource a clear lifetime, including when an operation fails. Think of setting up a subscription and ensuring teardown when its owning component ends, rather than hoping unused resources disappear soon enough. Start with a file so the cleanup is easy to observe.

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

**Follow the service's continuation contract.** An API may return a page plus a **continuation token**, a value telling the service where a later request should resume, for example `{"items": [...], "next_cursor": "second-page"}`. Request the next page using that token until the documented completion signal, here `null`. <mark class="study-highlight">An empty `items` list need not mean completion if a next token is present.</mark> Treat tokens as **opaque**: do not infer an offset or modify their contents. URL-encode them with a query-parameter helper, not string concatenation.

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
| `GET` | Retrieve a representation | Defined as safe/idempotent; do not design business writes into a GET |
| `POST` | Create or execute an operation | Not inherently idempotent; repetitions may create duplicate effects |
| `PUT` | Create/replace the representation at a known target | Idempotent intended effect, not necessarily identical responses each time |
| `PATCH` | Partially modify a resource | Idempotency depends on the patch operation; "increment" can repeat an effect |
| `DELETE` | Remove the target resource | Idempotent intended effect; a repeated delete can return 404 after initial success |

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

An Azure **token credential object**, such as `DefaultAzureCredential`, is not itself a static token string. The service client uses it to acquire/refresh suitable tokens. <mark class="study-highlight">Local developer authentication and a deployed managed identity can select different principals. A successful local request does not prove the deployed principal has access.</mark> A role for managing a resource does not necessarily authorize reading its data.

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

**Two things SQL needs from you.** The statement describes an operation, such as selecting IDs for one tenant. Parameter values supply the data that operation should use. Keeping them separate prevents a value containing quote marks or SQL-looking text from becoming executable query structure. A SQL parameter is not the same thing as an HTTP query parameter: one is interpreted by a database driver/query engine, and the other is part of a URL contract.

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

![Learning loop: see the visual, read the full details, build and diagnose, then explain and apply without notes.](assets/diagrams/study-loop.svg)

Try these without opening the solution. They are a teaching checkpoint, **not additional items in the 138-question exam bank**.

Use the questions to explain a chain of cause and effect, not just name a term. For a retry question, say what the server may already have done, what the client knows, and what would make another attempt safe. If an answer is unclear, return to that lesson and run its small example before continuing to Azure services.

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

A **relational database** stores related records in tables. A table has named columns; each row is one record. For example, a `tenants` table describes customers, while a `documents` table records which customer's documents the app may retrieve.

**Why two tables rather than repeating everything?** If every document stored the team's name and billing details, a rename could leave inconsistent copies. Instead, put the team in `tenants` once and store its identifier in each document. A **tenant** here means one customer/team whose data the application separates from others. This is a data-model choice, not a claim that every tenant needs a separate database or Azure subscription.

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

An index accelerates some reads but costs storage, write work, and maintenance. Like a book's index, it gives the database another route to a value instead of reading every row. Each data change may also need to update that structure. A **primary key** identifies one row; a **foreign key** links a row to a row in another table. Neither replaces the application's authorization checks.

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

![Container lifecycle: build an image from application files, then create independent containers from that image.](assets/diagrams/container-lifecycle.svg)

<mark class="study-highlight">An image is a packaged template. A container is an isolated instance created from an image; when started, it runs the application's process or processes.</mark> A container can also be stopped. An image **tag** is a movable name; a **digest** identifies specific content.

**From a Python process to a container:** the image packages the application and its runtime dependencies so a host can start the intended process. A **Dockerfile** is the recipe used to build that image. Starting two containers from it creates two separate instances of that package, not two different source versions. The **container runtime** is the software that creates and manages those instances.

**Separate the five objects:** source files are what you edit; a Dockerfile describes packaging steps; an image is the packaged result; a container is an instance with its own runtime state; a process is the executing program inside it. Changing a local `.py` file does not change an already-built image or a running cloud container. For a normal release, rebuild the image, publish it, and tell the host to run that release. A runtime mount can deliberately replace files, but it is a separate configuration, not automatic source synchronization.

For the Linux examples in this guide, the containers share the kernel of their Linux host rather than each booting a full operating system. On a Windows development machine, Docker Desktop can provide that Linux host in a virtual machine. Windows containers also have different isolation modes; "all containers share the physical machine's kernel" is not a universal rule.

An image's layers do not change when a container writes a file: the container has its own writable layer. That layer is lost when the container is removed and replaced. A persistent volume or external storage can keep data beyond that container's lifetime. Stopping a local Docker container is not the same as deleting it, and cloud hosts may replace instances during restarts or scaling. <mark class="study-highlight">Store important application data in a deliberately configured persistent store, not an ordinary local path.</mark>

**Apply that distinction to the portal:** Python can write a temporary extracted-text file while processing an upload. Another replica does not automatically see it, and a replacement container cannot recover it from the image. Save the original upload and accepted result to an external store; keep the ownership row in the database. Package installed libraries into the image, rather than installing them by hand inside one running replica and expecting the next replica to inherit them.

A **port** identifies a listener within a machine's network address, such as 8765 in the local API. **Binding** tells the process which network interfaces and port to listen on. Loopback accepts only local connections; listening on `0.0.0.0` accepts connections on available IPv4 interfaces, subject to network rules. **Ingress** is the incoming traffic path to the app. A cloud host can route requests only if its target port matches a reachable listener. This is why a correct image alone is not yet a working web deployment.

<mark class="study-highlight">`EXPOSE` in a Dockerfile documents a port; it does not publish that port or make the application listen on it.</mark> Configure the listener and the host's routing separately.

**Read port mappings from the outside inward.** If the application listens on container port 8000 and a local mapping publishes host port 8765 to container port 8000, the browser uses the host's port 8765. The Python server still listens on 8000 inside the container. `localhost` means the current network namespace, not "whichever machine has my API": a browser's localhost, the container's localhost, and a remote server's localhost are different contexts. App Service sidecars intentionally share a network namespace; do not generalize that to unrelated containers or separate Container Apps.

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

![Release gate: build and test before publishing; record the tested image's digest for a separate deployment.](assets/diagrams/acr-gate.svg)

**Azure Container Registry (ACR)** stores container images and other **OCI artifacts**: packages following the Open Container Initiative's format. Think of the registry as a private image library. A **repository**, such as `study-api`, groups related images. A **tag**, such as `v1`, names a version. A **manifest** describes an image and the layers that make it up; its digest identifies its content.

**Follow one release:** you have tested a document API on your laptop. Building packages it into an image; pushing makes that image available in ACR; a cloud host pulls it before starting a container. ACR stores the package, but does not keep your API running. These six operations do different jobs:

| Operation | What happens | What does not happen |
|---|---|---|
| Build | Read a Dockerfile and its source files to create an image, locally or through ACR Tasks | A local Docker build does not automatically upload the image |
| Push | Upload a local image's layers and manifest to a registry | It does not start or update an application |
| Pull | Download an image from a registry to the machine or host that needs it | It does not rebuild the image or start a container |
| Import | Ask ACR to copy an existing image from a source registry into the destination ACR | It does not require building the image or first downloading it to your laptop |
| Retag | Give an existing image another name/tag without rebuilding its contents | A local `docker tag` does not publish that tag; a later push does |
| Delete | Remove a registry tag or image content, depending on the operation chosen | Removing one tag is not the same as deleting the manifest and its associated tags |

An image name such as `studyregistry.azurecr.io/study-api:v1` contains the registry login server, repository, and tag. An image reference ending in `@sha256:...` uses a digest instead of a movable tag.

**A digest is a content fingerprint, not a verdict.** <mark class="study-highlight">It lets you identify the exact published manifest; it does not prove that the code passed tests, has no vulnerabilities, or is authorized for production.</mark> Record the test result alongside the image reference. Reusing an existing layer during push/pull is normal: registries and clients transfer missing content rather than uploading every byte again.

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

**Walk the command boundaries:** `az acr show` reads the registry's Azure resource configuration, and `--query loginServer --output tsv` returns just the hostname for later commands. An empty/failed result is a reason to stop, not build a malformed image name. `az acr login` authenticates the local Docker client to that registry; it does not assign roles or configure a cloud host. The final `.` in `docker build` selects the current directory as the build context, and `-t` gives the result a local name. Running from the wrong directory can omit the Dockerfile or required Python files.

`docker tag` adds a second local name to the same image, including the registry destination. The PowerShell `${server}` syntax makes the variable boundary explicit. `docker push` publishes that destination name; `docker pull` asks the registry for it again. A successful pull on your laptop tests your access and the image reference, not the managed identity or private network of App Service/Container Apps/AKS. Compare the returned digest with the intended release when verifying what the host will run.

For comparison, `az acr build --registry REGISTRY_NAME --image study-api:v1 .` sends the build context to ACR Tasks and, on success, pushes its result by default. It combines work that the local example performs separately.

**Import example:** `az acr import --name DESTINATION_REGISTRY --source SOURCE_SERVER/study-api:v1 --image study-api:imported` copies an existing source image into a destination repository/tag. Replace the uppercase placeholders. A private source can need additional authorization and network configuration; an existing source image is required.

**Retag example:** after pulling the image, `docker tag REGISTRY_SERVER/study-api:v1 REGISTRY_SERVER/study-api:tested` adds a local alias. Push `REGISTRY_SERVER/study-api:tested` to publish that alias. Both tags can point to the same manifest digest; a new name does not imply new application code.

**Deletion safety:** `az acr repository untag --name REGISTRY_NAME --image study-api:tested` removes only that tag. It does not remove the manifest or its layers. In contrast, `az acr repository delete` can remove a manifest and every tag pointing to it. Do not practise manifest deletion on an image needed for deployment or rollback. Deleting a registry image does not instantly stop an already-running container, but a later restart or scale-out may fail to pull it.

**Choose the operation by where the bytes already are.** Source changes require a build. An existing image on your machine needs a destination tag and push. An existing image in another registry may need import rather than a rebuild. A second release label for identical content needs retagging, not recompilation. Before cleanup, identify all tags sharing the manifest and every deployment/rollback reference depending on it. A digest-pinned deployment still needs the registry content to remain available for future pulls.

**Check your understanding:** your local build succeeds, but a new cloud host cannot find `study-api:v1`. Which evidence should you collect first: the local build log, the exact image reference in the destination registry, or the host's listening port? Explain what each can prove.

<details>
<summary>Answer and reasoning</summary>

Check whether the exact hostname/repository/tag configured on the host exists in its destination registry. A local build proves an image was built locally, not pushed there. The listening port matters after the image is pulled and started; it cannot explain a missing manifest. If the reference exists, use the actual pull error to distinguish runtime authorization and registry-network failures rather than rebuilding immediately.

</details>

</details>

Prefer meaningful release tags that you do not overwrite, such as a build identifier, and use digests where reproducing exactly the same image is required. <mark class="study-highlight">A tag named `build-42` is still movable unless your release process or registry controls prevent changes.</mark> Reusing `latest` makes rollback and audit harder: it does not identify a fixed release. <mark class="study-highlight">Do not assume changing a registry tag automatically updates all running consumers.</mark> A **rollback** means restoring a known working release; record its digest so the name cannot silently point to newer contents.

An image should contain application code and dependencies, not environment-specific secrets. A **base image** provides the starting runtime and filesystem. A **non-root** runtime uses a less-privileged operating-system account where feasible; it is not the Azure identity used for database access. A `.dockerignore` excludes credentials and unnecessary files from the **build context**, the files made available to the builder. Multi-stage builds use separate build steps so compilers and other build-only tools do not have to remain in the final runtime image. Together these choices reduce image size and unnecessary exposure.

**ACR Tasks** move builds and containerized workflow steps into Azure:

| Requirement | Relevant capability |
|---|---|
| Build from a source directory without a local Docker daemon | Quick build, for example `az acr build` |
| Rebuild after a source commit | Source-triggered task |
| Rebuild when a tracked base image changes | Base-image update trigger |
| Periodic rebuild/maintenance | Scheduled task |
| Build, run tests in a container, then push | Multi-step task |

ACR Tasks build/run workflow steps; they are not a replacement for a long-running application host. <mark class="study-highlight">Rebuilding an image and rolling out that image are separate operations.</mark>

**Task definition versus task run:** a reusable task stores the recipe, source, and trigger configuration. A **run** is one execution of that recipe with its own status, logs, and outputs. A source event, tracked base-image event, schedule, or manual invocation starts a run; it is not itself proof of a successful build. Follow the run from queued to execution to its final result, then inspect each failed step rather than treating "trigger received" as "release ready." A quick build is useful for one-off packaging; use a reusable triggered task when the workflow must recur.

**Read the build/test/push workflow as a dependency graph.** In [W1](03-lab-workbook.md#w1-acr-build-container-test-and-conditional-push), a step's `id` gives it a name, and a later step's `when` identifies earlier steps it must wait for. The build must finish before the test container can use its image; the push must depend on successful testing. A test process must exit nonzero when assertions fail, or the orchestrator has no failure signal. A workflow with an unconditional or parallel push could publish before tests finish. The quick-build command above pushes on success by default; it is not, by itself, the gated multi-step workflow.

For the document API, a test run should exercise the image's Python imports and a representative authorized request, not just confirm that Docker created layers. A base-image rebuild can pick up patched runtime content, but it still needs testing: changed Python/native-library behavior can break the application. After a successful run, record the output digest, deploy it through the chosen host, and verify that host separately. A cancelled/failed run is not a deployment rollback; already-completed external actions are not automatically undone.

!!! important
    Image pulling requires authorization for the **runtime's** identity. A developer successfully pushing an image does not establish that App Service, Container Apps, or AKS can pull it. ACR supports different authorization modes; use the repository/registry role appropriate to that mode instead of assuming one role name always applies.

| Registry permissions mode | Pull-access distinction |
|---|---|
| RBAC Registry Permissions | `AcrPull` is the familiar pull role |
| RBAC Registry + ABAC Repository Permissions | Legacy `AcrPull`/`AcrPush`/`AcrDelete` are not honored; use roles such as Container Registry Repository Reader, with repository conditions where needed |

**Read the permissions table:** role-based access control (**RBAC**) grants permissions through assigned roles. Attribute-based access control (**ABAC**) can additionally restrict access using conditions, such as the repository name. The registry's selected mode determines which roles it honors; knowing an older role name is not enough.

Listing the registry's repository catalog is a separate permission in ABAC mode. A host pulling the known image `study-api@sha256:...` does not necessarily need to list every repository. Do not grant catalog listing merely to solve a known-image pull unless the actual workflow requires it. Tasks also need their own appropriate data access in this mode. This explains why an old role assignment can stop working after a permissions-mode change.

See [W1](03-lab-workbook.md#w1-acr-build-container-test-and-conditional-push) for a **build -> run a test container -> push only after success** task, including `id`/`when` dependencies. A trigger initiates a task; step dependencies determine when a step may run inside that task.

**Troubleshooting order:** image/repository/tag exists -> runtime identity -> role scope -> registry network access -> image architecture -> container startup.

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

![App Service startup path: registry access, image pull, process startup, and HTTP routing each have their own failure conditions.](assets/diagrams/appservice-start.svg)

Choose App Service for a web/API workload that fits its managed hosting model and does not require direct Kubernetes control. An **app** is the deployed website/API, with its own code, hostname, and settings. An **App Service plan** supplies the machines that run one or more apps. <mark class="study-highlight">The plan is the compute/billing boundary: its tier, machine size, and instance count determine the hosting capacity you pay for.</mark>

Here, **managed hosting** means Azure runs the hosting infrastructure while you supply the application and its settings. You still need to choose capacity, provide a working image, and investigate application failures. An **instance** is one of the plan's running compute instances; the next example shows why sharing a plan also means sharing capacity.

**Scale up** means choosing more capable machines or a higher tier. **Scale out** means adding instances. In the usual dedicated-plan model, apps in one plan share its CPU and memory and normally scale with it. Separate plans provide separate capacity and scaling boundaries; they also have separate costs. Sharing a plan is not the same as giving every app its own reserved machine.

<details>
<summary>Example: two apps share one plan</summary>

Suppose `design-api` and `admin-ui` share a dedicated plan with two instances. In the default shared-plan scaling arrangement, both apps run on those two instances. You pay for the plan's two instances, not two extra instances for every app.

If `design-api` consumes most of the CPU, `admin-ui` can slow down too. Scaling the plan to three instances adds shared capacity and cost. Moving the busy app into another suitable plan separates that capacity boundary. Specialized per-app scaling settings can change placement; this example describes the ordinary arrangement, not every possible plan configuration.

Stopping or deleting only an app does not necessarily remove the paid plan. For a disposable lab, review the plan as well as the app during cleanup. Exact prices and available features vary by tier and region.

**Check:** two apps in the same dedicated plan show high CPU at the same time. Would you inspect shared plan capacity, scale only the busier app by adding a setting, or move both apps immediately? Choose the first investigation and explain the capacity boundary.

<details>
<summary>Answer and reasoning</summary>

Inspect shared plan capacity and each app's contribution. Under the ordinary arrangement described here, both apps share the plan's CPU/memory and normally scale with it; an app setting does not create independent compute. Separate plans may be appropriate after measuring contention, but moving both apps before identifying the cause adds cost and changes the environment without proving which resource was constrained.

</details>

</details>

**Connect the image to the host:** configure the registry/image reference and the identity or credentials used to pull it. Then configure the port where the process listens and the settings it needs. App settings become environment variables in the container; they do not rewrite the image. A Key Vault reference tells the platform where to retrieve a secret instead of storing its literal value in the app setting, but the app identity still needs permission and network access to the vault.

**Follow startup in order:** the platform authenticates to the registry, pulls the image, starts its configured command, passes runtime configuration, and routes requests to the listening web process. A startup override must be valid for the image and not accidentally replace the intended Python server with a short-lived command. A missing `DATABASE_URL` can crash a correctly pulled image before HTTP becomes available. Conversely, successful Python startup does not prove that a Key Vault reference resolved or that a database call is authorized.

!!! note
    Port configuration is hosting-model dependent. Classic custom-container guidance may use `WEBSITES_PORT`; sidecar-enabled apps use their container target-port settings. In the sidecar model, only the main container receives external traffic; supporting containers are reached through `localhost:<port>`. Do not apply a classic setting blindly to the sidecar model. Compare [classic custom containers](https://learn.microsoft.com/en-us/azure/app-service/configure-custom-container) with [sidecar-enabled apps](https://learn.microsoft.com/en-us/azure/app-service/configure-sidecar).

**Identify the configuration model before changing settings.** Classic Linux custom containers typically identify the image through `LinuxFxVersion=DOCKER|<image-details>`. Sidecar-enabled custom-container apps use `LinuxFxVersion=sitecontainers`, with each container represented by a `Microsoft.Web/sites/sitecontainers` resource. The distinction is observable configuration, not just a choice of terminology. Moving to sidecars means using that model's container resources rather than pasting additional settings into a classic recipe.

| Concern | Classic custom-container path | Sidecar-enabled path |
|---|---|---|
| Image and registry authentication | Classic container/site configuration, with classic registry settings where applicable | Per-container image and authentication properties on `sitecontainers` |
| Public HTTP target | Classic port guidance, including `WEBSITES_PORT` for a nondefault container listener | Main-container target-port configuration; `isMain: true` identifies the public entry container |
| Supporting process | Do not assume sidecar routing exists just because a second image is named | `isMain: false` containers support the main app through shared localhost networking |
| Environment variables | App settings supply runtime values | App settings are shared; per-container environment-variable configuration can override values |
| Files | Apply classic storage defaults and explicitly configured mounts | Distinguish the default `/home` volume from additional non-persistent shared sidecar mounts |

<mark class="study-highlight">The classic `DOCKER_REGISTRY_SERVER_URL`, `DOCKER_REGISTRY_SERVER_USERNAME`, `DOCKER_REGISTRY_SERVER_PASSWORD`, and `WEBSITES_PORT` app settings do **not** configure the sidecar-enabled model.</mark> In that model, read the main container's target-port resource configuration. The sidecar **Port** field described in the current portal guidance is metadata, not a second externally routed listener. Do not confuse that field with the main container's public routing target.

**A concrete sidecar decision:** the document API may call a trusted local helper that converts a document or serves a small model. The public request reaches the main Python API; the API calls `localhost:<helper-port>`; the helper returns a result; the API applies its normal response and authorization rules. A localhost call avoids a separate network endpoint, but it is not a separate tenant/security boundary. Sidecars share the app's network namespace and resources, and app settings can expose shared secrets. Use only trusted images. Two processes cannot bind the same address/port, and the main app should handle a helper that is still starting or has failed.

<mark class="study-highlight">If the helper needs to scale or be deployed independently, or must not share the main app's configuration/security exposure, a separate service is a more appropriate boundary.</mark> Do not size the plan for Python alone when a model helper also needs substantial memory. Local helper connectivity proves nothing about the app's outbound route to PostgreSQL or ACR.

**Authentication has several targets.** Registry authentication lets the platform fetch an image. Inbound application authentication identifies the person/client calling the API. A managed identity used by Python or a Key Vault reference accesses a dependency. Success at one boundary does not grant the others. <mark class="study-highlight">Also distinguish incoming private access from **VNet integration**, which supplies an outbound path to resources in a virtual network; integrating outbound networking is not, by itself, a rule that makes the public site private.</mark>

Do not treat a container's writable local filesystem as durable shared application storage. A file written to one instance's temporary disk can disappear when that instance is replaced; another instance is not guaranteed to see it.

**Persistent** means data survives the relevant app restarts or instance replacement. **Shared** means multiple instances can access the same backing storage. A **mount** makes external storage appear at a directory inside the container; writing to that directory writes to the attached storage, not merely to the container's temporary disk.

!!! warning
    The table below describes classic custom containers, not sidecar-enabled apps. Microsoft's [sidecar storage guidance](https://learn.microsoft.com/en-us/azure/app-service/configure-sidecar#add-volume-mounts) says the default `/home` volume is mounted to all containers unless disabled. Its additional sidecar volume mounts share **non-persistent** files between containers. Sharing files between containers is not, by itself, evidence that those files survive replacement.

| Location in a classic Linux custom container | Suitable use | Important boundary |
|---|---|---|
| Ordinary local paths, such as `/tmp` | Temporary downloads and rebuildable working files | Do not depend on these files surviving or appearing on another instance |
| App Service's `/home` with persistent app storage enabled | Files that should survive restarts and be shared across the app's instances | Classic Linux custom containers disable this storage by default; enabling it consumes plan storage quota |
| A configured Azure Storage mount, such as an Azure Files share mounted at `/data` | Explicitly managed shared files | The mount needs its own correct access/network configuration; a directory named `/data` alone is not a mount |
| A database or object store accessed through its API | Application records or uploaded documents | Use the store's authorization and concurrency model; a shared directory is not a database transaction |

<details>
<summary>Try persistence safely in the classic Linux custom-container lab</summary>

Use only L3's existing disposable **classic Linux custom-container app**. You need a healthy running container, permission to access its SCM/Kudu endpoint, and network access to that endpoint. The L2/L3 Python image supplies Python and a shell. Replace `STUDY_RG` and `STUDY_APP` with your resource group and app. First enable the documented storage setting:

```bash
az webapp config appsettings set --resource-group STUDY_RG --name STUDY_APP --settings WEBSITES_ENABLE_APP_SERVICE_STORAGE=true
```

```powershell
az webapp config appsettings set --resource-group STUDY_RG --name STUDY_APP --settings WEBSITES_ENABLE_APP_SERVICE_STORAGE=true
```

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

**Read exactly what the command changes:** it writes an app setting on the named existing app. It does not rebuild the image, create a database, or make every directory persistent. Configuration changes can restart the app, so allow it to become healthy before testing. First confirm the setting was applied; then test a file under the intended mounted path. If it disappears, inspect the effective model, setting, path, and backing mount rather than concluding that all App Service storage is temporary.

Keep application binaries in the image rather than relying on files baked into a mount point: mounted contents can hide image contents at that path. Do not write real secrets or personal files for this exercise. Shared storage also does not prevent two processes from overwriting each other's files.

This example is for the classic Linux custom-container path, not the sidecar configuration model. Windows containers use `C:\home` and different defaults. Check [C-APP](https://learn.microsoft.com/en-us/azure/app-service/configure-custom-container) and [C-SIDECAR](https://learn.microsoft.com/en-us/azure/app-service/configure-sidecar) for your selected model; identify the actual backing store rather than memorizing one directory name for every host.

</details>

If startup fails, inspect platform/container logs, image-pull errors, startup command, missing settings, listening port, and startup time. For example, an image-pull denial occurs before Python starts; a missing required environment variable can stop Python after the pull succeeds. A healthy process listening on the wrong port can still be unreachable. Increasing a timeout will not fix a wrong port.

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

![Container Apps hierarchy: an environment contains apps; each app has revisions with replicas, and a revision's scale rule adjusts its replica count.](assets/diagrams/notes-aca-concepts.svg)

<mark class="study-highlight">Container Apps provides managed container execution and scaling without exposing a full cluster administration model.</mark> An **environment** groups apps with shared infrastructure/networking characteristics. For example, the document API and a background document-processing worker can be separate apps in one environment. You configure their containers and scale rules without administering the machines as a Kubernetes cluster.

**Use the hierarchy to ask the right question:** environment is the shared hosting/networking context; app is the deployable service; revision is one version of that app's template; replica is one running copy of that revision. One environment can contain an API app and a worker app. The API can have two active revisions during a canary, each with its own replicas. A replica is not a customer, a release, or a separately configured environment.

Separate environment networking from app **ingress**, the route by which incoming requests reach it. An environment can have its own virtual network/access configuration; an app can use external/internal ingress or no ingress. The API may need an incoming HTTP route, while a worker that only reads a queue does not need a public HTTP endpoint. Both still need outbound access to their dependencies. Correct access roles cannot repair a private DNS name resolving incorrectly or a blocked outbound path. Do not turn on public access before establishing which layer is failing.

**Walk an HTTP call:** the caller reaches the environment's allowed ingress path and the app hostname; app routing chooses an eligible revision according to its traffic configuration; traffic reaches a ready replica at the configured target port; Python handles the request and opens any required outbound dependency connection. External ingress is still constrained by environment networking, and ingress alone is not user authentication. For a queue worker, the work arrives through the worker's outbound receive operation instead; enabling HTTP ingress is unnecessary just to let it read a queue.

A **revision** saves a version of the container image and other versioned settings. That saved template is **immutable**: a change to it creates a new revision instead of editing the old one. A **replica** is a running instance of a revision. For example, revision `r2` can run three replicas of the same image to handle more work. Creating more replicas changes capacity, not the application version.

Settings have two scopes. **Revision-scoped** settings belong to a saved version: changing them creates a new revision. **Application-scoped** settings belong to the app across revisions: changing them does not by itself create a new revision.

| Setting | Resource-template location | Effect of a change |
|---|---|---|
| Container image, environment variables, CPU/memory, scale rules | `properties.template` | Creates a new revision with those settings |
| Ingress, traffic weights, revision mode, registry credentials | `properties.configuration` | Updates application-wide configuration without creating a revision |
| Secret definitions/values | `properties.configuration.secrets` | Does not create a revision; restart an existing revision that must load the changed secret |

The environment-variable **reference** to a secret belongs to the revision's container template; the named secret's **value** belongs to application configuration. This distinction explains why changing an image creates a new version while rotating the referenced secret value does not.

**Read the deployment template from outside inward.** In the YAML taught in [W2](03-lab-workbook.md#w2-read-an-actual-container-apps-event-scale-configuration) and the official deployment module, `properties.configuration` describes app-wide access/registry/secret behavior. `properties.template.containers` describes what each replica runs: image, CPU/memory, and environment values or `secretRef` names. `properties.template.scale` describes how many replicas that revision may need. Indentation determines which object owns a setting; placing a field under a plausible-looking but wrong parent does not configure the intended behavior. Inspect the applied resource, new revision, and running logs, not just whether a YAML file looks readable.

An environment variable such as a database host is a string passed into the new process. A secret reference resolves a named secret into that variable; it does not give the process permission to the database or ensure the name resolves. Similarly, declaring a private registry is not the same as granting its pulling identity access. These distinctions connect template review to the failure layers in 2.5.

<details>
<summary>Example: distinguish a release, a traffic change, and a secret update</summary>

Start with healthy revision `r1`, running image `v1`. Change the image to `v2`: the platform creates revision `r2`. In multiple-revision mode, changing HTTP traffic from 100% `r1` to 90% `r1` / 10% `r2` changes application configuration; it does not create `r3`.

Now update the named secret `db-password`. That changes the application-level secret, not the immutable revision template. Existing processes do not automatically reread an environment variable. Restart the affected revisions, or deploy a suitable new revision, following the selected secret mechanism's behavior. Changing the environment-variable reference itself is a template change and creates a revision.

**Common mistake:** moving traffic back to `r1` restores its image/template, not yesterday's application-wide secret value. A rollback needs compatible database and secret/configuration changes too. [W2](03-lab-workbook.md#w2-read-an-actual-container-apps-event-scale-configuration) provides the full YAML nesting for this distinction.

</details>

In single-revision mode, the platform manages the active revision transition. Multiple-revision mode enables HTTP traffic splitting and **canary** releases: send a small share of requests to the new revision, check its behavior, then increase that share. Keep an older healthy revision available when planning a rollback. <mark class="study-highlight">Sending traffic back does not undo a database schema change or another external effect performed by the newer code.</mark>

**Active does not always mean running replicas.** An active revision can be scaled to zero and await a supported activation signal; an inactive revision is not simply an idle copy ready to receive ordinary traffic. Restarting a revision replaces its running processes without selecting a new image/template. Scaling to zero retains the active revision and its rules; deactivating a revision changes which version can participate. Verify image, active status, readiness, replica count, and traffic assignment separately before calling a release complete.

**Kubernetes Event-driven Autoscaling (KEDA)** supplies event-driven scaling capabilities used by Container Apps. Container Apps scale rules can respond to HTTP concurrency or supported event sources such as Service Bus queue length. A **scaler** observes a signal and helps determine the number of replicas. For a queue worker, a growing backlog signals more pending work; adding replicas can let more workers process it.

A useful queue-backed scale rule must identify the queue and namespace, supply supported authentication, and specify a threshold plus minimum/maximum replicas. The threshold is the configured work target, not a promise that every message will finish within a particular time. Measure worker duration and downstream capacity as well.

**Reason through a scale decision:** suppose a queue has 60 waiting documents and the target is about 10 messages per replica, with maximum four replicas. A simple backlog/target estimate suggests six, but the configured maximum bounds the desired scale to four. This is a planning model, not an exact instantaneous count: polling, activation, cooldown, processing rate, and platform transitions affect what you observe. A queue target is not a worker batch-size instruction. HTTP concurrency likewise counts work in progress, not the number of registered users or total requests per day.

<mark class="study-highlight">Scaling a worker and authorizing the worker to receive messages are separate concerns.</mark> Even a scaler that can read queue metrics does not prove that the application has the permissions it needs.

Scale-to-zero requires a rule that can reactivate the app from an external signal. CPU/memory alone are not suitable for waking a completely stopped workload. The current scaling guidance calls for single-revision mode with non-HTTP event scale rules; use multiple-revision traffic splitting for a separate HTTP canary exercise.

<mark class="study-highlight">Set maximum replicas to protect downstream systems, not just to maximize throughput.</mark> More consumers can overwhelm a database or exhaust its connection limit. Minimum one replica can reduce cold-start exposure but adds idle cost.

**Relate Python concurrency to replica count:** if each worker process can open a connection pool of 10 database connections, four replicas can collectively attempt roughly 40 connections before accounting for other processes/apps. Increasing replicas is not a substitute for bounded concurrency, sensible connection reuse, and retry handling. Queue processing also needs duplicate-safe behavior: a restarted worker may see a delivery again. Keep durable progress/results outside the replica so replacement does not erase the only evidence of completed work.

[W2](03-lab-workbook.md#w2-read-an-actual-container-apps-event-scale-configuration) shows the actual `configuration`/`template` nesting, a Service Bus scaler's queue metadata, and the difference between scaler identity and the worker's SDK access.

**Dynamic sessions: a related official course topic, not an extra asserted blueprint objective.** The [official dynamic sessions module](https://learn.microsoft.com/en-us/training/modules/dynamic-sessions-azure-container-apps/) teaches a different execution need: running generated or user-supplied code without putting it inside the trusted API process. A normal app replica serves the application; it is not automatically a separate sandbox for each user. A **session pool** manages ready isolated execution environments and capacity. A **session** is one allocated temporary execution environment, using Hyper-V isolation from other sessions and the host. Do not confuse this explicitly stronger session boundary with the general Linux shared-kernel explanation above.

**Choose the pool type by runtime ownership.** A built-in code-interpreter pool supplies a managed runtime and execution/file APIs; you need not build the interpreter image. A custom-container pool runs your supplied image when a proprietary converter or native dependency is required. The latter requires a working target listener and suitable startup/health configuration. Pool capacity bounds concurrent sessions; ready custom-container instances can reduce allocation latency but retain compute. Neither pool type makes an uploaded result durable or makes arbitrary generated code appropriate to execute.

**Follow one authorized conversation end to end:**

1. The user signs into the document portal. The backend checks the user may analyze that tenant's document, then loads only the authorized input.
2. The backend creates an unpredictable, server-controlled session identifier and stores its association with that user/conversation. The user must not be allowed to submit another conversation's identifier.
3. The backend obtains a Microsoft Entra bearer token for audience `https://dynamicsessions.io`; Azure Identity uses scope `https://dynamicsessions.io/.default` when requesting it. Its identity needs the **Azure ContainerApps Session Executor** role scoped to the intended pool. This is pool API access, not an ACR pull role.
4. It calls the pool management endpoint with the `identifier` query parameter. A new identifier causes allocation; an existing live identifier routes back to the same session. For the built-in interpreter, upload the required file, request execution, inspect the returned execution result, and download the output using the documented API.
5. After policy checks, persist the accepted result in the application's durable store and associate it with the tenant's document row. Return the result through the authorized API, not by exposing pool credentials.

**The identifier is routing state, not authentication.** Reuse it for related operations that need the same temporary files and interpreter variables, but do not share it between unrelated tenants. A valid pool token can address sessions within its authorized pool, so your backend's user-to-session mapping is part of tenant isolation. The sandbox protects other sessions; it does not stop code within one session from reading that session's own files/environment. Do not upload the API's secrets into it. Default-denied outbound networking limits exposure; enable egress only for a justified dependency and remember that this is a pool-level choice.

**Lifecycle changes the application contract.** Under the timed lifecycle, requests refresh the session's idle cooldown; after sufficient inactivity it is destroyed with its temporary files/state. A later call with the same identifier may allocate a fresh empty environment, not restore the old files. Re-upload durable inputs and initialize state as required. Explicitly delete a supported interpreter session when the workflow ends, after in-flight work is finished; record whether cleanup succeeded. A longer cooldown trades more retained state/capacity for conversational convenience and is not durable retention.

**Separate three failure types.** A pool API 401/403 calls for token audience/expiry, caller identity, executor role, and pool-scope evidence. A successful HTTP exchange containing a Python exception calls for examining the execution result/code/input: the transport worked even though the submitted program failed. A timeout does not prove execution stopped, and a missing temporary file may indicate session expiry rather than a broken upload API. Use bounded retries only when repetition is safe; avoid rerunning a side-effecting operation simply because its response was lost. Keep raw tokens, sensitive code, documents, and session identifiers out of exposed logs.

**Checkpoint — version, capacity, or routing?** Start with revision `r1`. You change its image, the scaler later adds replicas of the resulting revision, then you change HTTP traffic weights. Which operations create a new revision, and why? Choose the explanation that fits the configuration scopes:

- **A.** All three create revisions because each changes the running service.
- **B.** The image change and replica-count change create revisions; traffic weights do not.
- **C.** The image change creates a revision; automatic replica scaling and traffic-weight changes do not.

<details>
<summary>Answer and reasoning</summary>

**C.** Changing the image changes the saved template and creates `r2`. Scaling the replicas of `r2` changes running capacity, not its template; traffic weights are application-scoped. A treats every runtime change as a release. B confuses the scaler changing the current count with editing the revision-scoped scale configuration: changing a scale rule does create a revision.

**Transfer:** a dynamic-session follow-up cannot find yesterday's file although the API revision is unchanged. The session has its own temporary lifecycle, independent of the API release. Recover from durable input and reinitialize the session as needed; rolling back the API image does not restore expired session files.

</details>

**Official teaching and practice:** [environments and networking](https://learn.microsoft.com/en-us/training/modules/deploy-containers-azure-container-apps/2-container-apps-environments), [deployment template walkthrough](https://learn.microsoft.com/en-us/training/modules/deploy-containers-azure-container-apps/3-deploy-container-app), [revision lifecycle](https://learn.microsoft.com/en-us/training/modules/manage-containers-azure-container-apps/3-app-lifecycle-management), and [KEDA rules](https://learn.microsoft.com/en-us/training/modules/scale-containers-azure-container-apps/3-event-driven-scaling-keda) are retained in the [local deployment](assets/official-learn/deploy-containers-azure-container-apps.html), [management](assets/official-learn/manage-containers-azure-container-apps.html), and [scaling](assets/official-learn/scale-containers-azure-container-apps.html) modules. The [local deployment lab](assets/official-learn/lab-deploy-containers-azure-container-apps.html) and [scaling lab](assets/official-learn/lab-scale-containers-azure-container-apps.html) supply runnable course practice.

**Dynamic-session grounding:** [choose a pool](https://learn.microsoft.com/en-us/training/modules/dynamic-sessions-azure-container-apps/2-choose-dynamic-session-pool), [secure configuration](https://learn.microsoft.com/en-us/training/modules/dynamic-sessions-azure-container-apps/3-configure-secure-session-pool), [execute code and exchange files](https://learn.microsoft.com/en-us/training/modules/dynamic-sessions-azure-container-apps/4-execute-code-exchange-files), and [lifecycle/failures](https://learn.microsoft.com/en-us/training/modules/dynamic-sessions-azure-container-apps/5-manage-lifecycle-failures) are retained in the [local official module](assets/official-learn/dynamic-sessions-azure-container-apps.html) with the [local lab](assets/official-learn/lab-dynamic-sessions-azure-container-apps.html). Current product checks: [revisions](https://learn.microsoft.com/en-us/azure/container-apps/revisions), [scaling](https://learn.microsoft.com/en-us/azure/container-apps/scale-app), [session isolation/types](https://learn.microsoft.com/en-us/azure/container-apps/sessions), and [session API, authentication, and lifecycle](https://learn.microsoft.com/en-us/azure/container-apps/sessions-usage). Limits, region availability, API versions, and billing are deliberately not fixed from an older course example.

**References:** [C-REV](https://learn.microsoft.com/en-us/azure/container-apps/revisions), [C-SCALE](https://learn.microsoft.com/en-us/azure/container-apps/scale-app), [C-TROUBLE](https://learn.microsoft.com/en-us/azure/container-apps/troubleshooting).

### 2.4 AKS manifests and application management - C6

![Probe comparison: startup allows initialization; readiness controls traffic eligibility; liveness can restart an unhealthy container.](assets/diagrams/aks-probes.svg)

![AKS request path: client through optional ingress and a Service to the application pod.](assets/diagrams/aks-routing.svg)

<mark class="study-highlight">Choose AKS when the scenario requires Kubernetes APIs, custom controllers, or cluster-level control.</mark> That control comes with operational responsibilities beyond Container Apps.

**Build the mental model:** Azure Kubernetes Service (**AKS**) hosts a Kubernetes **cluster**, a group of machines called **nodes** that run workloads. Kubernetes takes a description of the desired state and works to maintain it. A **manifest** is that description, usually written in YAML. A **controller** watches resources and acts when actual state differs from desired state; a Deployment's controller can replace a failed pod.

**Desired state is a continuing instruction, not a one-time script.** If the Deployment says two replicas and one pod disappears, Kubernetes attempts to restore two. Deleting that pod does not tell the Deployment to stop wanting it. If the cluster cannot pull the image or schedule the replacement, the desired state still exists, but actual state has not converged. The difference is visible in Deployment status and pod events. <mark class="study-highlight">Applying YAML successfully means the API accepted a resource definition; it does not prove the application is healthy.</mark>

For the document API, you describe the image and desired number of replicas rather than manually starting a container on each node. A **pod** groups one or more containers that run together. Pods can be replaced, so callers should not depend on one pod's address. The resources below describe the application and give it a stable access path:

| Resource | Purpose | Common mistake |
|---|---|---|
| Deployment | Desired replicas and rolling updates for pods | Selector does not match pod-template labels |
| Pod | Unit of scheduled containers | Treating a pod IP or local file as permanent |
| Service | Stable access to selected pods | Selector or `targetPort` is wrong |
| ConfigMap | Nonsecret application configuration | Putting secrets in it |
| Secret | Kubernetes secret object | Assuming base64 encoding alone is encryption/security |
| Namespace | Logical scope for resources | Diagnosing the wrong namespace |

**Two more objects complete the route and storage story:** an **Ingress** declares HTTP/HTTPS host/path routing implemented by an ingress controller. A **PersistentVolumeClaim (PVC)** requests storage with particular capacity/access characteristics; it is not itself the stored file. A **PersistentVolume (PV)** represents backing storage, and a **StorageClass** describes how storage can be provisioned. The pod mounts the claim so a replacement can use the appropriate external volume, subject to that storage's access and placement rules.

**Read the official Deployment manifest field by field.** `apiVersion` selects the Kubernetes API schema; `kind: Deployment` selects the resource type. `metadata.name` and its namespace identify the object. `spec.replicas` is the desired pod count. `spec.selector.matchLabels` identifies the pods managed by the Deployment, while `spec.template.metadata.labels` labels the pods it creates; those values must agree. `spec.template.spec.containers` supplies the image, command/configuration, resources, and probes for each container. Changing the pod template initiates a rollout, rather than editing the image inside an existing pod.

The container's `containerPort` documents the intended listener for the workload; it does not launch Python, open a public port, or override the application's actual binding. A successful rollout needs the image to exist, the pull identity to be authorized, enough schedulable capacity, valid configuration, and passing health checks. Inspect the resulting resources after applying the lab manifest instead of assuming that syntactically valid YAML guarantees those conditions.

**Connect the resources:** a Deployment's pod template attaches **labels**, key/value markers such as `app: study-api`. A Service's **selector** matches those labels to find the intended pods. Its `port` is the port callers use; `targetPort` is the destination port in the pod. For example, a Service can accept port 80 and forward to an API listening on 8000. Mismatched labels can leave it with no selected endpoints even while pods are running.

**Choose the exposure deliberately:** a `ClusterIP` Service provides an internal cluster address; a `LoadBalancer` Service requests external load-balancer integration according to its configuration. An Ingress can share an HTTP entry point across routing rules, normally with internal Services as its backends. These are not interchangeable names for the same object. A stable Service lets clients avoid tracking replacement pod IPs; ready endpoint records connect that stable name to the current eligible pods.

**Ingress** defines incoming HTTP/HTTPS routing, such as sending `/documents` on your hostname to the API's Service. An **ingress controller** implements those rules; creating an Ingress object alone does not provide that running controller or make every Service public. The path is client -> controller/routing -> Service -> ready pod -> listening process. This explains why checking only a pod's status cannot prove that the public route works.

**Follow one document request:** DNS directs the portal's API hostname to the ingress entry address. TLS and the controller's host/path rule admit the request and select the `study-api` Service. The Service's selector and ready EndpointSlice entries identify eligible pods, and port routing reaches Python on 8000. Python validates the caller, derives the tenant, runs the bound SQL query, and formats the result. The database call has a separate outbound DNS/network/authentication path. An ingress-generated 404 before Python logs the request is a different failure from Python returning an authorized "document not found" result.

**Requests** tell the scheduler how much CPU/memory a container asks to reserve for placement; **limits** constrain runtime resource usage. A pod can remain Pending if no eligible node has enough available capacity for its requests. Requests that are too low can instead cause too much work to be packed together. Exceeding a memory limit can result in an **out-of-memory (OOM)** kill. Reaching a CPU limit may slow the process through throttling rather than terminate it.

A **probe** is a configured health check. <mark class="study-highlight">A readiness probe controls eligibility to receive traffic: an API still loading its required state should not receive requests yet.</mark> A liveness probe can restart a stuck container. A startup probe allows slow initialization before liveness/readiness checks take over. Choose a check that answers the intended question; restarting every replica because a shared database is briefly unavailable can make an outage worse. A pod being Running does not mean it is Ready or reachable.

A ConfigMap supplies nonsecret settings; a Secret carries sensitive configuration through the supported Kubernetes mechanism. <mark class="study-highlight">Base64 is reversible encoding, not encryption.</mark> Apply appropriate access control and secret-protection configuration rather than assuming the object name makes its contents safe. A Namespace groups resources within the cluster, so include the intended namespace when inspecting or changing them.

**How configuration reaches Python:** the pod template can populate environment variables with `configMapKeyRef` or `secretKeyRef`, or mount configuration as files. The name and key must exist in the intended namespace, or startup may fail before the program runs. Python reads environment values from its process; changing the underlying object does not rewrite an already-running process's environment. Plan a rollout/restart when those values must refresh. File mounts have their own update behavior, and the application still has to reload changed content. Do not assume every configuration delivery method refreshes identically.

**How a PVC reaches the filesystem:** the pod declares a volume using `persistentVolumeClaim.claimName`; the container's `volumeMounts` maps that named volume to a path such as `/data`. The official storage example connects all three names: claim, pod volume, and mount. A Pending claim can leave the pod waiting because no compatible volume/provisioning path exists. Inspect claim events, StorageClass, requested size/access mode, and any zone/attachment constraints. A local directory with the same path does not satisfy a claim.

Use the storage access mode that matches the workload. `ReadWriteOnce` ordinarily means read-write attachment by one node, not a general guarantee of one writer process. Shared access across nodes needs a supporting storage option/access mode, such as an appropriate Azure Files configuration; a typical Azure Disk example should not be assumed to provide that. Persistence across pod replacement is also not a backup or a guarantee of retention after PVC deletion: reclaim policy and cleanup decisions matter. Two replicas writing the same file still need concurrency control, even on genuinely shared storage.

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

![Connectivity ladder: trace DNS and routing, TCP and TLS, ingress and Service routing, then application and dependency access.](assets/diagrams/container-connectivity.svg)

<mark class="study-highlight">Follow the request path rather than randomly restarting components</mark>:

**Client -> DNS -> network/TLS -> ingress -> service/routing -> ready endpoint -> container port -> process -> dependency.**

**Make the path testable:** DNS turns a hostname into an address. The network must allow the connection; TLS must establish a trusted protected connection where used. Routing must then reach a ready application endpoint. Finally, that application must be able to call its database or queue. A successful response from the API's own health route does not necessarily test its database permissions.

**Start by describing the failed observation precisely:** caller location, hostname/path, time, status/error, intended release, and whether all requests or only some fail. A request from a developer laptop and one from a private cluster may resolve the same hostname differently. A single healthy replica can hide another failing one, and a canary can make only a percentage of requests fail. Use safe correlation identifiers and revision/pod information to connect a client symptom to platform and Python logs without exposing tokens or document contents.

Read-only Kubernetes commands worth recognizing follow. Use an existing configured cluster context and the lab namespace; **context** selects which cluster/account `kubectl` addresses. `get` lists current state, `describe` includes detailed state and recent events, and `logs` reads container output. `--previous` asks for the previous container instance's logs, which can explain a crash that has already restarted. EndpointSlices show the endpoints available behind a Service.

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
kubectl describe pod YOUR_POD_NAME -n ai200-lab
kubectl logs YOUR_POD_NAME -n ai200-lab
kubectl logs YOUR_POD_NAME -n ai200-lab --previous
kubectl get events -n ai200-lab --sort-by=.metadata.creationTimestamp
kubectl get endpointslices -n ai200-lab
```

**Read the sequence rather than collecting logs blindly.** The first command compares Deployment desired/available replicas, pod readiness/restart counts, and Service exposure. A Deployment's existence alone is not success. Select one failing pod and use `describe` for scheduling, image-pull, volume, and probe events. Use current logs for the current process; if it has restarted, `--previous` may contain the traceback just lost from the current log. It can legitimately report no previous container when none is retained. For a multi-container pod, select the intended container with the command's `-c` option.

The sorted events give a recent timeline, not a permanent audit history; repeated retries can obscure the original failure. EndpointSlices answer which addresses/ports and readiness conditions are available behind a Service. Match their Service association and actual ready pod labels rather than counting every slice in the namespace. No ready endpoints localizes the problem before Python's request handler, but does not alone say whether the cause is selector mismatch, startup, or readiness. The next useful evidence distinguishes those alternatives.

| Symptom | First useful evidence |
|---|---|
| `ImagePullBackOff` | Pod events; image name/tag, permissions, registry connectivity |
| `CrashLoopBackOff` | Current/previous logs; startup/configuration/exit status |
| Pending | Scheduler events; capacity, requests, affinity, volumes |
| Running but no traffic | Readiness, Service selectors/endpoints, target port, ingress |
| Container Apps revision unhealthy | Revision system logs, console logs, probes, port |
| Slow requests after scale-out | Dependency latency, connection pool usage, throttling |

For example, `ImagePullBackOff` means Kubernetes is waiting before retrying an image pull: inspect events before changing Python code. A Service with no ready endpoints instead suggests label selection or readiness checks. Once traffic reaches the process, a database 403 points to a different boundary again.

**Use a ladder of evidence, not one universal fix:**

| Boundary | Observation that narrows it | Next action justified by that evidence |
|---|---|---|
| DNS | The name fails to resolve, or resolves to an unexpected public/private address from the actual caller | Check the hostname, resolver, private DNS links, and caller network; a role assignment cannot repair name resolution |
| Connection/TLS | Name resolves but connection times out/refuses, or certificate validation fails | Compare allowed routes/firewall/listener first; inspect certificate hostname/trust/expiry for TLS errors rather than disabling validation |
| HTTP entry | An ingress/proxy responds but the expected handler has no matching request log | Inspect hostname/path rules, main-container target port, controller/ingress logs, and revision traffic configuration |
| Ready endpoint | Service selects no eligible pod, or revision probes fail | Compare selectors, readiness, probe path/port, and startup time; correct the failing check or application rather than bypassing readiness |
| Process | Python logs a missing setting, import error, or handler exception | Correct image/runtime configuration or code and release it; a broader firewall will not fix a traceback |
| Dependency | API receives the request but its database/queue/storage call fails | Test that outbound hostname/path and identity; inspect provider errors, connection-pool exhaustion, and throttling |

<mark class="study-highlight">An HTTP 401 usually points toward authentication, a 403 toward an authorization/policy decision, and a proxy 502/503 toward backend/routing/availability problems, but codes are evidence, not proof of origin.</mark> Determine which component generated the response. A database may report authentication through its own protocol exception rather than HTTP; preserve the real provider error instead of forcing every dependency failure into an HTTP category.

**Work one incident through the ladder:** after a release, the public API returns 503. DNS resolves and TLS completes, so they are not the first suspects. The ingress/controller reports no ready upstream. The Service has no ready endpoints; pod labels match the selector, but readiness fails on port 8000. Python's startup log says the new server listens on 8080. Restore a consistent intended listener/target/probe configuration through a corrected template or a known-good release. Verify readiness, then endpoints, then the external request, and finally one authorized database-backed operation. Restarting everything or granting database Owner would not address the observed mismatch.

**Test from the right position.** A supported in-cluster request to the Service can separate Service/pod behavior from external ingress; <mark class="study-highlight">a short-lived `kubectl port-forward` to an existing pod can test that pod without proving the public ingress or normal Service path.</mark> These are diagnostic comparisons, not alternate production routes. Use tools already available in the lab/container and do not assume every minimal image includes a shell, `curl`, or DNS utilities. For App Service and Container Apps, use the corresponding platform/system and container console logs to distinguish pre-process image/startup failures from application logs.

**Close the evidence loop after a fix:** check the intended image/revision, healthy replicas, correct ready endpoints, external route, and a representative authenticated request with the right tenant result. <mark class="study-highlight">Recheck that unauthorized users still cannot read another tenant's document.</mark> If latency appeared only after scale-out, compare database connections/throttling before adding more replicas. "Health endpoint returns 200" proves only the dependencies that endpoint actually tests.

Replace `YOUR_POD_NAME` with the actual pod name in either shell. These commands inspect resources but may display sensitive application output, so handle captured logs safely.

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

![Parallel retrieval paths: ingestion stores scoped compatible embeddings; retrieval authorizes scope, embeds the query, and performs filtered search.](assets/diagrams/retrieval-lanes.svg)

![Synthetic 2D vector geometry: query is 1,0; A is 0.8,0.6; B is 0,1; C is -1,0. Their cosine distances are 0.2, 1, and 2, respectively.](assets/diagrams/vector-geometry.svg)

An **embedding** is a list of numbers produced by a model to represent an input, such as a paragraph or a question. That list is a **vector**; its **dimensions** are the number of entries. A model might produce hundreds or thousands of numbers for each input. The numbers are learned features, not a readable summary or a list of named facts.

**Follow a document-search example:** a user asks "How can I reset my password?" A relevant paragraph may say "Change a forgotten sign-in password" without using exactly the same words. An embedding model aims to give related meanings nearby positions in its **vector space**, the numerical space defined by that model. Search compares the question's vector with stored paragraph vectors to find useful candidates. Nearby means "similar according to this model and metric," not "proved correct" or "authorized for this user."

<mark class="study-highlight">A vector index accelerates finding neighbors; it does not create embeddings or generate an answer.</mark> Keep the jobs separate: the model creates the numbers, the database searches them, and an optional language model writes an answer from the retrieved text.

**A Python value is not a model call.** A list such as `[0.2, -0.1, 0.7]` illustrates the representation, but typing three numbers does not produce a meaningful embedding. In a real application, an embedding API accepts text and returns a numerical sequence. The application extracts that sequence from the response, checks its length against the chosen storage contract, and stores it with the original passage. A chat/completion deployment and an embedding deployment have different jobs; substituting the name of a chat model does not make it an embedding API. The three-dimensional literals later in this chapter teach database mechanics, not language understanding.

The ingestion pipeline is usually **parse -> chunk -> embed -> store text/vector/metadata**. The query pipeline is **authorize -> embed query -> retrieve filtered candidates -> assemble context -> optionally generate -> cite sources**.

**Read those pipelines as work:** during **ingestion**, extract text from a source document (**parse**), divide it into usable passages (**chunk**), and create an embedding for each passage. Store the original passage beside the vector and **metadata**, such as tenant, document ID, source location, and model version. During retrieval, establish what the caller may access, embed the question, and find matching passages within that allowed scope. **Context** is the selected text supplied to answer generation. Source metadata lets the application cite the original document; the vector alone cannot provide a reliable citation.

**Trace a complete retrieval.** Document `password-help`, source version 7, becomes passages `chunk-1` and `chunk-2`, each carrying `tenant-a`, source location, and the embedding contract. A signed-in caller asks a question. The API validates identity and determines allowed tenant/document scope on the server; it does not accept a replacement scope just because the JSON request contains one. It embeds the question with the compatible model, searches within that scope, and receives passage text, identifiers, and distances. It then supplies selected authorized passages to answer generation and uses their source locations for citations. If no suitable authorized passage remains, "not found in the available sources" is safer than silently searching another tenant.

**Chunking changes what a match means.** A passage containing only "follow these steps" may lose the section title that explains which password is being reset. A passage containing an entire manual may dilute the relevant instruction and waste the answer model's input budget. Preserve enough surrounding meaning, headings, and source metadata to make the retrieved text useful by itself. Evaluate chunk size and any overlap using actual questions. More overlap can preserve context but creates extra vectors, duplicate-looking results, embedding work, and storage.

Keep the embedding model/version, dimensions, preprocessing, and distance metric consistent. <mark class="study-highlight">Two vectors can have equal lengths yet come from incompatible embedding spaces.</mark> A model change generally requires a controlled re-embedding/index migration, not merely changing one environment variable.

For example, two different models can both output 1,536 numbers while assigning different meanings to those positions. Comparing them is like comparing coordinates from different maps without a conversion. **Preprocessing** means preparation such as text cleanup and chunking. Record the model and preparation choices so stored documents and new queries remain compatible.

**Make migration observable.** Build a new embedding generation beside the old one, track which source version each vector represents, test the new generation, and switch reads only when its required content is ready. Merely updating the dimension declaration can produce insertion errors; keeping the same dimensions while mixing models can be worse because the query succeeds but ranks meaningless comparisons. If a source passage changes while embeddings refresh asynchronously, keep its content/version and embedding/version relationship explicit rather than presenting an old vector as if it represented the new text.

| Metric | Interpretation | Watch out for |
|---|---|---|
| Cosine similarity | Directional similarity; larger is more similar | Distinguish similarity from cosine distance |
| Cosine distance | Commonly `1 - cosine similarity`; smaller is nearer | Do not sort descending when you want closest |
| L2/Euclidean distance | Geometric distance; smaller is nearer | Magnitude and normalization affect ranking |
| Inner product | Dot-product affinity under the model's conventions | Some databases expose negative inner product for ascending index order |

**Read the small diagram:** the synthetic query is `[1, 0]`. Vector A points mostly the same way, B points at a right angle, and C points the opposite way. Their cosine distances are 0.2, 1, and 2, so ascending distance puts A first. These two-dimensional numbers illustrate arithmetic only; real embedding coordinates do not usually correspond to visible concepts such as "password" and "billing." **Normalization** rescales a vector, commonly to length one; changing it can affect metrics that depend on vector magnitude.

**A score is not a probability.** <mark class="study-highlight">Cosine distance 0.2 does not mean an answer is "80% correct."</mark> It describes this comparison under this metric. Thresholds must be evaluated for the model, content, and questions being used; a threshold copied from another system is not a reliability guarantee. A nonzero vector is needed for a meaningful cosine comparison because a zero vector has no direction.

**Exact search** compares all relevant vectors to identify the nearest ones for the chosen metric. It gives a baseline for checking a faster method. **Approximate nearest-neighbor (ANN) search** avoids some comparisons and may miss some exact neighbors in exchange for less search work. **Quantization** stores numbers in a more compact, less precise form; that approximation can also change rankings. It is separate from the model creating the embedding.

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

![Cosmos DB hierarchy: account, database, container, item; a point read requires both item ID and partition key.](assets/diagrams/cosmos-model.svg)

Cosmos DB for NoSQL stores JSON-like **items**, rather than requiring every record to follow one relational table schema. An **account** holds service-level configuration; it contains **databases**; a database contains **containers**; a container holds items. Here, `chunks` is a data container, not a running Docker container.

A **partition key** tells Cosmos DB how to group and distribute items. With the path `/tenantId`, all items with the value `tenant-a` belong to the same **logical partition**. Cosmos DB places logical partitions on underlying physical partitions. Supplying the key helps route an operation to the relevant data instead of asking multiple partitions to search.

**Path, value, and ID are different.** `/tenantId` names where the key is found inside an item. `tenant-a` is one item's value at that path. `chunk-1` is the item's required string `id`. Another tenant can also have `chunk-1`, because the `(partition-key value, id)` pair identifies the item. Different item shapes are allowed, but your application still needs a reliable contract for fields it depends on: an absent or differently spelled tenant field cannot be wished into the intended routing value.

A **cross-partition query** needs work from multiple partitions, often because the required scope spans several key values. It can be necessary; it is not automatically a mistake. The important distinction is deliberate scope: do not fan out across every tenant when the authorized request needs only one.

<mark class="study-highlight">A point read identifies an item by both its ID and partition-key value</mark>; `id` alone is not a global lookup mechanism. To fetch chunk `chunk-1` for tenant A, supply both `chunk-1` and `tenant-a`. A query is different: it asks the service to evaluate conditions and may return several items.

**Choose the operation from what you know.** An API route with an authorized tenant and exact chunk ID can do a point read. A route asking "find all chunks belonging to document 17" needs a query unless the data model supplies another direct lookup. Even `SELECT ... WHERE c.id = @id` is still a query, not the SDK's point-read operation. A not-found response to a point read may mean the supplied ID/key pair does not exist; verify the partition value as well as the ID before concluding that data was deleted.

**Why key choice matters:** grouping by tenant makes many tenant-scoped reads straightforward, but one extremely busy tenant can concentrate demand in a **hot partition** while other partitions have spare capacity. Consider how both data size and requests spread over key values, including service limits on logical partitions. A partition boundary is not an authorization boundary: the application must still validate which tenant the caller may access.

Illustrative Python against an existing container partitioned by `/tenantId`. It needs `azure-cosmos`, `azure-identity`, `COSMOS_ENDPOINT`, network access, and an authorized Cosmos DB data-plane identity. The named database/container and item must already exist; obtaining their client objects does not create them.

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

**Purpose:** `read_item` fetches the known ID/key pair into `item`. In the query, `c` aliases an item and `SELECT c.id, c.text` is a **projection** choosing two fields. Binding `@tenant` supplies a value safely; the `WHERE` condition filters eligible items, while `partition_key` routes the request. Neither binding nor routing authorizes the caller: the application must establish tenant A's permitted scope.

**Expected result:** the loop consumes dictionaries and prints their synthetic IDs, not the point-read item or passage text. Zero IDs can be a valid empty result; check the tenant, selected resource, and item shape without removing the access filter. Iteration can fetch multiple pages, so measure the whole logical query's cost.

**Failure boundaries:** missing `COSMOS_ENDPOINT` raises `KeyError` locally; obtaining a credential does not prove Cosmos data-role access. Resource-client handles select existing resources rather than provisioning them. The `with` block manages this script's client lifetime; reuse an appropriately managed client in a long-running API. Do not dump production documents or credentials during diagnosis.

**Official course reading and exercise:** [explore the NoSQL model](https://learn.microsoft.com/en-us/training/modules/build-query-azure-cosmos-db/2-explore-cosmos-db-nosql), [use the SDK](https://learn.microsoft.com/en-us/training/modules/build-query-azure-cosmos-db/3-implement-cosmos-db-sdk), [query items](https://learn.microsoft.com/en-us/training/modules/build-query-azure-cosmos-db/4-query-cosmos-db-nosql), and [build a RAG document store](https://microsoftlearning.github.io/mslearn-azure-ai/instructions/cosmosdb/01-build-rag-document-store.html). The official document-store lab uses `/documentId`; this chapter uses `/tenantId` to illustrate tenant routing. Read the actual container definition before supplying a key—these are alternative teaching models, not interchangeable key paths.

#### RUs, indexing, and consistency

![Request-charge accounting: consume every page and sum its reported RU, including pages that contain no items but have a continuation token.](assets/diagrams/cosmos-ru.svg)

![Consistency comparison: strong, bounded staleness, session, consistent prefix, and eventual provide different read guarantees.](assets/diagrams/cosmos-consistency.svg)

A **request unit (RU)** measures normalized resource work needed for database operations, including CPU, memory, and I/O. It is not a count of returned documents: different reads, writes, and queries can consume different numbers of RUs. In a throughput-based configuration, **RU/s** is the rate of that work made available each second. Request charge is what an operation consumed; provisioned throughput is the available rate. Serverless capacity/billing has a different model, so do not equate every RU measurement with a configured RU/s allocation.

For example, a query that returns one matching chunk may still inspect many candidates and consume more work than a point read for a known chunk. If demand exceeds available throughput on the relevant partition, requests can be throttled with HTTP 429. Optimize the operation before buying more throughput:

1. Use a point read when ID and partition key are known.
2. Route a query to the relevant partition when appropriate.
3. Filter on indexed properties and project only needed fields.
4. Review indexing policy; indexing every large property increases write cost.
5. Inspect query metrics, RU charges, throttling, and hot partition behavior.
6. Increase throughput only when justified by the measured workload.

**Measure one whole request.** Suppose a synthetic search consumes three service responses charged 3.2, 2.4, and 0.8 RU. Its measured response-charge total is 6.4 RU, even if the middle page contains no items. An empty page can still carry a continuation token and is not proof that iteration is finished. Record charge through the supported SDK response hook/diagnostics while consuming the query; do not repeatedly sample only the client's last response and assume it is a running total. Compare the same data, parameters, consistency, and number of consumed pages before and after tuning. Also inspect throttling/retry diagnostics so user-visible time is not hidden behind a small-looking final response.

**Why indexing changes both sides of the bill.** An index is another maintained representation of stored fields. A write that changes indexed values must maintain it; a read can then avoid inspecting as much source data. Removing every index may reduce write work but force scans for real queries. Conversely, scalar-indexing every embedding element adds work without replacing the dedicated vector index. Keep filters and sort fields indexed for the operations you actually run, remove unnecessary paths carefully, and measure writes as well as reads. Smaller result projections reduce returned data, but do not by themselves prove that candidate-search work fell proportionally.

**Consistency answers "which version might I read?"** Cosmos DB keeps copies, called **replicas**, of data. After an update, read guarantees determine how a caller may observe those copies. Suppose the API saves a corrected paragraph, then immediately reads it back. Must that same user see the correction? Must every other reader also see it immediately? Those are different requirements.

The five levels are **strong, bounded staleness, session, consistent prefix, eventual**. **Read-your-writes** means your session can read a version at least as recent as its own completed write. Session consistency provides this and related session-scoped guarantees when the relevant session context/token is preserved; it is not globally strong consistency. A session token carries the context needed for that guarantee, not authorization to read the item. Strong/bounded-staleness reads can have higher RU costs than weaker levels. Choose a level that meets correctness requirements, not simply the cheapest one.

**Session context** is the consistency information carried between related database requests, not simply a user's signed-in browser session. The SDK manages session tokens for its client; an unrelated new client does not automatically inherit those tokens. If an API writes through one client and a later read goes through another process, preserve the required supported session context rather than assuming "same user" supplies it.

**Linearizability**, the term used for strong consistency below, means operations behave as though they occurred in one sequence respecting real-time completion within the guarantee's scope. A read after a completed write sees that write or a later one. This is stronger than "copies eventually agree," but it does not turn a multi-step application workflow into a transaction.

| Level | Requirement it addresses | What not to assume |
|---|---|---|
| Strong | Read the latest committed version under the service's linearizability guarantee | It is not an unlimited, zero-latency guarantee across arbitrary application operations |
| Bounded staleness | Bound replication lag by configured versions/time under documented topology rules | Ordered but indefinitely stale reads are not sufficient |
| Session | Session-scoped read-your-writes and related guarantees with the relevant session context | Another independent client automatically has your latest session token |
| Consistent prefix | Reads observe an ordered prefix of writes | A configured maximum age or latest-write guarantee |
| Eventual | Replicas converge when there are no new writes | An immediate bound on staleness or read-your-writes |

For writes A -> B -> C, seeing A -> B while temporarily missing C illustrates an ordered prefix; seeing C before its preceding sequence is not that guarantee. <mark class="study-highlight">Consistency does not create an atomic business transaction spanning unrelated partitions/services.</mark>

**Fresh source data does not mean a fresh search projection.** <mark class="study-highlight">Even a correctly consistent read of an updated source item cannot make an asynchronous embedding worker finish sooner.</mark> Investigate separately: was the source write committed, did the read preserve its required consistency context, has the derived embedding caught up, and is an old answer still cached? Changing account consistency cannot repair a worker backlog or stale Redis value.

**Account default versus a read override:** the traditional `ConsistencyLevel` override lets a read use a weaker level than the account default; it does not upgrade a weaker account to strong consistency. Do not assume the Python examples gain stronger guarantees merely by changing a request option.

!!! note
    Microsoft also documents a separate **Preview** feature, `ReadConsistencyStrategy`, for supported .NET and Java SDK versions in **Direct** connection mode. It can request stronger reads than the account default. This is not the traditional override and is not a Python feature to copy into [W3](03-lab-workbook.md#w3-cosmos-sdk-write-point-read-filtered-vector-query-and-ru-accounting). See [manage consistency levels](https://learn.microsoft.com/en-us/azure/cosmos-db/how-to-manage-consistency) for the SDK/version and mode requirements. Keep this qualification separate from the five consistency-level definitions.

**Indexes serve different questions:** a **scalar** index helps find ordinary property values, such as a tenant or status. A **composite** index combines multiple properties for supported filter/order patterns; ordering by several properties can require a matching one. A vector index supports similarity search. Creating one kind does not automatically satisfy a query needing another. Keep the specific filter and sort paths in view when changing indexing policy.

SDK queries are lazy and paged. Constructing an iterator is not the same as executing the full query. A page/continuation boundary is not necessarily a business batch boundary, and a final response's RU header is not automatically the sum of all requests. [W3](03-lab-workbook.md#w3-cosmos-sdk-write-point-read-filtered-vector-query-and-ru-accounting) demonstrates writes, parameterized vector retrieval, and per-response RU accumulation.

429s can indicate insufficient throughput or uneven partition pressure. Unlimited immediate retries worsen the problem. Honor SDK backoff and investigate request distribution.

**Official course reading:** [understand indexes](https://learn.microsoft.com/en-us/training/modules/optimize-query-performance-azure-cosmos-db/2-understand-indexes-cosmos-db), [reduce RU costs](https://learn.microsoft.com/en-us/training/modules/optimize-query-performance-azure-cosmos-db/5-reduce-ru-costs-strategic-indexing), and [choose consistency](https://learn.microsoft.com/en-us/training/modules/optimize-query-performance-azure-cosmos-db/6-choose-consistency-levels-performance).

#### Vector policy versus index policy

![Vector-policy comparison: the vector contract defines representation and similarity; the index policy defines the search structure.](assets/diagrams/vector-policy-index.svg)

<mark class="study-highlight">The vector embedding policy states vector path, type, dimension count, and distance function. The vector index policy states how that path is indexed.</mark> They must agree with the stored vectors.

The embedding policy is the **data contract**: "the `embedding` field contains three float32 numbers, compared using cosine distance." Here, `float32` means a four-byte floating-point representation. The index policy is the **search arrangement**: "build this kind of lookup structure for that field." Despite its name, the embedding policy does not call a model or fill the field for you. Your application must supply compatible vectors.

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

These are two separate container-creation arguments, not two complete deployment templates. The ordinary indexing policy excludes the individual embedding elements from scalar indexing and separately declares the vector index. This avoids treating every number as an ordinary searchable property; it does not discard the vector. Check current API/SDK requirements before changing an existing container.

**Read the policies together.** The item field is named `embedding`, so both policies point at `/embedding`; a field named `vector` would require corresponding path changes. The first object describes each stored vector's numerical contract. The second keeps general scalar indexing through `/*`, makes the more specific scalar-array exclusion, and adds a `flat` vector index on the field. Its `"indexingMode": "consistent"` describes index maintenance; it is not the account's strong/session/eventual read-consistency choice.

Query shape:

```sql
SELECT TOP 5 c.id, c.text, VectorDistance(c.embedding, @queryVector) AS score
FROM c
WHERE c.tenantId = @tenant
ORDER BY VectorDistance(c.embedding, @queryVector)
```

`@queryVector` supplies the question's embedding, while `@tenant` supplies the authorized tenant. `VectorDistance` calculates distance and `ORDER BY` puts nearer matches first; the alias `score` here names a distance, not a larger-is-better similarity. Pass both parameters through the SDK; pass the partition key when it matches the query scope. Keep `TOP N` bounded.

**Trace one returned row.** A result with `id = chunk-1`, passage text, and a cosine distance of 0.2 is a candidate from the permitted scope, not an answer already verified as true. Five is an upper bound; fewer rows may exist or qualify. Check source/model versions and relevance before treating the passage as useful grounding. A dimension/path mismatch suggests a data-contract problem; high RU despite correct answers suggests a plan/index/scope problem. These need different fixes.

Current documented index distinctions:

| Index | Characteristic | Current documented caution |
|---|---|---|
| `flat` | Exact brute-force over unquantized vectors | Up to 505 dimensions |
| `quantizedFlat` | Exhaustive search over compressed vectors | Quantization can change recall; up to 4096 dimensions |
| `diskANN` | Approximate nearest neighbors | Recall/latency/RU tradeoff; up to 4096 dimensions |

Current documentation says quantizedFlat/diskANN need at least 1,000 indexed vectors for quantization; smaller datasets fall back to a scan. A tiny teaching dataset is therefore not a useful performance benchmark. Verify live limits rather than treating this table as permanent.

**Full-text and hybrid search answer another retrieval need.** A question containing a rare error code or product identifier may need lexical evidence as well as semantic meaning. **Full-text search** analyzes text into searchable terms and can score term matches; it is not simply another name for a vector or a scalar equality index. **Hybrid search** combines lexical and vector rankings. The course's [metadata and hybrid retrieval unit](https://learn.microsoft.com/en-us/training/modules/implement-vector-search-azure-cosmos-db/4-combine-vector-metadata-filtering) and the [current hybrid-search article](https://learn.microsoft.com/en-us/azure/cosmos-db/gen-ai/hybrid-search) describe a full-text policy and index alongside the vector policy and index.

**Follow a hybrid request without confusing scores.** For "password reset error E123", generate the compatible query vector and supply suitable lexical search terms. Keep the authorized tenant condition. Cosmos DB supports `ORDER BY RANK RRF(...)` combining `VectorDistance(...)` and `FullTextScore(...)`: **reciprocal rank fusion (RRF)** merges positions in ranked results rather than pretending that a vector distance and a text score share one numerical scale. Optional weights change the influence of those ranking components. They do not make results more authorized, guarantee literal code equality, or turn the final rank into a probability. If exact identifier equality is required, model and filter that identifier explicitly.

**Keep old labs and current provisioning distinct.** The local Cosmos labs enable `EnableNoSQLVectorSearch`; the [current vector overview](https://learn.microsoft.com/en-us/azure/cosmos-db/vector-search) says vector search is enabled by default. This is a snapshot/version difference, not a reason to require an obsolete setup step in every new deployment. Policy-change guidance also differs between current vector and hybrid articles. Plan a controlled replacement/reindexing workflow for changed vector contracts, validate the API operation supported by the actual service, and do not assume any policy can be edited in place without rebuilding.

**Official exercise:** [build semantic search](https://microsoftlearning.github.io/mslearn-azure-ai/instructions/cosmosdb/02-build-semantic-search.html) connects ingestion, `VectorDistance`, and metadata filtering; [compare query performance](https://microsoftlearning.github.io/mslearn-azure-ai/instructions/cosmosdb/03-optimize-query-performance.html) compares index choices and RU measurements. Its results are workload evidence, not universal promises that one index is always best.

#### Change feed processing

![Change-feed replay window: a durable effect may commit before its checkpoint; a crash between them can repeat the effect.](assets/diagrams/changefeed-replay.svg)

The **change feed** lets a consumer read changes to items so other parts of the application can catch up. For example, changing a source paragraph can trigger a new embedding, an update to a search copy, or removal of a stale cached answer. A **projection** is a derived representation of source data, such as a search table containing selected fields.

The processor architecture is **monitored container + lease container + compute instances + change handler/delegate**. The monitored container holds the source items. Your handler is the code that processes changes; compute instances run it. The separate **lease container** records work ownership and **checkpoints**, saved progress positions. Leases let instances share partition-range work rather than each processing every change independently.

A **lease** is a renewable claim to a portion of that work. If an instance stops maintaining its ownership, the processor can assign the work to another instance. The checkpoint tells that successor where recorded progress reached; it does not prove that no earlier change will be delivered again. Ownership, saved progress, and duplicate-safe processing therefore have different jobs.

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

![PostgreSQL path: define constraints and vector types, connect securely, bind query values, then finish the transaction and return the connection.](assets/diagrams/postgres-contract.svg)

Use PostgreSQL when relational integrity, joins, transactions, and SQL access belong alongside the vectors. A useful chunk table contains a stable chunk ID, tenant/document ID, text, embedding, source metadata, timestamps, and an embedding model/version marker.

Here, **schema** means the tables, columns, types, and rules defining stored data. A stable chunk ID lets an update replace the intended passage rather than create an unrelated duplicate. Relational **integrity** means the database enforces declared rules, such as a chunk belonging to a valid parent document.

**Translate the relational words into records.** A **row** is one stored record; a **column** is one named, typed attribute shared by the table's rows. A `documents` row can describe one uploaded file, while many `chunks` rows describe its passages. A **primary key** identifies a row uniquely; a **foreign key** can require each chunk's parent document to exist. A **join** combines related rows, for example attaching the document title to matching chunks. For tenant-scoped relationships, design keys and joins so a chunk cannot accidentally refer to another tenant's document merely because both use the same local ID.

**Schema also has a PostgreSQL-specific meaning.** A database can contain named namespaces called schemas, such as `public`; each can contain tables and other objects. Thus "design the data schema" describes the structure and rules, while `public.ai200_chunks` identifies a table inside a namespace. Selecting a database or namespace does not create row-level tenant authorization; that still needs a deliberate application/database policy.

Use suitable column types and constraints. Store frequently filtered fields such as tenant ID as typed columns where appropriate; avoid placing everything in unindexed JSON. A **B-tree** is an ordered lookup structure commonly used for equality/range searches on ordinary values. It can help find a tenant's rows, while a vector index helps find nearby embeddings. They solve different access patterns.

**Flexible metadata does not require abandoning structure.** **JSONB** stores parsed JSON in a form PostgreSQL can query and index. It is useful for optional attributes such as source tags or model-specific annotations that vary between records. `metadata -> 'source'` returns a JSON value, whereas `metadata ->> 'source'` returns text. Store central invariants—tenant, stable identity, required relationships, useful typed dates—as proper columns when that suits their use. If a JSONB path is queried frequently, choose an appropriate expression/JSONB index from evidence rather than assuming JSON automatically makes every nested lookup fast.

**A transaction groups changes into one commit or rollback.** Suppose ingestion must insert a document and its chunks together. If chunk insertion fails, rolling back the database transaction avoids leaving half of that database update committed. `COMMIT` makes the transaction's changes durable under the database's configured guarantees; `ROLLBACK` cancels its uncommitted changes. <mark class="study-highlight">This does not make a remote embedding API or Redis write part of the same PostgreSQL transaction.</mark> Usually obtain slow external results before opening a short transaction, then verify the source version and save the related database changes together. Long open transactions hold resources and can impair other work.

In Python, `psycopg` is a PostgreSQL driver; the `pgvector` adapter can register vector serialization, translating between Python values and the database's vector type. Use bound parameters, TLS validation, and credentials supplied securely. If using Microsoft Entra tokens, connection establishment must handle token acquisition and expiry correctly; a token is temporary proof of identity, not a permanent password to bake into a connection string.

**Parameters carry values, not SQL syntax.** In psycopg, pass a query with `%s` placeholders and a separate sequence of values to `execute`; do not interpolate with f-strings or put quote marks around the placeholder. The driver handles the value representation, including dangerous-looking text as data. Table/column names are identifiers, not ordinary value parameters: use fixed approved names or the driver's identifier-composition API when genuinely needed. Parameter binding prevents values from becoming SQL instructions; it does not decide which tenant the caller is allowed to select.

**Separate connection failures by layer.** A timeout can mean an unreachable endpoint, firewall/private-network route, or exhausted connection capacity. Certificate verification failure is not repaired safely by disabling TLS checks. Authentication/role errors call for checking the identity and database permissions. Once SQL runs, a failed statement can leave the transaction needing rollback before reuse. Return clean connections to the pool; repeatedly retrying the same failed transaction without correcting its state does not repair it.

**Official course reading and exercise:** [connect securely](https://learn.microsoft.com/en-us/training/modules/build-query-azure-database-postgresql/3-connect-to-postgresql), [create schemas](https://learn.microsoft.com/en-us/training/modules/build-query-azure-database-postgresql/4-create-manage-schemas), [query relational and JSONB data](https://learn.microsoft.com/en-us/training/modules/build-query-azure-database-postgresql/5-query-data), [integrate Python clients](https://learn.microsoft.com/en-us/training/modules/build-query-azure-database-postgresql/6-integrate-sdks-apps), and [build an agent-tool backend](https://microsoftlearning.github.io/mslearn-azure-ai/instructions/azure-database-postgresql/01-build-agent-tool-backend.html). The backend lab persists conversations, messages, and task checkpoints: database work here is broader than vector search.

#### Extension and query syntax

![pgvector metric pairs: cosine uses vector_cosine_ops, L2 uses vector_l2_ops, and negative inner product uses vector_ip_ops with their matching operators.](assets/diagrams/pgvector-operators.svg)

An **extension** adds capabilities to PostgreSQL. pgvector adds vector types, distance operators, and supported vector indexes. In Azure PostgreSQL, **allowlist** the extension in server configuration first, meaning permit its use, and then run `CREATE EXTENSION vector` in each database that needs it. Permission to use an extension at server level does not automatically enable it in every database. The SQL extension name is **vector**, not `pgvector`.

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
```

`vector(3)` requires a three-element vector. The combined primary key makes `(tenant_id, chunk_id)` unique, so two tenants can each have a chunk named `chunk-1` without sharing a row. Its automatically created B-tree index begins with `tenant_id` and can support ordinary tenant filtering; it is distinct from the ANN vector index introduced below. This toy dimension count is not a production embedding recommendation.

**Read the declaration before inserting data.** `text` accepts textual values; `NOT NULL` rejects a missing SQL value, but does not by itself reject an empty string. The primary key enforces both uniqueness and non-null key fields. `IF NOT EXISTS` makes the extension statement tolerate an already-installed extension; it does not upgrade its version or make the later `CREATE TABLE` universally safe to rerun. Add another index only when measured access patterns justify its maintenance cost.

```sql
SELECT chunk_id, content, embedding <=> '[1,0,0]'::vector AS distance
FROM ai200_chunks
WHERE tenant_id = 'tenant-a'
ORDER BY embedding <=> '[1,0,0]'::vector
LIMIT 5;
```

Use parameter binding for tenant/vector values in application code. The literal above is for explaining SQL interactively.

**Read the search:** `<=>` calculates cosine distance from the stored embedding to the query vector. `AS distance` gives the returned column a readable name. The tenant condition restricts eligible rows, ascending `ORDER BY` puts the smallest distances first, and `LIMIT 5` requests at most five results. A matching vector index can change how the database finds candidates, not the need for the tenant condition.

**Work out an expected result.** With query `[1,0,0]`, a stored vector `[1,0,0]` has cosine distance 0, `[0,1,0]` has distance 1, and `[-1,0,0]` has distance 2. If all three belong to tenant A, that is their ascending order. If the distance-0 row belongs only to tenant B, it must not appear in A's result. `LIMIT 5` does not demand five rows when fewer qualify. Equal distances do not establish a stable order between tied rows, so do not infer a permanent pagination order from distance alone.

| Operator | Meaning | Matching common operator class |
|---|---|---|
| `<->` | L2 distance | `vector_l2_ops` |
| `<=>` | Cosine distance | `vector_cosine_ops` |
| `<#>` | Negative inner product | `vector_ip_ops` |

<mark class="study-highlight">An index with the wrong operator class does not automatically accelerate another distance metric.</mark> Keep the nearest-neighbor distance expression directly in ascending `ORDER BY` with `LIMIT` when expecting an index-compatible query.

An **operator class** tells the index how to compare values for a particular metric. Pair cosine queries (`<=>`) with `vector_cosine_ops`; do not assume any index on the embedding column can answer every distance order efficiently. The **query planner** chooses the access steps, so check the plan rather than inferring use from index existence.

**Why negative inner product looks unusual.** A dot product of 0.9 is a better maximum-inner-product match than 0.4. `<#>` exposes their negatives, -0.9 and -0.4, so ascending order still places the preferred match first. Do not negate it again inside the nearest-neighbor `ORDER BY` merely to make the displayed number familiar; that changes the expression the index must support. If an application displays a transformed similarity, distinguish its presentation from the index-compatible search order.

**Official course reading and exercise:** [store and query pgvector embeddings](https://learn.microsoft.com/en-us/training/modules/implement-vector-search-azure-database-postgresql/2-store-query-embeddings-pgvector), [fast vector similarity search](https://learn.microsoft.com/en-us/training/modules/implement-vector-search-azure-database-postgresql/3-perform-fast-vector-similarity-search), and [implement product vector search](https://microsoftlearning.github.io/mslearn-azure-ai/instructions/azure-database-postgresql/02-implement-vector-search.html). That lab uses 384-dimensional product vectors; our three-element SQL is only a smaller arithmetic illustration.

#### Index tradeoffs and filtered retrieval

![Search-structure comparison: exact evaluation, HNSW graph traversal, and IVFFlat list probing; schematic, not a measured performance comparison.](assets/diagrams/index-structures.svg)

As the dataset grows, comparing every embedding may become too much work. ANN indexes organize vectors so a query explores promising candidates first. The following statement builds one such structure; it does not generate embeddings or change the distance operator in your query.

```sql
CREATE INDEX ai200_chunks_embedding_hnsw
ON ai200_chunks USING hnsw (embedding vector_cosine_ops);
```

**Hierarchical Navigable Small World (HNSW)** connects vectors in a graph, a network of points and links. Search follows links toward nearby candidates instead of comparing every row. It generally has a strong speed/recall tradeoff but costs build time and memory. It does not need IVFFlat-style training data.

**IVFFlat** groups vectors into lists around representative centers. The "inverted file" organization narrows search to selected lists; "Flat" means vectors within those lists are compared without vector quantization. It is typically cheaper to build and lighter on memory, but needs representative data when its groups are built. If the dataset's distribution changes substantially, those groups may no longer fit it well.

**Search effort is a separate choice:** `hnsw.ef_search` controls the candidate search effort, while `ivfflat.probes` controls how many lists a query probes. Searching more broadly can improve recall but adds work/latency. For example, searching only one list may overlook a close vector just across a group boundary. Increase one relevant setting, compare against exact results, and measure. Settings and newer **iterative scans**, which can continue searching for more candidates, depend on installed extension versions.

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

A **vCore** is a unit of compute capacity. More CPU helps only if CPU is the relevant limit. The **working set** is the data/index portion the workload repeatedly needs; if it does not fit available memory, repeated storage reads may dominate. A **connection leak** means code fails to return or close connections, eventually exhausting the limit. These produce different symptoms and need different corrections.

PostgreSQL connection setup is not free. A function/worker fleet creating one new connection per operation can overwhelm the server. Use a bounded application pool and/or supported PgBouncer. Built-in PgBouncer is documented for General Purpose and Memory Optimized tiers; do not assume the cheapest Burstable option includes it.

**Check the actual pooling endpoint.** The [current Azure PgBouncer article](https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-pgbouncer) documents port 6432 and configuration through server parameters. Connecting to the same host on ordinary PostgreSQL port 5432 does not by itself send traffic through built-in PgBouncer. Inspect the resource's enabled setting, pooling mode, and prepared-statement configuration rather than inferring them from a tutorial's defaults.

An **application pool** lets code borrow and return a limited number of client connections instead of opening one for every request. **PgBouncer** sits between those clients and PostgreSQL and can reuse a smaller set of server connections. These are related but separate layers; keeping many client connections open does not necessarily mean PgBouncer keeps the same number of database sessions assigned.

**Follow one Python request through a pool.** A request waits for a slot within a bounded timeout, borrows a connection, executes a parameterized query in the driver's intended transaction scope, consumes its results, then commits or rolls back and returns the connection. A cursor is the handle for executing SQL and reading returned rows; closing a cursor is not the same as finishing its transaction. Context-manager behavior differs by object: a pool's connection context returns the connection, while a standalone connection's lifetime has its own rules. Know the actual driver's contract instead of assuming every `with` means the same cleanup.

**Bounded does not mean unlimited waiting.** When all pool slots are busy, additional requests queue or time out; increasing HTTP workers does not create database capacity. Keep transactions short, release connections before slow model calls where possible, and bound upstream concurrency. For Entra authentication, ensure newly opened physical connections can acquire fresh tokens; recreating the whole pool for each query defeats reuse, while storing one startup token forever can break later connection creation.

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

Test the actual driver/PgBouncer combination before deployment, including automatic statement preparation. Modern protocol-level support can be enabled in suitable configurations; neither "all prepared statements always work" nor "all prepared statements must always be disabled" is a safe universal rule. See [D-POOL](https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-pgbouncer) and [D-POOL-COMPAT](https://www.pgbouncer.org/features.html) for the version/configuration-specific feature matrix.

</details>

<mark class="study-highlight">Establish a total connection budget across replicas rather than sizing each pool independently.</mark>

For example, a 120-connection planning limit minus 24 reserved for other users leaves 96 for app pools. With at most 8 replicas, a pool of at most 12 connections per replica fits that simple budget: `8 * 12 + 24 = 120`. This is a planning ceiling, not a latency or throughput guarantee. **Headroom** is spare capacity kept for variation and administration; also account for deployment overlap, when old and new replicas may run together.

Estimate raw vector payload as `rows * dimensions * bytes_per_element`. One million 1,536-dimensional float32 vectors alone require 6,144,000,000 bytes, before rows, metadata, indexes, replicas, and headroom. It is a lower bound, not a recommended database memory/storage size. Higher dimensionality increases distance-computation and storage work; reduce it only with a model-supported, quality-validated strategy.

**Read the units in that estimate.** One float32 coordinate occupies 4 bytes, so one 1,536-coordinate vector contributes `1536 * 4 = 6144` raw bytes. A million contributes about 6.144 decimal GB, or 5.72 GiB. Neither number includes table/page overhead, text, graph links, extra copies, or free space for maintenance. Disk capacity and usable memory are also different budgets. A table can fit on disk while its actively searched index repeatedly misses memory cache.

**Memory settings are not one shared allowance.** `shared_buffers` caches database pages; `work_mem` can be used by individual sort/hash operations, with several operations and sessions active at once; `maintenance_work_mem` serves maintenance work such as applicable index builds. Setting every worker's memory allowance to the server's spare RAM can oversubscribe memory badly. Change settings from measured plans and concurrency, not a universal percentage copied out of a teaching example.

**Read replicas scale reads, not writes.** Here a replica means another **database server**, not one of the application replicas in the pool arithmetic above. PostgreSQL read replicas apply changes streamed asynchronously from the primary and handle read queries. Route writes to the primary. A new search sent immediately to a replica can miss a just-committed chunk because replication is behind; route a read requiring immediate primary visibility accordingly and monitor lag. Replicas may relieve read contention, but do not remove the primary's write bottleneck or automatically fix the plan of one slow query. Each has its own resource, connection, and cost budget.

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

![Cache-aside read paths: cache hits bypass the database; misses read the authoritative source.](assets/diagrams/cache-aside.svg)

#### Cache operations and correctness

![Cache race timeline: a reader fetches v1, a writer commits v2 and invalidates, then the reader repopulates stale v1.](assets/diagrams/cache-race.svg)

![Redis TTL comparison: minus two means missing, minus one means no expiry, and nonnegative values are remaining seconds.](assets/diagrams/redis-ttl.svg)

Redis stores values under **keys**, such as `ai200:tenant-a:document-17`. A string key holds one value; a **hash** holds several named fields under one key, similar to a small dictionary. Commands are the operations sent to Redis; a Python client exposes methods that send those commands.

**Why put a cache in front of a database?** Repeatedly reading the same document can be unnecessary work. A **cache** keeps a reusable copy so a later request may avoid the slower or more expensive source read. The **authoritative source** remains the record your application trusts as the truth; decide explicitly if Redis is a rebuildable copy or has a different responsibility. A fast answer is not useful if it belongs to another tenant or is too old for the operation.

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

**Time-to-live (TTL)** is how long a key may remain before expiry. `TTL` returns remaining seconds, **-1** for an existing key without expiry, and **-2** for a missing key. Overwriting a value with ordinary `SET` normally removes the old expiry unless a relevant option preserves/replaces it. `SET ... EX ...` assigns value and expiry **atomically**, in one operation without a failure gap between those two steps.

**Cache-aside:** read cache -> on miss read source -> populate with a suitable TTL. On a committed source update, invalidate or update the relevant cache entry according to the design. TTL limits staleness; it does not make cache/source updates atomic.

For example, the first authorized read of document 17 finds no cached value, fetches the database row, and stores a copy for 60 seconds. A second read can use that copy. If the source changes, **invalidation** removes the old cached entry so a later read fetches again. Even a short TTL permits stale reads before expiry; strict operations may need to bypass the cache. With concurrent fills, age also depends on which source version was fetched and when, as the race below shows.

Use namespaced keys such as tenant/document/version, not one global key for different users. Semantic-cache keys/search filters must account for tenant/access policy, model version, and relevant request settings. <mark class="study-highlight">Similar prompts are not necessarily authorized to share an answer.</mark>

**Trace both the cache and authority.** A cache hit for `tenant-a:document-17` avoids a source read only after the API establishes that this caller may access that document. On a miss, the API reads the authorized source, serializes the needed result, stores it with expiry, and returns it. If the source says "not found," decide whether a short-lived negative result is appropriate; do not confuse that with a Redis timeout. Permission-sensitive misses and answers must not be shared across users whose document scopes differ.

Use atomic expiry where appropriate, for example `SET key value EX seconds`, rather than a failure-prone gap between setting a value and attaching its expiry. A **cache stampede** happens when many requests miss together and all fetch from the source at once. TTL **jitter** adds small random differences to expiry times so many keys do not expire together; controlling concurrent fills addresses requests competing to refill the same key.

!!! important
    Invalidation has concurrency limits. A reader can fetch an old source value, a writer can commit and delete the cache key, then that reader can repopulate the old value. Deleting after commit alone does not prove linearizable freshness. Versioned keys/validated versions, coordinated writes, or bypassing the cache for strict reads are options depending on the requirement. [W5](03-lab-workbook.md#w5-reproduce-cache-invalidations-concurrency-trap-locally) demonstrates the race locally and explains the guarantees a proposed repair must have.

In that race, the source is correct and the delete succeeded, yet a later cache read can still return the old value. **Versioned keys** include a source version in the key; readers also need a trustworthy way to select the current version. Merely adding a timestamp to a key is not a complete freshness protocol. Match the strategy to whether brief stale reads are acceptable or reads must reflect completed writes.

**Why "TTL 60" is not "no data older than 60 seconds."** A delayed reader can fetch version 1, pause, and only later store version 1 with a fresh 60-second lifetime after version 2 already exists. <mark class="study-highlight">The TTL limits residence since that fill, not necessarily age since the source changed.</mark> If that distinction matters, validate source versions under an appropriate protocol or bypass the cache for the strict operation. A fill lock may reduce duplicate work but does not by itself make source/cache updates one atomic transaction.

Expiry is policy-based removal; **eviction** is removal under memory pressure according to the configured policy. Inspect memory/eviction evidence when cache misses suddenly rise. A cache miss is expected; a Redis connection failure should not silently be counted as a healthy hit/miss.

**Degrade deliberately on cache failure.** If Redis is only an optimization, a bounded fallback to the authoritative database may preserve service—but many simultaneous fallbacks can overload that database. Use short timeouts, limited concurrency, and separate hit/miss/error metrics. If Redis owns irreplaceable state instead, "just ignore the error" is not an acceptable fallback. Decide the role and recovery design before the incident.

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

**Read the Python connection as a contract.** The provider obtains credentials for the Redis resource scope; `ssl=True` requests TLS. `socket_connect_timeout` bounds connection establishment and `socket_timeout` bounds socket operations, not the entire application workflow including every retry. `decode_responses=True` converts text replies into Python strings, which is why the equality assertion compares two strings. `set(..., ex=60)` sends a value and expiry together. A successful assertion proves this demonstration round trip, not a durable write to the authoritative database or a freshness protocol. A long-running service should reuse an appropriately managed Redis client/pool instead of constructing one per key operation.

**Official course reading and exercise:** [client-library practices](https://learn.microsoft.com/en-us/training/modules/implement-data-operations-azure-managed-redis/3-client-libraries-best-practices), [data operations and expiry](https://learn.microsoft.com/en-us/training/modules/implement-data-operations-azure-managed-redis/4-implement-data-operations), and [practice hashes, TTL, and deletion](https://microsoftlearning.github.io/mslearn-azure-ai/instructions/azure-managed-redis/01-amr-data-operations.html).

**Redis also carries events in the official course.** The [event-messaging module](https://learn.microsoft.com/en-us/training/modules/implement-event-messaging-azure-managed-redis/) teaches two different communication patterns. This is course context, not a newly invented D11/D12 blueprint bullet. **Pub/Sub** broadcasts a message on a named channel to subscribers listening at that time. A disconnected subscriber misses it; it does not receive a backlog merely by reconnecting. Use this for a live status hint when the dashboard can reload authoritative state, not as the only record that a document still needs processing.

**Streams retain work that consumers can revisit.** `XADD` appends an entry with an entry ID and field/value data. A **consumer group** tracks one logical application's progress and distributes entries among its workers; another group can independently consume the same stream for another purpose. `XREADGROUP` delivers entries to workers and records outstanding work in the group's **pending entries list**. The worker performs the durable effect and then calls `XACK` for that entry. Acknowledgment records completion for the group; it does not itself delete the entry from the stream.

**Trace an acknowledgment failure.** Worker A reads an "embed document 17 version 9" entry. If it crashes before committing the projection, the entry remains pending. If it commits but crashes before `XACK`, the entry is also pending—but the effect already happened. A recovery worker must safely handle both cases, using the document/version identity to avoid duplicate or stale effects. Workers reading only new entries with `>` do not automatically recover another worker's old pending work. Use pending inspection such as `XPENDING` and a deliberate idle-entry reclaim path such as `XCLAIM` in the supported client/service. Choose the idle threshold carefully: claiming a legitimately slow worker's entry can cause concurrent processing.

**Retention and recovery are separate settings.** Streams support tracked retry/recovery, not automatic exactly-once business effects. <mark class="study-highlight">Keep retry/reclaim handling, idempotency, and exhausted-retry policy explicit.</mark> Trimming controls retained stream size; trimming unprocessed or pending history too early can remove payloads still needed for recovery. Redis data persistence, high availability, memory/eviction policy, and outage recovery determine what can survive service failures; a Stream command alone is not an unlimited durability promise. Monitor group lag, pending count/age, and repeated delivery alongside memory.

**Official course reading and lab boundary:** [Pub/Sub](https://learn.microsoft.com/en-us/training/modules/implement-event-messaging-azure-managed-redis/2-redis-pub-sub), [Streams and consumer groups](https://learn.microsoft.com/en-us/training/modules/implement-event-messaging-azure-managed-redis/3-redis-streams), and [broadcast versus coordinated delivery](https://learn.microsoft.com/en-us/training/modules/implement-event-messaging-azure-managed-redis/4-coordinate-multiple-subscribers). The [official messaging lab](https://microsoftlearning.github.io/mslearn-azure-ai/instructions/azure-managed-redis/02-amr-pub-sub.html) demonstrates subscriptions and broadcasts; it does not by itself prove a Streams reclaim/recovery implementation.

#### Vector indexing and similarity search

![Redis vector representations: store hash vectors as bytes or JSON vectors as numeric arrays; supply binary query parameters and authorized metadata filters.](assets/diagrams/notes-redis-vectors.svg)

**RediSearch** supplies indexing/search capabilities over supported Redis hashes or JSON documents, including vector fields and ordinary metadata. Storing a vector makes it retrievable by key; creating a search index makes supported similarity queries possible. Define a vector schema specifying algorithm, numeric type, dimensions, and distance metric. <mark class="study-highlight">Merely storing an array does not create a vector index.</mark>

**Choose a storage representation, then match the schema.** A hash is a flat mapping: fields might hold tenant, source ID, passage text, and an embedding encoded as a binary float32 blob. JSON storage can keep nested source metadata and an embedding as a numeric JSON array; index paths use JSONPath expressions such as `$.embedding`. JSON text placed in an ordinary Redis string is not automatically a Redis JSON document, and neither representation automatically becomes searchable without the corresponding search schema and matching key prefix.

**Do not turn every representation into bytes indiscriminately.** For a hash vector, the stored binary blob must match the declared type and length; for JSON storage, the stored field is a numeric array. The vector query still supplies the binary query parameter required by the search operation. A decoded text connection suitable for `GET` of a title can try to decode arbitrary vector bytes as text and fail. Keep binary vector operations binary-safe. Hashes suit simple flat metadata with compact vectors; JSON suits nested structures and path-level updates but has its own storage/processing overhead. Measure the actual representation and index, not just raw vector size.

**FLAT** is exact; **HNSW** is approximate, using the graph approach introduced in PostgreSQL. Query top-k nearest vectors with metadata filters derived from the caller's authorized scope. A **buffer** is the binary byte representation supplied to the vector operation, not a printed string such as `"[1, 0, 0]"`. Ensure stored/query buffers match the declared numeric type and dimensions. For a `FLOAT32` vector of dimension d, the raw payload contains 4d bytes: three elements need 12 bytes before any surrounding storage/index overhead.

**Trace a Redis vector miss.** The application stores a passage under the index's configured key prefix, in the declared hash/JSON form, with its tenant metadata and compatible embedding. A search binds the encoded query vector and applies the authorized tenant filter before returning text, source identifiers, and distance. If key lookup works but search does not, check the index prefix, document type, field/path names, metadata schema, and indexing errors before changing similarity settings. A float64 buffer sent to a float32 schema can have the wrong byte length even when Python reports the expected number of coordinates. The [official vector lab](https://microsoftlearning.github.io/mslearn-azure-ai/instructions/azure-managed-redis/03-amr-vector-storage.html) uses eight-value teaching vectors; its dimension count must match its schema, not this chapter's three-value arithmetic examples.

Current Managed Redis documentation says to enable **RediSearch at creation**, select a supported in-memory tier, and use a supported clustering policy. Flash Optimized and OSS clustering are not supported for RediSearch in the checked article. You cannot add the module to an existing instance afterward. Verify these deployment constraints before paying for a cache.

Memory sizing must include vector payload, metadata, index structure, and headroom. Eviction/expiry can change retrieval contents. Decide what is authoritative and what can be rebuilt; do not treat an expiring cache as an unquestioned permanent record.

**Redis reasoning checkpoint.** A dashboard can reload status after reconnecting, but an embedding task must survive a worker restart. Which delivery pattern fits each? Separately, a hash lookup finds a vector record but search returns no candidates: what would you check before changing the similarity threshold?

<details>
<summary>Answer and reasoning</summary>

A dashboard can receive live Pub/Sub hints and reload its authoritative status after reconnecting. Task processing needs retained, recoverable work, such as a properly configured Stream/group workflow with acknowledgments, reclaim, and duplicate-safe effects; Pub/Sub alone does not provide that recovery. For the vector miss, investigate the index prefix, document type, field/path names, metadata schema, indexing errors, and authorized scope rather than assuming that storage created an index. Check stored/query type and dimensions before tuning similarity.

</details>

**Official course reading:** [vector types and index strategy](https://learn.microsoft.com/en-us/training/modules/implement-vector-storage-azure-managed-redis/3-vector-types-index-strategy), [hash versus JSON design](https://learn.microsoft.com/en-us/training/modules/implement-vector-storage-azure-managed-redis/4-optimize-redis-data-structure), and [current Managed Redis availability and prerequisites](https://learn.microsoft.com/en-us/azure/redis/overview-vector-similarity).

**References:** [D-REDIS-PY](https://learn.microsoft.com/en-us/azure/redis/python-get-started), [D-REDIS-VECTOR](https://learn.microsoft.com/en-us/azure/redis/overview-vector-similarity), [D-REDIS-MEMORY](https://learn.microsoft.com/en-us/azure/redis/tutorial-agent-memory).

### 3.5 Choose a data service from requirements

![Data-service comparison: choose Cosmos DB, PostgreSQL, or Managed Redis from application contracts, not merely their ability to store vectors.](assets/diagrams/data-service-choice.svg)

Start with what the application must guarantee, then ask which service supports it naturally. For the same document-search app, a relational source of truth, a partitioned JSON store, and a rebuildable answer cache have different jobs even if all can hold vectors. The table gives starting candidates, not measured performance rankings or a requirement to use all three.

| Requirement | Strong starting candidate | Still check |
|---|---|---|
| Operational JSON data and embeddings, partitioned scale | Cosmos DB for NoSQL | Partition design, RUs, index/policy constraints |
| Relational data, transactions/joins, SQL, vectors | PostgreSQL with supported vector extension | Query plan, memory/I/O, pools, extension version |
| Very low-latency cache/session/semantic lookup | Azure Managed Redis | Memory, expiry, durability needs, RediSearch prerequisites |

<mark class="study-highlight">No service wins every workload.</mark> The exam-relevant skill is connecting a requirement to a capability and recognizing its operational costs.

**Work a choice from requirements, not a product list.** If an agent must keep conversations, messages, and task checkpoints related through transactions, PostgreSQL is a natural starting point; adding vector retrieval there can avoid a second copy. If an application already stores operational JSON by a well-distributed partition key and needs semantic retrieval beside those items, Cosmos DB is a natural candidate. If repeated authorized reads or semantic responses are expensive and acceptable staleness is defined, Redis may add a rebuildable acceleration layer. <mark class="study-highlight">Using all three adds synchronization, authorization, operating cost, and recovery obligations; it is not inherently a more complete design.</mark>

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

![Broker topology: queue workers compete for messages; independent topic subscriptions each receive matching messages.](assets/diagrams/broker-topology.svg)

![Service Bus settlement choices: complete, abandon, defer, and dead-letter have different effects under a temporary PeekLock.](assets/diagrams/servicebus-settlement.svg)

<mark class="study-highlight">Use a **queue** for competing consumers processing work. Use a **topic with subscriptions** when independent consumer groups each need their own copy.</mark> Workers on the same subscription compete for its messages; they do not each receive a separate broadcast copy.

**Follow one work item:** the API accepts a document upload and sends a message saying "process document 17." Service Bus is the **broker**, the service holding and delivering that message. A **producer** sends it; a **consumer** or worker receives it. A queue lets one available worker handle the item while others handle different items. If an indexing system and an audit system each need the notification independently, give them separate topic subscriptions.

The message body carries the application data. **Application properties** carry metadata used for routing or processing. A **message ID** identifies the message; a **correlation ID** links related work for diagnostics; **content type** describes the body's encoding. A **session ID** groups related ordered messages, and **time-to-live (TTL)** limits how long the message is eligible to remain available. These fields do not by themselves guarantee one business update.

**Read the message as a contract:** for this example the body identifies document `17`, source version `8`, and its stored location; it need not contain the whole PDF. The worker must be authorized to read that location. Set a stable logical operation identifier such as `document-17-v8-index` when a send is retried. Put `documentType = "manual"` in application properties for subscription routing. Use the correlation ID to find the upload request, send attempt, worker invocation, and database update in telemetry. Correlation helps investigation; it is not a lock or deduplication rule.

**Receiving is not completing:** in PeekLock mode, a worker gets temporary exclusive access to process a message. **Settlement** is telling the broker what should happen next. If the worker crashes without successfully completing the message, it may become available again. Choose the action according to the processing outcome:

| Receive/settlement choice | Effect |
|---|---|
| PeekLock | Temporarily locks the received message; settle after processing |
| Receive-and-delete | Removes during transfer; failure can lose work |
| Complete | Successful processing; remove message |
| Abandon | Release for another delivery |
| Defer | Set aside for later explicit retrieval, not normal immediate redelivery |
| Dead-letter | Move unprocessable work to the DLQ with diagnostic reason |

<mark class="study-highlight">Lock duration and message TTL are different.</mark> A long-running processor may need **lock renewal** to keep its temporary processing ownership; giving the message a long TTL does not renew that lock. **Prefetch** receives messages into a local buffer before the worker is ready to process them. Their locks can already be counting down there, so excessive prefetch can cause expiry before work begins.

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

Repeated failures/abandonment or lock expiry can reach the maximum delivery count and move the message to its **dead-letter queue (DLQ)**. This holds work requiring separate attention instead of repeated normal delivery. Inspect reason and data, repair the cause, and deliberately **replay**, meaning deliver/process the work again, or dispose of it. Do not blindly loop every DLQ message back into a broken handler. Replay still needs the same operation-ID and version safeguards.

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

![Service Bus reliability map: sessions order within a session, rules filter message properties, subscriptions form independent streams, and repaired messages can be replayed.](assets/diagrams/servicebus-routing.svg)

When related messages require ordered processing, use a **session**, a broker-managed group of related messages. Enable sessions on the queue/subscription and set `SessionId` to represent the ordered stream, such as a document ID. A session receiver holds the session lock, so it can process that stream in order; different sessions can run concurrently. This is a Service Bus ordering concept, not the Cosmos DB consistency session/token or a PostgreSQL connection session.

Sessions do not remove retries or make external side effects exactly once. Preserve ordering in the handler as well; do not start a document's ordered steps concurrently and assume they finish in order. Even with sessions, handle replay and source versions deliberately when a message can represent older data.

Service Bus subscription filters evaluate **message properties, not the body**. For example, put `documentType = "manual"` in application properties if a subscription should select manuals. A correlation filter handles equality matches efficiently; SQL filters express more complex supported conditions. SQL-like syntax here filters message properties; it does not query your application database. Multiple matching no-action rules combine as OR: matching any one can admit the message. A new subscription's default true rule admits all messages, so remove/replace it when introducing a restrictive filter or the new restriction will appear ineffective. This is distinct from Event Grid subscription filtering.

Deferred messages are retrieved explicitly using their sequence numbers. A DLQ is a separate subqueue of the queue/subscription, not merely a property queried on normal receive. [W6](03-lab-workbook.md#w6-service-bus-send-validate-renew-settle-and-inspect-dlq) shows sender/receiver methods, lock renewal, explicit validation dead-lettering, and selecting that subqueue.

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

![Event Grid delivery paths: push invokes a handler that responds; namespace pull consumers receive locked events and acknowledge, release, or reject them.](assets/diagrams/notes-eventgrid-delivery.svg)

Event Grid routes notifications that something happened, such as a new document becoming available. <mark class="study-highlight">An event producer publishes to a topic; subscriptions select events and route them to handlers.</mark>

An **event** describes a fact that happened; a **handler** is the code responding to it. For example, a "document created" notification can start indexing without the uploader calling the indexing worker directly. The publisher does not thereby know that indexing finished. Compared with a Service Bus work queue, focus here on distributing a notification to interested handlers, not on treating every event as an ordered command stream.

Use event-type filters for kinds of events, subject prefix/suffix filters for resource paths, and advanced filters for supported data/metadata fields. Apply filters at the subscription rather than forcing every handler to receive everything.

For a custom publisher, know the chosen event **schema**, the required structure of the event. An **envelope** is the surrounding metadata identifying the event and its source; `data` contains the event's application payload. Event Grid events and CloudEvents use different envelope fields. A CloudEvent typically includes `specversion`, `id`, `source`, `type`, and `data`; an Event Grid schema event has its documented topic/subject/eventType/dataVersion structure. Use the SDK type appropriate to the endpoint/schema. Renaming a payload field is not enough to convert between their delivery contracts.

**Read the envelope before the payload:** a CloudEvent for document 17 might have `type` identifying `DocumentIndexed`, `source` identifying the publishing application, `subject` identifying document 17, and `data` carrying version 8 and a result reference. CloudEvents identifies distinct events by the combination of `source` and `id`; two unrelated publishers need not share one global ID allocator. `subject` is not an authorization grant. A handler still checks whether the referenced resource and tenant are allowed. Event Grid schema uses `eventType` where CloudEvents uses `type`; accept the actual configured delivery format, including its batching/content-type contract.

**Continue the document trace:** after the worker durably changes `Processing -> Indexed`, it publishes the fact. If indexing and publishing must survive a crash between them, persist a notification/outbox record with the state update and dispatch it later. Otherwise the document can be correctly indexed without anyone learning about it.

1. Event Grid accepts the published event. This acknowledges publication, not every subscriber's business effect.
2. Each subscription evaluates its filter. An audit subscriber can match all events while a search-refresh subscriber matches only `DocumentIndexed`. Independent subscribers can succeed or fail independently.
3. Under push delivery, Event Grid invokes the destination. The handler validates the event, checks operation/version state, and commits its effect or a durable work handoff.
4. A successful response acknowledges delivery. <mark class="study-highlight">A handler that acknowledges and only then starts unrecorded in-memory work risks losing that work on restart.</mark> Conversely, if it commits but the acknowledgement is lost, Event Grid can deliver again. Make that repeated delivery safe.

**Push delivery** means Event Grid calls the configured destination instead of the consumer polling for work. <mark class="study-highlight">It is at least once and has no ordering guarantee: a handler can see an event twice or see a later update before an earlier one.</mark> Deduplicate using stable event IDs/operation IDs within their documented uniqueness scope, and use source version checks where appropriate so an older notification cannot overwrite newer document state.

Retry policy has limits such as event TTL and maximum attempts; reaching either stops retrying. TTL limits elapsed event lifetime, while attempt count limits delivery tries. Not every 4xx is retried. The checked push-delivery article lists webhook 400/401/403/413 as nonretryable. A permanently unauthorized endpoint needs a permission/configuration fix, not a larger retry count.

Configure supported dead-letter storage if event loss on exhausted/nonretryable delivery is unacceptable. Its permissions and availability also matter.

For a **custom webhook**, an HTTP endpoint Event Grid calls, setup also needs endpoint validation. This **handshake** lets the receiver confirm that it agrees to receive events. Under Event Grid schema, handle the documented subscription-validation exchange. CloudEvents uses its documented HTTP OPTIONS-based abuse-protection handshake instead. Managed handlers such as a correctly configured Event Grid-triggered Function can handle integration details for you. Validation demonstrates willingness to receive; it does not replace authentication/authorization of actual event deliveries.

**Do not confuse setup with an ordinary event request:** in Event Grid schema's synchronous validation flow, a validation event provides `data.validationCode`; the endpoint returns that value under `validationResponse` in the required successful response. It must not treat that validation event as a document to index. CloudEvents validation follows its HTTP OPTIONS header exchange instead of this JSON echo. A server that only handles POST business events can therefore fail subscription setup before any business event arrives.

**Read the namespace pull lab:** event definitions supply `type`, `source`, `subject`, and `data`; publishing adds an ID and timestamp, creates `CloudEvent` objects, and calls the publisher's `send()`. `namespace_topic` chooses the namespace topic; `DefaultAzureCredential` supplies an identity, which still needs the appropriate sender/receiver data roles. The flagged subscription matches `com.contoso.ai.ContentFlagged`, the approved subscription matches `com.contoso.ai.ContentApproved`, and the all-events subscription has no restrictive filter. Seeing a flagged event on the audit subscription as well is intended fan-out, not accidental duplicate processing on one subscription.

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

<mark class="study-highlight">A function has exactly **one trigger**. It can have zero or more input/output bindings.</mark> A trigger initiates execution; an output binding writes data as part of the function's binding behavior.

Azure Functions runs your handler when something happens, such as an HTTP request arriving or a message becoming available. A **binding** is a configured connection between the function and another resource: an input binding supplies data; an output binding writes or sends it. The trigger answers "when should this run?" while a binding answers "what data should be connected?" An SDK call instead makes that service interaction explicit in your code.

For Python, understand the recommended v2 **decorator** model: lines such as `@app.route(...)` register trigger/binding configuration for the Python function. Decorators are different from **type annotations**, such as `req: func.HttpRequest`, which describe expected types. Distinguish the v2 model from older `function.json` examples. A typical project has `function_app.py`, `host.json`, `requirements.txt`, and local configuration in `local.settings.json`. The **host** is the runtime process that discovers functions, listens for triggers, and manages execution. Local settings are not automatically your cloud app settings and must not be committed with secrets. See Microsoft's [Python programming-model reference](https://learn.microsoft.com/en-us/azure/azure-functions/functions-reference-python#programming-model).

!!! note
    **Do not mix version systems:** Python programming model v2 is not Azure Functions runtime v2. Runtime version, Python language version, programming model, and binding extension/bundle version are separate compatibility choices.

Complete small HTTP function file. This is a Functions application file, not a standalone standard-library server: run it within a compatible Functions project with Azure Functions Core Tools for local hosting and `azure-functions` declared as a dependency.

```python
import azure.functions as func

app = func.FunctionApp(http_auth_level=func.AuthLevel.FUNCTION)

@app.route(route="health", methods=["GET"])
def health(req: func.HttpRequest) -> func.HttpResponse:
    return func.HttpResponse('{"status":"ok"}', mimetype="application/json")
```

The decorator registers `health` as a GET route. `AuthLevel.FUNCTION` requires a function key under the deployed host's applicable behavior; it does not identify an individual user. Function-key authorization is not the same as Microsoft Entra user authentication. Use an identity-based design when the scenario requires a user's identity or **claims**, validated statements such as tenant membership. Local Core Tools normally does not enforce HTTP authorization unless configured to do so; a keyless local call is not proof of deployed access policy.

**Walk through this file as Python:** importing `azure.functions` gives the alias `func`; `FunctionApp(...)` constructs the registration object. Import-time evaluation of `@app.route(...)` registers a handler; it does not immediately call `health`. Later, the host matches the incoming method/path, applies its access policy, creates an `HttpRequest`, and invokes `health(req)`. `req: func.HttpRequest` and `-> func.HttpResponse` are annotations, not runtime authentication or body validation. The returned object has JSON text and the JSON MIME type; its default successful status is 200. It checks neither a database nor a queue, so `{"status":"ok"}` proves this route can respond, not that indexing dependencies are healthy.

**Read a binding configuration in order:** identify the target queue/container, whether data is read or written, and which setting name supplies connection information. That setting name is a lookup key, not the secret itself. Identity-based connection settings use their documented prefixes/fields; a plain endpoint string is not automatically an equivalent connection. Do not hard-code a connection string into a decorator.

<mark class="study-highlight">An output binding can perform its send after your handler returns, so a `try` around assigning its output may not catch the actual send failure.</mark> Where the handler must observe a service call's outcome, use an explicit awaited SDK operation or supported synchronous call as appropriate. That still does not make the send and a separate database update one transaction. [W7](03-lab-workbook.md#w7-actual-python-functions-bindings-and-retry-ownership) explains this ownership boundary.

**Follow the failure beyond `return`:** an HTTP-triggered function sets a Service Bus output, constructs an accepted response, and returns control to the host. Constructing that response is not proof the client received it or that the binding successfully sent. A later binding failure is an invocation/host failure outside the handler's assignment-level `try`. Inspect host telemetry and the binding error, not only the last successful application log line.

For HTTP, there is no general Functions policy that automatically replays the client's business request; the client may retry because of an error or uncertain response. For a Service Bus-triggered function, invocation failure can instead lead to broker redelivery according to trigger/settlement behavior. A binding or SDK can also retry its own service operation without rerunning all Python code. These are distinct retry owners. An explicit SDK send makes its returned error observable inside the handler, but a timeout can still leave the send outcome uncertain. Preserve operation identity and durable handoff logic in either design. This distinction follows the [Functions error-handling guidance](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-error-pages); it is not a blanket claim that output bindings cannot retry or that every trigger retries identically.

Before deploying, validate the Python/runtime/hosting-plan combination, publish required dependencies, configure cloud app settings, grant data-plane permissions, configure storage requirements for that hosting model, and verify network access. **Function indexing** is the host discovering/registering your functions, not building a database search index. If a function is not discovered because an import or decorator fails, diagnose that startup failure before changing business logic.

| Hosting choice | Study-level decision to recognize |
|---|---|
| Consumption/Flex Consumption options | Event-driven execution/scaling; check Python, networking, deployment, timeout, and cold-start behavior for the actual plan |
| Premium | Prewarmed capacity and richer hosting capabilities when justified by workload requirements/cost |
| Dedicated App Service plan | Allocated plan capacity; configure required always-running behavior rather than assuming consumption semantics |
| Container-based Functions hosting | Container/runtime management and supported deployment/scaling behavior differ from code-only publishing |

An `async def` handler calling a blocking synchronous SDK still blocks its event loop. Use an asynchronous SDK and `await` for the relevant I/O, or the appropriate synchronous execution model. Declaring async alone is not a throughput optimization.

`host.json` configures the Functions host/extensions; `requirements.txt` declares Python dependencies; local/cloud app settings provide environment and binding connections. [W7](03-lab-workbook.md#w7-actual-python-functions-bindings-and-retry-ownership) includes an HTTP-to-Service Bus output binding, identity-setting prefix, and Cosmos DB trigger with a precreated lease container.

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

A normal invocation can keep variables while it runs, but those variables alone cannot remember a two-hour approval wait after a host restart. **Durable Functions** adds persisted workflow history and scheduling.

An **orchestrator** decides the sequence of work. An **activity** performs an actual operation such as reading a PDF, calling a model, or writing a result. An **orchestration instance** is one running workflow with its own instance ID and history. A **checkpoint** is persisted progress that lets execution reconstruct where it reached, not a frozen Python process held in RAM.

**Trace document 17 through the official pattern:**

1. A starter asks the Durable client to start a document orchestration and returns an instance ID/status location. A started workflow is not a finished result. Protect status/control endpoints because they can expose inputs, results, or management operations.
2. The orchestrator schedules extraction and yields a durable task. The runtime persists progress; it can release the worker while extraction runs. The activity returns a compact result/reference, not an enormous PDF copied through every history event.
3. When extraction completes, the runtime records the result and resumes coordination. It may rerun the orchestrator from its beginning, using history to supply results of already completed tasks. This is **replay**: reconstruct decisions from recorded events, not blindly repeat every completed external call.
4. Classification and summarization follow. For independent documents or chunks, **fan-out** schedules multiple activities and **fan-in** waits for their collected results. Python's `context.task_all(...)` represents that durable join. Bound batch sizes so parallel work does not overwhelm model quotas or storage; more scheduled tasks do not create more downstream capacity.
5. A low-confidence result enters application state `AwaitingApproval`. The orchestrator waits for an **external event**, a named signal raised to that instance, and a **durable timer**, a persisted deadline. `task_any(...)` selects the first completed task. Approval cancels the unused timer; rejection/timeout leads to an explicit alternate outcome. No worker should sit in `time.sleep()` waiting for the person.
6. Successful finalization commits the result and the application can mark it `Indexed`. The Durable instance can finish with output describing the business outcome. Distinguish runtime status from that output: an orchestration that handles a rejection and returns normally can have runtime status `Completed` with business output `Rejected`; an unhandled exception produces a failed orchestration.

**Why determinism matters:** **deterministic** means the same recorded inputs/history produce the same scheduling decisions on replay. A new random value, current wall-clock time, live database read, or model response in the orchestrator could choose a different branch from the one already recorded. Put external I/O and nondeterministic work in activities; use the orchestration context's supported clock/timer/ID facilities for coordination. For Python Durable Functions, orchestrators are generator functions using `yield` for durable tasks, not ordinary `async def` handlers awaiting arbitrary I/O. Use replay-aware logging to avoid mistaking replayed log messages for repeated activity side effects. Keep orchestration code changes compatible with instances already running or use supported versioning/deployment strategies.

**Read the official lab's retries and recovery:** its `df.RetryOptions(2_000, 3)` sets a first retry interval of 2,000 milliseconds and up to three activity attempts in that pattern. `call_activity_with_retry(...)` schedules the activity under that policy; a handled transient error need not fail the whole orchestration. After retry exhaustion, the sample calls `compensate_document` and rethrows. **Compensation** is an explicit business repair, such as removing a provisional artifact or releasing a reservation; it is not a database rollback spanning every external service. Record which effects actually completed and make compensation safe to repeat and safe when an artifact is already absent.

<mark class="study-highlight">An activity can commit a blob/database effect and crash before its completion is recorded. It can therefore run again despite replay-aware orchestration.</mark> Make activities **idempotent**, meaning repeated execution of the same logical operation has the same intended effect. Reuse an operation key and a conditional write or destination idempotency contract. A new UUID per attempt creates new work instead of recognizing completed work. Compensation also needs idempotency and its own failure/reconciliation path; retries cannot undo an email already read.

External-event endpoints must authenticate the caller, authorize approval for this tenant/document, validate the event name/payload and instance, and handle duplicate/late signals. Knowing an instance ID is not permission to approve it. Do not assume a timed-out activity stopped its external work merely because the orchestrator chose a timeout branch.

The [Durable course module](https://learn.microsoft.com/en-us/training/modules/orchestrate-durable-functions/), [document workflow lab](https://microsoftlearning.github.io/mslearn-azure-ai/instructions/integrate-services/04-durable-functions-ai.html), and [orchestrator constraints](https://learn.microsoft.com/en-us/azure/azure-functions/durable/durable-functions-code-constraints) explain this model. A stuck approval instance calls for checking event name/instance ID/deadline/history, not repeatedly starting fresh workflows with new business IDs.

</details>

<details>
<summary>Web PubSub: deliver progress without making sockets your workflow store</summary>

A **WebSocket** is a persistent two-way connection. Azure Web PubSub manages these client connections; it does not replace Service Bus work retention or Durable workflow history. Use ordinary HTTP polling when occasional status checks suffice, one-response streaming/SSE when a request mainly streams one result, and Web PubSub when several authorized clients need shared live updates independent of the request that began processing.

A **hub** is a named application channel on the service; a **group** is a named set of connections within a hub. For document 17, an operation group can deliver progress to its uploader and reviewer without publishing every tenant's progress to all browsers. A group name is routing information, not a security boundary by itself.

**Trace connection state separately from document state:**

1. The browser asks the backend to **negotiate**, meaning obtain permission and connection information. The backend authenticates the user and checks access to document 17's operation before issuing anything.
2. The backend uses its authorized service client to create a short-lived access URL/token scoped to the hub and appropriate group privileges. This bearer token lets its holder connect; protect it like a credential, avoid logging it, and do not send a service connection string to the browser. The official pattern grants operation-scoped join/leave permission without granting client publishing.
3. The client connects and joins the permitted group. This changes connection membership, not document processing state. A second observer must not start a second indexing worker.
4. The worker first persists document progress/results, then publishes an application event to the group using the backend service client. Web PubSub fans it out to connected members. `send_to_group()` success is not a database commit, nor proof that every user's UI rendered the update.
5. The reviewer disconnects while indexing continues. The operation must remain durable independently of that socket. When bounded protocol recovery can restore the same session, the client SDK can recover supported connection/message state. After recovery is unavailable, a new connection or page reload needs renewed authorization/negotiation as applicable, restored group membership, and application-state recovery.
6. The returning client retrieves a persisted snapshot of document status/results and reconciles subsequent live events. Use stable event IDs and an application sequence/watermark to ignore duplicates, detect gaps, and avoid applying updates older than the snapshot. Close the fetch-versus-live race by buffering/reconciling events around the snapshot; merely reconnecting does not reconstruct missing business history.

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

![Independent access gates: identify the principal, target the correct audience, authorize the data action, and verify reachability.](assets/diagrams/identity-gates.svg)

**Identify the caller before assigning access:** Microsoft Entra ID provides identities and issues tokens for supported services. A **managed identity** is an Azure-managed application identity that lets supported code obtain tokens without storing an application password. "Secretless" describes your application's credential handling, not an absence of authentication or permission checks. Prefer this connection model where supported.

**Translate the identity words:** a **principal** is the security identity to which access can be granted: for example, your developer account or the service principal representing a managed identity. **Authentication** establishes who the caller is; **authorization** decides whether that caller may perform this operation. An **access token** is time-limited evidence issued for a target resource, not a password that should be copied into configuration. Its **audience** identifies the intended recipient. <mark class="study-highlight">A token issued for Azure Resource Manager is not interchangeable with one for Key Vault, even if the same principal obtained both.</mark>

<mark class="study-highlight">`DefaultAzureCredential` is a credential chain, not a promise that the same principal is selected everywhere.</mark> It tries supported credential sources according to the installed library's behavior and configuration. Your local Azure CLI sign-in may supply one principal, while deployed code uses a managed identity. A successful local request therefore tests your local caller's access, not necessarily the app's access.

A **system-assigned identity** belongs to a particular Azure resource and follows its lifecycle. A **user-assigned identity** is a separately managed resource that can be attached to supported hosts. For the latter, configure the intended identity explicitly using the supported client-ID settings, especially if several are available. The **client ID** selects an application identity; it is not a secret or a permission grant. Avoid accidentally testing with a more privileged developer principal.

**Separate provisioning from runtime acquisition:** enabling or attaching the identity and assigning its roles are deployment/administration operations. <mark class="study-highlight">Calling `DefaultAzureCredential()` in Python does not create an identity, attach it, or grant access.</mark> At runtime a supported credential obtains a token through the host's identity mechanism; the service SDK requests the appropriate scope and attaches the resulting token to the service request. The credential implementation handles token acquisition and reuse/renewal, but that does not refresh your secret values or configuration. Deleting and recreating a resource with a system-assigned identity creates a different principal; an old role assignment is not automatically transferred just because the resource name looks the same. A separately managed user-assigned identity can retain its principal across host replacements when deliberately reused.

Separate these questions:

1. Which principal obtained a token?
2. Is the token for the correct service/audience?
3. Does that principal have the required **data-plane** access at the right scope?
4. Can the network path reach the service?

!!! important
    Subscription Contributor is not a universal grant to read every service's data or secret. Least-privilege data roles and service-specific authorization remain necessary.

For example, the worker may be able to obtain a token and manage some Azure resources but still lack permission to receive queue messages. A role assignment joins a **principal**, a **role** containing allowed actions, and a **scope** identifying where those actions apply. **Least privilege** means granting only the needed operations at the smallest appropriate scope. <mark class="study-highlight">Token audience, role scope, and network access are separate gates; repeatedly signing in cannot repair a missing queue receiver role.</mark>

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

Use Key Vault for **secrets**, sensitive values such as passwords and API keys, not as a substitute for every configuration setting. A vault stores a secret under a name, and updating its value creates another version. <mark class="study-highlight">A version-pinned reference intentionally stays on that version; a versionless retrieval can obtain the current version, subject to client/platform caching.</mark>

For example, `ai200-demo` is the secret name. A caller requesting that name without a version can resolve a newer value after rotation; a caller requesting a particular version keeps asking for that version. Neither form automatically updates a database password or replaces a value already copied into a running process.

**Name, version, and value are different:** the name is the stable lookup key, the version identifies one revision, and the value is the sensitive payload. <mark class="study-highlight">An expiry property records lifecycle information; it does not itself generate a replacement or change the password accepted by an external service.</mark> Know which automation owns renewal and which consumers must react. Do not confuse Key Vault secret versioning with automatic rotation facilities for other object types or specific service integrations.

!!! warning
    Do not print `value`. The executing principal needs permission to read secrets and a permitted network path.

The following fragment requires `azure-identity`, `azure-keyvault-secrets`, an existing `ai200-demo` secret, and `KEY_VAULT_URL` set to the vault endpoint. `get_secret` reads the value into memory for application use; obtaining it safely does not make logging it safe.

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

**Read the Python in groups:** `os.environ["KEY_VAULT_URL"]` requires a process environment setting; a missing entry raises `KeyError` locally before the vault is called. The endpoint identifies the vault, while `credential` supplies token acquisition: neither argument is the secret value. Constructing the client is not a successful retrieval test. The `with` block manages the service client's lifetime; `get_secret` performs the read and returns a secret object containing properties and value. `.value` extracts its payload into a Python variable. The expected successful result is a usable value in memory, not printed output. Exiting the block closes the client, not the vault, and does not erase every copy of the value. In a long-running service, manage a reusable client's and credential's lifetimes explicitly rather than rebuilding the whole connection path for each UI request.

**Choose where caching lives:** repeatedly fetching a secret on every document chunk adds latency, traffic, and a dependency on vault availability. An application can cache a successfully retrieved value with an explicit refresh policy. However, the variable `value` above is only a snapshot: it has no timer and cannot detect a new version. Token caching in the credential is a different cache. <mark class="study-highlight">A direct `get_secret` call without a version asks the service for the latest version at that call; it does not subscribe the process to future changes.</mark> Decide how long a cached value may remain usable, how refresh failures are surfaced safely, and when serving stale credentials must stop. “Use the old value forever on any exception” hides rotation failures.

**Rotation** replaces a credential while keeping authorized consumers working. It is a workflow, not merely writing a new random value to Key Vault. The **backing credential** is the value the target system actually accepts, such as the database's password. Coordinate that credential, the vault version, application refresh, overlap/rollback where supported, and verification. A database password stored in Key Vault is useless if it does not match the database's actual password.

<mark class="study-highlight">Follow the transition: prepare a new accepted credential, publish its vault version, make consumers reload it, verify that real calls succeed, and only then retire the old credential where the system supports this overlap.</mark> If the target permits only one password at a time, that overlap sequence may not be available; design the supported transition and recovery instead of assuming every service has two active credentials.

[W13](03-lab-workbook.md#w13-recoverable-rotation-with-overlapping-synthetic-credentials) implements this coordination as a persistent local simulator: inject crashes between stages, resume in a new process, and verify old credentials cannot be retired until consumers use the new credential successfully. Its two-credential overlap is a capability requirement, not a feature of every service. Real rotation needs authorized service/vault operations, durable job ownership, duplicate-notification handling, consumer verification, and explicit mismatch recovery; it is not one transaction across Azure services.

Identity and token-based authentication can eliminate some secrets, but not every external system supports them.

For App Service platform references, recognize the actual nonsecret reference string:

```text
@Microsoft.KeyVault(SecretUri=https://YOUR_VAULT.vault.azure.net/secrets/ai200-demo)
```

Current App Service documentation says versionless references are cached/refetched on a platform cycle of up to 24 hours; configuration changes or the documented authenticated refresh operation can trigger earlier resolution. This behavior is **not** a universal cache duration for direct `SecretClient` reads, Container Apps references, or every App Configuration provider. Specify the consumer before diagnosing rotation delay.

**A reference changes who performs the lookup:** with an App Service Key Vault reference, the platform resolves the reference using its configured reference identity, and application code consumes the resolved app setting. That identity selection can differ from the credential chain in your Python code. A pinned `SecretUri` continues selecting its version even after a refresh; a versionless URI allows a newer version to resolve. Refreshing a platform reference still does not rebuild a database client holding a previously copied credential unless the application's lifecycle/reconfiguration handles that.

**Rotation checkpoint.** After a new secret version is published, only older app instances fail database authentication. Would you first change vault permissions, refresh consumers, or change the backing credential? What evidence distinguishes these repairs?

<details>
<summary>Answer and reasoning</summary>

First establish whether the vault read fails or the downstream service rejects a successfully retrieved value. A vault 403 calls for identity, authorization-model, scope, and network evidence. A successful read followed by a database authentication error points toward a mismatched backing credential or a consumer retaining an older value. Compare safe secret version identifiers and refresh timestamps across instances, not secret contents. If only some instances fail, investigate mixed refresh state before rotating yet again. Verify recovery with a real permitted downstream operation, then test that retirement of the old credential did not strand another consumer.

</details>

**References:** [S-VAULT](https://learn.microsoft.com/en-us/azure/key-vault/secrets/quick-create-python), [S-ROTATE](https://learn.microsoft.com/en-us/azure/key-vault/secrets/tutorial-rotation), [S-KV-REF](https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references).

**Official reading alongside this explanation:** [secret versioning and rotation](https://learn.microsoft.com/en-us/training/modules/manage-app-secrets-key-vault/4-handle-versioning-rotation), [caching strategies](https://learn.microsoft.com/en-us/training/modules/manage-app-secrets-key-vault/5-implement-caching-strategies), the [local official lab](assets/official-learn/lab-manage-app-secrets-key-vault.html), and [App Service reference identity and refresh behavior](https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references). The platform's cache guarantee belongs to that last integration, not to all secret consumers.

### 5.3 App Configuration - S2

![Configuration responsibilities: the publisher changes settings then the sentinel; consumers load defaults and label overrides, invoke eligible refresh checks, and read the refreshed view.](assets/diagrams/notes-config-overlay.svg)

App Configuration gives several application instances one managed place to read nonsecret settings. For example, `retrieval:k = 5` can control the maximum passages requested without rebuilding the image. It also supports labels for variants and supported **feature-management** scenarios, such as choosing whether a capability is enabled. A Key Vault reference points to a secret; it is not itself a general permission grant to read that secret.

**Separate three responsibilities:** App Configuration stores operational choices such as retrieval limits; Key Vault stores sensitive credentials; feature-management code evaluates whether a behavior is enabled for this request. A model endpoint URL may be nonsecret while its API key is secret. Central storage makes values manageable across instances, but it does not make every setting safe to disclose to the browser. The backend still validates values and decides which information the UI may receive.

**Labels** distinguish variants of the same key, such as test and production values for `retrieval:k`. A **selector** determines which keys and labels the client loads. An **overlay** applies one selected set over another: if an unlabeled default is 5 and the later selected production value is 8, production sees 8. A label does not automatically identify the environment; configure that selection deliberately. Avoid selecting an overly broad set that accidentally overlays production with the wrong values.

An overlay commonly loads unlabeled defaults first and then environment-labeled values for the same keys. Selector order matters. <mark class="study-highlight">A Key Vault reference also requires secret-resolution configuration and the resolver identity's vault access; App Configuration read permission alone cannot fetch the referenced secret.</mark> See [W9](03-lab-workbook.md#w9-app-configuration-defaults-labels-and-repeated-refresh) for selectors and a repeatable refresh example.

**Overlay prediction checkpoint.** Defaults contain `retrieval:k = 5` and `retrieval:timeout = 3`; the `Production` label contains only `retrieval:k = 8`. Predict both values when defaults load first, then `Production`. What changes if that precedence is reversed?

<details>
<summary>Answer and reasoning</summary>

Defaults then `Production` gives `k = 8` and timeout `3`; the missing labeled timeout does not erase the selected default. Reversing precedence restores `k = 5`. Key and label spelling matter: watching `sentinel` is not watching `Sentinel`, and the watched label must match the publisher's.

</details>

The short example below demonstrates refresh, not an explicit production overlay; [W9](03-lab-workbook.md#w9-app-configuration-defaults-labels-and-repeated-refresh) adds the selectors. Do not infer a production label from the endpoint or deployment name.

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

The example requires `azure-appconfiguration-provider`, `azure-identity`, the configured endpoint, existing `retrieval:k`/`sentinel` keys, and App Configuration Data Reader access for the caller. `load` creates the provider's local view; `config.refresh()` requests a supported refresh check; `int(...)` converts the setting's string value for use as a number. In a long-running application, keep the provider and perform supported refresh checks at request/work boundaries rather than constructing it for each request.

**Follow the sequence:** the endpoint chooses the configuration store, the credential authenticates the reader, and `WatchKey` identifies a change signal. `refresh_interval=30` sets the minimum interval between eligible refresh checks, not a thirty-second promise to update the UI. An immediate `refresh()` after `load` may have nothing new to fetch. On success with a selected value `"5"`, `retrieval_k` becomes integer `5`. An absent selected key raises `KeyError`; a value `"five"` raises `ValueError` during conversion. Neither is evidence of an Entra outage. Validate application-specific bounds too: integer `-1` is syntactically valid but may be invalid for your retrieval contract.

<mark class="study-highlight">A sentinel key is changed **after** related configuration updates.</mark> Watching it can trigger a coherent refresh of the loaded collection. A refresh interval controls how often a check can reach the service; it is not a guarantee of an autonomous background poll.

For example, publish related retrieval settings first, then change `sentinel` to signal that the set is ready. This reduces partial configuration refreshes; it is not a transaction that instantly changes every process. A worker that never calls the refresh mechanism can keep its old view. <mark class="study-highlight">Even after the provider refreshes, a Python variable assigned earlier still holds its old value until your code reads/assigns again.</mark> When a setting changes how a client is constructed, plan how that client is safely reconfigured too.

**Keep each request internally consistent:** after refreshing at a suitable boundary, read and validate the settings needed for that operation together. If a request reads one setting before a refresh and another afterward, it can mix generations. When refresh fails, distinguish a retained last-known view from a fresh read, and record a safe refresh-failure signal. Decide whether this application can continue with the last known configuration or must reject new work; do not silently assume all settings are safe indefinitely.

**Feature flags require evaluation, not just storage:** a flag definition can contain an enabled state plus conditions evaluated by a feature-management library. The application asks whether a named feature is enabled in the current evaluation context, then chooses a code path. A time-window filter checks time; targeting can use an explicitly supplied user/group context for a rollout. Default `Any` filter logic and explicit `All` logic have different meanings. Reading a raw JSON definition, checking whether its key exists, or applying Python `bool("false")` is not feature evaluation: that nonempty string is truthy. Load the flag definitions, configure the supported evaluator/filters and refresh behavior, and use its evaluation result.

**Connect flags to UX without confusing authorization:** a “new citations panel” flag can control presentation and backend behavior during rollout. <mark class="study-highlight">It must not replace permission checks on the document API: a hidden button does not prevent a direct HTTP call.</mark> Keep a request's flag decision consistent where needed so a user does not enter a new flow and finish under the old one. A stable targeting rule is also different from choosing a fresh random percentage independently for every widget. Flag definitions have their own provider loading/refresh options; do not assume the ordinary key-value sentinel snippet enables or evaluates them automatically.

**Refresh checkpoint.** Production still uses `k = 5` after publishing `8`. Which evidence would distinguish wrong label selection, a missed refresh, and a stale application variable?

<details>
<summary>Answer and reasoning</summary>

Check the stored key/label and selected overlay first; then confirm the sentinel changed after the values and the correct process invokes an eligible refresh. Finally compare the provider's current safe value with the Python variable/client actually used by the request. This progression separates a wrong selection from a stale local copy. For a Key Vault reference failure, inspect both the App Configuration read and the separate vault resolution: success at the first is not success at the second.

</details>

**References:** [S-CONFIG](https://learn.microsoft.com/en-us/azure/azure-app-configuration/quickstart-python-provider), [S-REFRESH](https://learn.microsoft.com/en-us/azure/azure-app-configuration/enable-dynamic-configuration-python).

**Official reading alongside this explanation:** [labels and feature flags](https://learn.microsoft.com/en-us/training/modules/manage-app-settings-app-config/3-organize-labels-feature-flags), [Key Vault references](https://learn.microsoft.com/en-us/training/modules/manage-app-settings-app-config/4-reference-key-vault-secrets), the [local official module](assets/official-learn/manage-app-settings-app-config.html) and [lab](assets/official-learn/lab-manage-app-settings-app-config.html), [Python refresh lifecycle](https://learn.microsoft.com/en-us/azure/azure-app-configuration/enable-dynamic-configuration-python), and [Python feature evaluation semantics](https://learn.microsoft.com/en-us/azure/azure-app-configuration/feature-management-python-reference).

### 5.4 OpenTelemetry and distributed tracing - S3

![Trace tree: one trace has separate API, database, producer, and consumer spans; propagated context connects the consumer to its producer.](assets/diagrams/trace-tree.svg)

![Cross-service tracing connects the producer, message context, worker span, and observability export pipeline.](assets/diagrams/tracing-path.svg)

**OpenTelemetry** helps an application describe what it is doing so you can diagnose behavior across services. It is not the monitoring database itself: the application produces telemetry, and an exporter sends it to a destination such as Azure Monitor.

**Telemetry** is diagnostic data emitted while software runs. When a document query feels slow, one log line may say only that the request failed. Distributed tracing can instead show that the API spent most of its time waiting for the database, then failed while sending a message. The terms below describe the pieces needed to build that connected view.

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

**Read a slow-search trace like a UX timeline:** an incoming API span measures the server request, a child dependency span measures the database call, and a producer span measures the send operation. A long database child suggests a dependency bottleneck; a long parent with short children suggests uninstrumented work, waits, or application processing. <mark class="study-highlight">Do not add all child durations as though they were sequential: concurrent calls overlap.</mark> Server duration is not the whole browser experience either; DNS, download time, rendering, and client-side work can exist outside that server span. A histogram/percentile describes a population of timings; a trace explains one particular timing.

A trace follows one distributed operation. Spans represent work within it. A new random trace for every hop fragments the investigation. **Context propagation** carries identifiers and trace information across a boundary so the next service can continue the same trace. Supported HTTP instrumentation can carry this in headers; a queue producer and consumer need an appropriate message-property propagation path.

**Keep identifiers straight:** the trace ID identifies the distributed operation; a span ID identifies one timed step; the propagated parent span ID tells the receiver which step preceded it. A business document/order ID answers a domain question, not a parentage question. Trace context is also not an access token and grants no data access. For messaging, supported instrumentation may represent batching or multiple causal relationships using links rather than a single simple parent tree; inspect the framework's actual behavior before declaring every non-parent relationship broken.

<details>
<summary>Follow one request through the tracing pipeline</summary>

Suppose API request A starts a trace. Inside its request span, the API starts a database span and then a message-producer span. The producer injects trace context into the message. Later, the worker extracts it and creates a consumer span in that context. These spans can have different span IDs while sharing the same trace ID and meaningful parent relationships.

An instrumented library or your own code creates the spans. The SDK's **provider** controls tracing configuration, a **processor** handles completed spans, and an **exporter** sends them to the destination. Think "create -> configure/record -> process -> send," not one magic monitoring switch. A console exporter prints locally; it does not send anything to Application Insights. A batched export pipeline can introduce delay before a completed span appears remotely.

Sampling is another reason a span may not appear. If a hypothetical policy retains only 10 of 100 request spans, counting those stored spans returns 10, not the original 100. Sampling behavior and weights depend on the configured pipeline; use suitable metrics or documented sampling-aware aggregation rather than guessing a multiplier. Keeping every error is not guaranteed merely because sampling is enabled.

**Common mistake:** adding a business field such as `order_id` to two unrelated spans helps search for both but does not connect their trace parents. Propagate the tracing context as well. [W10](03-lab-workbook.md#w10-real-local-trace-propagation-and-kql-metric-aggregates) supplies the runnable local producer/consumer example and shows the actual trace and parent IDs.

</details>

**Connect the example to a destination:** a **distribution**, often shortened to **distro**, bundles OpenTelemetry components and defaults. Microsoft's [current enablement guide](https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-enable?tabs=python) recommends the **Microsoft OpenTelemetry Distro** for new adoption. Its Python package is `microsoft-opentelemetry` (Python 3.10 or later), initialized with `use_microsoft_opentelemetry` from `microsoft.opentelemetry`.

The same documentation says existing **Azure Monitor OpenTelemetry Distro** users do not need to take action. The illustrative snippet below retains that supported path: install `azure-monitor-opentelemetry`, then supply your intended Application Insights connection string through `APPLICATIONINSIGHTS_CONNECTION_STRING`. This string routes telemetry; it is not an application managed identity. See the [package reference](https://learn.microsoft.com/en-us/python/api/overview/azure/monitor-opentelemetry-readme?view=azure-python) for this example's API. Do not install the new package and assume the old import belongs to it.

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

Initialize once early in the process. Choose one distro's setup; do not initialize both distributions or add a second export pipeline to "complete" this example. Azure Functions has host-specific instrumentation guidance, so do not paste a standalone-app initializer into every Function. `get_tracer` obtains the tracer used by this code; `start_as_current_span` times the enclosed work and makes its context available to nested instrumented calls. `set_attribute` adds a diagnostic field. Review framework/library instrumentation support; installing a package does not prove that all downstream calls are captured.

**What this snippet does—and does not—demonstrate:** `configure_azure_monitor` configures the supported existing-distro pipeline. The environment lookup must supply the destination's connection string; a missing variable fails before tracing starts. `get_tracer("ai200.retrieval")` names this instrumentation scope, not the deployed service resource. Entering the `with` block starts a current span and leaving it ends that span, allowing processing/export. The example records a store attribute but performs no actual retrieval, so do not expect a database dependency span from these lines alone. A successful run normally prints nothing; with functioning export, the completed custom span becomes queryable after export/ingestion delay. Its table placement depends on span kind and exporter mapping, so an internal custom span need not appear as an incoming `AppRequests` row.

**Resource attributes answer “which deployment?”:** use a stable service name, meaningful service version, and supported environment resource attributes so API and worker telemetry can be separated. A resource describes the producer of telemetry; a span attribute describes one operation. Naming every service `unknown_service` makes a distributed view difficult to interpret. Naming each request as a different service fragments it in the opposite direction. Set these deliberately through the chosen distro's supported configuration; the tracer's scope name does not replace them.

!!! warning
    <mark class="study-highlight">Use bounded, non-sensitive attributes. Never put secrets, raw prompts, or customer document content into telemetry by default.</mark>

**Privacy and cardinality are separate checks:** a safe field can still have **high cardinality**, meaning very many distinct values. Status categories such as `success`/`failure` or a small store-type set make useful metric dimensions; a unique request ID per metric series produces excessive series and poor aggregation. A trace ID can be appropriate for finding a particular operation without becoming a metric label. Conversely, a field with only a few values can still be sensitive. Review attributes, exception messages, URLs/query strings, and automatically collected fields, then apply redaction, retention, access controls, and collection limits. Do not propagate customer content as tracing baggage merely to make it convenient to search.

For asynchronous workers, propagate/extract context in message properties using the supported framework/SDK path, then create the consumer span in that context. <mark class="study-highlight">A business correlation ID is useful, but by itself does not establish OpenTelemetry parentage.</mark>

Sampling and ingestion delay affect what is visible. Duplicate instrumentation/export pipelines can duplicate telemetry. Missing spans can mean broken propagation, sampling, unsupported instrumentation, exporter configuration, or network/auth problems.

**Tracing checkpoint.** The API and worker both export spans, but a single-message operation appears as two unrelated traces. Which evidence distinguishes broken propagation from exporter failure or sampling? How would your investigation change if no remote spans appeared?

<details>
<summary>Answer and reasoning</summary>

First verify the operation actually ran and the spans ended. In the existing local [W10](03-lab-workbook.md#w10-real-local-trace-propagation-and-kql-metric-aggregates) path, inspect the captured trace/parent IDs; a no-op provider produces no exported record. If both services have spans but different trace IDs, inspect inject/extract, the intended parent/link relationship, and any message-property transformation between them. A shared business ID alone does not establish that relationship. If local spans exist but nothing arrives remotely, check the selected destination, exporter diagnostics, endpoint reachability, authentication where configured, and the query time/resource scope. <mark class="study-highlight">If only a subset is missing, examine sampling and instrumentation support before adding another exporter.</mark> Let the supported shutdown/flush lifecycle finish when testing short-lived processes; abruptly killing a process can discard buffered telemetry.

</details>

[W10](03-lab-workbook.md#w10-real-local-trace-propagation-and-kql-metric-aggregates) demonstrates a local producer/consumer trace with real inject/extract calls, a service resource name, and a captured error. It also distinguishes a propagated parent context from a user/business identifier and shows why a no-op tracing API alone exports nothing.

**References:** [S-OTEL](https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-enable?tabs=python), [S-OTEL-PY](https://learn.microsoft.com/en-us/python/api/overview/azure/monitor-opentelemetry-readme?view=azure-python), [S-PROPAGATION](https://opentelemetry.io/docs/languages/python/propagation/).

**Official reading alongside this explanation:** [spans and traces](https://learn.microsoft.com/en-us/training/modules/instrument-app-opentelemetry/4-configure-spans-traces), [export pipeline](https://learn.microsoft.com/en-us/training/modules/instrument-app-opentelemetry/5-export-telemetry-azure-monitor), the [local official module](assets/official-learn/instrument-app-opentelemetry.html) and [lab](assets/official-learn/lab-instrument-app-opentelemetry.html). Those training examples use the supported `azure-monitor-opentelemetry` path; the current enablement guide above governs the new-adoption recommendation. These are alternative setup paths, not consecutive initialization steps.

### 5.5 KQL for logs and metrics - S4

![KQL interpretation pipeline: select the correct table, filter time and resource, transform with known cardinality, and interpret sampling and aggregation weights.](assets/diagrams/kql-pipeline.svg)

![Synthetic metric arithmetic: group sums 100 and 2700 with counts 1 and 9 yield a weighted mean of 280, not the unweighted mean of means 200.](assets/diagrams/weighted-mean.svg)

**Kusto Query Language (KQL)** lets you ask questions of collected telemetry. Start with a **table**, such as `AppRequests`, whose rows are request records and whose columns contain fields such as time and duration. Each pipe (`|`) sends the previous step's tabular result into the next operator. Unlike a sequence of service calls, this describes how one query transforms data.

**Picture a row before writing a query:** one incoming request record might contain a timestamp, request name, result code `"500"`, duration `820` milliseconds, success `false`, service name, and operation ID. It is not the entire trace in one row. An outgoing database call is a separate dependency record, and a diagnostic log is another record again. A `Properties` dynamic column holds additional structured fields rather than adding a permanent column for every custom attribute. Inspect table schema and a few representative records before assuming a field's name, type, or meaning.

Read `table | where ... | project ...` as "start with records, keep matching rows, then keep these columns." `where` filters rows; `project` selects/renames columns; `extend` adds calculated columns; `order by` sorts; `summarize` groups rows and calculates aggregates. Filter early to limit unnecessary work, especially by time and application/resource when tables contain several sources.

**Track the shape through the pipes:** `where` leaves the columns available but reduces rows; `project` can remove a column you later need; `summarize` replaces individual records with one row per grouping key and only the aggregates/group keys you requested. This is why a query cannot use a request's individual `ResultCode` after a summary that did not retain it. `extend` adds a value per current row, so extending after a summary computes a value per group, not per original request. These are analysis transformations, not updates to stored telemetry.

!!! note
    These examples use **Log Analytics workspace tables** such as `AppRequests` and `AppDependencies`. Application Insights resource-context queries may use `requests`/`dependencies` with different column names. Do not mix schemas.

**Start with failed requests:** `ago(1h)` means one hour before the query's current time. The first filter keeps recent records; `Success == false` keeps failures. `project` selects the diagnostic fields, and descending time shows the newest first. `OperationId` is the correlation field used later to connect request and dependency records.

```kusto
AppRequests
| where TimeGenerated > ago(1h)
| where Success == false
| project TimeGenerated, Name, ResultCode, DurationMs, OperationId
| order by TimeGenerated desc
```

**Expected result:** one row per retained failed request with the five projected columns, newest first. Ten matching records produce ten rows; this query does not group them or calculate a failure percentage. <mark class="study-highlight">No results can mean no matching failures, the wrong resource/time range, delayed ingestion, sampling, or absent collection.</mark> Start by confirming that any recent request telemetry exists before interpreting an empty failure table as a healthy application.

**Then look for a trend:** `summarize ... by` produces one row per group. `bin(TimeGenerated, 5m)` groups timestamps into five-minute intervals, and `AppRoleName` separates application roles/services. `ObservedRows` and `P95Ms` are names assigned to the calculated results. A percentile describes a distribution, not the duration of a particular request.

```kusto
AppRequests
| where TimeGenerated > ago(24h)
| summarize ObservedRows=count(),
            P95Ms=percentile(DurationMs, 95)
    by bin(TimeGenerated, 5m), AppRoleName
| order by TimeGenerated asc
```

**Interpret the chart honestly:** each output row is a five-minute/service group, not a request. A P95 of 900 ms means approximately 95% of the observed durations are at or below that value; it is not an average of 900 ms or a promise to every user. Sparse traffic makes tail estimates less stable. Bins with no rows are not automatically emitted as zero-valued groups. Sorting ascending helps a time-series visualization run from older to newer points; it does not change the aggregate values.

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

**From query to operational screen:** a **dashboard** pins concise visual summaries for “is the service healthy now?” A **workbook** combines text, queries, charts, and parameters for an investigation, such as choosing a service and time range before exploring failures and dependencies. A chart depends on its query's row shape: a per-service rate for one hour is not a five-minute trend until the query groups by time. Display units, time range, and whether counts are observed or weighted so the viewer does not have to guess.

**From screen to action:** an **alert rule** evaluates a signal on a schedule against a condition; an **action group** defines notification/action destinations. Neither is the workbook or the repair itself. A log-search alert needs the correct query scope, lookback window, evaluation frequency, and a condition matching its output—“number of result rows” is not automatically the numeric failure-rate column. A metric alert uses a metric signal rather than assuming every number must come from KQL. Choose meaningful minimum traffic and persistence where supported: one failed request out of one has a 100% rate but different operational significance from thousands of failures. Test the signal and notification route, and document who responds. Evaluate no-data separately; silence can mean a broken collection pipeline.

**References:** [S-KQL](https://learn.microsoft.com/en-us/kusto/query/tutorials/learn-common-operators), [S-SCHEMA](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/apprequests), [S-APPMETRICS](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/appmetrics), [S-AZUREMETRICS](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/azuremetrics).

**Official reading alongside this explanation:** [basic KQL](https://learn.microsoft.com/en-us/training/modules/analyze-telemetry-logs-metrics/2-write-basic-kql-queries), [dashboards](https://learn.microsoft.com/en-us/training/modules/analyze-telemetry-logs-metrics/4-build-dashboards-app-telemetry), [workbooks](https://learn.microsoft.com/en-us/training/modules/analyze-telemetry-logs-metrics/5-create-workbooks-interactive-analysis), [alerts](https://learn.microsoft.com/en-us/training/modules/analyze-telemetry-logs-metrics/6-set-alerts-app-failures-anomalies), the [local official module](assets/official-learn/analyze-telemetry-logs-metrics.html) and [lab](assets/official-learn/lab-analyze-telemetry-logs-metrics.html), and the [AppMetrics](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/appmetrics) / [AzureMetrics](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/azuremetrics) schema references. The local lab's resource-context names must be translated deliberately when using the workspace-schema examples here.

### 5.6 A reusable troubleshooting method

![Evidence-led diagnosis loop: observe, test a hypothesis, make one controlled change, and verify the original symptom.](assets/diagrams/diagnosis-loop.svg)

State the symptom and scope. Check recent changes. Trace one affected operation. Compare platform health, application logs, dependency telemetry, and service metrics. <mark class="study-highlight">Form a specific hypothesis, make the smallest justified correction, and verify both recovery and the absence of a new failure.</mark>

**Turn "it is slow" into a testable statement:** for example, "tenant A's document searches became slower after the new revision, while other tenants stayed stable." Choose a matching time interval, inspect one trace, and compare database query work, throttling, and connection usage. A **hypothesis** is a proposed cause that evidence can support or reject, such as "the new filter stopped the vector index being used." State what you expect to observe before changing the setting.

| Symptom | Distinguish before fixing |
|---|---|
| 403 after deployment | Principal, data-plane role/scope, policy, network restrictions |
| Slow vector retrieval | Connection setup, query plan, filters, index/metric, memory/I/O |
| Repeated messages | Side-effect failure, lock expiry, settlement failure, replay/idempotency |
| Missing trace continuation | Propagation versus sampling versus exporter failure |
| New setting not visible | Label/selection, refresh invocation/interval, cached process variable |
| Stale answer after document update | Source update, index update, cache invalidation, versioned key |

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

**Separate immediate recovery from proof:** retries can hide a transient failure, and a quiet dashboard can hide missing data. Compare the original symptom under comparable load and inputs, inspect safe service evidence, and check that another instance or tenant did not regress. For configuration and rotation, observe more than one consumer and the next refresh boundary. For a trace repair, verify identifiers and parent/link relationships, not just that two spans exist. For an alert, verify both its computed signal and the action group's delivery.

When you can explain these distinctions and reproduce their fixes in the workbook, you are moving beyond fundamentals toward the developer proficiency AI-200 measures.

<mark class="study-highlight">For each repair, repeat the original failing operation under comparable conditions, check correctness and authorization as well as speed, and inspect for new errors.</mark> Record enough safe evidence to distinguish a real fix from a temporary quiet period. The labs and worked examples provide practice with these boundaries; reading the descriptions is not a substitute for demonstrating them.

**Check your reasoning before moving on.** For each observation, name the next boundary to inspect and what would prove recovery:

1. A token is obtained, but the secret read fails.
2. The provider contains `8`, but the request still uses `5`.
3. API and worker spans share a document ID but have different trace IDs.
4. A join rewrite doubles the dashboard's request count.

<details>
<summary>Answer and reasoning</summary>

1. Check the actual principal, audience, required data permission/scope, and network evidence; token acquisition alone does not prove access. Repeat the permitted secret read as the deployed caller.
2. Locate the copied variable or client configuration after checking the provider; rotating credentials does not refresh it. Verify the next request actually uses `8`.
3. Inspect carried context and supported parent/link handling; a business ID alone is not propagation. Verify the intended causal identifiers rather than merely finding two spans.
4. Compare base request IDs/weights with join cardinality before announcing a traffic surge. Verify the corrected count on a small known case and then the original query scope.

</details>
