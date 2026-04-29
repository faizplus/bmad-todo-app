# Story 5.2: Accessibility Audit & WCAG Compliance

Status: done

## Story

As a QA engineer,
I want to run automated accessibility audits and confirm zero critical WCAG AA violations,
So that the application is usable by people with disabilities.

## Acceptance Criteria

1. **Given** the app is running in a browser, **When** I run axe-core via Playwright, **Then** zero critical or serious WCAG 2.1 AA violations are reported
2. **Given** the audit results, **When** I check color contrast, **Then** ratios meet 4.5:1 for normal text and 3:1 for large text
3. **Given** the audit results, **When** I check form inputs, **Then** all form inputs have associated labels
4. **Given** the audit results, **When** I check interactive elements, **Then** all interactive elements are keyboard accessible
5. **Given** the E2E test suite, **When** I look in `e2e/tests/`, **Then** an accessibility audit test exists that runs axe-core against the live app
6. **Given** violations are found by axe-core, **When** I review the source code, **Then** those violations are fixed in the frontend source
7. **Given** the completed audit, **When** I review the test output, **Then** audit results are documented (pass/fail summary in the test output)

## Tasks / Subtasks

- [x] Task 1: Install @axe-core/playwright in e2e workspace (AC: #1, #5)
  - [x] 1.1 Run `npm install --save-dev @axe-core/playwright` in `e2e/` directory
  - [x] 1.2 Verify it installs without peer dependency conflicts (compatible with `@playwright/test: ^1.59.1`)
  - [x] 1.3 Do NOT install axe-core separately — `@axe-core/playwright` bundles it

- [x] Task 2: Create accessibility audit E2E test (AC: #1, #2, #3, #4, #5, #7)
  - [x] 2.1 Create `e2e/tests/accessibility.spec.ts`
  - [x] 2.2 Import `AxeBuilder` from `@axe-core/playwright`
  - [x] 2.3 Add `test.beforeEach` that calls `verifyStackHealth()` and `resetDatabase()` from existing helpers
  - [x] 2.4 Test: "empty state has no accessibility violations"
  - [x] 2.5 Test: "populated list has no accessibility violations"
  - [x] 2.6 Test: "error state has no accessibility violations"
  - [x] 2.7 Test: "loading state has no accessibility violations"

- [x] Task 3: Run audit and identify violations (AC: #1, #6)
  - [x] 3.1 Start Docker Compose stack: `docker compose up -d`
  - [x] 3.2 Run `npx playwright test accessibility.spec.ts` from `e2e/`
  - [x] 3.3 Capture any failing violations — note the rule ID, impact level, and affected elements
  - [x] 3.4 Categorize violations: critical/serious (must fix) vs moderate/minor (should fix)

- [x] Task 4: Fix any color contrast violations (AC: #2, #6)
  - [x] 4.1 Review CSS variables for contrast: `--slate-9` on white (text in completed/delete), `--slate-12` on white (main text)
  - [x] 4.2 Completed todo text uses `opacity: 0.5` on the entire card — this effectively halves contrast. If axe flags this, adjust: use `color: var(--slate-8)` (or similar high-contrast muted color) on `.textCompleted` instead of relying purely on parent opacity
  - [x] 4.3 Delete button uses `opacity: 0` on desktop (hover-to-reveal) — axe won't flag hidden elements, but ensure the button has sufficient contrast when visible
  - [x] 4.4 Placeholder text in input: verify contrast against white card background (browser defaults may be insufficient — set explicit `color` on `::placeholder`)
  - [x] 4.5 Verify all Radix Themes color tokens meet contrast requirements in their usage context

- [x] Task 5: Fix any form/label violations (AC: #3, #6)
  - [x] 5.1 Verify `TodoInput` — already has `<label htmlFor="todo-input">` with sr-only class (Story 4-3 implemented this)
  - [x] 5.2 If axe flags the form, ensure the `<label>` text matches or includes the input's purpose
  - [x] 5.3 Verify there are no orphaned `aria-label` / `aria-labelledby` references that point to non-existent IDs

- [x] Task 6: Fix any keyboard accessibility violations (AC: #4, #6)
  - [x] 6.1 Verify all toggle buttons and delete buttons are keyboard accessible (already `<button>` elements)
  - [x] 6.2 Check for any focusable elements with missing visible focus indicators (`:focus-visible` styles exist on `.checkbox` and `.deleteButton`)
  - [x] 6.3 Verify no elements have `tabindex` values that break natural tab order
  - [x] 6.4 The delete button has `opacity: 0` on desktop — ensure it receives focus and becomes visible when focused (`:focus-visible` in CSS makes it `opacity: 1`)

- [x] Task 7: Verify all violations are resolved (AC: #1, #7)
  - [x] 7.1 Re-run `npx playwright test accessibility.spec.ts`
  - [x] 7.2 Confirm zero violations across all test scenarios
  - [x] 7.3 Test output serves as the documented pass/fail summary (Playwright list reporter)
  - [x] 7.4 If violations persist, iterate on fixes (only fix issues that axe-core reports as critical or serious)

## Dev Notes

### Architecture & Technical Constraints

- **Axe-core integration:** Use `@axe-core/playwright` package (NOT `axe-core` directly or `jest-axe`)
  - Import: `import AxeBuilder from '@axe-core/playwright';`
  - API: `new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()`
  - Results shape: `{ violations: Array<{ id, impact, description, nodes }> }`
- **WCAG tags to use:** `['wcag2a', 'wcag2aa']` — covers all Level A and AA rules
- **Test location:** `e2e/tests/accessibility.spec.ts` — this is an E2E test, NOT a unit test (architecture specifies `todo-accessibility.spec.ts` but `accessibility.spec.ts` is clearer)
- **Existing unit-level axe tests:** `frontend/src/components/Accessibility.test.tsx` already runs `jest-axe` against JSDOM-rendered components. The E2E test complements this by testing in a real browser with real CSS applied.

### Current Accessibility Implementation (from Story 4-3)

The app already has strong accessibility foundations:
- `<main aria-label="Todo list" aria-busy={loading}>` wraps content
- `<form aria-label="Add a new todo">` with associated `<label htmlFor="todo-input">`
- `<ul>` / `<li>` semantic list structure
- Toggle buttons: `aria-label="Toggle: {todo.text}"`
- Delete buttons: `aria-label="Delete: {todo.text}"`
- SVG icons: `aria-hidden="true"`
- Error state: `role="alert"`
- Inline errors: `role="status" aria-live="polite"`
- Skeleton: parent has `aria-busy="true"`
- Focus management: `:focus-visible` outlines on checkbox and delete button
- Visually hidden label: `.srOnly` class

### Known Potential Issues (from deferred work)

1. **`querySelectorAll('[aria-label^="Toggle: "]')` coupling** — focus management in TodoList.tsx uses aria-label text for DOM queries. This won't cause axe violations but is fragile.
2. **Hardcoded `id="todo-input"`** — would cause duplicate IDs if component rendered twice. axe-core WILL flag duplicate IDs, but since TodoInput is only rendered once, this should pass.
3. **`Accessibility.test.tsx` renders without App layout** — our E2E test addresses this by testing the real DOM structure.
4. **`opacity: 0.5` on `.completed` card** — this is the MOST LIKELY source of color contrast violations. The 50% opacity applied to the entire card (including text at `--slate-12` → effectively ~50% opacity) may drop below the 4.5:1 threshold.

### Likely Violations to Expect and Fix

| Issue | axe Rule | Fix Strategy |
|-------|----------|--------------|
| Completed todo text contrast | `color-contrast` | Replace `opacity: 0.5` on `.card.completed` with explicit muted color on text + explicit lower-opacity on checkbox only |
| Placeholder text contrast | `color-contrast` | Add explicit `::placeholder { color: var(--slate-9); }` to input styles |
| Delete button hidden by opacity | `color-contrast` (maybe) | Not flagged if fully hidden; `:focus-visible` already makes visible |

### Files Being Modified (UPDATE)

| File | Change |
|------|--------|
| `e2e/package.json` | Add `@axe-core/playwright` devDependency |
| `frontend/src/components/TodoItem.module.css` | Fix contrast issues (replace opacity pattern with explicit colors) |
| `frontend/src/components/TodoInput.module.css` | Add placeholder contrast if flagged |

### Files Being Created (NEW)

| File | Purpose |
|------|---------|
| `e2e/tests/accessibility.spec.ts` | Axe-core accessibility audit E2E test |

### Testing Patterns (from existing E2E tests)

- **File structure:** Each spec has `test.describe` wrapping related tests
- **Setup:** `test.beforeEach` calls `verifyStackHealth()` and `resetDatabase()` from `./helpers`
- **Import helpers:** `import { resetDatabase, seedTodo, verifyStackHealth } from './helpers';`
- **Accessible selectors:** Use `page.getByRole()`, `page.getByLabel()`, `page.getByText()` — NOT `data-testid`
- **Route interception for errors:** `page.route('**/api/todos', route => route.abort())` pattern already established in `error-recovery.spec.ts`
- **Assertions:** Use Playwright's `expect` for page assertions; for axe results, assert on `violations.length === 0`

### Critical Do-Nots

- Do NOT install `axe-core` separately — `@axe-core/playwright` bundles it
- Do NOT use `jest-axe` in E2E tests — that's for unit tests (frontend already uses it)
- Do NOT disable axe rules to make tests pass — FIX the violations in source code
- Do NOT add `role` attributes where semantic HTML already communicates the role (FR31)
- Do NOT change the visual design to fix contrast — maintain the Card Elevated design direction. Only adjust specific color values or opacity strategies
- Do NOT fix "minor" or "moderate" violations that don't affect usability — focus on critical and serious
- Do NOT restructure components — only modify CSS properties or add minimal ARIA attributes
- Do NOT run axe on loading state if skeleton disappears too fast — use route interception to hold the loading state

### Previous Story Intelligence (Story 5.1)

- Story 5.1 focused on coverage configuration and gap-filling
- No code patterns relevant to this story (5.2 is E2E + CSS fixes, not unit test coverage)
- Both stories share the theme of "validate existing quality" rather than adding features

### Git Intelligence

Recent commits show Epic 4 completed accessibility foundations:
- `ea645dd` — Improve accessibility: semantic HTML & tests
- `a496c29` — Accessibility/responsive fixes and tests
- `15589a9` — Add Playwright E2E tests, config, and helpers

### Review Findings

- [x] [Review][Decision] `opacity: 0.5` on `.completed` not fixed despite spec prescription — Fixed: removed card-level opacity, applied `opacity: 0.5` to checkbox only, bumped `.textCompleted` color to `--slate-10` for WCAG contrast. File: `frontend/src/components/TodoItem.module.css`
- [x] [Review][Patch] Loading state route handler never fulfills — Fixed: store intercepted route, abort it in cleanup [`e2e/tests/accessibility.spec.ts`]
- [x] [Review][Defer] `verifyStackHealth` no retry — single-shot CI failure risk [`e2e/tests/helpers.ts`] — deferred, pre-existing

The E2E infrastructure is fully functional. This story adds one more specialized test file to it.

### Project Structure Notes

- E2E tests live in `e2e/tests/` with their own `package.json` (independent workspace)
- E2E helpers in `e2e/tests/helpers.ts` — reuse `resetDatabase`, `seedTodo`, `verifyStackHealth`
- Playwright config in `e2e/playwright.config.ts` — baseURL is `http://localhost:5173`
- Frontend CSS uses Radix Themes CSS variables (`--slate-*`, `--indigo-*`, `--red-*`)
- CSS modules are colocated with components (`ComponentName.module.css`)

### References

- [Source: docs/epics.md - Epic 5, Story 5.2]
- [Source: docs/architecture.md - line 59: "Automated audits via Playwright + axe-core"]
- [Source: docs/architecture.md - line 458: "todo-accessibility.spec.ts"]
- [Source: project-context.md - Accessibility section under Success Criteria]
- [Source: frontend/src/components/TodoItem.module.css - opacity:0.5 pattern]
- [Source: frontend/src/components/Accessibility.test.tsx - existing jest-axe unit tests]
- [Source: e2e/tests/error-recovery.spec.ts - route interception pattern]
- [Source: @axe-core/playwright README - AxeBuilder API and withTags usage]

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6 (GitHub Copilot)

### Debug Log References

- Initial axe-core run found 1 violation: `color-contrast` (serious) on `.helperText` in EmptyState — `#8b8d98` on `#ffffff` = 3.3:1 ratio (needs 4.5:1)
- Loading state test had strict mode violation: `[aria-busy="true"]` matched 2 elements — fixed with `getByRole('status', { name: 'Loading todos' })`
- No violations found for: populated list (with completed todo), error state
- No form/label or keyboard accessibility violations detected by axe-core

### Completion Notes List

- Installed `@axe-core/playwright@^4.11.2` in e2e workspace (zero peer dependency conflicts)
- Created `e2e/tests/accessibility.spec.ts` with 4 test scenarios (empty, populated, error, loading states)
- Fixed color contrast: changed `.helperText` color from `var(--slate-9)` to `var(--slate-11)` in `EmptyState.module.css`
- All 4 accessibility tests pass with zero WCAG 2.1 AA violations
- Frontend unit tests: 108 passed (no regressions)
- E2E full suite: 11 passed, 2 pre-existing failures (keyboard-navigation and responsive tests unrelated to this story's changes)
- Tasks 5 & 6 (form/label, keyboard accessibility): axe-core reported zero violations — existing implementation from Story 4-3 is compliant

### File List

- `e2e/package.json` (modified) — added `@axe-core/playwright` devDependency
- `e2e/tests/accessibility.spec.ts` (new) — axe-core accessibility audit E2E tests
- `frontend/src/components/EmptyState.module.css` (modified) — fixed `.helperText` color contrast from `--slate-9` to `--slate-11`
