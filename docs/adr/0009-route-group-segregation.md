# ADR-0009: Route-Group Segregation in `apps/web`

- **Status:** Accepted (partially implemented)
- **Date:** 2026-12-04
- **Deciders:** Engineering, Product
- **Supersedes:** none
- **Related:** [ADR-0006](0006-nextjs-app-router.md)

## Context

The marketing site, authentication flows, and authenticated console have incompatible requirements: indexing policy, theme, layout chrome, and authentication. Mixing them in one layout forces conditional shells and risks indexing private screens.

## Decision

Segregate `apps/web/app` into three route groups:

1. **`(marketing)`** — public site, dark canvas (`#08090A`), editorial header/footer, indexable.
2. **`(auth)`** — login, signup, password reset, light canvas (`#F7F7F4`), centred card, `robots: { index: false, follow: false }`.
3. **`(app)`** — authenticated console, light canvas, 240px collapsible sidebar and 48px header, `robots: { index: false, follow: false }`.

## Consequences

### Positive

- Each surface owns its layout, theme, and metadata without conditionals.
- Indexing policy is structural rather than a per-page afterthought.
- Route groups keep URLs clean (`/pricing`, not `/marketing/pricing`).

### Negative

- Shared chrome must be extracted deliberately, or the groups drift visually.
- Moving a route between groups changes its layout silently — a mistake that is easy to miss in review.

## Implementation status

Only `(marketing)` exists today. `(auth)` and `(app)` are planned and must ship with the `robots` metadata protection described above. See `.planning/ROADMAP.md`.
