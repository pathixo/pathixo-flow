# Runbook: Deploy the Web App

**Status: Pending hosting decision.** No deployment target exists in the repository today — there is no `vercel.json`, no container definition, and no deploy workflow in `.github/workflows/`. Do not treat the steps below as an operational procedure until that decision is recorded as an ADR and this header is removed.

**Symptom** — A reviewed, merged change must reach users.

**Impact** — Release blocked.

## Blocking decision

Before this runbook can be completed, decide and record:

| Question | Why it matters |
| --- | --- |
| Where does `apps/web` deploy? | Determines whether the procedure is a platform CLI, a container push, or a workflow dispatch |
| Does the platform build from source or receive a prebuilt artefact? | Determines whether `pnpm build` runs locally, in CI, or on the platform |
| Which environment variables are required? | A deploy with missing variables fails at runtime, not build time |
| Is there a preview/staging environment? | Determines whether rollback means "re-promote" or "redeploy a commit" |

Until these are answered, the only truthful statement is: **the web app has no deployment procedure.**

## Procedure outline (to be completed)

1. Confirm the commit is on `main` and all required checks are green.
2. Confirm `CHANGELOG.md` has an entry for the change.
3. Build from a clean checkout: `pnpm install --frozen-lockfile && pnpm build`.
4. Deploy the artefact through the chosen platform.
5. Verify:
   - `/` renders with the expected content and no console errors.
   - Navigation anchors resolve (`#capabilities`, `#channels`, `#workflows`, `#integrations`, `#reliability`, `#cta`).
   - Mobile navigation opens, traps focus, and closes on escape.
   - Response headers include the expected caching and security policy.
6. Announce the release in the agreed channel.

## Verification

The deployed URL serves the expected commit, the checks above pass against the deployed environment (not localhost), and no new errors appear in platform logs within the first 15 minutes.

## Rollback

See [`rollback-web.md`](rollback-web.md).

## Escalation

Repository administrator, then the Technical Lead.
