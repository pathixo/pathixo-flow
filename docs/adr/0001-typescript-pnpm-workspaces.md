# ADR-0001: TypeScript and pnpm Workspaces

- **Status:** Accepted
- **Date:** 2026-11-05 (migrated from `docs/DECISION.md`, 2026-12-04)
- **Deciders:** Engineering
- **Supersedes:** none
- **Related:** [ADR-0010](0010-pnpm-workspaces-without-turborepo.md)

## Context

The platform needs a unified runtime with strong typing, first-class provider SDKs (Meta Cloud API, AWS SES, Resend), high performance for asynchronous I/O, and fast dependency management across several independently deployable services and shared packages.

## Decision

Use **TypeScript** on **Node.js v22 LTS**, with the repository managed as a **pnpm workspace** monorepo (`pnpm@9.x`).

## Consequences

### Positive

- Shared types and contracts across applications without publishing packages.
- Fast local installs through pnpm's content-addressable store and hardlinks.
- Native JSON/Zod schema validation and a single language across services and UI.

### Negative

- Requires disciplined package boundaries to prevent cyclic imports between `apps/*` and `packages/*`.
- TypeScript project references and build ordering must be maintained by hand in the absence of a build orchestrator (see ADR-0010).

## Alternatives considered

- **Separate repositories per service** — rejected: shared contracts and atomic cross-cutting changes matter more than independent release cadence at this size.
- **npm or Yarn workspaces** — rejected: slower installs and weaker workspace protocol support.
