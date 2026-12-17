# Azure study sync plan

**Status:** Proposed. This plan does not authorize implementation, account
registration, Azure provisioning, or deployment.

## Learner experience

Keep the guide, labs, and exams public. Add **Sign in to sync** under **More**.
Once signed in, learners can pick up in another browser with their highlights,
per-page reading position, and lesson completion. Bookmarks, exam attempts,
theme, and text size stay browser-local in the first release. Signed-out study
continues to work as it does today.

Offer **Import from this browser** after sign-in, with a preview of the data
and the destination account. Do not upload existing data just because someone
signed in. Show a quiet sync status: **Synced**, **Changes waiting to sync**,
or **Sync unavailable** with a retry action. On sign-out, keep the signed-out
library separate and never display or upload the previous account's records
under another account. If unsynced changes remain, tell the learner before
sign-out; keep pending changes private to the original account, with an explicit
option to remove that account's local cache and pending changes on this device.

## Azure architecture

| Layer | Proposed service and responsibility |
| --- | --- |
| Site and API | **Azure App Service** serves the existing `npm run build` output and a small same-origin Node.js API. Keep the HTML renderer, URLs, and vanilla browser code. Use App Service Authentication for sign-in; allow anonymous page requests and enforce authentication on every sync endpoint. |
| Identity | **Microsoft Entra ID** is the proposed v1 default for personal and work/school Microsoft accounts. Prove both account types work in a staging spike, including tenant consent restrictions. Choose **Microsoft Entra External ID** instead if email-based sign-up is required. Decide before recording production identities; an email address is not a safe way to link accounts across providers. |
| Storage | **Azure Cosmos DB for NoSQL**, starting with serverless for pilot traffic. Partition by an opaque account key derived on the server from validated identity claims (for example issuer and subject for the chosen registration). Use the app's managed identity and container-scoped data-plane permissions, not a database key in the browser. |
| Operations | **Azure Monitor / Application Insights** for sync error rate, latency, throttling, and availability. Redact tokens, identities, highlight quotes, and request bodies from logs. Keep staging and production identity registrations and databases separate. |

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
- Use separate versioned records for reading positions, completion by lesson,
  and highlights by lesson. Record completion and undo as explicit edits. Model
  highlight removals and history removals explicitly; absence in an older
  snapshot is not a delete. Retain deletion markers in v1 so stale devices and
  imports cannot silently recreate removed records.
- Use a durable, account-scoped IndexedDB queue and idempotent operation IDs.
  Batch and debounce meaningful scroll updates; flush pending changes when
  practical, but do not rely on page unload for delivery. Apply Cosmos ETag
  checks and bounded retries. Merge independent edits; for incompatible highlight
  edits or same-record updates based on a stale version, retain the authoritative
  version and surface the conflict rather than overwriting it on reconnect.
- Start with authenticated snapshot reads and bounded mutation batches under
  `/api/study-sync/v1`. Derive ownership only from server-verified claims;
  never accept a browser-supplied account key. Validate payloads against
  size, schema, and content limits, enforce same-origin mutation/CSRF controls
  and rate limits, and return `Cache-Control: no-store` for private responses.
  Render imported quotes as text, not HTML.
- Read and validate the existing `ai200.reading.v1`, `ai200.learning.v1`, and
  `ai200.annotations.v1:<lesson-id>` records before an explicit import. Keep
  originals untouched, skip damaged records with a visible explanation, and
  keep import retries idempotent. If moving off the current hostname, the new
  site cannot read the old browser storage: retain the public hostname where
  feasible, otherwise offer a validated export/import flow on the old origin
  before cutover. Never use that export to move unrelated saved data.
- Provide a way to export or delete cloud study data without deleting the
  learner's Microsoft identity. Define deletion retention in backups and
  invalidate old sync queues on deletion so they cannot repopulate the account.

## Delivery and acceptance

| Phase | Deliverable and exit condition |
| --- | --- |
| 1. Identity and hosting spike | Prove anonymous access, both intended sign-in account types, authenticated `/api` and same-origin cookies, opaque account separation, and managed-identity database access in staging. Confirm budget and the production hostname. |
| 2. API and local adapter | Add versioned validation, per-account reads and writes, idempotency, and conflict handling. Keep offline and signed-out study working. Run synthetic tests for unauthorized access, account switching, retries, stale writes, delete-versus-offline-edit, and throttling. |
| 3. Learner flows | Add opt-in import, sync status, resume, export, and deletion. In two isolated browser profiles, save highlights, complete and undo a lesson, and resume mid-section; confirm the second profile sees the changes and explicit links still win. Test mobile Safari and shared-device sign-out, malformed local data, and a failed or repeated import. |
| 4. Rollout | Pilot behind a feature flag with staging data first. Publish the privacy notice and verify backup/restore and deletion handling. If rollback is needed, disable cloud sync without taking down study pages or clearing local or cloud data. |

References: [App Service authentication and authorization](https://learn.microsoft.com/en-us/azure/app-service/overview-authentication-authorization),
[App Service Microsoft Entra configuration](https://learn.microsoft.com/en-us/azure/app-service/configure-authentication-provider-aad),
[Microsoft Entra External ID](https://learn.microsoft.com/en-us/entra/external-id/customers/overview-customers-ciam),
and [Cosmos DB optimistic concurrency](https://learn.microsoft.com/en-us/azure/cosmos-db/database-transactions-optimistic-concurrency).
