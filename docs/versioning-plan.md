# App versioning plan

**Status:** The version-bump policy is recorded in [AGENTS.md](../AGENTS.md).
`1.0.0` is the first explicitly numbered version. Tag-based deployment and
its CI checks are still proposed; deployments run as before.

## What the version means

Show only the semantic release version at the bottom of the **More** menu,
outside Settings.
Use `package.json` as the source of truth, keep `package-lock.json` in sync, and
regenerate the checked-in HTML with `npm run render`. A downloaded page keeps
the version it was shipped with; it doesn't claim to be on the latest release.

| Bump | Use it for | Example after `1.0.0` |
| --- | --- | --- |
| Patch | Backward-compatible fixes, wording corrections, and small polish | `1.0.1`: fix an offline download status |
| Minor | New learner-facing features or substantial new study material without breaking existing saves or links | `1.1.0`: add a new lab group |
| Major | Incompatible changes to public routes, saved-data expectations, or the supported sync/API contract | `2.0.0`: replace an integration contract clients depend on |

Pick the highest applicable bump for the release. Repository-only docs, tests,
and tooling don't need a bump unless they change the shipped app. Keep commit
SHAs and image digests in deployment records, not in Settings.

## How releases are tracked

| Question | Where to look |
| --- | --- |
| What version is this checkout preparing? | `package.json` (with a matching lockfile and rendered page label) |
| What shipped, and what changed for learners? | GitHub Releases: one release with notes per `vX.Y.Z` tag |
| Which code ran in production, and what can we roll back to? | The tagged commit and the deployed image digest recorded against the release |

Compare changes against the last published tag when preparing a release. The
release author chooses the bump; the proposed CI checks would verify that the
tag, manifests, and rendered pages agree and that the release version advances.
For a deliberate rollback, redeploy the earlier image rather than moving a
tag. GitHub Releases is the history; don't maintain a second version ledger
by hand.

## Release workflow

1. Start with `1.0.0` as the first explicitly numbered release; don't renumber
   old builds. For later releases, run `npm version patch --no-git-tag-version`
   (or use `minor` or `major`), render, and commit the version files and
   regenerated pages with the release changes.
2. Validate the release commit, including that the package and lockfile versions
   agree and packaged pages show that version. Publish an immutable `vX.Y.Z`
   Git tag on that commit and a GitHub Release with brief learner-facing notes.
   Never reuse a released version for different content.
3. Once release gating is implemented, make the tag the deliberate production
   trigger. The workflow should reject tags that don't match `package.json` or
   aren't on `main`, then deploy the exact tagged commit through the existing
   protected Azure environment. Ordinary pushes to `main` can still build and
   validate without publishing. If another host serves production, apply the
   same gate there or clearly designate it as a preview.
4. Confirm that production serves the intended version. Keep the deployed
   image digest linked to the release for rollback. If needed, redeploy the
   previous known-good digest without retagging it; ship the fix as a new
   version.

Today, pushes to `main` can still deploy automatically. Until the gate is in
place, prepare the version and release notes before pushing changes intended
for production. The first tag should identify the commit actually released.

## Keep compatibility versions independent

- **Offline packs** keep their content-derived revision so a newly built pack
  is distinguishable from an older download. The app version is a display
  label, not a service-worker cache key.
- **Saved study data and exam attempts** keep their existing schema and bank
  version rules. App releases must not reset them. Only incompatible format
  changes should trigger an explicit migration or new data version.
- **Sync and MCP contracts** keep their own compatibility rules. An app
  version bump does not change either protocol.
