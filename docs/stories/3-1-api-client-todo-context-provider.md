# Story 3.1: API Client & Todo Context Provider

Status: done

## Story

As a developer,
I want a centralized API client and React context for todo state management,
so that all components share consistent data and the UI layer is decoupled from fetch logic.

## Acceptance Criteria

1. **Given** `frontend/src/services/todos.service.ts` exists, **When** I inspect its exports, **Then** it exposes `fetchTodos()`, `createTodo(text)`, `toggleTodo(id, completed)`, `deleteTodo(id)` functions
2. **Given** a service function is called, **When** it communicates with the backend, **Then** it calls the correct REST endpoint (`GET /api/todos`, `POST /api/todos`, `PATCH /api/todos/:id`, `DELETE /api/todos/:id`) with proper method and headers
3. **Given** the backend returns a success response with `{ data: T }` envelope, **When** the service processes it, **Then** it unwraps the envelope and returns only `T` (the `Todo[]` or `Todo`)
4. **Given** the backend returns an error response with `{ error: string }`, **When** the service catches it, **Then** it re-throws with a user-friendly message extracted from `error.response?.data?.error || "Something went wrong"`
5. **Given** the service layer exists, **When** I check the base URL configuration, **Then** it reads from `VITE_API_URL` environment variable (defaulting to `""` for same-origin in production or proxy in dev)
6. **Given** `frontend/src/context/TodoContext.tsx` exists, **When** the `TodoProvider` mounts, **Then** it fetches all todos on initial load via `fetchTodos()`
7. **Given** the `TodoProvider` is mounted, **When** I access the context, **Then** it exposes: `todos: Todo[]`, `loading: boolean`, `error: string | null`, `addTodo(text): Promise<void>`, `toggleTodo(id, completed): Promise<void>`, `deleteTodo(id): Promise<void>`, `retry(): void`
8. **Given** `addTodo` is called, **When** it executes, **Then** it applies optimistic update (adds temp todo to list immediately), calls `createTodo` service, and on success replaces the temp todo with the server response
9. **Given** `addTodo` is called and the API fails, **When** the error is caught, **Then** it reverts the optimistic addition (removes temp todo), sets `error` state with the failure message, and the calling component can re-populate the input field
10. **Given** `toggleTodo` is called, **When** it executes, **Then** it applies optimistic toggle, calls service, and on failure reverts the toggle and sets error
11. **Given** `deleteTodo` is called, **When** it executes, **Then** it optimistically removes the item, calls service, and on failure reverts the deletion and sets error
12. **Given** the initial `fetchTodos` call fails, **When** the user clicks "Retry", **Then** `retry()` clears the error and re-fetches todos
13. **Given** `frontend/src/services/todos.service.test.ts` exists, **When** I run frontend tests, **Then** service tests verify each function calls correct endpoint, unwraps envelope, and handles errors
14. **Given** `frontend/src/context/TodoContext.test.tsx` exists, **When** I run frontend tests, **Then** context tests verify state transitions for loading, success, optimistic updates, error, and retry

## Tasks / Subtasks

- [x] Task 1: Create API service layer (AC: #1-#5, #13)
  - [x] 1.1 Create `frontend/src/services/todos.service.ts`
  - [x] 1.2 Create Axios instance with `baseURL` from `import.meta.env.VITE_API_URL || ''`
  - [x] 1.3 Implement `fetchTodos()`: `GET /api/todos` → unwrap `{ data }` → return `Todo[]`
  - [x] 1.4 Implement `createTodo(text)`: `POST /api/todos` with `{ text }` → unwrap `{ data }` → return `Todo`
  - [x] 1.5 Implement `toggleTodo(id, completed)`: `PATCH /api/todos/${id}` with `{ completed }` → unwrap `{ data }` → return `Todo`
  - [x] 1.6 Implement `deleteTodo(id)`: `DELETE /api/todos/${id}` → return `void` (204 has no body)
  - [x] 1.7 Add error handling: catch Axios errors, extract `error.response?.data?.error || 'Something went wrong'`, re-throw as `Error`
  - [x] 1.8 Create `frontend/src/services/todos.service.test.ts` — test each function with mocked Axios
- [x] Task 2: Create TodoContext provider (AC: #6-#12, #14)
  - [x] 2.1 Create `frontend/src/context/TodoContext.tsx`
  - [x] 2.2 Define `TodoContextValue` interface with: `todos`, `loading`, `error`, `addTodo`, `toggleTodo`, `deleteTodo`, `retry`
  - [x] 2.3 Implement `TodoProvider` component with `useState` for `todos`, `loading`, `error`
  - [x] 2.4 Implement initial fetch in `useEffect` — sets loading, fetches, sets todos or error
  - [x] 2.5 Implement `addTodo` with optimistic update pattern (temp UUID, snapshot-revert on failure)
  - [x] 2.6 Implement `toggleTodo` with optimistic update pattern (snapshot-revert on failure)
  - [x] 2.7 Implement `deleteTodo` with optimistic update pattern (snapshot-revert on failure)
  - [x] 2.8 Implement `retry` — clears error, re-runs fetch
  - [x] 2.9 Export `useTodos` custom hook (wraps `useContext` with null guard)
  - [x] 2.10 Create `frontend/src/context/TodoContext.test.tsx` — test all state transitions
- [x] Task 3: Wire provider into App (AC: #6)
  - [x] 3.1 Update `frontend/src/App.tsx` — wrap content with `<TodoProvider>`
  - [x] 3.2 Update `frontend/src/App.test.tsx` if needed (ensure it still passes with provider)
- [x] Task 4: Validate (all ACs)
  - [x] 4.1 Run `npm run lint` in `frontend/` — passes
  - [x] 4.2 Run `npm run test` in `frontend/` — all tests pass
  - [x] 4.3 Run `npx tsc -b` in `frontend/` — no new type errors (pre-existing test infra issues only)

## Dev Notes

### Architecture Patterns & Constraints

- **Service location**: `frontend/src/services/todos.service.ts` — NOT `frontend/src/api/` (architecture doc uses `services/` directory) [Source: docs/architecture.md#Project Structure]
- **HTTP client**: Axios (already in `frontend/package.json` as dependency) [Source: docs/architecture.md#API & Communication Patterns]
- **Envelope unwrap**: Backend returns `{ data: T }` for success, `{ error: string }` for failures. Service layer MUST unwrap before returning to components [Source: docs/architecture.md#Response Envelope]
- **Named exports only**: No default exports. Export `fetchTodos`, `createTodo`, etc. as named [Source: project-context.md#Code Quality Rules]
- **File naming**: `kebab-case.ts` for service, `PascalCase.tsx` for context component [Source: project-context.md#Code Quality Rules]
- **Component naming**: One component per file, file name matches component name [Source: project-context.md#React Rules]
- **No `console.log`**: Remove all console statements before completion [Source: project-context.md#Code Quality Rules]
- **`verbatimModuleSyntax`**: Use `import type` for type-only imports [Source: frontend/tsconfig.app.json]
- **Import extensions**: NOT needed in frontend (bundler moduleResolution with `allowImportingTsExtensions`) — unlike backend, do NOT add `.js` extensions

### API Contract

Backend endpoints (already implemented in Story 2-2):

| Method | Path | Request Body | Success Response | Status |
|--------|------|-------------|-----------------|--------|
| GET | `/api/todos` | — | `{ data: Todo[] }` | 200 |
| POST | `/api/todos` | `{ text: string }` | `{ data: Todo }` | 201 |
| PATCH | `/api/todos/:id` | `{ completed: boolean }` | `{ data: Todo }` | 200 |
| DELETE | `/api/todos/:id` | — | (no body) | 204 |

Error responses: `{ error: string }` with status 400/404/500.

### Shared Types (Already Exist)

Import from `@shared/schemas/todo` (path alias already configured in `vite.config.ts` and `tsconfig.app.json`):

```typescript
import type { Todo } from '@shared/schemas/todo';
```

The `Todo` type:
```typescript
interface Todo {
  id: string;       // UUID v4
  text: string;     // Non-empty
  completed: boolean;
  createdAt: string; // ISO 8601 datetime
}
```

### Service Layer Pattern

```typescript
import axios from 'axios';
import type { Todo } from '@shared/schemas/todo';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
});

const extractError = (error: unknown): never => {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.error || 'Something went wrong';
    throw new Error(message);
  }
  throw new Error('Something went wrong');
};

export const fetchTodos = async (): Promise<Todo[]> => {
  try {
    const response = await api.get<{ data: Todo[] }>('/api/todos');
    return response.data.data;
  } catch (error) {
    return extractError(error);
  }
};
```

**CRITICAL**: Axios wraps the HTTP response in its own `{ data }` property. The backend ALSO wraps in `{ data }`. So access is `response.data.data` — the first `.data` is Axios, the second is the API envelope.

### Optimistic Update Pattern (from Architecture Doc)

```typescript
// Snapshot-and-revert pattern:
const addTodo = async (text: string): Promise<void> => {
  const tempId = crypto.randomUUID();
  const tempTodo: Todo = { id: tempId, text, completed: false, createdAt: new Date().toISOString() };
  const snapshot = [...todos];
  
  setTodos(prev => [...prev, tempTodo]); // Optimistic add
  
  try {
    const created = await createTodo(text);
    setTodos(prev => prev.map(t => t.id === tempId ? created : t)); // Replace temp with real
  } catch (err) {
    setTodos(snapshot); // Revert
    setError(err instanceof Error ? err.message : 'Something went wrong');
  }
};
```

Key points:
- Use `crypto.randomUUID()` for temp IDs (available in all modern browsers)
- Replace temp todo with server response on success (gets real UUID and `createdAt`)
- On failure: revert to snapshot, set error state
- No per-item loading states — optimistic UI means mutations feel instant (NFR4)

### Context Pattern

```typescript
import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';

interface TodoContextValue {
  todos: Todo[];
  loading: boolean;
  error: string | null;
  addTodo: (text: string) => Promise<void>;
  toggleTodo: (id: string, completed: boolean) => Promise<void>;
  deleteTodo: (id: string) => Promise<void>;
  retry: () => void;
}

// NOTE: Architecture says "no Context API unless absolutely justified"
// This IS justified: all todo components need shared state + mutations.
// The alternative (prop drilling through TodoList → TodoItem) is acceptable
// for our simple component tree, but Context is the architecture's explicit
// choice per the component boundary section.
```

**IMPORTANT**: The architecture doc (`Component Boundary` section) states: "`TodoList` owns the `todos` state array and all mutation logic (optimistic updates)." This means the state management logic ultimately lives in a component that renders the list. However, Story 3.1 epics explicitly say to use a Context — implement Context, but keep it thin. Later stories (3.2+) will consume it.

**RECONCILIATION**: Implement `TodoContext` with state + mutations as the epics spec requires. The `TodoList` component (Story 3.2) will consume this context. This is architecturally compatible — Context provides the shared state that `TodoList` renders.

### Testing Approach

**Service tests** (`todos.service.test.ts`):
- Mock Axios at module level using `vi.mock('axios')`
- Test each function: correct URL, method, body
- Test envelope unwrap: mock `response.data.data` shape
- Test error handling: mock Axios error responses

**Context tests** (`TodoContext.test.tsx`):
- Use `@testing-library/react` `renderHook` with wrapper
- Mock the service module: `vi.mock('../services/todos.service')`
- Test initial load: loading → success (todos populated) or error
- Test `addTodo`: optimistic add → success replace / failure revert
- Test `toggleTodo`: optimistic toggle → success / failure revert
- Test `deleteTodo`: optimistic remove → success / failure revert
- Test `retry`: clears error, re-fetches

**Test utilities already configured:**
- `frontend/src/test-utils/setup.ts` imports `@testing-library/jest-dom/vitest` and mocks `global.fetch`
- Vitest with jsdom environment, `globals: true`, `restoreMocks: true`
- Note: Since we use Axios (not fetch), the global fetch mock in setup.ts is irrelevant — mock Axios directly

### Existing Code State (Files Being Modified)

| File | Current State | Changes Required |
|------|--------------|-----------------|
| `frontend/src/App.tsx` | Renders placeholder `<h1>bmad-todo-app</h1>` | Wrap content with `<TodoProvider>` |
| `frontend/src/App.test.tsx` | Tests that heading renders | May need to wrap render with provider OR mock context |
| `frontend/src/main.tsx` | Renders `<App />` in StrictMode | No changes needed (provider is inside App) |

### File Changes Summary

| Action | Path | Purpose |
|--------|------|---------|
| CREATE | `frontend/src/services/todos.service.ts` | Axios API client with envelope unwrap |
| CREATE | `frontend/src/services/todos.service.test.ts` | Service layer unit tests |
| CREATE | `frontend/src/context/TodoContext.tsx` | React context with state + optimistic mutations |
| CREATE | `frontend/src/context/TodoContext.test.tsx` | Context state transition tests |
| UPDATE | `frontend/src/App.tsx` | Wrap with `<TodoProvider>` |
| UPDATE | `frontend/src/App.test.tsx` | Ensure test still passes with provider |

### What NOT to Do

- Do NOT use `fetch` — use Axios (already installed in package.json)
- Do NOT create a `frontend/src/api/` directory — use `frontend/src/services/` per architecture
- Do NOT use default exports — named exports only
- Do NOT add `useReducer` — architecture explicitly says `useState` is sufficient
- Do NOT add per-item loading states — optimistic UI means no spinners for mutations
- Do NOT install new packages — Axios, React, and testing-library are all already present
- Do NOT create components yet — this story is service + context only (components are Stories 3.2–3.5)
- Do NOT use `.js` import extensions in frontend — bundler moduleResolution doesn't need them
- Do NOT use inline styles — no UI rendering in this story anyway
- Do NOT mock the backend — mock Axios in tests, mock the service module in context tests

### Previous Story Intelligence

From Story 2-2 patterns:
- The backend wraps all success responses in `{ data: T }` — the service layer must unwrap this
- `DELETE` returns 204 with no body — don't try to unwrap
- Validation errors (400) return `{ error: "message" }` — extract this in error handler
- Todo ordering is by `created_at ASC` (oldest first) — the array from `GET /api/todos` is already ordered

### Project Structure Notes

```
frontend/src/
├── services/
│   ├── todos.service.ts        ← NEW (this story)
│   └── todos.service.test.ts   ← NEW (this story)
├── context/
│   ├── TodoContext.tsx          ← NEW (this story)
│   └── TodoContext.test.tsx     ← NEW (this story)
├── App.tsx                      ← UPDATE (add provider)
├── App.test.tsx                 ← UPDATE (ensure passes)
├── main.tsx                     (no changes)
└── test-utils/
    └── setup.ts                 (no changes)
```

### References

- [Source: docs/architecture.md#API & Communication Patterns] — REST endpoints, envelope, Axios
- [Source: docs/architecture.md#Frontend Architecture] — useState, optimistic pattern, component boundaries
- [Source: docs/architecture.md#Project Structure] — `frontend/src/services/todos.service.ts`
- [Source: docs/architecture.md#Process Patterns] — error handling, optimistic update steps, loading states
- [Source: docs/epics.md#Story 3.1] — acceptance criteria and scope
- [Source: project-context.md#React Rules] — functional components, useState only, no Redux
- [Source: project-context.md#Testing Rules > Frontend] — @testing-library/react, behavior tests
- [Source: frontend/package.json] — confirms axios, @radix-ui/themes, testing-library installed
- [Source: frontend/vite.config.ts] — @shared alias, jsdom test env, setup file
- [Source: shared/schemas/todo.ts] — Todo type definition

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6 (via GitHub Copilot)

### Debug Log References

None — clean implementation with no blockers.

### Completion Notes List

- Task 1: Created Axios-based service layer with envelope unwrap, proper error extraction, and full test coverage (10 tests)
- Task 2: Implemented TodoContext with optimistic updates (snapshot-revert pattern), initial fetch, retry mechanism, and full test coverage (10 tests)
- Task 3: Wrapped App content with TodoProvider, updated App test to mock service layer and await async state updates
- Task 4: Lint passes (with targeted suppressions for standard Context pattern), all 21 frontend tests pass, no new type errors
- Pre-existing tsc -b issues noted: test infra files (setup.ts, todo.test.ts, vite.config.ts) have type mismatches in app tsconfig — not introduced by this story

### Review Findings

- [x] [Review][Defer] Race condition: concurrent mutations use stale snapshots for rollback — deferred, Story 3-4 handles with pending tracking
- [x] [Review][Defer] No AbortController cleanup on unmount — deferred, React 19 removed the warning; no user-facing bug
- [x] [Review][Defer] No response-shape validation (trusts response.data.data) — deferred, backend co-developed and tested
- [x] [Review][Defer] No request timeout on Axios instance — deferred, not in spec
- [x] [Review][Defer] No loading/disabled state for mutations — deferred, Story 3-4 adds pending tracking

### Change Log

- 2026-04-29: Code review complete — 0 patch, 5 deferred, 8 dismissed
- 2026-04-29: Implemented API service layer and TodoContext provider with full test coverage

### File List

- CREATE: frontend/src/services/todos.service.ts
- CREATE: frontend/src/services/todos.service.test.ts
- CREATE: frontend/src/context/TodoContext.tsx
- CREATE: frontend/src/context/TodoContext.test.tsx
- UPDATE: frontend/src/App.tsx
- UPDATE: frontend/src/App.test.tsx
- UPDATE: frontend/src/test-utils/setup.ts (import sort auto-fix by eslint)
