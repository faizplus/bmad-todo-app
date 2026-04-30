# bmad-todo-app

A full-stack todo application built with React, Fastify, and PostgreSQL. Demonstrates modern TypeScript development practices including Docker containerization, comprehensive testing, and accessibility compliance.

## Tech Stack

- **Frontend:** React 19 + Vite 8 + TypeScript
- **Backend:** Fastify 5 + TypeScript
- **Database:** PostgreSQL 16
- **Validation:** Zod (shared schemas between frontend and backend)
- **Testing:** Vitest (unit/integration), Playwright (E2E)
- **Containerization:** Docker Compose

## Prerequisites

- [Node.js](https://nodejs.org/) 20+
- [Docker](https://www.docker.com/) & Docker Compose
- npm

## Quick Start

```bash
git clone <repo-url>
cd bmad-todo-app
cp .env.example .env
docker compose up
```

Open http://localhost:5173 in your browser.

## Development Workflow

### Full stack (recommended)

```bash
docker compose up
```

### Frontend only

```bash
cd frontend && npm install && npm run dev
```

### Backend only (requires PostgreSQL running)

> **Note:** Update `DATABASE_URL` in `.env` to use `localhost` instead of `db` when running outside Docker.

```bash
cd backend && npm install && npm run dev
```

### Running tests

```bash
npm test              # Unit/integration tests (frontend + backend)
npm run test:e2e      # Playwright E2E tests (requires Docker stack running)
```

## Project Structure

| Directory | Description |
|-----------|-------------|
| `frontend/` | React + Vite + TypeScript (UI) |
| `backend/` | Fastify + TypeScript (REST API) |
| `shared/` | Zod schemas shared between frontend and backend |
| `e2e/` | Playwright end-to-end tests |
| `db/` | PostgreSQL init scripts (auto-run by Docker) |
| `docs/` | Architecture, PRD, epics, stories |

See individual `package.json` files for additional workspace-specific scripts.

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm test` | Run all unit/integration tests (frontend + backend) |
| `npm run test:frontend` | Run frontend tests only |
| `npm run test:backend` | Run backend tests only |
| `npm run test:coverage` | Run tests with coverage (frontend + backend) |
| `npm run test:coverage:frontend` | Run frontend tests with coverage |
| `npm run test:coverage:backend` | Run backend tests with coverage |
| `npm run test:e2e` | Run Playwright E2E tests |
| `npm run lint` | Lint all workspaces |
| `npm run lint:frontend` | Lint frontend only |
| `npm run lint:backend` | Lint backend only |
| `npm run typecheck` | TypeScript type checking (all workspaces) |
| `npm run typecheck:frontend` | TypeScript type checking (frontend) |
| `npm run typecheck:backend` | TypeScript type checking (backend) |
| `npm run dev:frontend` | Start frontend dev server |
| `npm run dev:backend` | Start backend dev server |
| `npm run build:frontend` | Build frontend for production |
| `npm run build:backend` | Build backend for production |

## Environment Variables

Copy `.env.example` to `.env` before running:

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@db:5432/bmad_todo` |
| `POSTGRES_PASSWORD` | Database password | `postgres` |
| `PORT` | Backend server port | `3000` |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:5173` |
| `VITE_API_URL` | API base URL for frontend | `http://localhost:3000/api` |

## Documentation

- [Architecture](docs/architecture.md)
- [Product Requirements (PRD)](docs/prd.md)
- [Epics & Stories](docs/epics.md)
