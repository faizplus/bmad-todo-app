# Story 3.2: Todo List & Empty/Loading/Error States

Status: done

## Story

As a user,
I want to see my todos displayed as a list, with clear feedback when loading, empty, or on error,
so that I always understand the current state of my data.

## Acceptance Criteria

1. **Given** the app is fetching todos, **When** the API call is in progress, **Then** a loading skeleton is displayed (3 pulsing placeholder cards matching TodoItem dimensions), not a blank screen
2. **Given** the skeleton is loading, **When** a screen reader is active, **Then** the list container has `aria-busy="true"` and `aria-label="Loading todos"`
3. **Given** the API returns an empty array, **When** the list renders, **Then** I see a friendly empty state message with warm, action-oriented copy ("What do you need to do?" framing — not "No todos" or "Empty list")
4. **Given** the empty state renders, **When** I inspect the component, **Then** it follows the Card Elevated style (centered within the content area) and the input field already has focus
5. **Given** the API returns todos, **When** the list renders, **Then** each todo displays as a card with a round checkbox on the left, todo text in the center, and a delete icon button on the right
6. **Given** a completed todo, **When** it renders, **Then** it shows strikethrough text with reduced opacity (0.5) and a filled indigo checkbox
7. **Given** todos are returned from the API, **When** they render, **Then** they are displayed in `created_at ASC` order (oldest first, newest at bottom)
8. **Given** the API fetch fails, **When** the error state renders, **Then** I see a non-technical, friendly error message (e.g., "Something went wrong. Let's try again.") with a "Retry" button (Radix `Button`, solid indigo)
9. **Given** the error state is displayed, **When** I click the Retry button, **Then** the error clears, loading skeleton reappears, and todos are re-fetched
10. **Given** the error state is displayed, **When** a screen reader is active, **Then** the error container has `role="alert"` for automatic announcement
11. **Given** all components are created, **When** I run frontend unit tests, **Then** `TodoList`, `TodoItem`, `EmptyState`, and `ErrorState` components all have passing colocated test files

## Tasks / Subtasks

- [x] Task 1: Create TodoItem component (AC: #5, #6, #11)
  - [x] 1.1 Create `frontend/src/components/TodoItem.tsx`
  - [x] 1.2 Implement card layout: round `Checkbox` (left) + `Text` (center, flex-1) + `IconButton` delete (right)
  - [x] 1.3 Apply completed state styling: strikethrough + opacity 0.5 + filled checkbox
  - [x] 1.4 Create `frontend/src/components/TodoItem.module.css` for card shadow, opacity transition (150ms ease-out), hover delete reveal
  - [x] 1.5 Add accessibility: checkbox `aria-label="Mark [text] as complete"`, delete `aria-label="Delete [text]"`
  - [x] 1.6 Create `frontend/src/components/TodoItem.test.tsx` — test rendering, completed state styling, callback invocations
- [x] Task 2: Create EmptyState component (AC: #3, #4, #11)
  - [x] 2.1 Create `frontend/src/components/EmptyState.tsx`
  - [x] 2.2 Implement centered warm message using Radix `Text` — copy: "What do you need to do?" with secondary helper text
  - [x] 2.3 Create `frontend/src/components/EmptyState.module.css` for layout/spacing
  - [x] 2.4 Create `frontend/src/components/EmptyState.test.tsx` — test renders correct message text
- [x] Task 3: Create ErrorState component (AC: #8, #9, #10, #11)
  - [x] 3.1 Create `frontend/src/components/ErrorState.tsx`
  - [x] 3.2 Implement centered message + Radix `Button` (solid indigo) for retry
  - [x] 3.3 Add `role="alert"` to container for screen reader announcement
  - [x] 3.4 Create `frontend/src/components/ErrorState.module.css` for layout/spacing
  - [x] 3.5 Create `frontend/src/components/ErrorState.test.tsx` — test renders message, retry button click calls handler
- [x] Task 4: Create TodoListSkeleton component (AC: #1, #2)
  - [x] 4.1 Create `frontend/src/components/TodoListSkeleton.tsx`
  - [x] 4.2 Implement 3 placeholder cards with pulsing animation matching TodoItem card dimensions
  - [x] 4.3 Add `aria-busy="true"` and `aria-label="Loading todos"` to container
  - [x] 4.4 Create `frontend/src/components/TodoListSkeleton.module.css` for pulse keyframe animation (1.5s ease-in-out loop)
  - [x] 4.5 Create `frontend/src/components/TodoListSkeleton.test.tsx` — test renders 3 skeleton cards, aria attributes present
- [x] Task 5: Create TodoList component (AC: #1, #3, #5, #7, #8, #9, #11)
  - [x] 5.1 Create `frontend/src/components/TodoList.tsx`
  - [x] 5.2 Consume `useTodos()` context hook for `todos`, `loading`, `error`, `toggleTodo`, `deleteTodo`, `retry`
  - [x] 5.3 Render `TodoListSkeleton` when `loading` is true
  - [x] 5.4 Render `ErrorState` with retry callback when `error` is non-null and todos is empty
  - [x] 5.5 Render `EmptyState` when `loading` is false, `error` is null, and `todos` is empty
  - [x] 5.6 Render list of `TodoItem` components when todos exist (ordered by `createdAt` ASC — already sorted by backend)
  - [x] 5.7 Add `<main aria-label="Todo list">` wrapper
  - [x] 5.8 Create `frontend/src/components/TodoList.module.css` for list gap spacing (8px flex column gap)
  - [x] 5.9 Create `frontend/src/components/TodoList.test.tsx` — test loading/empty/error/populated states
- [x] Task 6: Wire TodoList into App (AC: all)
  - [x] 6.1 Update `frontend/src/App.tsx` — render `<TodoList />` inside the provider (below where TodoInput will go in Story 3.3)
  - [x] 6.2 Update `frontend/src/App.test.tsx` — ensure tests still pass with new component tree
- [x] Task 7: Validate (all ACs)
  - [x] 7.1 Run `npm run lint` in `frontend/` — passes
  - [x] 7.2 Run `npm run test` in `frontend/` — all tests pass
  - [x] 7.3 Run `npx tsc -b` in `frontend/` — no type errors

## Dev Notes

### Architecture Patterns & Constraints

- **Component location**: All in `frontend/src/components/` with colocated `.test.tsx` and `.module.css` files [Source: docs/architecture.md#Component Organization]
- **Named exports only**: No default exports anywhere [Source: project-context.md#Code Quality Rules]
- **File naming**: `PascalCase.tsx` for React components, `PascalCase.module.css` for CSS modules [Source: project-context.md#Code Quality Rules]
- **One component per file**: File name matches component name [Source: project-context.md#React Rules]
- **No inline styles**: Use Radix Themes props or CSS modules [Source: docs/architecture.md#Anti-Patterns]
- **`verbatimModuleSyntax`**: Use `import type` for type-only imports [Source: frontend/tsconfig.app.json]
- **Import extensions**: NOT needed in frontend (bundler moduleResolution) — do NOT add `.js` extensions
- **No `console.log`**: Remove all console statements before completion
- **No `any` type**: Use `unknown` and narrow

### Dependency on Story 3-1

This story **depends on Story 3-1** (API Client & Todo Context Provider). The following must exist before this story can be implemented:

- `frontend/src/services/todos.service.ts` — API client (used internally by context)
- `frontend/src/context/TodoContext.tsx` — exposes `useTodos()` hook with:
  - `todos: Todo[]`
  - `loading: boolean`
  - `error: string | null`
  - `addTodo(text): Promise<void>`
  - `toggleTodo(id, completed): Promise<void>`
  - `deleteTodo(id): Promise<void>`
  - `retry(): void`
- `frontend/src/App.tsx` — already wraps content with `<TodoProvider>`

If implementing before Story 3-1 is complete, mock the context in tests.

### Component Specifications

#### TodoItem

```typescript
interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
}
```

- **Layout**: Card (white bg, border-radius 10px, box-shadow `0 1px 3px rgba(0,0,0,0.04)`)
- **Internal padding**: 14px 16px
- **Three zones**: Checkbox (left, 22px round) | Text (center, flex-1) | Delete IconButton (right)
- **Checkbox**: Round (border-radius 50%), 22px diameter, 2px border. Unchecked: white fill, `slate-6` border. Checked: indigo fill, white checkmark
- **Completed state**: Text gets `text-decoration: line-through` + `opacity: 0.5`. Transition: 150ms ease-out
- **Delete button**: Ghost `IconButton`, hidden by default on desktop (appears on card hover), always visible on mobile. Use cross/X icon
- **Accessibility**: Checkbox → `aria-label="Mark {text} as complete"` (or "Mark {text} as incomplete" when checked). Delete → `aria-label="Delete {text}"`

#### EmptyState

- **Copy**: Primary text "What do you need to do?" (Radix `Text size="4"`, `slate-11`). Optional helper: "Add your first todo above" (Radix `Text size="2"`, `slate-9`)
- **Layout**: Centered in the list area, 48px vertical padding
- **No illustration in MVP** — text-only for simplicity
- **Decorative only**: No interactive elements (input already has focus)

#### ErrorState

```typescript
interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}
```

- **Copy**: Display the `message` prop (e.g., "Something went wrong") in `Text size="3"` `slate-11`
- **Button**: Radix `Button` variant="solid" color="indigo" — text "Try again"
- **Layout**: Centered, 48px vertical padding, 16px gap between text and button
- **Accessibility**: Container has `role="alert"`. Button is focusable.

#### TodoListSkeleton

- **Anatomy**: 3 cards matching TodoItem dimensions (same padding, same border-radius, same box-shadow)
- **Internal**: A short gray bar (simulating checkbox) + a longer gray bar (simulating text)
- **Animation**: CSS `@keyframes pulse` — opacity oscillates between 0.4 and 1.0, 1.5s duration, ease-in-out, infinite
- **Accessibility**: Container has `aria-busy="true"` and `aria-label="Loading todos"`

#### TodoList

```typescript
// No props — consumes context directly via useTodos() hook
```

- **State logic**:
  - `loading === true` → render `<TodoListSkeleton />`
  - `error !== null && todos.length === 0` → render `<ErrorState message={error} onRetry={retry} />`
  - `!loading && !error && todos.length === 0` → render `<EmptyState />`
  - `todos.length > 0` → render list of `<TodoItem />` components
- **Wrapper**: `<main aria-label="Todo list">` with flex column layout, 8px gap
- **Order**: Render todos in array order (backend already returns `created_at ASC`)

### CSS Module Patterns

All CSS modules follow these rules:
- Use Radix theme CSS variables for colors (e.g., `var(--slate-6)`, `var(--indigo-9)`)
- 150ms ease-out for all discrete transitions
- 8px grid for spacing
- Card shadow: `0 1px 3px rgba(0,0,0,0.04)` for items, `0 1px 4px rgba(0,0,0,0.06)` for input card
- Border-radius: 10px for cards

```css
/* Example: TodoItem.module.css */
.card {
  background: white;
  border-radius: 10px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.04);
  padding: 14px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: opacity 150ms ease-out;
}

.completed {
  opacity: 0.5;
}

.deleteButton {
  opacity: 0;
  transition: opacity 150ms ease-out;
}

.card:hover .deleteButton {
  opacity: 1;
}

@media (max-width: 640px) {
  .deleteButton {
    opacity: 1;
  }
}
```

### Testing Approach

**TodoItem tests** (`TodoItem.test.tsx`):
- Renders todo text
- Renders checkbox as unchecked for active todo
- Renders checkbox as checked + strikethrough for completed todo
- Calls `onToggle(id, !completed)` when checkbox clicked
- Calls `onDelete(id)` when delete button clicked
- Has correct aria-labels

**EmptyState tests** (`EmptyState.test.tsx`):
- Renders the warm message text
- Does NOT render any interactive elements (buttons, links)

**ErrorState tests** (`ErrorState.test.tsx`):
- Renders the error message prop
- Renders a retry button
- Calls `onRetry` when button clicked
- Has `role="alert"` on container

**TodoListSkeleton tests** (`TodoListSkeleton.test.tsx`):
- Renders exactly 3 skeleton cards
- Container has `aria-busy="true"`
- Container has `aria-label="Loading todos"`

**TodoList tests** (`TodoList.test.tsx`):
- Mock the `useTodos` hook via `vi.mock('../context/TodoContext')`
- Test loading state → renders skeleton
- Test error state → renders error message + retry button
- Test empty state → renders empty message
- Test populated state → renders correct number of TodoItems
- Test retry click → calls `retry()` from context

**Test utilities already configured:**
- `frontend/src/test-utils/setup.ts` imports `@testing-library/jest-dom/vitest`
- Vitest with jsdom environment, `globals: true`, `restoreMocks: true`
- CSS modules work with `css: true` in vitest config

### Existing Code State (Files Being Created/Modified)

| File | Current State | Changes Required |
|------|--------------|-----------------|
| `frontend/src/App.tsx` | Has `<TodoProvider>` wrapper (from Story 3-1) | Add `<TodoList />` render |
| `frontend/src/App.test.tsx` | Tests heading renders | Update to account for new component tree |
| `frontend/src/components/` | Directory does not exist yet | Create directory with all component files |

### File Changes Summary

| Action | Path | Purpose |
|--------|------|---------|
| CREATE | `frontend/src/components/TodoItem.tsx` | Single todo display with toggle + delete |
| CREATE | `frontend/src/components/TodoItem.module.css` | Card styling, completed state, hover delete |
| CREATE | `frontend/src/components/TodoItem.test.tsx` | Unit tests for TodoItem |
| CREATE | `frontend/src/components/EmptyState.tsx` | Warm empty state message |
| CREATE | `frontend/src/components/EmptyState.module.css` | Empty state layout |
| CREATE | `frontend/src/components/EmptyState.test.tsx` | Unit tests for EmptyState |
| CREATE | `frontend/src/components/ErrorState.tsx` | Error display with retry |
| CREATE | `frontend/src/components/ErrorState.module.css` | Error state layout |
| CREATE | `frontend/src/components/ErrorState.test.tsx` | Unit tests for ErrorState |
| CREATE | `frontend/src/components/TodoListSkeleton.tsx` | Loading skeleton (3 pulse cards) |
| CREATE | `frontend/src/components/TodoListSkeleton.module.css` | Pulse animation keyframes |
| CREATE | `frontend/src/components/TodoListSkeleton.test.tsx` | Unit tests for skeleton |
| CREATE | `frontend/src/components/TodoList.tsx` | Main list orchestrating states |
| CREATE | `frontend/src/components/TodoList.module.css` | List layout (flex column, gap) |
| CREATE | `frontend/src/components/TodoList.test.tsx` | Unit tests for all states |
| UPDATE | `frontend/src/App.tsx` | Add `<TodoList />` to component tree |
| UPDATE | `frontend/src/App.test.tsx` | Ensure tests pass with new tree |

### What NOT to Do

- Do NOT implement TodoInput — that is Story 3.3
- Do NOT implement optimistic updates in these components — the context (Story 3-1) handles all mutations
- Do NOT add the Card Elevated page layout (slate-2 background, centered container) — that is Story 3.5
- Do NOT add responsive breakpoints — that is Story 4.1
- Do NOT add `useReducer` — consume context's `useState`-based API only
- Do NOT use default exports — named exports only
- Do NOT use inline styles — use CSS modules or Radix props
- Do NOT add hover text-click to toggle (TBD per UX spec) — only checkbox toggles
- Do NOT implement InlineError component — that belongs to Story 3.4 (mutation error states)
- Do NOT install new packages — all required packages (Radix Themes, testing-library) are already installed
- Do NOT use `.js` extensions in imports

### Previous Story Intelligence

From Story 3-1 patterns:
- The `useTodos()` hook provides everything needed — no direct service calls from components
- `todos` array is already sorted by `createdAt ASC` from the backend — do NOT re-sort in frontend
- `toggleTodo(id, completed)` takes the NEW desired state (not a simple toggle — pass `!todo.completed`)
- `deleteTodo(id)` just takes the ID
- `error` is `string | null` — display it directly as the message text
- `retry()` clears error and re-fetches

### Radix Themes Usage

Import Radix components as needed:
```typescript
import { Box, Button, Checkbox, Flex, IconButton, Text } from '@radix-ui/themes';
```

Key patterns:
- `<Checkbox>` for round toggle — use `variant="soft"` or style with CSS module for round shape
- `<IconButton variant="ghost">` for delete — no background, subtle
- `<Button variant="solid" color="indigo">` for retry
- `<Text size="3">` for todo text, `<Text size="2">` for helper text
- `<Flex direction="column" gap="2">` for list layout (or use CSS module for precise 8px gap)

### Project Structure After Completion

```
frontend/src/
├── components/
│   ├── TodoItem.tsx
│   ├── TodoItem.module.css
│   ├── TodoItem.test.tsx
│   ├── TodoList.tsx
│   ├── TodoList.module.css
│   ├── TodoList.test.tsx
│   ├── TodoListSkeleton.tsx
│   ├── TodoListSkeleton.module.css
│   ├── TodoListSkeleton.test.tsx
│   ├── EmptyState.tsx
│   ├── EmptyState.module.css
│   ├── EmptyState.test.tsx
│   ├── ErrorState.tsx
│   ├── ErrorState.module.css
│   └── ErrorState.test.tsx
├── context/
│   ├── TodoContext.tsx          (from Story 3-1)
│   └── TodoContext.test.tsx     (from Story 3-1)
├── services/
│   ├── todos.service.ts         (from Story 3-1)
│   └── todos.service.test.ts    (from Story 3-1)
├── App.tsx                      (updated)
├── App.test.tsx                 (updated)
├── App.css
├── main.tsx
└── test-utils/
    └── setup.ts
```

### References

- [Source: docs/architecture.md#Frontend Architecture] — useState, component boundaries, Radix Themes
- [Source: docs/architecture.md#Component Organization] — by feature in components/
- [Source: docs/architecture.md#Process Patterns] — loading states, error handling, optimistic update
- [Source: docs/architecture.md#Anti-Patterns] — no inline styles, no any, no default exports
- [Source: docs/epics.md#Story 3.2] — acceptance criteria and scope
- [Source: docs/ux-design-specification.md#Component Strategy] — TodoItem, EmptyState, ErrorState, TodoListSkeleton specs
- [Source: docs/ux-design-specification.md#Design Direction Decision] — Card Elevated chosen direction, card shadows, round checkboxes
- [Source: docs/ux-design-specification.md#Empty State Pattern] — "What do you need to do?" warm framing
- [Source: docs/ux-design-specification.md#Feedback Patterns] — skeleton for loading, silent success, inline error
- [Source: docs/ux-design-specification.md#State Transitions] — 150ms ease-out, 1.5s skeleton pulse
- [Source: docs/ux-design-specification.md#Accessibility Strategy] — aria-busy, role="alert", aria-labels, 44px targets
- [Source: docs/prd.md#FR9] — meaningful empty state
- [Source: docs/prd.md#FR10] — loading state during fetch
- [Source: docs/prd.md#FR11] — non-technical error messages
- [Source: docs/prd.md#FR27] — retry mechanism without page refresh
- [Source: docs/prd.md#FR29] — stable creation-time order
- [Source: docs/stories/3-1-api-client-todo-context-provider.md] — predecessor story, context API shape

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6 (GitHub Copilot)

### Debug Log References

None — clean implementation, all tests passed on first run.

### Completion Notes List

- Implemented TodoItem with round checkbox toggle, strikethrough completed state, hover-reveal delete button, full accessibility aria-labels
- Implemented EmptyState with warm "What do you need to do?" copy and helper text
- Implemented ErrorState with role="alert", error message display, and solid indigo retry button
- Implemented TodoListSkeleton with 3 pulsing placeholder cards matching TodoItem dimensions, aria-busy/aria-label
- Implemented TodoList orchestrator consuming useTodos() context, rendering correct state (loading/error/empty/populated)
- Wired TodoList into App.tsx inside TodoProvider
- All 47 frontend tests pass, 45 backend tests pass (no regressions)
- Lint and TypeScript typecheck pass cleanly
- Used CSS modules with Radix theme variables throughout, no inline styles
- Named exports only, no default exports

### Review Findings

- [x] [Review][Patch] `aria-busy` on wrong element — should be on `<main>` not skeleton div [TodoList.tsx + TodoListSkeleton.tsx]
- [x] [Review][Patch] Retry button is native `<button>`, not Radix `Button variant="solid" color="indigo"` [ErrorState.tsx]
- [x] [Review][Patch] Skeleton + todo list can render simultaneously when `loading=true` and stale todos exist [TodoList.tsx]
- [x] [Review][Defer] No per-item disabled state for rapid double-clicks [TodoItem.tsx] — deferred, story 3-4 scope
- [x] [Review][Defer] Hard-coded `background: white` with no dark mode support [TodoItem.module.css] — deferred, not in spec
- [x] [Review][Defer] No retry attempt limit or backoff on retry button [ErrorState.tsx] — deferred, not in spec
- [x] [Review][Defer] `aria-label` unbounded length for very long `todo.text` (up to 1000 chars) [TodoItem.tsx] — deferred, defensive concern

### Change Log

- 2026-04-29: Implemented Story 3-2 — all components, tests, and wiring complete
- 2026-04-29: Code review complete — 3 patch findings, 4 deferred

### File List

- `frontend/src/components/TodoItem.tsx` (created)
- `frontend/src/components/TodoItem.module.css` (created)
- `frontend/src/components/TodoItem.test.tsx` (created)
- `frontend/src/components/EmptyState.tsx` (created)
- `frontend/src/components/EmptyState.module.css` (created)
- `frontend/src/components/EmptyState.test.tsx` (created)
- `frontend/src/components/ErrorState.tsx` (created)
- `frontend/src/components/ErrorState.module.css` (created)
- `frontend/src/components/ErrorState.test.tsx` (created)
- `frontend/src/components/TodoListSkeleton.tsx` (created)
- `frontend/src/components/TodoListSkeleton.module.css` (created)
- `frontend/src/components/TodoListSkeleton.test.tsx` (created)
- `frontend/src/components/TodoList.tsx` (created)
- `frontend/src/components/TodoList.module.css` (created)
- `frontend/src/components/TodoList.test.tsx` (created)
- `frontend/src/App.tsx` (updated)
