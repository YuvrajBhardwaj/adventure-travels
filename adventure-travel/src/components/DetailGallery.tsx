"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import SmartImage from "@/components/SmartImage";
import SwipePager, { type SwipePagerHandle } from "@/components/SwipePager";
import { cn } from "@/lib/utils";

export type GalleryPhoto = { src: string; alt: string; caption?: string };

/**
 * Photo gallery for trek and course pages (master prompt 14 and motion rule 9).
 *
 * - **Direction:** the next photo slides in from the right, the previous one from the left, so
 *   moving through the set feels like moving along it. Reduced motion: the photo swaps.
 * - **Input:** arrow buttons; ← / → keys when the gallery has focus; swipe or drag sideways
 *   (`SwipePager`: follows the finger, a short flick is enough, can be caught mid-move);
 *   a thumbnail strip to jump.
 * - **Static HTML:** the first photo and every thumbnail (with alt text) are in the page.
 *
 * Built as its own component so the trek and course pages can swap it in; it reads nothing but
 * the photos it is given.
 */
export default function DetailGallery({
  photos,
  label = "Photos",
  className,
}: {
  photos: GalleryPhoto[];
  label?: string;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();
  const thumbs = useRef<HTMLDivElement>(null);
  const pager = useRef<SwipePagerHandle>(null);
  const n = photos.length;
  const go = (step: 1 | -1) => pager.current?.step(step);

  // Keep the current thumbnail in view inside its own strip (never scrolls the page).
  useEffect(() => {
    const strip = thumbs.current;
    const el = strip?.children[index] as HTMLElement | undefined;
    if (!strip || !el) return;
    const left = el.offsetLeft - strip.clientWidth / 2 + el.clientWidth / 2;
    strip.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
  }, [index, reduce]);

  if (n === 0) return null;
  const photo = photos[index];

  return (
    <section aria-label={label} aria-roledescription="carousel" className={cn("w-full", className)}>
      <div
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            go(1);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            go(-1);
          }
        }}
        className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-navy-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss focus-visible:ring-offset-2 sm:aspect-[16/10]"
      >
        <SwipePager
          ref={pager}
          count={n}
          onIndexChange={setIndex}
          className={n > 1 ? "cursor-grab active:cursor-grabbing" : undefined}
          renderSlide={(i, active) => (
            <SmartImage
              src={photos[i].src}
              alt={active ? photos[i].alt : ""}
              draggable={false}
              sizes="(min-width: 1024px) 66vw, 100vw"
              loading={active && i === 0 ? "eager" : "lazy"}
              className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
            />
          )}
        />

        {/* Caption and counter on a bottom scrim; arrows on the sides. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-24 bg-gradient-to-t from-black/55 to-transparent" />
        <p className="pointer-events-none absolute bottom-3 left-4 right-24 z-[2] truncate text-sm text-white/90">{photo.caption}</p>
        <p className="pointer-events-none absolute bottom-3 right-4 z-[2] rounded-full bg-black/35 px-2.5 py-0.5 text-xs font-medium tabular-nums text-white" aria-live="polite">
          {index + 1} / {n}
        </p>
        {n > 1 && (
          <>
            <GalleryArrow dir="prev" onClick={() => go(-1)} />
            <GalleryArrow dir="next" onClick={() => go(1)} />
          </>
        )}
      </div>

      {n > 1 && (
        <div
          ref={thumbs}
          className="-mx-1 mt-2 flex gap-2 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label={`${label}: choose a photo`}
        >
          {photos.map((p, i) => (
            <button
              key={`${i}-${p.src}`}
              type="button"
              onClick={() => pager.current?.jump(i)}
              aria-label={`Show photo ${i + 1} of ${n}`}
              aria-current={i === index}
              className={cn(
                "relative h-14 w-20 shrink-0 overflow-hidden rounded-xl ring-2 ring-offset-2 ring-offset-background press focus-visible:outline-none focus-visible:ring-moss sm:h-16 sm:w-24",
                i === index ? "ring-forest" : "opacity-70 ring-transparent hover:opacity-100"
              )}
            >
              <SmartImage src={p.src} alt={p.alt} sizes="96px" className="absolute inset-0 h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function GalleryArrow({ dir, onClick }: { dir: "prev" | "next"; onClick: () => void }) {
  const Icon = dir === "prev" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir === "prev" ? "Previous photo" : "Next photo"}
      className={cn(
        "glass-forest absolute top-1/2 z-[2] flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime",
        dir === "prev" ? "left-3" : "right-3"
      )}
    >
      <Icon className="h-5 w-5" aria-hidden />
    </button>
  );
}
