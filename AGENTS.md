# Agent guide

## Project and scope

This repository is a static, mobile-first AI-200 study app. It uses Python to
render Markdown into HTML at build time and vanilla JavaScript/CSS for browser
features. Node.js packages HTML for static hosting. Optional Azure hosting adds
`server/app.cjs`, App Service Authentication, and managed-identity Cosmos DB
access; reading and device saves remain public, while cloud sync requires
sign-in.
There is no frontend framework.

Read `README.md` for the learner experience, authoring commands, and lab safety.
Inspect the current Git status before editing and preserve unrelated changes.
For reviews or idea requests, stay read-only. Do not treat proposed learning
improvements as an approved implementation backlog.

## Project documents

Maintain project documents in `docs/`, including reviews, improvement proposals,
design decisions, and implementation plans requested by the user. Update a
relevant existing document rather than creating duplicate or conflicting notes.
Keep temporary scratch work and task tracking out of the repository.
The renderer excludes `README.md` and `AGENTS.md` from study-source discovery;
keep other project documents under `docs/`, not alongside root study Markdown.

The [learning improvement proposals](docs/learning-improvements.md) record the
review findings and suggested priorities. They are proposals, not implemented
features or permission to start work. Update their status when an approved
change is delivered or a decision changes.

## Edit the source, not its output

| Change | Source of truth |
| --- | --- |
| Individual lessons' extra explanations and practice | `assets/lesson-notes.md` |
| Main guide structure and full reference export | `02-study-guide.md` |
| Hands-on labs and implementation disclosures | `03-lab-workbook.md` |
| Practice papers | `04-practice-exam-a.md`, `05-practice-exam-b.md`, `09-practice-exam-c.md` |
| Integrated case questions | `11-service-and-integration-scenarios.md` |
| Exam Center introduction | `12-exam-center.md` |
| Official teaching selections and composition | `assets/source-lessons/`, `scripts/source_lessons.py` |
| Page rendering and lesson layout | `scripts/build_study_html.py`, `scripts/guide_lessons.py` |
| Annotation markup and generated diagrams | `scripts/study_annotations.py`, `scripts/study_visuals.py` |
| Browser behavior and shared styling | JavaScript/CSS under `assets/` |
| Hosting output | `scripts/build-static.cjs`, `vercel.json` |
| Optional Azure sync API and device adapter | `server/app.cjs`, `assets/study-sync.js` |
| Azure infrastructure and container delivery | `infra/`, `Dockerfile`, `.github/workflows/azure-container.yml` |
| Project reviews, proposals, decisions, and plans | `docs/` |

- Do not manually edit generated HTML, generated SVGs, or `dist/`.
- `npm run render` writes ignored `.build/pages/` and regenerates diagrams.
  Include affected tracked SVGs with their source changes, not generated pages.
- `npm run build` renders and packages the current pages into ignored `dist/`.
  It does not deploy the site or execute Azure lab commands.
- `README.md`, this file, `docs/`, and `.github/` agent guidance are not study pages.
  Documentation/configuration-only edits do not require rendering the app.
- Supplementary notes do not automatically update the full reference source,
  labs, exams, or pinned Microsoft Learn content. Change only requested surfaces.

## Learning and content invariants

- Write plain, beginner-friendly explanations. Compare additions with the
  official teaching already displayed; add an example, decision, failure
  diagnosis, or exercise rather than repeating definitions in harder language.
- Preserve lesson identities, heading/anchor alignment, routes, old links, source
  attributions, and source/license disclosures. Their structure supports saved
  positions, bookmarks, completion, and source-integrity checks.
- Official teaching remains before the closed supplementary disclosure. Do not
  reintroduce generic editorial introductions or prominent annotation help.
- Do not rewrite pinned official originals to simplify them. An explicitly
  requested source update must preserve provenance, licenses, and integrity
  validation; put app-authored clarification outside the official instruction.
- Use original practice scenarios with reasoned answers and relevant official
  references. Do not use exam dumps, promise a pass, or present local scores or
  self-reported completion as validated mastery.
- Lab commands are learner-run examples, not permission to deploy resources.
  Use synthetic data, retain prerequisites, verification and cleanup, and never
  expose credentials or run billable/destructive cloud operations implicitly.

## Browser and saved-data invariants

- Preserve the minimal Guide/Labs/Exam Center navigation, keyboard access,
  responsive layouts, theme support, and enlarged-text behavior. Keep the main
  content wrapper transparent at every width over the soft gray (light mode) or
  dark slate (dark mode) page background; cards and controls retain their own surfaces.
- Finished lessons show a green checked `Complete` chip; unfinished lessons have
  no badge. Keep completion-storage errors explicit.
- Highlights stay visible. The reading action opens the per-lesson dialog and
  retains its counter; More opens the cross-lesson collection. Preserve
  existing saved annotations, including the original ACR lesson key.
- Use the shared study dialog heading and intro styles to keep `.5rem`
  between a modal's title and description, independent of the Close button.
  Use the shared dialog body for consistent spacing before and between sections.
- Use the shared corner tokens in `assets/study-pack.css`: `--radius` for
  surfaces, `--control-radius` for controls, and `--pill-radius` for badges.
  Keep joined or screen-edge corners square where they meet.
- Below 700px the reading actions (current section, Bookmark, Highlights, then Top
  and Bottom side by side) live
  in a right-edge drawer whose arrow tab becomes a close icon beside the heading
  without moving the tap target. Keep it
  keyboard-operable, position it clear of the initial Contents row on typical
  phone viewports, and keep completion-storage
  errors outside it so they stay visible while it is collapsed. With no sticky
  toolbar on phones, heading `scroll-margin-top` must stay within the 24px
  reading boundary, or a Contents jump marks the previous section current.
- The cloud and Home icons share one link to the Guide landing page. Keep
  the cloud on the left and Home, theme, profile, and More on the right.
  Exam Center belongs in More, not the header bar.
  More groups Labs, Exam Center, Bookmarks, and Highlights as separate rows
  under Quick access, then numbered
  chapter disclosures under Study topics, and Text size under Settings. Keep
  one icon-only header and menu structure at every width. The current lesson
  opens its chapter and shows a Current badge; on other pages, the most recent
  lesson opens its chapter and is marked "Last visited". The open menu is a
  fixed full-screen panel at every width
  (so focusing inside it never scrolls the page), locks page scrolling, and
  makes `.layout` inert; body padding (`--header-closed-height`) stands in for
  the closed header so the page does not shift. Keep the
  topic `<details>` excluded from the answer-disclosure rules in
  `scripts/validate_study_html.py`.
- Where present, Contents starts collapsed above the reading column at every
  width. Omit it on the Guide landing page; do not move it to a sidebar or
  reset its open state on resize.
- Chapters are numbered 1-5 as in the study-guide headings (1 is the Developer
  foundation, 2-5 the exam areas); the menu and the guide overview must show
  every chapter with that number. "Lesson N of M" counts within the chapter so
  it matches title numbers such as 2.2; do not reintroduce a global counter.
- Exam attempts and preferences remain browser-local. Signed-out study saves
  without an account cache also remain browser-local. Azure reading positions,
  bookmarks, completion, and annotations use account-scoped IndexedDB and
  authenticated Cosmos snapshots; existing localStorage originals stay intact.
  Never silently clear, migrate, or upload browser originals. Imports require
  preview/consent; same-record conflicts require explicit resolution. Use
  isolated synthetic storage for browser verification. Account offline access
  is scoped to the last trusted account and must be revoked on explicit
  sign-out or account switch. Offline account edits must never upload before
  the same account has a verified session.
- Sync is automatic and deliberately low-traffic: the header profile button opens
  the account panel; there is no manual sync control. Request timing lives in
  the `timing` constants of `assets/study-sync.js` (about 2 s upload delay, 60 s
  position uploads, 2 min active pulls); do not add polling or extra triggers
  without revisiting that budget. Each pending record carries its own `dueAt`, so no flush
  may send a throttled reading position early. A `404` from `/api/session` means
  local mode. Sync-owned browser keys are sessionStorage `ai200.sync.session.v1`
  (10-minute session cache) and localStorage `ai200.sync-invite.v1` (invitation
  dismissal); keep both out of clearing and reset flows. Explicit sign-in uses
  sessionStorage `ai200.sync.sign-in-intent.v1` to restore revoked offline access
  only after a verified session. `/api/session` re-issues
  the Easy Auth login cookie as persistent so reopening the app stays signed in;
  never restore that by automatically redirecting to Microsoft.
- Inspect compatibility/versioning before changing question data, lesson IDs,
  storage schemas, or selection anchors. Report storage failures rather than
  substituting success-shaped defaults.
- Preserve Bash/PowerShell alternatives; they are not duplicate teaching.

## Validation

Run commands from the repository root. Start with the focused tests identified
by the relevant skill; expand when changes cross features or shared generators.
Do not install packages merely to inspect the repository. Python authoring
requirements are pinned in `scripts/requirements.txt`; use a virtual environment
if setup is needed. Use Node.js 24 and `npm ci --ignore-scripts` for locked Azure
runtime dependencies. Static packaging needs no SDKs or cloud access.

```powershell
npm run build
python -B -W error::ResourceWarning -m unittest discover -s tests -p "test_*.py"
npm test
npm run check:html
git -c core.whitespace=cr-at-eol,-blank-at-eol diff --check
```

The sequence above is the comprehensive local check, not a requirement for every
small change. For guidance-only changes, check metadata, links, paths, commands,
and scope without regenerating unchanged pages. Browser regressions require
browser checks in addition to unit tests; use `ai200-ui-validation`. Report
exactly what was exercised and any limitations, especially native iPad Safari
versus desktop touch emulation. Never weaken a test invariant to hide a failure.

## Task-specific skills

- `.github/skills/ai200-content-authoring/SKILL.md`: lessons, official-source
  composition, supplementary notes, labs, and generated diagrams.
- `.github/skills/ai200-assessment-authoring/SKILL.md`: questions, explanations,
  objective mappings, assessment rendering, scoring, and attempt compatibility.
- `.github/skills/ai200-ui-validation/SKILL.md`: reading tools, navigation,
  progress, annotations, responsive CSS, accessibility, and browser validation.

Use the relevant workflow without loading unrelated material. If delegating,
assign non-overlapping source files; serialize shared rendering and browser
runs so agents do not overwrite output or invalidate each other's checks.

## Repository automation and delivery

For every change, assess whether it affects the shipped app. Every release
that changes the shipped app must bump its semantic version: **patch** for
compatible fixes and small polish, **minor** for compatible features or
substantial new study content, and **major** for breaking changes. If changes
ship together, bump once at the highest applicable level. Repository-only
guidance, tests, and tooling do not need a bump unless they change the shipped
app.

Update `package.json` and `package-lock.json` together (for example,
`npm version patch --no-git-tag-version`), then run `npm run build` to generate
the updated HTML. Keep offline cache revisions, saved-data schemas, and exam
bank versions independent of the app version. See the
[versioning plan](docs/versioning-plan.md) for release tracking and the proposed
tag-based deployment workflow.

`.github/github-app.yml` supplies a short instruction pointer and manual checks.
It has no automatic local setup/archive hooks, dependency installs, regeneration,
cloud provisioning, or publishing. The separate Azure container workflow runs
credential-free PR validation; pushes to `main` validate and deploy through its
protected environment. Manual publishing and deployment are also available.
Neither configuration grants an agent permission
to commit, push, create cloud resources, or publish.

Do not create/switch branches, stash, reset, rebase, commit, push, deploy, or open
a pull request unless the user requests the corresponding action. Never claim
that a build or Git push is a production deployment.
