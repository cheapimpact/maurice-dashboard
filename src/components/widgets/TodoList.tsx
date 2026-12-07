"use client";

import type { FormEvent } from "react";
import { Card, CardHeader, Checkbox, IconButton, TextField } from "@/components/ui";
import { useCollection } from "@/hooks/usePersistentState";
import { EmptyState } from "./EmptyState";
import s from "./widgets.module.css";

export type Todo = { id: string; label: string; note?: string; done: boolean };

type TodoListProps = {
  storageKey: string;
  seed: readonly Todo[];
  title: string;
  subtitle?: string;
  inputLabel: string;
};

/** Editable list with checkboxes: add inline, tick, delete. */
export function TodoList({ storageKey, seed, title, subtitle, inputLabel }: TodoListProps) {
  const { items, add, update, remove } = useCollection<Todo>(storageKey, seed);
  const open = items.filter((item) => !item.done).length;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const label = String(new FormData(form).get("label") ?? "").trim();
    if (label) add({ label, done: false });
    form.reset();
  }

  return (
    <Card variant="filled">
      <CardHeader title={`${title} · ${open} to go`} subtitle={subtitle} />
      <form className={s.inlineForm} onSubmit={submit}>
        <TextField name="label" label={inputLabel} autoComplete="off" />
        <IconButton icon="add" label="Add" variant="filled" type="submit" />
      </form>
      {items.length === 0 ? (
        <EmptyState text="Nothing here yet." />
      ) : (
        <ul role="list" className={s.checks}>
          {items.map((item) => (
            <li key={item.id} className={s.todo}>
              <Checkbox
                label={item.label}
                supportingText={item.note}
                checked={item.done}
                onChange={() => update(item.id, { done: !item.done })}
              />
              <IconButton icon="delete" label={`Delete "${item.label}"`} onClick={() => remove(item.id, item.label)} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
