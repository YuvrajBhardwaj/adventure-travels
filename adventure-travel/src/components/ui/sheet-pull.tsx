"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useReducedMotion, type PanInfo } from "framer-motion";
import { SPRING } from "@/lib/motion";
import { rubberband, shouldDismiss } from "@/lib/gesture";

const PHONE = "(max-width: 639.98px)";
const subscribe = (onChange: () => void) => {
  const mq = window.matchMedia(PHONE);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

/** Below Tailwind's `sm`. False in the static HTML. */
export const useIsPhone = () =>
  React.useSyncExternalStore(subscribe, () => window.matchMedia(PHONE).matches, () => false);

/**
 * Pull-to-close for a sheet on the bottom edge. Give the panel `ref={panelRef}` and
 * `style={{ y }}`, and render `grabber` as its first child. The grabber strip (44px, across the
 * top) moves the sheet 1:1; let go and it closes or returns depending on where it was heading, at
 * the speed it was moving. Pulling up meets soft resistance. The strip is for pointers only:
 * keyboards and screen readers have the Close button and Escape.
 */
export function useSheetPull(onClose: () => void) {
  const panelRef = React.useRef<HTMLDivElement>(null);
  const y = useMotionValue<number | string>(0);
  const start = React.useRef(0);
  const reduce = useReducedMotion();

  /** Where the sheet is on screen right now, in px, even halfway through an animation. */
  const onScreen = () => (panelRef.current ? new DOMMatrixReadOnly(getComputedStyle(panelRef.current).transform).m42 : 0);
  const back = (velocity = 0) => {
    if (reduce) y.jump(0);
    else animate(y, 0, { ...SPRING.sheet, velocity });
  };
  const pulling = React.useRef(false);

  const onPan = (_: PointerEvent, info: PanInfo) => {
    const raw = start.current + info.offset.y;
    y.set(raw < 0 ? rubberband(raw, panelRef.current?.offsetHeight ?? 600) : raw);
  };

  const onPanEnd = (_: PointerEvent, info: PanInfo) => {
    pulling.current = false;
    const offset = start.current + info.offset.y;
    if (shouldDismiss(offset, info.velocity.y, panelRef.current?.offsetHeight ?? 600)) onClose();
    else back(info.velocity.y);
  };

  const grabber = (
    <div aria-hidden className="sticky top-0 z-[5] h-0 shrink-0">
      <motion.div
        data-sheet-grabber
        className="absolute inset-x-0 top-0 flex h-11 cursor-grab touch-none justify-center pt-2 active:cursor-grabbing"
        onPointerDown={() => {
          // Catch it where it is, even while it is still sliding in.
          start.current = onScreen();
          y.stop();
          y.jump(start.current);
        }}
        onPointerUp={() => !pulling.current && back()}
        onPointerCancel={() => !pulling.current && back()}
        onPanStart={() => {
          pulling.current = true;
        }}
        onPan={onPan}
        onPanEnd={onPanEnd}
      >
        <span className="h-[5px] w-9 rounded-full bg-slate-900/25 mix-blend-multiply dark:bg-white/35 dark:mix-blend-normal" />
      </motion.div>
    </div>
  );

  return { panelRef, y, grabber };
}
