"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { LocateFixed } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";
import { BASE_CURRENCY, SWITCHER_CURRENCIES } from "@/lib/currency";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { SPRING, transition } from "@/lib/motion";

/**
 * The footer's price settings, folded into one quiet line: "Prices in USD · Foreign national
 * rates · Change". Both follow the visitor's location on their own (CurrencyContext); "Change"
 * opens a small glass panel with the two pickers and "Use my location" for a manual override,
 * which is remembered.
 */
export function PriceSettings({ className = "" }: { className?: string }) {
  const { currency, nationality } = useCurrency();
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  // Close on a click outside or Escape (focus goes back to the button).
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className={cn("relative inline-flex", className)}>
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex min-h-11 items-center gap-1.5 text-white/50 transition-colors duration-150 ease-out hover:text-white md:min-h-0"
      >
        <span>
          Prices in {currency} · {nationality === "foreign" ? "Foreign national" : "Indian"} rates ·{" "}
          <span className="font-semibold text-white/75 underline underline-offset-2">Change</span>
        </span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id={panelId}
            role="group"
            aria-label="Price settings"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 4 }}
            transition={reduceMotion ? transition("fast") : SPRING.pop}
            style={{ transformOrigin: "bottom center" }}
            className="glass-forest glass-thin absolute bottom-full left-1/2 z-50 mb-2 w-[min(18rem,calc(100vw-2rem))] -translate-x-1/2 rounded-2xl p-3 text-left text-xs text-white/70 shadow-2xl md:left-auto md:right-0 md:translate-x-0"
          >
            <p className="px-1 pb-2 text-white/65">Set from your location.</p>
            <div className="grid gap-2">
              <CurrencySwitcher className="[&_select]:w-full [&>*]:w-full" />
              <NationalitySwitcher className="[&_select]:w-full [&>*]:w-full" />
            </div>
            <LocateButton className="mt-1 px-1 text-white/75 hover:text-white" />
            <p className="px-1 pt-1 text-white/50">You&apos;re always billed in INR.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Compact currency picker. "Auto" follows the visitor's location (so a VPN changes it);
 * choosing a currency pins it. A native <select> keeps it keyboard- and screen-reader-
 * friendly with no extra code. It only sits on the navy chrome (navbar, footer), so it
 * always renders the kit's dark field.
 */
export default function CurrencySwitcher({ className = "" }: { className?: string }) {
  const { currency, mode, detected, rates, setCurrency } = useCurrency();

  // Only offer currencies we actually have a rate for (INR always works).
  const options = SWITCHER_CURRENCIES.filter((c) => c === BASE_CURRENCY || rates?.[c]);
  if (!options.includes(currency)) options.push(currency);

  return (
    <label className={cn("dark inline-flex items-center", className)}>
      <span className="sr-only">Display currency</span>
      <Select
        value={mode === "auto" ? "auto" : currency}
        onChange={(e) => setCurrency(e.target.value)}
        title="Prices are converted for display only. You are billed in INR."
        wrapperClassName="w-auto"
        className="h-11 w-auto pl-3 pr-9 font-nav font-semibold lg:h-10 lg:pl-2.5 lg:pr-8 lg:text-xs dark:hover:bg-white/10"
      >
        <option value="auto">Auto ({detected})</option>
        {options.map((code) => (
          <option key={code} value={code}>
            {code}
          </option>
        ))}
      </Select>
    </label>
  );
}

/**
 * Indian or foreign-national price list. "Auto" follows the visitor's location (outside
 * India → foreign); the booking form still asks, and the server charges by that answer.
 */
export function NationalitySwitcher({ className = "" }: { className?: string }) {
  const { country, nationality, nationalitySource, setNationality } = useCurrency();
  const autoForeign = Boolean(country && country.toUpperCase() !== "IN");
  return (
    <label className={cn("dark inline-flex items-center", className)}>
      <span className="sr-only">Show prices for</span>
      <Select
        value={nationalitySource === "auto" ? "auto" : nationality}
        onChange={(e) => setNationality(e.target.value as "indian" | "foreign" | "auto")}
        title="Foreign nationals pay a higher price that covers their permits and local arrangements."
        wrapperClassName="w-auto"
        className="h-11 w-auto pl-3 pr-9 font-nav font-semibold lg:h-10 lg:pl-2.5 lg:pr-8 lg:text-xs dark:hover:bg-white/10"
      >
        <option value="auto">Auto ({autoForeign ? "foreign" : "Indian"} rates)</option>
        <option value="indian">Indian national rates</option>
        <option value="foreign">Foreign national rates</option>
      </Select>
    </label>
  );
}

/**
 * "Use my location": sets country, currency and price list from the device's location
 * (GPS/Wi-Fi) instead of the IP guess, which follows VPNs and some mobile networks.
 * The browser asks permission first; nothing is asked on page load.
 */
export function LocateButton({ className = "", label = "Use my location" }: { className?: string; label?: string }) {
  const { locate, locating, country, countrySource } = useCurrency();
  const [note, setNote] = useState("");
  const onClick = async () => {
    setNote("");
    const result = await locate();
    if (result === "denied") setNote("Location is blocked for this site. Pick your prices with the switch instead.");
    else if (result === "unavailable") setNote("Couldn't find your location. Pick your prices with the switch instead.");
  };
  return (
    <span className={cn("inline-flex flex-wrap items-center gap-x-2", className)}>
      <button
        type="button"
        onClick={onClick}
        disabled={locating}
        className="inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-2 disabled:opacity-60 md:min-h-0"
      >
        <LocateFixed className="h-3.5 w-3.5" aria-hidden />
        {locating ? "Finding you…" : label}
      </button>
      {countrySource === "device" && country && !note && <span aria-live="polite">Location: {regionName(country)}</span>}
      {note && <span role="status">{note}</span>}
    </span>
  );
}

function regionName(code: string) {
  try {
    return new Intl.DisplayNames(["en-IN"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}
