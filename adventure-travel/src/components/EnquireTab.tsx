"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { MessageCircle } from "lucide-react";
import ContactPopup from "./ContactPopup";
import { EASE } from "@/lib/motion";

/**
 * "Enquire": a slim frosted-ice tab on the right edge of trek, course and tour pages, on every
 * screen size (phones too, by the owner's request, 24 Nov). On phones it shrinks to an icon in the
 * page gutter (polish pass, 19 Dec), because the full tab covered the right edge of the text. Pale enough to
 * sit over any content without shouting; a cold glint runs down it once so a visitor
 * notices it, then it stays still. It opens the enquiry popup
 * with the trek or course already named, and the enquiry goes to WhatsApp like the site's others.
 */
export default function EnquireTab({
  subject,
  kind,
  photos,
  heading,
  message,
}: {
  subject: string;
  kind: "trek" | "course" | "tour" | "camp";
  photos?: string[];
  /** Overrides for list pages, where no single trek or course is in view. */
  heading?: string;
  message?: string;
}) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();

  return (
    <>
      <motion.button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        // The name starts with the visible word "Enquire" (WCAG 2.5.3, label in name).
        aria-label={heading ? `Enquire: ${heading}` : `Enquire about ${subject}`}
        initial={false}
        animate={reduce ? undefined : { x: [40, 0], opacity: [0, 1] }}
        transition={{ delay: 1.2, duration: 0.6, ease: EASE.out }}
        className="enquire-tab group fixed right-0 top-[60%] z-40 flex -translate-y-1/2 flex-col items-center gap-2 overflow-hidden rounded-l-2xl liquid-glass liquid-glass-clear border border-r-0 border-white/70 bg-gradient-to-b from-white/60 to-sky-50/45 py-3 pl-1 pr-0.5 text-sky-900 transition-[padding,background-color,scale] duration-200 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 motion-reduce:transition-none sm:top-1/2 sm:gap-2 sm:py-5 sm:pl-3 sm:pr-2.5 sm:hover:pr-4"
      >
        {/* The glint: a band of cold light sweeping down the tab, once (no loops in the corner of the eye). */}
        {!reduce && (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 -top-1/2 h-1/2 bg-gradient-to-b from-transparent via-white to-transparent opacity-80"
            animate={{ y: ["0%", "400%"] }}
            transition={{ duration: 1.4, ease: EASE.inOut, delay: 2.4 }}
          />
        )}
        <span className="relative flex h-5 w-5 items-center justify-center rounded-full text-sky-600 sm:h-8 sm:w-8 sm:bg-sky-500/10">
          <MessageCircle className="h-4 w-4" strokeWidth={2} aria-hidden />
        </span>
        <span className="relative hidden font-nav text-xs font-semibold uppercase tracking-[0.18em] [writing-mode:vertical-rl] sm:block">
          Enquire
        </span>
      </motion.button>
      <ContactPopup
        open={open}
        onClose={() => setOpen(false)}
        heading={heading ?? `Enquire about ${subject}`}
        title={subject}
        gallery={photos}
        subtitle={`Ask about dates, price and availability${heading ? "" : ` for this ${kind}`}. Your message opens in WhatsApp, ready to send.`}
        defaultMessage={message ?? `I'd like to know more about the ${subject}: dates, price and availability.`}
      />
    </>
  );
}
