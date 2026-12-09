# Topic-based study plan and objective tracker

[Start page](README.md) | [Study guide](02-study-guide.md) | [Labs](03-lab-workbook.md) | [References](07-reference-library.md)

There are no dates, weeks, or daily quotas in this plan. Work in dependency order and use evidence to decide when to advance. All exam domains matter; a compressed preparation window is not a reason to omit one.

## The study loop

![Visual-first study cycle: inspect the diagram, read the full details, build and diagnose, then explain and apply without notes.](assets/diagrams/study-loop.svg)

For each stage: read the explanations and worked examples in these materials, do the exercise, explain the design without notes, and record a failure you diagnosed. External sources support deeper study and verification of changing product prerequisites; they are not a substitute for an explanation in the guide. Mark a checkbox only when you can demonstrate the objective.

Track confidence with a simple notation next to each item: **R** = read, **B** = built, **T** = troubleshot, **E** = explained without notes. A completed topic should have more than R.

## Stage 1 - Bridge from fundamentals to developer skills

**Read:** study guide chapter 1, including the self-contained [Python/API lessons P1-P16](02-study-guide.md#python-and-api-fluency). **Do:** its complete local API/client/retry exercise, then lab L0's smaller container-ready health endpoint. No external Python/API article is required for this foundation gate.

Demonstrate Python functions, dictionaries, JSON, environment variables, context managers, exceptions, package environments, and basic async concepts. Write a parameterized SQL query, interpret an HTTP status, build a small container, and explain authentication versus authorization. Identify subscription, resource group, managed identity, role assignment, endpoint, and network boundary.

**Exit:** run the local API/client, retrieve all pages, POST valid JSON, explain the encoding and resource lifetime, and diagnose missing configuration, bad input, malformed responses, transport failures, and bounded throttling recovery. Complete P16 and its worked solutions. If Python or SQL is unfamiliar, use the explanations/examples in chapter 1 before copying SDK samples. AI-200 expects implementation proficiency.

## Stage 2 - Identity, secrets, and configuration

**Read:** chapter 5.1-5.3. **Do:** L1.

**Implement:** W9's labeled overlay and refresh loop; compare platform Key Vault references with direct SDK retrieval.

Learn a reusable pattern: local developer identity -> Azure SDK credential -> Azure managed identity -> service data-plane authorization. Distinguish Key Vault secret versions from App Configuration labels and snapshots of application settings.

**Exit:** explain and demonstrate why an authenticated application can still receive a 403, retrieve a secret without embedding credentials, and refresh a configuration value without rebuilding an image.

## Stage 3 - Container hosting and troubleshooting

**Read:** chapter 2. **Do:** L2-L5.

**Implement:** W1's test-gated ACR task and interpret W2's identity-based queue scale configuration.

Study ACR and App Service first, then Container Apps revisions/KEDA, then Kubernetes workloads and AKS diagnosis.

**Exit:** build/tag an image, describe ACR Tasks triggers, choose the correct host from requirements, explain traffic rollback, and trace a failed request from ingress to container process. Interpret `ImagePullBackOff`, `CrashLoopBackOff`, readiness failure, and a Service with no matching endpoints.

## Stage 4 - Messages, events, and serverless integration

**Read:** chapter 4. **Do:** L6-L7.

**Implement:** W6/W11's settlement and shared transactional idempotency, W7's bindings, W8's publisher/filter, and L7's complete local-to-Flex deployment recipe.

Learn Service Bus settlement before retry patterns; learn Event Grid subscriptions before custom event publishers; then connect them to Python Functions.

**Exit:** process duplicate work safely, explain when a message moves to a DLQ, choose queue versus topic versus event notification, and deploy a correctly configured Function. Demonstrate that retries cannot repair every error.

## Stage 5 - AI data services and vector retrieval

**Read:** chapter 3. **Do:** L8-L10.

**Implement:** W3's RU accounting, W4's bounded pool, W5's cache race, W12's durable change projection/recovery, and W14's exact/ANN recall, latency, plan, and resource experiments.

Study embeddings and retrieval first. Work through Cosmos DB partitioning/RUs/vector policies/change feed, PostgreSQL schema/SQL/vector indexes/pooling, and Redis operations/invalidation/vector search. Spend the greatest depth here because this is the largest weighted domain.

**Exit:** select a store from requirements, execute tenant-filtered nearest-neighbor queries, explain the metric and index tradeoff, measure latency/cost, and handle updates without returning stale or unauthorized data.

## Stage 6 - Observability and systematic diagnosis

**Read:** chapter 5.4-5.6. **Do:** L11.

**Implement:** W10's producer/consumer spans and application/platform metric KQL, including weighted aggregation.

Study OpenTelemetry traces/spans/context propagation and KQL filtering/aggregation/joins. Correlate a request to downstream dependencies and a queue consumer.

**Exit:** locate the bottleneck in a distributed request, write a p95 latency query and a failed-request query from memory, and distinguish missing telemetry from an absence of errors.

## Stage 7 - End-to-end synthesis and examination

**Do:** L12, foundational paper A, targeted remediation, guided paper B, the unseen mixed challenge C, the [six integrated case studies](11-service-and-integration-scenarios.md), and the official assessment.

All W numbers refer to the [worked companion](08-worked-implementation-examples.md); all three papers are linked from [Start page](README.md).

**Exit:** meet the readiness criteria in [the revision guide](06-revision-and-readiness.md), including hands-on evidence. A remembered answer is not evidence that a gap has closed.

Use the case-study service map to verify that you can reason both about a service alone and about its identity, retry, data-consistency, configuration, and telemetry boundaries with other services.

## Complete blueprint coverage

The following IDs are local tracking labels, not Microsoft objective numbers. Each row paraphrases one bullet from the official skills-measured list. Source codes resolve in the [reference library](07-reference-library.md).

### Containerized solutions - 20-25%

| Done | ID | Objective | Guide | Lab | Essential sources |
|---|---|---|---|---|---|
| [ ] | C1 | Build, store, version, and manage ACR images | 2.1 | L2 | C-ACR |
| [ ] | C2 | Build and run images with ACR Tasks | 2.1 | L2 | C-TASKS |
| [ ] | C3 | Deploy App Service containers; supply environment variables and secrets | 2.2 | L3 | C-APP |
| [ ] | C4 | Configure Container Apps environments and manage revisions | 2.3 | L4 | C-REV |
| [ ] | C5 | Implement KEDA event-driven scaling in Container Apps | 2.3 | L4 | C-SCALE |
| [ ] | C6 | Deploy and manage AKS applications using manifests | 2.4 | L5 | C-AKS |
| [ ] | C7 | Diagnose AKS/Container Apps logs, events, and end-to-end connectivity | 2.5 | L4-L5 | C-TROUBLE, C-AKS |

### AI data management - 25-30%

| Done | ID | Objective | Guide | Lab | Essential sources |
|---|---|---|---|---|---|
| [ ] | D1 | Connect/query Cosmos DB for NoSQL with its SDK | 3.2 | L8 | D-COSMOS-PY |
| [ ] | D2 | Optimize RUs and queries with indexing and consistency choices | 3.2 | L8 | D-COST, D-CONSISTENCY |
| [ ] | D3 | Store/retrieve embeddings and run Cosmos vector searches | 3.2 | L8 | D-COSMOS-VECTOR |
| [ ] | D4 | Detect and handle inserts/updates using change-feed processing | 3.2 | L8 | D-FEED |
| [ ] | D5 | Connect/query PostgreSQL through client libraries | 3.3 | L9 | D-PG-PATH |
| [ ] | D6 | Design PostgreSQL tables, data types, and indexes | 3.3 | L9 | D-PG-PATH |
| [ ] | D7 | Optimize vector-query latency and pgvector overhead | 3.3 | L9 | D-PG-TUNE |
| [ ] | D8 | Configure compute, memory, and storage for vector workloads | 3.3 | L9 | D-PG-TUNE, D-PG-PATH |
| [ ] | D9 | Store embeddings and implement metadata-filtered PostgreSQL RAG retrieval | 3.3 | L9 | D-PGVECTOR |
| [ ] | D10 | Optimize PostgreSQL connections and throughput | 3.3 | L9 | D-POOL |
| [ ] | D11 | Implement Managed Redis caching, expiry, and invalidation | 3.4 | L10 | D-REDIS-PY |
| [ ] | D12 | Implement Managed Redis vector indexing and similarity search | 3.4 | L10 | D-REDIS-VECTOR |

### Connecting and consuming services - 20-25%

| Done | ID | Objective | Guide | Lab | Essential sources |
|---|---|---|---|---|---|
| [ ] | I1 | Use Service Bus queues/topics/subscriptions and DLQs | 4.1 | L6 | I-BUS |
| [ ] | I2 | Implement Event Grid filters, custom events, and retry behavior | 4.2 | L7 | I-EVENT, I-FILTER |
| [ ] | I3 | Build Functions APIs with triggers and bindings | 4.3 | L7 | I-FUNCTIONS, I-BINDINGS |
| [ ] | I4 | Configure and deploy Function apps | 4.3 | L7 | I-FUNCTIONS |

### Security, monitoring, troubleshooting - 20-25%

| Done | ID | Objective | Guide | Lab | Essential sources |
|---|---|---|---|---|---|
| [ ] | S1 | Retrieve and rotate secrets through Key Vault | 5.2 | L1 | S-VAULT, S-ROTATE |
| [ ] | S2 | Store/retrieve application configuration with App Configuration | 5.3 | L1 | S-CONFIG, S-REFRESH |
| [ ] | S3 | Trace distributed applications with OpenTelemetry SDKs | 5.4 | L11 | S-OTEL |
| [ ] | S4 | Analyze logs and metrics using KQL | 5.5 | L11 | S-KQL, S-SCHEMA |

**Language caveat for D4:** know the processor's lease/checkpoint architecture, but do not invent a Python processor SDK API. The documented processor library supports .NET and Java; Python can use the pull model or a Cosmos DB-triggered Azure Function. Both are discussed in the guide.

## If you need to concentrate your effort

Do a breadth pass covering all 27 rows, then prioritize weak areas. The most useful deeper drills are vector-query/index reasoning, Service Bus lock/duplicate handling, container networking/revisions, data-plane identity, and trace/KQL diagnosis. This is a recommended study order, not a claim about unpublished exam question frequency.
