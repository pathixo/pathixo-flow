# Pathixo Flow — System Architecture & Principles

## 1. Intended Stack & Current Verification Status

Intended foundation — **verify against repository state before changing** (do not replace technologies without a concrete reason and approved ADR):
- **Runtime / Monorepo:** Node.js / TypeScript and `pnpm` workspaces (**Implemented** for `apps/web`, `packages/ui`, `packages/design-tokens`).
- **Web Console:** Next.js 15 App Router (**Implemented** as `(marketing)` + `(app)` fixture shell).
- **Persistence:** PostgreSQL + Drizzle ORM (**Implemented** for authentication storage/tables `users`, `sessions`, `auth_tokens` in `apps/web/lib/db/schema.ts`; **Intended** per [`ADR-0002`](adr/0002-postgresql-persistence.md) for domain persistence of leads, workflows, and usage ledger — **not yet implemented**).
- **Async Queue:** Redis / BullMQ (**Intended** per [`ADR-0003`](adr/0003-redis-bullmq-queue.md) — **not yet implemented**).
- **Packaging:** Docker for repeatable deployment (**Intended** — **not yet implemented**).
- **Messaging:** Decoupled provider adapters (**Intended** — **not yet implemented**).

---

## 2. Architecture Principles

### Modular Boundaries
Organize by domain/capability and keep domain logic independent of provider details. Candidate domains: client/deployment config, lead intake, workflow execution, messaging, queue/retry, usage/billing, observability/audit, operations UI. These are conceptual boundaries, not instructions to create a package for every noun.

### Monorepo and Runtimes
A monorepo does not mean one runtime. Keep WhatsApp and email deployment boundaries explicit where appropriate. Share contracts and genuinely reusable infrastructure. Avoid distributed microservices without concrete scaling, runtime, security, or team-boundary reasons.

### Client Isolation & Hybrid Deployment
- Resolve and authorize client context at ingress; enforce scoping in service and repository boundaries. Never trust an external client ID without verification. Isolate credentials and test negative access paths across APIs, queues, caches, logs, and exports.
- **Hybrid Deployment:** Choose shared or dedicated deployment per client. Do not build a full deployment control plane prematurely. Document runtime, database isolation, queue/cache, secrets, network, backups, monitoring, upgrades, rollback, and cost allocation for each supported profile (pending superseding ADR `0012` replacing [`ADR-0004`](adr/0004-client-isolation.md)).

### Idempotency
Assume external events and callbacks can duplicate, jobs can retry, and workers can crash after provider acceptance but before local acknowledgement. Use stable idempotency keys and explicit state transitions. Design for ambiguous provider outcomes. Do not claim exactly-once delivery without proof; aim for **effectively-once business effects**.

### Financial Ledger
Usage events are auditable financial records. Separate **event identity** from **pricing**. Resolve a versioned, date-effective rate card and preserve pricing basis at event time. Do not silently rewrite historical charges; use auditable adjustment/reversal records.

### Provider Adapters
Keep provider mapping behind adapters. Define internal contracts for dispatch, status events, errors, and usage. Classify retryable, non-retryable, and ambiguous outcomes. Use fakes and contract tests.

### Internal Operations Console
Initial audience: **Pathixo engineers and internal operations**. Prioritize execution search/detail, failure and queue visibility, redacted configuration, usage/reconciliation, and audited operational actions. No client self-service or broad CRM in MVP.

---

## 3. Target Lead-to-WhatsApp Execution Flow (Intended)

```mermaid
sequenceDiagram
    autonumber
    actor Source as Approved Lead Source
    participant Ingress as Lead / Webhook Ingress
    participant DB as PostgreSQL (Lead & State)
    participant Queue as Redis / BullMQ
    participant Worker as Execution Worker
    participant Adapter as WhatsApp Adapter
    participant Ledger as Usage Ledger

    Source->>Ingress: Inbound Lead / Event
    Ingress->>Ingress: Validate Payload & Resolve Client
    Ingress->>DB: Deduplicate & Persist Lead + Transactional Outbox / accepted state (Idempotency Key)
    alt Enqueue succeeds
        Ingress->>Queue: Enqueue Execution (Correlation ID)
    else Enqueue fails
        Ingress-->>DB: Leave Lead in retryable accepted / outbox-pending state (recoverable on same Idempotency Key or sweeper)
    end
    Ingress-->>Source: 202 / 200 OK (< 2s p95)

    Queue->>Worker: Dequeue Job
    Worker->>Worker: Evaluate Rules, Consent & Template
    Worker->>Ledger: Persist Durable UsageEvent Intent (Pending Outcome, Rate Card Basis)
    Worker->>Adapter: Dispatch WhatsApp Message
    Adapter-->>Worker: Provider Message ID / Outcome
    Worker->>DB: Update Execution & Delivery State
    Worker->>Ledger: Reconcile UsageEvent (Billable on Accepted / Non-Billable on Failed)
```

---

## 4. Data Model, C4 & Governance

- **Data Model:** Existing documented entities include `Client`, `ClientDeployment`, `Contract`, `UsageEvent`, `CostEntry`, `WorkflowDefinition`, `WorkflowExecution`, `Job`, `MessageRecord`, and `RateCard` (see [`TECHNICAL_SPECIFICATION.md`](TECHNICAL_SPECIFICATION.md)). **Inspect current schema and obtain human approval before adding lead/consent entities.** For every entity, define identity, tenant ownership, lifecycle, retention, audit needs, sensitivity, and billing/idempotency role.
- **C4 & Contracts:** Maintain C1 context and C2 containers first (representing actual code/deployment, not aspirations). Use OpenAPI for HTTP APIs ([`API.md`](API.md)) and versioned schemas for events/jobs.
- **ADR Policy:** Record decisions in [`docs/adr/`](adr/README.md) (`0001`–`0011` immutable; new ADRs `0012+`). Never label proposals as approved decisions.
- **Material Changes:** Inspect current implementation, identify the concrete problem, compare options, explain operational/security/cost/migration consequences, propose an ADR, and seek human approval before changing scope, schema, tenancy, provider, deployment, or security posture.
