# Revision, remediation, and readiness

[Start page](README.md) | [Objective tracker](01-topic-based-plan.md) | [Guide](02-study-guide.md) | [Labs](03-lab-workbook.md)

Use this after a first breadth pass, not as a substitute for the guide.

## High-value distinctions

![Visual distinction: queue workers compete for work, while independent matching topic subscriptions each receive their own message stream.](assets/diagrams/broker-topology.svg)

| Do not confuse | Distinction you should explain |
|---|---|
| Image tag / digest | Movable name versus content identity |
| ACR build / deployment | Producing an artifact versus running a release |
| Revision / replica | Versioned app configuration versus executing instance |
| Application identity / image-pull identity | Data-service caller versus artifact-fetching principal; they may differ |
| Readiness / liveness / startup | Traffic eligibility versus restart signal versus startup allowance |
| App Service / Container Apps / AKS | Managed web hosting versus managed container apps versus Kubernetes control |
| Cosmos point read / query | ID plus partition-key lookup versus query execution |
| Strong / session consistency | Global ordering guarantees versus session-scoped guarantees with context |
| Vector policy / vector index | Data's vector contract versus search structure |
| Exact / ANN / quantization | Exhaustive baseline versus approximate candidate retrieval versus compressed representation |
| Cosine similarity / distance | Higher versus lower is closer under the corresponding convention |
| Metadata index / vector index | Scalar filtering/access path versus nearest-neighbor search |
| HNSW / IVFFlat | Graph/resource tradeoff versus trained lists/probes |
| Redis TTL / invalidation | Time-based expiry versus reacting to source changes |
| Queue / topic subscriptions | Competing work versus independent consumer streams |
| Message TTL / lock | Message lifetime versus active processing ownership |
| Complete / abandon / defer / dead-letter | Success versus release versus explicit later retrieval versus failed-work isolation |
| Duplicate detection / idempotency | Broker send-window deduplication versus safe repeated business effects |
| Event Grid / Service Bus | Event notification routing versus durable message-work processing patterns |
| Trigger / binding | Invocation source versus declarative resource input/output |
| Key Vault / App Configuration | Secrets versus centralized application settings |
| Secret version pin / versionless lookup | Fixed version versus current-version lookup, subject to caching |
| Refresh interval / refresh invocation | Eligibility to check versus actually asking the provider to check |
| Correlation ID / trace context | Business search key versus distributed parentage information |
| KQL count() / sum(ItemCount) | Stored rows versus supported sampling-weighted estimated source total |
| Workspace / resource query schema | AppRequests/DurationMs versus requests/duration; do not mix names |
| AppMetrics / AzureMetrics | Collected application aggregates versus supported exported platform metrics; check collection and aggregation semantics |
| Subscription rules / sessions | Message-property routing versus related-message ordering |
| Processor leases / Functions retries | Coordination/checkpoint state versus trigger-specific failure/retry policy |
| Python model / Functions runtime / extension | Different compatibility axes, not numbers that must match |

## Blank-page implementation prompts

Try each without copying. Then compare with the guide and official references.

1. Write a Python SDK client using required endpoint configuration and an appropriate credential. Explain what changes between local and hosted execution.
2. Write a Dockerfile for a health API; explain every instruction and where environment-specific values go.
3. Sketch a Kubernetes Deployment and Service with matching labels, ports, resource requests, and readiness.
4. Describe an HTTP canary rollout and a separate queue-worker KEDA rule, including auth/min/max behavior.
5. Write a partition-scoped Cosmos parameterized query and explain when a point read is better.
6. Describe a Cosmos vector policy/index pair and a bounded `VectorDistance` query.
7. Draw change-feed monitored/lease/worker/handler roles; show a replay after a crash. Explain the Python SDK caveat.
8. Write a PostgreSQL schema and tenant-filtered cosine query with the correct vector operator/operator class.
9. Explain a query plan that chooses a sequential scan for a tiny table; explain a different plan with actual I/O pressure.
10. Bound total PostgreSQL connections across autoscaled replicas. Explain when built-in PgBouncer is available.
11. Implement Redis set-with-expiry, cache-aside, and update invalidation. Identify a stale-data race.
12. Specify a Redis vector index and correctly sized binary query vector; retain tenant scope.
13. Draw queue/topic delivery and the Complete/Abandon/DLQ paths. Explain ambiguous settlement after commit.
14. Write the structure of a custom CloudEvent and describe an Event Grid subscription filter/retry/dead-letter design.
15. Create a Python v2 HTTP Function; identify trigger, optional binding, dependencies, cloud settings, and deployment requirements.
16. Explain secret rotation across the backing system, Key Vault, and consumers, including pinned versions.
17. Demonstrate App Configuration refresh with a sentinel; explain why an interval alone is insufficient.
18. Trace a queued operation across producer/consumer spans without logging sensitive payloads.
19. Write KQL for failures, p95 by time bin, and dependency correlation. Explain row multiplication and sampling.
20. Diagnose a 403 without immediately widening roles or network access.
21. Read W1/W2 task/scale configuration without notes; identify dependencies, identity, and application versus revision scope.
22. Calculate a raw float32 vector footprint and a global connection budget, including replicas/processes and deployment overlap.
23. Explain AppMetrics Sum/ItemCount and write a weighted mean; distinguish that from an exported platform metric.
24. Reproduce the stale-repopulation cache race and distinguish Redis TTL -1/-2 and expiry replacement.
25. Demonstrate a matching Service Bus property filter after removing a default true rule; explain session ordering and deferred receive.
26. Explain output-binding error timing and the retry/terminal-failure plan for a Cosmos-triggered Function.

Use [W1-W14](08-worked-implementation-examples.md) to check implementation details, not as scripts to memorize. Demonstrate W11's duplicate-operation transaction, W12's exhausted-failure recovery and tombstone replay, W13's crash/resume rotation, and W14's recall/latency/plan comparison. Cloud syntax review and local simulations do not replace evidence from your actual deployed identity/network/runtime configuration.

## Mistake classification and repair

![Remediation loop: use the original evidence to choose a failure layer, test one hypothesis, fix it, and verify the outcome.](assets/diagrams/diagnosis-loop.svg)

Do not label every error "needs more reading." Identify the failure mode.

| Mistake | Repair |
|---|---|
| Did not know the capability | Read the essential source and summarize its contract |
| Confused two valid services/features | Write the requirement that makes each correct; solve a contrasting example |
| Knew the concept but not implementation | Reproduce the smallest SDK/SQL/YAML example |
| Missed a condition in the question | Underline scope, reliability, latency, authorization, and operational constraints |
| Chose an unsafe shortcut | Identify the lost guarantee: isolation, durability, rollback, or observability |
| Could not diagnose | Name the exact evidence source, predict its result, then run the failure exercise |
| Remembered an old SDK/tier rule | Verify the live source/version; record the applicability boundary |
| Guessed correctly | Treat as a gap until you can reject the alternatives without the key |

Use this reusable error log:

| Exam/item or lab | Missing distinction | Why my choice fails | Correct requirement-to-capability reasoning | Source/lab | Can now demonstrate? |
|---|---|---|---|---|---|
|  |  |  |  |  |  |

## Readiness gates

![Readiness evidence: explanation, implementation, diagnosis, and transfer to unseen scenarios are complementary signals, not a pass guarantee.](assets/diagrams/readiness-evidence.svg)

These are recommendations, not official eligibility rules or a guaranteed pass prediction.

- [ ] Every one of the 27 blueprint rows has been reviewed and explained.
- [ ] I can do the blank-page prompts for each domain rather than recognize copied code.
- [ ] I have hands-on evidence for identity/configuration, container deployment/diagnosis, vector retrieval, messaging settlement, Functions, and trace/KQL analysis.
- [ ] Any local-only substitution is recorded; I understand which Azure-specific behavior it did not validate.
- [ ] I have used A/B as comprehension/guided diagnostics and repaired mistakes; their easier distractors and grouping do not establish readiness.
- [ ] I have attempted [mixed challenge C](09-practice-exam-c.md) unseen and can justify choices and reject the alternatives. Its suggested 34/40 and domain floors 7/9, 9/12, 8/10, 7/9 are remediation heuristics, not validated pass predictors.
- [ ] I have worked through the [six integrated cases](11-service-and-integration-scenarios.md), explaining identity, message acknowledgement/replay, cache/source correctness, configuration, and telemetry across service boundaries rather than only naming services.
- [ ] Every wrong or guessed answer has a written explanation and a corresponding implementation/diagnostic check where applicable.
- [ ] I have completed the official practice assessment and investigated remaining weak areas instead of treating its questions as the live exam.
- [ ] I have rechecked the current AI-200 blueprint, appointment information, and exam policies.
- [ ] I have used the exam sandbox to learn the interface.

If a gate is not met, remediate that topic; do not interpret a high aggregate score as permission to ignore an entire domain.

No guide can guarantee a pass. These materials have not been calibrated against live exam outcomes, and no assessment has yet established your personal readiness. Unseen reasoning, hands-on diagnosis, current official preparation, and independent official assessment are stronger combined evidence than reading completion or memorized question scores.

## Exam reasoning habits

First identify the requirement: exact versus approximate, broadcast versus competing consumers, latest versus pinned version, management access versus data access, traffic rollback versus data rollback.

Then identify the failing layer. Image pull, process startup, readiness, ingress, downstream permissions, database query time, and exporter failure require different evidence and fixes.

Prefer the smallest change that meets the stated requirements. Eliminate answers that promise "exactly once" without the necessary transaction/idempotency design, equate TTL with lock renewal, remove authorization to improve retrieval, or treat a retry as a permission fix.

For multi-select, satisfy the requested number of choices. For code, check schema/API names, parameter binding, vector metric/order, port/selector agreement, and configuration ownership. On the real exam, follow the current on-screen instructions and review restrictions.

**Microsoft's 700 passing score is scaled.** Do not translate any paper's percentage into an asserted official result.
