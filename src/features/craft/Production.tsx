import { KanbanBoard } from "@/components/widgets";
import { VIDEO_BOARD } from "./data";

export function Production() {
  return <KanbanBoard board={VIDEO_BOARD} />;
}
