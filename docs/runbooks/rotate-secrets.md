# Runbook: Rotate a Provider Secret

**Symptom** — A credential was committed, pasted into a ticket, shared in a screenshot, or is due for scheduled rotation.

**Impact** — Depends on the credential. A Meta system user token can send messages and incur cost. A Resend key can send email as the domain. An AWS key can reach infrastructure.

**Prerequisites** — Provider console access, deployment secret store access, permission to trigger a redeploy.

> **Current state:** no provider integration is deployed yet. This runbook is written now so the procedure exists before the first token does. Steps marked *(when integrated)* become live with the corresponding service.

## Rule

**Revoke first, then issue, then deploy.** Never issue a replacement before revoking the old one if exposure is suspected — a valid leaked credential is an active liability for every minute it lives.

## 1. Meta WhatsApp system user token *(when integrated)*

1. In Meta Business Suite → System Users, open the system user used by the integration.
2. Revoke the existing token. Do not merely regenerate — confirm the old token is invalidated.
3. Issue a new token with the minimum scopes required by the adapter (messaging only; no business management scopes).
4. Store it in the deployment secret store as `META_SYSTEM_USER_TOKEN`. Never in the repository, never in a `.env` file that is tracked.
5. Redeploy the WhatsApp service so the process picks up the new value.
6. Verify: send a message to an approved internal test recipient (`+12025550100`–`+12025550199`) and confirm delivery plus a ledger entry.

## 2. Resend API key *(when integrated)*

1. In the Resend dashboard, delete the compromised key. Deletion is immediate; regeneration alone is not sufficient.
2. Create a new key scoped to sending only, ideally restricted to the verified domain.
3. Store it as `RESEND_API_KEY` in the deployment secret store.
4. Redeploy the email service.
5. Verify with a send to an internal address and confirm the provider dashboard records it.

## 3. AWS access key *(when integrated)*

1. In IAM, deactivate the access key, then delete it. Deactivation first lets you confirm nothing breaks before permanent removal.
2. Create a replacement key for a dedicated IAM user with least privilege (SES send, and nothing else unless justified).
3. Store `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` in the deployment secret store.
4. Redeploy and verify with a single SES send.

## 4. Repository-level exposure

If the secret reached Git history:

1. Rotate as above. Rotation is the remediation; history rewriting is optional hygiene and does not undo exposure.
2. Open a private security note or contact the administrator — see `SECURITY.md`.
3. Check provider dashboards for usage between the commit and the rotation. Unexpected usage is an incident, not a cleanup.

## Verification

- The old credential returns `401`/`403` when tested directly.
- The service is healthy and performs one real operation successfully.
- `git grep` for the pattern returns nothing in the working tree.
- The deployment environment shows the new value's creation time.

## Escalation

Security incidents go to `security@pathixo.com` per `SECURITY.md`. Do not open a public issue.
