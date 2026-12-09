# Low-cost, step-by-step lab workbook

[Start page](README.md) | [Guide](02-study-guide.md) | [Objective tracker](01-topic-based-plan.md)

These are exercises for you to perform, not a record of deployments already completed. Do not copy placeholders literally. Commands use **PowerShell**; Docker/Kubernetes resource paths and HTTP URLs retain their native syntax.

Each lab has an implementation task, expected evidence, a controlled failure, and cleanup. Use only synthetic documents and a study subscription/resource group. Do not expose a production service or record secrets in screenshots.

## Before any Azure lab

1. Inspect the selected subscription and current regional prices. Set a budget/alerts at a level you choose; an alert is not a spending cap.
2. Create a dedicated, clearly named resource group through the portal. Keep a list of the exact resources created in it.
3. Use your developer identity locally and a managed identity when hosting. Grant narrow data-plane access. Keep network access limited to what the exercise needs.
4. Provision one exercise at a time. AKS nodes, Managed Redis, PostgreSQL, ACR, paid App Service plans, storage, and monitoring can remain billable when idle.
5. Before deletion, inspect the exact resource and dependencies. Remove only dedicated study resources. Key Vault soft-delete and retained disks, networking, storage, or logs may need separate attention.

**Local-first route:** complete L0; build/run L2 locally; practice L5 on a local Kubernetes cluster; use local pgvector and Redis for L9/L10. Then perform the Azure-specific identity, managed configuration, scaling, and diagnostics exercises deliberately. Local substitutes do not prove Azure RBAC, network, or managed-service behavior.

No automatic provisioning or resource-deletion scripts are included.

## Worked implementation companion

Use the [worked examples](08-worked-implementation-examples.md) instead of stopping at a conceptual lab checklist:

| Lab | Worked starting point | Evidence to add |
|---|---|---|
| L1 | W9; guide 4.2 | Labeled overlay/refresh and separate secret resolution/permissions |
| L2 | W1 | Build/test/push dependency gate, including failed test |
| L4 | W2 | Read the scale configuration and observe actual queue processing |
| L6 | W6 | Durable local idempotency, lock/settlement paths and DLQ selection |
| L7 | W7, W8 | Actual output binding, CloudEvent publishing and subscription filtering |
| L8 | W3, W7 | SDK writes/query/RUs and a correctly configured change trigger |
| L9 | W4 | Driver parameter binding, vector adapter and bounded pool |
| L10 | W5; existing vector exercise below | Concurrency-race explanation, TTL and binary-vector checks |
| L11 | W10 | Real local propagation plus metric-table KQL |

W5, W6's SQLite helper, and W10's local spans can be explored without Azure. Other examples have explicit prerequisites; do not treat configuration fragments as complete deployable projects.

## L0 - Build the developer foundation

![Local request sequence: run the API and client separately, check health, follow pages, and send validated JSON.](assets/diagrams/py-local-api.svg)

**Covers:** prerequisites. **Cost:** local only. **Needs:** Python 3.12 or another supported Python 3 release; PowerShell.

**Learn first:** the guide's [Python/API lessons P1-P16](02-study-guide.md#python-and-api-fluency) explain the language, HTTP, identity, pagination, async, and retry concepts in place. Its P12-P13 project provides a complete paginated API/client and bounded-retry exercise. The smaller `app.py` below is the separate health endpoint reused by the container labs.

1. Create a separate folder for your exercise code. Do not place secrets in the study documents.
2. Save this complete file as `app.py`:

```python
import json
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = int(os.environ.get("PORT", "8080"))
APP_VERSION = os.environ.get("APP_VERSION", "local")

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path != "/health":
            self.send_error(404)
            return
        body = json.dumps({"status": "ok", "version": APP_VERSION}).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

if __name__ == "__main__":
    ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
```

3. In your exercise folder, run `python .\app.py`.
4. In a second terminal, run:

```powershell
Invoke-RestMethod http://localhost:8080/health
```

5. Stop the process with Ctrl+C. Set `$env:APP_VERSION = 'v1'`, restart, and verify the returned version changes.
6. Request `/missing` and inspect the 404. Set `$env:PORT = 'not-a-number'` and observe the explicit startup error; remove it with `Remove-Item Env:PORT` before continuing.

**Evidence:** a successful JSON response, a 404, and an explanation of the startup error. The standard-library server is a small study fixture, not a production hosting recommendation.

**Cleanup:** stop the process you started; remove only the temporary environment variables when no longer needed.

## L1 - Identity, Key Vault, and dynamic configuration

![Access-check map: distinguish the selected identity, token audience, data permission, and network path before changing settings.](assets/diagrams/identity-gates.svg)

**Covers:** S1, S2. **Cost:** low-volume Azure operations; verify the chosen tiers. **Needs:** Azure CLI signed in, Python environment, dedicated Key Vault and App Configuration store.

1. Create those two resources in your study group. For Key Vault, use the documented RBAC model. For App Configuration, select a suitable low-cost offering after checking limits.
2. Grant your developer principal the appropriate **secret-read** permission and **App Configuration Data Reader** permission. Use a separate setup principal/role if you need to create values; do not broaden the application's read role for convenience.
3. Create a synthetic secret `ai200-demo`, and App Configuration keys `retrieval:k=3` and `sentinel=1`, both with no label.
4. In a Python virtual environment, install only the packages needed for this lab:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install azure-identity azure-keyvault-secrets azure-appconfiguration-provider
$env:KEY_VAULT_URL = 'https://<your-vault>.vault.azure.net/'
$env:APPCONFIG_ENDPOINT = 'https://<your-store>.azconfig.io'
```

5. Adapt the chapter 4 `SecretClient` and App Configuration examples. Report only secret metadata/version or whether retrieval succeeded; never print the secret value.
6. Keep the provider alive in a loop that calls `config.refresh()` and prints only `retrieval:k`. Change that key to 5, then change `sentinel` to 2. Wait for the refresh interval and invoke another refresh check.
7. Create a new secret version with a second synthetic value. Compare a version-pinned read with a versionless read. Explain why an application that cached the old value can remain stale.
8. Sketch rotation of a real backing credential: update system/credential -> publish the matching vault version -> refresh consumers -> verify -> retire old credential when safe. Do not rotate a shared real credential for practice.
9. When using this pattern in L3/L4, repeat retrieval using the **host's managed identity** and its own read permissions.

**Controlled failure:** remove only your disposable lab principal's read assignment, or use a separate unprivileged test principal. Observe the authorization failure, account for propagation, and restore only the intended access. Do not alter shared principals.

**Evidence:** principal ID, role/scope, secret version metadata, and before/after configuration values. Explain management-plane versus data-plane access.

**Cleanup:** remove study role assignments and resources when finished; inspect Key Vault retention/soft-delete behavior.

**Read:** F-IDENTITY, S-VAULT, S-ROTATE, S-CONFIG, S-REFRESH.

## L2 - Images, ACR, and cloud builds

![Release gate: build and test before publishing, then deploy the chosen digest separately.](assets/diagrams/acr-gate.svg)

**Covers:** C1, C2. **Cost:** local first; ACR storage/tasks incur charges.

1. Put L0's `app.py` and this `Dockerfile` in a dedicated exercise folder:

```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY app.py .
EXPOSE 8080
USER 10001
CMD ["python", "app.py"]
```

2. Ensure Docker is available and running. Build and run:

```powershell
docker build -t ai200-api:v1 .
docker run --name ai200-api-lab -d -p 127.0.0.1:8080:8080 -e APP_VERSION=v1 ai200-api:v1
Invoke-RestMethod http://localhost:8080/health
docker logs ai200-api-lab
```

3. Change only `APP_VERSION` on a new run to prove configuration is not baked into the image. Stop/remove the specifically named old lab container before reusing its name.
4. Create ACR through the portal. In the exercise folder, substitute the registry name:

```powershell
az acr build --registry <registry-name> --image ai200-api:v1 .
az acr repository show-tags --name <registry-name> --repository ai200-api --output table
```

5. Inspect the image digest in the registry. Explain why the tag and digest answer different questions.
6. In ACR Tasks, inspect/create a task for your own permitted source repository or use a quick task. Identify the source, Dockerfile, image tag, and trigger. Study the linked multi-step task example for a build -> run test container -> push workflow.
7. Run a small task container command/test as described by the ACR Tasks documentation. Do not confuse an ACR task's run with deploying a persistent web app.
8. Compare source-commit, base-image, and scheduled triggers. Explain which would address a changed base image and which component would roll the rebuilt image into hosting.

**Controlled failure:** attempt to pull a nonexistent image tag and inspect the error. Do not break registry permissions for shared workloads.

**Evidence:** successful local response, cloud build run, repository/tag/digest, and task trigger explanation.

**Cleanup:** stop/remove only your named local container. Review ACR artifacts/tasks and remove the study registry if no longer needed.

**Read:** C-ACR, C-TASKS.

## L3 - App Service custom-container hosting

![App Service diagnosis map: verify registry access, image pull, process startup, and HTTP listener configuration.](assets/diagrams/appservice-start.svg)

**Covers:** C3. **Cost:** a container-capable App Service plan can have continuing charges.

1. Using C-APP's current Linux custom-container instructions, create a study web app/plan and select the image from L2.
2. Enable a managed identity. Grant the appropriate ACR pull access for the registry's authorization mode and configure the app's image-pull authentication.
3. Configure the port for the actual hosting model: classic custom container versus sidecar-enabled. The L0 process listens on 8080.
4. Set `APP_VERSION=appservice-v1` as an app setting. Verify `/health` over the app URL.
5. Add a synthetic Key Vault reference as a separate setting; authorize the app identity and inspect reference-resolution status without displaying secret contents.
6. Inspect startup/container logs and application settings. Explain which filesystem paths, if any, are persistent under your chosen configuration.

**Controlled failure:** change only the disposable app's expected target port, observe failed health/routing, and restore it. Do not solve this by opening unrelated ports.

**Evidence:** public HTTPS health response, correct environment-derived version, resolved reference status, and startup log diagnosis.

**Cleanup:** review/remove the study app and its dedicated plan; deleting only the app may leave paid compute.

**Read:** C-APP, S-VAULT.

## L4 - Container Apps revisions and event-driven scaling

![Container Apps map: distinguish revision changes, replica scaling, and the scaler's own authorization.](assets/diagrams/aca-concepts.svg)

**Covers:** C4, C5, C7. **Cost:** Consumption may reduce idle execution cost; environment/network/logging resources can still cost money.

### Part A: HTTP revisions

1. Create a study Container Apps environment. Deploy the L2 API image, enable ingress, and set target port 8080.
2. Configure registry pull identity/access and `APP_VERSION=aca-v1`. Verify `/health`.
3. Select multiple-revision mode. Deploy `APP_VERSION=aca-v2` as a revision-scoped environment change.
4. Split HTTP traffic between the two healthy revisions, for example 90/10. Send repeated requests and inspect revision traffic/metrics. A small sample is not guaranteed to match the percentage exactly.
5. Return traffic to the older revision. Explain what this rollback does not revert.

### Part B: queue worker scaling

1. Complete L6 first. Follow its official SDK quickstart to build a simple receive/process/settle worker that keeps running and logs only message IDs/outcomes. Add that worker and its dependencies to a separate image.
2. Deploy it as a **separate, single-revision, non-HTTP** Container App. Do not reuse the API's multi-revision traffic experiment for the queue scaling exercise.
3. Grant the application identity the minimum Service Bus receive access. Configure a KEDA Service Bus rule with the namespace/queue and supported identity/authentication.
4. Set min replicas 0 and a small max, such as 2. Use a modest queue-length threshold and publish a small controlled batch of synthetic messages.
5. Observe queue depth, active replicas, processing logs, and eventual scale-in. Confirm work was processed, not merely that the scaler created a replica.
6. Identify the polling/cooldown behavior from the actual rule and explain why scale-in is not instantaneous.

**Controlled failure:** use an incorrect queue name in the disposable scaler rule; inspect **system** logs/scaler errors, correct the rule, and verify recovery. Separately distinguish worker authentication failures in console logs.

**Evidence:** revision names/traffic, rollback result, queue depth versus replica observation, and corrected scale rule.

**Cleanup:** review/remove both apps and the dedicated environment/log resources; keep shared lab resources only intentionally.

**Read:** C-REV, C-SCALE, C-TROUBLE.

## L5 - Kubernetes manifests and AKS diagnosis

![AKS probe comparison: startup, readiness, and liveness affect different lifecycle decisions.](assets/diagrams/aks-probes.svg)

**Covers:** C6, C7. **Cost:** local cluster preferred for mechanics; AKS nodes/disks/networking are not free merely because of control-plane pricing.

1. Use a local Docker Desktop Kubernetes/kind/minikube cluster if available. To validate Azure-specific behavior, repeat deliberately on a small dedicated AKS cluster using current official guidance and reviewed pricing.
2. Confirm `kubectl` context before changing resources. Create a dedicated namespace `ai200-lab`.
3. Save a manifest with the following content, replacing the image with a **fully qualified image your cluster can pull**:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ai200-api
  namespace: ai200-lab
spec:
  replicas: 1
  selector:
    matchLabels:
      app: ai200-api
  template:
    metadata:
      labels:
        app: ai200-api
    spec:
      containers:
        - name: api
          image: YOUR_REGISTRY.azurecr.io/ai200-api:v1
          ports:
            - containerPort: 8080
          resources:
            requests:
              cpu: 100m
              memory: 64Mi
            limits:
              cpu: 500m
              memory: 128Mi
          readinessProbe:
            httpGet:
              path: /health
              port: 8080
            initialDelaySeconds: 2
---
apiVersion: v1
kind: Service
metadata:
  name: ai200-api
  namespace: ai200-lab
spec:
  selector:
    app: ai200-api
  ports:
    - port: 80
      targetPort: 8080
```

4. Apply the saved manifest, inspect rollout/pods/events, and use local forwarding:

```powershell
kubectl apply -f .\deployment.yaml
kubectl rollout status deployment/ai200-api -n ai200-lab
kubectl port-forward service/ai200-api 8081:80 -n ai200-lab
```

5. From a second terminal call `http://localhost:8081/health`. Port-forward checks this path but does not validate public ingress or Azure load balancers.
6. Change the Service selector in your lab manifest to a nonmatching label. Apply it, inspect EndpointSlices, explain the missing backend, then restore/apply.
7. Try a nonexistent image tag and diagnose `ImagePullBackOff` from events; restore it. Change the probe path to a missing path and distinguish Running from Ready; restore it.
8. On AKS, inspect the actual image-pull identity/ACR integration. Explain why that identity and a pod's data-service workload identity may differ.

**Evidence:** manifest, successful rollout, selector diagnosis, pull/probe failure diagnoses, and restored healthy state.

**Cleanup:** stop port-forward. Inspect then remove only the study namespace/resources; review dedicated AKS resources, disks, IPs, and registry separately.

**Read:** C-MANIFEST, C-SERVICE, C-AKS.

## L6 - Service Bus reliability

![Service Bus settlement choices: complete only after durable success, renew when appropriate, and inspect failures before replay.](assets/diagrams/servicebus-settlement.svg)

**Covers:** I1. **Cost:** current Service Bus tier pricing; topic exercises need a supporting tier, not Basic.

1. Create a study namespace and queue. Assign the needed sender/receiver data roles to the test principal(s).
2. Follow I-BUS-PY to install packages, create a token-credential client, and send a JSON body containing an operation ID and a synthetic document ID. Set a stable message ID.
3. Receive using PeekLock. Record ID and delivery count, then **abandon** the message. Receive it again and verify redelivery.
4. Complete it and verify it is no longer available for ordinary receipt.
5. Send a new message. Keep the receiver/connection open, let its lock expire deliberately, and inspect settlement/redelivery behavior. Repeat with supported automatic lock renewal enabled.
6. Implement a small durable processed-operation ledger in a local test database: when an operation ID already exists, skip the business effect and settle the replay. Demonstrate two deliveries cause one effect. For production, the ledger and business update need an atomic design; an in-memory set is not sufficient across crashes/replicas.
7. Send malformed test content and explicitly dead-letter it with a reason. Inspect the DLQ and explain the cause before deciding whether it can be replayed.
8. Create a topic with two subscriptions. Send one message; demonstrate one copy per subscription. Add two workers to one subscription and explain competing consumers.

**Controlled failure:** intentionally allow one short test lock to expire. Do not repeatedly replay poison messages into a shared queue.

**Evidence:** delivery count/replay observation, Complete versus Abandon, DLQ reason, one durable business effect for duplicate operations, and topic/subscription behavior.

**Cleanup:** remove study entities/namespace when finished. Do not purge shared queues or DLQs.

**Read:** I-BUS, I-BUS-PY.

## L7 - Functions, custom events, and Event Grid filters

![Event delivery map: event contracts and subscription filters precede handler execution, retries, and dead-letter handling.](assets/diagrams/eventgrid-delivery.svg)

**Covers:** I2, I3, I4. **Cost:** local development first; Azure execution/storage/logging may incur charges.

1. Install/use a supported Python runtime and Azure Functions Core Tools. Create a Python v2 project and add the chapter 3 HTTP function.
2. Run locally with `func start`. Verify `/api/health`. Inspect `host.json`, `requirements.txt`, and local settings.
3. Create a dedicated Function app using a currently supported Python/plan combination. Configure its cloud settings explicitly, publish with the supported tooling, and verify the deployed route.
4. Add an Event Grid-triggered function using the current Functions template. Keep the body simple: validate a synthetic event and log its ID/type, not arbitrary event contents.
5. Create a custom Event Grid topic and subscription targeting that handler. Choose and consistently use Event Grid schema or CloudEvents.
6. Use I-EVENT-PY's publisher example with an appropriately authorized identity to send two custom events with distinct event types/subjects.
7. Configure the subscription to include only one type or a subject prefix. Publish again and verify only matching events invoke the handler.
8. Add an input/output binding exercise from I-BINDINGS, such as an HTTP trigger with a supported queue output binding. Configure its target connection/identity setting and verify the output in the target service. Explain why it still has only one trigger.
9. Inspect retry/TTL and supported dead-letter settings. Distinguish errors that retry from permanently invalid/unauthorized destinations. Compare Function-trigger retries to Event Grid's delivery retries.

**Controlled failure:** introduce a missing required **cloud** app setting on the disposable Function app, observe startup/binding failure, and restore it. Do not assume local settings were published automatically.

**Evidence:** local/cloud API responses, successful custom-event publication, matching versus nonmatching delivery, binding output, and diagnosed configuration failure.

**Cleanup:** remove the study subscription/topic/Function app and inspect its dedicated plan, storage, and monitoring resources.

**Read:** I-FUNCTIONS, I-BINDINGS, I-EVENT, I-FILTER, I-EVENT-PY.

## L8 - Cosmos DB queries, RUs, vectors, and change feed

![Cosmos hierarchy: route item access with the partition key and distinguish point reads from queries.](assets/diagrams/cosmos-model.svg)

**Covers:** D1-D4. **Cost:** use a reviewed small configuration; confirm vector support for the chosen account. An emulator is not proof of every managed vector capability.

1. Create a NoSQL account/database and `chunks` container partitioned by `/tenantId`. Review cost/throughput and vector prerequisites in the current article before creating it.
2. At container creation, supply matching vector/index policies from chapter 2. Use three-dimensional `flat` vectors for mechanics, not performance conclusions.
3. Insert at least three tenant-a items and one tenant-b item, each with a unique ID, text, tenant ID, and nonzero three-number vector. Choose tenant-b's vector to be the nearest match to test isolation.
4. Run the SDK point read with ID/partition key. Compare with a SQL query and record total RU charges/query metrics using the current SDK diagnostics options.
5. Run the parameterized `VectorDistance` query with a trusted tenant-a scope and `TOP 3`. Confirm tenant-b is never returned even if it is globally closest.
6. Compare point-read/query costs and partition-scoped/cross-partition retrieval where meaningful. Explain consistency options and session-token behavior.
7. Review the indexing policy and the cost of indexing large nonquery fields. Record what you would change and why; do not drop essential indexes simply to reduce writes.
8. Implement change handling using a **Python Cosmos DB-triggered Function** from the current Functions template. Configure its monitored container and a dedicated lease container with appropriate access; inserts/updates should invoke it.
9. Update a source item and verify handling. Make the handler idempotent on source ID/version. Explain a crash between a downstream update and checkpointing. Configure the trigger's supported retry policy and terminal-failure recovery; do not assume throwing alone means indefinite replay.
10. Inspect the processor architecture in D-FEED, then contrast the Python pull-model alternative and its checkpoint responsibility. Do not look for a nonexistent Python processor builder API.

**Controlled failure:** attempt to write/query an incompatible vector dimension in the disposable lab container and inspect the actual service behavior/error. Restore valid data. Do not assume every invalid vector is automatically indexed.

**Evidence:** item schema, point read, RU measurements, tenant-filtered nearest neighbors, source update/handler output, and lease/checkpoint explanation.

**Cleanup:** inspect/remove the lab account or containers, lease state, and associated function resources when finished.

**Read:** D-COSMOS-PY, D-COST, D-CONSISTENCY, D-COSMOS-VECTOR, D-FEED, D-PULL.

## L9 - PostgreSQL vector retrieval and query planning

![Index structures: compare exact search with an HNSW graph and IVFFlat lists before evaluating the actual query plan.](assets/diagrams/index-structures.svg)

**Covers:** D5-D10. **Cost:** local-first; Azure PostgreSQL compute/storage continue to cost money.

1. Use an existing local PostgreSQL with pgvector, or a reviewed Azure Flexible Server. For a local-only disposable container, an example is:

```powershell
$env:PGPASSWORD = Read-Host 'Choose a disposable local lab password' -MaskInput
docker run --name ai200-pg-lab -d -e POSTGRES_PASSWORD=$env:PGPASSWORD -p 127.0.0.1:5433:5432 pgvector/pgvector:pg16
```

This assumes PowerShell 7's `-MaskInput`; use a secure equivalent on another shell. The image tag is a convenient lab example, not an immutable production pin. Confirm container readiness from logs before connecting.

2. Connect with a PostgreSQL client. On Azure, first allowlist `vector`; enable it in the target database. Create the chapter 2 table.
3. Insert this synthetic dataset:

```sql
INSERT INTO ai200_chunks (tenant_id, chunk_id, content, embedding) VALUES
('tenant-a', 'a1', 'alpha', '[1,0,0]'),
('tenant-a', 'a2', 'beta',  '[0.8,0.2,0]'),
('tenant-a', 'a3', 'gamma', '[0,1,0]'),
('tenant-b', 'b1', 'other tenant', '[1,0,0]');
```

4. Run the guide's filtered cosine-distance query. For `[1,0,0]`, a1 should be nearest, followed by a2, then a3; b1 must not appear.
5. Query through Python using `psycopg`, bound parameters, and the pgvector adapter if passing native vector arrays. Use TLS and supported authentication on Azure. Do not concatenate a tenant value into SQL.
6. Run `EXPLAIN (ANALYZE, BUFFERS)` on the safe SELECT. Create the HNSW index, run `ANALYZE ai200_chunks`, and inspect the plan again.
7. Expect the planner may still choose a sequential scan for four rows. That is not proof of a broken index. Study tuning using a representative, permitted dataset before claiming performance improvement.
8. Compare HNSW to IVFFlat. Change one search-effort setting at a time on representative data and measure recall against an exact baseline plus latency.
9. Make a very selective metadata filter. Inspect whether enough ANN candidates survive. Explain partial indexes, partitioning, supported iterative scans, and exact search as possible choices.
10. Create a bounded application pool and compare reuse with opening a new connection for every query. On Azure, inspect built-in PgBouncer availability for your tier before enabling it.
11. Record CPU, memory, storage/I/O, and connection evidence. Propose a resource change only if the evidence points to that bottleneck.

**Controlled failure:** use a cosine query against only an L2 vector index and inspect the plan; explain why operator-class compatibility matters. Do not force index use globally as a permanent fix.

**Evidence:** Python parameterized query, correct tenant ranking, before/after plans, index tradeoff, pooling observations, resource-sizing reasoning.

**Cleanup:** stop/remove only `ai200-pg-lab` when done, remove the disposable environment value, and review any Azure server/storage charges.

**Read:** D-PG-PATH, D-PGVECTOR, D-PG-TUNE, D-POOL.

## L10 - Redis caching, invalidation, and vector search

![Cache invalidation race: reproduce a stale cache refill after the authoritative source has already changed.](assets/diagrams/cache-race.svg)

**Covers:** D11, D12. **Cost:** local Redis Stack first; provision Managed Redis only after reviewing price and module/tier support.

1. For a local disposable exercise with RediSearch, use an appropriate Redis Stack image:

```powershell
docker run --name ai200-redis-lab -d -p 127.0.0.1:6380:6379 redis/redis-stack-server:latest
docker exec ai200-redis-lab redis-cli PING
```

`latest` is a convenience for this local exercise. Record the version and do not use a mutable tag for a reproducibility requirement. Bind only to localhost; this local instance is not configured as a production service.

2. Use `SET ai200:tenant-a:demo value EX 60`, `GET`, and `TTL`. Observe expiry. Implement cache-aside for a synthetic in-memory/local database record.
3. Change the source record. Demonstrate stale cache output, then invalidate after commit and repeat. Reproduce W5's concurrent stale-repopulation interleaving: the sequential improvement is not proof of strict freshness.
4. Create a tiny vector index from inside this named local container:

```powershell
docker exec ai200-redis-lab redis-cli FT.CREATE ai200-idx ON HASH PREFIX 1 ai200:vec: SCHEMA tenant TAG embedding VECTOR FLAT 6 TYPE FLOAT32 DIM 3 DISTANCE_METRIC COSINE
```

5. Use binary-safe Python storage/query code against the local endpoint:

```python
from array import array
import redis
from redis.commands.search.query import Query

def vector_bytes(values):
    return array("f", values).tobytes()

with redis.Redis(host="localhost", port=6380, decode_responses=False) as cache:
    cache.hset(
        "ai200:vec:1",
        mapping={"tenant": "a", "embedding": vector_bytes([1, 0, 0])},
    )
    cache.hset(
        "ai200:vec:2",
        mapping={"tenant": "b", "embedding": vector_bytes([1, 0, 0])},
    )
    query = (
        Query("(@tenant:{a})=>[KNN 1 @embedding $v AS distance]")
        .sort_by("distance")
        .return_fields("tenant", "distance")
        .dialect(2)
    )
    result = cache.ft("ai200-idx").search(
        query, query_params={"v": vector_bytes([1, 0, 0])}
    )
    assert result.total == 1
    assert result.docs[0].id == "ai200:vec:1"
```

This assumes the usual platform where `array('f')` is four-byte float; confirm `array('f').itemsize == 4`. The fixed tenant filter is teaching syntax; production must use trusted authorization context and safe filter construction.

6. Explain what changes for an HNSW index, model-dimension changes, or JSON storage. Compare exact versus approximate retrieval.
7. For Azure validation, create a **Managed Redis** instance with RediSearch enabled at creation, a supported tier, and supported clustering policy. Follow D-REDIS-PY for TLS/Entra connection and Redis user authorization.
8. Repeat text operations first, then adapt vector operations with binary-safe handling. Include vector/index overhead in memory planning.

**Controlled failure:** use a query buffer with the wrong dimension, observe the error, and correct it. Do not catch the error and return an empty successful result.

**Evidence:** TTL expiry, invalidation result, index schema, filtered KNN result, and Azure-specific prerequisites.

**Cleanup:** stop/remove only the named local Redis container; review/remove any dedicated Managed Redis instance.

**Read:** D-REDIS-PY, D-REDIS-VECTOR, D-REDIS-MEMORY.

## L11 - Tracing and KQL investigation

![Trace tree: preserve producer and consumer parentage as well as exporting telemetry from both services.](assets/diagrams/trace-tree.svg)

**Covers:** S3, S4. **Cost:** local traces first; Azure ingestion/retention can incur charges.

1. Add supported OpenTelemetry instrumentation/export to your API and one downstream caller/worker. Use chapter 4's documented Azure Monitor setup or the current Microsoft-recommended alternative; do not enable two equivalent exporters.
2. Configure an Application Insights resource/workspace and the application's connection setting. Initialize instrumentation once.
3. Add a custom retrieval span and a non-sensitive store-name attribute. Propagate context over the HTTP/message hop.
4. Make a successful request and an intentionally failed downstream request. Locate both in telemetry and inspect parent/child relationships.
5. Run the guide's failed-request, p95, failure-rate, and dependency-correlation KQL queries in the correct query context.
6. Practice KQL aggregation independently with this complete synthetic dataset query:

```kusto
datatable(DurationMs:real, Success:bool, OperationId:string)
[
    100.0, true, "op1",
    200.0, true, "op2",
    900.0, false, "op3",
    300.0, true, "op4"
]
| summarize Requests=count(), Failures=countif(Success == false),
            AverageMs=avg(DurationMs)
| extend FailureRatePct=100.0 * Failures / Requests
```

Expected: **4 requests, 1 failure, 375 ms average, 25% failure rate**.

7. Explain why counting joined dependency rows can overcount requests, and why sampled rows are not always source request totals.
8. Use one trace to identify whether observed latency sits in the API, queue delay, connection acquisition, vector query, or another dependency.
9. Run W10's weighted metric exercise. Inspect AppMetrics/AzureMetrics only where the relevant collection/export is configured; explain why request logs are not a substitute for every platform metric.

**Controlled failure:** omit propagation on the disposable worker and observe fragmented traces. Restore propagation; do not claim a business ID alone restores span parentage.

**Evidence:** one correlated operation, one diagnosed failed dependency, correct KQL result, and explanation of missing/sampled telemetry.

**Cleanup:** stop local processes/exporters and review study telemetry resources, retention, and charges.

**Read:** S-OTEL, S-OTEL-PY, S-KQL, S-SCHEMA.

## L12 - Capstone: a small tenant-scoped retrieval backend

![Capstone architecture: a Function and Service Bus feed an idempotent worker; an authorized Container Apps retrieval API queries the same single chosen vector store.](assets/diagrams/capstone-paths.svg)

**Covers:** synthesis across all domains. **Cost control:** deploy one main host and one data store; evaluate alternatives in their isolated labs rather than running everything simultaneously.

1. Define a tiny synthetic document schema containing tenant, document/chunk ID, source text, embedding/model version, and update version.
2. Accept ingestion through a Function API and publish durable work to Service Bus.
3. Let a worker validate and process work idempotently; store/retrieve vectors using one of the three studied stores.
4. For semantic-quality testing, use a small permitted embedding model/dataset consistently. Fixed toy vectors are enough for mechanics but cannot validate meaningful semantic retrieval.
5. Expose a retrieval API in Container Apps; derive tenant scope from trusted test authorization context. Do not implement authorization as an unverified tenant query parameter.
6. Use managed identity where supported, Key Vault only for remaining secrets, App Configuration for a retrieval setting, and OpenTelemetry across the flow.
7. Add cache-aside/invalidation only after uncached retrieval is correct. If using Redis would add unwanted Azure cost, demonstrate the cache layer locally and document the limitation.
8. Inject one failure at a time: duplicate message, unready revision, unauthorized dependency, stale cache, vector mismatch, broken propagation.
9. Recover and collect evidence: one effect per operation, no cross-tenant result, healthy rollback, clear DLQ reason, refreshed setting, and trace/KQL diagnosis.
10. Explain how the main host/store would change if requirements demanded App Service, AKS, Cosmos DB, PostgreSQL, or Managed Redis instead.

**Completion artifact:** a short diagram plus a record of the symptom, hypothesis, evidence, fix, and verification for each injected failure. Keep credentials and sensitive payloads out.

## Evidence sheet

| Lab | Built evidence | Failure diagnosed | Can explain without notes |
|---|---|---|---|
| L0 |  |  |  |
| L1 |  |  |  |
| L2 |  |  |  |
| L3 |  |  |  |
| L4 |  |  |  |
| L5 |  |  |  |
| L6 |  |  |  |
| L7 |  |  |  |
| L8 |  |  |  |
| L9 |  |  |  |
| L10 |  |  |  |
| L11 |  |  |  |
| L12 |  |  |  |
