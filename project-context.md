---
project_name: 'bmad-todo-app'
user_name: 'Faiz'
date: '2026-04-29'
sections_completed: ['technology_stack', 'language_rules', 'framework_rules', 'testing_rules', 'code_quality', 'workflow_rules', 'critical_rules']
status: 'complete'
rule_count: 78
optimized_for_llm: true
---

# Project Context for AI Agents

_This file contains critical rules and patterns that AI agents must follow when implementing code in this project. Focus on unobvious details that agents might otherwise miss._

---

## Technology Stack & Versions

- **Frontend:** React 18+ with Vite, TypeScript
- **Backend:** Node.js 20+ with Fastify, TypeScript
- **Validation & Types:** Zod (single source of truth for schemas and TypeScript types)
- **Database:** PostgreSQL (via Docker Compose)
- **Testing:** Vitest (unit/integration), Playwright (E2E)
- **Containerization:** Docker + Docker Compose (app + PostgreSQL)
- **Package Manager:** npm
- **Build Tool:** Vite (frontend)

### Project Structure

```
frontend/    # React + Vite + TypeScript
backend/     # Fastify + TypeScript + PostgreSQL
e2e/         # Playwright end-to-end tests
```

## Critical Implementation Rules

### Language-Specific Rules

- Use TypeScript with strict mode enabled in both `frontend/` and `backend/`
- Use `interface` over `type` for object shapes; use `type` for unions/intersections
- Always explicitly type function parameters and return types — no implicit `any`
- Use ES module `import/export` syntax everywhere (no `require()`)
- Prefer `const` over `let`; never use `var`
- Use `async/await` over raw Promises or callbacks
- Error handling: use Fastify's built-in async support — no manual async wrappers needed
- Use template literals over string concatenation
- No `enum` — use `as const` objects or union string literal types instead (better tree-shaking and simplicity)
- Avoid `any` — use `unknown` when the type is truly unknown, then narrow

### Framework-Specific Rules

#### React (Frontend)
- Functional components only — no class components, ever
- State management: `useState` and `useEffect` only — no Redux, no Context API unless absolutely justified
- One component per file; file name matches component name in PascalCase (e.g., `TodoList.tsx`)
- Keep components small — extract logic into custom hooks when a component exceeds ~80 lines
- Props must be typed with an `interface` named `{ComponentName}Props`
- No inline styles — use CSS modules or a single CSS file per component
- Avoid `useEffect` for derived state — compute during render instead

#### Fastify (Backend)
- Use Fastify's plugin system to organize routes by resource (e.g., `todos.routes.ts` registered as a plugin)
- Use Zod schemas as the single source of truth for all request/response validation AND TypeScript types — derive types with `z.infer<>`
- Share Zod schemas between frontend and backend where applicable (consider a shared `types/` or `shared/` directory)
- Use `fastify-type-provider-zod` to integrate Zod schemas with Fastify's validation/serialization
- Use TypeScript generics on route handlers for typed request params, body, and reply
- Database access isolated in a single service/repository module (e.g., `todos.repository.ts`) — never query the database directly in route handlers
- Use a PostgreSQL client library (e.g., `pg` with raw SQL or Drizzle ORM) — keep it simple, no heavy ORM like TypeORM
- Register `@fastify/cors` for frontend dev server access
- Use Fastify's built-in logger instead of `console.log`
- Return proper HTTP status codes: 200 (OK), 201 (Created), 204 (No Content), 400 (Bad Request), 404 (Not Found)

#### Zod (Validation & Types)
- Define all domain schemas in a dedicated location (e.g., `shared/schemas/` or `backend/src/schemas/`)
- Never hand-write TypeScript interfaces for API payloads — always derive from Zod schemas via `z.infer<>`
- Validate all incoming data at API boundaries using Zod — never trust raw input
- Keep schemas minimal and composable — use `.pick()`, `.omit()`, `.extend()` to avoid duplication

### Testing Rules

#### Backend (Vitest)
- API integration tests required for every endpoint — test the full request/response cycle using Fastify's `inject()` method
- Use a test PostgreSQL database (separate from dev) — spin up via Docker Compose or use a test container
- Reset/seed the database before each test suite — tests must not depend on execution order
- Test both success and error paths (400, 404 responses)
- No mocking the database layer in integration tests — hit the real database

#### Frontend (Vitest)
- Basic component tests only — verify components render and respond to user interaction
- Use `@testing-library/react` — test behavior, not implementation details
- No snapshot tests — they add noise and break on trivial changes
- Mock API calls at the network level (e.g., `msw` or simple fetch mocks)

#### E2E (Playwright)
- Test full user flows end-to-end against the running app (frontend + backend + database)
- E2E tests live in the `e2e/` directory, completely separate from unit/integration tests
- Use Docker Compose to spin up the full stack for E2E runs
- Test the critical path: create, read, update, delete a todo
- Use meaningful test descriptions that describe user intent (e.g., "user can mark a todo as complete")

#### General
- Test file naming: `{module}.test.ts` colocated with the source or in a `__tests__/` folder
- No test should depend on another test's state
- Keep tests fast — avoid artificial delays or `setTimeout` in tests

### Code Quality & Style Rules

- Use ESLint with a TypeScript-aware config in both `frontend/` and `backend/`
- Use Prettier for formatting — no manual formatting debates
- Consistent import ordering: external packages first, then internal modules, then relative imports (enforce with ESLint plugin)
- File naming: `kebab-case` for all files except React components (PascalCase)
- Folder naming: always `kebab-case`
- No unused variables or imports — enforced by ESLint (`noUnusedLocals`, `noUnusedParameters`)
- Keep files under ~200 lines — split if growing beyond that
- No `console.log` in production code — use Fastify logger on backend; remove all console statements on frontend before merge
- One export per file for major modules (components, routes, schemas) — utility files may have multiple named exports
- No default exports — use named exports everywhere for better refactoring and IDE support

### Development Workflow Rules

- Use Docker Compose for local development — `docker compose up` must start frontend, backend, and PostgreSQL
- Backend and frontend run as separate services with hot reload in dev mode
- PostgreSQL runs in a container with a named volume for data persistence across restarts
- Environment variables for database connection managed via `.env` file (not committed) with `.env.example` as a template
- Git branching: work on feature branches off `main`; no direct commits to `main`
- Commit messages: use conventional commits format (`feat:`, `fix:`, `chore:`, `test:`, `docs:`)
- Keep PRs small and focused — one feature or fix per PR
- All tests must pass before merging
- No secrets or credentials in code or config files — use environment variables only
- README must include setup instructions and AI integration log

### Success Criteria & Acceptance Gates

- **Working Application:** Todo app must be fully functional with all CRUD operations (create, read, update, delete)
- **Test Coverage:** Minimum 70% meaningful code coverage — no padding with trivial tests
- **E2E Tests:** Minimum 5 passing Playwright tests covering core user flows
- **Docker Deployment:** Application must run successfully via `docker compose up` with zero manual steps
- **Accessibility:** Zero critical WCAG violations — use semantic HTML, proper labels, keyboard navigation
- **Documentation:** README with setup instructions and AI integration log documenting learnings
- **Phase 1-2 Deliverables:** All activities completed with documented learnings

### Critical Don't-Miss Rules

#### MVP Discipline
- Do NOT overengineer — every feature must map directly to a PRD requirement
- No authentication, no user accounts, no multi-user support — single shared todo list
- No premature abstractions — write the simplest code that works first
- No additional libraries without explicit justification — question every `npm install`

#### API Contract
- REST API on `/todos` only — keep the surface area minimal
- All endpoints return JSON with consistent shape (e.g., `{ data: ... }` or `{ error: ... }`)
- Use UUIDs for todo IDs — never expose sequential/incremental IDs
- API must be stateless — no sessions, no cookies

#### Database Safety
- Use parameterized queries only — never interpolate user input into SQL strings (SQL injection prevention)
- Database schema migrations must be version-controlled and repeatable
- Always have a `docker compose down -v` safe path — data is disposable in dev

#### Frontend Gotchas
- UI must prioritize clarity over design complexity — function over aesthetics
- Always handle loading and error states in components that fetch data
- Never mutate state directly — always use setter functions from `useState`
- Keyboard accessibility: all interactive elements must be reachable via Tab and activatable via Enter/Space

#### Common AI Agent Mistakes to Avoid
- Do NOT add features not in the PRD — agents tend to "helpfully" add extras
- Do NOT refactor working code unless explicitly asked — avoid gold-plating
- Do NOT add comments explaining obvious code — only comment non-obvious business logic
- Do NOT create abstraction layers "for future use" — YAGNI
- Do NOT switch libraries or patterns mid-implementation without approval

---

## Usage Guidelines

**For AI Agents:**
- Read this file before implementing any code
- Follow ALL rules exactly as documented
- When in doubt, prefer the more restrictive option
- Update this file if new patterns emerge

**For Humans:**
- Keep this file lean and focused on agent needs
- Update when technology stack changes
- Review periodically for outdated rules
- Remove rules that become obvious over time

Last Updated: 2026-04-29
