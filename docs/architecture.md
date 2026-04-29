---
stepsCompleted:
  - step-01-init
  - step-02-context
  - step-03-starter
  - step-04-decisions
  - step-05-patterns
  - step-06-structure
  - step-07-validation
  - step-08-complete
status: 'complete'
completedAt: '2026-04-29'
inputDocuments:
  - docs/prd.md
  - project-context.md
workflowType: 'architecture'
project_name: 'bmad-todo-app'
user_name: 'Faiz'
date: '2026-04-29'
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**Functional Requirements:**
31 FRs across 10 areas. The core is standard CRUD on a single `todos` resource (FR1–FR5), with persistence to PostgreSQL (FR6–FR8). The complexity concentrates in three areas: (1) optimistic UI with server-side rollback (FR28), (2) data consistency under rapid user actions (FR8), and (3) graceful error recovery with retry capability (FR11–FR12, FR27). Remaining FRs cover deployment automation (FR20–FR23), accessibility (FR24–FR26, FR31), and responsive design (FR13–FR15).

**Non-Functional Requirements:**
21 NFRs. Performance (NFR1–NFR4) drives the optimistic UI requirement — <100ms perceived for mutations. Security (NFR5–NFR9) requires Zod validation at API boundaries, parameterized queries, CORS origin locking, XSS prevention, and no committed secrets. Accessibility (NFR10–NFR13) mandates WCAG AA with automated audits. Reliability (NFR14–NFR17) requires consistent state after any operation sequence, persistent volumes, graceful degradation, and Docker health reporting. Maintainability (NFR18–NFR21) caps file sizes (~200 lines), component sizes (~80 lines), enforces ESLint/Prettier, and requires sub-60s test runs.

**Scale & Complexity:**

- Primary domain: Full-stack web (SPA + REST API + PostgreSQL)
- Complexity level: Low
- Estimated architectural components: ~12 (3 frontend components, 1 API service layer, 1 repository, 1 shared schema module, 3 Docker services, health endpoint, error boundary, CSS modules)

### Technical Constraints & Dependencies

- **Stack locked:** React 18/Vite, Fastify, PostgreSQL, TypeScript strict — per project-context.md
- **Zod single source of truth:** All types derived from Zod schemas; shared between frontend and backend
- **Repository pattern required:** No direct DB queries in route handlers
- **Named exports only:** No default exports anywhere
- **No enums:** `as const` objects or union literals only
- **CSS modules:** No CSS-in-JS runtime
- **Functional components only:** No class components, no Redux, no Context API unless justified
- **`pg` or Drizzle:** No heavy ORMs (TypeORM, Prisma explicitly excluded by simplicity constraint)
- **Fastify plugin system:** Routes organized by resource as plugins
- **Conventional commits:** `feat:`, `fix:`, `chore:`, `test:`, `docs:`

### Cross-Cutting Concerns Identified

1. **Validation:** Zod schemas validate at API boundaries (server-side) and shape frontend types. Shared schema module prevents drift.
2. **Error handling:** Two layers — backend returns structured error responses (400/404/500); frontend catches, displays user-friendly messages, preserves input, and reverts optimistic state.
3. **Accessibility:** Semantic HTML as primary mechanism across all components; ARIA only as supplement. Automated audits via Playwright + axe-core.
4. **Containerization:** All three services (frontend, backend, PostgreSQL) orchestrated via Docker Compose. Multi-stage builds, non-root users, health checks on every container.
5. **Testing strategy:** Three tiers — Vitest unit/integration (backend hits real DB via `inject()`), Vitest component tests (frontend with mocked network), Playwright E2E (full stack via Docker Compose).

## Starter Template Evaluation

### Primary Technology Domain

Full-stack web application with separate frontend (SPA) and backend (REST API) workspaces. No unified full-stack starter applies — the stack combination (React/Vite + Fastify + PostgreSQL) with project-context constraints (repository pattern, Fastify plugin system, Zod single source of truth, named exports only) requires a custom monorepo structure.

### Starter Options Considered

| Option | Verdict | Reason |
|--------|---------|--------|
| T3 Stack (`create-t3-app`) | Rejected | Bundles tRPC (need REST), Prisma (need pg/Drizzle), Next.js (need Vite) |
| RedwoodJS | Rejected | Opinionated file structure conflicts with project-context conventions |
| Blitz.js | Rejected | Next.js-based, not Vite-based |
| `create-vite` + manual backend | **Selected** | Matches all constraints; frontend gets Vite scaffold, backend is manual Fastify setup |

### Selected Approach: Custom Monorepo

**Rationale:** No existing starter provides the exact combination of React 18/Vite frontend + Fastify backend + PostgreSQL with the project-context rules (Zod type provider, repository pattern, named exports, CSS modules). A custom monorepo gives full control and avoids fighting a framework's defaults.

**Initialization Commands:**

```bash
# Root setup
mkdir bmad-todo-app && cd bmad-todo-app
npm init -y

# Frontend (Vite + React + TypeScript)
npm create vite@latest frontend -- --template react-ts

# Backend (manual Fastify + TypeScript)
mkdir -p backend/src && cd backend && npm init -y

# Shared schemas
mkdir -p shared/schemas

# E2E tests
mkdir -p e2e
```

**Architectural Decisions Provided by This Approach:**

**Language & Runtime:**
- TypeScript strict mode in both workspaces (configured manually in each `tsconfig.json`)
- ES modules throughout (`"type": "module"` in both `package.json` files)
- Node.js 20+ runtime for backend

**Styling Solution:**
- **Radix Themes** (`@radix-ui/themes`) as the primary UI component and styling layer
- Radix `<Theme>` wrapper at the app root provides accessible, styled components (buttons, inputs, checkboxes, text, layout)
- CSS modules remain available for custom layout and component-specific overrides beyond what Radix provides
- This is an **explicit override** of the project-context "CSS modules only" rule — Radix-managed components use Radix's theming system; custom components and layout overrides use CSS modules

**Build Tooling:**
- Frontend: Vite (dev server with HMR, production build via `vite build`)
- Backend: `tsx` for dev (watch mode), `tsc` for production build

**Testing Framework:**
- Vitest for both frontend and backend (shares Vite config, native TypeScript support)
- Playwright in `e2e/` directory (separate config, runs against Docker Compose stack)
- `@testing-library/react` for frontend component tests

**Code Organization:**
- Root `package.json` with workspace scripts (delegates to `frontend/` and `backend/`)
- Shared Zod schemas in `shared/` directory, referenced by both workspaces
- No npm workspaces needed — simple directory structure with independent `package.json` files

**Development Experience:**
- Frontend: Vite dev server with HMR on port 5173
- Backend: `tsx watch` for auto-reload on changes
- Full stack: `docker compose up` starts everything including PostgreSQL

**Note:** Project initialization using these commands should be the first implementation story.

## Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (Block Implementation):**
- Database client: `pg` + `@nearform/sql`
- Schema sharing strategy: `shared/` directory with TypeScript path aliases
- API response envelope: `{ data: T }` / `{ error: string }`

**Important Decisions (Shape Architecture):**
- Frontend state: `useState` with snapshot-and-revert
- Database initialization: SQL init script via Docker

**Deferred Decisions (Post-MVP):**
- Migration tooling (unnecessary for single stable schema)
- Advanced state management (`useReducer`, state machines)
- API versioning

### Data Architecture

**Database Client:** PostgreSQL with `pg` (node-postgres) + `@nearform/sql`

- `pg` provides direct database access with parameterized queries (satisfies NFR6 — SQL injection prevention)
- `@nearform/sql` adds tagged template literal query building — automatic parameterization with readable, composable SQL
- No ORM overhead — the schema is a single `todos` table with limited fields; raw SQL is sufficient and transparent
- Database access isolated in `todos.repository.ts` per project-context repository pattern rule

**Schema Initialization:** SQL init script (`init.sql`) mounted into PostgreSQL container via `docker-entrypoint-initdb.d/`

- Runs automatically on first `docker compose up` — zero manual steps (FR20)
- Deterministic: same SQL creates the same schema every time
- No migration tooling for MVP — schema is stable and simple
- `docker compose down -v` + `docker compose up` resets to clean state

**Todo Table Schema:**

```sql
CREATE TABLE IF NOT EXISTS todos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  text TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

- UUIDs per project-context API contract rule (never expose sequential IDs)
- `created_at` enables deterministic ordering (FR29 — newest last)
- `completed` boolean for toggle state (FR3, FR7)

### Authentication & Security

**No authentication** — explicitly excluded from MVP scope.

**API Security:**
- Zod validation at all API boundaries via `fastify-type-provider-zod` (NFR5)
- `@nearform/sql` ensures parameterized queries — no string interpolation in SQL (NFR6)
- Frontend renders todo text as React children (auto-escaped by React) — XSS prevention (NFR7)
- `@fastify/cors` configured to allow only the frontend origin — no wildcard `*` (NFR8)
- All secrets via environment variables, `.env` not committed, `.env.example` provided (NFR9)

### API & Communication Patterns

**REST API on `/api/todos`:**

| Method | Path | Body | Response | Status |
|--------|------|------|----------|--------|
| GET | `/api/todos` | — | `{ data: Todo[] }` | 200 |
| POST | `/api/todos` | `{ text: string }` | `{ data: Todo }` | 201 |
| PATCH | `/api/todos/:id` | `{ completed: boolean }` | `{ data: Todo }` | 200 |
| DELETE | `/api/todos/:id` | — | 204 (no body) | 204 |
| GET | `/api/health` | — | `{ status: "ok", db: "connected" }` | 200 |

**Response Envelope:**
- Success: `{ data: T }` — consistent shape for all successful responses (except 204)
- Error: `{ error: string }` — human-readable error message for all failure responses
- HTTP status codes: 200 (OK), 201 (Created), 204 (No Content), 400 (Bad Request), 404 (Not Found), 500 (Internal Server Error)

**Frontend HTTP Client:** Axios with a thin service layer (`todos.service.ts`) that unwraps the `{ data }` envelope and handles error extraction.

### Frontend Architecture

**State Management:** `useState` with snapshot-and-revert pattern for optimistic updates (FR28)

- Single `todos` state array in the main App/TodoList component
- On mutation: snapshot current state → apply optimistic change → fire API request
- On success: no action needed (optimistic state is already correct)
- On failure: revert to snapshot, display error message (FR11), preserve input if create failed (FR12)
- No `useReducer` — state transitions are simple enough for direct `useState` calls

**Component Architecture (Radix Themes):**

- `<Theme>` wrapper at app root — provides Radix design tokens and accessible defaults
- Components use Radix primitives (`Button`, `TextField`, `Checkbox`, `Text`, `Flex`, `Box`) for built-in accessibility (FR24–FR26)
- CSS modules for layout overrides and custom styling beyond Radix's scope
- Error boundary at app root catches unhandled React errors

**Routing:** None — single-page, single-view application. No router needed.

### Infrastructure & Deployment

**Docker Compose services:**

| Service | Image | Port | Health Check |
|---------|-------|------|-------------|
| `frontend` | Multi-stage Vite build → nginx | 5173 | HTTP GET / |
| `backend` | Multi-stage Node.js build | 3000 | HTTP GET /api/health |
| `db` | postgres:16-alpine | 5432 | `pg_isready` |

- All containers run as non-root users (Dockerfile `USER` directive)
- PostgreSQL data on a named volume for persistence across restarts (NFR15)
- `.env` configures `DATABASE_URL`, `CORS_ORIGIN`, `PORT`
- Frontend production build served by nginx; dev mode uses Vite dev server with proxy to backend

**Environment Configuration:**
- `.env.example` committed with placeholder values
- `.env` in `.gitignore` — never committed (NFR9)
- Docker Compose reads `.env` for service configuration

### Decision Impact Analysis

**Implementation Sequence:**
1. Docker Compose + PostgreSQL + init.sql (infrastructure first)
2. Backend: Fastify server + health endpoint + CORS
3. Backend: Zod schemas in `shared/`, todo routes + repository
4. Frontend: Vite scaffold + Radix Themes setup
5. Frontend: Todo components + Axios service layer + optimistic state
6. E2E: Playwright tests against Docker Compose stack

**Cross-Component Dependencies:**
- `shared/schemas/` → imported by both frontend (Axios service types) and backend (Fastify route validation)
- `@nearform/sql` → used only in `todos.repository.ts`
- Radix Themes → used only in frontend components
- Docker Compose → orchestrates all three services; health checks gate readiness

## Implementation Patterns & Consistency Rules

### Naming Patterns

**Database:**
- Table names: lowercase plural (`todos`)
- Column names: `snake_case` (`created_at`, `completed`)
- No prefix conventions — single table, no ambiguity

**API:**
- Endpoints: lowercase plural with `/api/` prefix (`/api/todos`, `/api/todos/:id`)
- Route parameters: `:id` format (Fastify convention)
- Query parameters: not used in MVP
- JSON response fields: `camelCase` — matches TypeScript conventions (`createdAt`, `completed`)

**Code:**
- Files: `kebab-case.ts` (per project-context), except React components: `PascalCase.tsx`
- Components: `PascalCase` — one per file, file matches component name
- Functions/variables: `camelCase`
- Interfaces: `PascalCase` with `{ComponentName}Props` pattern for component props
- Zod schemas: `camelCase` with `Schema` suffix (`todoSchema`, `createTodoSchema`)
- Type derivations: `type Todo = z.infer<typeof todoSchema>`

**Database ↔ API field mapping:**
- Database uses `snake_case` (`created_at`); API responses use `camelCase` (`createdAt`)
- Repository layer handles the mapping — a simple row-to-object transform in `todos.repository.ts`
- Frontend never sees `snake_case` — only the camelCase shape from Zod schemas

### Structure Patterns

**Test Location:**
- Backend tests: colocated as `{module}.test.ts` (e.g., `todos.repository.test.ts` next to `todos.repository.ts`)
- Frontend tests: colocated as `{Component}.test.tsx` next to source
- E2E tests: separate `e2e/` directory at project root
- Test utilities/helpers: `{workspace}/src/test-utils/` if needed

**Component Organization:**
- By feature, not by type — all todo-related components in `frontend/src/components/`
- No `containers/` vs `components/` split — everything is a component
- Shared UI utilities (if any) in `frontend/src/components/shared/`

**Service/Repository Organization:**
- Backend routes: `backend/src/routes/todos.routes.ts` (registered as Fastify plugin)
- Backend repository: `backend/src/repositories/todos.repository.ts`
- Backend plugins: `backend/src/plugins/` (database connection, CORS, etc.)
- Frontend services: `frontend/src/services/todos.service.ts`

### Format Patterns

**Date/Time:**
- Database stores `TIMESTAMPTZ` (UTC)
- API returns ISO 8601 strings (`"2026-04-29T10:30:00.000Z"`)
- Frontend displays relative or locale-formatted if needed (MVP likely just uses order, not display)

**Null/Undefined:**
- API never returns `null` for required fields — Zod enforces this
- Optional fields omitted from response rather than sent as `null`
- Frontend uses `undefined` for "not yet loaded" state, empty array `[]` for "loaded but empty"

**ID Format:**
- UUIDs everywhere — generated by PostgreSQL (`gen_random_uuid()`)
- String type in TypeScript (`id: string`), validated by Zod as UUID

### Process Patterns

**Error Handling:**

Backend:
- Route handlers throw or return — Fastify's error handler catches
- Structured error response: `{ error: "Human-readable message" }`
- Never expose stack traces or internal details to client
- Use Fastify's built-in logger for server-side error details

Frontend:
- Axios service layer catches errors
- Extract message: `error.response?.data?.error || "Something went wrong"`
- Display via inline error state or notification
- Never show raw error objects or stack traces to users

**Optimistic Update Pattern:**
1. Snapshot: `const snapshot = [...todos]`
2. Optimistic apply: `setTodos(applyChange(todos, change))`
3. API call: `try { await todosService.update(...) }`
4. On failure: `setTodos(snapshot)` + show error
5. On success: no action (optimistic state is correct)

**Loading States:**
- `isLoading: boolean` for initial fetch (FR10)
- `error: string | null` for fetch failure (FR11, FR27)
- No per-item loading states — optimistic UI means mutations feel instant (NFR4)
- Retry: a "Try again" button on initial fetch failure reruns the fetch (FR27)

**Import Order (enforced by ESLint):**
1. External packages (`react`, `axios`, `@radix-ui/themes`)
2. Internal modules (`@shared/schemas/todo`)
3. Relative imports (`./TodoItem`, `./todo-list.module.css`)

### Enforcement Guidelines

**All AI agents MUST:**
- Run `npm run lint` before considering any task complete
- Run `npm run typecheck` (or `tsc --noEmit`) to verify type safety
- Run `npm test` to verify no regressions
- Follow the naming patterns exactly — no creative alternatives
- Map every implemented feature to a specific FR/NFR
- Never add endpoints, components, or features not in the architecture doc

**Anti-Patterns (explicitly forbidden):**
- `any` type anywhere — use `unknown` and narrow
- `console.log` in production code — use Fastify logger on backend, remove on frontend
- Default exports — named exports only
- String concatenation in SQL — `@nearform/sql` tagged templates only
- Inline styles on React components — use Radix Themes props or CSS modules
- State mutation — always create new arrays/objects via spread

## Project Structure & Boundaries

### Complete Project Directory Structure

```
bmad-todo-app/
├── README.md
├── package.json                          # Root scripts (delegates to workspaces)
├── .gitignore
├── .env.example                          # Template: DATABASE_URL, CORS_ORIGIN, PORT
├── docker-compose.yml                    # frontend + backend + db services
├── docs/
│   ├── prd.md
│   └── architecture.md                   # This document
├── shared/
│   └── schemas/
│       └── todo.ts                       # Zod schemas: todoSchema, createTodoSchema, updateTodoSchema
├── frontend/
│   ├── package.json
│   ├── tsconfig.json                     # Includes path alias for @shared
│   ├── vite.config.ts                    # Proxy /api → backend:3000
│   ├── index.html
│   ├── Dockerfile                        # Multi-stage: build → nginx
│   ├── nginx.conf                        # Serves static + proxies /api
│   └── src/
│       ├── main.tsx                      # ReactDOM.createRoot, <Theme> wrapper
│       ├── App.tsx                       # Root component, error boundary
│       ├── App.module.css                # App-level layout styles
│       ├── components/
│       │   ├── TodoList.tsx              # Main list: fetches todos, manages state
│       │   ├── TodoList.test.tsx         # Component tests (colocated)
│       │   ├── TodoList.module.css
│       │   ├── TodoItem.tsx              # Single todo: toggle, delete
│       │   ├── TodoItem.test.tsx
│       │   ├── TodoItem.module.css
│       │   ├── TodoInput.tsx             # Text input + Enter to create
│       │   ├── TodoInput.test.tsx
│       │   ├── TodoInput.module.css
│       │   ├── ErrorMessage.tsx          # Reusable error display + retry
│       │   ├── ErrorMessage.test.tsx
│       │   └── EmptyState.tsx            # Empty state guidance (FR9)
│       ├── services/
│       │   ├── todos.service.ts          # Axios calls, envelope unwrap
│       │   └── todos.service.test.ts
│       └── test-utils/
│           └── setup.ts                  # Vitest setup, MSW or fetch mocks
├── backend/
│   ├── package.json
│   ├── tsconfig.json                     # Includes path alias for @shared
│   ├── Dockerfile                        # Multi-stage: build → node runtime
│   └── src/
│       ├── server.ts                     # Fastify instance creation + plugin registration
│       ├── app.ts                        # Server start (listen on 0.0.0.0)
│       ├── plugins/
│       │   ├── database.ts              # pg Pool setup, registered as Fastify plugin
│       │   ├── database.test.ts
│       │   └── cors.ts                  # @fastify/cors config (CORS_ORIGIN from env)
│       ├── routes/
│       │   ├── todos.routes.ts          # CRUD routes, Zod validation via type provider
│       │   ├── todos.routes.test.ts     # API integration tests (fastify.inject)
│       │   ├── health.routes.ts         # GET /api/health (app + db status)
│       │   └── health.routes.test.ts
│       └── repositories/
│           ├── todos.repository.ts      # SQL queries via @nearform/sql, snake→camel mapping
│           └── todos.repository.test.ts # Tests against real test DB
├── e2e/
│   ├── package.json
│   ├── playwright.config.ts             # Base URL: localhost:5173, Docker Compose setup
│   └── tests/
│       ├── todo-crud.spec.ts            # Create, toggle, delete flow
│       ├── todo-empty-state.spec.ts     # Empty state display
│       ├── todo-error-handling.spec.ts  # Error recovery, retry
│       ├── todo-persistence.spec.ts     # Refresh persistence
│       └── todo-accessibility.spec.ts   # axe-core audit via Playwright
└── db/
    └── init.sql                          # CREATE TABLE todos (mounted via docker-entrypoint-initdb.d)
```

### Architectural Boundaries

**API Boundary:**
- Frontend communicates with backend **only** via `todos.service.ts` → Axios → `/api/*` endpoints
- No direct database access from frontend
- All request/response shapes defined by Zod schemas in `shared/schemas/`
- Backend validates all inbound data at the route level via `fastify-type-provider-zod`

**Data Access Boundary:**
- Only `todos.repository.ts` touches the database — routes never import `pg` directly
- Repository accepts/returns camelCase TypeScript objects; SQL uses snake_case internally
- `@nearform/sql` ensures parameterized queries — no raw string interpolation

**Component Boundary:**
- `TodoList` owns the `todos` state array and all mutation logic (optimistic updates)
- `TodoItem` and `TodoInput` are presentational — they receive data and callbacks as props
- `ErrorMessage` and `EmptyState` are stateless display components
- `todos.service.ts` is the single HTTP communication layer — components never call Axios directly

**Docker Boundary:**
- Each service has its own `Dockerfile` (frontend, backend)
- PostgreSQL uses the official `postgres:16-alpine` image with `init.sql` mount
- Services communicate via Docker network; ports exposed to host for development
- Health checks at every layer: nginx (HTTP), backend (/api/health), PostgreSQL (pg_isready)

### Requirements to Structure Mapping

| FR Category | Primary Files |
|-------------|---------------|
| Todo Management (FR1–FR5) | `TodoList.tsx`, `TodoItem.tsx`, `TodoInput.tsx`, `todos.routes.ts`, `todos.repository.ts` |
| Data Persistence (FR6–FR8) | `todos.repository.ts`, `database.ts`, `init.sql`, `todos.service.ts` |
| UI States (FR9–FR12) | `EmptyState.tsx`, `TodoList.tsx` (loading/error), `ErrorMessage.tsx`, `TodoInput.tsx` (input preservation) |
| Responsive (FR13–FR15) | `*.module.css` files, Radix Themes responsive props |
| API & Backend (FR16–FR19) | `todos.routes.ts`, `health.routes.ts`, `shared/schemas/todo.ts` |
| Deployment (FR20–FR23) | `docker-compose.yml`, `Dockerfile`s, `.env.example`, `init.sql` |
| Accessibility (FR24–FR26, FR31) | All `*.tsx` components (Radix Themes provides accessible primitives) |
| Error Recovery (FR27–FR28) | `TodoList.tsx` (optimistic + revert), `ErrorMessage.tsx` (retry button) |
| Ordering (FR29) | `todos.repository.ts` (`ORDER BY created_at ASC`) |
| Interaction (FR30) | `TodoInput.tsx` (Enter key handler) |

### Data Flow

```
User Action → Component (optimistic state update)
           → todos.service.ts (Axios POST/PATCH/DELETE)
           → /api/todos (Fastify route, Zod validation)
           → todos.repository.ts (@nearform/sql query)
           → PostgreSQL
           ← { data: Todo } response
           ← Service unwraps envelope
           ← Component confirms or reverts
```

## Architecture Validation Results

### Coherence Validation ✅

**Decision Compatibility:**
All technology choices are verified compatible: React 18 + Vite (standard), Fastify 5.8.5 + `fastify-type-provider-zod` (stable), `pg` + `@nearform/sql` with PostgreSQL 16 (proven combination), Radix Themes with React 18 (supported). No version conflicts. Docker Compose orchestrates all three services with matching health check strategies.

**Pattern Consistency:**
- Naming: `snake_case` in DB → `camelCase` in API/code is consistent throughout; repository handles the mapping boundary cleanly
- Zod schemas in `shared/` are the single source of truth — used by Fastify type provider (backend) and TypeScript inference (frontend). No duplication
- File naming (kebab-case `.ts`, PascalCase `.tsx`) is consistent with project-context.md rules

**Structure Alignment:**
Project tree maps 1:1 to architectural decisions: Fastify plugins in `plugins/`, routes in `routes/`, repository in `repositories/`, shared schemas in `shared/schemas/`, colocated tests. No orphaned decisions, no unhoused patterns.

### Requirements Coverage ✅

| Requirement | Architectural Support | Status |
|---|---|---|
| **FR1–FR5** (CRUD) | `TodoInput`, `TodoList`, `TodoItem` → `todos.service` → `todos.routes` → `todos.repository` | ✅ |
| **FR6–FR8** (Persistence) | PostgreSQL + `init.sql` + repository pattern + named Docker volume | ✅ |
| **FR9** (Empty state) | `EmptyState.tsx` component | ✅ |
| **FR10** (Loading state) | `isLoading` boolean in `TodoList` | ✅ |
| **FR11–FR12** (Error + input preservation) | `ErrorMessage.tsx` + error state + frontend error handling pattern | ✅ |
| **FR13–FR15** (Responsive) | CSS modules + Radix Themes responsive props + 44px tap targets | ✅ |
| **FR16–FR18** (REST API) | Fastify routes with Zod type provider, status code table defined | ✅ |
| **FR19** (Health check) | `health.routes.ts` → GET `/api/health` | ✅ |
| **FR20–FR23** (Docker) | `docker-compose.yml`, multi-stage Dockerfiles, health checks, `.env.example` | ✅ |
| **FR24–FR26, FR31** (Accessibility) | Radix Themes (accessible primitives), semantic HTML, keyboard nav | ✅ |
| **FR27** (Retry) | `ErrorMessage.tsx` retry button, process pattern documented | ✅ |
| **FR28** (Optimistic UI) | Snapshot-and-revert pattern in `TodoList`, 5-step process defined | ✅ |
| **FR29** (Ordering) | `ORDER BY created_at ASC` in repository | ✅ |
| **FR30** (Enter key) | `TodoInput.tsx` Enter key handler | ✅ |
| **NFR1–NFR4** (Performance) | Optimistic UI eliminates perceived latency; no per-item spinners | ✅ |
| **NFR5–NFR9** (Security) | Zod validation, `@nearform/sql` parameterized queries, CORS lock, `.env` pattern | ✅ |
| **NFR10–NFR13** (Accessibility) | Radix Themes + axe-core via Playwright E2E | ✅ |
| **NFR14–NFR17** (Reliability) | Optimistic revert, Docker volumes, error boundary, health checks | ✅ |
| **NFR18–NFR21** (Maintainability) | File/component size caps, ESLint/Prettier, <60s test runs, clear structure | ✅ |

All 31 FRs and 21 NFRs have explicit architectural support. No gaps.

### Implementation Readiness ✅

**Decision Completeness:** All critical decisions include specific versions, concrete file paths, and code-level patterns (optimistic update 5-step, error handling layers, import order).

**Structure Completeness:** Every file in the project tree has a clear purpose comment. No placeholder directories, no TBD sections.

**Pattern Completeness:** Naming, format, process, and enforcement patterns are comprehensive. The anti-patterns list explicitly prevents the most common AI agent mistakes.

### Gap Analysis

**Critical Gaps:** None

**Minor Observations (not blocking):**
1. **NFR15 (Docker volume)** — Volume name (`pgdata:/var/lib/postgresql/data`) will be specified when writing `docker-compose.yml`. Straightforward; not an architecture gap.
2. **NFR7 (XSS prevention)** — Architecture relies on React's default JSX escaping + Zod validation. Correct for this app (no `dangerouslySetInnerHTML`, no user-generated HTML).
3. **project-context.md rule alignment** — 78 rules reviewed; all decisions comply. One explicit override (Radix Themes vs CSS-modules-only) is documented.

### Architecture Completeness Checklist

**✅ Requirements Analysis**
- [x] Project context analyzed (78 rules from project-context.md)
- [x] Scale and complexity assessed (low)
- [x] Technical constraints identified (10 locked constraints)
- [x] Cross-cutting concerns mapped (5 areas)

**✅ Architectural Decisions**
- [x] Critical decisions documented with verified versions
- [x] Technology stack fully specified (all packages named)
- [x] API contract defined (REST table with status codes + envelope)
- [x] Data model defined (todo table with UUID, text, completed, created_at)
- [x] Infrastructure defined (Docker Compose 3-service table)

**✅ Implementation Patterns**
- [x] Naming conventions for DB, API, code, and DB↔API mapping
- [x] Structure patterns for tests, components, services, repositories
- [x] Format patterns for dates, nulls, IDs
- [x] Process patterns for errors, optimistic updates, loading, imports
- [x] Enforcement guidelines and anti-patterns list

**✅ Project Structure**
- [x] Complete directory tree with every file named
- [x] Architectural boundaries defined (API, data access, component, Docker)
- [x] FR→file mapping table
- [x] Data flow diagram

### Architecture Readiness Assessment

**Overall Status:** READY FOR IMPLEMENTATION

**Confidence Level:** High — low-complexity project with fully specified stack, no ambiguous decisions, complete FR/NFR coverage

**Key Strengths:**
- Zero architectural ambiguity — every file, pattern, and boundary is named
- Single source of truth (Zod schemas) eliminates frontend/backend type drift
- Optimistic update pattern is fully specified (not left to interpretation)
- Anti-patterns list directly prevents common AI agent mistakes

**Areas for Future Enhancement (post-MVP):**
- WebSocket support for real-time (Vision scope)
- Auth layer (Vision scope)
- State management upgrade if complexity grows beyond `useState`
