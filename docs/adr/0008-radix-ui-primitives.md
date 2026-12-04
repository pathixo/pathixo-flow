# ADR-0008: Radix Primitives Wrapped in `@pathixo/ui`

- **Status:** Accepted
- **Date:** 2026-12-04
- **Deciders:** Engineering, Design
- **Supersedes:** none
- **Related:** [ADR-0007](0007-tailwind-v4-design-tokens.md)

## Context

Interactive surfaces (dialogs, drawers, menus, tabs, tables) need correct focus management, ARIA semantics, and keyboard behaviour. Hand-rolling these is where accessibility regressions originate.

## Decision

Own an accessible component library in **`packages/ui`** built on **Radix UI primitives**, styled with `@pathixo/design-tokens` and composed with `class-variance-authority`, `clsx`, and `tailwind-merge`. Primitives are re-exported through the package index so applications never import Radix directly.

## Consequences

### Positive

- Focus trapping, escape handling, and ARIA wiring come from a maintained primitive layer.
- The design system owns appearance and API shape; Radix is an implementation detail.
- A single upgrade point for accessibility fixes across every consumer.

### Negative

- Every wrapper is code we own and must keep in sync with Radix releases.
- Wrappers can hide primitive props; forwarding (`...props`, `ref`) must be deliberate — e.g. `DrawerContent` forwards `id`, which `aria-controls` depends on.

## Alternatives considered

- **shadcn/ui copied per app** — rejected: duplicated source, divergent fixes, and no single upgrade path.
- **Radix imported directly in apps** — rejected: leaks styling decisions into consumers and defeats the token layer.
