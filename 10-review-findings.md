# Learning materials review: coverage, depth, and assessment

[Start page](README.md) | [Blueprint tracker](01-topic-based-plan.md) | [Worked examples](08-worked-implementation-examples.md) | [Challenge C](09-practice-exam-c.md)

## Bottom line

The original materials covered **all 27 named objectives** in the checked AI-200 blueprint. The important gaps were not missing domain headings: several topics needed actual implementation examples, and the original papers were too easy to treat as strong readiness evidence.

The materials now include **14 worked sections**, deeper service explanations, three 40-question papers, six integrated cases, and explicit deployment/recovery exercises. The latest follow-up repairs the answer-length cues and implementation gaps described below. They remain learning resources, not a guarantee of passing.

## What the review found and changed

| Finding | Repair | Where to demonstrate it |
|---|---|---|
| ACR Tasks and KEDA were easier to describe than configure | Build/test/push dependencies and actual event-scaling configuration nesting/identity | W1-W2; L2/L4 |
| Cosmos coverage needed more SDK execution/cost detail | Upsert, point read, parameterized vector query, lazy iteration and per-response RU accounting; all five consistency levels clarified | W3; guide 3.2; L8 |
| PostgreSQL client/pool lifecycle and sizing needed concrete reasoning | Real vector adapter/driver query, configure callback cleanup, bounded pool, replica-wide connection and float32 memory arithmetic | W4; guide 3.3; L9 |
| Sequential invalidation examples understated cache races | Deterministic stale-repopulation example, version-pointer limitation, expiry replacement and TTL -1/-2 | W5; guide 3.4; L10 |
| Messaging needed actual settlement and routing mechanics | Send/receive/renew/complete, transactional local ledger/effect, DLQ selection; property filters/default rule, sessions and deferral | W6; guide 4.1; L6 |
| Functions needed binding configuration and correct retry boundaries | HTTP output binding, identity-setting prefix, Cosmos trigger/lease wiring; programming-model/runtime/extension distinction; retry ownership and output-binding error timing | W7; guide 4.3; L7/L8 |
| Event Grid needed a custom publisher and validation distinction | CloudEvent SDK send, subscription advanced filter and CloudEvents versus Event Grid schema webhook validation | W8; guide 4.2; L7 |
| Configuration and rotation needed platform-specific detail | Ordered label overlay and repeated sentinel checks; separate vault resolution/access; App Service reference caching distinguished from direct SDK reads | W9; guide 5.2-5.3; L1 |
| Observability covered request logs more deeply than metric aggregates | Real local inject/extract/error spans; AppMetrics/AzureMetrics queries and weighted-mean exercise | W10; guide 5.4-5.5; L11 |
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
| Security/observability: S1-S4 | 4 | W9-W10 and guide 5; authorization, refresh, propagation and metrics |

Each paper has 9 container, 12 data, 10 integration and 9 security/observability items. The new mixed paper also maps all 27 objectives at least once, counting secondary mappings. Question coverage is not a measurement of depth by itself.

## Follow-up: single-service versus integrated scenarios

A further question-by-question audit confirmed focused scenario coverage for all main in-scope services. Cross-service questions were already present, such as B Q6 (scaling/PostgreSQL), C Q10 (Functions/Service Bus), C Q13 (App Service/Key Vault), and C Q31 (App Configuration/Key Vault). Longer named-service workflows were thinner, particularly for Event Grid handoff, Cosmos-to-Redis change handling, and AKS retrieval with caching.

The [service map and integrated cases](11-service-and-integration-scenarios.md) now give explicit question locations per service and add six cases with 18 questions. They cover release identity/secrets, queue processing/database capacity, change-feed projections, notification-to-message routing, tenant-isolated cached retrieval, and configuration/observability. The three papers remain 120 questions; the separate case supplement brings the total to 138.

## Follow-up audit: answer cues and executable implementation depth

The later independent audit found no missing headline domain, but four real weaknesses remained after the mobile-only release. The following are **content repairs**, not claims that an Azure deployment has been completed.

| Open finding | Repair now included | Location |
|---|---|---|
| Correct answers were often conspicuously longer | Rewrote options using related service mechanisms; kept 138 questions and objective mappings; aligned rationales; added ACR YAML, pool code, and query-plan interpretation within C | A/B/C and all six cases |
| Hosting exercises delegated essential construction/configuration | Complete continuous worker/requirements/Dockerfile; shared PostgreSQL ledger/effect; App Service classic route; ACA HTTP revisions and event-scaled worker; local Function project and Flex/UAMI publish/event-filter recipe | W11; L3/L4/L7 |
| Change handling only logged batches; rotation was a sketch | Retry-enabled Cosmos trigger, durable Blob batch journal, atomic source-version projection, pending-batch recovery and source reconciliation; persistent synthetic rotation with crash/resume and blocked early retirement | W12/W13; L1/L8 |
| Four rows could not teach performance tuning; DiskANN/sizing were thin | Deterministic 12,000-row/30-query exact-versus-ANN benchmark, filtered recall@10, p50/p95, actual plan checks, annotated buffer/filter reasoning, Azure SKU/resource-change exercise, version-qualified pg_diskann comparison | W14; guide 3.3; L9 |

The audit's original length-only strategy selected the longest option, or the two longest for Choose TWO. The same strategy now yields:

| Bank | Before | After | Shortest-option strategy after |
|---|---:|---:|---:|
| A | 24/40 (60%) | 5/40 (12.5%) | 9/40 (22.5%) |
| B | 34/40 (85%) | 12/40 (30%) | 10/40 (25%) |
| C | 30/40 (75%) | 10/40 (25%) | 4/40 (10%) |
| Cases | 17/18 (94.4%) | 2/18 (11.1%) | 1/18 (5.6%) |

Measurement strips Markdown emphasis/code markers, counts visible option characters, and breaks equal-length ties by displayed order. Choose TWO uses the stated selection count, not a leaked key. Regression checks cover both extremes and repeated single-answer **length ranks**, so merely turning the longest-answer cue into a shortest/middle-answer cue does not count as repair. These checks are a modest authoring guardrail, **not psychometric calibration** or proof that all wording cues are absent. Foundation/guided questions remain intentionally easier than the mixed challenge.

Local executable checks cover malformed worker input, atomic claim/effect rollback, duplicate/conflicting operations, stale projection versions, tenant boundaries, tombstones, equal-version conflicts, pending-journal recovery, journal failure, and persistent staged rotation. The worker/projection DML runs against a **SQLite SQL-compatible harness**, not a PostgreSQL emulator; this checks the documented transaction/version invariants but does not validate psycopg concurrency, Azure bindings, or Blob SDK behavior. Complete Python files are also syntax-checked.

At that curriculum-repair stage, the browser suite again exercised all **138 questions** with submission-only explanations, intentional wrong/incomplete answers, locked submissions, and isolated save/recovery flows. It checked **91 page/viewport combinations**, decoded all **64 diagrams**, and retained the phone typography/200%-text and bookmark/resume behavior without changing real saved progress. That stage passed **32 Python checks** and **17 Node checks**. These are authoring/app checks, not live exam or cloud-service validation.

**Remaining execution boundary:** no Azure resources were provisioned for these repairs. Docker is installed on the authoring machine but its Linux engine was not running; neither a PostgreSQL/pgvector performance run nor live cloud deployment was performed. The benchmark reports real measurements **when the learner runs it**, not prefilled speedups. Azure command/identity recipes were checked against linked Microsoft documentation, not executed in a subscription. Actual region/SKU availability, SDK versions, role propagation, network paths, costs, and operational restart/rollback behavior still require your lab evidence.

W12 also makes the hard recovery limit explicit: if a failure prevents even journaling a batch, pending-blob replay alone cannot repair it. Reconcile from the authoritative current source, retaining tombstones; use a different event-log/outbox design if every intermediate historical operation must be preserved.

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

The expansion added **50 concept visuals**, bringing the total to **64 unique offline SVG diagrams**. All **43 leaf teaching sections** in the guide have a visual explanation, including every P1-P16 lesson. All **13 labs** and the current **14 worked-example sections** have visual maps; W11-W14 reuse the relevant established diagrams. The plan and readiness guide include study, diagnosis, and readiness visuals.

The visuals use different forms for different ideas: request/response sequences, decision branches, resource and cache-race timelines, paired retrieval paths, queue-versus-topic topology, a trace-parent tree, vector geometry, search-index structures, and capacity/weighted-mean charts. New diagrams fit the reading column rather than requiring sideways scrolling; captions and full-size links remain available. Full prose, code, tables, and references follow the visual overviews.

Phone review also found that the sticky contents panel could cover the diagram or its title after jumping to a section. On narrow screens the contents now scroll with the document instead of covering the lesson; the desktop PDF-style sidebar remains sticky and collapsible.

The numeric charts distinguish planning arithmetic and synthetic teaching examples from measured performance. The vector plot is an explicitly synthetic 2D mathematical example, not evidence of embedding quality. The async timeline illustrates overlapping I/O waits with a concurrency limit of two, not CPU parallelism or a latency benchmark. The capstone shows one chosen vector store, not three mandatory deployments.

At the time of that visual expansion, preservation checks compared all 13 Markdown sources with the pre-expansion snapshot and the four exam banks were unchanged. The later answer-cue repair above intentionally rewrites those banks. The earlier browser review decoded all 64 diagrams, checked 1,000 SVG text bounds and panel containment, and exercised layouts at 390, 900, and 1280 pixels across nine pages.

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

## Topic-sized lessons and explicit learning progress

The guide's HTML entry point is now a dashboard linking **36 lessons** across the foundation and four exam domains. Python P1-P16 have individual pages; each Azure service/topic keeps its related subsections together. All explanations, code, diagrams, tables, and checkpoint solutions remain available, including a full-guide reference/print version. Chapter overviews preserve the original introductory context.

Completion is an explicit, reversible learner action, not an inference from scrolling. Overall/chapter totals, lesson-card status, and Continue learning share separate browser-local learning state. Curated highlighter marks identify selected key points in every lesson, with a persistent visibility toggle; no text is hidden. Storage errors show unavailable progress rather than invented zero completion, and damaged-state replacement requires confirmation without touching bookmarks or exam attempts.

Legacy guide-section links and Saved links resolve to the new lessons. Old bookmarks remain selected/removable there, and old fractional reading positions can resume within the corresponding lesson. The dashboard does not overwrite a saved guide position. This is local/origin-bound persistence, not account sync, a mastery estimate, or a published deployment.

The expanded browser review covers **50 pages at seven widths: 350 page/viewport combinations**, plus 200%-text checks for the full guide and each lesson on phones. It repeats all 138 questions, 64 diagrams, and 1,000 SVG text-bound checks. New isolated checks cover reversible completion, chapter/overall totals, continuation, reload, cross-tab updates, highlighter visibility and light/dark contrast, explicit storage failures and reset isolation, legacy lesson/chapter-introduction resume, and script-free lesson reading. Real saved progress and the system clipboard are unchanged by these tests.

The current suites pass **34 Python checks** and **22 Node checks**. Preservation checks reconstruct the original rendered guide in order, retain its code samples, and require a curated key point in each lesson. HTML validation covers all 50 pages, local links/anchors, original code/tables, and assessment counts. The Node-only static build includes all 36 lessons and the full reference; all 1,375 built local references resolve, and authoring sources/tests are not published.

## Quiet resume and mobile visual rhythm

Automatic reading restoration no longer displays the repeated **Resumed** notification. It still restores the fractional position and keyboard focus; bookmark confirmations and actionable storage/invalid-link warnings remain available.

The visual refinement uses the linked [UI UX Pro Max guidance](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), specifically its mobile-web Quick Reference: clear hierarchy, consistent spacing, restrained surfaces, readable line length, reflowing labels, touch targets, theme contrast, and reduced motion. The skill documentation was reviewed as a reference, not installed or executed; no external design engine, fonts, UI framework, or runtime dependency was added.

Shared spacing tokens now organize the reading pages, lesson dashboard, exam entry cards, and controls. Narrow screens have wider usable reading columns, a compact inline lesson-status area instead of a large padded box, and less redundant framing around the sticky reading toolbar. Status cards, chapter lists, and progress bars share a quieter visual hierarchy; lesson cards become a two-column grid on larger screens. Existing learning content, bookmarks, completion, highlighting, and exam behavior are retained.

On the 390-pixel lesson preview, the first visual moved from approximately **619 to 471 pixels** below the page top, the status area shrank from **230 to 101 pixels**, and usable lesson width grew from **327 to 341 pixels**, with the **17-pixel reading font unchanged**. These measurements describe that preview, not a universal device size. The dashboard keeps brief privacy guidance visible and moves its longer explanation into the existing study-instructions disclosure.

The expanded browser checks cover **400 page/viewport combinations** across all 50 pages, now including 375-pixel phones. They retain the 138-question, 64-diagram, bookmarks, completion, storage-recovery, and 200%-text checks, and explicitly verify quiet resume, compact lesson/dashboard spacing, light/dark reading contrast, and reduced motion. The existing 34 Python and 22 Node checks also pass. These checks validate app behavior locally; they do not establish that a production deployment has completed.

## Learning-focused color palette

The current palette uses the selected **parchment and burgundy** direction. Light mode pairs parchment surfaces and warm brown text with burgundy actions and cream labels; dark mode uses deep wine-brown surfaces and soft rose actions with dark labels. Bronze, amber, and warm rose retain distinct completion, warning, and error states. This custom warm palette is not a palette generated by UI UX Pro Max: that project's published guidance informed the earlier layout review, not this color selection.

Shared tokens cover primary actions, challenge-paper emphasis, bronze completion, amber warnings, warm rose errors, highlighter marks, and the modal scrim. Code syntax and all 64 teaching diagrams also use warm light/dark palettes; diagram print styles use warm neutral accents. Existing labels, icons, and pressed/selected states continue to identify meaning without relying on color alone.

The browser checks measure actual rendered buttons, selected navigation, reading text, and highlights in both themes, plus semantic and code-syntax token pairs. Normal-text pairs must reach **4.5:1**, and the progress fill/track pair **3:1**. Diagram text/accent pairs must also reach **4.5:1** against their backgrounds in light, dark, and print themes. Palette checks reject green/blue-dominant tokens. This is a focused contrast regression check, not a claim of a complete accessibility audit.

Learning content and existing saved-state formats are unchanged by this color refresh.

Warm-palette checks cover **23 color pairs per app theme**, including normal text and progress fill/track contrast. The 64 diagrams add **192 light/dark/print theme checks**, alongside their 1,000 text-bound checks.

## Saved-item removal and action icons

Each reading-history item and bookmark in Saved has its own accessible, touch-sized trash control. Removing the latest reading item selects the next most recent for the home-page Continue reading card; an empty history hides that card. Removing the current page's position suppresses automatic recapture for that visit, including when another tab removes it. A fresh visit can record reading again. Bookmarks, lesson completion, theme choice, and exam attempts remain independent.

The modal and reading notices use labelled X controls. Reading-history/bookmark headings, Top, Continue reading, Open Saved, and Copy have small inline SVG icons; primary action text remains visible. Removal retains keyboard focus on a nearby control and announces success inside the modal. Storage failures retain the item and expose recovery rather than pretending deletion succeeded.

Saved uses a shared content identity for legacy guide, full-reference, and lesson entries. Existing duplicates are merged and saved automatically; repeated visits and bookmark actions cannot add equivalent entries. Reading keeps the newest position, including its fractional offset, and the home resume target follows the retained entry. Different bookmarked sections and unrelated documents are not merged based on matching labels. Concurrent alias changes and removals use the same identity; failed cleanup remains visible and retryable without overwriting invalid data.

Isolated browser regressions cover individual removal, latest-item fallback, empty-history reload, concurrent saved items, duplicate cleanup and prevention, storage-failure recovery, keyboard focus, 44-pixel controls, and current-page suppression while section bookmarking remains usable. They preserve real browser saves and clipboard content. The local checks cover **400 page/viewport combinations**, **138 questions**, **34 Python checks**, and **25 JavaScript tests**; these results do not establish that production deployment has completed.

## Remembered light/dark mode

The header's sun/moon switch saves an explicit light/dark preference separately under `ai200.theme.v1`. Without a saved choice, the app follows the system theme. Restoration runs before styles load, updates other open tabs, and keeps bookmarks, learning progress, and exams independent. Storage restrictions leave the current-page switch usable with an explicit unsaved-choice warning. Print output remains light even when dark mode is selected.

Review reproduced and fixed an outdated theme after restoring a cached page through Back/Forward navigation: the theme now reloads the preference on persisted `pageshow`, like the reading and learning controls. A focused regression checks that case. Small-phone checks also require a single header row at 320 pixels with a three-digit Saved count while retaining 44-pixel theme controls.

## Navigation and interface polish

Study guide is now a dedicated header link on every page, rather than a destination hidden inside the small-screen menu. Guide sits directly beside Exams at every width, with text-only labels for both on phones. Theme, Saved, and Menu retain their compact icons and 44-pixel targets. The menu icon becomes an X when expanded; its accessible name, expanded state, Escape handling, and keyboard focus remain intact. The direct guide link replaces the duplicate menu entry and retains the current-guide state.

Shared 4/3/2-pixel card, control, and badge radii replace inconsistent large rounding. Consistent outline icons cover header/navigation actions, home learning paths, lesson completion/highlights, and primary exam actions without adding icons to question numbers or every paragraph. Dynamic label changes preserve their icons and readable names. Exam surfaces are flat instead of decorative gradients and raised hover shadows; actual circular score charts remain circular.

Browser regressions require an always-visible, labelled Guide link, functional hamburger/X states, sharp corners, persistent action icons, and a single header row at 320 pixels even with a three-digit Saved count. Existing reflow, enlarged-text, saved-state, and exam behavior checks remain in place.

## One-based numbering and existing saves

Guide chapters now run from 1 through 5, their numbered subsections follow those chapters, and the topic-based plan starts at Stage 1. Objective, lab, and exam-remediation references use the updated chapter numbers. Established P/L/W/objective identifiers remain unchanged.

Published heading anchors and lesson filenames retain their original identities, preserving bookmarks, fractional reading positions, and explicit completion. Saved and Continue reading display current section labels without rewriting saved records. Exam fingerprints normalize only the display-number change in guide citations, so existing attempts remain compatible; question, option, answer, and rationale changes still change the fingerprint.

## Bash and PowerShell alternatives

All PowerShell code examples retain their original commands and now have adjacent, explicitly authored Bash equivalents. Generated pages group the two versions into Bash-default tabs, including the individual lessons, full reference, labs, worked examples, and site-authoring commands. The alternatives account for Python interpreter paths, environment variables, native CLI quoting, command substitution, HTTP requests, and masked local password entry rather than relabelling Windows commands as Bash.

Tab groups support keyboard navigation and copy only the active language, with visible clipboard recovery. Both versions remain labelled and readable without JavaScript and when printing. Selecting a shell does not change saved learning, reading, theme, or exam data. Bash examples target Linux/macOS/WSL, not a Windows Python environment inside Git Bash. These remain learner-run recipes; adding tabs does not execute cloud commands or prove a live Azure deployment.

## Quieter lesson headers and contextual callouts

Lesson pages now show one chapter/lesson context line, one main title, and one compact sticky action/progress row. The repeated toolbar title, duplicate heading bookmark, extra all-lessons link, and three stacked divider lines are removed. Save remains available for the current section, including previously bookmarked lesson titles; subsection bookmark icons remain. Chapter completion stays near the content, while overall totals remain on the dashboard.

The callout design follows [Microsoft Learn's guidance](https://learn.microsoft.com/en-us/contribute/content/markdown-reference#alerts-note-tip-important-caution-warning) to favor ordinary prose and use at most one or two separated notices per lesson. Fifteen existing explanations are promoted in place to Note, Tip, Important, or Warning; they are not duplicated summaries. They target concrete implementation mistakes, including uncertain writes, runtime identities, tenant filtering, stale caches, message settlement, and sensitive output.

Visible type labels and decorative icons communicate meaning without relying on color. Warm, theme-aware accents retain the existing palette. These are persistent, static reading aids without `role="alert"`, dismissal controls, or live announcements: [W3C's alert pattern](https://www.w3.org/WAI/ARIA/apg/patterns/alert/) is for important, potentially time-sensitive messages, and warns against frequent interruptions. Reading aids remain available with highlighting disabled, without JavaScript, and in print. Actual storage failures retain their separate alert/recovery behavior.

## Remaining limits and how to address them

**Your implementation evidence is still required.** Worked Azure examples depend on real service configuration, current SDK versions, identity/network access, and supported capabilities. No Azure service was provisioned or exercised by creating these materials. Local examples do not establish that managed identity, managed scaling, Azure networking, or cloud telemetry works in your subscription.

**The examples have deliberate boundaries.** Small toy vectors teach mechanics; W14's larger synthetic benchmark still does not establish semantic quality or production sizing. W6's SQLite ledger is local-only; W11 explicitly uses a shared PostgreSQL ledger for replicas. W12's latest-state projection/reconciliation is not a historical event log. W13 models overlap-capable synthetic credentials, not every backing service. Full lab command paths are supplied, but they are not production landing zones or proof of a successful Azure deployment.

**Assessment difficulty is not calibrated to the live exam.** These are 138 original study questions across three papers and a case supplement, not real items or a predictive model. C has more demanding reasoning than A/B, but its threshold is still only a study heuristic. Repeat scores after seeing answers are not independent readiness evidence.

**Scope and services evolve.** Recheck the [official blueprint](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-200), current certification information, and linked product prerequisites. The blueprint's generic resource table contains some older training/service references; its skills-measured bullets remain the scope anchor.

## Practical completion standard

For every objective, be able to explain the contract, implement the smallest relevant example, diagnose a realistic failure, and justify the alternatives. Finish the [readiness gates](06-revision-and-readiness.md), use the [official practice assessment](https://aka.ms/AI200-PA) independently, and remediate remaining weaknesses. Reading the materials alone cannot establish that you will pass.
