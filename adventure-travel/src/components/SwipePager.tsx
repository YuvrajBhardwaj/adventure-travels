"use client";

import { useCallback, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from "framer-motion";
import { cn } from "@/lib/utils";
import { SPRING } from "@/lib/motion";
import { landingSlide, project, rubberband } from "@/lib/gesture";

export type SwipePagerHandle = { step: (by: 1 | -1) => void; jump: (to: number) => void };

/**
 * Slides you move with your finger, like Photos on an iPhone:
 *
 * - **1:1:** the slide stays under the finger and the next one is already beside it.
 * - **Momentum:** on release it goes to the slide it was heading for, at the speed it was moving.
 * - **Interruptible:** touch it mid-move and it stops there; arrows re-aim it from where it is.
 * - **Pull down to close** when `onDismiss` is given.
 *
 * Loops. Slides sit on an endless line at whole numbers and `pos` is where the view is on it, so
 * a new step only changes the target and nothing ever jumps. Reduced motion: dragging still
 * follows the finger, but steps swap instantly.
 */
export default function SwipePager({
  ref,
  count,
  initialIndex = 0,
  onIndexChange,
  renderSlide,
  onDismiss,
  onTapBackdrop,
  className,
}: {
  ref?: Ref<SwipePagerHandle>;
  count: number;
  initialIndex?: number;
  onIndexChange?: (index: number) => void;
  /** `active` is the slide being shown; its neighbours are rendered too, ready beside it. */
  renderSlide: (index: number, active: boolean) => ReactNode;
  onDismiss?: () => void;
  /** A tap on the slide's empty area (around a contained photo). */
  onTapBackdrop?: () => void;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const frame = useRef<HTMLDivElement>(null);
  const mod = useCallback((i: number) => ((i % count) + count) % count, [count]);

  // `at`: the slide we are on (or heading to). `came`: the one we left, which after a thumbnail
  // jump isn't its natural neighbour. `from`: how far back a fast run of taps still has to show.
  const [view, setView] = useState({ at: 0, index: initialIndex, came: { at: 0, index: initialIndex }, from: 0 });
  const indexAt = (k: number) => (k === view.came.at ? view.came.index : mod(view.index + k - view.at));

  const pos = useMotionValue(0);
  const x = useTransform(pos, (p) => `${-p * 100}%`);
  const pull = useMotionValue(0);
  const pullScale = useTransform(pull, [0, 400], [1, 0.8]);

  const pan = useRef<{ axis: "x" | "y" | null; pos: number; pull: number; at: number } | null>(null);
  const dragged = useRef(false);

  const settle = (at: number, velocity = 0, flicked = false) => {
    if (reduce) pos.jump(at);
    else animate(pos, at, flicked ? { ...SPRING.flick, velocity } : SPRING.sheet);
  };

  const goTo = (at: number, index: number, velocity = 0, flicked = false) => {
    if (at !== view.at) {
      const now = pos.get();
      const from = Math.max(at - 4, Math.min(at + 4, at > view.at ? Math.floor(now) : Math.ceil(now)));
      setView({ at, index, came: { at: view.at, index: view.index }, from });
      onIndexChange?.(index);
    }
    settle(at, velocity, flicked);
  };

  useImperativeHandle(ref, () => ({
    step: (by) => count > 1 && goTo(view.at + by, indexAt(view.at + by)),
    jump: (to) => to !== view.index && goTo(view.at + (to > view.index ? 1 : -1), to),
  }));

  const onPanStart = (_: PointerEvent, info: PanInfo) => {
    const sideways = Math.abs(info.offset.x) >= Math.abs(info.offset.y);
    const axis = sideways ? (count > 1 ? "x" : null) : onDismiss ? "y" : null;
    pos.stop();
    pull.stop();
    dragged.current = true;
    pan.current = { axis, pos: pos.get(), pull: pull.get(), at: view.at };
  };

  const onPan = (_: PointerEvent, info: PanInfo) => {
    const p = pan.current;
    const box = frame.current;
    if (!p || !box) return;
    if (p.axis === "x") {
      // One photo per swipe; past that it resists instead of stopping dead.
      const raw = p.pos - info.offset.x / box.clientWidth;
      const over = raw > p.at + 1 ? raw - p.at - 1 : raw < p.at - 1 ? raw - p.at + 1 : 0;
      pos.set(raw - over + rubberband(over, 1));
    } else if (p.axis === "y") {
      const raw = p.pull + info.offset.y;
      pull.set(raw < 0 ? rubberband(raw, box.clientHeight) : raw);
    }
  };

  const onPanEnd = (_: PointerEvent, info: PanInfo) => {
    const p = pan.current;
    const box = frame.current;
    pan.current = null;
    if (!p || !box) return;
    if (p.axis === "y" && pull.get() + project(info.velocity.y) > box.clientHeight / 3) {
      onDismiss?.();
      return;
    }
    if (reduce) pull.jump(0);
    else animate(pull, 0, { ...SPRING.sheet, velocity: p.axis === "y" ? info.velocity.y : 0 });
    const velocity = p.axis === "x" ? -info.velocity.x / box.clientWidth : 0;
    const at = p.axis === "x" ? landingSlide(pos.get(), velocity, p.at) : view.at;
    goTo(at, indexAt(at), velocity, p.axis === "x");
  };

  // Just a tap: carry on to where it was going.
  const carryOn = () => {
    if (pan.current) return;
    if (pos.get() !== view.at) settle(view.at);
    if (pull.get() !== 0) animate(pull, 0, SPRING.sheet);
  };

  const first = Math.min(view.at - 1, view.from);
  const last = Math.max(view.at + 1, view.from);
  const slots = count > 1 ? Array.from({ length: last - first + 1 }, (_, i) => first + i) : [0];

  return (
    <motion.div
      ref={frame}
      className={cn("absolute inset-0 overflow-hidden", onDismiss ? "touch-none" : "touch-pan-y", className)}
      onPointerDown={() => {
        // Touching a moving slide holds it where it is.
        dragged.current = false;
        pos.stop();
        pull.stop();
      }}
      onPointerUp={carryOn}
      onPointerCancel={carryOn}
      onPanStart={onPanStart}
      onPan={onPan}
      onPanEnd={onPanEnd}
    >
      <motion.div className="absolute inset-0" style={{ y: pull, scale: pullScale }}>
        <motion.div className="absolute inset-0" style={{ x }}>
        {slots.map((k) => {
          const active = k === view.at;
          return (
            <div
              key={k}
              className="absolute inset-0"
              style={{ left: `${k * 100}%`, right: `${-k * 100}%` }}
              role="group"
              aria-roledescription="slide"
              aria-label={`${indexAt(k) + 1} of ${count}`}
              aria-hidden={active ? undefined : true}
              inert={!active}
              onClick={(e) => {
                if (!dragged.current && !(e.target as HTMLElement).closest("img, video, a, button")) onTapBackdrop?.();
              }}
            >
              {renderSlide(indexAt(k), active)}
            </div>
          );
        })}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
