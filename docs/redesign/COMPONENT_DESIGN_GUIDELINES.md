# Component design guidelines

Master prompt sections 12–14 and 16. How to build or change a component so it stays in the system. Tokens: [DESIGN.md](DESIGN.md); motion: [MOTION_SYSTEM.md](MOTION_SYSTEM.md). Code paths are under `adventure-travel/src/`.

## General rules

- **Use the UI kit** (`components/ui/`): `Button` (`default` moss, `lime`, `outline`, `ghost`, `destructive`, `link`; `loading`), `Input`, `Select` (native, styled), `Checkbox`, `Card`, `Badge`, `Skeleton`, `Spinner`, `EmptyState`, `Dialog`, `Sheet`. `buttonVariants` for links that look like buttons.
- **One lime action per screen.** Everything else is moss, outline or a link.
- **Radius:** controls `rounded-xl`, surfaces `rounded-2xl`, framed sections `frame`, pills and icon buttons `rounded-full`. Nothing else.
- **Touch targets:** 44 px for primary controls, never under 24 × 24 px (WCAG 2.5.8). Rows of tiny dots are an indicator, not buttons, when they can't be 24 px apart (see `WallpaperCarousel`).
- **Focus:** every interactive element shows a 2 px ring (`moss` on light, `emerald-400` / `lime` on dark), inset inside clipped panels.
- **Names:** an `aria-label` must contain the visible text (WCAG 2.5.3). Prefer visible text plus an `sr-only` tail over a replacement label.
- **Static HTML first:** content must be in the exported HTML. Switch layouts with CSS classes (`max-sm:hidden`), keep tab panels mounted (`hidden`), read the URL in an effect after mount. No `useSearchParams` bail-out, no `loading.tsx`.
- **Images:** `SmartImage` or plain `<img>`, never `next/image`. Reserve space (`aspect-*` or a sized positioned parent). Pass `sizes` when the slot is small so the 800 px copy is used. Overlays on a `SmartImage` need `z-[2]`.
- **Glass:** only `glass-clear`, `glass-forest`, `glass-glacier` (+ `glass-thin`), only on floating controls.
- **No:** gradient text, glowing borders, decorative icon tiles in random colours, eyebrow labels on every section, invented ratings or stats, hex colours in class names, `cyan-*`.

## Navbar (`components/Navbar.tsx`)

- Desktop: badge (+ wordmark from 1280 px), six links (Treks ▾, Snow School, Tours & Holidays ▾, Camping, About, Contact), search, Log in, lime "Book a trek". Links never wrap (`whitespace-nowrap`).
- Menus: hover opens on mouse with a 160 ms close delay; click or Enter toggles; Arrow Down opens and focuses the first row; Esc closes and returns focus to the trigger; focus leaving the item closes it. Triggers carry `aria-expanded` and `aria-controls`.
- Anchor links (Camping, About) are "current" only on their own page and never on home.
- Phone menu: `SheetContent` (owned by another thread right now). Keep its labels in step with the desktop list.

## Trek cards

- **`TrekCard`** (`app/treks/TreksPageClient.tsx`, also used by `TrekHub`): photo-first 4:5 (16:9 when featured), name in Fraunces over a bottom scrim, `ElevationLine`, highest point and days as numerals, grade and group size, price per person and the pickup route. The whole card is one link; the arrow is decoration with an `sr-only` "Reserve Spot". Information never depends on hover.
- **`TrekRow`** (same file): the phone list layout. 104 px thumbnail, location, name (2 lines max), "days · altitude · grade", price. Same link target, about 120 px tall.
- Photo-less treks use `NoPhoto` with the trek's profile, never a stock photo.
- No nested interactive elements inside a card link.

## Filters (`/treks`)

- Filters come only from real data: search, month (from `bestSeason`), destination, region, difficulty, duration bands, price bands; sort.
- Desktop: sticky left column. Phones: `Sheet` from the bottom with the live result count on its button ("Show 8 treks").
- Active filters are chips that remove themselves on tap. "Clear all" offers Undo for 6 s.
- The URL holds every filter and the phone view (`replaceState`, no history spam); Back from a trek page restores filters and scroll.
- Empty state: `EmptyState` with a "Clear all filters" button. Never an empty grid.
- Result count uses `CountUp` and sits in an `aria-live="polite"` line.

## Segmented controls

Track `bg-slate-100` (light) or `glass-forest` (over photos), options as buttons with `aria-pressed`, a white (or lime) pill that slides with `SPRING.pill` via `layoutId` (no `layoutId` with reduced motion). Examples: finder activity switch, /treks List / Photos.

## Galleries

- **`DetailGallery`** (new, `components/DetailGallery.tsx`): main photo 4:3 (16:10 from `sm`), caption and "n / N" on a bottom scrim, glass arrow buttons, a thumbnail strip with `aria-current`. Next photo slides in from the right, previous from the left; swipe/drag with a quarter-width or flick threshold; ← / → on the focused frame; cross-fade with reduced motion. Pass `{ src, alt, caption? }[]`.
  - **Wiring (handed to the other thread):** `TrekDetailClient.tsx` and `CourseDetailClient.tsx` currently use `WallpaperCarousel` in the hero and a grid + viewer in the Photo Gallery tab. Either can take `<DetailGallery photos={…} label="Photos from the trek" />`; the trek's photo list and alt texts already exist in those files.
- **`WallpaperCarousel`**: hero slideshow with arrows, pause, dots (buttons from `sm`, indicator on phones).
- **`TourGallery`**: grid + full-screen viewer, direction-aware steps.

## Detail pages (trek, course, tour)

Hero photo with the title and location; four key facts in one colour family; section tabs that stay under the navbar (`top-[4.75rem] sm:top-[5.25rem]`); sticky booking card on desktop; a compact glass booking bar on phones (`data-fixed-bottom-bar`, the body gets bottom padding so nothing hides under it). Itinerary, inclusions, exclusions and prices come from `src/data`. The elevation chart uses only `elevationProfile` and itinerary altitudes; no invented coordinates.

## Count-ups, undo, and other small motion

- `CountUp value={n}`: only for counts that change because of the user (results). Not for prices.
- Undo: show what happened in plain words plus an outline "Undo" button; auto-dismiss after 6 s; hide as soon as the user changes something else.

## Checklist for a new component

1. Built from UI kit pieces and tokens; no new colours or radii.
2. Works at 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920 px with no sideways overflow.
3. Keyboard: reachable, operable, visible focus, Esc closes overlays.
4. Reduced motion: still usable, nothing stuck hidden.
5. Content present in the static HTML.
6. axe clean (run `/tmp/tools/axe.js`-style check) and screenshots looked at, not only compiled.
