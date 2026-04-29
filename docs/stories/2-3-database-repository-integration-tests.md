# Story 2.3: Database Repository & Integration Tests

Status: done

## Story

As a developer,
I want a dedicated integration test suite for the todo repository layer that runs against a real PostgreSQL database,
so that data access logic is verified independently from HTTP routes and I can trust the repository contract.

## Acceptance Criteria

1. **Given** the test database is available, **When** I call `findAll(pool)` with no todos in the table, **Then** it returns an empty array
2. **Given** todos exist in the database, **When** I call `findAll(pool)`, **Then** it returns all todos ordered by `created_at ASC` with camelCase field mapping
3. **Given** a valid text string, **When** I call `create(pool, text)`, **Then** it returns a `Todo` with UUID id, the provided text, `completed: false`, and a valid `createdAt` timestamp
4. **Given** a todo exists, **When** I call `findById(pool, id)`, **Then** it returns the matching todo with correct field mapping
5. **Given** no todo exists with the given ID, **When** I call `findById(pool, id)`, **Then** it returns `null`
6. **Given** a todo exists, **When** I call `update(pool, id, { completed: true })`, **Then** it returns the updated todo with `completed: true` and unchanged `text`/`createdAt`
7. **Given** no todo exists with the given ID, **When** I call `update(pool, id, data)`, **Then** it returns `null`
8. **Given** a todo exists, **When** I call `remove(pool, id)`, **Then** it returns `true` and the todo is no longer in the database
9. **Given** no todo exists with the given ID, **When** I call `remove(pool, id)`, **Then** it returns `false`
10. **Given** the full API is running with database connected, **When** I run the existing route integration tests (`todos.routes.test.ts`), **Then** all tests pass confirming end-to-end data flow
11. **Given** any repository test, **When** it completes, **Then** it has cleaned up its data so no test depends on another's state

## Tasks / Subtasks

- [x] Task 1: Create repository integration test file (AC: #1-#9, #11)
  - [x] 1.1 Create `backend/src/repositories/todos.repository.test.ts`
  - [x] 1.2 Set up `pg.Pool` pointing to test database (`bmad_todo_test`) in `beforeAll`
  - [x] 1.3 Add `afterEach` hook that truncates the `todos` table between tests
  - [x] 1.4 Add `afterAll` hook that closes the pool connection
  - [x] 1.5 Test `findAll` returns empty array when table is empty
  - [x] 1.6 Test `create` returns a Todo with UUID id, correct text, `completed: false`, valid `createdAt`
  - [x] 1.7 Test `findAll` returns todos ordered by `created_at ASC` after creating multiple
  - [x] 1.8 Test `findById` returns the correct todo when it exists
  - [x] 1.9 Test `findById` returns `null` for non-existent UUID
  - [x] 1.10 Test `update` sets `completed: true` and returns updated todo
  - [x] 1.11 Test `update` returns `null` for non-existent UUID
  - [x] 1.12 Test `remove` returns `true` and deletes the todo
  - [x] 1.13 Test `remove` returns `false` for non-existent UUID
  - [x] 1.14 Test data isolation: verify `afterEach` truncation works (test sees clean state)
- [x] Task 2: Validate all tests pass together (AC: #10, #11)
  - [x] 2.1 Run `npm run test` in `backend/` — all tests pass (health, routes, repository)
  - [x] 2.2 Run `npm run lint` — no lint errors
  - [x] 2.3 Run `npx tsc --noEmit` — no type errors

### Review Findings

- [x] [Review][Defer] No tests for invalid inputs (empty text, malformed UUID) — deferred, pre-existing; route layer handles validation via Zod, not in repository scope for this story
- [x] [Review][Defer] No test for `update` with `completed: false` toggle-back — deferred, pre-existing; AC 6 only specifies `{ completed: true }`

## Dev Notes

### Architecture Patterns & Constraints

- **Test location**: Colocated at `backend/src/repositories/todos.repository.test.ts` (same directory as source) [Source: docs/architecture.md#Structure Patterns]
- **Real database required**: Integration tests hit the real test PostgreSQL database — NO mocking the DB layer [Source: project-context.md#Testing Rules]
- **Test isolation**: Each test must clean up via TRUNCATE — tests must not depend on execution order [Source: project-context.md#Testing Rules]
- **Named exports only**: Import all repository functions via `import * as todosRepository from './todos.repository.js'` or named imports [Source: project-context.md#Code Quality Rules]
- **Import extensions**: Use `.js` extensions for local imports (ESM with bundler moduleResolution) [Source: Story 2.1 patterns]
- **`verbatimModuleSyntax`**: Use `import type` for type-only imports [Source: backend/tsconfig.json]

### Test Database Setup

The test database is already configured:
- Docker Compose mounts `db/init-test.sql` which creates `bmad_todo_test` database with the `todos` table
- Vitest config already sets `DATABASE_URL=postgresql://postgres:postgres@localhost:5432/bmad_todo_test` via the `env` field in `vitest.config.ts`
- The test database must be running before tests execute (start via `docker compose up db`)

### Existing Test Patterns to Follow

From `todos.routes.test.ts` (the route-level tests created in Story 2-2):
```typescript
const TEST_DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/bmad_todo_test';

// Route tests use app.pg.query for cleanup:
afterEach(async () => {
  await app.pg.query('DELETE FROM todos');
});
```

For repository tests, create a standalone `pg.Pool` directly (no Fastify app needed):
```typescript
import pg from 'pg';

const TEST_DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/bmad_todo_test';

let pool: pg.Pool;

beforeAll(() => {
  pool = new pg.Pool({ connectionString: TEST_DATABASE_URL });
});

afterEach(async () => {
  await pool.query('TRUNCATE todos');
});

afterAll(async () => {
  await pool.end();
});
```

### Repository API Under Test

File: `backend/src/repositories/todos.repository.ts`

| Function | Signature | Returns |
|----------|-----------|---------|
| `findAll` | `(pool: Pool) → Promise<Todo[]>` | Todos ordered by `created_at ASC` |
| `findById` | `(pool: Pool, id: string) → Promise<Todo \| null>` | Todo or null |
| `create` | `(pool: Pool, text: string) → Promise<Todo>` | New Todo with UUID, completed=false |
| `update` | `(pool: Pool, id: string, data: UpdateTodo) → Promise<Todo \| null>` | Updated Todo or null |
| `remove` | `(pool: Pool, id: string) → Promise<boolean>` | true if deleted, false if not found |

All functions use `@nearform/sql` tagged template literals — SQL injection prevention is inherent.
All functions map DB `snake_case` (`created_at`) to TypeScript `camelCase` (`createdAt`).

### Response Shape Assertions

The `Todo` type from `@shared/schemas/todo.js`:
```typescript
interface Todo {
  id: string;      // UUID v4
  text: string;    // Non-empty
  completed: boolean;
  createdAt: string; // ISO 8601 datetime string
}
```

### Key Test Assertions

- UUID format: `/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/`
- `createdAt` is a valid ISO datetime: `expect(new Date(todo.createdAt).toISOString()).toBe(todo.createdAt)` or use `expect(todo.createdAt).toBeDefined()` and verify it's parseable
- Ordering: create multiple with slight delay or verify `createdAt[0] <= createdAt[1]`

### File Changes Summary

| Action | Path | Purpose |
|--------|------|---------|
| CREATE | `backend/src/repositories/todos.repository.test.ts` | Repository integration tests against real test DB |

### What NOT to Do

- Do NOT mock the database — hit the real `bmad_todo_test` database
- Do NOT create a Fastify app instance — test repository functions directly with a raw `pg.Pool`
- Do NOT add new dependencies — `pg` and `vitest` are already available
- Do NOT modify the existing `todos.repository.ts` — it's already complete from Story 2-2
- Do NOT modify `todos.routes.test.ts` — it already passes and tests the HTTP layer
- Do NOT use `beforeEach` for pool creation — create once in `beforeAll`, it's expensive
- Do NOT use `DELETE FROM todos` for cleanup — use `TRUNCATE todos` for faster, more thorough cleanup (resets sequences)

### Project Structure Notes

- File lives at: `backend/src/repositories/todos.repository.test.ts` (colocated with source per architecture)
- Imports from: `./todos.repository.js` (repository functions), `pg` (Pool type), `vitest` (test framework)
- No path alias needed for this test — everything is relative or from `node_modules`

### References

- [Source: docs/architecture.md#Structure Patterns] — test colocation rule
- [Source: docs/architecture.md#Data Access Boundary] — repository isolation principle
- [Source: project-context.md#Testing Rules > Backend] — real DB, no mocks, test isolation
- [Source: docs/epics.md#Story 2.3] — acceptance criteria and scope
- [Source: backend/vitest.config.ts] — test database URL and test glob patterns
- [Source: backend/src/repositories/todos.repository.ts] — functions under test
- [Source: docs/stories/2-2-todo-crud-api-with-validation.md] — previous story patterns

## Dev Agent Record

### Agent Model Used
Claude Opus 4.6 (GitHub Copilot)

### Debug Log References
None — implementation was straightforward with no blockers.

### Completion Notes List
- Created `backend/src/repositories/todos.repository.test.ts` with 10 integration tests covering all repository functions
- Tests run against real PostgreSQL test database (`bmad_todo_test`) — no mocking
- Used `pg.Pool` directly (no Fastify app instance) per story requirements
- TRUNCATE-based cleanup in `afterEach` ensures test isolation
- All 45 backend tests pass (10 new repo tests + 18 shared schema + 3 health + 4 server + 10 routes)
- Backend lint passes cleanly; TypeScript type-check passes for all backend code
- Pre-existing issue: `shared/schemas/todo.test.ts` has vitest type resolution issue in tsc (unrelated to this story)

### Change Log
- 2026-04-29: Created repository integration test suite — 10 tests covering findAll, create, findById, update, remove, and data isolation

### File List
| Action | Path |
|--------|------|
| CREATE | `backend/src/repositories/todos.repository.test.ts` |
