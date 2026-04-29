# Story 1.3: Test Infrastructure Setup

Status: done

## Story

As a developer,
I want test frameworks configured and ready for unit, integration, and E2E tests,
so that I can write tests from day one as I build features.

## Acceptance Criteria

1. **Given** the frontend workspace, **When** I run `npm test`, **Then** Vitest runs with `@testing-library/react` available and a sample test passes
2. **Given** the frontend workspace, **When** I inspect `src/test-utils/setup.ts`, **Then** it includes test setup with fetch mock infrastructure
3. **Given** the backend workspace, **When** I run `npm test`, **Then** Vitest runs with Fastify `inject()` available and a sample test passes
4. **Given** the backend workspace, **When** tests run, **Then** they can connect to a test PostgreSQL database
5. **Given** the `e2e/` directory, **When** I inspect it, **Then** Playwright is configured with `playwright.config.ts` pointing to `localhost:5173`
6. **Given** the `e2e/` directory, **When** I inspect it, **Then** a sample E2E test exists that can be run against the Docker Compose stack
7. **Given** the root `package.json`, **When** I inspect it, **Then** `npm run test` scripts delegate to both workspaces

## Test Scenarios

### Unit Tests: Sample Tests & Shared Schema Tests

| # | Scenario | File | Expected |
|---|----------|------|----------|
| U1 | Frontend sample test passes | `frontend/src/App.test.tsx` | Renders App component without crashing, Vitest passes |
| U2 | `@testing-library/react` works | `frontend/src/App.test.tsx` | `render()` and `screen` imports work, can query DOM |
| U3 | Backend sample test passes | `backend/src/server.test.ts` | Fastify `inject()` returns response, Vitest passes |
| U4 | Shared schema tests pass | `shared/schemas/todo.test.ts` | All 15 schema validation tests from Story 1.1 test plan pass |
| U5 | `todoSchema` accepts valid todo | `shared/schemas/todo.test.ts` | Valid todo object parses successfully |
| U6 | `createTodoSchema` rejects empty text | `shared/schemas/todo.test.ts` | `ZodError` thrown for `{ text: "" }` |
| U7 | `updateTodoSchema` rejects non-boolean | `shared/schemas/todo.test.ts` | `ZodError` thrown for `{ completed: 1 }` |
| U8 | `createTodoSchema` strips extra fields | `shared/schemas/todo.test.ts` | `{ text: "Buy milk", completed: true }` parses to `{ text: "Buy milk" }` |

### Integration Tests: Test Infrastructure Verification

| # | Scenario | Command | Expected |
|---|----------|---------|----------|
| I1 | Frontend Vitest runs | `cd frontend && npm test` | Vitest discovers and runs tests, exit 0 |
| I2 | Backend Vitest runs | `cd backend && npm test` | Vitest discovers and runs tests, exit 0 |
| I3 | Root test script runs both | `npm test` (from root) | Both frontend and backend tests pass, exit 0 |
| I4 | Frontend test setup loads | Vitest config imports `src/test-utils/setup.ts` | Setup file executes without error |
| I5 | Backend can use Fastify inject | Backend sample test calls `app.inject()` | Returns valid response object |
| I6 | Shared schema importable in tests | `import { todoSchema } from '@shared/schemas/todo'` in a test file | Import resolves, no module errors |
| I7 | Playwright config valid | `cd e2e && npx playwright test --list` | Lists available test files, no config errors |
| I8 | Vitest coverage works | `cd frontend && npx vitest --coverage` | Coverage report generates (may need `@vitest/coverage-v8`) |

### E2E Tests: Sample Smoke Test

| # | Scenario | Precondition | Expected |
|---|----------|-------------|----------|
| E1 | Sample E2E test runs | Docker Compose stack running | Playwright launches browser, navigates to `localhost:5173`, page loads |
| E2 | Page title or content check | Docker Compose stack running | Page contains expected content (e.g., document title exists) |

### Test Verification Checklist

Before marking this story complete, the dev agent must confirm:

- [ ] `cd frontend && npm test` — passes with sample test
- [ ] `cd backend && npm test` — passes with sample test
- [ ] `npm test` (root) — runs both, all pass
- [ ] `shared/schemas/todo.test.ts` — all schema validation tests pass (U4–U8)
- [ ] `cd e2e && npx playwright test --list` — lists sample test without errors
- [ ] E2E sample test passes against running Docker Compose stack (E1)
- [ ] Test setup files exist: `frontend/src/test-utils/setup.ts`, `e2e/playwright.config.ts`
- [ ] No `any` types in test files
- [ ] All test imports use named exports

## Tasks / Subtasks

- [x] Task 1: Configure Vitest for frontend (AC: #1, #2)
  - [x] Install `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`
  - [x] Add Vitest config to `vite.config.ts` (test environment: jsdom)
  - [x] Create `frontend/src/test-utils/setup.ts` with jest-dom matchers and fetch mock setup
  - [x] Add `"test": "vitest run"` and `"test:watch": "vitest"` to frontend `package.json`
  - [x] Create sample test `frontend/src/App.test.tsx`
- [x] Task 2: Configure Vitest for backend (AC: #3, #4)
  - [x] Install `vitest` in backend
  - [x] Create `backend/vitest.config.ts` with TypeScript + path alias support
  - [x] Add `"test": "vitest run"` and `"test:watch": "vitest"` to backend `package.json`
  - [x] Create sample test `backend/src/server.test.ts` using Fastify `inject()`
  - [x] Configure test database connection (env variable `TEST_DATABASE_URL`)
- [x] Task 3: Configure Vitest for shared schemas
  - [x] Create `shared/vitest.config.ts` or run shared tests from backend's Vitest
  - [x] Write `shared/schemas/todo.test.ts` with all schema validation tests from Story 1.1 test plan
  - [x] Ensure `@shared` alias resolves in test context
- [x] Task 4: Configure Playwright for E2E (AC: #5, #6)
  - [x] Install Playwright: `cd e2e && npm init -y && npm install -D @playwright/test`
  - [x] Create `e2e/playwright.config.ts` with base URL `http://localhost:5173`
  - [x] Create sample test `e2e/tests/smoke.spec.ts`
  - [x] Add `.gitignore` in `e2e/` for test results and screenshots
- [x] Task 5: Update root package.json scripts (AC: #7)
  - [x] Verify `npm run test` delegates to frontend + backend
  - [x] Add `test:e2e` script: `cd e2e && npx playwright test`
  - [x] Add `test:shared` script if shared schemas have their own Vitest config
- [x] Task 6: Verify everything works (AC: all)
  - [x] Run `npm test` from root — all unit/integration tests pass
  - [x] Run `cd e2e && npx playwright test` against Docker Compose stack
  - [x] Verify test output is clean (no warnings, no skipped)

## Dev Notes

### Prerequisites from Stories 1.1 and 1.2

This story depends on both previous stories:
- **Story 1.1:** Frontend/backend scaffolds, `shared/schemas/todo.ts`, ESLint/Prettier, `package.json` files
- **Story 1.2:** Docker Compose stack (needed for E2E tests and backend integration tests against real DB)

### Vitest Configuration — Frontend

Add to `frontend/vite.config.ts`:

```typescript
/// <reference types="vitest" />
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
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test-utils/setup.ts'],
    css: true,
  },
});
```

**Key decisions:**
- `globals: true` — enables `describe`, `it`, `expect` without imports [Vitest convention]
- `environment: 'jsdom'` — DOM simulation for React component tests [Source: architecture.md#Testing Framework]
- `setupFiles` — loads jest-dom matchers and mock setup before each test file
- `css: true` — processes CSS module imports (prevents import errors in tests)

### Frontend Test Setup — `src/test-utils/setup.ts`

```typescript
import '@testing-library/jest-dom/vitest';
```

This single import extends Vitest's `expect` with DOM matchers (`.toBeInTheDocument()`, `.toHaveTextContent()`, etc.). Fetch mocking infrastructure can be added here when needed for Story 3.1.

**Note on MSW vs fetch mocks:** The architecture mentions "MSW or fetch mock infrastructure." For MVP simplicity, start with `vi.fn()` mocks on `global.fetch` or mock the service layer directly. Add MSW only if tests need it. [Source: project-context.md#Frontend Testing]

### Vitest Configuration — Backend

Create `backend/vitest.config.ts`:

```typescript
import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export const config = defineConfig({
  test: {
    globals: true,
    environment: 'node',
    testTimeout: 10000,
  },
  resolve: {
    alias: {
      '@shared': resolve(__dirname, '../shared'),
    },
  },
});
```

**Key decisions:**
- `environment: 'node'` — backend tests run in Node, not jsdom
- `testTimeout: 10000` — database operations may need more than default 5s
- `@shared` alias must also resolve in test context

### Backend Sample Test Pattern

`backend/src/server.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import Fastify from 'fastify';

describe('Server', () => {
  it('should create a fastify instance', async () => {
    const app = Fastify();
    app.get('/api/health', async () => ({ status: 'ok' }));

    const response = await app.inject({
      method: 'GET',
      url: '/api/health',
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: 'ok' });

    await app.close();
  });
});
```

This validates Fastify `inject()` works in the test environment. Story 2.1+ will add real route tests. [Source: project-context.md#Backend Testing]

### Frontend Sample Test Pattern

`frontend/src/App.test.tsx`:

```typescript
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { App } from './App';

describe('App', () => {
  it('renders without crashing', () => {
    render(<App />);
    expect(document.body).toBeTruthy();
  });
});
```

**Note:** The exact assertion depends on what `App.tsx` contains after Story 1.1 cleanup. Adjust to match actual content. [Source: project-context.md#Frontend Testing]

### Shared Schema Test — `shared/schemas/todo.test.ts`

This is where the U1–U15 unit tests from Story 1.1's test plan get implemented:

```typescript
import { describe, it, expect } from 'vitest';
import { todoSchema, createTodoSchema, updateTodoSchema } from './todo';

describe('todoSchema', () => {
  const validTodo = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    text: 'Buy milk',
    completed: false,
    createdAt: '2026-04-29T10:30:00.000Z',
  };

  it('accepts a valid todo', () => {
    expect(todoSchema.parse(validTodo)).toEqual(validTodo);
  });

  it('rejects missing id', () => {
    const { id, ...noId } = validTodo;
    expect(() => todoSchema.parse(noId)).toThrow();
  });

  it('rejects non-UUID id', () => {
    expect(() => todoSchema.parse({ ...validTodo, id: '123' })).toThrow();
  });

  it('rejects empty text', () => {
    expect(() => todoSchema.parse({ ...validTodo, text: '' })).toThrow();
  });

  // ... (U5–U6 from Story 1.1 test plan)
});

describe('createTodoSchema', () => {
  it('accepts valid text', () => {
    expect(createTodoSchema.parse({ text: 'Buy milk' })).toEqual({ text: 'Buy milk' });
  });

  it('rejects empty text', () => {
    expect(() => createTodoSchema.parse({ text: '' })).toThrow();
  });

  it('strips extra fields', () => {
    const result = createTodoSchema.parse({ text: 'Buy milk', completed: true });
    expect(result).toEqual({ text: 'Buy milk' });
  });

  // ... (U9–U10 from Story 1.1 test plan)
});

describe('updateTodoSchema', () => {
  it('accepts boolean true', () => {
    expect(updateTodoSchema.parse({ completed: true })).toEqual({ completed: true });
  });

  it('rejects non-boolean', () => {
    expect(() => updateTodoSchema.parse({ completed: 1 })).toThrow();
  });

  // ... (U13–U14 from Story 1.1 test plan)
});
```

**Running shared tests:** Either configure a `vitest.config.ts` in `shared/` or include `shared/` in the backend's test glob pattern (`include: ['src/**/*.test.ts', '../shared/**/*.test.ts']`). [Source: architecture.md#Test Location]

### Playwright Configuration

`e2e/playwright.config.ts`:

```typescript
import { defineConfig } from '@playwright/test';

export const config = defineConfig({
  testDir: './tests',
  baseURL: 'http://localhost:5173',
  timeout: 30000,
  retries: 0,
  use: {
    headless: true,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  reporter: [['html'], ['list']],
});
```

**Key decisions:**
- `baseURL: 'http://localhost:5173'` — runs against Docker Compose frontend [Source: architecture.md#Infrastructure]
- `reporter: [['html'], ['list']]` — both console and HTML report output [Source: epics.md Story 4.4 AC]
- `retries: 0` — flaky tests should be fixed, not retried
- `headless: true` — CI-friendly default

### E2E Sample Test

`e2e/tests/smoke.spec.ts`:

```typescript
import { test, expect } from '@playwright/test';

test('app loads successfully', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Todo/i);
});
```

This is a placeholder — real E2E tests are written in Story 4.4. [Source: epics.md#Story 4.4]

### Test Database Strategy

Backend integration tests need a real PostgreSQL database (project-context.md forbids mocking the DB layer).

**Options:**
1. **Use the Docker Compose `db` service** with a separate test database (`bmad_todo_test`)
2. **Test container** — spin up a temporary PostgreSQL container per test run

**Recommended for Story 1.3:** Configure `TEST_DATABASE_URL` env variable pointing to the Docker Compose PostgreSQL with a `bmad_todo_test` database. Add a SQL script or test setup that creates this DB if it doesn't exist.

Backend tests clean up via `TRUNCATE todos` or run each test in a transaction that rolls back. [Source: project-context.md#Backend Testing]

### What This Story Does NOT Do

- ❌ Does NOT write real feature tests (those come with Stories 2.1+ and 3.1+)
- ❌ Does NOT set up CI/CD test pipelines
- ❌ Does NOT configure code coverage thresholds (just verifies coverage tooling works)
- ❌ Does NOT set up MSW — start with simpler mocking, add MSW if needed later
- ❌ Does NOT write the full E2E test suite (Story 4.4)

### Potential Pitfalls

1. **Vitest + Vite config merge** — Frontend uses `vite.config.ts` for both build and test config. The `/// <reference types="vitest" />` triple-slash directive is needed for TypeScript to recognize the `test` property.
2. **jsdom + CSS modules** — `css: true` in Vitest config prevents `SyntaxError` on CSS module imports. Alternatively use `css: { modules: { classNameStrategy: 'non-scoped' } }`.
3. **`@shared` alias in tests** — Must be configured in Vitest config's `resolve.alias`, not just `tsconfig.json`. Vitest uses Vite's resolver.
4. **Playwright browser install** — First run needs `npx playwright install` to download browsers. Add to setup instructions.
5. **Shared tests runner** — Decide whether shared tests run via backend's Vitest or a separate config. If separate, the root `npm test` must include it.
6. **Globals type conflicts** — `globals: true` with `@testing-library/jest-dom` may need `types: ["vitest/globals"]` in tsconfig to avoid type errors.

### Project Structure Notes

Files created by this story:
- `frontend/src/test-utils/setup.ts`
- `frontend/src/App.test.tsx`
- `backend/vitest.config.ts`
- `backend/src/server.test.ts`
- `shared/schemas/todo.test.ts` (or `shared/vitest.config.ts`)
- `e2e/package.json`
- `e2e/playwright.config.ts`
- `e2e/tests/smoke.spec.ts`
- `e2e/.gitignore`

Files modified:
- `frontend/vite.config.ts` (add `test` block)
- `frontend/package.json` (add test scripts + test deps)
- `backend/package.json` (add test scripts)
- Root `package.json` (verify/add test delegation scripts)

### References

- [Source: docs/architecture.md#Testing Framework] — Vitest, Playwright, @testing-library/react
- [Source: docs/architecture.md#Test Location] — Colocated tests, e2e/ directory
- [Source: project-context.md#Testing Rules] — Backend: real DB, Fastify inject; Frontend: @testing-library, no snapshots; E2E: Playwright
- [Source: project-context.md#General Testing] — Test naming, independence, speed
- [Source: docs/epics.md#Story 1.3] — Original acceptance criteria
- [Source: docs/epics.md#Epic 1 Requirements] — AR1, AR15
- [Source: docs/stories/1-1-monorepo-scaffolding.md#Test Scenarios] — U1–U15 schema test plan (implemented here)

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6 (GitHub Copilot)

### Debug Log References

### Completion Notes List

- All 6 tasks completed successfully
- Frontend: Vitest 4.1.5 with jsdom, @testing-library/react, jest-dom matchers — 1 sample test passes
- Backend: Vitest 3.2.4 with node env, Fastify inject() — 1 sample test passes
- Shared: 18 schema validation tests run via backend's Vitest (include glob `../shared/**/*.test.ts`)
- E2E: Playwright 1.59.1 with Chromium, baseURL localhost:5173 — smoke test passes against Docker stack
- Root `npm test` runs frontend + backend (20 tests total), `npm run test:e2e` runs Playwright
- No `any` types in test files, all imports use named exports

### File List

New files:
- frontend/src/test-utils/setup.ts
- frontend/src/App.test.tsx
- backend/vitest.config.ts
- backend/src/server.test.ts
- shared/schemas/todo.test.ts
- e2e/package.json
- e2e/playwright.config.ts
- e2e/tests/smoke.spec.ts
- e2e/.gitignore

Modified files:
- frontend/vite.config.ts (added test block with jsdom, globals, setupFiles)
- frontend/package.json (added vitest, jsdom, user-event, coverage-v8 deps; test/test:watch scripts)
- backend/package.json (added test:watch script)
- package.json (added test:e2e script)

### Review Findings

- [x] [Review][Decision] Test DB in shared docker-compose — kept as-is (simple local dev, acceptable)
- [x] [Review][Patch] Global fetch mock never resets between tests — added `restoreMocks: true` to frontend vitest config
- [x] [Review][Patch] `TEST_DATABASE_URL` env var set but never consumed — renamed to `DATABASE_URL`
- [x] [Review][Patch] Duplicate DB connection string (drift risk) — aligned both .env.test and vitest.config.ts to use `DATABASE_URL`
- [x] [Review][Patch] Whitespace-only text passes createTodoSchema — added `.trim()` before `.min(1)`
- [x] [Review][Defer] server.ts doesn't export a buildApp factory — deferred to Story 2-1 (health check API)
- [x] [Review][Defer] DB `created_at` vs schema `createdAt` — no mapping layer — deferred to Story 2-3 (repository layer)
