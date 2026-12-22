import { describe, expect, it } from "vitest";
import { landingSlide, project, rubberband, shouldDismiss } from "../gesture";
import { spring } from "../motion";

describe("gesture maths", () => {
  it("projects a flick forward the way a scroll view coasts", () => {
    expect(project(1000)).toBeCloseTo(499, 0);
    expect(project(-1000)).toBeCloseTo(-499, 0);
    expect(project(0)).toBe(0);
  });

  it("resists more the further past the edge you pull, and never passes the view's size", () => {
    expect(rubberband(0, 400)).toBe(0);
    expect(rubberband(100, 400)).toBeLessThan(55);
    expect(rubberband(200, 400)).toBeLessThan(2 * rubberband(100, 400));
    expect(rubberband(1e6, 400)).toBeLessThan(400);
    expect(rubberband(-100, 400)).toBe(-rubberband(100, 400));
  });

  it("lands a swipe on the slide it is heading for, one step at most", () => {
    expect(landingSlide(3.1, 0, 3)).toBe(3); // small nudge: goes back
    expect(landingSlide(3.6, 0, 3)).toBe(4); // past halfway
    expect(landingSlide(3.1, 1.5, 3)).toBe(4); // short, quick flick
    expect(landingSlide(3.6, -2, 3)).toBe(3); // changed their mind before letting go
    expect(landingSlide(3.4, 20, 3)).toBe(4); // a hard flick still moves one photo
  });

  it("closes a sheet by distance or by speed, unless it was pushed back up", () => {
    expect(shouldDismiss(60, 0, 500)).toBe(false);
    expect(shouldDismiss(260, 0, 500)).toBe(true);
    expect(shouldDismiss(60, 900, 500)).toBe(true);
    expect(shouldDismiss(300, -400, 500)).toBe(false);
    expect(shouldDismiss(250, 0, 800)).toBe(true); // tall sheet: no need to drag 400px
    expect(shouldDismiss(0, 0, 500)).toBe(false);
  });

  it("turns response and damping into a critically damped spring by default", () => {
    const s = spring(0.4);
    expect(s.damping / (2 * Math.sqrt(s.stiffness))).toBeCloseTo(1);
    expect(spring(0.4, 0.8).damping / (2 * Math.sqrt(s.stiffness))).toBeCloseTo(0.8);
  });
});
