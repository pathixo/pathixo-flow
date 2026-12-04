# Runbook: Local Development Is Broken

**Symptom** — `pnpm install` or `pnpm dev` fails on a machine where it previously worked, or on a fresh clone.

**Impact** — One developer blocked. No production impact.

**Prerequisites** — Terminal access, permission to delete local build artefacts.

## Diagnosis order

Work top to bottom. Most failures are version drift or stale artefacts, not code.

### 1. Node and pnpm versions

```bash
node -v      # expect v20.x or v22.x
pnpm -v      # expect 9.x (repo pins pnpm@9.15.4)
```

The repository declares `packageManager` in `package.json`. Enable Corepack so the pinned version is used automatically:

```bash
corepack enable
corepack prepare pnpm@9.15.4 --activate
```

A Node 18 runtime produces confusing TypeScript and Next.js errors rather than a clear version message.

### 2. Dependencies

```bash
pnpm install
```

Do not mix package managers. Running `npm install` in this repository creates a `package-lock.json` and a `node_modules` layout that pnpm cannot reason about. If that happened:

```bash
rm -rf node_modules apps/*/node_modules packages/*/node_modules
rm -f package-lock.json yarn.lock
pnpm install
```

### 3. Stale build artefacts

Next.js and TypeScript both cache aggressively. When the error makes no sense — a file that exists reported as missing, or a type error in code you did not touch — clear the caches:

```bash
rm -rf apps/web/.next
rm -f apps/web/tsconfig.tsbuildinfo
pnpm dev
```

On Windows PowerShell:

```powershell
Remove-Item -Recurse -Force apps\web\.next -ErrorAction SilentlyContinue
Remove-Item -Force apps\web\tsconfig.tsbuildinfo -ErrorAction SilentlyContinue
```

### 4. Port already in use

`pnpm dev` serves on `http://localhost:3000`. If the port is occupied, Next.js offers another port; accept it rather than killing an unrelated process blindly.

```powershell
Get-NetTCPConnection -LocalPort 3000 -State Listen | Select-Object OwningProcess
```

### 5. Workspace package resolution

If `@pathixo/ui` or `@pathixo/design-tokens` cannot be resolved, the workspace links are missing. Confirm the packages are listed in `pnpm-workspace.yaml` and re-run `pnpm install` from the repository root — never from inside an app directory.

### 6. Lint failures that look unrelated

`apps/web` uses ESLint 8 with `eslint-config-next`. A failure inside `node_modules` usually means a duplicated React copy; the fix is a clean reinstall (step 2), not a config change.

## Verification

```bash
pnpm --if-present run typecheck
pnpm --if-present run lint
pnpm dev
```

The marketing page loads at `http://localhost:3000` with no console errors, and the header renders with working navigation.

## Escalation

If a fresh clone on a supported Node version still fails, the defect is in the repository. Open an issue with the Node version, pnpm version, full error output, and operating system.
