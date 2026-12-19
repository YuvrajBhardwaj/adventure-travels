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
| 6 | Creative direction | done (PRs 1–9; written up in PR 10) | DESIGN.md §1. |
| 7 | Colour system + verified contrast | done (PR 1 tokens, PR 10 table) | DESIGN.md §3: semantic tokens with computed ratios; `slate-500` darkened to pass on `surface`. One failing chip left on the trek page (other thread). |
| 8 | Glass material system | done (PRs 1, 2, 9) | `glass-clear`, `glass-forest`, `glass-glacier`, `glass-thin`; fallbacks. Glass CSS is owned by the other thread right now. |
| 9 | Typography | done (PR 1; scale in PR 10) | Fraunces + Inter kept (reasoning in DESIGN.md; Manrope / Playfair not built). /treks h1 smaller on phones. |
| 10 | Layout system | done (PR 4; written up in PR 10) | 12-column desktop grid, gutter, frame, `py-section`, radius scale: DESIGN.md §6. |
| 11 | Homepage | done (PRs 1, 3, 4, 5, 6, 7) | Three concepts and the choice: DESIGN.md §2. Home is still 12,513 px on phones (open in TODO). |
| 11a | Navbar: Treks, Snow School, Tours and Holidays, Camping, About, Contact CTA; keyboard dropdowns | done (PR 10) for desktop; phone menu handed to other thread | Camping → `/activities#camping`, About → `/#about` (existing anchors). Contact stays a link; the lime action stays "Book a trek" (owner decision in TODO). Esc, Arrow Down, Tab-out, aria-expanded checked in Playwright. |
| 12 | Premium trek and course cards | done (PRs 1, 7, 10) | `TrekCard`; `TrekRow` compact phone layout for /treks. |
| 13 | Discovery and filtering | done (PR 10) | 7 filters from real data (search, month, destination, region, difficulty, duration, price), chips, reset, URL state, phone sheet, empty state (existing) + compact phone list, count-up result count, Back restores filters and scroll. Activity and season filters: activity lives in the finder (treks / ski / tours go to different pages); season is covered by month. |
| 14 | Trek and course detail pages | partly handed to other thread | `DetailGallery` (new, PR 10) ready to import; wiring into `TrekDetailClient.tsx` / `CourseDetailClient.tsx`, the one-colour fact tiles and the emerald chip contrast are handed to the other thread. |
| 15 | Motion design system | done (PR 10) | MOTION_SYSTEM.md: rules 1, 2, 3, 7, 9, 10, 12, 13 applied; 4, 8 not applied (no fitting UI, reasons given); 5, 6 deliberately not used; 11 not applicable. |
| 16 | Mobile-first | done (PR 10) | 9 widths × 6 pages + phone menu + finder in `matrix/after-v2`; no sideways overflow anywhere. Enquire tab overlaps content at 320 px (other thread's file). |
| 17 | Remove AI slop | done (PRs 1–4); leftovers listed | DESIGN.md §7. Snowfall (PR 9) vs "no continuous background animation": owner decision in TODO. |
| 18 | Performance and accessibility | done (PR 10) | axe violation nodes 312 → 8 (the 8 are in other-thread files); Lighthouse accessibility 100 on 10 of 12 page/preset runs; /treks mobile LCP 3.2 → 1.2 s. VISUAL_QA_REPORT.md. |
| 19 | Visual iteration workflow | done (PR 10) | Six critique rounds recorded in VISUAL_QA_REPORT.md. |
| 20 | Six docs + before/after screenshots | done (PR 10) | All six docs in this folder. Before: `matrix/before-v2` (09a0b21) and `matrix/before` (pre-redesign); after: `matrix/after-v2`; finder and phone menu included. |

## Final acceptance criteria

| Criterion | Status | Evidence |
|---|---|---|
| Distinctive premium green alpine identity | done (PRs 1–9) | Forest palette, framed hero, Fraunces display. |
| Apple-inspired glass used selectively | done | Glass on nav, finder, segmented controls, booking bars, dock, phone menu only. |
| Fluid, responsive, natural | done | Springs, interruptible motion, reduced-motion gating (MOTION_SYSTEM.md). |
| Clear navigation and customer journeys | done (desktop); phone menu labels handed over | Navbar with the four experiences, About, Contact. |
| Existing functionality preserved | done (checked every PR) | `tsc`, lint, unit tests each PR. |
| Consistent components and typography | done; leftovers listed | UI kit; two families. |
| No generic AI patterns | done; leftovers listed | See section 17. |
| Works on desktop, tablet, mobile | done | 9-width matrix, no overflow. |
| Meaningful, performant animations | done | TBT ≤ 131 ms mobile, CLS 0 everywhere. |
| Authentic Himalayan photography first | done | Own photos in heroes and cards; no new stock. |
| Accessible text and controls | done in files this thread may edit | axe 312 → 8 nodes; remaining 8 handed over. |
| Visual improvements shown in screenshots | done | `matrix/before-v2` vs `matrix/after-v2`. |
