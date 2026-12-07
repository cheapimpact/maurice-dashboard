import type { BoardConfig, Field, KanbanCard } from "@/components/widgets";

export const BOARD_COLUMNS = ["To do", "Doing", "Done"] as const;
export const BOARD_KEY = "body.board";
export const BOARD_SEED: readonly KanbanCard[] = [
  { id: "b-event", column: "To do", title: "Pick a race & sign up", tags: ["running"] },
  { id: "b-timbang", column: "To do", title: "Weigh in every Monday morning", tags: ["weight"] },
];
export const GOAL_BOARD: BoardConfig = {
  storageKey: BOARD_KEY,
  columns: BOARD_COLUMNS,
  seed: BOARD_SEED,
  doneColumn: "Done",
  itemName: "goal",
};

export type WeightEntry = { id: string; date: string; kg: number; note: string };
export const WEIGHT_KEY = "body.weight";
export const WEIGHT_SEED: readonly WeightEntry[] = [];
export const WEIGHT_TARGET_KEY = "body.weight-target";
export const WEIGHT_FIELDS: readonly Field[] = [
  { name: "date", label: "Date", type: "date", required: true },
  { name: "kg", label: "Weight (kg)", type: "number", step: "0.1", min: 20, required: true },
  { name: "note", label: "Note", type: "text" },
];

export type RunEvent = {
  id: string;
  name: string;
  date: string;
  location: string;
  categories: string;
  info: string;
  url: string;
  registered: boolean;
};

export const RUNS_KEY = "body.runs";
export const RUNS_UPDATED = "2026-11-28";
/** Collected 28 Nov 2026 from public running calendars. Dates & prices change: check the organiser before paying. */
export const RUNS_SEED: readonly RunEvent[] = [
  { id: "r-pertamina", name: "Pertamina Eco RunFest 2026", date: "2026-12-06", location: "GBK · Plaza Parkir Timur & Istora", categories: "1,5K · 5K · 10K · HM", info: "IDR 450–700k", url: "https://ayolari.id/events/jakarta/2026/", registered: false },
  { id: "r-garuda", name: "Garuda Eco Running Festival 2026", date: "2026-12-06", location: "Jakarta Timur", categories: "5K · 10K", info: "", url: "https://indonesiamarathon.com/event/kota/jakarta", registered: false },
  { id: "r-airforce", name: "Air Force Run 2026", date: "2026-12-13", location: "Jakarta Timur", categories: "Kid Dash · 5K · 10K", info: "", url: "https://ayolari.id/events/jakarta/2026/", registered: false },
  { id: "r-jekate", name: "JEKATE Running 2026 by PAM Jaya", date: "2026-12-13", location: "Jakarta Selatan", categories: "5K · 10K", info: "", url: "https://ayolari.id/events/jakarta/2026/", registered: false },
  { id: "r-joirs", name: "Jakarta One Running Series: Jakarta Utara", date: "2027-01-17", location: "Jakarta Utara", categories: "5K", info: "", url: "https://ayolari.id/events/jakarta/", registered: false },
  { id: "r-vibes", name: "Jakarta Vibes Run 2027", date: "2027-03-21", location: "Jakarta Barat", categories: "5K", info: "", url: "https://indonesiamarathon.com/kalender-lari-2027", registered: false },
  { id: "r-bfi", name: "BFI Run 2027", date: "2027-05-30", location: "ICE BSD City, Tangerang", categories: "5K · 10K · HM", info: "HM IDR 649k · registration opens 26 Nov 2026", url: "https://bfi.run/", registered: false },
  { id: "r-jakim", name: "Jakarta International Marathon 2027", date: "2027-06-12", location: "Jakarta · 12–13 June", categories: "5K · 10K · HM · FM", info: "Early bird opens 5 Nov 2026", url: "https://jakim.id/", registered: false },
];

export const RUN_FIELDS: readonly Field[] = [
  { name: "name", label: "Race name", type: "text", required: true },
  { name: "date", label: "Date", type: "date", required: true },
  { name: "location", label: "Location", type: "text" },
  { name: "categories", label: "Distances", type: "text", supportingText: "E.g. 5K · 10K · HM" },
  { name: "info", label: "Price / info", type: "text" },
  { name: "url", label: "Link", type: "url" },
  { name: "registered", label: "Signed up", type: "checkbox" },
];
