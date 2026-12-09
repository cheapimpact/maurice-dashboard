import type { Section } from "./menu";

/** The Study menu. Its own file so the standalone UPKP app (upkp/) can use it without the other sections. */
export const STUDY = {
  slug: "study",
  label: "Study",
  icon: "school",
  description: "UPKP exam prep: syllabus, tryouts and flashcards",
  subs: [
    { slug: "plan", label: "Plan", icon: "flag", description: "Your level, exam date, targets and what to study next" },
    { slug: "topics", label: "Topics", icon: "topic", description: "The UPKP syllabus with your status and notes" },
    { slug: "materials", label: "Materials", icon: "menu_book", description: "Study notes per topic: the rules, tables and tricks to know" },
    { slug: "tryout", label: "Tryout", icon: "quiz", description: "Timed practice tests, scored like the real one" },
    { slug: "flashcards", label: "Flashcards", icon: "style", description: "Facts to know by heart, spaced out" },
  ],
} as const satisfies Section;
