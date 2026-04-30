# AI Integration Log

## Overview

**Project:** bmad-todo-app — A full-stack Todo application built with React, Fastify, and PostgreSQL  
**Development Period:** April 29–30, 2026  
**AI Tools Used:** Claude Opus 4.6 via GitHub Copilot (VS Code)  
**Methodology:** BMAD (Business Manager AI Developer) structured workflow  
**Total Stories Completed:** 18 across 5 epics  

This document reflects on how AI assisted throughout the development lifecycle — what worked, what didn't, and what required human judgment. The intent is honest assessment, not advocacy.

---

## Development Timeline & AI Usage

### Epic 1: Project Setup & DevOps Foundation

**Stories:** Monorepo scaffolding, Docker Compose + PostgreSQL, Test infrastructure

AI generated the initial project structure including `package.json` workspaces, Docker Compose configuration, and test framework setup (Vitest + Playwright). The scaffolding was effective — conventional monorepo patterns are well within AI's training data.

**Effective prompts:** Story files with explicit file paths and acceptance criteria. The BMAD `create-story` workflow front-loaded context so the dev agent didn't need to ask clarifying questions.

**Outcome:** Clean first pass. Code review (story 1-3) found 5 issues: missing DATABASE_URL validation at startup, test config path errors, and whitespace handling in schemas. These were the kind of defensive checks AI tends to skip unless specifically prompted.

### Epic 2: Backend API & Data Layer

**Stories:** Health check endpoint, CRUD API with Zod validation, Repository integration tests

AI produced the Fastify plugin architecture, Zod schema definitions in `shared/schemas/`, and the repository pattern (`todos.repository.ts`). The `fastify-type-provider-zod` integration required the story's Dev Notes to specify the exact wiring — without that context, AI would likely have used manual validation.

**Effective approach:** Defining Zod schemas first in `shared/schemas/todo.ts`, then deriving TypeScript types with `z.infer<>`. AI followed this pattern consistently once established.

**Code review findings (story 2-2):** 6 patches — unguarded row access, missing max text length validation (255 chars), response schema not matching actual output shape. Also 4 deferred items including pagination and connection pool tuning. Pattern: AI implements the happy path thoroughly but under-validates at boundaries.

### Epic 3: Frontend UI & Core Interactions

**Stories:** API client + context provider, Todo list states, Input field, Toggle/delete with optimistic updates, Card layout design system

This was the densest epic (5 stories). AI generated the Axios service layer, React Context with optimistic updates (snapshot-revert pattern), component hierarchy, and CSS modules. Each story built cleanly on the previous one because the BMAD story files referenced exact file paths and existing patterns.

**Specific success:** Story 3-4's optimistic update implementation. The context already had `toggleTodo`/`deleteTodo` stubs from story 3-1. AI correctly identified where to add error rollback logic and inline error display with `aria-live="polite"` for accessibility.

**Code review patterns:** Stories 3-1 through 3-4 each received review patches. Recurring themes:
- Missing ARIA attributes that weren't in the AC but were implied by project-context.md rules
- Radix UI component usage (reviews pushed toward `<Button>` over native `<button>`)
- Race condition handling deferred to later stories

### Epic 4: Accessibility, Responsiveness & E2E Testing

**Stories:** Responsive layout, Keyboard navigation, Semantic HTML, Playwright E2E suite

AI generated responsive CSS with mobile-first breakpoints, focus management utilities, semantic landmark elements, and 6 Playwright test files. The E2E tests (`e2e/tests/`) covered CRUD operations, keyboard navigation, error recovery, responsive viewports, accessibility (via `@axe-core/playwright`), and a smoke test.

**Story 4-4 review:** 12 patches — the highest of any story. Issues included incorrect strikethrough assertions, missing response validation in helpers, timing problems with rapid interactions, and desktop hover states not tested. E2E tests are where AI produces the most first-pass errors because they depend on actual runtime behavior that can't be statically reasoned about.

### Epic 5: Quality Assurance & Documentation

**Stories:** Coverage reporting, Accessibility audit, README, AI integration log

AI configured `@vitest/coverage-v8` achieving 96% backend / 97.6% frontend coverage without padding tests. The accessibility audit found and fixed one color-contrast violation (`--slate-9` → `--slate-11` in EmptyState). Documentation stories (README, this log) are where AI shifts from code generation to prose synthesis.

---

## MCP Server Usage

**None were used.** Direct LLM interaction via VS Code's GitHub Copilot extension was sufficient for all development tasks. The BMAD workflow provided structured context through story files, making external tool integrations unnecessary for this project's scope.

---

## Test Generation

### Backend Integration Tests (Vitest + Fastify inject)

**What AI generated correctly:**
- Fastify `app.inject()` pattern for HTTP testing without network overhead
- Proper `beforeEach`/`afterEach` lifecycle for app build/teardown
- Status code assertions for success paths (200, 201, 204)
- Response body shape validation

**What AI missed:**
- Database state isolation between test runs (required explicit seed/reset scripts in `db/init-test.sql`)
- Error path coverage for 400/404 was initially sparse — code review added max-length and not-found assertions
- Connection pool behavior under test (DATABASE_URL validation was added post-review)

### Frontend Component Tests (Testing Library)

**What AI generated correctly:**
- Semantic queries (`getByRole`, `getByText`) over implementation-detail selectors
- UserEvent for interaction testing (click, type, keyboard)
- Service mocking via axios mock (consistent pattern across 12 test files)
- Provider wrapping (Radix Theme + TodoContext) in test utils

**What required correction:**
- `aria-busy` placement: initially on a skeleton div, moved to `<main>` element per review
- Loading state test assertions needed `findBy` async queries instead of `getBy`
- Accessibility attributes (`aria-label`, `role="status"`) were often added only after review flagged them

### E2E Tests (Playwright)

**What AI generated correctly:**
- Test structure and user-flow descriptions
- API seeding for test data setup
- Basic CRUD verification (add, complete, delete)
- Viewport testing for responsive assertions

**What required significant rework (12 review patches on story 4-4):**
- Strikethrough style assertion used wrong CSS property
- Response body not validated after API calls in helpers
- Empty input submission didn't verify no API call was made
- Timing: `page.fill()` followed immediately by assertion without waiting for network
- Focus management after delete not tested
- Desktop-specific hover states missed entirely

**Key insight:** E2E tests have the highest error rate because AI can't execute the app to verify behavior. Static reasoning about async DOM state is where AI struggles most.

---

## Debugging with AI

### Case 1: Color Contrast Violation (Story 5-2)

**Problem:** Axe-core flagged `.helperText` in EmptyState with 3.3:1 contrast ratio (needs 4.5:1 for WCAG AA).  
**AI approach:** Identified the CSS variable `--slate-9` as the cause, suggested `--slate-11` which provides sufficient contrast within the Radix color system.  
**Outcome:** First suggestion worked. AI's knowledge of Radix UI's color scale semantics was accurate.

### Case 2: CORS Configuration (Story 2-1)

**Problem:** Frontend dev server couldn't reach backend API — browser blocked cross-origin requests.  
**AI approach:** Added `@fastify/cors` plugin registration in the app factory with origin configuration.  
**Outcome:** Straightforward fix. This is a common pattern well-represented in training data.

### Case 3: Optimistic Update Rollback (Story 3-4)

**Problem:** Failed toggle/delete operations left UI in inconsistent state — optimistic state applied but never reverted.  
**AI approach:** Implemented snapshot-before-mutate pattern in TodoContext: capture state, apply optimistic change, revert to snapshot on API error, surface error via `InlineError` component.  
**Outcome:** Required iteration. First attempt didn't re-throw errors from context methods, which meant the consuming component couldn't display inline errors. Fixed after review.

### Case 4: Playwright Timing Issues (Story 4-4)

**Problem:** E2E tests flaked — assertions ran before DOM updated after API calls.  
**AI approach:** Added `waitForResponse` and `waitForSelector` guards before assertions.  
**Outcome:** Partially effective. Some timing issues (rapid fill, post-delete focus) required review patches to add explicit waits. AI tends to underestimate async timing in E2E contexts.

### Case 5: Shared Schema Coverage Instrumentation (Story 5-1)

**Problem:** `shared/schemas/` tests ran via backend's Vitest but coverage wasn't reported because files were outside the backend `src/` directory.  
**AI approach:** Extended the `coverage.include` glob in `backend/vitest.config.ts` to include `../shared/**/*.ts`.  
**Outcome:** First suggestion worked after review identified the gap.

---

## Limitations & Human Expertise Required

### Where AI Fell Short

1. **Defensive validation at system boundaries:** AI consistently under-validated. DATABASE_URL checks, max-length constraints, response schema accuracy — all added post-review. AI generates the functional path but not the paranoid path.

2. **ARIA and accessibility nuance:** While AI produced semantic HTML structure, the precise placement of `aria-busy`, `aria-live`, and `role` attributes frequently required correction. Knowing *what* to do vs *where exactly* to put it differs.

3. **E2E test reliability:** AI cannot reason about actual runtime timing. Every Playwright test suite needed patches for async behavior, network timing, and focus management after DOM mutations.

4. **Radix UI component conventions:** Reviews repeatedly pushed native elements toward Radix equivalents (`<Button>` over `<button>`). AI defaulted to native HTML unless the story explicitly specified the component library.

5. **Deferred architectural decisions:** Items like pagination, connection pool tuning, retry logic, and parallel test execution were consistently deferred. AI implements what's asked but doesn't flag what's missing for production readiness.

### Where Human Expertise Was Critical

- **Code review as quality gate:** Every story that went through review received patches. The pattern of using a different LLM for review (as BMAD recommends) caught issues the implementing agent's own verification missed.
- **Project-level consistency:** Ensuring the same patterns (named exports, kebab-case files, `as const` over `enum`) were followed across 17 stories required the `project-context.md` rules file — without it, AI would drift.
- **Scope discipline:** The project-context.md "Critical Don't-Miss Rules" prevented AI from adding unrequested features, authentication, or premature abstractions.

---

## BMAD Method Integration

### Structured Workflow

The BMAD pipeline — Product Brief → PRD → Architecture → Epics → Stories → Sprint Planning → Implementation — provided the scaffolding that made AI-driven development predictable:

1. **PRD** (`docs/prd.md`): Defined scope boundaries (single-user, no auth, REST on `/todos` only)
2. **Architecture** (`docs/architecture.md`): Locked technology choices before implementation began
3. **Epics** (`docs/epics.md`): Mapped 31 functional requirements to 5 ordered epics
4. **Stories** (`docs/stories/`): Each story included Dev Notes with architecture refs, file paths, and "do nots" — this context prevented the AI from wandering
5. **Sprint Status** (`docs/stories/sprint-status.yaml`): Single source of truth for progress tracking

### BMAD Agents/Skills Used

| Agent/Skill | Purpose | Assessment |
|---|---|---|
| PM (create-prd) | Requirements document | Effective — clear scope constraints |
| Architect (create-architecture) | Technology decisions | Effective — prevented mid-project pivots |
| Sprint Planning | Status tracking | Simple but sufficient for single-developer flow |
| Create Story | Context-rich story files | **Most impactful** — front-loaded context eliminated ambiguity |
| Dev Story | Story implementation | Worked well for code stories; documentation stories less natural |
| Code Review | Post-implementation review | Caught real issues every time; different-LLM recommendation is sound |

### What Worked Well

- **Story-driven development with comprehensive Dev Notes** meant the AI agent rarely needed clarification. Each story was self-contained with explicit file paths, acceptance criteria, and anti-patterns.
- **Sprint-status.yaml** provided clear ordering so the dev agent always knew what to work on next.
- **Git workflow automation** (feature branches, structured commits) via `bmad-dev-story.user.toml` kept history clean without manual intervention.

### What Could Improve

- **Documentation stories** (like this one) don't fit the red-green-refactor cycle well. The workflow's testing steps become awkward for pure prose output.
- **Code review as separate step** means context switches. An inline review during implementation could catch issues earlier.
- **Deferred items accumulate** across stories without a systematic triage mechanism.

---

## Reflections & Lessons Learned

### Key Takeaways

1. **Context is everything.** AI quality directly correlates with input context quality. The BMAD story files — with their Dev Notes, file references, and explicit constraints — produced dramatically better output than a bare prompt would.

2. **AI excels at pattern replication, not pattern invention.** Once the Fastify plugin pattern was established in story 2-1, AI replicated it perfectly across all subsequent backend stories. But it didn't invent that pattern from the PRD alone — the architecture doc had to specify it.

3. **Code review is non-negotiable.** Every single story that went through review had actionable findings. AI-generated code works, but "works" and "production-ready" are different bars. Defensive validation, accessibility precision, and timing robustness all came from review.

4. **E2E tests are AI's weakest area.** Static code generation (components, services, schemas) had high first-pass success rates. E2E tests — which require reasoning about runtime state, async behavior, and browser rendering — had the most rework.

5. **Scope constraints prevent gold-plating.** The `project-context.md` rules ("do NOT add features not in the PRD", "no premature abstractions") were essential guardrails. Without them, AI agents reliably over-engineer.

### Patterns That Emerged

- **Red-green-refactor with AI:** Write failing test → implement → refactor worked well for unit/integration tests. Less effective for E2E where "red" requires a running app.
- **Review-then-patch cycle:** Implementation → code review → patch commit became the reliable three-step for every story. Budget for it.
- **Deferred items as documentation:** Rather than blocking stories, non-critical improvements were captured as deferred items in review findings. This kept velocity high while tracking technical debt.

### What I'd Do Differently

- **Run accessibility checks earlier** — story 5-2 found only one violation because stories 4-1 through 4-3 already addressed most issues. Running Axe during Epic 3 would have caught the contrast issue sooner.
- **Include response schema validation in original story ACs** — multiple reviews found response shapes that didn't match schemas. Making this an explicit AC from the start would prevent the pattern.
- **Write E2E tests interactively** rather than in one shot — AI could verify each test by running it before writing the next, reducing the 12-patch review outcome on story 4-4.

---

*Last Updated: 2026-04-30*
