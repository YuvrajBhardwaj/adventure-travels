"use client";

import { useId, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { treks } from "@/data/treks";
import { courses } from "@/data/courses";
import { TOURS } from "@/data/tours";
import { seasonMonths } from "@/lib/season";
import { Select } from "@/components/ui/select";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SPRING } from "@/lib/motion";

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const LEVELS = ["Easy", "Moderate", "Challenging", "Strenuous"] as const;
// The same month test the trek list uses (?month= is 1-based there), worked out once.
const TREK_MONTHS = new Map(treks.map((t) => [t.slug, seasonMonths(t.bestSeason)]));

type Activity = "treks" | "ski" | "tours";
const ACTIVITIES: { id: Activity; label: string }[] = [
  { id: "treks", label: "Treks" },
  { id: "ski", label: "Ski & snowboard" },
  { id: "tours", label: "Tours" },
];

/**
 * Hero "adventure finder" (Alpine Liquid Glass, forest glass): pick an activity, and for
 * treks a month and a level, then go to the real list with those filters set. The count
 * on the button comes from the same data and month rule as /treks, so it never promises
 * results the list won't show.
 */
export default function AdventureFinder({ className }: { className?: string }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const id = useId();
  const [activity, setActivity] = useState<Activity>("treks");
  const [month, setMonth] = useState(-1); // -1 = any month, else 0-11
  const [level, setLevel] = useState("");

  const trekCount = useMemo(
    () =>
      treks.filter(
        (t) => (month < 0 || TREK_MONTHS.get(t.slug)?.includes(month)) && (!level || t.difficulty === level)
      ).length,
    [month, level]
  );

  const href = useMemo(() => {
    if (activity === "ski") return "/courses";
    if (activity === "tours") return "/tours";
    const params = new URLSearchParams();
    if (month >= 0) params.set("month", String(month + 1));
    if (level) params.set("difficulty", level);
    const q = params.toString();
    return q ? `/treks?${q}` : "/treks";
  }, [activity, month, level]);

  const submitLabel =
    activity === "treks"
      ? trekCount === 0
        ? "See all treks"
        : `Show ${trekCount} ${trekCount === 1 ? "trek" : "treks"}`
      : activity === "ski"
        ? `See ${courses.length} courses`
        : `See ${TOURS.length} tours`;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    // No match for that month and level: open the full list rather than an empty page.
    router.push(activity === "treks" && trekCount === 0 ? "/treks" : href);
  };

  return (
    <form
      onSubmit={onSubmit}
      aria-label="Find an adventure"
      // `dark` scopes the form controls' dark variants to this glass panel.
      className={cn("glass-forest dark rounded-2xl p-3 sm:p-4", className)}
    >
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-white">Find your adventure</legend>
        {/* A segmented control built from real radio buttons: arrow keys move between them. */}
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-forest-deep/40 p-1">
          {ACTIVITIES.map((a) => (
            <label key={a.id} className="relative">
              <input
                type="radio"
                name={`${id}-activity`}
                value={a.id}
                checked={activity === a.id}
                onChange={() => setActivity(a.id)}
                className="peer sr-only"
              />
              {/* The white pill slides between options on a spring, like an iOS segmented control. */}
              {activity === a.id && (
                <motion.span
                  layoutId={`${id}-pill`}
                  transition={reduce ? { duration: 0 } : SPRING.pill}
                  className="absolute inset-0 rounded-lg bg-white shadow-sm"
                  aria-hidden
                />
              )}
              <span className="relative flex h-10 cursor-pointer items-center justify-center rounded-lg px-2 text-center text-[13px] font-semibold leading-tight text-white/75 transition-colors duration-200 ease-out hover:text-white peer-checked:text-forest-deep peer-checked:hover:text-forest-deep peer-focus-visible:ring-2 peer-focus-visible:ring-lime motion-reduce:transition-none sm:text-sm">
                {a.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {activity === "treks" ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div>
            <label htmlFor={`${id}-month`} className="mb-1 block text-xs font-medium text-white/85">
              When
            </label>
            <Select
              id={`${id}-month`}
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="h-11 border-white/25 bg-forest-deep/35"
            >
              <option value={-1}>Any month</option>
              {MONTH_NAMES.map((m, i) => (
                <option key={m} value={i}>
                  {m}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label htmlFor={`${id}-level`} className="mb-1 block text-xs font-medium text-white/85">
              Level
            </label>
            <Select
              id={`${id}-level`}
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="h-11 border-white/25 bg-forest-deep/35"
            >
              <option value="">Any level</option>
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </Select>
          </div>
        </div>
      ) : (
        // Same height as the two fields, so switching activity doesn't move the button.
        <p className="mt-3 flex min-h-[4.25rem] items-center text-sm leading-snug text-white/85">
          {activity === "ski"
            ? "Ski and snowboard courses at Auli, December to March, from first turns to backcountry."
            : `Short guided holidays: ${TOURS.map((t) => t.name).join(" and ")}.`}
        </p>
      )}

      <p className="sr-only" aria-live="polite">
        {submitLabel}
      </p>
      <button type="submit" className={cn(buttonVariants({ variant: "lime", size: "lg" }), "mt-3 w-full focus-visible:ring-offset-forest")}>
        {submitLabel}
        <ArrowRight className="h-4 w-4" aria-hidden />
      </button>
    </form>
  );
}
