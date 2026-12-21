"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import Link from "@/components/Link";
import { Button } from "@/components/ui/button";
import {
  contactMethod,
  GA_ID,
  gaAvailable,
  gaPageView,
  isAdminPath,
  isChoiceReopened,
  readConsent,
  rememberLanding,
  reopenConsent,
  saveConsent,
  stopGa,
  subscribeConsent,
  track,
} from "@/lib/analytics";

/** "ask" shows the bar; "ssr" keeps it out of the exported HTML. */
type State = "ssr" | "off" | "ask" | "granted" | "denied";

const snapshot = (): State => (!gaAvailable() ? "off" : isChoiceReopened() ? "ask" : (readConsent() ?? "ask"));

/**
 * Google Analytics 4, only after the visitor allows it. Until then nothing is loaded from Google
 * and no cookie is set. Page views are sent here on every route change, because the site changes
 * pages without a reload; see docs/seo/google-analytics.md.
 */
export default function GoogleAnalytics() {
  const pathname = usePathname();
  const state = useSyncExternalStore<State>(subscribeConsent, snapshot, () => "ssr");

  useEffect(rememberLanding, []);

  useEffect(() => {
    if (state !== "granted") return;
    // A moment later, so the new page's title is in place.
    const timer = setTimeout(gaPageView, 150);
    return () => clearTimeout(timer);
  }, [state, pathname]);

  // Every WhatsApp, phone and email link counts as an enquiry; only the channel is sent.
  useEffect(() => {
    if (state !== "granted") return;
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest("a[href]:not([data-share])") : null;
      const method = link && contactMethod((link as HTMLAnchorElement).href);
      if (method) track("generate_lead", { method });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [state]);

  // Paying customers and staff aren't interrupted; they can still choose from the footer elsewhere.
  if (state !== "ask" || isAdminPath(pathname) || pathname.startsWith("/checkout")) return null;

  const choose = (choice: "granted" | "denied") => {
    if (choice === "denied") stopGa();
    saveConsent(choice);
  };

  return (
    <section
      aria-label="Analytics cookies"
      // Phones: clear of the dock and the booking bars at the bottom edge.
      className="fixed inset-x-3 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-[73] mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-700 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)] lg:inset-x-auto lg:bottom-5 lg:left-5 lg:mx-0"
    >
      <p>
        May we use Google Analytics cookies to see which pages help people plan a trip? No ads.{" "}
        <Link href="/privacy#cookies" className="font-medium text-moss underline underline-offset-2">
          Details
        </Link>
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={() => choose("denied")}>No thanks</Button>
        <Button variant="outline" onClick={() => choose("granted")}>Allow</Button>
      </div>
    </section>
  );
}

/** Reopens the choice (footer, privacy page). */
export function CookieChoices({ className }: { className?: string }) {
  if (!GA_ID) return null;
  return (
    <button type="button" onClick={reopenConsent} className={className}>
      Cookie choices
    </button>
  );
}
