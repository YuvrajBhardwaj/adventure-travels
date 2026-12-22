/**
 * Gesture maths for anything dragged or flicked (Apple, "Designing Fluid Interfaces", WWDC 2018).
 * Unit-free: pixels and px/s, or slides and slides/s.
 */

/** How far something released at `velocity` (per second) would coast, slowing like a scroll view. */
export const project = (velocity: number, decelerationRate = 0.998) =>
  ((velocity / 1000) * decelerationRate) / (1 - decelerationRate);

/** Soft edge: the further past the limit you pull, the less it follows. `size` is the view's size. */
export const rubberband = (overshoot: number, size: number, constant = 0.55) =>
  (overshoot * size * constant) / (size + constant * Math.abs(overshoot));

/** Which slide a swipe lands on: the one nearest where it is heading, at most one step from where it began. */
export const landingSlide = (position: number, velocity: number, start: number) =>
  Math.max(start - 1, Math.min(start + 1, Math.round(position + project(velocity))));

/** Does a sheet pulled `offset` px towards its edge close? Yes if it is heading past half its size,
 *  or past 240px on a tall sheet, where half would be a long way for a thumb. */
export const shouldDismiss = (offset: number, velocity: number, size: number) =>
  offset > 0 && velocity > -50 && offset + project(velocity) > Math.min(size / 2, 240);
