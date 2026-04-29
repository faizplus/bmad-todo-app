# Deferred Work

## Deferred from: code review of 2-1-health-check-api-skeleton (2025-07-17)

- CORS origin fallback leaks dev URL if CORS_ORIGIN env var unset in production (cors.ts:7) — defensive hardening, not in story scope
- CORS_ORIGIN only supports single origin string; no array/regex support (cors.ts:7) — not in story requirements
- PORT negative/fractional/out-of-range values pass through to Fastify listen unvalidated (server.ts:4) — Fastify rejects at listen time
- buildApp leaks Fastify instance (never closed) if second plugin registration throws (app.ts:16-17) — low probability, defensive
- fastify-type-provider-zod not wired into Fastify instance (app.ts) — needed when schemas are introduced in Story 2.2
- No 404 behavior tested or custom handler defined (health.routes.ts) — default Fastify 404 acceptable for MVP
