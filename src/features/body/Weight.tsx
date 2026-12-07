"use client";

import type { FormEvent } from "react";
import { Card, CardHeader, IconButton, TextField } from "@/components/ui";
import { EmptyState, EntryLog, LineChart, StatCard } from "@/components/widgets";
import s from "@/components/widgets/widgets.module.css";
import { useCollection, usePersistentState } from "@/hooks/usePersistentState";
import { addDays, formatDate } from "@/lib/date";
import { formatNumber } from "@/lib/number";
import { WEIGHT_FIELDS, WEIGHT_KEY, WEIGHT_SEED, WEIGHT_TARGET_KEY, type WeightEntry } from "./data";

const kg = (n: number) => `${formatNumber(n)} kg`;
const signed = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : "±"}${kg(Math.abs(n))}`;

export function Weight() {
  const { items } = useCollection<WeightEntry>(WEIGHT_KEY, WEIGHT_SEED);
  const [target, setTarget] = usePersistentState<number | null>(WEIGHT_TARGET_KEY, null);

  const sorted = [...items].sort((a, b) => a.date.localeCompare(b.date));
  const latest = sorted.at(-1);
  const monthAgo = latest && [...sorted].reverse().find((e) => e.date <= addDays(latest.date, -30));
  const change = latest && monthAgo ? latest.kg - monthAgo.kg : null;

  function saveTarget(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = Number(String(new FormData(event.currentTarget).get("target")).replace(",", "."));
    setTarget(value > 0 ? value : null);
  }

  return (
    <div className={s.stack}>
      <div className={s.cardGrid}>
        <StatCard
          tint="purple"
          icon="monitor_weight"
          label="Latest"
          value={latest ? kg(latest.kg) : "–"}
          supporting={latest ? formatDate(latest.date, "medium") : "No entries yet"}
        />
        <StatCard
          tint="purple"
          icon={change === null ? "trending_flat" : change > 0 ? "trending_up" : change < 0 ? "trending_down" : "trending_flat"}
          label="Last 30 days"
          value={change === null ? "–" : signed(change)}
          supporting={change === null ? "Needs at least 30 days of entries" : `vs ${formatDate(monthAgo!.date, "short")}`}
        />
        <Card variant="filled">
          <CardHeader
            title="Target"
            subtitle={
              target && latest
                ? `${kg(target)} · ${latest.kg === target ? "reached" : `${kg(Math.abs(latest.kg - target))} to go`}`
                : target
                  ? kg(target)
                  : "Not set"
            }
          />
          <form className={s.inlineForm} onSubmit={saveTarget}>
            <TextField
              key={target ?? "none"}
              name="target"
              label="Target (kg)"
              type="number"
              step="0.1"
              min={20}
              inputMode="decimal"
              defaultValue={target ?? undefined}
            />
            <IconButton icon="check" label="Save target" variant="tonal" type="submit" />
          </form>
        </Card>
      </div>

      <Card variant="filled">
        <CardHeader title="Weight trend" />
        {sorted.length >= 2 ? (
          <LineChart
            label="Weight trend"
            unit="kg"
            points={sorted.map((entry) => ({ date: entry.date, value: entry.kg }))}
            reference={target ? { value: target, label: "Target" } : undefined}
          />
        ) : (
          <EmptyState text="Log your weight at least twice to see a trend." />
        )}
      </Card>

      <EntryLog<WeightEntry>
        storageKey={WEIGHT_KEY}
        seed={WEIGHT_SEED}
        fields={WEIGHT_FIELDS}
        title="Weight log"
        addLabel="Log weight"
        emptyText="No weight entries yet."
        sort={(a, b) => b.date.localeCompare(a.date)}
        row={(entry) => ({
          overline: formatDate(entry.date, "long"),
          headline: kg(entry.kg),
          supporting: entry.note || undefined,
        })}
      />
    </div>
  );
}
