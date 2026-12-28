# AI-200 study app

Static, mobile-first preparation for **AI-200: Developing AI Cloud Solutions on Azure**. Open the [study app](https://app-ai200-dev-e151.azurewebsites.net/) or [build and serve it locally](#editing-and-validation). Studying does not require creating Azure resources.

## Study destinations

- **[Study guide](https://app-ai200-dev-e151.azurewebsites.net/):** the landing page at `/` lists Python, Azure, Hands-on Labs, and Exam Center in that order. Existing `02-study-guide.html` links still work. Study guide progress counts only the 36 Python and Azure lessons; Labs and exams are optional practice. The [full guide](https://app-ai200-dev-e151.azurewebsites.net/02-study-guide-full.html) supports reference and printing.
- **[Labs](https://app-ai200-dev-e151.azurewebsites.net/03-lab-workbook.html):** 13 hands-on exercises, each on its own page, grouped by where to start: locally, with Azure services, or at the capstone. Start with local-only L0, use Resume lab to return to a saved reading position, or open the [full workbook](https://app-ai200-dev-e151.azurewebsites.net/03-lab-workbook-full.html) to print. Required implementation files stay in collapsed W1-W14 sections within their labs. Existing workbook links redirect to the matching section or show a direct link when JavaScript is off.
- **[Exam Center](https://app-ai200-dev-e151.azurewebsites.net/12-exam-center.html):** three 40-question papers and six integrated cases with 18 questions, for 138 original questions. Exam results are separate from Study guide progress. Answers and explanations appear after submission.

The standalone Overview, Plan, Examples, Readiness, References, and Review pages have been removed. This README is repository documentation, not an app page. Sources link directly from the teaching and exam explanations; Microsoft Learn content, source revisions, licenses, and required attribution remain intact. The [official reading companion](assets/official-learn/index.html) remains available.

Read a lesson, try its lab, explain a controlled failure, then use practice results to choose what to revisit. These materials and practice scores do not guarantee an exam result. Verify the [current Microsoft exam objectives](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-200) and use the separate [official Practice Assessment](https://aka.ms/AI200-PA), which requires sign-in.

## Reading controls and study data

### Home Screen app

On iPhone or iPad, open the hosted site in Safari and use **Share > Add to Home Screen**. Launch it using the AI-200 cloud icon. The installed app shows a loading indicator during slower page loads.

Safari **Add Bookmark** or **Add to Favorites** saves a browser shortcut rather than installing the Home Screen app. The hosted build provides a PNG favicon and a standard Apple touch icon for Safari. If an existing Favorite shows old artwork, try opening the updated page and saving it again; don't clear website data.

While online, open **More > Settings** and choose **Download for offline** in the **Offline study** row. The progress bar shows the percentage of files saved, not bytes transferred. Keep the browser or Home Screen app open until it says the Guide, Labs, and Exam Center are ready offline. You can then close and reopen the app without a connection, read the study pages, and take practice exams. Azure lab commands, linked reference pages and files, sign-in, and sync still need a connection. If a study page isn't downloaded, the app shows a retry screen. Use **Update download** when a new version is available. You can retry a failed update without restarting or removing the previous download; it stays available until the replacement finishes. **Remove download** frees space without removing your saved progress. The browser or device may reclaim the download; reconnect to download it again.

The bottom of the **More** menu shows the semantic release version of the page you're viewing, even offline. For a new release, update `package.json` and `package-lock.json` together (for example, `npm version patch --no-git-tag-version`), then run `npm run build` to generate pages with the new label. See the [versioning plan](docs/versioning-plan.md) for release tracking.

If an existing Home Screen shortcut opens to a white screen, first try the same site in Safari with a working connection. Keep the existing shortcut and site data while troubleshooting: removing them can lose browser-only progress. The updated icon may not immediately replace artwork on an existing shortcut.

### Navigation and progress

The cloud logo on the left and the Home icon next to the theme toggle both open the Guide landing page. Home, theme, profile, and More align to the right at every screen size. More opens the same full-screen menu on phones, tablets, and desktops: Quick access groups Labs, Exam Center, Bookmarks, and Highlights; Study topics shows numbered chapters; Settings contains the text-size stepper. The current lesson is marked "Current" and its chapter starts expanded. Elsewhere the most recent lesson is marked "Last visited" and its chapter opens instead. The page behind More stays in place while the menu is open.

**On this page** starts collapsed above the reading column at every width. Open it to jump to a section. Subsections are indented, and the **Current** badge follows your reading position.

On reading pages, a toolbar shows your current section with Bookmark, Highlights (lessons only), Top, and Bottom. Bookmark adds the current section to Bookmarks; it does not save highlights, and your reading position is remembered automatically. Below 700px, the reading column has equal 8px side gutters (wider if needed for a display cutout). Tap the fixed arrow on the right edge, below the initial Contents row on typical phone screens, to slide in the reading tools. The X beside the drawer heading closes it from the same spot. The slide is skipped if reduced motion is enabled. Top and Bottom sit side by side and close the drawer, as does Escape. Bookmark and Highlights leave it open so you can see the result. A slim bar along the bottom of the main header shows how far you have scrolled through the page, updating when sections expand or collapse. This is page position, not lesson completion or mastery.

The default root size is browser-relative **14px below 700px** and **16px on larger screens**, assuming a 16px browser default. **More > Settings > Text size** scales it from 87.5% to 150% in 12.5% steps. Enlarged text lets the wide-screen reading toolbar scroll away (the phone drawer tab stays put), and printed diagrams fit the page.

On wide screens, the reading column has more room without an enclosing card. Account, Bookmarks, and Highlights open as centered dialogs on phones and larger screens, scrolling inside the dialog when needed.

**More > Highlights** lists your saved quotes from all lessons, grouped by lesson and teaching section. Select a quote to jump to the highlighted text. The reading toolbar's **Highlights** still opens the current lesson's review and removal controls.

The app uses **Slate**, a gray-and-blue theme inspired by [GitHub Primer](https://primer.style/product/primitives/color/). It follows the device's light or dark mode unless you use the theme button to override it.

The static loopback preview keeps study data in this browser. The optional Azure runtime adds a profile button just before More at the end of the header: a person icon until you sign in, then your initials. It opens the account panel. Reading and local saves work without Microsoft sign-in. Signing in enables automatic sync for the account's highlights, completion, bookmarks, and reading positions. A host with no sync service runs in plain local mode. A sign-in lasts 30 days from the moment you sign in (a fixed App Service Authentication cookie window, not extended by use); after that, you need to sign in again to sync. Exam attempts, theme, and text size remain browser-local. The Azure runtime is deployed to App Service at https://app-ai200-dev-e151.azurewebsites.net.

While you read, changes normally upload after about two seconds, reading positions at most once a minute, and an active signed-in page checks for updates about every two minutes. Returning to the app schedules a check after about two seconds (at least five seconds after the last check); it does not poll while hidden or offline.

Signing in is invited, not required: a compact, amber Guide-landing banner appears above Contents and the page title and can be dismissed. A fresh signed-out browser shows zero local lessons complete, not a storage error. The account panel shows the email address below the display name when Microsoft provides it. Microsoft handles sign-in; your name, email address and photo are not copied into the study database.

Signing in does not upload, delete, or replace browser-only records. Lesson completion changes merge by lesson, including intentional undo, and competing reading positions use the newer saved spot. Conflicts that cannot be merged safely, such as competing bookmark or highlight edits, retain both versions for a deliberate choice. Signing out hides account progress but leaves its cached copy in the browser.

After a verified sign-in and initial sync, this browser can keep showing and saving cached account progress even if the connection drops or your sign-in expires. Those changes sync only when the same account is authenticated again. On a Home Screen app reopen, a previously verified account with trusted cached progress gets one automatic Microsoft sign-in attempt; if Microsoft still recognizes you, it returns to the study app without asking for your password. If that does not restore the session, your cached progress remains available on this device and you can sign in from the Account panel. Sign out on shared devices to hide cached account progress. After explicit sign-out, automatic sign-in recovery stays off until you choose **Sign in** again. You can still save to separate browser-only progress. Offline progress is separate from the public study-content download.

Storage problems are reported explicitly; damaged data is preserved until an explicit reset. Bookmarks for removed pages remain visible and removable, but cannot be opened.

**Continue learning** on the Guide landing page follows lesson completion. **Bookmarks** lists only bookmarked sections; removing one does not change your reading position. Old guide links and bookmarks still resolve to their lessons.

When an open signed-in page receives a newer reading position, a centered dialog can offer **Resume here** to jump to that spot on the device you're using. Synced lesson completion updates the Guide without a dialog. Choose **Not now** or press Escape to dismiss the resume dialog without moving or undoing sync. Following a link and using Back returns to the spot you left in that tab, not to a new position from sync.

Lessons, the full guide, and Labs remember your place as you scroll. Lessons and the full guide reopen at the saved spot; Labs opens at its index and lets you resume on demand. Explicit section links take precedence over resume. On supported mobile browsers, pull down from noninteractive content at the top of a study page and release when you see **Release to refresh**. You can also use the browser's Reload control or the **Refresh page** button in Labs. Refreshing reloads the page; it does not clear saved data or act as a manual cloud sync control. Account saves use durable device storage; queued edits retry when the account has a verified session and a connection. When you leave, the app saves your final reading position before trying a background upload. A browser that suspends or closes immediately can still delay delivery.

Exam-attempt compatibility follows the questions, shared scenarios, answer keys, objectives, and explanations, not navigation or remediation links. The unchanged question banks retain their previously published version IDs, so existing active attempts and submitted results remain available.

### Study coach over MCP

The optional Azure runtime can give a compatible agent read-only access to your
synced AI-200 progress. See [Study coach setup](docs/study-coach-mcp.md) for
the two available tools, Microsoft Entra setup, and an example coaching prompt.
The endpoint is off by default. It does not read exam attempts, bookmarks, or highlights.

Guide-selected highlights always stay visible. In every lesson, select prose within one paragraph, list item, or table cell and choose the highlighter icon below the right end of the selection (or above it if there isn't room below); on touch screens, hold and drag to select. Highlights opens the lesson's saved-highlight dialog, also available by tapping a personal mark. The dialog shows a short instruction only when there are no saved highlights. The Highlights counter shows saved personal highlights for that lesson. Existing ACR highlights are retained. Personal highlights never appear in shared URLs.

Code panels retain language labels, line numbers, and Copy controls. Bash and PowerShell tabs are alternatives: choose the shell appropriate to your computer. Microsoft Learn source/license details and lab implementations use native collapsed disclosures, usable without JavaScript.

## Editing and validation

Edit Markdown and shared assets, then run `npm run build`. Generated study pages are not checked in. `README.md` is excluded from app generation. Do not edit generated HTML or `dist` manually.

Edit `assets/lesson-notes.md` for the lessons' **Extra explanation, diagrams, and practice** sections. It does not update the main guide source (`02-study-guide.md`), full-guide export, Labs, or pinned Microsoft Learn teaching. Keep lesson headings and anchors aligned with the main guide. Diagrams prefixed `notes-` are exclusive to these additional sections; existing shared diagrams remain unchanged.

Compare each addition with the official teaching already shown above it. Add a useful worked example, failure diagnosis, decision tradeoff, or deeper explanation in plain language; do not rephrase the same definition or repeat an existing diagram or procedure. Practice should apply the concept to a new situation, not ask the learner to repeat the paragraph they just read. Briefly refer back to earlier steps when needed rather than copying them.

Use Node.js 24 and Python 3.11 or later. Create and activate a Python virtual
environment so `npm` can find its `python` command, then install the pinned
renderer dependencies and build. The static build does not need Azure SDKs
or cloud access.

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r scripts/requirements.txt
npm run build
```

```powershell
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r .\scripts\requirements.txt
npm run build
```

Preview at <http://127.0.0.1:8765/> with `python -m http.server 8765 --bind 127.0.0.1 --directory dist`.
After building, use `npm run check:html` to validate the fresh render.
For automated tests, run `python -B -m unittest discover -s tests -p "test_*.py"`
and `npm ci --ignore-scripts` followed by `npm test`.

Rendering preserves source Markdown and writes pages and conversion records
to the ignored `.build` directory. Source manifests under `assets/source-lessons`
identify the selected official teaching; do not edit pinned originals or
remove their licenses.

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

`npm run build` renders Markdown into `.build/pages`, then packages those pages and public assets into ignored `dist/` with asset-version hashes and the offline pack manifest. Serve `dist/`, not the repository root. The build does not publish the site, run Python examples, or provision Azure.

`vercel.json` selects the Other framework preset, installs the pinned Python dependencies, runs `npm run build`, and publishes `dist`. Existing HTML paths and section fragments remain ordinary static links. Optional `npx vercel` deployment requires your own sign-in and project selection; use `npx vercel --prod` only when intentionally publishing production.

Never put credentials in HTML, JavaScript, or public assets. Visitors can read every published file.

## Optional Azure hosting

`server/app.cjs` serves packaged public files and authenticated same-origin sync
APIs. `Dockerfile` packages them into a non-root Node.js 24 container.
`infra/main.bicep` separates foundation provisioning from application creation;
all resource-group-scoped resources target `rg-azure-learning`.

The `Azure container` workflow validates pull requests without Azure access.
Pushes to `main` validate, publish the tested image to ACR, and deploy it to App
Service by digest. Manual runs still default to `validate`; `publish` pushes
the tested image for bootstrap, and `release` also deploys it.
Publishing and deployment run in the `azure-learning` GitHub environment,
which accepts only `main`, and use OIDC rather than stored Azure credentials. They do not
provision infrastructure; the owner applies `infra/main.bicep` separately. The app
is deployed: public reading, the 401 for anonymous calls to protected APIs, and the
Microsoft sign-in redirect are verified. Sign-in with both supported Microsoft
account types and real Cosmos writes still need verification by a signed-in user.
The bootstrap steps (Entra registrations,
the `azure-learning` GitHub environment, and the first image) are performed
manually by the repository owner and are not documented in this repository.

## Lab safety

Lab instructions are learner-run exercises, not deployments performed by this repository. Start locally and use only synthetic data and dedicated study resources. Review subscription, prices, authentication, network access, and cleanup before each cloud command. Budgets alert but do not cap charges.

AKS, databases, Redis, registries, storage, and monitoring can remain billable when idle. Check dependencies before removing a resource reused by another lab. Do not record secrets in screenshots or evidence.
