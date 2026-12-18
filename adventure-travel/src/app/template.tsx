"use client";

import { useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import { SPRING, transition } from "@/lib/motion";

const noSubscribe = () => () => {};

/**
 * App Router template re-mounts on every navigation, so this gives each route an
 * iOS-style entrance: a fade plus a short rise. We NEVER animate transform/filter here:
 * a transformed ancestor would become the containing block for `position: fixed`
 * descendants (scroll-progress bar, booking bars, the dock), silently breaking them.
 * The rise uses `top` on a relatively positioned box instead, which leaves fixed
 * children alone.
 *
 * The first page load is never faded: the static HTML and the hydration render start
 * fully visible, so content and the LCP image paint without waiting for JavaScript.
 * Only routes mounted by a client-side navigation (after hydration) fade in.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduceMotion = useReducedMotion();
  const pathname = usePathname();
  // False in the server HTML and while hydrating; true for anything mounted afterwards.
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false);

  // Same element tree with or without reduced motion (no hydration mismatch, no remount
  // of the page when the media query resolves); reduced motion just never starts faded.
  return (
    <motion.div
      key={pathname}
      className="relative"
      initial={hydrated && !reduceMotion ? { opacity: 0, top: 14 } : false}
      animate={{ opacity: 1, top: 0 }}
      transition={{ opacity: transition("slow"), top: SPRING.sheet }}
    >
      {children}
    </motion.div>
  );
}
