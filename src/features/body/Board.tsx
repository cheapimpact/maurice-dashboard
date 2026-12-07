import { KanbanBoard } from "@/components/widgets";
import { GOAL_BOARD } from "./data";

export function Board() {
  return <KanbanBoard board={GOAL_BOARD} />;
}
