"use client";

import { DEPARTURE_CALENDAR } from "@/data/trekSeasons";
import type { Trek } from "@/data/treks";
import { MONTHS } from "@/lib/season";
import { seasonStatus } from "@/lib/departures";
import { useToday } from "@/lib/useToday";
import { cn } from "@/lib/utils";

/**
 * "Open now, starts any day" or "Opens 1 Mar" on a trek card, from the departure calendar. The static
 * HTML (and any trek without a calendar) shows the season instead, so the line never jumps in.
 */
export default function SeasonNow({ trek, tone = "light", className }: { trek: Trek; tone?: "light" | "dark"; className?: string }) {
  const today = useToday();
  const cal = DEPARTURE_CALENDAR[trek.slug];
  const status = today && cal ? seasonStatus(cal, today) : null;
  if (!status) return <span className={className}>{trek.bestSeason.replace(/\s*\(.*\)/, "")}</span>;
  if (!status.open) {
    const [, m, d] = status.next.split("-").map(Number);
    return <span className={className}>Opens {d} {MONTHS[m - 1]}</span>;
  }
  return (
    <span className={cn("inline-flex items-center gap-1.5 font-medium", tone === "dark" ? "text-lime" : "text-moss", className)}>
      <span aria-hidden className={cn("h-1.5 w-1.5 shrink-0 rounded-full", tone === "dark" ? "bg-lime" : "bg-moss")} />
      Open now, {cal.cadence === "daily" ? "starts any day" : "starts Saturdays"}
    </span>
  );
}
