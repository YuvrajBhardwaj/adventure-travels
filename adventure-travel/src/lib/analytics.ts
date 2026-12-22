import { SITE_URL } from "./seo";

/**
 * Privacy filter for Vercel Web Analytics (src/components/SiteAnalytics.tsx). Some of our
 * addresses carry private values (checkout ?booking= ids, password-reset ?token_hash= codes),
 * so the query string and #hash are dropped before anything is sent, and the admin area
 * isn't counted at all. /privacy describes this; keep the two in step.
 */
export function stripPageView<T extends { url: string }>(event: T): T | null {
  const url = new URL(event.url);
  if (isAdminPath(url.pathname)) return null;
  url.search = "";
  url.hash = "";
  return { ...event, url: url.toString() };
}

export const isAdminPath = (pathname: string) => pathname === "/admin" || pathname.startsWith("/admin/");

// ─── Google Analytics 4 ───
// Loaded only after the visitor taps "Allow" (src/components/GoogleAnalytics.tsx), only on the live
// domain, and never on /admin. Setup and event list: docs/seo/google-analytics.md.

/** The GA4 web stream's Measurement ID (public, not a secret). Empty = Google Analytics is off. */
export const GA_ID: string = "G-CKRFH98HVQ";

const CAMPAIGN = /^utm_(source|medium|campaign|term|content|id)$/;

/** The address we report: no #hash, and only the campaign tags (utm_…) kept from the query. */
export function gaPageUrl(href: string, campaignFrom?: string): string {
  const url = new URL(href);
  const tags = new URLSearchParams();
  for (const [key, value] of new URL(campaignFrom ?? href).searchParams) if (CAMPAIGN.test(key)) tags.set(key, value);
  url.search = tags.toString();
  url.hash = "";
  return url.toString();
}

/** The page the visitor came from, without its query or hash. */
export function gaReferrer(referrer: string): string {
  try {
    const url = new URL(referrer);
    return url.origin + url.pathname;
  } catch {
    return "";
  }
}

/** Which contact channel a link opens; null for every other link. */
export function contactMethod(href: string): "whatsapp" | "phone" | "email" | null {
  if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href)) return "whatsapp";
  if (/^tel:/i.test(href)) return "phone";
  if (/^mailto:/i.test(href)) return "email";
  return null;
}

export type AnalyticsConsent = "granted" | "denied";
const CONSENT_KEY = "haa:analytics-consent";
const listeners = new Set<() => void>();
/** The visitor reopened the choice from the footer or the privacy page. */
let reopened = false;
/** For browsers that block storage: the choice still holds until the tab closes. */
let memory: AnalyticsConsent | null = null;

const emit = () => listeners.forEach((fn) => fn());

export function subscribeConsent(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function readConsent(): AnalyticsConsent | null {
  try {
    const saved = localStorage.getItem(CONSENT_KEY);
    if (saved === "granted" || saved === "denied") return saved;
  } catch {
    /* storage blocked */
  }
  return memory;
}

export const isChoiceReopened = () => reopened;

export function reopenConsent() {
  reopened = true;
  emit();
}

export function saveConsent(choice: AnalyticsConsent) {
  memory = choice;
  reopened = false;
  try {
    localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    /* storage blocked */
  }
  emit();
}

/** Google Analytics runs on the live site only, so previews and local work never reach the reports. */
export const gaAvailable = () => GA_ID !== "" && window.location.hostname === new URL(SITE_URL).hostname;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const disableFlag = `ga-disable-${GA_ID}`;
/** gtag.js's own off switch: while true it sends nothing, not even automatic events. */
const setDisabled = (off: boolean) => {
  (window as unknown as Record<string, boolean>)[disableFlag] = off;
};

/** Where this visit began, so campaign tags survive when "Allow" comes a few pages later. */
let landing: string | null = null;
let previous: string | null = null;

export function rememberLanding() {
  landing ??= window.location.href;
}

function startGa() {
  if (window.gtag) return;
  window.dataLayer = window.dataLayer ?? [];
  window.gtag = function gtag() {
    // gtag.js only understands the `arguments` object, not an array.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted",
  });
  window.gtag("js", new Date());
}

function loadGaScript() {
  if (document.getElementById("ga-script")) return;
  const script = document.createElement("script");
  script.id = "ga-script";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);
}

/** Reports the current page. Call only with consent; the admin area is never reported. */
export function gaPageView() {
  if (isAdminPath(window.location.pathname)) {
    if (window.gtag) setDisabled(true);
    return;
  }
  setDisabled(false);
  const first = !window.gtag;
  startGa();
  const page = {
    page_location: gaPageUrl(window.location.href, first ? (landing ?? undefined) : undefined),
    page_referrer: previous ?? gaReferrer(document.referrer),
  };
  // `set` first: every later event, automatic ones included, then carries the cleaned address.
  window.gtag!("set", page);
  if (first) {
    window.gtag!("config", GA_ID, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    loadGaScript();
  }
  window.gtag!("event", "page_view", { ...page, page_title: document.title });
  previous = gaPageUrl(window.location.href);
}

/** The visitor said no (or changed their mind): stop sending and remove Google's cookies. */
export function stopGa() {
  setDisabled(true);
  const parent = window.location.hostname.replace(/^www\./, "");
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0].trim();
    if (!/^_ga(_|$)/.test(name)) continue;
    for (const domain of ["", `; domain=${parent}`, `; domain=.${parent}`]) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
    }
  }
}

/**
 * Records something a visitor did. Does nothing until they allow analytics.
 * Never pass names, phone numbers, emails, messages or full link addresses (WhatsApp links carry them).
 */
export function track(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined" || !window.gtag || readConsent() !== "granted") return;
  window.gtag("event", event, params);
}
