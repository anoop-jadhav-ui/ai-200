# AI-200 learning materials

**Exam:** AI-200: Developing AI Cloud Solutions on Azure  
**Credential:** Microsoft Certified: Azure AI Cloud Developer Associate  
**Research checked:** 9 December 2026  
**Starting point:** AZ-900/AI-900 knowledge; moving from recognizing services to implementing and troubleshooting them.

This is a topic-based plan, not a calendar. Advance by demonstrating the exit criteria, not by completing a number of days. These materials follow the official AI-200 blueprint available on the research date. Recheck that blueprint before booking: Microsoft can change objectives, SDKs, service capabilities, and exam policies.

## Start here

**Learn visually, keep the detail:** The guide pairs every leaf teaching section with a visual overview and retains the complete explanation and code below it. Worked examples and all 13 labs also include visual maps. Use the diagrams to form a mental model, then use the text and hands-on tasks to make that model precise.

**Looking for the interactive exam? Open [Exam Center](12-exam-center.md) in HTML and choose a paper.** Your answers stay unrevealed until you finish and confirm submission.

1. Follow [the topic-based study plan](01-topic-based-plan.md). Use its objective checklist to record practical evidence.
2. Open [the study guide](02-study-guide.md) and follow its topic-sized HTML lessons, then the linked Microsoft documentation and [worked implementation examples W1-W14](08-worked-implementation-examples.md).
3. Complete the matching exercise in [the low-cost lab workbook](03-lab-workbook.md). Capture evidence before marking a topic complete.
4. Use [paper A](04-practice-exam-a.md) for foundational comprehension and [paper B](05-practice-exam-b.md) for guided scenarios. Remediate, then attempt the harder, mixed-order [challenge paper C](09-practice-exam-c.md) unseen. Work through the [six integrated case studies and service coverage map](11-service-and-integration-scenarios.md) to practice services working together.
5. Use [the revision and readiness guide](06-revision-and-readiness.md) to close gaps, then take Microsoft's official practice assessment.

Find all official documentation, reading priorities, and service-specific deep dives in [the reference library](07-reference-library.md).

The [coverage and depth review](10-review-findings.md) explains what the second review found, what was strengthened, and the remaining limits. All 27 named blueprint objectives are mapped; that alone does not demonstrate implementation proficiency or exam readiness.

## What this exam actually emphasizes

| Official domain | Official weight | What you need to do |
|---|---:|---|
| Develop containerized solutions on Azure | 20-25% | Build and manage images; deploy and troubleshoot App Service, Container Apps, and AKS |
| Develop AI solutions by using Azure data management services | 25-30% | Use Cosmos DB for NoSQL, PostgreSQL/pgvector, and Azure Managed Redis |
| Connect to and consume Azure services | 20-25% | Implement Service Bus, Event Grid, and Azure Functions |
| Secure, monitor, and troubleshoot Azure solutions | 20-25% | Use Key Vault, App Configuration, OpenTelemetry, and KQL |

Do not substitute an AI-102 or AZ-204 course wholesale. Some concepts overlap, but AI-200 has its own objective list. Vision, Speech, Document Intelligence, model fine-tuning, Azure AI Search, API Management, and Event Hubs are not explicit top-level objectives in the current list. Learn adjacent concepts when needed, but cover every listed objective first. The official blueprint itself says related topics may also be tested.

## How to use your existing foundation

You can move quickly through cloud service models, regions, general Azure terminology, and introductory AI concepts. Do not assume those certifications establish Python, SQL, Docker, Kubernetes YAML, SDK authentication, messaging settlement, or vector-query proficiency. The foundation gate in the plan checks those skills explicitly.

The guide's [Python and API fluency chapter](02-study-guide.md#python-and-api-fluency) now teaches each prerequisite directly: P1-P16 include explanations, expected outputs, complete local API/client/retry files, failure exercises, and worked checkpoint solutions. External Python reading is optional; the local lesson uses only Python's standard library and no Azure resources.

For each topic, aim to **explain it, implement it, break it, and diagnose it**. Reading alone is not the completion condition.

## Practice-exam expectations

The three papers contain **120 original questions**, not real exam questions, recalled content, or dumps. Each has 40 questions: 9 container, 12 data, 10 integration, and 9 security/observability questions. These proportions fit the official domain ranges; they do not predict Microsoft's exact question distribution or difficulty.

The [integration supplement](11-service-and-integration-scenarios.md) adds **18 questions across six multi-service cases**, for **138 questions total**. Its coverage map identifies focused and integrated question locations for each in-scope service. The supplement is case practice, not a fourth domain-weighted paper.

A/B deliberately include easier recognition questions and are not strong independent readiness evidence. C adds mixed-domain implementation, code/configuration reading, numerical reasoning, and closer alternatives. Even an excellent C score is only one study signal, not a calibrated certification prediction. Do the labs, explain rejected alternatives, and use the official assessment independently.

Open **index.html** for the offline study site. The always-visible **Exams / Exam Center** button opens all four interactive practice sets. On a phone, use **Menu** to switch documents; larger screens show the navigation directly. The **On this page** contents expands/collapses like a PDF contents pane. The guide and all six integrated cases include local, zoomable architecture diagrams.

Code samples use Pygments syntax highlighting in read-only editor-style panels, with language labels, line numbers, and **Copy** buttons. Copying excludes the line numbers and preserves indentation. If your browser blocks clipboard access, the sample is selected for manual copying with an explicit message. Highlighting and line numbers work offline without JavaScript; copy controls require JavaScript.

Shell examples pair **Bash** for Linux/macOS/WSL with the original **PowerShell** for Windows. Bash is selected by default in each tab group; switching one example does not change others or save a shell preference. Use the arrow keys or Home/End while focused on a tab to switch languages. Copy always takes the selected shell's commands, never the tab labels or line numbers. Both labelled versions remain readable without JavaScript and are included when printing. Bash examples use `python3`, `.venv/bin/python`, `export`/`unset`, and shell-appropriate quoting; use one platform/shell consistently. Curl examples require version 7.76 or later.

In the HTML versions of papers A/B/C and the integrated cases, select **Start exam**, choose your answers, and use the numbered navigator and **Flag for review** as needed. Select **Review and submit**, check unanswered/incomplete items, then confirm **Submit and show results**. Correct answers and reasoning for every question appear only after submission, with a raw score and domain breakdown. Submitted answers are locked; starting a new attempt requires confirmation.

Attempts are saved in your current browser when local storage is available, so you can resume after reloading. Each paper has its own saved attempt. Storage restrictions are shown explicitly; file/private-browser settings may prevent saving. The elapsed timer includes time away and does not impose a time limit. Changing browsers or moving the files may not retain saved progress. The simulator requires JavaScript: HTML pages show a clear loading/disabled notice rather than exposing static answer keys if it cannot run. Markdown versions retain collapsible keys for separate manual study.

The exam's question map shows answered, incomplete and flagged items. Review filters find unfinished or flagged questions. After submission, use the answer-review filters and expand/collapse controls; all explanations are initially shown. Domain bars and raw scores guide remediation, not certification predictions.

Multi-select questions use all-or-nothing scoring in these practice exams; unanswered and incomplete selections earn zero. The suggested readiness targets are study heuristics, not Microsoft scoring rules or a pass guarantee. This interface practices single-answer, multiple-answer, and case-based questions, not all live-exam formats, section-specific navigation restrictions, or proctoring. Answers are embedded locally for offline scoring, not protected against inspecting the page source.

The certification page currently states **120 minutes** for the actual assessment. The official study guide states a **passing scaled score of 700**; that does not mean 70% of raw questions. Confirm your appointment's duration and policies rather than relying on these materials.

## Lessons, completion, and important points

The HTML guide opens as **36 topic-sized lessons**: 16 Python/API lessons, relational/container basics, and 19 Azure service/topic lessons across the four exam domains. The guide dashboard lists every lesson under its chapter, shows overall and chapter completion, and offers **Continue learning**. Previous/next links follow the lesson order. Chapter overviews retain the prerequisites and context; the **full guide for reference or printing** retains the single-page version.

Guide chapters start at **1** and run through **5**, with matching subsection numbers; the topic-based plan starts at **Stage 1**. Chapter references throughout the materials follow this numbering. Existing lesson URLs, heading anchors, bookmarks, completion, and exam attempts stay valid. Saved and Continue reading use the current section labels, including for previously saved entries. Established lab, worked-example, Python, and objective identifiers are unchanged.

Lesson headers show chapter/lesson context once, followed by one title and chapter completion. Progress scrolls away with the lesson header; only the compact Save, Top, and Highlights action row stays below the slim site header while reading. Controls retain 44-pixel touch targets and visible keyboard focus. The duplicate title/bookmark and extra all-lessons link are removed; the header's Guide link still opens all lessons. Overall completion remains on the dashboard instead of being repeated on every lesson.

Select **Mark complete** after explaining the idea and trying its example or related lab. Select **Mark incomplete** to reverse it. Reading or scrolling never automatically completes a lesson, and completion is your own assessment, not an exam-readiness score. Continue learning returns to your last unfinished lesson or the next incomplete one; once all are complete, it offers review instead.

Curated **yellow highlighter marks** call out key definitions, service-selection rules, and common mistakes in every lesson. Use **Highlights** near the lesson's top to change their visibility; your choice persists across lessons. This is separate from code syntax coloring, and it does not hide any text or change examples. Highlights remain readable in light/dark mode and work offline.

Selected tricky explanations also use **Note**, **Tip**, **Important**, and **Warning** callouts, with visible labels and decorative icons rather than color alone. They clarify environment mistakes, retry/settlement ambiguity, identity, vector filtering, cache races, secret handling, and telemetry. Callouts remain readable without JavaScript and in print; they are not dismissible pop-ups and are not hidden by the highlighting toggle. Authors can use Python-Markdown's `!!! note`, `!!! tip`, `!!! important`, or `!!! warning`, followed by the body indented four spaces. Keep callouts separated and to one or two per lesson; ordinary explanations should stay in the main text.

Core definitions stay visible in the lesson. Expandable worked explanations add SQL joins, the ACR image lifecycle, App Service plans/storage, Container Apps setting scopes, transaction-pooling compatibility, Redis command basics, and the OpenTelemetry pipeline without requiring an external article. Open them with a click, tap, or keyboard; they do not depend on hover-only tooltips. Code prerequisites and expected results distinguish runnable local examples from learner-run Azure exercises.

Completion and highlighting preferences stay in this browser on this site's origin, separately from bookmarks and exam attempts. They do not sync across devices. Storage failures are explicit; retry when access is restored. Damaged progress is preserved until you confirm **Reset damaged progress**; that reset does not delete bookmarks or exams. Without JavaScript, the lessons, original content, and navigation remain readable, but completion cannot be saved.

## Bookmarks and continue reading

Use the **bookmark icon beside a section heading**, or **Save** in the sticky reading toolbar, to keep a section. A filled icon means it is saved; select it again to remove it. **Saved** in the top bar opens your bookmarked sections and each document's latest reading position. Each item has a **trash icon** to remove that bookmark or reading position independently; the **X** closes the dialog. Removing the latest reading item selects the next most recent for Continue reading; removing all reading items hides that card. Removing the current page's position keeps it out of history for the rest of that visit; reopening or reloading a reading page can record it again. These actions do not erase lesson completion, theme preferences, or exam attempts.

The app automatically remembers your section and approximate position within it. Reopen a reading document without a section fragment to resume quietly, without a resumed banner; the overview's **Continue reading** card returns to your latest document. This differs from **Continue learning**, which follows lesson completion. A bookmark or ordinary section link opens that heading instead of overriding it with an old position. Reading positions are separate for individual lessons, the full guide, plan, labs, worked examples, readiness, references, and review. Exams retain their own Start/Resume and Flag for review controls.

Old guide section links route to their corresponding lessons when JavaScript is available. Existing bookmarks and saved guide positions are recognized there without resetting the saved data. Opening the dashboard does not overwrite your old reading position.

Saved does not duplicate the same content across the old guide, full reference, and lesson pages. Existing equivalent entries are merged automatically, retaining the newest reading position and one bookmark per section. Different sections and unrelated documents remain separate, even when their titles match. Storage failures are reported if duplicate cleanup cannot be saved.

**Storage is local, not an account:** bookmarks, reading positions, and exam attempts stay in this browser for this site's origin. They do not sync across devices, browsers, preview URLs, or domains. Private browsing, blocked storage, or clearing site data can prevent or remove saves. Storage problems are shown explicitly; **Saved** provides a retry action. Damaged reading data is preserved until you explicitly confirm its reset, which does not delete exam attempts.

## Mobile-first layout and Vercel hosting

This is a static HTML/CSS/JavaScript app: study pages, diagrams, and exam scoring do not need a backend or an Azure subscription. The default layout is a single reading column with collapsed contents, an expandable Menu, and touch-friendly controls. Tablet enhancements start at 700 pixels; the sticky PDF-style contents sidebar and two-column exam workspace appear at 1100 pixels; full top navigation appears at 1280 pixels. Saved opens as a bottom sheet on phones and a centered dialog on larger screens. Wide tables, code samples, and original architecture diagrams scroll inside their own panels rather than widening the page. Compact concept diagrams fit the reading column and have full-size links.

On phones, reading text uses a 17-pixel equivalent with 1.65 line spacing, exam answers use 16 pixels, code and diagram captions use 14 pixels, and table text uses 15 pixels at the default browser font setting. Relative font sizes respect larger browser text settings. Reduced outer and nested padding leaves more room for content; navigation and reading controls wrap when necessary without shrinking touch targets. Tablet and desktop typography is unchanged at the default font setting.

The visual layout uses a shared 4/8-pixel spacing scale, quieter light/dark surfaces, compact lesson-progress controls, and consistent cards and buttons. Phone layouts prioritize reading width rather than stacking large padded boxes; lesson lists use two columns when space permits. Larger screens retain a bounded reading measure. Keyboard focus stays visible, primary controls remain touch-friendly, and reduced-motion preferences disable decorative transitions and smooth scrolling. Temporary reading notifications use edge-to-edge banners with a three-second visual countdown; hovering or keyboard focus pauses dismissal. Reduced-motion mode uses discrete countdown steps rather than continuous motion. Storage and recovery errors stay visible until dismissed or recovered; removing the automatic resumed notice does not hide failures.

The header groups **Guide** directly beside **Exams** on every screen. Both links are text-only on phones; larger screens retain their icons. Its bold burgundy AI-200 wordmark scales from 22 pixels on larger screens to 18 pixels on phones and 16 pixels on the narrowest phones, with a 44-pixel-tall home-link target. Menu uses a hamburger that changes to an X while open; Saved uses a bookmark icon on phones, alongside the theme icon. These compact controls keep accessible names and 44-pixel touch targets. Cards use restrained 4-pixel corners, controls use 3-pixel corners, and badges use 2-pixel corners. Diagram backgrounds, rectangular nodes, and chart bars share a 4-unit SVG corner radius; meaningful circles and ellipses retain their geometry. Consistent outline icons identify navigation, lesson actions, and primary exam actions; text labels remain on less familiar actions. Flat surfaces replace decorative exam-card gradients and raised hover shadows.

The learning palette uses **parchment surfaces, burgundy actions, and warm brown reading text**. Dark mode uses deep wine-brown surfaces and soft rose accents. Completion uses bronze, warnings amber, errors warm rose, and important teaching points retain yellow highlighter marks. Code syntax and all teaching diagrams share warm palettes instead of green/blue accents. Colors initially follow your system's light/dark preference. Use the **sun/moon button in the header** to switch modes; your explicit choice is saved in `localStorage` under `ai200.theme.v1` and restored before styles load on every page. It persists across reloads, cached Back/Forward navigation, and browser sessions on the same origin and updates other open tabs, without changing bookmarks, completion, or exams. Clearing the preference restores the system default. If browser storage is blocked, the switch still works for the current page and shows that the choice could not be saved. Button labels, selected navigation, code, and highlights use contrasting foreground/background pairs rather than applying the same accent everywhere; status text remains available so color is not the only signal.

The checked-in HTML is already generated. Vercel builds do **not** need Python, Markdown, Pygments, or the authoring tools from this session. With Node.js installed, build the deployment bundle from this folder:

```bash
npm run build
```

```powershell
npm run build
```

The build recreates only `dist`, copying the root HTML pages and public `assets` directory and refreshing asset cache hashes. Do not edit `dist` by hand. Markdown sources, tests, configuration files, and unrelated root files are not included in the public output. Do not put credentials in HTML, JavaScript, or the public assets folder. `vercel.json` selects the **Other** framework preset, `npm run build`, and the `dist` output directory. Existing `.html` links and section anchors are retained; this is a multi-page site, not an SPA needing a catch-all rewrite.

For a CLI deployment, run the following from the project folder and complete Vercel's sign-in/project-linking prompts:

```bash
npx vercel
```

```powershell
npx vercel
```

That creates a preview deployment; use `npx vercel --prod` when you intend to publish production. Alternatively, push this local repository to your own remote and import it into Vercel, using this folder as the project root and the settings above. The configuration is prepared locally; adding it does not itself publish the site.

**Progress stays local:** attempts are stored in each browser for that site's origin, not in a server account. Existing offline/file-based progress does not automatically transfer to the hosted site. Preview URLs, the production URL, and a custom domain can each have separate progress. Study examples and Azure labs remain instructions; hosting this app does not execute their Python code or provision cloud services. See [Vercel's configuration reference](https://vercel.com/docs/project-configuration/vercel-json) for the deployment settings.

## Editing the learning materials

Markdown sources, diagram generation, and HTML validation tools are included in this repository; none depend on the original authoring session. With Python and Node.js installed, run the following from the project root, preferably in a Python virtual environment:

```bash
python3 -m pip install -r ./scripts/requirements.txt
python3 ./scripts/build_study_html.py
python3 ./scripts/validate_study_html.py
npm test
python3 -B -m unittest discover -s ./tests -p "test_*.py"
npm run build
```

```powershell
python -m pip install -r .\scripts\requirements.txt
npm run render
npm run check:html
npm test
python -B -m unittest discover -s .\tests -p "test_*.py"
npm run build
```

Run render and HTML validation after editing Markdown or the HTML generator, and commit the regenerated root HTML alongside its sources. Temporary conversion manifests go into ignored `.build`. Production deployment consumes the checked-in HTML through the Node-only build; it does not install or run the Python authoring dependencies.

## Cost and safety

No Azure resources have been deployed by creating these materials. Labs are instructions for you to run deliberately.

Use local exercises first. Provision Azure services one lab at a time, inspect current regional prices, and remove only resources you created for study after reviewing them. Budgets alert you; they do not automatically stop spending. AKS nodes, PostgreSQL, Managed Redis, registries, monitoring, storage, and networking can incur charges even when your application is idle.

## Official anchors

- [Current AI-200 skills measured](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-200)
- [Certification and assessment details](https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-cloud-developer-associate/)
- [Official AI-200 course and self-directed learning entry point](https://learn.microsoft.com/en-us/training/courses/ai-200t00)
- [Official practice assessment entry point](https://aka.ms/AI200-PA) - sign-in may be required.
- [Exam interface sandbox](https://aka.ms/examdemo) - an interface demonstration, not an AI-200 question bank.
- [Official exam experience and navigation](https://learn.microsoft.com/en-us/credentials/support/exam-duration-exam-experience) - question formats, review, breaks, and Microsoft Learn access; verify the rules for your appointment.
