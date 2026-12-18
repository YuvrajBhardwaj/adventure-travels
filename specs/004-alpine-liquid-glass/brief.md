# Alpine Liquid Glass: design brief (condensed from the owner's ChatGPT brief, 18 Dec 2026)

Source: a ChatGPT design brief the owner shared on 18 Dec 2026 (its UI/UX answer), condensed here.

## Direction
Premium outdoor brand, not a trek catalogue or AI template. Borrow competitors' (Indiahikes, Trek The Himalayas) *usability* (discovery by month, difficulty, season, duration, region; filters), not their look. Glass is a functional layer for nav and controls only, never on every card. Photography stays dominant.

## Tokens proposed
Deep Alpine #071C15 · Forest Green #12382A · Emerald Moss #28644C · Sage Mist #B4C8BA · Snow White #F5F7F3 · Glacier Mint #D8EFE5 · Pine Black #101A16 · Alpine Lime #CBE88B (primary actions, sparingly) · Stone Grey #87938C.
Forest = brand foundation; off-white for long reading; avoid all-dark pages and neon. Check contrast.

## Glass materials (3)
- Glass Clear: floating nav over photos.
- Glass Forest: adventure search, segmented controls, dropdowns, floating booking controls (demo: rgba(18,56,42,.35), blur 20px, saturate 150%, 1px white/25 border with brighter top edge, inset highlight).
- Glass Glacier: snow school only.
backdrop-filter with solid fallbacks; no animated blur.

## Type
Max two families. Suggested Manrope + Playfair Display (an editorial serif); tabular numerals for prices. Fewer uppercase eyebrow labels.

## Patterns
1 floating glass navbar that compacts on scroll · 2 cinematic hero with glass "adventure finder" (activity, month, level → real results) · 3 experience entry points (treks, snow school, tours, camping) in varied editorial proportions · 4 photo-first cards (name, duration, location, difficulty, price; info visible without hover) · 5 one scroll-story sequence only · 6 interactive elevation/route on trek pages (no invented data) · 7 mobile glass action dock (explore, search, contact) · 8 filters with counts, reset, mobile filter sheet · 9 detail pages: sticky booking summary desktop, compact mobile action bar · 10 snow school glacier variant.

## Motion
Button 120–180ms, dropdown 200–300, nav 250–350, card 250–400, reveal 400–650, hero 600–1000. Transform/opacity only. No scroll hijack, custom cursor, loading screens, bouncing, floating blobs, continuous background animation. Respect reduced motion.

## Remove ("AI slop")
Repetitive 3-column blocks, bento overuse, too many pills, random gradients, glowing borders, decorative icons/stats, eyebrow labels everywhere, too many rounded containers, too many competing homepage sections.

## Out of scope
Business logic, prices, backend, payments, content rewrites, SEO overhaul. No auto deploy.

## Reference images (sent 18 Dec 2026, not in the repo)
- hero-framed-photo.png: hero photo in a large rounded frame floating over a blurred copy of itself; big sans headline bottom-left, one bright green pill CTA, white pill "Book" in nav. (Its "4.8 / 220+ reviews" badge is not usable: no invented ratings.)
- green-glass-controls.png: the material. Forest/lime-tinted translucent pills and circles, brighter top edge, soft inner glow, white icons. Use for finder, segmented controls, mobile dock.
- snow-hero-conditions.png: ski hero with Winter/Summer pill toggle in nav, huge tracked title, conditions strip along the bottom. For Snow School: season toggle + facts strip from real data only.
- palette.png, patterns.png: the palette and patterns 01–03 above.

## Plan
- **PR 1 (shared look + home):** palette tokens, glass materials, two font families, floating glass navbar, framed hero with the adventure finder, fewer home sections (Skills Academy and camping on /activities, restricted-area treks on /treks, "how it works" on /faq), unused decorative CSS removed.
- **PR 2 (inner pages):** trek list filter sheet + filters in the URL, glass booking bars on trek and course pages, Snow School glacier colours and facts strip from real data, phone glass dock replacing the floating WhatsApp and search buttons. The Winter/Summer switch waits for real summer content.
