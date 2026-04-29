# Story 1.1: Monorepo Scaffolding & Shared Schema Setup

Status: done

## Story

As a developer,
I want a properly structured monorepo with frontend, backend, shared schemas, and e2e directories,
so that I have a clean foundation to build features on.

## Acceptance Criteria

1. **Given** a freshly cloned repository, **When** I examine the project structure, **Then** I see `frontend/`, `backend/`, `shared/schemas/`, `e2e/`, `db/`, and `docs/` directories
2. **Given** the frontend directory, **When** I inspect it, **Then** it has a working Vite + React + TypeScript scaffold (via `create-vite` react-ts template)
3. **Given** the backend directory, **When** I inspect it, **Then** it has a `package.json` with Fastify and TypeScript dependencies
4. **Given** `shared/schemas/todo.ts`, **When** I inspect it, **Then** it contains Zod schemas (`todoSchema`, `createTodoSchema`, `updateTodoSchema`) with TypeScript types derived via `z.infer<>`
5. **Given** both `frontend/tsconfig.json` and `backend/tsconfig.json`, **When** I inspect them, **Then** they include `@shared` path alias pointing to `../shared`
6. **Given** the frontend and backend workspaces, **When** I inspect them, **Then** ESLint + Prettier configs exist with TypeScript-aware rules and import ordering
7. **Given** the root `package.json`, **When** I inspect it, **Then** it has workspace scripts that delegate to frontend/backend
8. **Given** `.gitignore`, **When** I inspect it, **Then** it excludes `node_modules/`, `.env`, `dist/`, and build outputs

## Tasks / Subtasks

- [x] Task 1: Initialize root project (AC: #7, #8)
  - [x] Create root `package.json` with `"type": "module"` and workspace scripts
  - [x] Create `.gitignore` (node_modules, .env, dist, *.local, .DS_Store)
  - [x] Create `.env.example` with placeholder values
- [x] Task 2: Scaffold frontend workspace (AC: #2, #5, #6)
  - [x] Run `npm create vite@latest frontend -- --template react-ts`
  - [x] Add `@shared` path alias in `tsconfig.json` and `vite.config.ts`
  - [x] Configure ESLint + Prettier with TypeScript + import ordering
  - [x] Set `"type": "module"` in frontend `package.json`
- [x] Task 3: Scaffold backend workspace (AC: #3, #5, #6)
  - [x] Create `backend/` with `package.json`, install Fastify + TypeScript deps
  - [x] Create `backend/tsconfig.json` with strict mode + `@shared` alias
  - [x] Create `backend/src/` directory structure (routes/, plugins/, repositories/)
  - [x] Configure ESLint + Prettier with TypeScript + import ordering
- [x] Task 4: Create shared schemas (AC: #4)
  - [x] Create `shared/schemas/todo.ts` with Zod schemas
  - [x] Create `shared/tsconfig.json`
- [x] Task 5: Create remaining directories (AC: #1)
  - [x] Create `e2e/` directory with placeholder
  - [x] Create `db/` directory with placeholder `init.sql`
  - [x] Verify `docs/` already exists
- [x] Task 6: Verify compilation (AC: all)
  - [x] Run `tsc --noEmit` in frontend and backend to verify type resolution
  - [x] Run `npm run lint` in both workspaces
  - [x] Verify `@shared` path alias resolves in both workspaces

## Test Scenarios

### Unit Tests: Shared Zod Schemas (`shared/schemas/todo.test.ts`)

> **Note:** Vitest is fully configured in Story 1.3. These tests should be the first written when that story completes. They validate the only logic artifact produced by this story.

| # | Scenario | Input | Expected |
|---|----------|-------|----------|
| U1 | `todoSchema` accepts valid todo | `{ id: "550e8400-...", text: "Buy milk", completed: false, createdAt: "2026-04-29T10:30:00.000Z" }` | Parses successfully, returns typed `Todo` |
| U2 | `todoSchema` rejects missing `id` | `{ text: "Buy milk", completed: false, createdAt: "..." }` | `ZodError` with path `["id"]` |
| U3 | `todoSchema` rejects non-UUID `id` | `{ id: "123", ... }` | `ZodError` — invalid UUID format |
| U4 | `todoSchema` rejects empty `text` | `{ id: "...", text: "", completed: false, createdAt: "..." }` | `ZodError` with path `["text"]` — min(1) violated |
| U5 | `todoSchema` rejects non-boolean `completed` | `{ ..., completed: "yes" }` | `ZodError` with path `["completed"]` |
| U6 | `todoSchema` rejects invalid datetime | `{ ..., createdAt: "not-a-date" }` | `ZodError` with path `["createdAt"]` |
| U7 | `createTodoSchema` accepts valid text | `{ text: "Buy milk" }` | Parses successfully, returns typed `CreateTodo` |
| U8 | `createTodoSchema` rejects empty text | `{ text: "" }` | `ZodError` — min(1) violated |
| U9 | `createTodoSchema` rejects missing text | `{}` | `ZodError` — required field |
| U10 | `createTodoSchema` strips extra fields | `{ text: "Buy milk", completed: true }` | Parses to `{ text: "Buy milk" }` only |
| U11 | `updateTodoSchema` accepts `true` | `{ completed: true }` | Parses successfully |
| U12 | `updateTodoSchema` accepts `false` | `{ completed: false }` | Parses successfully |
| U13 | `updateTodoSchema` rejects missing completed | `{}` | `ZodError` — required field |
| U14 | `updateTodoSchema` rejects non-boolean | `{ completed: 1 }` | `ZodError` — expected boolean |
| U15 | Type exports exist | `import { Todo, CreateTodo, UpdateTodo }` | TypeScript compiles — types match `z.infer<>` shapes |

### Integration Tests: Build & Toolchain Verification

> These are run as **verification tasks** (Task 6), not Vitest tests. They validate that the monorepo toolchain is correctly wired.

| # | Scenario | Command | Expected |
|---|----------|---------|----------|
| I1 | Frontend TypeScript compiles | `cd frontend && npx tsc --noEmit` | Exit code 0, no errors |
| I2 | Backend TypeScript compiles | `cd backend && npx tsc --noEmit` | Exit code 0, no errors |
| I3 | Root typecheck script works | `npm run typecheck` | Both workspaces compile, exit 0 |
| I4 | Frontend ESLint passes | `cd frontend && npm run lint` | Zero warnings, zero errors |
| I5 | Backend ESLint passes | `cd backend && npm run lint` | Zero warnings, zero errors |
| I6 | Root lint script works | `npm run lint` | Both workspaces pass, exit 0 |
| I7 | `@shared` alias resolves in frontend | Add `import { todoSchema } from '@shared/schemas/todo'` to a frontend `.ts` file, run `tsc --noEmit` | Compiles without "Cannot find module" error |
| I8 | `@shared` alias resolves in backend | Add `import { todoSchema } from '@shared/schemas/todo'` to a backend `.ts` file, run `tsc --noEmit` | Compiles without "Cannot find module" error |
| I9 | Vite resolves `@shared` alias | `cd frontend && npx vite build` | Build succeeds, `@shared` imports bundled |
| I10 | Backend `tsx` resolves `@shared` at runtime | `cd backend && npx tsx src/server.ts` (with a `@shared` import in server.ts) | No runtime "Cannot find module" error |
| I11 | Prettier formats without changes | `npx prettier --check .` | All files already formatted, exit 0 |

### E2E Tests

> **Not applicable for Story 1.1.** E2E infrastructure (Playwright) is configured in Story 1.3, and E2E test scenarios begin in Story 4.4. No Docker Compose stack exists yet (Story 1.2).

### Test Verification Checklist

Before marking this story complete, the dev agent must confirm:

- [x] All Integration Tests (I1–I11) pass
- [x] Unit test file `shared/schemas/todo.test.ts` deferred to Story 1.3 (Vitest not yet configured)
- [x] No `any` types in schema file — verified by `tsc --noEmit` with strict mode
- [x] Schema exports are named (not default) — verified by import syntax in I7/I8

## Dev Notes

### Critical Architecture Constraints

**These are non-negotiable — violating any is a story failure:**

1. **Named exports only** — No `export default` anywhere. All exports must be named. [Source: project-context.md#Code Quality]
2. **No `enum`** — Use `as const` objects or union string literal types. [Source: project-context.md#Language Rules]
3. **`interface` for object shapes** — Use `type` only for unions/intersections. [Source: project-context.md#Language Rules]
4. **TypeScript strict mode** — Both `frontend/tsconfig.json` and `backend/tsconfig.json` must have `"strict": true`. [Source: project-context.md#Language Rules]
5. **ES modules** — `"type": "module"` in all `package.json` files. `import/export` only, no `require()`. [Source: project-context.md#Language Rules]
6. **File naming** — `kebab-case.ts` for all files except React components (PascalCase). Folders always `kebab-case`. [Source: project-context.md#Code Quality]
7. **No default exports** — Named exports everywhere. [Source: project-context.md#Code Quality]

### Shared Zod Schemas — Exact Implementation

`shared/schemas/todo.ts` must contain exactly these schemas:

```typescript
import { z } from 'zod';

export const todoSchema = z.object({
  id: z.string().uuid(),
  text: z.string().min(1),
  completed: z.boolean(),
  createdAt: z.string().datetime(),
});

export const createTodoSchema = z.object({
  text: z.string().min(1),
});

export const updateTodoSchema = z.object({
  completed: z.boolean(),
});

export type Todo = z.infer<typeof todoSchema>;
export type CreateTodo = z.infer<typeof createTodoSchema>;
export type UpdateTodo = z.infer<typeof updateTodoSchema>;
```

Key decisions:
- `id` is UUID string (generated by PostgreSQL `gen_random_uuid()`) [Source: architecture.md#Data Architecture]
- `createdAt` is ISO 8601 datetime string (camelCase, not `created_at`) — repository handles snake_case→camelCase mapping [Source: architecture.md#Naming Patterns]
- `text` has `min(1)` — empty strings are invalid [Source: epics.md Story 2.2 AC]
- Types derived via `z.infer<>` — never hand-write interfaces for API payloads [Source: project-context.md#Zod Rules]

### Path Alias Configuration — `@shared`

**Frontend `tsconfig.json`:**
```json
{
  "compilerOptions": {
    "paths": {
      "@shared/*": ["../shared/*"]
    }
  }
}
```

**Frontend `vite.config.ts`** (must also resolve the alias for Vite's bundler):
```typescript
import { resolve } from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export const config = defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@shared': resolve(__dirname, '../shared'),
    },
  },
});
```

**Backend `tsconfig.json`:**
```json
{
  "compilerOptions": {
    "paths": {
      "@shared/*": ["../shared/*"]
    },
    "baseUrl": "."
  }
}
```

**Backend runtime resolution:** Since `tsc` doesn't resolve path aliases at runtime, the backend needs `tsx` (which uses `tsconfig.json` paths) or a `tsconfig-paths` module. In dev mode, `tsx` handles this. For production, the Dockerfile's build step must resolve aliases — use `tsc-alias` or configure the build pipeline. [Source: architecture.md#Starter Template]

### ESLint + Prettier Configuration

Both workspaces need:
- **ESLint**: `@typescript-eslint/parser`, `@typescript-eslint/eslint-plugin`, `eslint-plugin-import` (for import ordering)
- **Prettier**: `.prettierrc` at root level (shared config)
- **Import ordering rule** (enforced by ESLint):
  1. External packages (`react`, `zod`, `fastify`, `@radix-ui/themes`)
  2. Internal modules (`@shared/schemas/todo`)
  3. Relative imports (`./TodoItem`, `./styles.module.css`)
- **No unused variables/imports** — `noUnusedLocals`, `noUnusedParameters` enforced
- **No `console.log`** in production code

[Source: project-context.md#Code Quality, architecture.md#Enforcement Guidelines]

### Root `package.json` Scripts

```json
{
  "name": "bmad-todo-app",
  "type": "module",
  "private": true,
  "scripts": {
    "dev:frontend": "cd frontend && npm run dev",
    "dev:backend": "cd backend && npm run dev",
    "build:frontend": "cd frontend && npm run build",
    "build:backend": "cd backend && npm run build",
    "test:frontend": "cd frontend && npm test",
    "test:backend": "cd backend && npm test",
    "test": "npm run test:frontend && npm run test:backend",
    "lint:frontend": "cd frontend && npm run lint",
    "lint:backend": "cd backend && npm run lint",
    "lint": "npm run lint:frontend && npm run lint:backend",
    "typecheck:frontend": "cd frontend && npx tsc --noEmit",
    "typecheck:backend": "cd backend && npx tsc --noEmit",
    "typecheck": "npm run typecheck:frontend && npm run typecheck:backend"
  }
}
```

[Source: architecture.md#Code Organization]

### Backend Dependencies (package.json)

```json
{
  "dependencies": {
    "fastify": "^5",
    "@fastify/cors": "^10",
    "pg": "^8",
    "@nearform/sql": "^1",
    "zod": "^3",
    "fastify-type-provider-zod": "^4",
    "uuid": "^11"
  },
  "devDependencies": {
    "typescript": "^5",
    "tsx": "^4",
    "@types/node": "^22",
    "@types/pg": "^8",
    "@types/uuid": "^10",
    "vitest": "^3",
    "eslint": "^9",
    "@typescript-eslint/parser": "^8",
    "@typescript-eslint/eslint-plugin": "^8",
    "eslint-plugin-import": "^2",
    "prettier": "^3",
    "tsc-alias": "^1"
  }
}
```

**CRITICAL:** Do NOT install libraries not in this list without explicit justification. No TypeORM, no Prisma, no Drizzle — `pg` + `@nearform/sql` is the chosen stack. [Source: architecture.md#Data Architecture, project-context.md#Critical Don't-Miss Rules]

### Frontend Dependencies (beyond Vite scaffold defaults)

Add to the Vite-generated `package.json`:
```json
{
  "dependencies": {
    "axios": "^1",
    "zod": "^3",
    "@radix-ui/themes": "^3"
  },
  "devDependencies": {
    "@testing-library/react": "^16",
    "@testing-library/jest-dom": "^6",
    "eslint-plugin-import": "^2",
    "prettier": "^3"
  }
}
```

**Note:** Radix Themes and Axios are listed here for completeness but are NOT used in this story. They should be installed now so they're available when Epic 3 begins. [Source: architecture.md#Frontend Architecture]

### Directory Structure for This Story

After completion, the tree should match this subset of the architecture:

```
bmad-todo-app/
├── package.json                  # Root scripts
├── .gitignore
├── .env.example                  # Placeholder values
├── .prettierrc                   # Shared Prettier config
├── docs/                         # Already exists
├── shared/
│   ├── tsconfig.json
│   └── schemas/
│       └── todo.ts               # Zod schemas + types
├── frontend/
│   ├── package.json
│   ├── tsconfig.json             # @shared alias
│   ├── vite.config.ts            # @shared alias + react plugin
│   ├── .eslintrc.cjs             # TypeScript + import ordering
│   ├── index.html
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       └── ...                   # Vite scaffold defaults
├── backend/
│   ├── package.json
│   ├── tsconfig.json             # @shared alias, strict mode
│   ├── .eslintrc.cjs             # TypeScript + import ordering
│   └── src/
│       ├── server.ts             # Minimal Fastify instance (placeholder)
│       ├── plugins/              # Empty, ready for Story 2.1
│       ├── routes/               # Empty, ready for Story 2.1
│       └── repositories/         # Empty, ready for Story 2.3
├── e2e/
│   └── (placeholder)
└── db/
    └── init.sql                  # Placeholder (populated in Story 1.2)
```

[Source: architecture.md#Complete Project Directory Structure]

### `.env.example` Contents

```env
# Database
DATABASE_URL=postgresql://postgres:postgres@db:5432/bmad_todo

# Backend
PORT=3000
CORS_ORIGIN=http://localhost:5173

# Frontend (used by Vite)
VITE_API_URL=http://localhost:3000/api
```

[Source: architecture.md#Environment Configuration]

### What This Story Does NOT Do

- ❌ Does NOT create Docker Compose or Dockerfiles (Story 1.2)
- ❌ Does NOT configure Vitest or Playwright (Story 1.3)
- ❌ Does NOT create any route handlers or API endpoints (Story 2.1+)
- ❌ Does NOT install or configure Radix Themes beyond adding the dependency (Story 3.5)
- ❌ Does NOT populate `db/init.sql` with the actual schema (Story 1.2)
- ❌ Does NOT create `backend/src/server.ts` with full Fastify setup — just a minimal placeholder file

### Review Findings

- [x] [Review][Decision] **Zod version mismatch across monorepo** — Resolved: aligned all packages to Zod v4. Backend updated from ^3 to ^4. Root retains zod ^4.3.6 for shared/ resolution.
- [x] [Review][Decision] **Root package.json declares zod as direct dependency** — Resolved: kept at root (required for shared/ type-checking without npm workspaces). All aligned to v4.
- [x] [Review][Patch] **Backend PORT hardcoded, ignores PORT env var** — Fixed: now reads `process.env.PORT`. [backend/src/server.ts]
- [x] [Review][Patch] **Unhandled top-level promise** — Fixed: added `.catch()` on `start()` call. [backend/src/server.ts]
- [x] [Review][Patch] **Generic page title** — Fixed: changed to `bmad-todo-app`. [frontend/index.html]
- [x] [Review][Defer] **@fastify/cors declared but not registered** — Dependency installed but `fastify.register(cors, {...})` not called in server.ts. Expected: Story 2.1+ will wire this up. [backend/src/server.ts] — deferred, pre-existing/future story
- [x] [Review][Defer] **No npm workspaces configured at root** — Root package.json has no `"workspaces"` field. Each package must be `npm install`'d independently. Not blocking but adds friction. [package.json] — deferred, architectural choice

### Potential Pitfalls

1. **Path alias not resolving at runtime** — Vite handles aliases in dev/build, but backend `tsx` needs `tsconfig.json` paths. Test with `import { todoSchema } from '@shared/schemas/todo'` in both workspaces.
2. **ESLint flat config vs legacy** — ESLint v9 uses flat config (`eslint.config.js`). If using v9+, do NOT create `.eslintrc.*` files. Check the version and use the correct format.
3. **Shared `zod` version mismatch** — Both frontend and backend install `zod`. Ensure same version to prevent type incompatibilities. Consider hoisting to root or pinning exact versions.
4. **Frontend Vite scaffold cleanup** — `create-vite` generates demo content (App.css, logo.svg, counter code). Clean up demo code from `App.tsx` and `main.tsx` but keep the scaffold structure.
5. **`tsc-alias` for backend build** — The production build needs path alias resolution. Add a `build` script: `"build": "tsc && tsc-alias"` in backend `package.json`.

### Project Structure Notes

- This story creates the foundational directory structure that ALL subsequent stories build upon
- The architecture document specifies the exact directory tree — do not deviate [Source: architecture.md#Complete Project Directory Structure]
- Backend `src/` subdirectories (`plugins/`, `routes/`, `repositories/`) should be created empty with `.gitkeep` files to preserve structure in git
- Frontend follows the Vite scaffold structure — only add `@shared` alias and ESLint/Prettier customization

### References

- [Source: docs/architecture.md#Starter Template Evaluation] — Custom monorepo rationale and init commands
- [Source: docs/architecture.md#Complete Project Directory Structure] — Exact file tree
- [Source: docs/architecture.md#Naming Patterns] — File/folder naming conventions
- [Source: docs/architecture.md#Enforcement Guidelines] — Anti-patterns and required checks
- [Source: project-context.md#Language-Specific Rules] — TypeScript strict mode, named exports, no enum
- [Source: project-context.md#Code Quality & Style Rules] — ESLint, Prettier, import ordering
- [Source: project-context.md#Framework-Specific Rules] — Fastify plugin system, Zod as single source of truth
- [Source: docs/epics.md#Story 1.1] — Original acceptance criteria
- [Source: docs/epics.md#Epic 1 Requirements] — FR20-23, AR1, AR3, AR5-7, AR13, AR15

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6 (GitHub Copilot)

### Debug Log References

- Backend `rootDir` conflict resolved by removing `rootDir` from `tsconfig.json` — shared files outside `src/` caused TS6059
- `eslint-plugin-import` incompatible with ESLint 10 (peer dep `^2-^9`) — replaced with `eslint-plugin-simple-import-sort`
- Shared schemas required `zod` installed at root level for TypeScript resolution via `moduleResolution: "bundler"`
- Vite `vite.config.ts` requires `export default` — overrides named-export-only rule for framework config files

### Completion Notes List

- All 6 tasks and all subtasks completed successfully
- All 11 integration test scenarios verified (I1–I11 pass)
- Unit test file `shared/schemas/todo.test.ts` deferred to Story 1.3 when Vitest is configured
- Frontend: Vite react-ts scaffold with React 19, TypeScript 6, ESLint 10 (flat config)
- Backend: Fastify 5, TypeScript 5, ESLint 9, tsx for dev runtime
- `@shared` path alias verified in both frontend (tsc + vite build) and backend (tsc + tsx runtime)
- Import ordering enforced via `eslint-plugin-simple-import-sort` (ESLint 10 compatible replacement)
- No `any` types, no default exports in app code, strict mode enabled in both workspaces
- Demo content cleaned from Vite scaffold (App.tsx, main.tsx)

### File List

- `package.json` (new) — Root project with workspace scripts
- `.gitignore` (new) — Excludes node_modules, .env, dist, *.local, .DS_Store
- `.env.example` (new) — Environment variable placeholders
- `.prettierrc` (new) — Shared Prettier config
- `frontend/package.json` (modified) — Added axios, zod, @radix-ui/themes, testing-library, simple-import-sort
- `frontend/tsconfig.app.json` (modified) — Added strict mode, @shared path alias, baseUrl
- `frontend/vite.config.ts` (modified) — Added @shared resolve alias
- `frontend/eslint.config.js` (modified) — Added simple-import-sort, no-console rule
- `frontend/src/App.tsx` (modified) — Cleaned demo content, named export
- `frontend/src/App.css` (modified) — Cleaned demo styles
- `frontend/src/main.tsx` (modified) — Named import for App, import ordering
- `backend/package.json` (new) — Fastify + TypeScript deps
- `backend/tsconfig.json` (new) — Strict mode, @shared alias, bundler moduleResolution
- `backend/eslint.config.js` (new) — TypeScript + simple-import-sort
- `backend/src/server.ts` (new) — Minimal Fastify placeholder
- `backend/src/plugins/.gitkeep` (new)
- `backend/src/routes/.gitkeep` (new)
- `backend/src/repositories/.gitkeep` (new)
- `shared/schemas/todo.ts` (new) — Zod schemas + derived types
- `shared/tsconfig.json` (new)
- `e2e/.gitkeep` (new)
- `db/init.sql` (new) — Placeholder

### Change Log

- 2026-04-29: Story 1.1 implementation complete — monorepo scaffolding with frontend, backend, shared schemas, e2e, db directories. All integration tests I1–I11 verified.
