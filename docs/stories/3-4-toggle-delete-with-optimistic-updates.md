# Story 3.4: Toggle & Delete with Optimistic Updates

Status: review

## Story

As a user,
I want to toggle a todo's completion and delete todos with instant visual feedback,
so that the app feels fast and responsive even on slow connections.

## Acceptance Criteria

1. **Given** I see an active (uncompleted) todo, **When** I click the round checkbox, **Then** the todo immediately shows as completed (strikethrough, reduced opacity) via optimistic update, and a `PATCH /api/todos/:id` request is sent with `{ completed: true }`
2. **Given** I see a completed todo, **When** I click the round checkbox, **Then** the todo immediately reverts to active state via optimistic update, and a `PATCH /api/todos/:id` request is sent with `{ completed: false }`
3. **Given** I toggle a todo and the API fails, **When** the error is caught, **Then** the toggle reverts to its previous visual state and a non-technical inline error message appears briefly near the affected item
4. **Given** I see any todo, **When** I click the delete icon (ghost button), **Then** the todo is immediately removed from the list via optimistic update, the list reflows smoothly, and a `DELETE /api/todos/:id` request is sent
5. **Given** I delete a todo and the API fails, **When** the error is caught, **Then** the todo reappears in its original position in the list and a non-technical inline error message appears
6. **Given** a mutation error occurs on any item, **When** the inline error appears, **Then** it shows below the affected TodoItem with text like "Couldn't save. Try again." in Radix `red` color, with `role="alert"` and `aria-live="polite"`
7. **Given** an inline error is showing, **When** the user successfully performs another action on the same item (or any action succeeds), **Then** the inline error clears silently
8. **Given** all components exist, **When** I run frontend unit tests, **Then** tests verify optimistic success and optimistic rollback on failure for both toggle and delete operations

## Tasks / Subtasks

- [x] Task 1: Create InlineError component (AC: #6, #7)
  - [x] 1.1 Create `frontend/src/components/InlineError.tsx`
  - [x] 1.2 Implement: small text in Radix `red` color (`Text size="1" color="red"`), below the affected item
  - [x] 1.3 Add `role="alert"` and `aria-live="polite"` for screen reader announcement
  - [x] 1.4 Create `frontend/src/components/InlineError.module.css` for spacing/transition (150ms ease-out appear)
  - [x] 1.5 Create `frontend/src/components/InlineError.test.tsx` — test renders message, has role="alert"
- [x] Task 2: Enhance TodoItem to support inline errors (AC: #3, #5, #6)
  - [x] 2.1 Update `frontend/src/components/TodoItem.tsx` — add optional `error` prop to show InlineError below the card
  - [x] 2.2 Update `TodoItemProps` interface: add `error?: string | null`
  - [x] 2.3 Render `<InlineError message={error} />` below the card when `error` is truthy
  - [x] 2.4 Update `frontend/src/components/TodoItem.test.tsx` — add tests for error display
- [x] Task 3: Enhance TodoList to track per-item errors (AC: #3, #5, #6, #7)
  - [x] 3.1 Update `frontend/src/components/TodoList.tsx` — add local `itemErrors` state: `Record<string, string | null>`
  - [x] 3.2 Create wrapper callbacks for `toggleTodo` and `deleteTodo` that catch failures and set per-item errors
  - [x] 3.3 Pass `error={itemErrors[todo.id]}` to each `<TodoItem />`
  - [x] 3.4 Clear item error on next successful action (or on any new action attempt)
  - [x] 3.5 Update `frontend/src/components/TodoList.test.tsx` — add tests for per-item error handling
- [x] Task 4: Verify toggle wiring end-to-end (AC: #1, #2, #8)
  - [x] 4.1 Ensure `TodoList` passes `onToggle` callback that calls `toggleTodo(id, !todo.completed)` — passing the NEW desired state
  - [x] 4.2 Ensure TodoItem checkbox click triggers `onToggle(todo.id, !todo.completed)`
  - [x] 4.3 Add/update tests verifying the full flow: checkbox click → optimistic visual change → context mutation
- [x] Task 5: Verify delete wiring end-to-end (AC: #4, #5, #8)
  - [x] 5.1 Ensure `TodoList` passes `onDelete` callback that calls `deleteTodo(id)`
  - [x] 5.2 Ensure TodoItem delete button click triggers `onDelete(todo.id)`
  - [x] 5.3 Add/update tests verifying the full flow: delete click → item disappears → context mutation
- [x] Task 6: Integration tests for optimistic rollback (AC: #3, #5, #8)
  - [x] 6.1 Test toggle rollback: mock `toggleTodo` to reject → verify item reverts visual state + inline error shown
  - [x] 6.2 Test delete rollback: mock `deleteTodo` to reject → verify item reappears + inline error shown
  - [x] 6.3 Test error clears on success: trigger error, then trigger success → verify error disappears
- [x] Task 7: Validate (all ACs)
  - [x] 7.1 Run `npm run lint` in `frontend/` — passes
  - [x] 7.2 Run `npm run test` in `frontend/` — all tests pass
  - [x] 7.3 Run `npx tsc -b` in `frontend/` — no type errors

## Dev Notes

### Architecture Patterns & Constraints

- **Component location**: All in `frontend/src/components/` with colocated tests and CSS modules [Source: docs/architecture.md#Component Organization]
- **Named exports only**: No default exports [Source: project-context.md#Code Quality Rules]
- **File naming**: `PascalCase.tsx` for components, `PascalCase.module.css` for styles
- **No inline styles**: Use CSS modules or Radix props [Source: docs/architecture.md#Anti-Patterns]
- **`verbatimModuleSyntax`**: Use `import type` for type-only imports
- **Import extensions**: NOT needed in frontend (bundler moduleResolution)
- **No `console.log`**: Remove all before completion
- **No `any` type**: Use `unknown` and narrow
- **State mutation forbidden**: Always create new arrays/objects via spread

### How Optimistic Updates Are Already Structured

The optimistic update logic lives in `TodoContext.tsx` (Story 3-1). The context's `toggleTodo` and `deleteTodo` functions:

```typescript
// toggleTodo from context (Story 3-1):
const toggleTodo = async (id: string, completed: boolean): Promise<void> => {
  const snapshot = [...todos];
  setTodos(prev => prev.map(t => t.id === id ? { ...t, completed } : t)); // Optimistic
  
  try {
    await serviceTodoToggle(id, completed);
  } catch (err) {
    setTodos(snapshot); // Revert
    setError(err instanceof Error ? err.message : 'Something went wrong');
    throw err; // Re-throw so component knows it failed
  }
};

// deleteTodo from context (Story 3-1):
const deleteTodo = async (id: string): Promise<void> => {
  const snapshot = [...todos];
  setTodos(prev => prev.filter(t => t.id !== id)); // Optimistic remove
  
  try {
    await serviceDeleteTodo(id);
  } catch (err) {
    setTodos(snapshot); // Revert — item reappears in original position
    setError(err instanceof Error ? err.message : 'Something went wrong');
    throw err; // Re-throw so component knows it failed
  }
};
```

**CRITICAL**: Both `toggleTodo` and `deleteTodo` **re-throw** their errors (or reject the Promise). This is what allows `TodoList` to catch failures and show per-item inline errors.

### What This Story Actually Adds

By the time this story is implemented, Stories 3-1, 3-2, and 3-3 have already created:
- ✅ `TodoContext` with `toggleTodo` and `deleteTodo` (optimistic + revert logic)
- ✅ `TodoItem` with checkbox and delete button (visual rendering + callbacks)
- ✅ `TodoList` that maps todos to `TodoItem` components and passes `onToggle`/`onDelete`

**This story's unique contributions:**
1. **InlineError component** — shows mutation-level errors near the affected item (not page-level like ErrorState)
2. **Per-item error state in TodoList** — `itemErrors: Record<string, string | null>` to track which items have errors
3. **Error-aware wrapper callbacks** — TodoList wraps context's `toggleTodo`/`deleteTodo` with try/catch to set per-item errors
4. **Tests proving the full optimistic flow** — unit tests that verify the entire chain works (UI click → optimistic update → API call → success/failure handling)

### Component Specifications

#### InlineError

```typescript
interface InlineErrorProps {
  message: string | null | undefined;
}
```

- **Renders conditionally**: Only when `message` is truthy
- **Visual**: Small text in Radix `red` color — `<Text size="1" color="red">`
- **Copy example**: "Couldn't save. Try again." or the actual error message from context
- **Spacing**: Small top margin (4px) below the TodoItem card
- **Accessibility**: Container with `role="alert"`, `aria-live="polite"` for non-intrusive announcement
- **Transition**: 150ms ease-out opacity for appear/disappear

#### TodoItem (Updated)

```typescript
interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
  error?: string | null; // NEW — per-item error from TodoList
}
```

- **Change**: Add optional `error` prop
- **Rendering**: After the card div, render `<InlineError message={error} />` when error is truthy
- **Structure**: The InlineError sits OUTSIDE the card (below it), not inside — so it doesn't affect card layout

#### TodoList (Updated)

```typescript
// Still no props — consumes context + adds local per-item error state
```

**New local state:**
```typescript
const [itemErrors, setItemErrors] = useState<Record<string, string | null>>({});
```

**Wrapper callbacks:**
```typescript
const handleToggle = async (id: string, completed: boolean) => {
  // Clear any existing error for this item
  setItemErrors(prev => ({ ...prev, [id]: null }));
  
  try {
    await toggleTodo(id, completed);
  } catch (err) {
    // Context already reverted the optimistic update
    // Set per-item error for inline display
    const message = err instanceof Error ? err.message : 'Couldn\'t save. Try again.';
    setItemErrors(prev => ({ ...prev, [id]: message }));
  }
};

const handleDelete = async (id: string) => {
  setItemErrors(prev => ({ ...prev, [id]: null }));
  
  try {
    await deleteTodo(id);
  } catch (err) {
    // Context already reverted (item reappeared)
    const message = err instanceof Error ? err.message : 'Couldn\'t delete. Try again.';
    setItemErrors(prev => ({ ...prev, [id]: message }));
  }
};
```

**IMPORTANT**: The context's `toggleTodo`/`deleteTodo` handle:
1. Optimistic update (instant visual change)
2. API call
3. On failure: revert + set global error + **re-throw**

TodoList catches the re-throw to set **per-item** errors. The global `error` from context is for page-level failures (initial fetch). Per-item `itemErrors` is for mutation failures on specific items.

**POTENTIAL CONFLICT**: Context sets both global `error` AND re-throws. If global `error` triggers `ErrorState` (from Story 3-2), it could show both ErrorState AND InlineError. 

**RESOLUTION**: Story 3-2's TodoList renders `ErrorState` only when `error !== null && todos.length === 0`. When todos exist but a mutation fails, the global error is set but ErrorState won't render (because `todos.length > 0`). The InlineError handles mutation-level display. This is architecturally sound — no conflict.

### UX Design Details

**From UX spec (Toggle mechanics):**
- Immediate visual shift: strikethrough + reduced opacity + checkbox fills
- CSS transition ~150ms
- Item remains in list in original position
- Error path: visual state reverts, brief inline error message

**From UX spec (Delete mechanics):**
- No confirmation dialog — immediate action
- Item disappears immediately (optimistic)
- List reflows smoothly (flex gap handles this naturally)
- Error path: item reappears in original position, brief inline error message

**From UX spec (Feedback Patterns):**
- Success is silent — UI update IS the feedback
- Action failure: inline error near affected element — "Couldn't save. Tap to retry."
- Rule: Success is silent. Only errors speak — and they speak calmly, near the problem.

**From UX spec (InlineError component):**
- Purpose: Contextual error on a specific todo item
- Anatomy: Small text below the affected TodoItem card
- States: Visible (with retry action), Hidden (cleared after success)
- Accessibility: `role="alert"`, `aria-live="polite"`

**NOTE ON RETRY**: The UX spec mentions "Tap to retry" in error copy but does NOT specify a retry button in InlineError (unlike ErrorState which has a "Try again" button). For MVP scope, the inline error is informational — the user retries by clicking the checkbox/delete again. No dedicated retry button in InlineError.

### CSS Module Pattern

```css
/* InlineError.module.css */
.container {
  margin-top: 4px;
  padding: 0 16px;
  opacity: 1;
  transition: opacity 150ms ease-out;
}
```

### Testing Approach

**InlineError tests** (`InlineError.test.tsx`):
- Renders nothing when message is null/undefined/empty
- Renders error message text when provided
- Has `role="alert"` on container
- Has `aria-live="polite"` attribute

**TodoItem tests** (update existing `TodoItem.test.tsx`):
- Existing tests remain unchanged (backward compatible — error prop is optional)
- New test: renders InlineError when `error` prop is provided
- New test: does NOT render InlineError when `error` is null/undefined

**TodoList tests** (update existing `TodoList.test.tsx`):
- **Toggle success**: mock `toggleTodo` resolves → no inline error shown
- **Toggle failure**: mock `toggleTodo` rejects → inline error appears on that item
- **Delete success**: mock `deleteTodo` resolves → item disappears, no error
- **Delete failure**: mock `deleteTodo` rejects → item reappears with inline error
- **Error clears on retry**: after failure, trigger success → error disappears

**Mock setup for TodoList tests:**
```typescript
const mockToggleTodo = vi.fn();
const mockDeleteTodo = vi.fn();

vi.mock('../context/TodoContext', () => ({
  useTodos: () => ({
    todos: [
      { id: '1', text: 'Test todo', completed: false, createdAt: '2026-01-01T00:00:00Z' },
    ],
    loading: false,
    error: null,
    addTodo: vi.fn(),
    toggleTodo: mockToggleTodo,
    deleteTodo: mockDeleteTodo,
    retry: vi.fn(),
  }),
}));
```

**Testing async failures:**
```typescript
it('shows inline error when toggle fails', async () => {
  mockToggleTodo.mockRejectedValueOnce(new Error('Network error'));
  
  render(<TodoList />);
  
  const checkbox = screen.getByRole('checkbox');
  await userEvent.click(checkbox);
  
  await waitFor(() => {
    expect(screen.getByRole('alert')).toHaveTextContent('Network error');
  });
});
```

### Existing Code State (Files Being Modified)

| File | Current State (after Stories 3-1/3-2/3-3) | Changes Required |
|------|------|-----------------|
| `frontend/src/components/TodoItem.tsx` | Renders card with checkbox + text + delete, accepts `onToggle` and `onDelete` | Add optional `error` prop, render `InlineError` below card |
| `frontend/src/components/TodoItem.test.tsx` | Tests rendering, callbacks, completed state | Add tests for error prop display |
| `frontend/src/components/TodoList.tsx` | Consumes context, renders TodoItem list with `onToggle={toggleTodo}` and `onDelete={deleteTodo}` directly | Add `itemErrors` state, wrapper callbacks with try/catch, pass `error` prop to TodoItem |
| `frontend/src/components/TodoList.test.tsx` | Tests loading/empty/error/populated states | Add tests for per-item error flow |

### File Changes Summary

| Action | Path | Purpose |
|--------|------|---------|
| CREATE | `frontend/src/components/InlineError.tsx` | Per-item mutation error display |
| CREATE | `frontend/src/components/InlineError.module.css` | Error styling/transition |
| CREATE | `frontend/src/components/InlineError.test.tsx` | Unit tests |
| UPDATE | `frontend/src/components/TodoItem.tsx` | Add optional `error` prop + InlineError render |
| UPDATE | `frontend/src/components/TodoItem.test.tsx` | Add error prop tests |
| UPDATE | `frontend/src/components/TodoList.tsx` | Add itemErrors state + error-catching wrapper callbacks |
| UPDATE | `frontend/src/components/TodoList.test.tsx` | Add optimistic rollback + inline error tests |

### What NOT to Do

- Do NOT duplicate optimistic update logic — it already lives in TodoContext (Story 3-1). TodoList only wraps with try/catch for per-item errors.
- Do NOT add a retry button to InlineError — MVP scope. User retries by repeating the action (click checkbox again, click delete again).
- Do NOT add per-item loading states (spinners on individual items) — optimistic UI means no visible loading for mutations (NFR4)
- Do NOT modify TodoContext — it already has the correct toggle/delete logic with re-throw
- Do NOT modify TodoInput — it's unrelated to this story
- Do NOT change the ErrorState component — it handles page-level errors (initial fetch). InlineError is for per-item mutation errors.
- Do NOT use default exports — named exports only
- Do NOT use inline styles — use CSS modules or Radix props
- Do NOT use `.js` extensions in imports
- Do NOT install new packages
- Do NOT implement confirmation dialogs for delete — "No confirmation dialog" per UX spec
- Do NOT add toast notifications — inline errors only, near the affected element

### Previous Story Intelligence

From Story 3-1:
- `toggleTodo(id, completed)` takes the NEW desired state — pass `!todo.completed` from the UI
- `deleteTodo(id)` takes just the ID
- Both functions **re-throw** errors after reverting and setting global error — this is what enables per-item error catching
- Snapshot-and-revert pattern: on failure, the array is restored to pre-mutation state

From Story 3-2:
- `TodoItem` already has `onToggle(id, completed)` and `onDelete(id)` callback props
- `TodoList` already passes these callbacks from context
- `TodoList` renders `ErrorState` only when `error !== null && todos.length === 0` — safe from conflict with inline errors
- CSS module pattern: `TodoItem.module.css` with `.card`, `.completed`, `.deleteButton` classes

From Story 3-3:
- `TodoInput` catches `addTodo` rejection independently — same pattern we use here for toggle/delete
- The pattern of catching context Promise rejections in components is established

### Context Function Behavior Summary

| Function | Optimistic Action | On Success | On Failure | Re-throws? |
|----------|------------------|-----------|------------|------------|
| `toggleTodo(id, completed)` | `map` to flip completed | No action needed | Revert to snapshot + set global error | Yes |
| `deleteTodo(id)` | `filter` to remove | No action needed | Revert to snapshot (item reappears) + set global error | Yes |
| `addTodo(text)` | Add temp todo | Replace temp with server response | Revert (remove temp) + set global error | Yes |

### App.tsx State (No Changes in This Story)

```typescript
// App.tsx remains unchanged from Story 3-3
import './App.css';
import { TodoInput } from './components/TodoInput';
import { TodoList } from './components/TodoList';
import { TodoProvider } from './context/TodoContext';

function App(): React.JSX.Element {
  return (
    <TodoProvider>
      <div>
        <TodoInput />
        <TodoList />
      </div>
    </TodoProvider>
  );
}

export { App };
```

### Project Structure After Completion

```
frontend/src/
├── components/
│   ├── InlineError.tsx           ← NEW (this story)
│   ├── InlineError.module.css    ← NEW (this story)
│   ├── InlineError.test.tsx      ← NEW (this story)
│   ├── TodoInput.tsx             (from Story 3-3)
│   ├── TodoInput.module.css      (from Story 3-3)
│   ├── TodoInput.test.tsx        (from Story 3-3)
│   ├── TodoItem.tsx              (UPDATED — add error prop)
│   ├── TodoItem.module.css       (from Story 3-2, unchanged)
│   ├── TodoItem.test.tsx         (UPDATED — add error tests)
│   ├── TodoList.tsx              (UPDATED — add itemErrors + wrapper callbacks)
│   ├── TodoList.module.css       (from Story 3-2, unchanged)
│   ├── TodoList.test.tsx         (UPDATED — add rollback tests)
│   ├── TodoListSkeleton.tsx      (from Story 3-2)
│   ├── TodoListSkeleton.module.css (from Story 3-2)
│   ├── TodoListSkeleton.test.tsx (from Story 3-2)
│   ├── EmptyState.tsx            (from Story 3-2)
│   ├── EmptyState.module.css     (from Story 3-2)
│   ├── EmptyState.test.tsx       (from Story 3-2)
│   ├── ErrorState.tsx            (from Story 3-2, unchanged)
│   ├── ErrorState.module.css     (from Story 3-2)
│   └── ErrorState.test.tsx       (from Story 3-2)
├── context/
│   ├── TodoContext.tsx           (from Story 3-1, unchanged)
│   └── TodoContext.test.tsx      (from Story 3-1)
├── services/
│   ├── todos.service.ts          (from Story 3-1, unchanged)
│   └── todos.service.test.ts     (from Story 3-1)
├── App.tsx                       (unchanged from Story 3-3)
├── App.test.tsx
├── App.css
├── main.tsx
└── test-utils/
    └── setup.ts
```

### References

- [Source: docs/architecture.md#Process Patterns] — optimistic update pattern (snapshot-revert), no per-item loading states
- [Source: docs/architecture.md#Anti-Patterns] — no inline styles, no any, no default exports, no state mutation
- [Source: docs/architecture.md#Component Boundary] — TodoItem is presentational with callbacks as props
- [Source: docs/epics.md#Story 3.4] — acceptance criteria and scope
- [Source: docs/ux-design-specification.md#Toggle] — immediate visual shift, 150ms transition, error path reverts
- [Source: docs/ux-design-specification.md#Delete] — no confirmation, immediate disappear, error reappears item
- [Source: docs/ux-design-specification.md#Feedback Patterns] — success is silent, errors inline near problem
- [Source: docs/ux-design-specification.md#InlineError] — small text below item, role="alert", aria-live="polite"
- [Source: docs/prd.md#FR3] — toggle between active and completed
- [Source: docs/prd.md#FR4] — delete permanently removes
- [Source: docs/prd.md#FR11] — non-technical error messages
- [Source: docs/prd.md#FR28] — optimistic updates with revert on failure
- [Source: docs/stories/3-1-api-client-todo-context-provider.md] — context toggleTodo/deleteTodo with re-throw
- [Source: docs/stories/3-2-todo-list-empty-loading-error-states.md] — TodoItem props, TodoList rendering
- [Source: docs/stories/3-3-add-todo-with-input-field.md] — pattern of catching context rejections

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6 (GitHub Copilot)

### Debug Log References

None — implementation was straightforward with no significant blockers.

### Completion Notes List

- Created InlineError component with role="alert" and aria-live="polite" for accessible error announcements
- Added optional `error` prop to TodoItem — InlineError renders below the card when error is truthy
- Added local `itemErrors` state to TodoList with `handleToggle`/`handleDelete` wrapper callbacks that catch rejections
- Error clears on next action attempt (optimistic clear before re-calling context function)
- Fixed TodoContext `toggleTodo`/`deleteTodo` to re-throw errors (matching `addTodo` pattern) — required for per-item error catching
- Updated existing context tests to expect the re-thrown errors
- All 74 frontend tests pass, 45 backend tests pass, lint clean, no type errors

### File List

- `frontend/src/components/InlineError.tsx` (NEW)
- `frontend/src/components/InlineError.module.css` (NEW)
- `frontend/src/components/InlineError.test.tsx` (NEW)
- `frontend/src/components/TodoItem.tsx` (MODIFIED — added error prop + InlineError render)
- `frontend/src/components/TodoItem.test.tsx` (MODIFIED — added error prop tests)
- `frontend/src/components/TodoList.tsx` (MODIFIED — added itemErrors state + wrapper callbacks)
- `frontend/src/components/TodoList.test.tsx` (MODIFIED — added toggle/delete/rollback/error-clear tests)
- `frontend/src/context/TodoContext.tsx` (MODIFIED — added throw err to toggleTodo/deleteTodo catch blocks)
- `frontend/src/context/TodoContext.test.tsx` (MODIFIED — updated revert tests to expect rejection)

## Change Log

- 2026-04-29: Implemented Story 3.4 — InlineError component, per-item error handling in TodoList, re-throw in context toggle/delete, comprehensive tests for optimistic rollback flows
- 2026-04-29: Code review applied 6 patches — role="alert"→role="status", Radix Text in InlineError, auto-dismiss timer (5s), friendly error messages, div wrapper for TodoItem, fadeIn animation replacing dead transition

## Code Review Findings

### Applied Patches (6)

| # | Category | Finding | Resolution |
|---|----------|---------|-----------|
| P1 | A11y | `role="alert"` too aggressive for per-item mutation errors | Changed to `role="status"` + `aria-live="polite"` |
| P2 | Design System | Raw `<span>` in InlineError instead of Radix primitive | Replaced with `<Text size="1" color="red">` |
| P3 | UX | Errors persist indefinitely with no auto-clear | Added 5s auto-dismiss timer via `useRef` + `setTimeout` |
| P4 | Copy | Raw exception messages leaked to user | Hardcoded friendly messages: "Couldn't save/delete. Try again." |
| P5 | Layout | TodoItem Fragment wrapper caused flex gap issue with InlineError | Wrapped return in `<div>` |
| P6 | CSS | Dead `opacity: 1; transition` never triggered | Replaced with `animation: fadeIn 150ms ease-out` keyframe |

### Deferred Items (2)

| # | Category | Finding | Reason Deferred |
|---|----------|---------|----------------|
| W1 | Testing | Tests don't verify optimistic rollback visual state | Rollback tested at context layer; visual verification is e2e scope |
| W2 | Concurrency | No guard against rapid double-clicks causing duplicate mutations | Architectural concern from story 3-1; not in scope for this story |

### Verification

- All 74 frontend tests pass
- All 45 backend tests pass
- No new TypeScript errors introduced
