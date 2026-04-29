---
stepsCompleted:
  - 1
  - 2
  - 3
  - 4
inputDocuments:
  - docs/prd.md
  - docs/architecture.md
  - docs/ux-design-specification.md
  - project-context.md
---

# bmad-todo-app - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for bmad-todo-app, decomposing the requirements from the PRD, UX Design Specification, and Architecture into implementable stories.

## Requirements Inventory

### Functional Requirements

- FR1: User can create a new todo by entering text and pressing Enter
- FR2: User can view all existing todos immediately upon opening the application
- FR3: User can toggle a todo between active and completed states
- FR4: User can delete a todo, removing it permanently from the list
- FR5: User can visually distinguish completed todos from active todos at a glance
- FR6: System persists all todos to a PostgreSQL database
- FR7: System preserves todo state (active/completed) across browser refreshes and session restarts
- FR8: System maintains data consistency — UI list always reflects confirmed server state after each operation completes
- FR9: System displays a meaningful empty state when no todos exist
- FR10: System displays a loading state while initially fetching todos from the backend
- FR11: System displays a clear, non-technical error message when an operation fails
- FR12: System preserves user input in the text field when a create operation fails
- FR13: User can perform all CRUD operations on both desktop and mobile devices
- FR14: System renders a responsive layout that adapts to screen size without horizontal scrolling
- FR15: System provides touch-friendly interaction targets on mobile (minimum 44x44px)
- FR16: Backend exposes a REST API supporting create, read, update (toggle), and delete operations for todos
- FR17: Backend validates all incoming request data at the API boundary using Zod schemas
- FR18: Backend returns appropriate HTTP status codes for all operations (200, 201, 204, 400, 404)
- FR19: Backend exposes a health check endpoint that reports application and database connectivity status
- FR20: System starts fully (frontend, backend, PostgreSQL) via a single `docker compose up` command
- FR21: System supports environment configuration via `.env` file with a committed `.env.example` template
- FR22: Docker containers use health checks to report container status
- FR23: System logs are accessible via `docker compose logs`
- FR24: User can perform all actions using keyboard navigation alone
- FR25: System provides visible focus indicators on all interactive elements
- FR26: System uses semantic HTML and proper form labeling for screen reader compatibility
- FR27: System provides a manual retry mechanism when the initial todo fetch fails
- FR28: System updates the UI immediately upon user action (optimistic update) and reverts with error message if server request fails
- FR29: System displays todos in a stable, deterministic order (creation time, newest last)
- FR30: System supports Enter key to submit new todos from the input field
- FR31: System uses semantic HTML as the primary accessibility mechanism; ARIA only where insufficient

### Non-Functional Requirements

- NFR1: All user-initiated CRUD actions must complete with <300ms perceived response time; add/toggle/delete <100ms via optimistic UI
- NFR2: Initial page load (first meaningful paint with todo list visible) must complete within 2 seconds
- NFR3: No unnecessary re-renders — React component updates scoped to changed data only
- NFR4: No visible loading spinners for individual CRUD operations under normal network conditions
- NFR5: All user-supplied input is validated server-side via Zod schemas before processing
- NFR6: Backend is protected against SQL injection through parameterized queries
- NFR7: Frontend sanitizes any rendered content to prevent XSS attacks
- NFR8: CORS is configured to allow only the frontend origin — no wildcard `*` in production
- NFR9: No secrets, credentials, or database connection strings committed to the repository
- NFR10: Application meets WCAG 2.1 AA compliance — validated via automated audits
- NFR11: All interactive elements are reachable and operable via keyboard alone
- NFR12: Color contrast ratios meet AA minimums: 4.5:1 for normal text, 3:1 for large text
- NFR13: Form inputs have associated labels; error messages are programmatically associated with their fields
- NFR14: Application state is consistent after any sequence of operations — no data loss on normal usage
- NFR15: Database persistence survives container restarts (PostgreSQL data on named Docker volume)
- NFR16: Application recovers gracefully from transient backend failures — user sees error message, not blank screen
- NFR17: Docker containers report health status; unhealthy containers detectable via `docker compose ps`
- NFR18: Codebase is understandable by a new developer within 10 minutes
- NFR19: All code passes ESLint and Prettier checks with zero warnings
- NFR20: Test suite runs in under 60 seconds for unit/integration tests (excluding E2E)
- NFR21: No file exceeds ~200 lines; no component exceeds ~80 lines before extraction

### Additional Requirements

From Architecture document:

- AR1: Custom monorepo scaffolding — `create-vite` for frontend, manual Fastify setup for backend, `shared/schemas/` directory
- AR2: Database client: `pg` (node-postgres) + `@nearform/sql` for tagged template literal parameterized queries
- AR3: Shared Zod schemas in `shared/schemas/todo.ts` with TypeScript path aliases (`@shared`) in both workspaces
- AR4: Radix Themes (`@radix-ui/themes`) as UI component library with `<Theme>` wrapper at app root
- AR5: Docker Compose 3-service stack: frontend (nginx), backend (node), db (postgres:16-alpine)
- AR6: Multi-stage Dockerfiles with non-root users for both frontend and backend
- AR7: SQL init script (`db/init.sql`) mounted via `docker-entrypoint-initdb.d/` for automatic schema creation
- AR8: Axios with thin service layer (`todos.service.ts`) for frontend HTTP — unwraps `{ data }` envelope
- AR9: Snapshot-and-revert optimistic update pattern in `TodoList` component
- AR10: `fastify-type-provider-zod` for Fastify route validation and serialization
- AR11: Repository pattern (`todos.repository.ts`) with snake_case→camelCase field mapping
- AR12: Health check endpoint at `/api/health` reporting app and database connectivity
- AR13: Environment configuration via `.env` / `.env.example` with Docker Compose variable injection
- AR14: API response envelope: `{ data: T }` for success, `{ error: string }` for failure
- AR15: ESLint + Prettier configuration in both workspaces with import ordering rules

### UX Design Requirements

- UX-DR1: Card Elevated design direction — white cards on slate-2 page background, subtle box shadows, round checkboxes, borderless input card
- UX-DR2: TodoInput component — borderless card container, Enter-to-submit, auto-focus on load and after submit, preserve typed text on create failure
- UX-DR3: TodoItem component — three-zone layout (round checkbox left, text center, delete icon right), completed state: strikethrough + 0.5 opacity + filled indigo checkbox
- UX-DR4: EmptyState component — warm welcoming message ("What do you need to do?"), input already focused, no "You have no todos" messaging
- UX-DR5: ErrorState component — page-level error for fetch failure, friendly non-technical message + retry button (Radix `Button`), `role="alert"`
- UX-DR6: InlineError component — contextual error text below affected TodoItem card, retry action, `role="alert"` + `aria-live="polite"`
- UX-DR7: TodoListSkeleton component — 3 pulsing placeholder cards matching TodoItem dimensions, `aria-busy="true"`, `aria-label="Loading todos"`
- UX-DR8: State transitions — 150ms ease-out for all discrete transitions (card appear/disappear, checkbox fill, strikethrough, delete reveal, error appear); 1.5s ease-in-out loop for skeleton pulse
- UX-DR9: Color system — indigo accent (checkbox, focus), slate neutral (text, borders), red (error text only), white cards on slate-2 background, no gradients
- UX-DR10: Typography — system font stack (no web fonts), 3-level scale: Title 24px, Body 16px, Helper 14px
- UX-DR11: Spacing — 8px base unit, 640px max-width container centered, 16px horizontal padding, 12px item gap, 24px input bottom margin
- UX-DR12: Responsive — single 640px breakpoint; mobile: full-width + delete always visible + ≥44px touch targets; desktop: centered + hover-to-reveal delete
- UX-DR13: Keyboard navigation — Tab order: input → checkbox → delete per item; Enter/Space to activate; no keyboard traps
- UX-DR14: Screen reader support — `<main>` with `aria-label="Todo list"`, form `aria-label="Add a new todo"`, dynamic `aria-label` on checkbox/delete per item text
- UX-DR15: Touch targets — checkbox and delete button ≥44×44px tap area; input ≥48px height
- UX-DR16: Feedback patterns — success is silent (UI update IS the feedback); errors inline near affected element; no toasts, modals, or banners
- UX-DR17: Button hierarchy — primary (retry: solid indigo), ghost (delete: icon, no background), implicit (Enter to add, checkbox to toggle); no visible "Add" button

### FR Coverage Map

| FR | Epic | Description |
|----|------|-------------|
| FR1 | 3 | Create todo via text + Enter |
| FR2 | 3 | View all todos on load |
| FR3 | 3 | Toggle active/completed |
| FR4 | 3 | Delete todo permanently |
| FR5 | 3 | Visual distinction active vs completed |
| FR6 | 2 | Persist to PostgreSQL |
| FR7 | 2 | State preserved across refreshes |
| FR8 | 2 | Data consistency after operations |
| FR9 | 3 | Meaningful empty state |
| FR10 | 3 | Loading state on fetch |
| FR11 | 3 | Non-technical error messages |
| FR12 | 3 | Preserve input on create failure |
| FR13 | 4 | CRUD on desktop + mobile |
| FR14 | 4 | Responsive layout, no horizontal scroll |
| FR15 | 4 | 44x44px touch targets on mobile |
| FR16 | 2 | REST API for CRUD |
| FR17 | 2 | Zod validation at API boundary |
| FR18 | 2 | Proper HTTP status codes |
| FR19 | 2 | Health check endpoint |
| FR20 | 1, 5 | `docker compose up` starts everything |
| FR21 | 1 | `.env` / `.env.example` config |
| FR22 | 1 | Docker container health checks |
| FR23 | 1 | Logs via `docker compose logs` |
| FR24 | 4, 5 | Keyboard navigation for all actions |
| FR25 | 4, 5 | Visible focus indicators |
| FR26 | 4, 5 | Semantic HTML + form labeling |
| FR27 | 3 | Manual retry on fetch failure |
| FR28 | 3 | Optimistic UI + revert on failure |
| FR29 | 2 | Stable ordering (creation time, newest last) |
| FR30 | 3 | Enter key submits from input |
| FR31 | 4 | Semantic HTML primary, ARIA supplementary |

## Epic List

### Epic 1: Project Setup & DevOps Foundation

Developer can clone the repo, run `docker compose up`, and have a working monorepo with frontend, backend, database, and test infrastructure ready for development.

**FRs:** FR20, FR21, FR22, FR23
**ARs:** AR1, AR3, AR5, AR6, AR7, AR13, AR15
**NFRs:** NFR9, NFR15, NFR17, NFR19
*Maps to: Assignment Step 2 "Project Setup" + Step 3 "Containerize"*

### Epic 2: Backend API & Data Layer

The REST API fully supports CRUD operations on todos with Zod validation, proper status codes, health monitoring, and PostgreSQL persistence — testable independently via API integration tests.

**FRs:** FR6, FR7, FR8, FR16, FR17, FR18, FR19, FR29
**ARs:** AR2, AR10, AR11, AR12, AR14
**NFRs:** NFR5, NFR6, NFR8, NFR14
*Maps to: Assignment Step 2 "Backend"*

### Epic 3: Frontend UI & Core Interactions

Users can create, view, toggle, and delete todos through a polished UI with optimistic updates, empty/loading/error states, graceful error recovery, and the Card Elevated design direction.

**FRs:** FR1, FR2, FR3, FR4, FR5, FR9, FR10, FR11, FR12, FR27, FR28, FR30
**ARs:** AR4, AR8, AR9
**UX-DRs:** UX-DR1–UX-DR11, UX-DR16, UX-DR17
**NFRs:** NFR1, NFR3, NFR4, NFR7, NFR16, NFR21
*Maps to: Assignment Step 2 "Frontend"*

### Epic 4: Accessibility, Responsiveness & E2E Testing

The app works on all devices, meets WCAG AA, is navigable by keyboard and screen reader, and all user journeys are covered by Playwright E2E tests.

**FRs:** FR13, FR14, FR15, FR24, FR25, FR26, FR31
**UX-DRs:** UX-DR12–UX-DR15
**NFRs:** NFR10, NFR11, NFR12, NFR13, NFR2, NFR18, NFR20
*Maps to: Assignment Step 2 "E2E Tests" + Step 4 "QA Activities"*

---

## Epic 1: Project Setup & DevOps Foundation

### Story 1.1: Monorepo Scaffolding & Shared Schema Setup

As a developer,
I want a properly structured monorepo with frontend, backend, shared schemas, and e2e directories,
So that I have a clean foundation to build features on.

**Acceptance Criteria:**

**Given** a freshly cloned repository
**When** I examine the project structure
**Then** I see `frontend/`, `backend/`, `shared/schemas/`, `e2e/`, `db/`, and `docs/` directories
**And** `frontend/` has a working Vite + React + TypeScript scaffold (via `create-vite` react-ts template)
**And** `backend/` has a `package.json` with Fastify and TypeScript dependencies
**And** `shared/schemas/todo.ts` contains Zod schemas (`todoSchema`, `createTodoSchema`, `updateTodoSchema`) with TypeScript types derived via `z.infer<>`
**And** both `frontend/tsconfig.json` and `backend/tsconfig.json` include `@shared` path alias pointing to `../shared`
**And** ESLint + Prettier configs exist in both workspaces with TypeScript-aware rules and import ordering
**And** root `package.json` has workspace scripts that delegate to frontend/backend
**And** `.gitignore` excludes `node_modules/`, `.env`, `dist/`, build outputs

### Story 1.2: Docker Compose & Database Infrastructure

As a developer,
I want to run `docker compose up` and have frontend, backend, and PostgreSQL start with health checks,
So that I have a complete development environment with zero manual setup.

**Acceptance Criteria:**

**Given** the repository is cloned and `.env` is created from `.env.example`
**When** I run `docker compose up`
**Then** three services start: frontend (nginx on port 5173), backend (node on port 3000), db (postgres:16-alpine on port 5432)
**And** PostgreSQL uses a named volume (`pgdata`) for data persistence across restarts
**And** `db/init.sql` creates the `todos` table (id UUID, text TEXT, completed BOOLEAN, created_at TIMESTAMPTZ) automatically via `docker-entrypoint-initdb.d/`
**And** `.env.example` is committed with placeholder values for `DATABASE_URL`, `CORS_ORIGIN`, `PORT`
**And** `.env` is in `.gitignore` and never committed
**And** frontend Dockerfile uses multi-stage build (build → nginx) with non-root user
**And** backend Dockerfile uses multi-stage build (build → node runtime) with non-root user
**And** each container has a health check: frontend (HTTP GET /), backend (HTTP GET /api/health), db (`pg_isready`)
**And** `docker compose logs` shows logs from all services
**And** `docker compose down -v` cleans up volumes for a fresh start

### Story 1.3: Test Infrastructure Setup

As a developer,
I want test frameworks configured and ready for unit, integration, and E2E tests,
So that I can write tests from day one as I build features.

**Acceptance Criteria:**

**Given** the monorepo is set up from Story 1.1
**When** I run `npm test` in `frontend/`
**Then** Vitest runs with `@testing-library/react` available and a sample test passes
**And** frontend test setup includes MSW or fetch mock infrastructure in `src/test-utils/setup.ts`
**When** I run `npm test` in `backend/`
**Then** Vitest runs with Fastify `inject()` available and a sample test passes
**And** backend tests can connect to a test PostgreSQL database
**When** I examine `e2e/`
**Then** Playwright is configured with `playwright.config.ts` pointing to `localhost:5173`
**And** a sample E2E test exists that can be run against the Docker Compose stack
**And** `npm run test` scripts exist in root `package.json` delegating to both workspaces

---

## Epic 2: Backend API & Data Layer

### Story 2.1: Health Check & API Skeleton

As a developer,
I want a running Fastify server with a health check endpoint and CORS configured,
So that I can verify the backend is reachable before building features.

**Acceptance Criteria:**

**Given** the backend service is running
**When** I send `GET /api/health`
**Then** I receive `200 OK` with `{ status: "ok" }` response
**And** Fastify is configured with `@fastify/cors` allowing the frontend origin from env
**And** all routes are prefixed under `/api`
**And** the server listens on the port from `PORT` env variable (default 3000)
**And** request/response logging is enabled via Fastify's built-in logger

### Story 2.2: Todo CRUD API with Validation

As a frontend developer,
I want REST endpoints for creating, reading, updating, and deleting todos,
So that the UI can manage todos through a well-defined API contract.

**Acceptance Criteria:**

**Given** the API server is running with database connected
**When** I send `POST /api/todos` with `{ "text": "Buy milk" }`
**Then** I receive `201 Created` with the full todo object (id, text, completed: false, created_at)
**And** the todo ID is a UUID v4

**Given** todos exist in the database
**When** I send `GET /api/todos`
**Then** I receive `200 OK` with an array of all todos ordered by `created_at ASC` (oldest first)

**Given** a todo exists with a known ID
**When** I send `PATCH /api/todos/:id` with `{ "completed": true }`
**Then** I receive `200 OK` with the updated todo object
**And** only the provided fields are updated

**Given** a todo exists with a known ID
**When** I send `DELETE /api/todos/:id`
**Then** I receive `204 No Content`
**And** the todo is permanently removed from the database

**Given** I send `POST /api/todos` with `{ "text": "" }` (empty string)
**When** Zod validation runs
**Then** I receive `400 Bad Request` with a structured error body describing the validation failure

**Given** I send any request with an ID that doesn't exist
**When** the handler queries the database
**Then** I receive `404 Not Found`

### Story 2.3: Database Repository & Integration Tests

As a developer,
I want a repository layer abstracting PostgreSQL queries with parameterized SQL,
So that data access is testable, secure from injection, and decoupled from route handlers.

**Acceptance Criteria:**

**Given** the repository module `backend/src/repositories/todo.repository.ts` exists
**When** I call its methods (`findAll`, `findById`, `create`, `update`, `remove`)
**Then** each method uses `@nearform/sql` for parameterized queries (no string interpolation)
**And** `findAll` returns todos ordered by `created_at ASC`
**And** `create` generates a UUID v4 and sets `completed: false`, `created_at: NOW()`
**And** `update` returns `null` if the ID doesn't exist
**And** `remove` returns `false` if the ID doesn't exist

**Given** the test database is available
**When** I run backend integration tests
**Then** API integration tests exercise all CRUD endpoints via Fastify `inject()`
**And** each test cleans up its data (transactions or truncation)
**And** tests validate response status codes, body shapes, and persistence

---

## Epic 3: Frontend UI & Core Interactions

### Story 3.1: API Client & Todo Context Provider

As a developer,
I want a centralized API client and React context for todo state management,
So that all components share consistent data and the UI layer is decoupled from fetch logic.

**Acceptance Criteria:**

**Given** `frontend/src/api/todoApi.ts` exists
**When** I inspect its exports
**Then** it exposes `fetchTodos()`, `createTodo(text)`, `toggleTodo(id, completed)`, `deleteTodo(id)` functions
**And** each function calls the correct REST endpoint with proper method and headers
**And** errors are caught and re-thrown with user-friendly messages (not raw HTTP errors)
**And** the base URL is read from `VITE_API_URL` env variable

**Given** `frontend/src/context/TodoContext.tsx` exists
**When** the `TodoProvider` mounts
**Then** it fetches all todos on initial load
**And** exposes `todos`, `loading`, `error`, `addTodo`, `toggleTodo`, `deleteTodo`, `retry` via context
**And** unit tests verify the context provides correct state transitions using mock API

### Story 3.2: Todo List & Empty/Loading/Error States

As a user,
I want to see my todos displayed as a list, with clear feedback when loading, empty, or on error,
So that I always understand the current state of my data.

**Acceptance Criteria:**

**Given** the app is fetching todos
**When** the API call is in progress
**Then** a loading spinner or skeleton is displayed (not a blank screen)

**Given** the API returns an empty array
**When** the list renders
**Then** I see a friendly empty state message (e.g., "No todos yet — add one above!") with a subtle illustration or icon
**And** the empty state follows UX-DR9 (meaningful empty state)

**Given** the API returns todos
**When** the list renders
**Then** each todo displays its text with a round checkbox on the left and a delete icon on the right
**And** completed todos show strikethrough text with reduced opacity (UX-DR5)
**And** todos are rendered in `created_at ASC` order (oldest first, newest at bottom)

**Given** the API fetch fails
**When** the error state renders
**Then** I see a non-technical error message (UX-DR10) with a "Retry" button (solid indigo, UX-DR17)
**And** clicking Retry re-fetches todos

**And** the `TodoList`, `TodoItem`, `EmptyState`, and `ErrorState` components have unit tests

### Story 3.3: Add Todo with Input Field

As a user,
I want to type a todo and press Enter to add it,
So that I can quickly capture tasks without clicking buttons.

**Acceptance Criteria:**

**Given** I see the todo input field at the top of the card
**When** I type text and press Enter
**Then** the todo is added optimistically to the bottom of the list immediately
**And** the input field is cleared
**And** a `POST /api/todos` request is sent in the background

**Given** I press Enter with an empty or whitespace-only input
**When** validation runs
**Then** nothing happens (no API call, no empty todo added)

**Given** I type a todo and the API call fails after optimistic add
**When** the error is caught
**Then** the optimistically added todo is removed from the list
**And** the text I typed is restored in the input field (FR12 — preserve input on failure)
**And** a non-technical error toast/message is shown

**And** the input has a placeholder "Add a new todo..." (UX-DR7)
**And** there is no visible "Add" button — Enter is the only submission method (UX-DR17)
**And** the `AddTodo` component has unit tests covering success, empty input, and failure-with-rollback

### Story 3.4: Toggle & Delete with Optimistic Updates

As a user,
I want to toggle a todo's completion and delete todos with instant visual feedback,
So that the app feels fast and responsive even on slow connections.

**Acceptance Criteria:**

**Given** I see an active (uncompleted) todo
**When** I click the round checkbox
**Then** the todo immediately shows as completed (strikethrough, reduced opacity) via optimistic update
**And** a `PATCH /api/todos/:id` request is sent with `{ completed: true }`
**And** if the API fails, the toggle reverts and a non-technical error message appears

**Given** I see a completed todo
**When** I click the round checkbox
**Then** the todo immediately reverts to active state via optimistic update
**And** a `PATCH /api/todos/:id` request is sent with `{ completed: false }`

**Given** I see any todo
**When** I click the delete icon (ghost button, no background — UX-DR17)
**Then** the todo is immediately removed from the list via optimistic update
**And** a `DELETE /api/todos/:id` request is sent
**And** if the API fails, the todo reappears in its original position and an error message shows

**And** unit tests cover optimistic success, optimistic rollback on failure for both toggle and delete

### Story 3.5: Card Elevated Layout & Design System

As a user,
I want the app styled with the Card Elevated design — white card on a subtle background, proper spacing, and indigo accents,
So that the todo app looks polished and professional.

**Acceptance Criteria:**

**Given** the app renders
**When** I view the page
**Then** I see a white elevated card (subtle shadow) centered on a `slate-2` background
**And** the card has a max-width of 640px and is horizontally centered
**And** the app title "Todo App" appears in the card header with `font-weight: 600`
**And** Radix Themes is the base UI framework with `@radix-ui/themes` imported
**And** CSS modules are used for custom overrides (e.g., `TodoItem.module.css`)
**And** spacing follows 8px grid (UX-DR4)
**And** the indigo accent color is used for interactive elements (checkbox fill, retry button)
**And** system font stack is used (UX-DR3)
**And** no horizontal scrollbar appears at any viewport width
**And** the visual hierarchy matches: card header → input → todo list → empty state

---

## Epic 4: Accessibility, Responsiveness & E2E Testing

### Story 4.1: Responsive Layout & Touch Targets

As a mobile user,
I want the todo app to work seamlessly on my phone and tablet,
So that I can manage todos on any device without layout issues.

**Acceptance Criteria:**

**Given** I view the app on a viewport ≤ 480px (mobile)
**When** the layout renders
**Then** the card fills the full width with 16px horizontal padding (no side margins)
**And** the card shadow is removed on mobile for an edge-to-edge feel
**And** no horizontal scrollbar appears at any width

**Given** I view the app on a viewport between 481px and 768px (tablet)
**When** the layout renders
**Then** the card has side margins and max-width of 640px

**Given** any interactive element (checkbox, delete button, input)
**When** I measure its touch target
**Then** it is at least 44×44px on viewports ≤ 768px (FR15, UX-DR13)

**And** the responsive breakpoints use CSS media queries (no JS-based detection)
**And** font sizes remain readable (minimum 16px body text) on all viewports
**And** unit/visual tests verify layout at 320px, 480px, 768px, and 1024px widths

### Story 4.2: Keyboard Navigation & Focus Management

As a keyboard-only user,
I want to navigate and operate every feature using only the keyboard,
So that I can use the app without a mouse or touch input.

**Acceptance Criteria:**

**Given** I load the app
**When** I press Tab
**Then** focus moves to the input field first, then through each todo's checkbox and delete button in DOM order
**And** every focusable element has a visible focus indicator (2px solid indigo outline with 2px offset, UX-DR14)

**Given** focus is on a todo checkbox
**When** I press Space or Enter
**Then** the todo's completed state toggles (same as click)

**Given** focus is on a delete button
**When** I press Enter or Space
**Then** the todo is deleted (same as click)

**Given** focus is on the input field
**When** I press Enter with text
**Then** the todo is added (same as Story 3.3)

**And** focus is never trapped — Escape does not close or remove anything unexpectedly
**And** after deleting a todo, focus moves to the next todo item (or input if last)
**And** all interactive elements use native HTML elements (`<button>`, `<input>`, `<label>`) not `<div>` with click handlers

### Story 4.3: Semantic HTML & Screen Reader Support

As a screen reader user,
I want the app to use proper semantic markup and ARIA attributes,
So that I can understand and interact with the app through assistive technology.

**Acceptance Criteria:**

**Given** the app HTML is rendered
**When** I inspect the DOM
**Then** the page has a `<main>` landmark wrapping the todo card
**And** the input has a `<label>` (visible or `sr-only`) associated via `htmlFor`/`id`
**And** the todo list uses `<ul>` with `<li>` for each todo item
**And** checkboxes use `<input type="checkbox">` with `aria-label` including the todo text (e.g., `aria-label="Toggle: Buy milk"`)
**And** delete buttons have `aria-label` (e.g., `aria-label="Delete: Buy milk"`)
**And** the loading state announces via `aria-live="polite"` or `role="status"`
**And** error messages use `role="alert"` for immediate screen reader announcement
**And** semantic HTML is primary, ARIA is supplementary only (FR31, UX-DR15)

**Given** I run `axe-core` accessibility audit against the page
**When** the audit completes
**Then** zero violations are reported at WCAG 2.1 AA level
**And** color contrast ratios meet 4.5:1 for normal text and 3:1 for large text

### Story 4.4: Playwright E2E Test Suite

As a QA engineer,
I want comprehensive E2E tests covering all user journeys,
So that regressions are caught automatically before deployment.

**Acceptance Criteria:**

**Given** the Docker Compose stack is running
**When** I run `npx playwright test` from `e2e/`
**Then** the following test scenarios pass:

- **Happy path**: Add a todo → see it in list → toggle complete → see strikethrough → delete → see empty state
- **Multiple todos**: Add 3 todos → verify order (oldest first) → toggle middle one → delete first one → verify remaining
- **Empty input**: Press Enter with empty input → no todo created, no API call
- **Persistence**: Add a todo → refresh page → todo still present
- **Error recovery**: Simulate API failure → see error state → click Retry → data loads
- **Keyboard flow**: Tab to input → type → Enter → Tab to checkbox → Space to toggle → Tab to delete → Enter to delete
- **Responsive**: Run critical path test at 375px (mobile) and 1024px (desktop) viewports

**And** tests use Playwright's locator API with accessible selectors (`getByRole`, `getByLabel`, `getByText`)
**And** tests do NOT use `data-testid` unless no accessible selector exists
**And** each test is independent (clean database state via API call or DB reset before each)
**And** test results output in both console and HTML report formats

---

## Epic 5: Quality Assurance, Documentation & Framework Comparison

Developer has validated test coverage meets thresholds, accessibility is audited with zero critical violations, project documentation is complete with setup instructions and AI integration log, and a framework comparison document demonstrates alternative technology evaluation.

**FRs:** FR20, FR24-FR26
**NFRs:** NFR10, NFR18, NFR19, NFR20
**PRD Deliverables:** QA Reports, Documentation section

### Story 5.1: Test Coverage Validation & Reporting

As a developer,
I want to run coverage reports and verify ≥70% meaningful coverage across backend and frontend,
So that I can prove the test suite is comprehensive and identify untested critical paths.

**Acceptance Criteria:**

**Given** the test suite is configured with Vitest
**When** I run `npm run test:coverage` in both `frontend/` and `backend/`
**Then** Vitest generates coverage reports (lcov + text summary)
**And** backend coverage is ≥75% for route handlers and repository logic
**And** frontend coverage is ≥60% for components and service layer
**And** overall project coverage is ≥70%
**And** coverage scripts are added to root `package.json`
**And** uncovered critical paths are identified and tests added to fill gaps
**And** trivial/padding tests are NOT added — only meaningful coverage

### Story 5.2: Accessibility Audit & WCAG Compliance

As a QA engineer,
I want to run automated accessibility audits and confirm zero critical WCAG AA violations,
So that the application is usable by people with disabilities.

**Acceptance Criteria:**

**Given** the app is running in a browser
**When** I run axe-core via Playwright
**Then** zero critical or serious WCAG 2.1 AA violations are reported
**And** color contrast ratios meet 4.5:1 for normal text and 3:1 for large text
**And** all form inputs have associated labels
**And** all interactive elements are keyboard accessible
**And** an accessibility audit E2E test exists in `e2e/tests/` that runs axe-core
**And** any violations found are fixed in the source code
**And** audit results are documented (pass/fail summary)

### Story 5.3: Project README & Setup Documentation

As a new developer,
I want a comprehensive root README with setup instructions and project overview,
So that I can understand and run the project within 10 minutes.

**Acceptance Criteria:**

**Given** a developer clones the repository
**When** they read the root `README.md`
**Then** they find: project overview, tech stack summary, prerequisites (Node 20+, Docker)
**And** setup instructions: `cp .env.example .env && docker compose up`
**And** development workflow: how to run frontend/backend individually, how to run tests
**And** project structure explanation (frontend/, backend/, shared/, e2e/, docs/)
**And** available npm scripts documented
**And** link to architecture docs and PRD for deeper context
**And** the README replaces the boilerplate Vite README in `frontend/`

### Story 5.4: AI Integration Log

As a project evaluator,
I want documentation of how AI assisted the development process,
So that I can understand the AI-human collaboration patterns and their effectiveness.

**Acceptance Criteria:**

**Given** the project is complete
**When** I read `docs/ai-integration-log.md`
**Then** I find documented entries covering:
  - Which development tasks used AI assistance and which prompts were effective
  - MCP server usage (if any) — which servers, how they helped
  - Test generation — what AI created, what it missed, what required human correction
  - Debugging with AI — specific cases where AI helped resolve issues
  - Limitations encountered — where human expertise was critical
  - How the BMAD method guided the implementation process
**And** entries are honest and specific (not generic platitudes)
**And** the log demonstrates reflective practice, not just a task list

### Story 5.5: Framework Comparison Document

As a project evaluator,
I want a framework comparison document evaluating alternative technology choices,
So that I can understand why the chosen stack was selected over alternatives.

**Acceptance Criteria:**

**Given** the project uses React/Vite, Fastify, and PostgreSQL
**When** I read `docs/framework-comparison.md`
**Then** I find comparison of at least 2 alternatives per layer:
  - Frontend: React vs Vue vs Svelte (or similar)
  - Backend: Fastify vs Express vs Hono (or similar)
  - Database: PostgreSQL vs SQLite vs MongoDB (or similar)
**And** each comparison includes: performance characteristics, developer experience, ecosystem maturity, suitability for this project
**And** a clear rationale explains why the chosen stack was selected
**And** trade-offs of the chosen approach are honestly documented
**And** the document is concise (not a 20-page research paper)
