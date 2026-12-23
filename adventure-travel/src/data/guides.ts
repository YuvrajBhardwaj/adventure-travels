import { treks, type Trek } from "./treks";
import { DEPARTURE_CALENDAR, MONTH_HIGHLIGHTS } from "./trekSeasons";
import { courses } from "./courses";
import { SKI_TERMS } from "./cancellationPolicy";
import { longestTrekDay } from "./trekPackage";
import { dayMonth, inr, metres } from "./format";
import type { PlaceKey } from "./places";

/**
 * Long-form guides (/guides/<slug>), written for searches like "kuari pass" and "how to reach
 * Joshimath". Every fact comes from the site's own data (treks.ts, trekSeasons.ts, the FAQ and
 * the contact page) or is computed from it, so prices, altitudes and days stay in step with the
 * trek pages. A fact from outside the site needs a link to its source, listed in `sources`.
 *
 * Text may contain [label](/path) or [label](https://…) links; the guide page turns them into links.
 */

export type GuideBlock =
  | { p: string }
  | { list: string[] }
  | { steps: { title: string; text: string }[] }
  | { table: { head: string[]; rows: string[][] } };

export interface GuideSection {
  id: string;
  heading: string;
  blocks: GuideBlock[];
}

export interface Guide {
  slug: string;
  /** The h1, and the start of the Google title. */
  title: string;
  /** Extra words for the Google title, used while it fits in 60 characters. */
  titleDetails: string[];
  description: string;
  /** One-paragraph answer at the top: what someone searching wants to know first. */
  summary: string;
  image?: string;
  imageAlt?: string;
  /** Trek the guide is about; its page links back here. */
  trekSlug?: string;
  /** The day it first went live. */
  published: string;
  updated: string;
  sections: GuideSection[];
  /** Real places the guide is about, for structured data. */
  about: PlaceKey[];
  /** Official or public pages behind facts that aren't ours, shown at the end. */
  sources?: { label: string; url: string }[];
  /** The next pages to read. */
  related: { label: string; href: string }[];
  /** public/og image name, when it isn't `guide-<slug>` or the trek's. */
  share?: string;
}

const ft = (m: number) => Math.round(m * 3.28084).toLocaleString("en-IN");
const m = (n: number) => n.toLocaleString("en-IN");

const MONTH_ORDER = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;
const MONTH_LONG: Record<string, string> = {
  Jan: "January", Feb: "February", Mar: "March", Apr: "April", May: "May", Jun: "June",
  Jul: "July", Aug: "August", Sep: "September", Oct: "October", Nov: "November", Dec: "December",
};

function trek(slug: string): Trek {
  const t = treks.find((x) => x.slug === slug);
  if (!t) throw new Error(`guides.ts: no trek "${slug}"`);
  return t;
}

const ROPEWAY_SOURCE = "https://pib.gov.in/PressReleasePage.aspx?PRID=1890113";
const AULI_SOURCE = "https://chamoli.gov.in/tourist-place/auli/";
const CDC_SOURCE = "https://www.cdc.gov/yellow-book/hcp/environmental-hazards-risks/high-altitude-travel-and-altitude-illness.html";

// ---------------------------------------------------------------- Kuari Pass

const kuari = trek("kuari-pass");
const kuariCal = DEPARTURE_CALENDAR["kuari-pass"];
const kuariMonths = MONTH_HIGHLIGHTS["kuari-pass"] ?? {};
const kuariFrom = Math.min(...(kuari.packages ?? []).map((p) => p.price), kuari.price);
const longestDay = [...kuari.itinerary].sort((a, b) => (b.hours ?? 0) - (a.hours ?? 0))[0];
const kuariNotes = kuari.itinerary.filter((d) => d.note);

const KUARI: Guide = {
  slug: "kuari-pass-trek-guide",
  title: "Kuari Pass Trek Guide",
  titleDetails: ["Season, Cost"],
  description: `Kuari Pass (${m(kuari.maxAltitude)} m) in Uttarakhand: best time to go, the ${kuari.days}-day itinerary from Joshimath, cost from ${inr(kuariFrom)}, difficulty, snow months and what to pack.`,
  summary:
    `Kuari Pass is a ${m(kuari.maxAltitude)} m (${ft(kuari.maxAltitude)} ft) pass in the Garhwal Himalaya of Uttarakhand, on Lord Curzon's old trail above Joshimath in Chamoli district. ` +
    `Our trek takes ${kuari.days} days, is graded ${kuari.difficulty.toLowerCase()}, and runs ${kuari.bestSeason.replace("–", " to ")}. ` +
    `From the top you see Nanda Devi, Dronagiri, Changabang, Trishul, Kamet and Neelkanth. It costs from ${inr(kuariFrom)} per person, Joshimath to Joshimath.`,
  image: kuari.image,
  imageAlt: "Trekkers on the Kuari Pass trail above Joshimath",
  trekSlug: kuari.slug,
  about: ["kuari-pass", "joshimath", "auli"],
  related: [
    { label: "Kuari Pass, Kedarkantha or Brahmatal?", href: "/guides/kuari-pass-vs-kedarkantha-vs-brahmatal" },
    { label: "How to reach Joshimath", href: "/guides/how-to-reach-joshimath" },
    { label: "Winter treks in Uttarakhand", href: "/winter-treks-uttarakhand" },
  ],
  published: "2026-11-25",
  updated: "2026-11-25",
  sections: [
    {
      id: "at-a-glance",
      heading: "Kuari Pass at a glance",
      blocks: [
        {
          table: {
            head: ["", ""],
            rows: [
              ["Highest point", `${m(kuari.maxAltitude)} m (${ft(kuari.maxAltitude)} ft), the pass`],
              ["Duration", `${kuari.days} days, Rishikesh to Rishikesh (Joshimath to Joshimath is shorter)`],
              ["Difficulty", kuari.difficulty],
              ["Starts from", `${kuari.startsFrom}, Chamoli district, Uttarakhand (${m(kuari.itinerary[0].altitude)} m)`],
              ["Best season", kuari.bestSeason],
              ["Group size", `Up to ${kuari.groupSize} trekkers`],
              ["Cost", `From ${inr(kuariFrom)} per person`],
            ],
          },
        },
      ],
    },
    {
      id: "best-time",
      heading: "Best time for the Kuari Pass trek",
      blocks: [
        {
          p:
            `Groups leave every day from ${dayMonth(kuariCal.windows[0][0])} to ${dayMonth(kuariCal.windows[0][1])}. ` +
            "We don't run it in July and August, the monsoon months. " +
            "What each month is like:",
        },
        {
          table: {
            head: ["Month", "What to expect"],
            rows: MONTH_ORDER.filter((mo) => kuariMonths[mo]).map((mo) => [MONTH_LONG[mo], kuariMonths[mo] as string]),
          },
        },
        {
          p:
            "For snow, go from December to March. For the clearest mountain views, go in October and November. " +
            "In April and May the rhododendron forest below Khulara is in flower. See all our [winter treks in Uttarakhand](/winter-treks-uttarakhand).",
        },
      ],
    },
    {
      id: "itinerary",
      heading: `Kuari Pass itinerary (${kuari.days} days)`,
      blocks: [
        { steps: kuari.itinerary.map((d) => ({ title: `Day ${d.day}: ${d.title}`, text: `${d.description} Altitude: ${m(d.altitude)} m.` })) },
        {
          p:
            `The Rishikesh drive on day 1 and day ${kuari.days} is part of the Rishikesh, Haridwar or Dehradun package. ` +
            "If you choose the Joshimath package, you meet the group in Joshimath and the trek ends there.",
        },
      ],
    },
    {
      id: "cost",
      heading: "Kuari Pass trek cost",
      blocks: [
        { p: "Prices are per person, and depend on where you join and how many share a room:" },
        {
          table: {
            head: ["Join at", "Room", "Price per person"],
            // `from` and `sharing` are optional on a package: fall back to the start town and the label.
            rows: (kuari.packages ?? []).map((p) => [p.from ?? kuari.startsFrom ?? "", p.sharing ?? p.label, inr(p.price)]),
          },
        },
        {
          p:
            "You can pay 30% now to hold your place and the rest before the trek, or pay in full. " +
            `What's included and what isn't is listed on the [Kuari Pass trek page](/treks/${kuari.slug}), together with live dates. ` +
            "Our [cancellation policy](/cancellation-policy) explains refunds.",
        },
      ],
    },
    {
      id: "difficulty",
      heading: "How hard is the Kuari Pass trek?",
      blocks: [
        {
          p:
            `It's graded ${kuari.difficulty.toLowerCase()}. The longest day is day ${longestDay.day}, about ${longestDay.hours} hours on foot, ` +
            `climbing to the pass and coming down to camp. The first trekking day climbs about ${m(kuari.itinerary[1].altitude - kuari.itinerary[0].altitude)} m from Joshimath to Khulara.`,
        },
        {
          p:
            "You don't need trekking experience, but you should be able to walk 5–6 hours a day with a daypack. Start walking, jogging or climbing stairs a few weeks before. " +
            "Our [FAQ](/faq) covers fitness and beginner treks in more detail.",
        },
        {
          p:
            "Altitude sickness (AMS): our trek leaders check everyone each day, including oxygen level and pulse. If someone shows symptoms (headache, nausea, dizziness), " +
            "they stop going higher, and if they don't improve, they go down with a member of our staff.",
        },
      ],
    },
    ...(kuariNotes.length
      ? [
          {
            id: "weather",
            heading: "When the weather changes the route",
            blocks: [{ list: kuariNotes.map((d) => `Day ${d.day}: ${d.note}`) } as GuideBlock],
          },
        ]
      : []),
    {
      id: "packing",
      heading: "What to pack",
      blocks: [
        {
          list: [
            "Waterproof trekking shoes with ankle support",
            "3 warm layers: thermal inner, fleece jacket, waterproof outer shell",
            "Moisture-wicking trek pants",
            "Woollen gloves",
            "UV sunglasses",
            "Headlamp",
            "A 50–60 litre backpack",
          ],
        },
        {
          p:
            "Trekking poles, waterproof jackets, snow gaiters and microspikes can be rented at the start point. " +
            "Tell us what you need when you book, or on WhatsApp, so we can keep it ready.",
        },
      ],
    },
    {
      id: "reach",
      heading: "How to reach the start",
      blocks: [
        {
          p:
            "The trek starts in Joshimath. Read our guide on [how to reach Joshimath](/guides/how-to-reach-joshimath) by air, train and road, " +
            "or choose the Rishikesh, Haridwar or Dehradun package and we drive you there.",
        },
      ],
    },
  ],
};

// ---------------------------------------------------------------- Reaching Joshimath

const joshimathTreks = treks.filter((t) => t.startsFrom === "Joshimath");
const JOSHIMATH_ALT = kuari.itinerary[0].altitude; // Joshimath, day 1 of every Joshimath trek

const JOSHIMATH: Guide = {
  slug: "how-to-reach-joshimath",
  title: "How to Reach Joshimath",
  titleDetails: ["Air, Train, Road"],
  description:
    `How to reach Joshimath (${m(JOSHIMATH_ALT)} m), the base for Auli and treks like Kuari Pass: nearest airport and railway, the road from Rishikesh, and our pickup packages.`,
  summary:
    `Joshimath is a hill town at ${m(JOSHIMATH_ALT)} m (${ft(JOSHIMATH_ALT)} ft) in Chamoli district, Uttarakhand, and the base for Auli and for treks such as Kuari Pass. ` +
    "There's no airport or railway in Joshimath itself: you come by road from Rishikesh, Haridwar or Dehradun, 245–270 km and about 9–10 hours up the Alaknanda valley. " +
    "The nearest airport is Jolly Grant (Dehradun) and the nearest railhead is Dehradun.",
  image: "/assets/tours/auli/IMG_3961.jpg",
  imageAlt: "Snow slopes and peaks at Auli above Joshimath",
  about: ["joshimath", "auli"],
  sources: [
    { label: "Press Information Bureau, 10 January 2023: Joshimath–Auli ropeway discontinued", url: ROPEWAY_SOURCE },
    { label: "Chamoli district administration: Auli", url: AULI_SOURCE },
  ],
  related: [
    { label: "Auli skiing guide", href: "/guides/auli-skiing-guide" },
    { label: "Treks from Joshimath", href: "/treks-from-joshimath" },
    { label: "Permits for Niti, Mana and Rimkhim", href: "/guides/inner-line-permit-chamoli" },
  ],
  published: "2026-11-25",
  updated: "2026-12-22",
  sections: [
    {
      id: "summary",
      heading: "Joshimath travel at a glance",
      blocks: [
        {
          table: {
            head: ["", ""],
            rows: [
              ["Altitude", `${m(JOSHIMATH_ALT)} m (${ft(JOSHIMATH_ALT)} ft)`],
              ["District", "Chamoli, Uttarakhand"],
              ["Nearest airport", "Dehradun (Jolly Grant, DED)"],
              ["Nearest railhead", "Dehradun Railway Station"],
              ["By road from Rishikesh", "245–270 km, about 9–10 hours"],
            ],
          },
        },
      ],
    },
    {
      id: "air",
      heading: "By air",
      blocks: [
        {
          p:
            "Fly to Dehradun's Jolly Grant airport (DED). From there, continue by road towards Rishikesh and up the valley to Joshimath. " +
            "Arrive the day before your trek starts: the drive takes most of a day, and mountain roads can be slow.",
        },
      ],
    },
    {
      id: "train",
      heading: "By train",
      blocks: [
        {
          p:
            "Take a train to Dehradun, Haridwar or Rishikesh, then go on by road. Our Rishikesh, Haridwar or Dehradun packages pick you up in these towns " +
            "and include the drive to Joshimath and back.",
        },
      ],
    },
    {
      id: "road",
      heading: "By road from Rishikesh",
      blocks: [
        {
          p:
            "The road climbs up the Alaknanda valley past the sacred river confluences: Devprayag, Rudraprayag and Karnaprayag, then Chamoli and Helang, to Joshimath. " +
            "It's 245–270 km and takes about 9–10 hours. Our group drives leave Rishikesh early (around 5:30 AM) to reach Joshimath by evening.",
        },
        {
          list: [
            "Overnight buses and shared taxis run to Joshimath from Rishikesh, Haridwar and Dehradun.",
            "A private taxi is the most flexible: you can stop at the confluences on the way.",
            "Landslides can close the road for a few hours, especially in the July–August monsoon. Keep a spare day before your trek if you can.",
          ],
        },
      ],
    },
    {
      id: "auli",
      heading: "Joshimath to Auli",
      blocks: [
        {
          p:
            `Auli, the ski slopes above Joshimath, is about 16 km up by road, a local taxi ride. The ropeway from Joshimath to Auli was [stopped in January 2023](${ROPEWAY_SOURCE}), so plan to go by road. Our [ski and snowboard courses](/courses) and the ` +
            "[Auli Winter Escape](/tours/auli-winter-escape) tour include this transfer.",
        },
      ],
    },
    {
      id: "treks",
      heading: "Treks that start in Joshimath",
      blocks: [
        { p: `${joshimathTreks.length} of our treks start and end in Joshimath, priced Joshimath to Joshimath:` },
        {
          list: joshimathTreks.map(
            (t) => `[${t.name}](/treks/${t.slug}): ${t.days} days, up to ${m(t.maxAltitude)} m, ${t.difficulty.toLowerCase()}, from ${inr(t.price)}`
          ),
        },
        { p: "Compare them side by side on [treks from Joshimath](/treks-from-joshimath), or read our [Kuari Pass trek guide](/guides/kuari-pass-trek-guide)." },
      ],
    },
    {
      id: "office",
      heading: "Our office in Joshimath",
      blocks: [
        {
          p:
            "Our team is based in Joshimath, near the Military Hospital. Message us on WhatsApp before you travel and we'll help with the route, " +
            "pickups and where to stay. All our details are on the [contact page](/contact).",
        },
      ],
    },
  ],
};

// ---------------------------------------------------------------- Skiing in Auli

const skiTerm = (title: string) => SKI_TERMS.find((t) => t.title === title)!.text;
const ski7 = courses.find((c) => c.slug === "skiing-course")!;
const ski14 = courses.find((c) => c.slug === "skiing-intensive-2week")!;
const courseFrom = Math.min(...courses.map((c) => c.price));
const milestones = (c: (typeof courses)[number]) => (c.milestones ?? []).map((x) => `By day ${x.day}: ${x.skill.charAt(0).toLowerCase()}${x.skill.slice(1)}.`);

const AULI_SKI: Guide = {
  slug: "auli-skiing-guide",
  title: "Auli Skiing Guide",
  titleDetails: ["Courses, Cost, Season"],
  description: `Learning to ski in Auli, Uttarakhand: when there's snow, what a 7 or 14-day course teaches, prices from ${inr(courseFrom)}, and how to get there.`,
  summary:
    "Auli is a ski area above Joshimath in Chamoli district, Uttarakhand, with slopes between about 2,500 m and 3,050 m. " +
    `Our ski and snowboard courses there run from December to March, and beginners can start from zero. A ${ski7.duration.toLowerCase().replace(" days", "-day")} ski course costs ` +
    `${inr(ski7.tiers![0].priceBase)} for training only, or ${inr(ski7.tiers![0].priceFull)} with stay and meals.`,
  image: "/assets/skiing/IMG_5017.JPG.jpeg",
  imageAlt: "A ski group on the snow at Auli, with the Garhwal peaks behind",
  share: "course-skiing-course",
  about: ["auli", "joshimath"],
  published: "2026-12-22",
  updated: "2026-12-22",
  related: [
    { label: "Compare the five Auli courses", href: "/courses" },
    { label: "How to reach Joshimath", href: "/guides/how-to-reach-joshimath" },
    { label: "Auli Winter Escape: 3 days", href: "/tours/auli-winter-escape" },
  ],
  sources: [
    { label: "Chamoli district administration: Auli", url: AULI_SOURCE },
    { label: "Garhwal Mandal Vikas Nigam (GMVN): skiing in Auli", url: "https://gmvnonline.com/skiing" },
    { label: "Press Information Bureau, 10 January 2023: Joshimath–Auli ropeway discontinued", url: ROPEWAY_SOURCE },
  ],
  sections: [
    {
      id: "season",
      heading: "When is there snow in Auli?",
      blocks: [
        {
          p:
            `Auli's slopes are usually under deep snow from January to March, according to the [Chamoli district administration](${AULI_SOURCE}). ` +
            "December depends on the year. For the best chance of skiing every day of a course, choose January or February.",
        },
        { p: `${skiTerm("No snow, no loss")} ${skiTerm("December batches")}` },
      ],
    },
    {
      id: "beginners",
      heading: "Can a complete beginner learn to ski in Auli?",
      blocks: [
        { p: "Yes. Our 7-day and 14-day ski courses need no experience. This is what the 7-day course works towards:" },
        { list: milestones(ski7) },
        { p: "The 14-day course goes further, to parallel turns:" },
        { list: milestones(ski14) },
      ],
    },
    {
      id: "cost",
      heading: "How much does a ski course in Auli cost?",
      blocks: [
        { p: "These are our prices per person for Indian nationals. Foreign nationals have a separate rate. Auli chairlift tickets are not included in any course price." },
        {
          table: {
            head: ["Course", "Level", "Price", "With stay and meals"],
            rows: courses.map((c) => [
              `[${c.name}](/courses/${c.slug})`,
              c.level,
              inr(c.tiers?.[0]?.priceBase ?? c.price),
              c.tiers?.[0] ? inr(c.tiers[0].priceFull) : "One price for the course",
            ]),
          },
        },
        {
          p:
            "The state tourism corporation, GMVN, also runs group ski courses in Auli from January to March. " +
            "Its dates and fees are on [its own skiing page](https://gmvnonline.com/skiing). When you compare any two courses, check four things: " +
            "whether equipment is in the price, whether chairlift tickets are, how many students share an instructor, and what happens if there is no snow.",
        },
      ],
    },
    {
      id: "ski-or-snowboard",
      heading: "Ski or snowboard, one week or two?",
      blocks: [
        {
          p:
            "Skiing and snowboarding are separate courses, so pick one. One week takes a beginner to linked turns. Two weeks add longer, steeper runs. " +
            "The backcountry course is only for people who already link parallel turns on red runs.",
        },
      ],
    },
    {
      id: "reach",
      heading: "How do you get to Auli?",
      blocks: [
        {
          p:
            `Go by road to Joshimath, then about 16 km up to Auli by taxi. The Joshimath–Auli ropeway was [stopped in January 2023](${ROPEWAY_SOURCE}) after the ground sank in Joshimath, ` +
            "and we found no announcement of it reopening when we checked on 22 December 2026. The chairlift on the Auli slope is a separate lift, and its tickets are not part of our course prices.",
        },
        { p: "Our guide on [how to reach Joshimath](/guides/how-to-reach-joshimath) covers the airport, trains and the road from Rishikesh." },
      ],
    },
    {
      id: "packing",
      heading: "What should you pack for a ski course?",
      blocks: [
        { list: [ski7.beforeYouGo?.find((c) => c.icon === "pack")?.details ?? []].flat() },
        { p: "Skis, boots and poles are included during training sessions, so you don't need to buy or rent them." },
      ],
    },
  ],
};

// ---------------------------------------------------------------- Choosing a winter trek

const kedar = trek("kedarkantha");
const brahma = trek("brahmatal");
const WINTER = [kuari, kedar, brahma];
const shortName = (t: Trek) => t.name.replace(/ Trek$/, "");
const windows = (t: Trek) => DEPARTURE_CALENDAR[t.slug].windows.map(([a, b]) => `${dayMonth(a)} to ${dayMonth(b)}`).join(", ");
const cheapestWinter = [...WINTER].sort((a, b) => a.price - b.price)[0];
const highestWinter = [...WINTER].sort((a, b) => b.maxAltitude - a.maxAltitude)[0];
const winterMonth = (t: Trek, mo: "Dec" | "Jan" | "Feb" | "Mar") => MONTH_HIGHLIGHTS[t.slug]?.[mo] ?? "Not running";

const WINTER_CHOICE: Guide = {
  slug: "kuari-pass-vs-kedarkantha-vs-brahmatal",
  title: "Kuari Pass, Kedarkantha or Brahmatal?",
  titleDetails: [],
  description: "Three Uttarakhand snow treks side by side: days, altitude, grade, longest day, price and snow month by month, and who each one suits.",
  summary:
    `For a first snow trek with a summit, choose Kedarkantha (${m(kedar.maxAltitude)} m, graded ${kedar.difficulty.toLowerCase()}). ` +
    `For the widest view of big peaks such as Nanda Devi, choose Kuari Pass (${m(kuari.maxAltitude)} m, graded ${kuari.difficulty.toLowerCase()}). ` +
    `For a frozen lake at a lower altitude, choose Brahmatal (${m(brahma.maxAltitude)} m, graded ${brahma.difficulty.toLowerCase()}). All three are in Uttarakhand and have snow from December to March.`,
  image: "/assets/kedarkantha-trek/IMG_1268.JPG.jpeg",
  imageAlt: "Our tents in the snow on the Kedarkantha trek, Uttarakhand",
  share: "kedarkantha",
  about: ["kuari-pass", "kedarkantha", "brahmatal"],
  published: "2026-12-22",
  updated: "2026-12-22",
  related: [
    { label: "Winter treks in Uttarakhand", href: "/winter-treks-uttarakhand" },
    { label: "Kuari Pass trek guide", href: "/guides/kuari-pass-trek-guide" },
    { label: "Trekking FAQ", href: "/faq" },
  ],
  sources: [{ label: "CDC Yellow Book: high-altitude travel and altitude illness", url: CDC_SOURCE }],
  sections: [
    {
      id: "compare",
      heading: "The three treks side by side",
      blocks: [
        {
          table: {
            head: ["", ...WINTER.map(shortName)],
            rows: [
              ["Highest point", ...WINTER.map((t) => metres(t.maxAltitude))],
              ["Days, with travel", ...WINTER.map((t) => `${t.days}`)],
              ["Grade", ...WINTER.map((t) => t.difficulty)],
              ["Longest day on foot", ...WINTER.map((t) => `About ${longestTrekDay(t).hours} hours`)],
              ["Base", ...WINTER.map((t) => (t.location ?? t.region).split(",")[0])],
              ["Our start dates", ...WINTER.map((t) => `Daily, ${windows(t)}`)],
              ["Price from", ...WINTER.map((t) => `${inr(t.price)}${t.startsFrom ? `, ${t.startsFrom} to ${t.startsFrom}` : ""}`)],
              ["Group size", ...WINTER.map((t) => `Up to ${t.groupSize}`)],
            ],
          },
        },
        {
          p:
            `${shortName(cheapestWinter)} has the lowest starting price and ${shortName(highestWinter)} the highest point. ` +
            `Prices are per person for Indian nationals. The Kuari Pass price starts in Joshimath; [its page](/treks/kuari-pass) also has packages from Rishikesh.`,
        },
      ],
    },
    {
      id: "snow",
      heading: "Which trek has the best snow, month by month?",
      blocks: [
        {
          table: {
            head: ["Month", ...WINTER.map(shortName)],
            rows: (["Dec", "Jan", "Feb", "Mar"] as const).map((mo) => [MONTH_LONG[mo], ...WINTER.map((t) => winterMonth(t, mo))]),
          },
        },
        { p: "February has the deepest snow on all three in a normal year. Snow changes every season, so ask us about conditions before you book." },
      ],
    },
    {
      id: "choose",
      heading: "Which one should you choose?",
      blocks: [
        {
          list: [
            `Choose [Kedarkantha](/treks/kedarkantha) for a real summit on your first snow trek. Summit day starts in the dark, between 2 and 4 AM.`,
            `Choose [Kuari Pass](/treks/kuari-pass) for the view: Nanda Devi, Dronagiri, Changabang, Trishul, Kamet and Neelkanth from the pass. The pass day is about ${longestTrekDay(kuari).hours} hours, the longest of the three.`,
            `Choose [Brahmatal](/treks/brahmatal) for the frozen lake, views of Trisul and Nanda Ghunti, and shorter days.`,
          ],
        },
        { p: "Only have a long weekend? [Chopta and Tungnath](/treks/tungnath) is three days from Delhi and also has snow in winter." },
      ],
    },
    {
      id: "altitude",
      heading: "Is altitude a problem on these treks?",
      blocks: [
        {
          p:
            `All three go high enough for altitude sickness. The [CDC](${CDC_SOURCE}) says anyone who isn't used to altitude is at risk when sleeping at 2,450 m or higher, ` +
            "and advises never going higher to sleep while you have symptoms such as headache, nausea or dizziness.",
        },
        {
          p:
            "If you have a spare day, spend an extra night in Joshimath, Sankri or Lohajung before you start walking. " +
            "On the trek, our leaders check everyone's oxygen level and pulse each day. Our [FAQ](/faq) explains what happens if someone feels ill.",
        },
      ],
    },
  ],
};

// ---------------------------------------------------------------- Inner Line Permit

const PORTAL = "https://pass.chamoli.org/";
const PORTAL_NEWS = "https://newsonair.gov.in/inner-line-permit-process-goes-digital-in-chamoli/?noshow=1";
const FOREIGN_NEWS =
  "https://www.etvbharat.com/en/bharat/centre-revises-list-of-protected-areas-for-foreign-nationals-in-j-k-ladakh-and-uttarakhand-enn26122200139";
const permitTreks = treks.filter((t) => t.permitTour);

const PERMIT: Guide = {
  slug: "inner-line-permit-chamoli",
  title: "Inner Line Permit Guide",
  titleDetails: ["Niti, Mana, Rimkhim"],
  description: "Who needs an Inner Line Permit for Niti Pass, Mana Pass and Rimkhim in Chamoli, where to apply, and the separate rule for foreign nationals.",
  summary:
    "Indian citizens need an Inner Line Permit to visit Niti Pass, Mana Pass and Rimkhim, on the India–Tibet border in Chamoli district, Uttarakhand. " +
    "You apply on the district's online portal, and the police and health department clear the application. Foreign nationals come under a different rule, the Protected Area Permit. " +
    "On our border expeditions we handle the paperwork for Indian citizens.",
  about: ["mana-pass", "niti-pass", "rimkhim", "joshimath"],
  published: "2026-12-22",
  updated: "2026-12-22",
  related: [
    ...permitTreks.map((t) => ({ label: t.name, href: `/treks/${t.slug}` })),
    { label: "Treks from Joshimath", href: "/treks-from-joshimath" },
  ],
  sources: [
    { label: "Chamoli district Inner Line Permit portal", url: PORTAL },
    { label: "News On AIR, 16 February 2025: Inner Line Permit process goes digital in Chamoli", url: PORTAL_NEWS },
    { label: "ETV Bharat, 22 December 2026: revised protected areas for foreign nationals", url: FOREIGN_NEWS },
  ],
  sections: [
    {
      id: "who",
      heading: "Who needs an Inner Line Permit in Chamoli?",
      blocks: [
        {
          p:
            "Indian citizens who go into the restricted border zone. That includes Mana Pass, Niti Pass and Rimkhim. " +
            `${permitTreks.length} of our routes are in this zone:`,
        },
        { list: permitTreks.map((t) => `[${t.name}](/treks/${t.slug}): ${t.days} days, up to ${m(t.maxAltitude)} m, ${t.bestSeason.replace("–", " to ")}`) },
      ],
    },
    {
      id: "apply",
      heading: "How do you apply for the permit?",
      blocks: [
        {
          steps: [
            { title: "Get your police verification", text: "The portal asks for verification from the police station where you have lived for the last 6 months. Do this first, because it happens in your home town." },
            { title: "Arrange where you'll stay", text: "The portal also asks you to book your stay in advance." },
            { title: "Apply online", text: `Register and apply on the [Chamoli district portal](${PORTAL}). The district [opened it in February 2025](${PORTAL_NEWS}); before that, applications were made in person.` },
            { title: "Wait for clearance", text: "The local police and the health department check each application before it is approved." },
          ],
        },
        { p: "We haven't listed a fee or a number of days because the district doesn't publish them on the portal's front page. Ask us for what we're seeing this season." },
      ],
    },
    {
      id: "foreign",
      heading: "Can foreign nationals visit Niti, Malari or Mana?",
      blocks: [
        {
          p:
            `Only with a Protected Area Permit. A Ministry of Home Affairs order [reported on 22 December 2026](${FOREIGN_NEWS}) lists Niti, Malari and Mana in Chamoli among the protected areas. ` +
            "Foreign nationals can apply with their visa application, or later through the e-FRRO portal.",
        },
        { p: "If you hold a foreign passport, [talk to us](/contact) before you book any trek near the border, so we can check the current rule for your route." },
      ],
    },
    {
      id: "with-us",
      heading: "What do we do for you?",
      blocks: [
        {
          p:
            "On our permit routes, the Inner Line Permit processing and frontier-zone paperwork for Indian citizens are included. We'll tell you which papers to send and when. " +
            "A permit doesn't guarantee the road: weather or security can still close the border zone.",
        },
      ],
    },
  ],
};

export const guides: Guide[] = [KUARI, WINTER_CHOICE, AULI_SKI, JOSHIMATH, PERMIT];

export function guideBySlug(slug: string): Guide | undefined {
  return guides.find((g) => g.slug === slug);
}

/** The guide about a trek, for a link on the trek's page. */
export function guideForTrek(trekSlug: string): Guide | undefined {
  return guides.find((g) => g.trekSlug === trekSlug);
}

/** Guides about a place, for links on pages about it. */
export function guidesAbout(place: PlaceKey): Guide[] {
  return guides.filter((g) => g.about.includes(place));
}
