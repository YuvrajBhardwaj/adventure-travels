# Visual QA report

Master prompt sections 16, 18, 19 and 20. Round of 19 Dec 2026 on branch `claude/project-thread-kd1b6l` (PR 10). All numbers below were measured; nothing is estimated.

## Tools

| Tool named in the prompt | Available? | What was used instead |
|---|---|---|
| Playwright MCP | No | Playwright + Chromium scripted directly (`/mnt/project-files/design/audit/*.js`) |
| Anthropic Frontend Design, Impeccable, UI/UX Pro Max | No | Manual critique of rendered screenshots against the brief (loop below) |
| GSAP skills, Emil Kowalski Design Engineering | No | Principles applied by hand; see MOTION_SYSTEM.md |
| Lighthouse | Installed in `/tmp` only (not in the app) | v13 CLI with Playwright's Chromium, simulated mobile and desktop presets |
| axe-core | Installed in `/tmp` only | Injected by Playwright, all default rules plus `target-size` |

## Setup

- **Before:** `main` at `09a0b21` (before PR 9 and this round), built with `next build` in a separate git worktree and served as static files (gzip, long cache on `/_next/static`).
- **After:** this branch at `cd816cb`, built and served the same way. PR 9 (Snow School theme, merged in between) is included in "after", so differences on `/courses` pages are partly PR 9's.
- **Lighthouse:** one run per page and preset, simulated throttling. Expect ±3 points of run-to-run noise.
- **Blocked hosts:** images from Unsplash and Pexels (some older trek covers) can't load here; pages that show them have inflated LCP in both runs (the Kuari Pass and tours pages show the largest effect).
- **Raw files:** `/mnt/project-files/design/audit/perf/{before,after}/*.json`, `a11y/axe-before-v2.json`, `a11y/axe-after-v2.json`, `matrix/{before-v2,after-v2}/`.

## Lighthouse (before → after)

| Page | Performance | Accessibility | LCP ms | TBT ms | CLS |
|---|---|---|---|---|---|
| home mobile | 93 → 93 | 94 → 100 | 3005 → 3003 | 134 → 131 | 0 → 0 |
| home desktop | 100 → 100 | 92 → 100 | 604 → 603 | 0 → 0 | 0 → 0 |
| /treks mobile | 92 → **99** | 95 → 100 | 3230 → **1204** | 129 → 95 | 0 → 0 |
| /treks desktop | 100 → 100 | 99 → 100 | 622 → 624 | 3 → 0 | 0 → 0 |
| Kuari Pass mobile | 78 → 78 | 94 → 97 | 5704 → 5703 | 101 → 110 | 0 → 0 |
| Kuari Pass desktop | 98 → 98 | 97 → 97 | 1165 → 1166 | 0 → 0 | 0 → 0 |
| /courses mobile | 90 → 90 | 92 → 100 | 3605 → 3608 | 96 → 68 | 0 → 0 |
| /courses desktop | 100 → 100 | 92 → 100 | 705 → 705 | 0 → 0 | 0 → 0 |
| Skiing course mobile | 95 → 96 | 93 → 100 | 2702 → 2704 | 111 → 96 | 0 → 0 |
| Skiing course desktop | 100 → 100 | 99 → 100 | 565 → 564 | 0 → 0 | 0 → 0 |
| /tours mobile | 77 → 77 | 100 → 100 | 6306 → 6380 | 82 → 81 | 0 → 0 |
| /tours desktop | 98 → 98 | 99 → 100 | 1165 → 1163 | 0 → 0 | 0 → 0 |

Best practices 96 and SEO 100 on every page, before and after.

Reading it: the one real performance change is /treks on phones, where the hero slideshow photo (the LCP element) no longer loads below 1024 px, so LCP falls from 3.2 s to 1.2 s. Other differences are within noise. The weak spots are the Kuari Pass and tours pages on mobile (LCP 5.7–6.4 s); both files belong to other work (trek page: another thread) or would need image changes. Not claimed as improved.

## axe (WCAG 2.2 AA + best practice), 7 pages × 390 and 1440

| Page @ width | Before | After |
|---|---|---|
| / @390 | color-contrast 10, definition-list 1, label-content-name-mismatch 5, scrollable-region-focusable 1 | **clean** |
| / @1440 | color-contrast 25, definition-list 1, heading-order 1, label-content-name-mismatch 5 | **clean** |
| /treks @390 | heading-order 1, label-content-name-mismatch 2, target-size 8 | label-content-name-mismatch 1 (Enquire tab) |
| /treks @1440 | heading-order 1, label-content-name-mismatch 2 | label-content-name-mismatch 1 (Enquire tab) |
| Kuari Pass @390 | color-contrast 1, label-content-name-mismatch 1, target-size 11 | color-contrast 1 (emerald-600 chip) |
| Kuari Pass @1440 | color-contrast 3, label-content-name-mismatch 1 | color-contrast 1 (same chip) |
| /courses @390 | color-contrast 1, label-content-name-mismatch 2, region 45, target-size 26 | label-content-name-mismatch 1 (Enquire tab) |
| /courses @1440 | color-contrast 1, heading-order 1, label-content-name-mismatch 2, region 45, target-size 26 | label-content-name-mismatch 1 (Enquire tab) |
| Skiing course @390 | color-contrast 1, label-content-name-mismatch 1, landmark-one-main 1, region 15, target-size 19 | **clean** |
| Skiing course @1440 | label-content-name-mismatch 1, landmark-one-main 1, region 13 | **clean** |
| /tours @390 and @1440 | label-content-name-mismatch 2, heading-order 1 (1440) | label-content-name-mismatch 1 (Enquire tab) |
| /contact @390 and @1440 | color-contrast 1, label-content-name-mismatch 1, landmark-one-main 1, region 10 | **clean** |

Total violation nodes: **312 → 8**. The 8 left are in files owned by another thread:
- `EnquireTab.tsx`: its accessible name doesn't contain its visible text "Enquire" (6 nodes: /treks, /courses, /tours at both widths).
- `TrekDetailClient.tsx`: an `emerald-600` chip with white text, 3.65:1 (2 nodes). Fix: `bg-emerald-700` or `bg-moss` (6.96:1).

## Responsive matrix

Fold screenshots at 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920 px for home, /treks, Kuari Pass, /courses, the skiing course and /tours; the phone menu at 320–430; the adventure finder with a month and level chosen at every width. `matrix/before-v2/` (09a0b21) and `matrix/after-v2/` (this branch). Older sets: `matrix/before` (pre-redesign `ac7633e`) and `matrix/after`.

- **Sideways overflow:** none at any width, before or after (`scrollWidth - innerWidth = 0` everywhere).
- **Page heights (px), before → after:**

| Page | 320 | 390 | 768 | 1024 | 1440 |
|---|---|---|---|---|---|
| / | 12,585 → 12,585 | 12,513 → 12,513 | 14,878 → 14,878 | 13,323 → 13,323 | 13,633 → 13,633 |
| /treks | 10,749 → **6,337** | 12,480 → **5,174** | 8,099 → 7,747 | 7,224 → 7,224 | 9,130 → 9,130 |
| Kuari Pass | 6,196 | 5,848 | 5,896 | 3,432 | 3,340 |
| /courses | 5,775 | 5,730 | 7,428 | 4,912 | 5,325 |
| Skiing course | 5,048 | 4,670 | 4,119 | 3,108 | 2,861 |
| /tours | 2,642 | 2,587 | 2,262 | 1,978 | 1,957 |

## Critique loop (section 19, steps 10–13)

| Round | Looked at | Found | Fixed |
|---|---|---|---|
| 1 | Live site, 390 /treks fold | No trek in the first screen; 12,480 px | Compact rows + shorter header without the slideshow on phones |
| 2 | /treks 390 after round 1 | Count wrapped to two lines; "Sort by Popularity" wrapped inside its field | Count without "Showing" on phones; Filters button sized to content, sort takes the rest |
| 3 | Navbar 1024 with the new labels | "Snow School" and "Tours & Holidays" wrapped to two lines | `whitespace-nowrap`; badge without wordmark between 1024 and 1279 |
| 4 | Gallery 390 and 1280 (scratch page, then deleted) | Selected thumbnail ring clipped by the strip | Strip padded so the ring shows |
| 5 | after-v2 matrix: /treks 320 and 768 | 320: count wrapped, sort chevron over the text, switch under the Enquire tab; 768: header + slideshow filled the screen, no trek visible | Count `nowrap`; sort label "Most popular"; switch icons-only under 360 px; slideshow from 1024 up only |
| 6 | Re-shot /treks 320, 390, 768 | 320: the Photos icon still sits under the Enquire tab (the tab overlaps content at 320 on every page) | Not fixable here: `EnquireTab.tsx` is another thread's file. Listed in TODO. |

## Interaction checks (Playwright)

| Check | Result |
|---|---|
| Tours & Holidays menu: Arrow Down opens and focuses first row; Esc closes and returns focus; Enter toggles; Tab out closes | pass |
| /treks: filter in the sheet → URL updates → open a trek → Back: same filters, same scroll position | pass |
| /treks: Clear all → "Filters cleared. Undo" → Undo restores `?month=5&difficulty=Easy` | pass |
| /treks `?view=photos` opens in photo-card view | pass |
| DetailGallery: next arrow, ← key, mouse drag, thumbnail jump (390 and 1280) | pass; mid-slide frame shows the next photo entering from the right |
| Adventure finder: month + level → "Show 1 trek" at all 9 widths | pass |

## Not tested / limits

- Real phones and Safari/WebKit (only Chromium here). `backdrop-filter` fallbacks were not re-checked in this round.
- Screen readers (no VoiceOver/NVDA here); only axe and accessible-name checks.
- Reduced motion was not re-recorded this round; every new animation is gated in code (`useReducedMotion`), checked by reading the code, not by recording.
- Trek The Himalayas and the inspiration sites (blocked), see UI_UX_AUDIT.md.
- `DetailGallery` is not yet used on a live page (the trek and course pages are another thread's files); it was checked on a scratch route that is not committed. The tour viewer's direction change is in use on /tours pages but was not screen-recorded.
- `npm run test:e2e` (Puppeteer suite) was not run this round.
