"use client";

import { useMemo, useState } from "react";
import { Button, Card, CardHeader, Dialog, Icon, IconButton, List, ListItem } from "@/components/ui";
import { EmptyState, EntryFields, MonthCalendar, readEntry, type DayMarker } from "@/components/widgets";
import s from "@/components/widgets/widgets.module.css";
import { useCollection } from "@/hooks/usePersistentState";
import { useToday } from "@/hooks/useToday";
import { cx } from "@/lib/cx";
import { formatDate, relativeDays, type ISODate } from "@/lib/date";
import { SHEET_COLUMNS, WORK_CATEGORIES, WORK_FIELDS, WORK_KEY, WORK_SEED, type WorkEntry } from "./data";

const monthOf = (date: ISODate) => `${date.slice(0, 7)}-01`;

export function WorkCalendar() {
  const today = useToday();
  const { items, add, update, remove } = useCollection<WorkEntry>(WORK_KEY, WORK_SEED);
  const [month, setMonth] = useState<ISODate | null>(null);
  const [selected, setSelected] = useState<ISODate | null>(null);
  const [open, setOpen] = useState(false);

  const day = selected ?? today;
  const shownMonth = month ?? (today && monthOf(today));

  const markers = useMemo(() => {
    const map: Record<ISODate, DayMarker> = {};
    for (const entry of items) {
      const marker = (map[entry.date] ??= { count: 0, deadline: false });
      marker.count += 1;
      marker.deadline ||= entry.deadline;
    }
    return map;
  }, [items]);

  const dayEntries = items.filter((entry) => entry.date === day);
  const deadlines = today
    ? items.filter((e) => e.deadline && e.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6)
    : [];

  function select(date: ISODate) {
    setSelected(date);
    setMonth(monthOf(date));
  }

  return (
    <div className={s.split}>
      <Card variant="filled">
        {shownMonth ? (
          <MonthCalendar
            month={shownMonth}
            onMonthChange={setMonth}
            selected={day}
            onSelect={select}
            today={today}
            markers={markers}
          />
        ) : (
          <EmptyState text="Loading the calendar…" />
        )}
      </Card>

      <div className={s.stack}>
        <Card variant="filled">
          <CardHeader
            title={day ? formatDate(day, "long") : "Today"}
            subtitle={`${dayEntries.length} ${dayEntries.length === 1 ? "entry" : "entries"}`}
            action={
              <Button variant="text" icon="add" onClick={() => setOpen(true)} disabled={!day}>
                Log
              </Button>
            }
          />
          {dayEntries.length === 0 ? (
            <EmptyState text="Nothing logged for this day yet." />
          ) : (
            <List>
              {dayEntries.map((entry) => (
                <ListItem
                  key={entry.id}
                  leading={<Icon name={entry.deadline ? "flag" : "work"} size={20} />}
                  overline={entry.deadline ? `${entry.category} · deadline` : entry.category}
                  headline={entry.activity}
                  supporting={entry.note || undefined}
                  trailing={
                    <>
                      <IconButton
                        icon="flag"
                        label={entry.deadline ? "Unmark deadline" : "Mark as deadline"}
                        selected={entry.deadline}
                        onClick={() => update(entry.id, { deadline: !entry.deadline })}
                      />
                      <IconButton icon="delete" label={`Delete "${entry.activity}"`} onClick={() => remove(entry.id, entry.activity)} />
                    </>
                  }
                />
              ))}
            </List>
          )}
        </Card>

        <Card variant="filled">
          <CardHeader title="Upcoming deadlines" />
          {deadlines.length === 0 ? (
            <EmptyState text="No deadlines coming up." />
          ) : (
            <List>
              {deadlines.map((entry) => (
                <ListItem
                  key={entry.id}
                  overline={today ? relativeDays(today, entry.date) : undefined}
                  headline={entry.activity}
                  supporting={`${formatDate(entry.date, "medium")} · ${entry.category}`}
                  trailing={<IconButton icon="arrow_forward" label="Open that day" onClick={() => select(entry.date)} />}
                />
              ))}
            </List>
          )}
        </Card>

        <p className={cx("text-footnote", s.footnote)}>
          Google Sheet sync is coming. Use this column order: {SHEET_COLUMNS.join(" · ")}.
        </p>
      </div>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        headline="Log activity"
        onSubmit={(data) => add(readEntry<Omit<WorkEntry, "id">>(data, WORK_FIELDS))}
      >
        <EntryFields key={day} fields={WORK_FIELDS} defaults={{ date: day, category: WORK_CATEGORIES[0] }} />
      </Dialog>
    </div>
  );
}
