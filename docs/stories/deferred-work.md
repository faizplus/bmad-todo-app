# Deferred Work

## Deferred from: code review of 3-5-card-elevated-layout-design-system (2026-04-30)

- Non-null assertion on `document.getElementById('root')!` in main.tsx — pre-existing from project scaffold; crashes if root element missing from HTML

## Deferred from: code review of 3-4-toggle-delete-with-optimistic-updates (2026-04-29)

- Tests don't verify optimistic rollback visual state — rollback tested at context layer; visual verification is e2e scope (story 4-4)
- No concurrency guard for rapid double-clicks causing duplicate mutations — architectural concern from story 3-1; not in scope for this story

## Deferred from: code review of 3-3-add-todo-with-input-field (2026-04-29)

- Page heading deleted with no replacement (WCAG 1.3.1) — design decision; page structure will be addressed in story 3-5 layout
- No input length limit — backend validates via Zod schema; client-side limit deferred until UX spec addresses it
- Hardcoded `background: white` vs CSS custom properties — dark mode not in scope; revisit if theme support added
- CSS custom properties `--slate-9`/`--slate-12` lack fallback values — defined in Radix theme; low risk
- `autoFocus` a11y concern for SPA navigation — spec explicitly requires it (AC 8); revisit in story 4-2 (keyboard/focus management)

## Deferred from: code review of 3-2-todo-list-empty-loading-error-states (2026-04-29)

- No per-item disabled state for rapid double-clicks — story 3-4 adds per-item pending/disabled tracking
- Hard-coded `background: white` with no dark mode support — no dark mode requirement in current spec
- No retry attempt limit or backoff on retry button — defensive concern, not in spec requirements
- `aria-label` unbounded length for very long `todo.text` (up to 1000 chars) — low priority UX concern for screen readers

## Deferred from: code review of 3-1-api-client-todo-context-provider (2026-04-29)

- Race condition: concurrent mutations use stale snapshots for rollback — Story 3-4 handles with pending tracking/button disabling
- No AbortController cleanup on unmount — React 19 removed the warning; no user-facing bug currently
- No response-shape validation (trusts response.data.data blindly) — backend co-developed; add Zod validation at boundary if external APIs integrated
- No request timeout on Axios instance — nice-to-have; not in spec requirements
- No loading/disabled state for mutations (invites duplicate submissions) — Story 3-4 adds per-item pending state

## Deferred from: code review of 2-3-database-repository-integration-tests (2026-04-29)

- No tests for invalid inputs (empty text, malformed UUID) — route layer handles validation via Zod; repository tests focus on contract not boundary defense
- No test for `update` with `completed: false` toggle-back — AC 6 only specifies `{ completed: true }`; worth adding when test coverage is expanded

## Deferred from: code review of 2-2-todo-crud-api-with-validation (2026-04-29)

- GET /todos returns unbounded results (no pagination) — spec does not require pagination; revisit when data volume grows
- No response schemas defined; serializerCompiler configured but unused — future hardening for contract enforcement and fast serialization
- No connection pool tuning (max, timeouts) on pg.Pool — infra concern, defaults acceptable for MVP
- No startup connection health check in database plugin — bad config won't surface until first request
- Hardcoded test database URL in todos.routes.test.ts — should come from env var with fallback

## Deferred from: code review of 2-1-health-check-api-skeleton (2025-07-17)

- CORS origin fallback leaks dev URL if CORS_ORIGIN env var unset in production (cors.ts:7) — defensive hardening, not in story scope
- CORS_ORIGIN only supports single origin string; no array/regex support (cors.ts:7) — not in story requirements
- PORT negative/fractional/out-of-range values pass through to Fastify listen unvalidated (server.ts:4) — Fastify rejects at listen time
- buildApp leaks Fastify instance (never closed) if second plugin registration throws (app.ts:16-17) — low probability, defensive
- fastify-type-provider-zod not wired into Fastify instance (app.ts) — needed when schemas are introduced in Story 2.2
- No 404 behavior tested or custom handler defined (health.routes.ts) — default Fastify 404 acceptable for MVP
