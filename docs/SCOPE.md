# Pathixo Flow — Project Scope & Boundaries

## 1. Functional Scope Matrix

| Capability Area | In Scope (MVP — `v3.0`) | P1 / Post-Pilot | Explicitly Excluded (Non-Goals / P2) |
| :--- | :---: | :---: | :---: |
| **Lead Ingestion** | Selected first source only, validation, idempotency key, lead persistence | Additional lead sources after first stabilizes | Multi-source CRM / omnichannel lead inbox |
| **WhatsApp Dispatch** | Approved templates, consent/opt-out enforcement, delivery status tracking | Multi-WABA routing, media/interactive enhancements | Unofficial web scraping, bulk spam, policy evasion |
| **Email Automation** | *Deferred to P1* (no unrelated email work that jeopardizes pilot) | Transactional/workflow templates, SES/Resend adapters, bounce/suppression | Unsolicited cold email campaigns |
| **Operations & Console** | Internal engineer & operator execution inspection, DLQ/retry visibility; `(auth)` & authorization guard prerequisite before exposing real client execution data | Operator RBAC roles, audit log UI | Client self-service portal, shared customer inbox |
| **Financial Ledger** | Client usage attribution, date-effective rate cards, idempotency, reconciliation | Reconciliation exports, usage/cost reporting | External payment gateway billing engine |
| **Deployment** | Hybrid deployment (shared or dedicated selected per client) | Repeatable deployment packs & runbooks | Full automated deployment control plane |
| **Workflow Logic** | Configuration-first rules for lead follow-up | Additional domain workflow templates | Visual drag-and-drop workflow builder, AI-generated workflow logic |
| **Observability** | Structured JSON logs, correlation IDs, health checks, queue depth/age | Distributed tracing, expanded operator analytics | Premature standalone analytics infrastructure |

---

## 2. Inclusions & Exclusions Detail

### MVP Inclusions
- One complete **WhatsApp lead capture and follow-up** workflow for an SMB pilot.
- Approved WhatsApp Business Platform / provider adapter with webhook authentication.
- Durable background job processing with bounded retries and dead-letter state.
- Mandatory consent and opt-out enforcement.
- Immutable usage ledger with versioned, date-effective rate cards and adjustment records.
- Hybrid deployment profile selected per client.

### Explicit Exclusions
- No general-purpose drag-and-drop visual workflow builder.
- No public self-service SaaS onboarding, billing portal, or client-facing dashboard.
- No marketplace of third-party plugins.
- No autonomous AI agent platform or AI in critical path without validated need.
- No omnichannel CRM, sales pipeline, or shared inbox.
- No unsolicited bulk messaging or provider-policy evasion.
