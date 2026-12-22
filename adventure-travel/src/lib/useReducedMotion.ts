"use client";

import { useSyncExternalStore } from "react";
import { useReducedMotion as useMotionSetting } from "framer-motion";

const subscribe = () => () => {};

/**
 * framer-motion's `useReducedMotion`, but false in the static HTML and during hydration. Use it
 * where the setting changes which elements render (not only how they animate): otherwise the first
 * client render doesn't match the HTML and React rebuilds the whole page.
 */
export function useReducedMotion() {
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const reduce = useMotionSetting();
  return hydrated && Boolean(reduce);
}
