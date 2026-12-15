# Practice exam C - mixed implementation challenge

[Study guide](02-study-guide.md) | [Labs](03-lab-workbook.md) | [Exam Center](12-exam-center.md)

**40 original questions; mixed order; not Microsoft items or a validated pass predictor.** Attempt after A/B remediation and the worked examples. Record answers and reasoning before opening the key. Choose one answer unless **Choose TWO** appears. Multi-select is all-or-nothing, one point per item.

The alternatives deliberately include related, plausible mechanisms. Explain why the rejected choices fail the exact requirement; recognizing a familiar word is insufficient. Study the objective/source mapping only after your first attempt.

## Questions

### Q1

A PostgreSQL server has a permitted connection budget of 120. Other applications and administrative headroom together reserve 24. Your app can have at most 8 processes in total, including deployment overlap, each with one pool. With no additional headroom available inside the remaining budget, what is the largest permissible per-process `max_size`?

A. 15, because all 120 connections are shared by eight processes  
B. 12, because the app has 96 connections available  
C. 24, because the reserved connections limit each pool  
D. 8, because pool size must equal the process count

### Q2

Complete the missing `when` value so a failed test prevents publication:

```yaml
steps:
  - id: build
    build: -t {{.Run.Registry}}/api:{{.Run.ID}} .
  - id: test
    cmd: "{{.Run.Registry}}/api:{{.Run.ID}} python -m unittest"
    when: ["build"]
  - id: publish
    push: ["{{.Run.Registry}}/api:{{.Run.ID}}"]
    when: # replace this value
```

A. `["build"]`  
B. `["-"]`  
C. `["publish"]`  
D. `["test"]`

### Q3

A PeekLock worker commits a business update, then loses its connection while completing the message. The message becomes available again. Which repair directly addresses duplicate business effects?

A. Commit a record that this operation has been processed together with the business effect in one transaction  
B. Enable duplicate detection on sends  
C. Record the operation only after completing the message at the broker  
D. Complete the message before committing the database transaction

### Q4

Two AppMetrics rows for the same metric and desired grouping have `(Sum=100, ItemCount=1)` and `(Sum=2700, ItemCount=9)`. What aggregate mean and calculation are correct?

A. 200, using `avg(Sum / ItemCount)`  
B. 1400, using `avg(Sum)`  
C. 280, using `sum(Sum) / sum(ItemCount)`  
D. 300, using only the final row's `Sum / ItemCount`

### Q5

A Cosmos workload must preserve write ordering and bound replication lag by the configured versions/time under the service's supported topology. It does not require the latest committed version on every read. Which consistency level most specifically provides that contract?

A. Session  
B. Bounded staleness  
C. Consistent prefix  
D. Eventual

### Q6

A **classic, non-sidecar** App Service custom container listens on `0.0.0.0:8080`. It starts successfully and works when run locally with a matching port mapping, but App Service cannot reach its HTTP listener. The platform is still configured to route to the wrong port. Which configuration is the direct repair?

A. Set `WEBSITES_PORT=8080`  
B. Add `EXPOSE 8080`  
C. Bind to `127.0.0.1:8080` without changing host routing  
D. Increase the startup timeout without changing host routing

### Q7

A custom webhook is receiving events using **CloudEvents**, and event-subscription creation fails during endpoint validation. The owner added only code that echoes an Event Grid schema `validationCode` from a POST body. What should they investigate first?

A. Whether the POST handler returns the delivered event ID as an Event Grid schema validation response  
B. Whether the publisher creates a fresh event ID on every send retry  
C. Whether the webhook implements the CloudEvents OPTIONS validation protocol required for this subscription  
D. Whether the normal notification handler returns 202 rather than 200 without implementing OPTIONS

### Q8 - Choose TWO

An App Configuration provider loads a default `retrieval:k=3` and a study-labeled override `retrieval:k=5`. It watches the study-labeled sentinel. The application must pick up a new study value without restarting. Which two changes are directly required in the described design?

A. Load study selectors before defaults  
B. Update only the unlabeled sentinel  
C. Keep the startup value in a module-level integer after invoking refresh  
D. Load defaults, then study selectors  
E. Update the labeled value and sentinel; refresh and read the updated setting

### Q9 - Choose TWO

A pgvector HNSW query is fast but returns fewer than `k` authorized tenant results. Enough matching rows exist, and inspection shows too few ANN candidates survive the selective tenant filter. Which two are defensible investigations or changes?

A. Evaluate greater search effort or iterative scans  
B. Remove the tenant predicate  
C. Compare scoped exact search or partial-index/partition strategies  
D. Increase the selected text-column width  
E. Increase maximum connections without changing candidate search

### Q10

A Python v2 HTTP Function has a Service Bus output binding named `outgoing`. The handler calls `outgoing.set(...)` inside a try/except and expects that block to catch a remote Service Bus send failure. It needs to decide its response based on the actual send outcome inside the handler. Which implementation change meets that requirement?

A. Catch `KeyError` around output serialization  
B. Return 202 before the binding write  
C. Call outgoing.set twice inside the existing handler exception block  
D. Invoke the SDK send inside the handler's error boundary

### Q11

An AKS Deployment's pods have `app: retrieval` and listen on 8080. They are Ready. A Service has selector `app: retriever`, `port: 80`, and `targetPort: 8080`. The Service has no backing endpoints. What is the smallest relevant repair?

A. Change the selector to match `app: retrieval`  
B. Change `port` to 8080 without changing the selector  
C. Raise the Deployment replica count from two to three  
D. Add a second readiness probe to the existing pods

### Q12

A Redis vector field is `FLOAT32 DIM 1536`. A client supplies a 1536-element array serialized as 64-bit floats. Which statement correctly diagnoses the raw query buffer?

A. 6144 bytes; dimension count controls the supplied element width  
B. 1536 bytes; each scalar occupies one byte  
C. 12288 supplied; 6144 required  
D. 12288 bytes; valid because both arrays have 1536 dimensions

### Q13 - Choose TWO

An App Service app uses a **versionless platform Key Vault reference**. A new valid secret version is available, but the app still uses the previous resolved value. Which two statements are correct?

A. A versionless reference resolves on every request  
B. Platform reference caching can explain the delay  
C. Direct SDK reads always share this same platform cache  
D. Supported configuration changes or a reference-refresh call can refetch it  
E. Publishing a vault version changes the backing credential automatically

### Q14

A Service Bus topic subscription should receive only messages with application property `region="west"`. A correlation rule was added, but east messages still arrive. The subscription retains its original true rule; rules have no actions. What is the most direct explanation and correction?

A. Move region to JSON  
B. Add another west rule so the two rules are ANDed  
C. Remove/replace the matching true rule  
D. Set SessionId to west without changing the existing rules

### Q15

A Container Apps HTTP service requires a controlled 90/10 traffic split between old and new revisions and quick traffic rollback. Which configuration most directly supports it?

A. Multiple active revisions with explicit traffic weights  
B. Single revision with ten replicas  
C. More replicas for the new version without changing revision traffic weights  
D. Revision labels alone without configuring traffic allocation

### Q16 - Choose TWO

A Cosmos query is represented by a lazy SDK iterator and will require several response pages. A developer records no result iteration and then reads the client's last response headers once, claiming the reported RU is the entire query cost. Which two corrections are appropriate?

A. Multiply the last charge by requested item count  
B. Enable cross-partition fan-out  
C. Consume the query's result pages  
D. Sum earlier point-read charges as the query cost  
E. Accumulate the query's per-response RU metadata/diagnostics

### Q17

A queue message includes `orderId`, and both producer and worker log that value. Their traces are still disconnected. Which change establishes distributed parent context rather than only a searchable business correlation?

A. Rename the logged orderId to traceId  
B. Inject context on send; extract and use it on receipt  
C. Copy the independent consumer trace ID into a producer log field  
D. Send both independent traces to the same exporter

### Q18

A project uses Python programming model v2 decorators, a supported Functions runtime v4 deployment, and an extension bundle version range in `host.json`. A developer proposes downgrading the runtime to v2 because the decorators are “v2.” Which explanation is correct?

A. These are separate compatibility axes  
B. All three version numbers must match  
C. host.json version 2.0 selects runtime v2  
D. The queue API version selects the programming model

### Q19

You store 1,000,000 vectors with 1536 components using uncompressed float32. What is the raw vector-value memory/storage lower bound, excluding rows, indexes, replicas, and headroom?

A. 1,536,000,000 bytes  
B. 3,072,000,000 bytes  
C. 12,288,000,000 bytes  
D. 6,144,000,000 bytes

### Q20

A newly deployed AKS pod is Pending. Events report `FailedScheduling` due to insufficient memory. No container has started. Which next action best matches that evidence?

A. Increase the container's database query timeout  
B. Replace the registry pull credential  
C. Compare requested memory with schedulable capacity  
D. Raise only the memory limit while retaining the unschedulable request

### Q21

Messages for one document must be processed in order while different documents may progress concurrently. The Service Bus entity supports sessions. What design best matches the requirement?

A. One session for all documents with concurrent processing inside it  
B. Document SessionId; exclusive session receive and ordered handling  
C. Document MessageId with duplicate detection  
D. Unordered competing receivers with increased prefetch

### Q22

You need only the unique AppRequests rows that have at least one failed AppDependencies row with matching OperationId. One request can have several matching failed dependencies. You do not need dependency columns. Which join avoids multiplying request rows by those matches?

A. `inner` followed by `count()` over all resulting rows  
B. `cross` followed by a latency percentile  
C. `leftouter` without filtering matched dependencies  
D. `leftsemi`, with suitable filters on each input

### Q23

A team replaces a .NET change-feed processor with a Python Cosmos DB-triggered Function. It assumes its handler's uncaught exception alone proves indefinite replay of the failed batch. What must be corrected?

A. Add a supported retry policy, replay-safe effects, and recovery after exhaustion  
B. Instantiate a Python ChangeFeedProcessorBuilder  
C. Rely on lease checkpointing to transact the external business effect  
D. Treat the lease container as a business dead-letter queue

### Q24 - Choose TWO

A Container Apps Service Bus worker has `minReplicas: 0`, `maxReplicas: 2`, and a queue target of five. Scaling is configured with a managed identity. Workers must start from zero when messages arrive and return to zero when idle. Which two checks verify that the design works?

A. Confirm that messageCount sets the SDK receive batch size to five  
B. Configure a 90/10 HTTP traffic split  
C. Observe backlog activation and successful receive/settle  
D. Treat maxReplicas as a shared database connection limit  
E. Check scaler, receiver, and image-pull authorization

### Q25

An Event Grid push webhook persistently returns 403 due to an authorization configuration error. The team wants to keep the security requirement. Which response best fits documented retry behavior and the cause?

A. Increase maximum attempts  
B. Repair access; inspect dead-letter/drop outcomes  
C. Increase TTL without repairing endpoint access  
D. Change subject filtering without repairing endpoint access

### Q26

A Cosmos container defines `/embedding` with float32 dimensions and a distance function, but its vector search structure has not been configured consistently. Which statement correctly separates the concerns?

A. The embedding policy generates the vectors automatically  
B. A scalar composite index supplies the missing vector search structure  
C. Session consistency chooses the vector index type  
D. Vector policy defines the contract; index policy defines the search structure

### Q27 - Choose TWO

A managed identity can inspect Azure resources through management-plane access. It cannot retrieve Key Vault secret values or consume from Service Bus. The principal and network endpoint are correct. Which two are relevant least-privilege data-role assignments for those operations?

A. Key Vault Secrets User at the appropriate scope  
B. App Configuration Data Reader for the Service Bus namespace  
C. Azure Service Bus Data Receiver at the appropriate scope  
D. Container Registry Repository Reader on the Key Vault  
E. Reader on the resource group as a substitute for both data roles

### Q28

A Python HTTP Function is declared `async def`, but it calls a synchronous, blocking database SDK directly for a slow query. Under concurrent load its event loop stalls. Which explanation and repair fit?

A. Keep the call and increase the HTTP response size  
B. Add an output binding to make the sync SDK asynchronous  
C. Await a supported async client or offload blocking I/O appropriately  
D. Increase the query timeout

### Q29

An ACR uses **RBAC Registry + ABAC Repository Permissions** mode. A worker only needs to pull images from an authorized repository; registry-wide catalog listing is not required. Legacy AcrPull alone has not granted the intended access. Which role direction fits this mode and requirement?

A. AcrPush at registry scope  
B. Container Registry Repository Reader with the required conditions  
C. Reader on the resource group  
D. Container Registry Repository Catalog Lister alone

### Q30 - Choose TWO

Review these two independent pool lifecycle defects. Which TWO changes repair them?

```python
def configure(connection):
    register_vector(connection)  # may start a transaction

def handle(pool):
    connection = pool.getconn()
    return connection.execute("SELECT 1").fetchone()
```

A. Commit/roll back setup so configure returns an idle connection  
B. Register vector types on an unrelated connection  
C. Increase max_size  
D. Borrow with pool.connection() or guarantee transaction cleanup and return  
E. Disable value parameter binding

### Q31

An App Configuration key is a Key Vault reference. The deployed identity has App Configuration Data Reader but no vault secret access; the provider also lacks the required secret-resolution configuration. What must the design add?

A. Another label for the secret version  
B. App Configuration Data Reader on the vault's resource group  
C. Configure the resolver and its vault secret-read access  
D. A shorter refresh interval without changing resolver permissions

### Q32

A worker cannot process a message until a known prerequisite arrives. It records the message's sequence number and intentionally defers it. What should the implementation do when that prerequisite becomes available?

A. Receive the deferred message by recorded sequence number  
B. Receive the ordinary DLQ  
C. Complete using only the business document ID  
D. Wait for normal active receive to select it automatically

### Q33

A PostgreSQL plan contains these nodes; the only ANN index uses `vector_l2_ops`. The SELECT orders by `<=>` and the table is large. Which diagnosis should be checked before tuning ANN search effort?

```text
Limit
  -> Sort
       Sort Key: (embedding <=> '[1,0,0]'::vector)
       -> Seq Scan on ai200_chunks
```

A. `<=>` and `<->` are aliases  
B. vector_l2_ops changes its metric per query  
C. The tenant B-tree supplies cosine ordering  
D. Cosine ordering has no compatible ANN index

### Q34

A Container App is reachable from its intended private network. The app setting says ingress is external, but the environment/network configuration does not expose a public route as assumed. Which interpretation is correct?

A. External ingress overrides a private environment's network design  
B. Inspect app ingress and environment network exposure separately  
C. A new image digest creates the missing public route  
D. More replicas create a public load-balancer route

### Q35

A script imports only the OpenTelemetry API, calls `get_tracer`, and creates spans. No SDK provider, span processor, or exporter is configured, and no OpenTelemetry distribution that configures this pipeline is initialized. What is the most relevant reason nothing appears in Application Insights?

A. Configure a supported SDK/distro export pipeline  
B. Add an order ID to every span  
C. Remove the HTTP parent span  
D. Increase the sampling interval without installing an exporter

### Q36

An Event Grid custom subscription must accept `Study.DocumentReady` only for tenant-a subjects and data.version greater than 1. Which configuration expresses the routing requirement?

A. Put a filter object in the event data  
B. Add a Service Bus SQL rule  
C. Set subscription event type, subject prefix, and data.version numeric filter  
D. Set every event ID to the tenant ID

### Q37

A PostgreSQL retrieval endpoint authenticates a tenant and runs a cosine nearest-neighbor query. Which query structure correctly retains tenant scope while using ascending cosine distance? Assume the database client binds the values.

A. `ORDER BY embedding <=> %s DESC LIMIT 3`, then remove other tenants from the returned rows  
B. `WHERE tenant_id = %s ORDER BY embedding <=> %s LIMIT 3`  
C. `WHERE tenant_id = %s ORDER BY embedding <#> %s DESC LIMIT 3`, with no metric migration  
D. `ORDER BY embedding <=> %s LIMIT 3`, using the tenant only in an application log field

### Q38

A Container Apps release changed an external database schema incompatibly with the previous revision. The new revision is unhealthy. What is the accurate limit of shifting HTTP traffic back to the old revision?

A. Routing rollback restores database state  
B. Routing rollback removes already sent messages  
C. Routing rollback recreates prior vault versions  
D. Routing changes do not undo external schema changes

### Q39 - Choose TWO

A cache-aside implementation commits an update, deletes the cache key, and uses a TTL. During concurrency tests, a reader that fetched the old source value repopulates it **after** the deletion. Separately, a plain successful Redis `SET` replaces a key that previously had an expiry. Which two statements are correct?

A. A stale refill can survive until its expiry  
B. Post-commit deletion prevents every concurrent stale refill  
C. Replacing SET drops the old expiry unless explicitly preserved/replaced  
D. TTL -2 denotes an existing persistent key  
E. Versioned keys solve freshness even with an indefinitely stale version pointer

### Q40

A sampled AppRequests result has three stored rows with ItemCount 1, 10, and 5. For this supported sampling interpretation, which pair describes stored rows and sampling-weighted represented requests?

A. 16 stored rows and 3 represented requests  
B. 3 stored rows and 3 represented requests  
C. 3 stored rows; weighted represented total 16  
D. 16 stored rows and 16 independently observed requests

## Answer key and reasoning

<details>
<summary>Open only after recording all answers and explanations</summary>

Use the links below to revisit the relevant documentation and implementation sections in Labs.

| Q | Answer | Objective | Why correct; why the alternatives fail | Repair |
|---|---|---|---|---|
| 1 | B | D10 | (120-24)/8=12. A spends the reserved budget; C exceeds the global budget; D confuses process count with an arbitrary pool-size constraint. | [W4](03-lab-workbook.md#w4-postgresql-parameterized-retrieval-and-bounded-pooling); [D-PSYCOPG](https://www.psycopg.org/psycopg3/docs/advanced/pool.html), [D-POOL](https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-pgbouncer) |
| 2 | D | C2 | Explicit build -> test -> push dependencies gate publication. A allows push before test success; B removes prerequisite waiting; C makes the publish step depend on itself rather than on test success. | [W1](03-lab-workbook.md#w1-acr-build-container-test-and-conditional-push); [C-TASK-YAML](https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-reference-yaml) |
| 3 | A | I1 | Redelivery after ambiguous settlement is safe only when the committed operation is recognized with its effect. B does not deduplicate receive-side work. C leaves a window in which the business update is committed but no processed-operation record exists, allowing duplicate work after redelivery. D risks losing the work if the message is completed but the database transaction fails. | [W6](03-lab-workbook.md#w6-service-bus-send-validate-renew-settle-and-inspect-dlq); [I-BUS](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-transfers-locks-settlement), [I-BUS-SDK](https://learn.microsoft.com/en-us/python/api/overview/azure/servicebus-readme?view=azure-python) |
| 4 | C | S4 | Total 2800 divided by 10 measurements gives 280. A gives unequal-size rows equal weight, B averages sums rather than measurements, and D discards the first row. | [W10](03-lab-workbook.md#w10-real-local-trace-propagation-and-kql-metric-aggregates); [S-APPMETRICS](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/appmetrics) |
| 5 | B | D2 | Bounded staleness adds configured lag bounds. Session is session-scoped; consistent prefix orders observations but does not add that bound; eventual does not promise either stated bound. | Guide 3.2; [D-CONSISTENCY](https://learn.microsoft.com/en-us/azure/cosmos-db/consistency-levels) |
| 6 | A | C3 | The premise identifies the platform port in the classic model. EXPOSE documents a container port but is not this routing repair; loopback prevents external reachability; a longer timeout does not repair the wrong port. | L3; [C-APP](https://learn.microsoft.com/en-us/azure/app-service/configure-custom-container) |
| 7 | C | I2 | CloudEvents webhook validation uses its documented OPTIONS handshake. Event Grid schema POST validation is different; the other changes do not implement that protocol. | [W8](03-lab-workbook.md#w8-custom-event-grid-publishing-and-filtering); [I-VALIDATE](https://learn.microsoft.com/en-us/azure/event-grid/end-point-validation-cloud-events-schema), [I-VALIDATE-CLASSIC](https://learn.microsoft.com/en-us/azure/event-grid/end-point-validation-event-grid-events-schema) |
| 8 | D, E | S2 | Selectors must apply the intended overlay and refresh must watch the correct sentinel and be invoked/consumed. A reverses precedence, B watches the wrong label, and C freezes an ordinary copied integer. | [W9](03-lab-workbook.md#w9-app-configuration-defaults-labels-and-repeated-refresh); [S-CONFIG](https://learn.microsoft.com/en-us/azure/azure-app-configuration/quickstart-python-provider), [S-REFRESH](https://learn.microsoft.com/en-us/azure/azure-app-configuration/enable-dynamic-configuration-python) |
| 9 | A, C | D7 | Search effort/iterative scans or a better scoped access strategy address candidate exhaustion while preserving authorization. B removes security; D/E do not fix the diagnosed candidate shortage. | L9; [D-PG-TUNE](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector), [D-PG-UPSTREAM](https://github.com/pgvector/pgvector) |
| 10 | D | I3 | The SDK provides an actual send boundary the handler can handle. Output-binding host operations are not completed by merely setting the output object; payload/name/status changes do not move that boundary. | [W7](03-lab-workbook.md#w7-actual-python-functions-bindings-and-retry-ownership); [I-FUNC-OUTPUT](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-service-bus-output), [I-RETRIES](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-error-pages) |
| 11 | A | C6 | No endpoints with the stated label mismatch points to the selector. The target port already matches; replicas/probes do not repair a mismatched selector. | L5; [C-SERVICE](https://kubernetes.io/docs/concepts/services-networking/service/), [C-MANIFEST](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/) |
| 12 | C | D12 | 1536x8=12288 supplied; 1536x4=6144 required. Matching dimensions do not fix element serialization. Scalar filtering cannot repair a malformed vector buffer. | L10; [D-REDIS-VECTOR](https://learn.microsoft.com/en-us/azure/redis/overview-vector-similarity), [D-REDIS-MEMORY](https://learn.microsoft.com/en-us/azure/redis/tutorial-agent-memory) |
| 13 | B, D | S1 | App Service platform references have documented caching/refetch behavior and a refresh path. A assumes per-request resolution, C incorrectly generalizes the cache, E confuses storing a secret with rotating its backing credential. | Guide 5.2; [S-KV-REF](https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references), [S-ROTATE](https://learn.microsoft.com/en-us/azure/key-vault/secrets/tutorial-rotation) |
| 14 | C | I1 | With the stated no-action rules, the true rule still admits messages. Filters inspect properties, rules are not simply ANDed, and sessions address a different requirement. | Guide 4.1; [I-BUS-FILTER](https://learn.microsoft.com/en-us/azure/service-bus-messaging/topic-filters) |
| 15 | A | C4 | Multiple revisions and explicit weights express the HTTP split/rollback. Replica counts do not divide release traffic by version; queue scaling and secrets do not create the proposed release routing. | L4; [C-REV](https://learn.microsoft.com/en-us/azure/container-apps/revisions) |
| 16 | C, E | D1, D2 | Consume pages and account for their observed costs. Multiplying one header by requested item count is not billing measurement; cross-partition fan-out is not needed here; unrelated point reads are not this query's cost. | [W3](03-lab-workbook.md#w3-cosmos-sdk-write-point-read-filtered-vector-query-and-ru-accounting); [D-COSMOS-API](https://learn.microsoft.com/en-us/python/api/azure-cosmos/azure.cosmos.containerproxy?view=azure-python), [D-COSMOS-METRICS](https://learn.microsoft.com/en-us/azure/cosmos-db/query-metrics-performance-python) |
| 17 | B | S3 | Inject/extract creates a parent context across the hop. Renaming a business ID or editing logs does not establish span parentage, and a shared export destination does not join traces automatically. | [W10](03-lab-workbook.md#w10-real-local-trace-propagation-and-kql-metric-aggregates); [S-PROPAGATION](https://opentelemetry.io/docs/languages/python/propagation/) |
| 18 | A | I4 | Programming model, runtime, and extension versions are independent compatibility decisions. Matching their numbers is not a valid selection method; host.json schema and queue API do not select runtime v2. | [W7](03-lab-workbook.md#w7-actual-python-functions-bindings-and-retry-ownership); [I-FUNCTIONS](https://learn.microsoft.com/en-us/azure/azure-functions/functions-reference-python), [I-BINDINGS](https://learn.microsoft.com/en-us/azure/azure-functions/functions-triggers-bindings) |
| 19 | D | D8 | 1,000,000x1536x4=6,144,000,000 bytes of values only. A assumes one byte, B two, C eight. None includes index/row/replica/headroom overhead. | Guide 3.3; [D-PG-TUNE](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector) |
| 20 | C | C7 | Scheduler events identify resource fit before startup. SQL timeouts/HTTP paths are later layers; pull credentials do not repair insufficient schedulable memory. | L5; [C-AKS](https://learn.microsoft.com/en-us/azure/aks/troubleshooting), [C-MANIFEST](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/) |
| 21 | B | I1 | Per-document sessions allow independent streams while preserving related order with suitable handler behavior. A serializes unrelated streams then may break processing order; MessageId deduplication and prefetch do not supply this contract. | [W6](03-lab-workbook.md#w6-service-bus-send-validate-renew-settle-and-inspect-dlq); [I-BUS-SESSIONS](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-sessions) |
| 22 | D | S4 | Leftsemi retains matching left rows without emitting a row per dependency match. Inner/leftouter need additional care and cross multiplies; this question does not need dependency columns. | [W10](03-lab-workbook.md#w10-real-local-trace-propagation-and-kql-metric-aggregates); [S-KQL](https://learn.microsoft.com/en-us/kusto/query/tutorials/learn-common-operators) |
| 23 | A | D4 | Retry ownership/configuration and terminal recovery matter alongside replay-safe effects. The documented processor SDK is not a Python builder; lease checkpointing does not make an external business update atomic; leases are not a business DLQ. | [W7](03-lab-workbook.md#w7-actual-python-functions-bindings-and-retry-ownership); [D-FEED](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-processor), [I-FUNC-FEED](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-cosmosdb-v2-trigger), [I-RETRIES](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-error-pages) |
| 24 | C, E | C5 | Scaling plus real receive/settle and all applicable auth paths must work. Queue targets do not configure SDK batch size; an HTTP split is unnecessary; replicas do not define a global database pool. | [W2](03-lab-workbook.md#w2-read-an-actual-container-apps-event-scale-configuration), [W6](03-lab-workbook.md#w6-service-bus-send-validate-renew-settle-and-inspect-dlq); [C-SCALE](https://learn.microsoft.com/en-us/azure/container-apps/scale-app) |
| 25 | B | I2 | Persistent authorization failure requires authorization repair; checked push-delivery guidance treats 403 as nonretryable. Retry count/TTL do not supply roles, and the subject is not token renewal. Inspect configured dead-lettering rather than assume unlimited retention. | [W8](03-lab-workbook.md#w8-custom-event-grid-publishing-and-filtering); [I-EVENT](https://learn.microsoft.com/en-us/azure/event-grid/delivery-and-retry) |
| 26 | D | D3 | Vector contract and index structure are separate compatible settings. Neither generates embeddings automatically, scalar composites are not the vector structure, and consistency does not choose ANN type. | [W3](03-lab-workbook.md#w3-cosmos-sdk-write-point-read-filtered-vector-query-and-ru-accounting); [D-COSMOS-VECTOR](https://learn.microsoft.com/en-us/azure/cosmos-db/vector-search) |
| 27 | A, C | S1 | Secrets User and Data Receiver fit the specified data operations. App Configuration and registry roles authorize different services; management Reader is not either data grant. | L1, [W6](03-lab-workbook.md#w6-service-bus-send-validate-renew-settle-and-inspect-dlq); [S-VAULT](https://learn.microsoft.com/en-us/azure/key-vault/secrets/quick-create-python), [I-BUS-PY](https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-python-how-to-use-queues) |
| 28 | C | I3 | Async syntax does not make a blocking client nonblocking. Use a supported async path or appropriate execution model; response size, unrelated bindings and a longer query timeout do not free the event loop. | Guide 4.3; [I-FUNCTIONS](https://learn.microsoft.com/en-us/azure/azure-functions/functions-reference-python) |
| 29 | B | C1 | ABAC repository mode uses repository read roles/conditions. AcrPush does not repair that mode, management Reader is not repository data access, and catalog listing alone does not permit pulling image content. | Guide 2.1; [C-ACR-AUTH](https://learn.microsoft.com/en-us/azure/container-registry/container-registry-rbac-abac-repository-permissions) |
| 30 | A, D | D5, D10 | Pool setup must return an idle connection and every borrower must return it. B configures another connection, C masks a leak, and E disables value binding without solving either lifecycle defect. | [W4](03-lab-workbook.md#w4-postgresql-parameterized-retrieval-and-bounded-pooling); [D-PSYCOPG](https://www.psycopg.org/psycopg3/docs/advanced/pool.html) |
| 31 | C | S2 | A reference needs a configured resolver and vault authorization. Labels, App Configuration read access, and faster refresh do not grant secret data access. | [W9](03-lab-workbook.md#w9-app-configuration-defaults-labels-and-repeated-refresh), L1; [S-CONFIG](https://learn.microsoft.com/en-us/azure/azure-app-configuration/quickstart-python-provider), [S-VAULT](https://learn.microsoft.com/en-us/azure/key-vault/secrets/quick-create-python) |
| 32 | A | I1 | Deferred receive uses recorded sequence numbers. B targets the DLQ, but deferral does not move the message there. C cannot complete the message using only a business document ID; completion requires the received message and its lock. D is incorrect because ordinary active-message receives do not automatically retrieve deferred messages. | [W6](03-lab-workbook.md#w6-service-bus-send-validate-renew-settle-and-inspect-dlq); [I-BUS-SDK](https://learn.microsoft.com/en-us/python/api/overview/azure/servicebus-readme?view=azure-python) |
| 33 | D | D6 | `<=>` uses cosine distance and needs a compatible index/operator class. Operators are not aliases, operator classes do not automatically mutate, and scalar indexes do not alter HNSW's metric. | L9; [D-PGVECTOR](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgvector), [D-PG-UPSTREAM](https://github.com/pgvector/pgvector) |
| 34 | B | C7, C4 | App ingress and environment/network exposure must be diagnosed together. Image identity/replica count do not create a public route, and external ingress is not a bypass of the environment network design. | Guide 2.3, L4; [C-TROUBLE](https://learn.microsoft.com/en-us/azure/container-apps/troubleshooting) |
| 35 | A | S3 | A real provider/exporter path is missing. Business IDs are optional attributes, custom spans can export, and a sampling setting does not instantiate an exporter. | [W10](03-lab-workbook.md#w10-real-local-trace-propagation-and-kql-metric-aggregates); [S-OTEL-PY](https://learn.microsoft.com/en-us/python/api/overview/azure/monitor-opentelemetry-readme?view=azure-python), [S-PROPAGATION](https://opentelemetry.io/docs/languages/python/propagation/) |
| 36 | C | I2 | Event type, subject and numeric advanced conditions belong to the event subscription. Event data is not subscription management; Service Bus filters are different; IDs are not routing predicates here. | [W8](03-lab-workbook.md#w8-custom-event-grid-publishing-and-filtering); [I-FILTER](https://learn.microsoft.com/en-us/azure/event-grid/event-filtering) |
| 37 | B | D9 | Trusted tenant restriction stays inside the retrieval query; ascending cosine distance returns nearest matches. A/D omit database tenant scope and A reverses ranking; C changes metric/order without justification. | [W4](03-lab-workbook.md#w4-postgresql-parameterized-retrieval-and-bounded-pooling), L9; [D-PGVECTOR](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgvector) |
| 38 | D | C4 | Revisions/traffic rollback do not transactionally reverse external database state, messages or vault changes. Plan compatible migrations/rollbacks independently. | L4; [C-REV](https://learn.microsoft.com/en-us/azure/container-apps/revisions) |
| 39 | A, C | D11 | The stale repopulation race is real, and ordinary replacing SET drops the prior expiry unless explicitly addressed. B ignores the race; -2 means missing, not no expiry; a stale version pointer cannot guarantee freshness. | [W5](03-lab-workbook.md#w5-reproduce-cache-invalidations-concurrency-trap-locally); [D-REDIS-TTL](https://redis.io/docs/latest/commands/ttl/), [D-REDIS-SET](https://redis.io/docs/latest/commands/set/) |
| 40 | C | S4 | Three rows carry weights summing to 16. The sum is sampling-weighted representation, not proof of sixteen independently stored unsampled events. A/D confuse rows with weights; B ignores weights. | Guide 5.5; [S-SCHEMA](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/apprequests) |

</details>

## Scoring and remediation

Use the key's **first objective** to group mistakes:

| Domain | Questions | Total |
|---|---|---:|
| Containers | 2, 6, 11, 15, 20, 24, 29, 34, 38 | 9 |
| Data | 1, 5, 9, 12, 16, 19, 23, 26, 30, 33, 37, 39 | 12 |
| Integration | 3, 7, 10, 14, 18, 21, 25, 28, 32, 36 | 10 |
| Security/observability | 4, 8, 13, 17, 22, 27, 31, 35, 40 | 9 |

As a **self-imposed remediation threshold**, aim for at least 34/40 with domain floors 7/9, 9/12, 8/10, 7/9 on an unseen first attempt. These thresholds are not psychometrically validated and do not convert to Microsoft's 700 scaled score.

For each wrong **or guessed** answer: record the missed condition, explain why every alternative fails, use the listed source/example, then solve a changed scenario without the key. If you have already read the questions or key, the score is review practice, not independent evidence. Finish with practical demonstrations and the official assessment rather than treating this third paper as a pass guarantee.
