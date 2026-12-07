# ADR-0013: Usage Ledger Separation, Effective-Dated Rate Cards, and Micro-Unit Pricing

- **Status:** Accepted
- **Date:** 2026-12-07
- **Deciders:** Engineering Lead
- **Supersedes:** none
- **Related:** [ADR-0002](0002-postgresql-persistence.md), [Issue #22](https://github.com/pathixo/pathixo-flow/issues/22)

## Context

Pathixo Flow attributes 100% of external variable provider consumption (Meta WhatsApp Cloud API messages and Amazon SES / Resend emails) to client contracts (`FIN-001`–`FIN-008`). Mixing event recording with synchronous pricing risks losing usage records if a rate card is missing for a new market, while IEEE-754 floating-point arithmetic and 4-decimal scaling truncate sub-cent per-1,000 email rates (e.g., `$0.05 / 1000 = $0.00005`).

## Decision

1. **Decoupled Event Recording vs. Pricing**:
   - `recordUsageEvent` persists the immutable raw usage fact keyed by `(clientId, idempotencyKey)` first, ensuring zero unrecorded usage even if pricing resolution fails.
   - `priceUsageEvent` resolves the effective-dated `RateCard` (`effectiveFrom <= occurredAt < effectiveTo`) separately and locks `rateCardId`, `rateCardVersion`, `currency`, `unitPriceMicros`, and `totalMicros` on the priced event.
2. **6-Decimal Micro-Unit Fixed-Point Arithmetic (`MICRO_SCALE = 1_000_000`)**:
   - All monetary values are stored and summed as integer micro-units (`1 unit = 1,000,000 micro-units`), preserving exact precision for both per-message WhatsApp rates and per-1,000 email unit rates.
3. **Tenant-Scoped Idempotency & Non-Billable Isolation**:
   - Idempotency keys are scoped by `clientId:idempotencyKey` to prevent cross-tenant collisions or data leaks.
   - Delivery statuses `failed`, `rejected`, and `undelivered` are recorded for auditability with `billable: false` and `0` cost (`FIN-008`).
4. **Multi-Currency Export & Pluggable Quota Policy Hooks**:
   - Usage exports aggregate totals per currency (`totalsByCurrency`) rather than summing across `INR` and `USD`.
   - Quota evaluation (`50%`, `25%`, `10%`, `exhausted`) requires an explicit `currency` and invokes an optional `QuotaPolicyHook` instead of hardcoding unapproved wallet auto-pause behavior.

## Consequences

### Positive

- Zero lost usage events when a rate card is temporarily missing.
- Zero floating-point rounding drift and full support for sub-cent per-1,000 email rates.
- Complete multi-currency and tenant isolation across billing exports and quotas.

### Negative

- Unpriced raw usage events require a reconciliation sweep once a missing rate card is registered.

## Revisit trigger

Revisit if sub-micro-unit (`< $0.000001`) pricing precision or automated prepaid wallet suspension rules are formally approved in a future milestone.
