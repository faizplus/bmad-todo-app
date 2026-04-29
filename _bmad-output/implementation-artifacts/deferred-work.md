# Deferred Work

## Deferred from: code review of story 4-3-semantic-html-screen-reader-support (2026-04-30)

- `querySelectorAll('[aria-label^="Toggle: "]')` in TodoList.tsx couples focus management to aria-label text. A `data-` attribute or role-based selector would be more resilient to label format changes.
- Hardcoded `id="todo-input"` in TodoInput.tsx would cause duplicate DOM ids if the component is rendered more than once. Consider `useId()` for a unique id if reuse becomes likely.
- Accessibility.test.tsx renders TodoInput and TodoList as bare fragment siblings, not wrapped in the real App layout. A test that mirrors the production DOM structure would give stronger axe-core confidence.
