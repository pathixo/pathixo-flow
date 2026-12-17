# Pathixo Flow — Technical Specification & Domain Contracts

> [!NOTE]
> **Implementation Status:** **Proposed / Documented-Only (Domain Schema).** PostgreSQL authentication tables (`users`, `sessions`, `auth_tokens`) already exist in `apps/web/lib/db/schema.ts`, while the domain schema (`Client`, `Lead`, `WorkflowExecution`, `UsageEvent`), queue workers, and provider adapters are not yet implemented. Inspect current code and obtain human approval before adding or modifying schema/contracts.

---

## 1. Proposed Domain Entities & Database Schema

The planned relational persistence layer (PostgreSQL; ORM choice pending confirmation per [`ADR-0002`](adr/0002-postgresql-persistence.md)) enforces strict client scoping and auditability:

```mermaid
erDiagram
    Client ||--o{ ClientDeployment : operates
    Client ||--o{ Contract : signs
    Client ||--o{ UsageEvent : incurs
    Client ||--o{ CostEntry : incurs

    WorkflowDefinition ||--o{ WorkflowExecution : runs
    WorkflowExecution ||--o{ Job : spawns
    WorkflowExecution ||--o{ MessageRecord : sends

    RateCard ||--o{ UsageEvent : prices

    Client {
        uuid id PK
        string legal_name
        string status
        string currency
        timestamp created_at
    }

    Contract {
        uuid id PK
        uuid client_id FK
        jsonb commercial_terms
        timestamp start_date
    }

    UsageEvent {
        uuid id PK
        uuid client_id FK
        string channel
        string provider
        string event_type
        string recipient_ref
        string market
        string message_category
        uuid rate_card_id FK
        boolean is_billable
        string idempotency_key UK
        timestamp occurred_at
    }

    MessageRecord {
        uuid id PK
        uuid execution_id FK
        string channel
        string provider_message_id
        string status
        timestamp sent_at
    }
```

### Identified Schema Gap (Pending Human Approval)
- **Lead & Consent Entities:** The MVP WhatsApp lead capture and follow-up flow requires **Lead**, **IngestionSource**, and **Consent / Opt-Out** state with stable deduplication/idempotency keys and correlation IDs. These entities are **not yet designed or approved** and must be proposed via ADR (`0016+`) before migration.

---

## 2. Shared Packages Specifications (Planned)

### 2.1 `packages/configuration`
- **Purpose:** Safe runtime configuration loading and schema validation.
- **Key Invariant:** Uses **Zod** schemas. Missing or malformed required environment variables fail fast on startup with structured errors and secret masking (`TOKEN`, `SECRET`, `PASSWORD`, `KEY`).

### 2.2 `packages/queue` & `packages/retry`
- **Purpose:** Durable asynchronous worker processing backed by Redis and BullMQ.
- **Idempotency & Error Classification:** Workers enforce idempotency keys and classify retryable, non-retryable, and ambiguous provider outcomes with bounded exponential backoff + jitter and dead-letter handling.

### 2.3 `packages/billing-core` (P0 Foundation)
- **Purpose:** Immutable usage metering, date-effective rate card resolution, and cost attribution.
- **Key Invariants:**
  - Separate **event identity** from **pricing** (`rate_card_id` / pricing basis preserved at event time).
  - Separate **billable** vs. **non-billable** events; duplicate inputs must never double-bill.
  - Preserve **immutable financial history**; corrections use auditable adjustment/reversal records.
  - **No hardcoded rates in `apps/`:** All rates are resolved dynamically from `@pathixo/billing-core` (or parameterized test fixtures).

---

## 3. Provider Adapter Interfaces (Proposed)

Outbound communication is abstracted behind adapters so provider details do not leak into workflow logic:

```typescript
export interface WhatsAppProvider {
  verifyWebhook(signature: string, payload: Buffer): boolean;
  parseWebhookEvent(body: unknown): NormalizedWebhookEvent;
  sendTemplate(params: WhatsAppTemplateParams): Promise<DispatchResult>;
  sendTextMessage(params: WhatsAppTextParams): Promise<DispatchResult>;
}

/** P1 (Deferred post-WhatsApp pilot) */
export interface EmailProvider {
  sendEmail(params: EmailDispatchParams): Promise<EmailDispatchResult>;
  parseEventWebhook(body: unknown): NormalizedEmailEvent;
}
```
