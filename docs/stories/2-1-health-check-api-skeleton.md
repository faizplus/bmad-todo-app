# Story 2.1: Health Check & API Skeleton

Status: done

## Story

As a developer,
I want a running Fastify server with a health check endpoint and CORS configured,
so that I can verify the backend is reachable before building features.

## Acceptance Criteria

1. `GET /api/health` returns `200 OK` with `{ status: "ok" }` response body
2. Fastify is configured with `@fastify/cors` allowing the frontend origin from `CORS_ORIGIN` env variable
3. All routes are prefixed under `/api`
4. The server listens on the port from `PORT` env variable (default 3000)
5. Request/response logging is enabled via Fastify's built-in logger
6. The server is structured with a `buildApp()` factory function for testability (separates app creation from listen)

## Tasks / Subtasks

- [x] Task 1: Refactor server.ts into buildApp factory (AC: #6, #5)
  - [x] 1.1 Create `backend/src/app.ts` exporting `buildApp()` that creates/configures Fastify and returns the instance
  - [x] 1.2 Modify `backend/src/server.ts` to import `buildApp()`, call it, and invoke `listen()`
  - [x] 1.3 `buildApp()` enables Fastify logger (`{ logger: true }`)
- [x] Task 2: Register CORS plugin (AC: #2)
  - [x] 2.1 Create `backend/src/plugins/cors.ts` — Fastify plugin that registers `@fastify/cors` with origin from `process.env.CORS_ORIGIN` (default `http://localhost:5173`)
  - [x] 2.2 Register CORS plugin in `buildApp()`
- [x] Task 3: Create health route plugin (AC: #1, #3)
  - [x] 3.1 Create `backend/src/routes/health.routes.ts` — Fastify plugin that registers `GET /api/health` returning `{ status: "ok" }`
  - [x] 3.2 Register health routes plugin in `buildApp()`
- [x] Task 4: Configure port from env (AC: #4)
  - [x] 4.1 In `server.ts`, read `PORT` from env (default 3000), pass to `fastify.listen({ port, host: '0.0.0.0' })`
- [x] Task 5: Write tests (AC: #1, #2, #3, #4, #5, #6)
  - [x] 5.1 Rewrite `backend/src/server.test.ts` to import `buildApp()` from `app.ts` and test via `inject()`
  - [x] 5.2 Test `GET /api/health` returns 200 with `{ status: "ok" }`
  - [x] 5.3 Test CORS headers present on response (Access-Control-Allow-Origin)
  - [x] 5.4 Create `backend/src/routes/health.routes.test.ts` for isolated route testing
- [x] Task 6: Validate (all ACs)
  - [x] 6.1 Run `npm run lint` — passes
  - [x] 6.2 Run `npm run test` — passes
  - [x] 6.3 Run `npx tsc --noEmit` — passes (only pre-existing error in shared/schemas/todo.test.ts unrelated to this story)

## Dev Notes

### Architecture Patterns & Constraints

- **buildApp factory pattern**: Separate app construction from server start. `app.ts` exports `buildApp()` which creates the Fastify instance, registers plugins/routes, and returns it. `server.ts` imports buildApp, calls it, then calls `.listen()`. This enables tests to use `inject()` without starting a real server. [Source: docs/architecture.md#Project Structure, docs/stories/1-3-test-infrastructure.md#Deferred item W1]
- **Fastify plugin system**: Routes and cross-cutting concerns (CORS, database) are registered as Fastify plugins via `fastify.register()`. Each plugin is a separate file with a named export. [Source: project-context.md#Fastify Rules]
- **Named exports only**: No default exports anywhere. Use `export const` or `export async function`. [Source: project-context.md#Code Quality Rules]
- **Route prefix `/api`**: All backend routes live under `/api`. Apply via route plugin prefix option or register under a scoped prefix. [Source: docs/architecture.md#API & Communication Patterns]
- **Response envelope**: Health endpoint returns `{ status: "ok" }` (special case — not wrapped in `{ data }` envelope since it's not a resource). [Source: docs/epics.md#Story 2.1]
- **No `any` type**: Use `unknown` and narrow. [Source: project-context.md#TypeScript Rules]
- **`verbatimModuleSyntax`**: Use `import type` for type-only imports. [Source: backend/tsconfig.json]

### Existing Code State

- `backend/src/server.ts`: Currently a monolithic file with global Fastify instance, inline `/api/health` route, and `start()` function. Needs to be split into `app.ts` (factory) + `server.ts` (entry point).
- `backend/src/server.test.ts`: Currently recreates a Fastify instance inline with route duplication. Should import `buildApp()` instead.
- `backend/src/plugins/`: Empty directory (has `.gitkeep`). Will house `cors.ts`.
- `backend/src/routes/`: Empty directory (has `.gitkeep`). Will house `health.routes.ts`.
- Dependencies already installed: `fastify@^5`, `@fastify/cors@^10`, `fastify-type-provider-zod@^6.1.0`

### File Changes Summary

| Action | Path | Purpose |
|--------|------|---------|
| Create | `backend/src/app.ts` | buildApp factory — creates Fastify, registers plugins/routes |
| Modify | `backend/src/server.ts` | Slim entry point — imports buildApp, calls listen |
| Create | `backend/src/plugins/cors.ts` | CORS plugin (reads CORS_ORIGIN env) |
| Create | `backend/src/routes/health.routes.ts` | Health check route plugin |
| Rewrite | `backend/src/server.test.ts` | Use buildApp factory for testing |
| Create | `backend/src/routes/health.routes.test.ts` | Isolated health route tests |
| Delete | `backend/src/plugins/.gitkeep` | No longer needed |
| Delete | `backend/src/routes/.gitkeep` | No longer needed |

### Code Patterns

**Plugin structure** (e.g., `cors.ts`):
```typescript
import type { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';

export const corsPlugin = async (fastify: FastifyInstance): Promise<void> => {
  await fastify.register(cors, {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  });
};
```

**Route plugin structure** (e.g., `health.routes.ts`):
```typescript
import type { FastifyInstance } from 'fastify';

export const healthRoutes = async (fastify: FastifyInstance): Promise<void> => {
  fastify.get('/api/health', async () => {
    return { status: 'ok' };
  });
};
```

**buildApp factory** (e.g., `app.ts`):
```typescript
import Fastify, { type FastifyInstance } from 'fastify';
import { corsPlugin } from './plugins/cors.ts';
import { healthRoutes } from './routes/health.routes.ts';

export const buildApp = async (): Promise<FastifyInstance> => {
  const fastify = Fastify({ logger: true });
  await fastify.register(corsPlugin);
  await fastify.register(healthRoutes);
  return fastify;
};
```

### Testing Approach

- Use `buildApp()` in tests with `{ logger: false }` override or create a test-specific build
- Test via Fastify `inject()` — no network required
- Assert response status, body shape, and CORS headers
- Tests are colocated: `server.test.ts` for app-level, `health.routes.test.ts` for route-specific

### Project Structure Notes

- `app.ts` at `backend/src/app.ts` — aligns with architecture showing `server.ts` + `app.ts` separation [Source: docs/architecture.md#Project Structure]
- Plugins at `backend/src/plugins/cors.ts` — matches architecture directory plan [Source: docs/architecture.md#Service/Repository Organization]
- Routes at `backend/src/routes/health.routes.ts` — matches architecture directory plan [Source: docs/architecture.md#Service/Repository Organization]

### References

- [Source: docs/architecture.md#API & Communication Patterns] — Health endpoint spec: GET /api/health → { status: "ok", db: "connected" } 200
- [Source: docs/architecture.md#Infrastructure & Deployment] — Backend health check: HTTP GET /api/health
- [Source: docs/architecture.md#Implementation Patterns] — Naming, plugin registration, error handling patterns
- [Source: docs/epics.md#Story 2.1] — Acceptance criteria source
- [Source: project-context.md#Fastify Rules] — Plugin system, type provider, named exports
- [Source: docs/stories/1-3-test-infrastructure.md] — Deferred W1: buildApp factory needed for testability

### Important Note on Health Check Response

The epics.md Story 2.1 AC specifies `{ status: "ok" }`. The architecture.md health endpoint definition says `{ status: "ok", db: "connected" }`. For this story, implement only `{ status: "ok" }` since database connectivity will be added in Story 2.3 when the database plugin is implemented. The health endpoint will be extended then to include `db` status.

### Review Findings

- [x] [Review][Decision] Route prefix `/api` hardcoded in path instead of via Fastify prefix option — FIXED: refactored to `fastify.get('/health')` + `register(healthRoutes, { prefix: '/api' })`
- [x] [Review][Patch] PORT=0 silently becomes 3000 (0 is falsy with `||`) — FIXED: use nullish coalescing with explicit env check [server.ts:4]
- [x] [Review][Patch] Test env var pollution: process.env.CORS_ORIGIN mutation without isolation — FIXED: use `vi.stubEnv` / `vi.unstubAllEnvs` [server.test.ts:42-55]
- [x] [Review][Patch] Logger test is a false positive — FIXED: assert `log.level !== 'silent'` instead of `.toBeDefined()` [server.test.ts:58-61]
- [x] [Review][Defer] CORS origin fallback leaks dev URL if CORS_ORIGIN unset in production — deferred, defensive hardening beyond story scope
- [x] [Review][Defer] CORS_ORIGIN only supports single origin string — deferred, not in story requirements
- [x] [Review][Defer] PORT negative/fractional/out-of-range values unvalidated — deferred, Fastify rejects at listen time
- [x] [Review][Defer] buildApp leaks Fastify instance if second plugin registration fails — deferred, defensive cleanup beyond scope
- [x] [Review][Defer] fastify-type-provider-zod not wired into Fastify instance — deferred, needed in Story 2.2 when schemas are used
- [x] [Review][Defer] No 404 behavior tested or custom handler defined — deferred, default Fastify 404 acceptable for now

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6 (copilot)

### Debug Log References

- Fixed Fastify plugin encapsulation issue: `corsPlugin` wrapper needed `fastify-plugin` to propagate CORS headers to the parent app scope
- Fixed TypeScript import paths: removed `.ts` extensions (not allowed without `allowImportingTsExtensions`), used `.js` extensions per ESM convention with bundler moduleResolution
- Fixed lint: reordered imports per `simple-import-sort` rules, replaced `console.error` with `process.stderr.write`

### Completion Notes List

- Implemented `buildApp()` factory pattern in `app.ts` separating app construction from server listen
- Created CORS plugin at `plugins/cors.ts` using `fastify-plugin` for proper encapsulation skip
- Created health route plugin at `routes/health.routes.ts` returning `{ status: "ok" }`
- Slimmed `server.ts` to just import buildApp + listen with PORT from env
- 7 tests across 2 test files covering health endpoint, CORS headers, and logger configuration
- All 25 tests pass (including shared schema tests), lint passes, tsc passes (only pre-existing shared/vitest type error)

### File List

- Created: `backend/src/app.ts` — buildApp factory function
- Created: `backend/src/plugins/cors.ts` — CORS plugin with fastify-plugin
- Created: `backend/src/routes/health.routes.ts` — Health check route plugin
- Created: `backend/src/routes/health.routes.test.ts` — Isolated health route tests
- Modified: `backend/src/server.ts` — Slim entry point importing buildApp
- Modified: `backend/src/server.test.ts` — Rewritten to use buildApp factory with CORS tests
- Deleted: `backend/src/plugins/.gitkeep` — No longer needed
- Deleted: `backend/src/routes/.gitkeep` — No longer needed

### Change Log

- 2026-04-29: Implemented story 2-1 Health Check & API Skeleton — buildApp factory, CORS plugin, health route, comprehensive tests
