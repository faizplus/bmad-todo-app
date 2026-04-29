# Story 4.4: Playwright E2E Test Suite

Status: done

## Story

As a QA engineer,
I want comprehensive E2E tests covering all user journeys,
So that regressions are caught automatically before deployment.

## Acceptance Criteria

1. **Given** the Docker Compose stack is running, **When** I run `npx playwright test` from `e2e/`, **Then** all test scenarios pass
2. **Given** the E2E tests, **When** I examine the "Happy path" test, **Then** it covers: Add a todo → see it in list → toggle complete → see strikethrough → delete → see empty state
3. **Given** the E2E tests, **When** I examine the "Multiple todos" test, **Then** it covers: Add 3 todos → verify order (oldest first) → toggle middle one → delete first one → verify remaining
4. **Given** the E2E tests, **When** I examine the "Empty input" test, **Then** it covers: Press Enter with empty input → no todo created, no API call
5. **Given** the E2E tests, **When** I examine the "Persistence" test, **Then** it covers: Add a todo → refresh page → todo still present
6. **Given** the E2E tests, **When** I examine the "Error recovery" test, **Then** it covers: Simulate API failure → see error state → click Retry → data loads
7. **Given** the E2E tests, **When** I examine the "Keyboard flow" test, **Then** it covers: Tab to input → type → Enter → Tab to checkbox → Space to toggle → Tab to delete → Enter to delete
8. **Given** the E2E tests, **When** I examine the "Responsive" test, **Then** it runs critical path at 375px (mobile) and 1024px (desktop) viewports
9. **Given** all E2E tests, **When** I inspect the locator strategy, **Then** they use Playwright's accessible selectors (`getByRole`, `getByLabel`, `getByText`) — NOT `data-testid` unless no accessible selector exists
10. **Given** all E2E tests, **When** I inspect test isolation, **Then** each test is independent (clean database state via API call before each)
11. **Given** the test run, **When** it completes, **Then** results output in both console (list reporter) and HTML report formats

## Tasks / Subtasks

- [x] Task 1: Configure Playwright for full-stack E2E (AC: #1, #11)
  - [x] 1.1 Update `e2e/playwright.config.ts` — add `webServer` config OR document that Docker Compose must be running
  - [x] 1.2 Configure `baseURL: 'http://localhost:5173'` (frontend via nginx proxy — API calls go through `/api/`)
  - [x] 1.3 Verify reporter config: `[['html', { open: 'never' }], ['list']]` for console + HTML output
  - [x] 1.4 Set `timeout: 30000` (30s per test — accounts for Docker network latency)
  - [x] 1.5 Set `retries: 0` for deterministic results (no flake masking)
  - [x] 1.6 Configure `use.screenshot: 'only-on-failure'` and `use.trace: 'retain-on-failure'` (already present)
  - [x] 1.7 Add a `globalSetup` file or `beforeAll` in each test file that verifies the stack is reachable (health check)
- [x] Task 2: Create test utilities and database cleanup helper (AC: #10)
  - [x] 2.1 Create `e2e/tests/helpers.ts` — shared test utilities
  - [x] 2.2 Implement `resetDatabase()` function that calls `DELETE /api/todos/:id` for each existing todo (via API, NOT direct DB)
  - [x] 2.3 Alternative approach: call `GET /api/todos` → for each todo, call `DELETE /api/todos/:id` — uses only the app's public API
  - [x] 2.4 Implement `seedTodo(text: string)` helper that calls `POST /api/todos` and returns the created todo
  - [x] 2.5 Add `beforeEach` hook in each test file that calls `resetDatabase()`
  - [x] 2.6 API base URL for helpers: `http://localhost:5173/api` (through nginx proxy, same as the app)
- [x] Task 3: Happy path test (AC: #2)
  - [x] 3.1 Create `e2e/tests/todo-crud.spec.ts`
  - [x] 3.2 Test "user can add, complete, and delete a todo":
    - Navigate to `/`
    - Locate input field via `getByRole('textbox')` or `getByLabel('Add a new todo')`
    - Type "Buy groceries" → press Enter
    - Verify todo appears in list via `getByText('Buy groceries')`
    - Locate checkbox via `getByRole('checkbox', { name: /toggle: buy groceries/i })`
    - Click checkbox → verify strikethrough (visual or class-based assertion)
    - Locate delete button via `getByRole('button', { name: /delete: buy groceries/i })`
    - Click delete → verify todo disappears
    - Verify empty state message appears
- [x] Task 4: Multiple todos test (AC: #3)
  - [x] 4.1 Add to `e2e/tests/todo-crud.spec.ts` or new file
  - [x] 4.2 Test "user can manage multiple todos":
    - Add 3 todos: "First", "Second", "Third" (via UI input + Enter)
    - Verify order: "First" before "Second" before "Third" (oldest first)
    - Toggle middle one ("Second") → verify it shows completed styling
    - Delete first one ("First") → verify it's gone
    - Verify remaining: "Second" (completed), "Third" (active) — in that order
- [x] Task 5: Empty input validation test (AC: #4)
  - [x] 5.1 Test "empty input does not create a todo":
    - Navigate to `/`
    - Focus input, press Enter (no text)
    - Verify no todo appears in list
    - Verify no network request was made to POST `/api/todos` (use route interception)
    - Type whitespace only "   " → press Enter
    - Verify still no todo created
- [x] Task 6: Persistence test (AC: #5)
  - [x] 6.1 Test "todos persist across page refresh":
    - Add a todo "Remember me" via UI
    - Verify it appears
    - Call `page.reload()`
    - Wait for todo list to load (not skeleton)
    - Verify "Remember me" still appears
- [x] Task 7: Error recovery test (AC: #6)
  - [x] 7.1 Create `e2e/tests/error-recovery.spec.ts`
  - [x] 7.2 Test "user can recover from API failure":
    - Use Playwright route interception: `page.route('**/api/todos', route => route.abort())` to simulate network failure
    - Navigate to `/`
    - Verify error state appears (look for error message text and retry button)
    - Remove the route intercept: `page.unroute('**/api/todos')`
    - Click the "Try again" button via `getByRole('button', { name: /try again/i })`
    - Verify todos load successfully (error state disappears)
- [x] Task 8: Keyboard flow test (AC: #7)
  - [x] 8.1 Create `e2e/tests/keyboard-navigation.spec.ts`
  - [x] 8.2 Test "user can perform all actions via keyboard":
    - Seed a todo via API helper (so we have something to interact with)
    - Navigate to `/`
    - Wait for todos to load
    - Press Tab → verify focus on input (`textbox` role is focused)
    - Type "Keyboard todo" → press Enter → verify todo is added
    - Press Tab → verify focus on first checkbox
    - Press Space → verify todo is toggled (completed)
    - Press Tab → verify focus on delete button
    - Press Enter → verify todo is deleted
    - Verify focus management after delete (moves to next item or input)
- [x] Task 9: Responsive viewport tests (AC: #8)
  - [x] 9.1 Create `e2e/tests/responsive.spec.ts`
  - [x] 9.2 Test "app works on mobile viewport (375px)":
    - Set viewport to `{ width: 375, height: 667 }` (iPhone SE)
    - Add a todo → verify it appears
    - Verify delete button is visible (always visible on mobile, no hover needed)
    - Toggle the todo → verify it works
    - Delete the todo → verify it's removed
  - [x] 9.3 Test "app works on desktop viewport (1024px)":
    - Set viewport to `{ width: 1024, height: 768 }`
    - Add a todo → verify it appears
    - Hover the todo card → verify delete button appears
    - Toggle → delete → verify the full flow works
- [x] Task 10: Remove placeholder smoke test (cleanup)
  - [x] 10.1 Delete or replace the existing `e2e/tests/smoke.spec.ts` (it tests for `<h1>bmad-todo-app</h1>` which won't exist after Stories 3-5)
  - [x] 10.2 If keeping a smoke test, update to verify the actual app loads (heading "Todo App", input exists)
- [x] Task 11: Validate (all ACs)
  - [x] 11.1 Run `npx playwright test` from `e2e/` against the running Docker Compose stack — all tests pass
  - [x] 11.2 Verify HTML report is generated in `e2e/playwright-report/`
  - [x] 11.3 Verify console output shows test results in list format
  - [x] 11.4 Verify each test is independent — run in random order if possible (`fullyParallel: true` in config)
  - [x] 11.5 Run `npx playwright test --reporter=list` — output is readable

## Dev Notes

### Architecture Patterns & Constraints

- **E2E tests in `e2e/` directory** — completely separate from unit/integration tests [Source: project-context.md, docs/architecture.md]
- **Named exports only** — no default exports [Source: project-context.md]
- **Test full user flows against the running app** (frontend + backend + database) [Source: project-context.md#E2E Playwright Rules]
- **Docker Compose must be running** before E2E tests execute — tests do NOT start the stack themselves
- **Use meaningful test descriptions** that describe user intent (e.g., "user can mark a todo as complete") [Source: project-context.md#E2E Rules]
- **No test should depend on another test's state** [Source: project-context.md#General Testing]
- **Minimum 5 passing Playwright tests** covering core user flows [Source: project-context.md#Success Criteria]
- **No `console.log`** in test code — use Playwright's built-in debugging tools
- **No `any` type** — use proper typing for Playwright APIs
- **kebab-case for file names** [Source: project-context.md#Code Quality]

### What This Story Actually Does

This is the **LAST story** in the sprint. By the time this runs, ALL other stories (1-1 through 4-3) are complete. The full app is functional:
- Backend: Fastify with CRUD endpoints at `/api/todos`, health at `/api/health`
- Frontend: React app with TodoInput, TodoList, TodoItem, EmptyState, ErrorState, TodoListSkeleton
- Docker Compose: 3 services (frontend on :5173, backend on :3000, db on :5432)
- Accessibility: Semantic HTML, ARIA labels, keyboard navigation, focus management
- Responsive: Mobile/desktop layouts working

**This story's unique contributions:**
1. **Replace the placeholder smoke test** with real E2E tests
2. **7 test scenarios** covering all critical user journeys
3. **Database cleanup helper** ensuring test isolation via the public API
4. **Accessible locator strategy** using Playwright's role-based selectors
5. **Responsive viewport tests** at mobile (375px) and desktop (1024px)
6. **Error simulation** using Playwright's route interception

### Existing E2E Infrastructure (Files Being Modified)

| File | Current State | Changes in This Story |
|------|--------------|----------------------|
| `e2e/playwright.config.ts` | Basic config: testDir, timeout, baseURL, reporters, headless | Add `fullyParallel: true`, verify `webServer` or document Docker requirement |
| `e2e/tests/smoke.spec.ts` | Tests `<h1>bmad-todo-app</h1>` — placeholder from Story 1-3 | Replace/delete — this heading no longer exists |
| `e2e/package.json` | `@playwright/test: ^1.59.1` only | May need no changes — Playwright is already installed |

### API Surface for E2E Tests

The E2E tests interact with the app through the browser AND use the API directly for setup/teardown:

| Method | Endpoint | Purpose in E2E |
|--------|----------|----------------|
| `GET` | `/api/todos` | Helper: fetch all todos for cleanup |
| `POST` | `/api/todos` | Helper: seed test data; App: user creates via UI |
| `PATCH` | `/api/todos/:id` | App: user toggles via UI |
| `DELETE` | `/api/todos/:id` | Helper: cleanup; App: user deletes via UI |
| `GET` | `/api/health` | Global setup: verify stack is reachable |

**API base URL in E2E**: `http://localhost:5173/api` — all API calls go through the nginx proxy (same origin as the frontend). This avoids CORS issues in test helpers.

**Response envelope**: Success returns `{ data: T }`, errors return `{ error: string }`.

### Playwright Locator Strategy

**CRITICAL: Use accessible selectors — NOT `data-testid`**

The app (after Stories 4-2, 4-3) has proper semantic HTML and ARIA labels:

| Element | Locator | Notes |
|---------|---------|-------|
| Todo input | `page.getByLabel('Add a new todo')` | sr-only `<label>` from Story 4-3 |
| Todo checkbox | `page.getByRole('checkbox', { name: /toggle: buy milk/i })` | `aria-label="Toggle: Buy milk"` from Story 4-3 |
| Delete button | `page.getByRole('button', { name: /delete: buy milk/i })` | `aria-label="Delete: Buy milk"` from Story 4-3 |
| Retry button | `page.getByRole('button', { name: /try again/i })` | Visible text "Try again" |
| Todo list | `page.getByRole('main', { name: /todo list/i })` | `<main aria-label="Todo list">` |
| Todo text | `page.getByText('Buy milk')` | Text content of todo item |
| Empty state | `page.getByText(/what do you need to do/i)` | Empty state message |
| Error message | `page.getByRole('alert')` | ErrorState has `role="alert"` |
| Heading | `page.getByRole('heading', { name: /todo app/i })` | App title |

**IMPORTANT**: The `aria-label` values include the todo text dynamically. Use regex patterns for case-insensitive matching: `/toggle: buy groceries/i`

### Database Cleanup Strategy

**Approach: API-based cleanup (NOT direct DB access)**

E2E tests should NOT connect directly to PostgreSQL. Instead, use the app's public API:

```typescript
// e2e/tests/helpers.ts
const API_URL = 'http://localhost:5173/api';

export async function resetDatabase(): Promise<void> {
  const response = await fetch(`${API_URL}/todos`);
  const { data: todos } = await response.json();
  
  for (const todo of todos) {
    await fetch(`${API_URL}/todos/${todo.id}`, { method: 'DELETE' });
  }
}

export async function seedTodo(text: string): Promise<{ id: string; text: string; completed: boolean; createdAt: string }> {
  const response = await fetch(`${API_URL}/todos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  const { data } = await response.json();
  return data;
}

export async function verifyStackHealth(): Promise<void> {
  const response = await fetch(`${API_URL}/health`);
  if (!response.ok) {
    throw new Error('Stack is not healthy — ensure Docker Compose is running');
  }
}
```

**WHY API-based, not direct DB:**
- Tests use the same interface as the user
- No need for `pg` dependency in `e2e/` package
- Validates the DELETE endpoint works correctly as a side effect
- If the API changes, tests naturally break (good — they should)

### Error Simulation with Route Interception

Playwright's `page.route()` can intercept network requests to simulate failures:

```typescript
// Block all /api/todos requests
await page.route('**/api/todos', (route) => route.abort('connectionrefused'));

// Navigate — app sees network failure
await page.goto('/');

// Verify error state
await expect(page.getByRole('alert')).toBeVisible();
await expect(page.getByRole('button', { name: /try again/i })).toBeVisible();

// Remove intercept to allow retry
await page.unroute('**/api/todos');

// Click retry
await page.getByRole('button', { name: /try again/i }).click();

// Verify recovery
await expect(page.getByRole('alert')).not.toBeVisible();
```

**IMPORTANT**: `page.unroute()` removes the intercept — subsequent requests go through normally. This simulates "network comes back" behavior.

### Responsive Test Approach

Playwright supports viewport configuration per test:

```typescript
test('works on mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/');
  // ... mobile-specific assertions
});

test('works on desktop viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto('/');
  // ... desktop-specific assertions
});
```

**Mobile-specific behavior to verify:**
- Delete button is always visible (no hover needed) — `opacity: 1` on mobile
- Touch targets are visually large enough (44px min)
- No horizontal scroll

**Desktop-specific behavior to verify:**
- Delete button hidden by default, appears on hover
- Card is centered with max-width 640px

### Detecting Strikethrough/Completed State

After toggling a todo as completed, the text gets `text-decoration: line-through` and `opacity: 0.5`. In E2E tests, verify via:

```typescript
// Option 1: Check the checkbox state
const checkbox = page.getByRole('checkbox', { name: /toggle: buy groceries/i });
await expect(checkbox).toBeChecked();

// Option 2: Check CSS class or computed style (less preferred)
const todoItem = page.locator('li').filter({ hasText: 'Buy groceries' });
await expect(todoItem).toHaveCSS('opacity', '0.5');
```

**PREFER Option 1**: Checking checkbox state is more accessible-testing aligned. The visual treatment (strikethrough, opacity) is a CSS concern — the semantic state is "checked".

### Keyboard Testing in Playwright

```typescript
// Tab navigation
await page.keyboard.press('Tab');
// Verify focus
await expect(page.getByRole('textbox')).toBeFocused();

// Type and submit
await page.keyboard.type('Keyboard todo');
await page.keyboard.press('Enter');

// Tab to checkbox
await page.keyboard.press('Tab');
await expect(page.getByRole('checkbox', { name: /toggle: keyboard todo/i })).toBeFocused();

// Toggle with Space
await page.keyboard.press('Space');
await expect(page.getByRole('checkbox', { name: /toggle: keyboard todo/i })).toBeChecked();

// Tab to delete
await page.keyboard.press('Tab');
await expect(page.getByRole('button', { name: /delete: keyboard todo/i })).toBeFocused();

// Delete with Enter
await page.keyboard.press('Enter');
await expect(page.getByText('Keyboard todo')).not.toBeVisible();
```

### Test File Structure

```
e2e/
├── package.json                          # @playwright/test only
├── playwright.config.ts                  # Updated config
├── playwright-report/                    # Generated HTML report
├── test-results/                         # Screenshots/traces on failure
└── tests/
    ├── helpers.ts                        # resetDatabase, seedTodo, verifyStackHealth
    ├── todo-crud.spec.ts                 # Happy path, multiple todos, empty input, persistence
    ├── error-recovery.spec.ts            # Error simulation and retry
    ├── keyboard-navigation.spec.ts       # Full keyboard flow
    └── responsive.spec.ts               # Mobile and desktop viewport tests
```

### Playwright Config Updates

```typescript
// e2e/playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  retries: 0,
  fullyParallel: true,
  use: {
    baseURL: 'http://localhost:5173',
    headless: true,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  reporter: [['html', { open: 'never' }], ['list']],
});
```

**Changes from current:**
- Add `fullyParallel: true` — tests run independently, order doesn't matter
- Update HTML reporter to `open: 'never'` — don't auto-open browser after test run (CI-friendly)
- Keep everything else the same (already well-configured from Story 1-3)

### What NOT to Do

- Do NOT start Docker Compose from within tests — assume it's already running
- Do NOT use `data-testid` selectors — use accessible role/label selectors
- Do NOT connect directly to PostgreSQL from E2E tests — use the public API for cleanup
- Do NOT add `pg` or any database library to `e2e/package.json`
- Do NOT use `page.waitForTimeout()` or `sleep()` — use Playwright's auto-waiting (`expect(...).toBeVisible()`)
- Do NOT hardcode UUIDs — generate fresh data each test
- Do NOT rely on test execution order — each test must be fully independent
- Do NOT test implementation details (CSS classes, React internals) — test user-visible behavior
- Do NOT add authentication or session setup — the app has no auth
- Do NOT create too many test files — keep related scenarios together (max 4-5 files)
- Do NOT use `page.$eval` or `page.evaluate` for assertions — use Playwright's built-in matchers
- Do NOT add `msw` or mock service worker in E2E tests — these test the REAL stack
- Do NOT modify any frontend or backend code — this story only creates E2E tests
- Do NOT use `expect(locator).toHaveAttribute('class', ...)` — brittle and implementation-dependent
- Do NOT install additional packages beyond what's in `e2e/package.json` (Playwright is sufficient)

### Previous Story Intelligence

**From Story 4-3 (immediately preceding):**
- `aria-label` format: checkbox uses "Toggle: {text}", delete uses "Delete: {text}"
- Input has `<label htmlFor="todo-input">Add a new todo</label>` (sr-only) — `getByLabel('Add a new todo')` works
- Todo list is `<ul>` with `<li>` items
- ErrorState has `role="alert"`
- TodoListSkeleton has `aria-busy="true"`, `role="status"`
- `<main aria-label="Todo list">` wraps the list

**From Story 4-2 (keyboard):**
- Enter + Space activate checkboxes (via `onKeyDown` handler for Enter)
- Enter + Space activate delete buttons (native `<button>` behavior)
- Focus management after delete: moves to next item's checkbox or input if last
- Tab order: input → checkbox → delete per item

**From Story 3-2 (TodoList structure):**
- Loading state: skeleton with 3 pulsing cards
- Error state: friendly message + "Try again" button
- Empty state: "What do you need to do?" message
- List renders in `created_at ASC` order (oldest first)

**From Story 3-3 (TodoInput):**
- Enter submits, input clears, auto-focuses
- Empty/whitespace input: no action, no API call
- On failure: input text preserved

**From Story 3-4 (Optimistic updates):**
- Toggle: checkbox click → immediate visual change → API → revert on failure
- Delete: click → item removed immediately → API → revert on failure

**From Story 1-3 (existing E2E setup):**
- `e2e/package.json` already has `@playwright/test: ^1.59.1`
- `playwright.config.ts` already has baseURL, timeout, headless, reporters
- `smoke.spec.ts` exists but tests old `<h1>bmad-todo-app</h1>` — must be replaced

### Running E2E Tests

**Prerequisites:**
```bash
# Start the full stack
docker compose up -d

# Wait for health checks to pass
docker compose ps  # All services should be "healthy"

# Run tests
cd e2e && npx playwright test
```

**Troubleshooting:**
- If tests fail with connection refused: ensure `docker compose up` is running and healthy
- If tests fail with stale data: the `beforeEach` cleanup should handle this — check `resetDatabase()` helper
- If responsive tests fail: ensure viewport size is set BEFORE navigation

### References

- [Source: docs/epics.md#Story 4.4] — Full acceptance criteria with test scenarios
- [Source: docs/prd.md#FR13-FR15] — CRUD on all devices, responsive, touch targets
- [Source: docs/prd.md#NFR2] — Initial load under 2 seconds
- [Source: docs/prd.md#NFR10] — WCAG 2.1 AA validated via automated audits
- [Source: docs/prd.md#NFR20] — Test suite runs in under 60s (E2E excluded)
- [Source: docs/architecture.md#Decision Impact Analysis] — E2E: Playwright against Docker Compose stack
- [Source: docs/architecture.md#API & Communication Patterns] — REST endpoints, response envelope
- [Source: docs/ux-design-specification.md#Responsive Strategy] — 640px breakpoint, mobile/desktop behaviors
- [Source: project-context.md#E2E Playwright Rules] — Test full user flows, separate directory, meaningful descriptions
- [Source: project-context.md#Success Criteria] — Minimum 5 passing Playwright tests
- [Source: docs/stories/4-3-semantic-html-screen-reader-support.md] — aria-label formats for locators
- [Source: docs/stories/4-2-keyboard-navigation-focus-management.md] — Keyboard behavior for keyboard flow test
- [Source: docs/stories/3-2-todo-list-empty-loading-error-states.md] — UI states: loading, empty, error
- [Source: docker-compose.yml] — Services: frontend:5173, backend:3000, db:5432
- [Source: frontend/nginx.conf] — `/api/` proxied to backend:3000

## Dev Agent Record

### Review Findings

- [x] [Review][Patch] Missing strikethrough/completed-state assertion after toggle [todo-crud.spec.ts:27] — AC2
- [x] [Review][Patch] No response.ok checks in resetDatabase/seedTodo [helpers.ts:20,28]
- [x] [Review][Patch] Empty input test doesn't verify no API call was made [todo-crud.spec.ts:78] — AC4
- [x] [Review][Patch] Error recovery doesn't verify data loads after retry [error-recovery.spec.ts:26] — AC6
- [x] [Review][Patch] page.locator('li') used instead of getByRole('listitem') [todo-crud.spec.ts, keyboard-navigation.spec.ts, responsive.spec.ts] — AC9
- [x] [Review][Patch] smoke.spec.ts doesn't call resetDatabase() [smoke.spec.ts:5] — AC10
- [x] [Review][Patch] verifyStackHealth doesn't catch network-level errors [helpers.ts:37]
- [x] [Review][Patch] Persistence test may reload before POST completes [todo-crud.spec.ts:97]
- [x] [Review][Patch] Multiple todos: rapid fill+Enter without waiting for each to render [todo-crud.spec.ts:44-50]
- [x] [Review][Patch] Keyboard test: no assertion on post-delete focus target [keyboard-navigation.spec.ts:37] — AC7
- [x] [Review][Patch] Desktop responsive: no assertion delete button hidden before hover [responsive.spec.ts:51]
- [x] [Review][Patch] Keyboard flow uses focus() instead of Tab to reach input [keyboard-navigation.spec.ts:18] — AC7
- [x] [Review][Defer] fullyParallel:true + workers:1 future foot-gun — deferred, spec-mandated config
- [x] [Review][Defer] No retry/timeout in helpers for slow stack startup — deferred, pre-existing assumption

### Agent Model Used
Claude Opus 4.6 (GitHub Copilot)

### Debug Log References

### Completion Notes List

### File List
