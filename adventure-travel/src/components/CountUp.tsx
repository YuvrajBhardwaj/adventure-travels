"use client";

import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "framer-motion";
import { EASE } from "@/lib/motion";

/**
 * A number that counts to its new value when it changes (motion rule 3: "numbers count up").
 * The static HTML and the first paint show the real value; only later changes animate.
 * With reduced motion it simply swaps. Screen readers get the final value only: the
 * animated text is aria-hidden and a visually hidden copy carries the real number.
 */
const IN = (n: number) => n.toLocaleString("en-IN");

export default function CountUp({
  value,
  format = IN,
  className,
}: {
  value: number;
  format?: (n: number) => string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const from = shown.current;
    if (reduce || from === value) {
      shown.current = value;
      el.textContent = format(value);
      return;
    }
    // Short: the count should read as feedback, not a show. Interruptible: a new value
    // starts from wherever the last count had got to.
    const controls = animate(from, value, {
      duration: Math.min(0.5, 0.18 + Math.abs(value - from) * 0.02),
      ease: EASE.out,
      onUpdate: (n) => {
        shown.current = n;
        el.textContent = format(Math.round(n));
      },
      onComplete: () => {
        shown.current = value;
      },
    });
    return () => controls.stop();
  }, [value, reduce, format]);

  return (
    <span className={className}>
      <span ref={ref} aria-hidden>
        {format(value)}
      </span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}
