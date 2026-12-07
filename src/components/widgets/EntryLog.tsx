"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { Button, Card, CardHeader, Dialog, IconButton, List, ListItem } from "@/components/ui";
import { useCollection } from "@/hooks/usePersistentState";
import { useToday } from "@/hooks/useToday";
import { EmptyState } from "./EmptyState";
import { EntryFields, readEntry, type Field } from "./EntryFields";

type Row = Omit<ComponentProps<typeof ListItem>, "trailing">;

type EntryLogProps<T extends { id: string }> = {
  storageKey: string;
  seed: readonly T[];
  fields: readonly Field[];
  title: string;
  subtitle?: string;
  addLabel: string;
  emptyText: string;
  /** Rendered row for one record (the delete button is added automatically). */
  row: (item: T) => Row;
  sort?: (a: T, b: T) => number;
  /** Extra per-row buttons, rendered before the delete button. */
  actions?: (item: T, update: (patch: Partial<T>) => void) => ReactNode;
  /** Fields of type "date" default to today; override or add other defaults here. */
  defaults?: Partial<Record<string, string>>;
};

/** A titled list of records with an "add" dialog generated from a field schema. */
export function EntryLog<T extends { id: string }>(props: EntryLogProps<T>) {
  const { storageKey, seed, fields, title, subtitle, addLabel, emptyText, row, sort, actions, defaults } = props;
  const { items, add, update, remove } = useCollection<T>(storageKey, seed);
  const [open, setOpen] = useState(false);
  const today = useToday();

  const dateDefaults = Object.fromEntries(fields.filter((f) => f.type === "date").map((f) => [f.name, today]));
  const sorted = sort ? [...items].sort(sort) : items;

  return (
    <Card variant="filled">
      <CardHeader
        title={title}
        subtitle={subtitle}
        action={
          <Button variant="text" icon="add" onClick={() => setOpen(true)}>
            {addLabel}
          </Button>
        }
      />
      {sorted.length === 0 ? (
        <EmptyState text={emptyText} />
      ) : (
        <List>
          {sorted.map((item) => {
            const fields = row(item);
            const name = typeof fields.headline === "string" ? fields.headline : undefined;
            return (
              <ListItem
                key={item.id}
                {...fields}
                trailing={
                  <>
                    {actions?.(item, (patch) => update(item.id, patch))}
                    <IconButton icon="delete" label={name ? `Delete “${name}”` : "Delete this entry"} onClick={() => remove(item.id, name)} />
                  </>
                }
              />
            );
          })}
        </List>
      )}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        headline={addLabel}
        onSubmit={(data) => add(readEntry<Omit<T, "id">>(data, fields))}
      >
        <EntryFields fields={fields} defaults={{ ...dateDefaults, ...defaults }} />
      </Dialog>
    </Card>
  );
}
