"use client";

import { useEffect, useState } from "react";
import { FadeUp } from "./MotionWrapper";
import SmartImage from "./SmartImage";
import { SwipeRail, RailItem } from "./SwipeRail";
import CardSlideshow from "./CardSlideshow";
import ContactPopup from "./ContactPopup";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { CAMPS } from "@/data/camps";
import { cn } from "@/lib/utils";

const HERO_IMAGE = "/assets/camping/camp-12.jpg";

/* Every photo, for the "moments" filmstrip. */
const ALL_MOMENTS = [
  "/assets/camping/camp-01.jpg",
  "/assets/camping/camp-02.jpg",
  "/assets/camping/camp-03.jpg",
  "/assets/camping/camp-04.jpg",
  "/assets/camping/camp-05.jpg",
  "/assets/camping/camp-06.jpg",
  "/assets/camping/camp-07.jpg",
  "/assets/camping/camp-08.jpg",
  "/assets/camping/camp-09.jpg",
  "/assets/camping/camp-10.jpg",
  "/assets/camping/camp-11.jpg",
  "/assets/camping/camp-12.jpg",
];

type Camp = (typeof CAMPS)[number] | { name: string; points: string; image: string; gallery: string[]; custom: true };

const CUSTOM_CAMP: Camp = {
  name: "Custom Camp",
  points: "Tell us where you want to go. We’ll plan the camp with you.",
  image: HERO_IMAGE,
  gallery: [HERO_IMAGE, "/assets/camping/camp-04.jpg", "/assets/camping/camp-11.jpg"],
  custom: true,
};

const GENERAL_ENQUIRY: Camp = {
  name: "Himalayan Camping",
  points: "Auli · Joshimath · Tapovan · Niti Valley · Malari",
  image: HERO_IMAGE,
  gallery: [HERO_IMAGE, "/assets/camping/camp-06.jpg", "/assets/camping/camp-08.jpg"],
};

/** Mixed crops for the filmstrip, so the photos are not all cut the same way. */
const FILM_CROPS = ["h-64 w-44", "h-64 w-72", "h-64 w-56", "h-64 w-44", "h-64 w-80"];

/** Round icon controls on the dark lightbox: 48px targets, shared focus outline. */
const lightboxControl =
  "absolute z-10 flex h-12 w-12 items-center justify-center rounded-full bg-black/40 text-white/80 transition-colors duration-150 ease-out hover:bg-black/60 hover:text-white";

/** The body of /camping: the photo header (the page's h1), the places, and photos from our camps. */
export default function CampingSection() {
  const [selected, setSelected] = useState<Camp | null>(null);
  const [lightbox, setLightbox] = useState<number | null>(null);

  // The last photo shown stays rendered while the lightbox animates closed.
  const [shown, setShown] = useState(0);
  const lightboxOpen = lightbox !== null;
  const openPhoto = (i: number) => {
    setShown(i);
    setLightbox(i);
  };

  // Arrow keys page through the photos; Escape, focus trap and scroll lock come from the Dialog.
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      const delta = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!delta) return;
      setShown((i) => (i + delta + ALL_MOMENTS.length) % ALL_MOMENTS.length);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [lightboxOpen]);

  const step = (delta: number) => setShown((i) => (i + delta + ALL_MOMENTS.length) % ALL_MOMENTS.length);

  return (
    <section className="relative bg-background">
      {/* Framed photo header with one big line */}
      <div className="frame relative isolate flex min-h-[34rem] items-end overflow-hidden bg-navy-deep text-white md:min-h-[44rem]">
        <SmartImage
          src={HERO_IMAGE}
          alt="Lit tents below a snow-streaked ridge at dusk"
          className="absolute inset-0 z-0 h-full w-full object-cover"
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy-deep/90 via-navy-deep/30 to-navy-deep/10" />
        <div className="relative mx-auto w-full max-w-7xl px-4 pb-10 sm:px-6 md:pb-16 lg:px-8">
          <FadeUp>
            <h1 className="max-w-4xl font-heading text-5xl font-medium leading-[1.0] tracking-[-0.03em] sm:text-6xl lg:text-8xl">
              Tent camps in five Himalayan places
            </h1>
            <p className="mt-5 max-w-xl font-heading text-xl font-normal text-white/90 sm:text-2xl">
              Local food, short walks and starry skies.
            </p>
            <p className="font-nav mt-6 text-xs tracking-[0.1em] text-white/70">Auli · Joshimath · Tapovan · Niti · Malari</p>
          </FadeUp>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-section sm:px-6 lg:px-8">
        {/* Editorial two-column: what we do and why (left), where (right) */}
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <FadeUp className="min-w-0 lg:col-span-5">
            <p className="text-lg leading-relaxed text-foreground/80 sm:text-xl">
              No trek needed. We set up tent camps on the slopes of Auli, in the forests around Joshimath, and further out in
              Tapovan, the Niti Valley and Malari.
            </p>
            <Button size="lg" onClick={() => setSelected(GENERAL_ENQUIRY)} className="mt-6 px-6">
              Ask about a camp
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12l-7.5 7.5M21 12H3" />
              </svg>
            </Button>

            <div className="mt-14 border-t border-foreground/15 pt-8">
              <h2 className="font-heading text-3xl font-medium leading-[1.1] tracking-[-0.02em] text-foreground">
                Tapovan, Niti Valley and Malari get few visitors.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-muted">
                The valleys beyond Joshimath run up towards the Tibet border. Days there are short hikes, village walks and
                photography; evenings are hot food and very dark skies.
              </p>
            </div>
          </FadeUp>

          <FadeUp delay={0.05} className="min-w-0 lg:col-span-7">
            <h2 className="font-heading text-2xl font-medium tracking-[-0.015em] text-foreground sm:text-3xl">Choose your mountain</h2>

            {/* Phones and tablets: camp photo cards you swipe; each opens photos and the enquiry form */}
            <SwipeRail label="Camps" className="mt-6 lg:hidden">
              {CAMPS.map((camp) => (
                <RailItem key={camp.name}>
                  <button
                    type="button"
                    onClick={() => setSelected(camp)}
                    className="group relative flex aspect-[3/4] w-full flex-col justify-end overflow-hidden rounded-3xl bg-navy p-5 text-left text-white transition-transform duration-150 ease-out active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:active:scale-100"
                  >
                    <CardSlideshow images={camp.gallery} alt={camp.name} className="z-0" />
                    <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/35 to-transparent" />
                    <span className="relative">
                      <span className="block font-heading text-3xl font-medium leading-none tracking-[-0.02em]">{camp.name}</span>
                      <span className="mt-3 flex flex-wrap gap-1.5">
                        {camp.points.split(" • ").map((point) => (
                          <span key={point} className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium ring-1 ring-white/20 backdrop-blur-md">
                            {point}
                          </span>
                        ))}
                      </span>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-300">
                        Photos and enquiry
                        <span aria-hidden className="transition-transform duration-150 ease-out group-hover:translate-x-0.5">→</span>
                      </span>
                    </span>
                  </button>
                </RailItem>
              ))}
              <RailItem>
                <button
                  type="button"
                  onClick={() => setSelected(CUSTOM_CAMP)}
                  className="group relative flex aspect-[3/4] w-full flex-col justify-end overflow-hidden rounded-3xl bg-forest p-5 text-left text-white transition-transform duration-150 ease-out active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:active:scale-100"
                >
                  <span className="block font-heading text-3xl font-medium leading-tight">Custom camps</span>
                  <span className="mt-2 block text-sm leading-relaxed text-white/85">Tell us where you want to go. We’ll plan the camp with you.</span>
                  <span className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-lime px-4 py-2 text-sm font-semibold text-navy-deep">
                    Design my camp
                    <span aria-hidden className="transition-transform duration-150 ease-out group-hover:translate-x-0.5">→</span>
                  </span>
                </button>
              </RailItem>
            </SwipeRail>

            <ul className="mt-6 hidden border-t border-foreground/20 lg:block">
              {CAMPS.map((camp) => (
                <li key={camp.name} className="border-b border-foreground/15">
                  <button
                    type="button"
                    onClick={() => setSelected(camp)}
                    className="group flex min-h-24 w-full cursor-pointer items-center gap-4 py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:gap-6"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-heading text-2xl font-medium leading-tight tracking-[-0.015em] text-foreground group-hover:text-primary sm:text-3xl">
                        {camp.name}
                      </span>
                      <span className="mt-1 block text-sm leading-relaxed text-muted">{camp.points}</span>
                    </span>
                    <span className="relative block h-20 w-20 shrink-0 overflow-hidden rounded-xl sm:h-24 sm:w-32">
                      <SmartImage
                        src={camp.image}
                        alt={camp.name}
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105 motion-reduce:transition-none"
                      />
                    </span>
                  </button>
                </li>
              ))}
              <li className="border-b border-foreground/15">
                <button
                  type="button"
                  onClick={() => setSelected(CUSTOM_CAMP)}
                  className="group flex min-h-24 w-full cursor-pointer flex-col justify-center py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <span className="font-heading text-2xl font-medium tracking-[-0.015em] text-foreground group-hover:text-primary sm:text-3xl">Custom camps</span>
                  <span className="mt-1 text-sm leading-relaxed text-muted">Tell us where you want to go. We’ll plan the camp with you.</span>
                  <span className="mt-2 text-sm font-semibold text-emerald-700 group-hover:underline">Design my camp →</span>
                </button>
              </li>
            </ul>
          </FadeUp>
        </div>
      </div>

      {/* Real moments, shot on our camps: a filmstrip with mixed crops, bleeding off both edges */}
      <div className="frame overflow-hidden bg-card py-section">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeUp>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="font-heading text-3xl font-medium tracking-[-0.02em] text-foreground sm:text-4xl">Moments from our camps</h2>
              <p className="font-nav text-sm text-muted">Shot by our teams. No stock photos.</p>
            </div>
          </FadeUp>
        </div>
        <div data-lenis-prevent-touch className="mt-8 flex overscroll-x-contain snap-x snap-mandatory scroll-pl-4 items-end gap-3 sm:scroll-pl-6 lg:scroll-pl-[max(2rem,calc((100vw-80rem)/2+2rem))] overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:px-6 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))] [&::-webkit-scrollbar]:hidden">
          {ALL_MOMENTS.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => openPhoto(i)}
              aria-label={`View camp photo ${i + 1} of ${ALL_MOMENTS.length}`}
              className={cn(
                "relative shrink-0 snap-start cursor-zoom-in overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                FILM_CROPS[i % FILM_CROPS.length]
              )}
            >
              <SmartImage
                src={src}
                alt={`Real camp moment ${i + 1}: Himalayan camping with Himalayan Arc Adventure`}
                className="absolute inset-0 h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>

      <ContactPopup
        key={selected?.name ?? "closed"}
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected ? selected.name : undefined}
        subtitle={selected ? selected.points : undefined}
        image={selected?.image}
        gallery={selected?.gallery}
        defaultMessage={selected ? `Hi! I'm interested in camping in ${selected.name}. Please share details.` : undefined}
      />

      {/* Full-photo lightbox for the moments strip */}
      <Dialog open={lightboxOpen} onOpenChange={(open) => !open && setLightbox(null)}>
        <DialogContent size="full" tone="dark" hideTitle hideClose title={`Camp photo ${shown + 1} of ${ALL_MOMENTS.length}`}>
          <div
            className="relative flex h-full w-full items-center justify-center p-4"
            onClick={(e) => e.target === e.currentTarget && setLightbox(null)}
          >
            <DialogClose aria-label="Close photo" className={cn(lightboxControl, "right-3 top-3")}>
              <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
            </DialogClose>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous photo"
              className={cn(lightboxControl, "left-3 top-1/2 -translate-y-1/2")}
            >
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={shown}
              src={ALL_MOMENTS[shown]}
              alt={`Camp moment ${shown + 1}: Himalayan camping with Himalayan Arc Adventure`}
              className="max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl"
              draggable={false}
            />
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next photo"
              className={cn(lightboxControl, "right-3 top-1/2 -translate-y-1/2")}
            >
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
            </button>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-sm text-white/80">
              {shown + 1} / {ALL_MOMENTS.length}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
