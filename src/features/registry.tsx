import type { ComponentType } from "react";
import type { SubKey } from "@/config/navigation";
import { Launchers } from "./automation/Launchers";
import { Board } from "./body/Board";
import { RunEvents } from "./body/RunEvents";
import { Weight } from "./body/Weight";
import { Assets } from "./craft/Assets";
import { Production } from "./craft/Production";
import { Release } from "./craft/Release";
import { Research } from "./craft/Research";
import { ScriptVo } from "./craft/ScriptVo";
import { StyleGuide } from "./craft/StyleGuide";
import { Flashcards } from "./study/Flashcards";
import { Materials } from "./study/Materials";
import { Plan } from "./study/Plan";
import { Topics } from "./study/Topics";
import { Tryout } from "./study/Tryout";
import { Satu } from "./work/satu/Satu";
import { Scanner } from "./work/scanner/Scanner";
import { WorkCalendar } from "./work/WorkCalendar";

/** One screen per sub menu. `satisfies` makes the build fail if a menu in config has no screen. */
export const FEATURES = {
  "work/calendar": WorkCalendar,
  "work/scanner": Scanner,
  "work/satu": Satu,
  "craft/production": Production,
  "craft/script-vo": ScriptVo,
  "craft/style": StyleGuide,
  "craft/assets": Assets,
  "craft/research": Research,
  "craft/release": Release,
  "body/board": Board,
  "body/weight": Weight,
  "body/races": RunEvents,
  "study/plan": Plan,
  "study/topics": Topics,
  "study/materials": Materials,
  "study/tryout": Tryout,
  "study/flashcards": Flashcards,
  "automation/launchers": Launchers,
} satisfies Record<SubKey, ComponentType>;
