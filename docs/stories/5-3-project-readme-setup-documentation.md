# Story 5.3: Project README & Setup Documentation

Status: done

## Story

As a new developer,
I want a comprehensive root README with setup instructions and project overview,
So that I can understand and run the project within 10 minutes.

## Acceptance Criteria

1. **Given** a developer clones the repository, **When** they read the root `README.md`, **Then** they find a project overview and tech stack summary
2. **Given** the README, **When** they check prerequisites, **Then** they see: Node.js 20+, Docker, Docker Compose
3. **Given** the README, **When** they follow setup instructions, **Then** they can run: `cp .env.example .env && docker compose up`
4. **Given** the README, **When** they look for development workflow, **Then** they find: how to run frontend/backend individually, how to run tests
5. **Given** the README, **When** they look for project structure, **Then** they find: explanation of `frontend/`, `backend/`, `shared/`, `e2e/`, `docs/` directories
6. **Given** the README, **When** they look for available scripts, **Then** they find all npm scripts documented (root, frontend, backend, e2e)
7. **Given** the README, **When** they want deeper context, **Then** they find links to architecture docs and PRD
8. **Given** the `frontend/README.md`, **When** a developer reads it, **Then** it no longer contains Vite boilerplate — it either contains frontend-specific dev notes or is removed

## Tasks / Subtasks

- [x] Task 1: Create root README.md (AC: #1, #2, #3, #4, #5, #6, #7)
  - [x] 1.1 Create `README.md` at project root
  - [x] 1.2 Add project title and one-paragraph overview: "A full-stack todo application built with React, Fastify, and PostgreSQL. Demonstrates modern TypeScript development practices including Docker containerization, comprehensive testing, and accessibility compliance."
  - [x] 1.3 Add Tech Stack section with: React 19 + Vite 8, Fastify 5 + TypeScript, PostgreSQL 16, Vitest (unit/integration), Playwright (E2E), Docker Compose, Zod (shared validation)
  - [x] 1.4 Add Prerequisites section: Node.js 20+, Docker & Docker Compose, npm
  - [x] 1.5 Add Quick Start section:
    ```
    git clone <repo-url>
    cd bmad-todo-app
    cp .env.example .env
    docker compose up
    ```
    Then: "Open http://localhost:5173 in your browser"
  - [x] 1.6 Add Development Workflow section:
    - Running the full stack: `docker compose up`
    - Running frontend individually: `cd frontend && npm install && npm run dev`
    - Running backend individually: `cd backend && npm install && npm run dev` (requires PostgreSQL running)
    - Running tests: `npm test` (unit/integration), `npm run test:e2e` (E2E, requires Docker stack running)
  - [x] 1.7 Add Project Structure section documenting each top-level directory:
    - `frontend/` — React + Vite + TypeScript (UI)
    - `backend/` — Fastify + TypeScript (REST API)
    - `shared/` — Zod schemas shared between frontend and backend
    - `e2e/` — Playwright end-to-end tests
    - `db/` — PostgreSQL init scripts (auto-run by Docker)
    - `docs/` — Architecture, PRD, epics, stories
  - [x] 1.8 Add Available Scripts section — table or list of all root `package.json` scripts with descriptions:
    - `npm test` — Run all unit/integration tests (frontend + backend)
    - `npm run test:frontend` — Run frontend tests only
    - `npm run test:backend` — Run backend tests only
    - `npm run test:e2e` — Run Playwright E2E tests
    - `npm run lint` — Lint all workspaces
    - `npm run typecheck` — TypeScript type checking
    - `npm run dev:frontend` — Start frontend dev server
    - `npm run dev:backend` — Start backend dev server
    - `npm run build:frontend` — Build frontend for production
    - `npm run build:backend` — Build backend for production
  - [x] 1.9 Add Environment Variables section referencing `.env.example` and explaining each variable
  - [x] 1.10 Add Documentation Links section: link to `docs/architecture.md`, `docs/prd.md`, `docs/epics.md`
  - [x] 1.11 Keep README concise — target ~100-150 lines. No verbose explanations.

- [x] Task 2: Replace frontend/README.md boilerplate (AC: #8)
  - [x] 2.1 Replace `frontend/README.md` content with brief frontend-specific notes:
    - "Frontend for bmad-todo-app. See root README for full project documentation."
    - Dev server: `npm run dev` (port 5173)
    - Build: `npm run build`
    - Test: `npm run test`
  - [x] 2.2 Keep it minimal (10-20 lines max) — root README is the source of truth

- [x] Task 3: Verify README accuracy (AC: #1-#7)
  - [x] 3.1 Confirm all scripts listed match actual `package.json` scripts (root, frontend, backend)
  - [x] 3.2 Confirm setup instructions work: `cp .env.example .env && docker compose up` starts the full stack
  - [x] 3.3 Confirm all directory descriptions are accurate
  - [x] 3.4 Confirm links to docs files point to files that exist

## Dev Notes

### Architecture & Technical Constraints

- **No root README currently exists** — this is a new file creation
- **`frontend/README.md` contains Vite boilerplate** — must be replaced (not just appended to)
- **Root `package.json` scripts** are the authoritative source for available commands
- **`.env.example` already exists** at project root with these variables:
  - `DATABASE_URL=postgresql://postgres:postgres@db:5432/bmad_todo`
  - `POSTGRES_PASSWORD=postgres`
  - `PORT=3000`
  - `CORS_ORIGIN=http://localhost:5173`
  - `VITE_API_URL=http://localhost:3000/api`

### Current Project Facts

- **Docker Compose:** 3 services (db, backend, frontend) + pgdata volume
- **Frontend port:** 5173 (maps to container port 8080 via nginx)
- **Backend port:** 3000
- **Database:** PostgreSQL 16-alpine on port 5432
- **Health checks:** All 3 services have Docker health checks configured
- **Init scripts:** `db/init.sql` and `db/init-test.sql` auto-run via docker-entrypoint-initdb.d

### Files Being Created (NEW)

| File | Purpose |
|------|---------|
| `README.md` (root) | Comprehensive project README |

### Files Being Modified (UPDATE)

| File | Change |
|------|--------|
| `frontend/README.md` | Replace Vite boilerplate with brief frontend-specific notes |

### Current Root package.json Scripts (AUTHORITATIVE)

```json
{
  "dev:frontend": "cd frontend && npm run dev",
  "dev:backend": "cd backend && npm run dev",
  "build:frontend": "cd frontend && npm run build",
  "build:backend": "cd backend && npm run build",
  "test:frontend": "cd frontend && npm test",
  "test:backend": "cd backend && npm test",
  "test": "npm run test:frontend && npm run test:backend",
  "test:e2e": "cd e2e && npm test",
  "lint:frontend": "cd frontend && npm run lint",
  "lint:backend": "cd backend && npm run lint",
  "lint": "npm run lint:frontend && npm run lint:backend",
  "typecheck:frontend": "cd frontend && npx tsc --noEmit",
  "typecheck:backend": "cd backend && npx tsc --noEmit",
  "typecheck": "npm run typecheck:frontend && npm run typecheck:backend"
}
```

Note: Story 5.1 will add `test:coverage`, `test:coverage:frontend`, `test:coverage:backend` scripts. If those are already present when this story runs, include them in the README. If not, don't add them.

### Critical Do-Nots

- Do NOT fabricate scripts that don't exist in package.json — only document what's real
- Do NOT add badges, CI status, or deployment instructions (not in scope)
- Do NOT create a separate CONTRIBUTING.md or CODE_OF_CONDUCT.md (not in scope)
- Do NOT add installation instructions for individual workspace dependencies (docker compose handles everything)
- Do NOT mention the BMAD method, AI tools, or development process in the README (that goes in story 5.4)
- Do NOT over-document — keep it scannable and under ~150 lines
- Do NOT add a license section unless a LICENSE file exists (it doesn't)
- Do NOT add screenshots or diagrams (not in scope for MVP)

### Project Structure Notes

- Root README goes at `/README.md` (project root)
- Frontend README is at `/frontend/README.md` (currently Vite boilerplate)
- Documentation links should use relative paths: `docs/architecture.md`, `docs/prd.md`
- The `.env.example` file is already committed and provides sensible defaults

### References

- [Source: docs/epics.md - Epic 5, Story 5.3]
- [Source: project-context.md - Development Workflow Rules, Success Criteria]
- [Source: package.json - root scripts]
- [Source: docker-compose.yml - service configuration]
- [Source: .env.example - environment variables]
- [Source: frontend/README.md - current boilerplate content to replace]

## Dev Agent Record

### Agent Model Used
Claude Opus 4.6

### Debug Log References
None — clean implementation with no issues.

### Completion Notes List
- Created root README.md (~105 lines) with all required sections: overview, tech stack, prerequisites, quick start, dev workflow, project structure, available scripts, environment variables, documentation links
- Included test:coverage scripts (added by story 5.1) in the Available Scripts table
- Replaced frontend/README.md Vite boilerplate with minimal 11-line project-specific notes
- Verified all 20 scripts in README match actual root package.json
- Verified all 6 directory references exist
- Verified all 3 documentation links point to existing files
- Verified .env.example exists with documented variables
- All existing tests pass (96 total across frontend+backend+shared) — no regressions

### File List
- `README.md` — NEW: Comprehensive project README
- `frontend/README.md` — MODIFIED: Replaced Vite boilerplate with brief frontend-specific notes

### Review Findings

- [x] [Review][Patch] AC#6: Not all workspace scripts documented — Added note directing developers to individual package.json files for workspace-specific scripts.
- [x] [Review][Patch] DATABASE_URL `db` hostname breaks "Backend only" local dev — Added note to Backend-only section advising to change `db` to `localhost` in `.env`. [README.md:49]

## Change Log
- 2026-04-30: Created root README.md and replaced frontend/README.md boilerplate (Story 5.3 implementation)
- 2026-04-30: Code review — 1 decision-needed, 1 patch finding recorded
