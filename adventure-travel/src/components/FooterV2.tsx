"use client";

import { useState } from "react";
import { GOOGLE_LISTING_URL } from "@/lib/seo";
import Link from "@/components/Link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { StaggerContainer, StaggerItem } from "./MotionWrapper";
import { PriceSettings } from "./CurrencySwitcher";
import { POPULAR_TREK_SLUGS, treks } from "@/data/treks";
import { TOURS } from "@/data/tours";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { transition } from "@/lib/motion";
import { BrandIcon } from "@/components/BrandIcon";
import { CookieChoices } from "@/components/GoogleAnalytics";
import { Check, ChevronDown, Mail, MapPin, Phone } from "lucide-react";


// Compact footer (Dec 2026): Explore, Popular treks (two columns), contact + newsletter.
// The old Destinations column only repeated links to /destinations, and the Instagram
// thumbnail grid is now just the Instagram button.
const quickLinks = [
  { label: "All treks", href: "/treks" },
  { label: "Snow School", href: "/courses" },
  { label: "Destinations", href: "/destinations" },
  { label: "Camping", href: "/camping" },
  { label: "Activities", href: "/activities" },
  { label: "About us", href: "/#about" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
  { label: "Google reviews", href: GOOGLE_LISTING_URL },
];

// Site-wide links, so these carry the most internal weight: the routes we run from our
// Joshimath base first (Dronagiri and Panpatia Col had no other crawlable links).
// Picked by slug from the data, so a renamed or removed trek can't leave a dead link.
const popularTreks = [
  ...POPULAR_TREK_SLUGS.flatMap((slug) => {
    const trek = treks.find((t) => t.slug === slug);
    return trek ? [{ name: trek.name, href: `/treks/${trek.slug}` }] : [];
  }),
  // The two hub pages, so they're linked from every page too.
  { name: "Treks from Joshimath", href: "/treks-from-joshimath" },
  { name: "Winter treks in Uttarakhand", href: "/winter-treks-uttarakhand" },
  ...TOURS.map((t) => ({ name: `${t.name} (${t.days} days)`, href: t.href })),
];

const INSTAGRAM_URL = "https://instagram.com/himalayan_arc_adventure";

const EMAIL = "himalayanarcadventure@gmail.com";

const socials = [
  { label: "Instagram", href: INSTAGRAM_URL, brand: "instagram" as const },
  { label: "YouTube", href: "https://www.youtube.com/@HimalayanArcAdventure", brand: "youtube" as const },
];

const legalLinks = [
  { label: "Booking & Cancellation", href: "/cancellation-policy" },
  { label: "Terms", href: "/terms" },
  { label: "Privacy", href: "/privacy" },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function MobileAccordion({ title, children, id, openId, setOpenId }: { title: string; children: React.ReactNode; id: string; openId: string | null; setOpenId: (v: string | null) => void }) {
  const open = openId === id;
  const reduce = useReducedMotion();
  return (
    <div className="border-b border-white/10">
      <button
        onClick={() => setOpenId(open ? null : id)}
        aria-expanded={open}
        className="flex min-h-12 w-full items-center justify-between py-3 text-left"
      >
        <span className="text-[15px] font-semibold text-white/90">{title}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={reduce ? { duration: 0 } : transition("fast")} className="text-white/40">
          <ChevronDown className="h-4 w-4" aria-hidden />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={transition("base")}
            className="overflow-hidden"
          >
            <div className="pb-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FooterV2() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [openSection, setOpenSection] = useState<string | null>(null);
  const reduce = useReducedMotion();

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setStatus("error");
      return;
    }
    // No newsletter list yet: open the visitor's email app with the request ready to send,
    // and say so plainly — never a false "subscribed".
    const subject = encodeURIComponent("Add me to Himalayan Arc Adventure updates");
    const body = encodeURIComponent(`Hi! Please send trek dates and updates to ${email.trim()}.`);
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
    setStatus("success");
  };

  const onEmailChange = (v: string) => {
    setEmail(v);
    if (status !== "idle") setStatus("idle");
  };

  const statusMessage = (
    <div id="footer-newsletter-msg" aria-live="polite" className="min-h-[1.25rem]">
      <AnimatePresence mode="wait">
        {status === "success" && (
          <motion.p
            key="ok"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: transition("fast", "inOut") }}
            transition={transition("base")}
            className="mt-2 flex items-center gap-1.5 text-xs text-lime"
          >
            <Check className="h-3.5 w-3.5" aria-hidden />
            Your email app is opening. Send the message and we&apos;ll add you.
          </motion.p>
        )}
        {status === "error" && (
          <motion.p
            key="err"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: transition("fast", "inOut") }}
            transition={transition("base")}
            className="mt-2 text-xs text-red-400"
          >
            Please enter a valid email address.
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );

  const iconButton =
    "flex h-10 w-10 pointer-coarse:h-11 pointer-coarse:w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/70 transition-colors duration-150 ease-out hover:border-lime/40 hover:text-white active:bg-white/10";
  // Desktop footer: an invisible 30px-tall hit area around each link (WCAG 2.5.8), without a taller footer.
  const linkClass = "relative text-sm text-white/60 transition-colors duration-150 ease-out hover:text-lime before:absolute before:-inset-x-1 before:-inset-y-[5px] before:content-['']";

  const brand = (
    <div className="flex items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/favicon.svg" alt="" width={36} height={36} className="h-9 w-9 shrink-0" />
      <span className="flex flex-col leading-none">
        <span className="font-nav text-[11px] font-bold uppercase tracking-[0.22em] text-white/60">Himalayan Arc</span>
        <span className="font-display text-[17px] font-[800] tracking-[-0.02em] text-white">Adventure</span>
      </span>
    </div>
  );

  const socialRow = (
    <div className="flex gap-2">
      {socials.map((social) => (
        <a
          key={social.label}
          href={social.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Follow Himalayan Arc Adventure on ${social.label}`}
          className={iconButton}
        >
          <BrandIcon brand={social.brand} className="h-4 w-4" />
        </a>
      ))}
      <a href={`mailto:${EMAIL}`} aria-label="Email Himalayan Arc Adventure" className={iconButton}>
        <Mail className="h-4 w-4" aria-hidden />
      </a>
    </div>
  );

  return (
    <footer className="frame relative bg-navy-deep text-white">
      <div className="mx-auto max-w-7xl px-4 pb-6 pt-10 sm:px-6 md:pt-14 lg:px-8">
        {/* Desktop and tablet */}
        <StaggerContainer className="hidden gap-8 md:grid md:grid-cols-2 lg:grid-cols-12 lg:gap-10" staggerDelay={0.05}>
          <StaggerItem className="lg:col-span-3">
            {brand}
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/55">
              Guided Himalayan treks from Joshimath and ski courses in Auli, since 2010.
            </p>
            <div className="mt-5">{socialRow}</div>
          </StaggerItem>

          <StaggerItem className="lg:col-span-2">
            <h2 className="mb-4 font-nav text-sm font-semibold text-white/90">Explore</h2>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className={linkClass}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </StaggerItem>

          <StaggerItem className="lg:col-span-4">
            <h2 className="mb-4 font-nav text-sm font-semibold text-white/90">Popular treks</h2>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5">
              {popularTreks.map((trek) => (
                <li key={trek.name}>
                  <Link href={trek.href} className={linkClass}>{trek.name}</Link>
                </li>
              ))}
            </ul>
          </StaggerItem>

          <StaggerItem className="lg:col-span-3">
            <h2 className="mb-4 font-nav text-sm font-semibold text-white/90">Get in touch</h2>
            <ul className="space-y-2.5 text-sm text-white/60">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-lime/80" aria-hidden />
                <span>Chamoli, Joshimath 246443 · M3M Marina, Sector 68, Gurugram 122101</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-lime/80" aria-hidden />
                <span>
                  <a href="tel:+917817912062" className="hover:text-white">+91 78179 12062</a>
                  {" · "}
                  <a href="tel:+918650561564" className="hover:text-white">+91 86505 61564</a>
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-lime/80" aria-hidden />
                <a href={`mailto:${EMAIL}`} className="min-w-0 break-all hover:text-white">{EMAIL}</a>
              </li>
            </ul>

            <form onSubmit={handleNewsletter} noValidate className="dark mt-5">
              <label htmlFor="footer-newsletter" className="mb-2 block text-xs font-semibold text-white/70">
                Trek dates by email
              </label>
              <div className="flex gap-2">
                <Input
                  id="footer-newsletter"
                  type="email"
                  placeholder="Your email"
                  value={email}
                  onChange={(e) => onEmailChange(e.target.value)}
                  invalid={status === "error"}
                  aria-describedby="footer-newsletter-msg"
                  className="min-w-0 flex-1 dark:aria-[invalid=true]:border-red-400/70"
                />
                <Button type="submit" variant="lime" className="shrink-0 focus-visible:ring-offset-navy-deep">
                  Join
                </Button>
              </div>
              {statusMessage}
            </form>
          </StaggerItem>
        </StaggerContainer>

        {/* Phones: brand row, then three accordions */}
        <div className="md:hidden">
          <div className="flex items-center justify-between gap-3 pb-4">
            {brand}
            {socialRow}
          </div>

          <div className="border-t border-white/10">
            <MobileAccordion title="Explore" id="quick" openId={openSection} setOpenId={setOpenSection}>
              <ul className="grid grid-cols-2 gap-x-3">
                {quickLinks.map((l) => (
                  <li key={l.label}><Link href={l.href} className="flex min-h-11 items-center text-sm text-white/65 transition-colors duration-150 ease-out hover:text-white">{l.label}</Link></li>
                ))}
              </ul>
            </MobileAccordion>
            <MobileAccordion title="Popular treks" id="treks" openId={openSection} setOpenId={setOpenSection}>
              <ul>
                {popularTreks.map((t) => (
                  <li key={t.name}><Link href={t.href} className="flex min-h-11 items-center text-sm text-white/65 transition-colors duration-150 ease-out hover:text-white">{t.name}</Link></li>
                ))}
              </ul>
            </MobileAccordion>
            <MobileAccordion title="Contact and trek dates" id="contact" openId={openSection} setOpenId={setOpenSection}>
              <div className="space-y-1 text-sm text-white/65">
                <p>Chamoli, Joshimath · M3M Marina, Sec 68, Gurugram</p>
                <div className="flex flex-wrap gap-x-4">
                  <a href="tel:+917817912062" className="flex min-h-11 items-center text-white/85">+91 78179 12062</a>
                  <a href="tel:+918650561564" className="flex min-h-11 items-center text-white/85">+91 86505 61564</a>
                </div>
                <a href={`mailto:${EMAIL}`} className="flex min-h-11 items-center break-all text-xs text-white/65">{EMAIL}</a>
                <form onSubmit={handleNewsletter} noValidate className="dark pt-2">
                  <div className="flex gap-2">
                    <Input value={email} onChange={(e) => onEmailChange(e.target.value)} type="email" placeholder="Your email" aria-label="Email for trek dates" invalid={status === "error"} className="min-w-0 flex-1 dark:aria-[invalid=true]:border-red-400/60" />
                    <Button type="submit" variant="lime" className="shrink-0 focus-visible:ring-offset-navy-deep">Join</Button>
                  </div>
                </form>
              </div>
            </MobileAccordion>
          </div>
        </div>

        {/* Bottom. No scroll reveal: it sits in the page's last 80px, where the reveal never fired on desktop. */}
          <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-5 md:mt-10 md:flex-row md:items-start">
            <p className="text-center text-xs leading-relaxed text-white/50 md:text-left">
              &copy; {new Date().getFullYear()} Himalayan Arc Adventure · Registered with the Uttarakhand Tourism Development Board.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs text-white/50">
              <PriceSettings />
              {legalLinks.map((link) => (
                <Link key={link.label} href={link.href} className="inline-flex min-h-11 items-center transition-colors duration-150 ease-out hover:text-white md:min-h-0">
                  {link.label}
                </Link>
              ))}
              <CookieChoices className="inline-flex min-h-11 items-center transition-colors duration-150 ease-out hover:text-white md:min-h-0" />
            </div>
          </div>
      </div>
    </footer>
  );
}
