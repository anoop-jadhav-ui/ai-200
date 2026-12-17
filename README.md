# AI-200 study app

Static, mobile-first preparation for **AI-200: Developing AI Cloud Solutions on Azure**. Open `index.html` to start with the Study guide. Studying does not require hosting the app or creating Azure resources.

## Study destinations

- **[Study guide](02-study-guide.html):** 36 lessons grouped into Python and Azure, with selected Microsoft Learn teaching, additional explanations, diagrams, and practice. The [full guide](02-study-guide-full.html) supports reference and printing.
- **[Labs](03-lab-workbook.html):** 13 hands-on exercises. Required implementation files, prerequisites, and verification steps are in collapsed Implementation sections within the relevant lab. W1-W14 identify those sections, not separate pages.
- **[Exam Center](12-exam-center.html):** three 40-question papers and six integrated cases with 18 questions, for 138 original questions. Answers and explanations appear after submission.

The standalone Overview, Plan, Examples, Readiness, References, and Review pages have been removed. This README is repository documentation, not an app page. Sources link directly from the teaching and exam explanations; Microsoft Learn content, source revisions, licenses, and required attribution remain intact. The [official reading companion](assets/official-learn/index.html) remains available.

Read a lesson, try its lab, explain a controlled failure, then use practice results to choose what to revisit. These materials and practice scores do not guarantee an exam result. Verify the [current Microsoft exam objectives](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-200) and use the separate [official Practice Assessment](https://aka.ms/AI200-PA), which requires sign-in.

## Reading controls and local data

The header exposes Guide, Labs, and Exam Center, with a non-interactive cloud logo and theme and More as utilities. The More button keeps the same menu icon and is highlighted while open. Saved is inside More on every screen, and Labs moves there on smaller screens. The contents panel follows visible lesson headings; collapsed content remains out of the way.

On reading pages, the toolbar shows your current section. A slim bar along the bottom of the main header shows how far you have scrolled through the page, updating when sections expand or collapse. This is page position, not lesson completion or mastery.

The default root size is browser-relative **14px below 700px** and **16px on larger screens**, assuming a 16px browser default. **More > Text size** scales it from 87.5% to 200% in 12.5% steps. Text hierarchy scales with it; the header adapts to the space its enlarged controls need, with Labs available under More when the compact layout is used. Enlarged reading controls scroll away and printed diagrams fit the page.

The app uses **Slate**, a gray-and-blue theme inspired by [GitHub Primer](https://primer.style/product/primitives/color/). It follows the device's light or dark mode unless you use the theme button to override it.

Lesson completion, highlights, bookmarks, reading positions, preferences, and exam attempts stay in this browser on this site's origin. They do not sync across devices or preview domains. Storage problems are reported explicitly; damaged data is preserved until an explicit reset. Saved retains entries for removed pages as non-clickable, removable records rather than treating the entire library as damaged.

**Continue learning** follows lesson completion. **Saved** provides section bookmarks and per-document reading resume; its trash controls remove individual entries without resetting other features. Old guide links and bookmarks still resolve to their lessons.

Lessons, the full guide, and Labs automatically remember your place as you scroll and when you leave. Reopening a page or refreshing it returns you to the saved spot within the section, including Microsoft Learn teaching. New section links still take you to the section you chose. Reading resume needs browser storage; it does not sync to another browser or device.

Exam-attempt compatibility follows the questions, shared scenarios, answer keys, objectives, and explanations, not navigation or remediation links. The unchanged question banks retain their previously published version IDs, so existing active attempts and submitted results remain available.

Guide-selected highlights always stay visible. In every lesson, select prose within one paragraph, list item, or table cell and choose the highlighter icon beside the selection; on touch screens, hold and drag to select. Highlights opens the lesson's saved-highlight dialog, also available by tapping a personal mark. The dialog shows a short instruction only when there are no saved highlights. The Highlights counter shows saved personal highlights for that lesson. Existing ACR highlights are retained. Highlights do not sync or appear in shared URLs.

Code panels retain language labels, line numbers, and Copy controls. Bash and PowerShell tabs are alternatives: choose the shell appropriate to your computer. Microsoft Learn source/license details and lab implementations use native collapsed disclosures, usable without JavaScript.

## Editing and validation

Edit Markdown and the shared assets, then regenerate the checked-in root HTML. `README.md` is deliberately excluded from app generation. Do not edit generated HTML or `dist` manually.

Edit `assets/lesson-notes.md` for the lessons' **Extra explanation, diagrams, and practice** sections. It does not update the main guide source (`02-study-guide.md`), full-guide export, Labs, or pinned Microsoft Learn teaching. Keep lesson headings and anchors aligned with the main guide. Diagrams prefixed `notes-` are exclusive to these additional sections; existing shared diagrams remain unchanged.

Compare each addition with the official teaching already shown above it. Add a useful worked example, failure diagnosis, decision tradeoff, or deeper explanation in plain language; do not rephrase the same definition or repeat an existing diagram or procedure. Practice should apply the concept to a new situation, not ask the learner to repeat the paragraph they just read. Briefly refer back to earlier steps when needed rather than copying them.

Install the authoring requirements in a Python virtual environment, then use the sequence for your shell:

```bash
python3 -m pip install -r ./scripts/requirements.txt
python3 ./scripts/build_study_html.py
python3 ./scripts/validate_study_html.py
python3 -B -m unittest discover -s ./tests -p "test_*.py"
npm test
npm run build
```

```powershell
python -m pip install -r .\scripts\requirements.txt
npm run render
npm run check:html
python -B -m unittest discover -s .\tests -p "test_*.py"
npm test
npm run build
```

Rendering preserves source Markdown and writes conversion records to the ignored `.build` directory. When saving a source change in Git, include its regenerated HTML. Source manifests under `assets/source-lessons` identify the selected official teaching; do not edit pinned originals or remove their licenses.

The retired Warm palette is backed up in Git history at `64c8e82`.

## Agent workflows

[AGENTS.md](AGENTS.md) maps source files, content and saved-data invariants,
validation, and delivery boundaries. Repository skills provide focused workflows
for [content and labs](.github/skills/ai200-content-authoring/SKILL.md),
[assessments](.github/skills/ai200-assessment-authoring/SKILL.md), and
[UI and browser validation](.github/skills/ai200-ui-validation/SKILL.md).

[GitHub Copilot app configuration](.github/github-app.yml) adds the instruction
pointer and manual HTML validation, JavaScript test, and local build commands.
Review and accept the configuration in the app before it takes effect. There are
no automatic setup/archive hooks or publishing commands; these files do not
grant permission to commit, push, deploy, or run cloud labs.

## Static hosting

`npm run build` recreates `dist` from root HTML and public assets, updating asset-version hashes. It does not publish the site, run Python examples, or provision Azure. Node.js is sufficient to build the already-generated app; Python is only needed for authoring.

`vercel.json` selects the Other framework preset, `npm run build`, and the `dist` output directory. Existing HTML paths and section fragments remain ordinary static links. Optional `npx vercel` deployment requires your own sign-in and project selection; use `npx vercel --prod` only when intentionally publishing production.

Never put credentials in HTML, JavaScript, or public assets. Visitors can read every published file.

## Lab safety

Lab instructions are learner-run exercises, not deployments performed by this repository. Start locally and use only synthetic data and dedicated study resources. Review subscription, prices, authentication, network access, and cleanup before each cloud command. Budgets alert but do not cap charges.

AKS, databases, Redis, registries, storage, and monitoring can remain billable when idle. Check dependencies before removing a resource reused by another lab. Do not record secrets in screenshots or evidence.
