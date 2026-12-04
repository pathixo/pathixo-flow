# ADR-0007: Tailwind CSS v4 with CSS-Variable Design Tokens

- **Status:** Accepted
- **Date:** 2026-12-04
- **Deciders:** Engineering, Design
- **Supersedes:** none
- **Related:** [ADR-0008](0008-radix-ui-primitives.md)

## Context

The product maintains two distinct visual contexts — a dark marketing canvas and a light operational console — that must share geometry, typography, and semantic colour names. Arbitrary hex values scattered through components were already a stated anti-pattern in `AGENTS.md`.

## Decision

Use **Tailwind CSS v4** (via `@tailwindcss/postcss`) with a dedicated **`@pathixo/design-tokens`** package that owns:

- `tokens.css` — CSS custom properties for both themes.
- `src/preset.ts` — the Tailwind preset mapping token names to utilities.
- `src/tokens.ts` — typed token access for code that cannot use classes.

Components consume semantic tokens; arbitrary hex values are not permitted in component templates.

## Consequences

### Positive

- A single source of truth for colour, spacing, and radii across marketing and console.
- Theme switching is a CSS-variable swap, not a component rewrite.
- The build fails review, not runtime, when someone reaches for an arbitrary hex.

### Negative

- Contributors must learn the token names instead of pasting hex codes.
- Tailwind v4's CSS-first configuration differs from the widely documented v3 `tailwind.config.js` approach, so external examples do not translate directly.

## Alternatives considered

- **CSS Modules with hand-written variables** — rejected: slower to build and no utility-level consistency.
- **A component library theme (e.g. MUI)** — rejected: imposes a visual language the design system explicitly rejects.

## Note

`AGENTS.md` still documents a small number of literal canvas values (`#08090A`, `#F7F7F4`, `#FFFFFF`). Those are the token values themselves; they belong in `tokens.css`, not in components.
