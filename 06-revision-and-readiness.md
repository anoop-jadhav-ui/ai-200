# Revision, remediation, and readiness

[Start page](README.md) | [Objective tracker](01-topic-based-plan.md) | [Guide](02-study-guide.md) | [Labs](03-lab-workbook.md)

Use this after you have studied each topic once, not as a substitute for the guide. If you are moving on from AI-900 or AZ-900, use it to practise the next step: explaining how a feature works, implementing it, and finding out why it failed.

## High-value distinctions

![Visual distinction: queue workers compete for work, while independent matching topic subscriptions each receive their own message stream.](assets/diagrams/broker-topology.svg)

| Do not confuse | Distinction you should explain |
|---|---|
| Image tag / digest | A tag is a name that can point to a different image later. A digest identifies the image's content. |
| ACR build / deployment | An Azure Container Registry (ACR) build produces an image artifact. Deployment runs a release of that image. |
| Revision / replica | A revision is a versioned app configuration. A replica is a running instance. |
| Application identity / image-pull identity | One identity calls data services; the other fetches the container image. They may be different security principals (identities to which permissions are assigned). |
| Readiness / liveness / startup | Readiness decides whether an instance can receive traffic. Liveness signals when it needs restarting. A startup probe allows time for startup before the other checks take over. |
| App Service / Container Apps / AKS | App Service provides managed web hosting; Container Apps provides managed container apps; Azure Kubernetes Service (AKS) gives you Kubernetes-level control and responsibilities. |
| Cosmos point read / query | A point read looks up an item using its ID and partition key. A query runs a query expression to find data. |
| Strong / session consistency | Strong consistency provides global ordering guarantees. Session consistency provides guarantees within a client session when the required session context is preserved. |
| Vector policy / vector index | A policy defines the rules for stored vectors, such as dimensions and distance metric. An index is the search structure used to find nearby vectors. |
| Exact / ANN / quantization | Exact search checks all eligible vectors and provides a comparison baseline. Approximate nearest neighbor (ANN) search retrieves likely candidates. Quantization stores a compressed representation. |
| Cosine similarity / distance | Under the corresponding convention, higher similarity means closer matches; lower distance means closer matches. Check which value the API returns. |
| Metadata index / vector index | A metadata index helps filter or find ordinary field values, such as a tenant ID. A vector index supports nearest-neighbor search. |
| HNSW / IVFFlat | Hierarchical navigable small world (HNSW) uses a graph, with resource and search-quality tradeoffs. Inverted file flat (IVFFlat) groups vectors into trained lists and searches selected lists, controlled by probes. |
| Redis TTL / invalidation | Time to live (TTL) expires cached data after a set time. Invalidation removes or updates cached data in response to source changes. |
| Queue / topic subscriptions | Queue workers compete for work. Independent topic subscriptions each receive their own stream of matching messages. |
| Message TTL / lock | TTL controls message lifetime. A lock gives a receiver temporary ownership while processing; it is not the message's lifetime. |
| Complete / abandon / defer / dead-letter | Complete marks success; abandon releases the message for another attempt; defer sets it aside for explicit later retrieval; dead-letter isolates failed work. |
| Duplicate detection / idempotency | The broker (messaging service) can reject duplicate sends within its configured detection window. Idempotency means repeating an operation does not repeat its business effect. |
| Event Grid / Service Bus | Event Grid routes notifications that something happened. Service Bus supports durable message-processing patterns, keeping work available for consumers. |
| Trigger / binding | A trigger starts a function. A binding declares a resource input or output that the Functions host handles. |
| Key Vault / App Configuration | Key Vault stores secrets. App Configuration centralizes application settings. |
| Secret version pin / versionless lookup | Pinning requests one fixed secret version. A versionless lookup requests the current version, but caching can delay when a consumer sees a change. |
| Refresh interval / refresh invocation | An interval determines when a refresh check is allowed. An invocation actually asks the configuration provider to check. |
| Correlation ID / trace context | A correlation ID is a business-operation key you can search for. Trace context records how spans (timed units of work) are related across services. |
| KQL count() / sum(ItemCount) | In Kusto Query Language (KQL), `count()` counts stored rows. Where supported, `sum(ItemCount)` uses sampling weights to estimate the source total, including events not stored individually. |
| Workspace / resource query schema | Workspace queries use names such as `AppRequests`/`DurationMs`; resource queries use names such as `requests`/`duration`. Do not mix these table and column names. |
| AppMetrics / AzureMetrics | `AppMetrics` holds collected application aggregates (summarized measurements). `AzureMetrics` holds supported exported platform metrics. Check what was collected and how each value was aggregated before calculating with it. |
| Subscription rules / sessions | Rules route messages by their properties. Sessions support ordered processing of related messages. |
| Processor leases / Functions retries | Leases coordinate workers and store checkpoint state (recorded progress). Retries control what happens after a failure, according to the particular Functions trigger. |
| Python model / Functions runtime / extension | The Python programming model, Functions runtime, and binding extensions have separate compatibility requirements. Their version numbers do not have to match. |

## Blank-page implementation prompts

Try each without copying. Then compare with the guide and official references. For example, for a document-search app, explain not only which vector query you would use, but also how it keeps one tenant's documents separate from another's. If you get stuck, build the smallest relevant example, check its result, and then try again without notes.

1. Write a Python SDK client using the required endpoint (service address) configuration and an appropriate credential for authentication. Explain what changes between running it locally and running it in Azure.
2. Write a Dockerfile for a health API (an endpoint used to check the app's health). Explain every image-build instruction and where values that differ between environments go.
3. Sketch a Kubernetes Deployment and Service with matching labels and ports. Include resource requests (CPU and memory used to schedule the workload) and readiness checks.
4. Describe an HTTP canary rollout (send a small share of traffic to a new revision) and a separate queue-worker rule using Kubernetes Event-driven Autoscaling (KEDA). Include authentication and minimum/maximum replica behavior.
5. Write a Cosmos query limited to one partition, with values passed as parameters rather than inserted into the query text. Explain when a point read is better.
6. Describe a Cosmos vector policy/index pair and a `VectorDistance` query with a bounded result count.
7. Draw the change-feed roles: monitored container, lease container, worker, and handler. Show how changes are processed again after a crash, and explain the Python SDK caveat described in the guide.
8. Write a PostgreSQL schema and cosine query filtered to one tenant. Use the correct vector operator and operator class (the index setting that supports the chosen distance calculation).
9. Explain why a query plan might choose a sequential scan (read through the table) for a tiny table. Contrast it with a plan showing actual input/output (I/O) pressure from reading data.
10. Set a limit on total PostgreSQL connections across replicas added by autoscaling. Explain when built-in PgBouncer, a connection pooler that reuses database connections, is available.
11. Implement Redis set-with-expiry, cache-aside (load missing cached data from the source), and invalidation on updates. Identify a race in which overlapping operations leave stale data in the cache.
12. Specify a Redis vector index and a binary query vector of the correct byte length. Keep the query limited to the intended tenant.
13. Draw queue/topic delivery and the Complete/Abandon/dead-letter queue (DLQ) paths. Explain what happens when the business transaction commits but the outcome of message settlement (acknowledging or releasing it) is uncertain.
14. Write the structure of a custom CloudEvent, the standard event envelope. Describe an Event Grid subscription design with filtering, retries, and dead-letter storage for undelivered events.
15. Create an HTTP Function using the Python v2 programming model. Identify its trigger, optional binding, dependencies, cloud settings, and deployment requirements.
16. Explain secret rotation across the backing system (such as the database that accepts a credential), Key Vault, and consumers. Include consumers pinned to specific secret versions.
17. Demonstrate App Configuration refresh with a sentinel (a setting used to signal that a set of configuration changes is ready). Explain why an interval alone is insufficient.
18. Trace a queued operation across producer and consumer spans, showing work that sends and processes a message, without logging sensitive payloads.
19. Write KQL for failures, p95 (95th-percentile duration) in time bins, and correlation with dependency calls to other services. Explain how joins can multiply rows and how sampling affects interpretation.
20. Diagnose a 403 without immediately widening roles or network access.
21. Read the W1/W2 task and scale configuration without notes. Identify dependencies, identity, and which settings apply to the whole application rather than one revision.
22. Calculate the raw storage size of float32 vectors and a connection budget for the whole deployment. Include all replicas and processes, plus old and new instances running at the same time during deployment.
23. Explain `AppMetrics` `Sum`/`ItemCount` and write a weighted mean that accounts for how many measurements each aggregate represents. Distinguish that from an exported platform metric.
24. Reproduce the race in which an older read puts stale data back into a cache after invalidation. Distinguish Redis TTL results `-1` (key exists without expiry) and `-2` (key does not exist), and explain how replacing a value affects its expiry.
25. Demonstrate a matching Service Bus message-property filter after removing a default true rule (which matches every message). Explain ordering within a session and how to receive a deferred message explicitly.
26. Explain when output-binding errors occur and how that timing affects error handling. Describe the retry plan and what happens after retries are exhausted for a Cosmos-triggered Function.

Use [W1-W14](08-worked-implementation-examples.md) to check implementation details, not as scripts to memorize. The W labels identify worked implementation examples. Demonstrate W11's transaction for handling duplicate operations; W12's recovery after retries are exhausted and replay of tombstones (records that mark deletions); W13's secret rotation that resumes after a crash; and W14's comparison of recall (how many expected matches are found), latency (response time), and query plans (how the database executes a query). Cloud syntax review and local simulations do not replace evidence from your actual deployed identity/network/runtime configuration.

## Integrated case portal-to-runtime checkpoints

These are authored follow-up exercises for the [six integrated cases](11-service-and-integration-scenarios.md), **not additional scored questions**. Use only a disposable environment you already chose to deploy; otherwise record the inspection as “not run.” The [lab portal walkthrough](03-lab-workbook.md#portal-walkthrough-create-connect-and-inspect) explains the navigation and links official setup sources. After attempting a case, name both the portal evidence and the application result needed to support its conclusion.

| Case | Inspect in the portal | Explain the missing proof |
|---|---|---|
| 1 | Compare ACR's authorization mode and the pull identity's repository role with the app's identity, vault data role, and reference-resolution status. | A deployed resource or a resolved platform reference does not prove a separate SDK identity can read a secret; test the actual configured path. |
| 2 | Compare queue active/DLQ counts, Container Apps system/console logs, actual replicas, and PostgreSQL connection metrics for the same interval. | Scaler activation does not prove receiving or a committed effect. Query the shared ledger/effect tables; do not receive/delete messages merely to inspect them. |
| 3 | Inspect source item versions/tombstones, the Function's invocation errors, lease state, and the chosen recovery store. | W12 uses a Blob journal and PostgreSQL projection, **not** this case's Redis implementation. Show an atomic Redis version check if implementing this case; a lease or an empty journal is not proof every source change reached Redis. |
| 4 | Inspect Event Grid schema/filters/retry/dead-letter configuration and each Service Bus subscription's rules, including a remaining default true rule. | Publisher acceptance, matched-event delivery, broker send, and committed consumer work are four separate checkpoints; preserve logical IDs across retries. |
| 5 | Inspect AKS pod readiness/events and Redis/PostgreSQL health while testing one authorized uncached request. | A Redis outage should not remove all serving pods when the cache is optional. Verify bounded fallback load and no cross-tenant cache hit, not merely a green pod icon. |
| 6 | Inspect App Configuration labels/sentinel, resolver identity/vault grants, and an Application Insights transaction with the correct Logs scope/time range. | Saving a setting does not refresh its consumers, and equal operation IDs in logs do not establish parent spans. Confirm the changed runtime value and actual propagated trace context. |

## Mistake classification and repair

![Remediation loop: use the original evidence to choose a failure layer, test one hypothesis, fix it, and verify the outcome.](assets/diagrams/diagnosis-loop.svg)

Do not label every error "needs more reading." Identify what went wrong, then choose a repair you can verify. For example, if the document-search API receives a 403, first check which identity made the request, what permission it needs, and whether a network rule blocked it. Do not start by granting a broader role.

| Mistake | Repair |
|---|---|
| Did not know the capability | Read the essential source. Summarize what the feature does, what it requires, what it guarantees, and what it does not do. |
| Confused two valid services/features | Write the requirement that makes each correct. Solve one example for each, and explain which changed requirement changes the answer. |
| Knew the concept but not implementation | Reproduce the smallest relevant SDK, SQL, or YAML example. Check its output, then change one input and explain the result. |
| Missed a condition in the question | Underline who or what is in scope, reliability needs, response-time limits, permissions, and operating constraints. Recheck the answer against each condition. |
| Chose an unsafe shortcut | Identify what the shortcut loses: isolation (keeping data or workloads separate), durability (keeping accepted data), rollback (returning to a previous state), or observability (seeing what happened). Try a repair that preserves the required property. |
| Could not diagnose | Name the exact log, metric, trace, or query plan you would inspect. Predict what it would show if your explanation were correct, then run the failure exercise and compare. |
| Remembered an old SDK/tier rule | Verify the current official source and version. Record which SDK version, service tier, or configuration the rule applies to. |
| Guessed correctly | Treat it as a gap until you can explain the correct choice and reject the alternatives without looking at the answer key. |

Use this reusable error log. In the reasoning column, connect a requirement to a feature: for example, “repeated delivery must not charge twice, so the handler needs an idempotent business operation.” Mark the final column only after you can explain or demonstrate the repair.

| Exam/item or lab | Missing distinction | Why my choice fails | Correct requirement-to-capability reasoning | Source/lab | Can now demonstrate? |
|---|---|---|---|---|---|
|  |  |  |  |  |  |

## Readiness gates

![Readiness evidence: explanation, implementation, diagnosis, and transfer to unseen scenarios are complementary signals, not a pass guarantee.](assets/diagrams/readiness-evidence.svg)

These are recommendations, not official eligibility rules or a guaranteed pass prediction. For each check, keep an explanation or result you can revisit. A checked box should mean you can show what you learned, not only that you read the topic.

- [ ] I have reviewed and can explain every one of the 27 blueprint rows (the objective rows in the tracker).
- [ ] I can do the blank-page prompts for each domain rather than recognize copied code.
- [ ] I have hands-on evidence for identity/configuration, container deployment/diagnosis, vector retrieval, messaging settlement (acknowledging or releasing messages), Functions, and trace/KQL analysis.
- [ ] Using the [lab portal walkthrough](03-lab-workbook.md#portal-walkthrough-create-connect-and-inspect), I can find a resource in the correct subscription, explain its paid tier and network exposure, distinguish the host's identity from the target's data grants, and locate the logs/settings that verify one SDK or CLI result. I can clean up my dedicated resources without deleting shared data. Looking at a portal screen alone is not evidence that the application works.
- [ ] Any local-only substitution is recorded; I understand which Azure-specific behavior it did not validate.
- [ ] I have used papers A/B to check understanding and guide repairs. Their easier distractors (incorrect answer options) and topic grouping do not establish readiness.
- [ ] I have attempted [mixed challenge C](09-practice-exam-c.md) without seeing its questions or answers beforehand, and can justify choices and reject the alternatives. Its suggested 34/40 and domain floors 7/9, 9/12, 8/10, 7/9 are remediation heuristics: study rules of thumb for choosing what to repair, not validated pass predictors.
- [ ] I have worked through the [six integrated cases](11-service-and-integration-scenarios.md). I can explain how identity, message acknowledgement and replay, cache/source correctness, configuration, and telemetry (logs, metrics, and traces) work across services, rather than only naming the services.
- [ ] Every wrong or guessed answer has a written explanation and a corresponding implementation/diagnostic check where applicable.
- [ ] I have opened the [official AI-200 Practice Assessment in AI Skills Navigator](https://aka.ms/AI200-PA), signed in, and investigated remaining weak areas instead of treating its questions as the live exam. This is the route linked by Microsoft's [AI-200 study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-200), not this site's 138 original questions or the separate public Microsoft Learn module assessments.
- [ ] I have rechecked the current AI-200 blueprint, appointment information, and exam policies.
- [ ] I have used the exam sandbox to learn the interface.

If a gate is not met, use the mistake table to choose a repair for that topic, carry it out, and repeat the check. Do not interpret a high total score as permission to ignore an entire domain.

No guide can guarantee a pass. These materials have not been calibrated against live exam outcomes, and no assessment has yet established your personal readiness. Unseen reasoning, hands-on diagnosis, current official preparation, and independent official assessment are stronger combined evidence than reading completion or memorized question scores.

## Exam reasoning habits

First identify the requirement. Does the search need exact results or approximate matches? Must each independent subscriber receive a message (broadcast), or should workers compete to process it? Does the app need the latest secret or a pinned version? Does an identity need management access to configure a resource, or data access to use it? Does rollback mean sending traffic to an older release, or restoring data? These are different requirements.

Then identify where the failure occurs. Check image download (image pull), process startup, readiness to receive traffic, ingress (incoming traffic routing), permissions for services the app calls, database query time, and the telemetry exporter (the component that sends monitoring data). Each layer needs different evidence and fixes; work from what the logs and measurements show.

Prefer the smallest change that meets the stated requirements. Eliminate answers that promise "exactly once" without the necessary transaction and idempotency design: work must be committed safely, and repeating an operation must not repeat its business effect. Also reject answers that equate TTL with lock renewal, remove authorization to improve retrieval, or treat a retry as a permission fix.

For multi-select, satisfy the requested number of choices. For code, check table, field, and API names; how parameter values reach the query; the vector distance or similarity metric and sort direction; matching ports and selectors (rules that use labels to find the intended workloads); and which resource or revision owns each setting. On the real exam, follow the current on-screen instructions and review restrictions.

**Microsoft's 700 passing score is scaled.** Do not translate any paper's percentage into an asserted official result.
