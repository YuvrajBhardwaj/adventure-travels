# UI/UX audit: Himalayan Arc Adventure vs Indiahikes vs Trek The Himalayas

Master prompt section 5 (Phase 1, real-browser competitor analysis). Written 19 Dec 2026.

## How this was done

- **Browser:** Playwright + Chromium (headless), driven by a script (`/tmp/audit/comp2.js`, copied to `/mnt/project-files/design/audit/comp2.js`). The Playwright MCP server named in the prompt is not installed in this environment, so the same checks were scripted.
- **Viewports:** desktop 1440 × 900 (desktop Chrome user agent) and phone 390 × 844 (iPhone 13 user agent, touch, mobile).
- **Pages:**
  - Ours (live `main`, commit `09a0b21`): `/`, `/treks`, `/treks/kuari-pass`, `/courses`, `/courses/skiing-course`.
  - Indiahikes: `/`, `/upcoming-treks`, `/trek/kuari-pass` (the same trek as ours, for a like-for-like detail page).
  - Trek The Himalayas: `/`, `/kuari-pass-trek`.
- **Captured per page:** a fold screenshot, a full-page screenshot (capped at 12,000 px), and metrics: h1 text and size, body font, font families in use, number of h2s, nav labels, links and buttons in the first screen, touch targets under 24 px, fixed/sticky elements, filter controls, images and missing alt text, page height, LCP and CLS (PerformanceObserver), DOM size.
- **Evidence:** `/mnt/project-files/design/audit/competitors-v2/` (`<site>-<desk|phone>-<path>-fold.jpg`, `-full.jpg`, `report.json`). An earlier run from the same day is in `../competitors/`.

### Limits (read before the scores)

- **Trek The Himalayas could not be inspected.** Every request (curl with a normal browser user agent, and Playwright at both sizes) got a Vercel Security Checkpoint page, HTTP 429, "Failed to verify your browser, Code 21". Tried twice on 19 Dec. Its column is "not inspected" throughout; no scores were made up for it.
- **Images from some hosts are blocked in this environment** (Indiahikes' image CDNs `cloudimg.io` and `images.prismic.io`, plus Unsplash and Pexels, which some of our older trek covers still use). Indiahikes screenshots therefore show broken-image boxes and alt text, and LCP numbers for pages that wait on those images (Indiahikes everywhere; our `/treks` and course detail pages) are not meaningful. Judgements about Indiahikes photography come from layout and alt text only.
- **The inspiration sites** (apple.com, patagonia.com, arcteryx.com) are refused by this environment's network policy (HTTP 403 at the proxy). muchbetteradventures.com, awwwards.com, animations.dev, gsap.com and godly.website were not tried after that, to avoid probing the allowlist. None of them were inspected; [COMPETITOR_DESIGN_ANALYSIS.md](COMPETITOR_DESIGN_ANALYSIS.md) uses only general, well-known principles for them and says so.
- **Animation and feedback** were judged from what a static screenshot plus a short wait shows, plus (for our site) the source code. Hover states on Indiahikes were not exercised.

## Key measurements

| Page | Height 1440 / 390 (px) | Fold links+buttons 1440 / 390 | Targets < 24 px 1440 / 390 | Font families | Missing alt |
|---|---|---|---|---|---|
| Ours home | 13,633 / 12,513 | 14 / 8 | 26 / 5 | Inter, Fraunces | 0 |
| Ours /treks | 9,130 / 12,480 | 13 / 4 | 22 / 9 | Inter, Fraunces | 0 |
| Ours Kuari Pass | 3,340* / 5,848 | 21 / 5 | 24 / 14 | Inter, Fraunces | 0 |
| Ours /courses | 5,325 / 5,730 | 12 / 4 | 49 / 28 | Inter, Fraunces | 0 |
| Indiahikes home | 5,974 / 12,160 | 35 / 21 | 84 / 67 | Franklin Gothic, Oswald, Lora, system-ui, Arial | 9 |
| Indiahikes upcoming treks | 7,313 / 24,589 | 38 / 12 | 85 / 16 | Franklin Gothic, Oswald, Lora | 0 |
| Indiahikes Kuari Pass | 8,688 / 12,309 | 22 / 10 | 81 / 84 | Franklin Gothic, Oswald, Lora, Raleway | 5 |
| Trek The Himalayas | not inspected (bot checkpoint) | | | | |

\* Our trek page is short on desktop because its tab panels are toggled with `hidden` (all content stays in the HTML).

CLS: ours 0 on every page; Indiahikes home 0.117 (above the 0.1 "good" line), Kuari Pass 0.049.

## Scores (1–10, observed evidence only)

"n/i" = not inspected. Ours = live site on 19 Dec 2026, before the changes in this round.

| Category | Ours | Indiahikes | TTH | Evidence |
|---|---|---|---|---|
| First impression | 8 | 5 | n/i | Ours: framed photo hero, "HIMALAYA" wordmark behind the peak, one dark and one outline CTA, glass finder (`ours-desk-_-fold.jpg`). Indiahikes: two nav bars (white + yellow) and an announcement bar take 170 px before content; animated snow dots over the hero; a question headline over a carousel (`ih-desk-_-fold.jpg`). |
| Above the fold | 7 | 5 | n/i | Ours desktop: headline, promise (days, price from, inclusions), two CTAs and a working finder in one screen. Ours phone: the finder is below the fold; `/treks` on phones shows no trek at all in the first screen (title, altitude range and a slideshow fill it, `ours-phone-_treks-fold.jpg`). Indiahikes phone trek page: the hero shows the title and a "Download the Starter's Guide" pill; a sticky "Trek Information / View Dates & Register" bar is visible straight away (good). |
| Navigation | 7 | 4 | n/i | Ours: 6 labels + search + Log in + one lime "Book a trek"; Treks mega menu with region and grade filters. Missing from the top level: Snow School (labelled "Courses"), Camping (inside Activities), About (only in the footer). Indiahikes: 15 top-level items over two bars at 1440 (Careers, Shop, Rent next to All Treks), uppercase condensed type; phone collapses to All Treks + search + menu. |
| Visual hierarchy | 7 | 5 | n/i | Ours: one serif display family for headings, a clear h1 per page, but `/treks` and `/courses` h1s are 72 px on desktop and 48 px on phones, which pushes the product down. Indiahikes: many h2s of equal weight (14 on home, 20 on a trek page), yellow underlines everywhere, so nothing leads. |
| Typography | 8 | 4 | n/i | Ours: two families (Fraunces + Inter), tabular numbers for prices and altitudes. Indiahikes: 5–6 families on one page (Franklin Gothic, Oswald, Lora, Raleway, system-ui, Arial), uppercase condensed nav. |
| Colour consistency | 8 | 6 | n/i | Ours: forest palette + one lime action; some leftovers (an emerald-600 chip with white text at 3.65:1 on the trek page, orange/amber icon tiles on the trek page's key facts). Indiahikes: consistent brand yellow + green, but yellow is used for nav, underlines, CTAs and banners alike, so it no longer signals the action. |
| Trek discovery | 7 | 8 | n/i | Indiahikes: browse by month, by theme ("Top Treks in Winter", "Best Treks for Beginners"), search box at the top of the listing, a Compare Treks link. Ours: finder (activity, month, level) on home, Treks menu by region and grade, /treks with 7 filters; no "by season/theme" shelves. |
| Filtering and search | 7 | 7 | n/i | Ours: search, month, destination, region, difficulty, duration, price, sort; active filter chips; URL state; phone bottom sheet with a live "Show N treks" button. Indiahikes: date range + month list + categories on desktop; on phones a sticky yellow "Filter Treks" button (good) but the page is 24,589 px. |
| Product cards | 8 | 5 | n/i | Ours: photo-first 4:5 cards with altitude line, highest point, days, grade, group size and price visible without hover. Indiahikes category tiles are small square thumbnails with 2–3 line captions; trek detail lists are text-heavy. |
| Course pages | 7 | n/i | n/i | Ours: Snow School in glacier tones with a facts strip; course cards; 26 slide dots under 24 px (axe target-size). Indiahikes has no ski school; its "Outdoor Learning Programmes" were not opened. |
| Detail page layout | 7 | 6 | n/i | Ours: framed photo slideshow, four fact tiles, section tabs (Overview, Dates, Itinerary, T&C, …), sticky booking card on desktop, glass booking bar on phones. The fact tiles use four different icon colours (green, mint, orange, yellow). Indiahikes: full-bleed hero, a quick facts row, very long single page (20 h2s), sticky bottom bar on phones. |
| Mobile navigation | 8 | 6 | n/i | Ours: floating glass bar, iOS-style menu card, a glass dock on the home page. Indiahikes: menu button + "All Treks" + search, plus a 95 px announcement bar above it. |
| Information density | 6 | 4 | n/i | Ours: home is 12,513 px on phones and /treks 12,480 px (21 tall cards). Indiahikes: 24,589 px upcoming-treks page on phones, 35 links in the first desktop screen. |
| Whitespace | 8 | 5 | n/i | Ours: one gutter and one section rhythm (PR 4). Indiahikes: tight sections separated by yellow rules. |
| CTA placement | 7 | 7 | n/i | Ours: one lime action per screen (Book a trek / Show N treks / View dates), sticky booking bar on detail pages. Indiahikes: sticky "View Dates & Register" on detail pages (good), but several competing yellow buttons on home. |
| Visual consistency | 7 | 5 | n/i | Ours: shared UI kit, radius scale, frame + gutter. Leftovers: mixed icon tile colours on detail pages, emerald chips. Indiahikes: mixed type families and button styles. |
| Animation quality | 7 | 3 | n/i | Ours (source + screenshots): spring press feedback, sliding tab and nav indicators, animated filter re-sort, one pinned scroll moment, all gated on reduced motion. Indiahikes: continuous falling-snow overlay across every page (continuous background animation, on top of content). |
| Interaction feedback | 7 | n/i | n/i | Ours: press state, hover zoom on cards, sliding pills, filter count on the sheet button, shimmer while photos load. Indiahikes hover/press states were not exercised. |
| Accessibility | 7 | 4 | n/i | Ours (axe on a local build of the same commit, `a11y/axe-before-v2.json`): colour-contrast (25 nodes on home at 1440, mostly the faded "The Range" names), target-size (26 on /courses, 19 on the course page, 11 on Kuari Pass: slideshow dots 12–14 px wide), label-content-name-mismatch (logo link), definition-list, heading-order, missing `<main>` on the course and contact pages. Lighthouse accessibility 92–100. Indiahikes: 81–85 targets under 24 px per page, 5–9 images without alt, CLS 0.117. axe was not run on Indiahikes. |

## What to fix on our site (feeds the checklist)

1. `/treks` on phones: no trek in the first screen; 12,480 px long. Compact the header and the cards on phones (no content removed from the HTML).
2. Navbar: add Snow School, Tours & Holidays, Camping and About at the top level; keep one lime action; dropdowns fully keyboard-operable.
3. Accessibility: slideshow dots too small (target-size), faded text in The Range (contrast), the 8 px "ADVENTURE" label in the navbar (4.4:1), logo link name, `<dl>` markup, heading order, `<main>` landmarks.
4. Detail pages: one icon colour for fact tiles; gallery with keyboard, swipe and direction-aware transitions (the trek page itself is being edited in another thread; the gallery is built as a separate component).
5. Result counts and prices: count up when the number changes (motion rule 3).
6. Home on phones: still 12,513 px; the finder sits below the first screen.
