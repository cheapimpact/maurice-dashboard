"use client";

import { Button, Card, CardHeader, Checkbox } from "@/components/ui";
import { usePersistentState } from "@/hooks/usePersistentState";
import { cx } from "@/lib/cx";
import s from "./widgets.module.css";

export type ChecklistGroup = {
  title: string;
  items: readonly { id: string; label: string; hint?: string }[];
};

type ChecklistProps = {
  storageKey: string;
  groups: readonly ChecklistGroup[];
  /** Shown above the groups with the progress and reset button. */
  title: string;
};

const NONE: readonly string[] = [];

/** Fixed template list (e.g. style rules, upload steps): ticks are saved, reset for the next video. */
export function Checklist({ storageKey, groups, title }: ChecklistProps) {
  const [checked, setChecked] = usePersistentState<readonly string[]>(storageKey, NONE);
  const total = groups.reduce((sum, group) => sum + group.items.length, 0);

  function toggle(id: string) {
    setChecked((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  }

  return (
    <div className={s.stack}>
      <div className={s.toolbar}>
        <p className={cx("text-headline", "tabular")}>
          {title} · {checked.length}/{total}
        </p>
        <Button variant="text" icon="restart_alt" onClick={() => setChecked(NONE)} disabled={checked.length === 0}>
          Reset
        </Button>
      </div>
      <div className={s.cardGrid}>
        {groups.map((group) => (
          <Card key={group.title} variant="filled">
            <CardHeader title={group.title} />
            <div className={s.checks}>
              {group.items.map((item) => (
                <Checkbox
                  key={item.id}
                  label={item.label}
                  supportingText={item.hint}
                  checked={checked.includes(item.id)}
                  onChange={() => toggle(item.id)}
                />
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
