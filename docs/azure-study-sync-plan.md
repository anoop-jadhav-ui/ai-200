# Azure study sync plan

**Status:** Local API, browser adapter, Bicep, container, and delivery workflow
scaffolded on `azure-study-sync` after scaffolding approval. The approved
foundation was provisioned on 2026-12-17 in `rg-azure-learning`, Central India:
Linux B1 plan, Basic ACR, serverless Cosmos DB, managed identity, protected Key
Vault, Log Analytics, and Application Insights. These resources now incur
charges. The application itself is not deployed; Entra registrations, federation,
and GitHub deployment settings remain unchanged. Changes are uncommitted and
unpushed. Application rollout remains unapproved; live sign-in and sync are
not yet proven.

**Profile feature status:** The header profile button, account panel, automatic
sync, request budget and static-delivery efficiency are **implemented locally**
on `azure-study-sync` and verified against synthetic accounts (see
[Delivered locally](#delivered-locally-profile-and-automatic-sync)). They are
uncommitted, unpushed and not deployed. The offline capability roadmap below
remains a proposal, deliberately sequenced after this work. The current public
Vercel site still has browser-local study data and no account sign-in.

## Confirmed delivery requirements

- Build a Docker image, push it to Azure Container Registry, then deploy that
  image to Azure App Service. Promote the same immutable image digest rather
  than rebuilding separately for deployment.
- Use Microsoft Entra authentication and Cosmos DB for account-owned study data.
- Reading remains public. Highlights, saves, and bookmarks require sign-in.
  Preserve existing anonymous browser records; offer an explicit import after
  sign-in rather than deleting them or uploading automatically.
- Signed-in progress must sync automatically. Learners must not need to click
  Sync, Refresh, or Retry sync, or open their profile to trigger normal saving
  or loading on another device.
- Put all resource-group-scoped infrastructure in **`rg-azure-learning`**.
  Entra app registrations, enterprise applications, and CI workload federation
  are tenant-level objects and cannot be placed inside a resource group.
- Prefer workload identity federation for CI, managed identity for App Service
  image pulls and Cosmos access, and no registry admin credentials or database
  keys in the browser or pipeline.
- Use **GitHub Actions** for CI/CD. Support **personal Microsoft accounts and
  work/school Microsoft accounts**, initially for **personal use / a small
  pilot**.
- The target subscription and Central India pilot architecture were approved
  for scaffolding and separately for foundation provisioning. Application rollout,
  tenant/GitHub setup, and Git delivery remain unapproved.

## Proposed pilot deployment

Use **Central India (`centralindia`)**. Subscription checks confirm Linux B1
App Service availability and quota (0 of 30 used), Cosmos DB regular-region
access, and regional support for ACR, Key Vault, and Azure Monitor resources.
The foundation subsequently provisioned successfully. Future capacity and
application rollout remain subject to Azure availability.

Use one Linux **B1** App Service plan, **Basic** ACR, and **serverless** Cosmos DB
for NoSQL. Keep the account in one region with local backup storage. B1 does not
support deployment slots: the pilot pipeline smoke-tests the image before
deployment; an operator can roll back by redeploying a known-good digest. A deployment can
still cause a short interruption. Do not promise zero-downtime releases.

Live Azure retail prices checked on 2026-12-17 for Central India:

| Item | Basis | Estimated monthly USD |
| --- | --- | --- |
| Linux B1 | $0.018/hour, 730 hours | 13.14 |
| ACR Basic | $0.1666/day, 30 days | 5.00 |
| Cosmos serverless requests | $0.285/million RU, assuming 5 million RU | 1.43 |
| Cosmos data | $0.285/GB-month, assuming 1 GB | 0.29 |
| Key Vault operations | $0.03/10,000, assuming 10,000 operations | 0.03 |

This is approximately **$20/month plus monitoring, backup, network, registry
overage, and any GitHub Actions charges**, before tax. It is not a spending cap
or a subscription-specific quote. Use short log retention, sampling, and
ingestion limits; verify backup support and charges before provisioning.
No remaining subscription credits are assumed.

Pricing source: the [Azure Retail Prices API](https://prices.azure.com/api/retail/prices),
filtered to Central India and the listed consumption meters. Authentication
design follows [App Service's Entra configuration guidance](https://learn.microsoft.com/en-us/azure/app-service/configure-authentication-provider-aad#use-a-managed-identity-instead-of-a-secret).

## Secrets and private-data safeguards

- Never put credentials into source, committed parameters, Docker build args,
  image layers, frontend configuration, generated HTML, or workflow artifacts.
  Build the image from an explicit file allowlist; exclude local environment
  files, Azure session files, Git metadata, and cloud credentials.
- Use a dedicated GitHub deployment identity with OIDC federation constrained
  to this repository and an approved GitHub environment. PR validation must
  have no Azure write access. Separate initial infrastructure/RBAC bootstrap
  from routine image publishing and deployment; avoid subscription-wide
  Owner access for the release identity.
- Disable ACR admin credentials and Cosmos local/key authentication. Give the
  runtime only image pull and scoped Cosmos data access. Use separate identities
  for deployment and runtime.
- Prefer App Service's documented managed-identity federated assertion for
  Entra sign-in when validated for the chosen account audience. If that path
  cannot support both personal and work/school accounts, stop and review the
  alternative before enabling authentication. Any required confidential-client
  credential belongs only in Key Vault through a server-side reference, never
  in chat, workflow variables, or browser code.
- Use HTTPS-only secure session cookies and private API responses with
  `Cache-Control: no-store`. Disable the provider-token store if no downstream
  delegated APIs are needed; do not expose provider tokens to browser code.
  Require authenticated ownership checks and CSRF protection on private writes.
- Do not log request/response bodies, cookies, authorization headers, tokens,
  highlight quotes, or email addresses. Exports must be user-initiated downloads
  rather than public files or build artifacts.
- Before release, inspect staged files and built public assets for secrets,
  scan image layers, and exercise denied/anonymous API access, forged ownership,
  cross-account separation, and sign-out. Do not claim a clean scan before it
  has actually run.

## Learner experience

Keep the guide, labs, and exams public. The current scaffold puts **Sign in to
sync** under **More**; the proposed profile feature moves this entry point to
the header, as detailed below. Once signed in, learners can pick up in another browser with their highlights,
per-page reading position, lesson completion, and bookmarks. Exam attempts,
theme, and text size stay browser-local in the first release. Signed-out readers
can access all study material; attempts to use highlights, saves, or bookmarks
offer sign-in without silently persisting new records. Existing local records
are preserved for explicit import and recovery.

Offer **Import from this browser** after sign-in, with a preview of the data
and the destination account. Do not upload existing data just because someone
signed in. Show a quiet sync status: **Synced**, **Changes waiting to sync**,
or **Sync unavailable - retrying automatically**. No manual sync/retry button
is part of the proposed experience. On sign-out, keep the signed-out
library separate and never display or upload the previous account's records
under another account. If unsynced changes remain, tell the learner before
sign-out; keep pending changes private to the original account, with an explicit
option to remove that account's local cache and pending changes on this device.

## Profile and automatic-sync feature plan

### 1. Scope and recommended design

Provide one familiar account entry point on every page using the shared site
header. The learner signs in, studies normally, and can continue on another
device without operating a synchronization control.

Use an initials avatar in the first version, not a Microsoft profile-photo
integration. Use the existing native account dialog as a compact profile panel,
rather than adding a second account screen, a custom ARIA menu, or different
desktop/mobile components. This keeps keyboard behavior and existing data
management in one place. These are implementation recommendations pending
approval, not changes already delivered.

| Area | Planned behavior |
| --- | --- |
| Desktop header | Rightmost profile button, separate from More and theme. Signed out: person icon and Sign in when space permits. Signed in: initials avatar and a short display-name label. |
| Mobile or constrained header | Same button in the header, showing the person icon or initials only. The profile never disappears into More. Full display name remains available inside the panel. |
| Header overflow | Collapse the name label before shrinking controls. Reuse measured compact/minimal layouts; allow the existing stacked layout when enlarged controls cannot fit. Never remove Guide/Exam access or shrink touch targets to force one row. |
| Profile panel | Avatar, full display name, automatic-save status and Sign out. When signed out, show the sign-in explanation, privacy summary, Sign in with Microsoft and Continue reading/Close. |
| Data management | Keep import, export, cloud-content clearing and device-cache removal inside a clearly labeled Data and privacy disclosure. Existing conflicts and storage errors remain noticeable, not hidden behind that disclosure. |
| More menu | Retain Saved, text size and responsive navigation. Remove its duplicate account entry when the header profile replaces it. |

Keep the closed header compact at default text sizing, including 320px widths.
Use at least 44 by 44 CSS-pixel interactive targets and the existing scalable
control-size token. Do not promise a single header row at 200% text size when
that would require clipping or inaccessible controls.

### 2. Sign-in prompt and truthful privacy copy

Use a small, dismissible invitation on the Guide landing page, outside the
teaching content. Do not add a recurring lesson introduction, timed popup,
forced sign-in modal, or prompt on every scroll. Dismissal can be page-local;
it must not require a tracking identifier or a persistent profile preference.

Suggested invitation:

> Want to save your progress across devices? Sign in with Microsoft.
> Your progress, bookmarks and highlights will sync automatically.

The invitation opens the same profile panel as the header button. Clicking a
protected save action while signed out also opens this panel with a short
contextual explanation. Do not silently perform or queue that protected action
under an unverified identity. After sign-in, restore the study URL and section;
do not persist a pending selection or invent a saved highlight across redirects.

Suggested panel copy:

> Sign in with Microsoft to save your progress, bookmarks and highlights
> automatically across devices. Reading is always available without signing in.

Suggested privacy summary:

> We save your study data and sync metadata under an account identifier. We
> don't copy your Microsoft name, email address or profile photo into our study
> database. Microsoft handles sign-in; we never receive your password.

The privacy summary must be reviewed against the live configuration before
publication. Do not say "we store no user details", "anonymous", "nothing is
stored", or "sign-out deletes everything":

- The account identifier is pseudonymous, not anonymous. Study content,
  versions and update metadata remain account-linked personal data.
- The display name is received from the verified sign-in session to draw the
  profile. It is not a new Cosmos profile record or a browser-local identity
  cache. Authentication cookies and Microsoft's identity processing still exist.
- Highlight text can itself contain personal information. The statement about
  Microsoft profile fields does not mean all saved study content is nonpersonal.
- Cloud clearing leaves tombstones and backups; sign-out normally leaves the
  account's device cache. Explain these limits under Data and privacy.

Do not fetch email, photo, directory profile data or Microsoft Graph tokens for
this feature. A photo upload, editable username, public profile, account linking
or profile database would require a separately reviewed design.

### 3. Identity display and accessibility

Use the existing same-origin `GET /api/session` response:
`enabled`, opaque `account`, and `displayName`. Treat `displayName` as a
presentation label, not a guaranteed username, email address or unique identity.
No new API, Graph permission, Cosmos collection or identity field is needed.

Use up to two initials from the display name, with Unicode-aware character
handling. For example, the synthetic name "Sample Learner" displays "SL".
Handle single-word, non-Latin, blank, unusually long and emoji-containing names
without broken characters; fall back to a generic person icon and
"Microsoft account" when usable initials/name are unavailable. Do not fetch a
third-party avatar as a fallback.

Render names as text, never HTML. Bound and truncate the header label without
truncating the readable name in the panel; long names must wrap there. Isolate
bidirectional name text from neighboring interface text. Never put an account
identifier, token, or email-specific field in a tooltip, DOM data attribute or
accessible label.

The profile is a real button with an accessible name such as "Sign in to save
progress" or "Account for Sample Learner", `aria-haspopup="dialog"` and a
relationship to the existing labeled dialog. The decorative icon/initials
must not produce duplicate screen-reader announcements. A tooltip is not the
only explanation of an icon-only control.

Support Enter/Space to open, Tab within the native modal, Escape and an explicit
Close action. Return focus to the initiating profile or protected-save control,
with the visible header profile as the fallback. Closing or dismissing the
panel must not move the reading position. Preserve visible focus, contrast and
light/dark/system themes; do not use color alone for account/sync state.

### 4. Account and saving states

Authentication and save health are separate. A failed sync must not turn a
verified account into a misleading signed-out success state. A failed session
check must not be interpreted as a known local-only deployment.

| State | Profile/panel feedback | Automatic behavior |
| --- | --- | --- |
| Checking session | Generic profile icon; Checking account. No previous user's name. | Verify session before accessing an account cache; reading remains available. |
| Confirmed signed out | Person icon; sign-in invitation and privacy summary. | Reading is public; no account writes or automatic redirect to Microsoft. |
| Authentication disabled or known local preview | Account/help panel explains that cloud saving is unavailable in this version. | Preserve the explicitly supported local behavior; do not show a working sign-in claim. |
| Production session API missing, unreachable or invalid | Sign-in/sync unavailable, with an explicit explanation. | Retry transient failures automatically; do not silently fall back to local-only success or expose an old account cache. |
| Signed in, loading cloud state | Avatar/name; Loading saved progress. | Load verified account cache and all cloud pages without opening the panel. |
| Healthy and caught up | Avatar/name; Synced. | Passive status; no animation, success toast or action required. |
| Change being saved | Saving progress automatically. | Persist to account-scoped durable storage, then send in the background. |
| Offline with durable queued changes | Saved on this device. Will sync when connected. | Retain the queue; reconnect and flush automatically when the app can reach the service. |
| Transient service failure | Sync unavailable. Retrying automatically. | Retain queued changes and use bounded backoff. Do not label cloud persistence successful. |
| Expired or changed sign-in | Sign in again to continue saving. | Stop unauthorized writes; preserve the original account's pending changes and require verified authentication before reuse. |
| Conflicting snapshot | Some changes need your attention. | Continue syncing unrelated records. Preserve both conflicting versions until the learner chooses; never silently overwrite. |
| Denied, full or corrupt storage | Explicit saving/storage error, with the appropriate recovery explanation. | Do not claim a durable local save, export an invented empty account, or reset damaged records. |

Show detailed state in the panel. Only errors needing attention may add a small
non-color-only indicator beside the avatar; do not add a large header sync
dashboard or expose account data in a badge. Announce meaningful state
transitions politely, not every polling cycle. A successful account sync means
all cloud pages loaded, no pending writes, no unresolved conflicts and no active
error, not merely that the pending count is zero.

### 5. Automatic synchronization lifecycle

1. On sign-in return or page initialization, verify the session, select only
   that account's cache, load cloud records and update the reading tools.
   Authentication success must not automatically upload legacy browser records.
2. On highlights, bookmarks, completion/undo and meaningful scroll changes,
   keep the current payload schemas and debounce/coalescing rules. Acknowledge
   device saving only after the IndexedDB transaction commits, then
   automatically schedule the cloud operation. Opening the profile is never
   required.
3. Reuse automatic initialization, local-change, connectivity-restoration,
   visibility-return and periodic refresh triggers, governed by the request
   budget in section 6. The current unconditional 60-second timer in every tab
   is replaced by visibility-aware, activity-aware, conditional pulls. Another
   active device receives changes on its next scheduled pull, or within seconds
   of returning to it. This is eventual synchronization, not real-time push.
4. On retryable network, throttling or service errors, use a single coordinated
   retry schedule with bounded exponential backoff and jitter, capped at
   5 minutes unless the server requests a longer delay. Honor Retry-After.
   Connectivity signals are hints; successful API responses determine recovery.
   Do not accumulate independent timers or tight polling loops while offline.
5. Session/initialization recovery must also be automatic when failures are
   transient. Ensure controls holding the initially returned storage facade
   can recover; retrying a request is insufficient if those controls retain
   the original failed facade. Reuse change notifications to refresh visible
   data after recovery, without duplicate actions or involuntary scroll jumps.
6. Preserve operation IDs, ETags, atomic cache updates and cross-tab account
   separation. Reuse idempotent operations after interrupted requests; do not
   generate a new operation ID just to retry the same unacknowledged write.
   A local change that lands just as a running sync finishes must still
   schedule a flush; today it can wait for the next timer tick.
7. Remove the manual Retry sync action. Automated recovery must work without
   a reload, opening the account panel or clicking any sync button. Permanent
   validation/storage failures and real conflicts still need truthful,
   specific user guidance rather than infinite retries.
8. On sign-out, preserve the current unsynced-change warning. Do not block
   reading indefinitely waiting for connectivity or discard pending data
   silently. Clear displayed identity/account content from the signed-out view;
   preserve the private account cache unless explicit cache removal was chosen.

Background timers may be suspended when a tab/app is closed or the device sleeps.
Do not promise synchronization while closed or delivery on page unload.
Queued edits retry when the app is opened again and the account is verified.
Offline saving after a verified session is distinct from a cold start that
cannot verify the session; the latter must not expose previous account data.

**No manual sync does not mean automatic legacy migration.** New signed-in
activity and loading the same account on another device are fully automatic.
Existing browser-only records remain an optional one-time, previewed import.
Users moving between hostnames may need the existing export/import path, since
one origin cannot read another's browser storage. Neither path is required for
a new learner to use automatic account sync.

### 6. Request budget and freshness

Goal: far fewer calls, with no manual sync. Local saving stays immediate and
durable; the network becomes a background flush with explicit ceilings.

**Scaffold baseline (from the source and a synthetic request-count run, not live
traffic):**

- Each sync cycle calls `GET /api/session`, then `GET /api/records`, then one
  `PUT` per pending record. The server returns 10 records per page, and an
  account can hold about 38 (one reading, one learning, up to 36 lesson
  highlight records), so one pull can need up to 4 list requests.
- Every local change, including each reading-position save about 250 ms after
  scrolling pauses, starts a full cycle unless one is already running. A
  running cycle re-checks pending records, but a change landing just after its
  final check waits for the next timer tick.
- The 60-second timer runs in every tab, hidden or not, indefinitely, with no
  backoff. Retries after failures reuse the same tick.
- The static server sends no compression or validators and marks every file
  `no-cache`, so each page view downloads raw HTML again: 45 root pages are
  12.5 MB raw (about 2.2 MB gzip), plus 4.0 MB of assets.
- B1 cost is fixed, so call volume mainly affects Cosmos request units, mobile
  data and battery, and the per-account limit of 240 requests per minute.

**Target budget** per signed-in account per browser. These intervals are
starting proposals to confirm or tune with measurement.

| Situation | Today | Target |
| --- | --- | --- |
| Tab hidden or app backgrounded | About 2 or more requests/min | None; one pull on return if the last pull is older than 30 s |
| Visible, no input | 2-5 requests/min, forever | Pull every 2 min for 15 min after the last input, then stop until the next input or return |
| Actively reading | Up to 3 requests per scroll pause | At most 1 position upload/min and 1 conditional pull per 2 min |
| Highlight, bookmark, complete/undo | 3 requests per action | At most 1 `PUT` per changed record after about 2 s coalescing; no session or list calls |
| Several tabs, same account | Multiplied by tab count | One shared schedule; a tab skips a pull if a peer pulled recently |
| Offline or service failing | Retries every tick | Nothing while offline; backoff from 30 s to 5 min with jitter; honor Retry-After |
| Session check | Every cycle | At start, on 401, and after a long hidden period; otherwise detected from pull responses |

Expected steady active use is about 30 pulls and 20 uploads per hour, with no
background traffic when idle or hidden. These are design targets, not measured
results.

**Rules to implement:**

1. Separate commit from flush. Commit to the account's IndexedDB queue at once,
   then schedule the upload. Use a dirty flag so a change made while a cycle is
   running, or just as it ends, always flushes afterward. Skip writes whose
   payload equals the current record.
2. Upload on a schedule by kind. Highlights, bookmarks and completion flush
   after about 2 s coalescing. Reading position uploads at most once a minute
   while changing, plus a best-effort flush when the page is hidden using a
   small `keepalive` request. Never rely on unload delivery.
3. Pull cheaply. Raise the server page size so a normal account loads in one
   page, and bound pages by bytes as well as count. Add an optional `since`
   cursor so an unchanged pull returns an empty list. Do not re-pull after an
   upload; the `PUT` response already carries the new version.
4. Drop the per-cycle session call. Return the existing opaque account marker
   with record responses so an account change is detected without a second
   request. This is an additive response field; do not change ownership rules
   or payload schemas.
5. Share one schedule across tabs. Record the last successful pull time where
   same-account tabs can see it (`BroadcastChannel` or the account cache); a
   tab skips a pull a peer just made. Web Locks may elect a leader where
   supported; keep jittered per-tab scheduling as the fallback.
6. Pause by state. No timers while hidden or offline. Resume on visibility,
   input or the online event, and treat those as hints until a request
   succeeds.
7. Keep the 240-per-minute server limit only as a safety net, and handle
   429 responses with Retry-After.

**Freshness promise:** another tab on the same device updates immediately. A
second device that is open and active sees changes within about 2 minutes, or
within seconds of returning to it. This is not real-time. A push service
(SignalR or Web PubSub) is rejected for now: it adds a service, cost and
complexity for little benefit at pilot scale. Revisit it only if live
multi-device updates become a requirement.

**Static delivery efficiency (recommended with this phase):** compress text
responses (precompressed gzip or Brotli); give content-hashed assets
(`?v=<hash>`, already produced by `scripts/build-static.cjs`) long immutable
caching; add validators (`ETag` or `Last-Modified`) so unchanged HTML returns
304 instead of a full download. This is in `server/app.cjs` and its tests, does
not change URLs or lesson identities, and is also a prerequisite for a
reasonable offline download size. It is a scope addition beyond the profile
and needs approval with the rest of this phase.

**Conflict risk to resolve:** `ai200.reading.v1` holds all bookmarks and all
per-page positions in one record. Automatic position uploads from two devices
used close together can create whole-record conflicts, which would force a
manual choice and contradict the "no manual sync" goal. Phase 1 reduces the
chance by pulling before an upload when the last pull is stale and by capping
position uploads. A durable fix is to merge positions automatically by
per-page `updatedAt` while bookmarks and completion keep explicit choices. That
changes the documented no-merge rule, so it needs separate approval; do not
change the schema or merge behavior silently.

### 7. Implementation sequence after approval

| Step | Files/surfaces | Exit condition |
| --- | --- | --- |
| 1. Profile markup and layout | `scripts/build_study_html.py`, `assets/study-pack.css`, measured-header logic in `assets/study-library.js` | One header profile trigger on all shared-header pages; responsive name/icon states; no duplicate account action under More. |
| 2. Identity and profile panel | `assets/study-sync.js` and shared styles | Update dedicated avatar/name nodes instead of replacing the button's entire text. Reuse the dialog, login return URL, sign-out protections and focus handling; move data tools into a disclosure without hiding errors. |
| 3. Automatic recovery and honest status | `assets/study-sync.js`; storage consumers only where recovery requires it | One retry lifecycle covers initialization, initial cloud reads, queued writes and later refresh. No manual-sync dependency, lost queued writes, false Synced state or account mixing. |
| 4. Request budget | `assets/study-sync.js`, `assets/study-library.js`, `server/app.cjs` | Section 6 targets met: no hidden or idle polling, coalesced uploads, one-page conditional pulls, shared tab schedule, no per-cycle session call. Verified by counting requests in synthetic fixtures. |
| 5. Static delivery efficiency | `server/app.cjs`, `tests/sync-api.test.cjs` | Compression, immutable hashed assets and validators in place; unchanged pages return 304; URLs and lesson identities unchanged. |
| 6. Sign-in invitation and privacy | Shared generator/adapter; this plan and `README.md` | Quiet Guide invitation, contextual sign-in prompt and reviewed privacy text. Distinguish current static hosting from Azure capabilities. |
| 7. Focused regressions and generated output | `tests/browser-sync-checks.js`, `tests/browser-experience-checks.js`, relevant existing model/generator tests; rendered HTML | New behavior and data-preservation cases pass; regenerate only from sources and include affected generated files with implementation. |
| 8. Separately approved hosted acceptance | Existing Azure/GitHub bootstrap and container delivery | Image validation, Entra sign-in and real cross-browser persistence proven before claiming the feature is live. |

No new npm dependency, framework, photo service, profile schema, database or Azure
resource is proposed. Do not change lesson IDs, bookmarks, annotation keys,
exam fingerprints, API ownership rules, or existing payload schema versions.
If implementation reveals a required contract/storage change, stop and review
that change rather than slipping it into profile styling.

### 8. Verification and acceptance

Use synthetic accounts and isolated storage only. Extend the existing sync
fixtures so recoveries happen without their current manual retry-button clicks.
The normal-path acceptance scenario is:

1. Device A signs in and studies, with the profile panel closed. Its highlight,
   bookmark, completion and reading position save automatically.
2. Device B signs in to the same account and restores those records without
   import, refresh or a sync action. A later change on A appears through B's
   automatic refresh; measure the configured interval rather than claiming
   instantaneous delivery.
3. A loses connectivity, creates changes, reloads with a verifiable session,
   and reconnects. Its durable queue flushes automatically, including when a
   change was made during an in-flight sync.
4. A transient first session/cloud request fails and then recovers. Existing
   reading controls become functional without a reload or manual retry.
5. Signing out or changing accounts never reveals the previous account's name
   or cached study content. Expiration, conflicts, clear-versus-stale-device and
   denied/corrupt storage preserve existing safeguards.
6. With `fetch` instrumented in the synthetic fixtures, a hidden or
   long-idle tab makes zero requests; scrolling through a lesson makes at most
   one position upload per minute; a highlight, bookmark or completion makes one
   `PUT` and no list or session call; two same-account tabs make one shared
   pull; and offline or failing periods back off and honor Retry-After.

Also cover display-name omission, long/non-Latin/emoji names, names containing
HTML-like text, avatar fallback, keyboard open/close/focus return, profile access
with More open, and protected-save sign-in prompts. No duplicate/nested dialogs
or unsolicited authentication redirects are allowed. Verify that sign-in does
not upload legacy data and that the optional import remains explicit.

Check 320, 390, 768, 1024 and 1440px widths, default and 200% text, light/dark/
system themes, and identity-label changes after initial layout. Require visible
44px-minimum targets, no whole-page overflow, bounded header-name width and a
panel that fits narrow/landscape viewports. Preserve Guide/Labs/Exam access,
Saved counts, reading progress indicators and lesson-toolbar behavior.

Start with the relevant existing Node model tests, Python guide tests and
header/sync browser runners; use `window.runAI200SyncChecks()` for synthetic
sync and `window.runAI200ExperienceChecks({ headersOnly: true })` for focused
header coverage. Because this crosses shared header/storage behavior, also run
the broad browser runner after focused checks, preserving all existing
assertions and reporting any pre-existing failures separately. Follow AGENTS.md
for source rendering, HTML checks, packaging and whitespace validation.

Live acceptance still requires separately approved Entra and App Service setup
with both personal and work/school Microsoft accounts. Synthetic identity tests
cannot prove these work live. Native iPad Safari must be checked separately;
desktop touch emulation is not equivalent. Review actual cookies, application/
platform logging and database field names before publishing the privacy claim.

The profile and automatic-sync implementation was approved and is delivered
locally. Nothing here authorizes tenant changes, GitHub configuration, commits,
pushes, image publishing or application deployment.

### Delivered locally: profile and automatic sync

Steps 1–7 of the implementation sequence are delivered on `azure-study-sync`,
uncommitted. Step 8 (hosted acceptance) has not happened.

**What exists.** One header profile button, last in the header, shows a person icon
when signed out or in local mode, and initials plus a short first name when there
is room (the label collapses first). It opens a single account panel containing
the avatar and name (text only), a status line, Sign in/Sign out, any conflict
choices, and a "Data and privacy" disclosure holding import, export, clear and
cache controls. There is no manual sync or Retry button. A dismissible Guide
invitation and contextual prompts on protected actions replace the former
More-menu sign-in entry.

**Refinements of the plan made during the build:**

1. **Account binding.** Every `/api/records*` request sends `X-AI200-Account`;
   the server answers `428 ACCOUNT_REQUIRED` or `409 ACCOUNT_CHANGED`. A `409`
   pauses sync, clears that session cache and reloads rather than mixing accounts.
2. **Delta pulls.** `GET /api/records?since=<cursor>` uses a server-issued cursor
   (10 seconds of overlap) persisted with the account cache, so reloads fetch only
   changes. A page load within 30 seconds of the last pull skips the pull; a cold
   cache waits up to 4 seconds for its first pull. `INVALID_CURSOR` resets to a
   full pull.
3. **Session cache.** `/api/session` is cached in sessionStorage
   (`ai200.sync.session.v1`, 10 minutes, signed-in only) and cleared on sign-out,
   cache removal and account change, so page navigation makes no session call.
4. **No pull-before-push.** A conflicting write is detected by the `PUT`
   `If-Match` check (`409`), keeping both versions for a deliberate choice. There
   is still no automatic merge.
5. **Local mode on any host.** A `404` from `/api/session` means there is no sync
   service, so the app runs in plain local mode on every host (previously only on
   loopback). The static Vercel site therefore keeps working; the profile button
   is hidden there.
6. **Invitation dismissal** is stored in localStorage `ai200.sync-invite.v1`.
7. **Uploads honor their due time.** Each pending record carries `dueAt`; a flush
   sends only due records, except page-leave flushes and import/clear, which send
   everything. The reading-position stamp is set when an upload *starts*, and a
   change to the record being uploaded is throttled from that upload. An
   intermittent browser failure exposed that the first version let a position
   change made during an in-flight upload go out immediately; a held-response
   regression scenario now covers it.
8. **Import and clear** wait up to 20 seconds for an in-flight sync instead of
   failing, then flush everything before acting.

**Measured trade-off: header height.** At the default text size the header is 52px
at 320–430px wide, unchanged by the profile button. With enlarged text on phones
the extra control can add a row: 320px at 125% grows from 58px to 115px, and
360–390px at 150% from 69px to 138px. At 200% the header was already stacked and
is unchanged (183px). The header remains sticky. Decide whether this cost is
acceptable or whether enlarged-text phones should keep the profile entry only in
More.

**Verification (synthetic accounts, isolated storage, loopback).**
Node.js 24 ran 60 passing tests (22 sync API, 9 sync client including the new
due-time helpers); Python ran 96; rendering, HTML validation, packaging and
whitespace checks passed. `window.runAI200SyncChecks()` passed repeatedly,
including cold/warm start request counts, coalescing, the in-flight position
case, lost-response recovery, offline queue, conflict, expiry, account change,
hostile display names, import race, 320px enlarged panel, denied/corrupt storage
and real two-browser lesson sync. The `headersOnly`, `annotationsOnly` and
`completionOnly` runners passed. The signed-out state (dark theme) and the
signed-in state (dark and light themes) were inspected visually at 390px.

The broad runner is still not green: it stops at "320px at 125%: pinned controls
obscure the selected passage". With the profile button hidden by an injected
style, the broad runner stops at the same assertion, so it is the existing
enlarged-selection placement failure, not this work. Later checks after it were
not exercised. Two runner assertions were corrected for a button that can be
hidden (the touch-target measurement now skips non-displayed controls) and
failure messages now name the control and width; no invariant was weakened.

**Open decisions and unverified items.**

- The reading snapshot holds bookmarks and every page's position in one record, so
  automatic position uploads from two devices can produce whole-record conflicts.
  Merging positions by per-page `updatedAt` when bookmarks match would prevent
  that, but it changes the no-merge rule above and needs its own approval. It is
  not implemented.
- If the sync service is unreachable at page load, the guide shows the storage
  error and recovers automatically when the service returns, instead of showing
  local progress. Confirm that is the behavior you want.
- Not live-verified: Entra sign-in for personal and work/school accounts, managed
  identity with Easy Auth, hosted Docker/Trivy/gitleaks, and native iPad Safari.
- "Remember this device" offline start will store the display name and an account
  marker locally; the privacy text must change when it is built.

### 9. Offline capability roadmap (after profile and login)

Offline study is a separate phase. It starts only after the profile, login and
automatic-sync work above is delivered and accepted. It is not part of that
work, and nothing here authorizes implementation.

**Intent:** a learner can open the app and keep studying with no connection.
Progress made offline is saved on the device and syncs automatically when the
connection returns. There are two layers:

1. **Offline data (already in the scaffold).** The account-scoped IndexedDB
   outbox is the only place offline personal data lives. Phase 1 must keep it
   intact while changing the sync schedule.
2. **Offline app (new).** A service worker and web app manifest so pages and
   assets load without a network.

**Offline app design:**

- **Scope:** Guide, Labs, Exam Center, shared CSS and JavaScript, generated
  diagrams, and optionally the official reading companion. Current sizes are
  45 HTML pages at 12.5 MB raw, 4.0 MB of assets, and 4.2 MB for the companion,
  about 21 MB on device. Cache Storage holds decoded bodies, so budget device
  space at the raw size even when transfer is compressed.
- **Never cache:** `/api/*`, `/.auth/*`, `/healthz`, non-GET requests,
  redirects (including login), responses marked `no-store`, and anything
  authenticated. Personal data stays only in account-scoped IndexedDB.
- **Versioning:** generate the precache list at build time from the same HTML
  and hashed assets that `scripts/build-static.cjs` produces. Switch caches
  atomically per release, remove old ones after activation, and apply an
  update on the next navigation or launch, never mid-lesson. Serve the
  service worker file itself with `no-cache`.
- **Offline navigation:** old links, redirects, fragments and `?resume=1` keep
  working for downloaded pages. An undownloaded page shows a clear "not
  available offline" page instead of the browser error.
- **Install:** a manifest and icons so learners can add the app to the Home
  Screen. This also improves storage durability on iOS. New icon assets are
  needed.
- **Exams:** attempts are already browser-local, so they work offline once the
  pages are cached.

**Download strategy (decided 2026-12-18):** the offline app is an installable
**PWA** that caches pages automatically through its service worker. There is
no manual "Download all for offline" control, and no first-visit cache-everything
download. Exactly which pages are cached ahead of time and when (for example the
shell plus visited pages, with background caching of the rest on Wi-Fi) is
decided at offline kickoff, within the storage budget above.

**Cold start while offline (decided 2026-12-18):** today a signed-in learner who
opens the app offline cannot have the session verified, so by design the
account cache is not shown. The approved direction is the opt-in "remember this
device" option below; strict mode stays the default until the learner opts in.
Options considered:

1. **Strict (current).** Offline cold start allows reading only; saving needs a
   connection. Safest on shared devices, weakest offline.
2. **Remembered account, opt-in.** After a successful sign-in the learner can
   choose to remember the account on this device for up to N days. Offline
   cold start then opens that account's cache for reading and saving. Every
   upload still needs fresh server authentication. This stores a display name
   and opaque account marker in the browser, so the privacy text in section 2
   would change, and it needs a visible indicator and a removal control.
3. **Guest queue attributed later.** Rejected: attributing offline changes to
   whoever signs in next risks mixing accounts.

Approved: option 2 as an explicit opt-in. Its details (retention period,
indicator and removal control) are finalized at offline kickoff.

**Storage durability:** request persistent storage, show usage and quota, and
report storage failures explicitly. Safari can evict site storage after a
period of non-use unless the app is added to the Home Screen, which would put
unsynced edits at risk. Flush promptly when online, keep export available, and
verify behavior on native iPad Safari before promising durability.

**Offline states** reuse the section 4 table, with one addition: "Offline - this
page is not downloaded."

**Acceptance:** airplane-mode checks in a desktop browser and on real devices:
visited and downloaded pages load cold offline; the fallback page appears for
others; highlights, bookmarks, completion and reading position save offline and
survive reload; reconnect flushes automatically within the section 6 budget;
a new release applies safely; Cache Storage contains no private API response;
and sign-out or account switching never exposes another account's data. Native
iPad Safari is verified separately.

**Prerequisites:** profile and login accepted; static delivery efficiency done;
request budget in place. The download-strategy and cold-start decisions are made
(see above); remaining details are settled at offline kickoff.

## Azure architecture

| Layer | Proposed service and responsibility |
| --- | --- |
| Site and API | A **Linux container on Azure App Service** serves the existing `npm run build` output and a small same-origin Node.js API. Keep the HTML renderer, URLs, and vanilla browser code. Use App Service Authentication for sign-in; allow anonymous page requests and enforce authentication on every sync endpoint. |
| Container delivery | CI validates the app, builds a non-root container, smoke-tests it, and pushes a commit-tagged image to **Azure Container Registry**. Deploy the resulting digest to App Service through an explicit release approval. App Service uses managed identity to pull the image. Keep infrastructure bootstrap separate so deployment never assumes that the registry already exists. |
| Identity | **Microsoft Entra ID** is the proposed v1 default for personal and work/school Microsoft accounts. Prove both account types work in a staging spike, including tenant consent restrictions. Choose **Microsoft Entra External ID** instead if email-based sign-up is required. Decide before recording production identities; an email address is not a safe way to link accounts across providers. |
| Storage | **Azure Cosmos DB for NoSQL**, starting with serverless for pilot traffic. Partition by an opaque account key derived on the server from validated identity claims (for example issuer and subject for the chosen registration). Use the app's managed identity and container-scoped data-plane permissions, not a database key in the browser. |
| Operations | Log Analytics and Application Insights resources are scaffolded, with retention/ingestion limits. Node telemetry export and availability alerts are **not implemented**. Runtime errors log fixed codes without bodies, tokens, identities, or quotes. Do not treat the resource's existence as working APM. |

App Service keeps authentication, static pages, and the API on one origin,
without a separate API gateway or browser token store. Compare its fixed plan
cost with Azure Static Web Apps plus Functions only if cost or hosting constraints
justify the added integration work. Before provisioning, confirm the region,
subscription, custom domain, backup retention, and budget; price App Service,
Cosmos requests and storage, and monitoring against expected traffic. A budget
alert does not cap spend.

## Data and sync rules

- Use existing lesson IDs, canonical reading-page mappings, and section anchors.
  Store reading position as section + within-section fraction (and the
  existing top-of-page flag), not pixels. An explicit section link wins over
  resume. Refreshing or restoring a page does not count as a new reading update.
- Store highlights per lesson, preserving the original ID, block anchor,
  exact quote, context, and offsets. Reuse the current overlap and anchor
  validation rules. If published text changes, show the saved quote in the
  review dialog without attaching it to guessed text. Carry forward the
  original ACR lesson key.
- Store the existing **whole feature snapshots**: `ai200.reading.v1` contains
  all bookmarks/reading positions, `ai200.learning.v1` contains completion and
  last lesson, and `ai200.annotations.v1:<lesson-id>` contains one lesson's
  highlights. Existing payloads retain `schema: 1`; Cosmos adds the owner,
  operation ID, update time, and ETag. This is not per-bookmark or per-position
  merging. Different records sync independently; concurrent changes to the
  same record need a deliberate local/cloud choice, even if they affect
  different items inside that snapshot.
- Use a durable, account-scoped IndexedDB queue and idempotent operation IDs.
  Batch and debounce meaningful scroll updates; flush pending changes when
  practical, but do not rely on page unload for delivery. Apply Cosmos ETag
  checks, timed requests, and periodic/online retries. For stale versions,
  retain both versions and surface the conflict rather than silently overwriting.
  Initialization requires a verified session before opening an account cache;
  a cold start without the session service leaves reading available but does
  not expose previously cached account data.
- Use `GET /api/session`, paginated `GET /api/records`, conditional
  `PUT /api/records`, and authenticated `POST /api/records/validate` for import
  preflight. There is no `/api/study-sync/v1` endpoint. Derive ownership only from
  the platform-validated Entra tenant/object ID pair, hashed server-side;
  never accept a browser-supplied account key. Validate payloads against
  size, schema, and content limits, enforce same-origin mutation/CSRF controls
  and rate limits, and return `Cache-Control: no-store` for private responses.
  Render imported quotes as text, not HTML.
- Read and validate the existing `ai200.reading.v1`, `ai200.learning.v1`, and
  `ai200.annotations.v1:<lesson-id>` records before an explicit import. Keep
  originals untouched and reject damaged imports with a visible explanation.
  Preview does not upload the selected records; confirmation validates them,
  then atomically queues the selected snapshots with transaction-time ETag
  checks. Existing account records default unchecked, including cleared records.
  Explicit replacement can restore removed items or discard account changes.
  If moving off the current hostname, the new
  site cannot read the old browser storage: retain the public hostname where
  feasible, otherwise offer a validated export/import flow on the old origin
  before cutover. The Account dialog exports browser-only or account JSON and
  previews those files on the destination origin. The old origin must first
  receive this export UI; the new site cannot read another origin's storage.
  Exam attempts and preferences are not included.
- **Clear cloud study content** writes retained null-content version markers.
  Stale offline snapshots become conflicts, not unconditional recreations.
  This is **not permanent account deletion**: opaque records and configured
  backups remain. Explicit conflict resolution or import can restore content.
  No account-purge/backup-erasure workflow is implemented. Sign-out preserves
  the account's unencrypted, origin-local device cache unless the user chooses
  its explicit removal action. Browser profile access is not an encryption
  boundary. Exports contain private notes; keep them out of source/artifacts.

## Delivery and acceptance

| Phase | Deliverable and exit condition |
| --- | --- |
| 1. Local scaffold | API/adapter, account-scoped outbox, whole-snapshot conflict resolution, explicit import/export, Bicep, Docker, and delivery workflow exist. PR verification has no Azure identity; image publishing/deployment require manual dispatch and the protected environment. Synthetic checks are not live Azure verification. |
| 2. Image and identity spike | Docker image build/smoke/layer-secret scan remain pending because Docker is unavailable locally. Configure federation, then prove personal and work/school accounts, anonymous pages, cookie protection, spoofed-header rejection, managed-identity image pull, and Cosmos account isolation live. |
| 3. Pilot acceptance | Verify both browsers end to end, offline edits/reload, conflict choices, file import/replacement, clear-versus-stale-device behavior, and shared-device sign-out. Verify keyboard/focus and native mobile Safari. Confirm hostname, privacy notice/contact, costs, and backup retention/restore procedures. |
| 4. Rollout | Not enabled automatically. This pilot has no staging slot or rollout feature flag. Use separate resources/registrations for any future staging environment and reprice/reapprove them. Permanent purge and operational telemetry/alerts remain follow-up requirements before wider use. |

## Bootstrap and release

Keep bootstrap privileges separate from release CI. Foundation steps 1-2 were
completed on 2026-12-17; the remaining steps require separate approval and have
not been executed.

1. Review the nonsecret `infra/main.parameters.json`, the target subscription,
   resource names, region, backup policy, and public authenticated endpoints.
   The approved pilot uses `app-ai200-dev-e151`, `asp-ai200-dev-e151`,
   `crai200deve151`, `cosmos-ai200-dev-e151`, `kv-ai200-dev-e151`,
   `log-ai200-dev-e151`, `appi-ai200-dev-e151`, and `id-ai200-dev-e151`.
   All resource-group-scoped objects go into `rg-azure-learning`.
2. With a separately approved bootstrap identity, validate/what-if and deploy
   `infra/main.bicep` at subscription scope using `phase=foundation`.
   The foundation creates the group, plan, ACR, runtime identity, Cosmos
   database/container and scoped runtime grants, monitoring, and an empty RBAC
   Key Vault. No application image or credentials are provisioned in this step.
   Leave `deployerObjectId` empty for the secretless path.
3. Configure an Entra application for personal and organizational Microsoft
   accounts, v2 tokens, and the final
   `https://<hostname>/.auth/login/aad/callback` redirect. Federate the runtime
   managed identity: issuer `https://login.microsoftonline.com/<home-tenant>/v2.0`,
   subject the identity's **principal ID**, audience `api://AzureADTokenExchange`.
   App Service's `OVERRIDE_USE_MI_FIC_ASSERTION_CLIENTID` holds the identity's
   public **client ID**, not a secret. The registration/identity share a tenant.
   Prove the secretless assertion flow with both account types; stop for review
   rather than adding a secret if unsupported. These tenant-level objects
   cannot belong to a resource group.
4. Configure a separate GitHub OIDC deployment application with issuer
   `https://token.actions.githubusercontent.com`, audience
   `api://AzureADTokenExchange`, and subject
   `repo:anoop-jadhav-ui/ai-200:environment:azure-learning`. Give it `AcrPush`
   scoped to this registry and, once the app exists, `Website Contributor`
   scoped to that app. No subscription Owner, role-assignment authority, Cosmos
   data roles, or Key Vault secret access belongs to release CI.
5. Create GitHub environment `azure-learning`, restrict its allowed branches,
   and require a reviewer. Set its **nonsecret variables**
   `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, and `AZURE_SUBSCRIPTION_ID`.
   No client secret, publish profile, registry password, or database key is used.
   Making the workflow available requires explicitly authorized Git delivery;
   this work has not been published. A pull request can run the read-only
   verification job before merge. GitHub only accepts manual dispatch once
   the workflow also exists on the default branch; do not assume pushing a new
   feature-branch-only workflow registers it for manual runs.
6. Inspect a successful PR verification or dispatch `Azure container` with
   `operation=validate` once available. Its hosted runner builds/smoke-tests the
   non-root image and blocks on detected layer secrets without printing findings. Then explicitly
   dispatch `operation=publish` to push that exact tested image to ACR. Use
   the recorded `registry/ai200@sha256:...` reference for application bootstrap.
7. Deploy the application phase of the same Bicep with `phase=application`,
   the real 64-character `imageDigest` (without `sha256:`), and public
   `entraClientId`. Never deploy the all-zero placeholder digest. Use the same
   foundation parameters; ensure the registration and `PUBLIC_ORIGIN` use the
   same hostname. Bicep enables HTTPS, Easy Auth, managed-identity pull/storage,
   and disables SCM/FTP basic credentials.
8. Complete live pilot acceptance before sharing the app. Routine
   `operation=release` pushes and deploys a tested digest and checks public
   health plus anonymous API denial. It does **not** create resources, prove
   database readiness, run browser acceptance, or automatically roll back.
   Record a known-good digest; rollback is an explicit operator deployment.

The pilot uses public, authenticated ACR/Cosmos/Key Vault endpoints, not private
networking. Easy Auth headers are trusted **only behind App Service
Authentication** with the explicit runtime configuration. Never expose the same
container directly with platform-header trust enabled. The health endpoint
checks the process, not database connectivity. The in-process API rate limiter
resets on restart and is not a distributed abuse-control service.

## Local verification and remaining limits

**Foundation preflight:** subscription access, global-name availability, required
provider registrations, Central India B1 quota (0/30) and Cosmos regular-region
access passed. The draft's disabled ACR export policy was incompatible with
Basic/public-authenticated hosting:
[Microsoft requires Premium and private networking](https://learn.microsoft.com/en-us/azure/container-registry/data-loss-prevention).
The user approved removing that unsupported setting while retaining Basic and
authenticated public access, and enabling seven-day Key Vault purge protection.
Purge protection cannot be disabled afterward; a deleted vault cannot be purged
during retention. Azure subscription what-if succeeded with 11 creates and no
modifications/deletions. The identity-dependent Cosmos role assignment could not
be previewed; its actual post-deployment grant was verified as restricted to
`study/records` for the runtime managed identity.
The bundled conformance helper rejects any `enablePurgeProtection` field, even
`true`; its failure remains recorded. The checker was not changed and protection
was not removed to satisfy it.

**Foundation deployment:** `ai200-foundation-e151` and its three nested deployments
succeeded. All seven primary resources are in Central India with the expected
five ownership/session tags. Actual settings confirm Basic ACR with admin and
anonymous pulls disabled; vault RBAC, soft delete and seven-day purge protection;
Cosmos serverless, disabled local authentication, TLS 1.2 and four-hour/local
periodic backups retained for 24 hours; registry-scoped `AcrPull`; and
container-scoped Cosmos data contributor. The `/owner` partition and `/owner/?`
and `/key/?` indexes are present. Monitoring resources exist with a 30-day
workspace retention and 0.1 GB daily cap, but application telemetry is not
implemented. No direct vault role assignments were created.

Verification initially queried the App Service plan's fields at the wrong
CLI response level and compared a PowerShell-parsed timestamp against a string.
Reading the actual ARM `properties` and preserving JSON tag strings resolved
those local verification errors; no deployed settings or assertions were weakened.
The Linux B1 plan is `Ready`. No application endpoint or learner data was created.

On 2026-12-17, Node.js 24 ran **37 passing tests** and Python ran **96 passing
tests**. Rendering, validation of all 44 content pages, static packaging,
Bicep compilation, and whitespace checks
passed. A heuristic credential-pattern scan of changed sources and packaged
public text found no matches; this is not proof of absence or an image scan.

Isolated Chromium checks passed for the sync adapter and real lesson controls
with synthetic accounts and separate device caches: highlight/bookmark/
completion/reading-resume transfer, anonymous gating, opt-in file import,
transactional stale-preview rejection, offline queue/reload, conflict retention,
account separation, 320px/enlarged account controls, denied/corrupt storage,
and preservation of browser originals. The focused `headersOnly`,
`completionOnly`, and `annotationsOnly` browser runners also passed.

The broad browser runner is **not green**: it exposed existing enlarged-selection
placement and lesson-toolbar divider assertions, with the corresponding code
and assertions already present in `HEAD`. Those unrelated styles were left
unchanged rather than weakening assertions. Native iPad Safari was not tested.

Docker is unavailable locally, so actual image build/smoke/layer-secret scanning
has not run. No GitHub workflow has run. Real Entra cookies/account audiences,
managed-identity federation/image pulls/Cosmos calls, tenant consent, backup
restore, privacy-contact publication, and production sign-out remain unverified.
This scaffold is not a production-readiness or zero-secret-leakage guarantee.

References: [App Service authentication and authorization](https://learn.microsoft.com/en-us/azure/app-service/overview-authentication-authorization),
[App Service Microsoft Entra configuration](https://learn.microsoft.com/en-us/azure/app-service/configure-authentication-provider-aad),
[Microsoft Entra External ID](https://learn.microsoft.com/en-us/entra/external-id/customers/overview-customers-ciam),
and [Cosmos DB optimistic concurrency](https://learn.microsoft.com/en-us/azure/cosmos-db/database-transactions-optimistic-concurrency).
