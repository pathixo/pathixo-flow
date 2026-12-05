# ADR-0006: Next.js App Router and React 19 for the Web Surface

- **Status:** Accepted
- **Date:** 2026-12-04
- **Deciders:** Engineering
- **Supersedes:** none
- **Related:** [ADR-0007](0007-tailwind-v4-design-tokens.md), [ADR-0009](0009-route-group-segregation.md)

## Context

The product needs a public marketing surface, authentication screens, and an authenticated console. These share design language and deployment but have different rendering needs: the marketing site benefits from static generation and metadata control, while the console needs authenticated, request-scoped rendering.

## Decision

Build the web surface on **Next.js 15 App Router** with **React 19**, in `apps/web`. Server Components are the default; Client Components are introduced only where interactivity requires them (currently the marketing header and mobile navigation).

## Consequences

### Positive

- One runtime serves marketing, auth, and console without a separate SPA.
- Server Components keep the marketing page free of client-side JavaScript except where interaction demands it.
- Route groups and per-segment metadata give independent caching and indexing policies (ADR-0009).
- Deployment is a single artifact, which matches the current single-app reality.

### Negative

- The `'use client'` boundary is easy to place too high, silently shipping large bundles. It must be added at the leaf, as done in `marketing-header.tsx` and `mobile-nav.tsx`.
- App Router conventions (layouts, route groups, metadata) raise the onboarding cost for contributors used to the Pages Router.

## Alternatives considered

- **Vite + React SPA plus a separate static marketing site** — rejected: two deployments and duplicated design-system wiring for a small team.
- **Next.js Pages Router** — rejected: no Server Components and a worse story for per-segment metadata and layouts.
