# Alpine Liquid Glass master prompt: checklist

Tracks every section (1–20) of the owner's master prompt (project thread, 19 Dec 2026) and every final acceptance criterion. Updated in every PR on `claude/project-thread-kd1b6l`.

**Status words:** done (PR n) · in progress · blocked (why) · handed to other thread · not applicable (why). PRs 1–9 were the earlier redesign rounds on `claude/project-thread-fov8kt`.

Docs live next to this file: [UI_UX_AUDIT.md](UI_UX_AUDIT.md), [COMPETITOR_DESIGN_ANALYSIS.md](COMPETITOR_DESIGN_ANALYSIS.md), [DESIGN.md](DESIGN.md), [MOTION_SYSTEM.md](MOTION_SYSTEM.md), [COMPONENT_DESIGN_GUIDELINES.md](COMPONENT_DESIGN_GUIDELINES.md), [VISUAL_QA_REPORT.md](VISUAL_QA_REPORT.md). Screenshots and measurements: `/mnt/project-files/design/audit/`.

## Sections

| # | Section | Status | Notes |
|---|---|---|---|
| 1 | Project references | done (PR 10) | Our site and Indiahikes opened in Playwright. Trek The Himalayas: blocked (Vercel bot checkpoint, HTTP 429, twice). Inspiration sites: blocked by this environment's network policy (apple.com, patagonia.com, arcteryx.com refused; the rest not tried). Recorded in COMPETITOR_DESIGN_ANALYSIS.md. |
| 2 | Mandatory design skills | done (PR 10), with gaps | Frontend Design, Impeccable, UI/UX Pro Max, GSAP skills, Emil Kowalski and the Playwright MCP are **not installed** here. Their principles were applied by hand and Playwright was scripted directly. See VISUAL_QA_REPORT.md "Tools". |
| 3 | Scope UI/UX only | done (all PRs) | No business logic, prices, backend, schema, payment or content changes. |
| 4 | Golden rules | done (all PRs) | Same stack, routes and data; no new dependencies in `package.json`; no env files touched; nothing deployed or merged by Claude. |
| 5 | Phase 1 competitor analysis + UI_UX_AUDIT.md | done (PR 10) | 1440 + 390 screenshots and metrics in `competitors-v2/`; scores only where observed. |
| 6 | Creative direction | done (PRs 1–9) | Documented in DESIGN.md (PR 11 or later). |
| 7 | Colour system + verified contrast | in progress | Tokens done (PR 1). Semantic token table with measured ratios: DESIGN.md. |
| 8 | Glass material system | done (PRs 1, 2, 9) | `glass-clear`, `glass-forest`, `glass-glacier`, `glass-thin`; fallbacks. Glass CSS is owned by the other thread right now. |
| 9 | Typography | done (PR 1); scale doc in progress | Fraunces + Inter (Manrope / Playfair evaluated in PR 1; Fraunces + Inter kept). Scale in DESIGN.md. Oversized listing h1s on phones: addressed for /treks in this round. |
| 10 | Layout system | done (PR 4); doc in progress | Gutter, frame, `py-section`, radius scale. Grid and radius scale written up in DESIGN.md. |
| 11 | Homepage | done (PRs 1, 3, 4, 5, 6, 7) | Navbar labels: this round (see 11a). Three homepage concepts and the choice: DESIGN.md. |
| 11a | Navbar: Treks, Snow School, Tours and Holidays, Camping, About, Contact CTA; keyboard dropdowns | done (PR 10) for desktop; phone menu handed to other thread | Camping → `/activities#camping`, About → `/#about` (existing anchors). Contact stays a link; the lime action stays "Book a trek" (owner decision in TODO). Esc, Arrow Down, Tab-out, aria-expanded checked in Playwright. |
| 12 | Premium trek and course cards | done (PRs 1, 7, 10) | `TrekCard`; `TrekRow` compact phone layout for /treks. |
| 13 | Discovery and filtering | done (PR 10) | 7 filters from real data (search, month, destination, region, difficulty, duration, price), chips, reset, URL state, phone sheet, empty state (existing) + compact phone list, count-up result count, Back restores filters and scroll. Activity and season filters: activity lives in the finder (treks / ski / tours go to different pages); season is covered by month. |
| 14 | Trek and course detail pages | partly handed to other thread | `TrekDetailClient.tsx` and `CourseDetailClient.tsx` are being edited in another thread. Gallery built as a new component (`DetailGallery`) for that thread to wire in. |
| 15 | Motion design system | in progress | Owner's 13 motion rules: status in MOTION_SYSTEM.md. |
| 16 | Mobile-first | in progress | 9 widths screenshotted (after-v2). |
| 17 | Remove AI slop | done (PRs 1–4); leftovers listed | Leftovers in UI_UX_AUDIT.md (mixed icon tile colours on detail pages: other thread's file). |
| 18 | Performance and accessibility | in progress | Lighthouse + axe before numbers taken on a local static build (VISUAL_QA_REPORT.md). Fixes in files this thread may edit. |
| 19 | Visual iteration workflow | in progress | Screenshot → critique → fix → re-shoot, recorded in VISUAL_QA_REPORT.md. |
| 20 | Six docs + before/after screenshots | in progress | 2 of 6 docs in PR 10. Before: `matrix/before` (pre-redesign) and `competitors-v2/ours-*` (19 Dec live). After: `matrix/after-v2`. |

## Final acceptance criteria

| Criterion | Status | Evidence |
|---|---|---|
| Distinctive premium green alpine identity | done (PRs 1–9) | Forest palette, framed hero, Fraunces display. |
| Apple-inspired glass used selectively | done | Glass on nav, finder, segmented controls, booking bars, dock, phone menu only. |
| Fluid, responsive, natural | in progress | Motion rules, reduced-motion gating. |
| Clear navigation and customer journeys | in progress | Navbar labels this round. |
| Existing functionality preserved | done (checked every PR) | `tsc`, lint, unit tests each PR. |
| Consistent components and typography | done; leftovers listed | UI kit; two families. |
| No generic AI patterns | done; leftovers listed | See section 17. |
| Works on desktop, tablet, mobile | in progress | 9-width matrix. |
| Meaningful, performant animations | in progress | Lighthouse TBT and CLS before/after. |
| Authentic Himalayan photography first | done | Own photos in heroes and cards; no new stock. |
| Accessible text and controls | in progress | axe before/after. |
| Visual improvements shown in screenshots | in progress | `matrix/before`, `matrix/after-v2`. |
