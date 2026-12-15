# Practice paper B - guided scenarios and troubleshooting

[Study guide](02-study-guide.md) | [Labs](03-lab-workbook.md) | [Exam Center](12-exam-center.md)

**40 original questions**, not real exam items or a prediction of difficulty. Complete exam A remediation first. Questions are independent, including those sharing a scenario.

**Purpose:** guided intermediate diagnosis. Domain grouping and some easy-to-reject alternatives limit its predictive value. Use the mixed [challenge C](09-practice-exam-c.md) after remediation, not a memorized B score as proof of readiness.

Select one answer unless the item explicitly says **Choose TWO**. For this paper, a two-answer question earns one point only when both correct options and no others are selected. Record all answers before opening the key.

## Containerized solutions - questions 1-9

### Q1

A developer workstation has Azure CLI access but no Docker daemon. Source is ready, and the team wants a cloud-built image in ACR. Which approach most directly meets the requirement?

A. Run `docker build` locally  
B. Use an ACR quick build such as `az acr build`  
C. Run `docker push` against unbuilt source files  
D. Run `az acr login` to build the source remotely

### Q2 - Choose TWO

An API image built successfully. The process listens only on `127.0.0.1:8080` inside its container, while the managed host routes traffic to port 80. The image can be pulled and the process stays alive. Which two changes directly address the stated reachability defects?

A. Bind the process to `0.0.0.0:8080`  
B. Increase startup timeout  
C. Add `EXPOSE 80`  
D. Set the host's target port to 8080

### Q3

A Kubernetes Deployment's image cannot be pulled. Pod events show registry authorization denied. The pod also has an application workload identity with database read access. What is the correct next step?

A. Grant AcrPull to the database identity  
B. Change the Service targetPort  
C. Inspect the selected pull identity and ACR grant  
D. Grant database Reader to the node

### Q4

A team migrates an App Service container to a sidecar-enabled configuration. It copies a classic `WEBSITES_PORT` setting and assumes routing is configured. What is the best review finding?

A. Increase startup timeout  
B. Set its target port  
C. Add EXPOSE  
D. Set PORT only inside the process without changing the sidecar routing target

### Q5 - Choose TWO

A Container Apps API uses multiple HTTP revisions. A new revision also changes a database schema. Which statements are correct?

A. Traffic can return to an older healthy revision  
B. Shifting traffic automatically undoes all database writes and migrations  
C. The database change needs its own compatibility/rollback strategy  
D. A revision and a replica are the same object

### Q6

A KEDA-scaled worker grows rapidly, but PostgreSQL starts rejecting connections. Every replica creates a pool of 50 connections, and the database's connection budget is limited. What is the best corrective design?

A. Remove the maximum replica bound so the queue backlog drains faster  
B. Double each pool size  
C. Raise acquisition timeouts without changing aggregate connection demand  
D. Budget connections across pools, processes, and rollout overlap

### Q7

An AKS container terminates with OOMKilled while processing a known-valid larger request. Logs show no application exception. What is the most relevant investigation?

A. Inspect the startup probe timeout  
B. Compare peak memory use with the memory limit and workload  
C. Inspect CPU requests  
D. Inspect Service selectors

### Q8

A Container App starts before a required secret can be retrieved. The revision is unhealthy. System/console logs show a vault access failure. Which action is most justified?

A. Add replicas  
B. Grant the developer management Reader  
C. Check runtime vault access  
D. Increase the startup timeout without checking the vault's authorization diagnostics

### Q9

A process is running but temporarily cannot serve requests while warming required data. You want Kubernetes to stop routing traffic to it without repeatedly restarting an otherwise healthy process. Which probe primarily expresses that condition?

A. Readiness  
B. Liveness  
C. An ACR scheduled task  
D. A Service Bus lock-renewal timer

## AI data management - questions 10-21

### Shared scenario for Q10-Q15

A multi-tenant retrieval application stores documents and embeddings in Azure Database for PostgreSQL. The application uses cosine distance. Some tenants have a very selective metadata filter. Worker count varies with queue depth. Only authorized documents may be returned.

### Q10

An HNSW index was created with `vector_l2_ops`. The application's nearest-neighbor query orders by `<=>`. What is the most direct correction to evaluate?

A. Raise `hnsw.ef_search`  
B. Use a cosine-compatible index and inspect the plan  
C. Raise `maintenance_work_mem`  
D. Remove LIMIT

### Q11 - Choose TWO

The team compares HNSW with IVFFlat. Which statements are generally correct for the documented pgvector approaches?

A. HNSW usually has a higher build-memory cost and strong speed/recall  
B. IVFFlat is exact at any probes value  
C. HNSW requires trained k-means centroids  
D. Increasing search effort trades more work for potentially higher recall

### Q12

A filtered ANN query returns only two results although more than five authorized rows exist. The access filter must remain. What is the best response?

A. Increase LIMIT alone  
B. Treat the two ANN matches as the exact cardinality of authorized source rows  
C. Tune filtered ANN  
D. Raise the connection pool size

### Q13

Safe read-query plans and metrics show repeated disk reads for a large vector working set, while CPU is not saturated. Which is the most evidence-aligned next evaluation?

A. Increase vCores only  
B. Raise maximum connections  
C. Increase application retries while retaining the current I/O demand and query plan  
D. Inspect memory/I/O

### Q14

A low-cost PostgreSQL Burstable server was selected. The team assumes built-in Azure PgBouncer is available because PostgreSQL itself supports pooling clients. What is the best response?

A. Enable built-in PgBouncer on Burstable  
B. Check tier support; use app pooling or a supported tier  
C. Increase the app pool size  
D. Change only the client port to 6432

### Q15 - Choose TWO

Which practices support correctness and safe query implementation in this application?

A. Retain the tenant scope from validated identity in the query  
B. Trust any syntactically valid tenant UUID  
C. Bind tenant/vector values using the database driver  
D. Skip access checks on cache hits

### Q16

A Cosmos query is expensive and frequently cross-partition. The container uses the tenant ID as its partition key. The required tenant ID is known, but the SDK query does not specify it. What should be evaluated first?

A. Raise consistency to strong  
B. Scope to partition  
C. Increase page size  
D. Increase throughput before examining the known partition's request distribution

### Q17

A change-feed handler updates a downstream index, then crashes before its checkpoint advances. What behavior should the implementation be prepared for?

A. The lease rolls back the index update  
B. The index write checkpoints atomically  
C. A new processor instance starts after the failed batch without replaying it  
D. The failed batch can be replayed

### Q18

An answer cache is populated from a database with a ten-minute TTL. A source document changes one minute later. Users must not keep receiving the old answer until expiry. What is the best design change?

A. Increase TTL  
B. Renew expiry on each hit  
C. Reliably invalidate or update affected entries after source updates  
D. Retain the ten-minute expiry

### Q19

A Redis vector field declares `FLOAT32` and dimension 3. The application sends a UTF-8 string of comma-separated decimal numbers as the query vector buffer. What should it send instead for the documented binary-vector query pattern?

A. A FLOAT32 binary buffer  
B. A UTF-8 JSON array  
C. A float64 byte buffer  
D. Three decimal strings joined with commas and prefixed by their count

### Q20 - Choose TWO

A multi-tenant semantic answer cache reuses a stored completion whenever a new question is similar. Which two safeguards are necessary for the stated design?

A. Substitute a higher similarity threshold for access checks  
B. Enforce the caller's authorized scope on cache hits  
C. Reuse equal-length vectors across unversioned model changes  
D. Version compatible cache entries and invalidate stale sources

### Q21

Two independently configured Cosmos SDK clients are used in a request workflow. A developer expects session-scoped read-your-writes guarantees to transfer automatically with no session context considerations. What is the best correction?

A. Select session consistency on both clients  
B. Recreate the second client  
C. Transfer session context  
D. Enable cross-partition query routing and assume it transfers the first client's write token

## Connecting services - questions 22-31

### Q22

An HTTP-triggered Python Function also writes to a queue through an output binding. How many triggers does that function have?

A. Zero because it has a binding  
B. One  
C. Two because the queue write is another trigger  
D. One per output message

### Q23

A cloud HTTP Function uses function-key authorization. A reviewer claims that every caller is therefore authenticated as a Microsoft Entra user with claims. Which statement is correct?

A. Function keys do not establish Entra user identity or claims  
B. Function-scoped keys carry user claims  
C. Header keys are Entra bearer tokens  
D. Managed identity gives callers user claims

### Q24 - Choose TWO

A Service Bus processor sometimes needs several minutes per message. It prefetches a large number of messages whose locks begin before they reach active processing. Which actions directly address likely lock-pressure problems?

A. Renew locks during active processing  
B. Extend message TTL  
C. Bound prefetch and processing concurrency  
D. Double prefetch

### Q25

Why is receive-and-delete generally inappropriate for a job that must not be lost when a worker crashes after receipt?

A. It defers every received message  
B. It prevents lock renewal only  
C. Receive-and-delete sends the message to a subscription before removing it  
D. Removal precedes processing

### Q26

A topic has two subscriptions: audit and indexing. Two indexing workers read the indexing subscription. What is the expected logical delivery pattern?

A. Every worker gets a copy  
B. Audit and indexing compete globally  
C. Separate subscription streams; competing indexing receivers  
D. Indexing receives a copy only after audit completes its independent subscription message

### Q27

Broker duplicate detection is enabled for sends, but a consumer repeats a business update after lock loss. Why was duplicate detection insufficient?

A. Deduplication works only with sessions  
B. Send and effect deduplication differ  
C. Lock loss rolls back the database  
D. Broker deduplication creates a new business operation ID for each delivery attempt

### Q28

An Event Grid subscription has both a delivery TTL and a maximum-attempts limit. Which statement best describes the retry boundary?

A. The later bound always wins  
B. Publishing resets retry TTL  
C. Both bounds must be exhausted  
D. Either exhausted bound can end delivery

### Q29

A custom event publisher uses CloudEvents, but a handler expects fields from the Event Grid event schema. What is the best correction?

A. Align schemas  
B. Rename data fields only  
C. Change response content type only  
D. Keep the mismatched parser and increase retries for the resulting contract exceptions

### Q30

A handler receives many unrelated resource events and filters them in code. The requirement is to avoid delivering nonmatching events at all, based on supported data fields. What should you configure?

A. A handler-side condition  
B. A filter object in event data  
C. Advanced filters  
D. A Service Bus rule on a downstream topic without changing Event Grid routing

### Q31

A Python Function deployment fails to load a required package that was present in the developer's environment. What is the most relevant review?

A. Global local pip installation  
B. Deployment requirements/build  
C. Whether host.json's extension bundle installs arbitrary Python application libraries  
D. The copied local interpreter path

## Security and observability - questions 32-40

### Q32

The same `DefaultAzureCredential` code succeeds locally but fails in Azure. The developer's identity has broad data access; the deployed managed identity does not. What is the best explanation?

A. Local roles transfer to the host  
B. The host reuses local token caches  
C. Code copies role assignments  
D. Local and deployed principals can differ

### Q33 - Choose TWO

A service's backing password has been rotated and a matching new Key Vault version published. Which additional checks matter before retiring the old credential?

A. Verify consumers refreshed and successfully authenticated  
B. Check only vault version existence  
C. Check pinned secret versions, caches, rotation overlap, and rollback  
D. Retire old credentials immediately after the vault write

### Q34

A Python App Configuration provider watches a sentinel. An application calls refresh only once at startup, then serves cached local variables forever. What is the best finding?

A. Shorten refresh_interval only  
B. Refresh and reread values  
C. Update a different label  
D. Reconstruct the database client while leaving the provider and copied settings unchanged

### Q35

An API and worker both export spans, but each starts a new root trace for the same queued operation. They copy a business correlation ID into logs. What is still missing?

A. Identical span names  
B. A shared exporter  
C. Propagate context  
D. A business-ID log attribute without supplying any parent context to the tracing API

### Q36

An engineer sees 100 rows in `AppRequests` and declares exactly 100 source requests occurred. Sampling is enabled. What is the correct qualification?

A. count() expands rows automatically  
B. dcount(OperationId) restores missing requests  
C. Multiplying rows by the current sampling rate reconstructs any historical adaptive sample  
D. Weight using ItemCount

### Q37

A KQL join returns three failed dependencies for one request's OperationId. How should the result be interpreted?

A. One request may match three dependencies  
B. Three rows prove three requests  
C. Three rows prove three users  
D. Joined row count is a unique request count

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

A. Lower sampling  
B. Replace sensitive values with bounded diagnostic metadata  
C. Base64-encode it  
D. Rely solely on telemetry retention limits while continuing to export raw document text

### Q40

A deployed API returns 403 when calling a data service. Which investigation order is most defensible?

A. Grant subscription Owner  
B. Retry token acquisition only  
C. Inspect caller, audience, data grants, and network diagnostics  
D. Change private DNS and firewall rules before inspecting the service's denial reason

---

<details>
<summary>Open the answer key only after recording all 40 answers</summary>

## Answer key and reasoning

Source links below open the relevant documentation directly.

| Q | Answer | Objective | Explanation and distractor reasoning | Read |
|---|---|---|---|---|
| 1 | B | C1, C2 | ACR quick builds execute remotely and store the result. A local build still needs a daemon, push needs an image, and registry login does not perform a build. | [C-TASKS](https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-overview) |
| 2 | A, D | C3, C7 | Correct both the listening interface and host target port. A longer startup timeout or EXPOSE declaration does not repair either live routing defect. | [C-APP](https://learn.microsoft.com/en-us/azure/app-service/configure-custom-container), [C-TROUBLE](https://learn.microsoft.com/en-us/azure/container-apps/troubleshooting) |
| 3 | C | C6, C7 | Image-pull authorization and application data-service identity are different concerns. More database access does not authorize registry pulls. | [C-AKS](https://learn.microsoft.com/en-us/azure/aks/troubleshooting), [C-ACR](https://learn.microsoft.com/en-us/azure/container-registry/) |
| 4 | B | C3 | Port configuration depends on the hosting model. Classic settings and EXPOSE should not be assumed to configure sidecar routing. | [C-APP](https://learn.microsoft.com/en-us/azure/app-service/configure-custom-container) |
| 5 | A, C | C4 | Traffic can return to an older revision, but data migrations/side effects are independent. Replica count and revision identity are different. | [C-REV](https://learn.microsoft.com/en-us/azure/container-apps/revisions) |
| 6 | D | C5, D10 | Budget connections across all processes and rollout overlap. Removing replica bounds or doubling pools increases pressure; longer acquisition timeouts do not reduce aggregate demand. | [C-SCALE](https://learn.microsoft.com/en-us/azure/container-apps/scale-app), [D-POOL](https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-pgbouncer) |
| 7 | B | C6, C7 | OOMKilled points to memory pressure/limits and workload behavior. Review evidence before right-sizing; unrelated routing/retry changes do not address it. | [C-AKS](https://learn.microsoft.com/en-us/azure/aks/troubleshooting) |
| 8 | C | C7, S1 | The failure is vault access during startup. Inspect the selected runtime principal, secret data access, and network path. More replicas, developer management access, and startup timeouts do not establish these. | [C-TROUBLE](https://learn.microsoft.com/en-us/azure/container-apps/troubleshooting), [S-VAULT](https://learn.microsoft.com/en-us/azure/key-vault/secrets/quick-create-python) |
| 9 | A | C6 | Readiness controls traffic eligibility. Liveness restarts are inappropriate merely because healthy warm-up is incomplete; startup probes may complement slow initialization. | [C-MANIFEST](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/) |
| 10 | B | D7, D9 | The operator class must support the requested distance metric. Increasing search effort or build memory, or removing LIMIT, does not correct an operator-class mismatch. | [D-PGVECTOR](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgvector), [D-PG-TUNE](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector) |
| 11 | A, D | D7 | HNSW's resource tradeoff and query-time recall tuning are relevant. IVFFlat is not always exact, and HNSW does not require the same training step. | [D-PG-TUNE](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector) |
| 12 | C | D7, D9 | ANN candidates can be lost to selective filters. Investigate supported query/index strategies while preserving authorization; underfilled results do not prove the database lacks matching rows. | [D-PG-TUNE](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector), [D-PG-UPSTREAM](https://github.com/pgvector/pgvector) |
| 13 | D | D8 | Observed disk pressure warrants memory/working-set and I/O analysis. CPU-only scaling is not evidence-led; more connections or retries can amplify the same I/O pressure. | [D-PG-TUNE](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector), [D-PG-PATH](https://learn.microsoft.com/en-us/training/paths/develop-ai-solutions-azure-database-postgresql/) |
| 14 | B | D10 | Azure built-in PgBouncer has tier constraints; application pooling is distinct. A larger client pool does not install a pooler, and changing the port does not enable its endpoint. | [D-POOL](https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-pgbouncer) |
| 15 | A, C | D5, D6, D9 | Trusted scope and bound parameters protect correctness/access. UUID syntax does not authorize a tenant, and cached responses still require access enforcement. | [D-PG-PATH](https://learn.microsoft.com/en-us/training/paths/develop-ai-solutions-azure-database-postgresql/), [D-PGVECTOR](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgvector) |
| 16 | B | D1, D2 | Known partition scope can avoid unnecessary fan-out. Consistency, page size, and throughput do not correct the known missing partition routing. | [D-COST](https://learn.microsoft.com/en-us/azure/cosmos-db/optimize-cost-reads-writes), [D-COSMOS-PY](https://learn.microsoft.com/en-us/azure/cosmos-db/nosql/quickstart-python) |
| 17 | D | D4 | At-least-once processing can replay after a side effect but before checkpointing. Leases do not undo external commits or guarantee exactly-once side effects. | [D-FEED](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-processor) |
| 18 | C | D11 | TTL alone allows stale data until expiry. A reliable invalidation/update path is needed for the stronger freshness requirement; GET does not automatically consult the source. | [D-REDIS-PY](https://learn.microsoft.com/en-us/azure/redis/python-get-started) |
| 19 | A | D12 | Binary vector bytes must match declared type/dimensions. Text encodings of numeric lists are not the required float32 payload. | [D-REDIS-MEMORY](https://learn.microsoft.com/en-us/azure/redis/tutorial-agent-memory) |
| 20 | B, D | D11, D12 | Similarity is not authorization or freshness. Scope, source/configuration/model compatibility, and invalidation matter before reusing a completion. | [D-REDIS-VECTOR](https://learn.microsoft.com/en-us/azure/redis/overview-vector-similarity) |
| 21 | C | D2 | Session guarantees depend on preserving the relevant context across independently configured clients. Selecting session consistency, recreating the reader, or enabling cross-partition routing does not transfer the writer's session token. | [D-CONSISTENCY](https://learn.microsoft.com/en-us/azure/cosmos-db/consistency-levels) |
| 22 | B | I3 | The HTTP trigger is the single trigger; the queue output binding is an output connection. | [I-BINDINGS](https://learn.microsoft.com/en-us/azure/azure-functions/functions-triggers-bindings) |
| 23 | A | I3, I4 | Function keys do not establish an Entra user's claims. API success and binding configuration do not prove user authentication/authorization. | [I-FUNCTIONS](https://learn.microsoft.com/en-us/azure/azure-functions/functions-reference-python) |
| 24 | A, C | I1 | Renewal protects active processing; bounded prefetch/concurrency reduces time waiting under a lock. Message TTL is different, and increasing prefetch can worsen the waiting-lock problem. | [I-BUS](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-transfers-locks-settlement) |
| 25 | D | I1 | Receive-and-delete removes work before durable processing. PeekLock plus correct settlement/idempotency better fits crash-tolerant processing. | [I-BUS](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-transfers-locks-settlement) |
| 26 | C | I1 | Subscriptions create independent streams; indexing receivers compete within theirs. Audit does not compete globally with indexing or have to complete before indexing can receive. | [I-BUS](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-transfers-locks-settlement) |
| 27 | B | I1 | Send deduplication is scoped to its feature/window. It is not a cross-service transaction or a consumer exactly-once guarantee. | [I-BUS](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-transfers-locks-settlement) |
| 28 | D | I2 | The first exhausted bound can end delivery. Dead-lettering must be configured; it is not guaranteed by the existence of retry settings. | [I-EVENT](https://learn.microsoft.com/en-us/azure/event-grid/delivery-and-retry) |
| 29 | A | I2 | CloudEvents and Event Grid envelopes differ. Align schema and parser; renaming data fields, response headers, and more retries do not repair an envelope mismatch. | [I-EVENT-PY](https://learn.microsoft.com/en-us/python/api/overview/azure/eventgrid-readme?view=azure-python) |
| 30 | C | I2 | Supported subscription advanced filters avoid unwanted deliveries. Handler-side conditions, a filter object in event data, and downstream rules do not prevent Event Grid from delivering nonmatching events. | [I-FILTER](https://learn.microsoft.com/en-us/azure/event-grid/event-filtering) |
| 31 | B | I4 | A locally installed package may be absent from deployment. Check deployment requirements, build configuration, and runtime support. A local installation or interpreter path does not ensure the package is deployed, and an extension bundle does not install arbitrary Python application libraries. | [I-FUNCTIONS](https://learn.microsoft.com/en-us/azure/azure-functions/functions-reference-python) |
| 32 | D | S1 | The same credential-chain code can select different principals in local and deployed contexts. Role assignments do not move with the source code. | [F-IDENTITY](https://learn.microsoft.com/en-us/azure/developer/python/sdk/authentication/overview) |
| 33 | A, C | S1 | Verify actual consumer authentication and check pinned secret versions, cached credentials, rotation overlap, and rollback before retirement. A vault version's existence alone is not evidence that consumers use it; immediate retirement can cause an outage. | [S-ROTATE](https://learn.microsoft.com/en-us/azure/key-vault/secrets/tutorial-rotation) |
| 34 | B | S2 | Refresh must be invoked through the supported application lifecycle, and refreshed values must actually be used. The interval does not rewrite cached local variables. | [S-REFRESH](https://learn.microsoft.com/en-us/azure/azure-app-configuration/enable-dynamic-configuration-python) |
| 35 | C | S3 | A business ID aids log search but does not establish span parentage. Propagation and correct context use are required across the queue boundary. | [S-OTEL-PY](https://learn.microsoft.com/en-us/python/api/overview/azure/monitor-opentelemetry-readme?view=azure-python) |
| 36 | D | S4 | Stored rows and represented source items differ under sampling. ItemCount can support estimated totals; count() itself does not expand weights. | [S-SCHEMA](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/apprequests) |
| 37 | A | S4 | Joins can create multiple matches for one request. Counting joined rows as distinct requests overstates request volume. | [S-KQL](https://learn.microsoft.com/en-us/kusto/query/tutorials/learn-common-operators) |
| 38 | A, D | S4 | The query groups by time bin/role and counts failed stored rows. It is KQL and makes no promise about collection of all platform metrics. | [S-KQL](https://learn.microsoft.com/en-us/kusto/query/tutorials/learn-common-operators), [S-SCHEMA](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/apprequests) |
| 39 | B | S3 | Sensitive content should not be indiscriminately exported. Base64 is reversible encoding, not an authorization or confidentiality control. | [S-OTEL](https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-enable?tabs=python) |
| 40 | C | S1, S3 | Diagnose actual principal, audience, scope, and access restrictions. Broad role/network changes and endless retries can conceal the cause and expand exposure. | [F-IDENTITY](https://learn.microsoft.com/en-us/azure/developer/python/sdk/authentication/overview), [S-VAULT](https://learn.microsoft.com/en-us/azure/key-vault/secrets/quick-create-python) |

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
