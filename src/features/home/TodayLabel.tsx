"use client";

import { useToday } from "@/hooks/useToday";
import { formatDate } from "@/lib/date";

/** Today's long date; a non-breaking space until the browser knows the clock, so the line keeps its height. */
export function TodayLabel() {
  const today = useToday();
  return <>{today ? formatDate(today, "long") : " "}</>;
}
