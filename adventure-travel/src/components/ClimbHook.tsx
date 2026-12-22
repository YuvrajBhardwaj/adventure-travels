"use client";

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "@/components/Link";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { treks } from "@/data/treks";
import Price from "@/components/Price";
import { buttonVariants } from "@/components/ui/button";
import { photoSrcSet } from "@/components/SmartImage";
import { cn } from "@/lib/utils";

/**
 * "The climb": one pinned, scroll-driven moment right after the home hero (owner request, Dec 2026).
 * As you scroll, a glowing route draws up from Joshimath to Kuari Pass, the altitude counts up the
 * real itinerary day by day (up to the pass and back down), one of our own photos per day cross-fades under a slow zoom,
 * and it lands on a "View dates" card. Every number comes from the Kuari Pass entry in treks.ts.
 *
 * Reduced motion: the same scroll-driven story (you control it, nothing moves on its own), without
 * the zoom and with instant photo and caption changes. Before hydration the finished state shows.
 * The card and the first caption are visible in the static HTML; only decoration waits for scroll.
 */

const SLUG = "kuari-pass";
const trek = treks.find((t) => t.slug === SLUG);

// One of our own photos from this trek per itinerary day: the team, the forest trail, the summit
// cairn, the snowy meadows on the way down, the green trail out.
const PHOTOS = [
  "/assets/kuari-pass-trek/8a7f3f68-76f9-4945-98cc-8734fc98063c.jpeg",
  "/assets/kuari-pass-trek/017bfe93-d6e9-4c29-841d-e55ba276be2b.jpeg",
  "/assets/kuari-pass-trek/886a82c1-6760-4244-9124-ac856341552c.jpeg",
  "/assets/kuari-pass-trek/564c4289-af50-4c8b-be21-3e209be853cc.jpeg",
  "/assets/kuari-pass-trek/f7d8168c-15e8-4766-946e-74358e954af2.jpeg",
];

// The route is drawn in the section's own pixel box (no stretching, so the line stays even and
// the stops stay round), one stop per day, its height set by that day's altitude.

const noSubscribe = () => () => {};
const fmt = (m: number) => Math.round(m).toLocaleString("en-IN");

export default function ClimbHook() {
  if (!trek) return null;
  return <Climb />;
}

function Climb() {
  const t = trek!;
  // Every day of the real itinerary (treks.ts): title, altitude, hours, first line of the plan.
  const days = t.itinerary;
  const last = days.length - 1;
  const summitIdx = days.reduce((m, d, i) => (d.altitude > days[m].altitude ? i : m), 0);
  const lo = Math.min(...days.map((d) => d.altitude));
  const hi = Math.max(...days.map((d) => d.altitude));
  const [box, setBox] = useState({ w: 1000, h: 600 });
  const narrow = box.w < 640;
  const X0 = box.w * (narrow ? 0.1 : 0.06);
  const X1 = box.w * (narrow ? 0.9 : 0.9);
  const Y_LOW = box.h * (narrow ? 0.74 : 0.82);
  const Y_HIGH = box.h * (narrow ? 0.38 : 0.26);
  const yAt = (alt: number) => Y_LOW - ((alt - lo) / (hi - lo)) * (Y_LOW - Y_HIGH);
  const pts = days.map((d, i) => ({ x: X0 + ((X1 - X0) * i) / last, y: yAt(d.altitude) }));
  const routeD = trail(pts, box.h / 600);

  const firstLine = (text: string) => (text.match(/^.*?[.!?](\s|$)/)?.[0] ?? text).trim();
  const stages = days.map((d) => ({
    kicker: `Day ${d.day} · ${fmt(d.altitude)} m${d.hours ? ` · ${d.hours} hrs` : ""}`,
    title: d.title.replace(/\s*\(.*\)\s*$/, ""),
    body: firstLine(d.description),
  }));

  const reduce = useReducedMotion() ?? false;
  const mounted = useSyncExternalStore(noSubscribe, () => true, () => false);
  // Scroll-driven once hydrated, for everyone: with reduced motion the visitor still drives every
  // change by scrolling; only the zoom and the cross-fades are dropped (see `reduce` below).
  const animate = mounted;

  const wrapRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const tipRef = useRef<SVGCircleElement>(null);
  const altRef = useRef<HTMLSpanElement>(null);
  const [stage, setStage] = useState(0);
  const [done, setDone] = useState(false);

  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBox({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: wrapRef, offset: ["start start", "end end"] });
  const drawn = useTransform(scrollYProgress, [0.04, 0.8], [0, 1], { clamp: true });
  const zoom = useTransform(scrollYProgress, [0, 1], [1.04, 1.22]);
  const hintOpacity = useTransform(scrollYProgress, [0, 0.08], [1, 0]);

  // Tip, counter and caption follow the drawn share; written straight to the DOM (no re-render per frame).
  const place = (d: number) => {
    const path = pathRef.current;
    if (path && tipRef.current) {
      const p = path.getPointAtLength(path.getTotalLength() * d);
      tipRef.current.setAttribute("cx", String(p.x));
      tipRef.current.setAttribute("cy", String(p.y));
    }
    const seg = Math.min(last - 1, Math.floor(d * last));
    const local = d * last - seg;
    const alt = days[seg].altitude + (days[seg + 1].altitude - days[seg].altitude) * local;
    if (altRef.current) altRef.current.textContent = fmt(alt);
  };
  useMotionValueEvent(drawn, "change", (d) => {
    if (!animate) return;
    place(d);
    // The nearest day to the walker: each day holds for an even share of the pin.
    setStage(Math.round(d * last));
  });
  useMotionValueEvent(scrollYProgress, "change", (p) => animate && setDone(p > 0.84));
  useLayoutEffect(() => {
    place(animate ? drawn.get() : summitIdx / last);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animate, box.w, box.h]);

  // Before hydration (and so in the static HTML) the summit day shows.
  const shown = animate ? stage : summitIdx;

  return (
    <div ref={wrapRef} className={cn("relative", animate && "h-[240vh] sm:h-[360vh]")}>
      <section
        ref={boxRef}
        aria-labelledby="climb-heading"
        className={cn(
          "frame relative isolate overflow-clip bg-navy-deep text-white",
          animate ? "sticky top-[var(--gutter)] h-[calc(100svh-2*var(--gutter))] min-h-[560px]" : "h-[min(92svh,820px)] min-h-[560px]"
        )}
      >
        {/* Photos: cross-fade by stage under one slow zoom. */}
        <motion.div className="absolute inset-0 -z-10" style={animate && !reduce ? { scale: zoom } : undefined}>
          {PHOTOS.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={src}
              src={src}
              srcSet={photoSrcSet(src)}
              sizes="100vw"
              alt=""
              loading="lazy"
              decoding="async"
              className={cn(
                "absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-in-out motion-reduce:duration-150",
                i === shown ? "opacity-100" : "opacity-0"
              )}
            />
          ))}
        </motion.div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-deep/90 via-forest-deep/35 to-forest-deep/55" aria-hidden />
        {/* Polish pass 2: the day copy sits top-left over bright snow and the route line, so a
            soft eased shade from that corner keeps it readable (5:1+ on the brightest photo). */}
        <div
          className="absolute inset-0 -z-10 [background:radial-gradient(120%_70%_at_0%_0%,rgb(7_28_21/0.78)_0%,rgb(7_28_21/0.55)_35%,rgb(7_28_21/0.18)_65%,transparent_85%)]"
          aria-hidden
        />

        {/* The route, its stops and the walker. */}
        <svg viewBox={`0 0 ${box.w} ${box.h}`} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          <path d={routeD} fill="none" stroke="rgb(255 255 255 / 0.28)" strokeWidth={2} strokeDasharray="2 9" strokeLinecap="round" />
          <motion.path
            ref={pathRef}
            d={routeD}
            fill="none"
            className="stroke-lime"
            strokeWidth={narrow ? 3 : 4}
            strokeLinecap="round"
            style={{ pathLength: animate ? drawn : 1, filter: "drop-shadow(0 0 6px rgb(203 232 139 / 0.85))" }}
          />
          {pts.map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={6}
              className={cn("transition-colors duration-300", shown >= i ? "fill-lime" : "fill-white/50")}
              stroke={shown >= i ? "rgb(203 232 139 / 0.3)" : "rgb(255 255 255 / 0.15)"}
              strokeWidth={8}
            />
          ))}
          {animate && <circle ref={tipRef} cx={pts[0].x} cy={pts[0].y} r={9} className="fill-lime" style={{ filter: "drop-shadow(0 0 10px rgb(203 232 139))" }} />}
        </svg>

        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-between px-4 pb-24 pt-24 sm:px-6 sm:pb-8 sm:pt-28 lg:px-8">
          <div className="flex items-start justify-between gap-6">
            <div className="max-w-md">
              <p className="font-nav text-xs font-semibold uppercase tracking-[0.18em] text-lime">The climb</p>
              <h2 id="climb-heading" className="mt-3 text-3xl leading-[1.05] text-white sm:text-5xl">
                {t.days} days. Up to {fmt(t.maxAltitude)} m.
              </h2>
              {/* Captions: all in the HTML, the active one shown. */}
              <div className="relative mt-5 min-h-[5.5rem]">
                {stages.map((s, i) => (
                  <div
                    key={s.title}
                    aria-hidden={i !== shown}
                    className={cn(
                      "absolute inset-x-0 top-0 transition-[opacity,transform] duration-500 ease-out motion-reduce:translate-y-0 motion-reduce:duration-150",
                      i === shown ? "opacity-100" : "pointer-events-none translate-y-2 opacity-0"
                    )}
                  >
                    <p className="font-nav text-sm font-medium text-white/70">{s.kicker}</p>
                    <p className="mt-1 font-heading text-xl text-white sm:text-2xl">{s.title}</p>
                    <p className="mt-1 text-sm text-white/85 [text-shadow:0_1px_10px_rgb(7_28_21/0.6)] sm:text-base">{s.body}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-right">
              <p className="font-heading text-5xl leading-none tabular-nums text-white sm:text-7xl lg:text-8xl">
                <span ref={altRef}>{fmt(animate ? days[0].altitude : days[summitIdx].altitude)}</span>
                <span className="ml-1 font-nav text-base text-white/70 sm:text-xl">m</span>
              </p>
              <p className="mt-2 font-nav text-xs font-medium uppercase tracking-[0.16em] text-white/60">Altitude</p>
            </div>
          </div>

          <div className="flex items-end justify-between gap-4">
            {animate && (
              <motion.p style={{ opacity: hintOpacity }} className="hidden font-nav text-xs uppercase tracking-[0.2em] text-white/60 sm:block" aria-hidden>
                Scroll to climb
              </motion.p>
            )}
            <div
              className={cn(
                "glass-forest ml-auto w-full max-w-sm rounded-2xl p-4 transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none sm:p-5",
                animate && !done && "pointer-events-none translate-y-6 opacity-0"
              )}
            >
              <p className="font-nav text-xs font-semibold uppercase tracking-[0.16em] text-lime">Your turn</p>
              <p className="mt-1 font-heading text-2xl text-white">{t.name}</p>
              <p className="mt-1 text-sm text-white/75">
                {t.days} days · up to {fmt(t.maxAltitude)} m · from <Price inr={t.price} /> per person
              </p>
              <div className="mt-4 flex gap-2">
                <Link href={`/treks/${t.slug}`} className={cn(buttonVariants({ variant: "lime" }), "flex-1")}>
                  View dates
                </Link>
                <Link href="/treks" className={cn(buttonVariants({ variant: "outline" }), "border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white")}>
                  All treks
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/** A trail through the stops: gentle S-curves with small switchbacks, like a path on a slope. */
function trail(pts: { x: number; y: number }[], k = 1): string {
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    // two switchbacks per leg
    const m1 = { x: a.x + dx * 0.33, y: a.y + dy * 0.28 - 22 * k };
    const m2 = { x: a.x + dx * 0.66, y: a.y + dy * 0.72 + 18 * k };
    d += ` C${a.x + dx * 0.15},${a.y} ${m1.x - dx * 0.1},${m1.y + 10 * k} ${m1.x},${m1.y}`;
    d += ` S${m2.x - dx * 0.12},${m2.y - 14 * k} ${m2.x},${m2.y}`;
    d += ` S${b.x - dx * 0.12},${b.y + 6 * k} ${b.x},${b.y}`;
  }
  return d;
}
