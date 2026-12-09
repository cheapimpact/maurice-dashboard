"use client";

import { useMemo } from "react";
import type { BoardConfig, KanbanCard } from "@/components/widgets";
import { hrefFor } from "@/config/navigation";
import { useCollection, usePersistentState } from "@/hooks/usePersistentState";
import type { ISODate } from "@/lib/date";
import { GOAL_BOARD, RUNS_KEY, RUNS_SEED, type RunEvent } from "./body/data";
import { VIDEO_BOARD } from "./craft/data";
import { formatRupiah } from "@/lib/number";
import { PLAN_KEY, PLAN_SEED, STATUSES, TOPICS_KEY, TOPICS_SEED, type StudyPlan, type TopicNotes } from "./study/data";
import { TOPICS } from "./study/upkp";
import { SPKTNP_KEY, SPKTNP_SEED, WORK_KEY, WORK_SEED, type WorkEntry } from "./work/data";
import type { SpktnpRecord } from "./work/scanner/spktnp";

export type RecordKind = "work" | "letter" | "video" | "goal" | "race" | "study";

/** One searchable, possibly dated thing from any screen, normalized for search, reminders and the briefing. */
export type AppRecord = {
  key: string;
  kind: RecordKind;
  title: string;
  detail: string;
  date?: ISODate;
  /** Has a deadline that still matters (open card with a due date, work deadline, race). */
  due: boolean;
  href: string;
};

/** Link that opens a card's detail sheet on its board. */
export const cardHref = (boardHref: string, id: string) => `${boardHref}#card=${id}`;

const BOARDS = [
  { kind: "video", board: VIDEO_BOARD, href: hrefFor("craft/production"), label: "Video" },
  { kind: "goal", board: GOAL_BOARD, href: hrefFor("body/board"), label: "Goal" },
] as const satisfies readonly { kind: RecordKind; board: BoardConfig; href: string; label: string }[];

function cardRecords(kind: RecordKind, label: string, board: BoardConfig, href: string, cards: readonly KanbanCard[]): AppRecord[] {
  return cards.map((card) => ({
    key: `${kind}:${card.id}`,
    kind,
    title: card.title,
    detail: `${label} · ${card.column}`,
    date: card.due,
    due: Boolean(card.due) && card.column !== board.doneColumn,
    href: cardHref(href, card.id),
  }));
}

export function useRecords(): AppRecord[] {
  const work = useCollection<WorkEntry>(WORK_KEY, WORK_SEED).items;
  const videos = useCollection<KanbanCard>(VIDEO_BOARD.storageKey, VIDEO_BOARD.seed).items;
  const goals = useCollection<KanbanCard>(GOAL_BOARD.storageKey, GOAL_BOARD.seed).items;
  const races = useCollection<RunEvent>(RUNS_KEY, RUNS_SEED).items;
  const letters = useCollection<SpktnpRecord>(SPKTNP_KEY, SPKTNP_SEED).items;
  const [plan] = usePersistentState<StudyPlan>(PLAN_KEY, PLAN_SEED);
  const [notes] = usePersistentState<TopicNotes>(TOPICS_KEY, TOPICS_SEED);

  return useMemo(() => {
    const [video, goal] = BOARDS;
    return [
      ...work.map((entry): AppRecord => ({
        key: `work:${entry.id}`,
        kind: "work",
        title: entry.activity,
        detail: `Work · ${entry.category}`,
        date: entry.date,
        due: entry.deadline,
        href: hrefFor("work/calendar"),
      })),
      ...letters.map((letter): AppRecord => ({
        key: `letter:${letter.id}`,
        kind: "letter",
        title: letter.nomor || letter.file,
        detail: `SPKTNP · Rp ${formatRupiah(letter.amounts.total[0])}`,
        date: letter.tanggal || undefined,
        due: false,
        href: hrefFor("work/scanner"),
      })),
      ...cardRecords(video.kind, video.label, video.board, video.href, videos),
      ...cardRecords(goal.kind, goal.label, goal.board, goal.href, goals),
      ...races.map((race): AppRecord => ({
        key: `race:${race.id}`,
        kind: "race",
        title: race.name,
        detail: ["Race", race.location].filter(Boolean).join(" · "),
        date: race.date,
        due: true,
        href: hrefFor("body/races"),
      })),
      ...(plan.examDate
        ? [
            {
              key: "study:exam",
              kind: "study",
              title: plan.level ? `UPKP ${plan.level} exam` : "UPKP exam",
              detail: "Study · exam day",
              date: plan.examDate,
              due: true,
              href: hrefFor("study/plan"),
            } satisfies AppRecord,
          ]
        : []),
      ...TOPICS.map((topic): AppRecord => ({
        key: `study:${topic.id}`,
        kind: "study",
        title: topic.label,
        detail: `UPKP topic · ${STATUSES.find((s) => s.value === (notes[topic.id]?.status ?? "todo"))?.label}`,
        due: false,
        href: `${hrefFor("study/topics")}#topic=${topic.id}`,
      })),
    ];
  }, [work, letters, videos, goals, races, plan, notes]);
}
