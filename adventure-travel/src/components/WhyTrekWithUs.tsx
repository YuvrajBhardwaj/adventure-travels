import Link from "@/components/Link";
import { BOOKING_ANSWERS } from "@/data/bookingAnswers";
import { GOOGLE_LISTING_URL } from "@/lib/seo";
import { FadeUp } from "./MotionWrapper";
import { RailItem, SwipeRail } from "./SwipeRail";

/**
 * "Before you book with anyone": six questions to put to any trekking company, answered by us.
 * Cards to swipe on phones and tablets, a ruled grid on desktop.
 * The copy and its sources are in src/data/bookingAnswers.ts. Also the navbar's About target.
 */
export default function WhyTrekWithUs() {
  return (
    <section id="about" aria-labelledby="answers-h" className="frame relative scroll-mt-20 bg-card py-section">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeUp className="grid gap-5 lg:grid-cols-12 lg:items-end">
          <h2
            id="answers-h"
            className="font-heading text-4xl font-medium leading-[1.04] tracking-[-0.025em] text-foreground sm:text-5xl lg:col-span-7 lg:text-6xl"
          >
            Six questions for any trekking company
          </h2>
          <div className="lg:col-span-5">
            <p className="max-w-md text-base leading-relaxed text-muted sm:text-lg">
              Ask them wherever you book. Here is what we say. For what trekkers say, read the reviews.
            </p>
            <a
              href={GOOGLE_LISTING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex min-h-11 items-center text-base font-semibold text-moss underline decoration-moss/40 decoration-2 underline-offset-[6px] transition-colors duration-150 ease-out hover:decoration-moss focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Our reviews on Google
            </a>
          </div>
        </FadeUp>

        <SwipeRail label="Six questions and our answers" className="mt-8 lg:mt-14" desktop="lg:grid lg:grid-cols-3 lg:gap-x-12 lg:gap-y-0">
          {BOOKING_ANSWERS.map((a) => (
            <RailItem
              key={a.question}
              className="flex h-auto flex-col rounded-2xl border border-foreground/15 p-5 lg:rounded-none lg:border-0 lg:border-t lg:px-0 lg:py-8"
            >
              <h3 className="font-sans text-sm font-medium tracking-normal text-muted">{a.question}</h3>
              <p className="mt-1 font-heading text-2xl sm:mt-2 font-medium leading-tight tracking-[-0.015em] text-foreground lg:text-[1.75rem]">{a.answer}</p>
              <p className="mt-1 text-sm leading-relaxed sm:mt-2 text-muted sm:text-base">{a.detail}</p>
              <Link
                href={a.link.href}
                className="mt-auto inline-flex min-h-11 w-fit items-center sm:pt-2 text-sm font-semibold text-moss underline decoration-moss/40 decoration-2 underline-offset-[6px] transition-colors duration-150 ease-out hover:decoration-moss focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {a.link.label}
              </Link>
            </RailItem>
          ))}
        </SwipeRail>
      </div>
    </section>
  );
}
