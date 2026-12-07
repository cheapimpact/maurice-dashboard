import { daysBetween, type ISODate } from "@/lib/date";

export const PRIORITIES = ["low", "medium", "high"] as const;
export type Priority = (typeof PRIORITIES)[number];
export type Subtask = { id: string; label: string; done: boolean };

export type KanbanCard = {
  id: string;
  title: string;
  column: string;
  note?: string;
  tags?: string[];
  due?: ISODate;
  priority?: Priority;
  subtasks?: Subtask[];
};

/** Everything a board needs; each feature exports one of these next to its seed data. */
export type BoardConfig = {
  storageKey: string;
  columns: readonly string[];
  seed: readonly KanbanCard[];
  /** Cards here are finished: no overdue warnings, no reminders. */
  doneColumn: string;
  /** Word used in labels, e.g. "video" or "goal". */
  itemName: string;
};

/** Apple Reminders-style marks: !, !!, !!!. */
export const priorityMark = (priority?: Priority) => (priority ? "!".repeat(PRIORITIES.indexOf(priority) + 1) : "");

export type DueState = "overdue" | "today" | "soon" | "later";

export function dueState(due: ISODate, today: ISODate): DueState {
  const days = daysBetween(today, due);
  if (days < 0) return "overdue";
  if (days === 0) return "today";
  return days === 1 ? "soon" : "later";
}

/**
 * Moves a card to `column`, placed before `beforeId` (or at the end of that column).
 * Board order is simply the array order, so this is the only place that reorders.
 */
export function moveCard(
  list: readonly KanbanCard[],
  id: string,
  column: string,
  beforeId: string | null,
  columnOf: (card: KanbanCard) => string = (card) => card.column,
): KanbanCard[] {
  const card = list.find((c) => c.id === id);
  if (!card || beforeId === id) return [...list];
  const rest = list.filter((c) => c.id !== id);
  let index: number;
  if (beforeId) {
    index = rest.findIndex((c) => c.id === beforeId);
  } else {
    const last = rest.findLastIndex((c) => columnOf(c) === column);
    index = last === -1 ? rest.length : last + 1;
  }
  if (index === -1) index = rest.length;
  return [...rest.slice(0, index), { ...card, column }, ...rest.slice(index)];
}

/** "#tag" words become tags; the rest is the title. "Edit intro #cyberpunk" → title + ["cyberpunk"]. */
export function parseQuickAdd(text: string): { title: string; tags: string[] } {
  const tags = [...text.matchAll(/#([\p{L}\p{N}_-]+)/gu)].map((match) => match[1]);
  const title = text.replace(/#[\p{L}\p{N}_-]+/gu, "").replace(/\s+/g, " ").trim();
  return { title: title || text.trim(), tags };
}

export function matchesQuery(card: KanbanCard, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [card.title, card.note, ...(card.tags ?? []), ...(card.subtasks ?? []).map((t) => t.label)]
    .some((text) => text?.toLowerCase().includes(q));
}
