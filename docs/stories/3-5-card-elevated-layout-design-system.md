# Story 3.5: Card Elevated Layout & Design System

Status: done

## Story

As a user,
I want the app styled with the Card Elevated design — white card on a subtle background, proper spacing, and indigo accents,
So that the todo app looks polished and professional.

## Acceptance Criteria

1. **Given** the app renders, **When** I view the page, **Then** I see a white elevated card (subtle shadow) centered on a `slate-2` background
2. **Given** the card container, **When** I check its styles, **Then** it has a max-width of 640px and is horizontally centered
3. **Given** the app layout, **When** I view the card header, **Then** the app title "Todo App" appears with `font-weight: 600`
4. **Given** the app is running, **When** I inspect the component tree, **Then** Radix Themes `<Theme>` wrapper is present with `accentColor="indigo"`
5. **Given** any custom styling, **When** I inspect source, **Then** CSS modules are used for custom overrides (e.g., `App.module.css`)
6. **Given** spacing between elements, **When** I measure gaps, **Then** spacing follows 8px grid (8px between todo items, 24px input area bottom margin)
7. **Given** interactive elements (checkbox fill, retry button), **When** rendered, **Then** the indigo accent color is applied via Radix Themes
8. **Given** the app text, **When** I inspect fonts, **Then** system font stack is used (no custom web fonts loaded)
9. **Given** any viewport width, **When** I resize the browser, **Then** no horizontal scrollbar appears
10. **Given** the full app layout, **When** I visually scan top to bottom, **Then** the hierarchy is: card header (title) → input → todo list → empty state (when empty)

## Tasks / Subtasks

- [x] Task 1: Set up Radix Themes at app root (AC: #4, #7, #8)
  - [x] 1.1 Update `frontend/src/main.tsx` — import `@radix-ui/themes/styles.css` and wrap `<App />` with `<Theme accentColor="indigo" radius="large" scaling="100%">`
  - [x] 1.2 Verify Radix Themes CSS import is BEFORE any custom CSS imports (order matters)
  - [x] 1.3 Remove or replace Vite-default CSS variables from `frontend/src/index.css` — replace with minimal reset + `slate-2` page background
- [x] Task 2: Create App layout with elevated card container (AC: #1, #2, #3, #5, #10)
  - [x] 2.1 Create `frontend/src/App.module.css` with card container styles (max-width 640px, centered, white bg, shadow, border-radius 12px, top margin 64px)
  - [x] 2.2 Update `frontend/src/App.tsx` — import App.module.css, add card container div wrapping all content
  - [x] 2.3 Add app title "Todo App" in card header area using Radix `Heading` or `Text size="6"` with `font-weight: 600`
  - [x] 2.4 Arrange visual hierarchy inside card: header (title) → TodoInput → TodoList
  - [x] 2.5 Remove old `App.css` import and file (replaced by App.module.css)
- [x] Task 3: Replace index.css with design system base (AC: #1, #8, #9)
  - [x] 3.1 Replace `frontend/src/index.css` content — remove ALL Vite defaults (custom properties, dark mode, etc.)
  - [x] 3.2 Add minimal reset: `* { box-sizing: border-box; margin: 0; padding: 0; }`
  - [x] 3.3 Add page background: `body { background-color: var(--slate-2); min-height: 100vh; }` (uses Radix CSS variable from Theme)
  - [x] 3.4 Ensure `overflow-x: hidden` is NOT used — instead ensure content fits naturally (no horizontal scroll via proper max-width + padding)
- [x] Task 4: Update App.test.tsx for new layout (AC: all)
  - [x] 4.1 Update `frontend/src/App.test.tsx` — adjust assertions for new title text ("Todo App" not "bmad-todo-app")
  - [x] 4.2 Wrap test renders with Radix `<Theme>` provider if needed (Radix components may need it)
  - [x] 4.3 Verify the heading renders with correct text and level
- [x] Task 5: Verify design system integration (AC: #6, #7, #9)
  - [x] 5.1 Verify 8px grid spacing: card padding (24px = 3×8), item gap (8px), input bottom margin (24px = 3×8)
  - [x] 5.2 Verify indigo accent: Radix handles this via Theme — checkbox fill, button colors, focus rings all inherit from `accentColor="indigo"`
  - [x] 5.3 Test at viewport widths 320px and 1440px — no horizontal scrollbar at either
- [x] Task 6: Validate (all ACs)
  - [x] 6.1 Run `npm run lint` in `frontend/` — passes
  - [x] 6.2 Run `npm run test` in `frontend/` — all tests pass
  - [x] 6.3 Run `npx tsc -b` in `frontend/` — no type errors

## Dev Notes

### Architecture Patterns & Constraints

- **Radix Themes is the design system**: `@radix-ui/themes` v3.3+ — already in `frontend/package.json` as a dependency
- **Radix CSS import required**: Must import `@radix-ui/themes/styles.css` in `main.tsx` BEFORE any custom CSS
- **Theme wrapper placement**: `<Theme>` goes in `main.tsx` wrapping `<App />` — NOT inside App.tsx
- **CSS modules for custom overrides**: Radix handles component styling; CSS modules handle layout and custom effects (card shadow, page bg, spacing)
- **Named exports only**: No default exports [Source: project-context.md]
- **File naming**: `PascalCase.tsx` for components, `App.module.css` for CSS modules, `index.css` for global base
- **No inline styles**: Use CSS modules or Radix props only
- **`verbatimModuleSyntax`**: Use `import type` for type-only imports
- **No `console.log`**: Remove all before completion
- **No `any` type**: Use `unknown` and narrow

### What This Story Actually Does

By the time this story is implemented, Stories 3-1 through 3-4 have created all functional components (TodoInput, TodoList, TodoItem, context, service layer). **This story wraps them in the visual design shell.**

**Before this story**: Components render with default browser styling (or minimal CSS modules from individual stories). There's no page background, no elevated card container, no app title, and no Radix Theme wrapper.

**After this story**: The app has its final visual layout — white elevated card floating on a slate-2 page background, "Todo App" title at the top, proper spacing, and Radix Themes providing the indigo accent system.

**This story's unique contributions:**
1. **Radix `<Theme>` wrapper** in main.tsx — enables all Radix components to inherit theming (accent color, radius, scaling)
2. **Page background** — `slate-2` body background via index.css
3. **Elevated card container** — white card with shadow, max-width 640px, centered, wrapping all app content
4. **App title** — "Todo App" heading in the card header
5. **Global CSS reset** — removes Vite scaffold defaults, establishes design system base
6. **Visual hierarchy** — title → input → list ordered within the card

### Radix Themes Setup

**Required import in main.tsx:**
```typescript
import '@radix-ui/themes/styles.css';
```

This MUST be imported BEFORE any component CSS imports. It provides:
- Radix CSS custom properties (color scales like `--slate-2`, `--indigo-9`)
- Default component styling (buttons, inputs, checkboxes)
- System font stack configuration
- Focus ring styles

**Theme wrapper:**
```tsx
import { Theme } from '@radix-ui/themes';

// In main.tsx render:
<StrictMode>
  <Theme accentColor="indigo" radius="large" scaling="100%">
    <App />
  </Theme>
</StrictMode>
```

**Theme props:**
- `accentColor="indigo"` — sets all interactive elements to indigo palette
- `radius="large"` — gives larger border-radius to components (matches 10-12px card radius)
- `scaling="100%"` — no scaling adjustment

### Card Elevated Design Implementation

**Page structure (from UX spec — Design Direction B: Card Elevated):**
- Page background: Radix `slate-2` (light gray) — applied to `body`
- Content container: max-width 640px, centered, top padding/margin 64px from viewport top
- NO outer card around the page — the page itself is the canvas
- The app's main card IS the content area

**App card container (`App.module.css`):**
```css
.container {
  max-width: 640px;
  margin: 64px auto 0;
  padding: 24px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}
```

**Title/header:**
```css
.title {
  font-weight: 600;
  margin-bottom: 24px;
}
```

**Visual hierarchy within card:**
```
┌─────────────────────────────────┐
│  Todo App (title, font-weight 600)  │
│                                     │
│  ┌─────────────────────────────┐    │
│  │  Input card (from Story 3-3)│    │
│  └─────────────────────────────┘    │
│           ↕ 24px gap                │
│  ┌─────────────────────────────┐    │
│  │  Todo item card             │    │
│  └─────────────────────────────┘    │
│           ↕ 8px gap                 │
│  ┌─────────────────────────────┐    │
│  │  Todo item card             │    │
│  └─────────────────────────────┘    │
│                                     │
└─────────────────────────────────┘
```

### index.css Replacement

**Current `index.css`** contains Vite scaffold defaults (custom properties for dark/light mode, accent colors, font declarations) that are INCOMPATIBLE with Radix Themes. These MUST be completely removed.

**New `index.css` (minimal reset + design system base):**
```css
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background-color: var(--slate-2);
  min-height: 100vh;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
```

**CRITICAL**: The `var(--slate-2)` CSS variable is provided by Radix Themes' CSS (`@radix-ui/themes/styles.css`). It will resolve correctly because that CSS is imported before `index.css` in main.tsx.

**Import order in main.tsx:**
```typescript
import '@radix-ui/themes/styles.css'; // 1. Radix CSS (provides vars)
import './index.css';                   // 2. Global reset (uses Radix vars)
```

### App.tsx Structure After This Story

```tsx
import { Heading } from '@radix-ui/themes';

import { TodoInput } from './components/TodoInput';
import { TodoList } from './components/TodoList';
import { TodoProvider } from './context/TodoContext';
import styles from './App.module.css';

function App(): React.JSX.Element {
  return (
    <TodoProvider>
      <div className={styles.container}>
        <Heading as="h1" size="6" className={styles.title}>
          Todo App
        </Heading>
        <TodoInput />
        <TodoList />
      </div>
    </TodoProvider>
  );
}

export { App };
```

**NOTE**: `<TodoProvider>` wraps outside the container div (from Story 3-1). The provider doesn't render visible DOM — it just provides context. The container provides the visual card.

### App.module.css Full Specification

```css
.container {
  max-width: 640px;
  margin: 64px auto 0;
  padding: 24px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.title {
  font-weight: 600;
  margin-bottom: 24px;
}

@media (max-width: 640px) {
  .container {
    margin-top: 0;
    border-radius: 0;
    box-shadow: none;
    padding: 16px;
    min-height: 100vh;
  }
}
```

**Mobile behavior** (from UX spec):
- Below 640px: card fills viewport width, no side margins, no shadow, no border-radius
- This creates an edge-to-edge feel on mobile — the card IS the page
- Touch targets expand naturally (full width layout gives more room)

### Testing Approach

**App.test.tsx updates:**
- Test renders "Todo App" heading (not "bmad-todo-app")
- Test renders with Radix Theme wrapper (may need to wrap in `<Theme>` for test)
- Test renders basic structure (heading exists, container exists)

**Test wrapper for Radix:**
```tsx
import { Theme } from '@radix-ui/themes';

const renderWithTheme = (ui: React.ReactElement) => {
  return render(<Theme>{ui}</Theme>);
};
```

**IMPORTANT**: Some Radix components (like `Heading`, `Text`) may work without the Theme wrapper in tests since they're essentially styled HTML. Only components that use theme tokens (like `Checkbox`, `Button`) strictly require the wrapper. Test and see — if tests pass without the wrapper, don't add unnecessary complexity.

**CSS module tests:**
- CSS modules are applied at build time — in tests, classNames will be the module-mapped names
- Vitest with `css: true` in config (already set) will process CSS modules
- Don't test specific CSS values — test that the rendered structure matches expectations

### Existing Code State (Files Being Modified)

| File | Current State | Changes Required |
|------|--------------|-----------------|
| `frontend/src/main.tsx` | Renders `<App />` in `<StrictMode>`, imports `./index.css` | Add `@radix-ui/themes/styles.css` import, wrap App in `<Theme>` |
| `frontend/src/index.css` | Vite scaffold defaults (custom properties, dark mode, etc.) | Replace entirely with minimal reset + `body { background: var(--slate-2) }` |
| `frontend/src/App.tsx` | Placeholder `<h1>bmad-todo-app</h1>` + TodoProvider/components (from stories 3-1 to 3-4) | Add card container, title heading, proper layout |
| `frontend/src/App.css` | Nearly empty (`/* App styles */`) | DELETE this file — replaced by `App.module.css` |
| `frontend/src/App.test.tsx` | Tests `<h1>` contains "bmad-todo-app" | Update assertion to "Todo App", add Theme wrapper if needed |

### File Changes Summary

| Action | Path | Purpose |
|--------|------|---------|
| UPDATE | `frontend/src/main.tsx` | Radix CSS import + Theme wrapper |
| UPDATE | `frontend/src/index.css` | Replace with minimal reset + slate-2 bg |
| UPDATE | `frontend/src/App.tsx` | Card container + title + layout hierarchy |
| CREATE | `frontend/src/App.module.css` | Card elevation, centering, spacing, mobile |
| DELETE | `frontend/src/App.css` | Replaced by App.module.css |
| UPDATE | `frontend/src/App.test.tsx` | New title text + Theme wrapper |

### Spacing System (8px Grid)

| Element | Value | Derivation |
|---------|-------|-----------|
| Card padding | 24px | 3 × 8px |
| Card top margin (desktop) | 64px | 8 × 8px |
| Title bottom margin | 24px | 3 × 8px |
| Input bottom margin (gap to list) | 24px | 3 × 8px |
| Todo item gap | 8px | 1 × 8px |
| Card horizontal padding (mobile) | 16px | 2 × 8px |

### What NOT to Do

- Do NOT modify individual component CSS modules (TodoItem.module.css, TodoInput.module.css) — those are set by their respective stories
- Do NOT add new npm packages — `@radix-ui/themes` is already in package.json
- Do NOT add dark mode support — not in MVP scope (UX spec explicitly targets light theme only)
- Do NOT add a footer or navigation — single-page, single-view
- Do NOT use Radix `Container` component for the card — use a plain `div` with CSS module class (Container is for page-level centering, our card has specific shadow/bg needs)
- Do NOT add `overflow-x: hidden` to body — fix the root cause (proper max-width + padding prevents horizontal scroll)
- Do NOT keep ANY of the Vite default CSS variables in index.css — they conflict with Radix Themes
- Do NOT add responsive breakpoint JS — CSS media queries only
- Do NOT use `@media (prefers-color-scheme: dark)` — no dark mode in MVP
- Do NOT default export anything — named exports only
- Do NOT use inline styles — CSS modules or Radix props

### Previous Story Intelligence

From Stories 3-1 through 3-4:
- `TodoProvider` wraps content in App.tsx (Story 3-1)
- `TodoInput` is a borderless card input (Story 3-3) — already has its own shadow and styling via `TodoInput.module.css`
- `TodoList` renders `TodoItem` cards (Story 3-2) — each item already has its own card shadow
- Individual component CSS modules already define item-level styling (shadows, padding, radius)
- This story adds the PAGE-LEVEL shell (background, main card container, title, spacing between major sections)

**IMPORTANT NESTING**: The individual TodoItem cards (white bg + shadow from Story 3-2) sit INSIDE the main app card (also white bg + shadow from this story). This creates a subtle nested elevation:
- Page: slate-2 background
- App card: white, larger shadow (`0 2px 8px rgba(0,0,0,0.06)`)
- Item cards: white, smaller shadow (`0 1px 3px rgba(0,0,0,0.04)`)

This is intentional per the UX spec's "Card Elevated" direction. The items have LESS elevation than the container — they're subtle dividers within the card, not separate floating elements.

**ALTERNATIVE CONSIDERATION**: If the visual result of card-within-card feels too nested, the item cards could drop their shadow when inside the container (since the container already provides elevation). However, the UX spec explicitly calls for per-item card shadows, so KEEP THEM as specified. The developer should not deviate from the UX spec.

### References

- [Source: docs/ux-design-specification.md#Design Direction Decision] — Direction B: Card Elevated chosen, full implementation details
- [Source: docs/ux-design-specification.md#Spacing & Layout Foundation] — 8px grid, 640px max-width, layout rules
- [Source: docs/ux-design-specification.md#Color System] — Indigo accent, Slate neutral, white background
- [Source: docs/ux-design-specification.md#Typography System] — System fonts, type scale (Title 24px/500)
- [Source: docs/ux-design-specification.md#Responsive Strategy] — Single breakpoint at 640px, mobile-first
- [Source: docs/architecture.md#Frontend Architecture] — Radix Themes as primary UI layer, CSS modules for overrides
- [Source: docs/architecture.md#Styling Solution] — Radix `<Theme>` wrapper, explicit override of CSS-modules-only rule
- [Source: docs/architecture.md#Project Structure] — `App.module.css` for App-level layout
- [Source: docs/epics.md#Story 3.5] — Acceptance criteria
- [Source: docs/prd.md] — FR13 (responsive), FR14 (modern design)
- [Source: project-context.md#Framework-Specific Rules] — No inline styles, CSS modules

## Dev Agent Record

### Agent Model Used
Claude Opus 4.6 (GitHub Copilot)

### Debug Log References
No issues encountered.

### Completion Notes List
- Implemented Radix Themes `<Theme>` wrapper in main.tsx with `accentColor="indigo"`, `radius="large"`, `scaling="100%"`
- Radix CSS imported before custom CSS to ensure CSS variables are available
- Replaced all Vite scaffold defaults in index.css with minimal reset + `var(--slate-2)` body background
- Created App.module.css with elevated card container (640px max-width, 12px radius, subtle shadow, 64px top margin)
- Added responsive breakpoint at 640px: card goes edge-to-edge on mobile
- Updated App.tsx with Radix `Heading` component for "Todo App" title with font-weight 600
- Visual hierarchy: title → TodoInput → TodoList inside card container
- Deleted old App.css (replaced by App.module.css)
- Updated App.test.tsx to wrap renders in `<Theme>` provider and assert new heading text
- All 120 tests pass (75 frontend + 45 backend), lint clean, no type errors

### Change Log
- 2026-04-30: Implemented Card Elevated design system — all tasks complete

### File List
- frontend/src/main.tsx (UPDATED — Radix CSS import + Theme wrapper)
- frontend/src/index.css (UPDATED — replaced with minimal reset + slate-2 bg)
- frontend/src/App.tsx (UPDATED — card container, Heading title, layout hierarchy)
- frontend/src/App.module.css (CREATED — card elevation, centering, spacing, mobile responsive)
- frontend/src/App.css (DELETED — replaced by App.module.css)
- frontend/src/App.test.tsx (UPDATED — Theme wrapper, new heading assertions)

### Review Findings
- [x] [Review][Defer] Non-null assertion on getElementById('root') [frontend/src/main.tsx:11] — deferred, pre-existing
