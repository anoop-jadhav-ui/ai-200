# Official reference library

[Start page](README.md) | [Plan](01-topic-based-plan.md) | [Guide](02-study-guide.md)

Research date: **9 December 2026**. The official exam blueprint is the scope authority. Product documentation explains implementation; a product feature's existence does not prove that Microsoft tests it.

**Start with the guide:** use the lessons and worked examples to learn each topic. This library helps you check current setup instructions or explore a topic further; it is not a list of extra articles you must finish to understand the lessons.

**What appears in a lesson:** its Microsoft Learn teaching is the primary reading, shown inline in the HTML page. Our additional explanations and original examples are labeled separately in a collapsed section below. The source manifests under `assets/source-lessons/` identify the units chosen page by page; they do not mean every article in this library has been reproduced.

**Reading depth:** Essential = the main reference for checking a lesson's explanation or example. Read the relevant part when you need it, rather than the whole documentation site. If you run an example, check its current prerequisites first. Deep dive = optional design or troubleshooting detail after the lesson. Verification = check whether a feature works with your chosen version and settings before using it. Other rows describe a specific lookup or optional activity; they do not add a required course.

**Finding a reference:** codes such as `C-ACR` are short lookup labels used in the guide, not commands or items to memorize. The first letter groups them: E = exam, F = foundations, C = containers, D = data, I = integration, and S = security/observability. W labels, such as W3, point to the worked implementation examples article; L labels, such as L4, point to the lab workbook. Both are available from the Start page. Use the code to find a row, then the **Use** or **Read for** column to decide which part of the linked article you need. A software development kit (SDK) is the library your code uses to call a service; check the linked article's prerequisites and supported versions when setting one up.

## Exam and structured learning

The [local official reading companion](assets/official-learn/index.html) contains the course's 28 modules and 228 units, plus the 28 linked lab instruction pages and 27 starter ZIPs. Text and code are attributed to Microsoft and kept separate from our own teaching. Its [source inventory](assets/official-learn/inventory.json) records unit URLs, source revisions, code hashes, asset sources, and the original list of 65 Microsoft Learn references. That list is not an offline-mirror completeness claim: the lesson manifests identify which relevant reference sections are also included inline. Course units, selected documentation sections, and our additional teaching remain separately identified.

The [latest content review](10-review-findings.md#content-diagrams-and-highlights-review-15-december-2026) records the 65-reference comparison, repaired gaps, and remaining limits. Relevant gaps from 23 references now have additional licensed primary readings; broad indexes, command catalogs, a plan-specific deployment walkthrough, and an optional tutorial remain lookup links rather than full local copies.

| Official path | Local course chapters |
|---|---|
| Container hosting | [ACR, App Service, and App Service sidecars](assets/official-learn/index.html#implement-container-app-hosting-azure) |
| Container Apps | [Deploy, manage, scale, and dynamic sessions](assets/official-learn/index.html#deploy-manage-apps-azure-container-apps) |
| AKS | [Deploy, configure, and monitor applications](assets/official-learn/index.html#deploy-monitor-apps-azure-kubernetes-service) |
| Cosmos DB | [Build/query, vector search, and query performance](assets/official-learn/index.html#develop-ai-solutions-azure-cosmos-db) |
| PostgreSQL | [Build/query, vector search, and vector optimization](assets/official-learn/index.html#develop-ai-solutions-azure-database-postgresql) |
| Managed Redis | [Data operations, event messaging, and vector storage](assets/official-learn/index.html#enhance-ai-solutions-azure-managed-redis) |
| Backend integration | [Service Bus, Event Grid, Functions, Durable Functions, and Web PubSub](assets/official-learn/index.html#integrate-backend-services-ai-solutions) |
| Secrets/configuration | [Key Vault and App Configuration](assets/official-learn/index.html#manage-app-secrets-configuration) |
| Observability | [OpenTelemetry and telemetry analysis](assets/official-learn/index.html#observe-troubleshoot-apps) |

These are course groupings, not new exam domains. Embedded videos, account/progress features, and recursively linked documentation are not included. Training documentation is licensed under CC BY 4.0, training code under MIT, and the lab repository under MIT; the companion retains the license files and notices. This does not establish a reuse license for every other page or image on Microsoft Learn.

| Code | Source | Use |
|---|---|---|
| E-BLUEPRINT | [AI-200 study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-200) | Essential: check which skills are assessed, their relative weights, and the passing-score information |
| E-CERT | [Azure AI Cloud Developer Associate](https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-cloud-developer-associate/) | Essential: check exam length, what the credential covers, and how to schedule the exam |
| E-COURSE | [AI-200T00: Develop AI cloud solutions on Azure](https://learn.microsoft.com/en-us/training/courses/ai-200t00) | Essential: find the official course and self-directed learning options; use the current syllabus to compare topics |
| E-PRACTICE | [Official practice assessment](https://aka.ms/AI200-PA) | After studying, use the questions to identify topics to revisit, not as proof of readiness; AI Skills Navigator sign-in may be required |
| E-SANDBOX | [Exam interface sandbox](https://aka.ms/examdemo) | Try the exam screen's navigation and question controls; this does not teach the exam topics |
| E-VIDEO | [Official AI-200 exam-prep videos](https://aka.ms/AI200-ExamPrep) | Supplementary: use for another explanation, and compare the topics with the current blueprint |

The official course organizes learning around container hosting, Container Apps, Azure Kubernetes Service (AKS), Cosmos DB, PostgreSQL, Managed Redis, backend integration (connecting the services behind an app), secrets/configuration, and observability (using logs, metrics, and traces to understand an app). To compare its coverage with your study plan, open the current syllabus or the certification's preparation links. Do not choose an older course just because its name looks similar.

## Developer foundations and identity

| Code | Source | Read for |
|---|---|---|
| F-IDENTITY | [Python SDK authentication overview](https://learn.microsoft.com/en-us/azure/developer/python/sdk/authentication/overview) | Essential: compare signing in as a developer with using an app's managed identity in Azure; check how credentials obtain access tokens |
| F-RELATIONAL | [Explore fundamental relational data concepts](https://learn.microsoft.com/en-us/training/modules/explore-relational-data-offerings/) | Essential reference for the relational prerequisite: tables, primary/foreign keys, SQL, and database objects; its SQL examples are not all SQLite/PostgreSQL syntax |
| F-CONTAINERS | [Microsoft container concepts](https://learn.microsoft.com/en-us/virtualization/windowscontainers/about/) | Reference for images, isolated execution, and persistent storage; the page focuses on Windows, so use the later service-specific Linux instructions for our labs |
| F-PYTHON | [Python tutorial](https://docs.python.org/3/tutorial/) | Optional broader language reference: look up Python features you want to explore beyond the foundation taught in P1-P16 |
| F-DOCKER | [Docker getting started](https://docs.docker.com/get-started/) | Gap filling for prior Docker experience, if wanted: revisit images (packaged apps), running containers, network ports, and Dockerfile build instructions; the guide remains the starting point |

**Python/API foundation:** external reading is optional. P1-P16 in the guide teach the Python and application programming interface (API) foundation with a local request/response diagram, complete runnable files, expected outputs, troubleshooting tasks, and worked solutions. Use F-PYTHON to explore more of the language. Use F-IDENTITY to check current credential-chain behavior—the order in which the authentication library tries available sign-in methods—not to supply missing lesson explanations.

## Containers

| Code | Source | Read for |
|---|---|---|
| C-ACR | [Azure Container Registry documentation](https://learn.microsoft.com/en-us/azure/container-registry/) | Essential: check how images are stored in repositories, named with tags, identified by digests (content-based identifiers), updated, and protected by permissions |
| C-TASKS | [ACR Tasks overview](https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-overview) | Essential: compare one-off builds with builds started by source changes, base-image changes, or a schedule; follow build, test, and push steps |
| C-TASK-YAML | [ACR Tasks YAML reference](https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-reference-yaml) | Essential: look up build/cmd/push task-file syntax and how named steps wait for other steps; use alongside W1 |
| C-ACR-AUTH | [ACR repository RBAC/ABAC permissions](https://learn.microsoft.com/en-us/azure/container-registry/container-registry-rbac-abac-repository-permissions) | Essential: check role-based access (RBAC) and attribute-based conditions (ABAC); compare repository roles with legacy AcrPull/AcrPush and check permission to list repositories |
| C-APP | [Configure a custom container in App Service](https://learn.microsoft.com/en-us/azure/app-service/configure-custom-container) | Essential: check image-pull sign-in, app settings, ports, startup, and storage that survives restarts; choose instructions for your classic or sidecar configuration rather than mixing them |
| C-SIDECAR | [Configure App Service sidecars](https://learn.microsoft.com/en-us/azure/app-service/configure-sidecar) | Essential distinction: sitecontainers settings, main-container routing, shared localhost, the default /home volume, and additional non-persistent shared volumes differ from classic custom-container settings |
| C-REV | [Container Apps revisions](https://learn.microsoft.com/en-us/azure/container-apps/revisions) | Essential: review revisions (unchangeable app-version snapshots), settings that apply to one revision or the whole app, which revisions stay active, and how traffic is shared |
| C-SCALE | [Container Apps scaling](https://learn.microsoft.com/en-us/azure/container-apps/scale-app) | Essential: check KEDA event-driven scaling rules, their sign-in settings, minimum/maximum running copies (replicas), and when zero copies are allowed |
| C-ACA-CLI | [Container Apps CLI](https://learn.microsoft.com/en-us/cli/azure/containerapp?view=azure-cli-latest) | During L4, look up exact command-line options for create/update, the identity that pulls images, and the identity a scaling rule uses |
| C-ACA-SECRETS | [Container Apps secrets](https://learn.microsoft.com/en-us/azure/container-apps/manage-secrets) | When configuring secrets, check how to reference Key Vault, choose the identity allowed to read it, and refer to secrets from environment variables |
| C-TROUBLE | [Troubleshooting Container Apps](https://learn.microsoft.com/en-us/azure/container-apps/troubleshooting) | Deep dive: choose the article matching your symptom—logs, health checks (probes), incoming traffic (ingress), ports, name resolution (DNS), or sign-in |
| C-AKS | [AKS troubleshooting documentation](https://learn.microsoft.com/en-us/azure/aks/troubleshooting) | Essential diagnostic index: start with your observed symptom and open the matching article; do not read the entire index in order |
| C-MANIFEST | [Kubernetes Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/) | Essential: review how Kubernetes maintains the requested app state, matches Pods (units running one or more containers) using selectors, creates them from templates, and rolls out updates |
| C-SERVICE | [Kubernetes Service](https://kubernetes.io/docs/concepts/services-networking/service/) | Essential: review how a Service selects Pods and routes to their endpoints; distinguish the Service's listening port from the target port on a Pod |

## AI data services

| Code | Source | Read for |
|---|---|---|
| D-COSMOS-PY | [Cosmos DB for NoSQL Python quickstart](https://learn.microsoft.com/en-us/azure/cosmos-db/nosql/quickstart-python) | Essential: follow the client → database → container structure and look up how Python creates, reads, updates, deletes, and queries items |
| D-COSMOS-API | [Cosmos ContainerProxy Python API](https://learn.microsoft.com/en-us/python/api/azure-cosmos/azure.cosmos.containerproxy?view=azure-python) | Essential: use alongside W3 to check exact method arguments, vector queries, and response_hook (a callback for inspecting response information) |
| D-COSMOS-METRICS | [Cosmos Python query metrics](https://learn.microsoft.com/en-us/azure/cosmos-db/query-metrics-performance-python) | Essential: check how to inspect query execution and diagnostics, including the measured request charge—the database work charged for a request |
| D-COST | [Optimize Cosmos DB request cost](https://learn.microsoft.com/en-us/azure/cosmos-db/optimize-cost-reads-writes) | Essential: compare a direct item lookup (point read) with a query; review how indexes and consistency choices affect request cost |
| D-CONSISTENCY | [Cosmos DB consistency levels](https://learn.microsoft.com/en-us/azure/cosmos-db/consistency-levels) | Essential: compare the five choices for how up to date a read must be, including session guarantees and tradeoffs in response time and availability |
| D-CONSISTENCY-CONFIG | [Manage Cosmos DB consistency levels](https://learn.microsoft.com/en-us/azure/cosmos-db/how-to-manage-consistency) | Verification: distinguish the traditional weaker-read override from Preview ReadConsistencyStrategy for supported .NET/Java SDKs in Direct mode; do not assume the Preview API exists in Python |
| D-COSMOS-VECTOR | [Cosmos DB integrated vector store](https://learn.microsoft.com/en-us/azure/cosmos-db/vector-search) | Essential: check vector settings, indexes, and `VectorDistance`; review dimensions (numbers per vector) and exact versus approximate similarity search |
| D-FEED | [Cosmos DB change feed processor](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-processor) | Essential: review the container being watched, leases that track progress/ownership, and handler functions (delegates); check at-least-once delivery (duplicates are possible) and the SDK support table before choosing an implementation |
| D-PULL | [Cosmos DB change feed pull model](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-pull-model) | Deep dive: examine the Python alternative and who saves continuation tokens/checkpoints—the position from which reading resumes |
| D-PG-PATH | [Develop AI solutions with Azure Database for PostgreSQL](https://learn.microsoft.com/en-us/training/paths/develop-ai-solutions-azure-database-postgresql/) | Essential structured path: choose the module matching your lesson—Python access, table structure (schema), vector search, server sizing, or connection reuse (pooling) |
| D-PGVECTOR | [Use pgvector on Azure PostgreSQL](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgvector) | Essential: check how to allow the `vector` extension, store vectors with SQL types, and use operators to retrieve similar items |
| D-PG-TUNE | [Optimize pgvector performance](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector) | Deep dive: inspect a query plan with EXPLAIN; compare HNSW/IVFFlat vector indexes and how search-candidate settings trade result quality against time and resources |
| D-PG-UPSTREAM | [pgvector upstream reference](https://github.com/pgvector/pgvector) | Deep dive: check the project's own reference for index/operator matching (operator classes), version-specific limits, filters, and iterative scans that search further for matches |
| D-PG-DISKANN | [Use pg_diskann on Azure PostgreSQL](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgdiskann) | If exploring this Azure extension, check prerequisites and DiskANN vector-index build/search settings; look up iterative result ordering and the Preview qualification for quantization (a more compact vector representation) |
| D-PG-CLI | [PostgreSQL Flexible Server CLI](https://learn.microsoft.com/en-us/cli/azure/postgres/flexible-server?view=azure-cli-latest) | When changing a server, look up commands to inspect its service tier/size (SKU), update compute/storage, and check restrictions before applying changes |
| D-POOL | [Built-in PgBouncer](https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-pgbouncer) | Essential: review connection reuse and transaction pooling (borrowing a server connection for a transaction); check supported tiers and setup settings |
| D-POOL-COMPAT | [PgBouncer pooling modes and SQL feature compatibility](https://www.pgbouncer.org/features.html) | Verification: before choosing a pooling mode, check whether it supports your connection's session state, temporary tables, advisory locks (app-requested coordination locks), and prepared statements (SQL prepared for reuse); support depends on version and configuration |
| D-PSYCOPG | [Psycopg 3 connection pools](https://www.psycopg.org/psycopg3/docs/advanced/pool.html) | Essential: look up connection-setup callbacks, transaction state, how long code waits to borrow a connection, and connection contexts that manage borrowing/returning |
| D-REDIS-PY | [Azure Managed Redis Python quickstart](https://learn.microsoft.com/en-us/azure/redis/python-get-started) | Essential: check setup for the `redis-py` client, encrypted connections (TLS), server address/port, Entra token credentials, and the user's access permissions |
| D-REDIS-TTL | [Redis TTL command](https://redis.io/docs/latest/commands/ttl/) | Essential: look up time to live (TTL), meaning time remaining before a key expires; distinguish the -1 and -2 results |
| D-REDIS-SET | [Redis SET command](https://redis.io/docs/latest/commands/set/) | Essential: check when SET replaces or keeps an expiry and how to write only when a condition is met; verify options against your server |
| D-REDIS-VECTOR | [Managed Redis vector similarity overview](https://learn.microsoft.com/en-us/azure/redis/overview-vector-similarity) | Essential: check RediSearch search-feature setup, supported tiers and clustering (data spread across nodes); compare FLAT/HNSW vector indexes and metadata fields used for filtering |
| D-REDIS-MEMORY | [Build agent memory with Managed Redis](https://learn.microsoft.com/en-us/azure/redis/tutorial-agent-memory) | Deep dive: follow the Python vector-field layout, binary vector representation, and filtered KNN (finding the nearest matching vectors) |

**Choose the matching service first:** Azure Cosmos DB for NoSQL, other Cosmos-branded APIs, and PostgreSQL services do not share interchangeable client libraries, vector-query syntax, or feature support. Check the service named in your lesson before copying setup instructions. For **Managed Redis**, use its linked article to check tiers, ports, and modules (added server features); do not assume older Azure Cache for Redis instructions apply.

## Integration and Functions

| Code | Source | Read for |
|---|---|---|
| I-BUS | [Service Bus transfers, locks, and settlement](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-transfers-locks-settlement) | Essential: compare reserving a message while processing it (PeekLock) with receive-and-delete; review complete/abandon/dead-letter decisions (settlement) and what happens if the lock is lost |
| I-BUS-PY | [Service Bus Python queues quickstart](https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-python-how-to-use-queues) | Essential: check Python library setup and sign-in, then follow how code sends and receives queue messages |
| I-BUS-SDK | [Service Bus Python SDK reference](https://learn.microsoft.com/en-us/python/api/overview/azure/servicebus-readme?view=azure-python) | Essential: use alongside W6 to look up lock renewal, receiving/settling messages, related-message sessions, and access to the dead-letter queue (DLQ) |
| I-BUS-FILTER | [Service Bus topic filters](https://learn.microsoft.com/en-us/azure/service-bus-messaging/topic-filters) | Essential: review message properties versus body content; compare correlation rules that match properties with SQL-style conditions, and check the default rule |
| I-BUS-SESSIONS | [Service Bus message sessions](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-sessions) | Essential: review how related messages are processed in order, which receiver owns a session, and what session state records |
| I-EVENT | [Event Grid delivery and retry](https://learn.microsoft.com/en-us/azure/event-grid/delivery-and-retry) | Essential: review possible duplicate delivery (at least once), lack of ordering guarantees, which failures are retried, event lifetime (TTL), and storage of undelivered events (dead-lettering) |
| I-FILTER | [Event Grid filtering](https://learn.microsoft.com/en-us/azure/event-grid/event-filtering) | Essential: check how to select events by type, by the start/end of their subject text, or by more detailed field conditions |
| I-EVENT-PY | [Event Grid Python SDK](https://learn.microsoft.com/en-us/python/api/overview/azure/eventgrid-readme?view=azure-python) | Essential: look up how Python publishes custom events and which event field layout (schema) to use |
| I-VALIDATE | [CloudEvents webhook validation](https://learn.microsoft.com/en-us/azure/event-grid/end-point-validation-cloud-events-schema) | Essential: for a CloudEvents HTTP receiver (webhook), check the OPTIONS validation exchange separately from receiving actual events |
| I-VALIDATE-CLASSIC | [Event Grid schema webhook validation](https://learn.microsoft.com/en-us/azure/event-grid/end-point-validation-event-grid-events-schema) | Essential: for an Event Grid schema webhook, check the subscription validation event and validationCode response; choose this row rather than the CloudEvents procedure |
| I-FUNCTIONS | [Azure Functions Python developer guide](https://learn.microsoft.com/en-us/azure/azure-functions/functions-reference-python) | Essential: check v2 decorators that register triggers/bindings, distinct from Python type annotations; review project files, packages, settings, and instructions to run locally or deploy |
| I-BINDINGS | [Functions triggers and bindings](https://learn.microsoft.com/en-us/azure/azure-functions/functions-triggers-bindings) | Essential: review the one trigger that starts a function and optional bindings that read/write service data; check their settings |
| I-FUNC-OUTPUT | [Functions Service Bus output binding](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-service-bus-output) | Essential: check the Python decorator and Out[str] output parameter used to send a message, plus connection settings and the sending identity |
| I-FUNC-FEED | [Functions Cosmos DB trigger](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-cosmosdb-v2-trigger) | Essential: check the Python trigger, the container it watches, the lease container that tracks progress, and the prefix used to group connection settings |
| I-RETRIES | [Functions error handling and retries](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-error-pages) | Essential: for your trigger, check who retries failures, what happens when retries run out, and which output-binding errors your function code can handle |
| I-FUNC-DEPLOY | [Create a Python Function using Azure CLI](https://learn.microsoft.com/en-us/azure/azure-functions/how-to-create-function-azure-cli?pivots=programming-language-python) | When deploying, check Flex Consumption setup, the user-assigned managed identity (UAMI) for the Functions host and deployment storage, app settings, and publishing steps |
| I-FUNC-CONNECTIONS | [Functions connections](https://learn.microsoft.com/en-us/azure/azure-functions/manage-connections) | When configuring access, distinguish connections used by the Functions host (runtime), bindings, and your own SDK code; check identity settings and storage permissions for each |
| I-JOURNAL | [Blob Storage Python upload](https://learn.microsoft.com/en-us/azure/storage/blobs/storage-blob-upload-python) | Use alongside W12 to check Python uploads, identity/data-access roles, and explicit overwrite behavior; W12 explains how saved pending batches support recovery |

**Choose the matching delivery model:** I-EVENT covers push delivery, where Event Grid sends events to a subscriber. Do not apply its exact limits or event-data details to every Event Grid namespace, MQTT messaging, or pull-delivery feature. If using one of those features, check its own documentation rather than assuming this article covers it.

## Security and observability

| Code | Source | Read for |
|---|---|---|
| S-VAULT | [Key Vault secrets Python quickstart](https://learn.microsoft.com/en-us/azure/key-vault/secrets/quick-create-python) | Essential: check how `SecretClient` accesses secrets, which identity signs in, which roles grant access (RBAC), and how secret versions are addressed |
| S-ROTATE | [Secret rotation tutorial](https://learn.microsoft.com/en-us/azure/key-vault/secrets/tutorial-rotation) | Deep dive: follow how changing a credential in its service is coordinated with updating the secret stored in Key Vault |
| S-KV-REF | [App Service Key Vault references](https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references) | Essential: check how App Service reads a reference without a fixed secret version, caches/refreshes it, and uses an identity; these rules are not universal for all clients |
| S-CONFIG | [App Configuration Python provider](https://learn.microsoft.com/en-us/azure/azure-app-configuration/quickstart-python-provider) | Essential: check how the provider loads named settings (key-values), selects them using selectors/labels, and signs in with an identity |
| S-REFRESH | [Dynamic configuration in Python](https://learn.microsoft.com/en-us/azure/azure-app-configuration/enable-dynamic-configuration-python) | Essential: review a sentinel (a setting used to signal a change), the refresh interval, and where code explicitly checks for updated settings |
| S-OTEL | [Enable OpenTelemetry in Application Insights](https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-enable?tabs=python) | Essential: current new-adoption recommendation is Microsoft OpenTelemetry Distro, using microsoft-opentelemetry for Python; existing Azure Monitor Distro users need no action; choose one initialization path |
| S-OTEL-PY | [Azure Monitor OpenTelemetry Python package](https://learn.microsoft.com/en-us/python/api/overview/azure/monitor-opentelemetry-readme?view=azure-python) | Deep dive: the guide's retained supported example uses azure-monitor-opentelemetry and configure_azure_monitor, not the new package's import/initializer |
| S-PROPAGATION | [OpenTelemetry Python propagation](https://opentelemetry.io/docs/languages/python/propagation/) | Essential: use alongside W10 to review adding/reading trace context (inject/extract) so work in different processes can be linked in one trace |
| S-KQL | [Common KQL operators tutorial](https://learn.microsoft.com/en-us/kusto/query/tutorials/learn-common-operators) | Essential: look up Kusto Query Language (KQL) steps to filter rows (where), choose/add columns (project/extend), group results (summarize), sort, and combine tables (join) |
| S-SCHEMA | [AppRequests table schema](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/apprequests) | Essential: while writing request-log queries, check exact workspace column names and meanings: DurationMs, OperationId, ItemCount, and Success |
| S-APPMETRICS | [AppMetrics table schema](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/appmetrics) | Essential: check Sum and ItemCount when calculating an application metric's mean; review why grouped results must be weighted by their counts |
| S-AZUREMETRICS | [AzureMetrics table schema](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/azuremetrics) | Essential: check which platform metrics can be exported to this table and what Total, Average, and Count mean before querying |

## Research caveats that affect studying

These notes describe the research-date findings above, not a new check of the live pages. Use them to decide what to verify before scheduling an exam or running a deployment.

1. On the research date, the AI-200 study guide's general resource table still linked to AZ-204 training and some older service names. To decide what to study, prefer its **skills-measured bullets**, the current certification page, and the AI-200 course over that generic table.
2. Service instructions can change without changing the exam's scope. On the research date, Cosmos documentation described vector search as enabled by default; older tutorials may ask you to enable an account capability first. Before running an example, check the live prerequisites for your account rather than combining old and new setup steps.
3. The source-validation pass confirmed that Microsoft recommends `microsoft-opentelemetry` for new adoption while existing `azure-monitor-opentelemetry` users need no action. The guide explicitly labels its retained Azure Monitor example. These packages have different initialization APIs; do not mix them or initialize both. Use S-OTEL to check the current choice for your host.
4. Before deploying, verify vector size limits (dimensions), available indexes, extension versions, Redis modules, and supported service tiers/sizes (SKUs). These depend on versions and service support. Learn why you would choose an option rather than memorizing an old limit from a blog.
5. On the research date, the certification page stated 120 minutes. This library does not promise a question count, labs, or exact question formats. Microsoft's 700 passing score is a scaled score, not a statement that 70% of answers must be correct.

The explanations and practice questions here are newly written summaries and exercises. Learn the core concepts in the guide; use linked documentation to verify product behavior and current configuration, or for optional deeper reading.
