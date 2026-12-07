import { Icon } from "@/components/ui";
import { formatDate, type ISODate } from "@/lib/date";
import { cx } from "@/lib/cx";
import { dueState, priorityMark, type KanbanCard } from "./kanban";
import s from "./Kanban.module.css";

function dueLabel(due: ISODate, today: ISODate | null) {
  const state = today ? dueState(due, today) : "later";
  if (state === "today") return "Today";
  if (state === "soon") return "Tomorrow";
  return formatDate(due, "short");
}

/** What a card shows on the board: priority + title, two lines of notes, then due date, subtasks and tags. */
export function CardFace({ card, today, done }: { card: KanbanCard; today: ISODate | null; done: boolean }) {
  const subtasks = card.subtasks ?? [];
  const finished = subtasks.filter((task) => task.done).length;
  const state = card.due && today && !done ? dueState(card.due, today) : null;
  const hasMeta = Boolean(card.due || subtasks.length || card.tags?.length);

  return (
    <>
      <span className={cx("text-subheadline-em", s.title, done && s.doneTitle)}>
        {card.priority && (
          <span className={s.priority} title={`${card.priority} priority`}>
            {priorityMark(card.priority)}{" "}
          </span>
        )}
        {card.title}
      </span>
      {card.note && <span className={cx("text-footnote", s.note)}>{card.note}</span>}
      {hasMeta && (
        <span className={cx("text-footnote", s.meta)}>
          {card.due && (
            <span className={cx(s.metaItem, state === "overdue" && s.overdue, state === "today" && s.dueToday)}>
              <Icon name="event" size={15} />
              {dueLabel(card.due, today)}
            </span>
          )}
          {subtasks.length > 0 && (
            <span className={s.metaItem} title={`${finished} of ${subtasks.length} subtasks done`}>
              <Icon name="checklist" size={15} />
              <span className="tabular">
                {finished}/{subtasks.length}
              </span>
            </span>
          )}
          {card.tags?.map((tag) => (
            <span key={tag}>#{tag}</span>
          ))}
        </span>
      )}
    </>
  );
}
