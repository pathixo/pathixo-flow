# Runbooks

Procedures for the situations where someone is under pressure and cannot afford to rediscover the steps. Each runbook states the symptom, the impact, and the actions in order.

## Rules

1. **Write it before you need it.** A runbook added after an incident is still valuable; one that never existed is not.
2. **Every runbook starts with a symptom** a person can recognise without context.
3. **Every runbook ends with verification** — how you know the problem is actually resolved.
4. **No secrets in runbooks.** Reference the secret store and the variable name, never the value.
5. **Mark inapplicable runbooks explicitly.** A runbook for a service that does not exist yet is listed as `Not yet applicable` rather than omitted, so the gap is visible.

## Index

| Runbook | Symptom | Status |
| --- | --- | --- |
| [CI failure triage](ci-failure-triage.md) | A required check fails and the cause is not obvious | **Live** |
| [Rotate a provider secret](rotate-secrets.md) | A Meta, Resend, or AWS credential is exposed or must be rotated | **Live** |
| [Local development is broken](local-dev-broken.md) | `pnpm install` or `pnpm dev` fails on a working machine | **Live** |
| [Deploy the web app](deploy-web.md) | A release must be published | Pending hosting decision |
| [Roll back the web app](rollback-web.md) | A deployed release is faulty | Pending hosting decision |

### Planned — not yet applicable

These are listed so the gap is visible. Do not write them until the corresponding service exists; a runbook describing imaginary infrastructure is worse than none.

| Runbook | Blocked on |
| --- | --- |
| Webhook verification failure | `apps/whatsapp-automation` |
| Queue backlog or stalled workers | `packages/queue` and Redis deployment |
| Provider outage (Meta, SES, Resend) | Provider adapters |
| Billing ledger discrepancy | `packages/billing-core` |
| Database restore and point-in-time recovery | PostgreSQL deployment (ADR-0002) |

## Writing a runbook

Use this skeleton:

```text
# Runbook: <name>

**Symptom** — what the operator observes.
**Impact** — who is affected and how badly.
**Prerequisites** — access, tools, and where secrets live.
**Diagnosis** — ordered checks, each with what the result means.
**Resolution** — ordered actions, each reversible or marked irreversible.
**Verification** — how to confirm the problem is gone.
**Escalation** — who to contact and when.
```
