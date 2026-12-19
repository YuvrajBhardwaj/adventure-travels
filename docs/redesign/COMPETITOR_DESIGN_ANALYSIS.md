# Competitor design analysis: patterns to keep and patterns to avoid

Master prompt sections 1 and 5. Evidence and scores are in [UI_UX_AUDIT.md](UI_UX_AUDIT.md); screenshots in `/mnt/project-files/design/audit/competitors-v2/`.

Competitors are **UX benchmarks, not aesthetic benchmarks** (prompt section 1). Nothing here copies their layouts, assets or copy.

## What was and wasn't inspected

| Site | Inspected? | How |
|---|---|---|
| himalayanarcadventure.com (ours) | Yes | Playwright, 1440 and 390, 5 pages, 19 Dec 2026 |
| indiahikes.com | Yes, without photos | Playwright, 1440 and 390, 3 pages. Its image CDNs are blocked here, so photos show as alt text. |
| trekthehimalayas.com | **No** | Vercel bot checkpoint (HTTP 429, "Failed to verify your browser") on every attempt, curl and Playwright, twice |
| apple.com, patagonia.com, arcteryx.com | **No** | Refused by this environment's network policy |
| HIG Materials, muchbetteradventures.com, awwwards.com, animations.dev, gsap.com, godly.website | **No** | Not tried after the first refusals, to avoid probing the allowlist |

For the sites marked "No", the notes below use only widely documented principles (Apple's published Human Interface Guidelines on materials, the general practice of outdoor brands), not observations, and they are labelled as such.

## Indiahikes (observed)

### Keep as inspiration (adapted to our look)

| Pattern | Where seen | How we use it |
|---|---|---|
| **Browse by month** as a first-class filter | `/upcoming-treks` desktop: "Filter By Date" and a January–December list | Already in our finder and /treks (`month`, from each trek's real `bestSeason`). Keep. |
| **Themed shelves** ("Top Treks in Winter", "Best Treks for Beginners") | `/upcoming-treks` "Explore Our Top Categories" | Possible later as /treks presets built only from real data (season months, grade). Not built now: our two hub pages (winter treks, treks from Joshimath) already do this. |
| **Sticky bottom action on phones** ("Filter Treks"; "Trek Information / View Dates & Register") | phone listing and phone trek page | Our trek and course pages already have a glass booking bar. On /treks the Filters button already sits at the top of the results; a sticky filter button was considered and left out because the home dock and Enquire tab already occupy the bottom edge. |
| **Search box at the top of the listing** | `/upcoming-treks` hero | Our /treks has search inside the filters and in the navbar. Keep both. |
| **Answer the beginner question near the top** ("Is Kuari Pass safe for beginners?") | trek page, under the hero | Content change, out of scope. Noted for the owner. |
| **Quick facts row** (difficulty, duration, highest altitude, base camp) | trek page | Ours has the same four facts. One icon colour for those tiles is proposed; the trek page file belongs to another thread right now. |

### Avoid

| Anti-pattern | Evidence | Our rule |
|---|---|---|
| Two stacked nav bars with 15 top-level items, mixing shop, careers and rent with treks | `ih-desk-_-fold.jpg` | Six labels, one lime action. Business pages live in the footer. |
| Five or six font families on one page | `report.json`: Franklin Gothic, Oswald, Lora, Raleway, system-ui, Arial | Two families: Fraunces + Inter. |
| Uppercase condensed type for navigation | yellow nav bar | Sentence case nav in Inter. |
| One brand colour (yellow) for nav, rules, banners and buttons alike | every page | Lime only for the one main action on a screen. |
| Continuous falling-snow animation over every page | the white dots in every screenshot | No continuous background animation (prompt section 15). |
| Announcement bar above the nav on phones (95 px) | phone screenshots | None. |
| 24,589 px listing page on phones | `ih-phone-_upcoming-treks-full.jpg` | Compact phone cards on /treks. |
| Dozens of touch targets under 24 px (81–85 per page) | `report.json` `smallTargets` | 44 px controls; axe target-size checked. |
| Layout shift on load (CLS 0.117 on home) | PerformanceObserver | Reserve image space (`aspect-*`), CLS 0 on our pages. |

## Trek The Himalayas

Not inspected (bot checkpoint). No patterns are attributed to it. If the owner can open it in a normal browser, worth checking: its trek listing filters and its departure-date calendar, which the owner has mentioned before.

## Inspiration sites (principles only, not inspected)

| Source | Principle used | Where it shows in our site |
|---|---|---|
| Apple HIG, Materials (published guidance) | Materials sit on top of content to separate controls from it; thicker material where legibility matters; never decorate content with them | Glass only on the navbar, finder, segmented controls, booking bars and dock; solid fallbacks without `backdrop-filter` or under `prefers-reduced-transparency`. |
| Outdoor brands in general (Patagonia, Arc'teryx are the prompt's examples) | Photography leads, type is quiet, product facts are plain and scannable | Photo-first cards with facts visible without hover; serif display only for headings. |
| Motion craft (animations.dev, Emil Kowalski's published writing) | Short, interruptible, purposeful motion; springs for direct manipulation; respect reduced motion | [MOTION_SYSTEM.md](MOTION_SYSTEM.md). |

## Our own strengths to protect

- The framed hero with the HIMALAYA wordmark behind the peak: distinctive, and none of the inspected competitors has anything like it.
- Real data everywhere: altitude lines from `elevationProfile`, prices from `treks.ts`, no invented ratings.
- One pinned scroll moment ("The climb") with a static fallback, not several.
- CLS 0 and two font families.
