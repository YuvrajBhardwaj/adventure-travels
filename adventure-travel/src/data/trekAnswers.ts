import { priceOptions, priceRoute, type Trek } from "./treks";
import { DEPARTURE_CALENDAR } from "./trekSeasons";
import { longestTrekDay } from "./trekPackage";
import { dayMonth, inr, metres } from "./format";

export interface TrekAnswer {
  question: string;
  answer: string;
  link?: { label: string; href: string };
}

// "Kalindi Khal Expedition" and "Ghiya Vinayak Pass (Nandi Kund Trek)" already say what they are.
export const trekTitle = (name: string) => (/\b(trek|expedition)\)?$/i.test(name) ? name : `${name} Trek`);

const list = (items: string[]) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);

/**
 * The questions people type about a trek, each answered in full sentences that name the trek, so an
 * answer still makes sense when a search engine or AI assistant quotes it alone. Everything is
 * worked out from the trek's own data, so it can't disagree with the rest of the page.
 */
export function trekAnswers(trek: Trek): TrekAnswer[] {
  const name = trekTitle(trek.name);
  const options = priceOptions(trek);
  const route = priceRoute(trek);
  const calendar = DEPARTURE_CALENDAR[trek.slug];
  const hardest = longestTrekDay(trek);

  const answers: TrekAnswer[] = [
    {
      question: `How long and how high is the ${name}?`,
      answer:
        `The ${name} takes ${trek.days} days and reaches ${metres(trek.maxAltitude)} at its highest point. ` +
        `It is in ${trek.region}, India${trek.startsFrom ? `, and our group starts from ${trek.startsFrom}` : ""}.`,
    },
    {
      question: `How hard is the ${name}?`,
      answer:
        `We grade the ${name} ${trek.difficulty.toLowerCase()}. The longest day on foot is day ${hardest.day}, about ${hardest.hours} hours. ` +
        `Groups are up to ${trek.groupSize ?? 15} trekkers with a local trek leader.`,
    },
    {
      question: `How much does the ${name} cost?`,
      answer:
        `The ${name} costs from ${inr(trek.price)} per person for Indian nationals${route ? `, ${route}` : ""}. ` +
        (options && options.length > 1 ? `Options: ${list(options.map((o) => `${o.label} ${inr(o.price)}`))}. ` : "") +
        "Foreign nationals have a separate rate.",
    },
  ];
  if (calendar) {
    answers.push({
      question: `When can I do the ${name}?`,
      answer:
        `The best season for the ${name} is ${trek.bestSeason}. ` +
        `Our groups leave ${calendar.cadence === "daily" ? "every day" : "on Saturdays"} from ` +
        `${list(calendar.windows.map(([from, to]) => `${dayMonth(from)} to ${dayMonth(to)}`))}.`,
    });
  }
  if (trek.permitTour) {
    answers.push({
      question: `Do I need a permit for the ${name}?`,
      answer:
        `Yes. The ${name} is in the India–Tibet border zone of Chamoli, so Indian citizens need an Inner Line Permit, and we handle the paperwork. ` +
        "Different rules apply to foreign nationals, so ask us before you book.",
      link: { label: "Read the permit guide", href: "/guides/inner-line-permit-chamoli" },
    });
  }
  return answers;
}
