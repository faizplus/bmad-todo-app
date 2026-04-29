---
stepsCompleted:
  - step-01-init
  - step-02-discovery
  - step-02b-vision
  - step-02c-executive-summary
  - step-03-success
  - step-04-journeys
  - step-05-domain-skipped
  - step-06-innovation-skipped
  - step-07-project-type
  - step-08-scoping
  - step-09-functional
  - step-10-nonfunctional
  - step-11-polish
  - step-12-complete
releaseMode: phased
inputDocuments:
  - project-context.md
  - inline-prd-description (user-provided)
documentCounts:
  briefs: 0
  research: 0
  projectDocs: 0
  projectContext: 1
  userProvided: 1
classification:
  projectType: web_app
  domain: general
  complexity: low
  projectContext: greenfield
workflowType: 'prd'
---

# Product Requirements Document - bmad-todo-app

**Author:** Faiz
**Date:** 2026-04-29

## Executive Summary

A minimal, full-stack todo application designed to deliver immediate usability with zero cognitive load. Users open the app, see their tasks (or an empty state), and act — no login, no onboarding, no explanation required. Every interaction (create, complete, delete) responds instantly and predictably. The product targets anyone who wants a distraction-free task tracker that stays out of their way.

The application serves a dual purpose: as a product, it provides frictionless personal task management; as an engineering artifact, it demonstrates disciplined spec-driven development from PRD through architecture to tested, containerized deployment using the BMAD method.

The technical foundation — React 18/Vite frontend, Fastify/TypeScript backend, PostgreSQL database, Docker Compose orchestration — is deliberately constrained to enforce simplicity while maintaining production-grade quality: strict TypeScript, Zod validation at all boundaries, comprehensive testing (Vitest + Playwright), and zero manual deployment steps.

### What Makes This Special

This is not a feature play. The differentiator is **intentional constraint** — every feature excluded (auth, prioritization, deadlines, notifications, collaboration) is a deliberate design decision that preserves the core experience: "I think it, it happens." The product feels complete not despite its minimal scope, but because of it.

The engineering differentiator is equally deliberate: a structured, traceable path from requirements to working software, with QA built in from day one — not bolted on after. The result is a system that is simple to use, simple to understand, and simple to extend.

## Project Classification

- **Project Type:** Web Application (Single-Page App)
- **Domain:** General / Productivity
- **Complexity:** Low — standard CRUD, well-understood problem space, no regulatory or compliance concerns
- **Project Context:** Greenfield — new build with pre-established technical standards and conventions

## Success Criteria

### User Success

- A first-time user can create, complete, and delete a todo within 30 seconds of opening the app — zero instructions, zero onboarding
- No cognitive delay between intent and action — the user never pauses to "figure out" anything
- All CRUD interactions feel instantaneous: <100ms perceived for add/toggle/delete (optimistic UI updates), hard ceiling of <300ms perceived response
- No visible loading spinners for normal actions; no perceptible lag between click and result
- If the user notices delay, the interaction has failed its intent — regardless of backend latency

### Business Success

- The project demonstrates end-to-end spec-driven development discipline using the BMAD method
- Proof = "Nothing exists in code that cannot be traced back to a declared requirement"
- The entire system (PRD → architecture → code → tests → deployment) is traceable and auditable
- The application is understandable by a new developer in under 10 minutes
- All BMAD artifacts (project brief, architecture docs, stories with acceptance criteria) are complete and published

### Technical Success

- Full CRUD functionality is stable across browser refreshes and session restarts — no hidden state inconsistencies
- UI remains consistent and polished across all states: empty, loading, error, populated
- PRD → story → implementation → test traceability for every feature — no ad-hoc endpoints, no random features
- API design matches architectural spec exactly
- Application starts via single command: `docker compose up` with zero manual steps
- All core user flows covered by unit, integration, and E2E tests — tests map directly to acceptance criteria
- Backend exposes a health check endpoint; Docker containers report health status
- Dockerfiles use multi-stage builds, non-root users, and container-level health checks
- Environment configuration supports dev/test via environment variables and compose profiles (`.env.example` provided, `.env` not committed)

### Quality & Compliance

- Zero critical WCAG AA violations — semantic HTML, proper labels, keyboard navigation, audited via Lighthouse or axe-core (automated through Playwright)
- Security review completed — code reviewed for XSS, injection, and common vulnerabilities; findings documented with remediations
- Performance analysis completed — application profiled via Chrome DevTools or equivalent; results documented
- ≥70% meaningful test coverage overall; target 75–80% for backend logic, 60–70% for frontend
- Coverage prioritizes critical user flows over raw line count — no padding with trivial tests
- Zero critical UX-breaking bugs in core CRUD flows
- ≥5 passing Playwright E2E tests covering all core user journeys
- Sub-300ms perceived response time for all user-facing actions

## Deliverables

### BMAD Artifacts

- Refined PRD (this document)
- Project brief
- Architecture design document (API contracts, component structure, data model)
- Epics and stories with acceptance criteria
- Test strategy integrated into story definitions

### Application

- Working full-stack todo app (React frontend + Fastify backend + PostgreSQL)
- Unit and integration test suites (Vitest)
- E2E test suite (Playwright, ≥5 tests)
- Dockerfiles (multi-stage, non-root, health checks) and `docker-compose.yml`
- Application fully operational via `docker compose up`

### QA Reports

- Test coverage report (≥70% meaningful coverage)
- Accessibility audit results (WCAG AA, zero critical violations)
- Security review findings and remediations
- Performance analysis documentation

### Documentation

- README with setup instructions and project overview
- AI Integration Log documenting:
  - Agent usage: which tasks used AI assistance, effective prompts
  - MCP server usage: which servers, how they helped
  - Test generation: AI-assisted test creation, what it missed
  - Debugging with AI: cases where AI helped resolve issues
  - Limitations encountered: where human expertise was critical
- Documentation of how BMAD guided the implementation

## Product Scope

### MVP — Minimum Viable Product

- Create a todo (text input + Enter)
- View all todos (immediate list on app load)
- Toggle todo completion (visual distinction: active vs. completed)
- Delete a todo (immediate removal)
- Polished empty state, loading state, and error state
- Responsive layout (desktop + mobile)
- Persistent storage (PostgreSQL) — data survives refresh/restart
- Health check endpoint (`/health`) on backend
- Dockerized deployment with multi-stage builds, non-root users, container health checks
- Environment configuration via `.env` / `.env.example` with compose profiles for dev/test
- Full test suite (Vitest unit/integration + Playwright E2E)
- WCAG AA accessible (semantic HTML, labels, keyboard navigation)

### Growth Features (Post-MVP)

- Drag-and-drop reordering
- Categories, tags, or basic filtering beyond completion status
- Batch operations (complete all, delete completed)
- Keyboard shortcuts for power users
- Dark mode / theme support

### Vision (Future)

- User authentication and personal accounts
- Multi-user / collaboration
- Task prioritization, deadlines, due dates
- Notifications and reminders
- Offline-first with sync
- Real-time updates via WebSocket
- Analytics dashboard

### Explicit Exclusions (Not in MVP)

- No authentication or user accounts
- No multi-user support or collaboration
- No prioritization, deadlines, or due dates
- No notifications or reminders
- No drag-and-drop reordering
- No rich text formatting
- No categories, tags, or filters beyond completion status
- No offline-first sync
- No WebSocket / real-time collaboration
- No analytics or dashboards
- No backend complexity beyond simple CRUD persistence

### MVP Strategy & Philosophy

**MVP Approach:** Problem-solving MVP — the minimum that validates two things simultaneously: (1) a user can manage tasks without friction, and (2) the BMAD spec-driven process produces traceable, tested, deployable software.

**Resource Model:** Solo developer. No coordination overhead, but no parallel workstreams either. Every decision must be simple enough to reason about alone. This reinforces the constraint: if it's hard to explain, it's too complex for this project.

**Core User Journeys Supported:**
- Alex (Happy Path) — full CRUD with instant feedback
- Alex (Edge Cases) — error recovery, empty state, mobile usage
- Sam (Developer) — one-command deploy, traceable architecture, readable codebase

### Risk Mitigation Strategy

**Technical Risk (Low–Moderate):**
- Stack is well-understood, but integration points (frontend ↔ API ↔ PostgreSQL, Docker networking, state synchronization) carry realistic implementation risk
- Mitigation: Build and test each integration layer incrementally. Validate API contracts before wiring the frontend. Test Docker networking early, not last.

**Process Risk (Primary Concern):**
- Maintaining strict PRD → architecture → stories → implementation → tests traceability without deviation is the core evaluation axis
- Mitigation: Every feature traces to a story. Every story traces to the PRD. No code exists without a documented requirement. Review traceability at each milestone.

**Scope Risk (Low, with Overengineering Trap):**
- Feature scope risk is low due to tight exclusions; secondary risk is architectural overengineering
- Mitigation: Apply the simplest-thing-that-works principle. Question every abstraction: does this serve the MVP, or is it anticipating a future that isn't scoped?

## User Journeys

### Journey 1: Alex — First-Time User (Happy Path)

**Who:** Alex, a freelancer who's tired of bloated productivity tools. Just wants to track today's tasks without signing up for anything.

**Opening Scene:** Alex opens the app URL for the first time. No login screen. No "sign up free" modal. Just a clean interface with an empty state message and an input field.

**Rising Action:** Alex types "Finish client proposal" and presses Enter. The todo appears instantly in the list. They add two more: "Buy groceries" and "Schedule dentist." Each appears the moment they hit Enter. No delay, no spinner, no confirmation dialog.

**Climax:** Alex finishes the proposal, clicks the todo — it crosses out immediately with a visual distinction. That felt *good*. No page reload, no animation delay. They delete "Schedule dentist" (already done) — it vanishes. The list now shows exactly what's left.

**Resolution:** Alex closes the browser, comes back hours later. Everything is exactly as they left it. One active task, one completed. They think: "This just works." They never read a single instruction.

### Journey 2: Alex — Error Recovery & Edge Cases

**Who:** Same Alex. But today, things aren't perfect.

**Opening Scene:** Alex opens the app on their phone while commuting. The connection is spotty.

**Rising Action:** Alex tries to add a todo but the request fails. Instead of a blank screen or cryptic error, they see a clear, friendly error message. The input isn't cleared — their text is preserved. They try again when signal improves — it works.

**Climax:** Alex accidentally deletes a todo they didn't mean to. It's gone — there's no undo (MVP scope). They pause, then re-add it. It takes 3 seconds. Not ideal, but not disruptive. The app never crashed, never showed a broken state.

**Resolution:** Alex also opens the app to find zero todos. The empty state is clear and inviting — not a blank void. It says something that communicates "add your first task" without being patronizing. Alex never felt lost, even when things went sideways.

### Journey 3: Sam — The Developer (Deploy & Understand)

**Who:** Sam, a developer evaluating the codebase as a reference project or picking it up to extend.

**Opening Scene:** Sam clones the repo and reads the README. Setup instructions are clear: `docker compose up`. They run it. Frontend, backend, and PostgreSQL all start. The app is running locally.

**Rising Action:** Sam explores the codebase. The structure is obvious: `frontend/`, `backend/`, `e2e/`. They open a route file — it maps directly to a story in the docs. They check the tests — each test file maps to a feature. The PRD → architecture → code → test chain is visible.

**Climax:** Sam runs `npm test` — all tests pass. They run the E2E suite — Playwright tests cover every core flow. They check Docker health — containers report healthy. Sam thinks: "I can understand this entire system in 10 minutes."

**Resolution:** Sam adds a small feature. The patterns are clear, the conventions are consistent, and the test infrastructure is already in place. The codebase doesn't fight them.

### Journey Requirements Summary

| Journey | Capabilities Revealed |
|---------|----------------------|
| Alex (Happy Path) | Instant CRUD, optimistic UI, persistent storage, zero-onboarding UX, responsive layout |
| Alex (Edge Cases) | Error states, input preservation on failure, empty state design, mobile responsiveness, graceful degradation |
| Sam (Developer) | README + setup docs, Docker one-command deploy, traceable architecture, test coverage, health checks, clear project structure |

## Web Application Specific Requirements

### Project-Type Overview

Single-Page Application (SPA) built with React 18 and Vite. All routing and state management happen client-side. The backend is a REST API (Fastify) — no server-side rendering, no real-time channels, no public discovery requirements. The app is a private productivity tool, not a content platform.

### Browser Support Matrix

| Browser | Supported Versions |
|---------|-------------------|
| Chrome | Latest 2 versions |
| Firefox | Latest 2 versions |
| Safari | Latest 2 versions |
| Edge | Latest 2 versions |
| Internet Explorer | Not supported |

Target: modern evergreen browsers only. No polyfills for legacy browsers.

### Responsive Design

- Mobile-first layout approach
- Fully responsive UI — functional and usable on both desktop and mobile
- No separate mobile app or PWA — responsive web only
- Touch-friendly interaction targets on mobile (minimum 44x44px tap targets)

### Performance Targets

See NFR1–NFR4 for measurable performance requirements. Summary: all CRUD actions <300ms perceived (add/toggle/delete <100ms via optimistic UI), initial load <2s, no unnecessary re-renders, no loading spinners for normal operations.

### SEO Strategy

- Not applicable — application is not intended for indexing or public discovery
- No SSR, no meta tag optimization, no sitemap, no structured data
- Default Vite HTML template is sufficient

### Real-Time Requirements

- None — all interactions are standard request/response via REST API
- No WebSockets, Server-Sent Events, or polling
- Data loads on page open; state updates on user action

### Accessibility (WCAG 2.1 AA)

This section provides web-specific accessibility context. Functional capabilities are defined in FR24–FR26/FR31; quality attributes in NFR10–NFR13.

- Semantic HTML as the primary mechanism (heading hierarchy, landmarks, lists); ARIA only where semantic HTML is insufficient
- Keyboard navigation — all actions reachable without a mouse, visible focus indicators
- Proper form labeling (`<label>` elements, `aria-label` where needed)
- Screen reader compatibility — meaningful alt text, ARIA roles where needed
- Validated using Lighthouse and/or axe-core (automated via Playwright)
- Color contrast ratios meet AA minimums (4.5:1 normal text, 3:1 large text)

### Implementation Considerations

- Use Vite's built-in dev server with HMR for development
- Production build via `vite build` — static assets served from Docker container
- API calls via Axios with a simple service layer — lightweight, consistent error handling, and request/response interceptors if needed
- Error boundaries at the app level to catch unhandled React errors gracefully
- CSS modules or single CSS file per component — no CSS-in-JS runtime overhead

## Functional Requirements

### Todo Management

- **FR1:** User can create a new todo by entering text and pressing Enter
- **FR2:** User can view all existing todos immediately upon opening the application
- **FR3:** User can toggle a todo between active and completed states
- **FR4:** User can delete a todo, removing it permanently from the list
- **FR5:** User can visually distinguish completed todos from active todos at a glance

### Data Persistence & Consistency

- **FR6:** System persists all todos to a PostgreSQL database
- **FR7:** System preserves todo state (active/completed) across browser refreshes and session restarts
- **FR8:** System maintains data consistency — the UI list always reflects the confirmed server state after each operation completes; no duplicate entries from rapid actions, no stale items after deletion, no completed/active status mismatches between UI and database

### User Interface States

- **FR9:** System displays a meaningful empty state when no todos exist, guiding the user to create their first task
- **FR10:** System displays a loading state while initially fetching todos from the backend
- **FR11:** System displays a clear, non-technical error message when an operation fails
- **FR12:** System preserves user input in the text field when a create operation fails, so the user can retry without retyping

### Responsive Experience

- **FR13:** User can perform all CRUD operations on both desktop and mobile devices
- **FR14:** System renders a responsive layout that adapts to screen size without horizontal scrolling
- **FR15:** System provides touch-friendly interaction targets on mobile (minimum 44x44px)

### API & Backend

- **FR16:** Backend exposes a REST API supporting create, read, update (toggle), and delete operations for todos
- **FR17:** Backend validates all incoming request data at the API boundary using Zod schemas
- **FR18:** Backend returns appropriate HTTP status codes for all operations (200, 201, 204, 400, 404)
- **FR19:** Backend exposes a health check endpoint that reports application and database connectivity status

### Deployment & Operations

- **FR20:** System starts fully (frontend, backend, PostgreSQL) via a single `docker compose up` command
- **FR21:** System supports environment configuration via `.env` file with a committed `.env.example` template
- **FR22:** Docker containers use health checks to report container status
- **FR23:** System logs are accessible via `docker compose logs`

### Accessibility

- **FR24:** User can perform all actions using keyboard navigation alone (no mouse required)
- **FR25:** System provides visible focus indicators on all interactive elements
- **FR26:** System uses semantic HTML and proper form labeling for screen reader compatibility

### Error Recovery & Resilience

- **FR27:** System provides a manual retry mechanism when the initial todo fetch fails, without requiring a full page refresh
- **FR28:** System updates the UI immediately upon user action (optimistic update) and reverts the change with an error message if the server request fails

### Ordering & Display

- **FR29:** System displays todos in a stable, deterministic order (creation time, newest last) that is consistent across page refreshes

### Interaction Specifics

- **FR30:** System supports Enter key to submit new todos from the input field
- **FR31:** System uses semantic HTML as the primary accessibility mechanism; ARIA attributes are used only where semantic HTML is insufficient

## Non-Functional Requirements

### Performance

- **NFR1:** All user-initiated CRUD actions must complete with <300ms perceived response time; add/toggle/delete should feel instantaneous (<100ms perceived via optimistic UI)
- **NFR2:** Initial page load (first meaningful paint with todo list visible) must complete within 2 seconds on standard broadband
- **NFR3:** No unnecessary re-renders — React component updates are scoped to the changed data only
- **NFR4:** No visible loading spinners for individual CRUD operations under normal network conditions

### Security

- **NFR5:** All user-supplied input is validated server-side via Zod schemas before processing — no raw input reaches the database
- **NFR6:** Backend is protected against SQL injection through parameterized queries (no string concatenation in SQL)
- **NFR7:** Frontend sanitizes any rendered content to prevent XSS attacks
- **NFR8:** CORS is configured to allow only the frontend origin — no wildcard `*` in production
- **NFR9:** No secrets, credentials, or database connection strings are committed to the repository — environment variables only

### Accessibility

- **NFR10:** Application meets WCAG 2.1 AA compliance — validated via automated Lighthouse or axe-core audits
- **NFR11:** All interactive elements are reachable and operable via keyboard alone
- **NFR12:** Color contrast ratios meet AA minimums: 4.5:1 for normal text, 3:1 for large text
- **NFR13:** Form inputs have associated labels; error messages are programmatically associated with their fields

### Reliability

- **NFR14:** Application state is consistent after any sequence of operations — no data loss on normal usage patterns
- **NFR15:** Database persistence survives container restarts (PostgreSQL data stored on a named Docker volume)
- **NFR16:** Application recovers gracefully from transient backend failures — user sees an error message, not a blank screen or crash
- **NFR17:** Docker containers report health status; unhealthy containers are detectable via `docker compose ps`

### Maintainability

- **NFR18:** Codebase is understandable by a new developer within 10 minutes — clear project structure, consistent patterns, no hidden magic
- **NFR19:** All code passes ESLint and Prettier checks with zero warnings
- **NFR20:** Test suite runs in under 60 seconds for unit/integration tests (excluding E2E)
- **NFR21:** No file exceeds ~200 lines; no component exceeds ~80 lines before extraction
