/**
 * Dates are stored as "YYYY-MM-DD" strings and formatted in UTC with a fixed locale,
 * so server and browser always print the same text.
 */

export type ISODate = string;

export const LOCALE = "en-GB";
const toDate = (iso: ISODate) => new Date(`${iso}T00:00:00Z`);

const formatters = {
  short: new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "short", timeZone: "UTC" }),
  long: new Intl.DateTimeFormat(LOCALE, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }),
  medium: new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }),
  month: new Intl.DateTimeFormat(LOCALE, { month: "long", year: "numeric", timeZone: "UTC" }),
};

export function formatDate(iso: ISODate, style: keyof typeof formatters = "medium") {
  return formatters[style].format(toDate(iso));
}

/** Local calendar date of a Date object as ISO (the browser's day, not UTC). */
export function toISODate(date: Date): ISODate {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function daysBetween(from: ISODate, to: ISODate) {
  return Math.round((toDate(to).getTime() - toDate(from).getTime()) / 86_400_000);
}

export function addDays(iso: ISODate, days: number): ISODate {
  const date = toDate(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** "Today", "Tomorrow", "In 3 days", "2 days ago". */
export function relativeDays(today: ISODate, target: ISODate) {
  const diff = daysBetween(today, target);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  return diff > 0 ? `In ${diff} days` : `${-diff} days ago`;
}

/** Monday-first 6×7 grid of ISO dates covering the month of `monthISO` (YYYY-MM-01). */
export function monthGrid(monthISO: ISODate): ISODate[] {
  const first = toDate(monthISO);
  const offset = (first.getUTCDay() + 6) % 7;
  const start = addDays(monthISO, -offset);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

export function shiftMonth(monthISO: ISODate, delta: number): ISODate {
  const date = toDate(monthISO);
  date.setUTCMonth(date.getUTCMonth() + delta, 1);
  return date.toISOString().slice(0, 10);
}

export const WEEKDAYS_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
