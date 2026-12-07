"use client";

import { IconButton } from "@/components/ui";
import { EntryLog } from "@/components/widgets";
import { useToday } from "@/hooks/useToday";
import { formatDate, relativeDays } from "@/lib/date";
import { RUN_FIELDS, RUNS_KEY, RUNS_SEED, RUNS_UPDATED, type RunEvent } from "./data";

export function RunEvents() {
  const today = useToday();
  const isPast = (event: RunEvent) => today !== null && event.date < today;

  return (
    <EntryLog<RunEvent>
      storageKey={RUNS_KEY}
      seed={RUNS_SEED}
      fields={RUN_FIELDS}
      title="Races around Jabodetabek"
      subtitle={`Collected ${formatDate(RUNS_UPDATED, "medium")} from public running calendars. Double-check dates & prices on the organiser's site before signing up.`}
      addLabel="Add race"
      emptyText="No races yet."
      sort={(a, b) => Number(isPast(a)) - Number(isPast(b)) || a.date.localeCompare(b.date)}
      row={(event) => ({
        overline: [
          today && !isPast(event) ? relativeDays(today, event.date) : isPast(event) ? "Past" : null,
          formatDate(event.date, "medium"),
          event.registered ? "Signed up" : null,
        ]
          .filter(Boolean)
          .join(" · "),
        headline: event.name,
        supporting: [event.location, event.categories, event.info].filter(Boolean).join(" · "),
        href: event.url || undefined,
        external: true,
      })}
      actions={(event, update) => (
        <IconButton
          icon="verified"
          label={event.registered ? "Unmark as signed up" : "Mark as signed up"}
          selected={event.registered}
          onClick={() => update({ registered: !event.registered })}
        />
      )}
    />
  );
}
