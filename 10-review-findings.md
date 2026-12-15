# Learning materials review: coverage, depth, and assessment

[Start page](README.md) | [Blueprint tracker](01-topic-based-plan.md) | [Worked examples](08-worked-implementation-examples.md) | [Challenge C](09-practice-exam-c.md)

## Bottom line

The original materials covered **all 27 named objectives** in the checked AI-200 blueprint (the official list of skills to study). That means each topic had a place in the materials, not that each was taught deeply enough. Several topics needed examples showing how to build and troubleshoot a solution. The original practice papers were also too easy to treat as strong evidence of exam readiness.

The review history below records additions including **14 worked sections**, deeper service explanations, three 40-question papers, six integrated cases, and deployment/recovery exercises. The later curriculum repair addressed answer-length clues and implementation gaps described below. These remain learning resources, not a guarantee of passing.

**How to read this history:** Coverage asks, “Is the topic included?” Depth asks, “Does the explanation teach how it works, when to use it, and what can go wrong?” Readiness asks, “Can I apply it independently to an unfamiliar problem?” A topic count answers only the first question.

Each section records the changes and checks reported at that stage. Words such as “now” refer to that stage, not a fresh verification today. Later stages may add pages or tests, or intentionally change earlier content. The counts are historical snapshots, not results from a new test run for this editorial review. A local check runs on the authoring machine; it does not show that an Azure service was deployed or tested.

## Content, diagrams, and highlights review: 15 December 2026

This follow-up checked the live course structure, all 36 lesson mappings, the relevant teaching in the 65 already-cited Learn references, our additional examples and practice, and all 65 authored diagrams. It is a bounded teaching review, not a mirror of every article reachable from Azure documentation.

| Reference group | Reviewed | Already covered for the lesson's purpose | Gaps repaired | Intentionally linked-only |
|---|---:|---:|---:|---:|
| Container hosting and backend integration | 30 | 13 | 13 | 4 |
| Data, identity, configuration, and monitoring | 30 | 18 | 10 | 2 |
| Course, exam, relational-prerequisite, and Blob-journal references | 5 | 5 | 0 | 0 |

“Covered” means the relevant concept or operation is already taught, not that every sentence, method, screenshot, or platform variant has been copied. The six linked-only references are broad documentation/CLI indexes, a plan-specific deployment walkthrough, and an optional agent-memory tutorial, not missing course units. The relational module's four substantive teaching units are selected; its landing-page overview is not another Azure exam objective. The Blob upload comparison concerns W12's Python upload, data-role, and overwrite contract, not every optional tier, tag, or manual block-staging example.

The official course still contains **nine paths, 28 modules, and 228 units**, with **535 code blocks** and **138 public module-assessment questions**. Its 28 lab instruction pages, 665 lab code blocks, 27 starter ZIPs, and two distinct exercise-button image files were rechecked. No missing instruction was found within that course snapshot. Assessment Markdown rendering was repaired in 17 module pages, and revision, include, media, and license provenance was strengthened.

**Primary-reading gaps repaired:** 24 licensed documentation selections now add the missing ACR task dependency examples, Service Bus lock/session/filter details, Event Grid retry/filter/validation contracts, Functions trigger/retry rules, Container Apps secret refresh and connectivity diagnosis, Cosmos diagnostics/read costs/vector concepts, PostgreSQL pooling, Redis vector concepts, Key Vault retrieval/platform references, App Configuration provider/refresh examples, and supported existing-distro telemetry options. Two reference images are included locally. Each reading identifies its source, revision, license, and any historical limitations; a current live page was not silently replaced by an unqualified older public copy.

The rebuilt lessons contain **227 official unit/section placements** and **1,008 displayed official code blocks**. Their decoded instructional text and exact code whitespace were compared with the selected local sources. Repeated readings count as repeated placements, not distinct articles. This is preservation evidence, not proof that those examples run against Azure.

**Python:** all P1-P16 were rechecked. P7 now includes the genuine async-credential lifetime section; P12 compares the current Functions v2 route handler with the explicitly legacy v1 example and our separate local standard-library exercise. P14 selects query/transaction teaching without unrelated SQL provisioning. Endpoint-port validation and the worked testing explanation were improved. Visible source notes identify upstream sample defects, historical runtime statements, and prerequisites before readers reach the collapsed annotations. JSON conversion, general iterator explanations, and bounded concurrency still rely partly on clearly identified authored teaching.

**Additional material:** eight diagrams were corrected, including Key Vault reference resolution, Event Grid publication/delivery boundaries, Service Bus settlement, consistency, pooling, and arrow/label issues. Diagram filenames and the total of 65 remain unchanged. Labs and worked examples now make deployment identities, source-account preparation, and replay checkpoints clearer. Six unscored integration checkpoints live in readiness review, with working links from the case simulator; they are not silently discarded by the exam parser. All 138 original scored questions, including the 18 case questions, remain intact. The separate [official Practice Assessment](https://aka.ms/AI200-PA) requires sign-in.

**Highlights:** the previous toggle only affected 38 marks inside closed extra explanations, so readers could see no change in the main reading. There are now 45 guide-selected prose excerpts across all 36 primary readings. The control shows or hides these preset marks; it does not save text selected by the reader. Source wording and code stay unchanged, code is not highlighted by this control, and the existing browser preference is preserved rather than forcibly turned on.

The unchanged limits matter: no Azure deployment, live service call, benchmark, downloaded starter project, or telemetry export was executed in this review. Videos, account-specific portal behavior, and unrelated branches of reference documentation are not reproduced. Historical source qualifications remain visible, and neither coverage counts nor local checks guarantee an exam pass.

## Source-first page correction: 15 December 2026

The reader correctly identified that the previous pass still showed our old material first. It expanded the annotations but did not make the portal's teaching the starting point. The source-first correction changes the actual lesson output rather than adding another introductory paragraph or another link to the companion.

Each HTML lesson selects local Microsoft Learn material through a page-specific source manifest. Its official text and examples appear before our content, with attribution, a source link, a recorded revision, and the applicable license. Our existing explanations, diagrams, runnable local exercises, and troubleshooting notes remain in a separately labeled **Extra explanation, diagrams, and practice** section below, initially collapsed. Lesson URLs and completion identities remain unchanged. The full-guide HTML uses the same ordering; the editable Markdown remains the annotation source.

Python foundation material and Azure course material require different selections: a Python SDK concept article is not automatically a beginner language lesson, and a module introduction is not a substitute for its detailed teaching units. The page mappings identify the actual sources and any scope qualifications rather than claiming that a short summary reproduces the portal. The original practice papers and worked applications stay original material, not purported Microsoft exam questions.

The rebuilt 36 lesson pages contain **195 official unit/section placements**, counting units reused on related pages. Their instructional text and **938 displayed official code blocks** were compared with the selected local sources; code indentation and whitespace were retained. These are reading placements, not 195 distinct modules or 938 executed examples.

Some Python topics still need the annotated teaching layer. No suitable standalone beginner Learn unit was verified for JSON conversion or bounded concurrency; their source-first readings cover related prerequisites rather than claiming to teach those topics completely. P12's imported Python HTTP-handler example uses the Functions legacy v1 model, explicitly identified on the page; it is not presented as the same implementation as our local standard-library API exercise.

Source-first presentation does not prove that every relevant documentation page, portal feature, video, or cloud exercise has been imported or executed. The dated completeness inventory below still describes the separate Azure course snapshot; the selected lesson material is an additional reading arrangement, not a claim that the 65 linked reference pages have all been reproduced.

## Teaching-depth follow-up: 15 December 2026

This review addresses a different problem from source preservation: a faithful source copy does not automatically explain unfamiliar concepts to a beginner. Six parallel teaching passes expanded the authored guide for a reader with AI-900/AZ-900 knowledge, without assuming previous Python or backend-development proficiency. The official reading companion stays separate and unchanged.

The teaching pattern is **purpose, vocabulary, mechanism, example, result, failure, and explanation**. Define a term before using it to explain another term. Walk through the existing code instead of assuming the reader can infer the important steps. Explain why a result occurs, how to recognize a failure, and what evidence would justify a fix. Checkpoints need reasoned answers, not just an instruction to learn more elsewhere. Microsoft's [simple and human voice guidance](https://learn.microsoft.com/en-us/style-guide/brand-voice-above-all-simple-human) and [step-by-step instruction guidance](https://learn.microsoft.com/en-us/style-guide/procedures-instructions/writing-step-by-step-instructions) inform the writing style; they are not technical evidence for service behavior.

Python P1-P16 now include fuller execution traces, everyday mental models, input/output explanations, practical diagnostics, and reasoning behind the checks. The Azure chapters follow document-processing/search scenarios across container hosting, data, integration, identity, configuration, and observability. They explain service boundaries and walk through existing examples rather than asking the reader to infer the mechanism from short exam notes.

The teaching layer now also introduces dynamic sessions, Redis pub/sub and Streams, Durable Functions, Web PubSub, the Functions MCP exercise, feature-flag evaluation, and telemetry visualization/alerting. These are additions to the dated gaps below, not new claims about exam-domain weights or full lab equivalence. Links beside the explanations identify the official technical sources.

This pass does not turn the beginner guide into a certification-exam guarantee or a complete replica of every documentation reference. Existing runnable examples, code blocks, lesson identities, and hosting/version qualifications were retained. Newly explained course extensions stay distinguishable from explicitly named blueprint objectives. The 11 December inventory below remains a dated record of the source import, not a claim that all subsequent teaching work was already complete. The 65 reference pages remain linked-only rather than an exhaustively reproduced documentation library; Azure examples have not been executed against a subscription.

## Official course completeness review: 11 December 2026

**The earlier guide was not a complete copy of Microsoft Learn.** Mapping 27 blueprint objectives did not establish that it contained every course explanation, code sample, example, or image. This review uses the agreed finite scope: the nine learning paths linked by [AI-200T00](https://learn.microsoft.com/en-us/training/courses/ai-200t00), all their modules/units, and the relevant sections of the 65 Microsoft Learn URLs already cited in our reference library. It does not recursively include every linked Azure article.

The [official reading companion](assets/official-learn/index.html) now provides a separate source layer instead of silently mixing Microsoft's words into our beginner lessons. The original guide, worked examples, practice papers, and learning progress remain separate.

| Material | Observed scope | Current local status |
|---|---:|---|
| Official course | 9 paths, 28 modules, 228 units | Unit text and rendered code included, organized into 28 module pages |
| Course code | 535 rendered code blocks | Preserved; individual block hashes recorded against the fetched source |
| Course images | 28 image occurrences, 2 distinct files | Included locally; all are exercise-launch buttons, not 28 teaching diagrams |
| Public module assessments | 138 questions | Included with choices and expandable official explanations from the licensed public YAML source |
| Linked official exercises | 28 instruction pages, 665 code blocks | Included as local lab pages; course launch buttons lead to these copies |
| Directly referenced lab downloads | 27 starter ZIPs | Included locally with the lab repository's MIT notice; not executed |
| Instructional images in those lab articles | 0 image elements observed | None found in the article bodies; unrelated site logos/navigation were not imported |
| Existing Microsoft Learn documentation references | 65 URLs | Indexed with source/revision metadata; not imported or exhaustively compared section by section |

**What was missing from our beginner teaching:** the official course includes complete modules on Container Apps dynamic sessions, Redis event messaging, Durable Functions, and Web PubSub that our authored lessons did not teach. Those official chapters are available locally now, but this does not mean they have received our beginner-friendly explanations, diagrams, exercises, or original scenario questions.

| Course area | Corresponding authored material | Depth/parity finding |
|---|---|---|
| ACR; App Service; App Service sidecars | Container lessons 2.1-2.2, W1, L2-L3 | Shared concepts, but the original classic-container lab is not the official sidecar/model-server exercise |
| Container Apps deploy/manage/scale/dynamic sessions | Container lesson 2.3, W2, L4 | Deployment/revisions/scaling overlap; no authored dynamic-session module |
| AKS deploy/configure/monitor | Container lesson 2.4, L5 | A lesson/lab is not equivalent to all three official modules; use the official configuration and monitoring chapters too |
| Cosmos DB build/query/vector/performance | Data lesson 3.2, W3/W12, L8 | Overlap does not establish parity with all query/index/vector examples |
| PostgreSQL build/query/vector/optimization | Data lesson 3.3, W4, L9 | Selected implementation examples are not the complete official SQL/retrieval/performance curriculum |
| Managed Redis operations/messaging/vector storage | Data lesson 3.4, W5, L10 | Cache/vector coverage exists; no authored Redis pub/sub and Streams module |
| Service Bus; Event Grid; Functions; Durable Functions; Web PubSub | Integration lessons 4.1-4.3, W6-W8/W11-W12, L6-L8 | The Functions lab is not the official MCP-server exercise; Durable Functions and Web PubSub teaching is missing |
| Key Vault; App Configuration | Lessons 5.2-5.3, W9, L1 | Shared topics, not proof that every official secret/setting/feature-flag example has an authored equivalent |
| OpenTelemetry; telemetry analysis | Lessons 5.4-5.5, W10, L11 | Shared topics, not equivalence to all official analysis, visualization, and alerting content |

These are course groupings, not a claim that Microsoft added new exam domains or explicitly named every course feature in the blueprint. The source layer helps avoid losing details while we continue improving explanations. The table is a conservative module-level comparison, not a sentence-by-sentence equivalence certification.

**Licensing evidence:** the initially discovered private `MicrosoftDocs/learn-pr` URLs did not establish reuse permission. The corresponding public [MicrosoftDocs/learn repository](https://github.com/MicrosoftDocs/learn) does: its [notices](assets/official-learn/ThirdPartyNotices) explicitly license documentation/content under [CC BY 4.0](assets/official-learn/LICENSE) and code under [MIT](assets/official-learn/LICENSE-CODE). The [MicrosoftLearning/mslearn-azure-ai lab repository](https://github.com/MicrosoftLearning/mslearn-azure-ai) has a separate [MIT license](assets/official-learn/LICENSE-LABS). Those notices and source links are retained. The public source UID was checked for every course unit; both the published Learn revision and pinned public source revision are recorded rather than assumed to be the same commit.

**Changes to the official presentation:** local navigation, heading levels, and layout replace the portal shell. All rendered language/tab variants remain visible. Inactive completion badges and video-tab prompts are removed, and public-source assessments are rendered with expandable explanations. Unclosed placeholders in the published lab HTML are displayed as text instead of being lost as unknown tags. Code blocks are not rewritten. Lab commands still contain their original online download URLs; separate links expose the local starter ZIPs. This copy does not silently reconcile changing service recommendations: for example, compare the training's OpenTelemetry package with the newer product-documentation recommendation explained in our guide.

**Remaining completeness limits:** this is not yet a complete offline collection of the agreed course-plus-reference scope. The 65 cited documentation pages remain linked-only; their relevant sections, snippets, examples, and images still need detailed comparison and source-specific reuse checks. A license in one repository does not automatically cover another repository or a third-party image. Live account/progress features, video players, and recursively linked documentation are outside the static copy. The public training assessments are not the certification exam, Microsoft's separate practice assessment, or an exam dump.

**Execution boundary:** imported code and starter files are reading materials, not evidence that an Azure deployment works. No official lab, downloaded starter project, chargeable resource, or remote telemetry export was run for this import. Do not equate preserved text, passing local preservation checks, or an objective checklist with guaranteed exam readiness.

## Source-validation follow-up on the beginner draft

The beginner-language review and the app's automated checks did **not** establish factual accuracy. After a reader challenged the mixed relational/container illustration, a separate pass compared the blueprint and selected high-risk product claims with Microsoft Learn. This is a bounded claim-level check, not certification that every sentence or cloud recipe has been verified.

| Finding | Correction and primary source |
|---|---|
| A side-by-side relational database/container-runtime diagram implied an unhelpful comparison | Split the existing lesson into two prerequisite explanations and two diagrams. A containerized app can call a database; the technologies are not competing storage options. Grounded in [relational concepts](https://learn.microsoft.com/en-us/training/modules/explore-relational-data-offerings/) and [container concepts](https://learn.microsoft.com/en-us/virtualization/windowscontainers/about/). The lesson URL and completion identity remain unchanged. |
| "Container = running process" and universal kernel/storage shorthand hid important boundaries | Describe an isolated image instance that can be running or stopped, with one or more processes. Scope kernel sharing to the Linux examples and distinguish writable-layer removal from persistent mounted storage. Microsoft documents [Windows isolation variants](https://learn.microsoft.com/en-us/virtualization/windowscontainers/manage-containers/hyperv-container). |
| App Service's Linux persistence default was stated without its hosting model | Scope the disabled-by-default rule to [classic custom containers](https://learn.microsoft.com/en-us/azure/app-service/configure-custom-container). [Sidecar-enabled apps](https://learn.microsoft.com/en-us/azure/app-service/configure-sidecar) have a default /home mount unless disabled, and their additional shared volumes are non-persistent. Also distinguish their port/routing settings. |
| The Cosmos read-override statement was too broad | Separate the traditional weaker-read override from Preview ReadConsistencyStrategy for supported .NET/Java clients in Direct mode. Do not imply Python supports that Preview API. See [manage consistency](https://learn.microsoft.com/en-us/azure/cosmos-db/how-to-manage-consistency). |
| OpenTelemetry described multiple paths without naming the new-adoption recommendation | Name microsoft-opentelemetry and its initializer, retain the explicitly labeled supported Azure Monitor package example, and warn against initializing both. Microsoft's [enablement guidance](https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-enable?tabs=python) says existing Azure Monitor Distro users need no action. |
| Functions decorators were described as annotations | Distinguish @ decorators that register triggers/bindings from Python type annotations, following the [Python developer reference](https://learn.microsoft.com/en-us/azure/azure-functions/functions-reference-python). |
| The release visual said "publish the digest" while W1 actually pushes a tagged image | Say "publish the tested image," then record its digest for deployment. Separate [task push syntax](https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-reference-yaml) from [digest-based artifact identity](https://learn.microsoft.com/en-us/azure/container-registry/container-registry-concepts). |

The source pass also checked these particular claims without finding a contradiction in the documented context: ACR repository ABAC versus legacy roles and task dependencies; Container Apps revision-scope versus app-scope settings and non-HTTP event scaling; Cosmos vector-index limits and change-feed processor SDK support; PostgreSQL pgvector/DiskANN and PgBouncer limitations; Managed Redis vector prerequisites; Service Bus settlement and property filters; Event Grid webhook retry exceptions; Functions output-binding/retry boundaries; App Service Key Vault reference refresh; Python App Configuration refresh; and the AppRequests/AppMetrics/AzureMetrics fields and KQL leftsemi behavior used in the guide. The reference library links their individual sources. This does not independently verify every question's answer key or every SDK argument.

**Execution boundary:** reading documentation is not running a deployment. No Azure service, Docker workload, PostgreSQL/pgvector benchmark, or remote telemetry export was executed in this source-validation pass. Local SQL/app checks can verify their own results and rendering, not those external service guarantees. Product version, connection mode, hosting model, and Preview status remain part of each claim.

## What the review found and changed

| Finding | Repair | Where to demonstrate it |
|---|---|---|
| ACR Tasks and KEDA were easier to describe than configure | Show dependencies between build, test, and image-push steps in Azure Container Registry (ACR) Tasks; show where event-scaling settings belong and which identity KEDA (Kubernetes Event-driven Autoscaling) uses | W1-W2; L2/L4 |
| Cosmos coverage needed more SDK execution/cost detail | Show SDK (software development kit) calls for upsert (insert or update), point read (fetch one item by its identifiers), and parameterized vector query; explain lazy iteration (fetching results as needed), per-response request unit (RU) accounting, and all five consistency levels | W3; guide 3.2; L8 |
| PostgreSQL client/pool lifecycle and sizing needed concrete reasoning | Show a vector adapter/driver query, cleanup in the configure callback, a bounded pool of reusable connections, and connection totals across replicas; calculate float32 vector memory | W4; guide 3.3; L9 |
| Sequential invalidation examples understated cache races | Show a repeatable case where overlapping operations refill a cache with old data; explain the version-pointer limitation, expiry replacement, and time-to-live (TTL) values -1/-2 | W5; guide 3.4; L10 |
| Messaging needed actual settlement and routing mechanics | Show send/receive/renew/complete, a local transaction that records an operation and its effect together, and dead-letter queue (DLQ) selection; explain property filters/default rule, ordered message sessions, and deferral for later retrieval | W6; guide 4.1; L6 |
| Functions needed binding configuration and correct retry boundaries | Configure an HTTP output binding (a declared output connection), identity-setting prefix, and Cosmos trigger/lease coordination; distinguish code's programming model, execution runtime, and service extensions; explain who retries and when output-binding errors occur | W7; guide 4.3; L7/L8 |
| Event Grid needed a custom publisher and validation distinction | Send a CloudEvent with the SDK, configure a subscription advanced filter, and distinguish webhook validation for CloudEvents versus Event Grid schema (the event format) | W8; guide 4.2; L7 |
| Configuration and rotation needed platform-specific detail | Explain ordered label overrides and repeated sentinel checks (a setting signals a refresh); separate finding a vault secret from permission to read it; distinguish cached App Service references from direct SDK reads | W9; guide 5.2-5.3; L1 |
| Observability covered request logs more deeply than metric aggregates | Show local trace spans (records of individual operations), including context injection/extraction and errors; add AppMetrics/AzureMetrics queries and a weighted-mean exercise for combined measurements | W10; guide 5.4-5.5; L11 |
| Many A/B distractors (incorrect answer options) were trivially unrelated | Reclassified A/B as foundation/guided checks for learning gaps; added mixed C with closer alternatives, numerical reasoning, and decisions about implementation limits and failures | A/B introductions; challenge C |
| A/B score thresholds could be mistaken for proof of readiness | Separated comprehension from unseen reasoning, practical evidence and official assessment; removed unsupported actual-question-count comparison | README; readiness guide |

The additional detail teaches permissions (authorization), container environments and incoming traffic (ingress), Cosmos indexes that combine fields and context that preserves session consistency, Service Bus filtering and ordered sessions, and the difference between SDK code and platform behavior. These deepen existing objectives; they are not claims of new exam domains.

## Coverage check

The [objective tracker](01-topic-based-plan.md) contains one row per locally labeled objective and shows where its guide explanation, lab, and source can be found. C/D/I/S are the tracker's objective IDs, W identifies a worked example, and L identifies a lab. These local labels help you find material; they are not additional official exam objectives.

| Blueprint group | Mapped objectives | Follow-up depth |
|---|---:|---|
| Containers: C1-C7 | 7 | W1-W2; image permissions, ingress/network layers and release limits |
| Data services: D1-D12 | 12 | W3-W5, W7; SDKs, vector metrics, sizing, cache and feed failure behavior |
| Integration: I1-I4 | 4 | W6-W8; settlement, events, bindings and deployment configuration |
| Security/observability: S1-S4 | 4 | W9-W10 and guide 5; authorization, refresh, propagation and metrics |

At this stage, each paper had 9 container, 12 data, 10 integration and 9 security/observability items. The new mixed paper also mapped all 27 objectives at least once, counting secondary mappings (additional objectives tested by the same question). This shows where topics appear, not how deeply they are tested or whether a learner is ready.

## Follow-up: single-service versus integrated scenarios

A further question-by-question review found focused scenarios for all main services within the study scope. Cross-service questions were already present, such as B Q6 (scaling/PostgreSQL), C Q10 (Functions/Service Bus), C Q13 (App Service/Key Vault), and C Q31 (App Configuration/Key Vault). There were fewer longer workflows showing services working together, particularly Event Grid handing work to another service, Cosmos changes updating Redis, and Azure Kubernetes Service (AKS) retrieval with caching.

The [service map and integrated cases](11-service-and-integration-scenarios.md) added explicit question locations per service and six cases with 18 questions. They cover release identity/secrets, queue processing/database capacity, changes updating derived data (change-feed projections), notification-to-message routing, cached retrieval that keeps each tenant's data separate, and configuration/observability. The three papers remained 120 questions; the separate case supplement brought the total to 138.

## Follow-up audit: answer cues and executable implementation depth

The later independent review found no missing main topic group, but four weaknesses remained after the mobile-only release. Here, “executable” means code supplied for running and checking, not evidence that every example was run against Azure. The following are **content repairs**, not claims that an Azure deployment has been completed.

| Open finding | Repair now included | Location |
|---|---|---|
| Correct answers were often conspicuously longer | Rewrote options using related service mechanisms; kept 138 questions and objective mappings; aligned answer explanations; added ACR YAML configuration, connection-pool code, and database query-plan interpretation within C | A/B/C and all six cases |
| Hosting exercises left essential construction/configuration to the learner | Supplied a complete continuously running worker, requirements, and Dockerfile; shared PostgreSQL operation ledger/effect; App Service classic hosting route; Azure Container Apps (ACA) HTTP revisions and event-scaled worker; local Function project and Flex hosting/user-assigned managed identity (UAMI) publishing and event-filter recipe | W11; L3/L4/L7 |
| Change handling only logged batches; credential rotation was a sketch | Added a retry-enabled Cosmos trigger, durable Blob batch journal (a stored record for recovery), an atomic source-version projection update, pending-batch recovery, and comparison with the source to repair missed changes; persistent synthetic credential rotation with crash/resume and prevention of early credential retirement | W12/W13; L1/L8 |
| Four rows could not teach performance tuning; DiskANN/sizing explanations were thin | Added a repeatable 12,000-row/30-query exact-versus-approximate nearest neighbor (ANN) benchmark, filtered recall@10, p50/p95, actual query-plan checks, explained buffer/filter reasoning, an Azure SKU (resource tier/size) change exercise, and a version-qualified pg_diskann comparison | W14; guide 3.3; L9 |

The review tested whether answer length alone could reveal the key, without understanding the topic. Its original strategy selected the longest option, or the two longest for Choose TWO. The table records the results before and after that repair; it is not a fresh measurement of later edits:

| Bank | Before | After | Shortest-option strategy after |
|---|---:|---:|---:|
| A | 24/40 (60%) | 5/40 (12.5%) | 9/40 (22.5%) |
| B | 34/40 (85%) | 12/40 (30%) | 10/40 (25%) |
| C | 30/40 (75%) | 10/40 (25%) | 4/40 (10%) |
| Cases | 17/18 (94.4%) | 2/18 (11.1%) | 1/18 (5.6%) |

The measurement removes Markdown emphasis/code markers, counts visible option characters, and breaks equal-length ties by displayed order. Choose TWO uses the selection count stated in the question, not information from the answer key. Regression checks (repeatable tests intended to catch a problem returning) cover both length extremes and repeated single-answer **length ranks**: where the correct answer sits when options are ordered by length. Simply changing a longest-answer clue into a shortest/middle-answer clue does not count as repair. These checks are a modest authoring safeguard, **not psychometric calibration**—a statistical study of question difficulty and how well scores measure ability—or proof that all wording clues are absent. Foundation/guided questions remain intentionally easier than the mixed challenge.

Local code checks covered malformed worker input, rollback of an operation claim and its effect together, duplicate/conflicting operations, old projection versions, tenant boundaries, tombstones (retained deletion records), equal-version conflicts, pending-journal recovery, journal failure, and staged credential rotation that survives a restart. The worker/projection DML (SQL that changes stored data) ran against a **SQLite SQL-compatible harness**, a test setup that can run the relevant SQL. It is not a PostgreSQL emulator. This checked the documented rules for transactions and versions, but not simultaneous operations through the psycopg PostgreSQL driver, Azure bindings, or Blob SDK behavior. Complete Python files were also syntax-checked; that catches invalid Python structure, not every runtime failure.

At that curriculum-repair stage, the browser suite (a group of automated browser tests) again exercised all **138 questions** with submission-only explanations, intentional wrong/incomplete answers, locked submissions, and separate test-only save/recovery flows. It checked **91 page/viewport combinations** (a viewport is the browser's visible page area), decoded all **64 diagrams**, and retained the phone typography/200%-text and bookmark/resume behavior without changing real saved progress. That stage passed **32 Python checks** and **17 Node checks**. These are authoring/app checks, not live exam or cloud-service validation.

**Remaining execution boundary:** no Azure resources were provisioned for these repairs. Docker was installed on the authoring machine but its Linux engine was not running; neither a PostgreSQL/pgvector performance run nor live cloud deployment was performed. The benchmark reports real measurements **when the learner runs it**, not prefilled speedups. Recall@10 measures how many of the exact search's top ten results the approximate search finds; p50/p95 describe the middle and 95th-percentile timings. These are measurements to collect, not promised results. Azure command/identity recipes were checked against linked Microsoft documentation, not executed in a subscription. Actual region/SKU availability, SDK versions, delays before role changes take effect, network paths, costs, and operational restart/rollback behavior still require your lab evidence.

W12 also makes the hard recovery limit explicit: if a failure prevents even recording a batch in the journal, replaying pending Blob records alone cannot repair it. Compare the derived data with the authoritative current source and repair differences, retaining deletion records. This recovers the latest state, not every change along the way. If every intermediate historical operation must be preserved, use a different event-log/outbox design that durably records those operations for later delivery.

## HTML experience review

**Review history:** This section records the interface and its starting set of 14 diagrams. The later visual-teaching expansion documented below brought the recorded total to 64 unique diagrams. The two counts describe different stages.

The [Exam Center](12-exam-center.md) is the explicit entry point for all four interactive sets. It is always available in the compact top navigation. A paper opens with prominent Start/Resume controls, not a long reading introduction.

The browser review exercised all **138 questions** through answering, navigation, flags, review, final confirmation, submission, and explanations. Deliberately wrong, incomplete, and blank responses checked total scores and scores by topic group. It checked that all explanations open after submission and submitted choices are locked. Review and result filters, restart confirmation, reload/resume, blocked browser storage, damaged saves, code copying, and manual copying when automatic copying fails were also exercised. These used isolated test frames (separate browser test areas) without changing real saved answers or using the operating-system clipboard.

The review fixed resume behavior involving an outdated URL fragment (the `#` section link), save warnings that remained after confirmed replacement, and repeated scenario-heading IDs in results. Question banks are stored as inactive HTML templates: disabled JavaScript or a known invalid bank produces an explicit notice, not a displayed static answer key. This controls what the page displays; it is not anti-cheating protection. Offline answers remain inspectable in the source.

At this stage, the guide and six integrated cases included **14 local SVG diagrams** (scalable vector graphics), including the Python/API request/response flow. Each was checked for loading, readable layout, and text available to assistive technology. Case diagrams restate the supplied architecture rather than revealing the answers. Phone, intermediate, and desktop layouts were checked at 390, 900, and 1280 pixels, including long code samples and the case-6 diagram. Checks also confirmed that generated HTML preserved study-source code blocks and question/answer mappings.

These are interface and content-preservation checks, not a validation of live Azure deployments or a calibration against Microsoft's exam difficulty.

## Self-contained Python/API foundation

This stage replaced the short prerequisite checklist with **P1-P16**: each item gained an explanation, examples or a worked contract (the inputs, outputs, and behavior a caller can rely on), and guidance on failures and decisions. The chapter supplies three complete files using Python's standard library: an API reachable only on your own machine (loopback), a JSON client that reads results page by page (pagination), and GET retries with a fixed stopping limit. It includes expected outputs, commands that deliberately test failure cases, and ten teaching-checkpoint questions with worked solutions. These checkpoint questions were separate from the 138-question exam bank, which this stage did not change.

Local checks ran the documented snippets/files. They covered missing pages or unexpected data structure, invalid configuration, response-size limits, resource cleanup, and safe parameter binding (sending query values separately from SQL text). They also covered 400/404/415/503 HTTP error responses, malformed JSON, retries that recover or reach their limit, and retry-header budgets that keep server-requested waits within the allowed time. No Azure service or external package is needed for this chapter. Python references are optional broader reading, not a substitute for explanations in the chapter.

## Visual + text teaching review

The expansion added **50 concept visuals**, bringing the total to **64 unique offline SVG diagrams**. All **43 leaf teaching sections** (the guide's most specific teaching sections) gained a visual explanation, including every P1-P16 lesson. Across the recorded additions, all **13 labs** and **14 worked-example sections** have visual maps; W11-W14 reuse the relevant established diagrams. The plan and readiness guide include visuals for studying, finding learning gaps, and checking readiness.

The visuals use different forms for different ideas: request/response sequences, decision branches, timelines of resource use and overlapping cache updates, and paired retrieval paths. Other diagrams show queue-versus-topic connections, how traced operations relate to their parent operation, vector geometry, search-index structures, and capacity/weighted-mean calculations. The new diagrams fit the reading column rather than requiring sideways scrolling; captions and full-size links remain available. Full explanations, code, tables, and references follow the visual overviews.

Phone review also found that the sticky contents panel could cover the diagram or its title after jumping to a section. On narrow screens the contents now scroll with the document instead of covering the lesson; the desktop PDF-style sidebar remains sticky and collapsible.

The numeric charts distinguish planning calculations and synthetic (made-up for teaching) examples from measured performance. The vector plot is an explicitly synthetic 2D mathematical example, not evidence of embedding quality. The async timeline shows overlapping waits for input/output (I/O), with at most two operations in progress. It does not show simultaneous CPU computation or a measured response-time improvement. The capstone shows one chosen vector store, not three mandatory deployments.

At the time of that visual expansion, preservation checks (comparisons to detect unintended content changes) compared all 13 Markdown sources with the pre-expansion snapshot, and the four exam banks were unchanged. The later answer-cue repair above intentionally rewrote those banks. The earlier browser review decoded all 64 diagrams, checked 1,000 SVG text bounds and panel containment (whether labels fit their diagram areas), and exercised layouts at 390, 900, and 1280 pixels across nine pages.

## Responsive layout and static deployment review

The expanded responsive review (checking how pages adapt to screen width) covered **all 13 pages** at **320, 390, 768, 900, 1024, 1280, and 1440 pixels**: 91 page/viewport combinations. It also checked the start, question, review, confirmation, and results layouts for each exam set. No sideways overflow of the whole page was found in those checks. Wide code, tables, and original architecture maps retain scrolling within their own areas; compact concept diagrams fit the content column.

The Vercel configuration uses the Other framework preset and a Node build with no external package dependencies. It copies existing HTML and public assets (files such as styles and diagrams) into `dist`, the output folder. It does not depend on the session's Python authoring tools. Build checks verified which files become public, removal of old output, and a clear failure if a required input is missing. A temporary local HTTP server confirmed that all 13 built pages and their linked local files load, while Markdown, tests, and build configuration are not public. The server was stopped after the check.

This confirmed the local static build (pages prepared for serving as files), not a completed Vercel deployment. Deployment still requires the user's Vercel sign-in and project selection. Attempts remain browser/origin-local: saved in that browser for that site address, not synchronized through an account. Hosting does not run the embedded Python examples or provision Azure resources.

## Mobile-first bookmarks and reading resume

This stage made the phone layout the starting point: a compact Exams/Saved/Menu header, single-column content, collapsed inline contents, and at least 44-pixel primary touch controls. Tablet and desktop layouts add space at defined minimum widths (breakpoints), rather than squeezing a desktop layout onto a phone. A sticky reading toolbar stays available while scrolling and keeps the current section's Save and Top controls nearby; section headings also have independently toggled bookmark icons.

Saved added section bookmarks and separate reading history for all seven reading documents at that stage. The overview's Continue reading card opens the most recent document. Automatic resume records the section and how far through it you were; a section link you deliberately open takes priority. Exam attempts and question flags are stored independently. Bookmark labels are treated as text, not executable page markup; stored paths are restricted to reading documents. Damaged or incompatible saved data is rejected rather than silently replaced.

The built site's browser review repeated the 91 page/viewport checks, all 138 questions and explanations, and all 64 diagrams. Reading-specific checks covered adding/toggling/removing bookmarks, updates between tabs without overwriting newer saves, keyboard focus in dialogs, and resuming partway through a section after reload. They also covered section-link priority, the overview resume link, dialog fit on landscape phones, malformed section links, blocked storage, and confirmed damaged-data recovery without changing exam attempts. Test frames used separate storage; real saved answers and reading data were left untouched. Reserved scrollbar space prevents the reading text from shifting when Saved opens.

This stage also made authoring scripts find files relative to the repository, fixed Python dependency versions, and kept the `.build` conversion manifest (a record of conversion inputs/outputs) out of version control. Vercel still uses only the dependency-free Node build and committed HTML. The production build updates content-based asset hashes without changing source files, so an edited asset gets a new cache key rather than reusing the old one.

These are local browser/build checks, not a published Vercel deployment or cross-device synchronization. Progress remains browser/origin-local.

## Topic-sized lessons and explicit learning progress

This stage changed the guide's HTML entry point to a dashboard linking **36 lessons** across the foundation and four exam domains. Python P1-P16 gained individual pages; each Azure service/topic keeps its related subsections together. All explanations, code, diagrams, tables, and checkpoint solutions remain available, including a full-guide reference/print version. Chapter overviews preserve the original introductory context.

You mark a lesson complete yourself and can undo that choice; scrolling does not mark completion. Overall/chapter totals, lesson cards, and Continue learning use the same learning-progress record, stored separately from other browser data. Selected highlighter marks identify key points in every lesson. The app remembers whether you show these marks; turning them off hides no text. Storage errors show that progress is unavailable rather than inventing zero completion. Replacing damaged progress requires confirmation and leaves bookmarks and exam attempts alone.

Older guide-section links and Saved links open the corresponding new lessons. Old bookmarks remain selected/removable there, and old reading positions can resume partway through the matching lesson. The dashboard does not overwrite a saved guide position. This data stays in that browser for that site address. It is not account sync, an estimate of topic mastery, or evidence of a published deployment.

The expanded browser review covered **50 pages at seven widths: 350 page/viewport combinations**, plus 200%-text checks (doubling text size) for the full guide and each lesson on phones. It repeated all 138 questions, 64 diagrams, and 1,000 SVG text-bound checks. New isolated checks covered reversible completion, chapter/overall totals, continuation, reload, updates between tabs, highlighter visibility and light/dark contrast, and clear storage failures. They also checked that resetting one kind of data leaves others alone, older lesson/chapter-introduction positions still resume, and lessons can be read without JavaScript. Real saved progress and the system clipboard were unchanged by these tests.

At this stage, the suites passed **34 Python checks** and **22 Node checks** (Node runs the JavaScript build/test tools). Preservation checks reconstructed the original rendered guide in order, retained its code samples, and required a selected key point in each lesson. HTML validation checked all 50 pages, local links/anchors (section-link targets), original code/tables, and assessment counts. The Node-only static build included all 36 lessons and the full reference; all 1,375 built local references resolved, and authoring sources/tests were not included in the public output.

## Quiet resume and mobile visual rhythm

Automatic reading restoration no longer displays the repeated **Resumed** notification. It still restores the fractional position and keyboard focus; bookmark confirmations and actionable storage/invalid-link warnings remain available.

The visual refinement used the linked [UI UX Pro Max guidance](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), specifically its mobile-web Quick Reference. It informed which elements stand out, consistent spacing, simple backgrounds, readable line length, labels that wrap to fit, touch-control sizes, light/dark contrast, and respect for reduced-motion preferences. The skill documentation was reviewed as a reference, not installed or executed; no external design engine, fonts, UI framework, or runtime dependency was added.

Shared spacing tokens (reusable named spacing values) were introduced across reading pages, the lesson dashboard, exam entry cards, and controls. Narrow screens gained wider usable reading columns, a compact inline lesson-status area instead of a large padded box, and less repeated framing around the sticky reading toolbar. Status cards, chapter lists, and progress bars use less competing emphasis; lesson cards become a two-column grid on larger screens. Existing learning content, bookmarks, completion, highlighting, and exam behavior were retained.

On the 390-pixel lesson preview, the first visual moved from approximately **619 to 471 pixels** below the page top, the status area shrank from **230 to 101 pixels**, and usable lesson width grew from **327 to 341 pixels**, with the **17-pixel reading font unchanged**. These measurements describe that preview, not a universal device size. The dashboard kept brief privacy guidance visible and moved its longer explanation into the existing expandable study instructions.

The expanded browser checks covered **400 page/viewport combinations** across all 50 pages, adding 375-pixel phones. They retained the 138-question, 64-diagram, bookmarks, completion, storage-recovery, and 200%-text checks, and checked quiet resume, compact lesson/dashboard spacing, light/dark reading contrast, and reduced motion. The existing 34 Python and 22 Node checks also passed at this stage. These checked app behavior locally; they do not establish that a production deployment has completed.

## Learning-focused color palette

This stage introduced the selected **parchment and burgundy** palette. Light mode pairs parchment surfaces and warm brown text with burgundy actions and cream labels; dark mode uses deep wine-brown surfaces and soft rose actions with dark labels. Bronze, amber, and warm rose keep completion, warning, and error states distinct. This custom warm palette was not generated by UI UX Pro Max: that project's published guidance informed the earlier layout review, not this color selection.

Shared color tokens (reusable named color values) cover primary actions, challenge-paper emphasis, bronze completion, amber warnings, warm rose errors, highlighter marks, and the dimmed background behind a dialog. Code syntax and all 64 teaching diagrams also use warm light/dark palettes; diagram print styles use warm neutral accents. Existing labels, icons, and pressed/selected states continue to identify meaning without relying on color alone.

The browser checks measured displayed buttons, selected navigation, reading text, and highlights in both themes. They also checked color pairs for meaning-based states and code syntax. The required contrast ratio (difference in brightness between colors) was **4.5:1** for normal text and **3:1** for progress fill against its track. Diagram text/accent pairs also had to reach **4.5:1** against their backgrounds in light, dark, and print themes. Palette checks rejected green/blue-dominant tokens. This was a focused test against contrast problems returning, not a complete accessibility audit.

Learning content and existing saved-state formats are unchanged by this color refresh.

Warm-palette checks covered **23 color pairs per app theme**, including normal text and progress fill/track contrast. The 64 diagrams added **192 light/dark/print theme checks**, alongside their 1,000 text-bound checks.

## Saved-item removal and action icons

This stage added an accessible, touch-sized trash control to each reading-history item and bookmark in Saved. Removing the latest reading item selects the next most recent for the home-page Continue reading card; an empty history hides that card. Removing the current page's position stops it being automatically saved again during that visit, including when another tab removes it. A fresh visit can record reading again. Bookmarks, lesson completion, theme choice, and exam attempts remain independent.

The modal (a dialog displayed over the page) and reading notices use labelled X controls. Reading-history/bookmark headings, Top, Continue reading, Open Saved, and Copy have small inline SVG icons; primary action text remains visible. Removal keeps keyboard focus on a nearby control and announces success inside the dialog. Storage failures retain the item and show a recovery option rather than pretending deletion succeeded.

Saved recognizes older guide links, full-reference links, and lesson links for the same content as one identity. Existing duplicates are merged and saved automatically; repeated visits and bookmark actions cannot add equivalent entries. Reading keeps the newest position, including how far through the section you were, and the home resume link follows that entry. Different bookmarked sections and unrelated documents are not merged just because their labels match. Changes or removals made at the same time through different links use the same identity. Failed cleanup remains visible and can be retried without overwriting invalid data.

Isolated browser regression tests covered individual removal, choosing the next item when the latest is removed, reload with empty history, simultaneous saves, duplicate cleanup and prevention, storage-failure recovery, keyboard focus, and 44-pixel controls. They also checked that removing the current reading position stops automatic saving for that visit while section bookmarks remain usable. They preserved real browser saves and clipboard content. This stage's local checks covered **400 page/viewport combinations**, **138 questions**, **34 Python checks**, and **25 JavaScript tests**; these results do not establish that production deployment has completed.

## Remembered light/dark mode

The header's sun/moon switch saves an explicit light/dark preference separately under `ai200.theme.v1`. Without a saved choice, the app follows the system theme. Restoration runs before styles load, updates other open tabs, and keeps bookmarks, learning progress, and exams independent. Storage restrictions leave the current-page switch usable with an explicit unsaved-choice warning. Print output remains light even when dark mode is selected.

The review reproduced and fixed an outdated theme after Back/Forward navigation restored a cached page (a browser-kept copy). The theme now reloads the preference on persisted `pageshow`, the browser event used when that copy returns, like the reading and learning controls. A focused regression test checks that case. Small-phone checks also require a single header row at 320 pixels with a three-digit Saved count while retaining 44-pixel theme controls.

## Navigation and interface polish

Study guide is now a dedicated header link on every page, rather than a destination hidden inside the small-screen menu. Guide sits directly beside Exams at every width, with text-only labels for both on phones. Theme, Saved, and Menu retain their compact icons and 44-pixel targets. The menu icon becomes an X when expanded; its accessible name, expanded state, Escape handling, and keyboard focus remain intact. The direct guide link replaces the duplicate menu entry and retains the current-guide state.

Shared 4/3/2-pixel corner radii for cards, controls, and badges replace inconsistent large rounding. Consistent outline icons cover header/navigation actions, home learning paths, lesson completion/highlights, and primary exam actions without adding icons to question numbers or every paragraph. When labels change, their icons and readable names remain. Exam surfaces are flat instead of using decorative gradients and raised hover shadows; actual circular score charts remain circular.

Browser regression tests require an always-visible, labelled Guide link, a working three-line menu (“hamburger”) icon that changes to an X, sharp corners, action icons that remain when labels change, and a single header row at 320 pixels even with a three-digit Saved count. Existing checks for content wrapping to fit, enlarged text, saved data, and exam behavior remain in place.

## One-based numbering and existing saves

Guide chapters now run from 1 through 5, their numbered subsections follow those chapters, and the topic-based plan starts at Stage 1. Objective, lab, and exam-remediation references use the updated chapter numbers. Established P/L/W/objective identifiers remain unchanged.

Published heading anchors (section-link targets) and lesson filenames retain their original identities, preserving bookmarks, positions partway through a section, and explicit completion. Saved and Continue reading display current section labels without rewriting saved records. Exam fingerprints identify which exam content a saved attempt belongs to. They ignore only the display-number change in guide citations, so existing attempts remain compatible; changes to questions, options, answers, or answer explanations still change the fingerprint.

## Bash and PowerShell alternatives

This stage retained all original PowerShell commands and added separately written Bash equivalents beside them. These are command shells with different syntax, not interchangeable labels for the same commands. Generated pages group the versions into Bash-default tabs, including individual lessons, the full reference, labs, worked examples, and site-authoring commands. The alternatives account for Python interpreter paths, environment variables, command-line tool quoting, using one command's output inside another, HTTP requests, and local password entry that hides what you type.

Tab groups support keyboard navigation and copy only the selected shell's commands, with a visible recovery option if clipboard access fails. Both versions remain labelled and readable without JavaScript and when printing. Selecting a shell does not change saved learning, reading, theme, or exam data. Bash examples target Linux/macOS/Windows Subsystem for Linux (WSL), not a Windows Python environment inside Git Bash. These remain learner-run recipes; adding tabs does not execute cloud commands or prove a live Azure deployment.

## Quieter lesson headers and contextual callouts

This stage simplified lesson headers to one chapter/lesson context line, one main title, and one compact action/progress row that stays available while scrolling. It removed the repeated toolbar title, duplicate heading bookmark, extra all-lessons link, and three stacked divider lines. Save remains available for the current section, including previously bookmarked lesson titles; subsection bookmark icons remain. Chapter completion stays near the content, while overall totals remain on the dashboard.

The callout design follows [Microsoft Learn's guidance](https://learn.microsoft.com/en-us/contribute/content/markdown-reference#alerts-note-tip-important-caution-warning) to favor ordinary prose and use at most one or two separated notices per lesson. Fifteen existing explanations became Note, Tip, Important, or Warning notices in their original positions; they are not duplicated summaries. They target concrete implementation mistakes: not knowing whether a write succeeded, confusing the identity code runs under, failing to filter by tenant, using old cached data, handling message settlement (recording how a received message was handled), and exposing sensitive output.

Visible notice-type labels and decorative icons communicate meaning without relying on color. Warm accents adapt to light/dark mode and retain the existing palette. These are always-present reading aids, not urgent notifications: they have no `role="alert"`, dismissal controls, or automatic screen-reader announcements. [W3C's alert pattern](https://www.w3.org/WAI/ARIA/apg/patterns/alert/) is for important, potentially time-sensitive messages and warns against frequent interruptions. Reading aids remain available with highlighting disabled, without JavaScript, and in print. Actual storage failures retain their separate alert/recovery behavior.

## Remaining limits and how to address them

**Your implementation evidence is still required.** Worked Azure examples depend on real service configuration, current SDK versions, identity/network access, and supported capabilities. No Azure service was provisioned or exercised by creating these materials. Local examples do not establish that managed identity, managed scaling, Azure networking, or cloud telemetry (logs, metrics, and traces) works in your subscription.

**The examples have deliberate boundaries.** Small toy vectors teach mechanics; W14's larger synthetic benchmark still does not establish whether results match a user's intended meaning (semantic quality) or what capacity production needs. W6's SQLite ledger is local-only; W11 explicitly uses a shared PostgreSQL ledger so multiple running copies (replicas) share operation records. W12 repairs a derived view to match the latest source state; it does not retain every historical event. W13 uses simulated credentials that can remain valid together during a changeover, not a model that fits every backing service. Full lab command paths are supplied, but they are not production landing zones (governed Azure environments) or proof of a successful Azure deployment.

**Assessment difficulty is not calibrated to the live exam.** These are 138 original study questions across three papers and a case supplement, not real exam items or a model that predicts your result. C requires more demanding reasoning than A/B, but its suggested score threshold is only a study rule of thumb. Repeat scores after seeing answers can reflect memory; they are not independent readiness evidence.

**Scope and services evolve.** Recheck the [official blueprint](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-200), current certification information, and linked product prerequisites. The review noted some older training/service references in the blueprint's generic resource table; use its skills-measured bullets to determine scope, and verify the current version rather than treating this historical review as a platform update.

## Practical completion standard

For every objective, be able to explain what the service or code promises to accept and return (its contract), build the smallest relevant example, investigate a realistic failure, and explain why you chose one approach over another. Finish the [readiness gates](06-revision-and-readiness.md) (checks of understanding and practical ability), use the [official practice assessment](https://aka.ms/AI200-PA) independently, and revisit remaining learning gaps. Reading the materials alone cannot establish that you will pass.
