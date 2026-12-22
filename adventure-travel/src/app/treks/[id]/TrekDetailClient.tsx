"use client";

import { useState, useEffect, useMemo, useRef, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useCurrency } from "@/contexts/CurrencyContext";
import NationalityField from "@/components/NationalityField";
import { motion, AnimatePresence, useAnimate, useReducedMotion } from "framer-motion";
import Link from "@/components/Link";
import { PrivacyNotice } from "@/components/PrivacyNotice";
import { packageGrid, priceOptions, priceRoute, type Trek } from "@/data/treks";
import { TREK_GALLERIES, isVideo, trekPhotos } from "@/data/trekGalleries";
import EnquireTab from "@/components/EnquireTab";
import RouteProfile from "@/components/RouteProfile";
import ContactPopup from "@/components/ContactPopup";
import TermsConditions from "@/components/TermsConditions";
import { QuickInfoModal, type QuickInfoId } from "@/components/QuickInfoModal";
import SmartImage from "@/components/SmartImage";
import { videoPoster } from "@/lib/videoPoster";
import { useAuth } from "@/contexts/AuthContext";
import { BackendUnavailableError, createTrekBooking } from "@/lib/auth";
import WhatsAppFallback from "@/components/WhatsAppFallback";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  Backpack,
  BadgeCheck,
  BedDouble,
  CalendarDays,
  Car,
  Check,
  ChevronRight,
  ClipboardList,
  FileCheck2,
  Flower2,
  Footprints,
  Gauge,
  GraduationCap,
  HeartPulse,
  Info,
  Leaf,
  Lock,
  Luggage,
  MapPin,
  Minus,
  Mountain,
  Phone,
  Plus,
  ShieldCheck,
  Snowflake,
  Sprout,
  Sun,
  Tent,
  Timer,
  UserCheck,
  Users,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { useDepartures, type DeparturesState } from "./useDepartures";
import {
  batchLabel, cadenceLabel, datesBadge, dayLabel, endDate, groupByMonth, isBookable, seasonStrip, seatLabel, seatStatus,
  inSeason, windowsLabel, type Departure, type SeatStatus,
} from "@/lib/departures";
import { MONTHS } from "@/lib/season";
import { DEPARTURE_CALENDAR, MONTH_HIGHLIGHTS } from "@/data/trekSeasons";
import { getTrekPackage, longestTrekDay } from "@/data/trekPackage";
import ScholarshipsTab from "./ScholarshipsTab";
import { printItinerary } from "./printItinerary";
import NoPhoto from "@/components/NoPhoto";
import WallpaperCarousel, { type WallpaperSlide } from "@/components/WallpaperCarousel";
import DetailGallery from "@/components/DetailGallery";
import Price, { PriceNote } from "@/components/Price";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Input as TextInput } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { DURATION, EASE, SPRING, transition } from "@/lib/motion";
import { SECTION_TAB, SECTION_TABS_BAR, SECTION_TABS_SCROLL } from "@/components/ui/section-tabs";
// The site's one difficulty palette (also used by QuickInfoModal and the trek cards).
import { DIFFICULTIES, DIFFICULTY_COLORS, DIFFICULTY_INK, treks } from "@/data/treks";

const SEAT_STYLE: Record<SeatStatus, { dot: string; text: string; legend: string }> = {
  available: { dot: "bg-emerald-600", text: "text-emerald-700", legend: "Available" },
  few: { dot: "bg-amber-500", text: "text-amber-700", legend: "Filling fast" },
  full: { dot: "bg-slate-400", text: "text-slate-500", legend: "Full (join the waitlist)" },
  closed: { dot: "bg-slate-300", text: "text-slate-400", legend: "Closed" },
};

const FULL_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WHATSAPP = "https://wa.me/917817912062";

const TABS = ["Overview", "Dates", "Itinerary", "T&C", "Scholarships", "Photo Gallery", "What's Included", "Packing List", "Make Reservation"] as const;
type Tab = (typeof TABS)[number];

const GALLERY_IMAGES = [
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80",
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80",
  "https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?w=600&q=80",
  // (3 Dec 2026, owner: removed photo-1501785888041, a lake with a rowing boat in the Alps.)
  "https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?w=600&q=80",
  "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=600&q=80",
  "https://images.unsplash.com/photo-1491555103944-7c647fd857e6?w=600&q=80",
  // (Also removed photo-1473116763249, a beach at sunset, which would have taken the boat's place.)
];


/** The Photo Gallery tab's media: the trek's own photos and videos, or its cover plus stock shots when it has none. */
function galleryMedia(trek: Trek): string[] {
  return TREK_GALLERIES[trek.slug] || (trek.image ? [trek.image, ...GALLERY_IMAGES.slice(0, 7)] : []);
}

/** Hero wallpaper: the gallery's photos (no videos), cover first, stock shots fetched at full-screen width. */
function getHeroSlides(trek: Trek): WallpaperSlide[] {
  const photos = galleryMedia(trek).filter((src) => !/\.(mp4|mov)$/i.test(src));
  const ordered = trek.image ? [trek.image, ...photos.filter((src) => src !== trek.image)] : photos;
  // Upgrading Unsplash widths can turn two different-size copies of one photo into the same URL,
  // so drop duplicates after it (otherwise the slideshow repeats a photo and React sees duplicate keys).
  const sources = ordered.map((src) => (src.includes("images.unsplash.com") ? src.replace(/([?&])w=\d+/, "$1w=1920") : src));
  return [...new Set(sources)].map((src) => ({ src }));
}

/** `related`: server-rendered links to other treks, shown below the page content. */
export default function TrekDetailClient({ trek, related }: { trek: Trek; related?: ReactNode }) {
  const router = useRouter();
  const { nationality } = useCurrency();
  const { user } = useAuth();
  const shouldReduceMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<Tab>("Overview");
  const [showContact, setShowContact] = useState(false);
  const [wished, setWished] = useState(false);
  const [shareMsg, setShareMsg] = useState("");
  const [payBookingId, setPayBookingId] = useState<string | null>(null);
  // Set when the booking could not be saved, so the tab shows a WhatsApp fallback instead of "Sent!".
  const [bookingIssue, setBookingIssue] = useState<string | null>(null);
  const [bookingForm, setBookingForm] = useState({
    name: "", email: "", phone: "", date: "", groupSize: "1", message: "",
    sharing: priceOptions(trek)?.[0].label ?? "",
  });
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const dates = useDepartures(trek);
  const heroSlides = useMemo(() => getHeroSlides(trek), [trek]);

  const goToTab = (tab: Tab) => {
    setActiveTab(tab);
    const idx = TABS.indexOf(tab);
    tabRefs.current[idx]?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    document.getElementById("trek-tabpanels")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Register CTA on an active departure → prefill the date and open the reservation tab.
  const registerForDate = (iso: string) => {
    setBookingForm((f) => ({ ...f, date: iso }));
    goToTab("Make Reservation");
  };

  const DRAFT_KEY = `haa:trek-draft:${trek.slug}`;
  // Restore a draft saved before a signed-out redirect to signup.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Partial<typeof bookingForm>;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setBookingForm((f) => ({
        ...f,
        ...(saved.name ? { name: saved.name } : {}),
        ...(saved.email ? { email: saved.email } : {}),
        ...(saved.phone ? { phone: saved.phone } : {}),
        ...(saved.date ? { date: saved.date } : {}),
        ...(saved.groupSize ? { groupSize: saved.groupSize } : {}),
        ...(saved.message ? { message: saved.message } : {}),
        ...(saved.sharing ? { sharing: saved.sharing } : {}),
      }));
      sessionStorage.removeItem(DRAFT_KEY);
      setActiveTab("Make Reservation");
    } catch {
      /* best-effort restore only */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleBookingSubmit = async () => {
    if (!user) {
      // Save the form so signup/login doesn't lose it, then return here after auth.
      try {
        sessionStorage.setItem(DRAFT_KEY, JSON.stringify(bookingForm));
      } catch {
        /* ignore storage failures */
      }
      const next = encodeURIComponent(`/treks/${trek.slug}`);
      router.push(`/signup?next=${next}`);
      return;
    }
    setPayBookingId(null);
    const room = bookingForm.sharing ? `${trek.packages ? "Package" : "Room"}: ${bookingForm.sharing}\n` : "";
    setBookingIssue(null);
    try {
      // The server prices and stores the booking (specs/001-persistent-backend, FR-016).
      const created = await createTrekBooking({
        trekSlug: trek.slug,
        date: bookingForm.date,
        groupSize: bookingForm.groupSize,
        roomSharing: bookingForm.sharing || undefined,
        nationality,
        message: bookingForm.message,
      });
      if (!created.quoteRequired) setPayBookingId(created.bookingId);
    } catch (err) {
      // Not saved — never show a false success (FR-061). The WhatsApp hand-off below still opens.
      setBookingIssue(
        err instanceof BackendUnavailableError
          ? "We couldn't save your request online right now."
          : err instanceof Error
            ? err.message
            : "We couldn't save your request online."
      );
    }
    const text = encodeURIComponent(
      `Hi! I'm ${bookingForm.name || "a trekker"}. I'd like to book the ${trek.name}.\nDate: ${bookingForm.date}\nGroup: ${bookingForm.groupSize}\n${room}Phone: ${bookingForm.phone}\nMessage: ${bookingForm.message || ""}`
    );
    window.open(`https://wa.me/917817912062?text=${text}`, "_blank");
  };

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: `${trek.name} | Himalayan Arc Adventure`, text: trek.blurb, url });
        return;
      } catch {
        /* user dismissed the share sheet — fall through to copy */
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareMsg("Link copied!");
    } catch {
      setShareMsg("Couldn't copy link");
    }
    setTimeout(() => setShareMsg(""), 2000);
  };

  const onTabKeyDown = (e: React.KeyboardEvent, index: number) => {
    const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    let next = index;
    if (e.key === "ArrowRight") next = (index + 1) % TABS.length;
    else if (e.key === "ArrowLeft") next = (index - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    setActiveTab(TABS[next]);
    tabRefs.current[next]?.focus();
  };

  return (
    <main id="main" className="min-h-screen bg-background">
      {/* Breadcrumb */}
      <div className="bg-slate-50 dark:bg-surface pt-20">
        <div className="max-w-7xl mx-auto px-4 py-0.5 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 text-sm text-muted" aria-label="Breadcrumb">
            <Link href="/" className="inline-flex min-h-11 items-center hover:text-emerald-600 transition-colors">Home</Link>
            <span aria-hidden>/</span>
            <Link href="/treks" className="inline-flex min-h-11 items-center hover:text-emerald-600 transition-colors">Treks</Link>
            <span aria-hidden>/</span>
            <span className="text-foreground font-medium">{trek.name}</span>
          </nav>
        </div>
      </div>

      {/* Hero Banner — wallpaper slideshow of the trek's photos */}
      <WallpaperCarousel
        slides={heroSlides}
        label={`Photos from the ${trek.name}`}
        controls="top"
        className="frame h-[50vh] min-h-[350px]"
        scrimClassName="bg-gradient-to-t from-black/80 via-black/40 to-black/20"
        fallback={<NoPhoto className="w-full h-full" profile={trek.elevationProfile} />}
      >
        {/* Wishlist & Share */}
        <div className="absolute top-6 right-6 flex items-center gap-3">
          {shareMsg && (
            <motion.span
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={transition("base")}
              className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-800 shadow-sm"
              role="status"
            >
              {shareMsg}
            </motion.span>
          )}
          <button
            onClick={() => setWished((w) => !w)}
            aria-pressed={wished}
            aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
            className="w-11 h-11 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors duration-150 ease-out"
          >
            <svg className={`w-5 h-5 transition-transform duration-150 ease-out motion-reduce:transition-none ${wished ? "scale-110 text-red-400" : ""}`} fill={wished ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
            </svg>
          </button>
          <button
            onClick={handleShare}
            aria-label="Share this trek"
            className="w-11 h-11 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors duration-150 ease-out"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
            </svg>
          </button>
        </div>

        {/* Hero Content */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-3 mb-3">
              <span
                className="px-3 py-1 text-white text-xs font-bold rounded-full"
                style={{ backgroundColor: DIFFICULTY_INK[trek.difficulty] }}
              >
                {trek.difficulty}
              </span>

            </div>
            <h1 className="text-3xl md:text-5xl font-bold text-white mb-2">{trek.name}</h1>
            <p className="flex flex-wrap items-center gap-2 text-white/80">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {trek.location || trek.region}
              {trek.startsFrom && (
                <span className="ml-1 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-semibold text-white backdrop-blur-sm">
                  Starts from {trek.startsFrom}
                </span>
              )}
            </p>
          </div>
        </div>
      </WallpaperCarousel>

      {/* The four facts people check first, as one spec strip (Apple-style: big figure, small
          label, hairlines between), not four icon cards. The fact list below has the detail. */}
      <section aria-label="Trek at a glance">
        <div className="max-w-7xl mx-auto px-4 py-5 sm:px-6 lg:px-8">
          <TrekSpecs trek={trek} />
        </div>
      </section>

      {/* Main Content + Sticky Sidebar */}
      <div className="max-w-7xl mx-auto px-4 pt-8 pb-28 sm:px-6 lg:px-8 lg:pb-16">
        {/* Sticky section tabs: a floating bar inside the content edges (see ui/section-tabs) */}
        <div className={SECTION_TABS_BAR}>
          <div className={SECTION_TABS_SCROLL}>
            <div role="tablist" aria-label="Trek details" className="flex min-w-max gap-0.5">
              {TABS.map((tab, index) => (
                <button
                  key={tab}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  role="tab"
                  id={`trek-tab-${index}`}
                  aria-selected={activeTab === tab}
                  aria-controls={`trek-tabpanel-${index}`}
                  tabIndex={activeTab === tab ? 0 : -1}
                  onClick={() => goToTab(tab)}
                  onKeyDown={(e) => onTabKeyDown(e, index)}
                  className={cn(SECTION_TAB, activeTab === tab ? "text-white" : "text-slate-600 hover:text-slate-900")}
                >
                  {/* the pill slides to the chosen tab */}
                  {activeTab === tab && (
                    <motion.span
                      layoutId="trek-tab-pill"
                      transition={shouldReduceMotion ? { duration: 0 } : SPRING.pill}
                      aria-hidden
                      className="glass-pill absolute inset-0 -z-10 rounded-xl"
                    />
                  )}
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left: Tab Content */}
          <div className="lg:w-2/3">
            {/* Tab Content: every panel is in the static HTML so search engines can read the
                itinerary, inclusions and packing list; inactive panels are `hidden`. */}
            <div id="trek-tabpanels" className="scroll-mt-36">
              {TABS.map((tab, index) => (
                <TabPanel key={tab} index={index} active={activeTab === tab} reduceMotion={!!shouldReduceMotion}>
                  {tab === "Overview" && <OverviewTab trek={trek} onNav={goToTab} />}
                  {tab === "Dates" && <DatesTab trek={trek} dates={dates} onRegister={registerForDate} />}
                  {tab === "Itinerary" && (
                    <ItineraryTab
                      key={trek.slug}
                      trek={trek}
                      onChoosePackage={(sharing) => {
                        if (sharing) setBookingForm((form) => ({ ...form, sharing }));
                        goToTab("Make Reservation");
                      }}
                    />
                  )}
                  {tab === "T&C" && <TermsConditions />}
                  {tab === "Photo Gallery" && <GalleryTab trek={trek} />}
                  {tab === "Scholarships" && <ScholarshipsTab trek={trek} />}
                  {tab === "What's Included" && <IncludedTab trek={trek} onNav={goToTab} />}
                  {tab === "Packing List" && <PackingListTab />}
                  {tab === "Make Reservation" && (
                    <ReservationTab
                      trek={trek}
                      dates={dates}
                      form={bookingForm}
                      setForm={setBookingForm}
                      onSubmit={handleBookingSubmit}
                      bookingIssue={bookingIssue}
                      // Online payment needs Supabase (the booking row) and a numeric group size to price.
                      payHref={
                        payBookingId && isSupabaseConfigured && /^\d+$/.test(bookingForm.groupSize)
                          ? `/checkout?booking=${payBookingId}`
                          : undefined
                      }
                    />
                  )}
                </TabPanel>
              ))}
            </div>
          </div>

          {/* Right: Sticky Sidebar */}
          <div className="lg:w-1/3">
            {/* Taller than the screen (picker + inclusions + contact), so on desktop the column scrolls on its own
                while it sticks; otherwise its lower half stays out of view until the end of the page. */}
            <div className="space-y-6 lg:sticky lg:top-[9rem] lg:-mx-3 lg:max-h-[calc(100dvh-10rem)] lg:overflow-y-auto lg:px-3 lg:pb-4 lg:[scrollbar-width:thin]">
              {/* Booking Card */}
              <BookingCard
                trek={trek}
                dates={dates}
                onViewDates={() => goToTab("Dates")}
                onContact={() => setShowContact(true)}
                onNav={(tab) => goToTab(tab)}
                selected={bookingForm.sharing}
                onSelect={(sharing) => setBookingForm((form) => ({ ...form, sharing }))}
                onChoose={(sharing) => {
                  setBookingForm((form) => ({ ...form, sharing }));
                  goToTab("Make Reservation");
                  // Put the cursor in the form so the jump is obvious (after the tab panel scrolls in).
                  setTimeout(() => document.getElementById("res-name")?.focus({ preventScroll: true }), 450);
                }}
              />

              {/* Elevation Profile Mini */}
              <div className="bg-white dark:bg-card rounded-2xl border border-slate-200 dark:border-white/10 p-5 sm:p-6">
                <h4 className="text-lg font-semibold text-foreground mb-3">Elevation Profile</h4>
                <RouteProfile profile={trek.elevationProfile} itinerary={trek.itinerary} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {related}

      {/* Phones: a floating forest-glass booking bar (Alpine Liquid Glass), inset from the edges. */}
      <div
        data-fixed-bottom-bar
        className="glass-forest fixed inset-x-2 bottom-2 z-40 rounded-[20px] lg:hidden"
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="flex items-center gap-2 p-2">
          <div className="min-w-0 flex-shrink-0 pl-2 leading-tight">
            <div className="text-[11px] leading-none text-white/70">From</div>
            <div className="mt-1 text-[17px] font-bold leading-none tabular-nums text-white"><Price inr={trek.price} /></div>
          </div>
          <Button
            variant="ghost"
            onClick={() => setShowContact(true)}
            className="liquid-glass-clear ml-auto h-10 flex-shrink-0 rounded-xl border border-white/25 bg-white/10 px-3.5 text-white before:opacity-60 hover:bg-white/15 dark:text-white"
          >
            Ask
          </Button>
          <Button variant="lime" onClick={() => goToTab("Dates")} className="h-10 min-w-0 flex-shrink rounded-xl px-4 font-bold focus-visible:ring-offset-forest">
            <span className="truncate">Check dates</span>
          </Button>
        </div>
      </div>

      <ContactPopup
        open={showContact}
        onClose={() => setShowContact(false)}
        requesterName={bookingForm.name.trim() || user?.user_metadata?.full_name}
        defaultMessage={`I'd like details about the ${trek.name} trek. Please share available dates and booking details.`}
      />

      <EnquireTab subject={trek.name} kind="trek" photos={trekPhotos(trek)} />
    </main>
  );
}

/**
 * One tab's panel. All panels stay mounted (their text is in the static HTML for crawlers,
 * and form/gallery state survives tab switches); inactive ones are `hidden`, so their lazy
 * images and videos don't load until shown. The fade-in runs only when a panel is switched
 * to after load, never on first paint, and not at all with reduced motion.
 */
function TabPanel({ index, active, reduceMotion, children }: { index: number; active: boolean; reduceMotion: boolean; children: ReactNode }) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const wasActive = useRef(active);

  useEffect(() => {
    if (active && !wasActive.current && !reduceMotion && scope.current) {
      animate(scope.current, { opacity: [0, 1], y: [10, 0] }, { duration: DURATION.base, ease: EASE.out });
    }
    wasActive.current = active;
  }, [active, reduceMotion, animate, scope]);

  return (
    <div
      ref={scope}
      id={`trek-tabpanel-${index}`}
      role="tabpanel"
      aria-labelledby={`trek-tab-${index}`}
      tabIndex={0}
      hidden={!active}
      className="focus:outline-none"
    >
      {children}
    </div>
  );
}

/* ─── Booking / Cost Breakup Card ─── */
const DATES_BADGE = {
  open: { label: "Dates Open", tone: "emerald" },
  filling: { label: "Filling Fast", tone: "amber" },
  waitlist: { label: "Join Waitlist", tone: "slate" },
} as const;

/** Pickup tabs × occupancy toggle for treks whose packages carry room sharing (Kuari Pass). */
function PackagePicker({
  trek,
  selected,
  onSelect,
  onChoose,
}: {
  trek: Trek;
  /** The package label chosen in the reservation form; the picker shows and changes that one. */
  selected: string;
  onSelect: (label: string) => void;
  onChoose: (label: string) => void;
}) {
  const grid = packageGrid(trek)!;
  const current = trek.packages!.find((p) => p.label === selected) ?? trek.packages![0];
  const pickup = current.from;
  const sharing = current.sharing ?? "";
  const pick = (from: string, share: string) => {
    const next = trek.packages!.find((p) => p.from === from && (p.sharing ?? "") === share);
    if (next) onSelect(next.label);
  };
  const pkg = current;
  const reduceMotion = useReducedMotion();
  const pill = (active: boolean) =>
    cn(
      "min-h-9 rounded-full px-3 text-sm font-semibold transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss",
      "relative z-0",
      active ? "text-white" : "text-slate-600 hover:bg-glacier/60 dark:text-slate-300 dark:hover:bg-white/5"
    );

  return (
    <div className="mb-4 rounded-xl bg-slate-50 p-3.5 text-sm ring-1 ring-slate-200/80 dark:bg-white/5 dark:ring-white/10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold text-foreground">Occupancy</span>
        <div className="flex gap-1 rounded-full bg-white p-1 ring-1 ring-slate-200 dark:bg-card dark:ring-white/10">
          {grid.sharings.map((s) => (
            <button key={s} type="button" aria-pressed={s === sharing} onClick={() => pick(pickup, s)} className={pill(s === sharing)}>
              {/* The glass pill slides between Triple and Double. */}
              {s === sharing && (
                <motion.span
                  layoutId={reduceMotion ? undefined : "occupancy-pill"}
                  transition={SPRING.pill}
                  aria-hidden
                  className="glass-pill absolute inset-0 -z-10 rounded-full"
                />
              )}
              {s.replace(/ sharing$/i, "")}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-3 font-semibold text-foreground">Pickup and drop</p>
      <div className="mt-1.5 grid gap-1.5">
        {grid.pickups.map((from) => (
          <button
            key={from}
            type="button"
            aria-pressed={from === pickup}
            onClick={() => pick(from, sharing)}
            className={cn(
              "min-h-11 rounded-xl px-3 py-2 text-left font-medium ring-1 transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss",
              from === pickup
                ? "bg-glacier/60 text-forest ring-moss dark:bg-white/10 dark:text-emerald-200"
                : "bg-white text-slate-700 ring-slate-200 hover:ring-moss/40 dark:bg-card dark:text-slate-200 dark:ring-white/10"
            )}
          >
            {from}
          </button>
        ))}
      </div>
      {pkg && (
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-200/80 pt-3 dark:border-white/10">
          <span className="text-slate-700 dark:text-slate-200">Trek · {sharing}</span>
          <span className="text-lg font-bold text-foreground tabular-nums"><Price inr={pkg.price} /></span>
        </div>
      )}
      {pkg && (
        <Button type="button" className="mt-3 w-full" onClick={() => onChoose(pkg.label)}>
          Book this option
        </Button>
      )}
    </div>
  );
}

function BookingCard({
  trek,
  dates,
  onViewDates,
  onContact,
  onNav,
  selected,
  onSelect,
  onChoose,
}: {
  trek: Trek;
  dates: DeparturesState;
  onViewDates: () => void;
  onContact: () => void;
  onNav: (tab: Tab) => void;
  selected: string;
  onSelect: (sharing: string) => void;
  onChoose: (sharing: string) => void;
}) {
  // The price and route on the card follow the option picked (here or in the reservation form).
  const chosen = priceOptions(trek)?.find((o) => o.label === selected);
  const chosenPkg = trek.packages?.find((p) => p.label === selected);
  const shownPrice = chosen?.price ?? trek.price;
  const shownRoute = chosenPkg
    ? /,| or /.test(chosenPkg.from) ? `Pickup and drop: ${chosenPkg.from}` : `${chosenPkg.from} to ${chosenPkg.from}`
    : priceRoute(trek);
  // Ratings removed from UI until verified review collection exists.

  // Kept after closing (open: false) so the dialog can animate out with its content.
  const [includedInfo, setIncludedInfo] = useState<{ id: QuickInfoId; open: boolean } | null>(null);

  // Only real batches earn a badge; none listed (or not loaded yet) shows none.
  const badgeKind = datesBadge(dates.departures);
  const badge = badgeKind ? DATES_BADGE[badgeKind] : null;
  const nextBatch = dates.departures.find(isBookable);

  const INCLUDED_UI: { icon: string; tone: Tone; label: string; info: QuickInfoId }[] = [
    { icon: "tent", tone: "amber", label: trek.stay?.label ?? "Twin Sharing Tent Accommodation", info: "inc-tent" },
    { icon: "card", tone: "sky", label: "All Permits & Entry Fees", info: "inc-permits" },
    { icon: "med", tone: "emerald", label: "Daily Medical & Safety Check-ups", info: "inc-medical" },
    { icon: "meal", tone: "orange", label: "Freshly Cooked Meals on Trail", info: "inc-meals" },
  ];

  const BOOKING_ICONS: Record<string, LucideIcon> = {
    tent: Tent,
    card: FileCheck2,
    med: HeartPulse,
    meal: UtensilsCrossed,
    taxi: Car,
    backpack: Backpack,
    bed: BedDouble,
  };
  const icon = (name: string, cls: string) => {
    if (name === "star") {
      return (
        <svg className={`text-moss shrink-0 ${cls}`} width="14" height="14" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
          <path d="M9.05 2.93c.3-.92 1.6-.92 1.9 0l1.4 4.32a1 1 0 00.95.69h4.56c.97 0 1.37 1.24.59 1.81l-3.69 2.68a1 1 0 00-.36 1.12l1.4 4.32c.3.92-.75 1.69-1.54 1.12l-3.68-2.68a1 1 0 00-1.18 0l-3.68 2.68c-.79.57-1.85-.2-1.55-1.12l1.4-4.32a1 1 0 00-.36-1.12L2 9.75c-.78-.57-.38-1.81.6-1.81h4.55a1 1 0 00.95-.69l1.4-4.32z" />
        </svg>
      );
    }
    const Icon = BOOKING_ICONS[name];
    return Icon ? <Icon className={cn("shrink-0", cls)} strokeWidth={1.75} aria-hidden /> : null;
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xl shadow-forest/10 dark:border-emerald-500/30 dark:bg-card">
      <div className="sr-only">Trek cost details</div>

      {/* Price header */}
      <div className="relative z-10 border-b border-slate-200/70 bg-glacier/45 px-5 pb-5 pt-5 sm:px-6 sm:pt-6 dark:border-white/10 dark:from-emerald-500/10 dark:via-transparent dark:to-sky-500/5">
        <div className="flex items-start justify-between gap-3">
          <h4 className="text-lg font-semibold tracking-[-0.01em] text-foreground">Trek Cost</h4>
          {badge && <Badge tone={badge.tone} className="shrink-0">{badge.label}</Badge>}
        </div>

        <div className="mt-3">
          <div className="mt-1 flex flex-wrap items-baseline gap-x-1.5">
            {priceOptions(trek) && !chosen && <span className="text-sm text-muted">From</span>}
            <span className="text-5xl font-bold tracking-tight text-foreground tabular-nums"><Price inr={shownPrice} /></span>
            <span className="text-sm text-muted">/ person</span>
          </div>
          {shownRoute && (
            <p className="mt-3 flex w-fit items-center gap-1 rounded-full bg-white/80 px-3 py-1 text-sm font-semibold text-slate-700 ring-1 ring-moss/25 dark:bg-white/5 dark:text-slate-200 dark:ring-emerald-500/30">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-moss" strokeWidth={2} aria-hidden />
              <span className="sr-only">Price covers </span>
              {shownRoute}
            </p>
          )}
          {chosen && priceOptions(trek)!.length > 1 && <p className="mt-2 text-xs text-muted">{chosen.label}</p>}
          <PriceNote inr={shownPrice} className="mt-2 text-muted" />
        </div>
      </div>

      <div className="relative z-10 p-5 pt-4 sm:p-6 sm:pt-5">
        {packageGrid(trek) ? (
          <PackagePicker trek={trek} selected={selected} onSelect={onSelect} onChoose={onChoose} />
        ) : priceOptions(trek) && (
          <ul className="mb-4 divide-y divide-slate-200/80 overflow-hidden rounded-xl bg-slate-50 text-sm ring-1 ring-slate-200/80 dark:divide-white/10 dark:bg-white/5 dark:ring-white/10">
            {priceOptions(trek)!.map((r) => (
              <li key={r.label} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                <span className="text-slate-700 dark:text-slate-200">
                  {r.label} <span className="text-xs text-muted">· {trek.packages ? "pickup and drop" : r.detail}</span>
                </span>
                <span className="font-bold text-foreground tabular-nums"><Price inr={r.price} /></span>
              </li>
            ))}
          </ul>
        )}

      {/* Included */}
      <div className="relative z-10 mt-5">
        <p className="mb-2.5 mt-5 text-sm font-semibold text-foreground">What&apos;s Included</p>
        <ul className="space-y-2.5">
          {INCLUDED_UI.map((item) => (
            <li key={item.label} className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-200">
              <span className={cn("flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ring-1", TILE_TONES[item.tone])}>
                {icon(item.icon, "h-5 w-5")}
              </span>
              <span className="flex-1 break-words">{item.label}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIncludedInfo({ id: item.info, open: true })}
                aria-label={`More about ${item.label}`}
                className="-my-1 -mr-2 h-11 w-11 flex-shrink-0 text-moss hover:bg-glacier/60 hover:text-forest dark:text-emerald-400 dark:hover:bg-white/10"
              >
                <Info className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
        {includedInfo && (
          <QuickInfoModal
            id={includedInfo.id}
            open={includedInfo.open}
            label={INCLUDED_UI.find((i) => i.info === includedInfo.id)?.label ?? "Included"}
            trek={trek}
            onClose={() => setIncludedInfo((s) => s && { ...s, open: false })}
          />
        )}
        {nextBatch && (
          <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-xl bg-glacier/50 px-3 py-2.5 text-sm ring-1 ring-moss/15 dark:bg-white/10 dark:ring-emerald-500/20">
            <CalendarDays className="h-4 w-4 shrink-0 text-moss" aria-hidden />
            <span className="text-xs font-semibold text-muted">Next departure</span>
            <span className="font-semibold text-foreground">{batchLabel(nextBatch.start, trek.days)}</span>
            {DEPARTURE_CALENDAR[trek.slug] ? (
              <span className="text-xs font-bold text-moss">{cadenceLabel(DEPARTURE_CALENDAR[trek.slug])}</span>
            ) : (
              <span className={`text-xs font-bold ${SEAT_STYLE[seatStatus(nextBatch)].text}`}>{seatLabel(nextBatch)}</span>
            )}
          </p>
        )}
        <Button
          variant="outline"
          size="lg"
          onClick={onViewDates}
          className="mt-4 w-full font-bold text-foreground shadow-sm hover:border-moss/40 hover:bg-glacier/60"
        >
          View full package &amp; dates
        </Button>
        {/* Three quick doors into the detail tabs */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          {(
            [
              { tab: "What's Included" as Tab, label: "Inclusions & Exclusions", icon: ClipboardList, tone: "emerald" as Tone },
              { tab: "T&C" as Tab, label: "Terms & Conditions", icon: ShieldCheck, tone: "sky" as Tone },
              { tab: "Scholarships" as Tab, label: "Scholarships & Waivers", icon: GraduationCap, tone: "amber" as Tone },
            ]
          ).map((box) => (
            <button
              key={box.tab}
              onClick={() => onNav(box.tab)}
              className="group flex flex-col items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-1.5 py-3 text-center transition-[color,background-color,border-color,transform] duration-150 ease-out hover:-translate-y-0.5 hover:border-moss/40 hover:bg-glacier/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-white/10 dark:bg-card dark:hover:bg-emerald-950/30"
            >
              <span
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ring-1 transition-transform duration-200 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100",
                  TILE_TONES[box.tone]
                )}
              >
                <box.icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
              </span>
              <span className="text-[11px] font-bold leading-tight text-foreground">{box.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="my-6 h-px w-full bg-slate-200 dark:bg-white/10" />

      {/* Optional extras */}
      <div className="relative z-10 mt-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/5">
        <p className="mb-2 text-sm font-semibold text-foreground">Optional</p>
        <ul className="space-y-2.5">
          <li className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-200">
            <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 ring-1 ring-slate-200/70 dark:bg-white/5 dark:text-slate-300 dark:ring-white/10">
              {icon("backpack", "h-5 w-5")}
            </span>
            <span>
              Backpack Offloading: <span className="font-bold text-foreground">avail on request, extra cost</span>
            </span>
          </li>
          <li className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-200">
            <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 ring-1 ring-slate-200/70 dark:bg-white/5 dark:text-slate-300 dark:ring-white/10">
              {icon("bed", "h-5 w-5")}
            </span>
            <span>
              Single Tent / Hotel Room Occupancy: <span className="font-bold text-foreground">on request, extra cost</span>
            </span>
          </li>
        </ul>
      </div>

      {/* Trust row */}
      <div className="relative z-10 mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-[13px] font-semibold leading-snug text-slate-600 ring-1 ring-slate-200/70 dark:bg-white/5 dark:text-slate-300 dark:ring-white/10">
        <div className="flex items-start gap-2">
          <Lock className="mt-px h-4 w-4 shrink-0 text-moss" strokeWidth={2} aria-hidden />
          <span>Secure payment</span>
        </div>
        <div className="flex items-start gap-2">
          <BadgeCheck className="mt-px h-4 w-4 shrink-0 text-moss" strokeWidth={2} aria-hidden />
          <span>Pay 30% advance or in full</span>
        </div>
      </div>

      {/* Call experts */}
      <div className="relative z-10 mt-5 rounded-2xl bg-glacier/50 p-4 text-center ring-1 ring-moss/15 dark:bg-white/5 dark:ring-white/10">
        <p className="flex items-center justify-center gap-2.5 text-base font-semibold text-foreground">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-moss ring-1 ring-moss/15 dark:bg-white/10 dark:text-emerald-300 dark:ring-white/10">
            <Phone className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden />
          </span>
          Call Our Trek Team
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-1 text-sm text-slate-800 dark:text-slate-200">
          <a href="tel:+917817912062" className="inline-flex min-h-11 items-center rounded-xl px-2.5 font-semibold tabular-nums transition-colors duration-150 ease-out hover:bg-glacier hover:underline dark:hover:bg-white/10">+91 78179 12062</a>
          <span className="h-4 w-px bg-slate-900/30 dark:bg-white/30" aria-hidden />
          <a href="tel:+918650561564" className="inline-flex min-h-11 items-center rounded-xl px-2.5 font-semibold tabular-nums transition-colors duration-150 ease-out hover:bg-glacier hover:underline dark:hover:bg-white/10">+91 86505 61564</a>
        </div>
      </div>

      {/* CTA */}
      <div className="relative z-10 mt-4 space-y-2">
        <Button size="lg" variant="lime" onClick={onViewDates} className="h-12 w-full text-base shadow-lg shadow-forest/15">
          View All Dates &amp; Register
        </Button>
        <Button
          variant="outline"
          size="lg"
          onClick={onContact}
          className="w-full border-2 border-moss text-moss hover:bg-glacier/60 dark:border-emerald-600 dark:text-emerald-400 dark:hover:bg-emerald-950/30"
        >
          Request Information
        </Button>
      </div>
      </div>
    </div>
  );
}

/* ─── Stat Card ─── */
/** "Sep–Jun (snow Dec–Mar)" → ["Sep–Jun", "snow Dec–Mar"]. */
const splitSeason = (season: string): [string, string | undefined] => {
  const m = season.match(/^(.*?)\s*\((.*)\)\s*$/);
  return m ? [m[1], m[2]] : [season, undefined];
};

function TrekSpecs({ trek }: { trek: Trek }) {
  const [season, seasonNote] = splitSeason(trek.bestSeason);
  const specs: { label: string; value: string; unit?: string; note?: string }[] = [
    { label: "Duration", value: String(trek.days), unit: trek.days === 1 ? "day" : "days" },
    {
      label: "Highest point",
      value: trek.maxAltitude.toLocaleString("en-IN"),
      unit: "m",
      note: `${Math.round(trek.maxAltitude * 3.28084).toLocaleString("en-IN")} ft`,
    },
    { label: "Group size", value: String(trek.groupSize ?? 15), unit: "max" },
    { label: "Best season", value: season, note: seasonNote },
  ];
  return (
    <dl className="grid grid-cols-2 overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:border-white/10 dark:bg-surface md:grid-cols-4">
      {specs.map((s, i) => (
        <div
          key={s.label}
          className={cn(
            "flex flex-col-reverse justify-end gap-1 px-4 py-4 sm:px-5 sm:py-5",
            // Hairlines between cells: a 2×2 grid on phones and tablets, one row from md.
            i % 2 === 1 && "border-l border-slate-200/80 dark:border-white/10",
            i >= 2 && "border-t border-slate-200/80 dark:border-white/10 md:border-t-0",
            i === 2 && "md:border-l"
          )}
        >
          <dt className="text-xs font-medium text-muted">
            {s.label}
            {s.note && <span className="block text-slate-500">{s.note}</span>}
          </dt>
          <dd className="font-heading text-2xl font-semibold leading-tight tracking-[-0.02em] text-foreground tabular-nums sm:text-[1.75rem]">
            {s.value}
            {s.unit && <span className="ml-1 font-nav text-sm font-medium tracking-normal text-muted">{s.unit}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/* ─── Overview Tab ─── */
/* ─── Quick Info strip (IndiaHikes-style) ─── */
type Tone = "emerald" | "sky" | "amber" | "orange";

// One icon tone for every fact and inclusion (polish pass, 19 Dec): the old rainbow of amber,
// orange, sky and emerald tiles read as a template. The tone names stay so callers don't change.
const ONE_TONE =
  "from-glacier/70 to-glacier/40 text-moss ring-moss/15 dark:from-white/10 dark:to-white/5 dark:text-emerald-300 dark:ring-white/10";
const TILE_TONES: Record<Tone, string> = { emerald: ONE_TONE, sky: ONE_TONE, amber: ONE_TONE, orange: ONE_TONE };

// ponytail: age/fitness heuristics keyed off difficulty; replace with per-trek data if it ever matters
const AGE_BY_DIFFICULTY: Record<Trek["difficulty"], string> = {
  Easy: "8 – 62 years",
  Moderate: "10 – 60 years",
  Challenging: "14 – 55 years",
  Strenuous: "16 – 50 years",
};
const FITNESS_BY_DIFFICULTY: Record<Trek["difficulty"], string> = {
  Easy: "5 km in 45 mins",
  Moderate: "5 km in 40 mins",
  Challenging: "5 km in 35 mins",
  Strenuous: "10 km in 60 mins",
};
/** Same rule as the FAQ: no experience for Easy and Moderate, multi-day hiking for the rest. */
const needsExperience = (trek: Trek) => trek.difficulty === "Challenging" || trek.difficulty === "Strenuous";

function QuickInfo({ trek }: { trek: Trek }) {
  const totalHours = trek.itinerary.reduce((sum, d) => sum + d.hours, 0);
  const ft = Math.round(trek.maxAltitude * 3.28084);
  // Kept after closing (open: false) so the dialog can animate out with its content.
  const [openModal, setOpenModal] = useState<{ id: QuickInfoId; open: boolean } | null>(null);
  const [showAll, setShowAll] = useState(false);

  const items: { id: QuickInfoId; label: string; value: string; color?: string; icon: LucideIcon; tone: Tone }[] = [
    { id: "difficulty", label: "Trek Difficulty", value: trek.difficulty, color: DIFFICULTY_COLORS[trek.difficulty], icon: Gauge, tone: "emerald" },
    { id: "basecamp", label: "Basecamp", value: trek.location ?? trek.region, icon: MapPin, tone: "orange" },
    { id: "age", label: "Suitable For", value: AGE_BY_DIFFICULTY[trek.difficulty], icon: UserCheck, tone: "emerald" },
    { id: "accommodation", label: "Accommodation", value: trek.stay?.label ?? "Tents & Mountain Lodges", icon: Tent, tone: "amber" },
    { id: "fitness", label: "Fitness Criteria", value: FITNESS_BY_DIFFICULTY[trek.difficulty], icon: Footprints, tone: "orange" },
    { id: "offloading", label: "Offloading", value: "Available", icon: Backpack, tone: "sky" },
    { id: "cloakroom", label: "Cloakroom", value: "Available at Basecamp", icon: Luggage, tone: "emerald" },
    // Already in the spec strip under the hero, so phones keep these four behind "Show more".
    { id: "duration", label: "Trek Duration", value: `${trek.days} Days · ${totalHours}h Trekking`, icon: Timer, tone: "sky" },
    {
      id: "altitude",
      label: "Highest Altitude",
      value: `${trek.maxAltitude.toLocaleString("en-IN")} m (${ft.toLocaleString("en-IN")} ft)`,
      icon: Mountain,
      tone: "emerald",
    },
    { id: "season", label: "Best Season", value: trek.bestSeason, icon: Sun, tone: "amber" },
    { id: "group", label: "Group Size", value: trek.groupSize ? `Max ${trek.groupSize} Trekkers` : "Small Groups", icon: Users, tone: "sky" },
  ];
  const FIRST = items.length - 4;

  return (
    <div>
      {/* Phones: one grouped list (like iOS Settings), so 11 facts take a third of the height; sm+: tiles. */}
      <div className="grid grid-cols-1 divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:divide-white/10 dark:border-white/10 dark:bg-card sm:grid-cols-3 sm:gap-3 sm:divide-y-0 sm:overflow-visible sm:rounded-none sm:border-0 sm:bg-transparent sm:shadow-none sm:dark:bg-transparent">
        {items.map((item, i) => (
          <button
            key={item.id}
            onClick={() => setOpenModal({ id: item.id, open: true })}
            className={cn(
              "group relative flex items-center gap-3 overflow-hidden bg-white px-4 py-3 text-left transition-[border-color,box-shadow,transform,background-color] duration-200 ease-out active:bg-slate-50 motion-reduce:transition-none dark:bg-card sm:block sm:rounded-2xl sm:border sm:border-slate-200 sm:p-4 sm:shadow-sm sm:hover:-translate-y-0.5 sm:hover:border-emerald-300 sm:hover:shadow-lg sm:hover:shadow-emerald-900/10 sm:active:translate-y-0 sm:active:bg-white motion-reduce:hover:translate-y-0 sm:dark:border-white/10 sm:dark:hover:border-emerald-700",
              i >= FIRST && !showAll && "max-sm:hidden"
            )}
          >
            <div className="flex shrink-0 items-start justify-between sm:mb-3">
              <div
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ring-1 sm:h-11 sm:w-11 transition-transform duration-200 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100",
                  !item.color && TILE_TONES[item.tone]
                )}
                style={
                  item.color
                    ? { backgroundImage: `linear-gradient(135deg, ${item.color}2e, ${item.color}0d)`, color: item.color, boxShadow: `inset 0 0 0 1px ${item.color}33` }
                    : undefined
                }
              >
                <item.icon className="h-5 w-5 sm:h-[22px] sm:w-[22px]" strokeWidth={1.75} aria-hidden />
              </div>
              <ChevronRight
                className="mt-1 hidden h-4 w-4 sm:block text-muted opacity-40 transition-[color,opacity,transform] duration-150 ease-out group-hover:translate-x-0.5 group-hover:text-emerald-600 group-hover:opacity-100 motion-reduce:transition-none"
                strokeWidth={2.25}
                aria-hidden
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-nav text-xs font-medium text-muted">{item.label}</p>
              <p className="mt-0.5 break-words text-[15px] font-bold leading-snug text-foreground">{item.value}</p>
              {/* Tiles: always shown on touch screens; a hover hint where there's a mouse. The phone list uses the chevron. */}
              <span className="mt-1 hidden text-xs font-semibold text-emerald-700 transition-opacity duration-150 ease-out pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:group-focus-visible:opacity-100 sm:block">
                Know more
              </span>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-muted opacity-60 sm:hidden" strokeWidth={2.25} aria-hidden />
          </button>
        ))}
      </div>
      {!showAll && (
        <Button variant="link" onClick={() => setShowAll(true)} className="mt-1 h-11 px-0 text-sm sm:hidden">
          Show more facts
        </Button>
      )}
      {openModal && (
        <QuickInfoModal
          id={openModal.id}
          open={openModal.open}
          label={items.find((i) => i.id === openModal.id)?.label ?? ""}
          trek={trek}
          onClose={() => setOpenModal((s) => s && { ...s, open: false })}
        />
      )}
    </div>
  );
}

/**
 * "Is this trek for you?": an honest yes / not yet, worked out from the trek's own data, so people
 * can rule a trek out as easily as in. Then the price: what it covers and what they pay elsewhere.
 */
function FitAndPrice({ trek, onNav }: { trek: Trek; onNav: (tab: Tab) => void }) {
  const pkg = getTrekPackage(trek);
  const hard = longestTrekDay(trek);
  const experienced = needsExperience(trek);
  const altitude = `${trek.maxAltitude.toLocaleString("en-IN")} m`;
  const easier = treks
    .filter((t) => t.slug !== trek.slug && t.region === trek.region && t.maxAltitude < trek.maxAltitude && DIFFICULTIES.indexOf(t.difficulty) < DIFFICULTIES.indexOf(trek.difficulty))
    .sort((a, b) => DIFFICULTIES.indexOf(b.difficulty) - DIFFICULTIES.indexOf(a.difficulty) || a.price - b.price)[0];

  const yes = [
    experienced ? "You've done a multi-day trek before" : "You're new to trekking and reasonably fit",
    `You can run ${FITNESS_BY_DIFFICULTY[trek.difficulty].replace("mins", "minutes")}`,
    `You're fine walking ${hard.hours} hours on day ${hard.day}, the longest on foot`,
  ];
  const notYet = [
    trek.maxAltitude >= 3500 ? `You have a heart, lung or blood-pressure condition and no doctor's clearance for ${altitude}` : "You have a heart, lung or blood-pressure condition and no doctor's clearance",
    trek.stay ? "You'd rather not share a room" : "You need a private bathroom or mains power every night",
    `You're outside the usual age range, ${AGE_BY_DIFFICULTY[trek.difficulty]}: ask us first`,
  ];
  // The lines a buyer weighs; the full lists are one tap away on What's Included.
  const covered = pkg.included.slice(0, 5);
  const separate = pkg.excluded.slice(0, 4);

  const list = (items: string[], good: boolean) => (
    <ul className="mt-3 space-y-2.5">
      {items.map((t) => (
        <li key={t} className="flex items-start gap-2.5 text-[15px] leading-snug text-foreground">
          {good ? (
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-moss" strokeWidth={2.5} aria-hidden />
          ) : (
            <Minus className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" strokeWidth={2.5} aria-hidden />
          )}
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
  const h3 = "font-heading text-2xl font-semibold tracking-[-0.015em] text-foreground";
  const h4 = "font-sans text-sm font-semibold tracking-normal text-foreground";

  return (
    <div className="mb-8 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-card">
      <section aria-labelledby="fit-h" className="p-5 sm:p-6">
        <h3 id="fit-h" className={h3}>Is this trek for you?</h3>
        <div className="mt-4 grid gap-6 sm:grid-cols-2 sm:gap-8">
          <div>
            <h4 className={h4}>Go for it if</h4>
            {list(yes, true)}
          </div>
          <div>
            <h4 className={h4}>Talk to us first if</h4>
            {list(notYet, false)}
          </div>
        </div>
        {easier && (
          <p className="mt-5 text-sm text-muted">
            Want something gentler?{" "}
            <Link href={`/treks/${easier.slug}`} className="font-semibold text-moss underline decoration-moss/40 underline-offset-4 hover:decoration-moss">
              {easier.name}
            </Link>{" "}
            is graded {easier.difficulty.toLowerCase()} and tops out at {easier.maxAltitude.toLocaleString("en-IN")} m.
          </p>
        )}
      </section>

      <section aria-labelledby="price-h" className="p-5 sm:p-6">
        <h3 id="price-h" className={h3}>
          What <Price inr={trek.price} /> covers
        </h3>
        <p className="mt-1.5 text-sm text-muted">
          Per person{priceRoute(trek) ? `, ${priceRoute(trek)}` : ""}. Checkout adds nothing to the trek fee.
        </p>
        <div className="mt-4 grid gap-6 sm:grid-cols-2 sm:gap-8">
          <div>
            <h4 className={h4}>In the price</h4>
            {list(covered, true)}
          </div>
          <div>
            <h4 className={h4}>You pay for separately</h4>
            {list(separate, false)}
          </div>
        </div>
        <Button variant="link" onClick={() => onNav("What's Included")} className="mt-3 h-11 px-0 text-sm">
          See the full list
        </Button>
      </section>
    </div>
  );
}

function OverviewTab({ trek, onNav }: { trek: Trek; onNav: (tab: Tab) => void }) {
  return (
    <div>
      <h2 className="mb-3 text-3xl font-bold tracking-[-0.02em] text-foreground sm:text-4xl">About this trek</h2>
      <p className="mb-6 max-w-prose text-base leading-relaxed text-slate-600 sm:text-lg">{trek.blurb}</p>
      <FitAndPrice trek={trek} onNav={onNav} />
      <h3 className="mb-4 font-heading text-2xl font-semibold tracking-[-0.015em] text-foreground">Good to know</h3>
      <QuickInfo trek={trek} />
    </div>
  );
}

/* ─── Dates / Availability Tab ─── */

// Icon and colour for a month's highlight ("Clearest views"), matched on its words.
const HIGHLIGHT_ICONS = [
  { test: /snow|frozen|thaw/i, Icon: Snowflake, cls: "text-sky-700" },
  { test: /bloom|rhododendron|flower/i, Icon: Flower2, cls: "text-amber-700" },
  { test: /colour/i, Icon: Leaf, cls: "text-orange-700" },
  { test: /green|meadow|bugyal|monsoon/i, Icon: Sprout, cls: "text-emerald-700" },
  { test: /view|skies|window/i, Icon: Mountain, cls: "text-sky-700" },
];

function MonthHighlight({ text, className = "" }: { text?: string; className?: string }) {
  if (!text) return null;
  const match = HIGHLIGHT_ICONS.find((h) => h.test.test(text));
  const Icon = match?.Icon ?? Sun;
  return (
    <span className={`inline-flex items-center gap-1 font-semibold ${match?.cls ?? "text-amber-700"} ${className}`}>
      <Icon className="h-4 w-4 shrink-0" aria-hidden />
      {text}
    </span>
  );
}

const WEEKDAY_HEADS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** "Sat 7 Nov – Wed 11 Nov 2026". */
const tripLabel = (start: string, days: number) => `${batchLabel(start, days)} ${endDate(start, days).slice(0, 4)}`;

/**
 * Indiahikes / Trek The Himalayas-style departure calendar: the team leaves every day of the
 * season (or every Saturday for expeditions). Month chips, a month grid, and a summary of
 * the picked date with its Register button. Dates are computed after mount (useDepartures);
 * the "When to go" strip below is static, so the season facts are in the page HTML.
 */
function DatesTab({ trek, dates, onRegister }: { trek: Trek; dates: DeparturesState; onRegister: (iso: string) => void }) {
  const reduceMotion = useReducedMotion();
  const cal = DEPARTURE_CALENDAR[trek.slug];
  const highlights = MONTH_HIGHLIGHTS[trek.slug] ?? {};
  const months = useMemo(() => groupByMonth(dates.departures), [dates.departures]);
  const byDate = useMemo(() => new Map(dates.departures.map((d) => [d.start, d])), [dates.departures]);
  const [pickedMonth, setPickedMonth] = useState<string | null>(null);
  const [pickedDay, setPickedDay] = useState<string | null>(null);

  // Until the visitor picks, show the first month with an open date, and its first open date.
  const month =
    months.find((m) => m.key === pickedMonth) ?? months.find((m) => m.departures.some(isBookable)) ?? months[0];
  const picked = pickedDay ? byDate.get(pickedDay) : undefined;
  const selected = picked && month && picked.start.startsWith(month.key) ? picked : month?.departures.find(isBookable);
  const route = priceRoute(trek);
  const askHref = `${WHATSAPP}?text=${encodeURIComponent(`Hi! When is the next ${trek.name} departure?`)}`;

  return (
    <div>
      <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-foreground mb-2">Select a Date to Register</h2>
      <p className="text-muted mb-5">
        {cal ? (
          <>
            <span className="font-semibold text-foreground">{cadenceLabel(cal)}</span> in season ({windowsLabel(cal)}). Pick
            the day you start: it&apos;s a {trek.days}-day trek{route ? `, ${route}` : ""}.
          </>
        ) : (
          "Pick the day you start."
        )}
      </p>

      <ul className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted" aria-label="What the labels mean">
        {(Object.keys(SEAT_STYLE) as SeatStatus[]).map((k) => (
          <li key={k} className="inline-flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 rounded-full ${SEAT_STYLE[k].dot}`} aria-hidden />
            {SEAT_STYLE[k].legend}
          </li>
        ))}
      </ul>

      {dates.status === "loading" ? (
        <div aria-busy="true" aria-label="Loading dates">
          <div className="mb-4 flex gap-2 overflow-hidden">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-11 w-24 shrink-0 rounded-full" />
            ))}
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4 dark:border-white/10 dark:bg-card">
            <Skeleton className="mb-4 h-5 w-40" />
            <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
              {Array.from({ length: 35 }, (_, i) => (
                <Skeleton key={i} className="h-11 rounded-xl" />
              ))}
            </div>
          </div>
        </div>
      ) : !month ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm sm:p-6 dark:border-white/10 dark:bg-white/5">
          <p className="font-semibold text-foreground">No departures are open for the coming months yet.</p>
          <p className="mt-1 text-muted">
            Best season: {trek.bestSeason}. Message us for the next departure, or book a private departure for 2 or more on a date that suits you.
          </p>
          <a href={askHref} target="_blank" rel="noopener noreferrer" className={buttonVariants({ className: "mt-4" })}>
            Ask for dates on WhatsApp
          </a>
        </div>
      ) : (
        <>
          <div className="-mx-1 mb-4 flex snap-x gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Choose a month">
            {months.map((m) => {
              const active = m.key === month.key;
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => {
                    setPickedMonth(m.key);
                    setPickedDay(null);
                  }}
                  aria-pressed={active}
                  className={cn(
                    "min-h-11 shrink-0 snap-start rounded-full px-4 text-sm font-semibold ring-1 transition-colors duration-150 ease-out",
                    active
                      ? "bg-emerald-600 text-white ring-emerald-600"
                      : "bg-white text-slate-700 ring-slate-200 hover:bg-emerald-50 hover:ring-emerald-200 dark:bg-white/5 dark:text-slate-200 dark:ring-white/10",
                  )}
                >
                  {MONTHS[m.month]} {m.year}
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4 dark:border-white/10 dark:bg-card">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1">
              <h3 className="text-lg font-bold text-foreground">{FULL_MONTHS[month.month]} {month.year}</h3>
              <MonthHighlight text={highlights[MONTHS[month.month]]} className="text-sm" />
            </div>
            <motion.div
              key={month.key}
              initial={reduceMotion ? false : { opacity: 0.4, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={transition("base")}
              className="grid grid-cols-7 gap-1 sm:gap-1.5"
              aria-label={`${FULL_MONTHS[month.month]} ${month.year} start dates`}
              role="group"
            >
              {WEEKDAY_HEADS.map((w) => (
                <span key={w} aria-hidden className="pb-1 text-center font-nav text-[11px] font-semibold uppercase tracking-wide text-muted">
                  {w}
                </span>
              ))}
              <MonthDays year={month.year} month={month.month} byDate={byDate} selected={selected?.start} onPick={setPickedDay} />
            </motion.div>
          </div>

          {selected ? (
            <SelectedDate d={selected} trek={trek} onRegister={onRegister} />
          ) : (
            <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-muted dark:bg-white/5">
              Every date this month is full or closed.{" "}
              <a href={askHref} target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-700 underline underline-offset-2">
                Ask us on WhatsApp
              </a>
            </p>
          )}
        </>
      )}

      <section aria-labelledby="when-to-go" className="mt-8">
        <h3 id="when-to-go" className="text-lg font-bold text-foreground">When to go</h3>
        <p className="mt-1 text-sm text-muted">Best season: {trek.bestSeason}</p>
        <ol className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {seasonStrip(trek.bestSeason, highlights).map((m) => (
            <li
              key={m.name}
              className={`rounded-xl border px-3 py-2 ${m.inSeason ? "border-emerald-200 bg-emerald-50/60" : "border-slate-200 bg-slate-50 text-slate-500"}`}
            >
              <span className={`block text-sm font-semibold ${m.inSeason ? "text-foreground" : ""}`}>{FULL_MONTHS[m.month]}</span>
              {m.inSeason ? (
                m.highlight ? <MonthHighlight text={m.highlight} className="text-xs" /> : <span className="text-xs font-semibold text-emerald-700">In season</span>
              ) : (
                <span className="text-xs">Off season</span>
              )}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

/** The day cells of one month, Monday first. Days without a departure are plain, muted numbers. */
function MonthDays({
  year, month, byDate, selected, onPick,
}: {
  year: number;
  month: number;
  byDate: Map<string, Departure>;
  selected?: string;
  onPick: (iso: string) => void;
}) {
  const blanks = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const prefix = `${year}-${String(month + 1).padStart(2, "0")}-`;
  const cell = "relative flex h-11 items-center justify-center rounded-xl text-sm tabular-nums";
  return (
    <>
      {Array.from({ length: blanks }, (_, i) => (
        <span key={`b${i}`} aria-hidden />
      ))}
      {Array.from({ length: count }, (_, i) => {
        const iso = `${prefix}${String(i + 1).padStart(2, "0")}`;
        const d = byDate.get(iso);
        if (!d) {
          return (
            <span key={iso} aria-hidden className={`${cell} text-slate-300 dark:text-slate-600`}>
              {i + 1}
            </span>
          );
        }
        const status = seatStatus(d);
        const isSelected = selected === iso;
        return (
          <button
            key={iso}
            type="button"
            onClick={() => onPick(iso)}
            aria-pressed={isSelected}
            aria-label={`${dayLabel(iso)}, ${seatLabel(d).toLowerCase()}${d.tag ? `, ${d.tag}` : ""}`}
            className={cn(
              cell,
              "font-semibold ring-1 transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500",
              isSelected
                ? "bg-emerald-600 text-white ring-emerald-600"
                : status === "available" || status === "few"
                  ? "bg-emerald-50 text-emerald-900 ring-emerald-200 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-200 dark:ring-emerald-500/30"
                  : status === "full"
                    ? "bg-slate-100 text-slate-500 ring-slate-200 dark:bg-white/5 dark:ring-white/10"
                    : "bg-transparent text-slate-400 line-through ring-slate-200 dark:ring-white/10",
            )}
          >
            {i + 1}
            {status === "few" && <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden />}
            {d.tag && <span className="absolute bottom-1 left-1/2 h-1 w-3 -translate-x-1/2 rounded-full bg-amber-400" aria-hidden />}
          </button>
        );
      })}
    </>
  );
}

/** The picked start date: its trek dates, status and the way to book it. */
function SelectedDate({ d, trek, onRegister }: { d: Departure; trek: Trek; onRegister: (iso: string) => void }) {
  const status = seatStatus(d);
  const label = tripLabel(d.start, trek.days);
  const waitlist = `${WHATSAPP}?text=${encodeURIComponent(`Hi! The ${trek.name} departure ${label} is full. Please add me to the waitlist.`)}`;
  return (
    <div
      aria-live="polite"
      className="mt-4 flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-emerald-500/30 dark:bg-emerald-500/10"
    >
      <div className="min-w-0">
        <p className="font-nav text-[11px] font-semibold uppercase tracking-wide text-muted">Your trek dates</p>
        <p className="mt-0.5 font-semibold text-foreground">{label}</p>
        <p className="mt-1 flex flex-wrap items-center gap-2 text-sm">
          <span className={`inline-flex items-center gap-1.5 font-bold ${SEAT_STYLE[status].text}`}>
            <span className={`h-2 w-2 rounded-full ${SEAT_STYLE[status].dot}`} aria-hidden />
            {seatLabel(d)}
          </span>
          <span className="text-muted">· {trek.days} days</span>
          {d.tag && <Badge tone="amber">{d.tag}</Badge>}
        </p>
      </div>
      {status === "available" || status === "few" ? (
        <Button size="lg" onClick={() => onRegister(d.start)} className="w-full shrink-0 sm:w-auto">
          Register for this date
        </Button>
      ) : status === "full" ? (
        <a
          href={waitlist}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ variant: "outline", size: "lg", className: "w-full shrink-0 sm:w-auto" })}
        >
          Join the waitlist
        </a>
      ) : (
        <p className="text-sm text-muted">This date is closed. Pick another day.</p>
      )}
    </div>
  );
}

/* ─── Day by Day Tab ─── */
function ItineraryTab({ trek, onChoosePackage }: { trek: Trek; onChoosePackage: (sharing?: string) => void }) {
  const [blocked, setBlocked] = useState(false);
  const [expandedDays, setExpandedDays] = useState(() => new Set(trek.itinerary.map((day) => day.day)));
  const reduceMotion = useReducedMotion();
  const allExpanded = expandedDays.size === trek.itinerary.length;
  const packageInfo = getTrekPackage(trek);
  const packageOptions = trek.packages?.length
    ? trek.packages.map((pkg) => ({
        name: pkg.sharing ? `${trek.name} from ${pkg.from}, ${pkg.sharing.toLowerCase()}` : `${trek.name} from ${pkg.from}`,
        detail: `Pickup and drop: ${pkg.from}`,
        price: pkg.price,
        sharing: pkg.label,
        // Same inclusions, with transfers and "getting there" from this package's pickup town.
        info: getTrekPackage({ ...trek, startsFrom: pkg.from }),
      }))
    : trek.roomSharing?.length
    ? trek.roomSharing.map((room) => ({
        name: room.label,
        detail: `${room.perRoom} per room · ${priceRoute(trek) ?? trek.location ?? trek.region}`,
        price: room.price,
        sharing: room.label,
        info: packageInfo,
      }))
    : [{
        name: `${trek.name} package`,
        detail: priceRoute(trek) ?? trek.location ?? trek.region,
        price: trek.price,
        sharing: undefined,
        info: packageInfo,
      }];
  const toggleAll = () => setExpandedDays(allExpanded ? new Set() : new Set(trek.itinerary.map((day) => day.day)));
  const toggleDay = (day: number) => setExpandedDays((current) => {
    const next = new Set(current);
    if (next.has(day)) next.delete(day);
    else next.add(day);
    return next;
  });

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-foreground">Day-by-Day Itinerary</h2>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={toggleAll} aria-expanded={allExpanded}>
            {allExpanded ? "Collapse all" : "Expand all"}
          </Button>
          <Button
            variant="outline"
            onClick={() => setBlocked(!printItinerary(trek))}
            className="border-emerald-600/40 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            Save itinerary as PDF
          </Button>
        </div>
        {blocked && (
          <p role="status" className="w-full text-sm text-amber-700 dark:text-amber-300">
            Your browser blocked the itinerary window. Allow pop-ups for this site and try again.
          </p>
        )}
      </div>
      <div className="space-y-4">
        {trek.itinerary.map((day) => {
          const expanded = expandedDays.has(day.day);
          const panelId = `itinerary-${trek.slug}-day-${day.day}`;
          return (
          <div key={day.day} className="bg-white dark:bg-card rounded-2xl border border-slate-200 dark:border-white/10 p-5 sm:p-6 shadow-sm">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-11 h-11 bg-emerald-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                {day.day}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold leading-snug text-foreground">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    onClick={() => toggleDay(day.day)}
                    className="flex min-h-11 w-full items-start justify-between gap-3 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                  >
                    <span>{day.title}</span>
                    <svg className={`mt-1 h-5 w-5 shrink-0 text-emerald-700 transition-transform duration-150 ease-out motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    </svg>
                  </button>
                </h3>
                <div className="flex flex-wrap items-center gap-3 text-xs text-muted mt-1.5 mb-2">
                  <span className="flex items-center gap-1">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden><path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" /></svg>
                    {day.altitude.toLocaleString()}m
                  </span>
                  {day.hours > 0 && (
                    <span className="flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      {day.hours} hrs
                    </span>
                  )}
                </div>
                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-label={`Day ${day.day} itinerary details`}
                      initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      animate={reduceMotion ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                      exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: reduceMotion ? 0 : DURATION.base, ease: EASE.out }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-slate-100 pt-4 dark:border-white/5">
                <p className="text-muted text-sm leading-relaxed">{day.description}</p>
                {day.note && (
                  <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-bold leading-relaxed text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                    Note: {day.note}
                  </p>
                )}
                {/* Owner, 18 Nov: no meals line on the last (travel) day. */}
                {day !== trek.itinerary.at(-1) && (
                <div className="flex flex-wrap gap-4 mt-3 text-xs text-muted">
                  <span className="flex items-center gap-1">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden><path strokeLinecap="round" strokeLinejoin="round" d="M12 8.25v-1.5m0 1.5c-1.355 0-2.697.056-4.024.166C6.845 8.51 6 9.473 6 10.608v2.513m6-4.87c1.355 0 2.697.055 4.024.165C17.155 8.51 18 9.473 18 10.608v2.513m-3-4.87v-1.5m-6 1.5v-1.5m12 9.75l-1.5.75a3.354 3.354 0 11-6 0 3.354 3.354 0 016 0zm2.25-3.75a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM12 18.75a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" /></svg>
                    Meals: {day.meals || "B/L/D"}
                  </span>
                </div>
                )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
          );
        })}
      </div>
      <section aria-labelledby="package-options-title" className="mt-10">
        <div className="mb-4">
          <h3 id="package-options-title" className="text-2xl font-bold tracking-[-0.02em] text-foreground">Package options</h3>
          <p className="mt-1 text-sm text-muted">Choose a package to continue to the reservation form. Prices are per person.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {packageOptions.map((option) => (
            // Keyed on the package/room label: display names can repeat (same pickup town, different sharing).
            <article key={option.sharing ?? option.name} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-card">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-lg font-semibold text-foreground">{option.name}</h4>
                  <p className="mt-1 text-sm text-muted">{option.detail}</p>
                </div>
                <Badge tone="emerald" className="shrink-0">{trek.days} days</Badge>
              </div>
              <p className="mt-4 text-3xl font-bold text-foreground"><Price inr={option.price} /> <span className="text-sm font-normal text-muted">/ person</span></p>
              <details className="mt-4 border-t border-slate-100 pt-4 text-sm dark:border-white/10">
                <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-emerald-700 marker:text-emerald-600 dark:text-emerald-300">Show package details</summary>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <h5 className="font-semibold text-foreground">Price includes</h5>
                    <ul className="mt-2 space-y-2 text-muted">
                      {option.info.included.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-semibold text-foreground">Not included</h5>
                    <ul className="mt-2 space-y-2 text-muted">
                      {option.info.excluded.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </div>
                </div>
              </details>
              <Button type="button" size="lg" className="mt-5 w-full" onClick={() => onChoosePackage(option.sharing)}>
                Choose package
              </Button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ─── Photo Gallery Tab (with lightbox) ─── */

function GalleryTab({ trek }: { trek: Trek }) {
  // No photos of its own → no stand-in stock gallery either.
  const media = galleryMedia(trek);
  // Photos go in the swipeable gallery; videos stay in a grid below with the full-screen player.
  const photos = media.filter((m) => !isVideo(m)).map((src, i) => ({ src, alt: `${trek.name}, photo ${i + 1}` }));
  const images = media.filter(isVideo);
  const reduceMotion = useReducedMotion();
  // The index is kept after closing so the viewer can animate out on the photo it showed.
  const [viewer, setViewer] = useState({ index: 0, open: false });
  const step = (by: number) => setViewer((v) => ({ ...v, index: (v.index + by + images.length) % images.length }));
  const current = images[viewer.index];

  const navButton =
    "absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors duration-150 ease-out hover:bg-white/20";

  return (
    <div>
      <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-foreground mb-6">Photo Gallery</h2>
      {media.length === 0 && (
        <EmptyState
          className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-12 dark:border-white/10 dark:bg-card"
          icon={
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v13.5a1.5 1.5 0 001.5 1.5z" />
            </svg>
          }
          title="Photos from this trek are coming soon."
          description="Ask us on WhatsApp and we'll send pictures from our recent batches."
        />
      )}
      {photos.length > 0 && <DetailGallery photos={photos} label={`${trek.name} photos`} />}
      {images.length > 0 && <h3 className="mb-3 mt-8 text-lg font-semibold text-foreground">Videos</h3>}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {images.map((img, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setViewer({ index: i, open: true })}
            aria-label={`Play video ${i + 1} of ${images.length}`}
            className="relative aspect-[4/3] rounded-xl overflow-hidden group cursor-pointer"
          >
            {isVideo(img) ? (
              <>
                {/* The poster frame (scripts/video-posters.mjs); the video itself loads only in the player. */}
                <SmartImage src={videoPoster(img)}
                  srcSet={`${videoPoster(img)} 960w`} alt={`${trek.name}, video ${i + 1}`} sizes="(min-width: 768px) 33vw, 50vw" className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
                <span className="absolute inset-0 z-[2] flex items-center justify-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-black/45 backdrop-blur-sm transition-transform duration-150 ease-out group-hover:scale-110 motion-reduce:transition-none">
                    <svg className="h-6 w-6 text-white" fill="currentColor" viewBox="0 0 24 24" aria-hidden><path d="M8 5v14l11-7z" /></svg>
                  </span>
                </span>
              </>
            ) : (
              <SmartImage src={img} alt={`${trek.name}, photo ${i + 1}`} sizes="(min-width: 768px) 33vw, 50vw" className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
            )}
            <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity duration-150 ease-out group-hover:opacity-100">
              {isVideo(img) ? null : (
                <svg className="w-8 h-8 text-white drop-shadow" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 7.5v6m3-3h-6M21 21l-5.2-5.2" />
                </svg>
              )}
            </div>
          </button>
        ))}
      </div>

      {images.length > 0 && (
        <Dialog open={viewer.open} onOpenChange={(open) => setViewer((v) => ({ ...v, open }))}>
          <DialogContent
            size="full"
            tone="dark"
            hideClose
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") step(1);
              else if (e.key === "ArrowLeft") step(-1);
            }}
          >
            <DialogTitle className="sr-only">{`${trek.name} photo viewer`}</DialogTitle>
            {/* Tapping the dark area around the photo closes the viewer, as before. */}
            <motion.div
              className="relative flex h-full w-full touch-pan-y items-center justify-center p-4"
              onClick={(e) => e.target === e.currentTarget && setViewer((v) => ({ ...v, open: false }))}
              onPanEnd={(_, info) => {
                if (isVideo(current)) return; // dragging a video scrubs it instead
                // Swipe left/right on phones moves between photos.
                if (Math.abs(info.offset.x) > 50 && Math.abs(info.offset.x) > Math.abs(info.offset.y)) step(info.offset.x < 0 ? 1 : -1);
              }}
            >
              <DialogClose
                aria-label="Close photo viewer"
                className="absolute top-4 right-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors duration-150 ease-out hover:bg-white/20"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </DialogClose>
              <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className={`${navButton} left-2 sm:left-4`}>
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                </svg>
              </button>
              {isVideo(current) ? (
                <motion.div
                  key={viewer.index}
                  initial={reduceMotion ? { opacity: 0 } : { scale: 0.96, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={transition("base")}
                  className="max-h-[85vh] max-w-[92vw]"
                >
                  <video
                    src={current}
                    poster={videoPoster(current)}
                    controls
                    controlsList="nodownload"
                    autoPlay
                    muted
                    playsInline
                    preload="metadata"
                    className="max-h-[85vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
                  />
                </motion.div>
              ) : (
                <motion.img
                  key={viewer.index}
                  src={current}
                  alt={`${trek.name}, photo ${viewer.index + 1}`}
                  draggable={false}
                  initial={reduceMotion ? { opacity: 0 } : { scale: 0.96, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={transition("base")}
                  className="max-h-[85vh] max-w-[92vw] select-none rounded-xl object-contain shadow-2xl"
                />
              )}
              <button type="button" onClick={() => step(1)} aria-label="Next photo" className={`${navButton} right-2 sm:right-4`}>
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
              </button>
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-3 py-1 text-sm text-white/80" aria-live="polite">
                {viewer.index + 1} / {images.length}
              </div>
            </motion.div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

/* ─── What's Included Tab ─── */
function IncludedTab({ trek, onNav }: { trek: Trek; onNav: (tab: Tab) => void }) {
  const pkg = useMemo(() => getTrekPackage(trek), [trek]);
  return (
    <div>
      <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-foreground mb-2">Inclusions &amp; Exclusions</h2>
      <p className="text-muted mb-6">What your fee covers on the {trek.name}, and what you&apos;ll arrange yourself.</p>
      <dl className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {pkg.facts.map((f) => (
          <div key={f.label} className="rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-card">
            <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">{f.label}</dt>
            <dd className="mt-0.5 text-sm font-semibold leading-snug text-foreground">{f.value}</dd>
          </div>
        ))}
      </dl>
      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <h3 className="text-lg font-semibold text-emerald-700 mb-4 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Included
          </h3>
          <ul className="space-y-3">
            {pkg.included.map((item) => (
              <li key={item} className="flex items-center gap-3 text-foreground">
                <span className="w-5 h-5 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-red-600 mb-4 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Not Included
          </h3>
          <ul className="space-y-3">
            {pkg.excluded.map((item) => (
              <li key={item} className="flex items-center gap-3 text-foreground">
                <span className="w-5 h-5 bg-red-100 text-red-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-8 text-sm text-muted">
        Anything not listed under Included isn&apos;t part of the package. Getting your own gear sorted?{" "}
        <Button variant="link" onClick={() => onNav("Packing List")} className="inline p-0 align-baseline text-sm">
          See the Packing List
        </Button>
        .
      </p>
    </div>
  );
}

/* ─── Packing List Tab ─── */
const PACKING_GROUPS: {
  title: string;
  note?: string;
  items: { name: string; why: string; pro?: string }[];
}[] = [
  {
    title: "Major Gears",
    items: [
      { name: "Waterproof, Ankle-Height Trekking Boots", why: "Stiff rubber soles prevent water entry and protect ankles.", pro: "Must be fully broken in before the trek." },
      { name: "Trekking Poles (Pair)", why: "Extra points of contact for stability and knee relief on descents.", pro: "Use together to distribute pack weight." },
      { name: "Waterproof Gloves (2 Pairs)", why: "Protect against cold injury while keeping hands warm.", pro: "Keep the shell dry for a waterproof layer." },
      { name: "Gaiters", why: "Seal the gap between boots and trousers so snow stays out.", pro: "Put them on as soon as you reach the snowline." },
      { name: "High-Grade SPF Sunscreen & Lip Balm", why: "Reflected snow UV burns exposed skin fast at altitude.", pro: "Reapply every 2 hours on the snow." },
      { name: "Sunglasses (Category 4)", why: "Protect against temporary snow blindness.", pro: "Never remove them while on snow." },
    ],
  },
  {
    title: "Clothing: The Layering System",
    items: [
      { name: "Warm Beanie / Balaclava", why: "A large percentage of body heat is lost from the head.", pro: "Must cover the ears completely." },
      { name: "Moisture-Wicking T-Shirts (2)", why: "Synthetic or merino keeps you dry; cotton makes you cold.", pro: "Short or long sleeve both work." },
      { name: "Thermal Base Layer (1)", why: "Locks in body heat as the start of your layering system." },
      { name: "Fleece Jacket (1)", why: "Best warmth-to-weight ratio; worn alone or under your shell." },
      { name: "Insulated Puff Jacket (1)", why: "Your main heat source for cold nights and the summit push.", pro: "Rated for 0°C and below." },
      { name: "Waterproof & Windproof Jacket (1)", why: "Keeps rain, snow and wind out.", pro: "Prefer a taped-seam shell." },
      { name: "Quick-Dry Trekking Pants (2)", why: "Synthetic, stretchable trousers dry fast and move well." },
      { name: "Waterproof Rain Pants (1)", why: "Protect your base layers in rain or snow." },
      { name: "Trekking Socks (4–5 pairs)", why: "Wool or synthetic blend manages moisture and prevents blisters.", pro: "Keep 1–2 thick pairs for nights." },
      { name: "Camp Shoes", why: "Let your feet rest and boots dry at camp." },
    ],
  },
  {
    title: "Equipment & Essentials",
    items: [
      { name: "Main Rucksack (50–60 L)", why: "Carried by the porter; needs a good frame and hip belt." },
      { name: "Daypack (20–30 L)", why: "Daily carry: water, layers, snacks, camera, gloves." },
      { name: "Sleeping Bag (Rated to −10°C)", why: "Warmth on cold mountain nights.", pro: "Confirm whether your operator provides one." },
      { name: "Sleeping Bag Liner", why: "Adds warmth and keeps the bag clean." },
      { name: "Insulated Water Bottles (2 × 1 L)", why: "Hydration bladders freeze at altitude, so use insulated bottles." },
      { name: "Hydration Tablets / ORS", why: "Replaces electrolytes lost at high altitude." },
      { name: "Headlamp with Spare Batteries", why: "Essential for early-morning pass crossings.", pro: "Pack extra batteries." },
      { name: "Basic First-Aid Kit", why: "Plasters, antiseptic, pain relief and any personal medication." },
    ],
  },
  {
    title: "Essential Documents & Cash",
    note: "Carry copies in waterproof/ziplock bags.",
    items: [
      { name: "Government Photo ID", why: "Verification at basecamp and forest checkpoints (Aadhaar/Voter ID/Passport)." },
      { name: "ID Copies (2)", why: "Submitted to forest authorities for trekking permits." },
      { name: "Medical Certificate & Undertaking Form", why: "Confirms you are fit for high-altitude trekking." },
      { name: "Cash", why: "No ATMs on the trail. Carry enough for personal expenses." },
    ],
  },
];

function PackingListTab() {
  return (
    <div>
      <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-foreground mb-3">Packing List</h2>
      <p className="mb-6 text-sm text-muted">
        Every item below is needed on a high-altitude Himalayan trek. Pack these first and leave comfort extras at home.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
        {[
          { t: "Extremity Protection", d: "UV sunglasses, waterproof gloves and a warm balaclava to protect exposed areas." },
          { t: "Layering System", d: "Multiple synthetic or wool layers to manage temperature and moisture. Never cotton." },
          { t: "Waterproof Footwear", d: "Mid-calf waterproof boots so your feet and ankles stay protected on snow and ice." },
        ].map((c) => (
          <div key={c.t} className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 dark:border-emerald-800/30 dark:bg-emerald-950/20">
            <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">{c.t}</p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{c.d}</p>
          </div>
        ))}
      </div>

      <div className="space-y-10">
        {PACKING_GROUPS.map((group) => (
          <div key={group.title}>
            <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-foreground">
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
              {group.title}
            </h3>
            {group.note && <p className="mb-3 text-xs text-muted">{group.note}</p>}
            <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10">
              <ul className="divide-y divide-slate-100 dark:divide-white/10">
                {group.items.map((item) => (
                  <li key={item.name} className="flex items-start gap-3 bg-white px-4 py-3.5 dark:bg-card">
                    <svg className="mt-0.5 h-5 w-5 flex-shrink-0 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-foreground">{item.name}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">{item.why}</p>
                      {item.pro && (
                        <p className="mt-1.5 inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                          Pro-tip: {item.pro}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6 dark:border-white/10 dark:bg-card">
        <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-foreground">
          <svg className="h-5 w-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5l-3 3-4.5-4.5M19.5 10.5a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Trek Leader Tips
        </h3>
        <ul className="space-y-3 text-sm text-foreground">
          <li className="flex gap-2"><span className="font-bold text-emerald-600">Three Second Rule:</span><span>If you can&apos;t immediately think of a reason to pack it, don&apos;t pack it.</span></li>
          <li className="flex gap-2"><span className="font-bold text-emerald-600">Test Everything:</span><span>Break in your boots and set up your sleeping system at home before the trek.</span></li>
          <li className="flex gap-2"><span className="font-bold text-emerald-600">Leave No Trace:</span><span>Carry everything out and stick to established trails.</span></li>
          <li className="flex gap-2"><span className="font-bold text-emerald-600">Tell Someone:</span><span>Share your itinerary and guide contacts with family before you leave.</span></li>
        </ul>
      </div>
    </div>
  );
}

/* ─── Reservation Tab ─── */
function ReservationTab({
  trek, dates, form, setForm, onSubmit, payHref, bookingIssue,
}: {
  trek: Trek;
  dates: DeparturesState;
  form: { name: string; email: string; phone: string; date: string; groupSize: string; message: string; sharing: string };
  setForm: (f: typeof form) => void;
  onSubmit: () => void;
  payHref?: string;
  bookingIssue?: string | null;
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const reduceMotion = useReducedMotion();
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [showNote, setShowNote] = useState(false);
  const [minDate, setMinDate] = useState("");

  // Set the date floor client-side only, to avoid a hydration mismatch at midnight.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMinDate(new Date().toISOString().slice(0, 10)), []);

  // Any open day of the season can be picked (every Saturday for expeditions; another
  // in-season day is then a private departure).
  const cal = DEPARTURE_CALENDAR[trek.slug];
  const open = dates.departures.filter(isBookable);
  const firstOpen = open[0]?.start;
  const lastOpen = open[open.length - 1]?.start;
  const batch = dates.departures.find((d) => d.start === form.date);

  const update = (key: keyof typeof form, value: string) => {
    setForm({ ...form, [key]: value });
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = "Enter a valid email address.";
    if (form.phone.replace(/\D/g, "").length < 7) next.phone = "Enter a valid phone number.";
    if (!form.date) next.date = "Pick a start date.";
    else if (minDate && form.date < minDate) next.date = "Choose a date in the future.";
    else if (batch && !isBookable(batch)) next.date = "This date is full or closed. Pick another day.";
    else if (!batch && cal) {
      if (!inSeason(cal, form.date)) {
        next.date = `This trek runs ${windowsLabel(cal)}. Pick a date in season, or message us on WhatsApp.`;
      } else if (firstOpen && form.date < firstOpen) {
        next.date = `The first open date is ${dayLabel(firstOpen)}: we need a few days to arrange permits and the team.`;
      }
    }
    const persons = Number.parseInt(form.groupSize, 10);
    if (batch && isBookable(batch) && persons > batch.seatsLeft) {
      next.groupSize = `This date has room for ${batch.seatsLeft} more. Make the group smaller or pick another day.`;
    }
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setSubmitting(true);
    setTimeout(() => {
      onSubmit();
      setSubmitting(false);
      setSent(true);
    }, 900);
  };

  if (sent && bookingIssue) {
    return (
      <div className="py-8">
        <WhatsAppFallback
          message={`${bookingIssue} Your details are ready to send to us on WhatsApp so we can book it for you.`}
          details={[
            `Hi! I'd like to book the ${trek.name}.`,
            form.date && `Date: ${form.date}`,
            `Group: ${form.groupSize}`,
            form.sharing && `${trek.packages ? "Package" : "Room"}: ${form.sharing}`,
            form.name && `Name: ${form.name}`,
            form.phone && `Phone: ${form.phone}`,
            form.message && `Message: ${form.message}`,
          ].filter((line): line is string => Boolean(line))}
        />
        <Button variant="link" onClick={() => setSent(false)} className="mt-4 min-h-11">
          Try again
        </Button>
      </div>
    );
  }

  if (sent) {
    return (
      <motion.div
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={transition("slow")}
        className="text-center py-12"
      >
        <div className="w-16 h-16 bg-glacier text-moss rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-foreground mb-2">Reservation Request Sent!</h3>
        <p className="text-muted max-w-sm mx-auto">
          Thanks{form.name ? `, ${form.name.split(" ")[0]}` : ""}. Our team will confirm availability
          {form.sharing ? (trek.packages ? ` and your package (${form.sharing.replace(/^From /, "")})` : ` and your ${form.sharing.toLowerCase()} room`) : ""} for {trek.name}. We reply Mon–Sat, 9 AM–7 PM IST, and your seats are confirmed when you pay.
        </p>
        {payHref && (
          <Link href={payHref} className={buttonVariants({ size: "lg", className: "mt-5" })}>
            Pay online with UPI
          </Link>
        )}
        <Button variant="link" onClick={() => setSent(false)} className="mt-4 mx-auto flex min-h-11">
          Make another request
        </Button>
      </motion.div>
    );
  }

  return (
    <div>
      <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-foreground mb-2">Make a Reservation</h2>
      <p className="text-muted mb-6">Two short steps. We reply Mon–Sat, 9 AM–7 PM IST.</p>
      {/* iOS-style grouped form: the trip first (date and group side by side), then the person. */}
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div role="group" aria-labelledby="res-trip" className={FORM_GROUP}>
          <h3 id="res-trip" className={FORM_LEGEND}>Your trip</h3>
          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            <div className="min-w-0">
              <Label htmlFor="res-date">Start date</Label>
              <TextInput
                id="res-date"
                name="res-date"
                type="date"
                value={form.date}
                onChange={(e) => update("date", e.target.value)}
                required
                min={firstOpen || minDate || undefined}
                max={lastOpen}
                invalid={!!errors.date}
                aria-describedby={errors.date ? "res-date-err" : "res-date-hint"}
              />
            </div>
            <div className="min-w-0">
              <GroupStepper value={form.groupSize} onChange={(v) => update("groupSize", v)} invalid={!!errors.groupSize} />
            </div>
          </div>
          {errors.date ? (
            <FieldError id="res-date-err">{errors.date}</FieldError>
          ) : (
            <p id="res-date-hint" className="mt-1.5 text-xs text-muted">
              {batch && isBookable(batch)
                ? `${tripLabel(batch.start, trek.days)} · ${seatLabel(batch)}`
                : cal
                  ? `${cadenceLabel(cal)}, ${windowsLabel(cal)}.${cal.cadence === "weekly" ? " Another day in season is a private departure." : ""}`
                  : "We'll confirm the date with you."}
            </p>
          )}
          {errors.groupSize && <FieldError id="res-group-err">{errors.groupSize}</FieldError>}
          {trek.packages && (
            <div className="mt-4">
              <Label htmlFor="res-sharing">Package</Label>
              <Select id="res-sharing" value={form.sharing} onChange={(e) => update("sharing", e.target.value)}>
                {trek.packages.map((p) => (
                  <option key={p.label} value={p.label}>{p.label}</option>
                ))}
              </Select>
              {(() => {
                const picked = trek.packages.find((p) => p.label === form.sharing);
                return picked ? <p className="mt-1.5 text-xs text-muted"><Price inr={picked.price} /> per person</p> : null;
              })()}
            </div>
          )}
          {trek.roomSharing && (
            <div className="mt-4">
              <Label htmlFor="res-sharing">Room sharing</Label>
              <Select id="res-sharing" value={form.sharing} onChange={(e) => update("sharing", e.target.value)}>
                {trek.roomSharing.map((r) => (
                  <option key={r.label} value={r.label}>{r.label} ({r.perRoom} per room)</option>
                ))}
              </Select>
              {(() => {
                const picked = trek.roomSharing.find((r) => r.label === form.sharing);
                return picked ? <p className="mt-1.5 text-xs text-muted"><Price inr={picked.price} /> per person</p> : null;
              })()}
            </div>
          )}
          <NationalityField id="res-nationality" className="mt-4" />
        </div>

        <div role="group" aria-labelledby="res-details" className={FORM_GROUP}>
          <h3 id="res-details" className={FORM_LEGEND}>Your details</h3>
          <div className="grid gap-4 md:grid-cols-2 md:gap-5">
            <Field id="res-name" label="Full name" value={form.name} onChange={(v) => update("name", v)} required error={errors.name} autoComplete="name" />
            <Field id="res-phone" label="Phone (WhatsApp)" type="tel" value={form.phone} onChange={(v) => update("phone", v)} required error={errors.phone} autoComplete="tel" />
            <div className="md:col-span-2">
              <Field id="res-email" label="Email" type="email" value={form.email} onChange={(v) => update("email", v)} required error={errors.email} autoComplete="email" />
            </div>
          </div>
          {/* The note is optional, so it stays folded until asked for (keeps the phone form short). */}
          {showNote || form.message ? (
            <div className="mt-4">
              <Label htmlFor="res-message">Note for us (optional)</Label>
              <Textarea
                id="res-message"
                rows={3}
                value={form.message}
                onChange={(e) => update("message", e.target.value)}
                placeholder="Custom requests, dietary needs, transport questions..."
                autoFocus={showNote && !form.message}
              />
            </div>
          ) : (
            <button type="button" onClick={() => setShowNote(true)} className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-moss hover:text-forest">
              <Plus className="h-4 w-4" aria-hidden />
              Add a note (dietary needs, transport…)
            </button>
          )}
        </div>
        <PrivacyNotice />
        <Button type="submit" size="lg" variant="lime" loading={submitting} className="w-full">
          {submitting ? "Sending…" : "Send reservation request"}
        </Button>
      </form>
    </div>
  );
}

const FORM_GROUP = "rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5";
const FORM_LEGEND = "mb-3 font-heading text-lg font-medium text-foreground";

/**
 * Group size as an iOS-style stepper instead of a 12-row dropdown: − / + buttons around the
 * number, from 1 to 10, then "10+" for a group quote. Same string values as the old select.
 */
function GroupStepper({ value, onChange, invalid }: { value: string; onChange: (v: string) => void; invalid?: boolean }) {
  const n = value === "10+" ? 11 : Math.max(1, Number(value) || 1);
  const set = (next: number) => onChange(next > 10 ? "10+" : String(Math.max(1, next)));
  const label = n > 10 ? "10+" : String(n);
  const btn =
    "flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-forest transition-colors duration-150 ease-out hover:bg-glacier/70 disabled:opacity-35 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-moss";
  return (
    <div role="group" aria-labelledby="res-group-label">
      <span id="res-group-label" className="mb-1.5 block text-sm font-medium text-slate-700">Group size</span>
      <div className={cn("flex h-11 items-center justify-between rounded-xl border bg-white shadow-sm shadow-slate-900/[0.03]", invalid ? "border-red-500" : "border-slate-500")}>
        <button type="button" className={btn} onClick={() => set(n - 1)} disabled={n <= 1} aria-label="One fewer person">
          <Minus className="h-4 w-4" aria-hidden />
        </button>
        <output aria-live="polite" className="min-w-0 text-center text-base font-semibold tabular-nums text-foreground">
          {label}
          <span className="sr-only"> {n === 1 ? "person" : "persons"}</span>
        </output>
        <button type="button" className={btn} onClick={() => set(n + 1)} disabled={n > 10} aria-label="One more person">
          <Plus className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}

function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return <p id={id} className="mt-1.5 text-xs font-medium text-red-600">{children}</p>;
}

/** A labelled kit Input with its error line (linked by aria-describedby). */
function Field({ label, id, type = "text", value, onChange, required, min, error, placeholder, autoComplete }: {
  label: string;
  id: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  min?: string;
  error?: string;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <TextInput
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        min={min}
        placeholder={placeholder}
        name={id}
        autoComplete={autoComplete}
        invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
      />
      {error && <FieldError id={`${id}-err`}>{error}</FieldError>}
    </div>
  );
}
