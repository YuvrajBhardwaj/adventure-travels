"use client";

import { useSyncExternalStore } from "react";
import { todayInIndia } from "@/lib/departures";

const never = () => () => {};

/** Today in India (YYYY-MM-DD), or "" in the static HTML, where the visitor's day isn't known yet. */
export const useToday = () => useSyncExternalStore(never, () => todayInIndia(), () => "");
