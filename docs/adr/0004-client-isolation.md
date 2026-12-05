# ADR-0004: Client Isolation and Environment Separation

- **Status:** Accepted
- **Date:** 2026-11-05 (migrated from `docs/DECISION.md`, 2026-12-04)
- **Deciders:** Engineering, Security
- **Supersedes:** none
- **Related:** [ADR-0002](0002-postgresql-persistence.md)

## Context

Preventing cross-client data leakage, secret exposure, or noisy-neighbour interference is a foundational requirement. Client contracts and provider credentials differ per engagement.

## Decision

Enforce a **deployment-per-client** model (separate containers or isolated namespaces) with strict environment injection. **Zero shared credentials** between clients.

## Consequences

### Positive

- Maximum security: zero blast radius between clients.
- Simplified compliance audits — each client's data boundary is an infrastructure boundary.
- A bad deployment affects exactly one client.

### Negative

- Marginally higher operational overhead than a single shared multi-tenant runtime.
- Requires per-client configuration management and a repeatable deployment procedure (see `docs/runbooks/`).

## Alternatives considered

- **Shared multi-tenant runtime with row-level tenancy** — rejected for now: cheaper to operate, but one authorization bug becomes a cross-client breach.
