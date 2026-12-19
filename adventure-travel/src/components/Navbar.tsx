"use client";

import { useState, useEffect, useRef, useCallback, type ReactNode } from "react";
import Link from "@/components/Link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { treks, byPopularity, DIFFICULTY_COLORS } from "@/data/treks";
import CardSlider from "@/components/CardSlider";
import { TOURS } from "@/data/tours";
import DesktopSearch from "@/components/DesktopSearch";
import Price from "@/components/Price";
import NoPhoto from "@/components/NoPhoto";
import SmartImage from "@/components/SmartImage";
import { ElevationLine } from "@/components/ElevationLine";
import { buttonVariants } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { SPRING, transition } from "@/lib/motion";

const WHATSAPP = "https://wa.me/917817912062";

type MenuId = "treks" | "tours" | "account";

// Desktop links (master prompt 11): the four experiences, then About and Contact. Every target is
// an existing route or anchor: Snow School = /courses, Camping = the camping section of
// /activities, About = the "why trek with us" section on the home page (id="about").
// Destinations and Activities moved into the Tours & Holidays menu.
const NAV: { label: string; href: string; menu?: MenuId }[] = [
  { label: "Treks", href: "/treks", menu: "treks" },
  { label: "Snow School", href: "/courses" },
  { label: "Tours & Holidays", href: "/tours", menu: "tours" },
  { label: "Camping", href: "/activities#camping" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/contact" },
];

/** Rows of the desktop Tours & Holidays menu. */
const TOURS_MENU = [
  ...TOURS.map((t) => ({ label: t.name, description: `${t.days} days · ${t.route.join(" – ")}`, href: t.href })),
  { label: "Destinations", description: "Where we trek and travel", href: "/destinations" },
  { label: "Activities", description: "Camping, skiing, paragliding", href: "/activities" },
];

// Quick chips in the phone menu: treks with our own photos.
const MENU_TREK_SLUGS = ["kedarkantha", "valley-of-flowers", "har-ki-dun", "kuari-pass"];
const MENU_TREKS = MENU_TREK_SLUGS.map((s) => treks.find((t) => t.slug === s)).filter((t): t is (typeof treks)[number] => Boolean(t));
const REGION_LINKS = ["Uttarakhand", "Himachal Pradesh"].map((region) => ({
  region,
  count: treks.filter((t) => t.region === region).length,
}));
const DIFFICULTY_LINKS = (["Easy", "Moderate", "Challenging", "Strenuous"] as const).map((difficulty) => ({
  difficulty,
  count: treks.filter((t) => t.difficulty === difficulty).length,
}));

const icon = (d: string) => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6} aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" d={d} />
  </svg>
);

const activities = [
  {
    label: "Trekking",
    href: "/treks",
    description: "Guided Himalayan treks",
    icon: icon("M3 20l6.5-11 4 6.5 2.5-4L21 20H3zM14 6a2 2 0 100-4 2 2 0 000 4z"),
  },
  {
    label: "Skiing & Snowboarding",
    href: "/activities#skiing",
    description: "7-day courses in Auli",
    icon: icon("M4 20l16-6M7 4l4 9M9.5 7.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM13 13l3 3"),
  },
  {
    label: "Camping",
    href: "/activities#camping",
    description: "Riverside & mountain camps",
    icon: icon("M2 20h20M12 4L4 20M12 4l8 16M12 4v16M9.5 20L12 15l2.5 5"),
  },
  {
    label: "Paragliding",
    href: "/activities#paragliding",
    description: "Tandem flights in Bir Billing",
    icon: icon("M3 9c3-4 15-4 18 0M3 9l9 8 9-8M12 17v3M8 9.5l4 7.5M16 9.5l-4 7.5"),
  },
];

type MobileLink = { label: string; href: string; count?: number };

/** The phone menu: plain links; Treks and Activities open a short sub-list. */
const MOBILE_NAV: (MobileLink & { sub?: MobileLink[] })[] = [
  { label: "Home", href: "/" },
  {
    label: "Treks",
    href: "/treks",
    sub: [
      { label: "All treks", href: "/treks", count: treks.length },
      ...REGION_LINKS.map((r) => ({ label: r.region, href: `/treks?region=${encodeURIComponent(r.region)}`, count: r.count })),
      { label: "Treks from Joshimath", href: "/treks-from-joshimath" },
      { label: "Winter treks", href: "/winter-treks-uttarakhand" },
    ],
  },
  {
    label: "Tours",
    href: "/tours",
    sub: [...TOURS.map((t) => ({ label: `${t.name} (${t.days} days)`, href: t.href })), { label: "All tours", href: "/tours" }],
  },
  { label: "Destinations", href: "/destinations" },
  { label: "Courses", href: "/courses" },
  {
    label: "Activities",
    href: "/activities",
    sub: [...activities.map(({ label, href }) => ({ label, href })), { label: "All activities", href: "/activities" }],
  },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

/** Phone-menu rows: iOS grouped-list rows, sentence case, a press tint instead of hover boxes. */
const MOBILE_ROW =
  "flex min-h-12 w-full items-center gap-2 px-4 text-left text-[17px] font-medium tracking-[-0.01em] transition-colors duration-150 ease-out active:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-lime";

/** Keyboard focus for rows inside the menus: inset, so the panels' overflow-hidden can't clip it. */
const ROW_FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400";

const MENU_ROW = `block rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150 ease-out hover:bg-white/[0.06] hover:text-white focus-visible:bg-white/[0.06] focus-visible:text-white ${ROW_FOCUS}`;

const ChevronDown = ({ open }: { open: boolean }) => (
  <svg
    className={`h-3.5 w-3.5 opacity-60 transition-transform duration-150 ease-out motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2.2}
    aria-hidden
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
  </svg>
);

const ChevronRight = ({ className = "" }: { className?: string }) => (
  <svg className={cn("h-4 w-4 text-white/35", className)} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2} aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
  </svg>
);

const ArrowRight = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
  </svg>
);

const WhatsAppIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.04 21.5h-.01a9.45 9.45 0 01-4.82-1.32l-.35-.2-3.58.94.96-3.49-.23-.36a9.43 9.43 0 01-1.45-5.03C2.56 6.83 6.8 2.6 12.05 2.6a9.4 9.4 0 016.69 2.78 9.4 9.4 0 012.77 6.7c0 5.23-4.25 9.42-9.47 9.42zm8.05-17.48A11.32 11.32 0 0012.04.7C5.77.7.66 5.8.66 12.08c0 2 .52 3.96 1.52 5.69L.57 23.3l5.67-1.49a11.35 11.35 0 005.43 1.38h.01c6.27 0 11.38-5.1 11.38-11.38 0-3.04-1.18-5.9-3.33-8.05z" />
  </svg>
);

/** Fade-and-settle for the desktop menus; a plain fade for reduced motion. */
function MenuPanel({ reduce, className, children, id, label }: { reduce: boolean; className: string; children: ReactNode; id: string; label: string }) {
  return (
    <motion.div
      id={id}
      role="region"
      aria-label={label}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8, filter: "blur(4px)" }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, filter: "blur(2px)" }}
      transition={transition("base")}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function Navbar() {
  const { user } = useAuth();
  const router = useRouter();
  const reduce = Boolean(useReducedMotion());
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSub, setMobileSub] = useState<string | null>(null);
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navRef = useRef<HTMLElement>(null);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  // Anchor links (Camping, About) count as current only on their own page, and never on home.
  const isNavActive = (href: string) => {
    if (!href.includes("#")) return isActive(href);
    const base = href.split("#")[0];
    return base !== "/" && pathname.startsWith(base);
  };
  const isAdmin = user?.app_metadata?.role === "admin";
  const firstName = user?.user_metadata?.full_name?.split(" ")[0] || user?.email?.split("@")[0] || "";
  const initial = (firstName[0] || "U").toUpperCase();

  const handleLogout = async () => {
    setOpenMenu(null);
    const { signOut } = await import("@/lib/auth");
    await signOut();
    router.push("/");
  };

  // Hover opens a menu straight away; leaving waits a beat so the pointer can travel
  // from the trigger into the panel without it snapping shut.
  const cancelClose = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  }, []);
  const openNow = (id: MenuId) => {
    cancelClose();
    setOpenMenu(id);
  };
  const closeSoon = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpenMenu(null), 160);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close everything on navigation.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!openMenu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const trigger = document.getElementById(`nav-trigger-${openMenu}`);
      setOpenMenu(null);
      trigger?.focus();
    };
    const onDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenMenu(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [openMenu]);

  // The Sheet handles Escape, scroll lock, the focus trap and focus return. It portals
  // outside the lg:hidden wrapper, so close it if the window grows to desktop width.
  useEffect(() => {
    if (!mobileOpen) return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && setMobileOpen(false);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [mobileOpen]);

  useEffect(() => cancelClose, [cancelClose]);

  // Nearly clear glass over the home hero photo; forest glass everywhere else and once scrolled.
  const clear = pathname === "/" && !scrolled && openMenu === null;

  return (
    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
      <nav
        ref={navRef}
        aria-label="Main"
        onPointerLeave={(e) => e.pointerType === "mouse" && closeSoon()}
        // On the home page it sits inside the framed hero, so it is inset a little further there.
        className={cn(
          "fixed inset-x-0 top-0 z-50 px-2 pt-2 transition-[padding] duration-300 ease-out motion-reduce:transition-none sm:px-3 sm:pt-3",
          // Over the framed home hero it sits inside the frame; once scrolled it takes the site gutter.
          pathname === "/" && !scrolled && "px-4 pt-4 sm:px-5 sm:pt-5 md:px-6 md:pt-6"
        )}
      >
        <div
          className={`relative mx-auto max-w-7xl rounded-2xl transition-[background-color,border-color,box-shadow] duration-300 ease-out motion-reduce:transition-none ${
            clear ? "glass-clear" : "glass-forest"
          }`}
        >
          <div className={`flex items-center gap-4 pl-3 pr-2 transition-[height] duration-300 ease-out motion-reduce:transition-none sm:pl-4 sm:pr-3 lg:pl-5 ${scrolled ? "h-14" : "h-16"}`}>
            {/* Brand */}
            <Link href="/" className="group flex shrink-0 items-center gap-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 sm:gap-3" aria-label="Himalayan Arc Adventure home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/badge.png"
                alt=""
                width={192}
                height={192}
                className={`w-auto rounded-full ring-1 ring-white/15 transition-[height,transform] duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none ${scrolled ? "h-9" : "h-10 sm:h-11"}`}
              />
              {/* Small desktops (1024–1279) show the badge alone, so the six links fit on one line. */}
              <span className="flex min-w-0 flex-col leading-none lg:max-xl:hidden">
                <span className="whitespace-nowrap font-nav text-[13px] font-bold tracking-[-0.02em] text-white sm:text-[17px]">Himalayan Arc</span>{" "}
                <span className="mt-1 whitespace-nowrap font-nav text-[8px] font-semibold uppercase tracking-[0.2em] text-emerald-200 sm:text-[10px] sm:tracking-[0.28em]">Adventure</span>
              </span>
            </Link>

            {/* Desktop links */}
            {/* Not positioned, so the Treks panel spans the whole bar rather than this list. */}
            <ul className="ml-2 hidden items-center lg:flex" onPointerLeave={() => setHovered(null)}>
              {NAV.map((item) => {
                const active = isNavActive(item.href);
                const open = item.menu ? openMenu === item.menu : false;
                const highlight = hovered === item.label || open;
                const label = (
                  <>
                    {(highlight || active) && (
                      <motion.span
                        layoutId={reduce ? undefined : "nav-hover"}
                        transition={{ type: "spring", stiffness: 520, damping: 42 }}
                        className="absolute inset-x-3 bottom-0.5 h-0.5 rounded-full bg-lime"
                        aria-hidden
                      />
                    )}
                    {item.label}
                    {item.menu && <ChevronDown open={open} />}
                  </>
                );
                const linkClass = `relative z-0 flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2 xl:px-3.5 font-nav text-[15px] font-medium tracking-[-0.01em] transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                  active || highlight ? "text-white" : "text-white/70"
                }`;
                return (
                  <li
                    key={item.label}
                    onPointerEnter={(e) => {
                      if (e.pointerType !== "mouse") return;
                      setHovered(item.label);
                      if (item.menu) openNow(item.menu);
                      else closeSoon();
                    }}
                    className={item.menu === "tours" ? "relative" : undefined}
                    // Keyboard: Tab out of an open menu closes it; ArrowDown on its trigger opens it
                    // and moves into the first row.
                    onBlur={(e) => {
                      if (item.menu && open && !e.currentTarget.contains(e.relatedTarget as Node | null)) setOpenMenu(null);
                    }}
                    onKeyDown={(e) => {
                      if (!item.menu || e.key !== "ArrowDown") return;
                      e.preventDefault();
                      const li = e.currentTarget;
                      if (!open) setOpenMenu(item.menu);
                      requestAnimationFrame(() => requestAnimationFrame(() => li.querySelector<HTMLElement>(`#nav-menu-${item.menu} a`)?.focus()));
                    }}
                  >
                    {item.menu ? (
                      <button
                        id={`nav-trigger-${item.menu}`}
                        type="button"
                        aria-expanded={open}
                        aria-controls={`nav-menu-${item.menu}`}
                        onClick={() => setOpenMenu(open ? null : item.menu!)}
                        className={linkClass}
                      >
                        {label}
                      </button>
                    ) : (
                      <Link href={item.href} aria-current={active ? "page" : undefined} className={linkClass}>
                        {label}
                      </Link>
                    )}

                    {/* Tours & Holidays: a compact menu under its own trigger */}
                    {item.menu === "tours" && (
                      <AnimatePresence>
                        {open && (
                          <MenuPanel
                            reduce={reduce}
                            id="nav-menu-tours"
                            label="Tours and holidays"
                            className="absolute left-1/2 top-full mt-3 max-h-[calc(100dvh-6rem)] w-[340px] -translate-x-1/2 overflow-y-auto overscroll-contain rounded-2xl border border-white/10 bg-navy-deep p-2 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.75)]"
                          >
                            {TOURS_MENU.map((row) => (
                              <Link
                                key={row.href}
                                href={row.href}
                                onClick={() => setOpenMenu(null)}
                                className={cn("block rounded-xl px-3 py-2.5 transition-colors duration-150 ease-out hover:bg-white/[0.06] focus-visible:bg-white/[0.06]", ROW_FOCUS)}
                              >
                                <span className="block text-sm font-semibold text-white">{row.label}</span>
                                <span className="block text-xs text-white/60">{row.description}</span>
                              </Link>
                            ))}
                            <Link
                              href="/tours"
                              onClick={() => setOpenMenu(null)}
                              className={cn("mt-1 flex items-center justify-between rounded-xl border-t border-white/[0.06] px-3 py-3 text-sm font-semibold text-emerald-300 transition-colors duration-150 ease-out hover:bg-white/[0.04]", ROW_FOCUS)}
                            >
                              All tours and holidays
                              <ArrowRight />
                            </Link>
                          </MenuPanel>
                        )}
                      </AnimatePresence>
                    )}

                    {/* Treks: full-width menu built from the trek catalogue */}
                    {item.menu === "treks" && (
                      <AnimatePresence>
                        {open && (
                          <MenuPanel
                            reduce={reduce}
                            id="nav-menu-treks"
                            label="Treks"
                            className="absolute inset-x-0 top-full mt-2 max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain rounded-2xl border border-white/10 bg-navy-deep shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)]"
                          >
                            <TreksMenu onNavigate={() => setOpenMenu(null)} />
                          </MenuPanel>
                        )}
                      </AnimatePresence>
                    )}
                  </li>
                );
              })}
            </ul>

            {/* Right side */}
            <div className="ml-auto flex items-center gap-2 sm:gap-3">
              <DesktopSearch />
              {user ? (
                <div className="relative hidden lg:block" onPointerEnter={(e) => e.pointerType === "mouse" && openNow("account")}>
                  <button
                    id="nav-trigger-account"
                    type="button"
                    aria-expanded={openMenu === "account"}
                    aria-controls="nav-menu-account"
                    onClick={() => setOpenMenu(openMenu === "account" ? null : "account")}
                    className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1 pl-1 pr-3 text-sm font-semibold text-white transition-colors duration-150 ease-out hover:bg-white/[0.09] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 font-nav text-sm font-bold text-navy-deep">{initial}</span>
                    <span className="max-w-[9rem] truncate">{firstName}</span>
                    <ChevronDown open={openMenu === "account"} />
                  </button>
                  <AnimatePresence>
                    {openMenu === "account" && (
                      <MenuPanel
                        reduce={reduce}
                        id="nav-menu-account"
                        label="Account"
                        className="absolute right-0 top-full mt-3 w-56 overflow-hidden rounded-2xl border border-white/10 bg-navy-deep p-1.5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.75)]"
                      >
                        <p className="truncate px-3 pb-2 pt-2 text-xs text-white/60">{user.email}</p>
                        <Link href="/dashboard" onClick={() => setOpenMenu(null)} className={cn(MENU_ROW, "text-white/85")}>
                          My bookings
                        </Link>
                        {isAdmin && (
                          <Link href="/admin/bookings" onClick={() => setOpenMenu(null)} className={cn(MENU_ROW, "text-white/85")}>
                            Admin
                          </Link>
                        )}
                        <button type="button" onClick={() => void handleLogout()} className={cn(MENU_ROW, "w-full text-left text-white/60")}>
                          Log out
                        </button>
                      </MenuPanel>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="hidden items-center gap-1 lg:flex">
                  <Link href="/login" className="whitespace-nowrap rounded-full px-3.5 py-2 font-nav text-[15px] font-medium text-white/75 transition-colors duration-150 ease-out hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
                    Log in
                  </Link>
                  {/* The bar's one lime button is the thing people come for; sign-up stays one click away on the login page and in the phone menu. */}
                  <Link
                    href="/treks"
                    className={buttonVariants({
                      variant: "lime",
                      className: "h-10 rounded-xl px-5 font-nav text-[15px] focus-visible:ring-lime focus-visible:ring-offset-forest",
                    })}
                  >
                    Book a trek
                  </Link>
                </div>
              )}

              {/* Mobile toggle — morphing hamburger; the Sheet trigger, so focus returns here on close */}
              <SheetTrigger asChild>
                <button
                  aria-label={mobileOpen ? "Close menu" : "Open menu"}
                  className="relative z-50 flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition-[background-color,transform] duration-150 ease-out hover:bg-white/10 active:scale-95 motion-reduce:active:scale-100 lg:hidden"
                >
                  <span className="relative block h-4 w-5">
                    <motion.span
                      className="absolute left-0 top-0 block h-0.5 w-5 rounded-full bg-white"
                      animate={reduce ? {} : mobileOpen ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }}
                      transition={transition("base")}
                    />
                    <motion.span
                      className="absolute left-0 top-[7px] block h-0.5 w-5 rounded-full bg-white"
                      animate={reduce ? {} : mobileOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
                      transition={transition("fast")}
                      style={{ transformOrigin: "center" }}
                    />
                    <motion.span
                      className="absolute left-0 top-[14px] block h-0.5 w-5 rounded-full bg-white"
                      animate={reduce ? {} : mobileOpen ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }}
                      transition={transition("base")}
                    />
                  </span>
                </button>
              </SheetTrigger>
            </div>
          </div>
        </div>
      </nav>

      {/* Phone menu: an inset forest-glass card that pops out of the menu button, iOS-style.
          Grouped rows in sentence case, lime for the current page and the main action. */}
      <SheetContent
        side="top"
        tone="dark"
        title="Menu"
        hideTitle
        hideClose
        popFrom="top right"
        overlayClassName="bg-slate-950/25 backdrop-blur-none"
        className="glass-forest glass-thin menu-sheet inset-x-2 top-2 w-auto max-h-[calc(100dvh-1rem)] pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
      >
        <div className="flex h-16 shrink-0 items-center justify-between pl-4 pr-3">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            aria-label="Himalayan Arc Adventure home"
            className="flex items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/badge.png" alt="" width={192} height={192} className="h-10 w-auto rounded-full ring-1 ring-white/20" />
            <span className="flex flex-col leading-none">
              <span className="whitespace-nowrap font-nav text-[15px] font-bold tracking-[-0.02em] text-white">Himalayan Arc</span>
              <span className="mt-1 whitespace-nowrap font-nav text-[9px] font-semibold uppercase tracking-[0.26em] text-lime">Adventure</span>
            </span>
          </Link>
          <SheetClose
            aria-label="Close menu"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-[background-color,transform] duration-150 ease-out hover:bg-white/15 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime motion-reduce:active:scale-100"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
              <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
            </svg>
          </SheetClose>
        </div>

        <motion.div
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.03, delayChildren: reduce ? 0 : 0.06 } } }}
          className="flex flex-col gap-3 px-3 pb-1"
        >
          <MobileItem reduce={reduce} className="overflow-hidden rounded-[24px] bg-white/[0.08]">
            <ul className="divide-y divide-white/10">
              {MOBILE_NAV.map((item) => {
                const active = isActive(item.href);
                const tone = active ? "text-lime" : "text-white";
                if (!item.sub) {
                  return (
                    <li key={item.label}>
                      <Link href={item.href} onClick={() => setMobileOpen(false)} aria-current={active ? "page" : undefined} className={cn(MOBILE_ROW, tone)}>
                        {item.label}
                        <ChevronRight className="ml-auto" />
                      </Link>
                    </li>
                  );
                }
                const open = mobileSub === item.label;
                return (
                  <li key={item.label}>
                    <button type="button" onClick={() => setMobileSub(open ? null : item.label)} aria-expanded={open} className={cn(MOBILE_ROW, tone)}>
                      {item.label}
                      <span className="ml-auto text-white/50">
                        <ChevronDown open={open} />
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                          animate={reduce ? { opacity: 1 } : { opacity: 1, height: "auto" }}
                          exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                          transition={reduce ? transition("base") : SPRING.sheet}
                          className="overflow-hidden"
                        >
                          <ul className="pb-2 pl-4">
                            {item.sub.map((s) => (
                              <li key={s.label}>
                                <Link
                                  href={s.href}
                                  onClick={() => setMobileOpen(false)}
                                  className={cn("flex min-h-11 items-center gap-2 rounded-xl px-3 text-[15px] text-white/75 transition-colors duration-150 ease-out hover:text-white active:bg-white/10", ROW_FOCUS)}
                                >
                                  {s.label}
                                  {s.count !== undefined && <span className="ml-auto pr-2 text-[13px] tabular-nums text-white/40">{s.count}</span>}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          </MobileItem>

          <MobileItem reduce={reduce} className="overflow-hidden rounded-[24px] bg-white/[0.08]">
            {user ? (
              <ul className="divide-y divide-white/10">
                <li>
                  <Link href="/dashboard" onClick={() => setMobileOpen(false)} className={cn(MOBILE_ROW, "gap-3 text-white")}>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-lime font-nav text-xs font-bold text-forest-deep">{initial}</span>
                    My bookings
                    <ChevronRight className="ml-auto" />
                  </Link>
                </li>
                {isAdmin && (
                  <li>
                    <Link href="/admin/bookings" onClick={() => setMobileOpen(false)} className={cn(MOBILE_ROW, "text-white")}>
                      Admin
                      <ChevronRight className="ml-auto" />
                    </Link>
                  </li>
                )}
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      void handleLogout();
                      setMobileOpen(false);
                    }}
                    className={cn(MOBILE_ROW, "text-white/60")}
                  >
                    Log out
                  </button>
                </li>
              </ul>
            ) : (
              <div className="grid grid-cols-2 divide-x divide-white/10">
                <Link href="/login" onClick={() => setMobileOpen(false)} className={cn(MOBILE_ROW, "justify-center text-white")}>
                  Log in
                </Link>
                <Link href="/signup" onClick={() => setMobileOpen(false)} className={cn(MOBILE_ROW, "justify-center text-lime")}>
                  Sign up
                </Link>
              </div>
            )}
          </MobileItem>

          <MobileItem reduce={reduce}>
            <p className="px-1 pb-2 font-nav text-xs font-medium text-white/55">Popular treks</p>
            <ul className="flex flex-wrap gap-2">
              {MENU_TREKS.map((t) => (
                <li key={t.slug}>
                  <Link
                    href={`/treks/${t.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex min-h-10 items-center rounded-full border border-white/15 bg-white/[0.06] px-3.5 text-[13px] text-white/85 transition-[background-color,transform] duration-150 ease-out hover:bg-white/10 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime motion-reduce:active:scale-100"
                  >
                    {t.name}
                  </Link>
                </li>
              ))}
            </ul>
          </MobileItem>

          <MobileItem reduce={reduce}>
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-[24px] bg-lime px-4 text-[15px] font-semibold text-forest-deep transition-[background-color,transform] duration-150 ease-out hover:bg-lime-strong active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white motion-reduce:active:scale-100"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Chat with us on WhatsApp
            </a>
          </MobileItem>
        </motion.div>
      </SheetContent>
    </Sheet>
  );
}

function MobileItem({ reduce, className, children }: { reduce: boolean; className?: string; children: ReactNode }) {
  return (
    <motion.div
      variants={{
        hidden: reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(10px)" },
        show: reduce ? { opacity: 1 } : { opacity: 1, transform: "translateY(0px)" },
      }}
      transition={transition("slow")}
      className={className}
    >
      {children}
    </motion.div>
  );
}

type TrekFilter = { kind: "region"; value: string } | { kind: "difficulty"; value: string } | null;
const MENU_ALL_TREKS = byPopularity(treks);

/**
 * The desktop Treks menu: regions and grades on the left, every trek in a swipeable row on the right.
 * Pointing at (or tabbing to) a region or grade narrows the row to it; clicking still opens /treks
 * filtered the same way.
 */
function TreksMenu({ onNavigate }: { onNavigate: () => void }) {
  const reduce = useReducedMotion();
  const [filter, setFilter] = useState<TrekFilter>(null);
  const list = filter
    ? MENU_ALL_TREKS.filter((t) => (filter.kind === "region" ? t.region === filter.value : t.difficulty === filter.value))
    : MENU_ALL_TREKS;
  const isOn = (kind: "region" | "difficulty", value: string) => filter?.kind === kind && filter.value === value;
  const rowClass = (on: boolean) =>
    cn(
      "relative isolate -mx-2 flex items-center rounded-xl px-2 py-1.5 text-[15px] font-medium transition-colors duration-150 ease-out hover:bg-white/[0.06] hover:text-white",
      on ? "text-white" : "text-white/85",
      ROW_FOCUS
    );

  return (
    <div className="mx-auto grid max-w-7xl grid-cols-[220px_minmax(0,1fr)] gap-10 px-8 py-8 xl:grid-cols-[240px_minmax(0,1fr)]">
      <div className="space-y-7">
        <div>
          <p className="mb-2.5 font-nav text-xs font-semibold text-white/60">By region</p>
          <ul className="space-y-0.5">
            {REGION_LINKS.map((r) => (
              <li key={r.region}>
                <Link
                  href={`/treks?region=${encodeURIComponent(r.region)}`}
                  onClick={onNavigate}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setFilter({ kind: "region", value: r.region })}
                  onFocus={() => setFilter({ kind: "region", value: r.region })}
                  className={cn(rowClass(isOn("region", r.region)), "justify-between")}
                >
                  {/* the highlight slides from row to row */}
                  {isOn("region", r.region) && (
                    <motion.span layoutId="treks-menu-filter" aria-hidden className="absolute inset-0 -z-10 rounded-xl bg-white/[0.1]" transition={reduce ? { duration: 0 } : SPRING.pill} />
                  )}
                  {r.region}
                  <span className="text-xs tabular-nums text-white/40">{r.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-2.5 font-nav text-xs font-semibold text-white/60">By difficulty</p>
          <ul className="space-y-0.5">
            {DIFFICULTY_LINKS.map((d) => (
              <li key={d.difficulty}>
                <Link
                  href={`/treks?difficulty=${d.difficulty}`}
                  onClick={onNavigate}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setFilter({ kind: "difficulty", value: d.difficulty })}
                  onFocus={() => setFilter({ kind: "difficulty", value: d.difficulty })}
                  className={cn(rowClass(isOn("difficulty", d.difficulty)), "gap-2.5")}
                >
                  {/* the highlight slides from row to row */}
                  {isOn("difficulty", d.difficulty) && (
                    <motion.span layoutId="treks-menu-filter" aria-hidden className="absolute inset-0 -z-10 rounded-xl bg-white/[0.1]" transition={reduce ? { duration: 0 } : SPRING.pill} />
                  )}
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: DIFFICULTY_COLORS[d.difficulty] }} aria-hidden />
                  {d.difficulty}
                  <span className="ml-auto text-xs tabular-nums text-white/40">{d.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="min-w-0">
        <CardSlider
          label={filter ? `${filter.value} treks` : "All treks"}
          tone="dark"
          resetKey={filter ? `${filter.kind}:${filter.value}` : "all"}
          header={
            <div className="flex items-center gap-3">
              <p className="font-nav text-xs font-semibold text-white/60" aria-live="polite">
                {filter ? `${filter.value} · ${list.length} ${list.length === 1 ? "trek" : "treks"}` : `All ${treks.length} treks`}
              </p>
              {filter && (
                <button
                  type="button"
                  onClick={() => setFilter(null)}
                  className="rounded-full border border-white/15 px-2.5 py-0.5 text-xs font-semibold text-white/70 transition-colors duration-150 ease-out hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  Show all
                </button>
              )}
              <Link
                href={filter ? (filter.kind === "region" ? `/treks?region=${encodeURIComponent(filter.value)}` : `/treks?difficulty=${filter.value}`) : "/treks"}
                onClick={onNavigate}
                className="group/all flex items-center gap-1.5 rounded-full text-sm font-semibold text-emerald-300 transition-colors duration-150 ease-out hover:text-emerald-200"
              >
                Open list
                <ArrowRight className="h-4 w-4 transition-transform duration-150 ease-out group-hover/all:translate-x-0.5 motion-reduce:transition-none" />
              </Link>
            </div>
          }
        >
          <AnimatePresence mode="popLayout" initial={false}>
          {list.map((t) => (
            <motion.li
              key={t.slug}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.94 }}
              transition={SPRING.pill}
              className="w-[calc((100%-3rem)/4)] shrink-0 snap-start"
            >
              <Link href={`/treks/${t.slug}`} onClick={onNavigate} className="group/card block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
                {/* Same card language as the home trek rail: photo, name over it, big numerals, real elevation line. */}
                <span className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-white/5">
                  {t.image ? (
                    <SmartImage
                      src={t.image}
                      alt=""
                      loading="lazy"
                      sizes="240px"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover/card:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover/card:scale-100"
                    />
                  ) : (
                    <NoPhoto className="h-full w-full" />
                  )}
                  <span className="absolute inset-0 z-[2] bg-gradient-to-t from-navy-deep via-navy-deep/35 to-transparent" aria-hidden />
                  <span className="absolute left-3 top-3 z-[2] font-nav text-[10px] font-semibold uppercase tracking-[0.14em] text-white/85">{t.difficulty}</span>
                  <span className="absolute inset-x-0 bottom-0 z-[2] block px-3 pb-3">
                    <span className="block font-heading text-[17px] font-semibold leading-tight text-white transition-colors duration-150 ease-out group-hover/card:text-emerald-200">{t.name}</span>
                    <span className="mt-1.5 flex items-baseline gap-3 font-heading text-white">
                      <span className="text-xl font-semibold tabular-nums">{t.days}<span className="ml-0.5 font-nav text-[10px] font-medium text-white/70"> days</span></span>
                      <span className="text-xl font-semibold tabular-nums">{t.maxAltitude.toLocaleString("en-IN")}<span className="ml-0.5 font-nav text-[10px] font-medium text-white/70"> m</span></span>
                    </span>
                    <span className="mt-1.5 block h-5 text-white/80">
                      <ElevationLine profile={t.elevationProfile} compact strokeWidth={1.25} />
                    </span>
                  </span>
                </span>
                <span className="mt-2 block text-[13px] text-white/60">
                  from <Price inr={t.price} /> / person
                </span>
              </Link>
            </motion.li>
          ))}
          </AnimatePresence>
        </CardSlider>
        <a
          href={WHATSAPP}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white/75 transition-colors duration-150 ease-out hover:border-emerald-400/30 hover:bg-emerald-400/[0.06] hover:text-white"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-white">
            <WhatsAppIcon />
          </span>
          <span>
            <span className="font-semibold text-white">Not sure which trek suits you?</span> Ask our mountain experts on WhatsApp.
          </span>
          <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-white/40" />
        </a>
      </div>
    </div>
  );
}
