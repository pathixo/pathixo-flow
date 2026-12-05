# Runbook: Roll Back the Web App

**Status: Pending hosting decision.** This runbook depends on the deployment procedure in [`deploy-web.md`](deploy-web.md), which is not yet defined. The principles below hold regardless of platform; the commands do not exist yet.

**Symptom** — A deployed release is faulty: broken page, failed navigation, incorrect content, or a regression that users are hitting.

**Impact** — Users see the defect. Severity depends on the page affected; the marketing page is public.

## Principle

**Restore service first, diagnose second.** Rolling back to the last known-good release is almost always faster and safer than forward-fixing under pressure. A rollback is not an admission of failure; a prolonged outage is.

## Procedure outline (to be completed)

1. **Decide to roll back.** If the defect is user-visible and not trivially fixable in minutes, roll back.
2. **Identify the last known-good release.** Use the platform's release history or the previous tagged commit on `main`.
3. **Redeploy that release** using the platform's promote/rollback mechanism. Do not rebuild from source during an incident if a known-good artefact exists.
4. **Verify** the same checks as `deploy-web.md`, plus the specific symptom that triggered the rollback.
5. **Freeze** further deploys to the affected environment until the cause is understood.
6. **Record** what happened on the incident issue, including the release identifiers before and after.

## Data considerations

The marketing site is stateless, so rollback is safe. Once the authenticated console ships, check whether the faulty release included a database migration:

- **Additive migration** (new nullable column, new table) — rollback is safe; the old code ignores it.
- **Destructive migration** (dropped or renamed column, narrowed type) — rolling back the code may break against the migrated schema. Do not roll back without confirming compatibility, and never roll back a release whose migration cannot be reversed without a restore.

## Verification

The deployed URL serves the previous release, the reported symptom is gone, and no new errors appear in platform logs for 15 minutes.

## Escalation

Repository administrator, then the Technical Lead. If user data or credentials are involved, follow `SECURITY.md` instead of this runbook.
