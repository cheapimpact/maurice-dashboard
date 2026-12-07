"use client";

import { useState } from "react";
import { Button, Checkbox, Dialog, FieldGroup, Icon, IconButton, Segmented, SelectField, TextArea, TextField } from "@/components/ui";
import { PRIORITIES, type KanbanCard, type Priority, type Subtask } from "./kanban";
import s from "./Kanban.module.css";

type Patch = Partial<Omit<KanbanCard, "id">>;

type CardSheetProps = {
  card: KanbanCard | null;
  /** The card's column as shown on the board (stored columns that no longer exist fall back to the first). */
  column: string;
  columns: readonly string[];
  itemName: string;
  onChange: (patch: Patch) => void;
  onDelete: () => void;
  onClose: () => void;
};

const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

/** Card details, edited live like Apple Reminders' detail view: every change is saved as you type. */
export function CardSheet({ card, itemName, onClose, ...rest }: CardSheetProps) {
  return (
    <Dialog open={card !== null} onClose={onClose} headline={`${capitalize(itemName)} details`}>
      {card && <Details key={card.id} card={card} itemName={itemName} {...rest} />}
    </Dialog>
  );
}

type PriorityOption = Priority | "none";
const PRIORITY_OPTIONS: readonly { value: PriorityOption; label: string }[] = [
  { value: "none", label: "None" },
  ...PRIORITIES.map((value) => ({ value, label: capitalize(value) })),
];

const splitTags = (text: string) => [...new Set(text.split(",").map((tag) => tag.trim().replace(/^#/, "")).filter(Boolean))];

function Details({ card, column, columns, itemName, onChange, onDelete }: Omit<CardSheetProps, "card" | "onClose"> & { card: KanbanCard }) {
  // Title and tags keep their own text while typing (a blank title or a trailing comma isn't saved).
  const [title, setTitle] = useState(card.title);
  const [tags, setTags] = useState((card.tags ?? []).join(", "));
  const [newTask, setNewTask] = useState("");
  const subtasks = card.subtasks ?? [];
  const finished = subtasks.filter((task) => task.done).length;

  const setSubtasks = (next: Subtask[]) => onChange({ subtasks: next });

  function addTask() {
    const label = newTask.trim();
    if (!label) return;
    setSubtasks([...subtasks, { id: crypto.randomUUID(), label, done: false }]);
    setNewTask("");
  }

  return (
    <>
      <TextField
        label="Title"
        value={title}
        required
        onChange={(e) => {
          setTitle(e.target.value);
          if (e.target.value.trim()) onChange({ title: e.target.value.trim() });
        }}
        onBlur={() => !title.trim() && setTitle(card.title)}
      />
      <TextArea
        label="Notes"
        placeholder="Add notes"
        value={card.note ?? ""}
        onChange={(e) => onChange({ note: e.target.value || undefined })}
      />
      <div className={s.fieldRow}>
        <SelectField label="Column" options={columns} value={column} onChange={(e) => onChange({ column: e.target.value })} />
        <TextField label="Due date" type="date" value={card.due ?? ""} onChange={(e) => onChange({ due: e.target.value || undefined })} />
      </div>
      <FieldGroup label="Priority">
        <Segmented
          label="Priority"
          options={PRIORITY_OPTIONS}
          value={card.priority ?? "none"}
          onChange={(value) => onChange({ priority: value === "none" ? undefined : value })}
        />
      </FieldGroup>
      <TextField
        label="Tags"
        placeholder="e.g. cyberpunk, short"
        supportingText="Separate with commas"
        value={tags}
        onChange={(e) => {
          setTags(e.target.value);
          onChange({ tags: splitTags(e.target.value) });
        }}
      />

      <FieldGroup label={subtasks.length ? `Subtasks · ${finished} of ${subtasks.length} done` : "Subtasks"}>
        {subtasks.length > 0 && (
          <ul role="list" className={s.subtasks}>
            {subtasks.map((task) => (
              <li key={task.id} className={s.subtask}>
                <Checkbox
                  label={task.label}
                  checked={task.done}
                  onChange={(e) => setSubtasks(subtasks.map((t) => (t.id === task.id ? { ...t, done: e.target.checked } : t)))}
                />
                <IconButton
                  icon="close"
                  label={`Remove “${task.label}”`}
                  className={s.subtaskRemove}
                  onClick={() => setSubtasks(subtasks.filter((t) => t.id !== task.id))}
                />
              </li>
            ))}
          </ul>
        )}
        <label className={s.addTask}>
          <Icon name="add" size={22} />
          <input
            className="text-body"
            placeholder="Add subtask"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              addTask();
            }}
            onBlur={addTask}
          />
        </label>
      </FieldGroup>

      <Button variant="text" icon="delete" className={s.danger} onClick={onDelete}>
        Delete {itemName}
      </Button>
    </>
  );
}
