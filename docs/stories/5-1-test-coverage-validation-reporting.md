# Story 5.1: Test Coverage Validation & Reporting

Status: ready-for-dev

## Story

As a developer,
I want to run coverage reports and verify ≥70% meaningful coverage across backend and frontend,
So that I can prove the test suite is comprehensive and identify untested critical paths.

## Acceptance Criteria

1. **Given** the test suite is configured with Vitest, **When** I run `npm run test:coverage` in both `frontend/` and `backend/`, **Then** Vitest generates coverage reports (lcov + text summary)
2. **Given** coverage is configured, **When** backend tests run with coverage, **Then** backend coverage is ≥75% for route handlers and repository logic
3. **Given** coverage is configured, **When** frontend tests run with coverage, **Then** frontend coverage is ≥60% for components and service layer
4. **Given** both workspaces have coverage, **When** I run `npm run test:coverage` from the root, **Then** overall project coverage is ≥70%
5. **Given** the root `package.json`, **When** I inspect available scripts, **Then** coverage scripts are present (`test:coverage`, `test:coverage:frontend`, `test:coverage:backend`)
6. **Given** coverage reports are generated, **When** I review uncovered lines, **Then** uncovered critical paths are identified and tests added to fill gaps
7. **Given** the coverage improvement process, **When** I add new tests, **Then** trivial/padding tests are NOT added — only meaningful coverage that tests real behavior

## Tasks / Subtasks

- [ ] Task 1: Configure coverage provider in backend vitest (AC: #1)
  - [ ] 1.1 Install `@vitest/coverage-v8` as devDependency in `backend/`
  - [ ] 1.2 Add `coverage` block to `backend/vitest.config.ts` with: `provider: 'v8'`, `reporter: ['text', 'lcov', 'text-summary']`, `reportsDirectory: './coverage'`
  - [ ] 1.3 Add `include: ['src/**/*.ts']` and `exclude: ['src/**/*.test.ts', 'src/server.ts']` to coverage config (exclude test files and server entry point)
  - [ ] 1.4 Add `test:coverage` script to `backend/package.json`: `"vitest run --coverage"`
  - [ ] 1.5 Add `coverage/` to `backend/.gitignore` (or root `.gitignore`)

- [ ] Task 2: Configure coverage in frontend vitest (AC: #1)
  - [ ] 2.1 Verify `@vitest/coverage-v8` already in `frontend/` devDependencies (it is — version ^4.1.5)
  - [ ] 2.2 Add `coverage` block to `frontend/vite.config.ts` test section with: `provider: 'v8'`, `reporter: ['text', 'lcov', 'text-summary']`, `reportsDirectory: './coverage'`
  - [ ] 2.3 Add `include: ['src/**/*.{ts,tsx}']` and `exclude: ['src/**/*.test.{ts,tsx}', 'src/main.tsx', 'src/test-utils/**']` to coverage config
  - [ ] 2.4 Add `test:coverage` script to `frontend/package.json`: `"vitest run --coverage"`
  - [ ] 2.5 Add `coverage/` to `frontend/.gitignore` (or root `.gitignore`)

- [ ] Task 3: Add root-level coverage scripts (AC: #4, #5)
  - [ ] 3.1 Add to root `package.json` scripts:
    - `"test:coverage:frontend": "cd frontend && npm run test:coverage"`
    - `"test:coverage:backend": "cd backend && npm run test:coverage"`
    - `"test:coverage": "npm run test:coverage:frontend && npm run test:coverage:backend"`

- [ ] Task 4: Run initial coverage and identify gaps (AC: #2, #3, #6)
  - [ ] 4.1 Run `npm run test:coverage:backend` — record current coverage percentages
  - [ ] 4.2 Run `npm run test:coverage:frontend` — record current coverage percentages
  - [ ] 4.3 Identify backend files with <75% coverage (focus: `todos.routes.ts`, `todos.repository.ts`, `health.routes.ts`, `app.ts`, plugins)
  - [ ] 4.4 Identify frontend files with <60% coverage (focus: `TodoContext.tsx`, `todos.service.ts`, components)
  - [ ] 4.5 Document findings — which critical paths are untested

- [ ] Task 5: Fill backend coverage gaps (AC: #2, #6, #7)
  - [ ] 5.1 Review `todos.repository.ts` — ensure all CRUD operations have test coverage (create, getAll, getById, update, delete)
  - [ ] 5.2 Review `todos.routes.ts` — ensure error paths are tested (400 validation errors, 404 not found)
  - [ ] 5.3 Verify `health.routes.ts` — both healthy and unhealthy (DB unreachable) paths
  - [ ] 5.4 Add tests for any untested edge cases: empty text validation, invalid UUID params, DB connection failures
  - [ ] 5.5 Do NOT add tests for: `server.ts` (entry point, pure bootstrap), `cors.ts` (trivial config wrapper), `database.ts` (tested implicitly through integration tests)

- [ ] Task 6: Fill frontend coverage gaps (AC: #3, #6, #7)
  - [ ] 6.1 Review `todos.service.ts` coverage — ensure all functions tested (fetchTodos, createTodo, toggleTodo, deleteTodo) with success AND error paths
  - [ ] 6.2 Review `TodoContext.tsx` coverage — ensure state transitions tested (loading→loaded, loading→error, optimistic update→revert)
  - [ ] 6.3 Review component test coverage — verify all user interactions trigger expected behavior
  - [ ] 6.4 Do NOT add tests for: `main.tsx` (pure React bootstrap), test utilities, CSS modules
  - [ ] 6.5 Do NOT add snapshot tests or tests that only verify rendering without user interaction

- [ ] Task 7: Verify final coverage meets thresholds (AC: #2, #3, #4)
  - [ ] 7.1 Run `npm run test:coverage` from root
  - [ ] 7.2 Verify backend ≥75% (route handlers + repository)
  - [ ] 7.3 Verify frontend ≥60% (components + service layer)
  - [ ] 7.4 Verify combined is ≥70%
  - [ ] 7.5 If thresholds not met, iterate on Task 5/6 (add meaningful tests only)

## Dev Notes

### Architecture & Technical Constraints

- **Coverage provider:** `@vitest/coverage-v8` — already in frontend devDependencies, needs adding to backend
- **Vitest version:** Backend uses `vitest: ^3`, frontend uses `vitest: ^4.1.5` — coverage-v8 version must match the major vitest version in each workspace
  - Backend: install `@vitest/coverage-v8@^3` (NOT ^4)
  - Frontend: already has `@vitest/coverage-v8@^4.1.5` ✓
- **Reporter formats:** `text` (console output), `lcov` (CI tools/badge generation), `text-summary` (quick pass/fail overview)
- **Shared schemas:** `shared/schemas/todo.test.ts` exists and is included in backend's test include pattern (`'../shared/**/*.test.ts'`). Coverage for `shared/` should be reported as part of backend coverage.

### Current Test Inventory

**Backend (5 test files):**
- `server.test.ts` — server startup/shutdown
- `routes/todos.routes.test.ts` — CRUD endpoint integration tests
- `routes/health.routes.test.ts` — health check endpoint
- `repositories/todos.repository.test.ts` — repository layer DB tests
- `../shared/schemas/todo.test.ts` — Zod schema validation tests

**Frontend (11 test files):**
- `App.test.tsx` — App component
- `services/todos.service.test.ts` — API service layer
- `context/TodoContext.test.tsx` — state management
- Components: `TodoList`, `TodoItem`, `TodoInput`, `EmptyState`, `ErrorState`, `InlineError`, `TodoListSkeleton`, `Accessibility`, `ResponsiveLayout`

**Backend source files to cover:**
- `app.ts` — app builder (tested implicitly via route tests)
- `plugins/database.ts` — DB pool setup (tested implicitly)
- `plugins/cors.ts` — CORS config (tested implicitly)
- `routes/todos.routes.ts` — critical: all CRUD handlers
- `routes/health.routes.ts` — health check
- `repositories/todos.repository.ts` — critical: all DB operations

**Frontend source files to cover:**
- `services/todos.service.ts` — API client (fetchTodos, createTodo, toggleTodo, deleteTodo)
- `context/TodoContext.tsx` — provider with state management and optimistic updates
- Components: `TodoList.tsx`, `TodoItem.tsx`, `TodoInput.tsx`, `EmptyState.tsx`, `ErrorState.tsx`, `InlineError.tsx`, `TodoListSkeleton.tsx`
- `App.tsx` — root component
- `main.tsx` — EXCLUDED (pure bootstrap)

### Testing Patterns Established

- **Backend integration tests:** Use Fastify's `inject()` method against real test DB (PostgreSQL via Docker)
- **Backend DB setup:** Tests require `DATABASE_URL` env var pointing to `bmad_todo_test` database (port 5432)
- **Frontend tests:** Use `@testing-library/react` + `@testing-library/user-event` with vitest and jsdom
- **Frontend mocking:** API calls mocked at service level (vi.mock) — NOT MSW
- **Test isolation:** Each test file resets state independently; no shared state between tests
- **File naming:** Colocated `{module}.test.ts` / `{Component}.test.tsx`

### Files Being Modified (UPDATE)

| File | Change |
|------|--------|
| `backend/package.json` | Add `@vitest/coverage-v8` devDep + `test:coverage` script |
| `backend/vitest.config.ts` | Add `coverage` configuration block |
| `frontend/package.json` | Add `test:coverage` script |
| `frontend/vite.config.ts` | Add `coverage` configuration block to test section |
| `package.json` (root) | Add `test:coverage`, `test:coverage:frontend`, `test:coverage:backend` scripts |
| `.gitignore` (root or workspace) | Add `coverage/` pattern |

### Files Being Created (NEW)

- New test files ONLY if coverage gaps are found in Task 4 — do not pre-plan which test files to create until coverage is measured

### Critical Do-Nots

- Do NOT add `@vitest/coverage-v8@^4` to backend — backend uses vitest ^3, must use matching major version
- Do NOT set coverage thresholds that fail the test run (use reporting only; thresholds are manually validated)
- Do NOT add trivial tests that just render a component without assertions — every test must verify meaningful behavior
- Do NOT test `server.ts`, `main.tsx`, config files, or test utilities for coverage numbers
- Do NOT add Istanbul-style `/* istanbul ignore */` comments to artificially boost coverage
- Do NOT restructure existing tests — only ADD new test cases to existing test files or create new ones if needed
- Do NOT install additional testing libraries — use what's already available (vitest, testing-library, jest-dom, user-event)
- Do NOT add coverage enforcement to CI (not in scope) — just ensure scripts work locally

### Project Structure Notes

- Stories are in `docs/stories/`
- Root package.json delegates to workspace package.json files via `cd` scripts
- Backend and frontend are independent workspaces (NOT npm workspaces — separate `node_modules`)
- Coverage reports go in each workspace's `coverage/` directory (gitignored)

### References

- [Source: docs/epics.md - Epic 5, Story 5.1]
- [Source: docs/architecture.md - Testing Framework section]
- [Source: project-context.md - Testing Rules, Code Quality Rules]
- [Source: backend/vitest.config.ts - current test config]
- [Source: frontend/vite.config.ts - current test config with coverage-v8 dep already present]

## Dev Agent Record

### Agent Model Used

### Debug Log References

### Completion Notes List

### File List
