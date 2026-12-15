# Topic-based study plan and objective tracker

[Start page](README.md) | [Study guide](02-study-guide.md) | [Labs](03-lab-workbook.md) | [References](07-reference-library.md)

Start here if you have introductory Azure and AI knowledge, such as AI-900/AZ-900. You do not need to arrive knowing Python, databases, containers, or backend development (the code that runs behind an application). Stage 1 teaches the programming and service concepts that later stages use. The implementation tasks below are learning goals, not entry requirements.

There are no dates, weeks, or daily quotas in this plan. Follow the stages in order: first learn to make a local application work, then give it access to services, host it, connect its parts, work with its data, and diagnose the whole system. Use evidence from your exercises to decide when to advance. All exam domains matter; limited study time is not a reason to omit one.

**Course coverage is broader than this objective checklist.** The [official reading companion](assets/official-learn/index.html) preserves the nine-path course separately. Our expanded lessons now introduce course topics such as dynamic sessions, Redis messaging, Durable Functions, and Web PubSub, alongside their primary service lessons. These explanations are not a claim that every official course example has an authored equivalent. Use the official chapters for their full exercises rather than assuming a checked objective means all associated course material has been mastered. The [source review](10-review-findings.md#teaching-depth-follow-up-15-december-2026) distinguishes the teaching improvements from remaining source-completeness limits.

## The study loop

![Source-first study cycle: read Microsoft Learn, open extra explanation where needed, build and diagnose, then explain and apply without notes.](assets/diagrams/study-loop.svg)

For each stage, use this loop:

1. Read the selected Microsoft Learn teaching in the lesson. Expand **Extra explanation, diagrams, and practice** when a concept or code step needs more detail, then follow the worked example. Identify what the application is trying to do and why it needs the service.
2. Follow the exercise with the guide open. Check its prerequisites first: required tools, Azure access and permissions, supported service configuration, and any chargeable resources. Local exercises come first where provided; use each lab's cleanup instructions after cloud work.
3. Check what happened. For example, did the document-search API (the interface another program calls) return the expected documents? Save a short, sanitized result or note; never save credentials, secret values, or private documents as study evidence.
4. Change one input or setting in the exercise and compare the result. Diagnose a failure from the exercise, or use one of its worked failure cases. Record the symptom, the evidence you inspected, the cause, and how you checked the fix.
5. Explain the decision and result without notes. If you cannot, return to that part of the explanation and try a small variation before marking it complete.

The **Read**, **Do**, and **Implement** labels identify the learning material, lab exercise, and worked implementation to use together. Chapter numbers refer to the study guide; **L** numbers identify labs, **W** numbers identify worked examples, and **P** numbers identify the Python/API lessons. The companion link appears in Stage 7. These are navigation labels, not additional qualifications you must already have.

External sources support optional deeper study and verification of changing product prerequisites; they are not a substitute for an explanation in the guide. An **Exit** describes the evidence to work toward by the end of a stage, not a test to take before reading it. First use the examples, then repeat the key task with less help. If Azure access or another prerequisite blocks a demonstration, record what remains untested rather than marking it complete.

Track progress with a simple notation next to each item: **R** = read, **B** = built, **T** = troubleshot, **E** = explained without notes. Add a brief evidence note, such as “valid request returned documents; missing setting reproduced and fixed.” Reading alone is not completion. Mark a checkbox only when you can demonstrate its objective and explain the result; use the relevant stage's exit criteria to find any missing practice. For an interpretation task, evidence can be an explanation of the supplied configuration and its expected behavior rather than a new deployment.

## Stage 1 - Bridge from fundamentals to developer skills

**Read:** study guide chapter 1, including the self-contained [Python/API lessons P1-P16](02-study-guide.md#python-and-api-fluency). **Do:** its complete local API/client/retry exercise, then lab L0's smaller container-ready health endpoint. No external Python/API article is required for this foundation gate.

**Learn here:** use Python functions to organize steps and dictionaries to hold named values. Exchange those values as JSON, a text format used in API requests and responses. Read configuration from environment variables (named settings outside the code), handle failures with exceptions, and use context managers to close resources such as connections. Use a package environment to keep project dependencies separate, then learn how async code can wait for network work without blocking other work.

Build these skills one small example at a time before combining them in the exercise. Learn to write a parameterized query in Structured Query Language (SQL), which supplies values separately from database query text, and interpret an HTTP status, the result code in a web response. Package the application and its dependencies in a container image, then run that image as a container.

Learn the Azure boundaries alongside the code: a subscription groups billing and access scope; a resource group groups related resources; an endpoint is the address a client calls; and a network boundary controls which connections can reach it. Authentication establishes who is calling, while authorization determines what that caller may do. A managed identity gives an Azure workload an identity without storing its credentials in application code; a role assignment grants that identity specified permissions at a scope.

**Exit:** run the local API and its client (the program calling it), retrieve all pages of results, and send valid JSON with an HTTP POST request. Explain encoding—how values become the text or bytes sent—and resource lifetime—when a connection opens and closes. Use the exercise's failure cases to diagnose missing configuration, bad input, malformed responses, and transport failures, where a request cannot be exchanged successfully. Demonstrate bounded throttling recovery: when a service limits requests, wait and retry only within the exercise's defined limits.

Complete P16, attempt its tasks, and use its worked solutions to check your reasoning. If Python or SQL is unfamiliar, learn from chapter 1 before copying SDK samples. An SDK is a software development kit: libraries that help your code call a service. AI-200 preparation includes writing and diagnosing implementations; this stage provides the route into that work.

## Stage 2 - Identity, secrets, and configuration

**Read:** chapter 5.1-5.3. **Do:** L1.

**Implement:** follow W9 to load shared settings, apply a labeled overlay (settings selected by a label that replace matching shared values), and check for updates in a refresh loop. Compare platform Key Vault references, where the hosting service resolves a secret reference, with direct SDK retrieval, where your code requests the secret.

Start locally with your developer identity and an Azure SDK credential, the object your code uses to obtain access tokens. Then learn how the deployed application uses an Azure managed identity. This changes who the application runs as; it is not a transfer of your personal permissions. In both environments, service data-plane authorization controls access to the actual data, such as reading a secret, separately from permission to manage the Azure resource.

Distinguish a Key Vault secret version (one stored value in a secret's history), an App Configuration label (a way to select a set of settings), and a snapshot (an immutable set of configuration values). Follow one setting from storage to the running application so you can see which mechanism controls its value.

**Exit:** retrieve a secret without embedding credentials and refresh a configuration value without rebuilding an image. Demonstrate and explain a 403 response caused by an authenticated caller lacking permission for the operation being attempted. A 403 means access is forbidden; also check service network restrictions rather than assuming every 403 is a missing role. Record which identity, permission, and scope you checked, without recording the secret itself.

## Stage 3 - Container hosting and troubleshooting

**Read:** chapter 2. **Do:** L2-L5.

**Implement:** follow W1's test-gated Azure Container Registry (ACR) task, a build workflow that must pass its tests before publishing the image. Then interpret W2's identity-based queue scale configuration: how a service uses its identity to inspect queued work and decide how many application instances to run. The messaging details are taught in Stage 4; here, focus on the hosting and scaling configuration.

Study ACR, which stores container images, and App Service, which hosts web applications, first. Next, learn Container Apps revisions, the deployable versions of an application, and KEDA, the event-driven scaling technology used to adjust capacity as work changes. Then study Kubernetes workloads (applications described to a cluster) and Azure Kubernetes Service (AKS), Azure's managed Kubernetes service. You are learning to operate these hosts, not being asked to bring existing cluster administration experience.

**Exit:** build an image and tag it with a name/version, describe what starts an ACR Task, and choose a host by explaining how it meets the supplied requirements. Explain traffic rollback—sending requests back to a known working revision. Trace a failed request from ingress (where traffic enters) to the process running inside the container.

Use the lab's logs and events to interpret `ImagePullBackOff` (the image cannot be retrieved), `CrashLoopBackOff` (the container repeatedly exits), readiness failure (an instance is not ready to serve traffic), and a Service with no matching endpoints (Kubernetes has no matching ready backends to send traffic to). For each, connect the symptom to evidence before choosing a fix.

## Stage 4 - Messages, events, and serverless integration

**Read:** chapter 4. **Do:** L6-L7.

**Implement:** work through W6/W11's settlement and shared transactional idempotency. Settlement tells Service Bus whether processing succeeded or what should happen next. Idempotency makes repeated processing safe; the shared transactional example records both the business change and the duplicate check together so separate workers cannot each apply the same change.

Then follow W7's bindings (Functions connections to input/output services), W8's publisher/filter (sending events and selecting which ones a subscription receives), and L7's complete local-to-Flex deployment recipe. Flex Consumption is the Functions hosting plan used in that recipe; follow its configuration and prerequisites rather than assuming a successful local run is already a cloud deployment.

Learn Service Bus settlement before retry patterns so you know what happens to work after success or failure. Learn Event Grid subscriptions, which route matching event notifications to a destination, before writing custom event publishers. Then connect these concepts to Python Functions, where a trigger determines when your function runs. Follow one document-processing request through the examples, including what happens if its message is delivered again.

**Exit:** process duplicate work safely and explain when a message moves to a dead-letter queue (DLQ), which holds messages that need inspection rather than normal processing. Choose a queue for shared work, a topic with subscriptions for separate consumers of messages, or an event notification to report that something happened; justify the choice using the scenario's requirements. Deploy a correctly configured Function and check its result. Demonstrate why a temporary failure may recover on retry but bad input or missing permissions needs a different fix.

## Stage 5 - AI data services and vector retrieval

**Read:** chapter 3. **Do:** L8-L10.

**Implement:** use W3 to inspect request units (RUs), Cosmos DB's measure of work consumed by operations. Use W4 to limit a connection pool, a reusable set of database connections, and W5 to investigate a cache race, where overlapping reads and writes can leave an old value in the cache. In W12, follow durable change projection/recovery: turn source changes into a stored derived view and recover processing after interruption.

In W14, compare exact vector search with approximate nearest-neighbor (ANN) search. Exact search provides a comparison baseline; ANN can reduce search work but may miss relevant neighbors. Measure recall (how many baseline neighbors are found), latency (how long a query takes), the query plan (how the database executes it), and resource use. Follow the provided experiments before designing your own comparison.

Study embeddings and retrieval first: an embedding represents content as a numeric vector, and retrieval finds stored content relevant to a query. Use the document-search example to connect these ideas to a result you can inspect.

Then work through Cosmos DB partitioning (how records are grouped for storage and access), RUs, vector policies (how vectors are configured), and change feed (a stream of item changes). Next, learn PostgreSQL schemas (table structure), SQL queries, vector indexes that help find similar vectors, and connection pooling. Finally, study Redis reads/writes, invalidation (removing cached values that are no longer valid), and vector search. Spend the greatest depth here because this is the largest weighted domain; learn the data concepts through these exercises rather than treating database expertise as a prerequisite.

**Exit:** select a store from the scenario's requirements and execute tenant-filtered nearest-neighbor queries: find similar vectors while limiting results to the customer or organization the caller is allowed to access. Explain the similarity metric (how closeness is calculated) and the index tradeoff you observed. Measure latency and cost using the exercise's data and configuration; record those conditions rather than treating one run as a universal performance claim. Handle updates without returning stale or unauthorized data, and check both the changed result and the access boundary.

## Stage 6 - Observability and systematic diagnosis

**Read:** chapter 5.4-5.6. **Do:** L11.

**Implement:** follow W10's producer/consumer spans to connect the code sending a message with the code processing it. Use its Kusto Query Language (KQL) examples to examine application measurements and platform measurements from the hosting service. Learn weighted aggregation, which combines summarized measurements using their counts rather than assuming each summary represents the same amount of work.

Start with one request. OpenTelemetry collects telemetry, the diagnostic data an application emits. A trace follows an operation across components; a span records one step; context propagation carries the identifying information needed to connect those steps. Follow the request to downstream dependencies (services it calls) and a queue consumer (the code processing a queued message).

Then use KQL to filter records, aggregate them into summaries, and join related records. Read the worked query and its result before modifying it. This stage teaches diagnosis from recorded evidence; prior experience running a distributed application is not assumed.

**Exit:** locate the slowest relevant step in a request that crosses components. After practicing with the worked queries, write a p95 latency query and a failed-request query from memory, then check their results against the examples. The p95 is the 95th-percentile latency: about 95% of measured durations fall at or below it. Explain why no error records might mean missing telemetry rather than an error-free application, and show how you checked that records were being collected.

## Stage 7 - End-to-end synthesis and examination

**Do:** L12, foundational paper A, targeted remediation, guided paper B, the unseen mixed challenge C, the [six integrated case studies](11-service-and-integration-scenarios.md), and the official assessment.

Use L12 to combine the skills from the earlier stages. Attempt paper A, then use its explanations to identify specific gaps. Targeted remediation means returning to the relevant lesson or lab, repairing the gap, and trying a changed example—not just rereading the answer. Continue with guided paper B, then attempt challenge C before reading its answers so it remains a check of unfamiliar problems. Use the case studies to practice explaining connected service decisions, and the official assessment as another source of feedback.

All W numbers refer to the [worked companion](08-worked-implementation-examples.md); all three papers are linked from [Start page](README.md).

**Exit:** meet the readiness criteria in [the revision guide](06-revision-and-readiness.md), including hands-on evidence. Link a repaired gap to a result you produced and an explanation you can give without the answer key. A remembered answer is not evidence that a gap has closed, and completing this plan or an assessment does not guarantee an exam result.

Use the case-study service map to explain both a service alone and its connections: which identity has access, what happens on retry, when changed data becomes visible, how settings reach the application, and how diagnostic records connect the steps. These are the identity, retry, data-consistency, configuration, and telemetry boundaries practiced in earlier stages.

## Complete blueprint coverage

The following IDs are local tracking labels, not Microsoft objective numbers. Each row paraphrases one bullet from the official skills-measured list. Use the Guide and Lab columns to find where to learn and practice the objective; the technical terms in the rows are learning targets, not assumed knowledge. Return to this table after each stage to add evidence and mark demonstrated objectives.

Source codes resolve in the [reference library](07-reference-library.md). For example, C-ACR identifies a source entry, not another exercise. Use these references for optional detail and to verify current configuration requirements. The percentages in the headings are exam domain weights, not a required division of your study time.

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

**Language caveat for D4:** learn how the processor coordinates work with leases (records assigning responsibility for part of the feed) and checkpoints (saved progress used to resume processing). These are concepts to learn in the guide, not APIs you must already know. Do not invent a Python processor SDK API: the documented processor library supports .NET and Java. Python can use the pull model, where your code requests changes and manages progress, or a Cosmos DB-triggered Azure Function. Both are discussed in the guide.

## If you need to concentrate your effort

First visit all 27 rows using the stage order, so you understand what each objective asks you to learn. Then prioritize rows where your evidence is missing or where you cannot explain the result. A breadth pass introduces every objective; it does not mean checking every box after reading.

Useful deeper drills are explaining vector-query/index choices, handling Service Bus locks (temporary processing rights) and duplicates, tracing container connections and revision changes, checking data-plane permissions, and following traces with KQL. Choose a drill because of a gap you observed, then repeat the relevant task and record what improved. This is a recommended study order, not a claim about unpublished exam question frequency.
