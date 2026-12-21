"use client";

import { useState, useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { useCurrency } from "@/contexts/CurrencyContext";
import NationalityField from "@/components/NationalityField";
import Link from "@/components/Link";
import { PrivacyNotice } from "@/components/PrivacyNotice";
import { motion, useAnimate, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { coursePhotos, type Course, type CourseInclusion } from "@/data/courses";
import EnquireTab from "@/components/EnquireTab";
import WallpaperCarousel from "@/components/WallpaperCarousel";
import DetailGallery from "@/components/DetailGallery";
import { track } from "@/lib/analytics";
import { videoPoster } from "@/lib/videoPoster";
import ShareButton from "@/components/ShareButton";
import SmartImage from "@/components/SmartImage";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import Price, { PriceNote } from "@/components/Price";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import WhatsAppFallback from "@/components/WhatsAppFallback";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { SPRING, transition } from "@/lib/motion";
import { cn } from "@/lib/utils";
import Snowfall from "@/components/Snowfall";
import { SECTION_TAB, SECTION_TABS_BAR, SECTION_TABS_SCROLL } from "@/components/ui/section-tabs";
import { BrandIcon } from "@/components/BrandIcon";
import StartDatePicker from "@/components/StartDatePicker";
import ItineraryTerms from "@/components/ItineraryTerms";
import { COURSE_REFUND_NOTE, COURSE_REFUND_TIERS, PAYMENT_TERMS, REGISTRATION_NOTE, SKI_TERMS } from "@/data/cancellationPolicy";
import { courseStartDates } from "@/lib/courseSeason";

type Tab = "overview" | "dates" | "itinerary" | "gallery" | "included" | "tnc" | "book";

const TAB_LIST: { key: Tab; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "dates", label: "Dates" },
  { key: "itinerary", label: "Itinerary" },
  { key: "gallery", label: "Photo Gallery" },
  { key: "included", label: "What's Included" },
  { key: "tnc", label: "T&C" },
  { key: "book", label: "Book Now" },
];

const INC_ICONS: Record<string, string> = {
  structor: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  equipment: "M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z",
  lift: "M13 10V3L4 14h7v7l9-11h-7z",
  bed: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
  food: "M21 15.546c-.523 0-1.046.151-1.5.454a2.704 2.704 0 01-3 0 2.704 2.704 0 00-3 0 2.704 2.704 0 01-3 0 2.704 2.704 0 00-3 0 2.704 2.704 0 01-3 0A1.5 1.5 0 003 15.546M12 2v4m0 0a2 2 0 100 4 2 2 0 000-4z",
  certificate: "M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z",
  firstaid: "M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z",
  photos: "M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z",
  heater: "M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657zM9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z",
  support: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
  info: "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  pack: "M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
  pin: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z",
};

function IncIcon({ icon, className }: { icon: string; className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={INC_ICONS[icon] || INC_ICONS.structor} />
    </svg>
  );
}

/**
 * What's Included cards. A card with `details` is a button that opens a popup (kit Dialog,
 * like the trek page's "Know more" tiles); the popup stays mounted after closing so it animates out.
 */
function InclusionCards({ items }: { items: CourseInclusion[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const active = openIdx === null ? null : items[openIdx];
  const card = "flex w-full items-start gap-4 rounded-2xl bg-white p-5 text-left shadow-sm ring-1 ring-slate-100";
  const body = (item: CourseInclusion, clickable: boolean) => (
    <>
      <div
        className={cn(
          "flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-100 to-sky-50 ring-1 ring-sky-100",
          clickable && "transition-transform duration-200 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        )}
      >
        <IncIcon icon={item.icon} className="h-5 w-5 text-sky-600" />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold text-slate-900">{item.label}</h3>
        <p className="text-sm text-slate-600">{item.description}</p>
        {clickable && (
          <span className="mt-1 block text-xs font-semibold text-sky-700 transition-opacity duration-150 ease-out pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:group-focus-visible:opacity-100">
            Know more
          </span>
        )}
      </div>
    </>
  );

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {items.map((item, i) =>
          item.details ? (
            <button
              key={i}
              type="button"
              onClick={() => {
                setOpenIdx(i);
                setOpen(true);
              }}
              className={cn(
                card,
                "group transition-[box-shadow,transform] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg hover:shadow-sky-900/10 hover:ring-sky-200 active:translate-y-0 active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
              )}
            >
              {body(item, true)}
            </button>
          ) : (
            <div key={i} className={card}>
              {body(item, false)}
            </div>
          )
        )}
      </div>
      {active && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent size="lg" placement="bottom" tone="light" hideClose className="max-w-lg">
            <DialogTitle className="sr-only">{`${active.label} details`}</DialogTitle>
            <div className="px-6 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-8">
              <DialogClose
                aria-label="Close popup"
                className="absolute right-3 top-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 transition-colors duration-150 ease-out hover:bg-slate-100 hover:text-slate-900"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M18 6L6 18M6 6l12 12" />
                </svg>
              </DialogClose>
              <div className="mb-4 flex items-center gap-3 pr-10">
                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-100 to-sky-50 ring-1 ring-sky-100">
                  <IncIcon icon={active.icon} className="h-5 w-5 text-sky-600" />
                </div>
                <h3 className="font-heading text-xl font-bold text-slate-900">{active.label}</h3>
              </div>
              {Array.isArray(active.details) ? (
                <ul className="space-y-2.5">
                  {active.details.map((d) => (
                    <li key={d} className="flex gap-2.5 leading-relaxed text-slate-700">
                      <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-sky-500" aria-hidden />
                      {d}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="leading-relaxed text-slate-700">{active.details}</p>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}

// Course-type tag tones, in the brand palette.
const TYPE_TONES: Record<string, "sky" | "slate" | "amber"> = {
  Skiing: "sky",
  Snowboarding: "slate",
  Backcountry: "amber",
};

const WA_BASE = "https://wa.me/917817912062?text=";

/** Phone: a 10-digit Indian mobile (optionally with 0, 91 or +91), or any +country number of 8-15 digits. Spaces, dashes and brackets are ignored. */
function isValidPhone(raw: string): boolean {
  const v = raw.trim().replace(/[\s\-()]/g, "");
  return /^(?:\+?91|0)?[6-9]\d{9}$/.test(v) || /^\+\d{8,15}$/.test(v);
}

/** Today as YYYY-MM-DD in the visitor's time zone. Empty on the server, so the static HTML and hydration agree. */
function localToday(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const subscribeNever = () => () => {};

const STAY_LABELS: Record<"base" | "full", string> = {
  base: "Without lodging & food",
  full: "With lodging & meals",
};

/* Per-combo bullet points for the package cards ("what changes" between the 4 options). */
function pkgBullets(tier: { id: string }, stay: "base" | "full", nights: string): string[] {
  if (stay === "full") {
    return [
      `${nights} Auli stay included`,
      "All meals included (breakfast, lunch & dinner)",
      tier.id === "premium" ? "Video analysis, seminars & final assessment" : "3–4 hrs practical coaching daily",
      "Certificate + graduation ceremony",
    ];
  }
  return tier.id === "premium"
    ? [
        "Training only, no stay or meals",
        "4–5 hrs daily + HD video movement analysis",
        "Snow-science seminars, final assessment & après-ski",
        "Certificate + graduation ceremony",
      ]
    : [
        "Training only, no stay or meals",
        "3–4 hrs practical coaching daily",
        "Gliding, snow-plough turns & ski-lift basics",
        "Certificate + graduation ceremony",
      ];
}

/* ─── Start dates: any day of the course season, like the treks (see src/lib/courseSeason.ts) ─── */
function courseDays(duration: string): number {
  const m = duration.match(/\d+/);
  return m ? parseInt(m[0], 10) : 7;
}


/** The skills a guest gains, day by day: a track across on wider screens, down the side on phones. */
function SkillTrack({ items, duration }: { items: NonNullable<Course["milestones"]>; duration: string }) {
  return (
    <section aria-labelledby="course-skills-h" className="mb-12">
      <h2 id="course-skills-h" className={cn(PANEL_H2, "mb-2")}>What you&apos;ll be able to do</h2>
      <p className="mb-7 max-w-prose text-slate-600">The skills the {duration.toLowerCase()} plan builds, day by day.</p>
      <ol className="grid gap-6 sm:grid-cols-4 sm:gap-5">
        {items.map((m, i) => {
          const last = i === items.length - 1;
          return (
            <li
              key={m.day}
              className={cn(
                "relative flex gap-4 sm:flex-col sm:gap-3",
                // Connector to the next stop: down on phones, across on wider screens.
                !last &&
                  "after:absolute after:left-5 after:top-11 after:-bottom-5 after:w-px after:bg-sky-200 sm:after:left-12 sm:after:top-5 sm:after:-right-4 sm:after:bottom-auto sm:after:h-px sm:after:w-auto"
              )}
            >
              <span
                className={cn(
                  "flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full font-nav text-sm font-bold tabular-nums",
                  last ? "bg-sky-600 text-white shadow-md shadow-sky-900/20" : "bg-white text-sky-700 shadow-sm shadow-slate-900/10 ring-1 ring-sky-100"
                )}
              >
                <span className="sr-only">Day </span>
                {m.day}
              </span>
              <p className={cn("pt-2 text-[0.95rem] leading-snug sm:pt-0", last ? "font-semibold text-slate-900" : "text-slate-700")}>{m.skill}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

interface Props {
  course: Course;
}

/** Headings inside the tab panels (they sit in a card, one step below a page-section h2). */
const PANEL_H2 = "font-heading text-2xl font-bold tracking-[-0.02em] text-slate-900";
const PANEL_H3 = "font-heading text-xl font-semibold text-slate-900";

/**
 * One tab's panel. All panels stay mounted (their text is in the static HTML for crawlers,
 * and the booking form survives tab switches); inactive ones are `hidden`, so their lazy
 * images don't load until shown. The fade-in runs only when a panel is switched to after
 * load, never on first paint, and not at all with reduced motion.
 */
function CourseTabPanel({ index, active, reduceMotion, children }: { index: number; active: boolean; reduceMotion: boolean; children: ReactNode }) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const wasActive = useRef(active);

  useEffect(() => {
    if (active && !wasActive.current && !reduceMotion && scope.current) {
      animate(scope.current, { opacity: [0, 1], y: [10, 0] }, transition("base"));
    }
    wasActive.current = active;
  }, [active, reduceMotion, animate, scope]);

  return (
    <div
      ref={scope}
      id={`course-tabpanel-${index}`}
      role="tabpanel"
      aria-labelledby={`course-tab-${index}`}
      tabIndex={0}
      hidden={!active}
      className="rounded-2xl"
    >
      {children}
    </div>
  );
}

export default function CourseDetailClient({ course }: Props) {
  const { nationality } = useCurrency();
  const shouldReduceMotion = useReducedMotion();
  const [tab, setTab] = useState<Tab>("overview");
  const [bookingForm, setBookingForm] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    groupSize: "1",
    message: "",
  });
  const [bookErrors, setBookErrors] = useState<Record<string, string>>({});
  const clearBookError = (key: string) => setBookErrors((prev) => (prev[key] ? { ...prev, [key]: "" } : prev));
  const today = useSyncExternalStore(subscribeNever, localToday, () => "");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [bookError, setBookError] = useState("");
  // The booking service couldn't be reached or isn't set up: nothing was saved, so offer WhatsApp instead of "try again".
  const [bookUnavailable, setBookUnavailable] = useState(false);
  // Set once the server has stored the booking — enables "Pay online" and the account hint.
  const [saved, setSaved] = useState<{ id: string; amount: number | null; signedIn: boolean } | null>(null);
  const [lightbox, setLightbox] = useState<number | null>(null);
  // The index survives closing, so the photo stays on screen while the Dialog animates out.
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const swipeX = useRef<number | null>(null);

  // Scroll-linked parallax — hero copy lifts and fades as the footage recedes
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroContentY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const heroContentOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);


  // Multi-tier pricing (skiing course sells Basic/Premium × without/with stay)
  const tiers = course.tiers ?? [];
  const [tierId, setTierId] = useState(tiers[0]?.id ?? "");
  const [stay, setStay] = useState<"base" | "full">("base");
  const selectedTier = tiers.find((t) => t.id === tierId) ?? tiers[0];
  const total = selectedTier ? (stay === "full" ? selectedTier.priceFull : selectedTier.priceBase) : course.price;
  const packages = tiers.flatMap((t) => (["base", "full"] as const).map((s) => ({ tier: t, stay: s })));
  // "13 nights", read from the course's own Accommodation line so the cards can't disagree with it.
  const nights = course.inclusions?.find((i) => i.icon === "bed")?.description.match(/\d+ nights/)?.[0] ?? "Auli stay";

  const typeTone = TYPE_TONES[course.type] ?? "sky";
  const days = courseDays(course.duration);
  const images = course.gallery || [course.image];
  const galleryPhotos = images.filter((src) => !/\.(mp4|mov)$/i.test(src)).map((src, i) => ({ src, alt: `${course.name}, photo ${i + 1}` }));
  // Hero slideshow: the cover first, then the gallery photos (videos are left to the gallery tab).
  const heroSlides = [...new Set([course.image, ...images].filter((src) => !/\.(mp4|mov|webm)$/i.test(src)))].map((src) => ({ src }));

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  // Switch tab and center it in the strip. Panel scrolling happens in a
  // useEffect once the newly shown panel has rendered.
  const goToTab = (key: Tab) => {
    setTab(key);
    const idx = TAB_LIST.findIndex((t) => t.key === key);
    tabRefs.current[idx]?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  };

  // The "Cancellation policy & T&C" links: open the T&C tab and land on it, even when it's already open.
  const openTerms = () => {
    goToTab("tnc");
    document.getElementById("course-tabpanels")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  // A copied or refreshed #tnc (or any tab) link opens the right tab on load.
  useEffect(() => {
    const key = window.location.hash.replace("#", "") as Tab;
    if (!TAB_LIST.some((t) => t.key === key)) return;
    // In a timeout callback, not the effect body: sync setState in effects causes cascading renders.
    const id = setTimeout(() => setTab(key), 0);
    return () => clearTimeout(id);
  }, []);

  // Jump just below the sticky bars once the new panel has actually rendered.
  // Skipped on first mount so the page doesn't auto-scroll on load. Uses an
  // instant scrollIntoView (the panel carries scroll-mt-36) retried over several
  // frames so it lands correctly even while the enter animation is settling on
  // touch devices — smooth/JS-timed scrolling is flaky there.
  const firstTabRef = useRef(true);
  useEffect(() => {
    if (firstTabRef.current) {
      firstTabRef.current = false;
      return;
    }
    let raf = 0;
    const tries = 8;
    let i = 0;
    const scrollToPanel = () => {
      document.getElementById("course-tabpanels")?.scrollIntoView({ behavior: "auto", block: "start" });
      if (++i < tries) raf = requestAnimationFrame(scrollToPanel);
    };
    const t = window.setTimeout(() => {
      scrollToPanel();
    }, 220);
    const raf2 = window.requestAnimationFrame(() => {
      scrollToPanel();
    });
    return () => {
      window.clearTimeout(t);
      window.cancelAnimationFrame(raf);
      window.cancelAnimationFrame(raf2);
    };
  }, [tab]);

  // Book a specific batch → prefill the date and jump to the booking form.
  const registerForBatch = (iso: string) => {
    setBookingForm((f) => ({ ...f, date: iso }));
    goToTab("book");
  };

  const onTabKeyDown = (e: React.KeyboardEvent, index: number) => {
    const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    let next = index;
    if (e.key === "ArrowRight") next = (index + 1) % TAB_LIST.length;
    else if (e.key === "ArrowLeft") next = (index - 1 + TAB_LIST.length) % TAB_LIST.length;
    else if (e.key === "Home") next = 0;
    else next = TAB_LIST.length - 1;
    const key = TAB_LIST[next].key;
    setTab(key);
    tabRefs.current[next]?.focus();
    tabRefs.current[next]?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  };

  // Lightbox paging: arrow keys and horizontal swipes. Escape, focus trap and scroll lock come from the Dialog.
  const stepLightbox = (dir: 1 | -1) =>
    setLightbox((i) => (i === null ? i : (i + dir + images.length) % images.length));

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setLightbox((i) => (i === null ? i : (i + 1) % images.length));
      else if (e.key === "ArrowLeft") setLightbox((i) => (i === null ? i : (i - 1 + images.length) % images.length));
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [lightboxOpen, images.length]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    // Read before any await: React clears e.currentTarget once the handler yields.
    const website = ((e.currentTarget as HTMLFormElement).elements.namedItem("website") as HTMLInputElement | null)?.value ?? "";
    setBookError("");
    setBookUnavailable(false);
    const invalid: Record<string, string> = {};
    if (!bookingForm.name.trim()) invalid.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(bookingForm.email.trim())) invalid.email = "Enter a valid email address.";
    if (!isValidPhone(bookingForm.phone)) invalid.phone = "Enter a valid phone number (10 digits, or with +country code).";
    if (!bookingForm.date) invalid.date = "Pick a date in the future.";
    else if (bookingForm.date < localToday()) invalid.date = "Pick a date in the future.";
    setBookErrors(invalid);
    if (Object.keys(invalid).length > 0) {
      document.getElementById(`cb-${Object.keys(invalid)[0]}`)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      // Attach the login (if any) so the booking lands in the user's account.
      const supabase = createClient();
      const token = supabase ? (await supabase.auth.getSession()).data.session?.access_token : undefined;
      // The server prices the package and stores the booking (specs/001-persistent-backend, FR-011/016).
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
        body: JSON.stringify({
          type: "course",
          slug: course.slug,
          tierId: selectedTier?.id,
          stay: selectedTier ? stay : undefined,
          date: bookingForm.date,
          groupSize: Number(bookingForm.groupSize),
          nationality,
          contact: {
            name: bookingForm.name.trim(),
            email: bookingForm.email.trim(),
            phone: bookingForm.phone.trim(),
          },
          message: bookingForm.message.trim(),
          website,
        }),
      });
      const result = await response.json().catch(() => null);
      // Not found, a server error (5xx) or a non-JSON reply means the booking service isn't reachable: nothing was saved
      // and retrying can't help, so show the WhatsApp fallback (FR-061). Other errors carry a message
      // the visitor can act on (bad date, group size, ...).
      if (response.status === 404 || response.status >= 500 || result === null) {
        setBookUnavailable(true);
        return;
      }
      if (!response.ok) throw new Error(result?.error || "We couldn't send your booking request. Please try again.");
      setSaved(result?.bookingId ? { id: result.bookingId, amount: result.amount ?? null, signedIn: Boolean(token) } : null);
      track("booking_request", { item_id: course.slug, item_name: course.name, item_category: "course" });
      setSent(true);
    } catch (err) {
      // fetch() itself failed (offline, blocked): same as unreachable.
      if (err instanceof TypeError) setBookUnavailable(true);
      else setBookError(err instanceof Error ? err.message : "We couldn't send your booking request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Never lose the lead: the same details, pre-filled for WhatsApp.
  const fallbackDetails = [
    `Hi! I'd like to book the ${course.name} (${course.type}) in Auli.`,
    bookingForm.date && `Preferred date: ${bookingForm.date}`,
    `Group size: ${bookingForm.groupSize}`,
    selectedTier && `Package: ${selectedTier.name} (${STAY_LABELS[stay]}), Rs.${total.toLocaleString("en-IN")}`,
    bookingForm.name.trim() && `Name: ${bookingForm.name.trim()}`,
    bookingForm.phone.trim() && `Phone: ${bookingForm.phone.trim()}`,
    bookingForm.email.trim() && `Email: ${bookingForm.email.trim()}`,
    bookingForm.message.trim() && `Message: ${bookingForm.message.trim()}`,
  ].filter((line): line is string => Boolean(line));

  const waLink = `${WA_BASE}${encodeURIComponent(
    `Hi! I'm interested in the ${course.name} (${course.type}) in Auli.`
  )}`;

  return (
    <div className="min-h-screen bg-background">
      {/* Hero: a photo slideshow of this course (like the trek pages), text left aligned on top.
          The photos stay up here; below the ridge the page is calm snow so prices and details read easily. */}
      <section ref={heroRef} className="relative">
      <WallpaperCarousel
        slides={heroSlides}
        label={`Photos from the ${course.name}`}
        className="frame min-h-[82vh]"
        sizes="(max-width: 640px) 160vw, 100vw"
        scrimClassName="bg-gradient-to-t from-black/80 via-black/35 to-black/45"
        controlsClassName="bottom-7 sm:bottom-12"
      >
      <Snowfall />
      <div className="relative flex min-h-[82vh] items-end">
        <motion.div
          style={shouldReduceMotion ? undefined : { y: heroContentY, opacity: heroContentOpacity }}
          className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-28 sm:pb-36 pt-32"
        >
          <Link href="/courses" className="mb-6 inline-flex min-h-11 items-center gap-2 rounded-xl text-white/80 transition-colors duration-150 ease-out hover:text-white">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            All Courses
          </Link>
          {/* No entrance animation: the hero copy is the first paint (motion contract rule 5). */}
          <div className="grid items-end gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-8">
              <p className="mb-4 text-sm text-white/80">Auli Snow Sports Academy · The Experience</p>
              <h1 className="font-heading text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.025em] text-white sm:text-6xl lg:text-7xl [text-shadow:0_2px_30px_rgba(4,16,12,0.6)]">
                {course.name}
              </h1>
              <p className="mt-6 max-w-2xl text-base sm:text-lg text-white/85 line-clamp-3 [text-shadow:0_1px_12px_rgba(4,16,12,0.7)]">
                {course.shortDescription}
              </p>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <p className="font-heading text-5xl font-semibold leading-none tracking-[-0.03em] text-white sm:text-6xl [text-shadow:0_2px_30px_rgba(4,16,12,0.6)]">
                {course.duration}
              </p>
              <p className="mt-2 text-sm text-white/75">{course.dates}</p>
            </div>
          </div>
          <div className="mt-8 flex items-center justify-between gap-4 border-t border-white/20 pt-3">
          <p className="text-sm text-white/80">
            {[course.location, course.level, "Certified"].map((label, i) => (
              <span key={label}>
                {i > 0 && <span aria-hidden className="mx-2 text-white/40">·</span>}
                {label}
              </span>
            ))}
          </p>
          <ShareButton
            title={`${course.name} | Himalayan Arc Adventure`}
            text={course.shortDescription}
            path={`/courses/${course.slug}`}
            label="Share this course"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition-colors duration-150 ease-out hover:bg-white/30"
          />
          </div>
          <a href="#course-content" className="sr-only focus:not-sr-only focus:mt-4 focus:inline-block focus:text-white">Scroll</a>
        </motion.div>
      </div>
      </WallpaperCarousel>
      {/* Snow ridge: the photos settle into the page background along a mountain skyline. */}
      <svg
        aria-hidden
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 -bottom-px z-10 h-8 w-full fill-background sm:h-14"
      >
        <path d="M0 80V54l70-12 60 9 85-29 70 21 60-15 55 18 70-27 50 11 95-30 65 24 55-13 75 21 90-36 70 25 60-12 85 22 65-17 70 15 60-10 130 9V80Z" />
      </svg>
      </section>

      {/* Tabs + Content, on the calm snow background */}
      <section id="course-content" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-28 pt-6 sm:pt-10">
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-14">
          {/* Main Content (min-w-0 lets the column shrink beside the sidebar instead of widening the page at 1024px) */}
          <div className="min-w-0 flex-1">
            {/* Tab Navigation */}
            <div className={SECTION_TABS_BAR}>
              <div className={SECTION_TABS_SCROLL}>
              <div role="tablist" aria-label="Course details" className="flex min-w-max gap-0.5">
                {TAB_LIST.map((t, i) => (
                  <button
                    key={t.key}
                    ref={(el) => { tabRefs.current[i] = el; }}
                    role="tab"
                    id={`course-tab-${i}`}
                    aria-selected={tab === t.key}
                    aria-controls={`course-tabpanel-${i}`}
                    tabIndex={tab === t.key ? 0 : -1}
                    onClick={() => goToTab(t.key)}
                    onKeyDown={(e) => onTabKeyDown(e, i)}
                    className={cn(SECTION_TAB, tab === t.key ? "text-white" : "text-slate-600 hover:text-slate-900")}
                  >
                    {/* the pill slides to the chosen tab; the Snow School's glacier accent */}
                    {tab === t.key && (
                      <motion.span
                        layoutId="course-tab-pill"
                        transition={shouldReduceMotion ? { duration: 0 } : SPRING.pill}
                        aria-hidden
                        className="glass-pill absolute inset-0 -z-10 rounded-xl"
                      />
                    )}
                    {t.label}
                  </button>
                ))}
              </div>
              </div>
            </div>

            {/* Tab Content: every panel is in the static HTML so search engines can read the
                itinerary and inclusions; inactive panels are `hidden`. */}
            <div id="course-tabpanels" className="scroll-mt-36">
            {TAB_LIST.map((panel, panelIndex) => (
            <CourseTabPanel key={panel.key} index={panelIndex} active={tab === panel.key} reduceMotion={!!shouldReduceMotion}>
              {panel.key === "overview" && (
                <div>
                  {course.milestones && course.milestones.length > 0 && (
                    <SkillTrack items={course.milestones} duration={course.duration} />
                  )}
                  <div>
                    <h2 className={cn(PANEL_H2, "mb-4")}>About This Course</h2>
                    <p className="mb-8 text-base leading-relaxed text-slate-600">{course.description}</p>
                  </div>

                  {packages.length > 0 && (
                    <div className="mb-10">
                      <h3 className={cn(PANEL_H3, "mb-1")}>Choose Your Package</h3>
                      <p className="mb-4 text-sm text-slate-500">
                        {tiers.length > 1 ? `${tiers.length} itineraries, each with or without stay & meals.` : "Pick with or without stay & meals."}{" "}
                        The one you pick carries through to booking.
                      </p>
                      <div className="grid gap-4 sm:grid-cols-2">
                        {packages.map(({ tier, stay: s }) => {
                          const active = tier.id === tierId && s === stay;
                          const price = s === "full" ? tier.priceFull : tier.priceBase;
                          return (
                            <button key={`${tier.id}-${s}`} type="button"
                              onClick={() => { setTierId(tier.id); setStay(s); }}
                              aria-pressed={active}
                              className={cn(
                                "relative flex flex-col rounded-2xl border p-5 text-left transition-[border-color,box-shadow,background-color] duration-150 ease-out sm:p-6",
                                active ? "border-sky-500 bg-sky-50 shadow-lg shadow-sky-100 ring-2 ring-sky-200" : "border-slate-200 bg-white hover:border-sky-300 hover:shadow-md"
                              )}>
                              {active && (
                                <span className="absolute top-4 right-4 flex h-5 w-5 items-center justify-center rounded-full bg-sky-500">
                                  <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
                                </span>
                              )}
                              <Badge tone={tier.id === "premium" ? "amber" : "sky"} className="self-start text-[11px] font-bold uppercase tracking-wide">{tier.name}</Badge>
                              <span className="mt-2 font-heading text-2xl font-bold text-slate-900"><Price inr={price} /></span>
                              <span className="text-xs text-slate-500">per person · {STAY_LABELS[s]}</span>
                              <span className="mt-1 text-xs font-medium text-sky-700">
                                About <Price inr={Math.round(price / days)} /> a day for {days} days
                              </span>
                              <ul className="mt-3 w-full space-y-1.5 border-t border-slate-100 pt-3">
                                {pkgBullets(tier, s, nights).map((b) => (
                                  <li key={b} className="flex items-start gap-2 text-xs leading-snug text-slate-600">
                                    <svg className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
                                    {b}
                                  </li>
                                ))}
                              </ul>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {(course.levelRequirement || course.instructorRatio || course.weeklyHours) && (
                    <dl className="mb-10 grid divide-y divide-slate-200 border-y border-slate-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                      {[
                        { label: "Who it's for", value: course.levelRequirement },
                        { label: "Group size", value: course.instructorRatio },
                        { label: "Time on snow", value: course.weeklyHours },
                      ]
                        .filter((f) => f.value)
                        .map((f) => (
                          <div key={f.label} className="py-4 sm:px-5 sm:first:pl-0 sm:last:pr-0">
                            <dt className="text-sm font-semibold text-slate-900">{f.label}</dt>
                            <dd className="mt-1 text-sm leading-relaxed text-slate-600">{f.value}</dd>
                          </div>
                        ))}
                    </dl>
                  )}

                  {course.highlights && (
                    <div className="mb-8">
                      <h3 className={cn(PANEL_H3, "mb-4")}>Course Highlights</h3>
                      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        {course.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2 px-2 py-1 text-sm text-slate-600">
                            <svg className="w-5 h-5 text-sky-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {h}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div>
                    <h3 className={cn(PANEL_H3, "mb-4")}>Available Dates</h3>
                    <div className="mb-8 rounded-2xl bg-gradient-to-br from-sky-50 to-sky-50/40 p-5 ring-1 ring-sky-100 sm:p-6">
                      <p className="font-semibold text-sky-800">{course.dates}</p>
                      <p className="mt-1 text-sm text-sky-700">{course.duration} intensive course</p>
                    </div>
                  </div>
                </div>
              )}

              {panel.key === "dates" && (
                <div>
                  <h2 className={cn(PANEL_H2, "mb-2")}>Select a Date to Register</h2>
                  <p className="mb-5 text-slate-600">
                    <span className="font-semibold text-slate-900">Starts every day</span> in season ({course.dates}). Pick the day you
                    start: it&apos;s a {courseDays(course.duration)}-day course at Auli.
                  </p>
                  <StartDatePicker
                    dates={today ? courseStartDates(course.dates, courseDays(course.duration), today) : null}
                    days={courseDays(course.duration)}
                    what="course"
                    onRegister={registerForBatch}
                  />
                </div>
              )}

              {panel.key === "itinerary" && (
                <div>
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <h2 className={PANEL_H2}>{course.duration} Itinerary</h2>
                    {tiers.length > 0 && (
                      <div role="tablist" aria-label="Itinerary tier" className="flex gap-1 rounded-full bg-slate-100 p-1">
                        {tiers.map((t) => (
                          <button key={t.id} type="button" onClick={() => setTierId(t.id)} aria-pressed={selectedTier?.id === t.id}
                            className={cn(
                              "relative min-h-11 rounded-full px-4 text-sm font-semibold transition-colors duration-150 ease-out",
                              selectedTier?.id === t.id ? "text-sky-700" : "text-slate-500 hover:text-slate-800"
                            )}>
                            {selectedTier?.id === t.id &&
                              (shouldReduceMotion ? (
                                <span className="glass-pill-frost absolute inset-0 rounded-full" />
                              ) : (
                                <motion.span layoutId="tier-pill" transition={transition("base")}
                                  className="glass-pill-frost absolute inset-0 rounded-full" />
                              ))}
                            <span className="relative">{t.name}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {selectedTier ? (
                    <>
                      <p className="mb-2 text-slate-600">{selectedTier.blurb}</p>
                      <p className="mb-6 text-sm text-slate-500">
                        <Price inr={selectedTier.priceBase} /> without stay &amp; meals · <Price inr={selectedTier.priceFull} /> with lodging &amp; all meals. Certificate and graduation ceremony included either way.
                      </p>
                      <div className="space-y-2">
                        {selectedTier.itinerary.map((day, i) => (
                          <div key={day.day} className="relative flex gap-4">
                            <div className="flex flex-col items-center">
                              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-sky-400 font-bold text-white shadow-md shadow-sky-200 ring-4 ring-sky-50">
                                {day.day}
                              </div>
                              {i < selectedTier.itinerary.length - 1 && <div className="w-px flex-1 bg-gradient-to-b from-sky-200 to-transparent" />}
                            </div>
                            <div className="flex-1 pb-8">
                              <h3 className="mb-1 text-lg font-semibold text-slate-900">Day {day.day} · {day.title}</h3>
                              <p className="text-sm text-slate-600">{day.description}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="mb-8 text-slate-600">Step by step, from your first turns to the final certificate.</p>
                      <div className="space-y-2">
                        {course.itinerary.map((day, i) => (
                          <div key={day.day} className="relative flex gap-4">
                            <div className="flex flex-col items-center">
                              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-sky-400 font-bold text-white shadow-md shadow-sky-200 ring-4 ring-sky-50">
                                {day.day}
                              </div>
                              {i < course.itinerary.length - 1 && <div className="w-px flex-1 bg-gradient-to-b from-sky-200 to-transparent" />}
                            </div>
                            <div className="flex-1 pb-8">
                              <h3 className="mb-1 text-lg font-semibold text-slate-900">{day.title}</h3>
                              <p className="text-sm text-slate-600">{day.description}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                  <ItineraryTerms kind="course" onFullTerms={openTerms} />
                </div>
              )}

              {panel.key === "gallery" && (
                <div>
                  <div>
                    <h2 className={cn(PANEL_H2, "mb-2")}>Photo Gallery</h2>
                    <p className="mb-8 text-slate-600">Moments from our skiing and snowboarding courses in Auli.</p>
                  </div>
                  {galleryPhotos.length > 0 && <DetailGallery photos={galleryPhotos} label={`${course.name} photos`} />}
                  {galleryPhotos.length < images.length && <h3 className="mb-3 mt-8 text-lg font-semibold text-foreground">Videos</h3>}
                  {/* Photos are in the swipeable gallery above; videos keep their tiles and the full-screen player. */}
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                    {images.map((img, i) => {
                      const isVideo = /\.(mp4|mov)$/i.test(img);
                      if (!isVideo) return null;
                      return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => { setLightbox(i); setLightboxOpen(true); }}
                        aria-label={`View ${isVideo ? "video" : "photo"} ${i + 1} of ${images.length}`}
                        className="group relative aspect-[4/3] cursor-pointer overflow-hidden rounded-2xl ring-1 ring-slate-900/5"
                      >
                        {isVideo ? (
                          /* No <video> here (preload="none" still stalls on big files): the tile shows the
                             poster frame from scripts/video-posters.mjs; the file loads only in the lightbox. */
                          <>
                            <SmartImage
                              src={videoPoster(img)}
                  srcSet={`${videoPoster(img)} 960w`}
                              alt={`${course.name}, video ${i + 1}`}
                              className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                            />
                            <span className="absolute inset-0 z-[2] flex items-center justify-center">
                              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-black/45 backdrop-blur-sm transition-transform duration-150 ease-out group-hover:scale-110 motion-reduce:transition-none">
                                <svg className="h-6 w-6 text-white" fill="currentColor" viewBox="0 0 24 24" aria-hidden><path d="M8 5v14l11-7z" /></svg>
                              </span>
                            </span>
                          </>
                        ) : (
                          <SmartImage
                            src={img}
                            alt={`${course.name}, photo ${i + 1}`}
                            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                          />
                        )}
                        {!isVideo && (
                          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 transition-opacity duration-150 ease-out group-hover:opacity-100">
                            <svg className="h-8 w-8 text-white drop-shadow" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 7.5v6m3-3h-6M21 21l-5.2-5.2" />
                            </svg>
                          </div>
                        )}
                      </button>
                      );
                    })}
                  </div>

                  {/* Lightbox: kit Dialog (focus trap, Escape, scroll lock, focus return); it portals
                      to <body> and mounts only when opened, so nothing of it is in the static HTML. */}
                  <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
                    <DialogContent size="full" tone="dark" title={`${course.name} gallery`} hideTitle hideClose>
                      {lightbox !== null && (
                        <div
                          className="relative flex min-h-0 flex-1 items-center justify-center p-4"
                          onClick={() => setLightboxOpen(false)}
                          onTouchStart={(e) => { swipeX.current = e.touches[0].clientX; }}
                          onTouchEnd={(e) => {
                            const start = swipeX.current;
                            swipeX.current = null;
                            if (start === null) return;
                            const dx = e.changedTouches[0].clientX - start;
                            if (Math.abs(dx) > 50) stepLightbox(dx < 0 ? 1 : -1);
                          }}
                        >
                          <DialogClose
                            className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-xl text-white/80 transition-colors duration-150 ease-out hover:bg-white/10 hover:text-white"
                            aria-label="Close lightbox"
                          >
                            <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </DialogClose>

                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); stepLightbox(-1); }}
                            className="absolute left-2 z-10 flex h-12 w-12 items-center justify-center rounded-xl text-white/80 transition-colors duration-150 ease-out hover:bg-white/10 hover:text-white sm:left-4"
                            aria-label="Previous photo"
                          >
                            <svg className="h-9 w-9" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                            </svg>
                          </button>

                          <motion.div
                            key={lightbox}
                            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={transition("base")}
                            className="relative max-h-[80vh] max-w-4xl"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {/\.(mp4|mov)$/i.test(images[lightbox]) ? (
                              <video
                                src={images[lightbox]}
                                poster={videoPoster(images[lightbox])}
                                controls
                                controlsList="nodownload"
                                autoPlay
                                muted
                                playsInline
                                preload="metadata"
                                className="max-h-[80vh] max-w-full rounded-2xl object-contain shadow-2xl"
                              />
                            ) : (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={images[lightbox]}
                                alt={`${course.name}, photo ${lightbox + 1}`}
                                className="max-h-[80vh] max-w-full rounded-2xl object-contain"
                              />
                            )}
                          </motion.div>

                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); stepLightbox(1); }}
                            className="absolute right-2 z-10 flex h-12 w-12 items-center justify-center rounded-xl text-white/80 transition-colors duration-150 ease-out hover:bg-white/10 hover:text-white sm:right-4"
                            aria-label="Next photo"
                          >
                            <svg className="h-9 w-9" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                            </svg>
                          </button>

                          <div className="absolute bottom-4 text-sm text-white/80">
                            {lightbox + 1} / {images.length}
                          </div>
                        </div>
                      )}
                    </DialogContent>
                  </Dialog>
                </div>
              )}

              {panel.key === "included" && (
                <div>
                  <div>
                    <h2 className={cn(PANEL_H2, "mb-2")}>What&apos;s Included</h2>
                    <p className="mb-8 text-slate-600">What the course fee covers.</p>
                  </div>
                  <InclusionCards items={course.inclusions} />
                  {course.beforeYouGo && (
                    <>
                      <h3 className="mb-4 mt-10 font-heading text-xl font-semibold text-slate-900">Before you go</h3>
                      <InclusionCards items={course.beforeYouGo} />
                    </>
                  )}
                </div>
              )}

              {panel.key === "tnc" && (
                <div>
                  <div>
                    <h2 className={cn(PANEL_H2, "mb-2")}>Terms &amp; Conditions</h2>
                    <p className="mb-8 text-slate-600">
                      Booking terms for this course. Ski and snowboard courses have their own cancellation terms,
                      different from treks.
                    </p>
                  </div>

                  {/* Same UI as /cancellation-policy (owner, 20 Nov 2026). */}
                  <div className="divide-y divide-slate-200 border-y border-slate-200 dark:divide-white/10 dark:border-white/10">
                    {COURSE_REFUND_TIERS.map((t) => (
                      <div key={t.window} className="grid grid-cols-[4rem_1fr] items-center gap-3 py-4 sm:grid-cols-[8rem_1fr] sm:gap-6 sm:py-6">
                        <span className={`font-heading text-3xl font-semibold leading-none tracking-[-0.03em] tabular-nums sm:text-6xl ${t.tone}`}>{t.pct}</span>
                        <div>
                          <h3 className="font-heading text-lg font-semibold text-foreground sm:text-xl">{t.window}</h3>
                          <p className="mt-1 text-sm font-semibold text-foreground">{t.cash}</p>
                          {t.detail && <p className="text-sm leading-relaxed text-muted">{t.detail}</p>}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-10 grid gap-4 border-t border-slate-200 pt-8 dark:border-white/10 lg:grid-cols-12 lg:gap-16">
                    <h3 className="font-heading text-xl font-semibold text-foreground lg:col-span-4">On the start day / no-show</h3>
                    <p className="leading-relaxed text-muted lg:col-span-8">
                      <strong className="text-foreground">No refund.</strong>
                    </p>
                  </div>

                  <div className="mt-10 grid gap-4 border-t border-slate-200 pt-8 dark:border-white/10 lg:grid-cols-12 lg:gap-16">
                    <h3 className="font-heading text-xl font-semibold text-foreground lg:col-span-4">Payment</h3>
                    <ul className="space-y-3 lg:col-span-8">
                      {PAYMENT_TERMS.map((t) => (
                        <li key={t} className="text-base leading-relaxed text-muted">{t}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-10 grid gap-4 border-t border-slate-200 pt-8 dark:border-white/10 lg:grid-cols-12 lg:gap-16">
                    <h3 className="font-heading text-xl font-semibold text-foreground lg:col-span-4">Refunds &amp; date changes</h3>
                    <ul className="space-y-2 text-sm leading-relaxed text-muted lg:col-span-8">
                      {COURSE_REFUND_NOTE.map((n) => <li key={n.text}>{n.text}</li>)}
                    </ul>
                  </div>

                  <div className="mt-10 grid gap-4 border-t border-slate-200 pt-8 dark:border-white/10 lg:grid-cols-12 lg:gap-16">
                    <h3 className="font-heading text-xl font-semibold text-foreground lg:col-span-4">Ski &amp; snowboard courses</h3>
                    <dl className="space-y-4 lg:col-span-8">
                      {SKI_TERMS.map((t) => (
                        <div key={t.title}>
                          <dt className="font-semibold text-foreground">{t.title}</dt>
                          <dd className="mt-1 text-base leading-relaxed text-muted">{t.text}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <p className="mt-10 border-t border-slate-200 pt-8 text-sm leading-relaxed text-muted dark:border-white/10">{REGISTRATION_NOTE}</p>
                </div>
              )}

              {panel.key === "book" && (
                <div>
                  <h2 className={cn(PANEL_H2, "mb-6")}>Book This Course</h2>
                  {sent ? (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center sm:p-8">
                      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
                        <svg className="h-8 w-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                      </div>
                      <h3 className="mb-2 text-xl font-bold text-slate-900">Request Received!</h3>
                      <p className="mb-4 text-slate-600">We&apos;ll confirm availability for your dates shortly.</p>
                      {isSupabaseConfigured && saved?.amount ? (
                        saved.signedIn ? (
                          <Link
                            href={`/checkout?course=${saved.id}`}
                            className={cn(buttonVariants({ size: "lg" }), "mb-4")}
                          >
                            Pay online with UPI
                          </Link>
                        ) : (
                          <p className="mb-4 text-sm text-slate-600">
                            Want to pay online and track this booking?{" "}
                            <Link href="/signup" className="font-semibold text-emerald-700 hover:underline">Create an account</Link>
                            {" "}or{" "}
                            <Link href="/login" className="font-semibold text-emerald-700 hover:underline">log in</Link>
                            {" "}with <strong>{bookingForm.email}</strong>.
                          </p>
                        )
                      ) : null}
                      <div>
                        <Button variant="link" onClick={() => { setSent(false); setSaved(null); }} className="min-h-11 text-base font-medium">
                          Book another course
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      {selectedTier && tiers.length > 0 && (
                        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-sky-50 p-4 ring-1 ring-sky-100">
                          <div>
                            <p className="text-sm font-bold text-slate-900">{selectedTier.name} · {STAY_LABELS[stay]}</p>
                            <p className="text-xs text-slate-500">Picked from the package cards on the Overview tab.</p>
                          </div>
                          <div className="text-right">
                            <p className="font-heading text-xl font-bold text-slate-900"><Price inr={total} /></p>
                            <PriceNote inr={total} className="mt-1 max-w-[16rem] text-slate-500" />
                            <Button variant="link" onClick={() => goToTab("overview")} className="min-h-11 text-xs">
                              Change package
                            </Button>
                          </div>
                        </div>
                      )}
                      <form onSubmit={handleBook} noValidate className="space-y-4">
                        {/* Spam trap: hidden from people, filled in by bots; the server then saves and sends nothing. */}
                        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="cb-name">Full Name</Label>
                          <Input
                            id="cb-name"
                            type="text"
                            required
                            autoComplete="name"
                            value={bookingForm.name}
                            onChange={(e) => { setBookingForm({ ...bookingForm, name: e.target.value }); clearBookError("name"); }}
                            aria-invalid={!!bookErrors.name}
                            aria-describedby={bookErrors.name ? "cb-name-err" : undefined}
                          />
                          {bookErrors.name && <p id="cb-name-err" className="mt-1 text-xs text-red-600">{bookErrors.name}</p>}
                        </div>
                        <div>
                          <Label htmlFor="cb-email">Email</Label>
                          <Input
                            id="cb-email"
                            type="email"
                            required
                            autoComplete="email"
                            value={bookingForm.email}
                            onChange={(e) => { setBookingForm({ ...bookingForm, email: e.target.value }); clearBookError("email"); }}
                            aria-invalid={!!bookErrors.email}
                            aria-describedby={bookErrors.email ? "cb-email-err" : undefined}
                          />
                          {bookErrors.email && <p id="cb-email-err" className="mt-1 text-xs text-red-600">{bookErrors.email}</p>}
                        </div>
                        <div>
                          <Label htmlFor="cb-phone">Phone</Label>
                          <Input
                            id="cb-phone"
                            type="tel"
                            required
                            inputMode="tel"
                            autoComplete="tel"
                            value={bookingForm.phone}
                            onChange={(e) => { setBookingForm({ ...bookingForm, phone: e.target.value }); clearBookError("phone"); }}
                            aria-invalid={!!bookErrors.phone}
                            aria-describedby={bookErrors.phone ? "cb-phone-err" : undefined}
                          />
                          {bookErrors.phone && <p id="cb-phone-err" className="mt-1 text-xs text-red-600">{bookErrors.phone}</p>}
                        </div>
                        <div>
                          <Label htmlFor="cb-date">Preferred Date</Label>
                          <Input
                            id="cb-date"
                            type="date"
                            required
                            min={today || undefined}
                            value={bookingForm.date}
                            onChange={(e) => { setBookingForm({ ...bookingForm, date: e.target.value }); clearBookError("date"); }}
                            aria-invalid={!!bookErrors.date}
                            aria-describedby={bookErrors.date ? "cb-date-err" : undefined}
                          />
                          {bookErrors.date && <p id="cb-date-err" className="mt-1 text-xs text-red-600">{bookErrors.date}</p>}
                        </div>
                        <div>
                          <Label htmlFor="cb-group">Group Size</Label>
                          <Select
                            id="cb-group"
                            value={bookingForm.groupSize}
                            onChange={(e) => setBookingForm({ ...bookingForm, groupSize: e.target.value })}
                          >
                            {[1, 2, 3, 4, 5, 6].map((n) => (
                              <option key={n} value={n}>{n} {n === 1 ? "person" : "people"}</option>
                            ))}
                          </Select>
                        </div>
                      </div>
                      <NationalityField id="cb-nationality" />
                      <div>
                        <Label htmlFor="cb-msg">Message (optional)</Label>
                        <Textarea
                          id="cb-msg"
                          rows={3}
                          value={bookingForm.message}
                          onChange={(e) => setBookingForm({ ...bookingForm, message: e.target.value })}
                          placeholder="Any special requirements or questions..."
                        />
                      </div>
                      {bookUnavailable && (
                        <WhatsAppFallback message="We couldn't save your request online right now." details={fallbackDetails} />
                      )}
                      {bookError && (
                        <div role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-100">
                          <p>{bookError}</p>
                        </div>
                      )}
                      <PrivacyNotice />
                      <Button type="submit" size="lg" loading={submitting} className="w-full px-8 sm:w-auto">
                        {submitting ? "Submitting..." : "Submit Booking"}
                      </Button>
                      </form>
                    </>
                  )}
                </div>
              )}
            </CourseTabPanel>
            ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:w-80 flex-shrink-0">
            <div className="sticky top-[5.25rem] rounded-2xl bg-card p-5 shadow-xl shadow-slate-900/[0.07] sm:p-6">
              <div className="mb-4">
                <Badge tone={typeTone} className="px-3 py-1">
                  {course.type}
                </Badge>
              </div>
              <div className="mb-4">
                {tiers.length > 0 ? (
                  <>
                    {/* Follows the package picked in "Choose Your Package". */}
                    <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Your package{selectedTier ? `: ${selectedTier.name}, ${stay === "full" ? "with stay" : "no stay"}` : ""}
                    </span>
                    <span className="font-heading text-3xl font-bold text-slate-900"><Price inr={total} /></span>
                    <span className="ml-1 text-slate-500">/ person</span>
                    <span className="mt-1 block text-xs font-medium text-sky-700">
                      About <Price inr={Math.round(total / days)} /> a day for {days} days
                    </span>
                    <table className="mt-3 w-full text-left text-xs">
                      <thead>
                        <tr className="text-slate-500">
                          <th className="py-1 font-medium" scope="col"><span className="sr-only">Tier</span></th>
                          <th className="py-1 text-right font-medium" scope="col">No stay</th>
                          <th className="py-1 text-right font-medium" scope="col">With stay</th>
                        </tr>
                      </thead>
                      <tbody>
                        {tiers.map((t) => (
                          <tr key={t.id} className="border-t border-slate-100">
                            <td className={cn("py-1.5", selectedTier?.id === t.id && "font-semibold text-slate-900")}>{t.name}</td>
                            {(["base", "full"] as const).map((s) => {
                              const on = selectedTier?.id === t.id && stay === s;
                              return (
                                <td key={s} className="py-1 text-right">
                                  <button type="button" onClick={() => { setTierId(t.id); setStay(s); }} aria-pressed={on}
                                    className={cn("rounded-lg px-2 py-0.5", on ? "bg-sky-50 font-semibold text-sky-700 ring-1 ring-sky-300" : "text-slate-700 hover:bg-slate-50")}>
                                    <Price inr={s === "full" ? t.priceFull : t.priceBase} />
                                  </button>
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </>
                ) : (
                  <>
                    <span className="font-heading text-3xl font-bold text-slate-900"><Price inr={course.price} /></span>
                    <span className="ml-1 text-slate-500">/ person</span>
                    <span className="mt-1 block text-xs font-medium text-sky-700">
                      About <Price inr={Math.round(course.price / days)} /> a day of certified coaching
                    </span>
                  </>
                )}
              </div>
              <p className="mb-6 text-sm text-slate-500">{course.duration} · {course.dates}</p>

              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonVariants({ size: "lg" }), "mb-3 w-full")}
              >
                <BrandIcon brand="whatsapp" className="h-4 w-4" />
                Book on WhatsApp
              </a>
              <Button
                variant="outline"
                size="lg"
                onClick={() => goToTab("book")}
                className="w-full border-2 border-emerald-600 text-emerald-700 hover:bg-emerald-50"
              >
                Book Online
              </Button>

              <div className="mt-6 space-y-2.5 border-t border-slate-100 pt-6 text-sm text-slate-600">
                {[
                  { d: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z", label: "Certified instruction" },
                  { d: INC_ICONS.equipment, label: "All equipment included" },
                  { d: INC_ICONS.bed, label: "Accommodation & meals" },
                  { d: "M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5", label: "Free cancellation" },
                ].map((b) => (
                  <div key={b.label} className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-100">
                    <svg className="h-4 w-4 text-sky-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={b.d} /></svg>
                    {b.label}
                  </div>
                ))}
              </div>

              {/* Course cancellation terms (owner, 20 Nov 2026: courses have their own policy). Full text: the T&C tab. */}
              <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 ring-1 ring-slate-100">
                <p className="font-semibold text-slate-900">Cancellation policy</p>
                <p className="mt-1">
                  Cancel 20+ days before the start: full refund. 10–19 days before: 50% refund. Less than 10 days
                  before: no refund, but one free date change in the same season. If there&apos;s no snow: free date
                  change or a full refund.
                </p>
                <a
                  href="#tnc"
                  onClick={openTerms}
                  className="mt-1.5 inline-block font-semibold text-emerald-700 underline underline-offset-2 hover:text-emerald-800"
                >
                  Cancellation policy &amp; T&amp;C
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Phones: a floating glacier-glass booking bar (the Snow School's light glass), inset from the edges. */}
      <div
        data-fixed-bottom-bar
        className="glass-glacier fixed inset-x-2 bottom-2 z-40 rounded-[20px] lg:hidden"
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="flex items-center gap-2 p-2">
          <div className="min-w-0 flex-shrink-0 pl-2">
            <div className="text-[11px] leading-none text-slate-600">{selectedTier ? (stay === "full" ? "With stay" : "No stay") : "From"}</div>
            <div className="text-lg font-bold leading-tight tabular-nums text-forest-deep">
              <Price inr={total} />
            </div>
          </div>
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: "outline" }), "ml-auto h-10 flex-shrink-0 rounded-xl border-forest/30 bg-white/60 px-3.5 text-forest hover:bg-white")}
          >
            WhatsApp
          </a>
          <Button onClick={() => goToTab("book")} className="h-10 min-w-0 flex-shrink rounded-xl bg-forest px-4 font-bold hover:bg-forest-deep">
            Book Now →
          </Button>
        </div>
      </div>
      <EnquireTab subject={course.name} kind="course" photos={coursePhotos(course)} />
    </div>
  );
}
