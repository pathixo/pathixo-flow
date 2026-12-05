# API Documentation

**Current state: there is no HTTP API.** `apps/web` contains no `app/api` directory and no route handlers. This document records that fact and the contract that applies the moment the first endpoint is added.

## Why this file exists

An empty API document is honest. A hand-written API document that drifts from the code is worse than none. The rule for this repository is that API reference documentation is **generated**, never maintained by hand.

## Contract for the first endpoint

When the first route handler lands, it must ship with all of the following in the same pull request:

1. **A Zod schema** for the request body, query parameters, and response, colocated with the handler or in `packages/automation-contracts` if shared.
2. **Runtime validation** of the request against that schema. The schema is the contract, not a comment describing one.
3. **An OpenAPI 3.1 document** generated from the schemas at build time — for example with `@asteasolutions/zod-to-openapi` — committed or emitted as a build artefact, never authored by hand.
4. **A reference UI** served from that document (Scalar or Redoc) at `/docs/api`, excluded from indexing.
5. **A CI check** that fails if the OpenAPI document cannot be generated from the current code.

The generated `openapi.json` is the source of truth for consumers. If it disagrees with the code, the build is wrong.

## Conventions to fix before the first endpoint

| Topic | Rule |
| --- | --- |
| Versioning | Prefix paths with `/api/v1`. A breaking change means `/api/v2`, never a silent shape change |
| Errors | One envelope: `{ error: { code, message, details? } }`. `code` is stable and machine-readable |
| Idempotency | Mutating endpoints accept an `Idempotency-Key` header and persist it (see `AGENTS.md` §3.3) |
| Auth | Console endpoints require an authenticated session; webhooks use provider signature verification, not bearer tokens |
| Rate limits | Declared in the OpenAPI document and enforced at the edge |
| Secrets | Never in request or response bodies; never logged |

## Webhooks

WhatsApp and email webhooks are not a public API for consumers, but they are contracts with providers and must be documented the same way: verified signature, expected payload shape, acknowledged within two seconds, then enqueued.

## Internal package surface

`@pathixo/ui` and `@pathixo/design-tokens` expose TypeScript APIs rather than HTTP APIs. Their public surface is documented in [`COMPONENTS.md`](COMPONENTS.md). If those packages grow beyond what a hand-maintained inventory can describe accurately, adopt generated TypeDoc rather than expanding the manual document.

## Related

- [`ARCHITECTURE.md`](ARCHITECTURE.md) — request and data flow
- [`adr/0006-nextjs-app-router.md`](adr/0006-nextjs-app-router.md) — rendering model
- [`../AGENTS.md`](../AGENTS.md) — security and metering invariants
