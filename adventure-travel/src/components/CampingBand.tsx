import Link from "@/components/Link";
import { ArrowRight } from "lucide-react";
import { CAMPS } from "@/data/camps";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FadeUp } from "./MotionWrapper";
import SmartImage from "./SmartImage";

/** Camping in one band, for the home page and /activities: what it is, where, and the way to /camping. */
export default function CampingBand({ className }: { className?: string }) {
  return (
    <section aria-labelledby="camping-band-h" className={cn("mx-auto max-w-7xl px-4 sm:px-6 lg:px-8", className)}>
      <div className="grid gap-3 lg:grid-cols-12">
        <div className="relative isolate flex min-h-[26rem] items-end overflow-hidden rounded-3xl bg-navy-deep text-white lg:col-span-8 lg:min-h-[32rem]">
          <SmartImage
            src="/assets/camping/camp-12.jpg"
            alt="Our tents lit up below a snow-streaked ridge at dusk"
            className="absolute inset-0 z-0 h-full w-full object-cover"
          />
          <div aria-hidden className="absolute inset-0 z-[2] bg-gradient-to-t from-navy-deep/90 via-navy-deep/25 to-transparent" />
          <FadeUp className="relative z-[3] p-5 sm:p-8 lg:p-10">
            <h2 id="camping-band-h" className="max-w-xl font-heading text-4xl font-medium leading-[1.02] tracking-[-0.025em] sm:text-5xl lg:text-6xl">
              Just want the tent and the stars?
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-white/85 sm:text-lg">
              Camp with our team in {CAMPS.map((c) => c.name).join(", ").replace(/, ([^,]*)$/, " or $1")}. No trek needed.
            </p>
            <Link href="/camping" className={cn(buttonVariants({ variant: "lime", size: "lg" }), "mt-6 px-6")}>
              See the camps
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </FadeUp>
        </div>
        {/* Two daytime frames beside the night shot; phones skip them, /camping has every photo. */}
        <div className="hidden grid-cols-2 gap-3 sm:grid lg:col-span-4 lg:grid-cols-1">
          {[
            { src: "/assets/camping/camp-06.jpg", alt: "A steel mug of tea held up in front of camp and a snowy peak" },
            { src: "/assets/camping/camp-03.jpg", alt: "A horse grazing beside our tents in a forest clearing" },
          ].map((p) => (
            <div key={p.src} className="relative aspect-square overflow-hidden rounded-3xl bg-navy lg:aspect-auto">
              <SmartImage src={p.src} alt={p.alt} className="absolute inset-0 h-full w-full object-cover" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
