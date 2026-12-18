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
 * real itinerary, three of our own trek photos cross-fade (forest, camp, summit) under a slow zoom,
 * and it lands on a "View dates" card. Every number comes from the Kuari Pass entry in treks.ts.
 *
 * Reduced motion: no pin and no zoom; the finished route, the summit photo and the card show at once.
 * The card and the first caption are visible in the static HTML; only decoration waits for scroll.
 */

const SLUG = "kuari-pass";
const trek = treks.find((t) => t.slug === SLUG);

// Our own photos from this trek: snowy forest trail, the camp, the summit cairn above the range.
const PHOTOS = [
  "/assets/kuari-pass-trek/017bfe93-d6e9-4c29-841d-e55ba276be2b.jpeg",
  "/assets/kuari-pass-trek/43025720-b05f-48e4-91cd-9d6783d428b2.jpeg",
  "/assets/kuari-pass-trek/886a82c1-6760-4244-9124-ac856341552c.jpeg",
];

// The route is drawn in the section's own pixel box (no stretching, so the line stays even and
// the stops stay round): from the bottom left (Joshimath) to the upper right (the pass).

const noSubscribe = () => () => {};
const fmt = (m: number) => Math.round(m).toLocaleString("en-IN");

export default function ClimbHook() {
  if (!trek) return null;
  return <Climb />;
}

function Climb() {
  const t = trek!;
  // The walking days: leave Joshimath (day 1 ends there), camp at Khulara, top out at the pass.
  const start = t.itinerary[0].altitude;
  const camp = t.itinerary[1];
  const summit = t.itinerary[2];
  const lo = start;
  const hi = t.maxAltitude;
  const [box, setBox] = useState({ w: 1000, h: 600 });
  const narrow = box.w < 640;
  const X0 = box.w * (narrow ? 0.1 : 0.06);
  const X1 = box.w * (narrow ? 0.9 : 0.86);
  const Y_LOW = box.h * (narrow ? 0.7 : 0.8);
  const Y_HIGH = box.h * (narrow ? 0.36 : 0.24);
  const yAt = (alt: number) => Y_LOW - ((alt - lo) / (hi - lo)) * (Y_LOW - Y_HIGH);
  const pts = [
    { x: X0, y: yAt(start) },
    { x: X0 + (X1 - X0) * 0.48, y: yAt(camp.altitude) },
    { x: X1, y: yAt(summit.altitude) },
  ];
  const routeD = trail(pts, box.h / 600);
  // Share of the route walked by camp, for the altitude counter and the caption switch.
  const CAMP_AT = 0.5;

  const stages = [
    { kicker: `Day ${camp.day} · ${fmt(start)} m`, title: "Leave Joshimath on foot", body: "Through Garhwali villages, then oak and rhododendron forest." },
    { kicker: `Day ${camp.day} · ${fmt(camp.altitude)} m`, title: "Camp at Khulara meadows", body: `${fmt(camp.altitude - start)} m above where you set out. Tents up, dinner hot.` },
    { kicker: `Day ${summit.day} · ${fmt(summit.altitude)} m`, title: "Stand on Kuari Pass", body: "Nanda Devi, Dronagiri, Trishul and Kamet in one sweep." },
  ];

  const reduce = useReducedMotion() ?? false;
  const mounted = useSyncExternalStore(noSubscribe, () => true, () => false);
  const animate = mounted && !reduce;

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
  const drawn = useTransform(scrollYProgress, [0.06, 0.74], [0, 1], { clamp: true });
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
    const alt = d < CAMP_AT ? start + (camp.altitude - start) * (d / CAMP_AT) : camp.altitude + (summit.altitude - camp.altitude) * ((d - CAMP_AT) / (1 - CAMP_AT));
    if (altRef.current) altRef.current.textContent = fmt(alt);
  };
  useMotionValueEvent(drawn, "change", (d) => {
    if (!animate) return;
    place(d);
    setStage(d < 0.4 ? 0 : d < 0.9 ? 1 : 2);
  });
  useMotionValueEvent(scrollYProgress, "change", (p) => animate && setDone(p > 0.78));
  useLayoutEffect(() => {
    place(animate ? drawn.get() : 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animate, box.w, box.h]);

  const shown = animate ? stage : 2;

  return (
    <div ref={wrapRef} className={cn("relative", animate && "h-[200vh] sm:h-[260vh]")}>
      <section
        ref={boxRef}
        aria-labelledby="climb-heading"
        className={cn(
          "frame relative isolate overflow-clip bg-navy-deep text-white",
          animate ? "sticky top-[var(--gutter)] h-[calc(100svh-2*var(--gutter))] min-h-[560px]" : "h-[min(92svh,820px)] min-h-[560px]"
        )}
      >
        {/* Photos: cross-fade by stage under one slow zoom. */}
        <motion.div className="absolute inset-0 -z-10" style={animate ? { scale: zoom } : undefined}>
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
                "absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-in-out motion-reduce:transition-none",
                i === shown ? "opacity-100" : "opacity-0"
              )}
            />
          ))}
        </motion.div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-deep/90 via-forest-deep/35 to-forest-deep/55" aria-hidden />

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
              <p className="font-nav text-xs font-semibold uppercase tracking-[0.2em] text-lime">The climb</p>
              <h2 id="climb-heading" className="mt-3 text-3xl leading-[1.05] text-white sm:text-5xl">
                {t.days} days. {fmt(summit.altitude - start)} metres up.
              </h2>
              {/* Captions: all in the HTML, the active one shown. */}
              <div className="relative mt-5 min-h-[5.5rem]">
                {stages.map((s, i) => (
                  <div
                    key={s.title}
                    aria-hidden={i !== shown}
                    className={cn(
                      "absolute inset-x-0 top-0 transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none",
                      i === shown ? "opacity-100" : "pointer-events-none translate-y-2 opacity-0"
                    )}
                  >
                    <p className="font-nav text-sm font-medium text-white/70">{s.kicker}</p>
                    <p className="mt-1 font-heading text-xl text-white sm:text-2xl">{s.title}</p>
                    <p className="mt-1 text-sm text-white/75 sm:text-base">{s.body}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-right">
              <p className="font-heading text-5xl leading-none tabular-nums text-white sm:text-7xl lg:text-8xl">
                <span ref={altRef}>{fmt(animate ? start : summit.altitude)}</span>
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
