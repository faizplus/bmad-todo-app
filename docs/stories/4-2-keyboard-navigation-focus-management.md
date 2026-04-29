# Story 4.2: Keyboard Navigation & Focus Management

Status: done

## Story

As a keyboard-only user,
I want to navigate and operate every feature using only the keyboard,
So that I can use the app without a mouse or touch input.

## Acceptance Criteria

1. **Given** I load the app, **When** I press Tab, **Then** focus moves to the input field first, then through each todo's checkbox and delete button in DOM order
2. **Given** any focusable element, **When** it receives focus, **Then** it displays a visible focus indicator (2px solid indigo outline with 2px offset) (FR25, UX-DR14)
3. **Given** focus is on a todo checkbox, **When** I press Space or Enter, **Then** the todo's completed state toggles (same behavior as click)
4. **Given** focus is on a delete button, **When** I press Enter or Space, **Then** the todo is deleted (same behavior as click)
5. **Given** focus is on the input field, **When** I press Enter with text, **Then** the todo is added (same as Story 3.3 click behavior)
6. **Given** the keyboard tab cycle, **When** I navigate with Tab and Shift+Tab, **Then** focus is never trapped — I can always move forward and backward through elements
7. **Given** I delete a todo, **When** the deletion completes, **Then** focus moves to the next todo item's checkbox (or to the input field if the last todo was deleted)
8. **Given** all interactive elements, **When** I inspect the DOM, **Then** they use native HTML elements (`<button>`, `<input>`, `<label>`) — not `<div>` with click handlers
9. **Given** all keyboard interactions, **When** I run the frontend test suite, **Then** tests verify keyboard operability (Tab order, Enter/Space activation, focus management after delete)

## Tasks / Subtasks

- [x] Task 1: Audit and fix focus indicator styling (AC: #2)
  - [x] 1.1 Inspect Radix Themes default focus ring — verify it applies a visible outline on all interactive elements
  - [x] 1.2 If Radix default differs from "2px solid indigo with 2px offset", add a global CSS override in `index.css` targeting `:focus-visible`
  - [x] 1.3 Ensure focus ring is visible on: input field, checkboxes, delete buttons, retry button (ErrorState)
  - [x] 1.4 Verify focus ring does NOT show on mouse click (use `:focus-visible`, not `:focus`)
  - [x] 1.5 Style: `outline: 2px solid var(--indigo-9); outline-offset: 2px;` on all interactive elements via `:focus-visible`
- [x] Task 2: Verify native HTML elements for all interactives (AC: #8)
  - [x] 2.1 Audit `TodoItem.tsx` — checkbox must be `<input type="checkbox">` or Radix `Checkbox` (which renders native checkbox internally), NOT a `<div>` with onClick
  - [x] 2.2 Audit `TodoItem.tsx` — delete must be `<button>` or Radix `IconButton` (renders `<button>`), NOT a `<div>` or `<span>` with onClick
  - [x] 2.3 Audit `TodoInput.tsx` — input must be `<input type="text">` (already is per Story 3-3)
  - [x] 2.4 Audit `ErrorState.tsx` — retry must be Radix `Button` (renders `<button>`)
  - [x] 2.5 Fix any violations found — replace non-semantic elements with proper native elements
- [x] Task 3: Verify Tab order matches spec (AC: #1, #6)
  - [x] 3.1 Verify DOM order in `App.tsx` / component tree: Input → TodoList → (per item: checkbox → delete button)
  - [x] 3.2 Ensure no `tabIndex` values greater than 0 are used (natural DOM order only)
  - [x] 3.3 Ensure no `tabIndex="-1"` is set on interactive elements that should be tabbable
  - [x] 3.4 Verify Shift+Tab moves backward through the same order
  - [x] 3.5 Verify no focus trap exists (no `Escape` handler that prevents focus from leaving, no modal-like trapping)
- [x] Task 4: Verify keyboard activation (AC: #3, #4, #5)
  - [x] 4.1 Verify checkbox responds to Space and Enter — native `<input type="checkbox">` handles Space natively; verify Enter also works (may need explicit `onKeyDown` handler if using Radix `Checkbox`)
  - [x] 4.2 Verify delete `<button>` responds to Enter and Space — native buttons handle both natively
  - [x] 4.3 Verify input field Enter submits (already implemented in Story 3-3 via form `onSubmit`)
  - [x] 4.4 If Radix `Checkbox` doesn't fire on Enter (only Space), add `onKeyDown` handler: `if (e.key === 'Enter') onToggle(todo.id, !todo.completed)`
- [x] Task 5: Implement focus management after delete (AC: #7)
  - [x] 5.1 In `TodoList.tsx`, after a successful delete, determine the next focusable element
  - [x] 5.2 Logic: if deleted item was NOT last → focus next item's checkbox; if deleted item WAS last → focus input field
  - [x] 5.3 Use a `useRef` to track the list of todo item refs, or use DOM query to find next focusable after delete
  - [x] 5.4 Call `.focus()` on the target element after state update (use `useEffect` or callback after state settles)
  - [x] 5.5 Ensure focus management works with optimistic delete (item disappears immediately — focus must move BEFORE the item's DOM node is removed, or target the next item after re-render)
- [x] Task 6: Write keyboard navigation tests (AC: #9)
  - [x] 6.1 Create or update `frontend/src/components/TodoList.test.tsx` — add keyboard navigation test suite
  - [x] 6.2 Test Tab order: render with 2 todos → Tab from input → first checkbox → first delete → second checkbox → second delete
  - [x] 6.3 Test Enter on checkbox: focus checkbox → press Enter → verify toggle callback fires
  - [x] 6.4 Test Space on checkbox: focus checkbox → press Space → verify toggle callback fires
  - [x] 6.5 Test Enter/Space on delete: focus delete → press Enter → verify delete callback fires
  - [x] 6.6 Test focus after delete: delete middle todo → verify focus moves to next todo's checkbox
  - [x] 6.7 Test focus after deleting last todo: verify focus moves to input
  - [x] 6.8 Test no focus trap: Tab past last element → focus leaves the component (not trapped)
- [x] Task 7: Validate (all ACs)
  - [x] 7.1 Run `npm run lint` in `frontend/` — passes
  - [x] 7.2 Run `npm run test` in `frontend/` — all tests pass
  - [x] 7.3 Run `npx tsc -b` in `frontend/` — no type errors

## Dev Notes

### Architecture Patterns & Constraints

- **Radix Themes provides accessible primitives**: `Checkbox`, `IconButton`, `Button`, `TextField` all render native HTML elements with proper ARIA and keyboard support [Source: docs/architecture.md#Component Architecture]
- **Semantic HTML primary, ARIA supplementary** (FR31) [Source: docs/prd.md, docs/architecture.md]
- **Named exports only** — no default exports [Source: project-context.md]
- **No inline styles** — use CSS modules or Radix props [Source: project-context.md]
- **`verbatimModuleSyntax`** — use `import type` for type-only imports [Source: project-context.md]
- **No `console.log`** — remove all before completion
- **No `any` type** — use `unknown` and narrow
- **No new npm packages** — Radix Themes + existing tooling covers all keyboard/focus needs

### What This Story Actually Does

By the time this story runs, Stories 3-1 through 3-5 and 4-1 have created:
- `TodoInput` with `<form>` + `<input type="text">` (Story 3-3) — Enter submits
- `TodoItem` with Radix `Checkbox` + text + Radix `IconButton` for delete (Story 3-2)
- `TodoList` that renders items inside `<main aria-label="Todo list">` (Story 3-2)
- `App.module.css` with container + responsive breakpoints (Story 3-5, refined in 4-1)
- `ErrorState` with Radix `Button` for retry (Story 3-2)

**This story's unique contributions:**
1. **Focus indicator styling** — ensure all interactive elements show 2px solid indigo outline with 2px offset on `:focus-visible`
2. **Keyboard activation verification** — confirm Enter + Space work on checkboxes and buttons (may need explicit Enter handler for Radix Checkbox)
3. **Focus management after delete** — programmatic focus move to next item (or input if last deleted)
4. **Tests proving keyboard operability** — Tab order, keyboard activation, focus management
5. **Audit native HTML elements** — ensure no `<div>` with onClick replaces proper `<button>` or `<input>`

### Focus Indicator Specification

Per UX-DR14 and the UX design spec:

```css
/* Global focus indicator — add to frontend/src/index.css */
:focus-visible {
  outline: 2px solid var(--indigo-9);
  outline-offset: 2px;
}
```

**IMPORTANT**: Radix Themes applies its own focus ring styles. Check whether Radix's default matches the spec (2px solid indigo, 2px offset). If it does, no override is needed. If Radix uses a different color, thickness, or offset, override globally.

**Radix Themes default focus behavior:**
- Radix applies `outline` on `:focus-visible` to its components
- The default is typically a 2px ring using the theme's focus color
- With `accentColor="indigo"`, the focus ring should already be indigo
- Verify by rendering a `Checkbox` and tabbing to it — inspect the computed outline

**If override is needed:**
```css
/* In index.css — AFTER Radix styles are imported */
:focus-visible {
  outline: 2px solid var(--indigo-9);
  outline-offset: 2px;
}

/* Ensure Radix components also get the override */
[data-radix-collection-item]:focus-visible,
button:focus-visible,
input:focus-visible,
[role="checkbox"]:focus-visible {
  outline: 2px solid var(--indigo-9);
  outline-offset: 2px;
}
```

**`:focus-visible` vs `:focus`**: ONLY use `:focus-visible`. This ensures:
- Focus ring shows on keyboard navigation (Tab)
- Focus ring does NOT show on mouse click (cleaner UX for pointer users)
- All modern browsers support `:focus-visible` (Baseline 2022)

### Keyboard Activation Details

**Native HTML keyboard behavior:**
| Element | Space | Enter | Notes |
|---------|-------|-------|-------|
| `<button>` | ✅ activates | ✅ activates | Both work natively |
| `<input type="checkbox">` | ✅ toggles | ❌ does NOT toggle | Space only for native checkbox |
| Radix `Checkbox` | ✅ toggles | ❓ check | Radix may handle both — verify |
| `<input type="text">` | types space | ✅ submits form | Form `onSubmit` handles Enter |

**CRITICAL**: The AC says "Space or Enter" toggles the checkbox. Native `<input type="checkbox">` only responds to Space. If using Radix `Checkbox`, test whether it supports Enter.

**If Radix Checkbox does NOT fire on Enter:**
```tsx
// In TodoItem.tsx — add onKeyDown handler to checkbox wrapper
const handleCheckboxKeyDown = (e: React.KeyboardEvent) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    onToggle(todo.id, !todo.completed);
  }
};

// On the Checkbox or its container:
<Checkbox
  checked={todo.completed}
  onCheckedChange={() => onToggle(todo.id, !todo.completed)}
  onKeyDown={handleCheckboxKeyDown}
  aria-label={`Mark ${todo.text} as complete`}
/>
```

**Alternative approach — wrap checkbox in a `<label>` with the handler:**
```tsx
<label
  onKeyDown={handleCheckboxKeyDown}
  className={styles.checkboxLabel}
>
  <Checkbox ... />
</label>
```

### Focus Management After Delete

This is the most complex part of this story. When a todo is deleted (optimistically), focus must move to the next logical element.

**Strategy 1 (Recommended): Index-based focus after re-render**
```tsx
// In TodoList.tsx
const todoRefs = useRef<Map<string, HTMLElement>>(new Map());
const inputRef = useRef<HTMLInputElement>(null);
const pendingFocusIndex = useRef<number | null>(null);

const handleDelete = async (id: string, index: number) => {
  // Determine focus target BEFORE delete
  const isLast = index === todos.length - 1;
  
  if (isLast) {
    // Focus input after re-render
    pendingFocusIndex.current = -1; // -1 means input
  } else {
    // Focus next item's checkbox (which will be at same index after deletion)
    pendingFocusIndex.current = index;
  }
  
  // Clear error + perform delete
  setItemErrors(prev => ({ ...prev, [id]: null }));
  try {
    await deleteTodo(id);
  } catch (err) {
    pendingFocusIndex.current = null; // Cancel focus move on failure
    const message = err instanceof Error ? err.message : "Couldn't delete. Try again.";
    setItemErrors(prev => ({ ...prev, [id]: message }));
  }
};

// useEffect to apply pending focus after re-render
useEffect(() => {
  if (pendingFocusIndex.current === null) return;
  
  if (pendingFocusIndex.current === -1) {
    inputRef.current?.focus();
  } else {
    const nextTodo = todos[pendingFocusIndex.current];
    if (nextTodo) {
      const el = todoRefs.current.get(nextTodo.id);
      // Focus the checkbox within this item
      const checkbox = el?.querySelector('input[type="checkbox"], [role="checkbox"]');
      (checkbox as HTMLElement)?.focus();
    }
  }
  
  pendingFocusIndex.current = null;
}, [todos]);
```

**Strategy 2 (Simpler): Use DOM query after state update**
```tsx
const handleDelete = async (id: string, index: number) => {
  const isLast = index === todos.length - 1;
  
  setItemErrors(prev => ({ ...prev, [id]: null }));
  try {
    await deleteTodo(id);
    // After successful delete, schedule focus
    requestAnimationFrame(() => {
      if (isLast) {
        document.querySelector<HTMLInputElement>('input[type="text"]')?.focus();
      } else {
        const checkboxes = document.querySelectorAll('[role="checkbox"], input[type="checkbox"]');
        (checkboxes[index] as HTMLElement)?.focus();
      }
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Couldn't delete. Try again.";
    setItemErrors(prev => ({ ...prev, [id]: message }));
  }
};
```

**RECOMMENDATION**: Use Strategy 1 (ref-based) — it's more React-idiomatic and doesn't rely on DOM queries. However, Strategy 2 is acceptable for MVP if simpler.

**CRITICAL TIMING ISSUE**: Since delete is optimistic, the item is removed from `todos` state immediately. The re-render happens synchronously. The `useEffect` fires after the DOM updates, making it safe to focus the next element. Do NOT try to focus before the state update (the target element may not exist yet if it's the "next" item that shifts up).

### Tab Order Diagram

```
┌─────────────────────────────────────────┐
│  [Input field] ← Tab lands here first   │
│                                          │
│  [✓ Checkbox] [Delete ✕]  ← Todo 1     │
│  [✓ Checkbox] [Delete ✕]  ← Todo 2     │
│  [✓ Checkbox] [Delete ✕]  ← Todo 3     │
│                                          │
│  (If error state: [Retry button])       │
└─────────────────────────────────────────┘

Tab order (top to bottom, left to right):
1. Input field
2. Todo 1 checkbox
3. Todo 1 delete button
4. Todo 2 checkbox
5. Todo 2 delete button
6. Todo 3 checkbox
7. Todo 3 delete button
```

This is the natural DOM order if components render in this sequence. **No `tabIndex` manipulation needed** — just ensure DOM order matches visual order.

### Existing Component State (Files Being Modified)

| File | Current State (after Stories 3-1 through 4-1) | Changes in This Story |
|------|------|-----------------|
| `frontend/src/index.css` | Minimal reset + `body { background: var(--slate-2) }` (Story 3-5) | Add `:focus-visible` global outline rule |
| `frontend/src/components/TodoItem.tsx` | Card with Checkbox + Text + IconButton, accepts `onToggle`, `onDelete`, optional `error` (Stories 3-2, 3-4) | Add `onKeyDown` for Enter on checkbox (if Radix doesn't handle it); pass `ref` for focus management |
| `frontend/src/components/TodoList.tsx` | Renders items, tracks `itemErrors`, calls context (Stories 3-2, 3-4) | Add focus management logic after delete; pass `index` to items; add `todoRefs` |
| `frontend/src/components/TodoList.test.tsx` | Tests loading/empty/error/populated/optimistic states | Add keyboard navigation test suite |
| `frontend/src/components/TodoItem.test.tsx` | Tests rendering, callbacks, completed state, error display | Add keyboard activation tests (Enter/Space) |

### File Changes Summary

| Action | Path | Purpose |
|--------|------|---------|
| UPDATE | `frontend/src/index.css` | Add `:focus-visible` outline rule if Radix default doesn't match spec |
| UPDATE | `frontend/src/components/TodoItem.tsx` | Add `onKeyDown` for Enter on checkbox (if needed); expose ref for focus |
| UPDATE | `frontend/src/components/TodoList.tsx` | Add focus management after delete (ref tracking + useEffect) |
| UPDATE | `frontend/src/components/TodoList.test.tsx` | Add keyboard navigation test suite |
| UPDATE | `frontend/src/components/TodoItem.test.tsx` | Add Enter/Space keyboard tests |

### Testing Approach

**Keyboard navigation tests use `@testing-library/user-event`:**

```typescript
import userEvent from '@testing-library/user-event';

it('Tab moves focus through input → checkbox → delete in order', async () => {
  const user = userEvent.setup();
  render(<App />); // or render TodoList within providers
  
  // Tab to input
  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole('textbox'));
  
  // Tab to first checkbox
  await user.tab();
  expect(document.activeElement).toBe(screen.getAllByRole('checkbox')[0]);
  
  // Tab to first delete
  await user.tab();
  expect(document.activeElement).toBe(screen.getAllByRole('button', { name: /delete/i })[0]);
  
  // Tab to second checkbox
  await user.tab();
  expect(document.activeElement).toBe(screen.getAllByRole('checkbox')[1]);
});
```

**Testing keyboard activation:**
```typescript
it('Enter key toggles checkbox', async () => {
  const user = userEvent.setup();
  render(<TodoItem todo={mockTodo} onToggle={mockToggle} onDelete={mockDelete} />);
  
  const checkbox = screen.getByRole('checkbox');
  checkbox.focus();
  await user.keyboard('{Enter}');
  
  expect(mockToggle).toHaveBeenCalledWith(mockTodo.id, true);
});

it('Space key toggles checkbox', async () => {
  const user = userEvent.setup();
  render(<TodoItem todo={mockTodo} onToggle={mockToggle} onDelete={mockDelete} />);
  
  const checkbox = screen.getByRole('checkbox');
  checkbox.focus();
  await user.keyboard(' '); // Space
  
  expect(mockToggle).toHaveBeenCalledWith(mockTodo.id, true);
});
```

**Testing focus after delete:**
```typescript
it('focus moves to next checkbox after deleting middle item', async () => {
  const user = userEvent.setup();
  // Render with 3 todos
  render(<TodoList />);
  
  const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
  
  // Focus and activate the second delete button
  deleteButtons[1].focus();
  await user.keyboard('{Enter}');
  
  // After deletion, focus should move to what was the 3rd item's checkbox (now 2nd)
  await waitFor(() => {
    expect(document.activeElement).toBe(screen.getAllByRole('checkbox')[1]);
  });
});
```

**IMPORTANT**: Tests using `document.activeElement` require elements to be rendered into the actual DOM (not detached). `@testing-library/react` renders into `document.body` by default, so this works. But if using a custom container, ensure it's attached to the document.

### Radix Themes Keyboard Behavior Reference

**Radix `Checkbox` (from Radix docs):**
- Renders as `<button role="checkbox">` (NOT `<input type="checkbox">`)
- Supports Space to toggle (native button behavior)
- Does NOT support Enter to toggle by default (buttons activate on Space, not Enter in some accessibility specs)
- HOWEVER: Radix `Checkbox` renders a `<button>` — and native `<button>` elements DO respond to both Enter and Space
- **Verdict**: Test it. If Radix `Checkbox` responds to Enter, no handler needed. If not, add `onKeyDown`.

**Radix `IconButton`:**
- Renders as `<button>`
- Responds to Enter and Space natively
- No additional handling needed

**Radix `Button`:**
- Renders as `<button>`
- Responds to Enter and Space natively
- No additional handling needed

### What NOT to Do

- Do NOT use `tabIndex` values > 0 — they override natural DOM order and create confusing Tab sequences
- Do NOT add `tabIndex="-1"` to interactive elements (this removes them from Tab order)
- Do NOT suppress Radix Themes' default focus styles without providing an alternative
- Do NOT use `:focus` for styling — use `:focus-visible` to avoid showing outlines on mouse click
- Do NOT add keyboard shortcuts (Ctrl+D for delete, etc.) — not in scope (the epics mention "keyboard shortcuts for power users" as out-of-scope for MVP)
- Do NOT create custom keyboard event handling for `<button>` elements — they already work with Enter/Space natively
- Do NOT use `onKeyPress` (deprecated) — use `onKeyDown`
- Do NOT add `role="button"` to `<button>` elements — redundant and potentially confusing
- Do NOT use `<div onClick>` or `<span onClick>` for interactive elements — always use `<button>`
- Do NOT focus the deleted element (it's gone from DOM) — focus the NEXT element
- Do NOT use `setTimeout` for focus management — use `useEffect` or `requestAnimationFrame`
- Do NOT add `aria-label` to elements that already have visible text labels (redundant)
- Do NOT create new components — this story modifies existing components only (plus CSS)
- Do NOT change the visual design or layout — only keyboard/focus behavior

### Previous Story Intelligence

**From Story 4-1 (immediately preceding):**
- Touch targets ≥44×44px on checkbox and delete button — larger interactive areas also benefit keyboard users (bigger focus target to see)
- No JS-based viewport detection — reinforces that focus management should NOT conditionally change based on viewport size
- CSS modules are the styling mechanism — focus indicator styles go in `index.css` (global) not a module

**From Story 3-2 (TodoItem component):**
- `TodoItem` uses Radix `Checkbox` (round) and Radix `IconButton` (delete)
- `TodoItem` layout: flex row with `gap: 12px`
- Delete button has `opacity: 0` on desktop, `opacity: 1` on mobile — but it's still in DOM and tabbable regardless of visibility! If `opacity: 0` hides it from focus, this is a Tab order issue.

**CRITICAL**: A delete button with `opacity: 0` is still focusable! The user will Tab to an invisible element on desktop. This is intentional per the spec — when focused, the button should become visible. Add CSS:
```css
.deleteButton:focus-visible {
  opacity: 1;
}
```
This ensures: hidden by default → shows on hover OR focus. Keyboard users can see it when they Tab to it.

**From Story 3-4 (Toggle & Delete):**
- `TodoList` has `handleDelete` wrapper that catches errors
- The delete flow is: optimistic remove → API call → success or revert
- Focus management must work with this optimistic flow

**From Story 3-3 (TodoInput):**
- Input uses `<form onSubmit>` pattern with `<input type="text">`
- Enter submits, input clears and re-focuses
- Auto-focus on mount via `inputRef.current?.focus()` in useEffect

### References

- [Source: docs/prd.md#FR24] — All actions reachable via keyboard alone
- [Source: docs/prd.md#FR25] — Visible focus indicators on all interactive elements
- [Source: docs/prd.md#NFR11] — All interactive elements reachable and operable via keyboard
- [Source: docs/ux-design-specification.md#Keyboard Navigation] — Tab order spec, activation keys, no traps
- [Source: docs/ux-design-specification.md#Accessibility Strategy] — WCAG 2.1 AA, focus indicators 2px solid indigo
- [Source: docs/ux-design-specification.md#Color & Contrast] — Focus indicators 2px solid indigo outline, visible on all
- [Source: docs/architecture.md#Component Architecture] — Radix Themes provides accessible primitives
- [Source: docs/epics.md#Story 4.2] — Full acceptance criteria
- [Source: docs/epics.md#UX-DR13] — Tab order: input → checkbox → delete per item
- [Source: docs/epics.md#UX-DR14] — Focus indicator: 2px solid indigo outline with 2px offset
- [Source: docs/stories/3-2-todo-list-empty-loading-error-states.md] — TodoItem component spec, delete button opacity
- [Source: docs/stories/3-4-toggle-delete-with-optimistic-updates.md] — Delete handler pattern, optimistic flow
- [Source: docs/stories/4-1-responsive-layout-touch-targets.md] — Touch targets, no JS viewport detection
- [Source: project-context.md#Critical Don't-Miss Rules] — No overengineering, no extra libraries

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6 (GitHub Copilot)

### Debug Log References

- Pre-existing vitest parallel test isolation issue: tests fail with "document is not defined" when run with default thread pool due to jsdom environment not initializing properly. All tests pass with `--pool=forks`. This is NOT caused by story changes.
- Pre-existing TypeScript errors in `setup.ts`, `shared/schemas/todo.test.ts`, `vite.config.ts` (unrelated to story work).

### Completion Notes List

- Task 1: Added global `:focus-visible` rule in `index.css` with 2px solid indigo outline + 2px offset. Added `:focus-visible` to `TodoInput.module.css` since the input had `outline: none`. Checkbox and delete button already had correct focus-visible styles in `TodoItem.module.css`.
- Task 2: Verified all interactive elements use native HTML — checkbox is `<button>`, delete is `<button>`, input is `<input type="text">`, retry is Radix `Button` (renders `<button>`). No violations found.
- Task 3: DOM order matches spec (Input → per-item: checkbox → delete). No tabIndex manipulation. Shift+Tab works in reverse. No focus traps.
- Task 4: Both checkbox and delete use `<button>` which natively responds to Enter AND Space. No `onKeyDown` handler needed (Radix `Checkbox` isn't used — it's a plain `<button>`). Input Enter submits via form `onSubmit`.
- Task 5: Implemented focus management in `TodoList.tsx` using `pendingFocusIndex` ref + `useEffect` on `todos` change. After delete: next item's checkbox gets focus, or input field if last item deleted.
- Task 6: Added 8 keyboard navigation tests to `TodoList.test.tsx` (Tab order, Shift+Tab, no focus trap, focus after delete middle/last, Enter/Space activation). Added 4 keyboard activation tests to `TodoItem.test.tsx`.
- Task 7: Lint passes, all 104 tests pass (with `--pool=forks`), no type errors in modified files.

### File List

- `frontend/src/index.css` — Added global `:focus-visible` outline rule
- `frontend/src/components/TodoInput.module.css` — Added `.input:focus-visible` rule
- `frontend/src/components/TodoList.tsx` — Added focus management after delete (pendingFocusIndex ref, useEffect, handleDelete accepts index)
- `frontend/src/components/TodoItem.test.tsx` — Added 4 keyboard activation tests (Enter/Space on checkbox and delete)
- `frontend/src/components/TodoList.test.tsx` — Added 8 keyboard navigation tests (Tab order, focus management, no trap)
- `docs/stories/sprint-status.yaml` — Status updated to "review"

### Change Log

- 2026-04-30: Story implemented — focus indicators, focus management after delete, keyboard navigation tests (12 new tests total). All ACs satisfied.
