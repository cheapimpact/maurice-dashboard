"use client";

import { useMemo } from "react";
import { useCollection, usePersistentState } from "@/hooks/usePersistentState";
import type { ISODate } from "@/lib/date";
import { STARTER_CARDS, STARTER_QUESTIONS } from "./bank";
import type { CardState, Flashcard, Level, Question, TryoutKind } from "./upkp";

/* ── Plan ── */
export type StudyPlan = { level: Level | null; examDate: ISODate | null };
export const PLAN_KEY = "study.plan";
export const PLAN_SEED: StudyPlan = { level: null, examDate: null };

/* ── Topics ── */
export const STATUSES = [
  { value: "todo", label: "To learn" },
  { value: "learning", label: "Learning" },
  { value: "confident", label: "Confident" },
] as const;
export type TopicStatus = (typeof STATUSES)[number]["value"];
export type TopicNote = { status: TopicStatus; notes: string };
export type TopicNotes = Readonly<Partial<Record<string, TopicNote>>>;
export const TOPICS_KEY = "study.topics";
export const TOPICS_SEED: TopicNotes = {};
export const EMPTY_NOTE: TopicNote = { status: "todo", notes: "" };

/* ── Your own questions and cards (the starter set lives in bank.ts) ── */
export const QUESTIONS_KEY = "study.questions";
export const QUESTIONS_SEED: readonly Question[] = [];
export const CARDS_KEY = "study.cards";
export const CARDS_SEED: readonly Flashcard[] = [];
export const REVIEWS_KEY = "study.reviews";
export const REVIEWS_SEED: Readonly<Partial<Record<string, CardState>>> = {};

/* ── Tryouts ── */
export type TryoutSession = {
  test: TryoutKind;
  /** Set when the tryout drills one topic. */
  topic: string | null;
  questionIds: readonly string[];
  answers: readonly (number | null)[];
  flagged: readonly boolean[];
  current: number;
  startedAt: number;
  endsAt: number;
};
export type TryoutResult = {
  id: string;
  date: ISODate;
  test: TryoutKind;
  topic: string | null;
  correct: number;
  total: number;
  score: number;
  seconds: number;
  questionIds: readonly string[];
  answers: readonly (number | null)[];
};
export const SESSION_KEY = "study.session";
export const SESSION_SEED: TryoutSession | null = null;
export const RESULTS_KEY = "study.tryouts";
export const RESULTS_SEED: readonly TryoutResult[] = [];

/** Starter questions plus yours; only yours can be deleted. */
export function useQuestions() {
  const own = useCollection<Question>(QUESTIONS_KEY, QUESTIONS_SEED);
  const all = useMemo(() => [...STARTER_QUESTIONS, ...own.items], [own.items]);
  const byId = useMemo(() => new Map(all.map((question) => [question.id, question])), [all]);
  return { ...own, all, byId };
}

export function useCards() {
  const own = useCollection<Flashcard>(CARDS_KEY, CARDS_SEED);
  const all = useMemo(() => [...STARTER_CARDS, ...own.items], [own.items]);
  return { ...own, all };
}

export const useTopicNotes = () => usePersistentState<TopicNotes>(TOPICS_KEY, TOPICS_SEED);
export const usePlan = () => usePersistentState<StudyPlan>(PLAN_KEY, PLAN_SEED);
export const useResults = () => useCollection<TryoutResult>(RESULTS_KEY, RESULTS_SEED);

/** Ids of the questions whose latest answer in a tryout was right. */
export function knownRight(results: readonly TryoutResult[], byId: ReadonlyMap<string, Question>) {
  const latest = new Map<string, boolean>();
  for (const result of results) result.questionIds.forEach((id, i) => latest.set(id, byId.get(id)?.answer === result.answers[i]));
  return new Set([...latest].filter(([, right]) => right).map(([id]) => id));
}

/** Right / asked per topic across every saved tryout. */
export function useTopicAccuracy() {
  const { items } = useResults();
  const { byId } = useQuestions();
  return useMemo(() => {
    const tally = new Map<string, { right: number; asked: number }>();
    for (const result of items) {
      result.questionIds.forEach((id, i) => {
        const question = byId.get(id);
        if (!question) return;
        const entry = tally.get(question.topic) ?? { right: 0, asked: 0 };
        entry.asked += 1;
        if (result.answers[i] === question.answer) entry.right += 1;
        tally.set(question.topic, entry);
      });
    }
    return tally;
  }, [items, byId]);
}
