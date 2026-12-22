"use client";

import EnquireTab from "@/components/EnquireTab";
import UnlockRestrictedUttarakhand from "@/components/UnlockRestrictedUttarakhand";
import { useState, useMemo, useEffect, useRef } from "react";
import Link from "@/components/Link";
import { treks, REGIONS, priceRoute, byPopularity, type Trek } from "@/data/treks";
import { destinations } from "@/data/destinations";
import SmartImage from "@/components/SmartImage";
import NoPhoto from "@/components/NoPhoto";
import Price from "@/components/Price";
import WallpaperCarousel from "@/components/WallpaperCarousel";
import { ElevationLine } from "@/components/ElevationLine";
import { cn } from "@/lib/utils";
import { SPRING, transition } from "@/lib/motion";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Images, List, SearchX, SlidersHorizontal } from "lucide-react";
import CountUp from "@/components/CountUp";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";
import { seasonMonths } from "@/lib/season";
import SeasonNow from "@/components/SeasonNow";
import { useToday } from "@/lib/useToday";

// Hero wallpaper: our own photos from these treks. Landscape shots only — portrait ones crop badly this wide.
const HERO_PHOTOS = [
  { slug: "pangarchula-peak", src: "/assets/pangarchula-peak-trek/IMG_3734.jpeg" },
  { slug: "satopanth-lake", src: "/assets/satopanth-lake/IMG_5914.JPG.jpeg" },
  { slug: "bhrigu-lake", src: "/assets/birgu-lake/d4044abb-3f2d-4334-a52a-4048f82b359c.jpeg" },
  { slug: "kedarkantha", src: "/assets/kedarkantha-trek/IMG_4143.JPG.jpeg" },
  { slug: "har-ki-dun", src: "/assets/har-ki-dun/e9a6b4b0-145b-4ce1-ba6c-7cd151231700.jpeg" },
  { slug: "valley-of-flowers", src: "/assets/valley-of-flowers/IMG_1532.JPG.jpeg" },
  { slug: "dronagiri-base-camp", src: "/assets/dronagiri/7155162a-d858-4534-901f-e67b9acfe491.jpeg" },
  { slug: "nandi-kund", src: "/assets/nandi-kund-trek/2c72f839-1d03-4194-829a-0cb0e953eb8a.jpeg" },
  { slug: "kuari-pass", src: "/assets/kuari-pass-trek/017bfe93-d6e9-4c29-841d-e55ba276be2b.jpeg" },
];
const HERO_SLIDES = HERO_PHOTOS.flatMap(({ slug, src }) => {
  const trek = treks.find((t) => t.slug === slug);
  return trek ? [{ src, caption: trek.name, href: `/treks/${slug}` }] : [];
});
const HERO_HEIGHT = "h-64 rounded-2xl sm:h-80 lg:h-[26rem]";
// Real data for the header: the lowest and highest "highest point" across all routes.
const ALTITUDE_LOW = Math.min(...treks.map((t) => t.maxAltitude));
const ALTITUDE_HIGH = Math.max(...treks.map((t) => t.maxAltitude));

const DIFFICULTIES = ["All Levels", "Easy", "Moderate", "Challenging", "Strenuous"] as const;
const DURATION_OPTIONS = [
  { label: "Any Duration", min: 0, max: 999 },
  { label: "Up to 7 days", min: 0, max: 7 },
  { label: "8-14 days", min: 8, max: 14 },
  { label: "15+ days", min: 15, max: 999 },
  // Last, so links already shared with ?duration=1..3 keep their meaning.
  { label: "Up to 3 days", min: 0, max: 3 },
];
const PRICE_OPTIONS = [
  { label: "Any Price", min: 0, max: 999999 },
  { label: "Under 20,000", min: 0, max: 20000 },
  { label: "20,000 - 30,000", min: 20000, max: 30000 },
  { label: "Above 30,000", min: 30000, max: 999999 },
  { label: "Under 10,000", min: 0, max: 10000 },
];
const SORT_OPTIONS = ["Sort by Popularity", "Price: Low to High", "Price: High to Low", "Duration: Short to Long", "Difficulty: Easy to Hard", "Altitude: High to Low"];
// Shorter words on screen (the values above stay as they are): "Sort by Popularity" didn't fit
// beside the Filters button on a 320px phone.
const SORT_LABELS: Record<string, string> = { "Sort by Popularity": "Most popular" };
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// Month numbers each trek's best season covers, worked out once.
const TREK_MONTHS = new Map(treks.map((t) => [t.slug, seasonMonths(t.bestSeason)]));
const DIFFICULTY_ORDER: Record<string, number> = { Easy: 0, Moderate: 1, Challenging: 2, Strenuous: 3 };

// Back from a trek page: put the list back where it was. Next's own scroll restore runs before
// the URL's filters are applied (the list is still all 21 treks then), so it lands in the wrong
// place. A popstate listener set up once at module load tells a Back/Forward arrival apart from
// a fresh visit; the position is saved when a trek link is clicked.
const SCROLL_KEY = "treks-list-scroll";
let cameBack = false;
if (typeof window !== "undefined") window.addEventListener("popstate", () => (cameBack = true));

export default function TreksPage() {
  // Filters start at "everything", so the static HTML lists all treks (crawlable links to
  // every trek page). No useSearchParams(): in a static export it would turn this whole
  // page into a client-only skeleton.
  const [destination, setDestination] = useState("");
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("All Regions");
  const [difficulty, setDifficulty] = useState("All Levels");
  const [month, setMonth] = useState(-1); // -1 = any month
  const [durationIdx, setDurationIdx] = useState(0);
  const [priceIdx, setPriceIdx] = useState(0);
  // Phones only: compact rows (default, so the whole list is about a quarter as long) or the
  // full photo cards. Both are in the static HTML; CSS picks one. Desktop always shows cards.
  const [view, setView] = useState<"list" | "photos">("list");

  // Deep links from the hero search, navbar, destination cards and footer
  // (?search=, ?destination=, ?region=, ?difficulty=) are applied after mount.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const regionParam = params.get("region");
    const difficultyParam = params.get("difficulty");
    /* eslint-disable react-hooks/set-state-in-effect -- the URL only exists in the browser */
    if (params.get("destination")) setDestination(params.get("destination")!);
    if (params.get("search")) setSearch(params.get("search")!);
    if (regionParam && REGIONS.includes(regionParam)) setRegion(regionParam);
    if (difficultyParam && (DIFFICULTIES as readonly string[]).includes(difficultyParam)) setDifficulty(difficultyParam);
    const monthParam = Number(params.get("month"));
    if (Number.isInteger(monthParam) && monthParam >= 1 && monthParam <= 12) setMonth(monthParam - 1);
    const durationParam = Number(params.get("duration"));
    if (Number.isInteger(durationParam) && durationParam > 0 && durationParam < DURATION_OPTIONS.length) setDurationIdx(durationParam);
    const priceParam = Number(params.get("price"));
    if (Number.isInteger(priceParam) && priceParam > 0 && priceParam < PRICE_OPTIONS.length) setPriceIdx(priceParam);
    if (params.get("view") === "photos") setView("photos");
    /* eslint-enable react-hooks/set-state-in-effect */
    let saved: { q: string; y: number } | null = null;
    try {
      saved = JSON.parse(sessionStorage.getItem(SCROLL_KEY) || "null");
      sessionStorage.removeItem(SCROLL_KEY);
    } catch {}
    if (cameBack && saved && saved.q === window.location.search) {
      const y = saved.y;
      // Two frames: the filtered list has rendered by then.
      requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo(0, y)));
    }
    cameBack = false;
  }, []);

  const [sort, setSort] = useState("Sort by Popularity");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const today = useToday();
  const thisMonth = today ? Number(today.slice(5, 7)) - 1 : -1;

  // One-tap answers to what people arrive asking. Each sets an ordinary filter, so it shows as a
  // chip, lands in the URL and combines with the rest; tapping it again takes it off.
  const quickPicks = [
    ...(thisMonth >= 0 ? [{ label: `Good in ${MONTH_NAMES[thisMonth]}`, on: month === thisMonth, toggle: () => setMonth(month === thisMonth ? -1 : thisMonth) }] : []),
    { label: "My first trek", on: difficulty === "Easy", toggle: () => setDifficulty(difficulty === "Easy" ? "All Levels" : "Easy") },
    { label: "3 days or less", on: durationIdx === 4, toggle: () => setDurationIdx(durationIdx === 4 ? 0 : 4) },
    { label: "Under Rs.10,000", on: priceIdx === 4, toggle: () => setPriceIdx(priceIdx === 4 ? 0 : 4) },
  ];

  const filtered = useMemo(() => {
    let result = [...treks];

    if (destination) {
      const slugs = new Set(destinations.find((d) => d.slug === destination)?.popularTreks.map((t) => t.slug) ?? []);
      result = result.filter((t) => slugs.has(t.slug));
    }

    const q = search.trim().toLowerCase();
    if (q) {
      result = result.filter((t) =>
        [t.name, t.region, t.location, t.blurb, t.bestSeason]
          .filter(Boolean)
          .some((field) => field!.toLowerCase().includes(q))
      );
    }
    if (region !== "All Regions") {
      result = result.filter((t) => t.region === region);
    }
    if (difficulty !== "All Levels") {
      result = result.filter((t) => t.difficulty === difficulty);
    }
    if (month >= 0) {
      result = result.filter((t) => TREK_MONTHS.get(t.slug)?.includes(month));
    }
    const dur = DURATION_OPTIONS[durationIdx];
    if (dur.min > 0 || dur.max < 999) {
      result = result.filter((t) => t.days >= dur.min && t.days <= dur.max);
    }
    const price = PRICE_OPTIONS[priceIdx];
    if (price.min > 0 || price.max < 999999) {
      result = result.filter((t) => t.price >= price.min && t.price <= price.max);
    }

    switch (sort) {
      case "Price: Low to High":
        result.sort((a, b) => a.price - b.price);
        break;
      case "Price: High to Low":
        result.sort((a, b) => b.price - a.price);
        break;
      case "Duration: Short to Long":
        result.sort((a, b) => a.days - b.days);
        break;
      case "Difficulty: Easy to Hard":
        result.sort((a, b) => (DIFFICULTY_ORDER[a.difficulty] ?? 0) - (DIFFICULTY_ORDER[b.difficulty] ?? 0));
        break;
      case "Altitude: High to Low":
        result.sort((a, b) => b.maxAltitude - a.maxAltitude);
        break;
      default:
        result = byPopularity(result);
    }

    return result;
  }, [destination, search, region, difficulty, month, durationIdx, priceIdx, sort]);

  // One chip per filter in use, so it's clear why the list is shorter (UX-015).
  const activeFilters = [
    search.trim() && { label: `"${search.trim()}"`, clear: () => setSearch("") },
    month >= 0 && { label: MONTH_NAMES[month], clear: () => setMonth(-1) },
    destination && { label: destinations.find((d) => d.slug === destination)?.name ?? destination, clear: () => setDestination("") },
    region !== "All Regions" && { label: region, clear: () => setRegion("All Regions") },
    difficulty !== "All Levels" && { label: difficulty, clear: () => setDifficulty("All Levels") },
    durationIdx > 0 && { label: DURATION_OPTIONS[durationIdx].label, clear: () => setDurationIdx(0) },
    priceIdx > 0 && { label: PRICE_OPTIONS[priceIdx].label, clear: () => setPriceIdx(0) },
  ].filter((f): f is { label: string; clear: () => void } => Boolean(f));

  // Keep the filters in the address bar, so Back from a trek page returns to the same list
  // and a filtered list can be shared. replaceState: no extra history entries per change.
  const urlReady = useRef(false);
  useEffect(() => {
    if (!urlReady.current) {
      urlReady.current = true; // the first run is the mount, before the URL's filters are applied
      return;
    }
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (month >= 0) params.set("month", String(month + 1));
    if (destination) params.set("destination", destination);
    if (region !== "All Regions") params.set("region", region);
    if (difficulty !== "All Levels") params.set("difficulty", difficulty);
    if (durationIdx > 0) params.set("duration", String(durationIdx));
    if (priceIdx > 0) params.set("price", String(priceIdx));
    if (view === "photos") params.set("view", "photos");
    const q = params.toString();
    window.history.replaceState(window.history.state, "", q ? `?${q}` : window.location.pathname);
  }, [search, month, destination, region, difficulty, durationIdx, priceIdx, view]);

  // Motion rule 13 (animated undo): "Clear all" can be taken back for a few seconds.
  type Snapshot = { destination: string; search: string; region: string; difficulty: string; month: number; durationIdx: number; priceIdx: number; sort: string };
  const [undo, setUndo] = useState<Snapshot | null>(null);
  useEffect(() => {
    if (!undo) return;
    const t = setTimeout(() => setUndo(null), 6000);
    return () => clearTimeout(t);
  }, [undo]);
  const restoreFilters = () => {
    if (!undo) return;
    setDestination(undo.destination);
    setSearch(undo.search);
    setRegion(undo.region);
    setDifficulty(undo.difficulty);
    setMonth(undo.month);
    setDurationIdx(undo.durationIdx);
    setPriceIdx(undo.priceIdx);
    setSort(undo.sort);
    setUndo(null);
  };

  const clearFilters = () => {
    if (activeFilters.length > 0) setUndo({ destination, search, region, difficulty, month, durationIdx, priceIdx, sort });
    setDestination("");
    setSearch("");
    setRegion("All Regions");
    setDifficulty("All Levels");
    setMonth(-1);
    setDurationIdx(0);
    setPriceIdx(0);
    setSort("Sort by Popularity");
  };

  // The filter fields, rendered in the desktop column and (with other ids) in the phone sheet.
  const filterFields = (idp: string) => (
    <>
      <div>
        <Label htmlFor={`${idp}-search`}>Search</Label>
        <Input
          id={`${idp}-search`}
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search treks, regions…"
        />
      </div>
      <div>
        <Label htmlFor={`${idp}-month`}>When are you travelling?</Label>
        <Select id={`${idp}-month`} value={month} onChange={(e) => setMonth(Number(e.target.value))}>
          <option value={-1}>Any month</option>
          {MONTH_NAMES.map((m, i) => <option key={m} value={i}>{m}</option>)}
        </Select>
      </div>
      <div>
        <Label htmlFor={`${idp}-destination`}>Destination</Label>
        <Select id={`${idp}-destination`} value={destination} onChange={(e) => setDestination(e.target.value)}>
          <option value="">All Destinations</option>
          {destinations.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
        </Select>
      </div>
      <div>
        <Label htmlFor={`${idp}-region`}>Region</Label>
        <Select id={`${idp}-region`} value={region} onChange={(e) => setRegion(e.target.value)}>
          {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
        </Select>
      </div>
      <div>
        <Label htmlFor={`${idp}-difficulty`}>Difficulty</Label>
        <Select id={`${idp}-difficulty`} value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
          {DIFFICULTIES.map((d) => <option key={d} value={d}>{d}</option>)}
        </Select>
      </div>
      <div>
        <Label htmlFor={`${idp}-duration`}>Duration</Label>
        <Select id={`${idp}-duration`} value={durationIdx} onChange={(e) => setDurationIdx(Number(e.target.value))}>
          {DURATION_OPTIONS.map((d, i) => <option key={i} value={i}>{d.label}</option>)}
        </Select>
      </div>
      <div>
        <Label htmlFor={`${idp}-price`}>Price Range</Label>
        <Select id={`${idp}-price`} value={priceIdx} onChange={(e) => setPriceIdx(Number(e.target.value))}>
          {PRICE_OPTIONS.map((p, i) => <option key={i} value={i}>{p.label}</option>)}
        </Select>
      </div>
    </>
  );

  return (
    <main
      id="main"
      className="min-h-screen bg-background"
      onClickCapture={(e) => {
        if (!(e.target as HTMLElement).closest('a[href^="/treks/"]')) return;
        try {
          sessionStorage.setItem(SCROLL_KEY, JSON.stringify({ q: window.location.search, y: window.scrollY }));
        } catch {}
      }}
    >
      {/* Editorial header: navy under the fixed navbar, title and data left, the photo slideshow right as a framed picture. */}
      <header className="frame bg-navy text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 pb-7 pt-24 sm:px-6 sm:pb-10 sm:pt-28 lg:grid-cols-12 lg:items-end lg:gap-12 lg:px-8 lg:pb-14 lg:pt-32">
          <div className="lg:col-span-5 lg:pb-1">
            <h1 className="font-heading text-4xl font-medium leading-[1.02] tracking-[-0.02em] sm:text-6xl sm:leading-[0.98] xl:text-7xl">Treks in Uttarakhand &amp; Himachal</h1>
            <p className="mt-3 max-w-md text-base leading-relaxed text-white/75 sm:mt-5 sm:text-lg">
              Every trekking itinerary we run, from beginner-friendly walks to hard high-altitude expeditions.
            </p>
            <div className="mt-5 border-t border-white/15 pt-4 sm:mt-8">
              <p className="font-heading text-3xl font-medium tabular-nums leading-none sm:text-5xl">
                {ALTITUDE_LOW.toLocaleString("en-IN")} – {ALTITUDE_HIGH.toLocaleString("en-IN")}
                <span className="ml-1.5 font-nav text-lg font-normal text-white/60">m</span>
              </p>
              <p className="mt-2 text-sm text-white/60">Highest points of our routes, lowest to highest</p>
            </div>
          </div>
          {/* Phones and tablets skip the slideshow so the first treks reach the first screen; every
              slide's trek is in the list below, and the slideshow stays in the HTML for desktop. */}
          <div className="hidden lg:col-span-7 lg:block">
            <WallpaperCarousel
              slides={HERO_SLIDES}
              label="Photos from our treks"
              hiddenOnPhones
              sizes="60vw"
              className={HERO_HEIGHT}
              scrimClassName="bg-gradient-to-t from-black/55 via-transparent to-transparent"
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <section className="py-section-sm mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:gap-12">
          {/* Filters: a sticky column on desktop; on phones a "Filters" button opens them in a bottom sheet. */}
          <aside className="hidden lg:block lg:w-60 lg:shrink-0">
            <div className="lg:sticky lg:top-24">
              <div className="mb-5 border-b border-slate-200 pb-3">
                <h2 className="text-2xl font-medium text-foreground">Filters</h2>
              </div>
              <div className="space-y-5">
                {filterFields("trek")}
                <Button variant="link" onClick={clearFilters} className="h-11 px-0">
                  Clear All Filters
                </Button>
              </div>
            </div>
          </aside>

          {/* Results */}
          <div className="min-w-0 flex-1">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div className="flex w-full items-center justify-between gap-3 sm:w-auto">
                <p className="whitespace-nowrap text-sm text-muted sm:text-base" aria-live="polite"><span className="max-sm:hidden">Showing </span><CountUp value={filtered.length} className="font-heading text-lg font-medium tabular-nums text-foreground" /> of {treks.length} treks</p>
                <ViewToggle view={view} onChange={setView} reduce={Boolean(reduceMotion)} />
              </div>
              {/* Phones: filters open in a bottom sheet, with the live count on its button. */}
              <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="shrink-0 gap-2 lg:hidden">
                    <SlidersHorizontal className="h-4 w-4" aria-hidden />
                    Filters
                    {activeFilters.length > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-forest px-1.5 text-xs font-semibold tabular-nums text-white">
                        {activeFilters.length}
                      </span>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side="bottom" tone="light" title="Filters" className="lg:hidden">
                  <div className="space-y-5 px-6 pb-4 pt-2">{filterFields("trek-sheet")}</div>
                  {/* Sticky footer: the result count is the button, so the sheet never hides what a change did. */}
                  <div className="sticky bottom-0 mt-auto flex items-center gap-3 border-t border-slate-200 bg-white px-6 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
                    <Button variant="ghost" onClick={clearFilters} className="shrink-0">
                      Clear all
                    </Button>
                    <SheetClose asChild>
                      <Button variant="lime" className="flex-1">
                        {filtered.length === 0 ? "No treks match" : `Show ${filtered.length} ${filtered.length === 1 ? "trek" : "treks"}`}
                      </Button>
                    </SheetClose>
                  </div>
                </SheetContent>
              </Sheet>
              <Select aria-label="Sort treks" value={sort} onChange={(e) => setSort(e.target.value)} wrapperClassName="min-w-0 flex-1 sm:flex-none" className="truncate whitespace-nowrap max-sm:text-sm sm:w-64">
                {SORT_OPTIONS.map((s) => <option key={s} value={s}>{SORT_LABELS[s] ?? s}</option>)}
              </Select>
            </div>

            <div role="group" aria-label="Quick picks" className="-mx-4 -mt-2 mb-6 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
              {quickPicks.map((q) => (
                <button
                  key={q.label}
                  type="button"
                  aria-pressed={q.on}
                  onClick={q.toggle}
                  className={cn(
                    "min-h-11 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss",
                    q.on ? "border-forest bg-forest text-white" : "border-slate-200 bg-card text-slate-700 hover:border-moss/50 hover:text-forest"
                  )}
                >
                  {q.label}
                </button>
              ))}
            </div>

            <h2 className="sr-only">Treks</h2>
            <div aria-live="polite">
              <AnimatePresence initial={false}>
                {undo && activeFilters.length === 0 && (
                  <motion.div
                    key="undo"
                    initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, height: 0 }}
                    animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, height: "auto" }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, height: 0 }}
                    transition={transition("base")}
                    className="overflow-hidden"
                  >
                    <div className="-mt-2 mb-6 flex items-center gap-3 text-sm text-slate-600">
                      Filters cleared.
                      <Button variant="outline" size="sm" onClick={restoreFilters}>
                        Undo
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {activeFilters.length > 0 && (
              <div className="-mt-2 mb-6 flex flex-wrap items-center gap-2" aria-label="Active filters">
                {activeFilters.map((f) => (
                  <button
                    key={f.label}
                    type="button"
                    onClick={f.clear}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-forest/15 bg-glacier px-3 text-sm font-medium text-forest transition-colors duration-150 ease-out hover:bg-sage/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss"
                  >
                    {f.label}
                    <span aria-hidden>×</span>
                    <span className="sr-only">(remove filter)</span>
                  </button>
                ))}
              </div>
            )}

            {filtered.length === 0 ? (
              <EmptyState
                className="rounded-2xl border border-dashed border-slate-200 py-16"
                icon={<SearchX />}
                title="No treks match your filters."
                action={<Button variant="outline" onClick={clearFilters}>Clear all filters</Button>}
              />
            ) : (
              // The first trek runs wide on desktop; the rest sit two across. Only when the rest fill
              // whole rows: with an even count the wide card would leave one smaller card beside it.
              // When a filter changes, the cards that stay glide to their new places and the rest fade out,
              // so it's clear what changed. No animation on first paint (initial={false}).
              <div className={cn("grid grid-cols-1 gap-x-6 gap-y-8 md:grid-cols-2 lg:gap-x-8 lg:gap-y-10", view === "list" && "max-sm:gap-y-3")}>
                <AnimatePresence initial={false} mode="popLayout">
                  {filtered.map((trek, i) => {
                    const featured = i === 0 && filtered.length % 2 === 1;
                    return (
                      <motion.div
                        key={trek.id}
                        layout={reduceMotion ? false : "position"}
                        initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: reduceMotion ? 1 : 0.97, transition: transition("fast", "inOut") }}
                        transition={{ ...transition("slow"), layout: transition("slow") }}
                        className={cn(featured && "md:col-span-2")}
                      >
                        <TrekRow trek={trek} className={view === "list" ? "sm:hidden" : "hidden"} />
                        <div className={cn(view === "list" && "max-sm:hidden")}>
                          <TrekCard trek={trek} featured={featured} />
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </section>
      {/* Restricted-area treks: moved here from the home page in the Dec 2026 redesign. */}
      {/* Its swipe rail bleeds past the edge on purpose; clip it here as the home page did. */}
      <div className="overflow-x-clip">
        <UnlockRestrictedUttarakhand />
      </div>
      <EnquireTab subject="a trek" kind="trek" heading="Not sure which trek?" message="I'd like help choosing a trek: dates, price and availability." />
    </main>
  );
}

/** Phones: switch the list between compact rows and full photo cards. */
function ViewToggle({ view, onChange, reduce }: { view: "list" | "photos"; onChange: (v: "list" | "photos") => void; reduce: boolean }) {
  const options = [
    { id: "list" as const, label: "List", icon: <List className="h-4 w-4" aria-hidden /> },
    { id: "photos" as const, label: "Photos", icon: <Images className="h-4 w-4" aria-hidden /> },
  ];
  return (
    <div role="group" aria-label="Show treks as" className="flex shrink-0 rounded-xl bg-slate-100 p-1 sm:hidden">
      {options.map((o) => {
        const on = view === o.id;
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.id)}
            className={cn(
              "relative flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss",
              on ? "text-forest" : "text-slate-600"
            )}
          >
            {on && (
              <motion.span
                layoutId={reduce ? undefined : "trek-view-pill"}
                transition={SPRING.pill}
                className="glass-pill-frost absolute inset-0 -z-0 rounded-lg"
                aria-hidden
              />
            )}
            <span className="relative flex items-center gap-1.5">
              {o.icon}
              {/* Icons only on the narrowest phones, so the switch clears the Enquire tab. */}
              <span className="max-[359px]:sr-only">{o.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Compact trek row for phones (the /treks list view): thumbnail, name, the three key numbers and
 * the price, about 120px tall instead of a 470px photo card. The whole row is the link.
 */
function TrekRow({ trek, className }: { trek: Trek; className?: string }) {
  return (
    <Link
      href={`/treks/${trek.slug}`}
      className={cn(
        "group flex items-stretch gap-3 rounded-2xl bg-card p-2 ring-1 ring-slate-200 transition-shadow duration-150 ease-out hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss",
        className
      )}
    >
      <div className="relative w-[6.5rem] shrink-0 self-stretch overflow-hidden rounded-xl bg-navy-deep">
        {trek.image ? (
          <SmartImage src={trek.image} alt="" sizes="112px" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <NoPhoto className="absolute inset-0 h-full w-full" profile={trek.elevationProfile} />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col py-1 pr-1">
        <p className="text-xs text-muted"><SeasonNow trek={trek} /></p>
        <h3 className="mt-0.5 line-clamp-2 font-heading text-lg font-medium leading-tight text-foreground">{trek.name}</h3>
        <p className="mt-1 text-[13px] tabular-nums text-slate-600">
          {trek.days} days · {trek.maxAltitude.toLocaleString("en-IN")} m · {trek.difficulty}
        </p>
        <p className="mt-auto pt-1.5 text-sm text-slate-600">
          <span className="font-semibold text-foreground"><Price inr={trek.price} /></span> per person
        </p>
      </div>
    </Link>
  );
}

/**
 * The site's signature trek card, also used by the trek hub pages (src/components/TrekHub.tsx).
 * Photo first and edge to edge (or the trek's own altitude line when it has no photo), the name in
 * Fraunces over a bottom scrim, highest point and days as the big numerals. The whole card is the link.
 * Sizes follow the card's own width (container queries), so it holds in one, two or three columns.
 * `featured` lets it span both columns of a two-column grid and go landscape; its inside matches the other cards.
 */
export function TrekCard({ trek, featured = false }: { trek: Trek; featured?: boolean }) {
  const route = priceRoute(trek);

  return (
    <Link
      href={`/treks/${trek.slug}`}
      className={cn(
        "group @container relative block aspect-[4/5] overflow-hidden rounded-2xl bg-navy-deep ring-1 ring-slate-900/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
        featured && "md:col-span-2 md:aspect-[16/9]"
      )}
    >
      {trek.image ? (
        <SmartImage
          src={trek.image}
          alt={trek.name}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      ) : (
        <NoPhoto className="absolute inset-0 h-full w-full" profile={trek.elevationProfile} label={trek.region} />
      )}

      {/* Bottom scrim: the card's text always sits on solid navy-to-clear, whatever the photo. */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[80%] bg-gradient-to-t from-navy-deep via-navy-deep/80 to-transparent" />

      {/* Ratings removed from UI until verified review collection exists. */}

      {/* Same edges and layout on the wide card as on the others: the content runs the full width. */}
      <div className="absolute inset-x-0 bottom-0 z-20 p-4 @xs:p-5">
        <p className="truncate text-xs text-white/70 @xs:text-sm">{trek.location || trek.region}</p>
        <p className="mt-1 text-xs text-white/80 @xs:text-sm"><SeasonNow trek={trek} tone="dark" /></p>
        <h3 className="mt-1 font-heading text-2xl font-medium leading-[1.08] tracking-[-0.01em] text-white @xs:text-[1.75rem]">
          {trek.name}
        </h3>

        {/* The route's own altitude profile. Photo-less cards draw it large in the panel instead. */}
        {trek.image && (
          <div className="mt-3 h-9 text-white/85">
            <ElevationLine profile={trek.elevationProfile} compact />
          </div>
        )}

        <div className={cn("flex items-end gap-6 @xs:gap-8", trek.image ? "mt-3" : "mt-5")}>
          <div>
            <p className="font-heading text-3xl font-medium tabular-nums leading-none text-white @xs:text-4xl">
              {trek.maxAltitude.toLocaleString("en-IN")}
              <span className="font-nav text-sm font-normal text-white/70"> m</span>
            </p>
            <p className="mt-1.5 text-xs text-white/60">Highest point</p>
          </div>
          <div>
            <p className="font-heading text-3xl font-medium tabular-nums leading-none text-white @xs:text-4xl">
              {trek.days}
              <span className="font-nav text-sm font-normal text-white/70"> days</span>
            </p>
            <p className="mt-1.5 text-xs text-white/60">Duration</p>
          </div>
          <div className="ml-auto text-right text-xs leading-snug text-white/70 @xs:text-sm">
            <p className="text-white/90">{trek.difficulty}</p>
            <p>Max {trek.groupSize || 15}</p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/20 pt-3">
          <p className="min-w-0 text-sm text-white/70">
            <span className="text-base font-semibold text-white"><Price inr={trek.price} /></span> per person
            {route && <span className="block truncate text-xs text-white/60">{route}</span>}
          </p>
          {/* The whole card is the link, so the call to action is an arrow; its words stay for screen readers. */}
          <span className="sr-only">Reserve Spot</span>
          <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/30 text-white transition-colors duration-150 ease-out group-hover:border-white group-hover:bg-white group-hover:text-navy">
            <svg className="h-4 w-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14" /><path strokeLinecap="round" strokeLinejoin="round" d="m12 5 7 7-7 7" />
            </svg>
          </span>
        </div>
      </div>
    </Link>
  );
}
