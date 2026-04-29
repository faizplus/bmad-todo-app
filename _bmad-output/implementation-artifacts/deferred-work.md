# Deferred Work

## Deferred from: code review of story 4-3-semantic-html-screen-reader-support (2026-04-30)

- `querySelectorAll('[aria-label^="Toggle: "]')` in TodoList.tsx couples focus management to aria-label text. A `data-` attribute or role-based selector would be more resilient to label format changes.
- Hardcoded `id="todo-input"` in TodoInput.tsx would cause duplicate DOM ids if the component is rendered more than once. Consider `useId()` for a unique id if reuse becomes likely.
- Accessibility.test.tsx renders TodoInput and TodoList as bare fragment siblings, not wrapped in the real App layout. A test that mirrors the production DOM structure would give stronger axe-core confidence.

## Deferred from: code review of story 4-4-playwright-e2e-test-suite (2026-04-30)

- `fullyParallel:true` + `workers:1` in playwright.config.ts — if workers is ever increased, all tests share the same database with no isolation mechanism. Consider adding a comment or `test.describe.configure({ mode: 'serial' })`.
- No retry/timeout in test helpers for slow stack startup — `verifyStackHealth()` fails immediately with no retry. If CI launches tests right after `docker compose up`, first attempt may fail before app is ready.

## Deferred from: code review of story 5-1-test-coverage-validation-reporting (2026-04-30)

- No enforced coverage thresholds in vitest configs. Neither backend nor frontend define `thresholds` to fail the build when coverage drops below 75%/60%. Would prevent regressions but not required by spec.

## Deferred from: code review of story 5-2-accessibility-audit-wcag-compliance (2026-04-30)

- `verifyStackHealth()` in e2e/tests/helpers.ts makes a single fetch with no retry or polling. In CI where Docker stack starts concurrently with the test runner, the first test can fail if backend hasn't finished booting. Pre-existing issue also noted in story 4-4 review.
