import type { Field } from "@/components/widgets";

export const WORK_CATEGORIES = ["Document validation", "Re-examination", "Meeting", "Admin", "Other"] as const;

export type WorkEntry = {
  id: string;
  date: string;
  activity: string;
  category: string;
  deadline: boolean;
  note: string;
};

export const WORK_KEY = "work.entries";
export const WORK_SEED: readonly WorkEntry[] = [];

export const WORK_FIELDS: readonly Field[] = [
  { name: "date", label: "Date", type: "date", required: true },
  { name: "activity", label: "Activity", type: "text", required: true },
  { name: "category", label: "Category", type: "select", options: WORK_CATEGORIES },
  { name: "deadline", label: "This is a deadline", type: "checkbox" },
  { name: "note", label: "Note", type: "text" },
];

/** Column order the Google Sheet should use, so it can be imported later without mapping. */
export const SHEET_COLUMNS = ["Date", "Activity", "Category", "Deadline (Yes/No)", "Note"] as const;
