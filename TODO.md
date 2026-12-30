# TODO

What's left, most urgent first. Tick items off here and record the change in [CHANGELOG.md](CHANGELOG.md).
**You** = the business owner (accounts, dashboards, decisions). **Dev** = code work Claude or a developer can do.
Last updated: 24 Nov 2026. On 24 Nov every open item was checked against the code and the list was rewritten: finished items were removed, duplicates merged and the rest ordered by priority. Finished work is recorded in the CHANGELOG.

## 0. Redesign ("Alpine Liquid Glass", Dec 2026)
- [x] ~~**Dev PR 1:** palette, glass materials, two fonts, floating glass navbar, framed hero with adventure finder, fewer home sections.~~ (18 Dec, branch `claude/project-thread-fov8kt`.)
- [x] ~~**Dev PR 2:** trek list filter sheet; glass booking bars; Snow School glacier colours and facts strip; phone glass dock.~~ Merged and live 18 Dec. (18 Dec, branch `claude/project-thread-fov8kt`.)
- [x] ~~**Dev PR 3:** compact footer, iOS-style phone menu, one page gutter, phone press and page motion.~~ (18 Dec, branch `claude/project-thread-fov8kt`.)
- [x] ~~**Dev PR 3**~~ merged and live 18 Dec.
- [x] ~~**Dev PR 4:** one side gutter and one vertical rhythm on every page; Kuari Pass scroll story removed from home.~~ (18 Dec, branch `claude/project-thread-fov8kt`.)
- [x] ~~**Dev PR 4**~~ merged and live 18 Dec.
- [x] ~~**You:** look at "The climb" (PR 5)~~ merged and live 18 Dec.
- [x] ~~**You:** merge PR 6 (climb steps through all 5 days)~~ merged and live 18 Dec.
- [x] ~~**You:** review PR 7~~ merged and live 19 Dec.
- [x] ~~**Dev PR 8:** trek and Snow School pages: section tabs inside the content edges with a sliding pill, compact booking bar, no Enquire tab on phones.~~ (19 Dec.)
- [x] ~~**Dev PR 7:** Treks menu row of all 21 treks with region and grade filter; "More treks like this" and the home Treks row as swipe rows of every trek; photo shimmer and failed-photo panel; press spring on buttons; shorter phone pages.~~ (19 Dec, branch `claude/project-thread-fov8kt`.)
- [x] ~~**Dev:** /treks on phones is still about 12,500 px.~~ (19 Dec: compact list with a List / Photos switch, 5,174 px.)
- [ ] **Dev (other thread):** the phone menu still lists Tours, Destinations, Courses, Activities; match the desktop labels (Snow School, Tours & Holidays, Camping, About) when that thread is done with the menu.
- [x] ~~**Dev polish PR 1:** trek page spec strip and one icon tone; emerald re-tinted to moss; Enquire tab icon-only on phones; one button rule; hero word follows the mouse.~~ (19 Dec, branch `claude/project-thread-thxto3`.)
- [x] ~~**Dev polish PR 2:** liquid-glass buttons and Enquire tab; FAQ and Contact on the dark page band; floating filter bars; Snow School cards; "3 / 20" slideshow counter; /tours row; climb copy shade.~~ (19 Dec, branch `claude/project-thread-thxto3`.)
- [x] ~~**Dev polish PR 3:** tap areas, 10–11 px label floor, Inter FAQ chips (PR 2), one home trek-browse fewer, glass play button on the course film, one eyebrow style.~~ (19 Dec, branch `claude/project-thread-thxto3`.)
- [ ] **You:** Vercel Web Analytics script 404s on every page (`/<id>/script.js`). Turn on Web Analytics in the Vercel project, or tell us to remove `<SiteAnalytics />`.
- [ ] **You: decide** whether "Contact" in the navbar should be a button (an enquiry action) instead of a link. Today the one lime button is "Book a trek".
- [x] ~~**Dev:** apply the rest of the 13 motion rules where the UI exists.~~ (19 Dec, PR 10: count-up, slide direction, undo; the rest explained in `docs/redesign/MOTION_SYSTEM.md`.)
- [ ] **Dev (other thread, after PR 10 merges):** use `DetailGallery` for the trek and course photo galleries; match the phone menu labels to the new desktop nav. (Moss occupancy chip, one icon colour for the key-fact tiles and the Enquire tab name were done in PR 12.)
- [ ] **Dev:** home is still about 12,500 px on phones and the finder sits below the first screen there; trek and tour pages have slow mobile LCP (5.7–6.4 s in Lighthouse); look at the hero image sizes.
- [x] ~~**Dev:** Apple motion and design rules: swipeable viewers, pull-to-close sheets, smooth press, native scrolling, focus rings, contrast setting.~~ (22 Dec, branch `claude/project-thread-39x2sw`.)
- [ ] **You:** try it on your own phone once it is on a preview link: swipe a trek gallery, pull the Enquire sheet down, open a tour photo and pull it down. Claude tested with simulated touches, not a real iPhone.
- [ ] **You:** on your iPhone, check that Start date and Group size sit side by side on a trek's Make Reservation tab. The overlap only happens in iPhone Safari, which Claude can't run.
- [ ] **You: decide** whether to keep the snowfall on Snow School heroes. The master prompt says no continuous background animation; it is light and stops off-screen and with reduce motion.
- [x] ~~**Dev:** Snow School "chill" theme (glacier chrome, light snowfall).~~ (19 Dec, PR 9.)
- [x] ~~**Dev (master prompt):** navbar labels, /treks on phones, gallery, motion rules, perf and a11y fixes, the six docs, 9-width screenshots.~~ (19 Dec, PR 10; status per section in `docs/redesign/CHECKLIST.md`.)
- [ ] **You:** Trek The Himalayas blocks automated browsers, so it isn't in the audit. If you want it compared, open it on your phone and laptop and send screenshots of its trek list and a trek page.
- [x] ~~**Dev:** /treks wide card uses the same layout and edges as the other cards.~~ (19 Dec, PR 11.)
- [x] ~~**Dev:** footer price line: currency and price list from location, small "Change" panel.~~ (19 Dec, PR 12.)
- [x] ~~**Dev:** swipeable photo gallery on trek and course pages; phone menu labels match the desktop nav.~~ (19 Dec, PR 13.)
- [x] ~~**Dev:** gallery video tiles show a still frame instead of shimmering.~~ (19 Dec, PR 14.)
- [x] ~~**Dev:** checkout and trek booking card restyled (lime Pay, forest Razorpay window, glacier Trek Cost card).~~ (19 Dec, PR 18.)
- [x] ~~**Dev:** trek reservation form shortened (two cards, group stepper, note folded) and every tab highlight made a sliding glass pill.~~ (19 Dec.)
- [ ] **You:** try a real checkout on the preview link (sign in, make a booking, open Pay) to see the new screens with live data; Claude could only check them with sample data.
- [ ] **You: decide** whether to add summer content for Auli (summer treks or camps from Auli). With it, the Snow School section could get the Winter / Summer switch from the reference; without it, it stays winter only.
- [ ] **You: decide** whether the hero sky should stay as photographed (deep blue) or get a light forest tint to match the palette. PR 1 leaves the photos untouched.

## 0b. AI search (22 Dec 2026)
- [x] ~~**Dev:** guides, quick answers, place records, official sources and internal links.~~ (22 Dec, branch `claude/project-thread-t1i5nw`; `adventure-travel/docs/seo/ai-search.md`.)
- [x] ~~**You: confirm** whether the course price includes the Auli chairlift.~~ (22 Dec: it does not. Course pages and the Auli guide now say so.)
- [ ] **You: confirm** the Joshimath–Auli cable car is still stopped. The courses promised cable car rides until 22 Dec.
- [ ] **You: decide** on altitude for Kuari Pass and Pangarchula: day 2 goes from Joshimath (1,875 m) to sleep at Khulara (about 3,360–3,390 m). The CDC advises against sleeping above 2,750 m after one day's climb. Offer an extra night on the way?
- [ ] **You: check** "the most training per day of any Indian snow school" (2-Week Snowboard Intensive). Nothing backs it up, so it should go unless you can prove it.
- [x] ~~**You: check the Rs.5,000 price** of the Mana Pass, Niti Pass and Rimkhim expeditions.~~ (22 Dec: confirmed right.)
- [ ] **You:** use the outreach pack (listicles, mentions, press). Nothing is sent for you.

## 1. Before real customers can pay (You)
- [ ] **You: privacy decisions from the 24 Nov audit** (Claude can build each once you choose):
  - **Minors:** sign-up and booking don't ask age. Under India's DPDP Act, a child's (under 18) data needs a parent's verifiable consent. Options: an "I am 18 or older" tick at sign-up and a note that minors book through a parent, or ask age per traveller.
  - [x] ~~**Download my data:** add a button on the dashboard that downloads your profile, bookings and payments as a file?~~ (24 Nov: built, on the dashboard and listed on /privacy.)
  - **How long to keep data:** email copies and old booking messages are kept forever now. Suggestion: clear email copies after 1 year, keep booking and payment records 8 years (Indian accounts rules).
  - **Passwords:** minimum is 6 characters; suggest 8 (also set in Supabase → Auth).
- [ ] **You (ask a lawyer):** review the privacy policy and terms for the DPDP Act (and GDPR if you take EU bookings): name a grievance contact, the retention periods above, and the deadlines in the data-breach plan (24 Nov: drafted in `adventure-travel/docs/security/data-breach-plan.md`; **You:** fill in the names and phone numbers in its first table, and keep a private copy).
- [ ] **You: switch Razorpay to live (real money, Google Pay included)** (24 Nov). Code is ready; only keys change. **Done 24 Nov:** live Key ID + Secret in Vercel Production, redeployed. **Still open:** regenerate the key (the secret was pasted in a chat), the live webhook + `RAZORPAY_WEBHOOK_SECRET` (step 3), and the real test payment (step 5). 1) Razorpay dashboard → finish account activation (KYC, bank account, website `www.himalayanarcadventure.com` approved). 2) Switch the dashboard to **Live Mode** → Account & Settings → API Keys → Generate live key (`rzp_live_…` + secret). 3) Live Mode → Webhooks → add `https://www.himalayanarcadventure.com/api/razorpay-webhook`, events `payment.captured`, `order.paid`, `payment.failed`, with a new secret. 4) Vercel → Settings → Environment Variables (Production only) → set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` to the live values → Redeploy. Keep test keys on Preview. 5) Make one small real booking with Google Pay, check it shows paid on /admin/payments, then refund it in Razorpay. (UPI/Google Pay must also be enabled for the account under Live Mode → Payment Methods.) Also decide whether to accept international cards (foreign nationals pay 3×).
- [ ] **You: upgrade Vercel to Pro (about $20 a month)** at the same time. Hobby is for non-commercial use only and pauses the site when a monthly limit runs out (around 10,000 visitors a month at today's page weight).
- [ ] **You: make the GitHub repo private.** GitHub → `YuvrajBhardwaj/adventure-travels` → Settings → General → Danger Zone → "Change visibility" → Private. Today anyone can download the code, photo originals and business documents. Vercel still deploys from a private repo.
- [ ] **You: rotate the Gmail App Password** (it was shared in chat on 23 Oct), then give Claude the new one for `.env.setup` and Vercel.
- [ ] **You: Supabase → Authentication:** turn on leaked-password protection and check the minimum password length.
- [ ] **You: answer for the Privacy and Terms pages:** does **support@himalayanarcadventure.com** exist (several pages use it)? Which email takes cancellations? How long are booking records kept? Who is the grievance contact (DPDP Act)? Are guest names shared with hotels, permit offices or trek leaders?

## 2. Dev: high
- [ ] **Test with real Razorpay:** cards and net banking in the real Razorpay window, the back button from it, and V2 and V3 (Google sign-in). (22 Dec: the rest of V1–V22 passes on a private copy with a pretend Razorpay; `npm run test:backend`, results in [quickstart.md](specs/001-persistent-backend/quickstart.md).)
- [ ] **You: one real Google Pay payment on a phone** (22 Dec). Book 1 person, choose "Pay … with UPI", Google Pay, 30% advance; then refund it in Razorpay. It proves UPI is on in the live Razorpay account. Also tap "Pay with Google Pay" under "Pay directly by UPI" on an iPhone and an Android phone: UPI apps may refuse links to a personal UPI ID, and then only the QR code should stay.
- [ ] **You: is `kuldeeprawat18081984-1@oksbi` the right UPI ID** for direct payments? (22 Dec)
- [ ] **Dev: let admins record a direct UPI payment** (22 Dec). Today an admin can only set the booking to Confirmed; the amount paid stays 0 and the customer still sees "unpaid". Needs a small database function.
- [ ] **Dev P1: 3% surcharge on card payments** (the owner chose to charge it). Needs Razorpay customer-fee settings, showing the fee before payment, and `apply_payment()` accepting the fee-inclusive amount. Until then the terms mention 3% but checkout doesn't charge it.
- [x] ~~**Dev: lighter home hero layers.**~~ (24 Nov: re-compressed, 1.49 MB → 0.99 MB for all 4 slides. 800 px copies wouldn't help: on a phone the hero is ~1,070 CSS px wide, so 800 px would look blurry.)
- [ ] **You: hero slideshow on phones:** show 2 slides instead of 4 to cut the phone download further (about 0.9 MB at start now), or keep it?
- [ ] **You: check which Razorpay keys production uses.** 24 Nov: on the live site, checkout worked under the new Content-Security-Policy (sign-in, booking, Razorpay window, card checks, bank redirect, failed-payment record), but netbanking opened HDFC's **real** login page and both Razorpay test cards were refused, so production looks like it has **live** keys. Claude stopped there; no money moved. If live is intended, make one small real payment and refund it; if not, put the test keys back in Vercel Production. A TEST booking from checkout-test@himalayanarcadventure.com (Kuari Pass, 20 Jan 2027, unpaid) is on /admin/bookings: cancel it. That test account can be deleted in Supabase → Authentication.
- [ ] **You: check the course inclusions copy (24 Nov).** 1) The equipment cards still say helmets are included, but your new text lists only skis, snowboards, boots and poles. Are helmets included? 2) Does the Backcountry course also stay in the Swiss cottage, with heaters and local support? It's unchanged for now. 3) The popups appear only after a tap, so search engines don't see their text (each card's short line is in the page).

## 3. Dev: medium
- [x] ~~Content-Security-Policy header.~~ (24 Nov, `vercel.json`; enforced after a browser test with no violations.)
- [x] ~~From the 18 Nov test report (`adventure-travel/docs/ux-qa/2026-11-18-test-report.md`): cap seat holds per user; one open advance order per booking; the sticky booking card is taller than some screens; return focus after the lightbox and popups.~~ (25 Nov, all four, no database change. A database rule that makes a second open order impossible is optional extra safety; say if you want it.)
- [x] ~~Phones: the mobile menu doesn't cover the page (booking bar and WhatsApp button show through); the season stat card wraps to 3+ lines; up to three floating buttons on trek pages (booking bar, WhatsApp, Enquire tab).~~ (25 Nov, checked at 390 px: the menu sheet covers everything, trek pages float only the booking bar and the Enquire tab, the stat cards fit.)
- [x] ~~Count bookings on generated daily dates, so a busy day turns "Filling fast"/"Full" by itself.~~ (25 Nov: `supabase-date-seats.sql`, applied to Supabase with the owner's OK.)
- [x] ~~Cookieless Vercel Web Analytics.~~ (25 Nov: added, with query strings stripped and /admin skipped; /privacy updated.)
- [ ] **You: switch on Analytics in Vercel** → Project `adventure-travels` → Analytics tab → Enable (free on Hobby, within its monthly limit). Until then the site sends nothing and the numbers stay empty.
- [ ] Signed-in browser tests (dashboard, checkout, admin) once there is a test account; maybe run `npm run test:e2e` on every push with GitHub Actions.
- [ ] Shrink the hero videos and the 35 trek videos to small MP4/WebM, and replace the Video band poster that has a burned-in caption. Needs ffmpeg (`winget install ffmpeg`).
- [x] ~~Cut background link prefetching (about 55 requests per desktop home visit) to save Vercel quota.~~ (25 Nov: links prefetch on hover, touch or focus instead of when they scroll into view; `src/components/Link.tsx`.)
- [ ] Before about 1,000 customers: move admin search into the database (the lists load at most 500 bookings per type and 1,000 customers).

## 4. Decisions and content from you
**What would make buyers choose us (22 Dec 2026)**
- [x] **Google reviews link**: added 22 Dec 2026, removed from the whole site 30 Dec 2026 (owner). The contact page still uses the listing for directions.
- [ ] **Google listing (You):** fix the name's spelling ("Himalyan" → "Himalayan") and confirm which Google account manages it.
- [ ] **Camping:** a starting price, the months each camp runs and the group size for Auli, Joshimath, Tapovan, Niti and Malari. /camping says "we quote each one" until then, and describes camp comforts from the trek FAQ: confirm they apply.
- [ ] **Snowboard and backcountry courses:** does the price include stay and meals? The ski courses list both prices; these show one.
- [ ] **GST:** checkout charges the listed price and adds no tax line, but the refund terms say "5% GST is non-refundable". Is GST included in the listed price? If yes, we can say "GST included", a clear edge over Indiahikes and Trek The Himalayas, which add 5%.
- [ ] **Trek leaders:** names, photos and certificates to publish.

**Treks and prices**
- [ ] **Kuari Pass and Pangarchula itineraries:** both start and end with the Rishikesh ↔ Joshimath drive (Kuari 5 days, Pangarchula 6), which only the Rishikesh/Haridwar/Dehradun package includes. How many days do the Joshimath-only packages run?
- [ ] **The other Joshimath treks:** day 1 of 5 itineraries is still "Drive Rishikesh to Joshimath" while the price is "Joshimath to Joshimath". Is that drive included, extra, or on request? Which treks get a Rishikesh/Haridwar/Dehradun package, and at what price?
- [ ] **Confirm Rishikesh/Haridwar/Dehradun rates:** Kuari Pass triple Rs.8,499 / double Rs.9,000; Pangarchula double Rs.11,000 / triple Rs.10,499.
- [ ] **Placeholder price:** Bhrigu Lake still shows Rs.5,000 (Mana Pass, Niti Pass and Rimkhim were confirmed on 22 Dec). Also the Nanda Devi campsite height.
- [ ] **Season windows** in `adventure-travel/src/data/trekSeasons.ts` (e.g. should Roopkund or Satopanth run daily instead of weekly; the 3-day / 21-day booking notice), and whether to delete the old seeded Saturday dates that fall outside the new windows (a live database change).
- [ ] **Kuari Pass Day 4** if the group turned back to Khulara on Day 3: walk out to Joshimath, or retry the pass?
- [ ] **Claims Claude can't check:** "Certified Instructors … international certifications" (/courses), "Every activity is guided and insured" (/activities), "trained to recognise AMS" and the Gamow bag (home), "Level 4 Pro" (snowboard course), the softened safety FAQ, the backcountry ski claims in `courses.ts`, and the foreign-national price wording. Keep only what's true.
- [ ] **18 Nov test report questions:** what the 90% refund is calculated on; Tungnath trek vs Chopta tour page. (The other 7 are covered by items in this list.)

**Courses**
- [ ] Can a ski/snowboard course start on any day of the season, or only on fixed intake days?
- [ ] **December batches:** the terms say customers pay only after you confirm the batch, but checkout lets them pay straight away. Take December bookings as enquiries only, or have Claude block online payment for December batches until 7 days before the start?
- [ ] No-snow refunds are manual: refund in the Razorpay dashboard, then mark the booking refunded on /admin/bookings. Direct UPI payments are manual too: mark them paid on /admin after the customer's screenshot.

**Auli Winter Escape**
- [ ] Deluxe Package: which hotel, what else differs, and the price per person (it shows "Price on request").
- [ ] Prices for 7, 8, 9 and 11+ people (the page says "message us").
- [ ] Do the trek cancellation and payment terms apply to the Auli tour, or does it need its own?
- [ ] The second number (+91 86505 61564) and the Gmail address appear only on this page. Should they go site-wide?
- [ ] Chopta group offers like Auli's? (Today it has only room-sharing prices.)

**Photos**
- [ ] Chopta & Tungnath → `adventure-travel/public/assets/tours/tungnath/`; Madhyamaheshwar. Both show the no-photo panel.
- [ ] The 9 treks on stock or no photo: Brahmatal, Roopkund, Kalindi Khal, Gupt Khal, Nanda Devi Base Camp, Mana Pass, Niti Pass, Rimkhim (its cover is the Matterhorn: replace it first), Madhyamaheshwar.
- [ ] A landscape cover for Kuari Pass (it opens on a group selfie).
- [ ] Optional: more Auli photos (Gorson Bugyal, the lake, the stays); (24 Nov: IMG_6412 and the Auli drop are on the site; the two Auli videos need ffmpeg first); facts for Chenab Lake if you want it added.
- [ ] Real Google reviews and trek videos when you have them; late-arrival rule, gear rental prices and reporting times per departure.

**Coupon codes** (design: `specs/003-coupons/design.md`)
- [ ] **You:** answer the 8 questions in §9: 10% or 20% and the rupee cap; courses too?; exclude offline customers?; per booking; partner commission; reuse after a refund; the 48-hour payment window; loyalty code %, validity and how codes are issued.
- [ ] **Dev:** then build it in the 5 phases of design §4; **You:** approve `supabase-coupons.sql` on the live database after the dry-run.

**Other choices**
- [ ] Signed-out visitors: go straight to WhatsApp with the booking details, or keep sign-up first (the form is kept)? The traffic plan recommends WhatsApp first.
- [ ] Newsletter: Subscribe opens an email to you today. Want a real list (Brevo or Mailchimp)?
- [ ] Booking-boost ideas: sticky Pay bar on phones, WhatsApp on every trek card, a balance-due banner on the dashboard, a trust line under the hero buttons. Say which to build.

## 5. Off-site (You)
- [x] ~~**You: finish Google Analytics**~~ (22 Dec: account and web stream created under himalayanarcadventure@gmail.com, Enhanced measurement off, Measurement ID in the code.) It starts collecting once PR 21 is merged.
- [ ] **You:** after PR 21 is live, open the site, tap "Allow", and check that Analytics → Realtime shows your visit.
- [ ] **You or Claude:** a few days after GA is live, mark `generate_lead`, `booking_request` and `purchase` as key events, and link Search Console to the property.
- [ ] **You:** add `utm_` tags to links in Instagram and YouTube posts (example in `adventure-travel/docs/seo/google-analytics.md`).
- [ ] **You: after the 26 Nov Google description is deployed**, Search Console → URL Inspection → home page → Request indexing, so the new search snippet shows sooner.
- [ ] **Google Search Console:** submit `https://www.himalayanarcadventure.com/sitemap.xml`; request indexing for the home page (also refreshes the favicon), `/treks`, `/tours`, `/courses`, `/activities`, `/treks-from-joshimath`, `/winter-treks-uttarakhand` and the top 5 trek pages.
- [ ] **Google Business Profile:** exists. Add 20+ real photos and ask for a review after every batch.
- [ ] The rest of `adventure-travel/docs/seo/2026-10-21-traffic-and-bookings-plan.md`: Instagram reels linking to trek pages, WhatsApp Business, listings on Thrillophilia, TripAdvisor and JustDial; recreate the Facebook and YouTube pages if you want them linked.
- [ ] After tour changes go live, check a tour link's preview in WhatsApp (or the Facebook Sharing Debugger).
- [ ] Clean-up: delete `C:/Users/yuvra/dev/adventure-travels-3d` (the old 3D experiment).

## 6. Later (Dev, when wanted)
- [ ] Trek guides (how to reach, best time, winter, Inner Line Permit) to replace the 3 placeholder story articles (`stories.ts`), or drop the stories section. (25 Nov: `/guides` started with "Kuari Pass Trek Guide" and "How to Reach Joshimath", built from `src/data/guides.ts`. Next: Inner Line Permit (**You:** documents, office, processing days), Valley of Flowers, winter treks; then point the home story cards at the guides.)
- [ ] **You:** after the guides go live, Search Console → URL Inspection → request indexing for `/guides/kuari-pass-trek-guide` and `/guides/how-to-reach-joshimath`.
- [ ] Booking flow: review step with a "seats held 14:59" timer; traveller details per person and an emergency contact; confirmation page with a PDF voucher; My Trips tabs with a refund preview and date-change request; add-ons (pickup, gear rental, insurance: **You** say which and at what price; is GST charged on top?).
- [ ] P2: trek finder and "Find my trek" call to action; next departure on trek cards; group total in the booking form; safety badges by the booking panel; Women Trekkers link; Lighthouse and accessibility pass.
- [ ] P3: compare treks; readiness check; packing list; self-service date change; vouchers and waitlist in the dashboard.
- [ ] Auli online booking and payment, once the group rules are in the price catalog.
- [ ] Before traffic grows: move email from Gmail (about 500 a day) to a transactional sender (Brevo, Resend, SES, ZeptoMail); consider Supabase Pro ($25 a month) for daily backups.
- [ ] **You: switch on "Continue with Google"** (19 Dec; the button is hidden until this is done). 1) Google Cloud Console → APIs & Services → OAuth consent screen: app name Himalayan Arc Adventure, authorised domain `himalayanarcadventure.com`, publish to Production. 2) Credentials → Create OAuth client ID → Web application; authorised JavaScript origin `https://www.himalayanarcadventure.com`; authorised redirect URI `https://sdhtgmlkzcknmeakxgdz.supabase.co/auth/v1/callback`. 3) Supabase → Authentication → Sign In / Providers → Google → enable, paste Client ID and Client Secret, save. 4) Supabase → Authentication → URL Configuration: Site URL `https://www.himalayanarcadventure.com`, redirect URLs include `https://www.himalayanarcadventure.com/dashboard`.
- [ ] Optional: a full Nuclei / OWASP ZAP scan of a preview.
