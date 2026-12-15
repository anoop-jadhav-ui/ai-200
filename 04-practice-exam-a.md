# Practice paper A - foundational comprehension

[Study guide](02-study-guide.md) | [Labs](03-lab-workbook.md) | [Exam Center](12-exam-center.md)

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

A. The host's image-pull identity and registry/repository read grant  
B. The developer's ACR push role  
C. The application's data-service identity and database read grant  
D. The deployment principal's management role on the hosting resource

### Q4

A containerized App Service API must use a different nonsecret retrieval limit in each environment without rebuilding the image. What should you configure?

A. A Dockerfile build argument  
B. An environment variable set only in the developer's local terminal  
C. A container command that writes the same fixed limit on each startup  
D. An app setting

### Q5

A Container Apps HTTP API needs 10% of requests sent to a new version while retaining the existing version for immediate traffic rollback. What is the best approach?

A. Increase one revision's replica count by 10% and assume traffic percentages match  
B. Delete the old revision before deploying the new one  
C. Use multiple active revisions and configure an HTTP traffic split  
D. Use a Service Bus dead-letter queue

### Q6

A non-HTTP Container App worker has minimum replicas 0 and only a CPU-based rule. It remains at zero when messages arrive. What is the best correction?

A. Raise the worker's CPU limit while keeping the CPU-only scaling policy  
B. Add a process liveness probe  
C. Shorten the CPU sampling interval without adding a backlog event source  
D. Add an external queue-backlog scale rule

### Q7

A Container Apps Service Bus scaler reports authentication failures. The worker's code has not yet started. What should you investigate first?

A. The worker receiver's selected credential and its queue-processing loop  
B. Scaler identity/access  
C. The image-pull identity  
D. The publishing client's selected identity and Service Bus send permission

### Q8

AKS pods are Ready, but a Service has no backend endpoints. Which issue most directly explains this?

A. Service selector and pod labels differ  
B. The Service uses port 80 while its matching targetPort is 8080  
C. Public DNS propagation delay  
D. No hostPort in the pod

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
B. An SDK point read  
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

A. Exclude unused paths from indexing  
B. Raise throughput  
C. Lower consistency while retaining every unused indexed property  
D. Increase query page size

### Q13

A Cosmos vector policy expects one dimension count, but an embedding-model change produces a different count. What is the correct engineering response?

A. Truncate new vectors to the old length while keeping the existing model marker  
B. Change only query-vector length  
C. Change only the index policy while keeping the incompatible embedding policy  
D. Migrate the vectors and related configuration together.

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

A. Use the Python Cosmos processor builder  
B. Use a Python pull iterator and rely on the client to persist checkpoints automatically  
C. Use the Python pull model or a Cosmos DB-triggered Function  
D. Poll only item timestamps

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

A. Typed keys, constraints, metadata indexes, and a compatible vector column/index  
B. A vector index alone  
C. Unindexed JSON-only metadata  
D. Unversioned mixed model spaces

### Q20

Many short-lived workers open a fresh PostgreSQL connection for every operation. Connection setup and connection counts become bottlenecks. What should you evaluate?

A. Unbounded pool sizing  
B. Longer connection timeouts  
C. More worker replicas  
D. Bounded pooling and supported PgBouncer

### Q21

A new Azure Managed Redis instance must support vector similarity search. Which provisioning decision is essential according to current documentation?

A. Enable RediSearch after creation  
B. Enable RediSearch on Flash Optimized using an otherwise supported clustering policy  
C. Enable RediSearch at creation on a compatible tier and clustering policy  
D. RediSearch with OSSCluster

## Connecting services - questions 22-31

### Q22

An ingestion system needs each unit of work processed by one of several equivalent competing workers. Which Service Bus entity is the simplest fit?

A. One topic subscription for each worker instance  
B. A queue  
C. One topic subscription for each individual operation  
D. One session for each worker, with senders broadcasting jobs

### Q23

Auditing and indexing are independent consumer groups. Both must receive each newly published business message. Which design fits?

A. One competing-consumer queue  
B. One shared subscription with one audit and one indexing receiver  
C. A session-enabled queue  
D. A topic with one subscription per group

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

A. Message completion inferred from the successful external database commit  
B. External transaction rollback inferred from the uncertain message completion  
C. Send deduplication alone  
D. Replay-safe business effects

### Q27

A malformed message cannot be processed by retrying the same handler. What is the most useful deliberate handling?

A. Abandon the invalid message and rely on another identical attempt to repair its schema  
B. Dead-letter it with a reason  
C. Defer without a recovery plan  
D. Complete without processing

### Q28

An Event Grid subscription should deliver only a selected event type for subjects beginning with a particular resource path. Where should this selection normally be configured?

A. In the event data only  
B. Inside the handler  
C. In the subscription's event-type and subject filters  
D. In an endpoint URL query string that the unfiltered subscription ignores

### Q29

An Event Grid push webhook returns HTTP 403 because its access configuration is wrong. What is the best response?

A. Repair endpoint access  
B. Increase maximum attempts  
C. Increase event TTL while preserving the endpoint's authorization mismatch and credentials  
D. Change the event's type filter while preserving the failing endpoint authentication path

### Q30

Which statement about a single Azure Function is correct?

A. It must have at least two triggers  
B. Every input binding is a separate trigger  
C. Output bindings initiate all executions  
D. It has exactly one trigger and may have input/output bindings

### Q31

A Python Function works locally but its cloud deployment cannot resolve a required connection setting. What should you check first?

A. Whether local.settings.json remains present on the developer's workstation  
B. Cloud app settings  
C. Whether host.json declares an extension bundle without defining the missing connection  
D. The requirements file alone

## Security and observability - questions 32-40

### Q32

A managed identity obtains a token but cannot read a Key Vault secret. It has a subscription-level management role. What is the most important additional check?

A. Management-plane Reader alone  
B. Token refresh alone  
C. Whether secret data access and the network path are permitted  
D. Whether a second management Reader assignment was made at the individual secret scope

### Q33

A database password is stored in Key Vault. What makes rotation correct?

A. Coordinate password rotation across the database, Key Vault, and consuming applications.  
B. Change only vault contents  
C. Restart the consumers while leaving their references pinned to the previous secret version  
D. Change the database password and retire the old credential before refreshing the consumers

### Q34

An application explicitly retrieves a particular Key Vault secret version. A new version is created, but the application keeps retrieving the old version. Why?

A. Key Vault versions are not real versions  
B. Managed identity always ignores the requested secret URI  
C. The old version can never be read after a new version exists  
D. A version-pinned request intentionally targets that version

### Q35

A Python application uses an App Configuration sentinel refresh policy. Related values were edited. What should happen next for the intended refresh pattern?

A. Update the sentinel before the related values, then retain the copied startup settings  
B. Update the sentinel last and invoke refresh checks  
C. Shorten refresh_interval alone  
D. Update a different label

### Q36

Which division of responsibility is most appropriate?

A. Plaintext secrets in App Configuration  
B. Version both inside images  
C. Key Vault for secrets; App Configuration for settings  
D. Use environment-specific images for every setting and keep rotated credentials in old layers

### Q37

What does a span represent in OpenTelemetry?

A. A unit of work within a trace, with contextual relationships and timing  
B. An ACR image repository  
C. A PostgreSQL connection limit  
D. The number of questions on the actual exam

### Q38

An API publishes work to a queue, but the consumer's spans form unrelated traces. What should you inspect?

A. The shared business operation ID without changing the consumer's independently created root span  
B. The shared exporter  
C. The log format  
D. Trace-context propagation and consumer context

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

Source links below open the relevant documentation directly. Objective labels group the assessed skills.

| Q | Answer | Objective | Explanation and distractor reasoning | Read |
|---|---|---|---|---|
| 1 | C | C1 | A digest identifies image content. A repository/tag can refer to changing content; a running IP is not an artifact identifier. | [C-ACR](https://learn.microsoft.com/en-us/azure/container-registry/) |
| 2 | B | C2 | A tracked base-image update can trigger an ACR task rebuild. Scaling, probes, and environment settings do not rebuild images. | [C-TASKS](https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-overview) |
| 3 | A | C1 | Pulling uses the host's configured pull identity and registry permissions. Developer push access, application database grants, and deployment management roles do not transfer to that operation. | [C-ACR](https://learn.microsoft.com/en-us/azure/container-registry/) |
| 4 | D | C3 | App settings supply environment-specific runtime configuration without rebuilding. A build argument or fixed startup value cannot provide this deployment-specific setting; a developer's local variable does not configure the hosted process. | [C-APP](https://learn.microsoft.com/en-us/azure/app-service/configure-custom-container) |
| 5 | C | C4 | Multiple active revisions support HTTP traffic splitting. Replica ratios are not a reliable substitute, and deleting the old version defeats immediate traffic rollback. | [C-REV](https://learn.microsoft.com/en-us/azure/container-apps/revisions) |
| 6 | D | C5 | A stopped worker needs an external activator such as a queue event rule. CPU limits cannot create CPU activity in zero replicas. | [C-SCALE](https://learn.microsoft.com/en-us/azure/container-apps/scale-app) |
| 7 | B | C5 | The failure is in the scaler's connection to its event source, before worker execution. Receiver, publisher, and image-pull identities serve distinct authorization paths. | [C-SCALE](https://learn.microsoft.com/en-us/azure/container-apps/scale-app) |
| 8 | A | C6, C7 | Service selectors determine which pods are backends. Ready pods with nonmatching labels do not become that Service's endpoints. | [C-SERVICE](https://kubernetes.io/docs/concepts/services-networking/service/) |
| 9 | C | C7 | Logs, including previous-container output, and events expose startup errors and restarts. Registry size and unrelated entity types do not explain this symptom. | [C-AKS](https://learn.microsoft.com/en-us/azure/aks/troubleshooting) |
| 10 | B | D1, D2 | A point read directly addresses the item with ID and partition key. Queries/scans add unnecessary work for this access pattern. | [D-COSMOS-PY](https://learn.microsoft.com/en-us/azure/cosmos-db/nosql/quickstart-python), [D-COST](https://learn.microsoft.com/en-us/azure/cosmos-db/optimize-cost-reads-writes) |
| 11 | C | D2 | Session consistency supplies the relevant session guarantees when context is preserved. Eventual/consistent-prefix are not substitutes, and HNSW is not a consistency level. | [D-CONSISTENCY](https://learn.microsoft.com/en-us/azure/cosmos-db/consistency-levels) |
| 12 | A | D2 | Indexing unused large properties can raise write cost. Narrow only paths not needed by queries; throughput increases do not fix unnecessary work. | [D-COST](https://learn.microsoft.com/en-us/azure/cosmos-db/optimize-cost-reads-writes) |
| 13 | D | D3 | The vector space, dimensions, policy, and stored data must agree. Arbitrary reshaping or silently ignoring incompatibility corrupts retrieval assumptions. | [D-COSMOS-VECTOR](https://learn.microsoft.com/en-us/azure/cosmos-db/vector-search) |
| 14 | B | D3 | Small, low-dimensional, exact unquantized search matches flat. QuantizedFlat introduces compression effects, DiskANN is approximate, and PostgreSQL indexes do not configure Cosmos. | [D-COSMOS-VECTOR](https://learn.microsoft.com/en-us/azure/cosmos-db/vector-search) |
| 15 | A | D4 | Leases coordinate processing ownership and checkpoint state. The remaining choices describe networking/artifacts, not change-feed coordination. | [D-FEED](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-processor) |
| 16 | C | D4 | The documented processor library supports .NET/Java; Python alternatives include pull model and Functions trigger. Pull-model checkpoint persistence is application-owned; polling item timestamps does not supply the same feed/lease contract. | [D-FEED](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-processor), [D-PULL](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-pull-model) |
| 17 | D | D5, D6 | The extension is enabled as vector in each target database after Azure prerequisites. The other statements are not the required SQL syntax. | [D-PGVECTOR](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgvector) |
| 18 | B | D9 | `<=>` is cosine distance; `<->` is L2 and `<#>` is negative inner product. Equality does not perform nearest-neighbor ranking. | [D-PGVECTOR](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgvector) |
| 19 | A | D6 | Typed keys/constraints support relational correctness; metadata and vector indexes address different access paths. A vector index alone, unindexed metadata, or unversioned model mixing leaves these needs unmet. | [D-PG-PATH](https://learn.microsoft.com/en-us/training/paths/develop-ai-solutions-azure-database-postgresql/) |
| 20 | D | D10 | Bounded reuse/pooling reduces setup churn and protects server capacity. Unbounded pool sizing, longer timeouts, and more replicas do not fix connection churn and may increase pressure. | [D-POOL](https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-pgbouncer) |
| 21 | C | D12 | RediSearch/module, tier, and clustering support are provisioning constraints. The checked documentation excludes Flash Optimized/OSSCluster for this capability and does not support adding the module later. | [D-REDIS-VECTOR](https://learn.microsoft.com/en-us/azure/redis/overview-vector-similarity) |
| 22 | B | I1 | A queue supports competing workers for one work stream. Separate topic subscriptions intentionally create independent copies instead. | [I-BUS-PY](https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-python-how-to-use-queues) |
| 23 | D | I1 | Each subscription provides an independent consumer stream. Two consumers on one queue compete rather than guaranteeing broadcast. | [I-BUS](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-transfers-locks-settlement) |
| 24 | C | I1 | Lock renewal protects active processing ownership. TTL determines message lifetime, not the current lock's lifetime. | [I-BUS](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-transfers-locks-settlement) |
| 25 | A | I1 | Complete acknowledges success. Abandon releases for redelivery, Defer sets aside, and Dead-letter isolates failed work. | [I-BUS](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-transfers-locks-settlement) |
| 26 | D | I1 | An uncertain settlement can lead to redelivery after the side effect. Service Bus does not automatically roll back an unrelated database commit. | [I-BUS](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-transfers-locks-settlement) |
| 27 | B | I1 | A permanent validation problem should be isolated with evidence. Completing hides lost work; unbounded replay repeats a known failure. | [I-BUS](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-transfers-locks-settlement) |
| 28 | C | I2 | Subscription filters select events before delivery. A filter-like payload or endpoint parameter is not subscription management, and handler-side filtering occurs after delivery. | [I-FILTER](https://learn.microsoft.com/en-us/azure/event-grid/event-filtering) |
| 29 | A | I2 | The checked push-webhook policy treats 403 as nonretryable. Fix access and inspect configured dead-letter/drop outcomes; longer TTL, more attempts, and a different event-type filter do not grant endpoint access. | [I-EVENT](https://learn.microsoft.com/en-us/azure/event-grid/delivery-and-retry) |
| 30 | D | I3 | One function has one trigger and optional bindings. Input/output bindings are not additional triggers merely because they access data. | [I-BINDINGS](https://learn.microsoft.com/en-us/azure/azure-functions/functions-triggers-bindings) |
| 31 | B | I4 | Local configuration is not automatically equivalent to deployed app settings. Verify setting names/values or identity-based connection configuration in Azure. | [I-FUNCTIONS](https://learn.microsoft.com/en-us/azure/azure-functions/functions-reference-python) |
| 32 | C | S1 | Token acquisition is authentication; secret access also needs data-plane authorization and network access. Management visibility alone does not establish either. | [F-IDENTITY](https://learn.microsoft.com/en-us/azure/developer/python/sdk/authentication/overview), [S-VAULT](https://learn.microsoft.com/en-us/azure/key-vault/secrets/quick-create-python) |
| 33 | A | S1 | Rotation must keep the backing credential, vault, and consumers consistent. Vault-only updates, restarting version-pinned clients, and retiring old credentials before refresh leave mismatches. | [S-ROTATE](https://learn.microsoft.com/en-us/azure/key-vault/secrets/tutorial-rotation) |
| 34 | D | S1 | Pinning a version is an explicit choice. A new version does not rewrite a previously selected version URI. | [S-VAULT](https://learn.microsoft.com/en-us/azure/key-vault/secrets/quick-create-python) |
| 35 | B | S2 | The sentinel is updated last and refresh checks must run. The interval is not a guarantee of automatic mutation of existing Python values. | [S-REFRESH](https://learn.microsoft.com/en-us/azure/azure-app-configuration/enable-dynamic-configuration-python) |
| 36 | C | S1, S2 | Separate secret management from centralized nonsecret configuration while allowing references. Plaintext configuration secrets and credentials embedded in retained image layers undermine that separation. | [S-VAULT](https://learn.microsoft.com/en-us/azure/key-vault/secrets/quick-create-python), [S-CONFIG](https://learn.microsoft.com/en-us/azure/azure-app-configuration/quickstart-python-provider) |
| 37 | A | S3 | A span represents work inside a trace. Repository identity, connection limits, and exam structure are unrelated concepts. | [S-OTEL](https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-enable?tabs=python) |
| 38 | D | S3 | Distributed parentage needs correct carrier propagation and context use. Shared business IDs, exporters, and log formats do not link independently created root spans. | [S-OTEL-PY](https://learn.microsoft.com/en-us/python/api/overview/azure/monitor-opentelemetry-readme?view=azure-python) |
| 39 | B | S4 | `summarize percentile(...) by ...` is valid KQL aggregation for the stated schema. A uses SQL; C/D do not calculate the required percentile. | [S-KQL](https://learn.microsoft.com/en-us/kusto/query/tutorials/learn-common-operators), [S-SCHEMA](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/apprequests) |
| 40 | C | S4 | ItemCount represents the number of source items a sampled row stands for. Browser/URL fields and image metadata are not sampling weights. | [S-SCHEMA](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/apprequests) |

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
