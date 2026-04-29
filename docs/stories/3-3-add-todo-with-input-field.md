# Story 3.3: Add Todo with Input Field

Status: done

## Story

As a user,
I want to type a todo and press Enter to add it,
so that I can quickly capture tasks without clicking buttons.

## Acceptance Criteria

1. **Given** I see the todo input field at the top of the card, **When** I type text and press Enter, **Then** the todo is added optimistically to the bottom of the list immediately and the input field is cleared
2. **Given** I have just submitted a todo, **When** the input clears, **Then** it re-focuses automatically, ready for the next entry
3. **Given** I press Enter with an empty or whitespace-only input, **When** validation runs, **Then** nothing happens (no API call, no empty todo added, no error shown)
4. **Given** I type a todo and the API call fails after optimistic add, **When** the error is caught, **Then** the optimistically added todo is removed from the list, the text I typed is restored in the input field (FR12), and a non-technical error message is shown
5. **Given** the input field renders, **When** I inspect it, **Then** it has the placeholder "What do you need to do?" (matching UX spec)
6. **Given** the input field renders, **When** I look for a submit button, **Then** there is no visible "Add" button — Enter is the only submission method
7. **Given** the input card renders, **When** I inspect the visual design, **Then** it is a white card with border-radius 10px, subtle box-shadow (`0 1px 4px rgba(0,0,0,0.06)`), and the text input inside has no visible borders (borderless)
8. **Given** the page loads, **When** the app renders initially, **Then** the input field receives auto-focus
9. **Given** the input component, **When** a screen reader is active, **Then** the form has `aria-label="Add a new todo"` and the input is properly labeled
10. **Given** the `TodoInput` component exists, **When** I run frontend unit tests, **Then** tests cover: successful submission, empty input rejection, failure-with-text-restoration, placeholder presence, and Enter-key submission

## Tasks / Subtasks

- [x] Task 1: Create TodoInput component (AC: #1-#9)
  - [x] 1.1 Create `frontend/src/components/TodoInput.tsx`
  - [x] 1.2 Implement input card container: white bg, border-radius 10px, box-shadow `0 1px 4px rgba(0,0,0,0.06)`
  - [x] 1.3 Implement borderless `<input>` (or Radix `TextField`) inside card — full width, transparent background, no visible borders
  - [x] 1.4 Set placeholder "What do you need to do?" with Radix `slate-9` color
  - [x] 1.5 Implement form submission via Enter key — wrap input in a `<form>` with `onSubmit`
  - [x] 1.6 On submit: trim input, validate non-empty, call `addTodo(text)`, clear input on success
  - [x] 1.7 On failure: catch the error from `addTodo`, restore the typed text back into the input, display error via context
  - [x] 1.8 Auto-focus the input on mount using `useRef` + `useEffect` (or `autoFocus` prop)
  - [x] 1.9 Re-focus input after successful submission
  - [x] 1.10 Add accessibility: `<form aria-label="Add a new todo">`, input has associated label (visually hidden or aria-label)
  - [x] 1.11 Ensure no visible "Add" button exists — Enter-only submission
- [x] Task 2: Create CSS module (AC: #7)
  - [x] 2.1 Create `frontend/src/components/TodoInput.module.css`
  - [x] 2.2 Style input card: white bg, border-radius 10px, box-shadow, padding
  - [x] 2.3 Style borderless input: no border, transparent bg, full width, appropriate font size (16px)
  - [x] 2.4 Style placeholder color using Radix CSS variable
- [x] Task 3: Wire TodoInput into App (AC: #1, #8)
  - [x] 3.1 Update `frontend/src/App.tsx` — render `<TodoInput />` above `<TodoList />`
  - [x] 3.2 Ensure TodoInput is inside the `<TodoProvider>` wrapper
- [x] Task 4: Create unit tests (AC: #10)
  - [x] 4.1 Create `frontend/src/components/TodoInput.test.tsx`
  - [x] 4.2 Test: typing text + pressing Enter calls `addTodo` with trimmed text
  - [x] 4.3 Test: input clears after successful submission
  - [x] 4.4 Test: pressing Enter with empty/whitespace input does NOT call `addTodo`
  - [x] 4.5 Test: on `addTodo` failure, input is restored with the previously typed text
  - [x] 4.6 Test: placeholder "What do you need to do?" is present
  - [x] 4.7 Test: no visible submit button exists
  - [x] 4.8 Test: form has `aria-label="Add a new todo"`
- [x] Task 5: Validate (all ACs)
  - [x] 5.1 Run `npm run lint` in `frontend/` — passes
  - [x] 5.2 Run `npm run test` in `frontend/` — all tests pass
  - [x] 5.3 Run `npx tsc -b` in `frontend/` — no new type errors (pre-existing tsc issues unrelated to this story)

### Review Findings

- [x] [Review][Patch] No double-submission guard — added `isSubmitting` state [TodoInput.tsx]
- [x] [Review][Patch] Input element lacks accessible label — added `aria-label="New todo text"` [TodoInput.tsx]
- [x] [Review][Patch] Document `addTodo` throw contract — added JSDoc comment [TodoContext.tsx]
- [x] [Review][Patch] No test for re-focus after submission — added test [TodoInput.test.tsx]
- [x] [Review][Patch] No test asserting error propagation on failure — added test [TodoInput.test.tsx]
- [x] [Review][Defer] Page heading deleted with no replacement (WCAG 1.3.1) — deferred, pre-existing design decision
- [x] [Review][Defer] No input length limit — deferred, backend validation exists
- [x] [Review][Defer] Hardcoded `background: white` vs CSS variables — deferred, dark mode not in scope
- [x] [Review][Defer] CSS custom properties `--slate-9`/`--slate-12` lack fallback values — deferred, defined in theme
- [x] [Review][Defer] `autoFocus` a11y concern — deferred, spec explicitly requires it (AC 8)

## Dev Notes

### Architecture Patterns & Constraints

- **Component location**: `frontend/src/components/TodoInput.tsx` with colocated `.test.tsx` and `.module.css` [Source: docs/architecture.md#Component Organization]
- **Named exports only**: No default exports [Source: project-context.md#Code Quality Rules]
- **File naming**: `PascalCase.tsx` for component, `PascalCase.module.css` for styles [Source: project-context.md]
- **One component per file**: File name matches component name [Source: project-context.md#React Rules]
- **No inline styles**: Use CSS modules for card styling [Source: docs/architecture.md#Anti-Patterns]
- **`verbatimModuleSyntax`**: Use `import type` for type-only imports [Source: frontend/tsconfig.app.json]
- **Import extensions**: NOT needed in frontend (bundler moduleResolution)
- **No `console.log`**: Remove all console statements
- **No `any` type**: Use `unknown` and narrow

### Dependency on Stories 3-1 and 3-2

This story depends on:
- **Story 3-1** (API Client & Todo Context Provider) — provides `useTodos()` hook with `addTodo(text): Promise<void>`
- **Story 3-2** (TodoList) — provides the `<TodoList />` component that renders the optimistically added items

The `addTodo` function from context:
- Takes `text: string` parameter
- Applies optimistic update (adds temp todo immediately)
- On success: replaces temp todo with server response
- On failure: **reverts the optimistic addition** (removes temp todo), sets `error` on context
- Returns a `Promise<void>` that **rejects** on API failure (the component must catch this)

**CRITICAL**: The context's `addTodo` both reverts the optimistic update AND sets an error message on the context. But the component needs to know if it failed so it can **restore the input text**. The `addTodo` Promise rejection is the signal — catch it in the component to restore text.

### Component Specification

#### TodoInput

```typescript
// No props needed — consumes context directly via useTodos() hook
```

**Layout (Card Elevated pattern):**
- Outer card: white background, border-radius 10px, box-shadow `0 1px 4px rgba(0,0,0,0.06)` (slightly stronger than item cards)
- Input inside: borderless, transparent background, full-width, no visible borders
- Internal padding: 14px 16px (matches TodoItem card padding for visual alignment)
- Height: input minimum 48px (for mobile touch target compliance)

**Interaction flow:**
```
1. User types in input
2. User presses Enter
3. Form onSubmit fires:
   a. Prevent default
   b. Get input value, trim it
   c. If empty after trim → return (do nothing)
   d. Store the text in a local variable (for restoration on failure)
   e. Clear the input immediately (optimistic: assume success)
   f. Call addTodo(text)
   g. On success (Promise resolves): re-focus input
   h. On failure (Promise rejects): set input value back to the stored text
```

**Key implementation detail — FR12 (preserve input on failure):**

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  const text = inputValue.trim();
  if (!text) return;
  
  const previousText = text; // Save for restoration
  setInputValue(''); // Optimistic clear
  
  try {
    await addTodo(text);
    // Success — input stays clear, re-focus
    inputRef.current?.focus();
  } catch {
    // Failure — restore the text the user typed
    setInputValue(previousText);
    inputRef.current?.focus();
  }
};
```

**CRITICAL BEHAVIOR**: The `addTodo` from context MUST reject its Promise on failure for this pattern to work. From Story 3-1's spec, `addTodo`:
1. Optimistically adds temp todo to list
2. Calls `createTodo` service
3. On failure: reverts (removes temp todo), sets `error` state, **re-throws** (or the Promise rejects)

The component catches the rejection to restore input text. The context handles reverting the todo list and showing the error message.

### UX Design Details

**From UX spec (TodoInput section):**
- Purpose: Single input for adding new todos
- Anatomy: Borderless card container → text input → hidden submit
- States: Empty (placeholder visible), Typing (text visible), Error (preserves text + inline error)
- Interaction: Type → Enter to submit → input clears and re-focuses
- Accessibility: `role="form"` (via `<form>`), `aria-label="Add a new todo"`, Enter key submits

**From UX spec (Form Patterns):**
- Validation: None on client — the API validates. If API rejects, handle gracefully
- Submission: Enter key only. No submit button.
- After submit: Input clears, re-focuses. Ready for next entry.
- On failure: Input preserves typed text.
- Placeholder: "What do you need to do?" — warm, action-oriented.

**From UX spec (Create experience mechanics):**
- Input field always visible at top
- Auto-focused on page load
- No confirmation, no toast, no animation beyond the item appearing in the list

**IMPORTANT DIVERGENCE NOTE**: The UX spec says the placeholder is "What do you need to do?" while the epics say "Add a new todo...". The UX spec is the authoritative source for copy — use **"What do you need to do?"**.

### CSS Module Pattern

```css
/* TodoInput.module.css */
.card {
  background: white;
  border-radius: 10px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06);
  padding: 14px 16px;
}

.input {
  width: 100%;
  border: none;
  background: transparent;
  font-size: 16px;
  line-height: 1.5;
  outline: none;
  color: var(--slate-12);
}

.input::placeholder {
  color: var(--slate-9);
}
```

**Note on input styling**: Using a native `<input>` with CSS module styling (not Radix `TextField`) gives full control over borderless appearance. Radix `TextField` adds its own borders/styling that would need to be overridden. A plain `<input type="text">` is simpler and matches the "borderless" design requirement.

Alternative: If using Radix `TextField`, set `variant="surface"` and override borders in CSS module. Either approach is acceptable — native input is recommended for simplicity.

### Testing Approach

**TodoInput tests** (`TodoInput.test.tsx`):

Mock setup:
```typescript
import { vi } from 'vitest';

// Mock the context hook
const mockAddTodo = vi.fn();
vi.mock('../context/TodoContext', () => ({
  useTodos: () => ({
    addTodo: mockAddTodo,
    todos: [],
    loading: false,
    error: null,
    toggleTodo: vi.fn(),
    deleteTodo: vi.fn(),
    retry: vi.fn(),
  }),
}));
```

Test cases:
1. **Renders with placeholder** — input has "What do you need to do?"
2. **Submits on Enter** — type "Buy milk", press Enter → `addTodo("Buy milk")` called
3. **Clears input on success** — after Enter, input value is empty
4. **Trims whitespace** — type "  Buy milk  ", press Enter → `addTodo("Buy milk")` called (trimmed)
5. **Rejects empty input** — type "", press Enter → `addTodo` NOT called
6. **Rejects whitespace-only** — type "   ", press Enter → `addTodo` NOT called
7. **Restores text on failure** — `mockAddTodo.mockRejectedValueOnce(new Error('fail'))`, type "Buy milk", press Enter → input restored to "Buy milk"
8. **No submit button** — `screen.queryByRole('button')` returns null
9. **Has form aria-label** — form has `aria-label="Add a new todo"`
10. **Auto-focuses input on mount** — input element has focus after render

**Important testing notes:**
- Use `@testing-library/user-event` for typing and keyboard events (more realistic than `fireEvent`)
- For async tests (failure restoration), use `waitFor` or `act` to handle the Promise rejection
- Mock `addTodo` to return `Promise.resolve()` by default, `Promise.reject()` for failure tests

### Existing Code State (Files Being Modified)

| File | Current State (after Story 3-2) | Changes Required |
|------|------|-----------------|
| `frontend/src/App.tsx` | Has `<TodoProvider>` + `<TodoList />` | Add `<TodoInput />` above `<TodoList />` |
| `frontend/src/App.test.tsx` | Tests basic render | May need update if TodoInput auto-focus interferes |

### File Changes Summary

| Action | Path | Purpose |
|--------|------|---------|
| CREATE | `frontend/src/components/TodoInput.tsx` | Input field component |
| CREATE | `frontend/src/components/TodoInput.module.css` | Input card styling |
| CREATE | `frontend/src/components/TodoInput.test.tsx` | Unit tests |
| UPDATE | `frontend/src/App.tsx` | Add `<TodoInput />` above `<TodoList />` |

### What NOT to Do

- Do NOT add a visible "Add" or "Submit" button — Enter-only submission
- Do NOT validate text length on client — let the API handle max length (1000 chars). Only check for empty/whitespace.
- Do NOT show a separate error component from TodoInput — the context's `error` state is rendered by `TodoList`/`ErrorState` (Story 3-2). TodoInput only restores the text on failure.
- Do NOT add `useReducer` — use `useState` for input value
- Do NOT call the API service directly — use `addTodo` from `useTodos()` context
- Do NOT use default exports — named exports only
- Do NOT use inline styles — use CSS module
- Do NOT add an `InlineError` component here — mutation error display is Story 3.4 scope
- Do NOT use `.js` extensions in imports
- Do NOT install new packages — everything needed is already installed
- Do NOT implement the Card Elevated page layout (slate-2 bg, centered max-width) — that is Story 3.5
- Do NOT auto-focus if it would cause accessibility issues — use `autoFocus` carefully (it's the primary action element)

### Previous Story Intelligence

From Story 3-1:
- `addTodo(text)` is a `Promise<void>` — it resolves on success, rejects on failure
- On failure, the context: (1) reverts optimistic addition, (2) sets `error` state
- The component catches the rejection to restore input text (context handles list revert + error message)
- `useTodos()` is the hook to import from `'../context/TodoContext'`

From Story 3-2:
- `<TodoList />` already renders in App.tsx below where TodoInput will go
- TodoList handles displaying the error message from context (via ErrorState component)
- The todo that gets optimistically added by `addTodo` will appear in TodoList immediately

### App.tsx After This Story

```typescript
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
│   ├── TodoInput.tsx             ← NEW (this story)
│   ├── TodoInput.module.css      ← NEW (this story)
│   ├── TodoInput.test.tsx        ← NEW (this story)
│   ├── TodoItem.tsx              (from Story 3-2)
│   ├── TodoItem.module.css       (from Story 3-2)
│   ├── TodoItem.test.tsx         (from Story 3-2)
│   ├── TodoList.tsx              (from Story 3-2)
│   ├── TodoList.module.css       (from Story 3-2)
│   ├── TodoList.test.tsx         (from Story 3-2)
│   ├── TodoListSkeleton.tsx      (from Story 3-2)
│   ├── TodoListSkeleton.module.css (from Story 3-2)
│   ├── TodoListSkeleton.test.tsx (from Story 3-2)
│   ├── EmptyState.tsx            (from Story 3-2)
│   ├── EmptyState.module.css     (from Story 3-2)
│   ├── EmptyState.test.tsx       (from Story 3-2)
│   ├── ErrorState.tsx            (from Story 3-2)
│   ├── ErrorState.module.css     (from Story 3-2)
│   └── ErrorState.test.tsx       (from Story 3-2)
├── context/
│   ├── TodoContext.tsx           (from Story 3-1)
│   └── TodoContext.test.tsx      (from Story 3-1)
├── services/
│   ├── todos.service.ts          (from Story 3-1)
│   └── todos.service.test.ts     (from Story 3-1)
├── App.tsx                       (updated)
├── App.test.tsx                  (may need update)
├── App.css
├── main.tsx
└── test-utils/
    └── setup.ts
```

### References

- [Source: docs/architecture.md#Component Boundary] — TodoInput is presentational, receives callbacks as props (here via context hook)
- [Source: docs/architecture.md#Project Structure] — `frontend/src/components/TodoInput.tsx`
- [Source: docs/architecture.md#Process Patterns] — optimistic update pattern, error handling
- [Source: docs/architecture.md#Anti-Patterns] — no inline styles, no any, no default exports
- [Source: docs/epics.md#Story 3.3] — acceptance criteria and scope
- [Source: docs/ux-design-specification.md#TodoInput] — component anatomy, states, interaction
- [Source: docs/ux-design-specification.md#Form Patterns] — Enter-only, no button, preserve on failure
- [Source: docs/ux-design-specification.md#Create Experience] — "Type it. It's there." flow
- [Source: docs/ux-design-specification.md#Implementation Approach] — Input card styling (borderless, box-shadow)
- [Source: docs/prd.md#FR1] — create todo by entering text and pressing Enter
- [Source: docs/prd.md#FR12] — preserve input on create failure
- [Source: docs/stories/3-1-api-client-todo-context-provider.md] — addTodo API, Promise behavior
- [Source: docs/stories/3-2-todo-list-empty-loading-error-states.md] — TodoList renders optimistic items, ErrorState shows errors

## Dev Agent Record

### Agent Model Used
Claude Opus 4.6 (GitHub Copilot)

### Debug Log References
- Fixed `addTodo` in TodoContext to re-throw errors after handling (required for AC #4 — component must catch rejection to restore input text)
- Updated `App.test.tsx` to check for form element instead of removed h1 heading
- Updated `TodoContext.test.tsx` to expect the re-thrown error from `addTodo`
- Added `vi.clearAllMocks()` in TodoInput test beforeEach to prevent call count leakage between tests

### Completion Notes List
- Created `TodoInput` component with Enter-key submission, auto-focus, failure text restoration
- Created CSS module with card styling (white bg, border-radius 10px, subtle shadow, borderless input)
- Wired `TodoInput` into `App.tsx` above `TodoList`, removed placeholder h1
- Added 9 unit tests covering all ACs: submission, empty rejection, failure restoration, accessibility, placeholder
- Modified `TodoContext.addTodo` to re-throw errors (enables AC #4 input text preservation on failure)
- All 57 frontend tests pass, lint clean, no new tsc errors

### Change Log
- 2026-04-29: Implemented Story 3-3 — TodoInput component with Enter-key submission, auto-focus, optimistic clear, failure text restoration, accessibility labels, and full test coverage

### File List
- CREATE: `frontend/src/components/TodoInput.tsx`
- CREATE: `frontend/src/components/TodoInput.module.css`
- CREATE: `frontend/src/components/TodoInput.test.tsx`
- UPDATE: `frontend/src/App.tsx`
- UPDATE: `frontend/src/App.test.tsx`
- UPDATE: `frontend/src/context/TodoContext.tsx`
- UPDATE: `frontend/src/context/TodoContext.test.tsx`
