"use client";

import { useSyncExternalStore } from "react";
import { toISODate, type ISODate } from "@/lib/date";

const noop = () => () => {};

/**
 * Today's date in the browser, or null during server render / prerender.
 * Next.js refuses to prerender components that read the clock, so callers render
 * a neutral fallback while this is null.
 */
export function useToday(): ISODate | null {
  return useSyncExternalStore(noop, () => toISODate(new Date()), () => null);
}

/** Current hour (0–23) in the browser, or null on the server; same rules as useToday. */
export function useHour(): number | null {
  return useSyncExternalStore(noop, () => new Date().getHours(), () => null);
}
