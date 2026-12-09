# Practice exam C - mixed implementation challenge

[Start page](README.md) | [Worked examples](08-worked-implementation-examples.md) | [Readiness](06-revision-and-readiness.md)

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

An ACR task must build an image, run tests inside that built image, then push only if tests succeed. Which fragment explicitly expresses that dependency chain?

A. Put a push step before a test step, with both depending on `build`  
B. Give the test and push the same ID so they share a status  
C. Configure a source trigger and let the deployment decide whether tests passed  
D. Give build/test steps IDs and make test depend on build and push depend on test

### Q3

A PeekLock worker commits a business update, then loses its connection while completing the message. The message becomes available again. Which repair directly addresses duplicate business effects?

A. Atomically record a stable operation ID with the business effect; on redelivery recognize that committed operation and settle safely  
B. Enable duplicate detection on sends and keep the handler unchanged  
C. Increase message TTL beyond the longest business transaction  
D. Switch the receiver to receive-and-delete before applying the business update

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

A. Correct `WEBSITES_PORT` for this classic configuration; use the sidecar target-port configuration instead only if using that model  
B. Add `EXPOSE 8080` and rely on it to update platform routing  
C. Change the listener to `127.0.0.1:8080` while leaving platform routing unchanged  
D. Increase the container startup timeout while leaving the platform's target port unchanged

### Q7

A custom webhook is receiving events using **CloudEvents**, and event-subscription creation fails during endpoint validation. The owner added only code that echoes an Event Grid schema `validationCode` from a POST body. What should they investigate first?

A. Whether the POST handler returns the delivered event ID as an Event Grid schema validation response  
B. Whether the publisher creates a fresh event ID on every send retry  
C. Whether the webhook implements the CloudEvents OPTIONS validation protocol required for this subscription  
D. Whether the normal notification handler returns 202 rather than 200 without implementing OPTIONS

### Q8 - Choose TWO

An App Configuration provider loads a default `retrieval:k=3` and a study-labeled override `retrieval:k=5`. It watches the study-labeled sentinel. The application must pick up a new study value without restarting. Which two changes are directly required in the described design?

A. Load study selectors before defaults so the default confirms the override  
B. Change the unlabeled sentinel even though the watch specifies the study label  
C. Read the setting once into a module-level integer and reuse it forever  
D. Load defaults first and then study selectors so the intended override wins  
E. Update the study value, then its watched sentinel, and invoke refresh checks while consuming refreshed values

### Q9 - Choose TWO

A pgvector HNSW query is fast but returns fewer than `k` authorized tenant results. Enough matching rows exist, and inspection shows too few ANN candidates survive the selective tenant filter. Which two are defensible investigations or changes?

A. Raise supported search effort or use supported iterative scanning, measuring recall and latency  
B. Remove the tenant predicate, then discard unauthorized rows after returning results  
C. Compare a suitably tenant-scoped exact search or an appropriate partial-index/partition design  
D. Change only the selected text column and assume candidate recall is fixed  
E. Raise PostgreSQL connection count while leaving candidate retrieval unchanged

### Q10

A Python v2 HTTP Function has a Service Bus output binding named `outgoing`. The handler calls `outgoing.set(...)` inside a try/except and expects that block to catch a remote Service Bus send failure. It needs to decide its response based on the actual send outcome inside the handler. Which implementation change meets that requirement?

A. Catch `KeyError` around the string passed to `outgoing.set`  
B. Increase the HTTP response status from 200 to 202  
C. Add the queue name to the JSON body without changing the binding  
D. Use a Service Bus SDK send that the handler actually invokes/awaits and handle its documented failure path

### Q11

An AKS Deployment's pods have `app: retrieval` and listen on 8080. They are Ready. A Service has selector `app: retriever`, `port: 80`, and `targetPort: 8080`. The Service has no backing endpoints. What is the smallest relevant repair?

A. Change the selector to match `app: retrieval`  
B. Change `port` to 8080 without changing the selector  
C. Raise the Deployment replica count from two to three  
D. Add a second readiness probe to the existing pods

### Q12

A Redis vector field is `FLOAT32 DIM 1536`. A client supplies a 1536-element array serialized as 64-bit floats. Which statement correctly diagnoses the raw query buffer?

A. It is the expected 6144 bytes because dimensions alone determine serialization  
B. It is 1536 bytes because every vector element is encoded as one byte  
C. It is 12288 bytes rather than the expected 6144; serialize the required type/dimension consistently  
D. It is valid if the scalar tenant filter matches exactly one document

### Q13 - Choose TWO

An App Service app uses a **versionless platform Key Vault reference**. A new valid secret version is available, but the app still uses the previous resolved value. Which two statements are correct?

A. A versionless URI guarantees every HTTP request makes a fresh Key Vault call  
B. This App Service resolution path can cache values; documented refetch/refresh behavior can explain the delay  
C. All direct `SecretClient.get_secret` calls share the same App Service platform cache  
D. A supported app configuration change or authenticated reference-refresh operation can cause earlier resolution  
E. Creating a secret version automatically updates the corresponding credential in the backing system

### Q14

A Service Bus topic subscription should receive only messages with application property `region="west"`. A correlation rule was added, but east messages still arrive. The subscription retains its original true rule; rules have no actions. What is the most direct explanation and correction?

A. Correlation filters inspect message bodies, so move `region` into JSON  
B. Rules combine with AND, so add a second correlation rule for west  
C. The true rule still matches other messages; remove/replace it so the remaining rule set expresses the intended property filter  
D. Correlation filtering requires a session ID equal to the region property

### Q15

A Container Apps HTTP service requires a controlled 90/10 traffic split between old and new revisions and quick traffic rollback. Which configuration most directly supports it?

A. Multiple active revisions with explicit traffic allocation; keep the prior healthy revision available  
B. Single active revision with ten replicas and a changed image tag  
C. A Service Bus scale target of ten messages per replica  
D. A secret update without a new revision or traffic configuration

### Q16 - Choose TWO

A Cosmos query is represented by a lazy SDK iterator and will require several response pages. A developer records no result iteration and then reads the client's last response headers once, claiming the reported RU is the entire query cost. Which two corrections are appropriate?

A. Multiply that last RU value by the number of items requested  
B. Enable cross-partition queries even when the tenant partition is known  
C. Consume the required result pages to execute the intended logical query  
D. Sum costs only from unrelated point reads performed before constructing the iterator  
E. Accumulate the relevant per-response charge metadata/diagnostics instead of assuming the last header is the total

### Q17

A queue message includes `orderId`, and both producer and worker log that value. Their traces are still disconnected. Which change establishes distributed parent context rather than only a searchable business correlation?

A. Rename `orderId` to `traceId` without changing the tracing API calls  
B. Inject trace context into a suitable message carrier, extract it on receipt, and create the consumer span using that context  
C. Add the consumer's independently generated trace ID to the producer log afterward  
D. Export both independent traces to a workspace with the same retention setting

### Q18

A project uses Python programming model v2 decorators, a supported Functions runtime v4 deployment, and an extension bundle version range in `host.json`. A developer proposes downgrading the runtime to v2 because the decorators are “v2.” Which explanation is correct?

A. The Python programming model, Functions runtime, and binding extension versions are different version axes; choose compatible supported versions, not matching numbers  
B. All three numbers must match because the decorator name defines the host runtime  
C. `host.json` version 2.0 requires Functions runtime v2  
D. The Service Bus queue API version determines the Python programming model

### Q19

You store 1,000,000 vectors with 1536 components using uncompressed float32. What is the raw vector-value memory/storage lower bound, excluding rows, indexes, replicas, and headroom?

A. 1,536,000,000 bytes  
B. 3,072,000,000 bytes  
C. 12,288,000,000 bytes  
D. 6,144,000,000 bytes

### Q20

A newly deployed AKS pod is Pending. Events report `FailedScheduling` due to insufficient memory. No container has started. Which next action best matches that evidence?

A. Change the application's downstream SQL query timeout  
B. Restart the pod repeatedly to refresh its image-pull credentials  
C. Compare pod memory requests and available schedulable node capacity, then correct the justified request/capacity constraint  
D. Change the public ingress route from `/api` to `/health`

### Q21

Messages for one document must be processed in order while different documents may progress concurrently. The Service Bus entity supports sessions. What design best matches the requirement?

A. Put all documents into one session and launch unrelated async tasks for every received message  
B. Use a stable document ID as SessionId, receive sessions exclusively, and preserve processing order within each session  
C. Use document ID only as MessageId and rely on send duplicate detection to serialize processing  
D. Enable more receiver prefetch and assume completion order follows send order

### Q22

You need only the unique AppRequests rows that have at least one failed AppDependencies row with matching OperationId. One request can have several matching failed dependencies. You do not need dependency columns. Which join avoids multiplying request rows by those matches?

A. `inner` followed by `count()` over all resulting rows  
B. `cross` followed by a latency percentile  
C. `leftouter` without filtering matched dependencies  
D. `leftsemi`, with suitable filters on each input

### Q23

A team replaces a .NET change-feed processor with a Python Cosmos DB-triggered Function. It assumes its handler's uncaught exception alone proves indefinite replay of the failed batch. What must be corrected?

A. Understand/configure the trigger's supported retry and terminal-failure behavior; combine that with idempotent downstream effects and a recovery plan  
B. Install a Python `ChangeFeedProcessorBuilder` identical to the .NET API  
C. Change the source container's scalar indexing mode so function exceptions become transactions  
D. Treat the lease container as an automatic business DLQ requiring no failure design

### Q24 - Choose TWO

A Container Apps Service Bus worker has `minReplicas: 0`, `maxReplicas: 2`, and a queue target of five. Scaling is configured with a managed identity. Which two checks are necessary before declaring the queue-to-zero design functional?

A. Confirm that the queue target forces the receiver to fetch exactly five messages per SDK call  
B. Confirm the system can create an HTTP traffic split before enabling the queue rule  
C. Observe activation from a backlog **and actual receive/settle work**, with an appropriate running worker image  
D. Confirm two replicas together constitute a global PostgreSQL connection pool of size two  
E. Verify the selected identity's scaler access and the receiver's data access, alongside separate image-pull requirements

### Q25

An Event Grid push webhook persistently returns 403 due to an authorization configuration error. The team wants to keep the security requirement. Which response best fits documented retry behavior and the cause?

A. Increase the retry-attempt limit and expect Event Grid to refresh the handler's role assignment automatically  
B. Correct handler authentication/authorization and inspect dead-letter/drop outcomes; do not assume 403 is an ordinary retry-until-fixed response  
C. Increase event TTL and leave the authorization mismatch unchanged  
D. Change the event's subject prefix and assume this refreshes its access token

### Q26

A Cosmos container defines `/embedding` with float32 dimensions and a distance function, but its vector search structure has not been configured consistently. Which statement correctly separates the concerns?

A. The embedding policy determines the model that will generate vectors on write  
B. A scalar composite index automatically supplies the missing ANN structure  
C. Setting session consistency determines vector index type and metric  
D. The vector policy describes the stored vector contract; the matching vector index policy configures how that path is searched

### Q27 - Choose TWO

A managed identity can inspect Azure resources through management-plane access. It cannot retrieve Key Vault secret values or consume from Service Bus. The principal and network endpoint are correct. Which two are relevant least-privilege data-role assignments for those operations?

A. Key Vault Secrets User at the appropriate scope  
B. App Configuration Data Reader for the Service Bus namespace  
C. Azure Service Bus Data Receiver at the appropriate scope  
D. Container Registry Repository Reader on the Key Vault  
E. Reader on the resource group as a substitute for both data roles

### Q28

A Python HTTP Function is declared `async def`, but it calls a synchronous, blocking database SDK directly for a slow query. Under concurrent load its event loop stalls. Which explanation and repair fit?

A. The async declaration automatically converts the SDK into nonblocking I/O; increase only the response-body size  
B. Functions output bindings change all database operations to nonblocking calls  
C. Use a properly supported async client with awaited operations, or move blocking work to an appropriate execution model rather than blocking the event loop  
D. Increase the query timeout while keeping the same blocking call on the event loop

### Q29

An ACR uses **RBAC Registry + ABAC Repository Permissions** mode. A worker only needs to pull images from an authorized repository; registry-wide catalog listing is not required. Legacy AcrPull alone has not granted the intended access. Which role direction fits this mode and requirement?

A. Add AcrPush because push transitively fixes all ABAC repository grants  
B. Use the relevant Container Registry Repository Reader assignment/conditions and do not assume it also grants catalog listing  
C. Give the worker repository write access and assume broader rights are required for every pull  
D. Assign only Container Registry Repository Catalog Lister because listing metadata permits image pulls

### Q30 - Choose TWO

A psycopg pool creates new connections using a configure callback that registers pgvector types. The callback leaves a transaction open. Later, request handlers borrow connections manually but do not return them on errors. Which two changes address these different lifecycle defects?

A. Make the configure callback leave the connection idle, committing/rolling back its setup transaction appropriately  
B. Register vector types only on a separate connection that never enters the pool  
C. Increase `max_size` until leaked connections are unlikely  
D. Use a proper pool connection context or guaranteed return/transaction cleanup for each borrowed connection  
E. Use Python string concatenation so parameter binding cannot hold the connection

### Q31

An App Configuration key is a Key Vault reference. The deployed identity has App Configuration Data Reader but no vault secret access; the provider also lacks the required secret-resolution configuration. What must the design add?

A. Another label named after the secret version, without changing resolution/permissions  
B. Registry pull permission for the referenced vault's hostname  
C. Appropriate provider secret-resolution configuration/credential and Key Vault data access for the resolver identity  
D. A shorter configuration refresh interval as a substitute for vault permission

### Q32

A worker cannot process a message until a known prerequisite arrives. It records the message's sequence number and intentionally defers it. What should the implementation do when that prerequisite becomes available?

A. Receive the deferred message explicitly using its sequence number; do not assume it will reappear in ordinary active-message receive  
B. Read it automatically from the DLQ because defer and dead-letter select the same subqueue  
C. Send Complete using only the document ID without receiving/locking the deferred message  
D. Wait for message TTL to renew its original processing lock

### Q33

A PostgreSQL query orders by `embedding <=> query_vector`, but the only ANN index is HNSW with `vector_l2_ops`. Which diagnosis is correct?

A. `<=>` and `<->` are aliases, so only the number of rows matters  
B. `vector_l2_ops` automatically changes its metric to match each query  
C. A scalar tenant index changes the HNSW operator class at execution time  
D. The query uses cosine distance but the ANN index is L2; choose a matching operator class/index or an intentionally different query metric

### Q34

A Container App is reachable from its intended private network. The app setting says ingress is external, but the environment/network configuration does not expose a public route as assumed. Which interpretation is correct?

A. External app ingress always creates unrestricted public Internet reachability regardless of environment/network design  
B. App ingress scope and environment/network connectivity are distinct layers; inspect both before changing exposure  
C. The active revision's image digest determines whether a private environment has public DNS  
D. Increasing maxReplicas creates a public load-balancer route for the private environment

### Q35

A script imports only the OpenTelemetry API, calls `get_tracer`, and creates spans. No SDK provider, span processor, or exporter is configured, and no distro is initialized. What is the most relevant reason nothing appears in Application Insights?

A. The API does not by itself provide an export pipeline; configure a supported SDK/distro/provider/exporter path once  
B. Application Insights requires every span to have a business order ID  
C. Custom spans cannot be exported when their parent is an HTTP server span  
D. Setting a longer sampling interval automatically creates the missing exporter

### Q36

An Event Grid custom subscription must accept `Study.DocumentReady` only for tenant-a subjects and data.version greater than 1. Which configuration expresses the routing requirement?

A. Put filter declarations inside the publisher's event `data` and leave the subscription unfiltered  
B. Put `region='west'` in a Service Bus SQL filter on the custom topic  
C. Configure the subscription's included event type, subject prefix, and numeric advanced filter on `data.version`  
D. Replace the event ID with the tenant name and rely on duplicate detection as filtering

### Q37

A PostgreSQL retrieval endpoint authenticates a tenant and runs a cosine nearest-neighbor query. Which query structure correctly retains tenant scope while using ascending cosine distance? Assume the database client binds the values.

A. `ORDER BY embedding <=> %s DESC LIMIT 3`, then remove other tenants from the returned rows  
B. `WHERE tenant_id = %s ORDER BY embedding <=> %s LIMIT 3`  
C. `WHERE tenant_id = %s ORDER BY embedding <#> %s DESC LIMIT 3`, with no metric migration  
D. `ORDER BY embedding <=> %s LIMIT 3`, using the tenant only in an application log field

### Q38

A Container Apps release changed an external database schema incompatibly with the previous revision. The new revision is unhealthy. What is the accurate limit of shifting HTTP traffic back to the old revision?

A. It restores the database schema automatically because revisions include external database state  
B. It removes all in-flight messages sent by the new revision  
C. It forces Key Vault to recreate old secret versions  
D. It can restore traffic routing, but external data/schema compatibility needs its own migration/rollback strategy

### Q39 - Choose TWO

A cache-aside implementation commits an update, deletes the cache key, and uses a TTL. During concurrency tests, a reader that fetched the old source value repopulates it **after** the deletion. Separately, a plain successful Redis `SET` replaces a key that previously had an expiry. Which two statements are correct?

A. The interleaving can serve stale data; TTL bounds its residence under the stated expiry policy but is not strict freshness  
B. Deleting once after commit proves no earlier reader can repopulate stale data  
C. An ordinary replacing SET does not preserve the previous TTL unless the command/options explicitly preserve or replace it  
D. Redis TTL -2 means an existing key has no expiry  
E. Versioned keys guarantee freshness even if the caller's version pointer can remain stale indefinitely

### Q40

A sampled AppRequests result has three stored rows with ItemCount 1, 10, and 5. For this supported sampling interpretation, which pair describes stored rows and sampling-weighted represented requests?

A. 16 stored rows and 3 represented requests  
B. 3 stored rows and exactly 3 represented requests regardless of ItemCount  
C. 3 stored rows and a weighted represented total of 16, subject to the sampling model rather than an exact unsampled census  
D. 16 stored rows and an exact count of 16 independently observed requests

## Answer key and reasoning

<details>
<summary>Open only after recording all answers and explanations</summary>

The mapping is for remediation. A reference code resolves in the [reference library](07-reference-library.md); W numbers resolve in the [worked companion](08-worked-implementation-examples.md).

| Q | Answer | Objective | Why correct; why the alternatives fail | Repair |
|---|---|---|---|---|
| 1 | B | D10 | (120-24)/8=12. A spends the reserved budget; C exceeds the global budget; D confuses process count with an arbitrary pool-size constraint. | W4; D-PSYCOPG, D-POOL |
| 2 | D | C2 | Explicit build -> test -> push dependencies gate publication. A allows push before test success; B breaks distinct step identification; C is a trigger, not the intra-task success chain. | W1; C-TASK-YAML |
| 3 | A | I1 | Redelivery after ambiguous settlement is safe only when the committed operation is recognized with its effect. Send deduplication does not deduplicate receive-side work; TTL is lifetime, and receive-and-delete introduces loss risk. | W6; I-BUS, I-BUS-SDK |
| 4 | C | S4 | Total 2800 divided by 10 measurements gives 280. A gives unequal-size rows equal weight, B averages sums rather than measurements, and D discards the first row. | W10; S-APPMETRICS |
| 5 | B | D2 | Bounded staleness adds configured lag bounds. Session is session-scoped; consistent prefix orders observations but does not add that bound; eventual does not promise either stated bound. | Guide 2.2; D-CONSISTENCY |
| 6 | A | C3 | The premise identifies the platform port in the classic model. EXPOSE documents a container port but is not this routing repair; loopback prevents external reachability; a longer timeout does not repair the wrong port. | L3; C-APP |
| 7 | C | I2 | CloudEvents webhook validation uses its documented OPTIONS handshake. Event Grid schema POST validation is different; the other changes do not implement that protocol. | W8; I-VALIDATE, I-VALIDATE-CLASSIC |
| 8 | D, E | S2 | Selectors must apply the intended overlay and refresh must watch the correct sentinel and be invoked/consumed. A reverses precedence, B watches the wrong label, and C freezes an ordinary copied integer. | W9; S-CONFIG, S-REFRESH |
| 9 | A, C | D7 | Search effort/iterative scans or a better scoped access strategy address candidate exhaustion while preserving authorization. B removes security; D/E do not fix the diagnosed candidate shortage. | L9; D-PG-TUNE, D-PG-UPSTREAM |
| 10 | D | I3 | The SDK provides an actual send boundary the handler can handle. Output-binding host operations are not completed by merely setting the output object; payload/name/status changes do not move that boundary. | W7; I-FUNC-OUTPUT, I-RETRIES |
| 11 | A | C6 | No endpoints with the stated label mismatch points to the selector. The target port already matches; replicas/probes do not repair a mismatched selector. | L5; C-SERVICE, C-MANIFEST |
| 12 | C | D12 | 1536x8=12288 supplied; 1536x4=6144 required. Matching dimensions do not fix element serialization. Scalar filtering cannot repair a malformed vector buffer. | L10; D-REDIS-VECTOR, D-REDIS-MEMORY |
| 13 | B, D | S1 | App Service platform references have documented caching/refetch behavior and a refresh path. A assumes per-request resolution, C incorrectly generalizes the cache, E confuses storing a secret with rotating its backing credential. | Guide 4.2; S-KV-REF, S-ROTATE |
| 14 | C | I1 | With the stated no-action rules, the true rule still admits messages. Filters inspect properties, rules are not simply ANDed, and sessions address a different requirement. | Guide 3.1; I-BUS-FILTER |
| 15 | A | C4 | Multiple revisions and explicit weights express the HTTP split/rollback. Replica counts do not divide release traffic by version; queue scaling and secrets do not create the proposed release routing. | L4; C-REV |
| 16 | C, E | D1, D2 | Consume pages and account for their observed costs. Multiplying one header by requested item count is not billing measurement; cross-partition fan-out is not needed here; unrelated point reads are not this query's cost. | W3; D-COSMOS-API, D-COSMOS-METRICS |
| 17 | B | S3 | Inject/extract creates a parent context across the hop. Renaming a business ID or editing logs does not establish span parentage, and a shared export destination does not join traces automatically. | W10; S-PROPAGATION |
| 18 | A | I4 | Programming model, runtime, and extension versions are independent compatibility decisions. Matching their numbers is not a valid selection method; host.json schema and queue API do not select runtime v2. | W7; I-FUNCTIONS, I-BINDINGS |
| 19 | D | D8 | 1,000,000x1536x4=6,144,000,000 bytes of values only. A assumes one byte, B two, C eight. None includes index/row/replica/headroom overhead. | Guide 2.3; D-PG-TUNE |
| 20 | C | C7 | Scheduler events identify resource fit before startup. SQL timeouts/HTTP paths are later layers; pull credentials do not repair insufficient schedulable memory. | L5; C-AKS, C-MANIFEST |
| 21 | B | I1 | Per-document sessions allow independent streams while preserving related order with suitable handler behavior. A serializes unrelated streams then may break processing order; MessageId deduplication and prefetch do not supply this contract. | W6; I-BUS-SESSIONS |
| 22 | D | S4 | Leftsemi retains matching left rows without emitting a row per dependency match. Inner/leftouter need additional care and cross multiplies; this question does not need dependency columns. | W10; S-KQL |
| 23 | A | D4 | Retry ownership/configuration and terminal recovery matter alongside replay-safe effects. The documented processor SDK is not a Python builder; indexing does not make downstream work atomic; leases are not a business DLQ. | W7; D-FEED, I-FUNC-FEED, I-RETRIES |
| 24 | C, E | C5 | Scaling plus real receive/settle and all applicable auth paths must work. Queue targets do not configure SDK batch size; an HTTP split is unnecessary; replicas do not define a global database pool. | W2, W6; C-SCALE |
| 25 | B | I2 | Persistent authorization failure requires authorization repair; checked push-delivery guidance treats 403 as nonretryable. Retry count/TTL do not supply roles, and the subject is not token renewal. Inspect configured dead-lettering rather than assume unlimited retention. | W8; I-EVENT |
| 26 | D | D3 | Vector contract and index structure are separate compatible settings. Neither generates embeddings automatically, scalar composites are not the vector structure, and consistency does not choose ANN type. | W3; D-COSMOS-VECTOR |
| 27 | A, C | S1 | Secrets User and Data Receiver fit the specified data operations. App Configuration and registry roles authorize different services; management Reader is not either data grant. | L1, W6; S-VAULT, I-BUS-PY |
| 28 | C | I3 | Async syntax does not make a blocking client nonblocking. Use a supported async path or appropriate execution model; response size, unrelated bindings and a longer query timeout do not free the event loop. | Guide 3.3; I-FUNCTIONS |
| 29 | B | C1 | ABAC repository mode uses appropriate repository roles/conditions; catalog listing is a distinct capability. Legacy AcrPush does not fix that mode, write permission is unnecessary for this pull-only worker, and listing alone is not image-read authorization. | Guide 1.1; C-ACR-AUTH |
| 30 | A, D | D5, D10 | Pool setup must return an idle connection and each borrower must cleanly return it. B configures the wrong connection; C masks a leak; E introduces unsafe SQL without solving lifecycle. | W4; D-PSYCOPG |
| 31 | C | S2 | A reference is not the secret value or an automatic vault permission. Labels, registry permission and faster refresh cannot replace resolution/authorization. | W9, L1; S-CONFIG, S-VAULT |
| 32 | A | I1 | Deferred receive uses recorded sequence numbers. Deferral is not DLQ placement, settlement needs the proper received message/lock, and TTL is not renewal. | W6; I-BUS-SDK |
| 33 | D | D6 | `<=>` uses cosine distance and needs a compatible index/operator class. Operators are not aliases, operator classes do not automatically mutate, and scalar indexes do not alter HNSW's metric. | L9; D-PGVECTOR, D-PG-UPSTREAM |
| 34 | B | C7, C4 | App ingress and environment/network exposure must be diagnosed together. Image identity/replica count do not create a public route, and external ingress is not a bypass of the environment network design. | Guide 1.3, L4; C-TROUBLE |
| 35 | A | S3 | A real provider/exporter path is missing. Business IDs are optional attributes, custom spans can export, and a sampling setting does not instantiate an exporter. | W10; S-OTEL-PY, S-PROPAGATION |
| 36 | C | I2 | Event type, subject and numeric advanced conditions belong to the event subscription. Event data is not subscription management; Service Bus filters are different; IDs are not routing predicates here. | W8; I-FILTER |
| 37 | B | D9 | Trusted tenant restriction stays inside the retrieval query; ascending cosine distance returns nearest matches. A/D omit database tenant scope and A reverses ranking; C changes metric/order without justification. | W4, L9; D-PGVECTOR |
| 38 | D | C4 | Revisions/traffic rollback do not transactionally reverse external database state, messages or vault changes. Plan compatible migrations/rollbacks independently. | L4; C-REV |
| 39 | A, C | D11 | The stale repopulation race is real, and ordinary replacing SET drops the prior expiry unless explicitly addressed. B ignores the race; -2 means missing, not no expiry; a stale version pointer cannot guarantee freshness. | W5; D-REDIS-TTL, D-REDIS-SET |
| 40 | C | S4 | Three rows carry weights summing to 16. The sum is sampling-weighted representation, not proof of sixteen independently stored unsampled events. A/D confuse rows with weights; B ignores weights. | Guide 4.5; S-SCHEMA |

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
