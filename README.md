# AI-200 learning materials

**Exam:** AI-200: Developing AI Cloud Solutions on Azure  
**Credential:** Microsoft Certified: Azure AI Cloud Developer Associate  
**Research checked:** 9 December 2026  
**Starting point:** AZ-900/AI-900 knowledge; moving from recognizing services to implementing and troubleshooting them.

If you have studied AZ-900 and AI-900, you already have a useful starting point: you can recognize Azure services and common AI concepts. These materials help you take the next step—write a small application, connect it to Azure services, and investigate problems when it does not work as expected. You do not need to know Python, databases, or container tools before starting; the first stage introduces the foundations used later.

Work by topic rather than by a fixed number of days. Each stage has **exit criteria**: tasks you should be able to do and explain before moving on. Take extra time where a topic is new. These materials follow the official AI-200 **blueprint**, Microsoft's list of skills the exam measures, available on the research date. Recheck it before booking: Microsoft can change objectives, service capabilities, exam policies, and software development kits (SDKs)—the libraries and tools your code uses to work with services.

## Start here

**Site navigation:** the site opens directly to the **Study guide**; the **AI-200** logo returns there. The header keeps **Study guide**, **Labs**, and **Exam Center**, with **Saved** and the theme switch as utilities. Worked examples and labs remain available from the dashboard, and readiness checks remain in Exam Center. Overview, planning, reference-library, and editorial coverage pages remain available by their existing links (the former home content is now `overview.html`), but are not promoted in the main navigation or footer. Source links and required attribution stay with the teaching.

**On this page:** contents follow the actual lesson headings, including the official reading. Headings inside collapsed chapters or extra explanations appear when those sections are opened and disappear when closed. The current visible section is emphasized as you scroll.

**Official course reading:** open the [Microsoft Learn reading companion](assets/official-learn/index.html) for the course's nine paths, 28 modules, and 228 units, with the original text/code kept separate from our explanations. It also includes 28 official lab instruction pages, their 27 directly referenced starter ZIPs, and 138 public module-assessment questions. These are separate from our 138 original practice questions. The [11 December source review](10-review-findings.md#official-course-completeness-review-11-december-2026) records what is local and what remains linked or unverified. This is not a complete offline mirror of all related documentation.

**Start with one topic, not every link.** Open [the topic-based study plan](01-topic-based-plan.md) at Stage 1. You can read the first lessons and try their local Python exercises without creating Azure resources. You do not need to deploy this study site or learn its publishing tools to use it.

**Read Microsoft Learn first, then open the extra explanation when needed.** The HTML lesson pages put the selected official teaching directly in the page, with its source and license identified. **Extra explanation, diagrams, and practice** below it contains our additional teaching and original examples. It starts collapsed so an old explanation or diagram is not mistaken for Microsoft's primary lesson. Worked examples and all 13 original labs remain separate practice material.

The extra explanations cover **why a concept exists and how it works**, not just terms to recognize. Python examples include guided execution and expected results; Azure explanations trace a request or document through services. These additions are labeled separately from the official material. The complete imported Azure course is also available in the reading companion; the lesson pages select relevant units rather than reproducing every linked article.

For each topic, follow this sequence:

1. **Guide—read the official teaching.** Open the matching lesson in [the study guide](02-study-guide.md). Read its Microsoft Learn material first, then expand our extra explanation wherever a term, step, or example needs more detail.
2. **Example—see how the idea becomes code.** Follow the linked [worked implementation example](08-worked-implementation-examples.md). A worked example explains an implementation, its prerequisites, and the expected result. Check whether it runs locally or needs Azure before trying it.
3. **Lab—try it yourself.** Complete the matching exercise in [the lab workbook](03-lab-workbook.md). A lab is a hands-on task with setup and checks. Keep **evidence** of what worked and what you diagnosed, such as a response, a log entry, or a short explanation without secrets. Low-cost does not mean free; review the cost and cleanup instructions first.
4. **Practice—apply what you learned.** Use [paper A](04-practice-exam-a.md) to check foundational understanding and [paper B](05-practice-exam-b.md) for guided scenarios. Revisit the explanations and exercises for mistakes before trying the harder [challenge paper C](09-practice-exam-c.md) without first reading its answers. The [six integrated case studies](11-service-and-integration-scenarios.md) help you reason about several services working together.
5. **Review—choose what to study next.** Use [the revision and readiness guide](06-revision-and-readiness.md) to identify gaps, then use [Microsoft's official Practice Assessment on AI Skills Navigator](https://aka.ms/AI200-PA), which requires sign-in. It is separate from this guide's original practice papers and the public module quizzes. There is no need to rush to a timed attempt before you have practiced the underlying tasks.

**How to read the labels:** **W1-W14** identify worked examples; **L0-L12** identify the 13 labs, starting with foundation lab L0; **P1-P16** identify Python/API lessons. An **objective** is a skill from the official blueprint. Short objective labels, such as **S2**, connect that skill to lessons, labs, and questions; use the plan's checklist to see the mapping. These are navigation labels, not scores or extra qualifications.

Use [the reference library](07-reference-library.md) when a lesson points to required documentation, when you need current setup details, or when you want more depth. Codes such as **E-BLUEPRINT** and **C-ACR** are short names for linked sources in that library. **Essential** identifies relevant reading and examples to work through; **Deep dive** adds design or troubleshooting detail after the essentials. You do not need to read the whole library before starting a lesson.

**Looking for the interactive exam?** Open **index.html** for the study site, then choose **Exam Center** and a practice set. [Exam Center](12-exam-center.md) also describes the sets. Answers stay unrevealed until you confirm submission in the HTML exam. Markdown is the editable text format used for these materials; the HTML pages provide the interactive controls.

The [coverage and depth review](10-review-findings.md) explains what the second review found, what was strengthened, and the remaining limits. All 27 named blueprint objectives have links to study material. That mapping helps you find content; it does not prove that you can implement the skills or that you are ready for the exam.

## What this exam actually emphasizes

| Official domain (skill area) | Official weight | What you need to do |
|---|---:|---|
| Develop containerized solutions on Azure | 20-25% | Build and manage images; deploy and troubleshoot App Service, Container Apps, and AKS |
| Develop AI solutions by using Azure data management services | 25-30% | Use Cosmos DB for NoSQL, PostgreSQL/pgvector, and Azure Managed Redis |
| Connect to and consume Azure services | 20-25% | Implement Service Bus, Event Grid, and Azure Functions |
| Secure, monitor, and troubleshoot Azure solutions | 20-25% | Use Key Vault, App Configuration, OpenTelemetry, and KQL |

The weights show the relative emphasis of each skill area, not how long you personally need to study it. The data-services domain has the largest range. Unfamiliar service names in this table are topics to learn, not prerequisites for opening the guide.

An AI-102 or AZ-204 course can help with overlapping concepts, but neither replaces AI-200's own objective list. Vision, Speech, Document Intelligence, model fine-tuning, Azure AI Search, API Management, and Event Hubs are not explicit top-level objectives in the current list. Learn related concepts when needed, but cover every listed objective first. The official blueprint says related topics may also be tested.

## How to use your existing foundation

Your knowledge of cloud service models, regions, general Azure terminology, and introductory AI concepts will help. Review those ideas as needed rather than starting everything again. Developer tasks may still be new: writing Python, using SQL to query a database, packaging an application with Docker, or describing Kubernetes settings in a text format called YAML. The first stage of the plan helps you check and build these skills before using them in Azure.

Start with the guide's [Python and API fluency chapter](02-study-guide.md#python-and-api-fluency). An **API** is an interface through which one program requests information or work from another. In P1-P16, you build a small local API and a client program that calls it, then investigate failures and try requests again safely. The lessons include explanations, expected outputs, complete files, and worked checkpoint solutions. External Python reading is optional; the local exercise uses only Python's standard library—the modules supplied with Python—and no Azure resources.

For each topic, aim to **explain it, build it, introduce a controlled failure, and find the cause**. For example, change a setting in your own study application, observe the error, and restore the correct value. Only use the lab's intended study resources for failure exercises. Reading is the starting point; being able to explain a result is stronger evidence of learning than copying commands successfully.

## Practice-exam expectations

The three papers contain **120 original questions**, not real exam questions, recalled content, or dumps. Each has 40 questions: 9 container, 12 data, 10 integration, and 9 security/observability questions. Here, **integration** means connecting services so they work together; **observability** means using information such as logs, measurements, and request traces to understand an application. These question proportions fit the official domain ranges; they do not predict Microsoft's exact question distribution or difficulty.

The [integration supplement](11-service-and-integration-scenarios.md) adds **18 questions across six multi-service cases**, for **138 questions total**. Its coverage map identifies focused and integrated question locations for each in-scope service. The supplement is case practice, not a fourth domain-weighted paper.

A and B deliberately include easier recognition questions. They help you learn, but their scores alone are not strong evidence of readiness. C asks you to combine domains, read code and settings, work through numerical problems, and distinguish between similar options. Even an excellent C score is only one study signal, not a reliable prediction of certification results. Do the labs, explain why other options are unsuitable, and use the official assessment as a separate check.

Open **index.html** for the offline study site. **Exam Center** opens all four interactive practice sets and links to readiness checks. On a phone, use **More options** to reach the navigation links and text-size settings; larger screens show the navigation directly. The **On this page** contents expands/collapses like a PDF contents pane. The guide and all six integrated cases include local, zoomable architecture diagrams.

Code samples appear in read-only panels with language labels, line numbers, and **Copy** buttons. Syntax highlighting, generated by Pygments, colors parts of the code to help you distinguish them; it does not mean the code has been executed or verified in your environment. Copying excludes the line numbers and preserves indentation. If your browser blocks clipboard access, the sample is selected for manual copying with an explicit message. Highlighting and line numbers work offline without JavaScript; copy controls require JavaScript.

**Choose the commands for your computer.** A **shell** is the program where you enter commands. Examples pair **Bash** for Linux/macOS/Windows Subsystem for Linux (WSL) with **PowerShell** for Windows. Bash is selected by default in each tab group, so Windows PowerShell users should select the PowerShell tab before copying. Switching one example does not change the others or save a preference. Stay with one shell throughout an exercise because variable assignments, paths, and quoting differ.

Use the arrow keys or Home/End while focused on a tab to switch shells. Copy takes only the selected shell's commands, without tab labels or line numbers. Both labelled versions remain readable without JavaScript and are included when printing. Bash examples use `python3`, `.venv/bin/python`, and `export`/`unset`. Examples that use the curl command-line tool to send web requests require curl version 7.76 or later.

In the HTML versions of papers A/B/C and the integrated cases, select **Start exam**, choose your answers, and use the numbered navigator and **Flag for review** as needed. Select **Review and submit**, check unanswered/incomplete items, then confirm **Submit and show results**. Correct answers and reasoning for every question appear only after submission, with a raw score and domain breakdown. Submitted answers are locked; starting a new attempt requires confirmation.

Attempts are saved in your current browser when local storage is available, so you can resume after reloading. Each paper has its own saved attempt. Storage restrictions are shown explicitly; file/private-browser settings may prevent saving. The elapsed timer includes time away and does not impose a time limit. Changing browsers or moving the files may not retain saved progress. The simulator requires JavaScript: HTML pages show a clear loading/disabled notice rather than exposing static answer keys if it cannot run. Markdown versions retain collapsible keys for separate manual study.

If a paper's content changes, an older saved attempt may no longer match it. The app warns you and keeps that saved data until you confirm a replacement attempt. Replacing it does not reset other papers, bookmarks, or lesson completion.

The exam's question map shows answered, incomplete, and flagged items. Review filters find unfinished or flagged questions. After submission, use the answer-review filters and expand/collapse controls; all explanations are initially shown. A **raw score** counts correct answers, and the domain bars show results by skill area. Use them to choose topics to revisit, not to predict certification results.

For questions with several correct answers, these practice exams award credit only when the complete answer is correct; unanswered and incomplete selections earn zero. Suggested readiness targets are study guidelines, not Microsoft scoring rules or a pass guarantee. This interface practices single-answer, multiple-answer, and case-based questions. It does not reproduce every live-exam format, restrictions on returning to sections, or exam supervision. Answers are included in the local files so scoring can work offline; someone inspecting the page source can find them.

The certification page currently states **120 minutes** for the actual assessment. The official study guide states a **passing scaled score of 700**; that does not mean 70% of raw questions. Confirm your appointment's duration and policies rather than relying on these materials.

## Lessons, completion, and important points

The HTML guide opens as **36 topic-sized lessons**: 16 Python/API lessons, one lesson on relational databases and containers, and 19 Azure service/topic lessons across the four exam domains. The guide dashboard groups them into **Python (16 lessons)** and **Azure (20 lessons, including relational/container foundations)**. Both sections start collapsed, with their completion counts and progress bars visible, so Azure progress is not buried below the Python list. Expand either section to see its chapters and lessons. Overall progress and **Continue learning** remain above the sections. Previous/next links follow the guide's lesson order; use the topic-based plan when choosing the study sequence across chapters. Chapter overviews explain what you need beforehand and how the topics connect. Use the **full guide for reference or printing** for the single-page version.

Guide chapters run from **1** through **5**, with matching subsection numbers; the topic-based plan starts at **Stage 1**. A stage can point to a different-numbered chapter because the plan orders topics by the skills you need first. Chapter numbering preserves existing lesson links, links to section headings, bookmarks, completion, and exam attempts. Changes to a paper's content have the separate saved-attempt check described above. Saved and Continue reading use the current section labels, including for previously saved entries. Lab, worked-example, Python, and objective identifiers are unchanged.

Each lesson header shows its chapter, lesson title, and chapter completion. As you scroll, the compact **Save**, **Top**, and **Highlights** row stays below the site header; the progress display scrolls away. With text enlarged above 100%, the row also scrolls away so it cannot obscure the reading area or selected text. **Top** returns to the top of the page, and the header's **Study guide** link opens the lesson dashboard. Overall completion appears on that dashboard. Controls have 44-pixel touch targets and a visible focus indicator for keyboard use.

On mobile, paired page and exam actions share a row instead of unnecessarily stacking. Labels can wrap, and larger text can reflow without clipping. The header's **Guide**, **Labs**, and **Exams** links share an outlined style and matching desktop icons. **Labs** remains inside **More** on smaller screens.

The default root font size is **14px on mobile** (below 700px wide) and **16px on desktop/tablet**, relative to the usual 16px browser default. Mobile body text is 14.875px because it uses 1.0625rem. Browser font preferences remain respected.

Open **More options > Text size** to decrease or increase text in 12.5% steps, from 87.5% to 200%, or **Reset** to the responsive default. The chosen percentage scales the mobile or desktop base automatically when the viewport changes; at the usual browser default, the root range is 12.25-28px on mobile and 14-32px on desktop. The choice applies across pages and reloads in this browser without changing completion, highlights, bookmarks, theme, or exams. Controls keep at least 44px touch targets even with smaller text. Printed diagrams fit the page independently of the screen text-size preference. Storage failures appear in the settings; the current page can still use the chosen size.

Select **Mark complete** after explaining the idea and trying its example or related lab. Select **Mark incomplete** to reverse it. Reading or scrolling never automatically completes a lesson, and completion is your own assessment, not an exam-readiness score. Continue learning returns to your last unfinished lesson or the next incomplete one; once all are complete, it offers review instead.

Guide-selected **yellow highlighter marks** call out key points in the official reading as well as our extra explanations. The selections are our display annotations, not additional Microsoft wording; the original text stays unchanged. Use **Highlights** near the lesson's top to show or hide these preset marks; it is not a tool for selecting text and saving personal highlights. Its pressed state indicates whether marks are on, and your choice persists across lessons in this browser. This is separate from code syntax coloring: the toggle does not hide text, mark code, change examples, or open the extra explanations. Highlights remain readable in light/dark mode and work offline.

Selections across all 36 lessons emphasize core definitions, service-selection tradeoffs, failure behavior, and common misconceptions, rather than entire paragraphs or code. Short or code-heavy source readings may intentionally have no mark.

Each official reading keeps its Microsoft Learn link visible. Copyright, license links, source revisions, and display-change notices are under **Source and license details**, collapsed by default and expandable without JavaScript.

Some explanations use labelled **Note**, **Tip**, **Important**, and **Warning** callouts to draw attention to useful context or a mistake to avoid. For example, a warning may explain how to handle a secret safely. Their labels and icons carry meaning without relying on color alone. Callouts remain readable without JavaScript and in print; they are not pop-ups and are not hidden by the Highlights toggle.

**ACR annotation pilot:** only **2.1 Azure Container Registry and ACR Tasks** adds personal highlighting. The existing **Highlights** button shows your saved count when nonzero and toggles the compact instructions and both guide-selected and personal highlight styling together. Turning it off disables selection actions without deleting saved highlights. There is no separate My highlights button or Help dropdown. Select prose within one paragraph, list item, or table cell, then choose **Save highlight** (keyboard: **Alt+Shift+H**). A valid selection shows one full-width **Save highlight** button, without a text preview, character count, or Cancel button. Clear the selection or press **Escape** to dismiss it. Unsupported selections, including headings and code blocks, show no save bar. Storage errors still show recovery guidance rather than claiming success. A phone uses its native touch-and-hold text selection. Rose-underlined marks are yours; yellow marks are guide-selected. Tap a saved mark to revisit passages, remove a mark, or undo removal. Unmatched saved quotes remain accessible through a recovery notice. Overlapping selections merge. Guide explanations and warnings are explicitly labelled **Our study note**, with source links; these callouts remain visible when Highlights is off.

Personal highlights are stored separately from completion, bookmarks, and exams, only in this browser/site. They do not sync across devices and can be lost when browser data is cleared. Storage failures are visible; damaged data is not overwritten without confirmation. A quote that no longer matches the lesson is retained for review rather than attached to a guessed location. Code blocks and headings are excluded; their copy controls and contents stay unchanged. Other lessons retain the existing guide-selected highlighting experience.

Highlight review uses icon-only Close and Remove buttons with accessible names and tooltips, matching the study library. **Go to text** stays labelled, and the compact **Undo** action restores the last removed highlight.

Core definitions stay visible in the lesson. Expandable worked explanations add detail where you need it—for example, how SQL combines database tables or how a container image moves through Azure Container Registry. Open them with a click, tap, or keyboard; you do not need to hover over text. Code prerequisites and expected results distinguish examples you can run on your computer from exercises that require you to set up Azure resources.

Section reading-time estimates from Microsoft Learn are hidden in the guide and official reading companion. Actual service durations, retry intervals, code, and study-plan schedules are unchanged.

Completion and highlighting preferences stay in this browser for this site, separately from bookmarks and exam attempts. They do not sync across devices. The browser separates storage by **origin**, the combination of the URL's scheme (such as `https`), host, and port. A different preview address can therefore have separate progress. Storage failures are shown explicitly; retry when access is restored. Damaged progress is preserved until you confirm **Reset damaged progress**; that reset does not delete bookmarks or exams. Without JavaScript, the lessons, original content, and navigation remain readable, but completion cannot be saved.

## Bookmarks and continue reading

Use the **bookmark icon beside a section heading**, or **Save** in the sticky reading toolbar, to keep a section. A filled icon means it is saved; select it again to remove it. **Saved** in the top bar opens your bookmarked sections and each document's latest reading position. Each item has a **trash icon** to remove that bookmark or reading position independently; the **X** closes the dialog. Removing the latest reading item selects the next most recent for Continue reading; removing all reading items hides that card. Removing the current page's position keeps it out of history for the rest of that visit; reopening or reloading a reading page can record it again. These actions do not erase lesson completion, theme preferences, or exam attempts.

The app automatically remembers your section and approximate position within it. Reopen a reading document without a link to a particular heading to resume quietly; no resumed banner appears. A heading link has a **fragment**, the part of its address beginning with `#`. A bookmark or ordinary section link opens that heading instead of an old reading position.

The overview's **Continue reading** card returns to your latest reading document. This differs from **Continue learning**, which follows lesson completion rather than your scroll position. Reading positions are separate for individual lessons, the full guide, plan, labs, worked examples, readiness, references, and review. Exams have their own Start/Resume and Flag for review controls.

Old guide section links route to their corresponding lessons when JavaScript is available. Existing bookmarks and saved guide positions are recognized there without resetting the saved data. Opening the dashboard does not overwrite your old reading position.

Saved does not duplicate the same content across the old guide, full reference, and lesson pages. Existing equivalent entries are merged automatically, retaining the newest reading position and one bookmark per section. Different sections and unrelated documents remain separate, even when their titles match. Storage failures are reported if duplicate cleanup cannot be saved.

**Storage is local, not an account:** bookmarks, reading positions, and exam attempts stay in this browser for this site's origin. They do not sync across devices, browsers, preview URLs, or domains. Private browsing, blocked storage, or clearing site data can prevent or remove saves. Storage problems are shown explicitly; **Saved** provides a retry action. Damaged reading data is preserved until you explicitly confirm its reset, which does not delete exam attempts.

## Mobile-first layout and Vercel hosting

**Reading the site does not require hosting it.** This is a static app: the HTML supplies page content, CSS controls its appearance, and JavaScript adds interactions such as exam scoring. It does not need a backend server that processes requests or an Azure subscription. Azure labs are separate exercises and can require paid resources.

The default layout is a single reading column with collapsed contents, expandable More options, and touch-friendly controls. Saved opens as a panel at the bottom of the screen on phones and a centered dialog on larger screens. Wide tables, code samples, and architecture diagrams scroll inside their own panels rather than widening the page. Compact concept diagrams fit the reading column at the default text size and have full-size links. Increasing text size enlarges diagrams as a whole to preserve their internal text hierarchy; enlarged diagrams scroll within their own panels.

On phones, straightforward tables become labeled cards: each row keeps its values together, with long explanations using the full reading width. Table headers and explicit table semantics remain available to assistive technology. Complex tables (such as merged cells), and tables without JavaScript, keep readable columns in a keyboard-scrollable panel; a swipe/scroll hint appears when an enhanced table overflows. Long code identifiers can wrap without squeezing ordinary words into single-letter lines. Desktop and printed tables retain their row-and-column layout.

**Layout details:** tablet enhancements start at 700 pixels; the contents sidebar that stays visible while scrolling and two-column exam workspace appear at 1100 pixels; full top navigation appears at 1280 pixels.

On phones, body text uses 1.0625rem with 1.65 line spacing, exam answers use 1rem, code and diagram captions use .875rem, and table text uses .9375rem. These follow the 14px mobile root at the usual browser default. Headings, including fluid hero titles, scale proportionally with body text so their relative hierarchy stays intact. Reduced outer and nested padding leaves more room for content; navigation and reading controls wrap when necessary without shrinking touch targets.

The layout uses consistent 4/8-pixel spacing, compact lesson-progress controls, and shared card and button styles. Phone layouts leave room for reading; lesson lists use two columns when space permits. Text lines have a limited width on larger screens so they remain easier to follow. Keyboard focus stays visible, primary controls remain touch-friendly, and your device's reduced-motion preference disables decorative transitions and smooth scrolling.

Temporary reading notifications use full-width banners with a three-second visual countdown. Hovering over a banner or moving keyboard focus to it pauses dismissal. Reduced-motion mode uses separate countdown steps rather than continuous motion. Storage and recovery errors stay visible until dismissed or recovered; they do not disappear with the temporary notifications.

The header keeps the main learning destinations separate from contextual examples, references, readiness, and footer coverage information. Select the AI-200 name to return home. Its text is 22 pixels on larger screens, 18 pixels on phones, and 16 pixels on the narrowest phones, with a 44-pixel-tall link target. Menu uses a three-line icon that changes to an X while open; Saved uses a bookmark icon on phones, alongside the theme control. These controls retain accessible names and 44-pixel touch targets.

Cards, controls, and badges use 4-, 3-, and 2-pixel corner radii respectively. Diagram backgrounds, rectangular shapes, and chart bars use 4-unit corners; circles and ellipses retain their shapes. Outline icons identify navigation, lesson actions, and primary exam actions; less familiar actions retain text labels. Cards use flat surfaces without decorative gradients or raised hover shadows.

The site uses **parchment surfaces, burgundy actions, and warm brown reading text**. Dark mode uses deep wine-brown surfaces and soft rose accents. Completion uses bronze, warnings amber, and errors warm rose; important teaching points retain yellow highlighter marks. Code and teaching diagrams use warm palettes too. Text labels remain available so color is not the only signal.

Colors initially follow your system's light/dark preference. Use the **sun/moon button in the header** to switch modes. Your choice is saved in the browser's `localStorage` under `ai200.theme.v1` and restored before page styles load. It survives reloads, Back/Forward navigation, and browser sessions on the same origin, and updates other open tabs. It does not change bookmarks, completion, or exams. Clearing that stored preference restores the system default. If storage is blocked, the switch still works for the current page and reports that the choice could not be saved.

**Optional: publish your own copy.** Vercel is a service that hosts websites. You can skip the rest of this section if you only want to study. The HTML files included in the repository are already generated from the Markdown sources. Publishing those files does **not** require Python, Markdown, Pygments, or tools from the original authoring session.

To prepare the files for hosting, install Node.js, which also supplies the npm command used below. Open a shell in the project folder—the folder containing this README and `package.json`—and run the build command. A **build** prepares the site's files for deployment; it does not publish them:

```bash
npm run build
```

```powershell
npm run build
```

The build recreates only `dist`, the output folder. It copies the root HTML pages and public `assets` directory and updates asset version hashes so browsers can recognize changed files. Do not edit `dist` by hand; the next build replaces it. Markdown sources, tests, configuration files, and unrelated root files are not included in the public output. Never put credentials in HTML, JavaScript, or public assets: visitors can read those files.

The `vercel.json` configuration selects the **Other** framework preset, `npm run build`, and the `dist` output directory. Existing `.html` links and section links are retained. This site has separate HTML pages; it does not need a rule that redirects every address to a single application page.

To deploy from the command line, run the following from the project folder. The `npx` command runs the Vercel tool; follow its sign-in and project-linking prompts:

```bash
npx vercel
```

```powershell
npx vercel
```

That creates a **preview deployment**, a hosted copy for checking the site. Use `npx vercel --prod` when you intend to publish to your production address. Alternatively, copy this repository to your own remote Git repository and import it into Vercel, using this folder as the project root and the settings above. A remote repository is a hosted copy of the project, such as one on GitHub. Adding the local configuration does not itself publish the site.

**Progress stays local:** attempts are stored in each browser for that site's origin, not in a server account. Existing offline/file-based progress does not automatically transfer to the hosted site. Preview URLs, the production URL, and a custom domain can each have separate progress. Study examples and Azure labs remain instructions; hosting this app does not execute their Python code or provision cloud services. See [Vercel's configuration reference](https://vercel.com/docs/project-configuration/vercel-json) for the deployment settings.

## Editing the learning materials

**This section is for changing the site, not for completing a lesson.** Markdown sources, diagram-generation tools, and HTML checks are included in the repository; none depend on the original authoring session. Edit the Markdown source, then **render** it: convert it into the HTML pages the browser displays. Validation and tests check the generated pages and site behavior.

With Python and Node.js installed, run the following from the project root, preferably in a Python **virtual environment**—an isolated set of Python packages for this project. The Bash and PowerShell sequences perform the same authoring checks; use only the sequence for your shell:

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

After editing Markdown or the HTML generator, render and validate the HTML. When saving a change in Git, include the regenerated root HTML with its sources so the published pages match. Temporary conversion records go into `.build`, a folder excluded from Git. Production deployment uses the saved HTML through the Node-only build; it does not install or run the Python authoring packages.

For authors adding callouts, Python-Markdown accepts `!!! note`, `!!! tip`, `!!! important`, or `!!! warning`, followed by the body indented four spaces. Use them selectively—one or two per lesson—and keep the main explanation in ordinary text.

## Cost and safety

Creating these materials has not deployed Azure resources. Reading the site or taking its practice exams does not run the lab commands. The labs are instructions for you to review and run deliberately.

Start with local exercises. When a lab asks you to **provision** a service, it means create an Azure resource that may incur charges. Create resources one lab at a time, check current prices for your region, and review cleanup instructions before starting. Some later labs reuse earlier resources; check those dependencies before deleting anything. Remove only resources you created for study, after reviewing what the deletion will affect.

Budgets alert you; they do not automatically stop spending. AKS nodes, PostgreSQL, Managed Redis, registries, monitoring, storage, and networking can incur charges even when your application is idle. Keep real credentials, secret values, and personal data out of saved evidence and shared files.

## Official anchors

These links are the official starting points for checking scope, preparation resources, and exam policies. Use the current pages when making booking decisions; the research date above is not a promise that those details remain unchanged.

- [Current AI-200 skills measured](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-200)
- [Certification and assessment details](https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-cloud-developer-associate/)
- [Official AI-200 course and self-directed learning entry point](https://learn.microsoft.com/en-us/training/courses/ai-200t00)
- [Official practice assessment entry point](https://aka.ms/AI200-PA) - sign-in may be required.
- [Exam interface sandbox](https://aka.ms/examdemo) - an interface demonstration, not an AI-200 question bank.
- [Official exam experience and navigation](https://learn.microsoft.com/en-us/credentials/support/exam-duration-exam-experience) - question formats, review, breaks, and Microsoft Learn access; verify the rules for your appointment.
