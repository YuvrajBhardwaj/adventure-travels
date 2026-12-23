import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Navbar from "@/components/Navbar";
import FooterV2 from "@/components/FooterV2";
import { AuthProvider } from "@/contexts/AuthContext";
import { absoluteUrl, GOOGLE_LISTING_URL, ORGANIZATION_ID, SITE_NAME, SITE_URL, SOCIAL_IMAGE, SOCIAL_PROFILES, WEBSITE_ID } from "@/lib/seo";
import { placeLd } from "@/data/places";
import { treks } from "@/data/treks";
import { courses } from "@/data/courses";
import { CurrencyProvider } from "@/contexts/CurrencyContext";
import LegacyDataNotice from "@/components/LegacyDataNotice";
import SiteAnalytics from "@/components/SiteAnalytics";
import GoogleAnalytics from "@/components/GoogleAnalytics";

// Self-hosted so a Google Fonts outage can't fail a build. The files in ./fonts are the
// google/fonts variable TTFs subset to Google's "latin" range plus ₹ (U+20B9), as woff2;
// Inter is pinned to opsz=14 and Fraunces to WONK=0 (the axes we don't use). The family
// names stay the real ones because globals.css names "Inter" and "Fraunces" directly.
const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  variable: "--font-body",
  declarations: [{ prop: "font-family", value: "Inter" }],
  weight: "100 900",
  display: "swap",
});

// Variable font: one file covers every weight, plus optical size (finer detail at large sizes)
// and SOFT (rounder terminals). It is the voice of headings; Inter does everything else (two families only).
const fraunces = localFont({
  src: "./fonts/fraunces-latin.woff2",
  variable: "--font-display",
  declarations: [{ prop: "font-family", value: "Fraunces" }],
  weight: "100 900",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

export const viewport: Viewport = {
  themeColor: "#12382A",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    // The home page's title (page.tsx is a client component, so it can't export its own).
    // Owner, 3 Dec 2026: lead with "Himalayan treks in Uttarakhand", name Auli Snow School, full
    // brand, no "Joshimath". 75 characters, past the 60 fitTitle() keeps to on other pages: Google
    // may cut the brand on narrow screens, but shows the site name above the result anyway.
    default: "Himalayan Treks in Uttarakhand & Auli Snow School | Himalayan Arc Adventure",
    template: "%s | Himalayan Arc Adventure",
  },
  // Home page Google snippet (3 Dec 2026, owner's positioning), under 160 characters. Search
  // results only: the owner wants the visible page text unchanged.
  description:
    "Guided Himalayan treks in Uttarakhand and ski & snowboard courses at Auli Snow School: handpicked trails and local guides who know these mountains.",
  keywords: [
    "Himalayan trekking",
    "Uttarakhand treks",
    "Himachal treks",
    "Kedarkantha trek",
    "Valley of Flowers",
    "Brahmatal trek",
    "Hampta Pass",
    "guided treks India",
    "snow treks",
    "winter trekking",
    "mountain camping",
    "adventure travel Uttarakhand",
    "Himalayan expedition",
    "Beginner treks India",
    "high altitude trekking",
  ],
  authors: [{ name: "Himalayan Arc Adventure" }],
  creator: "Himalayan Arc Adventure",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "Himalayan Treks in Uttarakhand & Auli Snow School | Himalayan Arc Adventure",
    // For WhatsApp/Facebook/LinkedIn previews: the experience first, then what we offer.
    description:
      "Forest trails, high passes and your first turns on Auli snow. Guided Himalayan treks in Uttarakhand and ski & snowboard courses, with experienced local guides.",
    images: [SOCIAL_IMAGE],
  },
  // No `creator`: "@himalayan_arc_adventure" is 23 characters and X handles max out at 15,
  // so it can't be a real account. Add the real handle once the owner has one.
  twitter: {
    card: "summary_large_image",
    title: "Himalayan Treks in Uttarakhand & Auli Snow School | Himalayan Arc Adventure",
    description:
      "Forest trails, high passes and your first turns on Auli snow. Guided Himalayan treks in Uttarakhand and ski & snowboard courses, with experienced local guides.",
    images: [SOCIAL_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "https://www.himalayanarcadventure.com",
  },
  // Local signals for search engines and AI answers: the base town. Town-centre coordinates of
  // Joshimath (the office is "near Military Hospital"); swap in the office's map pin when known.
  other: {
    "geo.region": "IN-UT",
    "geo.placename": "Joshimath, Chamoli, Uttarakhand",
    "geo.position": "30.5550;79.5650",
    ICBM: "30.5550, 79.5650",
  },
  // Google takes the search-result favicon from these links on the home page, apple-touch-icon
  // included, so every file must be a real square image of its declared size.
  icons: {
    icon: [
      // The header badge (scripts/make-favicons.mjs). Listed first so browsers and Google's
      // results page use it; the .ico (peak alone at 16/32 px) and PNGs are for older clients.
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/favicon.png", type: "image/png", sizes: "192x192" },
    ],
    apple: { url: "/apple-touch-icon.png", type: "image/png", sizes: "180x180" },
    other: [
      { rel: "manifest", url: "/site.webmanifest" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Price range from the same data the pages and the payment API use, so it can't drift.
  const prices = [...treks.map((t) => t.price), ...courses.map((c) => c.price)];
  const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
  // Name, address and phones match the footer (FooterV2) and contact page, so the NAP is consistent.
  // No aggregateRating: the old 4.8 / 692 had no collected reviews behind it, and Google
  // ignores self-served ratings on an Organization anyway. Add geo coordinates only once
  // they match the Google Business Profile pin.
  const organizationSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TravelAgency",
        "@id": ORGANIZATION_ID,
        name: SITE_NAME,
        alternateName: "Himalayan Arc",
        url: `${SITE_URL}/`,
        logo: { "@type": "ImageObject", url: absoluteUrl("/brand/logo.jpeg"), width: 457, height: 354 },
        image: SOCIAL_IMAGE.url,
        description:
          "Guided Himalayan treks in Uttarakhand and Himachal Pradesh and a ski and snowboard school in Auli, run from our office in Joshimath.",
        email: "himalayanarcadventure@gmail.com",
        telephone: "+91-78179-12062",
        address: {
          "@type": "PostalAddress",
          // As on the contact page; the footer shows only "Chamoli, Joshimath - 246443".
          streetAddress: "Near Military Hospital",
          addressLocality: "Joshimath",
          addressRegion: "Uttarakhand",
          postalCode: "246443",
          addressCountry: "IN",
        },
        // Joshimath town centre; see the geo meta tags in `metadata`.
        geo: { "@type": "GeoCoordinates", latitude: 30.555, longitude: 79.565 },
        // Owner confirmed "since 2010" (13 Nov 2026).
        foundingDate: "2010",
        knowsAbout: [
          "Himalayan trekking",
          "High-altitude trekking and acclimatisation",
          "Skiing and snowboarding in Auli",
          "Inner Line Permits for Mana and Niti",
          ...treks.map((t) => t.name),
        ],
        contactPoint: ["+91-78179-12062", "+91-86505-61564"].map((telephone) => ({
          "@type": "ContactPoint",
          telephone,
          contactType: "customer service",
          areaServed: "IN",
        })),
        department: {
          "@type": "TravelAgency",
          name: `${SITE_NAME}, Gurugram office`,
          telephone: "+91-78179-12062",
          address: {
            "@type": "PostalAddress",
            streetAddress: "M3M Marina, Sector 68",
            addressLocality: "Gurugram",
            addressRegion: "Haryana",
            postalCode: "122101",
            addressCountry: "IN",
          },
        },
        hasMap: GOOGLE_LISTING_URL,
        sameAs: SOCIAL_PROFILES,
        areaServed: [
          { "@type": "State", name: "Uttarakhand" },
          { "@type": "State", name: "Himachal Pradesh" },
          placeLd("joshimath"),
          placeLd("auli"),
        ],
        // What we sell, as one list, so "who runs X" has a direct answer.
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Treks and snow courses",
          itemListElement: [
            { "@type": "OfferCatalog", name: "Guided Himalayan treks", url: absoluteUrl("/treks") },
            { "@type": "OfferCatalog", name: "Ski and snowboard courses in Auli", url: absoluteUrl("/courses") },
            { "@type": "OfferCatalog", name: "Tours", url: absoluteUrl("/tours") },
            { "@type": "OfferCatalog", name: "Camping", url: absoluteUrl("/camping") },
          ],
        },
        priceRange: `${inr(Math.min(...prices))}–${inr(Math.max(...prices))}`,
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: SITE_NAME,
        alternateName: "Himalayan Arc",
        url: `${SITE_URL}/`,
        inLanguage: "en-IN",
        publisher: { "@id": ORGANIZATION_ID },
      },
    ],
  };

  return (
    <html lang="en-IN" data-scroll-behavior="smooth" className={`${inter.variable} ${fraunces.variable}`}>
      <head>
        <meta name="X-Content-Type-Options" content="nosniff" />
        <meta name="X-Frame-Options" content="DENY" />
        <meta name="Referrer-Policy" content="strict-origin-when-cross-origin" />
        <meta name="Permissions-Policy" content="camera=(), microphone=(), geolocation=(self)" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <AuthProvider>
          <CurrencyProvider>
            <a
              href="#content"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-900 focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              Skip to main content
            </a>
            <LegacyDataNotice />
            <Navbar />
            {/* site-gutter: every page and the footer sit the navbar's inset in from the window edge. */}
            <div className="site-gutter">
              <div id="content" tabIndex={-1} className="outline-none">
                {children}
              </div>
              <FooterV2 />
            </div>
          </CurrencyProvider>
        </AuthProvider>
        <SiteAnalytics />
        <GoogleAnalytics />
      </body>
    </html>
  );
}
