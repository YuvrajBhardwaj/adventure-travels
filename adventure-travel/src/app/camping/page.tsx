import Link from "@/components/Link";
import CampingSection from "@/components/CampingSection";
import EnquireTab from "@/components/EnquireTab";
import { JsonLd } from "@/components/JsonLd";
import { CAMPS } from "@/data/camps";
import { treks } from "@/data/treks";
import { breadcrumbLd, fitTitle, pageMetadata, webPageLd } from "@/lib/seo";

const PLACES = CAMPS.map((c) => c.name).join(", ");
const DESCRIPTION = `Guided tent camps in ${PLACES}, Uttarakhand, run by our Joshimath team. Real photos, what a night in camp is like and how to plan yours.`;

export const metadata = pageMetadata({
  title: fitTitle("Camping in Auli & Joshimath", ["Himalayan Tent Camps"]),
  description: DESCRIPTION,
  path: "/camping",
  image: "/assets/camping/camp-12.jpg",
  imageAlt: "Lit tents below a snow-streaked ridge at dusk",
});

// How our campsites work, from the answers on /faq (accommodation, food, women trekkers).
const NIGHT = [
  { title: "Bed", text: "Weather-resistant tents shared by two or three, with thick mats and sleeping bags rated for sub-zero nights." },
  { title: "Food", text: "Freshly cooked vegetarian meals, Indian and pahadi, with tea and soup in the evening. Jain and vegan meals if you tell us ahead." },
  { title: "Toilets", text: "Dry-pit toilet tents with a privacy enclosure, hand sanitiser and water for washing." },
  { title: "Water", text: "Spring water, boiled and filtered before it's served." },
  { title: "Power", text: "There's no mains electricity at high camps. Bring a full power bank and expect little or no signal." },
  { title: "Women", text: "Women share tents only with other women. A tent to yourself depends on availability and may cost extra." },
];

const STEPS = [
  { title: "Pick a place", text: "Choose one of the five, or tell us about somewhere else and we'll plan it." },
  { title: "Send dates and people", text: "How many of you, which nights, and what you'd like to do: walk, photograph, or nothing at all." },
  { title: "Get one quote", text: "Camp prices depend on the place, the season and your group, so we quote each one before you decide." },
];

const kuari = treks.find((t) => t.slug === "kuari-pass")!;

export default function CampingPage() {
  return (
    <main id="main" className="min-h-screen overflow-x-clip bg-background">
      <JsonLd graph={[webPageLd("WebPage", "/camping", "Camping in Auli, Joshimath and the Niti Valley", DESCRIPTION), breadcrumbLd([["Camping", "/camping"]])]} />
      <CampingSection />

      <section aria-labelledby="night-h" className="mx-auto max-w-7xl px-4 py-section sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <h2 id="night-h" className="font-heading text-3xl font-medium leading-[1.06] tracking-[-0.02em] text-foreground sm:text-5xl">
              What a night in camp is like
            </h2>
            <p className="mt-4 max-w-sm text-base leading-relaxed text-muted">
              This is how we run our campsites on trek. Tell us what matters to you and we&apos;ll confirm it for your camp.
            </p>
          </div>
          <dl className="grid gap-x-10 sm:grid-cols-2 lg:col-span-8">
            {NIGHT.map((n) => (
              <div key={n.title} className="border-t border-foreground/15 py-5">
                <dt className="font-heading text-xl font-medium text-foreground">{n.title}</dt>
                <dd className="mt-1.5 text-base leading-relaxed text-muted">{n.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="plan-h" className="frame bg-navy py-section text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="plan-h" className="font-heading text-3xl font-medium tracking-[-0.02em] sm:text-5xl">How to plan a camp</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3 md:gap-10">
            {STEPS.map((s, i) => (
              <li key={s.title} className="border-t border-white/20 pt-5">
                <p className="font-heading text-xl font-medium">
                  <span className="mr-2 tabular-nums text-lime">{i + 1}</span>
                  {s.title}
                </p>
                <p className="mt-2 text-base leading-relaxed text-white/75">{s.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-10 max-w-2xl border-t border-white/20 pt-5 text-base leading-relaxed text-white/75">
            Would you rather walk to your tent? The{" "}
            <Link href={`/treks/${kuari.slug}`} className="font-semibold text-white underline decoration-lime decoration-2 underline-offset-4">
              {kuari.name}
            </Link>{" "}
            spends two nights in camp, at Khulara and Tali, and is graded {kuari.difficulty.toLowerCase()}.
          </p>
        </div>
      </section>
      <EnquireTab subject="a camp" kind="camp" heading="Planning a camp?" message="I'd like to plan a camp. Please share options, dates and price." />
    </main>
  );
}
