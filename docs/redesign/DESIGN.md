# Alpine Liquid Glass: design system

Master prompt sections 6–10, 17 and 19 (steps 4–7). The source of truth is the code: `adventure-travel/src/app/globals.css` (`@theme inline`), `src/lib/motion.ts` and `src/components/ui/`. This file explains it and records the decisions. Brief: `specs/004-alpine-liquid-glass/brief.md`.

## 1. Direction

A premium outdoor brand, not a trek catalogue or a SaaS template. Three ideas carry it:

1. **Photography leads.** Our own photos from the routes (watermarked, web-sized) fill heroes and cards edge to edge. No new stock.
2. **Forest is the ground, lime is the action.** Deep forest greens for chrome and dark bands, snow white for reading, alpine lime only for the one main action on a screen.
3. **Glass is a control layer.** Translucent material only where a control floats over a photo or the page (navbar, finder, segmented controls, booking bars, dock, phone menu). Never on cards, sections or text blocks.

The signature graphic is `ElevationLine`: each trek's real `elevationProfile` drawn as a line. It appears on cards, the climb, and photo-less panels, and it is never invented.

## 2. Homepage concepts (section 19, steps 5–7)

Three directions were weighed against the brief. Concept C is what PRs 1–9 built.

| | A. Field journal | B. Summit dashboard | C. Framed range (shipped) |
|---|---|---|---|
| Idea | Long editorial scroll: serif chapters, big captions, photos as plates, little chrome | Search-first: a large finder on a plain hero, then shelves of results by month and grade | A framed hero photo with the HIMALAYA wordmark behind the peak and a glass finder; one pinned scroll moment ("The climb"); then a few editorial sections |
| Strength | Most "brand", strong storytelling | Fastest to a result, closest to Indiahikes' usability | Distinctive first screen and a working finder in the same screen; one story moment, not several |
| Weakness | Slow to reach a trek; heavy on phones; needs copy we don't have | Looks like a marketplace or SaaS; loses the photography; the brief says competitors are UX benchmarks, not looks | Long on phones (12,513 px), finder below the fold on phones |
| Brief fit (glass as control, photo first, one scroll story, no AI patterns) | 3 of 4 (no real glass role) | 2 of 4 (photo not first, generic) | 4 of 4 |
| Decision | Rejected | Rejected; its discovery ideas went into /treks and the finder | **Chosen** and refined (see VISUAL_QA_REPORT.md for the critique loop) |

## 3. Colour

### Palette (brief tokens, all in `@theme`)

| Token | Hex | Role |
|---|---|---|
| `forest-deep` (deep alpine) | #071C15 | Darkest chrome, footer, menus |
| `forest` | #12382A | The brand; dark bands, headings on light |
| `moss` (emerald moss) | #28644C | Default buttons, links, focus rings on light |
| `sage` (sage mist) | #B4C8BA | Quiet fills, hover tints |
| `background` / `snow` | #F5F7F3 | Page background, long reading |
| `glacier` (glacier mint) | #D8EFE5 | Chips, Snow School tint |
| `foreground` / `pine` | #101A16 | Body text |
| `lime` / `cta` (alpine lime) | #CBE88B | The one main action per screen, always with dark text |
| `stone` | #87938C | Decorative only (2.96:1 on snow: never for text) |
| `navy`, `navy-deep`, `navy-hero` | #0E2B21, #071C15, #12382A | Old names, forest values: the dark site chrome |

Tailwind's `slate-*` is re-tinted green-grey and `sky-*` glacier (see CLAUDE.md). `slate-500` moved from #63706A to #5F6C66 in this round so it passes on `surface` too (it was 4.49:1, flagged by axe on the trek page).

### Semantic tokens and measured contrast

Ratios computed with the WCAG 2 formula (script in VISUAL_QA_REPORT.md). AA needs 4.5:1 for body text, 3:1 for large text and UI.

| Use | Foreground | Background | Ratio | AA |
|---|---|---|---|---|
| Body text | pine #101A16 | snow #F5F7F3 | 16.49 | pass |
| Body text on cards | pine | white | 17.78 | pass |
| Secondary text (`text-muted`) | #5B6862 | snow | 5.41 | pass |
| Secondary text on cards | #5B6862 | white | 5.83 | pass |
| Meta text (`slate-500`, new) | #5F6C66 | surface #ECF0EA | 4.76 | pass |
| Meta text (`slate-500`, new) | #5F6C66 | snow | 5.10 | pass |
| Headings on light | forest #12382A | snow | 11.99 | pass |
| Default button | white | moss #28644C | 6.96 | pass |
| Primary action | pine / forest-deep | lime #CBE88B | 13.08 / 13.03 | pass |
| Text on dark chrome | white | navy #0E2B21 | 15.15 | pass |
| Secondary text on dark (`white/60`) | #9CA4A1 | forest-deep | 6.95 | pass |
| Faint text on dark (`white/50`) | #869590 | navy | 4.84 | pass (minimum allowed) |
| Chip | forest | glacier | 10.71 | pass |
| Snow School button | white | sky-600 #2D7D65 | 4.96 | pass |
| Navbar "ADVENTURE" label | emerald-200 #A4F4CF | forest | 10.11 | pass (was emerald-300/90, 4.4) |
| Leftover to fix | white | emerald-600 #009966 | 3.65 | **fail**, on the trek page (other thread's file) |

Rules: text on dark is never below `white/50`; `stone` and `white/45` are decorative only; warnings use `accent` (#F59E0B) as a fill with dark text, errors `red-600` text on light or a red fill with white text.

### Interactive states

| State | Light surfaces | Dark chrome |
|---|---|---|
| Hover | tint toward `sage` / `slate-100`, or underline | `white/[0.06]` fill |
| Pressed | `scale: 0.97` dip, spring back (`--ease-spring`) | same |
| Focus | 2px `moss` ring (offset 2px) or `primary` outline | 2px `emerald-400` / `lime` ring, inset inside panels |
| Selected | white pill on `slate-100` track, or `forest` ring | white text + sliding lime underline |
| Disabled | 50% opacity, no pointer events | same |

## 4. Glass materials

Defined in `globals.css` (owned by the other thread at the moment; not changed here).

| Class | Tint | Fallback (no `backdrop-filter` or reduced transparency) | Used on |
|---|---|---|---|
| `glass-clear` | forest-deep 28% | 82% | Navbar over the home hero photo |
| `glass-forest` | forest 82% | 96% | Finder, segmented controls, scrolled navbar, gallery arrows |
| `glass-glacier` | glacier 62% | 96% | Snow School controls and facts strip |
| `glass-thin` (modifier) | thinner blur | | Phone menu sheet |

All share a 1px light edge with a brighter top edge. The blur is never animated. CSS blur is not Apple's native Liquid Glass (no refraction); we don't pretend it is and use no SVG filters or shaders.

## 5. Typography

Two families (brief: at most two). The prompt suggests starting from Manrope + Playfair Display. The site already used Fraunces for headings (since Nov) and Inter for UI; this round kept them rather than swap fonts across every page: Fraunces is a soft variable serif with an optical-size axis whose rounder forms suit the mountain mood better than Playfair's high stroke contrast, and Inter has tabular figures for prices and altitudes. Manrope + Playfair were not built or screenshotted, so this is a judgement, not a tested comparison.

| Role | Family | Size (phone → desktop) | Notes |
|---|---|---|---|
| Display (home hero) | Fraunces | 38 → 76 px (`clamp`) | Only on the home hero |
| H1 (listing and detail pages) | Fraunces | 36 → 72 px on /treks (was 48 → 72); 30 → 48 px on trek pages | Smaller on phones so the product reaches the first screen |
| H2 (sections) | Fraunces | `text-display-lg`: clamp(2rem, 4vw, 3.5rem) | |
| H3 (cards) | Fraunces | 18 px (compact row) / 24–36 px (photo card, container queries) | |
| Body | Inter | 16 px, 1.6 line height | |
| Meta / captions | Inter | 12–14 px | `slate-500` or darker on light |
| Labels and buttons | Inter | 14–15 px, medium/semibold | Sentence case |
| Numbers | Fraunces or Inter, `tabular-nums` | | Prices, altitudes, days, counts |

Uppercase tracked labels are kept to a few small metadata lines (hero base line, grade label, stats captions).

## 6. Layout

- **Width:** content `max-w-7xl` (1280 px) with `px-4 / sm:px-6 / lg:px-8`; reading blocks `max-w-2xl`.
- **Grid:** 12 columns on desktop (`lg:grid-cols-12`, e.g. /treks header 5 + 7, detail pages two thirds + one third with the sticky booking card), 2 columns on tablet, 1 on phones. Card grids are 1 → 2 columns; the first trek runs wide when the count is odd.
- **Gutter and frame:** `site-gutter` insets every page by `--gutter` (8 px, 12 px from `sm`); sections with their own background take `frame` (radius 24 px, 28 px from `sm`, gutter above and below). Sections on the page background are not framed, so not everything is a rounded box.
- **Vertical rhythm:** `py-section` 48 / 64 / 96 px (phone / sm / md); two plain sections in a row share one gap.
- **Full-bleed photography:** inside frames (heroes, the climb, video band).

### Radius scale

| Radius | Class | Use |
|---|---|---|
| 8 px | `rounded-lg` | Inner pills inside a segmented control |
| 12 px | `rounded-xl` | Controls: inputs, selects, buttons, thumbnails |
| 16 px | `rounded-2xl` | Surfaces: cards, panels, menus, gallery frame |
| 24–28 px | `frame` | Framed sections |
| full | `rounded-full` | Chips, icon buttons, dots only |

## 7. What was removed as "AI slop" (section 17)

PRs 1–4: decorative keyframes (float, blobs, glows, shine sweeps), gradient text, `card-premium`, bento blocks, the repeated three-column "how it works" on home, the Kuari Pass scroll story (one scroll moment remains), the Instagram grid, the Destinations footer column, many eyebrow labels. This round: none added; leftovers listed in UI_UX_AUDIT.md.

Open question for the owner: PR 9 added light snowfall on the Snow School heroes. The master prompt lists "continuous background animation" under "do not use". It stops off-screen, in hidden tabs and with reduced motion, so it is cheap, but it is still continuous. See TODO.
