"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "@/components/Link";
import { animate, motion, AnimatePresence, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { DURATION, EASE, SPRING } from "@/lib/motion";
import { project, rubberband } from "@/lib/gesture";
import { cn } from "@/lib/utils";
import { photoSrcSet } from "@/components/SmartImage";

export interface WallpaperSlide {
  src: string;
  /** Shown bottom-left, e.g. the trek the photo was taken on. */
  caption?: string;
  href?: string;
}

const SLIDE_MS = 5500;
/** When the next photo starts loading, counted from the current one appearing. */
const WARM_MS = 2500;
/** Ambient photo crossfade (contracts/motion.md allows ~1.2s for slideshows). */
const CROSSFADE_S = 1.2;
/** Round control: a 44px hit area around a 32px glass circle. */
const roundControl =
  "group/ctl h-11 w-11 shrink-0 items-center justify-center rounded-full text-white";
const roundControlFace =
  "flex h-8 w-8 items-center justify-center rounded-full bg-black/35 backdrop-blur-sm transition-colors duration-150 ease-out group-hover/ctl:bg-black/55";

/**
 * Full-bleed photo wallpaper that crossfades through its slides with a slow zoom,
 * like the /courses hero. Children render on top (headline, copy). Autoplay stops
 * while a mouse hovers or focus is inside, when the visitor presses pause, and
 * entirely for reduced-motion visitors, who also get no zoom.
 *
 * Portrait photos would be cropped to a thin strip on a wide screen, so from `sm`
 * up they're shown whole over a blurred copy of themselves.
 */
export default function WallpaperCarousel({
  slides,
  label,
  className = "",
  scrimClassName = "bg-gradient-to-t from-black/75 via-black/30 to-black/40",
  controls = "bottom",
  controlsClassName,
  fallback,
  sizes = "100vw",
  hiddenOnPhones = false,
  children,
}: {
  slides: WallpaperSlide[];
  label: string;
  className?: string;
  scrimClassName?: string;
  /** "bottom": caption + controls along the bottom edge. "top": controls only, top-left, for heroes whose copy sits at the bottom. */
  controls?: "bottom" | "top";
  /** Extra classes for the bottom controls row, e.g. to lift it above a shape drawn over the hero's bottom edge. */
  controlsClassName?: string;
  /** Background shown when there are no slides. */
  fallback?: ReactNode;
  /** How wide the photo is drawn, so phones can pick the 800px copy. A tall hero crops a wide photo: pass more than 100vw. */
  sizes?: string;
  /** The parent hides it below `lg`: load lazily, so phones don't download photos nobody sees. */
  hiddenOnPhones?: boolean;
  children?: ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [holding, setHolding] = useState(false);
  const [tall, setTall] = useState<Record<string, boolean>>({});
  const root = useRef<HTMLElement>(null);
  // Touch swipe: the photo leans the way the finger goes while it moves, growing just enough that
  // its edges never show, then springs back as the next photo fades in.
  const lean = useMotionValue(0);
  const leanX = useTransform(lean, (v) => `${v * 100}%`);
  const leanScale = useTransform(lean, (v) => 1 + 2 * Math.abs(v));
  const n = slides.length;
  const playing = !reduceMotion && !paused && !holding && n > 1;

  const measure = (src: string, img: HTMLImageElement) => {
    if (!img.naturalWidth) return;
    const isTall = img.naturalHeight > img.naturalWidth;
    setTall((t) => (t[src] === isTall ? t : { ...t, [src]: isTall }));
  };

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setIdx((i) => (i + 1) % n), SLIDE_MS);
    return () => clearTimeout(t);
  }, [playing, idx, n]);

  // Warm the next photo so the crossfade never fades into a blank frame (and we know its shape in time).
  useEffect(() => {
    if (n < 2) return;
    // Not straight away: on a slow phone it would compete with the first photo and the text.
    const t = setTimeout(() => {
      if (!root.current?.offsetParent) return; // hidden at this screen size
      const src = slides[(idx + 1) % n].src;
      const img = new Image();
      img.onload = () => measure(src, img);
      img.sizes = sizes;
      img.srcset = photoSrcSet(src) ?? "";
      img.src = src;
    }, WARM_MS);
    return () => clearTimeout(t);
  }, [idx, n, slides, sizes]);

  const MAX_DOTS = 7;
  const go = (step: number) => setIdx((i) => (i + step + n) % n);
  const isSwipe = (e: PointerEvent, info: PanInfo) =>
    e.pointerType === "touch" && n > 1 && Math.abs(info.offset.x) > Math.abs(info.offset.y);
  const onPan = (e: PointerEvent, info: PanInfo) => {
    if (isSwipe(e, info) && !reduceMotion) lean.set(rubberband(info.offset.x / window.innerWidth, 1, 0.16));
  };
  const onPanEnd = (e: PointerEvent, info: PanInfo) => {
    if (e.type !== "pointercancel" && isSwipe(e, info) && Math.abs(info.offset.x + project(info.velocity.x)) > window.innerWidth / 4) {
      go(info.offset.x + project(info.velocity.x) < 0 ? 1 : -1);
    }
    animate(lean, 0, SPRING.sheet);
  };
  const slide = slides[idx % Math.max(n, 1)];
  const isTall = slide && tall[slide.src];

  const controlButtons = (
    <div className="flex shrink-0 items-center">
      <ArrowButton dir="prev" onClick={() => go(-1)} />
      {n > MAX_DOTS ? (
        // Many photos: a "3 / 20" counter instead of a long row of dots (polish pass 2).
        <span className="px-2 font-nav text-xs font-semibold tabular-nums text-white [text-shadow:0_1px_6px_rgba(4,16,12,0.5)]">
          {idx + 1} <span className="text-white/60">/ {n}</span>
        </span>
      ) : (
        <>
      {/* Phones: the dots are only an indicator (they can't be 24px targets side by side in this
            width; the arrows move between photos). From sm up each dot is a button. */}
        <span aria-hidden className="flex items-center gap-1.5 px-1.5 sm:hidden">
          {slides.map((s, i) => (
            <span key={`${i}-${s.src}`} className={cn("block h-1.5 rounded-full", i === idx ? "w-4 bg-white" : "w-1.5 bg-white/45")} />
          ))}
        </span>
        {slides.map((s, i) => (
          <button
            key={`${i}-${s.src}`}
            type="button"
            onClick={() => setIdx(i)}
            aria-label={`Show photo ${i + 1} of ${n}${s.caption ? `: ${s.caption}` : ""}`}
            aria-current={i === idx}
            className="group hidden h-11 min-w-6 items-center justify-center rounded-full px-1 sm:flex"
          >
            {i === idx ? (
              <span className="relative block h-1.5 w-6 overflow-hidden rounded-full bg-white/40">
                {/* Fills over the slide's time on screen, so it reads as "next photo coming" */}
                <motion.span
                  key={`${idx}-${playing}`}
                  className="absolute inset-0 origin-left rounded-full bg-white"
                  initial={{ scaleX: playing ? 0 : 1 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: playing ? SLIDE_MS / 1000 : 0, ease: "linear" }}
                />
              </span>
            ) : (
              <span className="block h-1.5 w-1.5 rounded-full bg-white/45 transition-colors duration-150 ease-out group-hover:bg-white/80" />
            )}
          </button>
        ))}
        </>
      )}
      <ArrowButton dir="next" onClick={() => go(1)} />
      {!reduceMotion && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Play slideshow" : "Pause slideshow"}
          className={`${roundControl} flex`}
        >
          <span className={roundControlFace}>
            {paused ? (
              <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden><path d="M8 5v14l11-7z" /></svg>
            ) : (
              <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden><path d="M6 5h4v14H6zM14 5h4v14h-4z" /></svg>
            )}
          </span>
        </button>
      )}
    </div>
  );

  return (
    <motion.section
      ref={root}
      aria-roledescription={n > 1 ? "carousel" : undefined}
      aria-label={label}
      className={`relative touch-pan-y overflow-hidden bg-navy ${className}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHolding(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHolding(false)}
      onFocus={() => setHolding(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHolding(false);
      }}
      onPan={onPan}
      onPanEnd={onPanEnd}
    >
      {slide ? (
        // initial={false}: the first slide renders at full opacity in the static HTML (no fade-in on
        // first paint); only later slides crossfade in.
        <motion.div className="absolute inset-0" style={{ x: leanX, scale: leanScale }}>
        <AnimatePresence initial={false}>
          <motion.div
            key={idx}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? DURATION.base : CROSSFADE_S, ease: EASE.inOut }}
            className="absolute inset-0"
          >
            {isTall && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoSrcSet(slide.src) ? slide.src.replace(/(\.[a-z]+)$/i, ".800$1") : slide.src} alt="" aria-hidden className="absolute inset-0 hidden h-full w-full scale-110 object-cover opacity-70 blur-2xl sm:block" />
            )}
            <motion.img
              ref={(el: HTMLImageElement | null) => {
                if (el?.complete) measure(slide.src, el);
              }}
              srcSet={photoSrcSet(slide.src)}
              sizes={sizes}
              src={slide.src}
              alt=""
              aria-hidden
              decoding="async"
              loading={hiddenOnPhones ? "lazy" : "eager"}
              fetchPriority={idx === 0 && !hiddenOnPhones ? "high" : "auto"}
              onLoad={(e) => measure(slide.src, e.currentTarget)}
              initial={reduceMotion ? false : { scale: 1.08 }}
              animate={{ scale: 1 }}
              // Ken Burns: an ambient constant-speed zoom, so linear on purpose (contracts/motion.md exception).
              transition={{ duration: SLIDE_MS / 1000 + CROSSFADE_S, ease: "linear" }}
              className={`relative h-full w-full object-cover ${isTall ? "sm:object-contain" : ""}`}
            />
          </motion.div>
        </AnimatePresence>
        </motion.div>
      ) : (
        <div className="absolute inset-0">{fallback}</div>
      )}

      <div className={`absolute inset-0 ${scrimClassName}`} />

      <div className="relative z-10 h-full">{children}</div>

      {n > 1 && controls === "top" && <div className="absolute left-4 top-4 z-20 sm:left-6 sm:top-6">{controlButtons}</div>}

      {n > 1 && controls === "bottom" && (
        <div className={cn("absolute inset-x-0 bottom-0 z-20 mx-auto flex max-w-7xl flex-col gap-1 px-4 pb-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6 sm:pb-5 lg:px-8", controlsClassName)}>
          <div aria-live={playing ? "off" : "polite"} className="min-w-0">
            {slide?.caption &&
              (slide.href ? (
                <Link
                  href={slide.href}
                  className="relative inline-flex max-w-full items-center gap-1.5 rounded-full bg-black/35 px-3 py-1.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors duration-150 ease-out before:absolute before:-inset-y-1.5 before:inset-x-0 hover:bg-black/55"
                >
                  <PinIcon />
                  <span className="truncate">{slide.caption}</span>
                  <span aria-hidden>→</span>
                </Link>
              ) : (
                <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-black/35 px-3 py-1.5 text-sm font-semibold text-white backdrop-blur-sm">
                  <PinIcon />
                  <span className="truncate">{slide.caption}</span>
                </span>
              ))}
          </div>
          {controlButtons}
        </div>
      )}
    </motion.section>
  );
}

function PinIcon() {
  return (
    <svg className="h-4 w-4 shrink-0 text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function ArrowButton({ dir, onClick }: { dir: "prev" | "next"; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir === "prev" ? "Previous photo" : "Next photo"}
      className={`${roundControl} hidden sm:flex`}
    >
      <span className={roundControlFace}>
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" d={dir === "prev" ? "M15.75 19.5L8.25 12l7.5-7.5" : "M8.25 4.5l7.5 7.5-7.5 7.5"} />
        </svg>
      </span>
    </button>
  );
}
