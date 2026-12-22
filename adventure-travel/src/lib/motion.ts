import type { Transition } from "framer-motion";

/**
 * The site's one motion scale (specs/002-ui-polish-consistency/contracts/motion.md).
 * Components import these instead of writing durations or curves inline.
 * globals.css mirrors EASE as the Tailwind `ease-out` / `ease-in-out` tokens.
 */

type Bezier = [number, number, number, number];

/** Seconds. fast: hover/press and small icons · base: menus, popovers, tabs · slow: dialogs, sheets, page fade. */
export const DURATION = { fast: 0.15, base: 0.22, slow: 0.32 } as const;

/** out: entering or moving into place · inOut: leaving, and colour/opacity cross-fades. */
export const EASE: { out: Bezier; inOut: Bezier } = {
  out: [0.16, 1, 0.3, 1],
  inOut: [0.65, 0, 0.35, 1],
};

/**
 * A spring in Apple's terms (WWDC "Designing Fluid Interfaces"). `response`: seconds to reach the
 * target, lower is snappier. `damping`: 1 settles with no overshoot, below 1 bounces a little.
 * Stiffness and damping (not `duration`), so framer-motion carries the current speed into it.
 */
export const spring = (response: number, damping = 1) => {
  const w = (2 * Math.PI) / response;
  return { type: "spring", stiffness: w * w, damping: 2 * damping * w } as const;
};

/** sheet: sheets, drawers, accordions · pop: a panel growing out of the button that opened it ·
 *  pill: a selection indicator sliding between options · flick: only after a swipe or throw, the
 *  one place a small bounce belongs, because the finger brought the speed. */
export const SPRING = {
  sheet: spring(0.32),
  pop: spring(0.3),
  pill: spring(0.28),
  flick: spring(0.34, 0.82),
} as const satisfies Record<string, Transition>;

export const transition = (d: keyof typeof DURATION, e: keyof typeof EASE = "out"): Transition => ({
  duration: DURATION[d],
  ease: EASE[e],
});
