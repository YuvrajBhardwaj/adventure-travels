import { describe, expect, it } from "vitest";
import { courses } from "../../data/courses";

// Owner, 22 Dec 2026: the Auli chairlift is not included in any course price.
describe("Auli chairlift", () => {
  it("is never listed as included, and every course says it is extra", () => {
    for (const c of courses) {
      const included = [...c.inclusions.map((i) => `${i.label} ${i.description}`), ...(c.tiers ?? []).flatMap((t) => t.features), ...(c.highlights ?? [])];
      expect(included.filter((t) => /chairlift|lift (pass|access|ticket)|cable car|ropeway/i.test(t)), c.slug).toEqual([]);
      expect(c.beforeYouGo?.some((i) => i.label === "Chairlift Tickets" && /not included/i.test(i.description)), c.slug).toBe(true);
    }
  });
});
