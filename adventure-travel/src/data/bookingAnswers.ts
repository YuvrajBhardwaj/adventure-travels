import { treks } from "./treks";
import { DEPARTURE_CALENDAR } from "./trekSeasons";

/**
 * "Before you book with anyone": the questions a careful trekker asks every operator, with our
 * answers. Each answer restates something the site already commits to (checkout, trek data,
 * cancellation policy, FAQ), and counts come from the trek data, so none can drift. No other
 * company is named: their terms change, and ours are what we can vouch for.
 */

const groupSizes = treks.flatMap((t) => (t.groupSize ? [t.groupSize] : []));
const dailyTreks = Object.values(DEPARTURE_CALENDAR).filter((c) => c.cadence === "daily").length;

export interface BookingAnswer {
  question: string;
  /** The short answer, set large. */
  answer: string;
  detail: string;
  link: { label: string; href: string };
}

export const BOOKING_ANSWERS: BookingAnswer[] = [
  {
    question: "Is that the full price?",
    answer: "Checkout asks for the page price.",
    detail:
      "We add nothing to the trek fee at checkout. Foreign nationals have their own rate, shown before paying. The trek page lists what it leaves out: insurance, personal gear, offloading and getting to the start town. Our terms allow a 3% charge on credit cards; UPI has none.",
    link: { label: "See a price in full", href: "/treks/kuari-pass" },
  },
  {
    question: "Can I go on my dates?",
    answer: `${dailyTreks} treks start any day.`,
    detail: `In season you pick the day, not a fixed batch. The other ${treks.length - dailyTreks}, longer expeditions and permit routes, start on Saturdays.`,
    link: { label: "Treks by month", href: "/treks" },
  },
  {
    question: "How many people will there be?",
    answer: `${Math.min(...groupSizes)} to ${Math.max(...groupSizes)} at most.`,
    detail: "Each trek has its own cap, printed on its page. Two or more people can ask for a private departure.",
    link: { label: "Compare treks", href: "/treks" },
  },
  {
    question: "Who will I be walking with?",
    answer: "A team based in Joshimath.",
    detail:
      "Our base is the town where Kuari Pass, Pangarchula and the road to Auli begin. We're registered with the Uttarakhand Tourism Development Board. Ask us who is leading your dates.",
    link: { label: "Talk to the team", href: "/contact" },
  },
  {
    question: "What if my plans change?",
    answer: "Move your trek date for free.",
    detail: "Ask at least 7 days before departure and pick another date of the same trek with seats. What you get back if you cancel is set out by day.",
    link: { label: "Dates and refunds", href: "/cancellation-policy" },
  },
  {
    question: "Who decides it isn't safe?",
    answer: "Your trek leader, on the day.",
    detail:
      "Leaders check everyone's oxygen level and pulse daily, and can change the route or turn the group back. Evacuation costs aren't in the fee, so carry insurance.",
    link: { label: "Altitude and safety", href: "/faq" },
  },
];
