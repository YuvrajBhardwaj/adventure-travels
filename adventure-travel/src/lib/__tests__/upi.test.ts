import { describe, expect, it } from "vitest";
import { UPI_ID, googlePayScheme, upiLink } from "../../data/upi";

describe("direct UPI links", () => {
  it("opens Google Pay with the scheme each phone understands", () => {
    expect(googlePayScheme("Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X)")).toBe("gpay://upi/pay");
    expect(googlePayScheme("Mozilla/5.0 (Linux; Android 16; Pixel 9)")).toBe("tez://upi/pay");
  });

  it("carries the payee, amount and note without plus signs", () => {
    const link = upiLink(2100, "Booking 1A2B3C4D");
    expect(link).toMatch(/^upi:\/\/pay\?/);
    expect(link).not.toContain("+");
    expect(Object.fromEntries(new URL(link).searchParams)).toMatchObject({ pa: UPI_ID, am: "2100.00", cu: "INR", tn: "Booking 1A2B3C4D" });
  });
});
