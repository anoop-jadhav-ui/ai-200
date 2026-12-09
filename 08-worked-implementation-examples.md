# Worked implementation examples

[Start page](README.md) | [Concept guide](02-study-guide.md) | [Labs](03-lab-workbook.md) | [Challenge paper](09-practice-exam-c.md)

These are required companions to the conceptual guide, not additional exam domains. Each example identifies the relevant objective, prerequisites, expected result, and a modification to attempt without looking at the solution.

**Execution boundary:** W5, W10, and W13 have local-only routes. W11-W12 supply complete application files and recovery paths; W14 needs PostgreSQL with pgvector. Cloud commands are learner-run recipes, not deployments performed while writing these materials. Use a dedicated study environment and synthetic data. These are bounded teaching applications, not production-complete platforms.

Use an exercise folder and virtual environment. Install only the packages for the example being attempted. Replace uppercase placeholders and required environment variables with your lab values; never paste credentials into these Markdown files.

## W1 - ACR build, container test, and conditional push

![Build and release decision: publish only after the container test succeeds; deployment remains a separate operation.](assets/diagrams/acr-gate.svg)

**Objectives:** C1, C2. **Use with:** L2. **Prerequisites:** L0's `app.py` and L2's Dockerfile in the build context; an authorized study ACR.

Save this as `acr-task.yaml` beside those files:

```yaml
version: v1.1.0
steps:
  - id: build
    build: -t {{.Run.Registry}}/ai200-api:{{.Run.ID}} .
  - id: test
    cmd: >-
      {{.Run.Registry}}/ai200-api:{{.Run.ID}}
      python -c "import app; assert app.PORT == 8080"
    when: ["build"]
  - id: publish
    push:
      - "{{.Run.Registry}}/ai200-api:{{.Run.ID}}"
    when: ["test"]
```

From that exercise directory, use the commands for your shell:

```bash
az acr run --registry YOUR_REGISTRY --file ./acr-task.yaml .
```

```powershell
az acr run --registry YOUR_REGISTRY --file .\acr-task.yaml .
```

**Reasoning:** `build` creates an image; `cmd` runs the built image with a test command; `push` is gated on successful test completion. The test imports the actual study application and checks its default port; it is not an HTTP/integration test. `Run.ID` supplies a run-specific tag, but a tag is still movable unless protected by policy; use a digest for exact content identity.

**Expected:** all three steps succeed and the run's image tag is available. To test the gate, change the assertion to a deliberately wrong value and use a new task run: test must fail and publish must not run.

**Without notes:** explain why `when` is different from a commit/base-image trigger. Extend the test to check another harmless application property.

**Failure clues:** task data-plane permissions, source context, Dockerfile location, image naming, and task logs. ABAC-enabled registries have different role requirements; assigning only legacy AcrPush/AcrPull may not work.

**Sources:** C-TASK-YAML, C-ACR-AUTH.

## W2 - Read an actual Container Apps event-scale configuration

![Container Apps map: identify the environment, revision, replicas, and KEDA rule before reading the scale configuration.](assets/diagrams/aca-concepts.svg)

**Objectives:** C4, C5, C7. **Use with:** L4.

This is a **configuration fragment**, not a complete ARM template or a file to deploy unchanged. It assumes the app has a system-assigned identity, access to the named registry is configured separately, and the Service Bus queue exists.

```yaml
properties:
  configuration:
    activeRevisionsMode: Single
  template:
    containers:
      - name: worker
        image: YOUR_REGISTRY.azurecr.io/ai200-worker:YOUR_RELEASE
        env:
          - name: SERVICEBUS_NAMESPACE
            value: YOUR_NAMESPACE.servicebus.windows.net
          - name: SERVICEBUS_QUEUE
            value: ingest
        resources:
          cpu: 0.25
          memory: 0.5Gi
    scale:
      minReplicas: 0
      maxReplicas: 2
      rules:
        - name: queue-backlog
          custom:
            type: azure-servicebus
            metadata:
              namespace: YOUR_NAMESPACE
              queueName: ingest
              messageCount: "5"
            identity: system
```

**Read it carefully:** the scaler's namespace metadata is a namespace name; the Python client environment value is a fully qualified namespace. `messageCount` is the scaler's target metadata, not a setting that changes the worker's receive batch size. Minimum zero permits scale-in to zero; queue events can reactivate it. Maximum two caps replica count, not the queue's total size.

The worker image must actually contain a running receiver loop; the health API image alone will not process messages. The selected identity needs supported scaler access and the worker's receive access; also configure image-pull access separately. Current Container Apps/KEDA support and identity syntax should be checked before deploying.

**Expected:** a controlled queue backlog causes worker activation, successful receive/settle, and eventual scale-in within configured polling/cooldown behavior. Replica creation without message processing is not success.

**Without notes:** find the settings for namespace, queue, auth, target, min/max, and revision mode. Explain how worker concurrency and per-replica pools can still overload PostgreSQL with only two replicas.

**Sources:** C-SCALE, C-REV.

## W3 - Cosmos SDK write, point read, filtered vector query, and RU accounting

![Cosmos DB access map: an item belongs to a container and a point read supplies both ID and partition key.](assets/diagrams/cosmos-model.svg)

![Paginated RU accounting: total the charges from every response page, rather than only the last page.](assets/diagrams/cosmos-ru.svg)

**Objectives:** D1-D3. **Use with:** L8.

**Prerequisites:** `azure-cosmos`, `azure-identity`; required `COSMOS_ENDPOINT`; database `ai200`; container `chunks` partitioned by `/tenantId` with the guide's three-dimensional cosine/flat vector policy and matching index policy. Principal needs native Cosmos data access. This writes synthetic items to that existing container.

```python
from decimal import Decimal
import os
from azure.cosmos import CosmosClient
from azure.identity import DefaultAzureCredential

charges = []

def record_charge(headers, response):
    value = headers.get("x-ms-request-charge")
    if value is not None:
        charges.append(Decimal(value))

with DefaultAzureCredential() as credential:
    with CosmosClient(os.environ["COSMOS_ENDPOINT"], credential=credential) as client:
        container = client.get_database_client("ai200").get_container_client("chunks")
        for item_id, tenant, vector in [
            ("w3-a1", "tenant-a", [1.0, 0.0, 0.0]),
            ("w3-a2", "tenant-a", [0.8, 0.2, 0.0]),
            ("w3-b1", "tenant-b", [1.0, 0.0, 0.0]),
        ]:
            container.upsert_item({
                "id": item_id,
                "tenantId": tenant,
                "exercise": "w3",
                "text": "synthetic study chunk",
                "embedding": vector,
            })

        container.read_item(
            item="w3-a1", partition_key="tenant-a", response_hook=record_charge
        )
        if not charges:
            raise RuntimeError("No RU metadata observed; inspect SDK diagnostics.")
        print("Point-read response RUs:", sum(charges))
        charges.clear()

        rows = list(container.query_items(
            query=(
                "SELECT TOP 2 c.id, c.tenantId, "
                "VectorDistance(c.embedding, @v) AS distance "
                "FROM c WHERE c.tenantId = @t AND c.exercise = @exercise "
                "ORDER BY VectorDistance(c.embedding, @v)"
            ),
            parameters=[
                {"name": "@v", "value": [1.0, 0.0, 0.0]},
                {"name": "@t", "value": "tenant-a"},
                {"name": "@exercise", "value": "w3"},
            ],
            partition_key="tenant-a",
            response_hook=record_charge,
            populate_query_metrics=True,
        ))
        if not charges:
            raise RuntimeError("No query RU metadata observed; inspect SDK diagnostics.")
        assert [row["id"] for row in rows] == ["w3-a1", "w3-a2"]
        print("Query response RUs observed:", sum(charges))
```

**Expected:** only tenant-a items in the expected ranking and positive measured request charges. Do not hard-code an expected RU value: item size, indexing, consistency, query, and service behavior affect it. The hook accumulates charge headers exposed by the SDK for the operation; use service diagnostics for complete billing/retry analysis.

`list(...)` forces iteration of this bounded teaching result. A production query can stream pages instead. Observe costs for every page rather than reading a last-response header once and assuming it is the entire logical query.

**Without notes:** add another authorized item, explain `upsert` versus create, and compare the point read with a query for the same ID. Do not use upsert as a concurrency-control mechanism: conditional ETag writes or suitable transactions address different requirements.

**Sources:** D-COSMOS-PY, D-COSMOS-API, D-COSMOS-METRICS, D-COSMOS-VECTOR.

## W4 - PostgreSQL parameterized retrieval and bounded pooling

![SQL parameter boundary: the driver keeps bound values separate from the query structure; retain the tenant filter.](assets/diagrams/py-binding.svg)

**Objectives:** D5-D10. **Use with:** L9.

**Prerequisites:** `psycopg[binary,pool]`, `pgvector`, `numpy`; the L9 table/data and enabled `vector` extension. Supply a secure `PG_CONNINFO` using lab credentials or a correctly refreshed authentication integration. On Azure require verified TLS (for example `sslmode=verify-full` with the appropriate trusted root configuration). For the local-only container, use its localhost endpoint and local settings instead.

```python
import os
import numpy as np
from pgvector.psycopg import register_vector
from psycopg_pool import ConnectionPool

def configure_connection(connection):
    register_vector(connection)
    connection.commit()

with ConnectionPool(
    conninfo=os.environ["PG_CONNINFO"],
    min_size=1,
    max_size=4,
    timeout=5,
    configure=configure_connection,
) as pool:
    pool.wait(timeout=10)
    with pool.connection() as connection:
        rows = connection.execute(
            """
            SELECT chunk_id, embedding <=> %s AS distance
            FROM ai200_chunks
            WHERE tenant_id = %s
            ORDER BY embedding <=> %s
            LIMIT %s
            """,
            (
                np.array([1.0, 0.0, 0.0], dtype=np.float32),
                "tenant-a",
                np.array([1.0, 0.0, 0.0], dtype=np.float32),
                3,
            ),
        ).fetchall()
        assert [row[0] for row in rows] == ["a1", "a2", "a3"]
```

**Reasoning:** the configure callback registers the vector adapter for each newly created pooled connection and leaves it out of an open transaction. `%s` binds values; it is not Python string interpolation. The context returns the connection and commits/rolls back the transaction appropriately.

`max_size=4` is per pool/process, not a global database limit. If a deployment can run 8 processes with one such pool each, budget up to 32 connections before other users, overlapping revisions, background jobs, and headroom.

**Expected:** the L9 ordering, no tenant-b result, and reusable bounded connections. To compare plans use the matching cosine HNSW index, but expect a tiny table may legitimately scan.

**Without notes:** write a query returning content as well, then run `EXPLAIN (ANALYZE, BUFFERS)` on a safe equivalent SELECT. Explain when `SET LOCAL hnsw.ef_search = ...` applies and why a transaction-local setting does not configure every future pooled request.

**Sources:** D-PSYCOPG, D-PGVECTOR, D-PG-TUNE, D-POOL.

## W5 - Reproduce cache invalidation's concurrency trap locally

![Concurrency timeline: a late reader can repopulate stale data after a writer commits and invalidates the cache.](assets/diagrams/cache-race.svg)

**Objective:** D11. **Use with:** L10. **Prerequisites:** Python standard library only.

This deterministic interleaving models a cache race without requiring threads or Redis. It is not a Redis API emulator.

```python
source = {"version": 1, "value": "old"}
cache = {}

reader_snapshot = dict(source)
source.update(version=2, value="new")
cache.pop("document", None)
cache["document"] = reader_snapshot["value"]
assert cache["document"] == "old"
assert source["value"] == "new"

versioned_cache = {
    ("document", 1): "old",
    ("document", 2): "new",
}
current_version = source["version"]
assert versioned_cache[("document", current_version)] == "new"
```

**What happened:** reader reads old -> writer commits new and invalidates -> reader fills old. TTL can bound the residence of this stale value but cannot prevent the interleaving.

The second part only illustrates versioned lookup **when the caller obtains an authoritative current version**. A stale cached version pointer can reintroduce the problem. For strict latest-after-commit reads, consider bypassing the cache or a genuinely coordinated source/version design; do not claim that adding a version string automatically solves distributed consistency.

**Redis follow-up:** observe TTL -1/-2, repeat `SET` with/without expiry, compare expiry to memory-pressure eviction, and add an isolation/version prefix to cache keys. Do not treat temporary Redis failure as proof that the underlying source has no record.

**Without notes:** identify every possible point at which the reader/writer ordering changes the result. State whether the requested freshness is strict or eventual before proposing a repair.

**Sources:** D-REDIS-TTL, D-REDIS-SET, D-REDIS-PY.

## W6 - Service Bus send, validate, renew, settle, and inspect DLQ

![Settlement map: choose complete, abandon, defer, or dead-letter according to the durable processing outcome.](assets/diagrams/servicebus-settlement.svg)

**Objective:** I1. **Use with:** L6. **Prerequisites:** `azure-servicebus`, `azure-identity`; existing non-session queue `ingest`; `SERVICEBUS_NAMESPACE` set to the FQDN; sender/receiver data access.

First, save this complete local transaction helper as `ledger.py`:

```python
from contextlib import closing
import sqlite3

def apply_once(database_path, operation_id, document_id):
    with closing(sqlite3.connect(database_path)) as connection:
        with connection:
            connection.execute(
                "CREATE TABLE IF NOT EXISTS processed (operation_id TEXT PRIMARY KEY)"
            )
            connection.execute(
                "CREATE TABLE IF NOT EXISTS effects "
                "(operation_id TEXT PRIMARY KEY, document_id TEXT NOT NULL)"
            )
            inserted = connection.execute(
                "INSERT OR IGNORE INTO processed (operation_id) VALUES (?)",
                (operation_id,),
            ).rowcount
            if inserted:
                connection.execute(
                    "INSERT INTO effects (operation_id, document_id) VALUES (?, ?)",
                    (operation_id, document_id),
                )
            return bool(inserted)
```

The ledger and synthetic business effect are in **one SQLite transaction**. `closing` also releases the database handle; SQLite's transaction context alone does not close it. This demonstrates one local worker using a durable file; separate Container Apps replicas with separate files do not share that ledger. A production multi-replica design needs an appropriate shared transactional/idempotency mechanism.

Save/run a sender in the same exercise folder:

```python
import json
import os
from azure.identity import DefaultAzureCredential
from azure.servicebus import ServiceBusClient, ServiceBusMessage

with DefaultAzureCredential() as credential:
    with ServiceBusClient(
        os.environ["SERVICEBUS_NAMESPACE"], credential
    ) as client:
        with client.get_queue_sender(queue_name="ingest") as sender:
            sender.send_messages(ServiceBusMessage(
                json.dumps({"operation_id": "w6-op-1", "document_id": "doc-1"}),
                message_id="w6-send-1",
                content_type="application/json",
            ))
```

Then save/run this receiver beside `ledger.py`:

```python
import json
import logging
import os
from azure.identity import DefaultAzureCredential
from azure.servicebus import AutoLockRenewer, ServiceBusClient
from ledger import apply_once

logging.basicConfig(level=logging.INFO)

with DefaultAzureCredential() as credential:
    with ServiceBusClient(
        os.environ["SERVICEBUS_NAMESPACE"], credential
    ) as client:
        with client.get_queue_receiver(
            queue_name="ingest", max_wait_time=5, prefetch_count=0
        ) as receiver:
            with AutoLockRenewer(max_lock_renewal_duration=120) as renewer:
                for message in receiver.receive_messages(
                    max_message_count=5, max_wait_time=5
                ):
                    renewer.register(receiver, message)
                    try:
                        payload = json.loads(b"".join(message.body).decode("utf-8"))
                        if not isinstance(payload, dict):
                            raise ValueError("Expected an object")
                        operation_id = payload["operation_id"]
                        document_id = payload["document_id"]
                        if not all(
                            isinstance(value, str) and value
                            for value in (operation_id, document_id)
                        ):
                            raise ValueError("Expected nonempty identifiers")
                    except (ValueError, KeyError) as error:
                        logging.warning("Invalid lab message: %s", type(error).__name__)
                        receiver.dead_letter_message(
                            message,
                            reason="InvalidPayload",
                            error_description="Expected operation_id/document_id strings.",
                        )
                        continue
                    changed = apply_once(
                        "ai200-ledger.sqlite3", operation_id, document_id
                    )
                    receiver.complete_message(message)
                    logging.info("Settled lab operation; effect_applied=%s", changed)
```

This handles the body encoding sent by the paired sender. Database, network, renewal, and settlement failures are not swallowed and reported as success. The bounded receiver exits after one receive batch; a hosted worker needs a suitable continuous receive/shutdown lifecycle.

**Expected:** one committed effects row. Publish the same operation again using a **different send message ID**, then receive it: the business effect remains one row even if broker send deduplication is enabled. A malformed body should move to the DLQ with `InvalidPayload`.

To select that queue's DLQ, use the same client pattern with:

```python
from azure.servicebus import ServiceBusSubQueue

with client.get_queue_receiver(
    queue_name="ingest",
    sub_queue=ServiceBusSubQueue.DEAD_LETTER,
    max_wait_time=5,
) as dlq_receiver:
    messages = dlq_receiver.peek_messages(max_message_count=5)
```

This last fragment assumes `client` is still open; peeking inspects without settling/replaying. Inspect reasons through the SDK; do not log arbitrary message contents.

**Without notes:** substitute `abandon_message` for Complete in a controlled test, explain which operation repeats, and demonstrate that a new process still sees the ledger's previous operation. Contrast these queue semantics with a session receiver and topic-subscription filters.

**Sources:** I-BUS-SDK, I-BUS, I-BUS-FILTER, I-BUS-SESSIONS.

## W7 - Actual Python Functions bindings and retry ownership

**Objectives:** I3, I4, D4. **Use with:** L7, L8.

### HTTP-to-Service Bus output binding

![Function ownership comparison: an output binding can fail outside the handler, unlike an explicit awaited SDK send.](assets/diagrams/functions-ownership.svg)

In a Python v2 Function project, use this complete `function_app.py`:

```python
import json
import logging
import azure.functions as func

app = func.FunctionApp(http_auth_level=func.AuthLevel.FUNCTION)

@app.route(route="ingest", methods=["POST"])
@app.service_bus_queue_output(
    arg_name="outgoing", queue_name="ingest", connection="ServiceBusConnection"
)
def ingest(req: func.HttpRequest, outgoing: func.Out[str]) -> func.HttpResponse:
    try:
        payload = req.get_json()
    except ValueError:
        logging.warning("Rejected invalid JSON in lab request")
        return func.HttpResponse("Expected JSON", status_code=400)
    if not isinstance(payload, dict) or not all(
        isinstance(payload.get(key), str) and payload[key]
        for key in ("operation_id", "document_id")
    ):
        logging.warning("Rejected invalid lab ingestion identifiers")
        return func.HttpResponse("Expected identifiers", status_code=400)
    outgoing.set(json.dumps({
        "operation_id": payload["operation_id"],
        "document_id": payload["document_id"],
    }))
    return func.HttpResponse("Accepted for processing", status_code=202)
```

Required package in `requirements.txt`: `azure-functions`. Use a supported extension bundle, for example this `host.json` in an appropriate current project:

```json
{
  "version": "2.0",
  "extensionBundle": {
    "id": "Microsoft.Azure.Functions.ExtensionBundle",
    "version": "[4.0.0, 5.0.0)"
  }
}
```

For a supported identity-based Service Bus connection, configure the app setting:

```text
ServiceBusConnection__fullyQualifiedNamespace=YOUR_NAMESPACE.servicebus.windows.net
```

Grant the executing identity **Azure Service Bus Data Sender** access. Configure a user-assigned identity using the extension's documented settings if selected. The `connection` decorator value is a **setting/prefix name**, not the literal namespace/secret. Ensure no conflicting exact connection-string setting overrides the intended prefix.

The queue must exist. Provide the hosting model's required storage/runtime settings separately. `host.json` version 2.0 does not mean you chose Azure Functions runtime v2 or Python model v1.

**Expected:** a valid lab request produces one output message; malformed requests return 400 and do not set an output. A 202 means accepted, not completed by a downstream worker. Binding writes occur through the host; if you need to catch the remote send failure inside your handler, use the SDK rather than assuming `outgoing.set` is a completed network send.

### Cosmos DB trigger wiring

![Checkpoint timeline: a crash after a durable effect but before checkpoint persistence can replay the change.](assets/diagrams/changefeed-replay.svg)

Use a **separate** Python v2 project for this complete trigger file:

```python
import logging
import azure.functions as func

app = func.FunctionApp()

@app.cosmos_db_trigger(
    arg_name="documents",
    database_name="ai200",
    container_name="chunks",
    connection="CosmosConnection",
    lease_container_name="leases",
    create_lease_container_if_not_exists=False,
)
def changed(documents: func.DocumentList) -> None:
    logging.info("Observed synthetic change batch; count=%s", len(documents))
```

Precreate `leases` with its documented partition-key requirements and authorize source read/change-feed plus lease coordination/writes. Configure `CosmosConnection__accountEndpoint` with the account endpoint and appropriate host storage settings. Do not ask a data-plane-only identity to create a container automatically.

This first sample **only observes changes**. Continue to W12 for the complete retry-enabled trigger, durable pending-batch journal, version-aware downstream updates, and explicit recovery/reconciliation commands.

| Trigger or operation | Who owns retry behavior? |
|---|---|
| Plain HTTP invocation | Caller/application policy; do not assume automatic function-level replay |
| Cosmos DB trigger | Supported function-level retry policy; configure and understand exhaustion |
| Service Bus trigger | Binding/broker settlement/redelivery and extension configuration |
| Event Grid delivery | Event subscription retry/TTL and handler integration |
| SDK call inside a function | SDK transport retry plus application logic; avoid uncontrolled nested retry multiplication |

A thrown exception, supported retry configuration, exhausted retries, and checkpoint behavior must be understood together. A processor library's at-least-once design is not proof that every Function-trigger failure is retried forever.

**Without notes:** identify the trigger, binding, configuration prefix, package, extension, runtime, permission, and expected failure behavior in each project.

**Sources:** I-FUNC-OUTPUT, I-FUNC-FEED, I-RETRIES, I-FUNCTIONS.

## W8 - Custom Event Grid publishing and filtering

![Event Grid map: choose the event envelope, configure filters, and account for at-least-once delivery and bounded retries.](assets/diagrams/eventgrid-delivery.svg)

**Objective:** I2. **Use with:** L7. **Prerequisites:** `azure-eventgrid`, `azure-identity`; a custom topic configured for the chosen schema, an existing matching subscription, topic publisher data access, and `EVENTGRID_ENDPOINT`.

```python
import os
from uuid import uuid4
from azure.core.messaging import CloudEvent
from azure.eventgrid import EventGridPublisherClient
from azure.identity import DefaultAzureCredential

with DefaultAzureCredential() as credential:
    with EventGridPublisherClient(
        os.environ["EVENTGRID_ENDPOINT"], credential
    ) as publisher:
        publisher.send([CloudEvent(
            source="/ai200/ingestion",
            type="Study.DocumentReady",
            id=str(uuid4()),
            subject="tenants/tenant-a/documents/doc-1",
            data={"documentId": "doc-1", "version": 2},
        )])
```

In the subscription, configure included event type `Study.DocumentReady` and subject prefix `tenants/tenant-a/`. An advanced-filter fragment could additionally require:

```json
{
  "advancedFilters": [
    {
      "operatorType": "NumberGreaterThan",
      "key": "data.version",
      "value": 1
    }
  ]
}
```

This is subscription filter configuration, not part of the published event body. Check schema compatibility in both directions. The publisher's successful send does not prove that the filtered handler ran.

**Expected:** matching event delivered, version 1/nonmatching subject filtered out, duplicates/out-of-order updates handled safely. A manual retry of the same logical event should preserve its stable event ID; generating a new ID on every retry defeats event-ID deduplication.

For a custom webhook rather than an Event Grid trigger, handle the **chosen schema's** validation protocol. Event Grid schema validationCode response and CloudEvents OPTIONS validation are not interchangeable. Neither by itself authorizes business access.

**Without notes:** distinguish publish failure, filter exclusion, endpoint-validation failure, delivery retry, and handler business failure.

**Sources:** I-EVENT-PY, I-FILTER, I-VALIDATE, I-VALIDATE-CLASSIC, I-EVENT.

## W9 - App Configuration defaults, labels, and repeated refresh

![Configuration order: load defaults before label overrides, update the sentinel last, then refresh consumers.](assets/diagrams/config-overlay.svg)

**Objective:** S2. **Use with:** L1. **Prerequisites:** provider/identity packages from L1 and a store with:

| Key | Label | Value |
|---|---|---|
| retrieval:k | No label | 3 |
| retrieval:k | study | 5 |
| sentinel | study | 1 |

```python
import os
import time
from azure.appconfiguration.provider import SettingSelector, WatchKey, load
from azure.identity import DefaultAzureCredential

with DefaultAzureCredential() as credential:
    with load(
        endpoint=os.environ["APPCONFIG_ENDPOINT"],
        credential=credential,
        selects=[
            SettingSelector(key_filter="retrieval:*", label_filter="\0"),
            SettingSelector(key_filter="retrieval:*", label_filter="study"),
            SettingSelector(key_filter="sentinel", label_filter="study"),
        ],
        refresh_on=[WatchKey("sentinel", label="study")],
        refresh_interval=10,
    ) as config:
        for _ in range(12):
            config.refresh()
            print("Synthetic retrieval limit:", int(config["retrieval:k"]))
            time.sleep(2)
```

**Expected:** 5, because the later matching study selector overlays the unlabeled default. During the bounded loop, change the study value to 7, then increment the **study-labeled** sentinel. A refresh check after the interval should observe the updated value. If the loop ends first, rerun it deliberately.

Watch the right label; changing an unlabeled sentinel does not demonstrate a watch on a study-labeled sentinel. Do not reverse selector order unintentionally. A typed application setting such as an integer must still be parsed/validated.

For Key Vault references, configure the provider's documented secret resolver/credential path and vault permissions separately; this sample intentionally handles nonsecret settings only.

**Without notes:** change the default while keeping the study override, predict the value, and prove that capturing `config["retrieval:k"]` once in another variable does not make that variable live.

**Sources:** S-CONFIG, S-REFRESH.

## W10 - Real local trace propagation and KQL metric aggregates

**Objectives:** S3, S4. **Use with:** L11.

### Producer and consumer spans without Azure

![Trace parentage: different spans share a trace ID, and producer context supplies the consumer's parent.](assets/diagrams/trace-tree.svg)

**Prerequisites:** `opentelemetry-api`, `opentelemetry-sdk`. This script deliberately uses a console exporter instead of Azure. Run it as a new process to avoid registering a second global provider.

```python
from opentelemetry import propagate, trace
from opentelemetry.context import Context
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import ConsoleSpanExporter, SimpleSpanProcessor
from opentelemetry.trace import SpanKind, Status, StatusCode

provider = TracerProvider(resource=Resource.create({"service.name": "ai200-local"}))
provider.add_span_processor(SimpleSpanProcessor(ConsoleSpanExporter()))
trace.set_tracer_provider(provider)
tracer = trace.get_tracer("ai200.worked-example")

carrier = {}
with tracer.start_as_current_span("publish", kind=SpanKind.PRODUCER) as producer:
    producer_context = producer.get_span_context()
    propagate.inject(carrier)

received_context = propagate.extract(carrier, context=Context())
with tracer.start_as_current_span(
    "process", context=received_context, kind=SpanKind.CONSUMER
) as consumer:
    assert consumer.get_span_context().trace_id == producer_context.trace_id
    assert consumer.parent.span_id == producer_context.span_id
    try:
        raise ValueError("Synthetic study failure")
    except ValueError as error:
        consumer.record_exception(error)
        consumer.set_status(Status(StatusCode.ERROR, "Synthetic study failure"))

provider.shutdown()
```

**Expected:** producer/consumer spans share a trace ID, the consumer's parent is the producer, and the consumer records an ERROR/event. The deliberate exception is handled here only to demonstrate telemetry recording; business processing must not silently report successful work afterward.

In real Service Bus integration, safely normalize message application-property keys/values into the text carrier expected by the propagator. Prefer supported instrumentation rather than double-instrumenting an already instrumented send/receive. Baggage is not a place for secrets or an authorization source.

The SDK/provider/exporter makes real spans; importing only the API and creating a no-op tracer is not an export pipeline. The Azure distro configures its own pipeline: do not copy this provider setup on top of it.

### Metrics are not all request rows

![Weighted-mean chart: the two synthetic aggregates below produce 280 when counts are respected, versus an incorrect 200 when row means are averaged.](assets/diagrams/weighted-mean.svg)

For a collected application metric aggregated in **AppMetrics**:

```kusto
AppMetrics
| where TimeGenerated > ago(1h)
| where Name == "retrieval.duration.ms"
| summarize MeasurementSum=sum(Sum), Measurements=sum(ItemCount)
    by bin(TimeGenerated, 5m), AppRoleName
| where Measurements > 0
| extend MeanMs=MeasurementSum / Measurements
```

For a supported platform **count** metric exported into **AzureMetrics**, using the actual metric name/resource selected in your workspace:

```kusto
AzureMetrics
| where TimeGenerated > ago(1h)
| where MetricName == "YOUR_COUNT_METRIC"
| summarize CountTotal=sum(Total)
    by bin(TimeGenerated, 5m), ResourceId
```

Do not sum gauge averages as though they are count totals. If supported exported rows contain the required aggregate fields, weight a mean by the contributing `Count`; check the metric's semantics, dimensions, units, and available aggregation. Export/collection must be configured and supported: an empty table does not prove zero service activity.

Use this **fully self-contained** KQL exercise to distinguish a weighted mean from a mean of means:

```kusto
datatable(MetricSum:real, Samples:long)
[
    100.0, 1,
    2700.0, 9
]
| summarize Total=sum(MetricSum), N=sum(Samples)
| extend CorrectMean=Total / N
```

Expected: Total **2800**, N **10**, CorrectMean **280**. The two row means are 100 and 300; their unweighted mean of 200 is wrong because the rows represent unequal observation counts. Read field meanings before doing arithmetic.

For request joins, prefer a `leftsemi` join if you only need requests that have a matching failure and do not need dependency columns. For exact counts in small synthetic exercises use `count_distinct(Id)`; understand that `dcount` is approximate. Keep time/resource filters on both inputs.

**Without notes:** remove extract/inject and predict the parent/trace result; write a weighted mean for two unequal-size aggregates; find unique failed requests without multiplying one request by its dependency count.

**Sources:** S-PROPAGATION, S-OTEL-PY, S-KQL, S-APPMETRICS, S-AZUREMETRICS.

## W11 - A continuous worker with a shared transactional ledger

![Worker settlement follows durable business success; uncertain completion can replay the committed operation.](assets/diagrams/servicebus-settlement.svg)

**Objectives:** C4, C5, D5, D10, I1. **Use with:** L4/L6. **Needs:** an existing `ingest` queue, PostgreSQL, TLS on Azure, and a receiver identity. This replaces a short-lived receive demonstration with a process that keeps running. Each process owns a bounded pool; separate replicas use the **same database**, not separate SQLite files.

Run this setup SQL as a database owner, not as the worker role. Grant an existing restricted runtime role only the shown data access. Use a separate database/schema from real applications.

```sql
CREATE ROLE study_worker LOGIN;
CREATE TABLE study_operations (
    operation_id text PRIMARY KEY,
    document_id text NOT NULL
);
CREATE TABLE study_effects (
    document_id text PRIMARY KEY,
    applied_count integer NOT NULL CHECK (applied_count > 0)
);
GRANT SELECT, INSERT ON study_operations TO study_worker;
GRANT SELECT, INSERT, UPDATE ON study_effects TO study_worker;
```

For this password-authenticated lab, set the role's synthetic password using the PostgreSQL client's **interactive** `\password study_worker`, not a literal in SQL history. Supply database CONNECT and schema USAGE if your database has revoked the defaults. Entra authentication is an alternative with its own PostgreSQL principal setup/token-refresh contract; a managed identity alone does not create that database role.

**Complete file: `worker.py`**

```python
import json
import logging
import os
import signal
import threading

import psycopg
from psycopg_pool import ConnectionPool
from azure.identity import DefaultAzureCredential
from azure.servicebus import AutoLockRenewer, ServiceBusClient
from azure.servicebus.exceptions import MessageLockLostError


class InvalidOperation(ValueError):
    pass


def parse_operation(raw):
    try:
        value = json.loads(raw)
    except (ValueError, UnicodeError) as error:
        raise InvalidOperation("Expected JSON") from error
    if not isinstance(value, dict) or not all(
        isinstance(value.get(key), str) and 0 < len(value[key]) <= 128
        for key in ("operation_id", "document_id")
    ):
        raise InvalidOperation("Expected bounded string identifiers")
    return value["operation_id"], value["document_id"]


def apply_operation(connection, operation_id, document_id):
    with connection.transaction():
        inserted = connection.execute(
            """INSERT INTO study_operations VALUES (%s, %s)
               ON CONFLICT (operation_id) DO NOTHING
               RETURNING operation_id""",
            (operation_id, document_id),
        ).fetchone()
        if inserted is None:
            previous = connection.execute(
                "SELECT document_id FROM study_operations WHERE operation_id=%s",
                (operation_id,),
            ).fetchone()
            if previous[0] != document_id:
                raise InvalidOperation("Operation ID reused for different content")
            return False
        connection.execute(
            """INSERT INTO study_effects VALUES (%s, 1)
               ON CONFLICT (document_id) DO UPDATE
               SET applied_count=study_effects.applied_count + 1""",
            (document_id,),
        )
    return True


def run():
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    stopping = threading.Event()
    for signum in (signal.SIGINT, signal.SIGTERM):
        signal.signal(signum, lambda *_: stopping.set())
    with (
        ConnectionPool(
            os.environ["PG_CONNINFO"],
            min_size=0, max_size=int(os.environ.get("POOL_MAX", "2")),
            timeout=10,
            kwargs={"connect_timeout": 5,
                    "options": "-c statement_timeout=15000 -c lock_timeout=5000"},
        ) as pool,
        DefaultAzureCredential() as credential,
        ServiceBusClient(
            os.environ["SERVICEBUS_NAMESPACE"], credential
        ) as client,
        client.get_queue_receiver(
            os.environ.get("SERVICEBUS_QUEUE", "ingest"),
            prefetch_count=0, max_wait_time=5,
        ) as receiver,
        AutoLockRenewer(max_lock_renewal_duration=180) as renewer,
    ):
        while not stopping.is_set():
            for message in receiver.receive_messages(
                max_message_count=1, max_wait_time=5
            ):
                renewer.register(receiver, message)
                try:
                    operation_id, document_id = parse_operation(
                        b"".join(message.body)
                    )
                    with pool.connection() as connection:
                        applied = apply_operation(
                            connection, operation_id, document_id
                        )
                    receiver.complete_message(message)
                    logging.info("Completed applied=%s", applied)
                except InvalidOperation:
                    logging.warning("Invalid operation; moving to DLQ")
                    receiver.dead_letter_message(
                        message, reason="InvalidOperation",
                        error_description="Invalid identifiers or ID reuse",
                    )
                except psycopg.Error as error:
                    logging.error("Database failure type=%s", type(error).__name__)
                    receiver.abandon_message(message)
                except MessageLockLostError:
                    logging.warning("Lock lost; committed work may replay")


if __name__ == "__main__":
    run()
```

Save these other two complete files alongside it:

```text
# requirements.txt
azure-identity>=1.17,<2
azure-servicebus>=7.12,<8
psycopg[binary,pool]>=3.2,<4
```

```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY worker.py .
USER 10001
CMD ["python", "-u", "worker.py"]
```

Install the requirements in your exercise virtual environment. Set `SERVICEBUS_NAMESPACE` to the **fully qualified** namespace, `SERVICEBUS_QUEUE=ingest`, and `PG_CONNINFO` to the restricted user's connection string. On Azure require `sslmode=verify-full` with a trusted CA; do not use `sslmode=disable`. Use your secure local environment mechanism, not a checked-in password. `python .\worker.py` waits for work until Ctrl+C; idle polls are not failures.

**Expected experiment:** send `{"operation_id":"op-1","document_id":"doc-1"}` twice using W6. SQL `SELECT * FROM study_effects` shows count **1**. A new `op-2` for `doc-1` makes count **2**. Reusing `op-1` for `doc-2` goes to the DLQ and does not change either effect. Stop after commit but before successful settlement: replay is still safe. A database outage abandons work; repeated failures can reach the queue's configured maximum delivery count, so inspect its DLQ after recovery.

The transaction includes the ledger and this **database** effect only. It cannot atomically commit an arbitrary external email/index write. That requires an outbox/inbox or a compatible idempotent external operation. Do not copy this guarantee to unrelated side effects. Long work also needs explicit renewal-failure handling and a shutdown grace period sized to its bounds.

**Without notes:** explain why inserting the ledger and committing it *before* the effect would lose work after a crash. Explain why two replicas can safely race on the same unique key.

**Sources:** I-BUS-SDK, D-PSYCOPG, C-SCALE. Complete hosting commands are in L4.

## W12 - Durable change projection, retry exhaustion, and reconciliation

![A checkpoint can lag a committed effect, so journaled batches and version-aware replay serve different purposes.](assets/diagrams/changefeed-replay.svg)

**Objectives:** D4, I3, I4. **Use with:** L8. Here the downstream representation is a **shared PostgreSQL projection table**, not the Redis cache in case 3. The same source-version rule applies; a Redis implementation needs an atomic Lua/transactional comparison rather than separate GET/SET. Source items use `{id, tenantId, version, text, deleted}`. Versions are positive monotonic **application** integers per tenant/document, not `_ts` or arrival order. Never reuse a version for different content.

Retain explicit tombstones (`deleted=true`) in the source and projection. Latest-version change feed does not supply a general physical-delete log. Removing a tombstone prematurely can let a delayed older update resurrect data.

Setup, as the schema owner:

```sql
CREATE ROLE study_projector LOGIN;
CREATE TABLE study_projection (
    tenant_id text NOT NULL,
    document_id text NOT NULL,
    version bigint NOT NULL CHECK (version > 0),
    content text NOT NULL,
    deleted boolean NOT NULL,
    PRIMARY KEY (tenant_id, document_id)
);
GRANT SELECT, INSERT, UPDATE ON study_projection TO study_projector;
```

Set its password interactively with `\password study_projector`; grant database CONNECT/schema USAGE where required, and securely create `ai200-pg-projector` in Key Vault for the restricted verified-TLS connection string.

Create a **separate Blob container** `pending-batches` as the setup identity. Give the Function identity Storage Blob Data Contributor at that container, access to the source/leases, and access to the restricted projection connection secret. This journal is not the Cosmos lease container and is not public.

**Complete file: `projection.py`**

```python
import hashlib
import json
import logging
import os


UPSERT = """
INSERT INTO study_projection
    (tenant_id, document_id, version, content, deleted)
VALUES (%s, %s, %s, %s, %s)
ON CONFLICT (tenant_id, document_id) DO UPDATE
SET version=excluded.version, content=excluded.content, deleted=excluded.deleted
WHERE study_projection.version < excluded.version
"""


def fields(document):
    tenant = document["tenantId"]
    identifier = document["id"]
    version = document["version"]
    deleted = document.get("deleted", False)
    content = document.get("text", "")
    if (
        not isinstance(tenant, str) or not tenant
        or not isinstance(identifier, str) or not identifier
        or type(version) is not int or not 0 < version <= 9_223_372_036_854_775_807
        or type(deleted) is not bool or not isinstance(content, str)
    ):
        raise ValueError("Invalid source projection contract")
    return tenant, identifier, version, "" if deleted else content, deleted


def project(connection, documents):
    with connection.transaction():
        for document in documents:
            values = fields(document)
            connection.execute(UPSERT, values)
            current = connection.execute(
                """SELECT version, content, deleted FROM study_projection
                   WHERE tenant_id=%s AND document_id=%s""",
                values[:2],
            ).fetchone()
            if current[0] == values[2] and tuple(current[1:]) != values[3:]:
                raise ValueError("Source version reused for different content")


def handle_batch(documents, journal, apply):
    body = json.dumps(documents, sort_keys=True, separators=(",", ":")).encode()
    name = hashlib.sha256(body).hexdigest() + ".json"
    journal.save(name, body)
    apply(documents)
    journal.remove(name)


class BlobJournal:
    def __init__(self, container):
        self.container = container

    def save(self, name, body):
        from azure.core.exceptions import ResourceExistsError
        try:
            self.container.upload_blob(name, body, overwrite=False)
        except ResourceExistsError:
            existing = self.container.download_blob(name).readall()
            if existing != body:
                raise ValueError("Journal content mismatch")

    def remove(self, name):
        from azure.core.exceptions import ResourceNotFoundError
        try:
            self.container.delete_blob(name)
        except ResourceNotFoundError:
            logging.info("Replay journal record already removed by another worker")

    def pending(self):
        for blob in self.container.list_blobs():
            yield blob.name

    def read(self, name):
        return json.loads(self.container.download_blob(name).readall())


def resources():
    import psycopg
    from azure.identity import DefaultAzureCredential
    from azure.storage.blob import ContainerClient
    from contextlib import ExitStack
    stack = ExitStack()
    try:
        credential = stack.enter_context(DefaultAzureCredential())
        container = stack.enter_context(ContainerClient(
            os.environ["JOURNAL_ACCOUNT_URL"], "pending-batches", credential
        ))
        connection = stack.enter_context(psycopg.connect(
            os.environ["PG_CONNINFO"], connect_timeout=5,
            options="-c statement_timeout=15000 -c lock_timeout=5000",
        ))
        return stack, BlobJournal(container), connection, credential
    except BaseException:
        stack.close()
        raise


def recover():
    stack, journal, connection, _ = resources()
    with stack:
        for name in journal.pending():
            project(connection, journal.read(name))
            journal.remove(name)
            logging.info("Recovered one pending batch")


def reconcile():
    from azure.cosmos import CosmosClient
    stack, journal, connection, credential = resources()
    with stack, CosmosClient(
        os.environ["COSMOS_ENDPOINT"], credential=credential
    ) as client:
        source = client.get_database_client("ai200").get_container_client("chunks")
        for page in source.query_items(
            query="SELECT * FROM c", enable_cross_partition_query=True
        ).by_page():
            handle_batch(list(page), journal, lambda rows: project(connection, rows))
            logging.info("Reconciled one source page")


if __name__ == "__main__":
    import argparse
    logging.basicConfig(level=logging.INFO)
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=["recover", "reconcile"])
    args = parser.parse_args()
    {"recover": recover, "reconcile": reconcile}[args.action]()
```

**Complete file: `function_app.py`** (a separate project from W7):

```python
import json
import logging
import azure.functions as func
from projection import handle_batch, project, resources

app = func.FunctionApp()


@app.retry(strategy="fixed_delay", max_retry_count="3", delay_interval="00:00:02")
@app.cosmos_db_trigger(
    arg_name="documents", database_name="ai200", container_name="chunks",
    connection="CosmosConnection", lease_container_name="leases",
    create_lease_container_if_not_exists=False,
)
def changed(documents: func.DocumentList):
    rows = [json.loads(document.to_json()) for document in documents]
    stack, journal, connection, _ = resources()
    with stack:
        handle_batch(rows, journal, lambda batch: project(connection, batch))
    logging.info("Projected batch count=%s", len(rows))
```

`requirements.txt` contains `azure-functions`, `azure-identity`, `azure-cosmos`, `azure-storage-blob`, and `psycopg[binary]`; use compatible supported releases in your virtual environment. Reuse W7's complete `host.json`. Cloud/local settings are:

| Setting | Value |
|---|---|
| `CosmosConnection__accountEndpoint` | Source Cosmos account URL |
| `CosmosConnection__credential` | `managedidentity` in Azure; omit for documented local developer authentication |
| `CosmosConnection__clientId` | Selected user-assigned identity's client ID, if used |
| `COSMOS_ENDPOINT` | Same source account URL for SDK reconciliation |
| `JOURNAL_ACCOUNT_URL` | `https://YOUR_STORAGE.blob.core.windows.net` |
| `PG_CONNINFO` | Resolved Key Vault reference to restricted TLS connection string |
| `AZURE_CLIENT_ID` | Selected user-assigned identity's client ID for SDK credentials |

Set host storage separately using L7's recipe. The Cosmos identity needs source/change-feed read and **lease read/write coordination**, with precreated `leases` partitioned by `/id`; use a narrowly scoped custom Cosmos data role or deliberately reviewed lab grant. Azure management Contributor is not a substitute. SDK journal access and PostgreSQL grants are separate.

**Run the failure/recovery exercise:** insert version 1; update to version 2; replay version 1 with `handle_batch` and confirm version 2 survives. Write version 3 with `deleted=true`; replay version 2 and confirm it stays deleted. In a disposable environment, temporarily deny projection writes, send version 4, and observe bounded retries/failure diagnostics. Pending batch blobs remain when the journal succeeded but projection failed. Restore access and run `python .\projection.py recover` using an authorized recovery identity. Successful replay deletes the pending blob. Repeating recovery does not repeat the effect.

**Important exhaustion boundary:** journal creation itself can fail, or the database connection can fail before the handler saves anything. A Function exception/retry count is **not** an infinite durable business queue; retries can be exhausted and counts are best-effort across instance failures. After repairing such an outage, run `python .\projection.py reconcile` to replay the authoritative current source, including retained tombstones. This full scan costs RUs: schedule it deliberately and monitor completion. It repairs a latest-state projection, not every intermediate historical event. If every historical operation matters, use a durable outbox/event-log contract instead. Alert on invocation errors, pending blob age/count, and failed reconciliation; assign a recovery owner.

**Without notes:** explain each crash boundary: before journaling, after journaling, after commit, and after journal removal but before the trigger checkpoint. Reconcile and trigger delivery may overlap safely because the version check is atomic. Run the recovery command with one operator at a time; a production journal scanner also needs explicit work ownership.

**Sources:** D-FEED, D-PULL, I-FUNC-FEED, I-RETRIES, I-JOURNAL.

## W13 - Recoverable rotation with overlapping synthetic credentials

![Rotation coordinates backing credential, stored version, consumer refresh, verification, and eventual retirement.](assets/diagrams/keyvault-rotation.svg)

**Objective:** S1. **Use with:** L1. This standard-library program models a service that accepts **two overlapping credentials**. It uses synthetic fixed tokens in a local SQLite database, never a real secret or an Azure credential. It persists each transition so a new process can resume after the backing credential changes but before vault publication or consumer refresh.

**Complete file: `rotation.py`**

```python
import argparse
import sqlite3
from contextlib import contextmanager


@contextmanager
def database(path):
    connection = sqlite3.connect(path)
    try:
        with connection:
            connection.executescript("""
                CREATE TABLE IF NOT EXISTS backing(token TEXT PRIMARY KEY);
                CREATE TABLE IF NOT EXISTS vault(version INTEGER PRIMARY KEY, token TEXT);
                CREATE TABLE IF NOT EXISTS consumers(name TEXT PRIMARY KEY, version INTEGER);
                CREATE TABLE IF NOT EXISTS rotation(id INTEGER PRIMARY KEY, stage INTEGER);
            """)
        yield connection
    finally:
        connection.close()


def initialize(connection):
    with connection:
        connection.execute("INSERT OR IGNORE INTO backing VALUES ('synthetic-old')")
        connection.execute("INSERT OR IGNORE INTO vault VALUES (1, 'synthetic-old')")
        connection.executemany(
            "INSERT OR IGNORE INTO consumers VALUES (?, 1)", [("api",), ("worker",)]
        )
        connection.execute("INSERT OR IGNORE INTO rotation VALUES (1, 0)")


def authenticated(connection, consumer):
    row = connection.execute(
        """SELECT 1 FROM consumers c JOIN vault v ON c.version=v.version
           JOIN backing b ON v.token=b.token WHERE c.name=?""",
        (consumer,),
    ).fetchone()
    return row is not None


def advance(connection, fail_after=None, refresh=True):
    stage = connection.execute("SELECT stage FROM rotation WHERE id=1").fetchone()[0]
    while stage < 4:
        with connection:
            if stage == 0:
                connection.execute(
                    "INSERT OR IGNORE INTO backing VALUES ('synthetic-new')"
                )
            elif stage == 1:
                connection.execute(
                    "INSERT OR IGNORE INTO vault VALUES (2, 'synthetic-new')"
                )
            elif stage == 2:
                if not refresh:
                    raise RuntimeError("Consumer refresh has not completed")
                connection.execute("UPDATE consumers SET version=2")
            else:
                ready = connection.execute(
                    """SELECT COUNT(*) FROM consumers c
                       JOIN vault v ON c.version=v.version
                       JOIN backing b ON v.token=b.token
                       WHERE c.version=2"""
                ).fetchone()[0]
                total = connection.execute("SELECT COUNT(*) FROM consumers").fetchone()[0]
                if ready != total or total == 0:
                    raise RuntimeError("New credential is not verified for all consumers")
                connection.execute("DELETE FROM backing WHERE token='synthetic-old'")
            stage += 1
            connection.execute("UPDATE rotation SET stage=? WHERE id=1", (stage,))
        if fail_after == stage:
            raise RuntimeError(f"Injected crash after durable stage {stage}")
    return stage


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("path")
    parser.add_argument("--fail-after", type=int, choices=range(1, 5))
    parser.add_argument("--no-refresh", action="store_true")
    args = parser.parse_args()
    with database(args.path) as connection:
        if connection.execute("SELECT COUNT(*) FROM rotation").fetchone()[0] == 0:
            initialize(connection)
        stage = advance(connection, args.fail_after, not args.no_refresh)
        print("stage", stage, "api", authenticated(connection, "api"),
              "worker", authenticated(connection, "worker"))
```

Run `python .\rotation.py rotation-lab.sqlite --fail-after 1`. The explicit injected failure happens **after** committing the new backing credential; the old consumers remain authorized. Run again with `--no-refresh`: publication succeeds, retirement does not. Run a third time without flags: expected `stage 4 api True worker True`. A fourth run is a no-op. Use another exact database filename to restart the experiment; the program does not re-enable the old credential when resumed.

Map the model to Azure: an authorized rotation Function receives the relevant Key Vault expiry Event Grid notification, creates/updates the **actual backing credential**, publishes its vault version, refreshes the **real** consumers, verifies new authentication, and retires the old credential only after those checks. Persist a rotation job/stage and make each external step safely retryable; SQLite's local transaction is **not** an atomic transaction across Key Vault and the service. Handle duplicate notifications and protect the job with a distributed lease/conditional update.

The documented SQL rotation tutorial has a different order and an acknowledged mismatch window. Do not assume every backing service supports overlap, every notification is immediate, or that vault publication rotates the real password. For a single-password service, plan a maintenance/rollback protocol and test the mismatch failure path. Prefer managed identity where supported instead of inventing password rotation unnecessarily. This simulator tests the coordination invariant, not Key Vault RBAC, an Event Grid delivery, or a real service's credential API.

**Without notes:** stop after each durable stage and resume in a new process. Verify that retirement cannot happen while any consumer is still pinned to version 1. Never print real secret values while collecting evidence.

**Sources:** S-ROTATE, S-KV-REF, I-EVENT.

## W14 - Reproducible vector recall, latency, and plan experiments

![Exact, HNSW, and IVFFlat searches have different build, search-effort, and candidate-filter behavior.](assets/diagrams/index-structures.svg)

**Objectives:** D6-D9. **Use with:** L9. Four vectors teach ranking, not tuning. This experiment builds **12,000 deterministic synthetic 32-dimensional vectors**, a 1%-selective tenant, and 30 held-out query vectors. It measures exact versus ANN top-10 overlap and p50/p95 client-observed SELECT latency on the **same authorized scope**. Synthetic geometry is not evidence of semantic relevance.

Use a **dedicated scratch database** containing no `ai200_bench` objects. Install `psycopg[binary]`, `pgvector`, and `numpy` in an exercise environment. Enable `vector` as a setup identity first. Set `PG_CONNINFO`; require verified TLS for Azure. This file refuses existing benchmark objects instead of dropping anyone's data.

**Complete file: `vector_benchmark.py`**

```python
import argparse
import json
import math
import os
import time
import numpy as np
import psycopg
from pgvector.psycopg import register_vector


def percentile(values, proportion):
    return sorted(values)[math.ceil(len(values) * proportion) - 1]


def measure(connection, query, tenant):
    started = time.perf_counter()
    rows = connection.execute(
        """SELECT id FROM ai200_bench WHERE tenant_id=%s
           ORDER BY embedding <=> %s LIMIT 10""",
        (tenant, query),
    ).fetchall()
    return [row[0] for row in rows], (time.perf_counter() - started) * 1000


def report(name, latencies, recalls):
    print(json.dumps({
        "variant": name, "queries": len(latencies),
        "p50_ms": round(percentile(latencies, .50), 3),
        "p95_ms": round(percentile(latencies, .95), 3),
        "mean_recall_at_10": round(sum(recalls) / len(recalls), 4),
    }))


def run(connection, index):
    register_vector(connection)
    generator = np.random.default_rng(200)
    vectors = generator.normal(size=(12000, 32)).astype(np.float32)
    vectors /= np.linalg.norm(vectors, axis=1, keepdims=True)
    queries = generator.normal(size=(30, 32)).astype(np.float32)
    queries /= np.linalg.norm(queries, axis=1, keepdims=True)
    connection.execute("""
        CREATE TABLE ai200_bench (
            id integer PRIMARY KEY, tenant_id text NOT NULL,
            embedding vector(32) NOT NULL
        )
    """)
    with connection.cursor() as cursor:
        with cursor.copy("COPY ai200_bench (id, tenant_id, embedding) FROM STDIN") as copy:
            for number, vector in enumerate(vectors):
                copy.write_row((number, "rare" if number % 100 == 0 else "common", vector))
    connection.execute("ANALYZE ai200_bench")
    baselines = {}
    for tenant in ("common", "rare"):
        ids, times = [], []
        with connection.transaction():
            connection.execute("SET LOCAL enable_indexscan=off")
            connection.execute("SET LOCAL enable_bitmapscan=off")
            measure(connection, queries[0], tenant)
            for query in queries:
                result, elapsed = measure(connection, query, tenant)
                ids.append(set(result))
                times.append(elapsed)
            print(json.dumps({"exact_scope": tenant,
                              "top10_ids": [sorted(result) for result in ids]}))
        baselines[tenant] = ids
        report("exact/" + tenant, times, [1.0] * len(times))
    started = time.perf_counter()
    if index == "hnsw":
        connection.execute("""
            CREATE INDEX ai200_bench_ann ON ai200_bench USING hnsw
            (embedding vector_cosine_ops) WITH (m=16, ef_construction=64)
        """)
        setting, efforts = "hnsw.ef_search", (40, 100, 400)
    else:
        connection.execute("""
            CREATE INDEX ai200_bench_ann ON ai200_bench USING ivfflat
            (embedding vector_cosine_ops) WITH (lists=100)
        """)
        setting, efforts = "ivfflat.probes", (1, 10, 50)
    print(json.dumps({"index": index,
                      "build_seconds": round(time.perf_counter() - started, 3)}))
    connection.execute("ANALYZE ai200_bench")
    print("index_bytes", connection.execute(
        "SELECT pg_relation_size('ai200_bench_ann')"
    ).fetchone()[0])
    for effort in efforts:
        for tenant in ("common", "rare"):
            times, recalls = [], []
            with connection.transaction():
                connection.execute(
                    "SELECT set_config(%s,%s,true)", (setting, str(effort))
                )
                plan = connection.execute(
                    """EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)
                       SELECT id FROM ai200_bench WHERE tenant_id=%s
                       ORDER BY embedding <=> %s LIMIT 10""",
                    (tenant, queries[0]),
                ).fetchone()[0]
                plan_text = json.dumps(plan)
                print(json.dumps({"variant": f"{index}/{effort}/{tenant}",
                                  "plan": plan}))
                if "ai200_bench_ann" not in plan_text:
                    raise RuntimeError(
                        "Planner did not use ANN; do not label this an ANN benchmark"
                    )
                measure(connection, queries[0], tenant)
                for position, query in enumerate(queries):
                    result, elapsed = measure(connection, query, tenant)
                    truth = baselines[tenant][position]
                    times.append(elapsed)
                    recalls.append(len(truth.intersection(result)) / len(truth))
            report(f"{index}/{effort}/{tenant}", times, recalls)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("index", choices=["hnsw", "ivfflat"])
    args = parser.parse_args()
    with psycopg.connect(os.environ["PG_CONNINFO"], autocommit=True) as connection:
        print("server", connection.execute("SHOW server_version").fetchone()[0])
        print("vector", connection.execute(
            "SELECT extversion FROM pg_extension WHERE extname='vector'"
        ).fetchone()[0])
        run(connection, args.index)
```

Run `python .\vector_benchmark.py hnsw`, saving output to your own evidence file. Use a **different empty scratch database** for `ivfflat`, with the same server configuration. The tool deliberately never performs cleanup; inspect and remove only the scratch database/objects you created when finished. Do not run EXPLAIN ANALYZE on a destructive statement.

**Interpret the output, not an invented speedup:** recall is `|ANN IDs intersect exact IDs| / |exact IDs|`. An underfilled top-10 is penalized. Baselines never use ANN because there is no ANN index yet and scans are explicitly local to the transaction. An ANN plan is checked; if PostgreSQL prefers a sequential scan, inspect that cost decision instead of publishing mislabeled ANN timing. `SET LOCAL enable_seqscan=off` may be used for a **separate diagnostic**, never as a hidden benchmark/production default. The script warms each variant with its first query. Cache state still changes with sequence and index building: repeat exact queries after indexing, alternate variant order, run several trials, and report warm/cold conditions and concurrency before claiming a fair speedup. Keep recall and latency evidence separate.

Read these **schematic plan fragments** (no measured durations or claimed speedup):

```text
Exact: Limit -> Sort (top-N heapsort) -> Seq Scan on ai200_bench
       Filter: tenant_id = 'rare'
ANN:   Limit -> Index Scan using ai200_bench_ann
       Order By: embedding <=> query_vector
       Filter: tenant_id = 'rare'
       Rows Removed by Filter: ...
```

The ANN index supplies distance ordering; the residual filter can discard most candidates. `actual rows < 10` plus surviving exact matches is recall evidence, not proof that the tenant has only those rows. `Buffers: shared hit` versus `read` and I/O timing (when enabled) distinguish cache from storage pressure. A Sort/Seq Scan alone does not prove a defect: small/selective workloads, incompatible operator classes, or cost estimates may justify it. Check estimates versus actual rows, `ANALYZE`, worker launch counts for parallel plans, and the query's trusted tenant scope.

**Controlled extensions:** compare a rare-tenant partial HNSW index with a matching predicate; evaluate partitioning; on pgvector **0.8+** try supported `hnsw.iterative_scan`/`ivfflat.iterative_scan` modes and version-specific scan budgets, then remeasure. Strict and relaxed ordering differ; do not claim strict global exactness from an ANN result. Keep the access filter throughout. For a realistic model, rerun with representative permitted dimensions/data and held-out relevance judgments.

**Azure resource exercise:** first record `az postgres flexible-server show --resource-group $rg --name $pg --output json` and `az postgres flexible-server list-skus --location $location --output table`. Inspect CPU/memory, storage used/IOPS/throughput and active connections over the **same load interval** in Azure Monitor; use `SHOW max_connections`, `SHOW work_mem`, `SHOW shared_buffers`, and `SELECT count(*) FROM pg_stat_activity` as SQL evidence. High CPU with low reads suggests different action from repeated buffer reads at the I/O ceiling. Index size and heap size both matter; float32 values alone are not RAM sizing.

After checking regional SKU availability, storage rules, and price, a learner-approved change uses `az postgres flexible-server update --resource-group $rg --name $pg --sku-name $reviewedSku --tier GeneralPurpose`. Storage growth uses `--storage-size $reviewedGiB`; verify allowed growth increments and that **shrinking may not be supported** before executing. Compute changes can restart/disrupt the service. Record before/after configuration, repeat the same workload, and justify the change with measurements, not merely a lower single-query time. Recalculate pool budget for peak processes and rollout overlap; leave operational headroom.

**Azure-only DiskANN comparison:** allowlist `vector` and `pg_diskann` on a supporting Flexible Server, then `CREATE EXTENSION IF NOT EXISTS pg_diskann` after enabling `vector`. In another scratch dataset create `USING diskann (embedding vector_cosine_ops)` and retain `ORDER BY embedding <=> query LIMIT 10`. Inspect `pg_extension.extversion` first. Compare query-time `diskann.l_value_is` with HNSW/IVFFlat using the same exact baseline and filters; build `max_neighbors`/`l_value_ib` trade quality for build/index resources. Iterative search and product quantization are version/capability-sensitive; product quantization is Preview in the linked documentation. Relaxed-order search may require explicit reranking for ordered results. The local pgvector Docker image does **not** imply `pg_diskann` is installed or supported.

**Sources:** D-PG-TUNE, D-PG-UPSTREAM, D-PG-DISKANN, D-PG-CLI, D-POOL.
