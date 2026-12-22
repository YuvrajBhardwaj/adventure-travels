# Motion system

Master prompt section 15 and the owner's 13 motion rules. Tokens live in `adventure-travel/src/lib/motion.ts` (mirrored as Tailwind `ease-out` / `ease-in-out` and `--ease-spring` in `globals.css`).

## Principles

1. Motion explains something: feedback (a press), continuity (where a panel came from), direction (which way you moved), or change (what a filter did). Nothing moves for decoration.
2. Transform and opacity only for frequent animation. Blur is never animated (the desktop menu panels fade in from a 4px blur once; the glass backdrops never animate).
3. Short and interruptible. A new input starts from wherever the last animation had got to.
4. **Every framer-motion animation is gated on `useReducedMotion()`**; CSS transitions carry `motion-reduce:` variants. With reduced motion, things still change state (cross-fade or swap); nothing is lost.
5. Content is visible in the static HTML and on first paint. No loading screens, no `opacity: 0` entrances for content above the fold.
6. One pinned scroll moment on the site (`ClimbHook`), with a static fallback. No scroll hijacking (native scrolling everywhere; Lenis was removed 22 Dec 2026).

## Tokens

| Token | Value | Use |
|---|---|---|
| `DURATION.fast` | 150 ms | Hover, press, small icons, colour changes |
| `DURATION.base` | 220 ms | Menus, popovers, tabs, the undo bar |
| `DURATION.slow` | 320 ms | Dialogs, sheets, page fade, card re-sort |
| `EASE.out` | cubic-bezier(0.16, 1, 0.3, 1) | Entering, moving into place |
| `EASE.inOut` | cubic-bezier(0.65, 0, 0.35, 1) | Leaving, cross-fades |
| `SPRING.sheet` | response 0.32 s, damping 1 | Sheets, dialogs, accordions, gallery steps |
| `SPRING.pop` | response 0.30 s, damping 1 | Panels growing out of their button (phone menu) |
| `SPRING.pill` | response 0.28 s, damping 1 | Selection pills sliding between options |
| `SPRING.flick` | response 0.34 s, damping 0.82 | Only after a swipe: the one place a small bounce belongs |
| `--ease-spring` (CSS `linear()`) | small overshoot | Button press release |

These sit inside the prompt's suggested ranges: buttons 120–180 ms (150), dropdowns 200–300 (220), navigation 250–350 (navbar compaction 300), cards 250–400 (320), reveals 400–650 (`FadeUp` uses 320 ms, a little quicker than the range, so text never lags the scroll), hero 600–1000.

## The owner's 13 rules

| # | Rule | Status | Where |
|---|---|---|---|
| 1 | Compress buttons | done (PR 7) | Base layer: `scale: 0.97` while pressed, spring back; links too on touch |
| 2 | Tab indicator slides | done (PRs 3, 8, 10) | Navbar underline (`layoutId`), finder segmented control, section tabs (other thread), **new: List / Photos switch on /treks** |
| 3 | Numbers count up | done (PR 10) | **New `CountUp`**: /treks result count. Counts only on change (first paint shows the real number), 180–500 ms, interruptible, screen readers get the final value. The climb's altitude counter (PR 5) already counts. Prices are not animated: a price that moves reads as uncertain. |
| 4 | Expanding cards grow from their position | not applied | No card in the current UI opens into a larger view in place. The phone menu already grows from its button (`popFrom`). Candidate later: tour photo grid → viewer (shared-element), left out to keep the Radix dialog's focus handling intact. |
| 5 | Magnetic buttons | deliberately not used | The prompt says "avoid excessive magnetic buttons"; on a booking site they slow precise clicks. |
| 6 | Mouse spotlight | deliberately not used | Would be decorative (no information); also invisible on touch, which is most of our traffic. |
| 7 | Icon morphing | done (earlier PRs) | Hamburger ↔ close morph on the phone menu button; chevrons rotate on menus and accordions. |
| 8 | Expanding buttons show a label when needed | not applied | The dock and booking bars already show labels at all widths; collapsing them would hide words people need. Documented, not forced. |
| 9 | Slide direction (forward right, back left) | done (PR 10) | **New `DetailGallery`** (next slides in from the right, previous from the left, swipe or drag, ← / →, thumbnails) and the tour photo viewer (`TourGallery`, now direction-aware). The trek and course page galleries live in files another thread is editing; `DetailGallery` is ready for them to import. |
| 10 | Animated sorting | done (PR 2) | /treks cards glide to new places on filter or sort (`layout="position"`, `popLayout`); the Treks menu re-sorts on a spring (PR 7). |
| 11 | Drag and drop | not applicable | No reorderable lists on a public booking site. The gallery's drag-to-swipe is the direct-manipulation case. |
| 12 | Interruptible animations | done | Springs everywhere a user drives motion; `CountUp` restarts from its current value; gallery uses `popLayout` so a fast second tap doesn't wait for the first slide. |
| 13 | Animated undo | done (PR 10) | **New on /treks:** "Clear all" shows "Filters cleared. Undo" for 6 s; Undo restores every filter and the sort. The bar slides in and out (fade only with reduced motion). |

## Inventory of motion on the site

| Moment | Duration / curve | Reduced motion |
|---|---|---|
| Button press | 150 ms down, spring up | no scale |
| Navbar compaction on scroll | 300 ms height / padding | instant |
| Desktop menus | 220 ms fade + 8 px settle | fade only |
| Phone menu | `SPRING.pop` from the button | fade |
| Filter sheet | `SPRING.sheet` | fade |
| /treks re-sort | 320 ms layout | no layout animation |
| Result count | 180–500 ms count | swap |
| Undo bar | 220 ms height + fade | fade |
| Gallery slide | `SPRING.sheet` x + 200 ms fade | 220 ms cross-fade |
| Photo load | shimmer, 320 ms fade-in | no fade |
| Scroll reveals (`FadeUp`) | 320 ms, only below the fold | none |
| The climb | scroll-linked | steps without zoom or fades |
| Hero slideshow | cross-fade, pausable | paused, no auto-advance |
| Snowfall (Snow School heroes, PR 9) | continuous canvas, stops off-screen | not drawn |

## Apple rules applied (22 Dec 2026)

Reviewed against two skills the owner named: `emilkowalski/skills` apple-design (Apple's WWDC motion talks, for the web) and `dickwu/apple-design-skill` (Apple's Human Interface Guidelines, written for apps, so only its general rules on type, contrast, target size and glass carry over). Both were read as reference; neither is installed in the repo.

| Rule | What it means here |
|---|---|
| Follow the finger 1:1 | `SwipePager`: the photo stays under the finger with the next one beside it (it used to move 18 px per 100). The hero slideshow leans with the finger while you swipe. |
| Carry the speed on, land where it was heading | `project()` and `landingSlide()` in `src/lib/gesture.ts`; the release speed goes into the spring. |
| Catch it mid-move | Touching a moving photo or a sheet's grabber stops it where it is on screen. Arrows re-aim a moving photo. |
| Soft edges | `rubberband()`: pulling a sheet up, or a swipe past the next photo, resists more and more. |
| Out the way it came in | Bottom sheets slide from the bottom edge and back; centred dialogs grow from the tap that opened them and close back to it. |
| Never block input | A closing dialog's backdrop stops taking taps at once. |
| Bounce only after a flick | All other springs are critically damped. |
| Feedback on press | `press` utility: `transition-colors` had removed `scale` from most buttons' transitions, so they snapped. |
| No loops in the corner of the eye | The Enquire tab's glint runs once. |
| Type tracks with size | Heading tracking is in the base layer by level, so `tracking-*` classes on headings work. |
| Increase Contrast | `prefers-contrast: more`: solid glass, clear edges, darker greys. |
| 44 px targets | Section tabs, slider arrows, footer icons and small kit buttons on touch screens. |

Not taken: the system font (Fraunces and Inter are the brand), and haptics and sound (iPhones don't support web vibration).

GSAP and Lenis are gone from the project: their only job was smooth scrolling on the home page, which put a 1.2 s glide between the mouse wheel and the page, and no other page had it.
