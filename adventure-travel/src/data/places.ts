import type { Trek } from "./treks";

/**
 * The real places our treks, courses and guides are about, for structured data (`about`,
 * `touristDestination`-style links). `sameAs` ties a place to its public record so search engines and
 * AI assistants know exactly which Joshimath or Mana Pass we mean. Each link was opened and
 * matched on 22 Dec 2026. No record found (Kuari Pass, Brahmatal, Pangarchula…) means no
 * `sameAs`: never point at a page about something else.
 */
export interface PlaceRecord {
  type: "Place" | "City" | "Mountain" | "LakeBodyOfWater" | "HinduTemple" | "Park";
  name: string;
  sameAs?: string[];
}

const wiki = (title: string) => `https://en.wikipedia.org/wiki/${title}`;
export const UNESCO_URL = "https://whc.unesco.org/en/list/335/";

export const PLACES = {
  joshimath: { type: "City", name: "Joshimath", sameAs: [wiki("Joshimath")] },
  auli: { type: "Place", name: "Auli", sameAs: [wiki("Auli,_India"), "https://chamoli.gov.in/tourist-place/auli/"] },
  "kuari-pass": { type: "Place", name: "Kuari Pass" },
  brahmatal: { type: "LakeBodyOfWater", name: "Brahmatal" },
  "valley-of-flowers": { type: "Park", name: "Valley of Flowers National Park", sameAs: [wiki("Valley_of_Flowers_National_Park"), UNESCO_URL] },
  kedarkantha: { type: "Mountain", name: "Kedarkantha", sameAs: [wiki("Kedarkantha")] },
  roopkund: { type: "LakeBodyOfWater", name: "Roopkund", sameAs: [wiki("Roopkund")] },
  "har-ki-dun": { type: "Place", name: "Har Ki Dun", sameAs: [wiki("Har_Ki_Dun")] },
  "hampta-pass": { type: "Place", name: "Hampta Pass", sameAs: [wiki("Hampta_Pass")] },
  "satopanth-lake": { type: "LakeBodyOfWater", name: "Satopanth Tal", sameAs: [wiki("Satopanth_Tal")] },
  "mana-pass": { type: "Place", name: "Mana Pass", sameAs: [wiki("Mana_Pass")] },
  "niti-pass": { type: "Place", name: "Niti Pass" },
  rimkhim: { type: "Place", name: "Rimkhim" },
  "bhrigu-lake": { type: "LakeBodyOfWater", name: "Bhrigu Lake", sameAs: [wiki("Bhrigu_Lake")] },
  tungnath: { type: "HinduTemple", name: "Tungnath", sameAs: [wiki("Tungnath")] },
  madhyamaheshwar: { type: "HinduTemple", name: "Madhyamaheshwar", sameAs: [wiki("Madhyamaheshwar")] },
} satisfies Record<string, PlaceRecord>;

export type PlaceKey = keyof typeof PLACES;

/** JSON-LD for a place. */
export function placeLd(key: PlaceKey) {
  const place: PlaceRecord = PLACES[key];
  return { "@type": place.type, name: place.name, ...(place.sameAs ? { sameAs: place.sameAs } : {}) };
}

/** What a trek is about: the place it is named after, plus its base town when that is Joshimath. */
export function trekPlaces(trek: Trek) {
  const keys: PlaceKey[] = [];
  if (trek.slug in PLACES) keys.push(trek.slug as PlaceKey);
  if (trek.startsFrom === "Joshimath") keys.push("joshimath");
  return keys.map(placeLd);
}
