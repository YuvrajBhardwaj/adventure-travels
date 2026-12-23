# AI search: how the site covers each technique

Yuvraj's list of 11 techniques (22 Dec 2026), what we do for each, and what we don't. The goal: when someone asks ChatGPT, Gemini, Perplexity or Google's AI about these treks or Auli skiing, our pages are easy to find, understand and quote.

**The limit to keep in mind.** [Google's own guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) says AI search uses normal SEO: no special schema, no `llms.txt`, no cutting text into chunks. It also says that mass-producing pages for query fan-outs breaks its spam policy, and that inauthentic mentions don't help as much as people hope. So we add a page only when it answers a real question with our own facts.

| # | Technique | On the site | Where |
|---|---|---|---|
| 1 | Query fan-outs | One guide per cluster of related questions, not one page per question | `src/data/guides.ts` |
| 2 | Schema | Organization (map listing, what we sell), trips, courses, articles with `about` and `citation` | `layout.tsx`, detail pages |
| 3 | Outbound links (OBLs) | Links to official pages beside the fact, plus a Sources list; a test fails if a link isn't listed | `sources` in `guides.ts` |
| 4 | Entity stacking | Places tied to their public records; same name, address and phone everywhere | `src/data/places.ts` |
| 5 | Non-branded mentions | Off-site, owner's work | outreach pack |
| 6 | Citation seed sites | Off-site, owner's work | outreach pack |
| 7 | Semantic content network | Guides, treks, courses and hubs about the same place link to each other | `related`, `guidesAbout()` |
| 8 | Passage optimization | Question headings with the answer first; "Quick answers" on every trek page | `src/data/trekAnswers.ts` |
| 9 | Semantic triples | Full sentences that name the subject ("The Kuari Pass Trek takes 5 days…"), never "It takes…" alone | `trekAnswers.ts` |
| 10 | Third-party listicles | Off-site, owner's work. Never publish a "best companies" list that ranks us | outreach pack |
| 11 | Press syndication | Off-site, owner's work. Use it for real news only | outreach pack |

## Rules
- A fact from outside `src/data` needs a link to its source and a `sources` entry. Re-check them when `updated` changes.
- `sameAs` only for a page about exactly that place. Kuari Pass, Brahmatal and Pangarchula had no Wikipedia article on 22 Dec 2026.
- No rating in schema or copy until the owner explains the reviews that name another company.
- Re-check each season: the Joshimath–Auli ropeway, the permit portal, and the protected-area rule for foreign nationals.

## Checking results
Ask the same questions every month in ChatGPT, Gemini, Perplexity and Google AI Mode, signed out. Note whether we are named, whether our page is linked, and who is cited instead. The question list is in the outreach pack. AI answers vary between runs, so look at the trend and not at one answer.
