"use client";

import { RUNS_KEY, RUNS_SEED, WEIGHT_KEY, WEIGHT_SEED, type RunEvent, type WeightEntry } from "@/features/body/data";
import { DONE_COLUMN, VIDEO_COLUMNS, VIDEOS_KEY, VIDEOS_SEED } from "@/features/craft/data";
import { useRecords } from "@/features/records";
import { WORK_KEY, WORK_SEED, type WorkEntry } from "@/features/work/data";
import { useCollection } from "@/hooks/usePersistentState";
import { useToday } from "@/hooks/useToday";
import { addDays, daysBetween, formatDate, relativeDays, type ISODate } from "@/lib/date";

/** Earliest item dated today or later. */
function nextFrom<T extends { date: ISODate }>(items: readonly T[], today: ISODate | null) {
  if (!today) return undefined;
  return items.filter((item) => item.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0];
}

const stage = (column: string) => VIDEO_COLUMNS.indexOf(column as (typeof VIDEO_COLUMNS)[number]);

/** What Maurice knows right now, read from the same stores the screens write to. */
export function useSummary() {
  const today = useToday();
  const work = useCollection<WorkEntry>(WORK_KEY, WORK_SEED).items;
  const videos = useCollection(VIDEOS_KEY, VIDEOS_SEED).items;
  const weights = useCollection<WeightEntry>(WEIGHT_KEY, WEIGHT_SEED).items;
  const runs = useCollection<RunEvent>(RUNS_KEY, RUNS_SEED).items;
  const records = useRecords();

  const inProgress = videos
    .filter((video) => video.column !== DONE_COLUMN && video.column !== VIDEO_COLUMNS[0])
    .sort((a, b) => stage(b.column) - stage(a.column));
  const latestWeight = [...weights].sort((a, b) => b.date.localeCompare(a.date))[0];
  // Open board cards (videos, goals) whose due date has passed or is today / tomorrow.
  const cards = today
    ? records
        .filter((r) => (r.kind === "video" || r.kind === "goal") && r.due && r.date && r.date <= addDays(today, 1))
        .sort((a, b) => a.date!.localeCompare(b.date!))
    : [];

  return {
    today,
    workToday: today ? work.filter((entry) => entry.date === today) : [],
    deadline: nextFrom(
      work.filter((entry) => entry.deadline),
      today,
    ),
    inProgress,
    exportReady: inProgress.filter((video) => video.column === "Export"),
    latestWeight,
    daysSinceWeigh: today && latestWeight ? daysBetween(latestWeight.date, today) : null,
    run: nextFrom(runs, today),
    overdueCards: cards.filter((card) => card.date! < today!),
    dueSoonCards: cards.filter((card) => card.date! >= today!),
    /** "Tomorrow · 6 Dec" label, or just the date before the clock is known. */
    when: (date: ISODate) => (today ? `${relativeDays(today, date)} · ${formatDate(date, "short")}` : formatDate(date, "short")),
    /** "on 6 Dec (tomorrow)" for use mid-sentence. */
    whenPhrase: (date: ISODate) =>
      `on ${formatDate(date, "short")}${today ? ` (${relativeDays(today, date).toLowerCase()})` : ""}`,
  };
}
