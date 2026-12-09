# Official reference library

[Start page](README.md) | [Plan](01-topic-based-plan.md) | [Guide](02-study-guide.md)

Research date: **9 December 2026**. The official exam blueprint is the scope authority. Product documentation explains implementation; a product feature's existence does not prove that Microsoft tests it.

**Reading depth:** Essential = read and reproduce the relevant example; Deep dive = investigate design/troubleshooting details after the essential material. Follow the links from each article to its current SDK prerequisites and supported feature versions.

## Exam and structured learning

| Code | Source | Use |
|---|---|---|
| E-BLUEPRINT | [AI-200 study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-200) | Essential: official objective list, weights, passing-score reference |
| E-CERT | [Azure AI Cloud Developer Associate](https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-cloud-developer-associate/) | Essential: exam duration, credential details, current scheduling information |
| E-COURSE | [AI-200T00: Develop AI cloud solutions on Azure](https://learn.microsoft.com/en-us/training/courses/ai-200t00) | Essential: official course/self-directed learning entry point |
| E-PRACTICE | [Official practice assessment](https://aka.ms/AI200-PA) | Final calibration; AI Skills Navigator sign-in may be required |
| E-SANDBOX | [Exam interface sandbox](https://aka.ms/examdemo) | Learn navigation/question interactions; not subject-matter preparation |
| E-VIDEO | [Official AI-200 exam-prep videos](https://aka.ms/AI200-ExamPrep) | Supplementary; recheck against current blueprint |

The official course organizes learning around container hosting, Container Apps, AKS, Cosmos DB, PostgreSQL, Managed Redis, backend integration, secrets/configuration, and observability. Open its current syllabus or follow the certification's preparation links rather than relying on a legacy course's branding.

## Developer foundations and identity

| Code | Source | Read for |
|---|---|---|
| F-IDENTITY | [Python SDK authentication overview](https://learn.microsoft.com/en-us/azure/developer/python/sdk/authentication/overview) | Essential: developer credentials versus deployed managed identities; token credentials |
| F-PYTHON | [Python tutorial](https://docs.python.org/3/tutorial/) | Optional broader language reference; the guide's P1-P16 teach the required Python/API foundation in place |
| F-DOCKER | [Docker getting started](https://docs.docker.com/get-started/) | Gap filling: images, containers, ports, Dockerfiles |

**Python/API foundation:** external reading is optional. The guide contains the explanations, local request/response diagram, complete runnable files, expected outputs, troubleshooting tasks, and worked solutions. Use F-PYTHON for broader language exploration and F-IDENTITY for additional/current credential-chain detail, not to fill an unexplained checklist.

## Containers

| Code | Source | Read for |
|---|---|---|
| C-ACR | [Azure Container Registry documentation](https://learn.microsoft.com/en-us/azure/container-registry/) | Essential: repositories, tags, digests, image lifecycle, permissions |
| C-TASKS | [ACR Tasks overview](https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-overview) | Essential: quick tasks, source/base-image/schedule triggers, multi-step build/test/push |
| C-TASK-YAML | [ACR Tasks YAML reference](https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-reference-yaml) | Essential: build/cmd/push, step IDs and dependencies; W1 |
| C-ACR-AUTH | [ACR repository RBAC/ABAC permissions](https://learn.microsoft.com/en-us/azure/container-registry/container-registry-rbac-abac-repository-permissions) | Essential: repository roles versus legacy AcrPull/AcrPush and catalog listing |
| C-APP | [Configure a custom container in App Service](https://learn.microsoft.com/en-us/azure/app-service/configure-custom-container) | Essential: registry authentication, app settings, ports, startup, persistent storage; distinguish classic and sidecar configuration |
| C-REV | [Container Apps revisions](https://learn.microsoft.com/en-us/azure/container-apps/revisions) | Essential: immutable revisions, revision/application scope, active modes, traffic splits |
| C-SCALE | [Container Apps scaling](https://learn.microsoft.com/en-us/azure/container-apps/scale-app) | Essential: KEDA rules, auth, min/max replicas, scale-to-zero conditions |
| C-ACA-CLI | [Container Apps CLI](https://learn.microsoft.com/en-us/cli/azure/containerapp?view=azure-cli-latest) | Exact create/update flags, registry identity and scale-rule identity; L4 |
| C-ACA-SECRETS | [Container Apps secrets](https://learn.microsoft.com/en-us/azure/container-apps/manage-secrets) | Key Vault reference/identity syntax and environment secret references |
| C-TROUBLE | [Troubleshooting Container Apps](https://learn.microsoft.com/en-us/azure/container-apps/troubleshooting) | Deep dive: logs, probes, ingress, ports, DNS, authentication |
| C-AKS | [AKS troubleshooting documentation](https://learn.microsoft.com/en-us/azure/aks/troubleshooting) | Essential diagnostic index; follow scenario-specific articles |
| C-MANIFEST | [Kubernetes Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/) | Essential: desired state, selectors, pod templates, rollouts |
| C-SERVICE | [Kubernetes Service](https://kubernetes.io/docs/concepts/services-networking/service/) | Essential: selectors, endpoints, service port versus target port |

## AI data services

| Code | Source | Read for |
|---|---|---|
| D-COSMOS-PY | [Cosmos DB for NoSQL Python quickstart](https://learn.microsoft.com/en-us/azure/cosmos-db/nosql/quickstart-python) | Essential: client/database/container hierarchy, SDK CRUD and querying |
| D-COSMOS-API | [Cosmos ContainerProxy Python API](https://learn.microsoft.com/en-us/python/api/azure-cosmos/azure.cosmos.containerproxy?view=azure-python) | Essential: exact method arguments, vector queries and response_hook; W3 |
| D-COSMOS-METRICS | [Cosmos Python query metrics](https://learn.microsoft.com/en-us/azure/cosmos-db/query-metrics-performance-python) | Essential: query execution, diagnostics and measured request charge |
| D-COST | [Optimize Cosmos DB request cost](https://learn.microsoft.com/en-us/azure/cosmos-db/optimize-cost-reads-writes) | Essential: point reads, query costs, indexing, consistency tradeoffs |
| D-CONSISTENCY | [Cosmos DB consistency levels](https://learn.microsoft.com/en-us/azure/cosmos-db/consistency-levels) | Essential: five levels; session guarantees, latency/availability tradeoffs |
| D-COSMOS-VECTOR | [Cosmos DB integrated vector store](https://learn.microsoft.com/en-us/azure/cosmos-db/vector-search) | Essential: vector policy, vector index, `VectorDistance`, dimensions, exact/approximate search |
| D-FEED | [Cosmos DB change feed processor](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-processor) | Essential: monitored container, leases, delegates, at-least-once delivery, SDK support table |
| D-PULL | [Cosmos DB change feed pull model](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-pull-model) | Deep dive: Python alternative, continuation/checkpoint ownership |
| D-PG-PATH | [Develop AI solutions with Azure Database for PostgreSQL](https://learn.microsoft.com/en-us/training/paths/develop-ai-solutions-azure-database-postgresql/) | Essential structured path: Python integration, schema, vector search, resource sizing, pooling |
| D-PGVECTOR | [Use pgvector on Azure PostgreSQL](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgvector) | Essential: allowlisting `vector`, SQL types, operators, similarity retrieval |
| D-PG-TUNE | [Optimize pgvector performance](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector) | Deep dive: EXPLAIN, HNSW/IVFFlat, candidate tuning, resource tradeoffs |
| D-PG-UPSTREAM | [pgvector upstream reference](https://github.com/pgvector/pgvector) | Deep dive: operator classes, version-sensitive index limits, filtering and iterative scans |
| D-PG-DISKANN | [Use pg_diskann on Azure PostgreSQL](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgdiskann) | Azure-specific extension prerequisites, DiskANN build/query tuning, iterative ordering and Preview quantization |
| D-PG-CLI | [PostgreSQL Flexible Server CLI](https://learn.microsoft.com/en-us/cli/azure/postgres/flexible-server?view=azure-cli-latest) | Server/SKU inspection, compute/storage update commands and operational constraints |
| D-POOL | [Built-in PgBouncer](https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-pgbouncer) | Essential: connection reuse, transaction pooling, tier support, configuration |
| D-POOL-COMPAT | [PgBouncer pooling modes and SQL feature compatibility](https://www.pgbouncer.org/features.html) | Verification: session state, temporary tables, advisory locks, and version/configuration-dependent prepared-statement support |
| D-PSYCOPG | [Psycopg 3 connection pools](https://www.psycopg.org/psycopg3/docs/advanced/pool.html) | Essential: configure callbacks, transaction state, acquisition timeout, connection contexts |
| D-REDIS-PY | [Azure Managed Redis Python quickstart](https://learn.microsoft.com/en-us/azure/redis/python-get-started) | Essential: `redis-py`, TLS, endpoint/port, Entra credential provider, user authorization |
| D-REDIS-TTL | [Redis TTL command](https://redis.io/docs/latest/commands/ttl/) | Essential: remaining expiry, -1 versus -2 |
| D-REDIS-SET | [Redis SET command](https://redis.io/docs/latest/commands/set/) | Essential: expiry replacement/preservation and conditional writes; check supported server options |
| D-REDIS-VECTOR | [Managed Redis vector similarity overview](https://learn.microsoft.com/en-us/azure/redis/overview-vector-similarity) | Essential: RediSearch provisioning, supported tiers/clustering, FLAT/HNSW, metadata |
| D-REDIS-MEMORY | [Build agent memory with Managed Redis](https://learn.microsoft.com/en-us/azure/redis/tutorial-agent-memory) | Deep dive: Python vector schema, binary vectors, filtered KNN |

Do not confuse Azure Cosmos DB for NoSQL with other Cosmos-branded APIs or PostgreSQL services. Their client libraries, vector syntax, and supported capabilities are not interchangeable. Likewise, use the **Managed Redis** article rather than assuming old Azure Cache for Redis tier/port/module guidance still applies.

## Integration and Functions

| Code | Source | Read for |
|---|---|---|
| I-BUS | [Service Bus transfers, locks, and settlement](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-transfers-locks-settlement) | Essential: PeekLock, receive-and-delete, complete/abandon/dead-letter, lock loss |
| I-BUS-PY | [Service Bus Python queues quickstart](https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-python-how-to-use-queues) | Essential: send/receive, SDK setup, identity |
| I-BUS-SDK | [Service Bus Python SDK reference](https://learn.microsoft.com/en-us/python/api/overview/azure/servicebus-readme?view=azure-python) | Essential: lock renewer, receive/settle, sessions, DLQ subqueue; W6 |
| I-BUS-FILTER | [Service Bus topic filters](https://learn.microsoft.com/en-us/azure/service-bus-messaging/topic-filters) | Essential: properties versus body, correlation/SQL rules and default rule |
| I-BUS-SESSIONS | [Service Bus message sessions](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-sessions) | Essential: ordered related streams, session ownership and state |
| I-EVENT | [Event Grid delivery and retry](https://learn.microsoft.com/en-us/azure/event-grid/delivery-and-retry) | Essential: at-least-once, no ordering guarantee, retryable/nonretryable failures, TTL, dead-lettering |
| I-FILTER | [Event Grid filtering](https://learn.microsoft.com/en-us/azure/event-grid/event-filtering) | Essential: event type, subject prefix/suffix, advanced filtering |
| I-EVENT-PY | [Event Grid Python SDK](https://learn.microsoft.com/en-us/python/api/overview/azure/eventgrid-readme?view=azure-python) | Essential: custom event publishing and event schemas |
| I-VALIDATE | [CloudEvents webhook validation](https://learn.microsoft.com/en-us/azure/event-grid/end-point-validation-cloud-events-schema) | Essential: OPTIONS handshake versus event delivery |
| I-VALIDATE-CLASSIC | [Event Grid schema webhook validation](https://learn.microsoft.com/en-us/azure/event-grid/end-point-validation-event-grid-events-schema) | Essential: subscription validation event and validationCode response |
| I-FUNCTIONS | [Azure Functions Python developer guide](https://learn.microsoft.com/en-us/azure/azure-functions/functions-reference-python) | Essential: v2 decorators, project layout, packages, configuration, local run/deployment |
| I-BINDINGS | [Functions triggers and bindings](https://learn.microsoft.com/en-us/azure/azure-functions/functions-triggers-bindings) | Essential: exactly one trigger, optional input/output bindings, binding configuration |
| I-FUNC-OUTPUT | [Functions Service Bus output binding](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-service-bus-output) | Essential: Python decorator, Out[str], connection settings and identity |
| I-FUNC-FEED | [Functions Cosmos DB trigger](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-cosmosdb-v2-trigger) | Essential: Python trigger, monitored/lease containers, connection prefix |
| I-RETRIES | [Functions error handling and retries](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-error-pages) | Essential: trigger-specific retry ownership, exhaustion, output-binding error boundary |
| I-FUNC-DEPLOY | [Create a Python Function using Azure CLI](https://learn.microsoft.com/en-us/azure/azure-functions/how-to-create-function-azure-cli?pivots=programming-language-python) | Flex Consumption provisioning, host/deployment-storage UAMI, app settings and publication |
| I-FUNC-CONNECTIONS | [Functions connections](https://learn.microsoft.com/en-us/azure/azure-functions/manage-connections) | Separate host, binding and SDK connections; identity-based settings and storage permissions |
| I-JOURNAL | [Blob Storage Python upload](https://learn.microsoft.com/en-us/azure/storage/blobs/storage-blob-upload-python) | Durable pending batches, identity/data roles, explicit overwrite and recovery lifecycle; W12 |

Event Grid's linked delivery article concerns the documented push-delivery subscription behavior. Do not generalize its exact limits or payload details to every Event Grid namespace, MQTT, or pull-delivery feature.

## Security and observability

| Code | Source | Read for |
|---|---|---|
| S-VAULT | [Key Vault secrets Python quickstart](https://learn.microsoft.com/en-us/azure/key-vault/secrets/quick-create-python) | Essential: `SecretClient`, identity, RBAC, versioned secrets |
| S-ROTATE | [Secret rotation tutorial](https://learn.microsoft.com/en-us/azure/key-vault/secrets/tutorial-rotation) | Deep dive: coordinated rotation of the backing credential and stored secret |
| S-KV-REF | [App Service Key Vault references](https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references) | Essential: versionless resolution, cache/refresh, identity; do not generalize to all clients |
| S-CONFIG | [App Configuration Python provider](https://learn.microsoft.com/en-us/azure/azure-app-configuration/quickstart-python-provider) | Essential: provider, key-values, selectors/labels, identity |
| S-REFRESH | [Dynamic configuration in Python](https://learn.microsoft.com/en-us/azure/azure-app-configuration/enable-dynamic-configuration-python) | Essential: sentinel, refresh interval, explicit refresh checks |
| S-OTEL | [Enable OpenTelemetry in Application Insights](https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-enable?tabs=python) | Essential: current distro choices, instrumentation/export setup |
| S-OTEL-PY | [Azure Monitor OpenTelemetry Python package](https://learn.microsoft.com/en-us/python/api/overview/azure/monitor-opentelemetry-readme?view=azure-python) | Deep dive: supported `configure_azure_monitor` path, instrumentation and configuration |
| S-PROPAGATION | [OpenTelemetry Python propagation](https://opentelemetry.io/docs/languages/python/propagation/) | Essential: inject/extract and cross-process parentage; W10 |
| S-KQL | [Common KQL operators tutorial](https://learn.microsoft.com/en-us/kusto/query/tutorials/learn-common-operators) | Essential: where, project, extend, summarize, sort, join |
| S-SCHEMA | [AppRequests table schema](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/apprequests) | Essential: workspace column names, DurationMs, OperationId, ItemCount, Success |
| S-APPMETRICS | [AppMetrics table schema](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/appmetrics) | Essential: Sum/ItemCount and weighted application metric means |
| S-AZUREMETRICS | [AzureMetrics table schema](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/azuremetrics) | Essential: supported exported platform metrics, Total/Average/Count |

## Research caveats that affect studying

1. The AI-200 study guide's general resource table still links to AZ-204 training and some older service names. Its **skills-measured bullets**, current certification page, and AI-200 course are more useful scope anchors than that generic table.
2. Service documentation can change independently of the exam. For example, current Cosmos documentation describes vector search as enabled by default; older tutorials may ask you to enable an account capability first. Follow the live prerequisites for your account.
3. Current OpenTelemetry documentation discusses a newer Microsoft distro as well as the existing Azure Monitor distro. The guide uses the documented Azure Monitor Python package for an illustrative snippet, not a claim that it is the only supported or newest option.
4. Vector dimensional limits, index availability, extension versions, Redis modules, and supported SKUs are version-sensitive. Verify them before deploying. Understand the underlying decisions instead of memorizing an old limit from a blog.
5. The certification page states 120 minutes on the research date. Question count, labs, and exact item formats are not promised here. Microsoft's 700 passing score is scaled.

The explanations and practice questions here are newly written summaries and exercises. Linked documentation remains the authority for product behavior.
