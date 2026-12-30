# Changelog

Every change to the Himalayan Arc Adventure site, newest first. Backend changes (database, API functions, environment variables) are marked **Backend** and also summarised in the [Backend tracker](#backend-tracker) at the bottom, which shows what is built, what is deployed and what still has to be set up.

**How to add an entry:** add it under [Unreleased] with the date, where the change lives (branch and commit, or "uncommitted"), and what changed for visitors, for the business and in the backend. Move entries to a dated release heading when they go live on www.himalayanarcadventure.com. Open work goes in [TODO.md](TODO.md).

## Where things stand (10 Nov 2026)

| Where | Commit | What it has |
|---|---|---|
| **Live site** (`main` on GitHub) | `8399ff5` | Everything up to 10 Nov: "The Ascent" home page part 1 (HIMALAYA-behind-the-peaks hero, altitude meter, The Range, Book a trek button), plainer section copy, the daily-departure Dates calendar and all earlier work. Payments in Razorpay **Test Mode** (webhook registered). The 7 Nov production build of `b37ed2c` failed on Vercel's side; an empty redeploy commit on 10 Nov went through. |
| **Preview** (`preview/trek-slideshows` on GitHub) | `8399ff5` | Same as live. |
| **Database** (Supabase `sdhtgmlkzcknmeakxgdz`) | — | All 7 SQL files applied (latest on 5 Nov); sign-up emails limited to 20 an hour. |
| Local `main` | `9b522d5` | Stale. Reset it to `origin/main` before the next use. |

---

## [Unreleased]

- **30 Dec 2026 · Google reviews links removed** (branch `claude/project-thread-cjn0td`; owner: "Remove the review from our webpage"). Reverses the 22 Dec change below.
  - **Visitors:** the link to our Google reviews is gone from the trek booking card, the home page ("Six questions for any trekking company") and the footer. On the contact page, the Joshimath office link now says "Get directions" and still opens the exact place.
  - **Code:** `GOOGLE_LISTING_URL` stays, for those directions and the structured data's map link. Backend: none.

- **22 Dec 2026 · Easier for AI search to find and quote us** (branch `claude/project-thread-t1i5nw`; owner's list of 11 AI SEO techniques). No prices or booking logic changed.
  - **Visitors (guides):** three new guides: Auli skiing, "Kuari Pass, Kedarkantha or Brahmatal?", and Inner Line Permits for Niti, Mana and Rimkhim. Guides now link to official sources and list them, and end with "Read next".
  - **Visitors (trek pages):** "Quick answers" on every trek: length and height, difficulty, cost, season, and the permit where one is needed.
  - **Corrected claims:** courses no longer promise the Joshimath–Auli cable car, which has been stopped since January 2023. **Chairlift not included** (owner, 22 Dec): all five courses listed Auli chairlift access as included; that is gone, and each course page and the Auli skiing guide now say chairlift tickets are extra. The Auli tour and the Joshimath guide say to go by road. Vasudhara Falls is about 400 ft, not 400 m.
  - **Search and AI:** places are tied to their public records in the structured data; the business entry has its Google Maps listing and what it sells; related pages link to each other; `llms.txt` lists the guides. How each technique is covered: `adventure-travel/docs/seo/ai-search.md`.
  - **Code:** new `places.ts`, `trekAnswers.ts`, `format.ts`; `sources`, `about` and `related` on guides. Backend: none.

- **22 Dec 2026 · Backend: a payment always ends in a confirmed booking; Google Pay on iPhones; end-to-end tests** (branch `claude/project-thread-jphar9`; owner: "fix the related issues asap", "check if google pay is working"). No prices or charges changed, no database change.
  - **Visitors:** someone who pays and closes the page early sees the booking confirmed when they open My bookings. Pressing Pay again on a booking that was already paid confirms it instead of charging twice. After a payment, checkout no longer shows "Pay directly by UPI" under the success message, and its two buttons are full height on phones.
  - **Visitors (direct UPI):** "Pay with Google Pay" uses Google's iPhone link (`gpay://`) on iPhones; Android keeps `tez://`. Spaces in the payee name and note no longer arrive as "+". Not yet tried on real phones.
  - **Backend:** `reconcileOrder()` and `reconcileOpenOrders()` in `api/_lib/payments.js` ask Razorpay about unpaid orders from the last 7 days and apply any payment made, through `apply_payment()`. They run in `create-order` (before offering an old order again), `account` `claim` (My bookings) and the daily `cron` (new `confirmed` count). This backs up the webhook, it doesn't replace it. An order Razorpay doesn't know under the current keys (made in Test Mode) is replaced instead of offered again.
  - **Backend:** `verify-payment` now checks the payment was captured, and captures it if the bank had only approved it, before confirming the booking.
  - **Tests:** `npm run test:backend` runs quickstart scenarios on a private copy (Postgres, Supabase Auth and PostgREST in Docker, a pretend Razorpay and mailbox). Results are in `specs/001-persistent-backend/quickstart.md`.

- **22 Dec 2026 · Links to our Google reviews** (branch `claude/project-thread-d5esrm`; owner: "do it for me"). The business already has a Google Maps listing ("Himalyan Arc adventure", same phone, address and website).
  - **Visitors:** the home page, trek booking cards, footer and contact page link to it. "Get directions" for the Joshimath office now opens the exact place, not the nearby hospital. No rating or review count is printed on the site.
  - **Code:** `GOOGLE_LISTING_URL` in `src/lib/seo.ts`. Backend: none.

- **22 Dec 2026 · Prices follow what you pick in the reservation form** (branch `claude/project-thread-2x5lbs`; owner: "the options nd rates dont change when clicking make reservation dropdown list"). No price changed.
  - **Visitors (trek pages):** picking a package or room updates the phone bar (it stayed on "From Rs.6,999"), the Trek Cost card, "What Rs.X covers" on the overview and the pickup town under What's Included. Each option in the list shows its price. The form shows a live total for the group size and nationality; groups over 10 get "We'll send a group quote".
  - **Visitors (courses and tours):** the same live total in the course booking form and the tour enquiry box; the course phone bar shows the group total.
  - **Fixed:** the Start date box ran under Group size on iPhones; the last section tab ("Make Reservation") faded out at its edge.
  - **Code:** `TripTotal` and `usePriceText` (`Price.tsx`), `markTabsEnd` (`section-tabs.ts`), date fields in `ui/input.tsx`. Backend: none.

- **22 Dec 2026 · Google Analytics (with consent), share buttons, faster heroes, SEO fixes** (branch `claude/project-thread-t1i5nw`; owner: "SEO and SMO optimization … connect google analytics").
  - **Visitors:**
    - A small bar asks whether we may use Google Analytics cookies. Nothing loads from Google before "Allow". "Cookie choices" in the footer and on /privacy reopens it, and /privacy describes it.
    - Courses, tours and guides get a share button like treks have. Phones open their own share sheet; computers get WhatsApp, Facebook, email and copy link.
    - Trek, course and tour heroes send phones the 800px photo when it is sharp enough, wait before loading the next slide, and /treks no longer downloads its hidden slideshow on phones.
  - **Business:** GA4 (property G-CKRFH98HVQ, under himalayanarcadventure@gmail.com) records page views, enquiries (WhatsApp, phone, email), sign-ups, booking requests, checkouts and payments with the rupee amount. No names, phones, emails or messages are sent. Settings and event list: `adventure-travel/docs/seo/google-analytics.md`.
  - **Search and sharing:** the sitemap no longer claims every page changed on each deploy; guides carry their published date; "How to Reach Joshimath" has a description that fits and its own 1200×630 share image; `lang="en-IN"`; the web app manifest uses the current brand colour and name.
  - **Code:** `src/lib/analytics.ts`, `GoogleAnalytics.tsx`, `ShareButton.tsx`, `WallpaperCarousel.tsx` (`sizes`, `hiddenOnPhones`), `vercel.json` (Content-Security-Policy allows Google Analytics). No database, API or environment variable changes.

- **22 Dec 2026 · Clearer reasons to choose us, for treks, Snow School and camping** (branch `claude/project-thread-d5esrm`; owner: "think how a user would review our site ... make our products stand out"). No prices, booking or payment logic changed. Everything shown comes from facts already on the site.
  - **Visitors (home):** "Six questions for any trekking company" replaces the old reasons section: price, dates, group size, who leads, changing dates and safety, each answered plainly with a link (cards to swipe on phones). A camping band links to the new /camping page. "Read before you go" links to our real guides instead of story cards that opened product pages.
  - **Visitors (/treks):** each trek says "Open now, starts any day" or "Opens 1 Mar". Quick picks: good this month, my first trek, 3 days or less, under Rs.10,000.
  - **Visitors (trek pages):** the overview opens with "Is this trek for you?" (go for it if / talk to us first if, plus a gentler trek) and "What Rs.X covers" beside what you pay for separately. Repeated facts sit behind "Show more facts" on phones.
  - **Visitors (Snow School):** the "No snow, no loss" promise, until now only in the terms, is on the home page, /courses and course pages. /courses compares all five courses.
  - **Visitors (/camping, new):** the five camps, what a night in camp is like, and how to plan one. The navbar and footer link to it.
  - **Corrected claims:** acclimatisation or buffer days are promised only where the itinerary has one; "Free cancellation" on courses is now "Full refund up to 20 days before".
  - **Code:** new `bookingAnswers.ts`, `camps.ts`, `SeasonNow`, `CampingBand`, `NoSnowNote`, `CourseCompare`, `useToday`, `seasonStatus()` (`departures.ts`), `longestTrekDay()` (`trekPackage.ts`) and `buyerInfo.test.ts`. Backend: none.

- **22 Dec 2026 · Apple's motion and design rules across the site** (branch `claude/project-thread-39x2sw`; owner: "make sure u are applied these design principal for my webpage", with the apple-look and apple-motion skills). No content, price or booking change.
  - **Visitors (photos):** trek and course galleries follow the finger exactly, with the next photo already beside it. A flick carries on at its own speed, and a photo can be caught mid-move. Tour photos, camp photos and trek and course videos share one full-screen viewer: swipe to move, pull down or tap outside to close.
  - **Visitors (pop-ups):** on phones the enquiry, info and filter sheets slide up from the bottom edge and have a grabber: pull or flick it down to close. On larger screens pop-ups grow out of the button that opened them. The page takes taps again as soon as a pop-up starts closing.
  - **Visitors (feel):** buttons press in and spring back smoothly (most used to snap). The home page scrolls natively; the mouse wheel used to glide for about a second. The Enquire tab's glint runs once instead of every few seconds. Springs no longer bounce unless you flicked something.
  - **Visitors (reading and access):** large headings are set a little tighter and small ones looser. Focus rings follow each control's own corners. Phones and tablets get 44 px section tabs, slider arrows and footer icons. "Increase contrast" in the OS now gives solid bars and darker greys. The smallest navbar text is 11 px.
  - **Code:** new `SwipePager`, `MediaViewer` (replaces four copies of a lightbox), `ui/sheet-pull.tsx`, `lib/gesture.ts` (with tests) and `lib/useReducedMotion.ts` (fixes a hydration mismatch for reduced-motion visitors in the hero slideshow). `lib/motion.ts` springs use Apple's response and damping. `globals.css` has a `press` utility. Removed `SmoothScrollProvider`, `gsap` and `@studio-freight/lenis`.

- **19 Dec 2026 · Shorter trek reservation form; liquid glass tab pills** (branch `claude/project-thread-fov8kt`; owner: "continue" then "tabs transition liquid glass ni h sare tabs ko kro even navigation ko bi nd double triple ko bi"). No booking or payment logic changed.
  - **Visitors (trek reservation form):** two short cards, "Your trip" (start date and a −/+ group stepper side by side, package or room, nationality) and "Your details" (name, WhatsApp phone, email). The note is folded behind "+ Add a note". The submit button is lime. About 110px shorter on phones.
  - **Visitors (tabs):** every sliding tab highlight is now a glass pill with a lit top edge and soft shadow that springs to the new tab: trek and course section tabs, the Triple/Double occupancy switch, course tier switch, the desktop nav hover, the Treks menu filters, the /treks grid/list switch and the home finder. Snow School pills are icy blue. New utilities `glass-pill` (dark), `glass-pill-frost` (white) and `glass-pill-clear` (over dark glass) in `globals.css`; they carry no backdrop blur because Chromium drops blurred children inside the masked tab rows.

- **19 Dec 2026 · Checkout and trek booking card in the Alpine Liquid Glass style** (branch `claude/project-thread-fov8kt`, PR 18; owner: "is payment option nd cart redesign done?" then "continue"). No payment logic changed.
  - **Visitors (checkout):** a quiet forest card on the dark shell (the old emerald glow is gone), a lime "Pay … with UPI" button as the one main action, payment choices (30% advance / pay in full) highlighted in lime, the total in the heading font, and success and processing marks in lime. The Razorpay window now uses the brand forest colour instead of emerald. Fix: the "Pay directly by UPI" panel rendered as a white box on the dark page with invisible headings and buttons; it now matches the dark card, and the QR code keeps a white backing so it still scans.
  - **Visitors (trek pages):** the Trek Cost card loses its mint-to-blue gradient and emerald border for a glacier header on white; the "View All Dates & Register" button is lime; pickup choices, info buttons, the departures note and the contact box use moss and glacier; icon tiles use one glacier tone; "Dates Open" and other green badges are glacier and forest site-wide.
  - **Code:** `CheckoutClient.tsx`, `PaymentChoice.tsx`, `checkout/PaymentStatus.tsx`, `checkout/TrustSection.tsx`, `UpiDirectPay.tsx`, `TrekDetailClient.tsx` (`PackagePicker`, `BookingCard`, `ONE_TONE`), `ui/badge.tsx` (emerald tone).

- **19 Dec 2026 · "Continue with Google" hides itself while Google sign-in is off** (branch `claude/project-thread-4288t2`; owner report: Google login showed `Unsupported provider: provider is not enabled`).
  - **Visitors:** the login and sign-up pages ask Supabase whether Google sign-in is switched on and only show the Google button when it is, so nobody lands on Supabase's raw JSON error. Once the owner turns Google on in Supabase, the button comes back on its own, with no new deploy.
  - **Code:** `isGoogleSignInEnabled()` in `src/lib/auth.ts` reads `GET <supabase>/auth/v1/settings` (`external.google`); it answers true if the check fails, so a network blip never hides a working button. `GoogleSignInButton` checks on mount and again on click. The sign-in flow itself (`signInWithOAuth`, redirect to `/dashboard`, PKCE code exchange by `@supabase/ssr`) was already correct.
  - **Backend:** nothing in code. The fix is in the Supabase dashboard: enable the Google provider with a Google Cloud OAuth client (see TODO).

- **19 Dec 2026 · Polish pass 3: tap areas, readable small text, shorter home page** (branch `claude/project-thread-thxto3`; owner go-ahead 19 Dec).
  - **Visitors:**
    - The home page drops "Which trek is right for you?". The hero finder already picks by level, and "Where to today?" and "The range" both list every trek. The phone home page is about 800 px shorter.
    - The trek page breadcrumbs are 44 px tap targets. Desktop footer links get a 30 px invisible hit area, so the footer doesn't grow.
    - Small labels are at least 10–11 px, up from 8–10 px: the logo word "Adventure", stat labels in "The range", video regions, the footer brand.
    - The range chart hides its 4 px axis and peak labels on phones, where the card below names the peak.
    - The Snow School film rests on its poster with a large glass play button, and the browser's controls appear only once it plays.
    - Section eyebrows share one style. The "Stories" eyebrow that repeated its heading is gone.
  - **Code:** removed `FindYourTrek.tsx`. Also `page.tsx`, `FooterV2.tsx`, `Navbar.tsx`, `TheRange.tsx`, `CoursesPageClient.tsx` (`CourseFilm`), `TrekDetailClient.tsx`, `WelcomeChooser.tsx`, `StoriesTestimonials.tsx`, `ClimbHook.tsx`, `VideoShowcase.tsx` and `QuickInfoModal.tsx`.

- **19 Dec 2026 · Polish pass 2: liquid-glass buttons, one page header, calmer Snow School cards** (branch `claude/project-thread-thxto3`; owner: "every button should feel like liquid glass", "even enquire now should feel like liquid glass").
  - **Visitors:** every button now looks like tinted glass: a bright rim along the top edge, a curved sheen over the upper half, a darker lower lip and a soft shadow. Outline buttons are frosted, so they blur what's behind them. The sheen brightens on hover, and the colours and contrast are the same as before. The Enquire tab is the same frosted glass. /faq and /contact open with the dark page band and breadcrumb used on /treks, /guides and /tours. The FAQ category chips and question rows are set in Inter, not tiny serif. The search and filter bars on /faq and /destinations float inside the content edges. Snow School course cards lead with the course name, with the duration as a chip, and show two to a row on tablets. Hero slideshows with many photos (trek and course pages, the /courses hero) show a "3 / 20" counter with arrows instead of 20–35 dots. /tours fills the row with two wide cards on desktop. Destination titles are dark, not bright emerald. The climb's day copy has a soft shade behind it, so it reads over bright snow.
  - **Code:** `globals.css` `liquid-glass` / `liquid-glass-clear` (components layer, so ring and shadow utilities still win); `ui/button.tsx` (variants drop their shadows; outline is frosted); `MobileDock`, `Navbar` phone CTA and `CallToActionV2` get the same class. Also `EnquireTab.tsx`, `WallpaperCarousel.tsx` (`MAX_DOTS` = 7), `CoursesPageClient.tsx`, `FAQPageClient.tsx`, `ContactPageClient.tsx`, `DestinationsPageClient.tsx`, `tours/page.tsx` and `ClimbHook.tsx`.

- **19 Dec 2026 · Polish pass 1: calmer trek page, one green, Enquire tab out of the way** (branch `claude/project-thread-thxto3`; from the full-site review in `/mnt/project-files/design/review-2026-12-19/REVIEW.md`, Apple.com as the reference; design rules borrowed from charles-skills (MIT), as reference only).
  - **Visitors:** trek pages open with one spec strip (days, highest point in m and ft, max group, best season) in place of four icon cards. The repeated mini-stats in "About this trek" are gone ("43H TREK"). The 11 fact tiles use one quiet moss icon tone instead of amber, orange, sky and emerald, and their labels are now in Inter instead of tiny serif capitals. Altitudes read "3,815 m" everywhere. On phones the Enquire tab on /treks, /courses and /tours is a small icon in the page gutter, so it no longer covers text. The leftover bright emerald from the old template (links, ticks, chips, destination titles) is now the forest palette's moss. The "Most popular" course badge is lime, not orange, and the custom-camp card is forest, not an orange gradient. The home "Browse treks" button is moss, not black, and the Snow School band's "Book on WhatsApp" is the lime main action. On desktop, the word HIMALAYA drifts gently against the mouse behind the peaks (not with a touch screen or reduced motion).
  - **Code:** `globals.css` re-tints Tailwind's `emerald-*` scale to moss (same steps, lower chroma; 600 and darker pass 4.5:1 on white), like `slate` and `sky` before it; `primary` is unchanged. `TrekDetailClient.tsx`: `TrekSpecs` replaces `StatCard`, and `TILE_TONES` is one tone. Also `EnquireTab.tsx`, `AscentHero.tsx` (pointer spring on the word only), `CoursesPageClient.tsx` and `CampingSection.tsx`.

- **19 Dec 2026 · Video tiles show a real preview** (branch `claude/project-thread-fov8kt`, PR 14; owner report: "the video keeps on shimmering please fix this so it loads for the user to preview those videos").
  - **Visitors:** video tiles in the trek and Snow School galleries showed an endless grey shimmer (the Snow School tiles never loaded anything, by design, to avoid downloading big videos). Each tile now shows a still frame from its video with a play button; tapping it opens the player as before, and the player shows the same frame until the video starts. The Snow School hero videos and the course video on /courses also use our own frames (the course video's poster was a Pexels stock photo).
  - **Code:** new `scripts/video-posters.mjs` writes `<name>.poster.jpg` (960px, 1 s in, no metadata) next to all 35 videos in `public/assets/` (4.6 MB in total); `src/lib/videoPoster.ts`; tiles in `TrekDetailClient.tsx` (no longer loads the video itself through `LazyVideo`) and `CourseDetailClient.tsx`; posters in `CoursesPageClient.tsx`. CLAUDE.md Images notes the step.

- **19 Dec 2026 · Swipeable photo gallery on trek and course pages; phone menu matches the desktop nav** (branch `claude/project-thread-fov8kt`, PR 13; follow-ups from the master-prompt work in PR 10).
  - **Visitors:** the Photo Gallery tab on trek and Snow School pages is now one large photo you can swipe, drag or step with arrows and ← / → keys, with a thumbnail strip below (the next photo slides in from the right, the previous from the left). Videos keep their tiles and full-screen player under a "Videos" heading. The phone menu now reads Home, Treks, Snow School, Tours & Holidays (tours, Destinations, Activities), Camping, About, Contact, the same as the desktop nav; FAQ stays in the footer.
  - **Code:** `DetailGallery` used in `TrekDetailClient.tsx` (`GalleryTab`) and `CourseDetailClient.tsx`; `MOBILE_NAV` in `Navbar.tsx` (unused `activities` list and `icon` helper removed; anchor rows use `isNavActive`).

- **19 Dec 2026 · Trek page accessibility touch-ups** (branch `claude/project-thread-fov8kt`, PR 12; from the master-prompt audit).
  - **Visitors:** the selected occupancy chip on trek pages is moss instead of emerald, so its white text passes contrast (was 3.65:1). The four key-fact tiles under the trek photo (duration, max elevation, group size, best season) share one icon colour. The Enquire tab's spoken name now starts with its visible word ("Enquire: Not sure which trek?").
  - **Code:** `TrekDetailClient.tsx` (`StatCard`, occupancy `pill`), `EnquireTab.tsx`.

- **19 Dec 2026 · Prices follow the visitor's location again; quieter footer price line** (branch `claude/project-thread-fov8kt`, PR 12; owner request: "this looks ugly please think how we can hide it and it auto select based on the geolocation").
  - **Visitors:** the two big footer dropdowns (currency and Indian / foreign prices) and "Use my location" are now one small line: "Prices in USD · Foreign national rates · Change". "Change" opens a small glass panel with both pickers, "Use my location" and a note that billing is always in INR. Currency and price list are picked from the visitor's location automatically (the IP country from `/api/geo`, or the device location when already allowed). A visitor's own pick is remembered and wins.
  - **Reverses the 25 Nov 2026 default** (INR and Indian prices for everyone). A visitor outside India, or on a foreign VPN, now sees their currency and foreign-national prices first; the booking form still asks nationality and the server still charges by that answer, so what's charged is unchanged. Visitors whose INR default was saved since 25 Nov now follow their location; picks made in the old menus since then are also reset to automatic once.
  - **Fix:** the footer's bottom row (copyright, legal links, price settings) could stay invisible on desktop: its scroll reveal needed it 80px above the window's bottom edge, which the end of the page never reaches. It no longer fades in.
  - **Code:** `CurrencyContext.tsx` (a saved currency counts as a pick only with the new `picked` flag; no stored price list = follow the location), `PriceSettings` in `CurrencySwitcher.tsx`, `FooterV2.tsx`. Rates logic and `/api/geo` unchanged.

- **19 Dec 2026 · Photo gallery with direction, undo for "Clear all", the design docs** (branch `claude/project-thread-kd1b6l`, PR 10; master prompt sections 7–10, 14, 15, 18–20).
  - **Visitors:**
    - **Tour photo viewer:** the next photo comes in from the right and the previous from the left.
    - **/treks:** after "Clear all", a "Filters cleared. Undo" line for 6 seconds brings every filter back. Tablets also skip the header slideshow, so the first treks show sooner (768 px: 8,099 → 7,747 px; a trek in the first screen). On the narrowest phones the List / Photos switch shows icons only and the sort reads "Most popular".
    - **Readability:** the grey used for small meta text is a touch darker (`slate-500` #63706A → #5F6C66) so it passes 4.5:1 on light grey panels too.
  - **Code:** new `DetailGallery.tsx` (photo, caption, counter, arrows, thumbnails; slides in the direction of travel; swipe/drag, ← / →; cross-fade with reduce motion), ready for the trek and course pages to use (those files are another thread's right now). `TourGallery` steps are direction-aware.
  - **Business:** `docs/redesign/` now has all six master-prompt docs: `DESIGN.md` (tokens with measured contrast, type scale, grid, radius scale, glass, the three homepage concepts), `MOTION_SYSTEM.md` (the 13 motion rules, applied or why not), `COMPONENT_DESIGN_GUIDELINES.md`, `VISUAL_QA_REPORT.md` (Lighthouse and axe before/after, 9-width screenshots, what wasn't tested).
  - **Measured** (local static builds, Lighthouse 13 and axe-core): axe violation nodes on 7 pages × 2 widths 312 → 8; Lighthouse accessibility 92–99 → 100 on home, /treks, /courses, the skiing course and /tours; /treks mobile performance 92 → 99 (LCP 3.2 → 1.2 s); other pages unchanged within noise. Screenshots in `/mnt/project-files/design/audit/matrix/after-v2/`.

- **19 Dec 2026 · Navbar with the four experiences, compact trek list on phones, accessibility fixes** (branch `claude/project-thread-kd1b6l`; master prompt sections 11, 13, 18).
  - **Visitors:**
    - **Navbar (desktop):** Treks · Snow School · Tours & Holidays · Camping · About · Contact, then search, Log in and the lime "Book a trek". Tours & Holidays opens a small menu with the two tours, Destinations and Activities (Destinations and Activities left the top level). Camping goes to the camping section of /activities, About to the "why trek with us" section on the home page. Keyboard: Enter or Arrow Down opens a menu (Arrow Down moves into its first row), Esc closes it and returns focus, tabbing out closes it. Between 1024 and 1279 px the badge shows without the wordmark so the six links fit on one line. The phone menu is unchanged (another thread is working on it).
    - **/treks on phones:** a compact list (photo thumbnail, name, days, top altitude, grade, price; about 120 px per trek) with a List / Photos switch for the full photo cards. The header is shorter and skips the photo slideshow on phones, so the first treks are in the first screen. The page is 5,174 px at 390 px wide instead of 12,480 (−59%). Everything is still in the static HTML; the choice is kept in the address bar (`view=photos`).
    - **Result count** counts to the new number when a filter changes (off with reduce motion); "Showing N of 21 treks" (was "adventures").
    - **Back from a trek page** returns to the same filtered list at the same scroll position.
    - **Accessibility (axe):** slideshow dots are 24 px targets from tablet up and a plain indicator on phones (the arrows move between photos); faded text in "Where to today?", The Range and the Treks menu made readable; the grade label on The Range is a coloured dot plus light text; the safety row scrolls by keyboard; footer and filter headings in order; the course pages and contact page have a main landmark; logo and video buttons' names match their visible text.
  - **Code:** new `CountUp.tsx`; `TrekRow` and `ViewToggle` in `TreksPageClient.tsx`; `NAV` / `TOURS_MENU` in `Navbar.tsx` (desktop part only). No data, price or backend change.
  - **Checked:** `tsc`, lint, 122 unit tests; Playwright: keyboard path through the Tours & Holidays menu, Back restore on a filtered list, screenshots at 390, 1024, 1280.

- **19 Dec 2026 · Master prompt round: checklist and competitor audit (docs only)** (branch `claude/project-thread-kd1b6l`, PR 10; owner request "run a subagent for the master prompt").
  - **Business:** new `docs/redesign/` folder. `CHECKLIST.md` tracks all 20 sections of the Alpine Liquid Glass master prompt and its acceptance criteria; `UI_UX_AUDIT.md` scores our live site against Indiahikes (1–10 per category, only where observed, with screenshots); `COMPETITOR_DESIGN_ANALYSIS.md` lists the competitor patterns worth adapting and the ones to avoid. Trek The Himalayas could not be inspected (its bot checkpoint blocks automated browsers) and the inspiration sites are blocked in this environment; the docs say so instead of guessing.
  - **Visitors:** no change.
  - **Evidence:** screenshots and metrics in `/mnt/project-files/design/audit/competitors-v2/`; Lighthouse and axe "before" numbers on a local static build of `main` in `/mnt/project-files/design/audit/perf/before/` and `a11y/axe-before-v2.json`.

- **19 Dec 2026 · /treks wide card matches the others** (branch `claude/project-thread-fov8kt`, PR 11; owner report: "the img card is inconsistent for the bigger card in treks").
  - **Visitors:** the wide first card on /treks (shown when the count is odd, e.g. Kuari Pass) now has the same padding, title size and layout as the regular cards: its text, altitude line, stats and price row run the full width, and the arrow sits at the right edge instead of mid-card.
  - **Code:** `TrekCard` in `TreksPageClient.tsx` drops the featured-only `md:max-w-2xl md:p-7` and `md:text-4xl`; `featured` now only spans two columns and goes landscape.

- **19 Dec 2026 · Snow School "chill" theme** (branch `claude/project-thread-fov8kt`, PR 9; owner request: "can it transform to snow like a chill theme if the users switch to Snow School?").
  - **Visitors:** on /courses and every course page the whole site turns wintry: the navbar glass goes glacier blue, the lime "Book a trek" button and accents turn ice, the page background cools, and the footer and menus go deep glacier. Moving between the Snow School and the rest of the site cross-fades the colours. A light snowfall drifts over both Snow School heroes (it stops off screen, in background tabs and with "reduce motion").
  - **Code:** `src/app/courses/layout.tsx` adds a `[data-snow-page]` marker to the static HTML; `html:has([data-snow-page])` rules in `globals.css` re-tint the glass variables, `bg-lime`, `text-lime`, `bg-navy-deep` and `bg-background`. New `Snowfall.tsx` (one canvas, capped pixel ratio, about one flake per 9,000 px²). Recordings in `/mnt/project-files/design/pr7/snow-theme-*.mp4`.

- **19 Dec 2026 · Phone menu: real glass, rounder corners** (branch `claude/project-thread-fov8kt`, PR 9; owner report: "doesn't show glassy like Apple design, the corners look square").
  - **Visitors:** the phone menu is now see-through: the page shows blurred behind it (stronger blur and saturation, a bright top edge), and the page behind is only lightly dimmed. Its corners are larger and nest with the inner groups (36px outside, 24px inside); browsers that support it get Apple's continuous "squircle" curve.
  - **Code:** `.glass-thin` modifier and `.menu-sheet` in `globals.css`; `SheetContent` gains `overlayClassName`.

- **19 Dec 2026 · Cleaner sticky bars on trek and Snow School pages (phones)** (PR #8, merged and live 19 Dec; owner report: "the Overview / Dates / Itinerary bar comes out of the padding").
  - **Visitors:** the Overview / Dates / Itinerary tabs are now a floating rounded bar that lines up with the page content, sits a small gap under the navbar instead of cutting into the price, and shows the chosen tab as a pill that slides across (iOS style); on phones the row fades out at the right edge instead of showing an arrow. The bottom booking bar is one compact row (price, Ask / WhatsApp, Check dates / Book now). On phones the Enquire edge tab is hidden on these pages, since the bar already has an Ask / WhatsApp button.
  - **Code:** shared classes in `src/components/ui/section-tabs.ts`; sticky tab bars use `top-[4.75rem] sm:top-[5.25rem]`; the desktop booking sidebar moved to `top-[9rem]`; `.enquire-tab` hidden below `lg` when the page has `[data-fixed-bottom-bar]`.

- **19 Dec 2026 · Swipeable trek rows, photo shimmer, shorter phone pages, motion rules** (branch `claude/project-thread-fov8kt`, PR 7; owner requests).
  - **Visitors:**
    - **Treks menu (desktop):** the four "Featured treks" are now all 21 treks in a row you swipe (trackpad) or page with arrow buttons. Pointing at a region or a grade on the left narrows the row to it, with the highlight sliding between rows and the cards re-sorting on a spring; "Show all" brings everything back, and clicking still opens /treks filtered the same way.
    - **"More treks like this"** under every trek page: every other trek (20) in a swipeable row with arrows, the most similar first (same pickup town, region, grade, length), instead of 3.
    - **Home "Where to today?":** the Treks row shows all 21 treks (was 8) and has arrow buttons; the highlight slides between Treks, Courses and Destinations.
    - **Photos:** while a photo loads, its slot shows a soft Apple-style shimmer, and the photo fades in when ready. A photo that fails shows a calm "Photo didn't load" panel instead of an empty gap. Fixes the empty slots in trek galleries (a CSS rule made the placeholder 0 px high).
    - **Buttons** compress slightly when pressed and spring back on release (mouse and touch); off with "reduce motion".
    - **Shorter phone pages:** section spacing 48px on phones (64px from tablet, 96px from desktop); "Safety built into every route" is a swipe row; The Range shows the 6 highest treks with "Show all"; the climb pins for 2.4 screens on phones (was 3); trek pages list the 11 key facts as one grouped list (iOS Settings style) instead of tall tiles; course cards are tighter. Home at 390 px: 14,429 → 12,513 px (−13%); Kuari Pass page 6,253 → 5,845; /courses 6,030 → 5,730.
  - **Code:** new `CardSlider.tsx` (scroll-snap row, arrow buttons that hide when nothing overflows, focusable list for arrow keys, `resetKey` to jump back after a filter). `TreksMenu` in `Navbar.tsx`. `SmartImage` gains loading / loaded / error states; `.ui-skeleton.absolute` and `.ui-skeleton-photo` in `globals.css`. Press feedback rule in the base layer uses a new `--ease-spring` curve. All content stays in the static HTML (hidden rows use `max-sm:hidden`).
  - **Checked:** `tsc`, lint, 122 unit tests and the 6 browser tests pass; screenshots at 390 and 1440 px.

- **18 Dec 2026 · Fix: "The climb" days and photos didn't change for some visitors** (PR #6, merged to `main` and live 18 Dec; owner bug report).
  - **Visitors:** the climb now steps through all 5 real itinerary days (Rishikesh → Joshimath, Khulara, Kuari Pass, the descent via Gorson Bugyal, the drive out), with that day's altitude, hours and first line of the plan, and one of our own photos per day. Each day holds for an even share of the scroll, and the pin is longer (3 screens on phones, 3.6 from tablet up), so a quick scroll no longer jumps from the first day to the last. With "reduce motion" switched on in the device settings (common on Windows), the climb used to show one static summit frame; now it still changes day by day as you scroll, with only the zoom and the fades dropped.
  - **Checked:** in a production build (`next build`, static export served locally) at 1280 px with mouse-wheel scrolling, with and without reduced motion: captions, photos and the altitude counter change day by day. Recordings in `/mnt/project-files/design/climb/climb-fix-*.mp4`.

- **18 Dec 2026 · "The climb": a scroll moment after the home hero** (PR #5, merged to `main` and live 18 Dec; owner request).
  - **Visitors:** right after the hero, the page pins one framed photo panel while you scroll: a glowing lime route draws from Joshimath to Kuari Pass, the altitude counts up the real itinerary (1,875 → 3,357 → 3,815 m), the caption follows the days (leave Joshimath, camp at Khulara, stand on the pass), three of our own Kuari Pass photos cross-fade under a slow zoom, and it ends on a card with the trek's days, top altitude and price and a lime "View dates" button. About two screens of scroll on phones, two and a half on larger screens. With "reduce motion" it shows the finished route, the summit photo and the card at once, with no pinning.
  - **Code:** new `ClimbHook.tsx` (framer-motion `useScroll`; the route is drawn in the panel's own pixel box so the line stays even; everything comes from the `kuari-pass` entry in `treks.ts`). Recordings in `/mnt/project-files/design/climb/`.

- **18 Dec 2026 · Redesign part 4: one gutter and one vertical rhythm on every page** (PR #4, merged to `main` and live 18 Dec; owner request: "every component … the same padding from left and right and top/bottom like the header/hero").
  - **Visitors:**
    - **Same edges and spacing everywhere:** every page and the footer now sit 8px in from the window edge (12px from tablet up), the same inset as the floating navbar, so section text lines up on every page. Any section with its own colour (heroes, dark bands, white sections, the footer, the login and checkout screens) is a rounded card with the same gap above and below. Every section has the same top and bottom spacing (64px on phones, 96px from tablet up), and pages use the snow background instead of white. On the home page the navbar sits inside the framed hero until you scroll.
    - **Home page:** the "Walk the Kuari Pass in 5 days" scroll story is gone (owner's call: it felt generic). The day-by-day plan is still on the Kuari Pass trek page's Itinerary tab. The home page is down to 9 sections.
  - **Code:** `--gutter` and `site-gutter` (wrapper in `layout.tsx` around pages and the footer) in `globals.css`; `frame` drops its side margin and gains the gutter above and below; `py-section` and `py-section-sm` are both 4rem / 6rem and the home sections use them instead of `py-20 md:py-28`; two plain sections in a row share one gap; white page wrappers switched to `bg-background`; `frame` added to white and tinted sections, `ThemeScope` and the account pages' `DarkScope` shells and the 404 page; `JourneyStory.tsx` deleted.
  - **Checked:** `tsc`, lint, 122 unit tests and the 6 browser tests pass. No section touches the window edge and no sideways overflow at 390, 768 and 1440 px on home, /treks, a trek page, /courses, /destinations, /faq, /contact, /tours, a hub page, /login and /checkout.

- **18 Dec 2026 · Redesign part 3: compact footer, iOS-style phone menu, one page gutter, phone motion** (PR #3, merged to `main` and live 18 Dec, `708ba44`; owner request after reviewing part 2).
  - **Visitors:**
    - **Footer:** about a third shorter. Explore, Popular treks (two columns on desktop), and contact with the trek-dates email box; the Destinations column (five links to the same page) and the Instagram photo grid are gone. Phones show the real badge instead of the green mountain icon, and three accordions instead of four.
    - **Phone menu:** instead of the white sheet, a forest-glass card that pops out of the menu button with a spring (iOS style): grouped rows in sentence case, the current page in lime, Log in / Sign up side by side, popular treks as chips, and a lime WhatsApp button.
    - **Same page edges everywhere:** heroes, dark bands and the footer sit 8px in from the window edge (12px from tablet up) with rounded corners, the same gutter as the floating navbar. On the home page the navbar sits inside the framed hero until you scroll.
    - **Motion on phones:** buttons, links and cards dip slightly while pressed; each page rises in a few pixels as it fades in; the finder's Treks / Ski / Tours pill slides between options on a spring. All of it is off with "reduce motion".
  - **Code:** new `frame` class in `globals.css` (gutter + corners, `overflow: clip` so sticky children still work); touch press feedback in the base layer (`scale`, coarse pointers only); `SheetContent` takes `popFrom` (grow from a transform origin instead of sliding); `SPRING.pop` and `SPRING.pill` in `motion.ts`; the page template animates `top` (not transform, which would break fixed bars); `public/thumbs/footer-*.jpg` removed with the Instagram grid.
  - **Checked:** `tsc`, lint, 122 unit tests and the 6 browser tests pass; no sideways overflow at 390 px on home, /treks, /courses, a trek page, /destinations and /faq; phone menu, footer accordions and framed heroes checked in Chromium at 390 and 1440 px.

- **18 Dec 2026 · Redesign part 2: inner pages** (PR #2, merged to `main` and live 18 Dec, `8b751e0`; owner request; part 1 is live).
  - **Visitors:**
    - **Trek list (/treks):** on phones a "Filters" button (with the number of filters in use) opens all filters in a bottom sheet whose button shows the live count ("Show 6 treks"); desktop keeps the sticky filter column. Filters are now kept in the address bar, so Back from a trek page returns to the same filtered list and a filtered list can be shared (`?month=`, `?difficulty=`, `?region=`, `?destination=`, `?search=`, plus new `?duration=` and `?price=`). Active filter chips are glacier green.
    - **Trek pages:** the phone booking bar is now a floating forest-glass bar with a lime "View Dates & Register" button. On desktop the sticky booking column starts below the sticky tab bar instead of sliding under it.
    - **Snow School (home section) and course pages:** the winter accent moved from sky blue to glacier mint and moss (Tailwind's `sky-*` scale is re-tinted in the theme, so every snow page follows). The home Snow School photo now carries a glacier-glass facts strip: season Dec – Mar, number of courses, lowest course price and the 6:1 instructor ratio, all from `courses.ts`. The course page's phone booking bar is glacier glass.
    - **Home page on phones:** one floating glass dock (Treks, Search, Snow School, WhatsApp) replaces the separate round WhatsApp and search buttons. It appears after the hero. Tablets and desktop keep the round WhatsApp button.
    - The trek and course tab bars stick just below the floating navbar (they slid 4px under it after part 1).
  - **Not done, on purpose:** the Winter / Summer switch from the ski-resort reference. Auli has no summer courses in our data, so a switch would have nothing true to show; the facts strip uses only real data.
  - **Code:** new `MobileDock.tsx` (replaces `MobileSearchButton.tsx`, same search sheet); `FloatingWhatsApp` takes a `className`; SkillsAcademy's middle level dot is amber and the GPay chip blue, so they don't turn green with the sky re-tint.
  - **Checked:** `tsc`, lint, 122 unit tests and the 6 browser tests pass. In Chromium at 390 and 1440 px: the filter sheet (Moderate + December → "Show 2 treks", URL `?month=12&difficulty=Moderate`), both booking bars, the dock and the Snow School strip. Screenshots in the PR and `adventure-travel/docs/ux-qa/2026-12-18-alpine-glass/pr2-*`.

- **18 Dec 2026 · Redesign part 1: "Alpine Liquid Glass" look and a calmer home page** (PR #1, merged to `main` and live 18 Dec, `427389f`; PR 1 of 2, owner request; brief in `specs/004-alpine-liquid-glass/brief.md`).
  - **Visitors:**
    - New colours site-wide: forest green replaces the navy navbar, footer and dark sections; alpine lime marks the one main action (navbar "Book a trek", the finder button, the closing call to action); snow white page background; greys re-tinted green.
    - The navbar floats as a rounded glass bar inset from the window edge. It is nearly clear over the home photo and forest glass elsewhere or once you scroll; it shrinks a little on scroll. The active-link underline is lime (the blue glow is gone). The Treks menu panel is rounded to match.
    - The home hero photo sits in a rounded frame from tablet width up. Hero text and photos are unchanged.
    - New **adventure finder** in the hero (under it on phones and tablets): Treks / Ski & snowboard / Tours, and for treks a month and a level. The button shows the real count ("Show 6 treks") using the same month rule as /treks, and opens the trek list with those filters (`?month=&difficulty=`), or /courses, /tours. Keyboard: arrow keys move between activities.
    - Fewer home sections (14 → 10): Skills Academy and camping were already on /activities; "Restricted-area treks" moved to the bottom of /treks and "How it works" to /faq. "About us" (`/#about`) stays on the home page.
    - Two font families: Space Grotesk is gone, Inter takes nav and labels (one font file less to download).
    - Buttons: the default button is emerald moss (reads on light and dark backgrounds); a new `lime` variant is for main actions.
  - **Code:** glass materials `glass-clear`, `glass-forest`, `glass-glacier` in `globals.css` (with a solid fallback and `prefers-reduced-transparency`); about 300 lines of unused decorative CSS removed (floating, blob, glow, shine and gradient utilities); hard-coded navy colours in components and the share-image route switched to forest; `themeColor` is forest. CLAUDE.md's design-system section is updated.
  - **Checked:** `tsc`, lint, 122 unit tests and the 6 browser tests pass (the /treks page needed its new section clipped at 1024 px). Screenshots before and after at 1440, 768 and 390 px are in the PR.

- **3 Dec 2026 · Boat photo removed from trek galleries** (`main`, owner request). Treks without their own photos (Gupt Khal and the others) fill their Photo Gallery from a shared stock list in `TrekDetailClient.tsx`. Removed from it: a lake with a rowing boat in the Alps (`photo-1501785888041`), and a beach at sunset (`photo-1473116763249`) that would have moved up into its place. Those galleries now show the cover plus 6 mountain shots (7 photos).

- **3 Dec 2026 · Share image is a real photo** (`main`, owner request). Google showed the text card `/social-share.png` ("One range. Two seasons.") as the thumbnail beside the home result, and it looked like a screenshot. `SOCIAL_IMAGE` (`src/lib/seo.ts`) is now `public/og/home.jpg`, a copy of our Dronagiri base camp photo (1200×630, watermarked, no metadata). It's used by the home page's og/twitter image, the TravelAgency `image` in the structured data, and every page without a share image of its own. The `/social-share.png` route still exists but nothing points to it. Google updates the thumbnail after it re-crawls the home page.

- **3 Dec 2026 · Homepage text back as it was** (`main`, owner request). The visible hero change below is reverted (`AscentHero.tsx` restored: "Himalayan treks from Joshimath · Auli ski school" and the original intro). Only the Google-facing title, meta description and link-preview (og/twitter) text stay changed.

- **3 Dec 2026 · Homepage search title, description and intro** (`main`, owner's positioning).
  - **Google result** (`src/app/layout.tsx`, the home page's metadata):
    - Title: "Himalayan Treks in Uttarakhand & Auli Snow School | Himalayan Arc Adventure". No Joshimath. It is 75 characters; Google may cut the brand on narrow screens but shows the site name above the result.
    - Description (147 characters): "Guided Himalayan treks in Uttarakhand and ski & snowboard courses at Auli Snow School: handpicked trails and local guides who know these mountains."
    - og: and twitter: titles and descriptions match, the descriptions written for link previews.
  - **Visible page** (`src/components/AscentHero.tsx`):
    - The h1's small line now reads "Himalayan treks in Uttarakhand · Auli Snow School" (was "…from Joshimath · Auli ski school"); Google often builds the result title from the h1.
    - The intro paragraph now names the brand and the offer: "Himalayan Arc Adventure runs guided Himalayan treks in Uttarakhand and the Auli Snow School, with ski and snowboard courses from first-timers to backcountry. Handpicked trails and experienced local guides: 3–15 day treks from ₹5,000, permits, guide and meals included." Days and price still come from the trek data.
    - Google had been quoting the camping section for brand searches, because it was the first visible text naming the brand.
  - **Unchanged:** canonical, robots (`index, follow`) and the structured data, which was already accurate (TravelAgency with the Joshimath address, no ratings). Checked: one title, one description and one canonical on the home page; other pages keep their own; no "Joshimath" in the title. 122 unit tests and 6 browser tests pass.
  - **Found, not changed:** `/dashboard` declares the home page as its canonical. Harmless, because robots.txt blocks /dashboard.

- **26 Nov 2026 · New Google description for the home page** (uncommitted, owner request).
  - **Google:** the home page meta description is now the owner's text ("Explore Uttarakhand with Himalayan Arc Adventure! Discover guided Himalayan treks, peak expeditions, professional skiing and snowboarding courses…"). It names the brand, so a "himalayan arc adventure" search should show it instead of the camping line Google pulled from the page. Google shows about the first 155–160 characters and updates after it re-crawls.
  - **Visitors:** nothing changes on the page itself (owner asked for the search result only).
  - **Code:** `src/app/layout.tsx` (`description`).
  - **Footer:** a mail icon (opens an email to `himalayanarcadventure@gmail.com`) next to the Instagram and YouTube icons, on desktop and mobile (`src/components/FooterV2.tsx`).

- **25 Nov 2026 · INR and Indian national prices by default** (`main`, owner request).
  - **Visitors:** everyone now starts on INR and "Indian national prices", wherever they are (before, a visitor outside India, or on a foreign VPN, got their local currency and foreign-national prices automatically).
  - "Auto" in both menus, and the "Use my location" button, still follow the location when the visitor chooses them, and that choice is remembered.
  - Visitors saved on "Auto" before this change go back to INR.
  - The silent location refresh on page load only updates the country; it no longer changes currency or prices.
  - **Code:** `src/contexts/CurrencyContext.tsx` (`chosen` flag on the saved currency; the price list stores "auto" explicitly; nothing stored means Indian).
  - **Tested:** 7 browser checks as a US visitor (first visit, old saved Auto, choosing Auto, choosing Indian again); 122 unit tests and 6 browser tests pass.

- **25 Nov 2026 · Vercel Web Analytics; privacy page updated** (`main`, owner approved).
  - **Business:** page visits are counted by Vercel Web Analytics (`@vercel/analytics` 2.0.1, `src/components/SiteAnalytics.tsx`, in the root layout). No cookies.
    - Before sending, `src/lib/analytics.ts` strips the query string and #hash from every address, so checkout booking ids and password-reset codes never leave the site, and it skips `/admin` entirely (tested).
    - It's off under `npm run dev`.
    - The script and its data go to our own domain (`/_vercel/insights/…`), so the Content-Security-Policy needed no change.
    - **You:** switch it on in Vercel → Project → Analytics, or it counts nothing.
  - **Visitors (/privacy, "Last updated: 25 Nov 2026"):** "no analytics" is replaced by what's counted: the page address without anything after "?", the page you came from, browser, device type and country, with a visitor code that's thrown away within 24 hours, no cookies, no advertising trackers, and admin pages not counted. The Vercel line under "Who it is shared with" says it counts visits. The data-breach plan's wording matches.
  - **Tests:** 122 unit tests and 6 browser tests pass. The browser tests' time limit went from 120 s to 300 s, because the page-width check now takes about 135 s with the new pages; every page still fits at all 4 widths.

- **25 Nov 2026 · "Filling fast" and "Full" on every date** (`main`). **Backend**, database change approved by the owner.
  - **Visitors:** the Dates calendar counts seats already taken on every generated daily date, not only on dates an admin listed. A day with 3 or fewer seats left shows "Filling fast"; a full day shows "Full" and can't be picked.
  - **Backend:**
    - New `supabase-date-seats.sql` (file 10). `trek_date_seats(slug)` returns seats taken per upcoming date: counts only, no names; readable by browsers.
    - A 3-argument `hold_trek_seats(booking, minutes, capacity)` limits unlisted dates to the trek's group size, under an advisory lock so the last seats can't be held twice. Listed batches still use the original 2-argument function, unchanged.
    - `api/bookings.js` refuses a full date when the booking is made; `api/create-order.js` passes the trek's group size to the hold. The catalog now carries `groupSize` (`npm run catalog`; prices unchanged, checked).
    - Both API paths fall back to the old behaviour if the function is missing.
  - **Tested:** 14 checks on PGlite with all 10 SQL files (run twice): counts, hold fits, hold refused, re-hold, listed batch untouched, cancelled bookings, permissions. Unit tests for the calendar merge and the API date check: 119 pass; browser tests 6/6.
  - **Live:** applied to Supabase on 25 Nov through the Management API, then verified read-only (both functions present, browsers can read counts but get "permission denied" on the hold).
  - **Follow-up, same day (owner approved):** late payments on daily dates are flagged too.
    - New column `trek_bookings.seat_capacity`, written by the 3-argument hold for unlisted dates.
    - `apply_payment()` (`supabase-payment-guard.sql`) uses it: a payment that lands after the 15-minute hold, on a date that filled up meanwhile, is recorded as paid, marked "Needs refund: date filled up after the seat hold ran out" on /admin/payments, and the booking is left unpaid, the same as for listed batches. Old bookings without a recorded capacity behave as before.
    - **Tested:** 8 more PGlite checks (22 in all): flagged when full, applied when there's room, applied inside the hold, older bookings unchanged, listed batches unchanged.
    - **Live:** both files re-applied to Supabase. Verified: the column exists, `apply_payment()` has the new check, browsers still can't call it ("permission denied"), and a server call with an unknown order answers `unknown_order`.

- **25 Nov 2026 · Fixes from the 18 Nov test report; fewer background requests** (`main`).
  - **Backend (`api/create-order.js`, `api/_lib/departures.js`), no database change:**
    - **Seat holds are capped.** A hold with 5+ minutes left is reused, not extended. At most 4 fresh holds per booking per 24 hours, and at most 2 other unpaid bookings holding seats per user; past that the customer is asked to message us on WhatsApp. Holds are logged as `PAYMENT_INITIATED` with `seats_held: true`; the admin feed shows them as "held seats for 15 minutes to pay". Before this, anyone could keep a batch's seats held for ever by retrying every 15 minutes.
    - **Two tabs, one order.** Every checkout gets the oldest open order of the same kind and amount, so tabs racing each other pay the same Razorpay order, which can be paid only once.
    - Unit tests for the hold rules; the count queries were checked read-only against Supabase.
  - **Visitors:**
    - Closing the photo viewer or the Info popup puts keyboard focus back on the button that opened it (all kit Dialogs, `src/components/ui/dialog.tsx`).
    - The tour pages' sticky enquiry card fits the screen and scrolls inside itself, like the trek page's, so its button is never below the fold on a laptop (it was 842 px tall on a 720 px screen).
  - **Vercel quota:** every link now goes through `src/components/Link.tsx`, which prefetches a page on hover, touch or keyboard focus instead of whenever the link scrolls into view. Before: 36 page-data requests in one desktop home-page visit.
  - **Checked:** 114 unit tests and 6 browser tests pass; focus return tested with the keyboard in Edge.
  - **Not done (needs the owner):** Vercel Analytics (the privacy page promises no analytics) and counting bookings on daily dates (a live database change).

- **25 Nov 2026 · Site icon is the header badge everywhere** (`main`). `favicon.svg` (the icon Google and most browsers pick) was the peak alone; it is now the whole round "Himalayan Arc Adventure" badge from the header, and so is the 48 px image in `favicon.ico`. 16 and 32 px tab icons keep the peak, because the lettering can't be read that small. `scripts/make-favicons.mjs` builds them. The cartoon mountain in Google's results is an older icon Google cached; it changes after Google re-crawls the home page (request indexing in Search Console to speed it up).

- **25 Nov 2026 · Guides: Kuari Pass trek guide and How to reach Joshimath** (`main`).
  - **Visitors and SEO:** new `/guides` section, server-rendered so all the text is in the exported HTML.
    - `/guides/kuari-pass-trek-guide` (about 1,100 words): at a glance, best time month by month, the day-by-day itinerary, cost per package, difficulty and AMS, weather route changes, packing, getting there.
    - `/guides/how-to-reach-joshimath` (about 700 words): by air (Jolly Grant), train, road from Rishikesh (245–270 km, 9–10 hours), Joshimath to Auli, the treks that start there, our office.
    - `/guides` lists them.
  - **How they're built:** every fact comes from `src/data` (prices, altitudes, days, season windows and notes, itinerary) or what the FAQ and contact page already say. The content is in `src/data/guides.ts`, so the guides change when the trek data does.
  - **Search signals:** Article and breadcrumb structured data; both guides in the sitemap; linked from the Kuari Pass page (a new "Guides" strip on every Joshimath trek page) and from `/treks-from-joshimath`.
  - **Tests:** `src/lib/__tests__/guides.test.ts` checks that the guide facts match the trek data and that every link in a guide points to a page that exists.

- **25 Nov 2026 · Headings and titles for "treks", "trips to Uttarakhand" and "skiing in Uttarakhand"** (`main`). SEO: `/treks` h1 "All Trekking Adventures" → "Treks in Uttarakhand & Himachal"; `/tours` h1 "Tours" → "Uttarakhand Trips & Tours", and the Google title says "Trips"; `/courses` h1 "…in the Himalayas" → "Skiing & Snowboarding in Auli, Uttarakhand", and the Google title is now "Skiing in Auli, Uttarakhand". The Kuari Pass page was checked and needs no change (3,100 words, indexable, in the sitemap, TouristTrip data). Ranking for "kuari pass" against Indiahikes depends mostly on off-site work: Search Console, Google Business Profile, reviews and links (see TODO §5).

- **24 Nov 2026 · "Download my data" and a data breach plan** (`main`).
  - **Visitors:** the dashboard has a "Download my data" card above "Delete my account". It saves one JSON file with the account details, profile, trek, course and activity bookings, payments and account activity. It runs in the browser with the customer's own sign-in, so the database access rules decide what's included (`src/lib/dataExport.ts`, tests in `src/lib/__tests__/dataExport.test.ts`). The file also lists what it leaves out: copies of sent emails, booking status history, and payment details held by Razorpay. Tested on the dev server against the real database with the test account. No new server function, no database change.
  - **Business:** `adventure-travel/docs/security/data-breach-plan.md`: who decides, the first-hour steps (which key to change where, for each service the site uses), where to look in the logs, who must be told and by when (customers and the Data Protection Board under the DPDP Rules, CERT-In within 6 hours, the EU/UK authority within 72 hours if GDPR applies), a customer email template and the follow-up checklist. Names and phone numbers are left for the owner to fill in, and the legal deadlines need a lawyer's check.

### 24 Nov 2026: foreign nationals pay 2×; "Use my location" for prices — `main`
- **Business / Backend:** foreign nationals now pay **2×** the listed price (was 3×), by request. Changed where the money is charged (`FOREIGN_MULTIPLIER` in `api/_lib/pricing.js`) and where it's shown (`src/lib/paymentRules.ts`); pricing tests updated (29 pass). No database change. Bookings already made keep their price.
- **Visitors:** the country (and so currency and Indian or foreign prices) was a guess from the IP address, which follows VPNs, office proxies and some mobile networks, so Indians could see foreign prices. New **"Use my location"** button in the footer and under foreign or converted prices: with the visitor's permission it reads the device's location (GPS/Wi-Fi), finds the country (BigDataCloud, coordinates rounded to ~1 km) and sets currency and price list; the result is remembered over the IP guess. Visitors who already allowed it get it refreshed silently; nobody is asked on page load. Tested in Chrome: Paris → France, Rs.13,998 for Kuari Pass (2× Rs.6,999); Joshimath → India, Rs.6,999.
- **Security headers:** `geolocation=()` → `geolocation=(self)` (vercel.json and layout) so the site itself may ask; CSP allows api.bigdatacloud.net (a921223). Privacy policy explains the location lookup.
- **Still true:** the booking form's nationality answer decides what is charged.

- **24 Nov 2026 · 5 more tour photos; tour galleries no longer show each photo twice** (`main`). Visitors: Auli Winter Escape gets 4 new photos (IMG_5917, IMG_5921, IMG_6361, IMG_7216) and Chopta & Tungnath 1 (IMG_6412, by the lake); the two HEIC files were converted with Windows' own decoder (sharp can't read HEIC). Bug fixed: the tour galleries listed every photo twice (the photo and its `.800` phone copy) and asked for `….800.800.jpg` files that don't exist; `src/lib/tourPhotos.ts` now skips the phone copies, with a test. Originals are in `media-originals/assets/tours/`; the served copies are watermarked and carry no GPS. The two videos in the Auli drop (14 MB and 82 MB) are not on the site: they need ffmpeg to shrink.

- **24 Nov 2026 · Course "What's Included" popups** (`main`). Visitors: on the four Auli ski and snowboard course pages (7-day and 2-week, skiing and snowboarding), the What's Included cards now open a popup with the owner's text (tap, or hover for "Know more"), like the trek page tiles. Accommodation is now **Swiss Cottage Stay** (night count kept). The stay and Room Heater cards say "(with stay)", and their popups add that bookings without stay don't include them. New cards: **Room Heater** and **Local Support & Guidance**. A new "Before you go" row has **Good to Know**, **What to Pack** and **Course Location** cards. Backcountry is unchanged (the copy is for beginners). Code: optional `details` on `CourseInclusion`, `beforeYouGo` on `Course` (`src/data/courses.ts`); `InclusionCards` in `CourseDetailClient.tsx`. No price or backend change.

- **24 Nov 2026 · Privacy audit fixes** (`main`). Visitors: sign-up, trek, course and activity forms now say what the details are for and link the Terms and Privacy Policy (`PrivacyNotice`). The privacy page lists the image hosts (Unsplash, Pexels, Wikimedia Commons) and says deletion also clears booking messages and stored email copies. **Backend:** `api/account.js` `delete` now blanks `message` on the user's trek/course/activity bookings, clears `body_text` of outbox emails about those bookings, stops queued emails to their address and replaces the recipient with `deleted`. No schema change. Audit found: no trackers or analytics, fonts self-hosted, no embeds, RLS on all 9 tables, no secrets in code or git history, transactional email only.

- **24 Nov 2026 · YouTube channel on the site** (`main`). Visitors: a YouTube icon next to Instagram in the footer (desktop and phone) opens youtube.com/@HimalayanArcAdventure. Business/SEO: the channel is added to the Organization `sameAs` in the structured data, so Google can tie it to the site.

### 24 Nov 2026: SEO on every page, and GEO (AI search) — `main` (71cc9b9 + 49e7284, live)
- **Google:** every public page (43 checked) now has a title, description, canonical link, breadcrumbs and its own structured data. New on /treks and /courses (lists of every trek or course), /destinations and /activities (collection pages), /contact (contact page) and /faq, /cancellation-policy, /terms and /privacy (breadcrumbs and page data). /treks, /courses, /destinations, /activities and the two hub pages now share a real photo instead of the logo card.
- **AI search (GEO):** robots.txt now allows the AI search crawlers (ChatGPT search, Claude, Perplexity), so the site can be found and cited in AI answers. Perplexity was blocked before. Training crawlers stay blocked. New `/llms.txt`: a plain summary of every trek, course and tour (days, highest point, grade, price, link) and the policies, built from src/data.
- **Local:** the business data now has Joshimath's map position (town centre), founding year 2010, the treks and topics we cover, and Joshimath and Auli as served areas; geo meta tags on every page.
- **Google result (49e7284):** the SVG peak icon (`/favicon.svg`) is now declared as the site's main icon; the .ico and PNGs stay as fallbacks. The home h1 had no spaces between its lines in plain text, so Google's snippet read "Auli ski schoolOne range."; fixed. Google shows the new icon and snippet only after it recrawls the home page.
- **Still needs the owner:** request indexing of the home page in Search Console; photos for the 11 treks that share the logo card; the Joshimath office's exact map pin; Google Business Profile.

- **24 Nov 2026 · Lighter home hero; Content-Security-Policy** (`main`).
  - **Visitors:** the home hero's 8 layer images were re-compressed (WebP quality 55, same 1600 px size, cut-out edges unchanged): 1.49 MB → 0.99 MB, so a phone's first screen loads about 0.9 MB instead of 1.34 MB. 800 px copies were not used: on phones the hero is drawn ~1,070 CSS px wide and would look blurry. Don't re-run the compression on these files; each pass loses quality.
  - **Security:** `vercel.json` now sends a Content-Security-Policy. Scripts only from our site and Razorpay; images from our site, Unsplash, Pexels and Razorpay; connections only to Supabase and Razorpay; frames only Razorpay; no plugins, no `<base>` changes, the site can't be framed elsewhere. Inline scripts stay allowed (the static export needs them). Tested enforced in Edge against 13 pages and an opened Razorpay window: no violations. A full test-mode payment is still to do. New outside image hosts must be added to the policy (noted in CLAUDE.md).

- **24 Nov 2026 · TODO.md rewritten as one checked list** (`main`). No site change. Every open item was checked against the code; the list went from 129 unticked items, many repeated across sessions, to about 60, in six priority groups (before real payments, Dev high, Dev medium, owner decisions, off-site, later). Removed as already done: Next.js 16.4.6 and security headers, the late-payment overbooking guard, the spam limit on signed-out course bookings, /privacy and /terms, the branded 404 and the /admin overview, 800 px phone photos for treks and cards, the admin account, the altitude fixes (Dronagiri, Pangarchula, Kuari), fake ratings and claims ("10% OFF", "1,200+ reviews", "5,000+", "No-cost EMI"), trek counts, opening hours, FAQ facts, lint warnings and the old backend-setup steps. Also dropped: the "Ascent" redesign branch, which no longer exists. Still open in code: 800 px hero layers, CSP, the 3% card fee, the Razorpay test-mode run.
- **24 Nov 2026 · Google Pay first at checkout; going live on Razorpay** (`main`). Visitors: the Razorpay window now opens with a "Google Pay, PhonePe or Paytm" block first (opens the app on phones, QR on desktop), then any UPI app, with cards and netbanking below. Business: payments are still in Razorpay **Test Mode** because the keys are `rzp_test_…`; nothing in the code blocks real payments. Same day: the owner put the live Key ID and Secret into Vercel (Production) and production was redeployed (`adventure-travels-sjglqxwni`); the live webhook secret is still the test one (see TODO). **Backend:** `api/create-order.js` logs an error in Vercel if production runs on test keys.

### 24 Nov 2026: password reset links work from any browser — `main` (2382431)
- **Visitors:** reset links failed with "This reset link has expired or was already used" when the email was opened in another browser or device than the one that asked (Gmail app, phone), or when a mail scanner opened the link first. The link now carries a one-time code that /reset-password checks itself, so it works anywhere, and an expired link is reported at once instead of after 8 seconds. Tested on the live site.
- **Backend (Supabase Auth, owner approved):** the "Reset your password" email template now links to `{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=recovery` instead of `{{ .ConfirmationURL }}`. Same wording. Emails sent before the change still use the old link.

### 24 Nov 2026: admin account — `main`
- **Backend:** himalayanarcadventure@gmail.com has the admin role (checked read-only on Supabase; it was already set). It is the only admin. Sign out and back in once to open `/admin`.

### 24 Nov 2026: admin overview page; late-payment overbooking guard — `main`
- **Admin (business):** `/admin` is now an overview instead of a redirect: money collected this month and in total, what is still to collect, new bookings this week, failed emails, a "Needs you" list (overdue balances and bookings waiting for confirmation), departures in the next 14 days, and payments to refund. "Overview" is the first tab of the admin nav. Figures come from the same data as the other admin pages (`summarize()` in `src/lib/adminSummary.ts`, 4 unit tests). **Nobody can open it yet:** an admin account still has to be chosen (TODO).
- **Backend (applied to Supabase on 24 Nov, owner approved; verified read-only: the live function has the seat check, 0 payments flagged):** `supabase-payment-guard.sql` now also re-checks seats when a trek payment arrives after the 15-minute seat hold ran out. If the batch filled or closed meanwhile, the payment is kept and marked "Needs refund: batch filled up after the seat hold ran out", and the booking is not confirmed. Tested on PGlite with all 9 SQL files: late payment into a full batch is flagged; late payment with a seat free, payment inside the hold and balance payments apply as before.
- **Phones:** checked the home page on a phone: 2.2 MB of images, 1.5 MB of it the hero slideshow (8 layered photos); card photos already use 800 px copies. Shrinking the hero would blur it on phones, so it's left to the owner (TODO).

### 24 Nov 2026: login/sign-up redirect fix; status check — `main`
- **Fix:** signed-in visitors opening /login or /sign-up were sent on with `router.push()` during render, which React rejects ("Cannot update a component (Router) while rendering LoginPage"). The redirect now runs after render and uses `replace`, so Back doesn't return to the login page.
- **Checked against the code:** Next.js 16.4.6, security headers, /privacy, /terms, the 404 page, /admin, the course-booking spam guard and the Pangarchula/Kuari altitude text are all done. `npm run test:e2e`: 6/6 pass.
- **Still open (Dev):** a payment that arrives after the 15-minute seat hold can still overbook a full batch; phones still download 1600 px photos.

### 24 Nov 2026: Pangarchula triple and double sharing prices — `main`
- **Visitors:** Pangarchula Peak now has the same occupancy + pickup picker as Kuari Pass. Joshimath pickup: **triple sharing Rs.8,999, double sharing Rs.9,500** (owner's prices). The trek now shows "From Rs.8,999".
- **Rishikesh/Haridwar/Dehradun pickup:** double Rs.11,000 (the old rate), triple Rs.10,499, following the Kuari rule (triple Rs.501 less). Awaiting the owner's confirmation; see TODO.
- **Backend:** `npm run catalog` regenerated `api/_lib/catalog.js`, so online orders charge the new package prices. The old labels ("From Joshimath", "From Rishikesh…") are no longer accepted for new bookings; existing bookings keep their stored price. Pricing tests updated (29 pass).

### 24 Nov 2026: desktop: booking sidebar and nav menus scroll — `main`
- **Trek page sidebar (desktop):** with the occupancy/pickup picker the Trek Cost card plus the elevation chart is about 1,950 px tall, more than twice a laptop screen. Because it sticks to the top while you scroll, its lower half (inclusions, next departure, call us, View All Dates & Register) stayed out of view. It now fits the screen height and scrolls on its own (thin scrollbar); the page carries on scrolling once it reaches the end.
- **Nav menus (desktop):** the Treks mega menu and the small dropdowns are capped at the screen height and scroll inside if a window is too short for them, instead of being cut off.

### 24 Nov 2026: Trek Cost card follows the chosen package — `main`
- **Price on the card:** on treks with an occupancy + pickup picker (Kuari Pass), the big price, the route line and the currency note now change with the choice (Rs.6,999 Joshimath triple → Rs.7,500 double → Rs.9,000 Rishikesh double). Before, they always showed the base "From Rs.6,999, Joshimath to Joshimath".
- **One choice, everywhere:** the picker, the card and the reservation form now share the same package. Changing the package in the form moves the picker and the price too. On room-sharing treks (Tungnath) the card price follows the form's package.
- **Book this option:** now a solid button. After the jump to "Make Reservation" the cursor lands in the name field, so it is clear the click worked.

### 24 Nov 2026: copy pass against the no-AI-slop rules — `main`
Scanned every page, component and data file for the banned words, empty phrases and patterns. The site was already close (the 13 Nov rewrite held). Fixed:
- **"How it works" (home):** "real elevation profile, not a marketing photo" and "not a rotating roster of contractors" were "X, not Y" contrasts; now plain statements. The intro "We handle the logistics so you can focus on the climb" now says what is handled (permits and the gear checklist).
- **Skills Academy:** "For first-timers and experienced people alike… Learn at your pace, earn your level." now says how the levels work.
- **Trek Packing List tab:** dropped "Pack for safety, not comfort extras" and the bold "essential-over-extras approach".
- **Default share-image alt text:** em dash replaced with a colon.
- **Printed itinerary:** the "Not included" list again strips "(see the Packing List tab)", which only makes sense on screen (its pattern still expected the old wording).
- **Kept on purpose:** "Two seasons" headline, "Pick a door", "avalanche beacon" (real kit), and factual "not" lines (payments go to Razorpay, not to us; the ski certificate is not a government one).

### 24 Nov 2026: fix duplicate-key error on trek package cards — `main`
- **Fix:** the "Package options" cards on trek pages were keyed by their display name, which can repeat (same pickup town, different room sharing). That gave a React "two children with the same key" error on Kuari Pass. They are now keyed by the package label, which is unique (`TrekDetailClient.tsx`).

### 24 Nov 2026: meal count fix, plainer site copy — `main`
- **Meals:** "What's Included" counted the last day's breakfast, which the itinerary no longer shows (owner, 18 Nov). The count now skips the last day, so Kuari Pass shows 10 meals instead of 11 (the same −1 on every trek). The Chopta–Tungnath tour still counts its last-day breakfast, because the tour itinerary still lists it.
- **Copy (no-AI-slop pass):**
  - **FAQ:** plain questions replace the puffed-up ones ("What makes Kedarkantha … premier …", "diverse alpine crossing", "famous for"). "One of the best" and "Photographers love it" are cut. Unprovable lines are cut too: "designed by nutritionists", "meets professional catering guidelines", "strict safety protocols". Water, toilet, parking and period-care answers are shorter and direct.
  - **Headings:** "Ready to Start Your Adventure?", "Ready to Hit the Slopes?", "What Adventure Calls You?" and "Why Choose …?" are now "Plan Your Trip With Us", "Book a Ski or Snowboard Course", "Pick an Activity" and "Why Book With Us". The ski course call to action no longer says "7-day", since some courses are 14 days.
  - **Small fixes:**
    - Camping cards list real places in place of "village experiences" and "exploration".
    - Auli tour copy drops "Escape to the Himalayas" and "make memories".
    - Em dashes are gone from visible copy (policy, T&C, checkout, dashboard, payment note), and course dates read "Dec 2026 to Mar 2027".
  - **Second pass (trek, course, story and page text):**
    - Course descriptions drop "inspired by international snow school standards", "certificate recognised across India's snow sports community", "mirrors international instructor certification standards" and "flagship".
    - The Auli story is now "Skiing in Auli", without "India's Best-Kept Secret" and "rival the world's top ski destinations".
    - The site-wide search description loses "Mountain days you will remember".
    - Niti Pass no longer repeats Mana Pass's "raw Himalayan wilderness".
    - Auli tour days are plain steps ("Dinner at the stay").

### 24 Nov 2026: Kuari Pass priced by room occupancy (Triple / Double) — `main`
- **Visitors:** the Kuari Pass price card has an occupancy toggle (Triple / Double) and a pickup choice (Joshimath, or Rishikesh, Haridwar or Dehradun), modelled on Justwravel's pricing box, and a "Book this option" button that fills the reservation form. The "From" price is now **Rs.6,999**.
- **Prices (per person):** Joshimath: Triple 6,999, Double 7,500. Rishikesh/Haridwar/Dehradun: Triple 8,499, Double 9,000. The double rates are the old package rates; triple is Rs.501 less, the same difference as at Joshimath.
- **Backend:** package labels are now `Joshimath · Triple sharing` and the like (`packages[].sharing` in `src/data/treks.ts`), and `api/_lib/catalog.js` is regenerated. An unpaid Kuari Pass booking saved with an old label (`From Joshimath`) can no longer be paid online; book it again or settle it on WhatsApp. No SQL change.

### 24 Nov 2026: "Enquire" tab on phones, and on tours — `main`
- **Phones:** the "Enquire" side tab on trek and course pages (and the /treks and /courses lists) now shows on phones too, by request. Before, it appeared only on tablets and up.
- **Tours:** every tour page and the /tours list now have the same tab. It opens the enquiry popup with the tour named and its photos, and the message goes to WhatsApp like the others.

### 20 Nov 2026: new logo, direct UPI, phone photo fix, security update, spam guard, 404/admin/privacy/terms, trek facts — `main` (logo and 800 px photos shipped 20 Nov; UPI, fonts, security, spam guard and the new pages still uncommitted)
- **Logo:** the owner's new logo, snow white on black, is the header badge and every favicon. Tab-size icons (16–48 px) use the logo's central peak, because the wordmark can't be read that small. Rebuild with `node scripts/make-favicons.mjs` (source: `scripts/assets/logo-source.png`).
- **Direct UPI:** checkout has a "Pay directly by UPI" box next to Razorpay: Google Pay, PhonePe and other-app buttons with the amount filled in, a QR code, and "Send payment screenshot on WhatsApp". It pays the owner's Google Pay ID `kuldeeprawat18081984-1@oksbi` (`src/data/upi.ts`). These payments don't reach the website, so the owner marks the booking paid by hand.
- **Phone photos:** `prepare-photos.mjs` also writes 800 px copies (143 files), which `SmartImage`, `CardSlideshow` and `JourneyStory` use through `srcset`. The phone home page loads about 1.9 MB of images instead of 2.8 MB. **Hotfix:** `772650d` had shipped the `srcset` without the files, so phones got broken photos until this push.
- **Security:**
  - **Packages:** `next` 16.4.6; `npm audit` reports 0 vulnerabilities (was 21). sharp 0.35 and vitest 4 are major bumps, and all tests pass.
  - **Fonts:** the three fonts are self-hosted (`src/app/fonts/`).
  - **Headers:** security headers in `vercel.json` (nosniff, Referrer-Policy, Permissions-Policy, X-Frame-Options); no CSP yet.
- **Spam:** signed-out course bookings allow at most 3 per email per hour (`api/_lib/spamGuard.js`), plus a hidden honeypot field. The overbooking window was already closed by Razorpay's checkout timeout; there's a `shortcut:` note on late UPI-collect payments.
- **New pages:** a branded 404, `/admin` going to the bookings list, and `/privacy` and `/terms` (in the sitemap, linked from the footer).
- **Trek facts:**
  - **Pangarchula** summit ~15,090 ft (4,600 m).
  - **Kuari Pass Day 2** gain stated from Joshimath.
  - **Altitude charts:** Kalindi Khal, Gupt Khal, Nanda Devi BC and Bhrigu Lake charts rebuilt to one point per day.
- **Phones:** the ENQUIRE edge tab is hidden on phones, and /tours has a "Who the tours suit" strip.
- **Policy page on phones:** the big refund percentages are smaller, and ski courses show their own ladder (`COURSE_REFUND_TIERS`). Emails, checkout and the payment choice pick trek or course wording by booking type.

### 20 Nov 2026: treks and tours keep the original cancellation policy — `main`
- **For visitors:** owner's correction: the new terms (20+ days full refund, 10–19 days 50%, under 10 days a free date change, no-snow rule, certificate) apply **only to ski and snowboard courses**. Trek pages, tour pages, the trek T&C and Scholarships tabs, the FAQ, trek checkout and trek emails are back to the original ladder (90% / 70% / 50% / 0% with Trek Vouchers, non-refundable advance, free date change 7+ days before). Trek pages no longer show a cancellation policy link — only course pages do. /cancellation-policy is trek-only now; the course terms live on the course pages: a **T&C tab** with the full course terms (payment, refund ladder, no-snow rule, certificate), a cancellation summary in the booking card and the "Before you book" box under the itinerary. The backcountry photo on /activities is a proper photo strip instead of a tiny thumbnail.

### 20 Nov 2026: new payment, cancellation and ski-course terms, **Backend** (emails only) — `main`, `772650d` (superseded for treks by the entry above)
- **For visitors:** the cancellation ladder is now **20+ days before: full refund · 10–19 days: 50% · less than 10 days: no refund, but one free date change in the same season**. It shows on /cancellation-policy, the trek T&C tab, tour pages, checkout, the payment choice, the FAQ and the trek sidebar. /cancellation-policy has new **Payment** and **Ski & snowboard courses** sections (December batches confirmed 1 week before once there's snow, pay only after that; no-snow rule: free date change or full refund paid immediately; private ski school certificate, no A/B grades, Personal Ski Report on Day 13). Every trek and course itinerary ends with a **"Before you book"** box with these terms. The ski itineraries say the certificate is a private ski school certificate, and Day 13 of the 14-day course names the Personal Ski Report (skill ratings, video analysis, instructor's remarks). "Recognized Certification" on /courses became "Course Certificate". The footer and policy page say the company is registered with the Uttarakhand Tourism Development Board.
- **For the business:** removed because they contradict the new ladder: "the advance is non-refundable", the Trek Voucher refund tiers, "no refund if only the advance was paid", the 3% refund processing charge, the "5% GST is non-refundable" line and the old "free date change 7+ days before". Vouchers remain only for when *we* cancel a trek. Wording lives in `src/data/cancellationPolicy.ts`.
- **Backend:** `api/_lib/notify.js` booking and advance-receipt emails no longer call the advance non-refundable; they state the new ladder. Payment logic is unchanged (it already charged 30% and set the balance 15 days before). Tests: 94 pass.

### 20 Nov 2026: foreign nationals pay 3×, **Backend** — `main`, live
- **For visitors:** visitors from outside India see the foreign-national price list: every listed price ×3, with a note ("Price for foreign nationals, which covers their permits and local arrangements") and a link to the Indian prices. Each trek, course and tour booking or enquiry form has a **Nationality** field (Indian / Foreign national), pre-set from the visitor's location. The footer has a price-list switch next to the currency picker. Example: Kuari Pass Rs.7,500 (Indian), Rs.22,500 (foreign).
- **For the business (owner's decision, 20 Nov):** applies to treks, tours and courses. The booking is charged by the nationality chosen on the form, not by location, so an Indian living abroad can still book at the Indian price. Admin booking lists and emails show "Foreign national" next to the option.
- **Backend:**
  - `api/_lib/pricing.js` has `FOREIGN_MULTIPLIER = 3`; `trekAmount()` and `courseAmount()` take a nationality.
  - `api/bookings.js` stores the nationality and locks the ×3 amount. The browser still never sends a price.
  - New `supabase-nationality.sql` adds a `nationality` column (indian/foreign, default indian) to trek and course bookings. It was tested on PGlite with all 9 files, run twice. Applied to Supabase on 20 Nov with the owner's OK, before the push. Both columns and checks are in place, and the 3 existing trek bookings are `indian`.
  - New pricing tests (94 pass).
- **Testing locally:** add `?country=US` to any URL to see the site as a visitor from the US, since `/api/geo` doesn't run under `npm run dev`.

### 20 Nov 2026: our own photos on Destinations, Activities and the footer — `main`
- **For visitors:** no more stock photos of other mountain ranges (one was a Matterhorn-like peak, another a Rockies-style lake).
  - **Destinations:** the header and 7 of the 8 region cards use our own trek photos (Panpatia Col, Pangarchula, Dronagiri, Nandi Kund, Kedarkantha, Hampta).
  - **Kumaon:** we have no Kumaon photos, so it uses a credited Wikimedia Commons photo of Panchachuli from Munsiyari (Abhijit Kar Gupta, CC BY 2.0).
  - **Activities:** the header (Satopanth peak), Trekking (Dronagiri) and Backcountry use our photos. Paragliding uses a credited Commons photo of Bir Billing (Tanvi.sharmaaa, CC BY 4.0).
  - **Mana, Niti and Rimkhim:** these restricted-area cards show our no-photo panel with each route's altitude line until we have our own shots.
  - **Footer:** the "Instagram" grid now shows six of our own photos as 300 px thumbnails (96 KB in all, in `public/thumbs/`).
- **Code:** destinations and activities take an optional `credit`, shown with the shared `Credit` line from `TourAttractions.tsx`.

### 20 Nov 2026: Skills Academy back on the home page; refund line on trek pages — `main`
- **Home page:** the Skills Academy (Beginner / Intermediate / Advanced tracks for Alpine Skiing, Snowboarding and Rock Climbing) now shows right after the Auli snow school section, by request. It is one shared component (`src/components/SkillsAcademy.tsx`), also used on /activities. Ski and snowboard prices now come from `src/data/courses.ts` instead of being typed in, and "View Course" opens the course page itself.
- **Trek pages (traffic plan D6):** the booking card's "Free Trek Date Change" line now says what the policy says: free date change up to 7 days before departure, and "cancel 25+ days before a fully paid trek: 90% cash refund", with a link to the cancellation policy. ("Fully paid" because the advance alone is non-refundable.)

### 20 Nov 2026: getting found: home h1, related treks, more share cards — `main`
- **Google, home page:** the h1 now starts with the words people search for, "Himalayan treks from Joshimath · Auli ski school", as a small line above "One range. Two seasons." (visible, not hidden text).
- **Google and visitors, trek pages:** a "More treks like this" row (3 treks: same pickup town, then region, grade and length) under every trek page. It is server-rendered, so every trek page now links to others in the static HTML, which helps Google find and rank them and keeps visitors on the site (`src/components/RelatedTreks.tsx`).
- **Link previews:** Panpatia Col now has its own 1200×630 card (from its gallery), and the Chopta tour uses the Tungnath shrine photo instead of the generic site image. `prepare-photos.mjs` now falls back to a trek's first gallery photo when its cover is a stock photo.
- **Already done:** the trek breadcrumb already said "Treks".

### 20 Nov 2026: Kuari Pass Day 3 weather note — `main`
- **Itinerary:** Day 3 (Khulara → Tali via Kuari Pass) now shows a callout: if weather or a landslide makes the pass unsafe, the group turns back and spends the night at Khulara instead of going on to Tali; the trek leader decides on the day.
- **Itinerary:** Pangarchula Day 4 (Khulara → Tali Lake) gets a similar callout: if snow or a landslide closes the trail to Tali, the group heads down to Karchi instead.

### 19 Nov 2026: home page "Walk the Kuari Pass" story: shorter scroll, richer on phones — `main`
- **Shorter:** each chapter is three-quarters of a screen instead of a full one, and the closing "Your turn to walk it" block is shorter. The section is about 4.7 screens of scrolling instead of 6.1.
- **Phones:**
  - **Progress bar:** a story-style bar under the menu, one segment per chapter, filling as you walk the trail, with the current day and place under it.
  - **Chapter card:** each chapter sits on a frosted trail-journal card with the day as a big outlined numeral ("02").
  - **Altitude strip:** a slim strip (live altitude, today's climb, the route line with the walker dot) replaces the large card, and sits above the WhatsApp button.
- **Desktop:** unchanged apart from the shorter scroll.

### 19 Nov 2026: photo slideshow behind the tour heroes; one dropdown style site-wide — uncommitted
- **Visitors:** the top of `/tours/auli-winter-escape` and `/tours/chopta-tungnath` is now a full-width slideshow of the tour's photos (cover first, then the gallery), the same `WallpaperCarousel` as the course pages. It pauses on hover, has a pause button, and doesn't animate for reduced-motion visitors. A dark shade (heavier on the left, behind the text) plus a text shadow keep the white heading, prices and copy readable on bright snow and dark forest alike. Owner request.
- **Visitors:** every dropdown on the site (tour enquiry, trek filters, contact, destinations, booking forms, admin, currency) now opens the same styled list in Chrome and Edge: rounded white panel, green hover, solid green with a tick for the chosen option; navy in dark areas. Safari and Firefox keep their native list. Done once in `globals.css` (`appearance: base-select`), so new dropdowns get it automatically. Owner request.
- Files: `src/components/TourPage.tsx`, `src/app/globals.css`.

### 19 Nov 2026: Auli Winter Escape uses the owner's new Auli photos — committed c34860f
- **Visitors:** `/tours/auli-winter-escape` no longer borrows the skiing-course photos. New cover: Auli under fresh snow with the Garhwal peaks (IMG_4294). The gallery is now the owner's Auli folder (10 photos). New photos on "Ski slopes and chairlift", "Nanda Devi and the Garhwal peaks" and "Auli Artificial Lake" (the frozen lake at sunset). The link-preview image (`public/og/tour-auli-winter-escape.jpg`) is rebuilt from the new cover. Owner request.
- From `assets/auli winter escape photo/`: 5 HEIC photos were converted to JPEG with Windows imaging (sharp can't read them), then run through `prepare-photos.mjs`. Skipped: IMG_5917, IMG_7216 and IMG_5921 (already used for Gorson Bugyal, the National Park and Chattrakund), IMG_6361 (near-copy of IMG_6352), and the two videos (IMG_0680.MOV, IMG_4626.MP4, 82 MB).

### 19 Nov 2026: free-licence photos for Joshimath, Deoria Tal and Devprayag — committed e109ee4
- **Visitors:** the Joshimath (Auli tour), Deoria Tal and Devprayag sangam (Chopta tour) rows now have photos, from Wikimedia Commons under CC BY-SA 4.0. Each shows "Photo: <author>, CC BY-SA 4.0, via Wikimedia Commons", linked to its source page, under the description and in the full-size view, as the licence requires. Owner request.
- These photos are not ours, so they carry no © mark and live in `public/commons/`, outside `public/assets/`, where the photo script would watermark them. Resized to 1600 px, metadata removed.
- Chattrakund now has the owner's own photo (frozen lake in winter), with the usual © mark.
- Files: `src/components/TourAttractions.tsx` (new `credit` field), `src/data/auliEscape.ts`, `src/app/tours/chopta-tungnath/page.tsx`, `public/commons/`.

### 19 Nov 2026: owner's photos on the tour pages; attraction photos open full size — committed 88ef9db
- **Visitors:** `/tours/chopta-tungnath` now has the owner's 8 Chopta photos (Tungnath Temple, the Chandrashila summit shrine and steps, Akash Kund, the Chopta sign) in its photo gallery, and the summit steps are the page's cover. "Tungnath Temple" and "Chandrashila summit" rows show their photos.
- **Visitors:** on `/tours/auli-winter-escape`, the Auli Artificial Lake, Gorson Bugyal and Nanda Devi National Park rows show the owner's photos (also added to the gallery). Chattrakund and Joshimath still show the "no photo yet" mark.
- **Visitors:** tapping an attraction's photo now opens it full size (Escape or ✕ closes it); tapping the name still opens the description.
- Photos went through `scripts/prepare-photos.mjs` (1600 px max, watermark, no metadata); originals are in `/media-originals/assets/tours/`. `IMG_6412.HEIC` was skipped: HEIC can't be processed, so it needs exporting as JPEG.
- Files: `src/components/TourAttractions.tsx`, `src/data/auliEscape.ts`, `src/app/tours/chopta-tungnath/page.tsx`, `public/assets/tours/{auli,tungnath}/`.

### 19 Nov 2026: 14-day skiing course price raised to ₹30,000 / ₹60,000 — uncommitted
- **Visitors / business:** `/courses/skiing-intensive-2week` (Premium): ₹30,000 without stay (was ₹23,500), ₹60,000 with stay and meals (was ₹45,500). Owner request.
- **Backend:** `npm run catalog` re-run, so `api/_lib/courseCatalog.js` charges the new prices (30% advance = ₹9,000 / ₹18,000).

### 19 Nov 2026: 7-day skiing course price raised to ₹23,000 / ₹45,000 — uncommitted
- **Visitors / business:** `/courses/skiing-course` (Premium): ₹23,000 without stay (was ₹15,000), ₹45,000 with stay and meals (was ₹30,000). The Activities page now says "From ₹23,000". Owner request.
- **Backend:** `npm run catalog` re-run, so `api/_lib/courseCatalog.js` charges the new prices (30% advance = ₹6,900 / ₹13,500).

### 19 Nov 2026: 14-day skiing course is Premium only; price panel follows the picked package — uncommitted
- **Visitors / business:** the 14-day course (`/courses/skiing-intensive-2week`) no longer offers Basic (₹18,500 / ₹38,000). It is Premium only: ₹23,500 without stay, ₹45,500 with stay. Course copy no longer mentions a Basic programme; the Premium itinerary's days 1–4 describe the full day instead of "the Basic curriculum plus…". Owner request.
- **Visitors:** on every course page, the price panel on the right (and the phone bottom bar) now shows the package you picked ("Your package: Premium, with stay — ₹45,500") instead of a fixed "From" price. The prices in its small table can be clicked to pick a package too.
- **Fixes:** with-stay cards said "7 nights Auli stay" on the 14-day course; they now read the nights from the course's own Accommodation line (13 nights). "Two itineraries…" now matches the number of packages.
- **Backend:** `npm run catalog` re-run; `api/_lib/courseCatalog.js` no longer has the 14-day Basic tier, so it can't be booked or charged.
- Files: `src/data/courses.ts`, `src/app/courses/[course]/CourseDetailClient.tsx`, `api/_lib/courseCatalog.js`.

### 18 Nov 2026: no meals line on a trek's last itinerary day — uncommitted
- **Visitors:** on every trek page, the itinerary's last day (the drive back) no longer shows "Meals: Breakfast" (or "Breakfast & Lunch"). The printable itinerary matches. Owner request.
- The meals stay in `treks.ts`, so the meal count in "What's included" is unchanged. Files: `src/app/treks/[id]/TrekDetailClient.tsx`, `printItinerary.ts`.

### 18 Nov 2026: tour attractions in the "Choose Your Mountain" style, last on the page — uncommitted
- **For visitors (owner request):**
  - On `/tours/auli-winter-escape`, "Auli top attractions" is now the last section on the page.
  - It uses the home page's "Choose Your Mountain" row style: a large serif name that turns green on hover, a "•" tag line and a rounded thumbnail on the right. Tapping a row opens its description.
  - 7 places: the earlier 6, plus Nanda Devi National Park, from the owner's reference list. Trishul and Kwani Bugyal were added and then removed at the owner's request (18 Nov); Chenab Lake is left out until we can confirm its facts.
  - Two rows use our own photos; the rest show the "no photo yet" mark.
  - The Chopta–Tungnath tour uses the same rows.
- **Code:** `TourAttractions.tsx` was rewritten. Each attraction now has a `points` tag line, and `TourPage` takes an optional `attractionsTitle`. Closed descriptions are `hidden`, not removed, so the text stays in the static HTML. tsc and lint clean; 92/92 tests.

### 18 Nov 2026: full test pass by 6 agents; fixes; skiing Premium only; tour attraction cards — uncommitted
Combined report: [`adventure-travel/docs/ux-qa/2026-11-18-test-report.md`](adventure-travel/docs/ux-qa/2026-11-18-test-report.md).

**For visitors:**
- **7-day skiing course (owner):** the Basic package (₹10,000 / ₹20,000) is gone. The course is Premium only: ₹15,000, or ₹30,000 with stay. The price catalog is regenerated, and Activities says "From ₹15,000".
- **Tour pages:** "Top attractions" is now a photo, the name, a 3-line excerpt and "Read more" (`TourAttractions.tsx`).
  - Auli has 6 places, two with our own photos.
  - The others show the "no photo yet" panel; nothing is copied from other sites.
- **Easier to read:**
  - the main buttons, form borders and placeholders now pass the contrast standard;
  - the difficulty badge uses darker shades;
  - the login fields are brighter.
- **Keyboard:** a "Skip to main content" link; the FAQ search box is labelled.
- **Phones:**
  - the course "Book Now" button is no longer cut off at 320 px;
  - the fixed booking bar no longer covers the footer.
- **Footer:** each phone number has its own link; "About Us" lands on "Why trek with us".
- **Breadcrumb** "Adventures" → "Treks".
- **FAQ trek facts match `treks.ts`:** Brahmatal, Hampta, Bhrigu, Valley of Flowers and Kedarkantha.
- **Removed:**
  - "Trek of the Year";
  - "within 24 hours" promises (now Mon–Sat hours);
  - the hard-coded "18 treks".

**Backend:**
- `orderAmount()` refuses payment once a trip has started (409).
- `isValidIsoDate()` no longer throws on dates like 2026-13-01 (was a 502).
- `bookings.js` rejects dates with trailing characters.
- New `paymentRules` vs `pricing.js` parity tests.
- tsc and lint clean; **92/92 tests**.

**Found, still open:** see the report and TODO. The main ones:
- the seat-hold overbooking;
- photo sizes on phones;
- the `next` / `nodemailer` upgrades;
- 9 owner questions.

### 16 Nov 2026: production build check; login library loads after the page — uncommitted
- **Build:** `next build` of the current code (in a copy, so the dev server kept running) passes: 54 static pages, no warnings.
- **Checked on the built site:**
  - every exported page has a title, a description, a canonical link and one `<h1>`;
  - no broken internal links;
  - 19 pages load in a real browser at 1366 px and 375 px with no script errors and no sideways scroll;
  - layout shift (CLS) is 0 everywhere;
  - on a throttled phone, the largest element appears in 1.3 s (home) to 3.1 s (trek page).
- **Fixed, for visitors:** pages load less JavaScript up front. The Supabase login library (about 64 KB compressed) was in every page's startup code because `AuthContext` and `Navbar` imported it directly. It now loads just after the page appears.
  - Home: 452 KB → 385 KB compressed JS.
  - Treks list and FAQ: about 315 KB.
  - Trek pages still load it up front: they need it straight away for live seat availability.
  - Log in and the account menu work as before; `loading` stays true until the library answers.
- **Found, not fixed yet:**
  - Phones download desktop-size photos: up to 437 KB, 1600 px wide, on a 375 px screen. That is 2.9 MB of images at the start of the home page and 1.2 MB on `/treks`.
  - Lazy loading itself is fine (63 of 74 home images wait for scroll).
  - Fix planned in TODO: 800 px copies plus `srcset`.
- **Not run:** Lighthouse. Downloading it was blocked by the session's permission rules, so these numbers come from the browser directly.

### 16 Nov 2026: code cleanup found with the code graph — uncommitted
- **How:** rebuilt `graphify-out/` from the current `src/`: it was 13 commits stale, and now has 887 nodes, 3,398 edges and no import cycles. From it we listed code nothing calls and helpers written more than once, then checked each with a text search before changing anything.
- **Removed (unused anywhere):**
  - `components/Logo.tsx` (its unused `textColor` was the site's only lint warning, so lint is now clean);
  - `components/ScrollProgressRing.tsx`;
  - `hooks/useReveal.ts` and the `reveal-*` CSS it alone used (57 lines of `globals.css`);
  - `slugify()` in both `treks.ts` and `courses.ts`.
- **De-duplicated:**
  - one `formatRupees()` in `lib/utils.ts` replaces three identical "₹" helpers in the trek, course and courses-list pages (output checked identical);
  - `isVideo()` is now shared from `trekGalleries.ts` with the trek page.

  Tour pages and the printable itinerary keep their "Rs." format on purpose: it matches the `Price` component.
- **No change for visitors.** tsc clean, eslint 0 warnings, 86/86 tests pass. `CLAUDE.md` updated: no `slugify` or `useReveal`, and how to rebuild the graph.

### 16 Nov 2026: UX & QA list, part 1 — uncommitted
Checked all 106 items from the owner's two lists against the code; tracker in [`adventure-travel/docs/ux-qa/2026-11-16-tracker.md`](adventure-travel/docs/ux-qa/2026-11-16-tracker.md). About 45 were already built (sticky booking bar, FAQ search and categories, login in the navbar, seat locking, exactly-once payments, …).

**For visitors:**
- **One set of office hours, Mon–Sat 9 AM–7 PM.** The contact page, two FAQ answers and the activities page used to disagree.
- **Removed unproven claims.**
  - Numbers: "15+ years", "5000+ happy trekkers", "thousands of solo women", "24/7 support".
  - Safety (owner chose "soften"): NIM/ABVIMAS and WFR-certified guides, oxygen cylinders and satellite links on every trek, a 24/7 command centre, certified women leaders.
  - This covers the FAQ, the trek safety pop-up and the FAQ structured data. "Since 2010" stays.
- **The FAQ now describes the real booking flow:**
  - an account, then a booking email;
  - a 30% advance or the full amount;
  - a payment receipt.

  It no longer promises an invoice, a 2-hour "welcome dossier", gear booking or a single-tent upgrade "during booking".
- **The policy rules now match everywhere:**
  - refunds take 7–14 working days, and the 3% charge, GST and advance aren't refunded;
  - a date change is free if asked 7+ days before (owner);
  - seats are confirmed on payment;
  - the terms no longer ask for a UTR screenshot.
- **Checkout** shows a 4-line refund and date-change summary next to the pay button.
- **Dashboard:** paid bookings show a "During your trip" card with both emergency numbers.
- **`/treks`:**
  - "When are you travelling?" month filter (also `/treks?month=1`–`12`);
  - "Altitude: High to Low" sort;
  - removable chips for the active filters.
- **Contact:** a "Get directions" map link under both offices.

**Checked:**
- tsc and lint clean, and 86/86 tests pass;
- the local link crawl found 41 pages and 0 broken links;
- screenshots of `/treks?month=1` (4 of 21 treks) and `/contact` on a phone.

**Open:**
- The owner chose a 3% card surcharge. It's not built yet (P1, needs a payment-backend change).
- Several items wait on owner content: reviews, videos, GA4, gear prices, and whether the support@ mailbox exists.

### 13 Nov 2026: Tours SEO and link previews — uncommitted
Checked `/tours`, `/tours/auli-winter-escape` and `/tours/chopta-tungnath` in a headless browser (titles, descriptions, canonical, Open Graph/Twitter tags, JSON-LD, headings, alt text).
- **Link previews:**
  - Auli shared a 1600 px photo with no size declared, so WhatsApp and Facebook cropped it unpredictably. It now has a proper 1200×630 card (`public/og/tour-auli-winter-escape.jpg`, 189 KB). `/tours` uses the same card instead of the generic site image.
  - Chopta picks up the Tungnath trek's share image automatically once that trek has a photo of our own; until then it uses the site image.
- **Google:**
  - `/tours` title is now "Uttarakhand Tours: Auli & Chopta Getaways", and its description names the tours.
  - The Chopta description adds the price basis (Delhi to Delhi, with stay and transfers).
  - Tour hero photos load first (`fetchPriority="high"`), which helps page speed.
- **Fix:** the Chopta "Not included" list pointed to a "Packing List tab" that only exists on trek pages; it now points to "What to carry".
- **Chopta tour vs Tungnath trek:** the tour page repeated the trek page's description and itinerary word for word, so the two competed for the same searches. The tour now has its own intro (also on the `/tours` card) and a short bullet-point itinerary like the Auli tour. Prices, meals, stays and notes still come from the trek data. Only short inclusion and policy lines are still shared (5 of 24 long sentences, down from nearly all). The Day 0 note no longer mentions the trek page's "Dates tab".
- **Tooling:** `node scripts/prepare-photos.mjs --og` rebuilds only the share images; tour share images are included (`tour-<slug>.jpg`).

### 13 Nov 2026: security scan (no code changes) — uncommitted
- **Live site:**
  - checked headers and HTTPS;
  - checked 18 sensitive paths (`.env`, `.git`, sources, SQL); none exposed;
  - Vercel's Security Checkpoint started challenging the scanner after about 10 requests.
- **Backend (read-only checks):**
  - with the public anon key, all 9 tables return nothing;
  - `rpc/apply_payment` is refused (`42501`).
  - Code review of the 8 API functions:
    - signature checks are sound;
    - prices come from the server;
    - the cron route needs `CRON_SECRET`.
- **Found:**
  - 8 vulnerable dependencies (1 critical, in `next`);
  - missing security headers (no CSP, nosniff, Referrer-Policy or anti-framing);
  - a stale comment in `next.config.ts`.

  Fixes are listed in TODO.md under "Security scan".
- **Not run:** Nuclei. Downloading its templates was blocked by the session's permission rules.

### 13 Nov 2026: tour pages get package options, an enquiry box, attractions, know before you go and policies — `main`
- **For visitors:** both tour pages follow the layout of big tour sites (our own wording, no copied text or prices):
  - **Package options:** selectable cards, each with "Show details" for what the price covers.
    - **Auli:** Standard (Rs.10,000) and Deluxe ("Price on request", a better hotel; details from the owner pending). The group offers apply to Standard.
    - **Chopta:** Quad, Triple and Double sharing.
  - **Enquiry box:** beside the page on desktop, staying in view while scrolling, and after the content on phones. It asks for name, phone, travel date, travellers, package and message, and "Send enquiry on WhatsApp" opens WhatsApp with everything filled in. Nothing is stored. Picking a package card also selects it here.
  - **Top attractions:** Auli lake, Gorson Bugyal, the ski slopes and chairlift, Nanda Devi views; Tungnath Temple, Chandrashila, Deoria Tal, Devprayag.
  - **Know before you go:** now includes a "What to carry" list.
  - **Policies:** the refund ladder and payment notes from our cancellation policy, with a link to the full page.
  - **No crossed-out "was" prices**, because we have no real old prices.
- **Code:** new `src/components/TourBooking.tsx` (package cards and the enquiry box, sharing the chosen package). `TourPage` lays out the new sections. The refund terms moved to `src/data/cancellationPolicy.ts`, shared with /cancellation-policy, so the two can't drift. Structured data lists one Offer per priced package.

### 13 Nov 2026: photo gallery on tour pages; tour photo folders — `main`
- **For visitors:** every tour page has a **Photo gallery** section after the itinerary: a photo grid that opens a full-screen viewer (arrows, swipe, Esc).
  - **Auli:** 8 of our own Auli photos (the slopes, the range, the ropeway, groups on the snow).
  - **Chopta & Tungnath:** says "Photos from this tour are coming soon" until photos are added.
- **For the business:** new photo folders `public/assets/tours/auli/` and `public/assets/tours/tungnath/`. Drop photos in, run `node scripts/prepare-photos.mjs` (web size, watermark, location data stripped), and push. The tour page, its gallery and its /tours card pick them up at build time, with no code change. New Auli photos go before the current 8; Tungnath photos also become the Chopta cover.
- **Code:** new `src/components/TourGallery.tsx` and `src/lib/tourPhotos.ts`, which reads the folders at build time.

### 13 Nov 2026: Kedarkantha photo turned upright — `main`
- **For visitors:** photo 7 of 10 in the Kedarkantha gallery (`IMG_4141`, trekkers on the ridge) showed sideways. It's now rebuilt upright from the original, with the watermark the right way round.
- **Tooling:** `scripts/prepare-photos.mjs` turns this photo in its `ROTATE` list and now skips `public/assets/hero/`. The home hero layers are hand-cut transparent images, and the script would otherwise watermark and re-encode them.

### 13 Nov 2026: Chopta & Tungnath tour; every tour page shares one layout — `main`
- **For visitors:** new tour page [/tours/chopta-tungnath](https://www.himalayanarcadventure.com/tours/chopta-tungnath), laid out exactly like the Auli one:
  - **Header:** prices from Rs.5,499 per person (quad sharing).
  - **Room sharing table:** cards on phones.
  - **Day-by-day itinerary:** with meals and notes.
  - **Inclusions, good to know, booking:** WhatsApp or phone, plus **Book online**, which opens the Tungnath trek page where online payment works.
  - **On /tours and in the menus:** listed next to the Auli Winter Escape. It has no photo yet, so it shows the no-photo panel with its altitude line.
- **Code:** new `src/components/TourPage.tsx` holds the shared tour layout; each tour page only adds its own price table. Chopta is built from the Tungnath trek data (`src/data/tours.ts`), so the trek and tour pages can't disagree. The Auli page now uses the same component, with no visible change.

### 13 Nov 2026: Auli tour photo shows the mountains — `main`
- **For visitors:** the Auli Winter Escape card on /tours, its page header and its link preview now show our own Auli photo (`assets/skiing/IMG_5017`): the snow slopes and chairlift with the Himalayan range behind. It replaces the close-up of a skier.

### 13 Nov 2026: new Tours section (Auli now, Chopta next) — `main`
- **For visitors:** a new [/tours](https://www.himalayanarcadventure.com/tours) page lists short road-and-stay tours as cards. **Tours** replaces the short-lived "Trips" item in the top menu; the phone menu lists each tour and "All tours".
- **Auli page moved:** the Auli Winter Escape now lives at `/tours/auli-winter-escape`, with a Home / Tours breadcrumb. The old `/auli-winter-escape` link, live for a few minutes, redirects there permanently (`vercel.json`).
- **Code:** tours are listed in `src/data/tours.ts`, which feeds the Tours page, both menus, the footer and the sitemap. Chopta is added there once the owner sends its details.

### 13 Nov 2026: "Trips" in the menu — `main`
- **For visitors:** a new **Trips** item, right after Treks, in the top menu and the phone menu. It opens the Auli Winter Escape, the only trip so far. When a second trip is added, it can become a dropdown or a /trips page.
- **Layout:** menu links have slightly less padding between 1024 and 1280 px wide, so the "Book a trek" button still fits next to six items.

### 13 Nov 2026: course tabs match the trek tabs — `main`
- **For visitors:** the tab bar on course pages (Overview, Dates, Itinerary…) now uses the same underline style as the trek pages, instead of a blue pill. It keeps the course pages' sky-blue accent.

### 13 Nov 2026: new page, Auli Winter Escape (3 days from Rishikesh) — `main`
- **For visitors:** new page [/auli-winter-escape](https://www.himalayanarcadventure.com/auli-winter-escape) with the owner's full brief:
  - **Price:** Rs.10,000 per person, or Rs.8,000 each for groups of 4+.
  - **Group offers table:** 4, 5, 6 and 10 people. Phones get one card per group size.
  - **The rest of the brief:** the 3-day itinerary with meals and overnights, inclusions and exclusions, transport and important notes.
  - **Booking:** a "Book on WhatsApp" button (message pre-filled) and both phone numbers plus the email.
  - **Links:** in the footer and the sitemap. Fully server-rendered, with TouristTrip and breadcrumb structured data.
- **Code:** the package lives in `src/data/auliEscape.ts`. The group totals and savings are calculated from who pays what, and a test checks them against the brief (Rs.30,000 / 36,000 / 40,000 / 64,000; 25 / 28 / 33.3 / 36%). It isn't in the order API: booking is by WhatsApp or phone for now.

### 13 Nov 2026: unverified claims removed; payment guard written, **Backend** — `main`, live
- **For visitors (owner's decisions):**
  - **Removed:** the home-page and course testimonials, "No-cost EMI" (Trek Cost card and the perks list) and "India's highest motorable pass" (Mana Pass). The footer's dead Facebook and YouTube links are gone too; Instagram stays.
  - **Kept:** "since 2010" (the owner confirmed it), and "Filling fast", which comes from real seat counts.
  - **Home page:** the section heading is now "Stories from the mountains".
- **Data:** deleted the unused trek `rating`/`reviewCount` values and the `testimonials` lists (`treks.ts`, `courses.ts`). The price catalog is unchanged.
- **Backend (applied to Supabase on 13 Nov, owner approved):** new `supabase-payment-guard.sql` replaces `apply_payment()`.
  - **The bug, reproduced locally:** a ₹10,000 booking could take ₹13,000 (advance plus full order), and a cancelled or refunded booking could be marked fully paid.
  - **The fix:** the booking is left alone, and the payment is recorded and marked "Needs refund: …" on /admin/payments. The browser tells the customer to contact us; the webhook still answers 200, so Razorpay doesn't retry. `api/_lib/payments.js` logs `needs_refund` results.
  - **Tested:** 11 checks on an in-memory Postgres (PGlite) loaded with all 8 SQL files. All pass with the fix; 7 fail without it.
  - **Setup:** the setup script now runs the new file last.
  - **Applied on 13 Nov:** run on the live Supabase project. A check afterwards confirmed the new function is in place and only the server can run it.

### 13 Nov 2026: code graph refreshed — `main`
- **Tooling only:** rebuilt `graphify-out/` from `adventure-travel/src` with `graphify update` (local, no LLM cost): 855 nodes, 3,204 edges, built from `4740226`. A graph query costs about 1,600 tokens against ~57,000 for reading the source (35× fewer).

### 13 Nov 2026: pickup packages on Kuari Pass and Pangarchula Peak, **Backend** — `main`
- **Prices:** Pangarchula Peak costs ₹9,500 from Joshimath and ₹11,000 from Rishikesh, Haridwar or Dehradun. Its pages work the same way as Kuari Pass, described below.
- **For visitors:** the Kuari Pass page offers two packages, like the listing on Thrillophilia: **From Joshimath** at ₹7,500 and **From Rishikesh, Haridwar or Dehradun** at ₹9,000 per person. They appear in the Trek Cost card ("From ₹7,500"), as two package cards under the itinerary (each with its own "Show package details": transfers and "getting there" name that package's pickup town), and as a **Package** dropdown in the reservation form. The printed itinerary and Google's structured data list both prices.
- **For the business:** the chosen package shows on the booking in the dashboard, admin, checkout, payment emails and the WhatsApp message.
- **Backend:** no database change. A trek now has an optional `packages` list in `src/data/treks.ts`; `npm run catalog` writes it into the same option→price map as room tiers, so `api/bookings.js` checks the label and charges that package's price, stored in the existing `room_sharing` column. The catalog script refuses a trek with both tiers and packages, a first price different from `price`, or a label over 40 characters. New pricing test (85 passing).

### 13 Nov 2026: course dates as a calendar, like the treks — `main`
- **For visitors:** a course's Dates tab is now the same calendar as the trek pages: month chips, a month grid, the picked dates and **Register for this date**, which fills the booking form's date. A course can start any day of its season (e.g. Dec 2026 – Mar 2027), at least 3 days ahead, and must finish by the season's last day.
- **Honesty fix:** the old list said "Live availability" and marked batches "Filling Fast" or "Sold Out" from a fixed repeating pattern, not from real bookings. Every open date now just says Available.
- **Code:** new `src/components/StartDatePicker.tsx` and `src/lib/courseSeason.ts` (+ tests, 84 passing). Removed the made-up batch generator from `CourseDetailClient.tsx`.

### 13 Nov 2026: hero slideshow fixes; altitude meter removed — `main`
- **Owner's asks:** HIMALAYA must show on every photo, slides change every 2 seconds, and the side altitude meter goes.
  - The word is never placed higher than just under the navbar (it hid under it on wide laptop screens), and phones get their own height per photo because they see only the photo's middle.
  - The Nandi Kund photo is out: a trekker stands across the word on every screen size. Four slides remain (Panpatia Col ×2, Kuari Pass, Dronagiri).
  - Slides change every 2 s with a 0.8 s fade and keep going on hover; only the pause button (or reduced motion) stops them. The next two photos load ahead.
  - On phones the photo caption no longer pushes the copy and buttons off the right edge.
  - `AltitudeRail.tsx` deleted.
- **Checked:** `tsc`, `eslint`; all four slides at 1920×860, 1440×900, 1366×768 and 390×844.

### 13 Nov 2026: hero becomes a slideshow of mountains with HIMALAYA behind each ridge — `main`
- **For visitors (asked by the owner):** the hero now rotates through 5 of our photos (Panpatia Col ×2, Kuari Pass, Nandi Kund, Dronagiri). In each, the giant HIMALAYA sits behind the ridge, and people, a cairn pole or peaks stand in front of it. The caption names the trek and links to it; dots pick a photo; a pause button stops it. Autoplay stops on hover or focus and never runs under reduced motion.
- **Removed:** the separate "Seen on our treks" photo carousel added on 12 Nov (the owner preferred the 3D hero slideshow). `HomeWallpaper.tsx` deleted.
- **Images:** `public/assets/hero/<name>-bg.webp` and `-fg.webp` (the cut-out foreground, made by a sky flood-fill from the top edge with the ridge smoothed). Most of our photos have hazy or cloudy skies that don't cut cleanly; these five do. The old `ascent-bg/fg.webp` are replaced by `panpatia-1-*`.

### 12 Nov 2026: coupon codes design (no code yet) — uncommitted
- **Business:** design for three kinds of discount code in [`specs/003-coupons/design.md`](specs/003-coupons/design.md):
  - **first-booking** (10% or 20%, once per person, also across re-created accounts and Gmail aliases);
  - **partner/campaign** codes, which track which site or influencer brought each booking;
  - **loyalty** codes, unique to one customer and usable once; a forwarded code doesn't work for anyone else.

  Every code has a rupee cap.
- **Backend (planned, not built):** new `supabase-coupons.sql` (`coupons`, `coupon_redemptions`, `redeem_coupon()`, `issue_loyalty_coupon()`, coupon columns on both booking tables); discount locked into the booking `amount` at creation in `api/bookings.js`, so payments are unchanged apart from one check in `create-order.js`; env flags `COUPONS_ENABLED` and `NEXT_PUBLIC_COUPONS_ENABLED`. No new API function (stays at 8).
- **Review:** checked with the Elephant–Goldfish review (5 reviewers; [`specs/003-coupons/review.md`](specs/003-coupons/review.md)). Both blockers and all major findings are resolved in draft v2.

### 12 Nov 2026: home page photo carousel; HIMALAYA no longer hides under the navbar — `main`
- **For visitors:** a full-screen "Seen on our treks" slideshow right after the hero: 9 of our own photos from 7 routes, each captioned with the trek and its top altitude and linked to the trek page (reuses `WallpaperCarousel`; new `HomeWallpaper.tsx`).
- **Fix:** on wide, short laptop screens (e.g. 1920×860) the giant HIMALAYA sat under the navbar. It is now anchored to the ridge line and capped by screen height, checked at 1920×860, 1366×768, 1440×900 and 390×844.

### 10 Nov 2026: GoDaddy hosting guide; side branches removed — `main` (`f30a75e`)
- **Business:** new [`adventure-travel/docs/deploy-godaddy.md`](adventure-travel/docs/deploy-godaddy.md): how to upload the built `out/` folder to GoDaddy cPanel, and why online booking and payment stop working there (the 8 `api/` functions need Node.js). Recommendation: stay on Vercel, and move to Vercel Pro when Razorpay goes live, because the free Hobby plan is for non-commercial use.
- **Repo:** work now happens on `main` only. Deleted `preview/trek-slideshows` (local and GitHub), `redesign/ascent` and `hotfix/favicon` (all already in `main`). `feat/3d-mountains` is kept as the local tag `archive/feat-3d-mountains`; its folder `C:/Users/yuvra/dev/adventure-travels-3d` still has a dev server running and has to be removed by hand.

### 7 Nov 2026: "The Ascent" home page redesign, part 1 — `main` (merged from `redesign/ascent`)
- **Asked by the owner:** make the site stand out (motionsites.ai as inspiration), keep all the information. Audit first: a fresh graphify graph of `src/` (854 nodes, in `graphify-out/`), the live home page on desktop and phone, and motionsites' travel designs.
- **For visitors:**
  - **New hero:** a giant HIMALAYA set *behind* the peaks of our own Panpatia Col photo (the mountains are cut out into a second layer, `public/assets/hero/ascent-fg.webp`), with "One range. Two seasons.", the same pitch and buttons on the snowfield. Replaces the split summer/winter slider, whose headline was cut in two by the divider on phones.
  - **Altitude meter:** scrolling the home page climbs from Joshimath (1,875 m) to our highest route (5,942 m). Each tick is a real trek's top altitude, and the readout names the last one you've passed. A side meter on screens 1440 px and wider, a hairline under the navbar on smaller ones.
  - **The Range** (new section): every trek drawn as a peak at its real top altitude, laid out like a massif, with region filters, a detail card and the full list. It replaces the shape "map" (three hexagons) and the numbers strip; their facts (region lists, counts, the four headline numbers) are all in it.
  - **Navbar:** the green button is now **Book a trek** (to /treks). Sign up stays on the login page and in the phone menu.
  - **Stories:** the three cards no longer show made-up authors (Priya Sharma, Rahul Verma, Meera Nair) or reading times for articles that don't exist. They now say "Himalayan Arc team" and use our own photos instead of Unsplash.
- **Code:** new `AscentHero.tsx`, `AltitudeRail.tsx`, `TheRange.tsx`. Removed `SeasonSplitHero.tsx`, `StatsStrip.tsx`, `HimalayanMap.tsx` (no longer used).
- **Checked:** `tsc`, `eslint` (0 errors), `npm test` (77 passed); home page at 1600, 1440 and 390 px with no sideways scroll. Not yet checked: `npm run test:e2e`, Lighthouse.

### 7 Nov 2026: Home hero headline back to "ONE RANGE. TWO SEASONS." — `preview/trek-slideshows`
- The owner asked to keep the old headline instead of "TREK UTTARAKHAND. SKI AULI." (changed in `e472dd7`). Only the two headline lines went back; the newer subtitle (days and "from" price from the trek data) and the "Browse treks" button stay.

### 7 Nov 2026: **Backend** Razorpay webhook registered (Test Mode) — no code change
- **Business:** Razorpay now tells the site directly when a payment succeeds or fails, so a booking is marked paid even if the customer closes the tab before the success screen.
- **Backend:** the owner added the webhook `https://www.himalayanarcadventure.com/api/razorpay-webhook` (events `payment.captured`, `order.paid`, `payment.failed`) in Razorpay Test Mode. Checked on the live site: an event signed with the local `RAZORPAY_WEBHOOK_SECRET` returns 200 (so Vercel has the same secret), a wrong signature returns 400. The test used an ignored event type, so no booking or payment changed.
- **Not yet checked:** whether Vercel has the new test API keys, and a full test-card payment on a real booking.

### 7 Nov 2026: clearer home page hero, lighter winter videos, honest newsletter — `main`
- **Hero:** headline "TREK UTTARAKHAND. SKI AULI." with a concrete pitch: "Guided 3–15 day treks from Rs.5,000, with permits, guide and meals included. Ski and snowboard courses at Auli in winter." The day range and the "from" price are worked out from the trek data, so they stay true. Buttons: "Browse treks" and "Auli ski courses".
- **Winter videos 6 → 3:** the hero keeps the three lightest clips (1.3–2.7 MB) and drops the 3.6, 4.5 and 6.9 MB ones, so phones download much less.
- **Newsletter (footer):** there is no mailing list yet, so Subscribe now opens the visitor's email app with a ready "add me to updates" message to himalayanarcadventure@gmail.com, and says exactly that. Before, a valid email showed a red "enter a valid email" error.
- **Checked:** `tsc`, `eslint`, `npm test` (77 passed); hero checked at 390 px.

### 7 Nov 2026: Kuari Pass scroll story fixes (Moss Island style) — `preview/trek-slideshows`
- **Context:** the owner asked for option A (one scroll story) and pointed at motionsites.ai's "Moss Island" (scroll fly-in, data tags pinned into the scene, a frosted data card, a numbered index). `JourneyStory` uses those ideas with our own photos and trek data. Note: `0c64520` (another session) put an earlier version of the story **live on `main`**.
- **Fixes on top of the live version:** the altitude counter now shows each day's exact altitude (it ran half a chapter ahead, e.g. 2,468 m on Day 1); the descent day says "down to 1,875 m" instead of "Elev 1,875 m" over a high meadow photo; the summit tag no longer overlaps the day index; on phones the altitude card sits above the WhatsApp button; the booking ending fades the floating panels out.
- **Also:** the home `<main>` uses `overflow-x-clip` instead of `overflow-x-hidden` (hidden broke the pinned photo layer).
- **Hero:** restored twice to the original "ONE RANGE. TWO SEASONS." at the owner's request; another session had changed it to "TREK UTTARAKHAND. SKI AULI." (the backup diff is in Claude's scratchpad).
- **Checked:** `tsc`, `eslint`, impeccable detector (no findings); screenshots at 400 px and 1440 px at Day 1, the summit and the ending; no page errors.

### 7 Nov 2026: honest trust signals, booking form kept through sign-up, Kuari Pass scroll story — `preview/trek-slideshows`
- **Trust (no unverified claims):** star ratings and review counts are gone from trek cards, trek pages, the price card and Google's structured data (`aggregateRating`) until real reviews are collected. The made-up "10% OFF" strike-through price is removed. "100% Safe", "4.9+ Rating", "5,000+ Happy Adventurers", "100% Safety Record" and "98% Success Rate" are replaced with facts: all-inclusive, since 2010 (as in the footer), free date change, WhatsApp support, number of regions.
- **Booking without losing the form:** a signed-out visitor who books is sent to sign up with `?next=` back to the trek; the form is saved in the browser tab and restored on the Make Reservation tab. Log in and sign up follow `?next=` (same-site paths only).
- **Home page:** new `JourneyStory` section: Kuari Pass told day by day with our own photos as you scroll (altitude card, chapter index; respects reduced motion).
- **Checked:** `tsc`, `eslint` (no errors), `npm test` (77 passed).

### 7 Nov 2026: **Backend** new Razorpay test keys (local) — no code change
- **Asked by the owner** (a pasted "integrate Razorpay Standard Checkout" prompt with new test keys). Razorpay was already integrated, so no code was added. Checked against the prompt: order creation in paise (`api/create-order.js`, price from the server catalog, never from the browser), Checkout modal with UPI first, dismiss and `payment.failed` handling (`src/app/checkout/CheckoutClient.tsx`), HMAC-SHA256 `order_id|payment_id` check with a timing-safe compare that returns 400 and marks nothing paid on a mismatch (`api/verify-payment.js`), the webhook backstop (`api/razorpay-webhook.js`), and the Key Secret never reaching the browser (the server returns only the Key ID).
- **Backend:** `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` replaced with the new test-mode pair in `.env.local` and `.env.setup` (both git-ignored); Razorpay accepted them (HTTP 200). **Vercel still has the old test keys** (no `VERCEL_TOKEN`; the setup script would also re-run every SQL file, so it wasn't run). The webhook secret is unchanged.
- **Test payment done (asked by the owner, for Razorpay's onboarding step 3):** a ₹1 order was paid in Razorpay Checkout with test card 4100 2800 0000 1007. Payment `pay_Tx4zDNNdmBz6xz` is **captured**, and the signature passed the site's own check (`hmacHex`/`safeEqual` in `api/_lib/payments.js`). It was run directly against Razorpay, not through a booking, so nothing was written to the database. A few unpaid ₹1 test orders from the attempts stay in the Razorpay test dashboard (harmless).
- The new key secret was pasted in chat. It's test mode (no real money), and live keys will be a different pair anyway.

### 7 Nov 2026: walk-the-route altitude chart; trek filters that glide — `preview/trek-slideshows`
- **For visitors (asked by the owner: more interactive, motion inspired by motionsites.ai):** motionsites.ai sells prompts for AI site builders, not code, so it served as inspiration only. Most of the site already moves (hero, menu, carousels, reveals), so the additions go where they help a traveller decide, not on every section.
  - **Trek page "Elevation Profile" (every trek):** drag along it with a finger or mouse, or use the arrow keys. A marker glides from stop to stop, the stretch already walked fills in, and a readout shows the day, the camp, the altitude and the hours on trail. It opens on the summit day. Before, it worked only by hovering tiny dots with a mouse, so it did nothing on phones or with a keyboard. Now in `src/components/RouteProfile.tsx` (replaces `MiniElevationChart`).
  - **/treks filters:** when a filter or sort changes, the treks that stay glide to their new places and the rest fade out, instead of the list jumping. No animation on first load.
  - Both respect "reduce motion" (no movement, instant changes) and use the site's motion timings (`src/lib/motion.ts`).
- **Noted:** `graphify-out/` is from August and still describes the old "Expedition Happiness Treks" site; it wasn't used.
- **Backend:** none.
- **Checked:** `tsc`, `eslint`; in Edge at 400 px (touch drag) and 1440 px (keyboard); the filter narrows 22 → 4 with the glide; no page errors.

### 7 Nov 2026: clearer Google listing and a new site icon — `main` `a11e5e8` (live 7 Nov; the first production build failed on Vercel, a retry `8af2cf0` succeeded)
- **Google listing (asked by the owner: the result and its links didn't say what we sell):**
  - Home page title is now "Himalayan Arc: Uttarakhand & Himachal Treks, Auli Ski School" (was "… | Treks from Joshimath & Auli Skiing").
  - New description: "Small-group treks in Uttarakhand and Himachal with local guides from Joshimath, and a ski and snowboard school in Auli. Mountain days you will remember."
  - Link previews (WhatsApp, Facebook, X) use the longer "Himalayan Arc Adventure | Uttarakhand & Himachal Treks, Auli Ski School".
  - `/courses` is now "Auli Ski & Snowboard School" and `/activities` "Treks, Ski School & Camping in the Himalayas", so the ski school can show as one of the links under the result.
  - Google picks those links and sometimes rewrites titles and descriptions itself, so changes show only after it re-crawls (days to a few weeks). Requesting indexing in Search Console speeds this up.
- **Site icon (favicon), asked by the owner because the old one looked like clip art:** the generic sun-and-peaks icon is replaced by a mark drawn from the compass logo: a navy disc, a snow peak, a blue trail climbing to it and the orange map pin on the summit. It's drawn to read at 16 px. `public/favicon.svg` is the source; `favicon.ico` (16/32/48), `favicon.png` (192), `favicon-512.png` and `apple-touch-icon.png` (180, opaque) were rendered from it.
- **Footer:** the footer logo uses the new icon too (was the old compass picture).
- **Backcountry course:** gets the "What you'll be able to do" skill track (skinning and kick turns, first untracked line, avalanche rescue, a full-day tour), taken from its itinerary.
- **Code:** deleted the unused `CourseVideoBackdrop.tsx`.
- **Backend:** none.
- **Checked:** `tsc`, `eslint`, `npm test` (77 passed); the dev server serves the new title and icon links; icon checked at 16–96 px on light and dark backgrounds.

### 6 Nov 2026: calm course pages that lead with skills and price — `preview/trek-slideshows` `8e6acec`
- **For visitors (asked by the owner: the course photo showed behind the whole page and pulled focus):** on every course page (`/courses/<slug>`) the photos now stay in the hero slideshow only. The hero ends in a mountain-ridge edge, and everything below sits on a plain snow-white background instead of a white card floating over a full-page photo or video.
- **New "What you'll be able to do" track** at the top of the Overview tab: four day-by-day skills, ending with the certificate (across on desktop, down the side on phones). The steps come from each course's own itinerary, in a new `milestones` field in `src/data/courses.ts`, filled in for the 7-day and 2-week skiing and snowboarding courses. Backcountry has none yet, so the track is hidden there.
- **Clearer value:** each package card and the price card show a per-day cost (e.g. "About Rs.1,429 a day"). The three tinted fact boxes are now one tidy row: Who it's for, Group size, Time on snow.
- **Code:** `WallpaperCarousel` takes an optional `controlsClassName` so the course hero can lift its arrows above the ridge; other pages are unchanged. The course page no longer uses `CourseVideoBackdrop` (the component file is still there, now unused).
- **Backend:** none.
- **Checked:** `tsc`, `eslint`, the impeccable design detector (no findings); screenshots at 400 px and 1440 px on the skiing and snowboarding courses.

### 6 Nov 2026: treks leave every day of their season; calendar-style Dates tab — `preview/trek-slideshows` `8e6acec`
- **For visitors (asked by the owner, after Indiahikes and Trek The Himalayas):** a trek's Dates tab is now a calendar. Month buttons along the top (season months only), a month grid with every start date, and a "Your trek dates" panel (e.g. "Thu 17 Dec – Mon 21 Dec 2026 · Available") with **Register for this date**. No more fixed seat counts: dates show Available, Filling fast, Full (waitlist on WhatsApp) or Closed.
- **Season calendar:** short and popular treks (Kuari Pass, Pangarchula, Valley of Flowers, Kedarkantha, Brahmatal, Har Ki Dun, Roopkund, Hampta Pass, Bhrigu Lake, Tungnath, Madhyamaheshwar) start **every day** of their season. Expeditions and permit tours (Satopanth, Nandi Kund, Dronagiri, Nanda Devi BC, Kalindi Khal, Gupt Khal, Panpatia Col, Mana Pass, Niti Pass, Rimkhim) start **every Saturday**. Windows follow the region's calendar: no Jul–Aug monsoon except monsoon treks, snow treks Dec–Apr, high passes only in June and September, Bhrigu Lake from June, Madhyamaheshwar until mid-November. Dates open 3 days ahead (21 days for expeditions, for permits) and run 12 months out. The calendar lives in `src/data/trekSeasons.ts` (`DEPARTURE_CALENDAR`); a unit test keeps it inside each trek's `bestSeason`.
- **More reliable:** the dates are worked out in the browser, so they show even when the database is unreachable (before, the tab went empty).
- **Booking form:** the long batch drop-down is now a date field limited to the season, with a hint ("Starts every day, 15 Sep – 30 Jun"). Out-of-season or too-soon dates get a clear message; for expeditions another in-season day is a private departure. The booking card shows "Next departure … Starts every day".
- **Admin / Backend:** no database or API change. Rows in `/admin/departures` now only override a date (close it, tag it, cap its seats); the already-seeded Saturday rows keep working that way. `supabase-departures-seed.sql` is marked superseded (don't re-run).
- **Checked:** `tsc`, `eslint`, `npm test` (77 tests, 7 new); in the browser at 390 px and 1280 px on Kuari Pass, Kalindi Khal and Valley of Flowers.

### 6 Nov 2026: "Enquire now" side tab on trek and course pages; realistic mountain graphic — `preview/trek-slideshows`
- **Enquire tab (asked by the owner, after oknadesigns.com; restyled the same day because the first orange version looked sloppy):** every trek and course page, plus the /treks and /courses lists, has a slim frosted-ice "ENQUIRE" tab on the right edge. It sits lower on phones, near the thumb, and in the middle on desktop.
  - Look: pale sky-white glass, navy lettering, a small chat bubble and a soft offset shadow, so it doesn't fight the page's own buttons.
  - Motion: it slides in after about a second. A band of cold light runs down it every 7 seconds, so a phone visitor notices it without it pulling attention. Reduced-motion settings get it still.
  - On the list pages the popup asks "Not sure which trek?" or "Questions about a course?" instead of naming one. Tapping it opens the enquiry popup headed "Enquire about <trek or course>", with that trek's or course's own photos, WhatsApp and Call buttons, and a form (name, phone, message pre-filled with the trek or course name) that opens WhatsApp ready to send. Code: new `EnquireTab.tsx`; `ContactPopup` gains a `heading` prop.
- **Mountain graphic redrawn (the owner said the smooth green curve looked unprofessional):** `ElevationLine` now draws each trek's altitude profile as a mountain range instead of a chart line:
  - a jagged ridge, with cols between the route's stops and rocky detail between them
  - snow caps on the high ground, with tongues down the gullies
  - shaded faces on the two highest summits
  - a paler range behind, masked so it never shows through the front.
  - The chart-style summit dot is gone.
  - Colours: grey-blue rock on white sections (stats strip, closing section, desktop timeline, map cards), white ridges on photos, slate on navy.
  - The "no photo" trek panel drops its chart gridlines and dot; the range now stands across the lower half of the panel.
  - Small cards use a `compact` version (front ridge and snow only), to keep the page light.
  - The drawing is seeded, so the static HTML and the browser draw the same mountains.
- **Checks:** type-check clean, lint 0 errors. In an isolated production build, the tab opens the right popup on `/treks/kuari-pass` and `/courses/skiing-course` at 1280 px and 390 px, with no page errors.

### 6 Nov 2026: Home page on phones and tablets: swipeable photo cards, card slideshows, animated timeline — `preview/trek-slideshows`
- **Why:** the owner said the home page looked like plain lists on phones and tablets, and asked for cards whose photos change every 1–2 seconds, like the course pages.
- **For visitors (below 1024 px; desktop unchanged):**
  - **Which trek is right for you?** Four swipeable photo cards (Easy to Strenuous) with frosted duration and altitude boxes, the trek count and starting price, and a green arrow button. Was four long text blocks.
  - **Snow School:** the featured course is a card with date and duration pills and a full-width "Book this course" button. The other courses are swipeable photo cards with type and duration tags, ending on an "All 5 snow courses" card.
  - **Built around safety:** six icon tiles, two per row on phones and three on tablets. Was a numbered list.
  - **Choose Your Mountain:** swipeable camp photo cards with tag pills, plus an orange "Custom camps" card. Each still opens the photos and the enquiry form.
  - **Reviews and stories:** swipeable quote cards with initials, stars and a quote mark, and tall story photo cards.
  - **Map:** the region's treks are a swipe row of small cards, each with the trek's altitude line. Was a list of 18 links.
  - **Restricted Uttarakhand:** the three expeditions are a swipe row; the perks are pills.
  - **From first idea to summit day:** a vertical timeline whose green line fills in as you scroll, with numbered circles; each step fades in.
  - Every swipe row has a small progress bar, cards slide in from the right the first time the row scrolls into view, and they shrink slightly when tapped.
  - On phones the home page is about 5,000 px shorter (about 21,000 down to 16,000).
- **Card slideshows (all widths):** the trek photo cards, the difficulty cards, the snow-course cards, the camp cards and the "Where to today?" course cards cross-fade through their own photos every 1.8 seconds with a slow zoom. Only cards on screen change, each next photo loads one step ahead, cards don't all change on the same beat, and reduced-motion settings get a still photo. Treks without their own photos keep one cover.
- **Code:**
  - New `SwipeRail` / `RailItem` and `CardSlideshow` components.
  - Trek photo lists moved from `TrekDetailClient.tsx` to `src/data/trekGalleries.ts` (`TREK_GALLERIES`, `trekPhotos()`); added `coursePhotos()` in `courses.ts`.
  - `useDeferredReveal` is now exported from `MotionWrapper`.
  - Edited `FindYourTrek`, `SnowSchool`, `WhyTrekWithUs`, `CampingSection`, `StoriesTestimonials`, `HimalayanMap`, `UnlockRestrictedUttarakhand`, `HowItWorks`, `SummerTreksRail` (`TrekPhotoCard`) and `WelcomeChooser`.
- **Checks:** type-check clean, lint 0 errors, 70 unit tests pass. In an isolated production build at 390 px and 768 px, all 7 new swipe rows reveal on scroll, and the first snow-course card changed photo at about 2 s and 4 s, loading one photo ahead.

### 6 Nov 2026: **Live**: new phone menu, styled after oknadesigns.com — `bebc607`, `preview/trek-slideshows` and `main`
- **For visitors (phones and tablets):** the menu now drops down from the top as a white panel instead of sliding in dark from the right. It has the logo with a thin close X, a hairline, then plain uppercase links with open letter-spacing and no boxes or arrows: Home, Treks ˅, Destinations, Courses, Activities ˅, FAQ, Contact. The page you're on shows in green.
  - **Treks ˅** opens All treks (21), Uttarakhand (19), Himachal Pradesh (2), Treks from Joshimath and Winter treks; **Activities ˅** opens the four activities. These replace the old region and difficulty chips.
  - Log in and Sign up (or My bookings and Log out) sit under a second hairline.
  - A navy band at the bottom lists 4 popular treks next to a round green WhatsApp button.
  - **FAQ** is new in the phone menu.
- **Code:** `Navbar.tsx` (the mobile `SheetContent`, `MOBILE_NAV`, `MOBILE_ROW`); `ui/sheet.tsx` gains `side="top"`. The desktop menus are unchanged.
- **Checks:** type-check and lint clean. In an isolated production build at 390×844 and 360×640, every menu row is 40–44 px tall, focus starts on the close button, and Escape closes the menu and returns focus to the menu button.
- **Deploy note:** the first production build (`2523bbd`) failed because Turbopack couldn't download the Inter font from Google Fonts during the build; the same code had just built as a preview. A redeploy (`npx vercel redeploy`) went live in 1 minute.
: copy rewrite, trek fact fixes and the checkout seat hold; **Backend** database update applied — `preview/trek-slideshows` and `main`
- **Live on www.himalayanarcadventure.com:** the 29 Oct copy rewrite with the shared brand icons (`4a6900d`) and the Trek The Himalayas fact fixes (`79beeae`), then the seat-hold commit. Before the first push: production build of a copy, 6 browser tests and 70 unit tests all passed.
- **For visitors:** paying for a listed trek batch now holds the group's seats for 15 minutes, and the Razorpay window closes when the hold ends, so the last seats can't be sold twice. On /treks the first card runs wide only when the cards below it fill whole rows.
- **For the business:** sign-up confirmation emails are now limited to 20 an hour (was 2), so the 3rd sign-up in an hour gets its email.
- **Backend, database** (owner's OK on 5 Nov): Claude ran `node scripts/setup-backend.mjs` after a dry run. All 7 SQL files ran on `sdhtgmlkzcknmeakxgdz` and the Auth settings were re-applied. Read-only check afterwards:
  - `hold_trek_seats()` and `trek_bookings.seats_held_until` exist.
  - 32 indexes (was 23); 24 security rules, none left in the slow per-row form.
  - Browsers still can't insert trek bookings or call the seat hold.
- **Backend, code:** the 29 Oct seat-hold work is committed and deployed: `create-order` with `departures.holdSeats()`, `supabase-scale.sql`, the setup-script change, and `vercel.json` with functions in Mumbai (`bom1`).
- **Also:** removed a stray line of table text from the top of this file.
- **Checks:** 70/70 unit tests, type-check and lint clean.

### 29 Oct 2026: Trek facts corrected against Trek The Himalayas — `preview/trek-slideshows`
- **Source:** trekthehimalayas.com (as the owner asked), plus the Himalayan Club for Gupt Khal.
- **Altitudes:**
  - **Pangarchula:** 4,700 m → **4,600 m** (TTH: 4,600 m / 15,100 ft).
  - **Bhrigu Lake:** 4,300 m → **4,200 m** (TTH: about 4,200 m / 13,700 ft). The FAQ said 14,100 ft; it now says about 13,700 ft.
  - **Dronagiri Base Camp:** the highest point was 4,500 m while day 7 said 4,920 m. Now the Bagini base camp is **4,600 m** and Changabang/Bagini Glacier **4,900 m**, with a **4,900 m** maximum, matching TTH's Bagini itinerary; the elevation chart follows.
  - Hemkund (14,100 ft) and Hampta Pass (14,100 ft) already matched TTH, so no change.
- **Places:**
  - **Valley of Flowers:** location changed from "Rishikesh" to **Govindghat, Chamoli**.
  - **Satopanth:** "Joshimath" → **Mana, Badrinath**.
  - **Brahmatal:** Lohajung is in **Chamoli, Garhwal**, not Kumaon.
  - **Hampta day 6:** Chhatru is in **Lahaul**, not Spiti.
  - **Gupt Khal:** links the **Gangotri and Badrinath (Mana)** sides, not Kedarnath.
- **Counts:** the stats strip and /activities now count from the trek list itself: **21** treks (was 18, 17 and "9+" in different places), **166** total trek days (was 204), highest altitude 5,942 m.
- **FAQ:**
  - **Removed:** answers about Triund, Kareri Lake and Beas Kund (treks the company doesn't run). Nag Tibba became Tungnath.
  - **Kedarkantha:** no longer says "open year-round". It is best December to April, and to be avoided in July and August.
  - **Pickups:** the answer now matches each trek's real start town: Joshimath for the "Joshimath to Joshimath" treks, Dehradun for Sankri and Lohajung treks, Manali for Himachal, Delhi for Tungnath.
- **Not changed (owner's call):** prices (Mana Pass, Niti Pass and Rimkhim at Rs. 5,000), whether the Joshimath treks start with the Rishikesh drive on day 1, and the Nanda Devi campsite height.
- **Checks:** type-check clean, lint 0 errors, 70 unit tests pass.

### 29 Oct 2026: **Backend** health check, checkout seat hold, scale fixes — committed and live 5 Nov (entry above)
- **Health check (live site):** every page loads; every API function answers correctly (`bookings` 400 on an empty request; `create-order`, `verify-payment`, `account` 401 "Please sign in"; `razorpay-webhook` 400 "Invalid signature"; `cron` 401; `geo` and `rates` 200). Supabase project `sdhtgmlkzcknmeakxgdz` (Mumbai) is healthy: 3 users, 3 trek bookings, 0 payments, 6 emails sent, 215 upcoming batches, 12 MB of 500 MB.
- **Problems found on the live system:**
  - **Sign-up emails are limited to 2 an hour** (Supabase Auth `rate_limit_email_sent` = 2). Sign-up needs a confirmation email, so the 3rd sign-up in an hour fails.
  - **No admin account** (0 users with the admin role), so `/admin/*` can't be used.
  - **Payments are in Razorpay Test Mode** on the live site: real customers' cards and UPI can't pay. The Razorpay webhook isn't confirmed as registered.
  - **Hosting is Vercel Hobby**, which Vercel limits to non-commercial use. It has no overage billing: when a monthly limit runs out, the feature is paused until the next cycle.
  - **The functions ran in Washington DC (`iad1`)** while the database is in Mumbai, so every booking and payment request crossed the world several times.
  - **Page weight:** the home page downloads 14.7 MB on desktop and 7.1 MB on a phone, mostly the `.MOV` hero videos. Desktop home makes 110 requests, 55 of them background link prefetches. Trek and course pages are about 1.6–2.5 MB.
- **For visitors:** when someone pays for a listed trek batch, their seats are now held for 15 minutes (like a flight seat hold), and the Razorpay window closes when the hold ends. Two people can no longer both pay for the last seats of a batch.
- **Backend:**
  - `supabase-departures.sql`: new column `trek_bookings.seats_held_until` and the function `hold_trek_seats()` (server only). It locks the batch row, so concurrent checkouts take turns. `trek_departure_availability()` now counts held seats.
  - New `supabase-scale.sql` (run last): indexes for dashboards, admin lists and the reminder job; all 24 row-level security rules now evaluate `auth.uid()` / `is_admin()` once per query instead of once per row (same rules); fixed `search_path` on 3 functions; explicit table grants, because from 30 Oct 2026 Supabase stops granting new tables to the API automatically (existing tables keep theirs).
  - `api/create-order.js` holds the seats through `departures.holdSeats()` and returns `seatsHeldUntil`; `CheckoutClient.tsx` passes it to Razorpay as `timeout`.
  - `vercel.json`: functions now run in **Mumbai (`bom1`)**, next to the database (takes effect on the next deploy).
  - `scripts/setup-backend.mjs` runs the new file and now also sets the sign-up email limit to 20 an hour (`rate_limit_email_sent`; Supabase's default is 2).
  - **Applied 5 Nov** (entry above). Before that, both SQL files were run on the live database only inside transactions that were rolled back (results below).
- **Checks:**
  - Unit tests: 70/70 pass, including 5 new seat-hold tests. Type-check and lint are clean.
  - Rolled-back dry run on the live database: with 6 seats and 1 sold offline, a group of 3 is held, the next group of 3 is refused, and a group of 2 takes the last seats. All 24 rules were rewritten; browsers can't call the hold. Re-running all 7 setup files twice ends in the same state, with users and bookings untouched.
  - Afterwards the database was confirmed unchanged.
  - **Browser test** (agent-browser, local dev server with the latest code, desktop 1440 px and phone 390 px):
    - 12 pages load with 0 page errors, no console errors and no sideways scrolling on the phone; `/checkout` and `/dashboard` send signed-out visitors to `/login`.
    - The trek Dates tab reads live seats from the database (`trek_departure_availability`, 200 OK; July–Sept 2027 batches shown).
    - The footer's new brand icons render with labels.
    - Local API (`npm run dev:api`): `create-order` and `verify-payment` answer 401 when signed out, `bookings` 400 on an empty request, so the updated code loads.
    - Confirmed the booking gap: a signed-out visitor who fills the reservation form and submits lands on `/signup` with every field empty, and nothing reaches the server.
    - Not covered (needs the database update applied and a test login): the seat hold, the Razorpay timeout, dashboard, checkout and admin.
  - The checkout part of this change (`CheckoutClient.tsx`, Razorpay `timeout`) was committed with `4a6900d` and is on the preview branch. It took effect with the updated `create-order` on 5 Nov.

### 29 Oct 2026: Site copy rewritten to sound human; shared brand icons — `preview/trek-slideshows`
- **Why:** the owner asked to use the `no-ai-slop` and `anti-ai-slop-writing` skills (and `better-icons`). The site had about 87 stock AI/marketing words ("pristine" ×19, "breathtaking" ×12, "stunning" ×11, "unforgettable" ×9, "world-class", "epic", "seamless", "experience the magic") and about 300 em dashes.
- **For visitors:** trek, course and destination descriptions, itinerary days, the FAQ, page intros and section text now say plainly what happens and where (heights, villages, peaks, days) instead of hype. Example: Kedarkantha "Experience the magic of winter trekking… Perfect for beginners" → "Kedarkantha is a winter summit trek from Sankri in Uttarakhand, up to 3,800 m through snow and pine forest. A good first snow trek for beginners." Banned words: data 48 → 13 (all left are inside customer quotes), pages 34 → 0. Em dashes in page copy 153 → 19 (legal/payment text and a testimonial left as is).
- **Kept exactly:** every number, price, altitude, date, place and trek name, search keywords, customer testimonials, legal and cancellation wording, payment screens, and the claims waiting for the owner's decision. "Epic Adventures" stat label is now "Treks & Expeditions"; "Bir Billing, world's best site" is now "a well-known paragliding site".
- **Icons:** new `src/components/BrandIcon.tsx` holds the official WhatsApp, Instagram, Facebook, YouTube and Google marks (Simple Icons, fetched with the better-icons CLI). The WhatsApp button, contact pop-up, course page and footer now use it instead of separate hand-copied SVGs (same look, one source).
- **Skills:** `no-ai-slop`, `anti-ai-slop-writing` and `better-icons` are installed in `.claude/skills/` (git-ignored) for future copy and icon work. Superdesign was not used: the repo is an unmaintained VS Code extension and its replacement is a paid web service needing an account.
- **Checks:** type-check clean, lint 0 errors, 65 unit tests pass production build OK, all 6 browser tests pass, 70 unit tests pass.

### 21 Oct 2026: **Backend** Supabase keys in Vercel Preview — no code change
- **Business:** the preview site now has working accounts and saves bookings to the database. The live site is unchanged.
- **Backend:**
  - Added to Vercel **Preview** with the logged-in Vercel CLI (no token needed): `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Config), and `SUPABASE_SERVICE_ROLE_KEY` and `CRON_SECRET` (Sensitive). The values come from `.env.local`.
  - Production is left empty until go-live, so a stray rebuild of the old live code can't connect it to the new database.
  - Redeployed the newest preview so the keys are built in: https://adventure-travels-68r7k3o37-yuvrajbhardwaj2s-projects.vercel.app.
- **Checks:**
  - **Server functions:** `POST /api/account` answered 503 "temporarily unavailable" on the old preview and **401 "Please sign in."** on the new one. `POST /api/bookings` answered 400 "Unknown booking type." (connected, and checking the request).
  - **Browser code:** it now contains the Supabase project.
  - No test account or booking was created.

### 23 Oct 2026: Permanent redirect himalayanarcadventure.com → www (308) — Vercel setting, no code change
- **SEO:** the bare domain answered with Vercel's default **307 Temporary** redirect because it wasn't attached to the project. It is now attached to the `adventure-travels` project as a **308 Permanent** redirect to `www.himalayanarcadventure.com` (checked: `/` and `/favicon.ico` both return 308). This tells Google that www is the one real address, which helps it settle the site's listing and favicon.
- **Favicon check (as Googlebot):** icon links are on the home page, `/favicon.ico` (16/32/48 px) and `/favicon.png` (192 px) load as images, robots.txt doesn't block them. The grey globe in Google is now only waiting for Google to re-crawl.

### 23 Oct 2026: One trek row on the home page — `main`
- **For visitors:** the home page showed treks twice ("Inside treks" small cards, then a "Trek the range in bloom" photo rail). Now "Inside treks" uses the big photo cards (photo, name, days and altitude, elevation line, short description, price) as one swipeable row, and the separate rail section is removed. Courses and destinations keep their own cards.
- **Content:** the removed rail's heading and intro line ("Trek the range in bloom", "18 treks across Uttarakhand & Himachal Pradesh…") are no longer on the home page; the same 8 treks and links are still there.

### 23 Oct 2026: Swipeable home rows, course slideshows, new Treks menu cards — `main`
- **For visitors:**
  - **Home on phones:** the "Where to today?" cards (treks, courses, destinations), the trek rail and the camping filmstrip now swipe sideways. The "Where to today?" row could not scroll at all (its column grew to fit every card and the page clipped it, hiding "See all treks →" too); the smooth-scroll library also no longer captures sideways swipes on these rows.
  - **Course pages** (skiing, snowboarding, backcountry): the header is now a photo slideshow of that course's own gallery, like the trek pages, with arrows, dots, pause and swipe.
  - **Treks hover menu:** the four featured treks use the same card as the home page: tall photo, name over it, days and altitude as big numbers, the trek's elevation line, price underneath.
- **Checks:** type-check clean; a simulated finger swipe on a 390px phone moves all three home rows (242, 301 and 488 px); screenshots of the course slideshow (desktop and phone) and the menu.

### 23 Oct 2026: **Live** — everything on `preview/trek-slideshows` is now on www.himalayanarcadventure.com (`main` = `8dd5d99`)
- **For visitors:** the live site now has the redesign, dark checkout, new site icon, accounts, booking emails and online payments (Razorpay **Test Mode**: no real money is taken yet).
- **Backend:** Vercel **Production** env vars added: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `BOOKING_TO_EMAIL`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` (Supabase keys and `CRON_SECRET` were already there). Production uses the same Supabase project as the preview (`sdhtgmlkzcknmeakxgdz`). Merged `main`'s favicon hotfix (`a42c960`) into the branch (kept the newer icons), then fast-forwarded `main`.
- **Checks:** www returns 200 for /, /treks, a trek page, /courses, /contact, /checkout and the new icon; the payment API answers "Please sign in" (configured). The apex domain still redirects with 307 (should be 308, set in Vercel).

### 23 Oct 2026: **Backend** Gmail sending and Razorpay test keys switched on (Preview) — no code change
- **Business:** sign-up confirmation, password-reset and booking emails now go out from himalayanarcadventure@gmail.com (Gmail App Password via Supabase custom SMTP and the site's email outbox). Online payments are on in **Razorpay Test Mode** on the preview; no real money moves.
- **Backend:** `node scripts/setup-backend.mjs` re-run (all 6 SQL files idempotent, Supabase Auth custom SMTP on, `.env.local` refreshed). Added to Vercel **Preview** (branch `preview/trek-slideshows`): `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `BOOKING_TO_EMAIL`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`. Preview redeployed: https://adventure-travels-pxak51ega-yuvrajbhardwaj2s-projects.vercel.app. Production unchanged.
- **Checks:** `POST /api/create-order` now answers 401 "Please sign in" (configured, not 503) and the webhook rejects unsigned calls with 400 "Invalid signature". No test booking or payment made yet.

### 22 Oct 2026: Redesign so the site reads as authored, not template-built; dark checkout; visitor-test fixes — uncommitted
- **Why:** an independent design review found the site built from the same few pieces everywhere (tracked-caps label + heading + grey line + link on every section, one card for everything, centred dark-overlay heroes, tinted icon squares, a SaaS-style stats strip, traffic-light cards) and a very common heading font. A visitor test walked every journey on phone and laptop with all form submits intercepted.
- **For visitors:**
  - **Type:** headings now use Fraunces, a soft serif (variable font, one file), instead of Space Grotesk; Space Grotesk stays for the navbar and small data labels.
  - **Signature graphic:** each trek's real altitude profile is drawn as a thin line (`ElevationLine`) on cards, the stats strip, hub headers and the no-photo panel.
  - **Home:** sections no longer repeat one layout: a typographic "Where to today?" index, big-numeral stats, a staircase for "Which trek is right for you?", photo-first trek cards, full-bleed photo bands, a numbered "Why" list, pull quotes, one navy band, and a closing line that runs into the footer. The split "ONE RANGE. TWO SEASONS." hero is unchanged.
  - **Trek cards (/treks, hubs, home):** tall photos with the name over the image, highest point and days as big numbers, the elevation line, a quiet price line; the whole card is the link.
  - **/treks and hub pages:** left-aligned editorial headers with the real altitude range; lighter filters and tables.
  - **Courses, activities, destinations, contact, FAQ, cancellation policy:** left-aligned headers (text-only on contact, FAQ and policy), one feature then a quieter list instead of identical card grids, course cards led by duration and dates, a refund "ladder" with big percentages, hairline accordions. No more gradient text, glass cards, glows or emoji icons.
  - **Checkout and admin:** always dark on the site's navy; the light/dark toggle is gone.
  - **Faster home page on phones:** the six hero videos (1.3–7 MB each) no longer download up front; they load only when shown, with a photo poster, and never on data-saver, slow connections or reduced motion.
  - **Fixes from the visitor test:** the "Best Season" pop-up now highlights the whole range (it lit only the end months); the Best Season tile no longer clips on phones; the back-to-top circle that covered the price bar on trek pages is gone; treks without photos (e.g. Tungnath) show their elevation line instead of a dark void; the course booking form now rejects a bad phone number or a past date with inline errors; /contact no longer scrolls sideways on 320px phones; a duplicate photo in a trek slideshow (and the console warning it caused) is removed; trek pages, /treks and the hubs have a `<main>` landmark; reservation fields have `name` attributes for autofill.
- **Content and SEO:** all words, links, headings and structured data are unchanged (checked by comparing every exported page before and after; the only data difference is a build timestamp). A few small labels taken from the data were added on cards and hubs ("Highest point", "Duration"); the decorative header photos on contact, FAQ and the cancellation policy were removed with their alt text.
- **Code:** `src/components/ElevationLine.tsx` (new); `NoPhoto` gains optional `profile`/`label`; `TrekPhotoCard` exported from `SummerTreksRail`; `ThemeScope` is a fixed dark shell; unused gradient-text CSS removed; `QuickInfoModal` uses `src/lib/season.ts`. No new packages.
- **Checks:** type-check clean, lint 0 errors, all 6 Puppeteer browser tests pass on the built site (no sideways scroll on 8 pages at 320/390/768/1024 px), page-by-page content comparison clean.

### 22 Oct 2026: Browser tests with Puppeteer — uncommitted
- **Business:** a free, repeatable check that catches layout and booking-form breakage before visitors do. Puppeteer is free and open source.
- **Code:** dev package `puppeteer-core` (uses the Edge or Chrome already installed, no browser download). New `adventure-travel/e2e/` (`helpers.mjs`, `site.e2e.test.mjs`) and `vitest.e2e.config.mjs`; run `npm run test:e2e` with the site running (`npm run dev`), or against any address with `E2E_BASE_URL=https://… npm run test:e2e`. `npm test` is unchanged.
- **What it checks (6 tests):** no sideways scroll on 8 main pages at 320, 390, 768 and 1024 px; the home page has its icon links and heading in the HTML; a trek page has its price route and itinerary text in the HTML; the FAQ page has all answers in the HTML; the course booking form offers WhatsApp when the booking service is unreachable; the phone menu opens and closes with Escape.
- **Safety:** the booking request is intercepted and answered locally, so the tests never create a real booking.
- **Checked:** all 6 pass on the current build; the sideways-scroll test fails on the old build with `/courses/skiing-course @1024px: 1165px wide`, the bug fixed earlier, so it does catch real problems.

### 22 Oct 2026: New site icon (favicon) that stays readable at small sizes — uncommitted
- **For visitors and Google:** the old icon was the detailed round compass logo, which blurs into a dot at the 16 to 48 px sizes used by browser tabs and Google results (and had transparent corners). The new icon is a simple, bold mark: navy square, amber sun, white mountain, green ground. It reads clearly at 16 px and looks right in Google's round crop.
- **Code:** `adventure-travel/scripts/make-favicons.mjs` (run `node scripts/make-favicons.mjs`) draws it and writes `public/favicon.svg`, `favicon.png` (192), `favicon-512.png`, `apple-touch-icon.png` (180) and `favicon.ico` (16, 32, 48). The URLs are unchanged (Google caches by URL). `layout.tsx` icon sizes and `site.webmanifest` (added the 512 icon) updated. The round logo stays in use on the site itself.
- **Checks:** the live site already served correct icon links, valid square files and no robots block, so this was about the image, not the setup. Verified in an isolated build. **Not live yet:** it is only on this branch; Google needs the new files on the live site.

### 22 Oct 2026: Modern icons on the trek overview tiles, stat strip and price card; nicer price card — uncommitted
- **For visitors:** the 11 "Key Facts" tiles on every trek page (difficulty, duration, altitude, season, group size, basecamp, suitable for, accommodation, fitness, offloading, cloakroom) use modern line icons (Lucide) in soft gradient chips, each in a brand colour (emerald, sky, amber, orange; difficulty keeps its own colour). Tiles lift slightly on hover and the icon eases up. Same words and "Know more" pop-ups.
- **Four-box strip under the trek photo** (duration, max elevation, group size, best season): Lucide icons in larger tinted chips (sky, green, orange, amber) on white cards with a soft shadow; same values and labels.
- **Price card on trek pages** (the "Trek Cost" box):
  - a soft green-to-sky header with the price in large type and "Joshimath to Joshimath" as a pill
  - room-sharing prices in a tidy table; the rating as a star pill
  - Lucide icons in tinted chips for What's Included, the info buttons, the three link tiles (Inclusions, Terms, Scholarships), the Optional extras and the trust row (replacing the 🔒 and ✓ characters)
  - the next batch as a highlighted strip and a friendlier "Call Our Mountain Experts" block
  - every word, price, phone number and button is unchanged; the "10% OFF" and "No-cost EMI · Free Trek Date Change" lines were restyled only (they are still open owner decisions)
- **Code:** `adventure-travel/src/app/treks/[id]/TrekDetailClient.tsx` (`QuickInfo`): hand-drawn SVGs replaced with Lucide icons plus a `TILE_TONES` map. No new packages. Checked at 390 and 1280 px; lint and type-check clean.

### 22 Oct 2026: Site-wide UI consistency and polish; course booking fallback; local API runner — branch `preview/trek-slideshows`, preview deploy
- **For visitors:**
  - **One look everywhere.** The same buttons, fields, dropdowns, pop-ups and side drawers on every page; off-brand cyan, violet and indigo are gone; brand colours unchanged. The account pages stay dark navy but use the same components.
  - **No more full-screen preloader.** Pages and photos show straight away, also with slow scripts. Hero text and buttons no longer fade in from invisible.
  - **Modern loading.** Placeholders shaped like the real content (dashboard, checkout, admin, forms) instead of "Loading…" text; they appear only if the wait is over 150 ms. Buttons show a spinner while saving or paying and can't be pressed twice.
  - **Smoother motion.** One set of animation speeds; pop-ups, drawers and menus can be closed mid-animation; reduced motion is respected everywhere.
  - **Easier on phones.** Tap targets are 44 px or larger; the course page no longer scrolls sideways at 1024 px; activity descriptions are readable without hover.
  - **Course booking form.** If the booking service can't be reached it now shows "We couldn't save your request online right now" with the WhatsApp button, instead of a red "please try again". Real validation messages (bad date, group size) still show inline.
- **Business:** the FAQ page now exposes all 70 answers, and the contact-page FAQ and the terms tabs expose their text to search engines (visitors see the same page). No fake loading or scarcity added. Open decisions D-01 to D-12 (invented ratings, "10% OFF", "No-cost EMI", generated course availability, opening hours) are in `specs/002-ui-polish-consistency/audit.md` and TODO.md.
- **Backend:** no change to `api/`, SQL, prices or payment logic. New developer tool `npm run dev:api` (`adventure-travel/scripts/dev-api.mjs`): runs the `api/*.js` functions on http://localhost:3100 and forwards the rest to `npm run dev`, so bookings work locally without a Vercel login. It uses the keys in `.env.local`, so a submitted booking is a real one in that Supabase project.
- **Code:** new package `@radix-ui/react-dialog`; kit additions in `src/components/ui/` (input, textarea, label, select, checkbox, spinner, empty-state, dialog, sheet, dark-scope; Button `loading`, `destructive`, `link`); `src/lib/motion.ts`; `navy` colour tokens; removed `Preloader`, the Poppins font, the `.skeleton` class and the old admin `FIELD` style. Eight groups of pages were restyled in parallel; the page-by-page audit (about 190 rows) is `specs/002-ui-polish-consistency/audit.md`.
- **Checks:** `tsc` clean, lint 0 errors, 65 tests pass, production build succeeds. 47 exported pages compared against a baseline: nothing readable was lost because of this work. Layout shift 0 on 7 pages; largest paint about 1 s on a throttled phone profile. Not yet run: Slow-4G walk, real-phone smoothness, keyboard and contrast pass, signed-in flows (dashboard, checkout, admin). These need a person and a login.

### 21 Oct 2026: Plan for site-wide UI consistency and polish
- Design plan for spec 002 in `specs/002-ui-polish-consistency/`: `plan.md`, `research.md` (14 decisions), `data-model.md`, `contracts/components.md`, `contracts/motion.md` and `quickstart.md` (checks V1–V10). No code changed yet.
- **For visitors (once built):**
  - no full-screen preloader; photos and sections show straight away
  - loading placeholders shaped like the real content, with no "Loading…" text
  - the same buttons, fields and dialogs on every page, with one set of smooth, interruptible motion.
- **Decisions:**
  - account pages keep their dark navy look
  - the existing component kit is extended rather than adding a second design system; the one new package is `@radix-ui/react-dialog`, for accessible dialogs and drawers
  - the navy shades get names, but no colour changes; off-palette cyan becomes the brand's sky or emerald.
- The spec's count of hand-typed colours was corrected from 27 to 34 (gradient stops included).

### 21 Oct 2026: Spec for site-wide UI consistency and polish — uncommitted
- New spec `specs/002-ui-polish-consistency/spec.md`: one brand-coloured component set on every page (light and dark variants), modern placeholders that match each layout, smooth and interruptible motion, nothing hiding content on first view, and every page polished from 320px to 1920px. Brand colours stay exactly as they are; off-palette uses get fixed.
- It's based on a survey of today's inconsistencies:
  - 6 plain "Loading…" texts and 7 spinners
  - 8 off-palette cyan uses and 34 hand-typed colours
  - 15 of about 118 buttons using the shared button
  - three page "looks"
  - a preloader that hides every page.
- Planning only so far; no site code changed.

### 21 Oct 2026: `CLAUDE.md` brought up to date — uncommitted
- **Fixed outdated guidance for future Claude sessions:**
  - the repo root wasn't `d:\opencode`
  - headings are Space Grotesk, not Poppins
  - most routes are a server `page.tsx` plus a client component, not all client
  - `MotionWrapper` is widely used
  - the ContactPopup placeholder note is gone.
- **Added:**
  - how to run one test file or one test by name
  - `npx vercel dev`, the photo and setup scripts, the env files and the deploy flow
  - the rules that keep page content in the static HTML for SEO
  - the share-image pipeline and the Supabase MCP server.

### 19 Oct 2026: **Backend** database set up on Supabase — script change `dbb2ce7` (branch `preview/trek-slideshows`, pushed)
- **Database:** ran `scripts/setup-backend.mjs` against Supabase project `sdhtgmlkzcknmeakxgdz`. All 5 SQL files applied and were verified: 8 tables with row-level security, 23 policies, payment and audit triggers, `apply_payment()` callable only by the server.
- **Sign-in settings (Supabase Auth):**
  - "Confirm email" is on.
  - The site URL is `https://www.himalayanarcadventure.com`.
  - Sign-in links may return to the live site's `/dashboard`, `/reset-password` and `/login`, to `localhost:3000` for local work, and to this project's Vercel previews only.
  - **Custom email (SMTP) is not set yet.** Until it is, Supabase's built-in mailer sends sign-up and reset emails only to members of your Supabase team, and only a few per hour.
- **Keys:** the Supabase keys and a generated `CRON_SECRET` are in `adventure-travel/.env.local`, which is git-ignored. **Vercel has none yet**, because no Vercel token was given.
- **Script changes** (`scripts/setup-backend.mjs`):
  - `VERCEL_TOKEN` is now optional; without it, the Vercel step is skipped and can be run later.
  - The redirect list includes localhost and this project's preview URLs.
  - A re-run keeps the same `CRON_SECRET` instead of making a new one.
- **Security:** the Supabase access token used for this was pasted in chat. Delete it in Supabase → Account → Access Tokens when setup is finished.

### 19 Oct 2026: Two new landing pages: "Treks from Joshimath" and "Winter Treks in Uttarakhand" — `b17ebd1` (branch `preview/trek-slideshows`, pushed)
- **Visitors:** two new pages, each with:
  - a comparison table (days, highest point, grade, best season, price and what the price covers)
  - a month-by-month "when to go" planner
  - the trek cards
  - links on to the Auli courses, the other hub, and WhatsApp.
- **Treks from Joshimath** (`/treks-from-joshimath`): the 8 treks that start and end at our Joshimath base, how to get there (245–270 km and 9–10 hours from Rishikesh, as in the itineraries), and the Mana, Niti and Rimkhim permit tours, where we handle the Inner Line Permit.
- **Winter Treks in Uttarakhand** (`/winter-treks-uttarakhand`): every Uttarakhand trek whose season includes January (Kedarkantha, Brahmatal, Pangarchula, Kuari Pass, Tungnath).
- **Why:** no operator owns these searches yet; the results are blogs and listings (SEO plan items #6 and #7). Every fact on both pages is generated from the trek data, so the pages can't drift from the trek pages.
- **Search engines:** both pages are server-rendered, listed in the sitemap, linked from the footer on every page, and carry ItemList and Breadcrumb structured data.
- **Season accuracy:** the planner uses a new season parser (`src/lib/season.ts`) with unit tests. The old one in `QuickInfoModal.tsx` got some ranges wrong (e.g. "Mar–Jun & Sept–Dec" lost Apr, May, Oct and Nov) and isn't changed yet; see TODO.
- **Files:** new `src/components/TrekHub.tsx`, `src/app/treks-from-joshimath/page.tsx`, `src/app/winter-treks-uttarakhand/page.tsx`, `src/lib/season.ts` and `src/lib/__tests__/season.test.ts`. Changed: `src/app/sitemap.ts`, `src/components/FooterV2.tsx`, `src/app/treks/TreksPageClient.tsx` (exports the trek card) and `vitest.config.mjs` (also runs `src/lib` tests).
- **Checks:** type-check clean, lint 0 errors, 48/48 unit tests. On a 390px phone both pages are exactly screen-wide with no sideways scroll, and the desktop header runs under the navbar with no gap.

### 19 Oct 2026: "Where to today?" is a home-page section, not a pop-up — `910d4bb` (branch `preview/trek-slideshows`, pushed)
- **Visitors:** the Treks / Courses / Destinations chooser used to cover the whole screen on a first visit to the home page. It now sits right under the hero. Tapping a tile shows what's inside it; "See all" and each card link through. There's no scroll lock or "Skip" button any more.
- **Why:** the home page is what Google shows for the brand name, and Google discourages full-screen pop-ups for visitors arriving from search. The chooser's links are now also in the page HTML that search engines read.
- **Files:**
  - `src/components/WelcomeChooser.tsx` (now an inline `<section>`)
  - `src/app/page.tsx` (placed after the hero)
  - `src/app/layout.tsx` (removed from every page)
  - `src/components/LegacyDataNotice.tsx` (dropped the session key that only the pop-up read).
- **Checks:** type-check clean, lint 0 errors (8 old warnings), 45/45 unit tests. The dev server's home HTML has the section and no full-screen overlay.

### 19 Oct 2026: Faster logo, link previews, account pages kept out of Google — `55d3fe1`, `d18cb3c`, `b47d7fa` (branch `preview/trek-slideshows`, pushed)
- **Logo badge** in the navbar: 1.8 MB down to 29 KB (192×192), with the same look. It loads on every page, so every page gets faster. The original is kept in `media-originals/brand/`. Files: `public/brand/badge.png`, `src/components/Navbar.tsx` (declared size).
- **Link previews (WhatsApp, Facebook, X):** every trek and course with our own cover photo now has its own 1200×630 preview image under WhatsApp's 300 KB limit, with the corner watermark. That's 15 images, the largest 222 KB, in `public/og/`. Treks with stock or no photos use the branded default preview. `scripts/prepare-photos.mjs` builds them, so re-run it after changing a cover photo. Pages only point at a preview that exists (`src/lib/shareImage.ts`). Files: `src/app/treks/[id]/page.tsx`, `src/app/courses/[course]/page.tsx`.
- **Account pages:** `/login`, `/signup`, `/reset-password` and `/dashboard` now tell Google not to index them, and each has its own canonical address. Before, they inherited the home page's. `/login`, `/signup` and `/reset-password` were removed from `robots.txt` so Google can actually read that instruction. `/dashboard`, `/checkout` and `/admin` stay blocked. Files: new `layout.tsx` in those four folders, `src/app/robots.ts`.
- **Checks:** type-check clean, lint 0 errors, and the dev server serves the right tags and preview files.

### 19 Oct 2026: Favicon missing in Google results — live via `a42c960` on `main`; same change as `0e3f8ca` on `preview/trek-slideshows`
**What was wrong**
- Google shows a grey globe instead of the logo next to the site in mobile search. Google's favicon service had **no icon stored** for the domain (it returns 404).
- `/apple-touch-icon.png` wasn't an icon. It was a 3000×4000 JPEG of the night camp (moon and tent), there since August. Google reads `apple-touch-icon` as a favicon candidate and needs a square image. The same photo was also the icon iPhones used when someone added the site to their home screen.
- `/favicon.png` was a 237 KB, 484×484 file, and the manifest listed sizes that didn't match the files.

**Fix**
- `/apple-touch-icon.png` is now a real 180×180 PNG of the compass emblem on white (iOS turns transparent areas black).
- `/favicon.png` is now 192×192 (52 KB), made from the same emblem (`assets/favicon_circular.png`).
- The home page now declares all three icons with their real sizes: `/favicon.ico` (48 and 256 px), `/favicon.png` and the Apple icon. `site.webmanifest` sizes are corrected.
- **Files:** `adventure-travel/public/apple-touch-icon.png`, `adventure-travel/public/favicon.png`, `adventure-travel/public/site.webmanifest`, `adventure-travel/src/app/layout.tsx`.
- **Checks:** type-check and lint clean. The dev server's home page serves the three icon links, and each file returns 200 with the right type.
- **Takes effect only after deploy.** Then request indexing of the home page in Search Console. Google says favicon updates take "several days to several weeks".
- **Shipped to the live site as a hotfix:** commit `a42c960` on GitHub `main` (pushed 19 Oct, with the owner's permission). It contains only these four files, on top of `a630559`. It didn't need the Supabase variables, because the production-build guard only arrived in `9b522d5`. The same changes are still uncommitted on `preview/trek-slideshows`; commit them there too, and the later merge into `main` stays clean, since both sides make the identical change.
- **Update to the finding below:** the home page is now in Google (the owner saw it in mobile search on 19 Oct). It still shows the old title "Premium Himalayan Adventures…" because the live site is still `a630559`. The site name shows as "himalayanarcadventure.com" because the live site has no `WebSite` structured data; that is already fixed in `f8f83d3`.

### 19 Oct 2026: Why the site doesn't rank yet, and SEO fixes — `f8f83d3`, `cd4c2cf`, `6a82a5c` (branch `preview/trek-slideshows`, pushed 19 Oct)
**Findings**
- **The site isn't indexed yet.** The domain was registered on 30 Sep 2026, so it is 19 days old with no links pointing to it. Searching for the brand or `site:himalayanarcadventure.com` returns nothing. This is normal for a new domain, not a penalty.
- **Search Console:** Google Search Console is already verified (DNS record), and pages have real pre-rendered text.
- **Redirect:** the apex domain redirects to www with a *temporary* 307 redirect. It should be permanent; that's a Vercel setting, listed in TODO.
- **Full report:** `adventure-travel/docs/seo/2026-10-19-audit-and-plan.md`. It covers a realistic timeline, a competitor-gap table for 15 searches, a prioritised plan, Google Business Profile and backlink steps, content outlines and a social calendar.

**SEO fixes in code** (by the SEO/SMO agent)
- **Headings:** every page now has one `<h1>`. The preloader's "HIMALAYAN ARC" title was a second one.
- **Titles and descriptions:** rewritten to fit Google's length limits and to lead with the search people make. Example: "Kuari Pass Trek from Joshimath: 5 Days | Himalayan Arc". Prices and counts come from the trek data. This fixed the `/courses` text, which claimed "from Rs.30,000, all meals included".
- **Share previews:** images now always use full web addresses, so WhatsApp and Facebook previews work. Dropped the X (Twitter) handle because it is longer than X allows, and the Facebook and YouTube profile links because those pages don't load.
- **Structured data for Google:**
  - the business is described as a travel agency with the Joshimath address, both phone numbers and the Gurugram office
  - trek and course pages get breadcrumbs
  - **removed invented ratings**: the site-wide 4.8 from 692, the 4.9 from 150 on courses, and the made-up "100 reviews" fallback on treks.
- **Sitemap:** now includes Tungnath and Madhyamaheshwar, plus 87 of our own photos.
- **Trek and course pages put every tab in the page HTML.** Before, only the open tab was there, so Google couldn't see the itinerary, inclusions, packing list, terms or gallery. The visible text Google can read on a trek page went from about 500 words to about 2,360. The tabs look and behave the same, and photos in closed tabs still load only when opened.
- **`/treks` now lists all 21 treks in the page HTML.** Before, it shipped as an empty loading skeleton. Links that open the list pre-filtered (`?region=`, `?difficulty=`, `?search=`) still work.
- **Pages show immediately.** The first page load no longer starts invisible (`opacity:0`) waiting for JavaScript, and the three `loading.tsx` files are removed; in the static site they moved page content into a hidden block. Moving between pages inside the site still fades in.
- **Footer "Popular Treks"** now links our own Joshimath routes (Kuari Pass, Pangarchula, Dronagiri, Valley of Flowers, Panpatia Col, Kedarkantha), so no trek page is left without internal links.
- The two Panpatia Col photos are back in that trek's banner slideshow now that they're upright.
- **Files:** `src/app/treks/[id]/TrekDetailClient.tsx`, `src/app/courses/[course]/CourseDetailClient.tsx`, `src/app/treks/TreksPageClient.tsx`, `src/app/template.tsx`, `src/components/FooterV2.tsx`. Deleted: `src/app/loading.tsx`, `src/app/treks/[id]/loading.tsx`, `src/app/courses/[course]/loading.tsx`.
- **Checks:** type-check clean, lint 0 errors, 45/45 unit tests, and a production build (48 pages; the built Kuari Pass page contains the packing list and `/treks` links all 21 treks).
- **Files:** `src/components/Preloader.tsx`, `src/lib/seo.ts`, `src/app/layout.tsx`, `src/app/sitemap.ts`, `src/app/treks/[id]/page.tsx`, `src/app/courses/[course]/page.tsx`, and the `page.tsx` of /treks, /courses, /destinations, /activities, /contact and /faq.

**Protecting the site's content**
- `robots.txt` now blocks AI scraping bots (GPTBot, ClaudeBot, CCBot, Google-Extended, Bytespider, PerplexityBot, Amazonbot, Applebot-Extended, Meta). Google and Bing search crawling is unaffected.
- **Photos:**
  - All 125 photos are now web-sized: at most 1600px, with a small "© Himalayan Arc Adventure" mark in the corner.
  - Camera and GPS metadata are stripped.
  - Size went from 98 MB to 29 MB, which makes pages much faster.
  - Full-resolution originals moved to `media-originals/` (git-ignored, never published).
  - The two sideways Panpatia Col photos are now upright.
  - Re-run `node scripts/prepare-photos.mjs` after adding new photos.
  - The 35 videos are unchanged, because there is no video tool on this machine.
- `sharp` is now a declared dev dependency (it was already installed through Next).

**Backend**
- New one-command setup: `node scripts/setup-backend.mjs` (template `scripts/setup-backend.example.env`). From two tokens plus your Razorpay and email details, it:
  - reads the Supabase keys
  - runs the 5 SQL files in order
  - sets Supabase sign-in emails and redirect URLs
  - makes your account admin
  - writes every key into Vercel and `.env.local`.

  `--dry-run` checks the inputs without changing anything. It has only been tested in dry-run, because no Supabase or Vercel tokens are available yet.
- `supabase-schema.sql` is now safe to run more than once: each policy is dropped if it exists before being created.

**Tools installed on this computer (not in the repo)**
- `caveman` (shorter replies), `ponytail` (smallest-change coding style) and `agent-browser` (browser automation) skills.
- The `agent-browser` command line tool v0.39.1, with its own Chrome.

### 16 Oct 2026: Navbar redesign — `1be764a` (preview)
Committed as "Refactor code structure for improved readability and maintainability".
Made with the `impeccable` design skill, keeping the brand's own colours and fonts.
- **Fixed:** links no longer wrap onto two lines or run off the screen between 768 and 1300px. The full bar now appears from 1024px; below that, the slide-out menu.
- **Changed:**
  - Emoji removed from labels ("🏔️ Adventures", "⛷️ Courses").
  - "Adventures" is renamed **Treks**, and "Home" left the desktop bar (the logo links home).
  - The logo badge gets a "Himalayan Arc / Adventure" wordmark.
  - The accent colour moves from cyan to the site's emerald.
- **Added:**
  - **Treks mega-menu:** treks by region and difficulty (with counts), four featured treks with their own photos, days, altitude and "from" price, and a WhatsApp "ask our mountain experts" prompt.
  - A dark Activities dropdown, and an avatar account menu with My bookings, Admin (for admins) and Log out.
  - A sliding hover highlight on the links, off for visitors who prefer reduced motion.
- **Mobile menu:**
  - Same order as desktop.
  - Region and difficulty quick filters under Treks.
  - The main button is now "Talk to our mountain experts" (WhatsApp) instead of the Contact page; Contact stays in the list.
  - The currency picker shows in the bar on phones.
- **Files:** `adventure-travel/src/components/Navbar.tsx`, `adventure-travel/src/components/DesktopSearch.tsx` (now appears from 1024px, emerald accents).

### 16 Oct 2026: Repo housekeeping
- `.gitignore` now ignores `.specify/` (Spec Kit tooling) and `.claude/` (Claude Code skills and agents). `specs/` stays tracked, because the code links to those design docs. *(`1be764a`, preview)*
- Added this `CHANGELOG.md` and `TODO.md`, and a note in `CLAUDE.md` telling every Claude session to keep both current. *(uncommitted)*

### 16 Oct 2026: Tools for future work *(not in the repo)*
- **SEO/SMO agent** at `.claude/agents/seo-smo-strategist.md`. It audits SEO and social share previews, finds competitor gaps, plans content and social posts, and implements approved fixes, white-hat only. It's local, because `.claude/` is ignored.
- **`impeccable` design skill** installed for this user in `~/.agents/skills/impeccable`.

### 16 Oct 2026: Backend finished: admin, advance/balance payments, reminders, self-service — `c56f595` (preview)
**Backend**
- **Payments:**
  - `api/create-order.js` takes `{ bookingType, bookingId, kind }` with kind `advance` (30%, rounded up), `balance` or `full`. Amounts come from the booking's locked price, never the browser. It refuses cancelled, paid or refunded bookings (409) and quote requests (422). An unpaid order of the same kind is reused. Trek bookings made before prices were locked get priced from the catalog once, then locked.
  - The pricing rules live in `api/_lib/pricing.js` → `orderAmount()`, with unit tests.
  - `api/verify-payment.js` and `api/razorpay-webhook.js` both apply payments through the database's `apply_payment()` function (exactly once). Verify-payment also fetches the payment method for the receipt.
- **New `api/cron.js`:** runs daily at 09:00 IST via `vercel.json`. It sends balance reminders 7 days before and on the due date, retries failed emails (up to 3 attempts, plus any that were queued while SMTP wasn't set up) and counts overdue balances. Protected by `CRON_SECRET`.
- **New `api/account.js`:**
  - `claim`: attaches course bookings made while signed out to the account with the same *verified* email.
  - `delete`: anonymises the profile and booking contacts, keeps the payment records, and deletes the sign-in.
  - **Removed** `api/claim-bookings.js`, which `account.js` replaces.
- **API function count:** 8 (`account`, `bookings`, `create-order`, `cron`, `geo`, `rates`, `razorpay-webhook`, `verify-payment`). The Vercel Hobby limit is 12.

**For the business (admin)**
- `/admin/bookings`:
  - every trek, course and activity booking in one list, searchable by name, email, phone, reference or trek
  - filters for type, status, payment, start dates and "overdue only"
  - change a booking's status
  - "Record refund" with a confirmation step
  - a history drawer showing who changed what and when.
- `/admin/customers`: every account with its profile, emergency contact, bookings, payments and total paid.
- `/admin/payments`: every payment attempt (kind, method, status, failure reason), plus a "Failed emails" panel.
- Admin tabs on all admin pages. The activity feed now shows course bookings and admin status changes.

**For customers**
- **Checkout:** choose a **30% advance** (non-refundable, balance due 15 days before the start) or **full payment**. Only full payment is offered within 15 days of the start. Later, "Pay balance". The success message says what's left and when it's due.
- **Dashboard:**
  - total, paid, balance and due date, with an "Overdue" tag
  - "Pay now", "Pay balance" and "Quote requested"
  - cancel your own pending, unpaid trek or course booking
  - a cancellation-policy note on confirmed bookings
  - an emergency-contact reminder before a trek in the next 30 days
  - **Delete my account**: type DELETE to confirm.
- **Login:** "Forgot password?". New **/reset-password** page (hidden from search engines).
- **One-time notice** for visitors whose account or bookings were only ever saved in their browser by the old system. The old data is wiped, and the welcome chooser waits until after the notice.
- Payment terms now say the same thing everywhere: trek cost card "Pay 30% advance or in full", Terms & Conditions, and the cancellation policy.

**Other**
- Fixed the only lint error in the project (`LazyVideo.tsx`).
- Updated `CLAUDE.md` (backend architecture, `npm test`, `npm run catalog`, routes) and `.env.example` (SQL run order, which functions use each variable).
- Checks: 45/45 unit tests pass, the type-check is clean, lint has 0 errors, and a production build passes (48 static pages). Not yet run against a real database.

### 16 Oct 2026: Backend work in progress, plus trek-page slideshow — `fd980d5` (preview)
**Backend** *(started by another session, committed here)*
- Trek bookings now go through `api/bookings.js`, which prices and stores them on the server. The trek page shows a WhatsApp fallback if saving fails instead of a false "Sent!".
- Course bookings also post to `api/bookings.js`. **Removed** `api/course-bookings.js`.
- Activities page: an "ActivityRequestForm" saves activity requests to the customer's account (never priced or paid online).

**Site**
- Every trek page's banner is now a slideshow of that trek's gallery photos (videos skipped). Tall phone photos are shown whole over a blurred copy on wide screens. Treks with no photos still show the "no photo" panel. Two sideways Panpatia Col photos are kept out (`IMG_6013`, `IMG_6015`).
- The trek cost card and the mobile price bar show the "Joshimath to Joshimath" label.

### 16 Oct 2026: Trek photo slideshows and "Joshimath to Joshimath" pricing — `4fdc8c8` (preview)
- `/treks` header is a full-width slideshow of 9 real trek photos, each linking to its trek (new `WallpaperCarousel` component).
- Treks that start from a town show the price Indiahikes-style:
  - "**Joshimath to Joshimath**": Valley of Flowers, Pangarchula, Kuari Pass, Gupt Khal, Dronagiri, Mana Pass, Niti Pass and Rimkhim
  - "Delhi to Delhi": Tungnath.
- Where it shows: list cards, the printable itinerary and the page description for search engines. "What's included" says road transfers run from that town and back, and "not included" says getting to the town.

### 16 Oct 2026: Earlier work on the preview branch *(other sessions; not live yet)*
- `9b522d5` **Backend foundation**:
  - `supabase-payments-v2.sql`: payment state, amount paid, balance due date, payment kind, record retention, money-guard and audit triggers, `booking_status_events`, the `notifications` email outbox and `apply_payment()`.
  - `api/_lib/pricing.js` and `api/_lib/notify.js` (email outbox).
  - Vitest unit tests and the `npm test` script.
  - `vercel.json` cron and `CRON_SECRET`.
  - Removed the browser-only (localStorage) accounts.
  - A production build now refuses to run without the Supabase settings.
  - `WhatsAppFallback` component.
- `9c00e88` Room-sharing price tiers (Tungnath), printable itinerary, photo fallback.
- `6e1f881` "Where to today?" chooser; added the Tungnath and Madhyamaheshwar treks.
- `c2ac934` Prices shown in the visitor's local currency (IP-based, with a switcher). Charges are always INR.
- `411b73a` **Backend:** stored course bookings, course payments and profiles (`supabase-backend.sql`).
- `78271c1` Children's scholarship and group waiver on trek pages.

---

- **19 Dec 2026 · Cleaner sticky bars on trek and Snow School pages (phones)** (branch `claude/project-thread-fov8kt`, PR 8; owner report: "the Overview / Dates / Itinerary bar comes out of the padding").

## Released

### 15 Oct 2026 — `a630559` (live)
Three quick boxes on the trek cost card, per-trek inclusions, and the scholarships tab. Earlier history: `git log`.

---

## Backend tracker

### Database migrations
Run in this order, either with `node scripts/setup-backend.mjs` or in the Supabase SQL Editor. **Status: files 1–5 ran on 19 Oct 2026, and all 7 in their current versions on 5 Nov 2026, on Supabase project `sdhtgmlkzcknmeakxgdz`**, the only project so far; the owner hasn't said yet whether it's dev or production. Verified afterwards:
- 8 tables, all with row-level security, and 23 policies
- `apply_payment()` callable only by the server, not by browsers
- browsers can no longer insert trek bookings directly.

Below, ☑ marks the files run on that project.

| # | File | What it sets up | `sdhtgmlkzcknmeakxgdz` |
|---|---|---|---|
| 1 | `adventure-travel/supabase-schema.sql` | Profiles, trek and activity bookings, row-level security | ☑ 19 Oct |
| 2 | `adventure-travel/supabase-activity-payments.sql` | `is_admin()`, activity log, payments | ☑ 19 Oct |
| 3 | `adventure-travel/supabase-backend.sql` | Profile fields, course bookings, admin policies | ☑ 19 Oct |
| 4 | `adventure-travel/supabase-room-sharing.sql` | Room tier on trek bookings | ☑ 19 Oct |
| 5 | `adventure-travel/supabase-payments-v2.sql` | Advance/balance payments, audit trail, email outbox, `apply_payment()` | ☑ 19 Oct |
| 6 | `adventure-travel/supabase-departures.sql` | Batch calendar, seats left; (29 Oct) checkout seat hold `hold_trek_seats()` | ☑ 23 Oct · 29 Oct version ☑ 5 Nov |
| 7 | `adventure-travel/supabase-scale.sql` | Indexes, faster security rules, fixed search_path, explicit grants | ☑ 5 Nov |
| 8 | `adventure-travel/supabase-payment-guard.sql` | `apply_payment()` no longer overcharges or pays cancelled/refunded bookings; flags them "Needs refund". 24 Nov: also flags trek payments that land after the seat hold when the batch is full. 25 Nov: the same on daily (unlisted) dates, using the new `trek_bookings.seat_capacity` | ☑ 13 Nov · 24 Nov version ☑ 24 Nov · 25 Nov version ☑ 25 Nov |
| 9 | `adventure-travel/supabase-nationality.sql` | `nationality` (indian/foreign) on trek and course bookings; foreign nationals pay 3× | ☑ 20 Nov |
| 10 | `adventure-travel/supabase-date-seats.sql` | `trek_date_seats()` (seats taken per generated date, for the calendar) and a 3-argument `hold_trek_seats()` that limits unlisted dates to the trek's group size under a lock and records it in `seat_capacity` | ☑ 25 Nov (seat_capacity version ☑ 25 Nov) |

After running them, give the business account admin rights (snippet at the top of file 2), then sign out and back in.

### API functions (`adventure-travel/api/`, Vercel)
| Function | Purpose | Status |
|---|---|---|
| `bookings` | Create trek/course bookings with the price locked | Live (23 Oct) |
| `create-order` | Start an advance, balance or full payment; holds a trek group's seats for 15 min | Live (seat hold from 5 Nov) |
| `verify-payment` | Confirm a payment from the browser | Live (23 Oct) |
| `razorpay-webhook` | Razorpay's confirmation (the source of truth) | Live; webhook registered in Razorpay Test Mode (7 Nov), **Live Mode webhook not confirmed** |
| `account` | Claim signed-out bookings; delete account | Live (23 Oct) |
| `cron` | Daily reminders and email retries | Live (03:30 UTC daily) |
| Region | All functions | `bom1` (Mumbai) from 5 Nov; was `iad1` (US East) |
| `geo`, `rates` | Display currency | Live |
| ~~`course-bookings`~~, ~~`claim-bookings`~~ | Replaced by `bookings` and `account` | Removed |

### Environment variables (Vercel → Settings, and `adventure-travel/.env.local` for local work)
| Variable | Needed for | Set? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Accounts, bookings, dashboard. Production build refuses to run without them | ☑ local · ☑ Vercel Preview · ☑ Vercel Production (checked 29 Oct) |
| `SUPABASE_SERVICE_ROLE_KEY` | Every API function | ☑ local · ☑ Vercel Preview · ☑ Vercel Production |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Online payments (**Test Mode** keys) | ☑ local · ☑ Vercel Preview · ☑ Vercel Production |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `BOOKING_TO_EMAIL` | Booking, payment and reminder emails (Gmail) | ☑ local · ☑ Vercel Preview · ☑ Vercel Production |
| `CRON_SECRET` | Daily reminder job | ☑ local · ☑ Vercel Preview · ☑ Vercel Production |

### Testing status
| Check | Result |
|---|---|
| Unit tests (`npm test`) | 70/70 pass (5 Nov) |
| Type-check, lint | Clean; 0 lint errors |
| Production build | Passes (48 static pages) |
| End-to-end scenarios V1–V22 (`specs/001-persistent-backend/quickstart.md`) | 22 Dec: 20 of 22 pass on a private copy with a pretend Razorpay (`npm run test:backend` plus browser checks). V2 and V3 (Google sign-in) not run |
