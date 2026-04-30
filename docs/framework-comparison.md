# Framework Comparison

## Introduction

This document evaluates the technology choices made for the bmad-todo-app — a single-user CRUD todo application built with React, Fastify, and PostgreSQL. For each architectural layer (frontend, backend, database), we compare the chosen technology against two alternatives.

The goal is not to declare winners, but to explain *why* this stack was selected given this project's constraints: TypeScript end-to-end, Docker-based deployment, schema-driven validation, and accessibility requirements.

## Contents

- [Evaluation Criteria](#evaluation-criteria)
- [Frontend: React vs Vue vs Svelte](#frontend-react-vs-vue-vs-svelte)
- [Backend: Fastify vs Express vs Hono](#backend-fastify-vs-express-vs-hono)
- [Database: PostgreSQL vs SQLite vs MongoDB](#database-postgresql-vs-sqlite-vs-mongodb)
- [Why This Stack](#why-this-stack)
- [Trade-offs & Honest Assessment](#trade-offs--honest-assessment)

## Evaluation Criteria

Each framework is assessed on four dimensions:

1. **Performance** — Runtime speed, bundle size, startup time
2. **Developer Experience** — TypeScript support, tooling, learning curve
3. **Ecosystem Maturity** — Community size, library availability, long-term viability
4. **Project Suitability** — How well it fits this specific project's constraints

---

## Frontend: React vs Vue vs Svelte

| Dimension | React (chosen) | Vue | Svelte |
|-----------|---------------|-----|--------|
| **Performance** | Larger bundle (~40KB min+gz); Virtual DOM overhead | Smaller bundle (~33KB); reactive system avoids full diffing | Smallest bundle (~2KB runtime); compile-time reactivity, no Virtual DOM |
| **Developer Experience** | Hooks model, JSX, extensive TypeScript support | Single-file components, Options + Composition API, good TS support | Simple reactive syntax, less boilerplate, TS support improving |
| **Ecosystem Maturity** | Largest ecosystem; Radix, React Aria, thousands of libraries | Strong ecosystem; Vuetify, Headless UI; smaller than React | Growing but smallest; fewer battle-tested component libraries |
| **Project Suitability** | Best accessibility libraries (Radix Themes used here); Vite-native | Vite-native; would work well but fewer accessible component libraries | Vite-native; limited accessible UI library options |

### React — Why Chosen

React's decisive advantage for this project is its accessibility ecosystem. Radix Themes provides accessible primitives out of the box, which directly supports the WCAG compliance requirements. The hooks model maps cleanly to the optimistic update pattern (snapshot state → mutate → revert on error). TypeScript integration is first-class.

### Trade-offs Accepted

- Bundle is larger than necessary for a todo app
- More boilerplate for simple state (`useState` + setter) vs Svelte's `let x = value`
- Virtual DOM overhead is irrelevant at this scale but adds conceptual complexity

### Honest Assessment

For a simple todo app, Svelte would produce a smaller, faster result with less code. Vue would be equally capable. React was chosen because the accessibility tooling ecosystem (Radix) and the demonstrable patterns (hooks, optimistic updates) align with the project's educational goals.

---

## Backend: Fastify vs Express vs Hono

| Dimension | Fastify (chosen) | Express | Hono |
|-----------|-----------------|---------|------|
| **Performance** | ~75K req/s; schema-based serialization | ~15K req/s; minimal overhead but no built-in optimizations | ~100K+ req/s; Web Standards API, edge-optimized |
| **Developer Experience** | Type provider system, plugin architecture, built-in validation hooks | Minimal API, learn in 10 minutes, middleware chaining | Lightweight, Web Standards, good TypeScript support |
| **Ecosystem Maturity** | Mature (v5); strong plugin ecosystem, active development | Most mature Node.js framework; massive middleware library | Newer (2022+); growing fast but smaller plugin ecosystem |
| **Project Suitability** | Native Zod type provider = type-safe request/response; plugin system organizes routes cleanly | Would work but requires manual Zod integration; no type provider | Would work; Zod validators available but less integrated than Fastify's type provider |

### Fastify — Why Chosen

The `fastify-type-provider-zod` package is the key differentiator. It connects Zod schemas directly to route definitions, giving compile-time type safety for request params, body, query, and response — without any manual type assertions. This aligns perfectly with the project's "Zod as single source of truth" principle.

The plugin system also maps cleanly to the repository pattern: database access is registered as a plugin, routes are plugins, and the dependency injection is explicit.

### Trade-offs Accepted

- Steeper learning curve than Express (plugin lifecycle, decorators, encapsulation)
- Plugin architecture adds complexity that a 5-endpoint todo API doesn't strictly need
- Smaller community than Express means fewer Stack Overflow answers

### Honest Assessment

Express would be simpler to set up for this scope. Hono would be faster. But neither provides the integrated type-provider experience that makes Zod schemas flow seamlessly from validation to TypeScript types. For a project demonstrating schema-driven development, Fastify is the natural fit.

---

## Database: PostgreSQL vs SQLite vs MongoDB

| Dimension | PostgreSQL (chosen) | SQLite | MongoDB |
|-----------|-------------------|--------|---------|
| **Performance** | Excellent concurrent read/write; connection pooling | Fastest for single-user reads; write locks limit concurrency | Fast document reads; horizontal scaling for large datasets |
| **Developer Experience** | Requires running server; rich SQL; excellent tooling | Zero-config, single file; limited SQL dialect | Schema-flexible; no migrations needed; different query paradigm |
| **Ecosystem Maturity** | 35+ years; industry standard; every hosting provider supports it | Embedded everywhere; growing server-side adoption (Turso, Litestream) | Widely used; strong cloud offerings (Atlas); mature drivers |
| **Project Suitability** | Docker Compose makes setup trivial; production-grade from day one; ACID guarantees | Would work for single-user; no Docker needed; but harder to demonstrate containerization patterns | Document model is overkill; no relational integrity needed but no benefit either |

### PostgreSQL — Why Chosen

Docker Compose eliminates PostgreSQL's traditional setup complexity — `docker compose up` gives you a production-grade database with zero local installation. This demonstrates containerization patterns (the project's DevOps goals) while providing ACID guarantees and standard SQL.

The `pg` driver with `@nearform/sql` tagged templates gives parameterized queries naturally, preventing SQL injection without an ORM abstraction layer.

### Trade-offs Accepted

- Requires a Docker container running (vs SQLite's zero-process model)
- Overkill for a single-table todo app with no concurrent users
- Adds Docker dependency to the development workflow

### Honest Assessment

SQLite would be the pragmatic choice for a todo app — no server, no container, instant setup. PostgreSQL was chosen because (1) Docker Compose is a project requirement anyway, (2) it demonstrates production-ready patterns that transfer to real applications, and (3) it avoids a migration later if the app grew.

---

## Why This Stack

The choices form a coherent system optimized for **type safety end-to-end**:

```
Zod Schema (shared/) → Fastify Type Provider → TypeScript Types → React Props
```

- **Zod** defines the truth once
- **Fastify** validates at the boundary and infers types
- **TypeScript** catches mismatches at compile time
- **React** consumes typed data with confidence

Supporting this: **Vite** builds both frontend and powers dev tooling, **PostgreSQL + Docker** provides production-parity in development, and **Vitest + Playwright** validate the full stack.

## Trade-offs & Honest Assessment

**What we gave up:**

| Trade-off | Alternative that wins | Why it's acceptable |
|-----------|----------------------|---------------------|
| Smallest possible bundle | Svelte (~2KB vs ~40KB) | Bundle size is irrelevant for a todo app; React's ecosystem value outweighs |
| Simplest backend setup | Express (5 lines to start) | Fastify's type provider justifies the extra setup for schema-driven development |
| Zero-infrastructure database | SQLite (no Docker needed) | Docker is already required; PostgreSQL demonstrates production patterns |
| Edge deployment | Hono + SQLite/Turso | Not a project goal; traditional container deployment is the target |

**The honest truth:** For a single-user todo app, almost any modern stack works. These choices optimize for demonstrating specific patterns — type-safe API boundaries, containerized deployment, schema-driven validation, and accessible UI — rather than minimizing complexity.
