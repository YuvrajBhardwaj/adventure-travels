import { describe, expect, it } from "vitest";
import { BOOKING_ANSWERS } from "../../data/bookingAnswers";
import { getTrekPackage, longestTrekDay } from "../../data/trekPackage";
import { treks } from "../../data/treks";
import { DEPARTURE_CALENDAR } from "../../data/trekSeasons";
import { seasonStatus } from "../departures";

describe("seasonStatus", () => {
  const kuari = DEPARTURE_CALENDAR["kuari-pass"]; // 15 Sep to 30 Jun, any day
  it("is open inside the season, across New Year", () => {
    expect(seasonStatus(kuari, "2026-12-21")).toEqual({ open: true, next: "2026-12-24" });
    expect(seasonStatus(kuari, "2027-01-02")?.open).toBe(true);
  });
  it("gives the opening day out of season", () => {
    expect(seasonStatus(kuari, "2026-07-10")).toEqual({ open: false, next: "2026-09-15" });
  });
  it("isn't open on the last days, when no start is left", () => {
    expect(seasonStatus(kuari, "2026-06-29")).toEqual({ open: false, next: "2026-09-15" });
  });
  it("closes a trek between its two windows", () => {
    expect(seasonStatus(DEPARTURE_CALENDAR["mana-pass"], "2026-08-01")?.open).toBe(false);
  });
  it("closes a trek whose only start left is in its next window", () => {
    // 20 Jul: Saturdays need 21 days' notice, so July's window has no start left.
    expect(seasonStatus(DEPARTURE_CALENDAR["mana-pass"], "2026-07-20")).toMatchObject({ open: false });
  });
});

describe("claims match the itineraries", () => {
  it("promises a rest or buffer day only where one is written down", () => {
    const line = (slug: string) => getTrekPackage(treks.find((t) => t.slug === slug)!).included.some((i) => /acclimatization/i.test(i));
    expect(line("kuari-pass")).toBe(false);
    expect(line("kalindi-khal")).toBe(true);
  });
  it("group sizes and daily starts in the answers come from the data", () => {
    const sizes = treks.flatMap((t) => t.groupSize ?? []);
    expect(BOOKING_ANSWERS.map((a) => a.answer)).toContain(`${Math.min(...sizes)} to ${Math.max(...sizes)} at most.`);
  });
});

describe("longest day on foot", () => {
  const day = (slug: string) => longestTrekDay(treks.find((t) => t.slug === slug)!).day;
  it("never counts a long drive as walking", () => {
    expect(day("kedarkantha")).toBe(5);
    expect(day("roopkund")).toBe(6);
    expect(day("har-ki-dun")).toBe(4);
    expect(day("kuari-pass")).toBe(3);
  });
});
