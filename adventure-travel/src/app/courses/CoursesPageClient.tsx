"use client";

import { videoPoster } from "@/lib/videoPoster";
import Snowfall from "@/components/Snowfall";
import EnquireTab from "@/components/EnquireTab";
import Link from "@/components/Link";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { courses } from "@/data/courses";
import Price from "@/components/Price";
import CourseCompare from "@/components/CourseCompare";
import NoSnowNote from "@/components/NoSnowNote";
import { buttonVariants } from "@/components/ui/button";
import { FadeUp, StaggerContainer, StaggerItem } from "@/components/MotionWrapper";
import { EASE, transition } from "@/lib/motion";
import { cn } from "@/lib/utils";

// Hero media — skiing gallery (images only) + real course videos, mixed carousel
const SKIING_GALLERY = courses.find((c) => c.slug === "skiing-course")?.gallery ?? [];
const GALLERY_WALLPAPERS = SKIING_GALLERY.filter((u) => !/\.(mp4|mov)$/i.test(u)).map((u) =>
  u.replace("w=800", "w=1920")
);
const HERO_MEDIA: { type: "image" | "video"; src: string }[] = [
  ...GALLERY_WALLPAPERS.map((src) => ({ type: "image" as const, src })),
  { type: "video", src: "/assets/skiing/IMG_4968.MP4" },
  { type: "video", src: "/assets/skiing/IMG_4975.MP4" },
  { type: "video", src: "/assets/skiing/IMG_5018.MP4" },
  { type: "video", src: "/assets/snowboarding/IMG_5201.mp4" },
  { type: "video", src: "/assets/snowboarding/IMG_4222.mp4" },
  { type: "video", src: "/assets/snowboarding/IMG_5198.mp4" },
  { type: "video", src: "/assets/snowboarding/IMG_5272.mp4" },
];

const H2 = "font-heading text-3xl font-semibold tracking-[-0.02em] text-slate-900 sm:text-4xl";

export default function CoursesPageClient() {
  const [idx, setIdx] = useState(0);
  const reduceMotion = useReducedMotion();

  // Scroll-linked parallax — media recedes while copy lifts away
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  useEffect(() => {
    if (reduceMotion || HERO_MEDIA.length < 2) return;
    const cur = HERO_MEDIA[idx];
    const delay = cur.type === "video" ? 6000 : 4000;
    const t = setTimeout(() => setIdx((i) => (i + 1) % HERO_MEDIA.length), delay);
    return () => clearTimeout(t);
  }, [reduceMotion, idx]);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero — full-bleed media, one big line, bottom-left. Copy is visible from the first paint. */}
      <section ref={heroRef} className="frame relative flex min-h-[88vh] items-end overflow-hidden bg-navy-hero">
        {/* Media layer (parallax zoom on scroll) */}
        <motion.div style={reduceMotion ? undefined : { scale: mediaScale }} className="absolute inset-0 will-change-transform">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={idx}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              // Ambient slideshow crossfade: long by design (motion contract), easing from the tokens.
              transition={reduceMotion ? transition("base", "inOut") : { duration: 1.1, ease: EASE.out }}
              className="absolute inset-0"
            >
              {HERO_MEDIA[idx].type === "video" ? (
                <video
                  key={HERO_MEDIA[idx].src}
                  src={HERO_MEDIA[idx].src}
                  poster={videoPoster(HERO_MEDIA[idx].src)}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-cover"
                  aria-hidden
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={HERO_MEDIA[idx].src} alt="" aria-hidden className="h-full w-full object-cover" />
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
        {/* Scrims — dark top for the navbar, solid navy base melting into the page */}
        <div className="absolute inset-0 bg-gradient-to-b from-navy-hero/80 via-navy-hero/25 to-navy-hero/95" />
        <Snowfall />

        {/* Slide counter (polish pass 2): too many photos for a row of dots, so "3 / 30" with
            previous / next buttons (44px targets). */}
        <div className="absolute right-3 top-24 z-20 flex items-center rounded-full bg-black/20 backdrop-blur-sm sm:right-5">
          <button
            type="button"
            aria-label="Previous photo"
            onClick={() => setIdx((i) => (i - 1 + HERO_MEDIA.length) % HERO_MEDIA.length)}
            className="flex h-11 w-11 items-center justify-center rounded-full text-white/85 transition-colors duration-150 ease-out hover:text-white"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <span className="font-nav text-xs font-semibold tabular-nums text-white">
            {idx + 1} <span className="text-white/60">/ {HERO_MEDIA.length}</span>
          </span>
          <button
            type="button"
            aria-label="Next photo"
            onClick={() => setIdx((i) => (i + 1) % HERO_MEDIA.length)}
            className="flex h-11 w-11 items-center justify-center rounded-full text-white/85 transition-colors duration-150 ease-out hover:text-white"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>

        {/* Copy */}
        <motion.div
          style={reduceMotion ? undefined : { y: contentY, opacity: contentOpacity }}
          className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-14 pt-32 sm:px-6 sm:pb-20 lg:px-8"
        >
          <p className="mb-5 text-sm text-white/80">Auli Snow Sports Academy</p>

          <div className="grid items-end gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-9">
              <h1 className="font-heading text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.025em] text-white sm:text-6xl lg:text-7xl [text-shadow:0_2px_30px_rgba(4,16,12,0.55)]">
                <span className="block">Skiing &amp; Snowboarding</span>
                <span className="block">in Auli, Uttarakhand</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg text-white/85 [text-shadow:0_1px_12px_rgba(4,16,12,0.7)]">
                Certified 7-day courses on the powder slopes of Auli, with professional instructors, full equipment and Nanda Devi in view.
              </p>
            </div>

            {/* The one number: the slope altitude already quoted further down this page */}
            <div className="lg:col-span-3 lg:text-right">
              <p className="font-heading text-6xl font-semibold leading-none tracking-[-0.03em] text-white sm:text-7xl">
                3,050<span className="ml-1 text-3xl font-normal text-white/70 sm:text-4xl">m</span>
              </p>
              <p className="mt-2 text-sm text-white/70">Auli&apos;s slopes</p>
            </div>
          </div>

          <p className="mt-8 flex flex-wrap gap-x-5 gap-y-1 border-t border-white/20 pt-4 text-sm text-white/80">
            <span>Dec 2026 – Mar 2027</span>
            <span>Auli, Uttarakhand</span>
            <span>Certified Instructors</span>
          </p>

          <a href="#courses-grid" className="sr-only focus:not-sr-only focus:mt-4 focus:inline-block focus:text-white">
            Explore Courses
          </a>
        </motion.div>
      </section>

      {/* Courses — wide photo, dates and duration as the headline, the whole card is the link */}
      <section id="courses-grid" className="mx-auto max-w-7xl px-4 py-section-sm sm:px-6 lg:px-8">
        <FadeUp className="mb-10 max-w-2xl sm:mb-14">
          <h2 className={cn(H2, "mb-4")}>Choose Your Course</h2>
          <p className="text-lg text-slate-600">
            Four courses start from zero. The fifth, backcountry touring, is for people who already ride red runs.
          </p>
          <NoSnowNote className="mt-6" />
        </FadeUp>

        <StaggerContainer className="grid gap-8 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-1 lg:gap-14">
          {courses.map((course, i) => {
            const displayPrice = course.tiers ? Math.min(...course.tiers.map((t) => t.priceBase)) : course.price;
            const flip = i % 2 === 1;
            return (
              <StaggerItem key={course.id}>
                <Link
                  href={`/courses/${course.slug}`}
                  className="group grid items-center gap-4 rounded-2xl sm:gap-5 outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-4 lg:grid-cols-12 lg:gap-10"
                >
                  {/* Photo — navy box so there is never an empty white area while it loads */}
                  <div
                    className={cn(
                      "relative aspect-[16/10] overflow-hidden rounded-2xl bg-navy lg:col-span-7",
                      flip && "lg:order-2"
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={course.image}
                      alt={course.name}
                      loading={i === 0 ? "eager" : "lazy"}
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                    {course.featured && (
                      <span className="absolute left-4 top-4 z-[2] rounded-full bg-lime px-3 py-1 text-xs font-semibold text-navy-deep">
                        Most popular
                      </span>
                    )}
                  </div>

                  <div className={cn("lg:col-span-5", flip && "lg:order-1")}>
                    {/* The course name leads; duration and season are the facts under it (polish pass 2). */}
                    <h3 className="font-heading text-2xl font-semibold leading-tight tracking-[-0.02em] text-slate-900 underline-offset-4 group-hover:underline sm:text-3xl lg:text-4xl">
                      {course.name}
                    </h3>
                    <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                      <span className="rounded-full bg-sky-100 px-2.5 py-1 font-semibold text-sky-800">{course.duration}</span>
                      <span className="text-slate-600">{course.dates}</span>
                    </p>
                    <p className="mt-2 text-sm text-slate-500">
                      {course.type} <span aria-hidden className="mx-1.5 text-slate-300">·</span> {course.level}
                    </p>
                    <p className="mt-3 line-clamp-2 text-slate-600">{course.shortDescription}</p>

                    <p className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 border-t border-slate-200 pt-4 text-sm text-slate-600">
                      <span>
                        {course.tiers ? "From " : ""}
                        <span className="font-semibold text-slate-900">
                          <Price inr={displayPrice} />
                        </span>{" "}
                        / person
                      </span>
                      <span className="inline-flex min-h-11 items-center gap-1 font-semibold text-emerald-700">
                        <span className="sr-only">View Course</span>
                        <svg
                          className="h-5 w-5 transition-transform duration-150 ease-out group-hover:translate-x-1 motion-reduce:transition-none"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          aria-hidden
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                      </span>
                    </p>
                  </div>
                </Link>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </section>

      <CourseCompare />

      {/* Why Choose Us — a plain ruled list, no icon tiles */}
      <section className="frame bg-white py-section-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeUp className="mb-10 sm:mb-12">
            <h2 className={H2}>Why Learn With Us</h2>
          </FadeUp>
          <StaggerContainer className="grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-4">
            {[
              { title: "Small groups", desc: "Skiing and snowboarding taught in groups of at most 6 students to an instructor, with video of your own runs" },
              { title: "Auli, 3,050m", desc: "Snow slopes facing Nanda Devi, India's second-highest peak, just above our base in Joshimath" },
              { title: "All Equipment", desc: "Skis or board, boots and poles are in the price. Bring warm layers, gloves and goggles" },
              { title: "Course Certificate", desc: "Our private ski school certificate, plus a personal ski report. Registered with Uttarakhand Tourism (UTDB)" },
            ].map((item) => (
              <StaggerItem key={item.title} className="border-t border-slate-300 pt-4">
                <h3 className="mb-2 font-heading text-lg font-semibold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600">{item.desc}</p>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* CTA — navy band, left aligned */}
      <section className="frame bg-navy py-section-sm">
        <FadeUp className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="mb-4 font-heading text-3xl font-semibold tracking-[-0.02em] text-white sm:text-4xl">
              Book a Ski or Snowboard Course
            </h2>
            <p className="mb-8 text-lg text-white/80">
              Learn to ski or snowboard in Auli. Message us on WhatsApp to book.
            </p>
            <a
              href="https://wa.me/917817912062?text=Hi!%20I'm%20interested%20in%20the%20skiing/snowboarding%20course%20in%20Auli."
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: "lime", size: "lg" }), "group px-8 focus-visible:ring-offset-navy")}
            >
              Book on WhatsApp
              <svg className="h-5 w-5 transition-transform duration-150 ease-out group-hover:translate-x-1 motion-reduce:transition-none" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
            </a>
          </div>
        </FadeUp>
      </section>

      {/* Course Film — poster with the site's glass play button; native controls once it plays */}
      <section className="frame bg-white py-section-sm">
        <FadeUp className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <h2 className={cn(H2, "mb-4")}>See the Slopes for Yourself</h2>
          <p className="mb-8 max-w-2xl text-lg text-slate-600">
            Straight from our courses in Auli. Hit play and turn the sound on.
          </p>
          <CourseFilm src="/assets/snowboarding/IMG_1477.mp4" />
          <p className="mt-3 text-xs text-slate-500">
            Filmed on our Auli slopes during past courses.
          </p>
        </FadeUp>
      </section>
      <EnquireTab subject="a course" kind="course" heading="Questions about a course?" message="I'd like to know more about your ski and snowboard courses in Auli: dates, price and availability." />
    </div>
  );
}

/**
 * The course film at rest: its poster with one large glass play button (polish pass 3), not
 * the browser's control bar over a still. Pressing play starts it with sound, and the browser's
 * own controls take over for seeking and volume.
 */
function CourseFilm({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  return (
    <div className="relative overflow-hidden rounded-2xl bg-navy">
      <video
        ref={ref}
        controls={started}
        controlsList="nodownload"
        preload="none"
        playsInline
        src={src}
        poster={videoPoster(src)}
        className="block max-h-[80vh] w-full object-contain"
        aria-label="Course video from Auli snow sports academy"
      />
      {!started && (
        <button
          type="button"
          onClick={() => {
            setStarted(true);
            void ref.current?.play();
          }}
          className="group absolute inset-0 z-[2] flex items-center justify-center bg-gradient-to-t from-navy-deep/45 via-transparent to-transparent"
          aria-label="Play the course video"
        >
          <span className="liquid-glass liquid-glass-clear flex h-20 w-20 items-center justify-center rounded-full border border-white/40 bg-white/20 text-white transition-transform duration-200 ease-out group-hover:scale-105 group-active:scale-95 motion-reduce:transition-none">
            <svg className="ml-1 h-8 w-8" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M8 5v14l11-7z" /></svg>
          </span>
        </button>
      )}
    </div>
  );
}
