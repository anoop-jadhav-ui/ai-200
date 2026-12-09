# Learning materials review: coverage, depth, and assessment

[Start page](README.md) | [Blueprint tracker](01-topic-based-plan.md) | [Worked examples](08-worked-implementation-examples.md) | [Challenge C](09-practice-exam-c.md)

## Bottom line

The original materials covered **all 27 named objectives** in the checked AI-200 blueprint. The important gaps were not missing domain headings: several topics needed actual implementation examples, and the original papers were too easy to treat as strong readiness evidence.

The materials have now been strengthened with ten worked sections, deeper service-specific explanations, a third 40-question mixed challenge, additional authoritative references, and more honest readiness criteria. They remain learning resources, not a guarantee of passing.

## What the review found and changed

| Finding | Repair | Where to demonstrate it |
|---|---|---|
| ACR Tasks and KEDA were easier to describe than configure | Build/test/push dependencies and actual event-scaling configuration nesting/identity | W1-W2; L2/L4 |
| Cosmos coverage needed more SDK execution/cost detail | Upsert, point read, parameterized vector query, lazy iteration and per-response RU accounting; all five consistency levels clarified | W3; guide 2.2; L8 |
| PostgreSQL client/pool lifecycle and sizing needed concrete reasoning | Real vector adapter/driver query, configure callback cleanup, bounded pool, replica-wide connection and float32 memory arithmetic | W4; guide 2.3; L9 |
| Sequential invalidation examples understated cache races | Deterministic stale-repopulation example, version-pointer limitation, expiry replacement and TTL -1/-2 | W5; guide 2.4; L10 |
| Messaging needed actual settlement and routing mechanics | Send/receive/renew/complete, transactional local ledger/effect, DLQ selection; property filters/default rule, sessions and deferral | W6; guide 3.1; L6 |
| Functions needed binding configuration and correct retry boundaries | HTTP output binding, identity-setting prefix, Cosmos trigger/lease wiring; programming-model/runtime/extension distinction; retry ownership and output-binding error timing | W7; guide 3.3; L7/L8 |
| Event Grid needed a custom publisher and validation distinction | CloudEvent SDK send, subscription advanced filter and CloudEvents versus Event Grid schema webhook validation | W8; guide 3.2; L7 |
| Configuration and rotation needed platform-specific detail | Ordered label overlay and repeated sentinel checks; separate vault resolution/access; App Service reference caching distinguished from direct SDK reads | W9; guide 4.2-4.3; L1 |
| Observability covered request logs more deeply than metric aggregates | Real local inject/extract/error spans; AppMetrics/AzureMetrics queries and weighted-mean exercise | W10; guide 4.4-4.5; L11 |
| Many A/B distractors were trivially unrelated | Reclassified A/B as foundation/guided diagnostics; added mixed C with closer alternatives, numerical reasoning and implementation/failure boundaries | A/B introductions; challenge C |
| A/B score thresholds could be mistaken for proof of readiness | Separated comprehension from unseen reasoning, practical evidence and official assessment; removed unsupported actual-question-count comparison | README; readiness guide |

The additional ACR authorization, container environment/ingress, Cosmos composite-index/session-context, Service Bus filtering/session, and SDK-versus-platform distinctions deepen existing objectives. They are not claims of new exam domains.

## Coverage check

The [objective tracker](01-topic-based-plan.md) contains one row per locally labeled objective and its guide/lab/source mapping:

| Blueprint group | Mapped objectives | Follow-up depth |
|---|---:|---|
| Containers: C1-C7 | 7 | W1-W2; image permissions, ingress/network layers and release limits |
| Data services: D1-D12 | 12 | W3-W5, W7; SDKs, vector metrics, sizing, cache and feed failure behavior |
| Integration: I1-I4 | 4 | W6-W8; settlement, events, bindings and deployment configuration |
| Security/observability: S1-S4 | 4 | W9-W10 and guide 4; authorization, refresh, propagation and metrics |

Each paper has 9 container, 12 data, 10 integration and 9 security/observability items. The new mixed paper also maps all 27 objectives at least once, counting secondary mappings. Question coverage is not a measurement of depth by itself.

## Follow-up: single-service versus integrated scenarios

A further question-by-question audit confirmed focused scenario coverage for all main in-scope services. Cross-service questions were already present, such as B Q6 (scaling/PostgreSQL), C Q10 (Functions/Service Bus), C Q13 (App Service/Key Vault), and C Q31 (App Configuration/Key Vault). Longer named-service workflows were thinner, particularly for Event Grid handoff, Cosmos-to-Redis change handling, and AKS retrieval with caching.

The [service map and integrated cases](11-service-and-integration-scenarios.md) now give explicit question locations per service and add six cases with 18 questions. They cover release identity/secrets, queue processing/database capacity, change-feed projections, notification-to-message routing, tenant-isolated cached retrieval, and configuration/observability. The three papers remain 120 questions; the separate case supplement brings the total to 138.

## HTML experience review

**Review history:** This section records the interface and 14-diagram baseline. The later visual-teaching expansion is documented below; the current materials include 64 unique diagrams.

The [Exam Center](12-exam-center.md) is the explicit entry point for all four interactive sets. It is always available in the compact top navigation. A paper opens with prominent Start/Resume controls, not a long reading introduction.

The browser review exercised all **138 questions** through answering, navigation, flags, review, final confirmation, submission, and explanations. Deliberately wrong, incomplete, and blank responses verified raw and domain scoring. All explanations open after submission; submitted choices are locked. Review and result filters, restart confirmation, reload/resume, denied storage, corrupt saves, code copying, and manual-copy fallback were also exercised in isolated test frames without changing real saved answers or using the operating-system clipboard.

The review fixed stale-fragment resume behavior, obsolete save warnings after confirmed replacement, and repeated scenario-heading IDs in results. Question banks are inert HTML templates: disabled JavaScript or a known invalid bank produces an explicit notice, not an exposed static answer key. This is a presentation safeguard, not anti-cheating protection; offline answers remain inspectable in the source.

The guide and six integrated cases include **14 local SVG diagrams**, including the Python/API request/response flow. Each was checked for loading, readable layout, and accessible text. Case diagrams restate the supplied architecture rather than revealing the answers. Phone, intermediate, and desktop layouts were checked at 390, 900, and 1280 pixels, including long code samples and the case-6 diagram. Study-source code blocks and question/answer mappings are preserved in generated HTML.

These are interface and content-preservation checks, not a validation of live Azure deployments or a calibration against Microsoft's exam difficulty.

## Self-contained Python/API foundation

The short prerequisite checklist has been replaced with **P1-P16**: each item now has an explanation in the guide, examples or a worked contract, and practical failure/decision guidance. The chapter includes three complete standard-library files for a loopback API, paginated JSON client, and bounded GET retries; expected outputs; explicit negative-case commands; and ten teaching-checkpoint questions with worked solutions. These checkpoint questions are separate from the unchanged 138-question exam bank.

Local checks execute the documented snippets/files and cover pagination/schema failures, configuration validation, response limits, resource cleanup, safe parameter binding, 400/404/415/503 responses, malformed JSON, bounded retry recovery/exhaustion, and retry-header budgets. No Azure service or external package is needed for this chapter. Python references are optional broader reading, not required gap-filling.

## Visual + text teaching review

The expansion adds **50 concept visuals**, bringing the total to **64 unique offline SVG diagrams**. All **43 leaf teaching sections** in the guide now have a visual explanation, including every P1-P16 lesson. All **13 labs** and **10 worked-example sections** also have relevant visual maps. The plan and readiness guide include study, diagnosis, and readiness visuals.

The visuals use different forms for different ideas: request/response sequences, decision branches, resource and cache-race timelines, paired retrieval paths, queue-versus-topic topology, a trace-parent tree, vector geometry, search-index structures, and capacity/weighted-mean charts. New diagrams fit the reading column rather than requiring sideways scrolling; captions and full-size links remain available. Full prose, code, tables, and references follow the visual overviews.

Phone review also found that the sticky contents panel could cover the diagram or its title after jumping to a section. On narrow screens the contents now scroll with the document instead of covering the lesson; the desktop PDF-style sidebar remains sticky and collapsible.

The numeric charts distinguish planning arithmetic and synthetic teaching examples from measured performance. The vector plot is an explicitly synthetic 2D mathematical example, not evidence of embedding quality. The async timeline illustrates overlapping I/O waits with a concurrency limit of two, not CPU parallelism or a latency benchmark. The capstone shows one chosen vector store, not three mandatory deployments.

Preservation checks compared the expanded sources against a pre-expansion snapshot: every original line from all 13 Markdown documents remains in order. The four exam-bank sources are unchanged. Browser review decoded all 64 diagrams, checked 1,000 SVG text bounds and panel containment, and exercised layouts at 390, 900, and 1280 pixels across nine pages. Existing submit-then-reveal exam behavior and all 138 explanations remain intact.

## Responsive layout and static deployment review

The expanded responsive review covers **all 13 pages** at **320, 390, 768, 900, 1024, 1280, and 1440 pixels**: 91 page/viewport combinations. It also checks the start, question, review, confirmation, and results layouts for each exam set. No page-level horizontal overflow was found. Wide code, tables, and original architecture maps retain local scrolling; compact concept diagrams fit the content column.

The Vercel configuration uses the Other framework preset and a dependency-free Node build that copies the existing HTML and public assets into `dist`. It does not depend on the session's Python authoring tools. Build checks verify public-file selection, stale-output cleanup, and explicit failure for missing source inputs. A temporary local HTTP server confirmed that all 13 built pages and their linked local files load, while Markdown, tests, and build configuration are not public. The server was stopped after the check.

This confirms the local static build, not a completed Vercel deployment. Deployment still requires the user's Vercel sign-in and project selection. Attempts remain browser/origin-local; hosting does not add account sync, run the embedded Python examples, or provision Azure resources.

## Mobile-first bookmarks and reading resume

The interface now starts from a phone layout: a compact Exams/Saved/Menu header, single-column content, collapsed inline contents, and at least 44-pixel primary touch controls. Tablet and desktop enhancements use minimum-width breakpoints rather than shrinking a desktop layout. A sticky reading toolbar keeps the current section's Save and Top controls available; section headings also have independently toggled bookmark icons.

Saved provides section bookmarks and separate reading history for all seven reading documents. The overview's Continue reading card opens the most recent document. Automatic resume records a section plus the fractional position within it, while explicit section links take priority. Exam attempt storage and question flags are independent. Bookmark labels are rendered as text, stored paths are restricted to reading documents, and malformed/incompatible state is rejected rather than silently replaced.

The built site's browser review repeated the 91 page/viewport checks, all 138 questions and explanations, and all 64 diagrams. Reading-specific checks cover adding/toggling/removing bookmarks, cross-tab updates without overwriting newer saves, dialog focus, fractional-position reload, explicit-anchor priority, the overview resume link, phone-landscape dialog bounds, malformed fragments, denied storage, and confirmed damaged-data recovery without changing exam attempts. Test frames use isolated storage; real saved answers and reading data are left untouched. Stable scrollbar space prevents a long reading page from reflowing when Saved opens.

The authoring scripts are now repository-relative, with pinned Python dependencies and an ignored `.build` conversion manifest. Vercel still uses only the dependency-free Node build and committed HTML. The production build refreshes public asset hashes and leaves source files unchanged, so an asset edit cannot retain an obsolete deployment cache key.

These are local browser/build checks, not a published Vercel deployment or cross-device synchronization. Progress remains browser/origin-local.

## Remaining limits and how to address them

**Your implementation evidence is still required.** Worked Azure examples depend on real service configuration, current SDK versions, identity/network access, and supported capabilities. No Azure service was provisioned or exercised by creating these materials. Local examples do not establish that managed identity, managed scaling, Azure networking, or cloud telemetry works in your subscription.

**The examples have deliberate boundaries.** Toy vectors test serialization/ranking/isolation, not semantic quality, recall at production scale, or performance sizing. The SQLite ledger illustrates atomic local effects, not shared idempotency across isolated replicas. Configuration fragments are labeled and are not complete production deployment projects.

**Assessment difficulty is not calibrated to the live exam.** These are 138 original study questions across three papers and a case supplement, not real items or a predictive model. C has more demanding reasoning than A/B, but its threshold is still only a study heuristic. Repeat scores after seeing answers are not independent readiness evidence.

**Scope and services evolve.** Recheck the [official blueprint](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-200), current certification information, and linked product prerequisites. The blueprint's generic resource table contains some older training/service references; its skills-measured bullets remain the scope anchor.

## Practical completion standard

For every objective, be able to explain the contract, implement the smallest relevant example, diagnose a realistic failure, and justify the alternatives. Finish the [readiness gates](06-revision-and-readiness.md), use the [official practice assessment](https://aka.ms/AI200-PA) independently, and remediate remaining weaknesses. Reading the materials alone cannot establish that you will pass.
