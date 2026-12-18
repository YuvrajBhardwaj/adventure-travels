"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A row of cards you swipe (touch, trackpad) or page with the arrow buttons, snapping card by card.
 * The list itself is focusable, so arrow keys scroll it too. Children are `<li>` elements; give them
 * a width and `snap-start`. Everything is in the static HTML: the arrows only appear once the row
 * is measured and actually overflows.
 */
export default function CardSlider({
  label,
  children,
  tone = "light",
  className,
  listClassName,
  header,
  resetKey,
  headerClassName,
}: {
  label: string;
  children: ReactNode;
  tone?: "light" | "dark";
  className?: string;
  listClassName?: string;
  /** Shown on the left of the arrow row. */
  header?: ReactNode;
  /** Change it when the cards change (a filter): the row jumps back to the start. */
  resetKey?: string;
  headerClassName?: string;
}) {
  const listRef = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });

  const measure = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setEdge({ start: el.scrollLeft <= 2, end: el.scrollLeft >= max - 2 });
  }, []);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", measure);
      ro.disconnect();
    };
  }, [measure]);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTo({ left: 0 });
    measure();
  }, [resetKey, measure]);

  const page = (dir: 1 | -1) => {
    const el = listRef.current;
    if (!el) return;
    // About one view of cards, minus a card, so the last visible card stays as an anchor.
    const first = el.querySelector("li");
    const step = Math.max(first ? first.getBoundingClientRect().width : 0, el.clientWidth * 0.8);
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * step, behavior: smooth ? "smooth" : "auto" });
  };

  const scrolls = !(edge.start && edge.end);
  const dark = tone === "dark";
  const btn = cn(
    "flex h-10 w-10 items-center justify-center rounded-full border transition-[opacity,background-color] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-30",
    dark
      ? "border-white/15 bg-white/[0.06] text-white hover:bg-white/[0.14] focus-visible:outline-emerald-400"
      : "border-foreground/15 bg-white text-foreground shadow-sm hover:bg-slate-50 focus-visible:outline-primary"
  );

  const prev = (
    <button type="button" aria-label="Previous" onClick={() => page(-1)} disabled={edge.start} className={btn}>
      <Chevron dir="left" />
    </button>
  );
  const next = (
    <button type="button" aria-label="Next" onClick={() => page(1)} disabled={edge.end} className={btn}>
      <Chevron dir="right" />
    </button>
  );

  return (
    <div className={cn("relative", className)}>
      <div className={cn("mb-4 flex min-h-10 items-center justify-between gap-4", headerClassName)}>
        <div className="min-w-0">{header}</div>
        <div className={cn("flex shrink-0 gap-2 transition-opacity duration-150", scrolls ? "opacity-100" : "pointer-events-none opacity-0")}>
          {prev}
          {next}
        </div>
      </div>
      <ul
        ref={listRef}
        aria-label={label}
        tabIndex={0}
        data-lenis-prevent-touch
        className={cn(
          "flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-2 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 [&::-webkit-scrollbar]:hidden",
          dark ? "focus-visible:outline-emerald-400" : "focus-visible:outline-primary",
          listClassName
        )}
      >
        {children}
      </ul>
    </div>
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d={dir === "left" ? "M15 19l-7-7 7-7" : "M9 5l7 7-7 7"} />
    </svg>
  );
}
