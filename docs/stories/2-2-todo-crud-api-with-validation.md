# Story 2.2: Todo CRUD API with Validation

Status: done

## Story

As a frontend developer,
I want REST endpoints for creating, reading, updating, and deleting todos,
so that the UI can manage todos through a well-defined API contract.

## Acceptance Criteria

1. **Given** the API server is running with database connected, **When** I send `POST /api/todos` with `{ "text": "Buy milk" }`, **Then** I receive `201 Created` with `{ data: { id, text, completed: false, createdAt } }` where id is a UUID v4
2. **Given** todos exist in the database, **When** I send `GET /api/todos`, **Then** I receive `200 OK` with `{ data: Todo[] }` ordered by `created_at ASC` (oldest first)
3. **Given** a todo exists with a known ID, **When** I send `PATCH /api/todos/:id` with `{ "completed": true }`, **Then** I receive `200 OK` with `{ data: updatedTodo }` and only the provided fields are updated
4. **Given** a todo exists with a known ID, **When** I send `DELETE /api/todos/:id`, **Then** I receive `204 No Content` and the todo is permanently removed
5. **Given** I send `POST /api/todos` with `{ "text": "" }` (empty string), **When** Zod validation runs, **Then** I receive `400 Bad Request` with `{ error: "..." }` describing the validation failure
6. **Given** I send any request with an ID that doesn't exist, **When** the handler queries the database, **Then** I receive `404 Not Found` with `{ error: "Todo not found" }`

## Tasks / Subtasks

- [x] Task 1: Create database plugin (AC: #1-#6 prerequisite)
  - [x] 1.1 Create `backend/src/plugins/database.ts` — Fastify plugin using `fastify-plugin` that creates a `pg.Pool` from `DATABASE_URL` env, decorates `fastify.pg` with the pool
  - [x] 1.2 Add graceful shutdown: register `onClose` hook to call `pool.end()`
  - [x] 1.3 Register database plugin in `buildApp()` in `app.ts`
- [x] Task 2: Create todo repository (AC: #1, #2, #3, #4, #6)
  - [x] 2.1 Create `backend/src/repositories/todos.repository.ts` with functions: `findAll(pool)`, `findById(pool, id)`, `create(pool, text)`, `update(pool, id, data)`, `remove(pool, id)`
  - [x] 2.2 Use `@nearform/sql` tagged template literals for ALL queries — no string interpolation
  - [x] 2.3 `findAll` returns todos ordered by `created_at ASC`
  - [x] 2.4 `create` lets PostgreSQL generate UUID via `gen_random_uuid()` and sets `completed: false`, `created_at: NOW()`
  - [x] 2.5 `update` returns `null` if ID not found (rows affected = 0)
  - [x] 2.6 `remove` returns `false` if ID not found (rows affected = 0)
  - [x] 2.7 All functions map DB `snake_case` columns to `camelCase` TypeScript fields (e.g., `created_at` → `createdAt`)
- [x] Task 3: Wire fastify-type-provider-zod into Fastify (AC: #5)
  - [x] 3.1 In `app.ts`, add `.withTypeProvider<ZodTypeProvider>()` and register `serializerCompiler`/`validatorCompiler` from `fastify-type-provider-zod`
  - [x] 3.2 Verify the type provider is available to route handlers
- [x] Task 4: Create todo routes plugin (AC: #1, #2, #3, #4, #5, #6)
  - [x] 4.1 Create `backend/src/routes/todos.routes.ts` as a Fastify plugin
  - [x] 4.2 `GET /todos` — calls `findAll`, wraps in `{ data }` envelope, returns 200
  - [x] 4.3 `POST /todos` — validates body with `createTodoSchema`, calls `create`, wraps in `{ data }`, returns 201
  - [x] 4.4 `PATCH /todos/:id` — validates params (UUID), validates body with `updateTodoSchema`, calls `update`, returns 200 with `{ data }` or 404
  - [x] 4.5 `DELETE /todos/:id` — validates params (UUID), calls `remove`, returns 204 or 404
  - [x] 4.6 Add Zod schema for route params: `z.object({ id: z.string().uuid() })`
  - [x] 4.7 Set up error handler for Zod validation failures → 400 with `{ error: message }`
  - [x] 4.8 Register todo routes in `buildApp()` with prefix `/api`
- [x] Task 5: Write route tests (AC: #1-#6)
  - [x] 5.1 Create `backend/src/routes/todos.routes.test.ts`
  - [x] 5.2 Test `POST /api/todos` with valid body → 201 + correct response shape
  - [x] 5.3 Test `GET /api/todos` → 200 + array ordered by createdAt
  - [x] 5.4 Test `PATCH /api/todos/:id` with valid data → 200 + updated fields
  - [x] 5.5 Test `DELETE /api/todos/:id` → 204
  - [x] 5.6 Test `POST /api/todos` with empty text → 400 validation error
  - [x] 5.7 Test `PATCH /api/todos/:nonexistent` → 404
  - [x] 5.8 Test `DELETE /api/todos/:nonexistent` → 404
  - [x] 5.9 Test `PATCH /api/todos/not-a-uuid` → 400 (param validation)
- [x] Task 6: Validate (all ACs)
  - [x] 6.1 Run `npm run lint` — passes
  - [x] 6.2 Run `npm run test` — all tests pass (existing + new)
  - [x] 6.3 Run `npx tsc --noEmit` — passes (pre-existing shared/schemas vitest import error only)

## Dev Notes

### Architecture Patterns & Constraints

- **Response envelope**: Success responses use `{ data: T }` wrapper. Error responses use `{ error: string }`. The only exception is `DELETE` which returns `204` with no body. [Source: docs/architecture.md#API & Communication Patterns]
- **Route organization**: Routes registered as Fastify plugins via `fastify.register()`. Todo routes go in `backend/src/routes/todos.routes.ts`. [Source: project-context.md#Fastify Rules]
- **Repository pattern**: All DB access through `backend/src/repositories/todos.repository.ts`. Route handlers NEVER import `pg` directly. [Source: docs/architecture.md#Data Access Boundary]
- **Zod type provider**: Use `fastify-type-provider-zod` to integrate Zod schemas with Fastify's validation/serialization system. This was deferred from Story 2.1 and MUST be wired in this story. [Source: docs/stories/2-1-health-check-api-skeleton.md#Review Findings]
- **Named exports only**: No default exports anywhere — use named exports. [Source: project-context.md#Code Quality Rules]
- **`verbatimModuleSyntax`**: Use `import type` for type-only imports. [Source: backend/tsconfig.json]
- **Import extensions**: Use `.js` extensions for local imports (ESM convention with bundler moduleResolution). [Source: Story 2.1 Debug Log]
- **No `any` type**: Use `unknown` and narrow. Use `as const` instead of enums. [Source: project-context.md#Language Rules]
- **`fastify-plugin` (`fp`)**: Use for plugins that need to break encapsulation (database decorator must be visible to routes). See `cors.ts` for pattern. [Source: backend/src/plugins/cors.ts]

### Database Plugin Pattern

The database plugin MUST use `fastify-plugin` to break Fastify encapsulation so that `fastify.pg` is accessible in route handlers:

```typescript
import type { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';
import pg from 'pg';

const databasePluginHandler = async (fastify: FastifyInstance): Promise<void> => {
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
  });

  fastify.decorate('pg', pool);

  fastify.addHook('onClose', async () => {
    await pool.end();
  });
};

export const databasePlugin = fp(databasePluginHandler, { name: 'database' });
```

You will need to augment Fastify's type declarations:

```typescript
declare module 'fastify' {
  interface FastifyInstance {
    pg: pg.Pool;
  }
}
```

### Repository Pattern (snake_case → camelCase mapping)

```typescript
import SQL from '@nearform/sql';
import type { Pool } from 'pg';
import type { Todo } from '@shared/schemas/todo.js';

interface TodoRow {
  id: string;
  text: string;
  completed: boolean;
  created_at: string;
}

const mapRow = (row: TodoRow): Todo => ({
  id: row.id,
  text: row.text,
  completed: row.completed,
  createdAt: row.created_at,
});
```

### Zod Type Provider Setup

In `app.ts`, wire the type provider:

```typescript
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from 'fastify-type-provider-zod';

// Inside buildApp():
const fastify = Fastify({ logger }).withTypeProvider<ZodTypeProvider>();
fastify.setValidatorCompiler(validatorCompiler);
fastify.setSerializerCompiler(serializerCompiler);
```

**CRITICAL**: After adding `.withTypeProvider<ZodTypeProvider>()`, the return type of `buildApp()` changes from `FastifyInstance` to `FastifyInstance & { ... }`. You may need to update the return type or use `as FastifyInstance` for backward compatibility with existing tests.

### Route Definition with Zod Schemas

```typescript
import { createTodoSchema, updateTodoSchema } from '@shared/schemas/todo.js';
import { z } from 'zod';

const paramsSchema = z.object({ id: z.string().uuid() });

// In route plugin:
fastify.post('/todos', {
  schema: { body: createTodoSchema },
}, async (request, reply) => {
  const { text } = request.body;
  // ...
  return reply.status(201).send({ data: todo });
});
```

### Validation Error Handling

`fastify-type-provider-zod` automatically returns 400 for Zod validation failures, BUT the default error format may not match the `{ error: string }` envelope. You need to set a custom error handler:

```typescript
fastify.setErrorHandler((error, request, reply) => {
  if (error.validation) {
    return reply.status(400).send({ error: error.message });
  }
  request.log.error(error);
  return reply.status(500).send({ error: 'Internal server error' });
});
```

**Note**: With `fastify-type-provider-zod`, validation errors have `error.statusCode === 400` and contain the Zod error message. Test the exact error format to ensure it matches the `{ error: string }` pattern.

### Existing Code State (Files Being Modified)

| File | Current State | Changes Required |
|------|--------------|-----------------|
| `backend/src/app.ts` | Creates Fastify, registers cors + health routes | Add: type provider, validator/serializer compilers, database plugin, todo routes |
| `backend/src/routes/health.routes.ts` | Returns `{ status: "ok" }` | No changes |
| `backend/src/plugins/cors.ts` | CORS via fastify-plugin | No changes |
| `backend/src/repositories/.gitkeep` | Placeholder | Delete, replace with `todos.repository.ts` |
| `shared/schemas/todo.ts` | Defines `todoSchema`, `createTodoSchema`, `updateTodoSchema` | No changes — use as-is |

### File Changes Summary

| Action | Path | Purpose |
|--------|------|---------|
| CREATE | `backend/src/plugins/database.ts` | pg Pool plugin with fastify-plugin, decorates `fastify.pg` |
| CREATE | `backend/src/repositories/todos.repository.ts` | CRUD functions with @nearform/sql, snake→camel mapping |
| CREATE | `backend/src/routes/todos.routes.ts` | REST endpoints with Zod validation via type provider |
| CREATE | `backend/src/routes/todos.routes.test.ts` | API integration tests via fastify.inject() |
| MODIFY | `backend/src/app.ts` | Wire type provider, database plugin, todo routes, error handler |
| DELETE | `backend/src/repositories/.gitkeep` | No longer needed |

### Testing Approach

- Tests use `buildApp()` with the real database plugin pointing to the test database
- Set `DATABASE_URL` env to `postgresql://postgres:postgres@localhost:5432/bmad_todo_test` in test setup
- Use Fastify `inject()` for all route tests — no real HTTP server needed
- Clean up test data between tests (TRUNCATE or DELETE)
- Test both success AND failure paths (validation errors, 404s)
- Verify response shapes match the `{ data: T }` / `{ error: string }` envelope

**Test database**: The `db/init-test.sql` already creates a `bmad_todo_test` database with the todos table. Docker Compose mounts it as `02-init-test.sql`.

### Shared Schema Usage

The Zod schemas in `shared/schemas/todo.ts` are already defined:
- `todoSchema` — full todo shape (id, text, completed, createdAt)
- `createTodoSchema` — `{ text: string }` (trimmed, min 1 char)
- `updateTodoSchema` — `{ completed: boolean }`

Import with: `import { createTodoSchema, updateTodoSchema } from '@shared/schemas/todo.js';`

The `@shared` path alias is configured in `backend/tsconfig.json` → `"@shared/*": ["../shared/*"]`

### Environment Variables

- `DATABASE_URL` — PostgreSQL connection string (default in docker-compose: `postgresql://postgres:postgres@db:5432/bmad_todo`)
- For local dev outside Docker: `postgresql://postgres:postgres@localhost:5432/bmad_todo`
- For tests: `postgresql://postgres:postgres@localhost:5432/bmad_todo_test`

### Previous Story Intelligence

From Story 2.1 implementation:
- **Import paths**: Use `.js` extensions for relative imports (e.g., `'./plugins/database.js'`)
- **fastify-plugin**: Required for any plugin whose decorations must be visible outside the plugin's encapsulation scope (like database pool)
- **Deferred from 2.1**: `fastify-type-provider-zod` not wired — MUST be done in this story
- **Deferred from 2.1**: No 404 handler defined — implement via the error handler in this story
- **Test pattern**: Use `buildApp({ logger: false })` in tests to suppress log output
- **Lint rules**: Import ordering enforced by `eslint-plugin-simple-import-sort` — externals first, then internal (`@shared`), then relative

### Project Structure Notes

- Route file at `backend/src/routes/todos.routes.ts` — matches architecture plan
- Repository at `backend/src/repositories/todos.repository.ts` — matches architecture plan
- Database plugin at `backend/src/plugins/database.ts` — matches architecture plan
- All files use `kebab-case` naming convention

### References

- [Source: docs/architecture.md#API & Communication Patterns] — REST endpoint table, response envelope, HTTP status codes
- [Source: docs/architecture.md#Data Architecture] — pg + @nearform/sql, repository pattern, snake→camel mapping
- [Source: docs/architecture.md#Implementation Patterns] — Naming patterns, error handling, enforcement guidelines
- [Source: docs/architecture.md#Project Structure] — File locations for routes, plugins, repositories
- [Source: docs/epics.md#Story 2.2] — Acceptance criteria source
- [Source: docs/epics.md#Story 2.3] — Repository contract (findAll, findById, create, update, remove)
- [Source: project-context.md#Fastify Rules] — Plugin system, Zod type provider, repository pattern
- [Source: shared/schemas/todo.ts] — Existing Zod schemas to use (createTodoSchema, updateTodoSchema)
- [Source: docs/stories/2-1-health-check-api-skeleton.md#Review Findings] — Deferred: type provider, 404 handler
- [Source: db/init.sql] — Table schema: id UUID, text TEXT, completed BOOLEAN, created_at TIMESTAMPTZ
- [Source: db/init-test.sql] — Test database `bmad_todo_test` with same schema

### Review Findings

- [x] [Review][Patch] DATABASE_URL not validated on startup [backend/src/plugins/database.ts:13] — Pool created with undefined connectionString; first query fails with opaque error
- [x] [Review][Patch] Route handlers use `as` type assertions instead of Zod type provider inference [backend/src/routes/todos.routes.ts:22-48] — Bypasses compile-time type safety that fastify-type-provider-zod provides
- [x] [Review][Patch] `TodoRow.created_at` typed as `string` but node-postgres returns `Date` for TIMESTAMPTZ [backend/src/repositories/todos.repository.ts:9,16] — TypeScript type is a lie; works only because JSON.stringify calls Date.toJSON()
- [x] [Review][Patch] `result.rows[0]` unguarded in `create()` [backend/src/repositories/todos.repository.ts:39] — If INSERT RETURNING yields zero rows, mapRow(undefined) produces garbage
- [x] [Review][Patch] No max length on todo text field [shared/schemas/todo.ts:11] — Arbitrarily long text; storage and memory exhaustion risk
- [x] [Review][Defer] GET /todos returns unbounded results (no pagination) [backend/src/routes/todos.routes.ts:12] — deferred, spec does not require pagination
- [x] [Review][Defer] No response schemas defined; serializerCompiler configured but unused [backend/src/routes/todos.routes.ts] — deferred, future hardening
- [x] [Review][Defer] No connection pool tuning (max, timeouts) [backend/src/plugins/database.ts] — deferred, pre-existing infra concern
- [x] [Review][Defer] No startup connection health check [backend/src/plugins/database.ts] — deferred, pre-existing infra concern
- [x] [Review][Defer] Hardcoded test database URL [backend/src/routes/todos.routes.test.ts:5] — deferred, pre-existing pattern

## Dev Agent Record

### Agent Model Used

### Debug Log References

### Completion Notes List

### File List
