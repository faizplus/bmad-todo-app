# Story 5.5: Framework Comparison Document

Status: ready-for-dev

## Story

As a project evaluator,
I want a framework comparison document evaluating alternative technology choices,
So that I can understand why the chosen stack was selected over alternatives.

## Acceptance Criteria

1. **Given** the project uses React/Vite, Fastify, and PostgreSQL, **When** I read `docs/framework-comparison.md`, **Then** I find comparison of at least 2 alternatives per layer:
   - Frontend: React vs Vue vs Svelte (or similar)
   - Backend: Fastify vs Express vs Hono (or similar)
   - Database: PostgreSQL vs SQLite vs MongoDB (or similar)
2. **Given** the comparison document, **When** I read each framework comparison, **Then** each includes: performance characteristics, developer experience, ecosystem maturity, suitability for this project
3. **Given** the comparison document, **When** I look for rationale, **Then** a clear rationale explains why the chosen stack was selected
4. **Given** the comparison document, **When** I look for trade-offs, **Then** trade-offs of the chosen approach are honestly documented
5. **Given** the comparison document, **When** I assess its length, **Then** the document is concise (not a 20-page research paper)

## Tasks / Subtasks

- [ ] Task 1: Create document structure and introduction (AC: #1, #5)
  - [ ] 1.1 Create `docs/framework-comparison.md`
  - [ ] 1.2 Add title, brief introduction explaining this is a technology evaluation for the bmad-todo-app project
  - [ ] 1.3 Add table of contents / section overview
  - [ ] 1.4 State the evaluation criteria upfront: performance, developer experience, ecosystem maturity, project suitability

- [ ] Task 2: Frontend framework comparison (AC: #1, #2, #4)
  - [ ] 2.1 Compare React vs Vue vs Svelte:
    - **React** (chosen): Virtual DOM, massive ecosystem, component model, hooks
    - **Vue**: Reactivity system, single-file components, smaller bundle size, gentler learning curve
    - **Svelte**: Compile-time approach, no virtual DOM, smallest bundle, less ecosystem
  - [ ] 2.2 For each framework, evaluate:
    - Performance characteristics (bundle size, runtime performance, rendering approach)
    - Developer experience (learning curve, tooling, debugging)
    - Ecosystem maturity (libraries, community size, hiring pool, long-term support)
    - Suitability for THIS project (simple CRUD app with optimistic UI, accessibility needs)
  - [ ] 2.3 Include build tooling context: Vite works with all three (React, Vue, Svelte)
  - [ ] 2.4 Document honest trade-offs of React:
    - Larger bundle than Svelte/Vue
    - More boilerplate for simple state management
    - But: largest ecosystem, best library support, most mature accessibility tooling (Radix)

- [ ] Task 3: Backend framework comparison (AC: #1, #2, #4)
  - [ ] 3.1 Compare Fastify vs Express vs Hono:
    - **Fastify** (chosen): Schema-based validation, plugin system, TypeScript-first, high performance
    - **Express**: Most popular, minimal, huge middleware ecosystem, legacy patterns
    - **Hono**: Ultra-lightweight, edge-first, Web Standards API, newer
  - [ ] 3.2 For each framework, evaluate:
    - Performance characteristics (requests/sec, startup time, memory usage)
    - Developer experience (TypeScript support, validation integration, plugin model)
    - Ecosystem maturity (middleware/plugins available, community, documentation quality)
    - Suitability for THIS project (Zod validation, type-safe routes, Docker deployment)
  - [ ] 3.3 Document honest trade-offs of Fastify:
    - Steeper learning curve than Express
    - Plugin system adds complexity for simple apps
    - But: native Zod type provider, schema validation built-in, faster than Express

- [ ] Task 4: Database comparison (AC: #1, #2, #4)
  - [ ] 4.1 Compare PostgreSQL vs SQLite vs MongoDB:
    - **PostgreSQL** (chosen): Full ACID, rich query language, extensions, Docker-friendly
    - **SQLite**: Zero-config, file-based, no server process, limited concurrency
    - **MongoDB**: Document-oriented, flexible schema, horizontal scaling
  - [ ] 4.2 For each database, evaluate:
    - Performance characteristics (read/write speed, concurrency handling, scaling model)
    - Developer experience (setup complexity, query language, migration tooling)
    - Ecosystem maturity (hosting options, tooling, community support)
    - Suitability for THIS project (Docker deployment, single-table CRUD, data integrity needs)
  - [ ] 4.3 Document honest trade-offs of PostgreSQL:
    - Requires a running server process (Docker container needed)
    - More complex setup than SQLite for a simple app
    - But: production-ready from day one, no migration needed if scaling later, Docker Compose makes setup trivial

- [ ] Task 5: Selection rationale and trade-offs summary (AC: #3, #4)
  - [ ] 5.1 Write a "Why This Stack" section that ties all choices together:
    - TypeScript end-to-end (shared Zod schemas)
    - Vite unifies frontend tooling
    - Fastify's type provider + Zod = type-safe API boundaries
    - PostgreSQL + Docker = zero-config production-grade persistence
    - The combination optimizes for type safety, developer experience, and deployment simplicity
  - [ ] 5.2 Document what the project trades away:
    - Smaller bundle size (could have with Svelte)
    - Simpler backend (could have with Express for this scope)
    - Zero-server database (could have with SQLite)
    - Edge deployment (could have with Hono + SQLite/Turso)
  - [ ] 5.3 Acknowledge that for a simple todo app, almost any modern stack works — the choices optimize for demonstrating specific patterns (type safety, schema validation, containerization)

- [ ] Task 6: Final review and formatting (AC: #5)
  - [ ] 6.1 Ensure document is concise: target 100-200 lines
  - [ ] 6.2 Use tables for quick comparison where appropriate
  - [ ] 6.3 Remove any filler or marketing language
  - [ ] 6.4 Verify all performance claims are reasonable (don't fabricate benchmarks)
  - [ ] 6.5 Ensure each section has clear headings and is scannable

## Dev Notes

### Architecture & Technical Constraints

- **This is a PURE DOCUMENTATION story** — no code changes, no tests to write
- **Output file:** `docs/framework-comparison.md` (new file)
- **No code review needed** — this is analytical documentation, not implementation
- **Conciseness required** — the AC explicitly says "not a 20-page research paper"

### Authoritative Context from Architecture Document

The architecture doc (`docs/architecture.md`) already contains rationale that the dev agent SHOULD reference and expand upon:

**Starter Template Evaluation (from architecture):**
> "No existing starter provides the exact combination of React 18/Vite frontend + Fastify backend + PostgreSQL with the project-context rules (Zod type provider, repository pattern, named exports, CSS modules). A custom monorepo gives full control and avoids fighting a framework's defaults."

**Alternatives Already Evaluated (from architecture):**
| Option | Verdict | Reason |
|--------|---------|--------|
| T3 Stack (`create-t3-app`) | Rejected | Bundles tRPC (need REST), Prisma (need pg), Next.js (need Vite) |
| RedwoodJS | Rejected | Opinionated file structure conflicts with project-context conventions |
| Blitz.js | Rejected | Next.js-based, not Vite-based |
| `create-vite` + manual backend | **Selected** | Matches all constraints |

**Key Technology Decisions (from architecture):**
- Database client: `pg` + `@nearform/sql` (not Prisma, not Drizzle, not TypeORM)
- Styling: Radix Themes + CSS modules (not Tailwind, not styled-components)
- State: `useState` with snapshot-and-revert (not Redux, not Zustand, not Context)
- Testing: Vitest (not Jest) + Playwright (not Cypress)

### Actual Tech Stack (From package.json Files)

**Frontend:**
- React 19.2.5 + react-dom 19.2.5
- Vite 8.0.10 + @vitejs/plugin-react 6.0.1
- TypeScript ~6.0.2
- @radix-ui/themes 3.3.0
- Axios 1.15.2
- Zod 4.3.6
- Vitest 4.1.5 + @testing-library/react 16.3.2

**Backend:**
- Fastify 5 + @fastify/cors 10
- fastify-type-provider-zod 6.1.0
- pg 8 + @nearform/sql 1
- TypeScript 5 + tsx 4
- Vitest 3

**E2E:**
- Playwright 1.59.1

**Infrastructure:**
- Docker Compose (3 services)
- PostgreSQL 16-alpine
- Node.js 20+

### Comparison Categories (Required by AC)

Each framework comparison MUST include these four dimensions:
1. **Performance characteristics** — measurable runtime/build metrics
2. **Developer experience** — TypeScript support, tooling, learning curve
3. **Ecosystem maturity** — community size, library availability, longevity
4. **Suitability for this project** — how well it fits the specific constraints

### Tone & Style Requirements

- **Analytical, not promotional** — present facts and trade-offs, not marketing
- **Honest about chosen stack's weaknesses** — the todo app is simple; PostgreSQL is arguably overkill
- **No fabricated benchmarks** — use qualitative comparisons or well-known community benchmarks
- **Acknowledge context** — for a todo app, most choices work fine; the stack is chosen to demonstrate patterns
- **Tables for quick scanning** — readers should get the gist from a table, details in prose

### Document Structure Suggestion

```markdown
# Framework Comparison

## Introduction
Brief: why this evaluation exists, what criteria matter.

## Evaluation Criteria
List the 4 dimensions used for comparison.

## Frontend: React vs Vue vs Svelte
Table summary + brief prose per framework + project-specific rationale.

## Backend: Fastify vs Express vs Hono
Table summary + brief prose per framework + project-specific rationale.

## Database: PostgreSQL vs SQLite vs MongoDB
Table summary + brief prose per framework + project-specific rationale.

## Why This Stack
Tie it together: type safety end-to-end, Docker-first, schema-driven validation.

## Trade-offs & Honest Assessment
What we gave up. Why it's acceptable for this project.
```

### Files Being Created (NEW)

| File | Purpose |
|------|---------|
| `docs/framework-comparison.md` | Technology evaluation document |

### Files Being Modified (UPDATE)

None — this is a documentation-only story.

### Previous Story (5-4) Context

Story 5-4 (AI Integration Log) and 5-3 (README) established the documentation story pattern:
- Pure documentation artifact — no code, no tests
- Clear structure requirements
- Emphasis on honesty and specificity over volume
- Conciseness constraints

### Critical Do-Nots

- Do NOT fabricate benchmark numbers — use qualitative comparisons or cite well-known community data
- Do NOT write a 20-page research paper — target 100-200 lines (AC explicitly requires conciseness)
- Do NOT include frameworks that aren't relevant (e.g., Angular is too enterprise for this comparison)
- Do NOT be a marketing brochure for the chosen stack — honestly assess trade-offs
- Do NOT ignore the "suitability for this project" dimension — it's the most important
- Do NOT copy the architecture document verbatim — expand on it with comparison context
- Do NOT add code examples or migration guides — this is an evaluation document
- Do NOT include ORM/query builder comparison (that's a sub-decision, not a layer)
- Do NOT add CSS framework comparison (not required by AC — only frontend/backend/database)
- Do NOT create multiple files — this is a single `docs/framework-comparison.md` document

### Dependencies

- No hard dependencies on other stories
- References architecture decisions already documented in `docs/architecture.md`
- Could be written at any point, but logically last since it reflects on the completed project

### References

- [Source: docs/epics.md - Epic 5, Story 5.5]
- [Source: docs/architecture.md - Starter Template Evaluation, Core Architectural Decisions]
- [Source: project-context.md - Technology Stack & Versions]
- [Source: package.json files - actual dependency versions]

## Dev Agent Record

### Agent Model Used

### Debug Log References

### Completion Notes List

### File List
