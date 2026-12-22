"use client";

import { useCurrency } from "@/contexts/CurrencyContext";
import { priceForNationality } from "@/lib/paymentRules";
import { LocateButton } from "@/components/CurrencySwitcher";

/**
 * Renders an INR catalogue price in the visitor's display currency and price list. Inline text
 * only, so it drops into any existing price markup. Foreign nationals see 2× (the price they are
 * charged); converted amounts carry a "≈" because they are indicative — the amount actually
 * charged is always the INR one.
 */
export default function Price({ inr, approx = true }: { inr: number; approx?: boolean }) {
  const { format, converted, nationality } = useCurrency();
  return (
    <>
      {converted && approx ? "≈ " : ""}
      {format(priceForNationality(inr, nationality))}
    </>
  );
}

/** The same text as <Price>, for places that take only a string, such as an <option>. */
export function usePriceText(): (inr: number) => string {
  const { format, converted, nationality } = useCurrency();
  return (inr) => `${converted ? "≈ " : ""}${format(priceForNationality(inr, nationality))}`;
}

/**
 * The live price line in a booking form: the per-person price of the option picked, and the
 * total for the group. Follows the option, group size and nationality fields. Groups over 10
 * ("10+") get a quote, as on the server (api/bookings.js).
 */
export function TripTotal({ inr, groupSize, className = "" }: { inr: number; groupSize: string; className?: string }) {
  const people = Number(groupSize);
  const quoted = !Number.isInteger(people) || people < 1;
  return (
    <div role="status" className={`flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 rounded-xl bg-glacier/50 px-3.5 py-3 ring-1 ring-moss/15 ${className}`}>
      <span className="text-sm text-slate-700">
        <Price inr={inr} /> per person{!quoted && people > 1 ? ` × ${people}` : ""}
      </span>
      <span className="text-lg font-bold tabular-nums text-foreground">
        {quoted ? "We'll send a group quote" : <>Total <Price inr={inr * people} /></>}
      </span>
    </div>
  );
}

/**
 * Under a headline price: which price list it is (with a switch), and when converted, the INR
 * amount actually billed. Renders nothing for an Indian visitor seeing rupees.
 */
export function PriceNote({ inr, className = "" }: { inr: number; className?: string }) {
  const { currency, converted, nationality, setNationality } = useCurrency();
  const foreign = nationality === "foreign";
  if (!converted && !foreign) return null;
  const billed = Math.round(priceForNationality(inr, nationality)).toLocaleString("en-IN");
  return (
    <div className={`space-y-1 text-xs leading-snug ${className}`}>
      {foreign && (
        <p>
          Price for foreign nationals, which covers their permits and local arrangements.{" "}
          <button type="button" onClick={() => setNationality("indian")} className="font-semibold underline underline-offset-2">
            Indian national? See Indian prices
          </button>
        </p>
      )}
      {(foreign || converted) && <LocateButton label="Wrong country? Use my location" />}
      {converted && (
        <p>
          Shown in {currency} as an estimate. You&apos;re billed <strong>Rs.{billed}</strong> in INR. Your card issuer converts it at
          their own rate.
        </p>
      )}
    </div>
  );
}
