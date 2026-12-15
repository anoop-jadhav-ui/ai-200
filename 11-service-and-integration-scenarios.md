# Service coverage and integrated case studies

[Study guide](02-study-guide.md) | [Labs](03-lab-workbook.md) | [Exam Center](12-exam-center.md)

## What the scenario audit found

**Every main in-scope service already has scenario-style questions in A/B/C.** Cross-service questions also exist, but most are short interactions rather than extended workflows. For example, B Q6 joins autoscaling to PostgreSQL connection limits; C Q10 joins Functions to Service Bus; C Q13 joins App Service to Key Vault.

The gap was integrated depth, not an entirely untested service. The six cases below add **18 original questions**, with answers, rejected-alternative reasoning, objective mappings, and remediation references. They supplement the three 40-question papers: **120 paper questions + 18 case questions = 138 total**. This supplement is not a fourth domain-weighted mock exam.

### Service-by-service question map

These are illustrative verified question locations, not exhaustive counts. A/B/C refer to the three papers. L numbers identify labs and W numbers their implementation sections in the [lab workbook](03-lab-workbook.md). KEDA, managed identity, OpenTelemetry, and KQL are capabilities/cross-cutting topics, not additional standalone services or exam domains.

| Service or capability | Existing focused scenario questions | Existing cross-service question evidence | Integrated case |
|---|---|---|---|
| ACR and ACR Tasks | [A Q2](04-practice-exam-a.md#q2), [C Q2](09-practice-exam-c.md#q2), [C Q29](09-practice-exam-c.md#q29) | [B Q3](05-practice-exam-b.md#q3): AKS image-pull identity versus database workload identity | Case 1: registry -> App Service -> Key Vault |
| App Service containers | [B Q4](05-practice-exam-b.md#q4), [C Q6](09-practice-exam-c.md#q6) | C Q13: App Service platform Key Vault reference resolution | Case 1 |
| Container Apps and KEDA | [C Q15](09-practice-exam-c.md#q15), [C Q34](09-practice-exam-c.md#q34) | [B Q6](05-practice-exam-b.md#q6): scaled workers -> PostgreSQL; C Q24: Service Bus scaler and worker access | Cases 2 and 6 |
| AKS/Kubernetes | [A Q8](04-practice-exam-a.md#q8), [B Q7](05-practice-exam-b.md#q7), [C Q20](09-practice-exam-c.md#q20) | [B Q3](05-practice-exam-b.md#q3): AKS -> ACR; sustained data/cache workflow coverage was thinner | Case 5: AKS -> Redis/PostgreSQL |
| Cosmos DB for NoSQL | [A Q10](04-practice-exam-a.md#q10), [A Q13](04-practice-exam-a.md#q13), [C Q5](09-practice-exam-c.md#q5) | [C Q23](09-practice-exam-c.md#q23): Cosmos-triggered Python Function and retry ownership | Case 3: Cosmos -> Functions -> Redis |
| Azure Database for PostgreSQL/pgvector | [B Q10](05-practice-exam-b.md#q10), [B Q12](05-practice-exam-b.md#q12), [C Q1](09-practice-exam-c.md#q1) | [B Q6](05-practice-exam-b.md#q6): scaling -> aggregate database connections | Cases 2 and 5 |
| Azure Managed Redis | [B Q18](05-practice-exam-b.md#q18), [B Q19](05-practice-exam-b.md#q19), [C Q12](09-practice-exam-c.md#q12) | B Q18 uses a source database/cache interaction, but does not name a complete Azure service chain | Cases 3 and 5 |
| Service Bus | [C Q14](09-practice-exam-c.md#q14), [C Q21](09-practice-exam-c.md#q21), [C Q32](09-practice-exam-c.md#q32) | [C Q10](09-practice-exam-c.md#q10): Functions output binding; C Q24: Container Apps scaling | Cases 2, 4 and 6 |
| Event Grid | [B Q28](05-practice-exam-b.md#q28), [C Q7](09-practice-exam-c.md#q7), [C Q36](09-practice-exam-c.md#q36) | [B Q29](05-practice-exam-b.md#q29) joins publisher/handler schema expectations; named downstream-service cases were thinner | Case 4: Event Grid -> Functions -> Service Bus |
| Azure Functions | [B Q31](05-practice-exam-b.md#q31), [C Q18](09-practice-exam-c.md#q18), [C Q28](09-practice-exam-c.md#q28) | [C Q10](09-practice-exam-c.md#q10): Service Bus; [C Q23](09-practice-exam-c.md#q23): Cosmos | Cases 2, 3 and 4 |
| Key Vault | [A Q33](04-practice-exam-a.md#q33), [A Q34](04-practice-exam-a.md#q34) | C Q13: App Service references; [C Q31](09-practice-exam-c.md#q31): App Configuration secret resolution | Cases 1 and 6 |
| App Configuration | [B Q34](05-practice-exam-b.md#q34), C Q8 | [C Q31](09-practice-exam-c.md#q31): App Configuration -> Key Vault | Case 6 |
| OpenTelemetry, Application Insights and Log Analytics/KQL | [B Q35](05-practice-exam-b.md#q35), [B Q37](05-practice-exam-b.md#q37), [C Q4](09-practice-exam-c.md#q4), [C Q35](09-practice-exam-c.md#q35) | [A Q38](04-practice-exam-a.md#q38), [C Q17](09-practice-exam-c.md#q17): API -> queue -> worker propagation, without a full named-service diagnosis | Case 6; apply the same tracing discipline to Cases 2-5 |
| Managed identity and service data-plane authorization | [B Q32](05-practice-exam-b.md#q32), C Q27 | [B Q3](05-practice-exam-b.md#q3): pull/workload identities; [C Q31](09-practice-exam-c.md#q31): separate vault authorization | Cases 1, 2 and 6 |

This service map shows where you practise each service in a realistic situation and at its boundaries with other services.

## How to attempt these cases

Each case has three independent questions sharing an architecture. Select **one best answer** per question; do not assume an earlier answer has already been implemented unless the next question says so. Record why every rejected option fails the stated constraints before opening the answer key.

For deeper practice, draw the data path and identity path separately. State the failure layer, the evidence to collect, the smallest justified fix, and how to verify it. Service names in a diagram alone do not demonstrate integration knowledge.

All data is synthetic. These are reasoning exercises, not a record of cloud deployments or a claim that every supported SKU/networking option is interchangeable.

## Case 1 - A release crosses image, runtime, and secret boundaries

**Architecture:** `ACR -> App Service container API -> Key Vault`

![Case 1 architecture: ACR, the App Service container API, and Key Vault, with separate runtime identities.](assets/diagrams/case-1.svg)

An API release is built/tested in ACR and identified by digest. The registry uses **RBAC Registry + ABAC Repository Permissions** mode. App Service uses `pull-mi` for image pulls and `app-mi` for application secret access. The API does not need repository listing or image writes. The vault uses Azure RBAC.

### S1.1

Image-pull logs report authorization denied before the process starts. The repository/digest, selected pull identity, and registry network access have been verified. `pull-mi` has only legacy AcrPull. What is the smallest relevant authorization repair?

A. Key Vault Secrets User for app-mi  
B. Container Registry Repository Catalog Lister for pull-mi  
C. Container Registry Repository Reader for pull-mi  
D. AcrPush for the developer without changing pull-mi's repository rights

### S1.2

The image now pulls and the API starts. A startup SDK `get_secret` call fails with 403. Diagnostics identify `app-mi` as the caller, and the vault endpoint/network path is valid. `app-mi` has management Reader but no secret data role. What should change?

A. Grant app-mi Key Vault Secrets User at the required scope  
B. Grant app-mi another management Reader role  
C. Grant pull-mi Key Vault Secrets User without changing the app's selected SDK identity  
D. Grant the developer secret-read access without changing app-mi's data grants

### S1.3

In a separate deployment, the API consumes a secret through an **App Service versionless platform Key Vault reference**, not a direct SDK call. The backing credential and new vault version have been updated correctly, but the platform-resolved value is still old. What is the best next interpretation/action?

A. Rebuild the image to put the new secret value in an immutable layer  
B. Change the versionless URI to the previous pinned version without checking consumer access  
C. Shorten the application SDK client's cache lifetime, although no SDK read is involved  
D. Inspect platform resolution/cache status and use a supported refresh

## Case 2 - Queue scaling meets transactional processing and database limits

**Architecture:** `HTTP Function -> Service Bus queue -> Container Apps worker -> PostgreSQL`

![Case 2 architecture: HTTP Function, Service Bus queue, Container Apps workers, and PostgreSQL.](assets/diagrams/case-2.svg)

The Function accepts an operation ID and enqueues work. Workers use PeekLock. Queue scaling uses `scale-mi`; application receivers use a different identity, `work-mi`. Each worker process has one PostgreSQL pool.

### S2.1

The database permits 150 connections. Other workloads and required headroom reserve 30. The peak app process count, **including rollout overlap**, is eight. What is the largest pool `max_size` per process that fits the remaining connection budget?

A. 18  
B. 15  
C. 30  
D. 20

### S2.2

A worker commits its PostgreSQL business update and then loses its Service Bus lock before completion is confirmed. The operation is redelivered. Which implementation addresses the cross-service ambiguity?

A. Complete before committing the database update  
B. Enable send deduplication and remove the operation ledger  
C. Commit the operation claim separately before attempting the business update  
D. Commit the operation claim and effect atomically; settle after success

### S2.3

The queue backlog creates replicas successfully. Worker logs then show receive authorization failures. The configured queue/endpoint/network path is correct, `scale-mi` is authorized for its scaler operation, and `work-mi` has no receive role. Which action fits this failure stage?

A. Give work-mi the namespace management Reader role  
B. Give scale-mi another data receiver assignment without changing the worker identity  
C. Give work-mi Service Bus Data Receiver  
D. Give work-mi Service Bus Data Sender and retain its current receive permissions

## Case 3 - Change processing maintains a versioned downstream representation

**Architecture:** `Cosmos DB source -> Cosmos-triggered Python Function -> Managed Redis representation/cache`

![Case 3 architecture: Cosmos DB source, a Cosmos-triggered Python Function, and a Redis representation.](assets/diagrams/case-3.svg)

Cosmos source items contain tenant ID, document ID, and a monotonic application version per document: a version number that increases with each change to that document. A correctly configured Function observes inserts/updates using a precreated lease container. Redis is already provisioned with the required supported vector capabilities. The downstream handler must tolerate replays and stale update attempts.

### S3.1

The team assumes that throwing an exception in the Function proves every failed Redis update will be retried indefinitely. Which review finding is correct?

A. Configure supported retries plus replay-safe effects and durable recovery  
B. Use the lease container as a business DLQ  
C. Add the .NET processor builder to the Python SDK client  
D. Catch every Redis write error and return success without recording failed work

### S3.2

Redis already reflects version 8. A retried downstream request attempts to apply version 7 for the same tenant/document. Which design protects the derived representation?

A. Replace on arrival  
B. Extend the old entry's TTL before overwriting it  
C. Atomically compare the source version and apply only newer state  
D. Read version, compare, then write in three independent commands

### S3.3

The design uses the **latest-version** change-feed mode. It physically deletes a source item and expects the ordinary feed handler to remove the Redis representation reliably. What should be corrected?

A. Physically delete and infer all removals from the ordinary update feed  
B. Emit a versioned tombstone or adopt a suitable supported deletion-aware mode  
C. Shorten the Function timeout  
D. Use a retry-generated timestamp as a replacement for the missing source deletion event

## Case 4 - Notification routing feeds durable independent consumers

**Architecture:** `Event Grid -> Event Grid-triggered Function -> Service Bus topic -> audit/indexing subscriptions`

![Case 4 architecture: Event Grid, a Function, and a Service Bus topic with independent subscriptions.](assets/diagrams/case-4.svg)

Publishers send CloudEvents of type `Study.DocumentReady`. The Event Grid subscription should accept only tenant-a subjects and `data.version > 1`. The Function validates the event, copies selected metadata into Service Bus **application properties**, and sends using the SDK. Audit and indexing need independent streams.

### S4.1

The publisher has put an object named `filter` in event data, but the subscription is unfiltered and the Function receives unrelated notifications. How should routing be corrected?

A. Filter inside the Function  
B. Change only the downstream Service Bus rules  
C. Put a filter object in each publisher event's data  
D. Set type, subject prefix, and numeric data.version filters on the subscription

### S4.2

The indexing subscription should receive only property `pipeline="index"`. The Function sets that application property and sends the expected value. A correlation rule is added, but the subscription retains its original true rule with no actions. Other pipelines still reach indexing. What is the direct correction?

A. Move pipeline to the JSON body  
B. Remove the true rule; retain the property rule  
C. Put both independent streams on the same subscription and add a competing receiver  
D. Add a second correlation rule while retaining the existing true rule without actions

### S4.3

The Function's SDK send succeeds, but the upstream delivery acknowledgement is lost. Event Grid can deliver the same event again, producing another Service Bus send. What reliability design is appropriate?

A. Preserve logical identity and deduplicate downstream business effects  
B. Generate a fresh operation ID for each delivery  
C. Rely solely on broker send deduplication  
D. Return success before sending and reconstruct failed sends from endpoint success logs

## Case 5 - A tenant-isolated API uses an optional cache and a vector source

**Architecture:** `AKS retrieval API -> Managed Redis cache / PostgreSQL vector source`

![Case 5 architecture: an authenticated AKS API, an optional Redis cache, and authoritative PostgreSQL retrieval.](assets/diagrams/case-5.svg)

The API authenticates tenant context. PostgreSQL is authoritative and can serve correct retrieval without Redis; caching is explicitly optional. Redis holds exact-answer cache entries and a vector index for optional semantic reuse; both paths must enforce scope. Redis failures must be surfaced in bounded diagnostics, but must not be reported as successful empty database results. Model compatibility and tenant isolation are mandatory.

### S5.1

The PostgreSQL query correctly filters tenant scope. However, the API looks up a cached answer using only normalized question text and returns a hit before consulting PostgreSQL. Tenant-b receives tenant-a's cached content. What repair addresses the actual boundary?

A. Add a SQL tenant predicate  
B. Shorten the cache TTL  
C. Enforce trusted access scope on cache hits and retire unsafe entries  
D. Add the client-supplied tenant parameter to keys without validating its authorization

### S5.2

A rollout changes the embedding model while retaining the same dimension count. PostgreSQL still contains old-model vectors, and Redis's semantic cache contains old-model query vectors/answers. What migration direction preserves retrieval correctness?

A. Version model spaces and migrate vectors plus affected cache/index data  
B. Reuse equal-length vectors  
C. Shorten Redis TTL without re-embedding the PostgreSQL data or versioning retrieval  
D. Change only the HNSW metric without checking model compatibility or rebuilding affected data

### S5.3

Redis temporarily becomes unavailable. The pods' readiness check requires Redis to respond, so all API backends are removed from service even though PostgreSQL and the uncached path are healthy. The requirement remains that caching is optional. Which design change best preserves that requirement?

A. Mark all pods unready until Redis returns  
B. Restart pods whenever Redis is unavailable  
C. Return a successful empty result without consulting the authoritative database  
D. Keep healthy uncached serving, with diagnostics and bounded fallback load

## Case 6 - Configuration, secrets, and traces must cross the right boundaries

**Architecture:** `Container Apps API -> App Configuration -> Key Vault references`; `API -> Service Bus -> worker`; `OpenTelemetry -> Application Insights/Log Analytics`

![Case 6 architecture separates configuration and secret references from the message and telemetry paths.](assets/diagrams/case-6.svg)

The API reads nonsecret retrieval settings from App Configuration. A referenced external-service credential is resolved from Key Vault through the provider's configured secret-resolution mechanism. API and worker instrumentation/export pipelines are configured. Queue-message application properties can carry tracing metadata.

### S6.1

The intended study-labeled `retrieval:k=5` is being overridden by unlabeled `retrieval:k=3`. The application loads study selectors first and defaults last, copies the value once, and calls refresh only at startup. What repair matches the intended dynamic setting behavior?

A. Change HTTP response cache-control  
B. Load defaults before study-labeled overrides; refresh the study-labeled settings during execution and read current values  
C. Update the default sentinel while watching only the study label  
D. Refresh the provider but keep using the integer copied once at process startup

### S6.2

Reading nonsecret App Configuration values works. Resolving its Key Vault reference fails with 403. The selected resolver identity and network path are verified, but it has App Configuration Data Reader and no vault secret-read permission. Which action fits?

A. Add a label  
B. Grant App Configuration Data Owner  
C. Grant vault secret-read access to the resolver  
D. Grant the worker vault secret access without changing the resolver identity's permissions

### S6.3

API and worker spans export, but queued work starts unrelated worker traces even though both log the operation ID. Separately, a KQL join emits one request row per matching failed dependency. You need correct cross-hop trace context and only request rows with at least one failure, not dependency columns. Which combined repair fits?

A. Rename a log field traceparent; count all inner-join output rows  
B. Share an exporter; use an inner join and count the multiplied rows as requests  
C. Start fresh worker roots; use a cross join  
D. Propagate actual context; leftsemi-join requests to filtered failures

## Answers, alternatives, and remediation

<details>
<summary>Open after answering all 18 questions</summary>

Objective labels group the assessed skills. Source links open the relevant documentation directly; W links open the implementation sections in Labs.

| Question | Answer | Objectives | Reasoning and rejected alternatives | Remediation |
|---|---|---|---|---|
| 1.1 | C | C1, C3 | ABAC repository mode needs the appropriate repository read grant for the verified pull principal. A changes a later vault stage; B lists but does not pull; D changes developer access rather than runtime access. | Guide 2.1-2.2; L2-L3; [C-ACR-AUTH](https://learn.microsoft.com/en-us/azure/container-registry/container-registry-rbac-abac-repository-permissions), [C-APP](https://learn.microsoft.com/en-us/azure/app-service/configure-custom-container) |
| 1.2 | A | C3, S1 | Token/principal and network are established; app-mi lacks secret data authorization. Another management Reader role does not grant it; granting pull-mi or the developer access does not change the selected SDK caller. | Guide 5.1-5.2; L1/L3; [S-VAULT](https://learn.microsoft.com/en-us/azure/key-vault/secrets/quick-create-python), [F-IDENTITY](https://learn.microsoft.com/en-us/azure/developer/python/sdk/authentication/overview) |
| 1.3 | D | C3, S1 | This is the App Service platform reference path, with its own resolution/cache controls. Baking secrets into images is unsafe, pinning the old version does not refresh it, and SDK cache settings do not govern this platform path. | Guide 5.2; [S-KV-REF](https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references), [S-ROTATE](https://learn.microsoft.com/en-us/azure/key-vault/secrets/tutorial-rotation) |
| 2.1 | B | C5, D10 | The app has 120 connections available; eight pools of 15 consume that budget. A ignores reserves; C/D exceed it. This cap still requires appropriate query/work concurrency and acquisition timeouts. | [W2](03-lab-workbook.md#w2-read-an-actual-container-apps-event-scale-configuration)/[W4](03-lab-workbook.md#w4-postgresql-parameterized-retrieval-and-bounded-pooling); L4/L9; [C-SCALE](https://learn.microsoft.com/en-us/azure/container-apps/scale-app), [D-PSYCOPG](https://www.psycopg.org/psycopg3/docs/advanced/pool.html) |
| 2.2 | D | I1, D5 | Claim and effect must commit atomically in the shared store. Early completion can lose work; send deduplication covers a different boundary; committing the claim first can suppress unfinished work after a crash. External nontransactional effects need additional design. | [W11](03-lab-workbook.md#w11-a-continuous-worker-with-a-shared-transactional-ledger); L6/L9; [I-BUS](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-transfers-locks-settlement), [D-PSYCOPG](https://www.psycopg.org/psycopg3/docs/advanced/pool.html) |
| 2.3 | C | C5, I1 | Scaler activation and application receive are separate identity/operation boundaries. Management Reader and Data Sender do not grant receive; adding another scaler grant does not authorize work-mi. | [W2](03-lab-workbook.md#w2-read-an-actual-container-apps-event-scale-configuration)/[W11](03-lab-workbook.md#w11-a-continuous-worker-with-a-shared-transactional-ledger); [C-SCALE](https://learn.microsoft.com/en-us/azure/container-apps/scale-app), [I-BUS-PY](https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-python-how-to-use-queues) |
| 3.1 | A | D4, I3 | Trigger retry policy/exhaustion and recovery must be explicit, with replay-safe effects. B misidentifies leases; C proposes a .NET processor-builder API that is not available on the Python SDK client; D acknowledges an unhandled downstream failure without recovery. | [W7](03-lab-workbook.md#w7-actual-python-functions-bindings-and-retry-ownership); L8; [I-FUNC-FEED](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-cosmosdb-v2-trigger), [I-RETRIES](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-error-pages), [D-FEED](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-processor) |
| 3.2 | C | D4, D11 | Atomically compare version and update the representation. Arrival order is not version order; TTL does not prevent stale replacement; separate read/compare/write commands allow races. [W12](03-lab-workbook.md#w12-durable-change-projection-retry-exhaustion-and-reconciliation) implements the equivalent atomic version contract in PostgreSQL, not Redis. | [W12](03-lab-workbook.md#w12-durable-change-projection-retry-exhaustion-and-reconciliation); L8/L10; [D-FEED](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-processor), [D-REDIS-PY](https://learn.microsoft.com/en-us/azure/redis/python-get-started) |
| 3.3 | B | D4, D11 | Latest-version mode is not a universal delete stream. An explicit tombstone/delete workflow must reach the consumer, remove derived data, and retain sufficient version/tombstone state to prevent older retries resurrecting it. A/C/D do not establish that contract. | Guide 3.2-3.4; L8/L10; [D-FEED](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-processor), [D-PULL](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-pull-model) |
| 4.1 | D | I2, I3 | Subscription routing uses the envelope/data paths and configured filters. Handler checks occur after delivery; downstream rules do not change this hop; a filter-like event object does not configure a subscription. | [W8](03-lab-workbook.md#w8-custom-event-grid-publishing-and-filtering); L7; [I-FILTER](https://learn.microsoft.com/en-us/azure/event-grid/event-filtering), [I-EVENT-PY](https://learn.microsoft.com/en-us/python/api/overview/azure/eventgrid-readme?view=azure-python) |
| 4.2 | B | I1, I2 | Service Bus rules without actions combine as alternatives, so the true rule still accepts everything. JSON body fields are not this correlation-filter surface; sharing a subscription creates competition; adding another rule does not narrow the existing true rule. | Guide 4.1; [W6](03-lab-workbook.md#w6-service-bus-send-validate-renew-settle-and-inspect-dlq)/[W8](03-lab-workbook.md#w8-custom-event-grid-publishing-and-filtering); [I-BUS-FILTER](https://learn.microsoft.com/en-us/azure/service-bus-messaging/topic-filters) |
| 4.3 | A | I1, I2, I3 | Preserve stable identity across at-least-once hops and protect business effects. Fresh IDs defeat deduplication, send deduplication alone does not protect consumer effects, and early success can acknowledge work never durably sent. | W6-W8/[W11](03-lab-workbook.md#w11-a-continuous-worker-with-a-shared-transactional-ledger); L6-L7; [I-EVENT](https://learn.microsoft.com/en-us/azure/event-grid/delivery-and-retry), [I-BUS](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-transfers-locks-settlement) |
| 5.1 | C | D9, D11 | Enforce authorization on cache hits, not just SQL misses. Short TTL leaves an unacceptable leak window; client-supplied tenant strings do not establish authorized scope. Retire unsafe old entries rather than continue serving them. | Guide 3.1/3.4; [W5](03-lab-workbook.md#w5-reproduce-cache-invalidations-concurrency-trap-locally); L9-L10; [D-REDIS-VECTOR](https://learn.microsoft.com/en-us/azure/redis/overview-vector-similarity) |
| 5.2 | A | D7, D9, D12 | Model/metric/data/cache compatibility must be migrated deliberately. Equal dimensions are insufficient; TTL does not re-embed data; changing only the HNSW distance metric does not make old-model vectors compatible with the new model. | Guide 3.1-3.4; L9-L10; [D-PGVECTOR](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgvector), [D-REDIS-VECTOR](https://learn.microsoft.com/en-us/azure/redis/overview-vector-similarity) |
| 5.3 | D | C6, C7, D11 | Optional-cache failure should not disqualify a healthy authorized uncached path. Retain diagnostics and bounded fallback load. A removes healthy backends, B creates restart churn, and C reports false empty success. | L5/L10; Guide 2.4/3.4; [C-MANIFEST](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/), [D-REDIS-PY](https://learn.microsoft.com/en-us/azure/redis/python-get-started) |
| 6.1 | B | C4, S2 | Selector order, watched label, repeated refresh, and live consumption all matter. HTTP cache headers, an unwatched sentinel, and a copied startup integer do not supply the intended provider lifecycle. | [W9](03-lab-workbook.md#w9-app-configuration-defaults-labels-and-repeated-refresh); L1/L4; [S-CONFIG](https://learn.microsoft.com/en-us/azure/azure-app-configuration/quickstart-python-provider), [S-REFRESH](https://learn.microsoft.com/en-us/azure/azure-app-configuration/enable-dynamic-configuration-python) |
| 6.2 | C | S1, S2 | App Configuration read/write access does not imply vault secret access. Grant the actual resolver the required secret permission; labels and grants to a different worker identity leave this caller unauthorized. | [W9](03-lab-workbook.md#w9-app-configuration-defaults-labels-and-repeated-refresh); L1; [S-CONFIG](https://learn.microsoft.com/en-us/azure/azure-app-configuration/quickstart-python-provider), [S-VAULT](https://learn.microsoft.com/en-us/azure/key-vault/secrets/quick-create-python) |
| 6.3 | D | I1, S3, S4 | Correct carrier propagation establishes trace context; leftsemi preserves matching left rows without emitting one per dependency. A substitutes a renamed business field and overcounts; B confuses shared export with parentage; C fragments traces and multiplies rows. | [W10](03-lab-workbook.md#w10-real-local-trace-propagation-and-kql-metric-aggregates); L11; [S-PROPAGATION](https://opentelemetry.io/docs/languages/python/propagation/), [S-KQL](https://learn.microsoft.com/en-us/kusto/query/tutorials/learn-common-operators) |

</details>

## Make each answer practical

Do not treat six memorized architectures as the goal. Change a constraint and explain how the answer changes: ABAC versus legacy registry mode; required versus optional cache; sessions versus unordered work; strict freshness versus eventual refresh; version-pinned versus platform-resolved secrets; a second active revision versus a single worker release.

For each case, reproduce one relevant lab and diagnose one controlled failure. Explain why the rejected alternatives fail rather than treating a case score as a certification prediction. This set targets the checked AI-200 scope; it does not claim to cover every Azure service or every possible service combination.
