# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository layout

This folder is the git root. The product is a Next.js site in **`adventure-travel/`**; run every npm command from there.

Also at the root:
- **`CHANGELOG.md`, `TODO.md`:** how the owner tracks the project (see below).
- **`specs/001-persistent-backend/`:** the Spec Kit design docs for the backend: spec, plan, data model, API contracts, quickstart with validation scenarios V1–V22. Code comments cite their requirement ids (`FR-016`, research `R5`, …).
- **`.mcp.json`:** a Supabase MCP server for project `sdhtgmlkzcknmeakxgdz` (it needs `/mcp` sign-in).
- **OpenCode scaffold:** `opencode.json`, `.opencode/`. Not part of the app. Locally installed agent skills (`.agents/`, `skills-lock.json`, `AGENTS.md`) are git-ignored.
- **Reference material:** `REFERENCE_SITE.md`, `reference-*.png`, `screenshot.js` (the original visual reference) and `graphify-out/`: a code graph of `src/` (`GRAPH_REPORT.md`, `graph.json`), rebuilt with `graphify update adventure-travel/src`, which writes into `adventure-travel/src/graphify-out/`; move that into the root `graphify-out/`.
- **Git-ignored, never edit or commit:**
  - root-level `*.html`, `_next/` and route folders: stale static-export output
  - `.claude/` and `.specify/`: tooling
  - `/media-originals/`: full-resolution photo originals.
  - `.agents/`, `skills-lock.json`, `AGENTS.md`: locally installed agent skills
  - `adventure-travel/assets/`: raw photo drops from the owner; `*.log` files.

## Keep CHANGELOG.md and TODO.md current

The owner tracks the project through two root files. With every change, in the same piece of work:
- Add an entry to [`CHANGELOG.md`](CHANGELOG.md) under **[Unreleased]**: the date, where the change lives (branch + commit, or "uncommitted"), and what changed for visitors, the business and the backend. Mark backend work **Backend**, and update the **Backend tracker** tables (migrations, API functions, env vars, testing status) when they change.
- Update [`TODO.md`](TODO.md): tick off what's done, and add new open items or decisions the owner needs to make.

## Commands (run from `adventure-travel/`)

```bash
npm run dev                  # next dev on http://localhost:3000 (does NOT serve api/*.js — they 404)
npm run dev:api              # with `npm run dev` running: also serves api/*.js, at http://localhost:3100 (no Vercel login; bookings are saved to the Supabase project in .env.local)
npx vercel dev               # dev server that also runs the api/ functions
npm run lint                 # eslint
npx tsc --noEmit             # type-check
npm test                     # vitest: api/_lib/__tests__ and src/lib/__tests__
npm run test:e2e             # Puppeteer browser checks in e2e/ against a running site (E2E_BASE_URL, default http://localhost:3000); never creates real bookings
npm run test:backend         # booking and payment flow end to end on a private copy (needs Docker; no real keys, money or emails)
npx vitest run src/lib/__tests__/season.test.ts   # one test file
npx vitest run -t "orderAmount"                    # tests matching a name
npm run build                # static export to out/
npm run catalog              # after editing prices in src/data: regenerates api/_lib/catalog.js + courseCatalog.js
node scripts/prepare-photos.mjs [--check]    # after adding/replacing photos (see Images)
node scripts/setup-backend.mjs [--dry-run]   # Supabase migrations + auth config + keys (reads .env.setup)
```

- **Builds:** never run `npm run build` while `npm run dev` is running; they share `.next/` and break the dev server. Verify with `tsc` + `lint` instead, or build a copy of the app in another folder.
- **Production builds:** `next.config.ts` throws on a Vercel production build (`VERCEL_ENV=production`) without `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- **Env files:** `.env.local` holds the keys and `.env.setup` the setup-script inputs. Both are git-ignored (the GitHub repo is public); `.env.example` documents every variable. Restart the dev server after `.env.local` changes.
- **Deploys:** Vercel Git integration. `main` is production (www.himalayanarcadventure.com, domain at GoDaddy with DNS pointing to Vercel); other branches get preview deployments.

## Stack

Next.js 16 App Router with **`output: "export"`** (fully static: no runtime server, no `headers()` or middleware, `images.unoptimized`) · React 19 · TypeScript (strict) · Tailwind CSS v4 · framer-motion · Supabase (Auth + Postgres) · Vercel Node functions + Cron · Razorpay · nodemailer.

- **Tailwind:** v4 has no `tailwind.config`. The theme is the `@theme inline { … }` block in `src/app/globals.css`.
- **Fonts:** two families. Headings use Fraunces (variable serif, theme token plus an `h1–h6` base style); Inter for everything else. `font-nav` is kept as a class name but now means Inter (Space Grotesk was dropped in the Dec 2026 redesign).
- **Path alias:** `@/*` → `src/*`.

## Architecture

### Pages: server shell, client UI
- **Typical route:** a server `page.tsx` exports metadata (via `pageMetadata()`) and JSON-LD, then renders a `*Client.tsx` with the interactive UI.
- **Client pages:** home, `/login`, `/signup`, `/dashboard` and `/reset-password` are `"use client"` pages. The account pages get their metadata (noindex, canonical) from a sibling `layout.tsx`.
- **Detail routes** (`/treks/[id]`, `/courses/[course]`) use `generateStaticParams` and resolve by **slug, not id**.
- **Hub pages** (`/treks-from-joshimath`, `/winter-treks-uttarakhand`) are fully server-rendered through `src/components/TrekHub.tsx`.
- **Content must be in the exported HTML.** This was learned the hard way; search engines index only that HTML:
  - no `useSearchParams` Suspense bail-out (read the query string in an effect after mount)
  - tab panels stay mounted and are toggled with `hidden`, not rendered conditionally
  - no `opacity:0` first paint, and no `loading.tsx` (in the static export it moves page content into a hidden streamed block).

### Content: `src/data/` is the single source of truth
- **Files:** `treks.ts` (the `Trek` interface, `treks[]`, helpers such as `priceRoute()`, `pricePerPerson()`), `courses.ts`, `destinations.ts`, `stories.ts`, and `trekPackage.ts` (inclusions and exclusions derived from each trek's data).
- **Pickup town:** `startsFrom` drives the "Joshimath to Joshimath" price label, the inclusions text and the hub membership.
- **Room tiers:** with `roomSharing` tiers, the first tier's price must equal `price` (`npm run catalog` enforces it).
- **Prices:** the API charges from the generated catalog, so re-run `npm run catalog` after any price change.
- **Altitudes:** keep `elevationProfile`, itinerary altitudes and `maxAltitude` consistent; several UI pieces chart them.

### Backend: Supabase + Vercel functions (`api/`)
- **Where code runs:** RLS is the only access authority. Anything needing a secret or trust runs in Vercel Node functions in `adventure-travel/api/` (CommonJS). Shared code lives in `api/_lib/`, which isn't deployed as functions; keep the total at 8 functions or fewer (Vercel Hobby allows 12).
- **`api/bookings.js`** creates trek and course bookings and locks the price in **integer paise** from the catalog. The browser never sends an amount.
- **`api/account.js`** handles `claim` (course bookings made while signed out, matched on a verified email) and `delete` (anonymises the account; payments are kept).
- **`api/cron.js`** runs daily (`vercel.json`): balance reminders, email retries, overdue count.
- **Payments:** `create-order` (`advance` = 30%, `balance`, `full`; the rules are in `api/_lib/pricing.js` `orderAmount()`), `verify-payment` and `razorpay-webhook` all apply payments through the `apply_payment()` database function, which is exactly-once. `reconcileOpenOrders()` (`api/_lib/payments.js`) asks Razorpay about unpaid orders in case the webhook never came: in `create-order`, `account` `claim` and the daily cron.
- **Emails** go through the `notifications` outbox (`api/_lib/notify.js`), always **after** the database write; a failed email never undoes a booking.
- **Database:** SQL files in `adventure-travel/`, run in this order (the setup script does): `supabase-schema.sql`, `supabase-activity-payments.sql`, `supabase-backend.sql`, `supabase-room-sharing.sql`, `supabase-payments-v2.sql`, `supabase-departures.sql`, `supabase-scale.sql` (indexes, rewrites every RLS policy to `(select auth.uid())`, explicit grants), `supabase-payment-guard.sql` (`apply_payment()` flags payments on cancelled, refunded or overpaid bookings for refund), `supabase-nationality.sql` (`nationality` on bookings; foreign nationals pay `FOREIGN_MULTIPLIER` in `api/_lib/pricing.js`), `supabase-date-seats.sql` (last: `trek_date_seats()` seat counts on generated daily dates, and a 3-argument `hold_trek_seats()` that caps unlisted dates at the trek's `groupSize`, carried in the generated catalog). All are idempotent. Triggers guard the money columns and audit status changes into `booking_status_events`.
- **New tables need explicit grants** (Supabase stopped auto-granting on 30 Oct 2026): add `grant … to anon, authenticated, service_role` next to the `create table`, then RLS.
- **Seats:** a booking holds seats once confirmed or paid, and for 15 minutes while paying (`hold_trek_seats()`, called by `create-order`, locks the batch row).
- **Functions region:** `bom1` (Mumbai) in `vercel.json`, next to the Supabase project (`ap-south-1`).
- **Browser side:**
  - `src/lib/auth.ts` throws `BackendUnavailableError` when Supabase isn't configured; forms then show `WhatsAppFallback`, never a fake success
  - `src/lib/admin.ts` powers `/admin/*` (bookings, customers, payments, activity) behind `AdminGate`, for users with `app_metadata.role = "admin"`
  - `src/lib/paymentRules.ts` mirrors the server's money rules, for display only.

### SEO and sharing
- **Metadata helpers** in `src/lib/seo.ts`: `pageMetadata()`, `fitTitle()` (60 characters max), `fitDescription()` (160 max), `absoluteUrl()`, `ORGANIZATION_ID`. Structured data lives in the server `page.tsx` files.
- **Structured data facts** come only from `src/data`: no invented ratings, review counts or claims.
- **Link previews:** `src/lib/shareImage.ts` uses `public/og/<slug>.jpg` (and `course-<slug>.jpg`) when it exists, otherwise the `/social-share.png` route.
- **Google Analytics 4** (`src/lib/analytics.ts`, `GoogleAnalytics.tsx`, `docs/seo/google-analytics.md`): loads only after the visitor allows it, only on the live domain, never on /admin. Record actions with `track()`; never pass names, phones, emails, messages or `wa.me` links. Keep GA's Enhanced measurement off. Changes to what is sent must be reflected on /privacy.
- **AI search** (`docs/seo/ai-search.md`): guides live in `src/data/guides.ts`; an outside fact needs a link and a `sources` entry. `trekAnswers.ts` builds each trek's "Quick answers" from its data, and `places.ts` ties places to public records (`sameAs` only for a page about exactly that place).
- **Share buttons:** use `ShareButton` (phone share sheet, or a panel on computers).
- **`sitemap.ts`** includes an image sitemap. **`robots.ts`** blocks AI training crawlers and `/dashboard`, `/checkout` and `/admin`; the account pages stay crawlable so Google can see their noindex.
- **Audit and plan:** `adventure-travel/docs/seo/2026-10-19-audit-and-plan.md`.

### Images
- **Our own photos** live in `public/assets/<trek>/`. They are served web-sized (1600px max), watermarked and metadata-free; `scripts/prepare-photos.mjs` builds them from the originals in `/media-originals/`. The same script builds the `public/og/` share images.
- **Never put full-resolution originals in `public/`.**
- **Videos:** every video in `public/assets/` has a `<name>.poster.jpg` still beside it, built by `node scripts/video-posters.mjs [--check]` (ffmpeg). Gallery tiles show the poster (`videoPoster()` in `src/lib/videoPoster.ts`; pass SmartImage an explicit `srcSet`, as posters have no `.800` copy) and load the video only in the player. Run it after adding a video.
- **Image tags:** use plain `<img>` or `SmartImage`, not `next/image`.
- **Outside hosts:** the Content-Security-Policy in `vercel.json` allows images only from our own site, Unsplash, Pexels and Razorpay, and connections only to Supabase and Razorpay. Add any new outside host there, or it is blocked on the live site (not under `npm run dev`).
- **Missing photos:** treks without a photo render `NoPhoto`; don't add stock photos to new treks. Some older treks still use Unsplash covers.

### Design system
`globals.css` defines the visual language ("Alpine Liquid Glass", Dec 2026; brief in `specs/004-alpine-liquid-glass/brief.md`); prefer its tokens and utilities to ad-hoc values:
- **Colour tokens:** forest palette: `forest` `#12382A` (the brand), `forest-deep` `#071C15`, `moss` `#28644C`, `sage`, `glacier` `#D8EFE5`, `pine` `#101A16`, `stone`, and `lime` `#CBE88B` (alias `cta`) for the one main action on a screen, always with dark text. `background` is snow white `#F5F7F3`, `foreground` pine. `primary` `#10B981` (emerald) stays as a supporting accent; `accent` `#F59E0B`, `secondary` `#0EA5E9`.
- **Greys and glacier:** Tailwind's `slate-*` scale is overridden in `@theme` with green-tinted greys (500 and darker pass 4.5:1 on white and snow white), and `sky-*` with glacier tones (the Snow School's winter accent; 600 and darker take white text). Use `blue-*` for anything that must stay blue (brand chips). After editing `@theme`, restart `npm run dev`: its CSS cache can keep the old values.
- **Glass:** `glass-clear` (navbar over the home hero photo), `glass-forest` (finder, segmented controls, scrolled navbar), `glass-glacier` (Snow School controls); add `glass-thin` for a sheet floating over the page (the phone menu, with `menu-sheet` for its nested squircle corners). Sliding tab highlights use `glass-pill` (dark, on light rows), `glass-pill-frost` (white, on tinted glass) or `glass-pill-clear` (on dark glass), moved with a framer-motion `layoutId`; pills carry no blur. Only for controls floating over photos, never for cards, sections or text blocks; they fall back to a near-solid tint without `backdrop-filter` or under `prefers-reduced-transparency`. Don't animate the blur.
- **Page gutter and frame:** `site-gutter` in `layout.tsx` insets every page and the footer by `--gutter` (0.5rem, 0.75rem from `sm`), the navbar's inset, so nothing touches the window edge. Any section with its own background (heroes, dark bands, white or tinted sections, the footer, the dark account and checkout shells) takes `frame`: rounded corners and a gutter above and below. Sections on the page background need neither. Page wrappers use `bg-background`, not `bg-white`.
- **Vertical rhythm:** every section uses `py-section` (3rem on phones, 4rem from `sm`, 6rem from `md`; `py-section-sm` is the same); two plain sections in a row share one gap.
- **Press motion:** buttons dip (`scale: 0.97`) while pressed and spring back (`--ease-spring`) for every pointer; on coarse pointers links do too (base layer); the page template rises in with `top`, never transform. Phone menu: `SheetContent popFrom="top right"`.
- **Utilities:** `py-section*`, `text-display-*`. The old decorative keyframes (`animate-float`, `blob`, glows, shine sweeps, `bg-gradient-*`, `card-premium`) were unused and removed; don't bring them back. No gradient text.
- **Type:** headings use Fraunces (soft serif, variable) via `font-heading` and the h1–h6 base rule; Inter for body, nav and data labels (`font-nav`). `ElevationLine` (`src/components/ElevationLine.tsx`) draws a trek's `elevationProfile` as the site's signature graphic.
- **Dark site chrome:** the `navy` / `navy-deep` / `navy-hero` tokens, which are forest tones now (`#0E2B21` / `#071C15` / `#12382A`); the names stayed so every component followed the palette. No hex colours or `cyan-*` in class names.
- **Dark mode** is fixed, with no toggle: `ThemeScope` (checkout and admin, navy page shell) and `DarkScope` (account pages) force `.dark` on their subtree. Elsewhere `dark:` variants are inert.
- **UI kit** in `src/components/ui/` (shadcn-style, cva + `cn()`): `button` (variants `default` (moss) `|lime|outline|ghost|destructive|link`, `loading`; use `buttonVariants` for links styled as buttons), `input`, `textarea`, `label`, `select` (native), `checkbox`, `card`, `badge`, `skeleton`, `spinner`, `empty-state`, `dialog` and `sheet` (Radix + framer-motion), `avatar`, `theme-scope`, `dark-scope`. Use these instead of hand-styled controls: controls `rounded-xl`, surfaces `rounded-2xl`, pills `rounded-full`.
- **Snow School theme:** pages under `/courses` carry a `[data-snow-page]` marker (`src/app/courses/layout.tsx`); `html:has([data-snow-page])` rules in `globals.css` turn the chrome glacier/ice (glass, `bg-lime`, `text-lime`, `bg-navy-deep`, `bg-background`). `Snowfall` draws the light snow on its heroes. New lime or navy-deep chrome should still read well in that theme.
- **Card rows:** `CardSlider` (`src/components/CardSlider.tsx`) for any horizontal row of cards that should swipe and page with arrows (Treks menu, More treks like this, home Treks row); `SwipeRail` for rows that turn into a grid on desktop.
- **Photos:** `SmartImage` shows the `ui-skeleton-photo` shimmer while loading, fades the photo in, and shows a "Photo didn't load" panel on error; its img is `z-[1]`, so overlays on top of it need `z-[2]`.
- **Loading:** layout-true `<Skeleton>` shapes (never "Loading…" text); a spinner only inside a busy control (`Button loading`). Nothing may hide content on first paint (no full-screen overlay, no `opacity:0` entrance for content in the static HTML).
- **Gestures and springs (Apple rules, Dec 2026; `docs/redesign/MOTION_SYSTEM.md`):** `SPRING.*` are critically damped (`spring(response, damping)` in Apple's terms); only `SPRING.flick`, after a swipe, bounces. Bottom sheets (`Sheet side="bottom"`, `Dialog placement="bottom"` on phones) get a grabber from `ui/sheet-pull.tsx`. Photos you swipe use `SwipePager` (inside `DetailGallery` and `MediaViewer`, the one full-screen photo and video viewer); don't write swipe handlers that act only on `touchend`. Gesture maths is in `src/lib/gesture.ts`. A control with a custom transition list takes the `press` utility, or its press snaps. Native scrolling only, no smooth-scroll library.
- **Motion tokens:** `src/lib/motion.ts` (`DURATION`, `EASE`, `SPRING`, `transition()`); Tailwind `ease-out` and `ease-in-out` use the same curves. Spec and audit: `specs/002-ui-polish-consistency/`.

### Animation
- Default to inline framer-motion inside the component, **always gated on `useReducedMotion()`**, with values from `src/lib/motion.ts`.
- `src/components/MotionWrapper.tsx` has the scroll-in reveals (`FadeUp`, `ScaleIn`, `StaggerContainer`/`StaggerItem`). They render visible in the static HTML and only hide content that starts below the fold. Reuse them.

### Conventions
- **Enquiries** go through WhatsApp deep links (`wa.me/917817912062`).
- **Navbar** (`Navbar.tsx`) is a floating glass bar, inset from the window edges; the home hero (`AscentHero.tsx`) is framed with rounded corners from `md` up and carries the `AdventureFinder` (activity, month, level → `/treks?month=&difficulty=`, `/courses`, `/tours`). `/treks` keeps its filters in the URL (replaceState) and opens them in a bottom sheet on phones. Phones get `MobileDock` on the home page and floating glass booking bars (`data-fixed-bottom-bar`) on trek and course pages. Sticky bars under the navbar use `top-[4.75rem] sm:top-[5.25rem]` (the section tabs on trek and course pages use `src/components/ui/section-tabs.ts`).
- **Naming:** newer sections use a `V2` suffix (`HeroV2`, `PopularTreksV2`, …).
- **Deliberate shortcuts** are marked `// ponytail:`.

## Brand
"Himalayan Arc Adventure" runs guided Himalayan treks in Uttarakhand and Himachal Pradesh from a base in Joshimath (Chamoli), plus a ski and snowboard school in Auli. Prices are in INR (charged in INR; display can be converted to the visitor's currency). Copy targets an Indian audience (`en_IN`).
