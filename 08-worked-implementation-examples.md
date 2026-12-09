# Worked implementation examples

[Start page](README.md) | [Concept guide](02-study-guide.md) | [Labs](03-lab-workbook.md) | [Challenge paper](09-practice-exam-c.md)

These are required companions to the conceptual guide, not additional exam domains. Each example identifies the relevant objective, prerequisites, expected result, and a modification to attempt without looking at the solution.

**Execution boundary:** W5 and W10 can run locally without Azure. The other examples require deliberately prepared lab services/tools and appropriate permissions; creating these materials has not provisioned or exercised those Azure services. Use only a dedicated study environment and synthetic data. Examples are not production-complete applications.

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

In PowerShell, from that exercise directory:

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

This sample **only observes changes**; it is not a durable index updater. Add idempotent downstream processing, a supported retry policy, and a terminal-failure/recovery design before using it as one.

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
