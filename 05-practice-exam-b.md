# Practice paper B - guided scenarios and troubleshooting

[Start page](README.md) | [Study guide](02-study-guide.md) | [Readiness guide](06-revision-and-readiness.md)

**40 original questions**, not real exam items or a prediction of difficulty. Complete exam A remediation first. Questions are independent, including those sharing a scenario.

**Purpose:** guided intermediate diagnosis. Domain grouping and some easy-to-reject alternatives limit its predictive value. Use the mixed [challenge C](09-practice-exam-c.md) after remediation, not a memorized B score as proof of readiness.

Select one answer unless the item explicitly says **Choose TWO**. For this paper, a two-answer question earns one point only when both correct options and no others are selected. Record all answers before opening the key.

## Containerized solutions - questions 1-9

### Q1

A developer workstation has Azure CLI access but no Docker daemon. Source is ready, and the team wants a cloud-built image in ACR. Which approach most directly meets the requirement?

A. Run `docker build` locally and assume Azure CLI supplies the missing daemon  
B. Use an ACR quick build such as `az acr build`  
C. Create a Service Bus subscription with the image name  
D. Enable a Kubernetes readiness probe before an image exists

### Q2 - Choose TWO

An API image built successfully. The process listens only on `127.0.0.1:8080` inside its container, while the managed host routes traffic to port 80. The image can be pulled and the process stays alive. Which two changes directly address the stated reachability defects?

A. Bind the process to a reachable interface such as `0.0.0.0`  
B. Grant the runtime subscription Owner  
C. Add the password to the image tag  
D. Align the host's target port with the process's listening port

### Q3

A Kubernetes Deployment's image cannot be pulled. Pod events show registry authorization denied. The pod also has an application workload identity with database read access. What is the correct next step?

A. Grant more database permissions to the workload identity  
B. Increase the Service's target port  
C. Check the identity/credentials used for image pulls and its ACR authorization  
D. Change the database consistency level

### Q4

A team migrates an App Service container to a sidecar-enabled configuration. It copies a classic `WEBSITES_PORT` setting and assumes routing is configured. What is the best review finding?

A. Every App Service model must use a Kubernetes Service manifest  
B. Verify and set the target port using the actual sidecar-enabled hosting configuration  
C. No configuration is needed because EXPOSE always opens ingress  
D. Port errors can be fixed only by rebuilding the Python standard library

### Q5 - Choose TWO

A Container Apps API uses multiple HTTP revisions. A new revision also changes a database schema. Which statements are correct?

A. HTTP traffic can be shifted back to an older healthy revision  
B. Shifting traffic automatically undoes all database writes and migrations  
C. The database change needs its own compatibility/rollback strategy  
D. A revision and a replica are the same object

### Q6

A KEDA-scaled worker grows rapidly, but PostgreSQL starts rejecting connections. Every replica creates a pool of 50 connections, and the database's connection budget is limited. What is the best corrective design?

A. Remove the worker's maximum replica bound  
B. Increase pool size on every replica so more calls can wait on the server  
C. Replace a parameterized query with string concatenation  
D. Bound replicas, per-replica pools, and work concurrency against a total connection budget

### Q7

An AKS container terminates with OOMKilled while processing a known-valid larger request. Logs show no application exception. What is the most relevant investigation?

A. Change the Event Grid subject prefix  
B. Compare actual memory use, workload behavior, and configured memory requests/limits before adjusting them  
C. Increase HTTP retries indefinitely  
D. Replace the Service selector at random

### Q8

A Container App starts before a required secret can be retrieved. The revision is unhealthy. System/console logs show a vault access failure. Which action is most justified?

A. Add more replicas without changing access  
B. Disable all error reporting and return a health success  
C. Verify the app's selected identity, vault data permission, and network path  
D. Switch vector distance from cosine to Euclidean

### Q9

A process is running but temporarily cannot serve requests while warming required data. You want Kubernetes to stop routing traffic to it without repeatedly restarting an otherwise healthy process. Which probe primarily expresses that condition?

A. Readiness  
B. Liveness with an intentionally impossible check  
C. An ACR scheduled task  
D. A Service Bus lock-renewal timer

## AI data management - questions 10-21

### Shared scenario for Q10-Q15

A multi-tenant retrieval application stores documents and embeddings in Azure Database for PostgreSQL. The application uses cosine distance. Some tenants have a very selective metadata filter. Worker count varies with queue depth. Only authorized documents may be returned.

### Q10

An HNSW index was created with `vector_l2_ops`. The application's nearest-neighbor query orders by `<=>`. What is the most direct correction to evaluate?

A. Remove the tenant filter to reduce work  
B. Create/use an index whose operator class matches cosine distance and inspect the plan  
C. Replace `LIMIT 5` with no limit  
D. Assume all vector operator classes are interchangeable

### Q11 - Choose TWO

The team compares HNSW with IVFFlat. Which statements are generally correct for the documented pgvector approaches?

A. HNSW generally costs more build resources/memory but offers a strong speed/recall tradeoff  
B. IVFFlat guarantees exact global results at every probes setting  
C. HNSW requires the same representative-data training step as IVFFlat  
D. Increasing supported query-time search effort can improve recall at additional work/latency

### Q12

A filtered ANN query returns only two results although more than five authorized rows exist. The access filter must remain. What is the best response?

A. Remove authorization filtering to fill the result page  
B. Treat any two results as proof that no other authorized rows exist  
C. Investigate candidate/filter interaction and supported tuning, iterative scans, partitioning/partial indexing, or exact search  
D. Return documents from another tenant and hide their tenant labels

### Q13

Safe read-query plans and metrics show repeated disk reads for a large vector working set, while CPU is not saturated. Which is the most evidence-aligned next evaluation?

A. Increase CPU only and never inspect I/O  
B. Rename the schema to reduce latency  
C. Change Function HTTP authorization to anonymous  
D. Review memory/cache working-set fit and storage I/O capacity alongside query/index design

### Q14

A low-cost PostgreSQL Burstable server was selected. The team assumes built-in Azure PgBouncer is available because PostgreSQL itself supports pooling clients. What is the best response?

A. Built-in PgBouncer is identical on every Azure tier  
B. Check the supported tiers; consider application pooling or a supported General Purpose/Memory Optimized option with reviewed cost  
C. Disable TLS so connections can be reused  
D. Replace a connection pool with one unbounded connection per request

### Q15 - Choose TWO

Which practices support correctness and safe query implementation in this application?

A. Derive tenant scope from trusted authorization context and retain it in retrieval  
B. Accept the tenant parameter as authorization merely because it is a UUID  
C. Bind query/vector values through the driver/adapter instead of concatenating SQL  
D. Use one index for unrelated embedding models without migration or versioning

### Q16

A Cosmos query is expensive and frequently cross-partition. The required tenant key is known, but the SDK call does not scope the query to it. What should be evaluated first?

A. Raise consistency to strong solely to make the filter faster  
B. Partition-aware request routing/filtering and query diagnostics before increasing throughput  
C. Move credentials into the vector field  
D. Retry 429s immediately without backoff

### Q17

A change-feed handler updates a downstream index, then crashes before its checkpoint advances. What behavior should the implementation be prepared for?

A. The downstream index update is automatically undone by the lease container  
B. The batch can never be delivered again  
C. The processor guarantees exactly-once external side effects  
D. The same change can be delivered again, requiring an idempotent downstream update

### Q18

An answer cache is populated from a database with a ten-minute TTL. A source document changes one minute later. Users must not keep receiving the old answer until expiry. What is the best design change?

A. Increase the TTL  
B. Treat the TTL as an atomic distributed transaction  
C. Invalidate/update affected cache entries after the source change, using a reliable design for the update path  
D. Assume GET always re-reads the source database

### Q19

A Redis vector field declares `FLOAT32` and dimension 3. The application sends a UTF-8 string of comma-separated decimal numbers as the query vector buffer. What should it send instead for the documented binary-vector query pattern?

A. A correctly serialized three-element float32 byte buffer compatible with the index schema  
B. Any string with three commas  
C. The container's image digest  
D. A new Key Vault version ID

### Q20 - Choose TWO

A multi-tenant semantic answer cache reuses a stored completion whenever a new question is similar. Which two safeguards are necessary for the stated design?

A. Similarity alone proves the caller can access the cached answer  
B. Include/enforce tenant or access scope so cached results cannot cross authorization boundaries  
C. Reuse old embeddings after any model change because equal lengths prove compatibility  
D. Account for model/configuration/source version and invalidation requirements, not only semantic similarity

### Q21

Two independently configured Cosmos SDK clients are used in a request workflow. A developer expects session-scoped read-your-writes guarantees to transfer automatically with no session context considerations. What is the best correction?

A. Session consistency is always global strong consistency  
B. Choosing an image tag preserves Cosmos session state  
C. Preserve/pass the relevant session context/token as required by the client workflow  
D. Replace point reads with a full cross-partition scan to guarantee session context

## Connecting services - questions 22-31

### Q22

An HTTP-triggered Python Function also writes to a queue through an output binding. How many triggers does that function have?

A. Zero because it has a binding  
B. One  
C. Two because the queue write is another trigger  
D. One per output message

### Q23

A cloud HTTP Function uses function-key authorization. A reviewer claims that every caller is therefore authenticated as a Microsoft Entra user with claims. Which statement is correct?

A. A function key is not the same as Entra user authentication; choose the appropriate identity design if claims are required  
B. A function key always carries an Entra user's group memberships  
C. A binding automatically signs in every caller  
D. A successful health response proves user authorization is correct

### Q24 - Choose TWO

A Service Bus processor sometimes needs several minutes per message. It prefetches a large number of messages whose locks begin before they reach active processing. Which actions directly address likely lock-pressure problems?

A. Use supported lock renewal for active processing where appropriate  
B. Increase only message TTL and assume locks now last longer  
C. Review/reduce prefetch and bound concurrency against processing duration  
D. Complete every message before doing any work to avoid redelivery

### Q25

Why is receive-and-delete generally inappropriate for a job that must not be lost when a worker crashes after receipt?

A. It always stores two copies in separate subscriptions  
B. It supports too many vector dimensions  
C. It requires a Key Vault sentinel  
D. The broker removes the message during transfer, so a later processing crash can lose the work

### Q26

A topic has two subscriptions: audit and indexing. Two indexing workers read the indexing subscription. What is the expected logical delivery pattern?

A. Every worker on both subscriptions is guaranteed a separate copy of every message  
B. Only audit receives messages because it was created first  
C. Each subscription has its own stream; the indexing workers compete within theirs  
D. Topic subscriptions bypass message settlement completely

### Q27

Broker duplicate detection is enabled for sends, but a consumer repeats a business update after lock loss. Why was duplicate detection insufficient?

A. It is a PostgreSQL feature, not a Service Bus feature  
B. Duplicate-send detection within its window does not eliminate every consumer redelivery/side-effect replay  
C. It guarantees exactly-once external transactions, so the observation is impossible  
D. It automatically rotates the consumer's credentials

### Q28

An Event Grid subscription has both a delivery TTL and a maximum-attempts limit. Which statement best describes the retry boundary?

A. Only the larger limit ever applies  
B. Retries continue forever if the publisher is healthy  
C. Both limits must be exhausted simultaneously  
D. Delivery can stop when either configured bound is reached; plan dead-letter handling

### Q29

A custom event publisher uses CloudEvents, but a handler expects fields from the Event Grid event schema. What is the best correction?

A. Align publisher, subscription/handler expectations, and SDK event types to the chosen schema  
B. Rename all containers to CloudEvent  
C. Base64 encode the wrong schema and assume it becomes correct  
D. Disable validation and discard fields silently

### Q30

A handler receives many unrelated resource events and filters them in code. The requirement is to avoid delivering nonmatching events at all, based on supported data fields. What should you configure?

A. More replicas for the handler only  
B. A Key Vault secret version  
C. Appropriate Event Grid subscription advanced filters  
D. A PostgreSQL maximum connection increase

### Q31

A Python Function deployment fails to load a required package that was present in the developer's environment. What is the most relevant review?

A. Whether the image repository has two tags  
B. Whether the dependency is declared and included through the supported deployment/build process for the selected Python/runtime/plan  
C. Whether all bindings have been removed  
D. Whether the Service Bus DLQ has a short name

## Security and observability - questions 32-40

### Q32

The same `DefaultAzureCredential` code succeeds locally but fails in Azure. The developer's identity has broad data access; the deployed managed identity does not. What is the best explanation?

A. That credential always selects the developer's identity even in Azure  
B. Successful local execution proves deployed authorization  
C. Reusing the code automatically copies role assignments  
D. The credential chain can select different principals; deployed identity access must be configured separately

### Q33 - Choose TWO

A service's backing password has been rotated and a matching new Key Vault version published. Which additional checks matter before retiring the old credential?

A. Verify consumers actually refresh and can authenticate with the new credential  
B. Print the new password in a shared dashboard  
C. Check version-pinned references/caches and any required overlap/rollback sequence  
D. Assume every running process immediately replaces its in-memory secret

### Q34

A Python App Configuration provider watches a sentinel. An application calls refresh only once at startup, then serves cached local variables forever. What is the best finding?

A. Setting a short refresh interval guarantees a background thread updates all variables  
B. Add supported recurring/request-boundary refresh checks and consume refreshed values deliberately  
C. Store the sentinel as an ACR image  
D. Add more PostgreSQL replicas to refresh Python variables

### Q35

An API and worker both export spans, but each starts a new root trace for the same queued operation. They copy a business correlation ID into logs. What is still missing?

A. A requirement that all spans use the same name  
B. A vector index on the log text  
C. Correct trace-context propagation/extraction and consumer span creation  
D. A guarantee that logs are never sampled

### Q36

An engineer sees 100 rows in `AppRequests` and declares exactly 100 source requests occurred. Sampling is enabled. What is the correct qualification?

A. Sampling changes only container image sizes  
B. `count()` automatically expands every sampled row into source requests  
C. Sampling makes all KQL queries invalid  
D. Row count is observed stored rows; use relevant sampling weights such as ItemCount for supported estimated totals

### Q37

A KQL join returns three failed dependencies for one request's OperationId. How should the result be interpreted?

A. It may be one request with three dependency matches, not three unique requests  
B. It proves exactly three users made requests  
C. It proves trace propagation is broken  
D. It proves all joins should be removed from monitoring

### Q38 - Choose TWO

Which two statements about this workspace-context KQL are correct?

```kusto
AppRequests
| where TimeGenerated > ago(1h)
| summarize Failures=countif(Success == false),
            P95Ms=percentile(DurationMs,95)
    by bin(TimeGenerated,5m), AppRoleName
```

A. It groups observations into five-minute bins and service roles  
B. It is a SQL query using `GROUP BY`  
C. It proves that all Azure platform metrics are automatically in AppRequests  
D. Its failure count is a count of matching stored rows, not automatically a sampling-weighted source total

### Q39

A proposed custom span attribute includes the full Key Vault secret and raw customer document text for debugging. What is the best response?

A. Accept it because telemetry is always public  
B. Reject sensitive attributes; use bounded, non-sensitive diagnostic metadata instead  
C. Base64 encode it and treat the problem as solved  
D. Increase sampling so the secret is copied more often

### Q40

A deployed API returns 403 when calling a data service. Which investigation order is most defensible?

A. Grant Owner immediately, then inspect logs only if it still fails  
B. Disable network controls everywhere and declare the fix complete  
C. Identify the selected principal/audience, inspect service-specific data access and scope, and check network/policy restrictions using diagnostics  
D. Retry the identical unauthorized request indefinitely

---

<details>
<summary>Open the answer key only after recording all 40 answers</summary>

## Answer key and reasoning

Source codes resolve in the [reference library](07-reference-library.md).

| Q | Answer | Objective | Explanation and distractor reasoning | Read |
|---|---|---|---|---|
| 1 | B | C1, C2 | ACR quick builds execute remotely and store the result. A local docker build still needs a daemon; probes/messaging do not build images. | C-TASKS |
| 2 | A, D | C3, C7 | The two stated defects are listening interface and target port. Permissions cannot repair those defects, and credentials must not be put into tags. | C-APP, C-TROUBLE |
| 3 | C | C6, C7 | Image-pull authorization and application data-service identity are different concerns. More database access does not authorize registry pulls. | C-AKS, C-ACR |
| 4 | B | C3 | Port configuration depends on the hosting model. Classic settings and EXPOSE should not be assumed to configure sidecar routing. | C-APP |
| 5 | A, C | C4 | Traffic can return to an older revision, but data migrations/side effects are independent. Replica count and revision identity are different. | C-REV |
| 6 | D | C5, D10 | Scaling must respect downstream connection capacity across all replicas. Unbounded replicas or pools increase pressure; query injection is not optimization. | C-SCALE, D-POOL |
| 7 | B | C6, C7 | OOMKilled points to memory pressure/limits and workload behavior. Review evidence before right-sizing; unrelated routing/retry changes do not address it. | C-AKS |
| 8 | C | C7, S1 | The logged failure is vault access during startup. Replication and hidden errors do not establish authorization or connectivity. | C-TROUBLE, S-VAULT |
| 9 | A | C6 | Readiness controls traffic eligibility. Liveness restarts are inappropriate merely because healthy warm-up is incomplete; startup probes may complement slow initialization. | C-MANIFEST |
| 10 | B | D7, D9 | The operator class must support the requested distance metric. Removing tenant isolation or result limits is not a valid correction. | D-PGVECTOR, D-PG-TUNE |
| 11 | A, D | D7 | HNSW's resource tradeoff and query-time recall tuning are relevant. IVFFlat is not always exact, and HNSW does not require the same training step. | D-PG-TUNE |
| 12 | C | D7, D9 | ANN candidates can be lost to selective filters. Investigate supported query/index strategies while preserving authorization; underfilled results do not prove the database lacks matching rows. | D-PG-TUNE, D-PG-UPSTREAM |
| 13 | D | D8 | Observed disk pressure warrants memory/working-set and I/O analysis. CPU-only scaling is not evidence-led, and auth/schema renaming does not solve the stated bottleneck. | D-PG-TUNE, D-PG-PATH |
| 14 | B | D10 | Azure built-in PgBouncer has tier constraints; client pooling is a distinct option. Disabling TLS and unlimited connections are not acceptable substitutes. | D-POOL |
| 15 | A, C | D5, D6, D9 | Trusted scope and bound parameters protect correctness/access. A plausible identifier is not authorization, and equal-dimensional models need not share a vector space. | D-PG-PATH, D-PGVECTOR |
| 16 | B | D1, D2 | Known partition scope can avoid unnecessary fan-out. Strong consistency is not a query-routing optimization, and immediate retries can amplify throttling. | D-COST, D-COSMOS-PY |
| 17 | D | D4 | At-least-once processing can replay after a side effect but before checkpointing. Leases do not undo external commits or guarantee exactly-once side effects. | D-FEED |
| 18 | C | D11 | TTL alone allows stale data until expiry. A reliable invalidation/update path is needed for the stronger freshness requirement; GET does not automatically consult the source. | D-REDIS-PY |
| 19 | A | D12 | Binary vector bytes must match declared type/dimensions. Text encodings of numeric lists are not the required float32 payload. | D-REDIS-MEMORY |
| 20 | B, D | D11, D12 | Similarity is not authorization or freshness. Scope, source/configuration/model compatibility, and invalidation matter before reusing a completion. | D-REDIS-VECTOR |
| 21 | C | D2 | Session guarantees depend on session context in the client workflow. Session is not global strong consistency; scanning or image tags do not establish the needed context. | D-CONSISTENCY |
| 22 | B | I3 | The HTTP trigger is the single trigger; the queue output binding is an output connection. | I-BINDINGS |
| 23 | A | I3, I4 | Function keys do not establish an Entra user's claims. API success and binding configuration do not prove user authentication/authorization. | I-FUNCTIONS |
| 24 | A, C | I1 | Lock renewal and prefetch/concurrency control address lock lifetime pressure. TTL is different, and early completion sacrifices reliable processing. | I-BUS |
| 25 | D | I1 | Receive-and-delete removes work before durable processing. PeekLock plus correct settlement/idempotency better fits crash-tolerant processing. | I-BUS |
| 26 | C | I1 | Subscriptions create independent streams; consumers within one subscription compete. Creation order does not select a sole subscription, and settlement still matters. | I-BUS |
| 27 | B | I1 | Send deduplication is scoped to its feature/window. It is not a cross-service transaction or a consumer exactly-once guarantee. | I-BUS |
| 28 | D | I2 | The first exhausted bound can end delivery. Dead-lettering must be configured; it is not guaranteed by the existence of retry settings. | I-EVENT |
| 29 | A | I2 | CloudEvents and Event Grid envelopes differ. Align schemas/SDK types; encoding the wrong payload or suppressing validation does not repair it. | I-EVENT-PY |
| 30 | C | I2 | Supported subscription advanced filters avoid unwanted deliveries. Handler scaling merely processes more of the already-delivered events. | I-FILTER |
| 31 | B | I4 | A local installed package may be absent from deployment. Check requirements/build/runtime support rather than unrelated naming or removing bindings. | I-FUNCTIONS |
| 32 | D | S1 | The same credential-chain code can select different principals in local and deployed contexts. Role assignments do not move with the source code. | F-IDENTITY |
| 33 | A, C | S1 | Consumers must use the new credential successfully before retirement. Version pins/caching and safe overlap matter; publishing secrets or assuming instant refresh is unsafe. | S-ROTATE |
| 34 | B | S2 | Refresh must be invoked through the supported application lifecycle, and refreshed values must actually be used. The interval does not rewrite cached local variables. | S-REFRESH |
| 35 | C | S3 | A business ID aids log search but does not establish span parentage. Propagation and correct context use are required across the queue boundary. | S-OTEL-PY |
| 36 | D | S4 | Stored rows and represented source items differ under sampling. ItemCount can support estimated totals; count() itself does not expand weights. | S-SCHEMA |
| 37 | A | S4 | Joins can create multiple matches for one request. Counting joined rows as distinct requests overstates request volume. | S-KQL |
| 38 | A, D | S4 | The query groups by time bin/role and counts failed stored rows. It is KQL and makes no promise about collection of all platform metrics. | S-KQL, S-SCHEMA |
| 39 | B | S3 | Sensitive content should not be indiscriminately exported. Base64 is reversible encoding, not an authorization or confidentiality control. | S-OTEL |
| 40 | C | S1, S3 | Diagnose actual principal, audience, scope, and access restrictions. Broad role/network changes and endless retries can conceal the cause and expand exposure. | F-IDENTITY, S-VAULT |

## Diagnostic scoring

| Domain | Questions | Score |
|---|---|---|
| Containers | 1-9 | /9 |
| Data | 10-21 | /12 |
| Integration | 22-31 | /10 |
| Security/observability | 32-40 | /9 |
| Total | 1-40 | /40 |

Suggested guided-study target: **34/40 or better**, and at least **7/9, 9/12, 8/10, 7/9** by domain. Even a first-attempt high score has limited predictive value; a score after memorizing the key is not independent readiness evidence.

For code questions, write the relevant code/query from a blank page. For diagnostic questions, name the log/metric/permission evidence that would falsify your hypothesis. Then attempt challenge C, the official assessment, and the hands-on gates; none of these papers alone predicts a certification result.

</details>
