# Service coverage and integrated case studies

[Start page](README.md) | [Challenge C](09-practice-exam-c.md) | [Worked examples](08-worked-implementation-examples.md) | [Readiness](06-revision-and-readiness.md)

## What the scenario audit found

**Every main in-scope service already has scenario-style questions in A/B/C.** Cross-service questions also exist, but most are short interactions rather than extended workflows. For example, B Q6 joins autoscaling to PostgreSQL connection limits; C Q10 joins Functions to Service Bus; C Q13 joins App Service to Key Vault.

The gap was integrated depth, not an entirely untested service. The six cases below add **18 original questions**, with answers, rejected-alternative reasoning, objective mappings, and remediation references. They supplement the three 40-question papers: **120 paper questions + 18 case questions = 138 total**. This supplement is not a fourth domain-weighted mock exam.

### Service-by-service question map

These are illustrative verified question locations, not exhaustive counts. A/B/C refer to the three papers. KEDA, managed identity, OpenTelemetry, and KQL are capabilities/cross-cutting topics, not additional standalone services or exam domains.

| Service or capability | Existing focused scenario questions | Existing cross-service question evidence | Added integrated case |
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

Use the main [objective tracker](01-topic-based-plan.md) for all 27 blueprint bullets. This service map answers a different question: where you practice a service in a realistic situation and at its boundaries with other services.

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

A. Give `app-mi` Key Vault Secrets User and leave registry permissions unchanged  
B. Give `pull-mi` only repository catalog-listing permission  
C. Give `pull-mi` Container Registry Repository Reader at the appropriate scope/conditions for the required repository  
D. Give the developer another push role and redeploy the unchanged runtime identities

### S1.2

The image now pulls and the API starts. A startup SDK `get_secret` call fails with 403. Diagnostics identify `app-mi` as the caller, and the vault endpoint/network path is valid. `app-mi` has management Reader but no secret data role. What should change?

A. Grant `app-mi` appropriate Key Vault secret-read data access, then verify retrieval without logging the value  
B. Grant `pull-mi` registry writer because the API and registry share a resource group  
C. Add the vault name to an image label so App Service forwards the pull identity's permissions  
D. Increase the container startup timeout while leaving secret authorization unchanged

### S1.3

In a separate deployment, the API consumes a secret through an **App Service versionless platform Key Vault reference**, not a direct SDK call. The backing credential and new vault version have been updated correctly, but the platform-resolved value is still old. What is the best next interpretation/action?

A. A versionless URI proves the latest value is fetched on every application request, so replace the image  
B. Change the image digest and assume it rolls back both the backing credential and vault version  
C. Treat this as a Cosmos session-token problem because all Azure SDKs share session state  
D. Inspect the reference's resolution status and documented App Service caching/refresh behavior; use the supported refresh/configuration mechanism and verify the consumer

## Case 2 - Queue scaling meets transactional processing and database limits

**Architecture:** `HTTP Function -> Service Bus queue -> Container Apps worker -> PostgreSQL`

![Case 2 architecture: HTTP Function, Service Bus queue, Container Apps workers, and PostgreSQL.](assets/diagrams/case-2.svg)

The Function accepts an operation ID and enqueues work. Workers use PeekLock. Queue scaling uses `scale-mi`; application receivers use a different identity, `work-mi`. Each worker process has one PostgreSQL pool.

### S2.1

The database permits 150 connections. Other workloads and required headroom reserve 30. The peak app process count, **including rollout overlap**, is eight. What is the largest pool `max_size` per process that fits the remaining connection budget?

A. 18, because integer division of the full server limit by eight is sufficient  
B. 15, because `(150 - 30) / 8 = 15`  
C. 30, because reserved connections are also the per-worker limit  
D. 20, because KEDA can queue excess connections at PostgreSQL without consuming them

### S2.2

A worker commits its PostgreSQL business update and then loses its Service Bus lock before completion is confirmed. The operation is redelivered. Which implementation addresses the cross-service ambiguity?

A. Complete every message before updating PostgreSQL so the queue never redelivers  
B. Enable send duplicate detection and remove the database's operation-ID constraint  
C. Store the operation ledger only in each replica's local filesystem and assume replicas share it  
D. Atomically claim a stable operation ID and apply its business effect in PostgreSQL; recognize already committed operations on replay and settle after durable success

### S2.3

The queue backlog creates replicas successfully. Worker logs then show receive authorization failures. The configured queue/endpoint/network path is correct, `scale-mi` is authorized for its scaler operation, and `work-mi` has no receive role. Which action fits this failure stage?

A. Increase maximum replicas until one inherits the scaler's identity  
B. Configure an HTTP canary split because traffic weights grant queue access  
C. Grant the appropriate Service Bus receive data access to `work-mi` and verify actual receive/settle, not just replica activation  
D. Increase message TTL and assume that extends authorization to new workers

## Case 3 - Change processing maintains a versioned downstream representation

**Architecture:** `Cosmos DB source -> Cosmos-triggered Python Function -> Managed Redis representation/cache`

![Case 3 architecture: Cosmos DB source, a Cosmos-triggered Python Function, and a Redis representation.](assets/diagrams/case-3.svg)

Cosmos source items contain tenant ID, document ID, and a monotonic application version per document. A correctly configured Function observes inserts/updates using a precreated lease container. Redis is already provisioned with the required supported vector capabilities. The downstream handler must tolerate replays and stale update attempts.

### S3.1

The team assumes that throwing an exception in the Function proves every failed Redis update will be retried indefinitely. Which review finding is correct?

A. Configure/understand the Cosmos trigger's supported retry and exhausted-failure recovery behavior; use idempotent downstream effects rather than assume unlimited replay  
B. The lease container automatically becomes a Redis business DLQ, so no recovery process is needed  
C. Import the .NET change-feed processor builder into Python to make Redis updates transactional  
D. Complete the Function successfully after every failed Redis write because the source database retains the latest item

### S3.2

Redis already reflects version 8. A retried downstream request attempts to apply version 7 for the same tenant/document. Which design protects the derived representation?

A. Blindly replace the Redis value because a later arrival must represent a newer source version  
B. Set a longer TTL so the version-7 overwrite remains available longer  
C. Use the tenant/document identity and source version with an appropriate atomic version-aware downstream update/check; do not overwrite newer state with an older replay  
D. Use only a newly generated retry ID and remove the source version from the handler

### S3.3

The design uses the **latest-version** change-feed mode. It physically deletes a source item and expects the ordinary feed handler to remove the Redis representation reliably. What should be corrected?

A. A successful Cosmos delete automatically removes all Redis keys having the same item ID  
B. Do not assume latest-version mode emits every deletion; design an explicit versioned tombstone/delete path or use a suitable separately supported feed mode with its prerequisites  
C. Shorten the Functions timeout so Redis detects the source deletion  
D. Treat the absence of a new change batch as proof that the cached document is still authorized and current

## Case 4 - Notification routing feeds durable independent consumers

**Architecture:** `Event Grid -> Event Grid-triggered Function -> Service Bus topic -> audit/indexing subscriptions`

![Case 4 architecture: Event Grid, a Function, and a Service Bus topic with independent subscriptions.](assets/diagrams/case-4.svg)

Publishers send CloudEvents of type `Study.DocumentReady`. The Event Grid subscription should accept only tenant-a subjects and `data.version > 1`. The Function validates the event, copies selected metadata into Service Bus **application properties**, and sends using the SDK. Audit and indexing need independent streams.

### S4.1

The publisher has put an object named `filter` in event data, but the subscription is unfiltered and the Function receives unrelated notifications. How should routing be corrected?

A. Increase Function instance count so it rejects unrelated notifications faster  
B. Change only the Service Bus subscription rules and assume that prevents Event Grid delivery to the Function  
C. Give every event the same event ID so unrelated notifications are recognized as duplicates  
D. Configure included event type, tenant subject prefix, and the numeric advanced filter on the Event Grid subscription

### S4.2

The indexing subscription should receive only property `pipeline="index"`. The Function sets that application property and sends the expected value. A correlation rule is added, but the subscription retains its original true rule with no actions. Other pipelines still reach indexing. What is the direct correction?

A. Move `pipeline` only into the JSON body because Service Bus rules inspect nested body fields  
B. Remove/replace the default true rule and retain the intended property-based rule set; keep separate subscriptions for independent audit/indexing streams  
C. Put audit and indexing on one subscription so each receives every message independently  
D. Raise the Event Grid delivery-attempt limit to change how Service Bus combines rules

### S4.3

The Function's SDK send succeeds, but the upstream delivery acknowledgement is lost. Event Grid can deliver the same event again, producing another Service Bus send. What reliability design is appropriate?

A. Preserve a stable logical event/operation identity across the hop and make downstream business effects replay-safe; broker deduplication can supplement but not replace this design  
B. Generate a different logical operation ID on each delivery to make every retry unique  
C. Acknowledge every future Event Grid delivery before attempting the Service Bus send, even when durable acceptance is required  
D. Assume exactly-once handoff because Event Grid and Service Bus are both managed Azure services

## Case 5 - A tenant-isolated API uses an optional cache and a vector source

**Architecture:** `AKS retrieval API -> Managed Redis cache / PostgreSQL vector source`

![Case 5 architecture: an authenticated AKS API, an optional Redis cache, and authoritative PostgreSQL retrieval.](assets/diagrams/case-5.svg)

The API authenticates tenant context. PostgreSQL is authoritative and can serve correct retrieval without Redis; caching is explicitly optional. Redis holds exact-answer cache entries and a vector index for optional semantic reuse; both paths must enforce scope. Redis failures must be surfaced in bounded diagnostics, but must not be reported as successful empty database results. Model compatibility and tenant isolation are mandatory.

### S5.1

The PostgreSQL query correctly filters tenant scope. However, the API looks up a cached answer using only normalized question text and returns a hit before consulting PostgreSQL. Tenant-b receives tenant-a's cached content. What repair addresses the actual boundary?

A. Add a tenant predicate only to the SQL that runs on a cache miss  
B. Shorten cache TTL and accept cross-tenant hits during that interval  
C. Scope cache keys/lookup authorization using trusted tenant/access context and relevant model/configuration/source compatibility, and evict or segregate unsafe old entries  
D. Keep the key unchanged but hide the tenant label from the cached response

### S5.2

A rollout changes the embedding model while retaining the same dimension count. PostgreSQL still contains old-model vectors, and Redis's semantic cache contains old-model query vectors/answers. What migration direction preserves retrieval correctness?

A. Version the embedding space and relevant cache/index data; re-embed/migrate under a controlled compatible rollout rather than mix model spaces merely because dimensions match  
B. Reuse all old vectors because equal dimensions prove equal semantic coordinates  
C. Change only Redis TTL and assume pgvector converts old embeddings to the new model  
D. Switch the HNSW operator class without validating the embedding model's metric or rebuilding/migrating data as required

### S5.3

Redis temporarily becomes unavailable. The pods' readiness check requires Redis to respond, so all API backends are removed from service even though PostgreSQL and the uncached path are healthy. The requirement remains that caching is optional. Which design change best preserves that requirement?

A. Disable authentication so the cache connection can use any credential  
B. Replace readiness with a liveness failure so every pod restarts repeatedly  
C. Return a successful empty retrieval response whenever Redis cannot be reached  
D. Align readiness with the API's actual required serving capability and use the correct authorized uncached path when Redis fails, with explicit diagnostics and bounded load/timeouts

## Case 6 - Configuration, secrets, and traces must cross the right boundaries

**Architecture:** `Container Apps API -> App Configuration -> Key Vault references`; `API -> Service Bus -> worker`; `OpenTelemetry -> Application Insights/Log Analytics`

![Case 6 architecture separates configuration and secret references from the message and telemetry paths.](assets/diagrams/case-6.svg)

The API reads nonsecret retrieval settings from App Configuration. A referenced external-service credential is resolved from Key Vault through the provider's configured secret-resolution mechanism. API and worker instrumentation/export pipelines are configured. Queue-message application properties can carry tracing metadata.

### S6.1

The intended study-labeled `retrieval:k=5` is being overridden by unlabeled `retrieval:k=3`. The application loads study selectors first and defaults last, copies the value once, and calls refresh only at startup. What repair matches the intended dynamic setting behavior?

A. Keep the selector order and change only the HTTP response cache-control header  
B. Load defaults before study overrides, watch/update the correct labeled sentinel, invoke supported refresh checks, and consume refreshed values deliberately  
C. Move the setting into the image and rebuild whenever a request arrives  
D. Grant Key Vault secret access and assume it changes App Configuration selector precedence

### S6.2

Reading nonsecret App Configuration values works. Resolving its Key Vault reference fails with 403. The selected resolver identity and network path are verified, but it has App Configuration Data Reader and no vault secret-read permission. Which action fits?

A. Add another App Configuration label and keep the resolver's vault access unchanged  
B. Grant the worker's Service Bus receiver role to the App Configuration key  
C. Grant appropriate Key Vault data access to the actual resolver identity, and verify secret-resolution configuration without exposing the secret  
D. Reduce the configuration refresh interval until the provider bypasses Key Vault authorization

### S6.3

API and worker spans export, but queued work starts unrelated worker traces even though both log the operation ID. Separately, a KQL join emits one request row per matching failed dependency. You need correct cross-hop trace context and only request rows with at least one failure, not dependency columns. Which combined repair fits?

A. Rename the logged operation ID `traceparent` and count all inner-join rows as requests  
B. Export to the same workspace and assume it creates parentage; increase retries on the query  
C. Start a new root trace in each worker and use `count()` after an unfiltered cross join  
D. Inject/extract proper trace context on the Service Bus hop and use a suitably time/resource-filtered `leftsemi` join for matching request rows

## Answers, alternatives, and remediation

<details>
<summary>Open after answering all 18 questions</summary>

Objective IDs resolve in the [topic tracker](01-topic-based-plan.md). Source codes resolve in the [reference library](07-reference-library.md). W numbers resolve in the [worked companion](08-worked-implementation-examples.md).

| Question | Answer | Objectives | Reasoning and rejected alternatives | Remediation |
|---|---|---|---|---|
| 1.1 | C | C1, C3 | ABAC repository mode needs the appropriate repository read grant for the verified pull principal. A changes a later vault stage; B lists but does not pull; D changes developer access rather than runtime access. | Guide 1.1-1.2; L2-L3; C-ACR-AUTH, C-APP |
| 1.2 | A | C3, S1 | Token/principal and network are already established; the missing secret data authorization is on app-mi. B/C conflate artifact and runtime identities; D does not grant access. | Guide 4.1-4.2; L1/L3; S-VAULT, F-IDENTITY |
| 1.3 | D | C3, S1 | This is specifically the App Service platform reference path, whose documented cache/refresh behavior differs from direct SDK reads. A assumes per-request resolution, B confuses release with external-state rollback, C invents shared Cosmos state. | Guide 4.2; S-KV-REF, S-ROTATE |
| 2.1 | B | C5, D10 | The app has 120 connections available; eight pools of 15 consume that budget. A ignores reserves; C/D exceed it. This cap still requires appropriate query/work concurrency and acquisition timeouts. | W2/W4; L4/L9; C-SCALE, D-PSYCOPG |
| 2.2 | D | I1, D5 | The stable operation claim and effect must be one correctly designed transaction in the authoritative shared store; retries recognize committed work. A risks loss, B handles a different duplicate boundary, C is not shared across isolated replicas. External nontransactional effects need additional design. | W6; L6/L9; I-BUS, D-PSYCOPG |
| 2.3 | C | C5, I1 | Scaler activation and application receive are separate identity/operation boundaries. A does not transfer identity, B changes HTTP routing, and D changes message lifetime rather than access. | W2/W6; C-SCALE, I-BUS-PY |
| 3.1 | A | D4, I3 | Trigger retry policy/exhaustion and recovery must be explicit, with replay-safe effects. B misidentifies leases; C invents a Python processor API/cross-service transaction; D acknowledges an unhandled downstream failure without recovery. | W7; L8; I-FUNC-FEED, I-RETRIES, D-FEED |
| 3.2 | C | D4, D11 | Version-aware atomic application rejects stale replays for the same tenant/document. A mistakes arrival order for version order; B prolongs stale state; D loses the stable source version and cannot establish ordering. | W5/W7; L8/L10; D-FEED, D-REDIS-PY |
| 3.3 | B | D4, D11 | Latest-version mode is not a universal delete stream. An explicit tombstone/delete workflow must reach the consumer, remove derived data, and retain sufficient version/tombstone state to prevent older retries resurrecting it. A/C/D do not establish that contract. | Guide 2.2-2.4; L8/L10; D-FEED, D-PULL |
| 4.1 | D | I2, I3 | Subscription routing uses the chosen envelope/data paths and supported filters. A still delivers all events; B changes a downstream hop; C misuses event identity instead of routing and can suppress valid work. | W8; L7; I-FILTER, I-EVENT-PY |
| 4.2 | B | I1, I2 | The first routing hop does not remove a Service Bus true rule. Retain the intended application-property rules and independent subscriptions. A uses the wrong filtering surface; C makes consumers compete; D changes an upstream delivery bound. | Guide 3.1; W6/W8; I-BUS-FILTER |
| 4.3 | A | I1, I2, I3 | A lost acknowledgement crosses independent at-least-once boundaries. Preserve identity and protect business effects. B defeats deduplication, C can lose durable work, and D assumes an absent cross-service exactly-once transaction. | W6-W8; L6-L7; I-EVENT, I-BUS |
| 5.1 | C | D9, D11 | Authorization must hold at the cache hit as well as the database miss. A leaves the hit exposed, B merely shortens an unacceptable leak window, and D conceals rather than prevents it. Cache-key scoping must reflect the actual access model, not merely untrusted request text. | Guide 2.1/2.4; W5; L9-L10; D-REDIS-VECTOR |
| 5.2 | A | D7, D9, D12 | Model/metric/data/cache compatibility must be migrated deliberately. Equal dimensions are insufficient; TTL does not re-embed data; an operator-class edit is not a model conversion. | Guide 2.1-2.4; L9-L10; D-PGVECTOR, D-REDIS-VECTOR |
| 5.3 | D | C6, C7, D11 | Optional-cache failure should not alone disqualify an otherwise correct uncached serving path. Keep authorization, surface diagnostics, and bound fallback pressure/timeouts. A weakens security, B creates restarts, and C conceals failure as a false empty success. | L5/L10; Guide 1.4/2.4; C-MANIFEST, D-REDIS-PY |
| 6.1 | B | C4, S2 | Selector precedence, refresh checks, watched label, and value consumption all matter. HTTP cache headers and image rebuilds do not implement this provider lifecycle; vault permissions do not determine label overlay. | W9; L1/L4; S-CONFIG, S-REFRESH |
| 6.2 | C | S1, S2 | Store read permission does not imply access to referenced vault secrets. Correct the actual resolver's authorization and configuration. Labels, queue roles and faster refresh do not grant secret access. | W9; L1; S-CONFIG, S-VAULT |
| 6.3 | D | I1, S3, S4 | Correct carrier propagation establishes trace context; leftsemi preserves matching left rows without emitting one per dependency. A substitutes a renamed business field and overcounts; B confuses shared export with parentage; C fragments traces and multiplies rows. | W10; L11; S-PROPAGATION, S-KQL |

</details>

## Make each answer practical

Do not treat six memorized architectures as the goal. Change a constraint and explain how the answer changes: ABAC versus legacy registry mode; required versus optional cache; sessions versus unordered work; strict freshness versus eventual refresh; version-pinned versus platform-resolved secrets; a second active revision versus a single worker release.

For each case, reproduce one relevant lab/worked example and diagnose one controlled failure. Use the [readiness guide](06-revision-and-readiness.md) rather than interpreting a case score as a certification prediction. This set targets the checked AI-200 scope; it does not claim to cover every Azure service or every possible service combination.
