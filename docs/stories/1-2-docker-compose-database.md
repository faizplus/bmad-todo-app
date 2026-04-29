# Story 1.2: Docker Compose & Database Infrastructure

Status: done

## Story

As a developer,
I want to run `docker compose up` and have frontend, backend, and PostgreSQL start with health checks,
so that I have a complete development environment with zero manual setup.

## Acceptance Criteria

1. **Given** the repository is cloned and `.env` is created from `.env.example`, **When** I run `docker compose up`, **Then** three services start: frontend (nginx on port 5173), backend (node on port 3000), db (postgres:16-alpine on port 5432)
2. **Given** Docker Compose is running, **When** I inspect the db service, **Then** PostgreSQL uses a named volume (`pgdata`) for data persistence across restarts
3. **Given** a fresh database, **When** PostgreSQL starts, **Then** `db/init.sql` creates the `todos` table (id UUID, text TEXT, completed BOOLEAN, created_at TIMESTAMPTZ) automatically via `docker-entrypoint-initdb.d/`
4. **Given** the repository, **When** I inspect `.env.example`, **Then** it is committed with placeholder values for `DATABASE_URL`, `CORS_ORIGIN`, `PORT`; `.env` is in `.gitignore` and never committed
5. **Given** the frontend service, **When** I inspect its Dockerfile, **Then** it uses a multi-stage build (build → nginx) with a non-root user
6. **Given** the backend service, **When** I inspect its Dockerfile, **Then** it uses a multi-stage build (build → node runtime) with a non-root user
7. **Given** running containers, **When** I check health status, **Then** each container has a health check: frontend (HTTP GET /), backend (HTTP GET /api/health), db (`pg_isready`)
8. **Given** running containers, **When** I run `docker compose logs`, **Then** I see logs from all services
9. **Given** running containers, **When** I run `docker compose down -v`, **Then** volumes are cleaned up for a fresh start

## Test Scenarios

### Unit Tests

> **Not applicable for Story 1.2.** This story produces infrastructure config files (YAML, Dockerfile, SQL) — no application logic to unit test.

### Integration Tests: Docker Compose Stack Verification

| # | Scenario | Command / Action | Expected |
|---|----------|-----------------|----------|
| I1 | All 3 services start | `docker compose up -d` | `docker compose ps` shows frontend, backend, db all with status "Up" |
| I2 | Frontend reachable | `curl -s -o /dev/null -w "%{http_code}" http://localhost:5173` | Returns `200` |
| I3 | Backend health endpoint reachable | `curl -s http://localhost:3000/api/health` | Returns JSON with `status: "ok"` (or connection-pending response) |
| I4 | Database accepting connections | `docker compose exec db pg_isready -U postgres` | Exit code 0, "accepting connections" |
| I5 | `todos` table created by init.sql | `docker compose exec db psql -U postgres -d bmad_todo -c "\dt todos"` | Table `todos` listed with columns: id (uuid), text (text), completed (boolean), created_at (timestamptz) |
| I6 | Column types correct | `docker compose exec db psql -U postgres -d bmad_todo -c "\d todos"` | id = uuid + default gen_random_uuid(), text = text NOT NULL, completed = boolean NOT NULL default false, created_at = timestamptz NOT NULL default now() |
| I7 | Named volume persists data | `docker compose down && docker compose up -d` (without `-v`) | Data inserted before restart still present |
| I8 | Volume cleanup works | `docker compose down -v && docker compose up -d` | `todos` table exists but is empty (init.sql re-ran) |
| I9 | Health checks pass | `docker compose ps` after ~30s | All 3 services show "(healthy)" status |
| I10 | Logs accessible | `docker compose logs --tail=20` | Output from all 3 services visible |
| I11 | Frontend serves static files | `curl http://localhost:5173` | Returns HTML (Vite build output served by nginx) |
| I12 | Frontend proxies /api to backend | `curl http://localhost:5173/api/health` | Proxied to backend, returns health JSON |
| I13 | Non-root user in frontend | `docker compose exec frontend whoami` | Not `root` (e.g., `nginx` or custom user) |
| I14 | Non-root user in backend | `docker compose exec backend whoami` | Not `root` (e.g., `node` or custom user) |
| I15 | `.env` not in git | `git status --short .env` | Not tracked; `.gitignore` contains `.env` |

### E2E Tests

> **Not applicable for Story 1.2.** E2E tests (Playwright) are configured in Story 1.3 and written in Story 4.4.

### Test Verification Checklist

Before marking this story complete, the dev agent must confirm:

- [x] All Integration Tests (I1–I15) pass
- [x] `docker compose up` works from a clean state (no pre-existing volumes)
- [x] `docker compose down -v && docker compose up` produces a clean reset
- [x] No secrets in committed files — only `.env.example` with placeholders
- [x] Both Dockerfiles use multi-stage builds with non-root users
- [x] Health checks return healthy within 30 seconds

## Tasks / Subtasks

- [x] Task 1: Create `db/init.sql` with todo table schema (AC: #3)
  - [x] Write `CREATE TABLE IF NOT EXISTS todos` with all 4 columns
  - [x] Verify UUID default, boolean default, timestamptz default
- [x] Task 2: Create backend Dockerfile (AC: #6, #7)
  - [x] Stage 1: Build — `node:20-alpine`, install deps, compile TypeScript
  - [x] Stage 2: Runtime — `node:20-alpine`, copy built output, non-root user
  - [x] Add `HEALTHCHECK` instruction for `/api/health`
- [x] Task 3: Create frontend Dockerfile (AC: #5, #7)
  - [x] Stage 1: Build — `node:20-alpine`, install deps, `vite build`
  - [x] Stage 2: Serve — `nginx:alpine`, copy dist, non-root user
  - [x] Create `frontend/nginx.conf` with static serving + `/api` proxy
  - [x] Add `HEALTHCHECK` instruction
- [x] Task 4: Create `docker-compose.yml` (AC: #1, #2, #7, #8, #9)
  - [x] Define 3 services: frontend, backend, db
  - [x] Configure ports: 5173, 3000, 5432
  - [x] Add named volume `pgdata` for PostgreSQL
  - [x] Mount `db/init.sql` to `docker-entrypoint-initdb.d/`
  - [x] Add health checks for all 3 services
  - [x] Configure `depends_on` with health check conditions
  - [x] Inject environment variables from `.env`
- [x] Task 5: Verify `.env.example` and `.gitignore` (AC: #4)
  - [x] Confirm `.env.example` has `DATABASE_URL`, `CORS_ORIGIN`, `PORT`, `VITE_API_URL`
  - [x] Confirm `.env` is in `.gitignore` (should exist from Story 1.1)
- [x] Task 6: Test full stack startup (AC: all)
  - [x] Run `docker compose up --build` from clean state
  - [x] Verify all health checks pass
  - [x] Verify `todos` table exists with correct schema
  - [x] Verify `docker compose logs` output
  - [x] Verify `docker compose down -v` cleanup

### Review Findings

- [x] [Review][Patch] **Missing `.dockerignore`** — Created `.dockerignore` to exclude `node_modules/`, `dist/`, `.env` from build context. Speeds builds and prevents secret leakage. [.dockerignore]
- [x] [Review][Patch] **Backend `start` script has incorrect path** — Fixed: changed from `node dist/server.js` to `node dist/backend/src/server.js` (tsconfig inferred rootDir includes shared/). [backend/package.json]
- [x] [Review][Patch] **`fastify-type-provider-zod` incompatible with zod v4** — Upgraded from v4.0.2 (peer dep zod@^3) to v6.1.0 (supports zod >=4.1.5). Required for Docker `npm ci` to succeed. [backend/package.json]
- [x] [Review][Defer] **Nginx port 8080 instead of spec's port 80** — Spec says nginx listens on 80 inside container. Implementation uses 8080 because non-root users cannot bind ports <1024. Functionally correct, tests pass. — deferred, deliberate security choice
- [x] [Review][Defer] **No `COPY shared/` in backend runtime stage** — Spec pattern includes copying shared/ to runtime. Implementation relies on tsc compiling shared/ into dist/ (which is correct). No runtime issue. — deferred, spec simplification vs actual correct approach

## Dev Notes

### Prerequisites from Story 1.1

This story depends on Story 1.1 being complete:
- `frontend/` with Vite + React scaffold and `package.json`
- `backend/` with Fastify `package.json` and `src/server.ts` placeholder
- `shared/schemas/todo.ts` with Zod schemas
- `.env.example` with placeholder values
- `.gitignore` with `.env` entry

### SQL Init Script — Exact Schema

`db/init.sql`:

```sql
CREATE TABLE IF NOT EXISTS todos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  text TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

**Key decisions:**
- `CREATE TABLE IF NOT EXISTS` — idempotent, safe to re-run [Source: architecture.md#Schema Initialization]
- `gen_random_uuid()` — built-in PostgreSQL UUID generation, no extension required (pg 13+) [Source: architecture.md#Data Architecture]
- Column names are `snake_case` — the backend repository maps to `camelCase` [Source: architecture.md#Naming Patterns]
- `TIMESTAMPTZ` (not `TIMESTAMP`) — stores UTC, handles timezone correctly [Source: architecture.md#Data Architecture]

### Docker Compose Configuration

```yaml
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-postgres}
      POSTGRES_DB: bmad_todo
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
      - ./db/init.sql:/docker-entrypoint-initdb.d/init.sql:ro
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: .
      dockerfile: backend/Dockerfile
    environment:
      DATABASE_URL: ${DATABASE_URL:-postgresql://postgres:postgres@db:5432/bmad_todo}
      PORT: ${PORT:-3000}
      CORS_ORIGIN: ${CORS_ORIGIN:-http://localhost:5173}
    ports:
      - "3000:3000"
    depends_on:
      db:
        condition: service_healthy
    healthcheck:
      test: ["CMD-SHELL", "curl -f http://localhost:3000/api/health || exit 1"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 10s

  frontend:
    build:
      context: .
      dockerfile: frontend/Dockerfile
    ports:
      - "5173:80"
    depends_on:
      backend:
        condition: service_healthy
    healthcheck:
      test: ["CMD-SHELL", "curl -f http://localhost:80/ || exit 1"]
      interval: 10s
      timeout: 5s
      retries: 3

volumes:
  pgdata:
```

**Key decisions:**
- `postgres:16-alpine` — minimal image, pg 16 for `gen_random_uuid()` [Source: architecture.md#Infrastructure]
- `depends_on` with `condition: service_healthy` — services start in correct order [Source: architecture.md#Cross-Component Dependencies]
- Named volume `pgdata` — survives `docker compose down`, cleared by `docker compose down -v` [Source: architecture.md, NFR15]
- `init.sql` mounted read-only (`:ro`) to `docker-entrypoint-initdb.d/` — runs only on first start with empty volume [Source: architecture.md#Schema Initialization]
- Backend build context is root (`.`) — needed to copy `shared/` into the Docker build
- Frontend port maps 5173→80 (nginx listens on 80 inside container)

### Backend Dockerfile Pattern

```dockerfile
# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app
COPY backend/package*.json ./backend/
COPY shared/ ./shared/
RUN cd backend && npm ci
COPY backend/ ./backend/
RUN cd backend && npm run build

# Stage 2: Runtime
FROM node:20-alpine
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
WORKDIR /app
COPY --from=builder /app/backend/dist ./dist
COPY --from=builder /app/backend/node_modules ./node_modules
COPY --from=builder /app/backend/package.json ./
COPY --from=builder /app/shared ./shared
USER appuser
EXPOSE 3000
CMD ["node", "dist/app.js"]
```

**Critical:**
- Build context is project root, so `COPY shared/` works [Source: architecture.md#Infrastructure]
- Non-root user (`appuser`) — security requirement [Source: architecture.md AR6]
- `npm ci` (not `npm install`) — deterministic, clean installs [Best practice]
- `shared/` copied into runtime stage — needed for runtime path resolution or pre-compiled schemas

### Frontend Dockerfile Pattern

```dockerfile
# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app
COPY frontend/package*.json ./frontend/
COPY shared/ ./shared/
RUN cd frontend && npm ci
COPY frontend/ ./frontend/
RUN cd frontend && npm run build

# Stage 2: Serve
FROM nginx:alpine
RUN addgroup -S appgroup && adduser -S appuser -G appgroup -D
COPY --from=builder /app/frontend/dist /usr/share/nginx/html
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
USER appuser
CMD ["nginx", "-g", "daemon off;"]
```

### Nginx Configuration

`frontend/nginx.conf`:

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # SPA fallback — all routes serve index.html
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Proxy API requests to backend
    location /api/ {
        proxy_pass http://backend:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

**Key:** The `/api/` proxy lets the frontend container forward API calls to the backend container via Docker's internal network. [Source: architecture.md#Frontend Architecture]

### Backend Health Check Dependency

**IMPORTANT:** The backend health endpoint (`GET /api/health`) does NOT exist yet — it's created in Story 2.1. For this story, the backend container will start but the health check will initially fail until Story 2.1 implements the endpoint.

**Options for Story 1.2:**
1. **Recommended:** Create a minimal `/api/health` endpoint in `backend/src/server.ts` that returns `{ status: "ok" }` — just enough for Docker health checks to pass. Story 2.1 will expand it to include database connectivity.
2. **Alternative:** Use a TCP-based health check (`CMD-SHELL nc -z localhost 3000`) instead of HTTP, then switch to HTTP in Story 2.1.

**Go with Option 1** — it keeps the Dockerfile clean and aligns with the architecture.

### `.env.example` Update

Story 1.1 created the initial `.env.example`. This story may need to add:

```env
# Database (used by Docker Compose)
POSTGRES_PASSWORD=postgres
```

Verify the existing values still align with `docker-compose.yml` variable references.

### What This Story Does NOT Do

- ❌ Does NOT implement the full health check endpoint with DB connectivity (Story 2.1)
- ❌ Does NOT set up test frameworks (Story 1.3)
- ❌ Does NOT create any API routes beyond the minimal health stub (Story 2.1+)
- ❌ Does NOT configure CI/CD pipelines
- ❌ Does NOT set up production deployment — this is a dev environment

### Potential Pitfalls

1. **`docker-entrypoint-initdb.d` only runs on empty volume** — If `pgdata` already has data, `init.sql` is skipped. Use `docker compose down -v` to force re-initialization.
2. **Non-root nginx** — Running nginx as non-root requires the config to listen on a port > 1024 or to adjust directory permissions. The default nginx:alpine image may need tweaks.
3. **Backend build context** — The Dockerfile needs access to `shared/`. Setting build context to project root (`.`) and using `backend/Dockerfile` as the dockerfile path ensures `COPY shared/` works.
4. **`curl` not in alpine images** — Alpine-based images may not have `curl`. Use `wget` for health checks or install `curl` in the Dockerfile. Alternative: use `node -e "require('http')..."` for the backend health check.
5. **Port conflicts** — If 5432, 3000, or 5173 are in use locally, `docker compose up` will fail. Document in README.
6. **Shared schema in Docker build** — Both Dockerfiles need `shared/` directory. The build context must be the project root, not the individual workspace directory.

### Project Structure Notes

- This story produces the Docker infrastructure layer — it sits alongside the code scaffolding from Story 1.1
- Files created: `docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile`, `frontend/nginx.conf`, `db/init.sql`
- Files modified: possibly `.env.example` (add `POSTGRES_PASSWORD`), `backend/src/server.ts` (minimal health endpoint)

### References

- [Source: docs/architecture.md#Infrastructure & Deployment] — Docker Compose service definitions, ports, health checks
- [Source: docs/architecture.md#Data Architecture] — Todo table schema, `gen_random_uuid()`, init.sql approach
- [Source: docs/architecture.md#Environment Configuration] — `.env` / `.env.example` variables
- [Source: docs/epics.md#Story 1.2] — Original acceptance criteria
- [Source: docs/epics.md#Epic 1 Requirements] — FR20-23, AR5-7, AR13, NFR9, NFR15, NFR17
- [Source: project-context.md#Development Workflow Rules] — Docker Compose as dev environment

## Dev Agent Record

### Agent Model Used

<!-- To be filled by dev agent -->

### Debug Log References

### Completion Notes List

### File List
