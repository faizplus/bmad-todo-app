---
stepsCompleted:
  - 1
  - 2
  - 3
  - 4
  - 5
  - 6
  - 7
  - 8
  - 9
  - 10
  - 11
  - 12
  - 13
  - 14
inputDocuments:
  - docs/prd.md
  - docs/architecture.md
  - project-context.md
---

# UX Design Specification bmad-todo-app

**Author:** Faiz
**Date:** 2026-04-29

---

## Executive Summary

### Project Vision

bmad-todo-app is a minimal, full-stack todo application built on the principle of **intentional constraint**. The UX goal is not feature richness — it's the elimination of friction between thought and action. A user opens the app, sees their tasks (or an inviting empty state), and acts. No login, no onboarding, no configuration, no explanation. Every interaction — create, complete, delete — responds instantly and predictably.

The product feels complete not despite its minimal scope, but because of it. The deliberate exclusion of authentication, priorities, deadlines, notifications, and collaboration preserves the core experience: **"I think it, it happens."**

### Target Users

**Primary — Alex (Task Doer):** An individual (freelancer, student, anyone) fatigued by over-engineered productivity tools. Alex wants to track today's tasks without signing up, learning, or configuring anything. Uses the app on both desktop and mobile. Success means Alex never pauses to "figure out" the interface — intent translates directly to action within seconds of first opening the app.

**Secondary — Sam (Developer):** A developer evaluating, cloning, or extending the codebase. Sam's UX is the codebase itself — clear structure, one-command setup (`docker compose up`), traceable architecture. Sam should understand the entire system in under 10 minutes.

### Key Design Challenges

1. **Minimal without feeling empty** — Four actions (create, view, toggle, delete) must feel like a complete product, not a prototype. The empty state, loading state, and error state are as important as the populated state — they define first impressions and edge-case trust.
2. **Optimistic UI with graceful rollback** — The <100ms perceived response requirement means the UI updates before server confirmation. On failure, the interface must revert without disorienting the user: preserve input, show a clear error, and never leave the UI in an inconsistent state.
3. **Touch-friendly density** — The todo list must accommodate create, toggle, and delete affordances per item while maintaining 44x44px minimum tap targets on mobile. Layout must avoid crowding without wasting space on desktop.
4. **Accessibility as baseline** — WCAG AA compliance is not a stretch goal. Semantic HTML, keyboard navigation (Tab + Enter/Space for all interactions), proper labels, and visible focus indicators must be baked into every component from the start.

### Design Opportunities

1. **Zero-second onboarding** — The app should be self-evident from first pixel. Input placement, empty state copy, and visual hierarchy can eliminate the need for any instruction. This is the core UX differentiator over every other todo app.
2. **Satisfying micro-interactions** — With only four actions, each one carries disproportionate weight. A toggle that feels crisp, an item that appears smoothly, a deletion that's clean — these moments *are* the product experience.
3. **Error recovery as trust** — Most minimal apps ignore error states entirely. Handling network failures gracefully (preserved input, friendly messaging, visual revert) turns a potential frustration into a signal of quality and reliability.

## Core User Experience

### Defining Experience

The core experience of bmad-todo-app is captured in a single phrase: **"I think it, it happens."** The defining interaction is text input → Enter → instant appearance. This create-action is the gateway to all product value — without it, there is no list to view, toggle, or clean up. Every design decision serves this loop: think → type → Enter → see it → act on it → move on.

The product has exactly four user actions: create, view, toggle completion, and delete. This is not a limitation — it's the design. Each action must feel complete and satisfying precisely because there are so few of them.

### Platform Strategy

- **Platform:** Web SPA (React 18 + Vite), served via nginx in production
- **Input modes:** Mouse/keyboard on desktop, touch on mobile — both are first-class
- **Responsive:** Mobile-first layout, fully functional on desktop. No separate mobile app, no PWA, no offline mode
- **Browser support:** Latest 2 versions of Chrome, Firefox, Safari, Edge. No IE, no polyfills
- **No routing:** Single-page, single-view. No navigation, no URL states beyond the root

### Effortless Interactions

| Action | Interaction | Feels Like |
|--------|------------|------------|
| **Create** | Type in input field → press Enter | Writing on paper |
| **Toggle** | Click/tap the todo item or checkbox | Flipping a switch |
| **Delete** | Click/tap delete affordance on the item | Crossing off a list |
| **View** | Open the app — todos are already there | Opening a notebook |

No confirmation dialogs. No multi-step flows. No modes to switch between. Every action is a single gesture with immediate visual feedback.

### Critical Success Moments

1. **First open (empty state)** — The user understands what to do within 1 second. The input field placement and empty state messaging make the first action obvious without instruction.
2. **First todo created** — The item appears instantly in the list. No spinner, no delay. This is the "this just works" moment that sets expectations for every subsequent interaction.
3. **First completion toggle** — Clear visual distinction between active and completed. The state change feels crisp and satisfying — this micro-moment carries disproportionate emotional weight.
4. **Return visit** — Everything is exactly as they left it. Data persistence is invisible but essential — it transforms the app from a toy into a tool.
5. **First error** — The app doesn't break. Input is preserved, error messaging is friendly, and the user can retry without re-entering data. Trust is either built or lost in this moment.

### Experience Principles

1. **Immediate** — Every user action responds in <100ms perceived. Optimistic UI updates mean the interface never waits for the server. No loading spinners for normal operations.
2. **Self-evident** — The interface communicates through layout, hierarchy, and affordance — never through instructions, tooltips, or onboarding flows. If a user hesitates, the design has failed.
3. **Forgiving** — Errors are handled gracefully at every layer. Input is preserved on failure. State reverts cleanly on API errors. The app never shows a broken, inconsistent, or confusing state.
4. **Focused** — One screen, one purpose, one list. No navigation, no settings, no feature menus. The absence of choice is the product's greatest UX asset.

## Desired Emotional Response

### Primary Emotional Goals

**Calm competence** — The user feels effortlessly in control without needing to think about the tool. The target emotion is not excitement or delight, but the quiet satisfaction of a tool that does exactly what you expect, every time. The PRD captures this as "I think it, it happens" — the emotional translation is: "I don't even have to think about this."

**Supporting emotions:**
- **Clarity** on first encounter — instant understanding with zero learning curve
- **Trust** through consistency — the app behaves predictably and never loses data
- **Satisfaction** through completion — each action provides a small, clean sense of accomplishment

### Emotional Journey Mapping

| Stage | Emotion | Design Implication |
|-------|---------|-------------------|
| First open (empty state) | Welcoming clarity | Inviting empty state with obvious input affordance — not a blank void |
| First todo created | Instant gratification | Optimistic UI — item appears the moment Enter is pressed |
| Building a list | Quiet momentum | Items stack cleanly; the list grows without visual noise |
| Completing a todo | Small accomplishment | Clear visual distinction (strikethrough/fade) — feels like checking a box on paper |
| Deleting a todo | Tidy control | Item disappears cleanly; list reflows without jarring shifts |
| Error encountered | Calm trust | Friendly message, preserved input, clear retry path — "the app has my back" |
| Return visit | Reliable comfort | Data is exactly as left; no re-login, no sync delay, no surprises |

### Micro-Emotions

- **Confidence > Confusion** — Every interactive element communicates its purpose through affordance. The user never wonders "what does this do?" or "did that work?"
- **Trust > Skepticism** — Data persists across sessions. Errors recover gracefully. The app earns trust through hundreds of small, consistent moments.
- **Satisfaction > Indifference** — Micro-interactions (toggle, create, delete) should feel crisp and clean. Not animated spectacles — just tactile, responsive feedback that makes each action feel *done*.
- **Focus > Overwhelm** — The absence of choices is calming. One screen, one purpose, no cognitive branching.

### Design Implications

| Emotional Goal | UX Decision |
|---------------|------------|
| Clarity on first use | Empty state with guiding copy + prominent input field |
| Instant gratification | Optimistic UI updates — no spinners for create/toggle/delete |
| Calm trust during errors | Preserve user input, show friendly inline error, auto-dismiss on recovery |
| Satisfaction on completion | Visible state change (strikethrough, opacity, or color shift) on toggle |
| Tidy control on delete | Smooth list reflow — no layout jump or empty gap |
| Reliable comfort on return | Server-persisted state loads immediately on app open |

### Emotional Design Principles

1. **Quiet confidence** — The interface never shouts, never interrupts, never asks permission for normal actions. Confidence is communicated through predictable, instant responses.
2. **Earned trust** — Trust is not declared; it's accumulated. Every successful persist, every graceful error recovery, every consistent return visit builds it.
3. **Purposeful restraint** — Emotional impact comes from what we *don't* include. No celebrations, no gamification, no badges. The satisfaction is in the task management itself.
4. **Graceful failure** — The emotional low point (error state) is designed as carefully as the high point (successful action). Users should feel *more* trust after an error, not less.

## UX Pattern Analysis & Inspiration

### Inspiring Products Analysis

**Todoist — The Quick Capture Benchmark**

Todoist represents the closest UX analogy to what bmad-todo-app aspires to feel like at the interaction level. Key UX strengths:

- **Inline quick add** — Input appears in context, not in a modal or separate view. Type → Enter → done. Zero navigation overhead for the most frequent action.
- **Satisfying completion** — Checking off a task triggers a brief, tactile animation. The item transitions visually before removal. This micro-moment turns a state change into a small accomplishment.
- **Compact, breathable list density** — Checkbox left, text center, action affordances right. Generous touch targets on mobile without wasting desktop space. Clean visual rhythm across items.
- **Warm empty states** — Empty projects show friendly illustrations and motivating copy. The state feels intentional, not broken.
- **Graceful offline/error handling** — Changes queue and sync seamlessly. The UI never breaks on connectivity issues.

**Any.do — The Anti-Pattern Reference**

Any.do markets itself as "a simple to do list" while delivering a full project management suite (calendar, kanban, Gantt charts, AI assistant, 6000+ integrations, time tracking). This gap between positioning and reality is instructive:

- **"Today" framing** — Their Daily Planner concept anchors around "what's your plan for today?" — a warmer framing than generic task management. This informs our empty state approach.
- **Clean core list items** — At its simplest layer, Any.do's task items share our target structure: checkbox + text + actions. Spacing works well cross-device.
- **Feature creep lesson** — The product that claims simplicity but delivers complexity is exactly what Alex is fleeing. Our app should *actually be* what Any.do only claims to be.

### Transferable UX Patterns

| Pattern | Source | Application in bmad-todo-app |
|---------|--------|------------------------------|
| Inline input at top of list | Todoist | Text field always visible at top — no button to reveal it, no modal. Type → Enter → item appears. |
| Completion micro-animation | Todoist | Brief visual transition on toggle (strikethrough + opacity fade) — not flashy, just tactile confirmation. |
| Three-zone list item layout | Todoist / Any.do | Checkbox (left) · Todo text (center, expanding) · Delete affordance (right). Clear, consistent zones. |
| "Today" anchored empty state | Any.do | Empty state copy frames around "what do you need to do?" rather than generic "no items here." Warm, action-oriented. |
| Preserved input on error | Todoist | If a create request fails, the typed text stays in the input field. User retries without retyping. |

### Anti-Patterns to Avoid

| Anti-Pattern | Source | Why It Conflicts |
|-------------|--------|------------------|
| Feature creep disguised as simplicity | Any.do | Claiming "simple" while offering Gantt charts, AI, and 6000 integrations erodes trust. Our simplicity must be genuine. |
| Required account creation before value | Any.do | Sign-up gates block the "first pixel to first action" experience. We deliver value immediately, zero authentication. |
| Upsell friction and tier limitations | Any.do | Free-tier restrictions create anxiety ("will this keep working?"). We have no tiers, no gates, no upgrade prompts. |
| Multiple competing views | Any.do | Kanban, calendar, table, Gantt — each view is a cognitive branch. We have one view. That's the product. |
| Over-animated interactions | General | Elaborate animations slow perceived performance and fight our <100ms response target. Transitions should be brief (150–200ms) and functional, never decorative. |
| Confirmation dialogs on routine actions | General | "Are you sure?" on delete adds friction to the most common cleanup action. Delete is immediate; re-adding takes 3 seconds. |

### Design Inspiration Strategy

**Adopt directly:**
- Todoist's inline, always-visible input pattern — this *is* the core interaction
- Three-zone list item layout (checkbox · text · delete) — proven, accessible, touch-friendly
- Preserved input on error — small detail, high trust impact

**Adapt for our context:**
- Todoist's completion animation → simplify to CSS transition (strikethrough + opacity). No JS animation library, no choreographed sequence. Brief and clean.
- Any.do's "today" framing → adapt for empty state copy. Not a daily planner, but a warm, action-oriented prompt: something like "What do you need to do?"

**Reject explicitly:**
- Any form of multiple views, modes, or navigation
- Account creation, onboarding flows, or feature gates
- Decorative animations that exceed 200ms
- Confirmation dialogs on any standard action
- Feature suggestions, upgrade prompts, or "smart" recommendations

## Design System Foundation

### Design System Choice

**Radix Themes** (`@radix-ui/themes`) — a themeable, accessible component library built on Radix UI primitives. Selected during architecture phase and validated against UX requirements.

### Rationale for Selection

1. **Accessibility by default** — Radix primitives ship with WCAG AA compliance: keyboard navigation, focus management, ARIA attributes, and screen reader support. For an app where "accessibility is baseline, not stretch goal," this eliminates an entire class of implementation risk.
2. **Right-sized for scope** — The app needs ~5 UI primitives (TextField, Checkbox, Button, Text, Flex/Box). Radix provides exactly these with sensible defaults. No unused component bloat, no framework overhead.
3. **Performance-aligned** — Static CSS output, no runtime CSS-in-JS. Supports the <100ms perceived response requirement without style calculation overhead.
4. **Design token system** — `<Theme>` wrapper provides consistent color, spacing, radius, and typography tokens. Visual consistency without manual design decisions for standard elements.
5. **Solo developer efficiency** — Eliminates design decisions for standard components. Developer focus stays on the unique UX challenges (empty states, optimistic updates, error recovery) rather than rebuilding checkboxes and inputs.

### Implementation Approach

- **Radix `<Theme>` wrapper** at app root — provides design tokens and accessible defaults to all child components
- **Radix primitives** for standard interactive elements: `Checkbox`, `TextField`, `Button`, `Text`, `Flex`, `Box`
- **CSS modules** for custom layout and component-specific overrides beyond Radix's scope
- **No additional UI libraries** — Radix + CSS modules cover all requirements

### Customization Strategy

**Radix handles (use as-is):**
- Interactive component behavior and accessibility (Checkbox, TextField, Button)
- Typography scale and text rendering
- Spacing and layout primitives (Flex, Box)
- Focus indicators and keyboard interaction

**CSS modules handle (custom):**
- Page layout: centered content area with responsive max-width
- Todo list item layout: three-zone structure (checkbox · text · delete)
- Completion state styling: strikethrough + reduced opacity for toggled items
- Empty state: layout, illustration/icon placement, copy styling
- Error state: inline message styling, auto-dismiss behavior
- Transition animations: 150–200ms CSS transitions for toggle, create, delete
- Responsive breakpoints: mobile-first with desktop enhancement

## Defining Core Experience

### The Defining Experience

**"Type it. It's there."**

The defining interaction of bmad-todo-app is the zero-friction capture of a thought into a task. The input field is waiting, the user types, presses Enter, and the item exists. The gap between intent and action is imperceptible.

This is not a novel pattern — every todo app has text input. The innovation is **subtractive**: where competitors surround the input with decisions (project? priority? date? label?), bmad-todo-app strips everything away. The user's only decision is *what* to do, never *how to tell the app about it*.

If users describe this app to a friend, they say: "You just open it and type. That's it."

### User Mental Model

**The mental model is a paper notepad.** Users approach bmad-todo-app with the same expectation they have for scribbling on a sticky note:

- **Write something down** → it stays there
- **Cross it off** → it's done
- **Throw it away** → it's gone
- **Come back later** → it's where I left it

There is no learning curve because there is nothing to learn. The app maps 1:1 to an interaction humans have performed since childhood. No metaphor translation, no interface vocabulary to acquire.

**Where existing solutions break this model:**
- Account creation forces a "setup" phase before any value
- Project/folder structures demand organizational decisions upfront
- Priority fields, due dates, and labels turn a 2-second action into a 15-second form
- Sync/offline complexity makes "will it be there later?" an actual question

bmad-todo-app preserves the paper notepad model while adding the one thing paper can't do: persist across devices and sessions without the user thinking about it.

### Success Criteria

| Criteria | Measure |
|----------|--------|
| First todo created without instruction | User adds a task within 30 seconds of first visit — no help text read, no onboarding completed |
| Zero cognitive delay | User never pauses to locate the input, figure out how to submit, or decide what metadata to attach |
| "This just works" moment | First create → instant appearance in list. First toggle → immediate visual state change. First return → data intact. |
| Perceived instant response | All mutations feel <100ms. User never waits, never sees a spinner for normal operations. |
| Error ≠ failure | When something goes wrong, the user's input and intent are preserved. Recovery is obvious. Trust increases, not decreases. |

### Pattern Analysis

**Established patterns throughout.** Every interaction in bmad-todo-app uses patterns users already understand:

- Text input + Enter to submit → universal web convention
- Checkbox to toggle state → understood since paper forms
- X/trash icon to delete → standard destructive action affordance
- List of items, newest at bottom → natural reading/chronological order

**No novel patterns required.** The product's UX differentiation is not in *how* users interact, but in *how little* stands between them and the interaction. The innovation is removal, not invention.

### Experience Mechanics

#### Create — "Type it. It's there."

| Phase | Detail |
|-------|--------|
| **Initiation** | Input field always visible at top of page. Auto-focused on page load. Placeholder: "What do you need to do?" |
| **Interaction** | User types text → presses Enter (or clicks submit button as secondary affordance) |
| **Feedback** | Item appears instantly at bottom of list (optimistic UI). Input clears and re-focuses, ready for next entry. |
| **Completion** | New item is visible in the list. No confirmation, no toast, no animation beyond appearance. |
| **Error path** | If API fails: item remains in list with subtle error indicator. Input preserves the typed text. Inline error message with retry guidance. On recovery: error indicator clears silently. |

#### Toggle — "Click. Done."

| Phase | Detail |
|-------|--------|
| **Initiation** | Checkbox is leftmost element on every list item. Minimum 44x44px touch target. |
| **Interaction** | Click/tap the checkbox (or the todo text as an extended hit area, TBD) |
| **Feedback** | Immediate visual shift: text gets strikethrough + reduced opacity. Checkbox fills. CSS transition ~150ms. |
| **Completion** | Item remains in list in its original position, visually distinguished as completed. |
| **Error path** | If API fails: visual state reverts to previous. Brief inline error message. No data loss — the toggle simply didn't persist. |

#### Delete — "Gone. Clean."

| Phase | Detail |
|-------|--------|
| **Initiation** | Delete affordance (icon button) on right side of each item. Visible on hover (desktop) or always visible (mobile). |
| **Interaction** | Click/tap delete. No confirmation dialog. |
| **Feedback** | Item disappears immediately (optimistic). List reflows smoothly — no jarring gap or layout shift. |
| **Completion** | Item is gone. List is clean. No undo (MVP scope). |
| **Error path** | If API fails: item reappears in its original position. Brief inline error message. |

#### View — "Open. See everything."

| Phase | Detail |
|-------|--------|
| **Initiation** | Navigate to URL or refresh the page. |
| **Feedback** | Todos load from server and display. Brief loading state only on initial fetch (not on mutations). Active items visually prominent, completed items subdued. Order: creation time ascending (newest last). |
| **Empty state** | Warm, inviting message with clear input affordance. Not a blank void — communicates "this is where your tasks will live." |
| **Error path** | If fetch fails: friendly error message with retry option. No blank screen, no cryptic error codes. |

## Visual Design Foundation

### Color System

**Palette Strategy:** Minimal, functional, and calm. Colors serve purpose, not decoration. The palette uses Radix Themes' built-in color scales for consistency and accessibility compliance.

**Accent Color: Indigo (Radix `indigo`)**
- Used for: checkbox fill (checked state), input focus ring, primary interactive elements
- Rationale: professional without being cold, subtly distinctive without being loud. Communicates "tool," not "toy."

**Neutral: Slate (Radix `slate`)**
- Used for: body text, borders, subtle backgrounds, secondary elements
- Rationale: warm gray avoids the sterile feeling of pure gray. Feels like ink on paper.

**Error: Red (Radix `red`)**
- Used for: inline error messages only
- Used sparingly — errors are calm, not alarming. Text color only, no red backgrounds or borders.

**Background: White / Near-White**
- Primary background: white (`#FFFFFF`)
- Subtle card/container background: Radix `slate-2` (barely visible elevation)
- Maximum contrast for readability; clean, uncluttered canvas

**Completion State: No separate color**
- Completed items use reduced opacity (0.5–0.6) + strikethrough text
- No green checkmarks, no separate "done" color — keeps the palette to two colors (indigo + slate)

**Color Usage Rules:**
- No gradients anywhere
- No decorative color — every colored element serves a functional purpose
- Minimum WCAG AA contrast ratios: 4.5:1 for body text, 3:1 for large text and interactive elements
- Radix Themes handles contrast compliance automatically within its color scales

### Typography System

**Font Stack: System Fonts**

```css
font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
```

- No custom web fonts — zero load time, zero FOUT (flash of unstyled text)
- Consistent with user's OS, feels native and familiar
- Radix Themes defaults to system fonts — no additional configuration needed

**Type Scale (3 levels only):**

| Level | Usage | Size | Weight | Radix Token |
|-------|-------|------|--------|-------------|
| **Title** | App heading | 24px / 1.5rem | Medium (500) | `Text size="6"` |
| **Body** | Todo item text, input text | 16px / 1rem | Regular (400) | `Text size="3"` |
| **Helper** | Empty state copy, error messages, timestamps | 14px / 0.875rem | Regular (400) | `Text size="2"` |

**Typography Rules:**
- No bold text in the todo list — visual weight comes from completion state (opacity), not font weight
- Line height: 1.5 for body text (comfortable reading)
- No text transformation (uppercase, small-caps) — reads naturally
- Placeholder text: helper size, lighter color (Radix `slate-9`)

### Spacing & Layout Foundation

**Base Unit: 8px**

All spacing derives from an 8px grid. Radix Themes uses 4px increments internally; we use 8px as the primary design rhythm for consistency and visual breathing room.

| Token | Value | Usage |
|-------|-------|-------|
| `xs` | 4px | Inline element gaps (icon to text) |
| `sm` | 8px | Tight spacing within components |
| `md` | 16px | Standard spacing between elements |
| `lg` | 24px | Section spacing, input area padding |
| `xl` | 32px | Major section breaks |

**Layout Structure:**

- **Container max-width: 640px** — Centered on desktop. Narrow width keeps eye tracking short and reading comfortable. Todo lists don't benefit from wide layouts.
- **Horizontal padding: 16px** — Consistent side margins on mobile; absorbed by centering on desktop.
- **List item gap: 12px** — Each item feels distinct without wasting vertical space.
- **Input area: 24px bottom margin** — Visually separates "add" zone from "view" zone.

**Layout Rules:**
- Mobile-first: full width with 16px horizontal padding
- Desktop: centered container, 640px max, with generous top margin (64–80px from viewport top)
- No sidebar, no header navigation, no footer — the entire viewport is the todo list
- Subtle container elevation optional: a single `box-shadow` or Radix `slate-2` background to lift the content area from the page background on desktop

### Accessibility Considerations

**Color Accessibility:**
- All text meets WCAG AA minimum contrast (4.5:1 for body, 3:1 for large text)
- Radix color scales are designed for AA compliance — no manual contrast checking needed for standard usage
- Interactive elements use indigo accent with sufficient contrast against white background
- Error text (red) meets contrast requirements against white background
- Completed items at 0.5–0.6 opacity: verify contrast still meets AA for the strikethrough text (non-interactive, but should remain readable)

**Typography Accessibility:**
- Minimum body text: 16px (no small-font readability issues)
- System fonts respect user's OS-level font size preferences
- Line height 1.5 provides comfortable reading for all users
- No text in images — all text is DOM-rendered and screen-reader accessible

**Spacing Accessibility:**
- All interactive targets: minimum 44x44px (touch) per WCAG 2.1 Success Criterion 2.5.5
- Sufficient spacing between interactive elements to prevent mis-taps on mobile
- Focus indicators: Radix provides visible focus rings by default — do not suppress them

## Design Direction Decision

### Design Directions Explored

Six visual directions were generated and evaluated through an interactive HTML showcase ([ux-design-directions.html](ux-design-directions.html)):

| Direction | Name | Approach |
|-----------|------|----------|
| A | Clean Minimal | Flat, bordered input, line separators, square checkboxes |
| B | Card Elevated | Card-per-item with subtle shadow, borderless input card, round checkboxes |
| C | Tight & Dense | Compact spacing, smaller type, underline input, efficiency-first |
| D | Warm & Friendly | Off-white warmth, subtitle copy, rounded corners, "+" button |
| E | Ultra-Minimal | No borders, no cards, underline input only, maximum whitespace |
| F | Contained App | Card container on gray background, hover highlights, centered utility feel |

### Chosen Direction

**Direction B: Card Elevated**

Each todo item lives in its own card with a subtle box shadow. The input is a borderless field inside its own card. The page background is a light gray (`slate-2`), giving the white cards natural elevation. Round checkboxes. Modern, clean, and tactile.

### Design Rationale

1. **Tactile without decoration** — Card elevation creates visual separation and hierarchy through depth, not borders or color. Each item feels like a discrete, tangible object — reinforcing the "paper notepad" mental model.
2. **Calm competence** — The subtle shadows and white-on-gray contrast communicate quality and intentionality without being flashy. Matches our "quiet confidence" emotional principle.
3. **Natural affordance** — Cards are universally understood as interactive containers. Users intuitively expect to click/tap them. The round checkboxes feel friendly and inviting.
4. **Borderless input** — The input card with no visible border focuses attention on the text itself, not the container. Feels like typing into space — minimal friction for the core "Type it. It's there." experience.
5. **Clean list reflow** — Card-per-item with gap spacing means deletion doesn't leave border artifacts or empty rows. Items reflow naturally.

### Implementation Approach

**Page structure:**
- Page background: Radix `slate-2` (light gray)
- Content container: max-width 640px, centered, top padding 64–80px
- No outer card — the page itself is the container

**Input card:**
- White background, border-radius 10px, subtle box-shadow (`0 1px 4px rgba(0,0,0,0.06)`)
- Borderless text input inside — full width, no visible borders, transparent background
- Placeholder: "What do you need to do?" in Radix `slate-9`
- Submit on Enter (no visible Add button — the input card is the only affordance)

**Todo item cards:**
- White background, border-radius 10px, subtle box-shadow (`0 1px 3px rgba(0,0,0,0.04)`)
- 8px gap between cards (flex column with gap)
- Internal padding: 14px 16px
- Three-zone layout: round checkbox (left, 22px) · text (center, flex-1) · delete button (right, hidden until hover/mobile-always-visible)

**Checkbox:**
- Round (border-radius: 50%), 22px diameter, 2px border
- Unchecked: white fill, `slate-6` border
- Checked: Radix indigo fill, white checkmark

**Completion state:**
- Text: strikethrough + opacity 0.5
- Checkbox: filled indigo
- Card itself: no change (same shadow, same background) — the text treatment carries the state

**Delete affordance:**
- "✕" icon button, right-aligned
- Desktop: hidden by default, appears on card hover (opacity transition 150ms)
- Mobile: always visible (no hover on touch devices)

**Hover state (desktop):**
- Subtle background shift on card hover (optional: `slate-1` tint)
- Delete button appears

## User Journey Flows

### Primary Flow Diagram

```mermaid
flowchart TD
    A[User opens app URL] --> B{Todos exist?}
    B -->|No| C[Empty state: warm message + input focused]
    B -->|Yes| D[Load todos from server]
    D --> E{Fetch succeeds?}
    E -->|Yes| F[Display todo list + input at top]
    E -->|No| G[Error state: friendly message + retry button]
    G -->|Retry| D
    C --> H[User types in input]
    F --> H
    H --> I[User presses Enter]
    I --> J[Optimistic: item appears in list instantly]
    J --> K{API create succeeds?}
    K -->|Yes| L[Item persisted — done]
    K -->|No| M[Item shows error indicator, input preserves text]
    M -->|Retry| I
    F --> N[User clicks checkbox]
    N --> O[Optimistic: strikethrough + opacity change]
    O --> P{API toggle succeeds?}
    P -->|Yes| Q[State persisted — done]
    P -->|No| R[Visual reverts, inline error shown]
    F --> S[User clicks delete]
    S --> T[Optimistic: item disappears, list reflows]
    T --> U{API delete succeeds?}
    U -->|Yes| V[Item gone — done]
    U -->|No| W[Item reappears, inline error shown]
```

### Journey 1: Alex — First Visit (Happy Path)

Alex discovers the app, adds their first todos, completes one, deletes another, and returns later to find everything intact.

| Step | User Action | System Response | Visual State |
|------|------------|-----------------|-------------|
| 1 | Opens app URL | Fetch todos → empty | Empty state card: "What do you need to do?" with focused input |
| 2 | Types "Finish client proposal" | Characters appear in input | Input card, text visible, placeholder gone |
| 3 | Presses Enter | Optimistic add → API call | New item card appears below input. Input clears + re-focuses. |
| 4 | Types "Buy groceries", Enter | Same | Second card appears. List grows. |
| 5 | Types "Schedule dentist", Enter | Same | Third card. Alex feels momentum — "this just works." |
| 6 | Clicks checkbox on "Buy groceries" | Optimistic toggle → API call | Text gets strikethrough + opacity 0.5. Checkbox fills indigo. |
| 7 | Clicks delete on "Schedule dentist" | Optimistic delete → API call | Card disappears. List reflows smoothly. Two items remain. |
| 8 | Closes browser, returns hours later | Fetch todos → 2 items | Exactly as left: one active, one completed. Trust earned. |

### Journey 2: Alex — Error Recovery & Edge Cases

Alex encounters network issues, failed saves, and empty states — the app handles everything gracefully without breaking flow.

| Step | User Action | System Response | Visual State |
|------|------------|-----------------|-------------|
| 1 | Opens app on mobile (spotty connection) | Fetch fails | Error state: "Couldn't load your todos. Tap to retry." — friendly, not technical. |
| 2 | Taps retry | Fetch succeeds | Todos appear. Smooth transition from error to list. |
| 3 | Types "Call mechanic", presses Enter | Optimistic add → API fails | Item card appears with subtle error indicator. Input preserves "Call mechanic". Inline error: "Couldn't save. Tap to retry." |
| 4 | Connection improves, taps retry | API succeeds | Error indicator clears silently. Item is now persisted. |
| 5 | Accidentally deletes wrong item | Optimistic delete → API succeeds | Item gone. No undo (MVP). Alex re-adds it in ~3 seconds. App never crashed, never showed broken state. |
| 6 | Opens app with zero todos | Fetch → empty | Empty state: warm, inviting message. Not a blank void. Input is obvious and focused. Alex never feels lost. |

### Journey Patterns

**Optimistic-first, revert-on-fail:**
Every mutation follows the same pattern: update UI instantly → fire API → on success: done → on fail: revert + show error. This creates a consistent, predictable experience across all interactions.

**Input preservation:**
On create failure, the typed text stays in the input. On toggle/delete failure, the visual state reverts. User intent is never lost.

**Inline errors, not modals:**
Errors appear as subtle text near the affected element. No alert dialogs, no toast notifications, no page-level banners. Calm, contextual, dismissible.

**Single retry path:**
Every error state has exactly one recovery action. No "try again or cancel" choices. Just retry.

### Flow Optimization Principles

- **Minimize steps to value:** Zero-config, no auth, no onboarding. User types and presses Enter — that's the entire creation flow.
- **Reduce cognitive load:** One input, one list, three actions (add, toggle, delete). No menus, no modes, no settings.
- **Provide clear feedback:** Every action has an immediate visual response. Checkboxes fill, cards appear/disappear, strikethroughs apply — all optimistically.
- **Create moments of accomplishment:** Checking off a todo triggers a satisfying visual state change. The completed styling feels like progress, not clutter.
- **Handle errors gracefully:** Errors never destroy state. The app always recovers to a usable position. Error messages are human-readable and actionable.

## Component Strategy

### Design System Components

The design system is **Radix Themes** (`@radix-ui/themes`). The following primitives are used as building blocks across all custom components:

| Radix Component | Usage |
|----------------|-------|
| `TextField` | Base for todo input |
| `Checkbox` | Toggle control in todo items |
| `IconButton` | Delete action button |
| `Button` | Retry action in error states |
| `Text` / `Heading` | All typography |
| `Flex` / `Box` / `Container` | Layout primitives |
| `Theme` | Global theming (accent: indigo, radius, scaling) |
| `Spinner` | Loading indicator inside retry button |

### Custom Components

**Gap analysis:** Radix Themes provides low-level primitives but no pre-built "todo item" or "empty state" patterns. Six custom components are needed.

#### TodoInput

- **Purpose:** Single input for adding new todos
- **Anatomy:** Borderless card container → text input → hidden submit
- **States:** Empty (placeholder visible), Typing (text visible), Submitting (brief disabled state), Error (preserves text + inline error)
- **Interaction:** Type → Enter to submit → input clears and re-focuses. No button needed.
- **Accessibility:** `role="form"`, `aria-label="Add a new todo"`, Enter key submits

#### TodoItem

- **Purpose:** Displays a single todo with toggle and delete actions
- **Anatomy:** Card container → round checkbox (left) → todo text (center) → delete icon button (right)
- **States:** Active (default), Completed (strikethrough + 0.5 opacity + filled checkbox), Error (error indicator below), Hover (delete button appears on desktop)
- **Variants:** None — one size, one style
- **Accessibility:** Checkbox has `aria-label="Mark [text] as complete"`, delete button has `aria-label="Delete [text]"`, keyboard: Tab to checkbox, Tab to delete, Space/Enter to activate

#### EmptyState

- **Purpose:** Warm welcome when no todos exist
- **Anatomy:** Centered container → friendly message → arrow/hint pointing to input
- **States:** Single state
- **Accessibility:** Decorative only — input already has focus

#### ErrorState

- **Purpose:** Page-level error when initial fetch fails
- **Anatomy:** Centered container → friendly message → retry button (Radix `Button`)
- **States:** Error (showing message), Retrying (spinner in button)
- **Accessibility:** `role="alert"`, retry button is focusable

#### InlineError

- **Purpose:** Contextual error on a specific todo item
- **Anatomy:** Small text below the affected TodoItem card
- **States:** Visible (with retry action), Hidden (cleared after success)
- **Accessibility:** `role="alert"`, `aria-live="polite"`

#### TodoListSkeleton

- **Purpose:** Loading placeholder while fetching todos
- **Anatomy:** 3 placeholder cards with pulsing animation matching card dimensions
- **States:** Single animated state
- **Accessibility:** `aria-busy="true"`, `aria-label="Loading todos"`

### Component Implementation Strategy

- **Use Radix Themes primitives** (`Box`, `Flex`, `Text`, `Checkbox`, `IconButton`, `TextField`, `Button`) as building blocks inside every custom component
- **CSS Modules** for custom styling (card shadows, borderless input, skeleton animation, opacity transitions)
- **Design tokens from Radix** for all colors (`indigo`, `slate`, `red`), spacing, and radii — no hardcoded values
- **All custom components are React functional components** with TypeScript interfaces

### Implementation Roadmap

**Phase 1 — Core (blocks all flows):**
1. `TodoInput` — needed for creation flow
2. `TodoItem` — needed for display, toggle, delete
3. `TodoListSkeleton` — needed for initial load

**Phase 2 — States (blocks error recovery):**
4. `EmptyState` — needed for zero-todo experience
5. `ErrorState` — needed for fetch failure
6. `InlineError` — needed for mutation failures

## UX Consistency Patterns

### Feedback Patterns

| Situation | Pattern | Visual Treatment |
|-----------|---------|------------------|
| **Action success** | Silent — no toast, no banner | UI update IS the feedback (item appears, checkbox fills, card disappears) |
| **Action failure** | Inline error near affected element | Small `red` text below item: "Couldn't save. Tap to retry." |
| **Page load failure** | Centered error state | Friendly message + `Button` with retry. No error codes. |
| **Loading** | Skeleton cards | 3 pulsing placeholder cards matching TodoItem dimensions |

**Rule:** Success is silent. Only errors speak — and they speak calmly, near the problem.

### Button & Action Hierarchy

| Level | Usage | Component | Style |
|-------|-------|-----------|-------|
| **Primary** | Retry (error recovery) | Radix `Button` | Solid indigo, high contrast |
| **Ghost** | Delete todo | Radix `IconButton` | No background, appears on hover (desktop) / always visible (mobile) |
| **Implicit** | Add todo | Enter key on input | No visible button — input submission is keyboard-native |
| **Implicit** | Toggle todo | Checkbox click | Radix `Checkbox` with round variant |

**Rule:** No visible "Submit" or "Add" button. The input's Enter key is the only creation trigger. Keeps the UI minimal.

### Form Patterns

Only one form exists: the todo input.

- **Validation:** None on client — the API validates (non-empty, max length). If API rejects, inline error shows.
- **Submission:** Enter key only. No submit button.
- **After submit:** Input clears, re-focuses. Ready for next entry.
- **On failure:** Input preserves typed text. User retries without retyping.
- **Placeholder:** "What do you need to do?" — warm, action-oriented.

### State Transitions

All state changes follow a single timing system:

| Transition | Duration | Easing |
|------------|----------|--------|
| Card appear | 150ms | ease-out |
| Card disappear | 150ms | ease-out |
| Checkbox fill | 150ms | ease-out |
| Strikethrough apply | 150ms | ease-out |
| Delete button reveal (hover) | 150ms | ease-out |
| Skeleton pulse | 1.5s | ease-in-out (loop) |
| Error text appear | 150ms | ease-out |

**Rule:** One duration (150ms), one easing (ease-out) for all discrete transitions. Skeleton pulse is the only exception.

### Empty State Pattern

- **When:** Zero todos exist (fresh app or all deleted)
- **Visual:** Centered message inside a card: "What do you need to do?" with the input already focused
- **Behavior:** No separate "get started" CTA — the input IS the call to action
- **Tone:** Warm, not instructional. No "You have no todos" — instead, invite action.

## Responsive Design & Accessibility

### Responsive Strategy

The layout is a single centered column (640px max-width). No multi-column breakpoints or layout reflows needed.

| Viewport | Behavior |
|----------|----------|
| **Mobile (320–640px)** | Column fills viewport width with 16px horizontal padding. Delete button always visible (no hover on touch). Touch targets ≥44×44px. |
| **Tablet/Desktop (641px+)** | Column is max 640px, centered. Delete button hidden until card hover. Standard pointer targets. |

### Breakpoint Strategy

Single breakpoint at **640px**:
- **Below 640px:** Full-width column + touch mode (delete always visible, larger touch targets)
- **Above 640px:** Centered column + pointer mode (hover behaviors enabled)

**Mobile-first CSS:** Base styles target mobile. A single `@media (min-width: 641px)` media query adds hover behaviors and centering.

### Accessibility Strategy

**Compliance level:** WCAG 2.1 Level AA

**Keyboard Navigation:**
- Tab order: Input → first todo checkbox → first todo delete → next todo checkbox → next todo delete → ...
- Enter on input: submits todo
- Space/Enter on checkbox: toggles completion
- Space/Enter on delete button: deletes item
- No keyboard traps — Tab always moves forward, Shift+Tab backward

**Screen Reader Support:**
- Todo list wrapped in `<main>` with `aria-label="Todo list"`
- Input form has `aria-label="Add a new todo"`
- Each checkbox: `aria-label="Mark [todo text] as complete"`
- Each delete button: `aria-label="Delete [todo text]"`
- Error states use `role="alert"` for automatic announcement
- Inline errors use `aria-live="polite"` for non-intrusive updates
- Skeleton loading: `aria-busy="true"` on the list container

**Color & Contrast:**
- All text meets 4.5:1 contrast ratio against background
- Completed todo text (0.5 opacity) still meets 4.5:1 against white card — verified with `slate-11` at 50% on white
- Indigo accent on white: meets AA for large text and UI components
- Focus indicators: 2px solid indigo outline, visible on all interactive elements
- No information conveyed by color alone — strikethrough + opacity for completed state

**Touch Targets:**
- Checkbox: 44×44px minimum touch area (even if visual size is smaller)
- Delete button: 44×44px minimum touch area
- Input: full-width, 48px height minimum

### Testing Guidelines

- **Automated:** axe-core or similar in CI pipeline for regression
- **Manual:** Keyboard-only navigation test on every new component
- **Screen reader:** VoiceOver (macOS/iOS) as primary test target — matches likely user base
- **Contrast:** Check all color combinations with contrast checker tool during design token setup
