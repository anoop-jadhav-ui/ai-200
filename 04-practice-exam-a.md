# Practice paper A - foundational comprehension

[Start page](README.md) | [Study guide](02-study-guide.md) | [Exam B](05-practice-exam-b.md)

**40 original questions.** These are not Microsoft exam items or dumps. Select **one best answer** per question. Work without notes first; optionally use a self-imposed practice limit. Actual exam question count is not established here; this is not an exam-length simulation.

**Purpose:** basic comprehension and gap finding. Some alternatives are intentionally easy to eliminate; a high score is not strong evidence of certification readiness. Progress to [challenge C](09-practice-exam-c.md), practical demonstrations, and the official assessment.

Record answers before expanding the key. Each item is one point. Grouping by domain supports diagnosis; the live exam need not use this ordering.

## Containerized solutions - questions 1-9

### Q1

A release must deploy exactly the same image content to test and production even if someone later moves an image tag. What should the deployment identify?

A. The repository name alone  
B. The `latest` tag  
C. The image digest  
D. The container's current IP address

### Q2

A team wants to rebuild an application image automatically when a tracked parent image changes. Which ACR Tasks capability best matches?

A. A Container Apps HTTP scaling rule  
B. A base-image update trigger  
C. An AKS readiness probe  
D. An App Service app setting

### Q3

A developer can push an image to ACR. A newly deployed container host cannot pull it. The image name and tag are correct. What is the most relevant authorization check?

A. Whether the identity used by the host for image pulling has the appropriate registry/repository access  
B. Whether the developer has completed an Azure fundamentals certification  
C. Whether the image declares an `EXPOSE` instruction  
D. Whether Application Insights sampling is disabled

### Q4

A containerized App Service API must use a different nonsecret retrieval limit in each environment without rebuilding the image. What should you configure?

A. A different image base layer for each request  
B. A Kubernetes Service selector  
C. A secret embedded in the Dockerfile  
D. An App Service application setting exposed to the container

### Q5

A Container Apps HTTP API needs 10% of requests sent to a new version while retaining the existing version for immediate traffic rollback. What is the best approach?

A. Increase one revision's replica count by 10% and assume traffic percentages match  
B. Delete the old revision before deploying the new one  
C. Use multiple active revisions and configure an HTTP traffic split  
D. Use a Service Bus dead-letter queue

### Q6

A non-HTTP Container App worker has minimum replicas 0 and only a CPU-based rule. It remains at zero when messages arrive. What is the best correction?

A. Increase its CPU limit while leaving it stopped  
B. Add a readiness probe to the registry  
C. Change the image tag to `latest`  
D. Configure an external event-source scale rule that can reactivate it

### Q7

A Container Apps Service Bus scaler reports authentication failures. The worker's code has not yet started. What should you investigate first?

A. The worker's JSON parsing of message bodies  
B. The scale rule's event-source authentication/identity configuration  
C. The PostgreSQL vector operator class  
D. The HTTP API's response content type

### Q8

AKS pods are Ready, but a Service has no backend endpoints. Which issue most directly explains this?

A. The Service selector does not match the pod labels  
B. The application uses a managed identity  
C. The container image has a version tag  
D. The container logs are written to standard output

### Q9

An AKS pod repeatedly restarts with `CrashLoopBackOff` after a configuration change. What evidence should you examine first?

A. A replacement subscription's billing currency  
B. Only the image repository's total storage size  
C. Current/previous container logs and pod events  
D. Whether the Service Bus queue supports topics

## AI data management - questions 10-21

### Q10

An application knows a Cosmos DB item's ID and the exact partition-key value. It needs that one item. Which operation is generally the most direct and RU-efficient choice?

A. A cross-partition `SELECT *`  
B. An SDK point read using both values  
C. A vector similarity query over all items  
D. A full export followed by local filtering

### Q11

An application requires read-your-writes behavior within the same Cosmos DB session while preserving the relevant session context. Which consistency level directly provides this session-scoped guarantee?

A. Eventual  
B. Consistent prefix  
C. Session  
D. A vector index type called HNSW

### Q12

Cosmos DB writes are expensive because very large properties that are never queried are indexed. What should you evaluate before simply increasing provisioned throughput?

A. Narrowing the indexing policy while preserving required query paths  
B. Indexing the same unused fields again  
C. Removing the partition key from the data model  
D. Replacing parameterized queries with string concatenation

### Q13

A Cosmos vector policy expects one dimension count, but an embedding-model change produces a different count. What is the correct engineering response?

A. Pad or truncate every vector arbitrarily without evaluating meaning  
B. Assume a vector index can infer all model changes  
C. Store the new vectors under the old policy and ignore retrieval behavior  
D. Align model, dimensions, policies, and stored embeddings through a controlled migration

### Q14

A Cosmos DB teaching workload has 100 three-dimensional vectors and requires exact nearest neighbors without quantization. Which index type best matches?

A. `diskANN`  
B. `flat`  
C. `quantizedFlat`  
D. A PostgreSQL B-tree

### Q15

Several Cosmos DB change-feed processor instances cooperate on one processing workload. Which component coordinates progress and partition-range ownership?

A. The lease container  
B. The API's DNS CNAME  
C. The image tag  
D. The request's HTTP content type

### Q16

A Python developer wants to process Cosmos DB changes. Which statement matches the checked SDK documentation?

A. Python has the same documented processor builder API as .NET  
B. A change-feed handler never receives a replay  
C. Python can use the pull model or a Cosmos DB-triggered Function; the processor library itself is documented for .NET/Java  
D. Cosmos DB change processing is available only through SQL polling of every item

### Q17

An Azure PostgreSQL database needs pgvector. After allowing the appropriate extension, which SQL statement enables it in the target database?

A. `CREATE EXTENSION cosmos;`  
B. `CREATE INDEX vector ON DATABASE;`  
C. `ENABLE SERVICE PGBOUNCER VECTOR;`  
D. `CREATE EXTENSION vector;`

### Q18

Which pgvector expression represents cosine distance and should be sorted ascending to find nearest matches?

A. `embedding <-> query_vector`  
B. `embedding <=> query_vector`  
C. `embedding = query_vector`  
D. `embedding <#> query_vector` as cosine distance

### Q19

A PostgreSQL RAG application has relational customer/document data, tenant filters, and vectors. Which schema approach is the best starting point?

A. Typed tenant/document identifiers, suitable constraints/metadata indexes, and a vector column/index selected for retrieval needs  
B. One unstructured string containing all fields with no constraints or indexes  
C. A separate PostgreSQL server for every query  
D. An embedding column that mixes unrelated model spaces without versioning

### Q20

Many short-lived workers open a fresh PostgreSQL connection for every operation. Connection setup and connection counts become bottlenecks. What should you evaluate?

A. An unlimited per-replica connection pool  
B. Disabling tenant authorization  
C. An Event Grid subject suffix  
D. Bounded connection reuse/pooling and supported PgBouncer configuration

### Q21

A new Azure Managed Redis instance must support vector similarity search. Which provisioning decision is essential according to current documentation?

A. Use any tier and add all modules afterward  
B. Use Flash Optimized because every module is supported there  
C. Enable RediSearch at creation and choose a supported tier/clustering policy  
D. Store vectors as text and assume a vector index appears automatically

## Connecting services - questions 22-31

### Q22

An ingestion system needs each unit of work processed by one of several equivalent competing workers. Which Service Bus entity is the simplest fit?

A. One subscription per worker to broadcast every job  
B. A queue  
C. A Key Vault secret version  
D. An App Configuration label

### Q23

Auditing and indexing are independent consumer groups. Both must receive each newly published business message. Which design fits?

A. Two workers competing on one queue, assuming both get every message  
B. An HTTP readiness probe  
C. One Redis key without expiry  
D. A Service Bus topic with a separate subscription for each group

### Q24

A message has a long TTL, but its processing lock expires during a long operation. What addresses the lock problem?

A. Extending only the message TTL  
B. Changing the topic name  
C. Renewing the processing lock using the supported mechanism  
D. Removing the message ID

### Q25

Under PeekLock, a worker has durably processed a message. Which settlement expresses successful completion?

A. Complete  
B. Abandon  
C. Defer  
D. Dead-letter

### Q26

A worker commits a business update, then loses the connection before it knows whether message completion succeeded. What must its design tolerate?

A. Guaranteed non-redelivery because a side effect occurred  
B. Automatic rollback of its external database transaction by Service Bus  
C. Global message ordering across all queues  
D. Redelivery and an idempotent check that prevents repeating the business effect

### Q27

A malformed message cannot be processed by retrying the same handler. What is the most useful deliberate handling?

A. Complete it and conceal the validation problem  
B. Dead-letter it with a diagnostic reason and investigate/remediate  
C. Retry forever without recording the cause  
D. Change the application to receive-and-delete all messages

### Q28

An Event Grid subscription should deliver only a selected event type for subjects beginning with a particular resource path. Where should this selection normally be configured?

A. In an image-pull secret  
B. In a PostgreSQL connection string  
C. In the subscription's event-type and subject filters  
D. In the AKS CPU limit

### Q29

An Event Grid push webhook returns HTTP 403 because its access configuration is wrong. What is the best response?

A. Fix authorization/configuration and consider dead-letter handling; do not assume increasing retries repairs this nonretryable delivery error  
B. Increase retries until the endpoint grants access automatically  
C. Treat 403 as successful processing  
D. Assume Event Grid guarantees exactly-once delivery anyway

### Q30

Which statement about a single Azure Function is correct?

A. It must have at least two triggers  
B. Every input binding is a separate trigger  
C. Output bindings initiate all executions  
D. It has exactly one trigger and may have input/output bindings

### Q31

A Python Function works locally but its cloud deployment cannot resolve a required connection setting. What should you check first?

A. Whether a local variable has a shorter name  
B. Whether the required setting exists correctly in the cloud Function app configuration  
C. Whether all Service Bus queues were converted to Event Grid topics  
D. Whether the code has more than one Python function definition

## Security and observability - questions 32-40

### Q32

A managed identity obtains a token but cannot read a Key Vault secret. It has a subscription-level management role. What is the most important additional check?

A. Whether the secret is base64 encoded  
B. Whether the application uses the `latest` image tag  
C. Whether the identity has appropriate secret data-plane access and a permitted network path  
D. Whether the Key Vault name appears in a dashboard

### Q33

A database password is stored in Key Vault. What makes rotation correct?

A. Coordinating the actual database credential, vault version, consumer refresh, and verification  
B. Changing only the secret text in Key Vault without changing the database  
C. Publishing the new password to application logs  
D. Deleting all secret versions before preparing consumers

### Q34

An application explicitly retrieves a particular Key Vault secret version. A new version is created, but the application keeps retrieving the old version. Why?

A. Key Vault versions are not real versions  
B. Managed identity always ignores the requested secret URI  
C. The old version can never be read after a new version exists  
D. A version-pinned request intentionally targets that version

### Q35

A Python application uses an App Configuration sentinel refresh policy. Related values were edited. What should happen next for the intended refresh pattern?

A. Change the container image digest on every request  
B. Update the sentinel after the related values and invoke refresh checks after the configured interval  
C. Store the sentinel as a database password  
D. Assume every Python local variable updates automatically

### Q36

Which division of responsibility is most appropriate?

A. Put all secrets in Dockerfile `ENV` instructions  
B. Put all application settings in an AKS Service selector  
C. Use Key Vault for secrets and App Configuration for centralized application settings, with references where appropriate  
D. Use Application Insights logs as the authoritative secret store

### Q37

What does a span represent in OpenTelemetry?

A. A unit of work within a trace, with contextual relationships and timing  
B. An ACR image repository  
C. A PostgreSQL connection limit  
D. The number of questions on the actual exam

### Q38

An API publishes work to a queue, but the consumer's spans form unrelated traces. What should you inspect?

A. Only the HTTP response content length  
B. Whether the queue's display name is short  
C. Whether the vector index uses FLAT  
D. Trace-context injection/extraction and consumer instrumentation

### Q39

In the Log Analytics workspace `AppRequests` schema, which query computes observed p95 request duration by service?

A. `SELECT percentile(DurationMs,95) FROM AppRequests GROUP BY AppRoleName`  
B. `AppRequests | summarize P95Ms=percentile(DurationMs,95) by AppRoleName`  
C. `AppRequests | where DurationMs = "p95"`  
D. `AppRequests | project AppRoleName | count DurationMs`

### Q40

Telemetry sampling causes one stored request row to represent multiple original requests. Which field is relevant when estimating source request counts?

A. `Url`  
B. `ClientBrowser`  
C. `ItemCount`  
D. The image's digest

---

<details>
<summary>Open the answer key only after recording all 40 answers</summary>

## Answer key and reasoning

Source codes resolve in the [reference library](07-reference-library.md). Objective IDs resolve in the plan.

| Q | Answer | Objective | Explanation and distractor reasoning | Read |
|---|---|---|---|---|
| 1 | C | C1 | A digest identifies image content. A repository/tag can refer to changing content; a running IP is not an artifact identifier. | C-ACR |
| 2 | B | C2 | A tracked base-image update can trigger an ACR task rebuild. Scaling, probes, and environment settings do not rebuild images. | C-TASKS |
| 3 | A | C1 | Pulling uses the runtime's configured identity and permissions. Developer push access does not transfer to that identity; EXPOSE and telemetry do not grant access. | C-ACR |
| 4 | D | C3 | App settings supply runtime environment configuration. Rebuilding is unnecessary for this requirement; embedding secrets is unsafe and unrelated. | C-APP |
| 5 | C | C4 | Multiple active revisions support HTTP traffic splitting. Replica ratios are not a reliable substitute, and deleting the old version defeats immediate traffic rollback. | C-REV |
| 6 | D | C5 | A stopped worker needs an external activator such as a queue event rule. CPU limits cannot create CPU activity in zero replicas. | C-SCALE |
| 7 | B | C5 | The failure is in the scaler's connection to its event source, before worker execution. Fixing body parsing or database indexes cannot repair that authentication. | C-SCALE |
| 8 | A | C6, C7 | Service selectors determine which pods are backends. Ready pods with nonmatching labels do not become that Service's endpoints. | C-SERVICE |
| 9 | C | C7 | Logs, including previous-container output, and events expose startup errors and restarts. Registry size and unrelated entity types do not explain this symptom. | C-AKS |
| 10 | B | D1, D2 | A point read directly addresses the item with ID and partition key. Queries/scans add unnecessary work for this access pattern. | D-COSMOS-PY, D-COST |
| 11 | C | D2 | Session consistency supplies the relevant session guarantees when context is preserved. Eventual/consistent-prefix are not substitutes, and HNSW is not a consistency level. | D-CONSISTENCY |
| 12 | A | D2 | Indexing unused large properties can raise write cost. Narrow only paths not needed by queries; throughput increases do not fix unnecessary work. | D-COST |
| 13 | D | D3 | The vector space, dimensions, policy, and stored data must agree. Arbitrary reshaping or silently ignoring incompatibility corrupts retrieval assumptions. | D-COSMOS-VECTOR |
| 14 | B | D3 | Small, low-dimensional, exact unquantized search matches flat. QuantizedFlat introduces compression effects, DiskANN is approximate, and PostgreSQL indexes do not configure Cosmos. | D-COSMOS-VECTOR |
| 15 | A | D4 | Leases coordinate processing ownership and checkpoint state. The remaining choices describe networking/artifacts, not change-feed coordination. | D-FEED |
| 16 | C | D4 | The documented processor library supports .NET/Java; Python alternatives include pull model and Functions trigger. Replay is possible, so B is also false. | D-FEED, D-PULL |
| 17 | D | D5, D6 | The extension is enabled as vector in each target database after Azure prerequisites. The other statements are not the required SQL syntax. | D-PGVECTOR |
| 18 | B | D9 | `<=>` is cosine distance; `<->` is L2 and `<#>` is negative inner product. Equality does not perform nearest-neighbor ranking. | D-PGVECTOR |
| 19 | A | D6 | Typed schema/constraints support relational correctness; metadata and vector indexes address different queries. Unstructured strings and unversioned model mixing undermine these needs. | D-PG-PATH |
| 20 | D | D10 | Bounded reuse/pooling reduces setup churn and protects server capacity. Unlimited pools can worsen exhaustion; authorization and filters are unrelated to connection setup. | D-POOL |
| 21 | C | D12 | RediSearch/module, tier, and clustering support are provisioning constraints. An ordinary stored value is not a vector index; current docs do not support adding the module later. | D-REDIS-VECTOR |
| 22 | B | I1 | A queue supports competing workers for one work stream. Separate topic subscriptions intentionally create independent copies instead. | I-BUS-PY |
| 23 | D | I1 | Each subscription provides an independent consumer stream. Two consumers on one queue compete rather than guaranteeing broadcast. | I-BUS |
| 24 | C | I1 | Lock renewal protects active processing ownership. TTL determines message lifetime, not the current lock's lifetime. | I-BUS |
| 25 | A | I1 | Complete acknowledges success. Abandon releases for redelivery, Defer sets aside, and Dead-letter isolates failed work. | I-BUS |
| 26 | D | I1 | An uncertain settlement can lead to redelivery after the side effect. Service Bus does not automatically roll back an unrelated database commit. | I-BUS |
| 27 | B | I1 | A permanent validation problem should be isolated with evidence. Completing hides lost work; unbounded replay repeats a known failure. | I-BUS |
| 28 | C | I2 | Subscription filters select events before delivery. The other settings control unrelated services or resource concerns. | I-FILTER |
| 29 | A | I2 | The checked push-webhook policy treats 403 as nonretryable. Fix access and plan dead-lettering; retries neither grant permission nor guarantee exactly-once behavior. | I-EVENT |
| 30 | D | I3 | One function has one trigger and optional bindings. Input/output bindings are not additional triggers merely because they access data. | I-BINDINGS |
| 31 | B | I4 | Local configuration is not automatically equivalent to deployed app settings. Verify setting names/values or identity-based connection configuration in Azure. | I-FUNCTIONS |
| 32 | C | S1 | Token acquisition is authentication; secret access also needs data-plane authorization and network access. Management visibility alone does not establish either. | F-IDENTITY, S-VAULT |
| 33 | A | S1 | Rotation must keep the actual credential and consumers consistent. Editing only stored text can break authentication; logging/deleting credentials is not a safe workflow. | S-ROTATE |
| 34 | D | S1 | Pinning a version is an explicit choice. A new version does not rewrite a previously selected version URI. | S-VAULT |
| 35 | B | S2 | The sentinel is updated last and refresh checks must run. The interval is not a guarantee of automatic mutation of existing Python values. | S-REFRESH |
| 36 | C | S1, S2 | This separates secret management from configuration while allowing integration. Images, selectors, and logs are not appropriate secret stores. | S-VAULT, S-CONFIG |
| 37 | A | S3 | A span represents work inside a trace. Repository identity, connection limits, and exam structure are unrelated concepts. | S-OTEL |
| 38 | D | S3 | Distributed parentage needs correct propagation and instrumentation. A display name, response length, or vector algorithm does not establish it. | S-OTEL-PY |
| 39 | B | S4 | `summarize percentile(...) by ...` is valid KQL aggregation for the stated schema. A uses SQL; C/D do not calculate the required percentile. | S-KQL, S-SCHEMA |
| 40 | C | S4 | ItemCount represents the number of source items a sampled row stands for. Browser/URL fields and image metadata are not sampling weights. | S-SCHEMA |

## Diagnostic scoring

| Domain | Questions | Score |
|---|---|---|
| Containers | 1-9 | /9 |
| Data | 10-21 | /12 |
| Integration | 22-31 | /10 |
| Security/observability | 32-40 | /9 |
| Total | 1-40 | /40 |

Comprehension target: **34/40 or better**, with at least **7/9 containers, 9/12 data, 8/10 integration, and 7/9 security/observability**. These are basic remediation heuristics, not an official pass conversion or a readiness gate by themselves.

For each wrong or guessed item: explain the requirement, why the correct option meets it, why your chosen option fails, then reproduce the related lab behavior. Only then attempt exam B.

</details>
