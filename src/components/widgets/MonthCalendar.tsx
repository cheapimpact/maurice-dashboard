"use client";

import { IconButton } from "@/components/ui";
import { cx } from "@/lib/cx";
import { formatDate, monthGrid, shiftMonth, WEEKDAYS_SHORT, type ISODate } from "@/lib/date";
import s from "./MonthCalendar.module.css";

export type DayMarker = { count: number; deadline: boolean };

type MonthCalendarProps = {
  month: ISODate; // YYYY-MM-01
  onMonthChange: (month: ISODate) => void;
  selected: ISODate | null;
  onSelect: (date: ISODate) => void;
  today: ISODate | null;
  markers: Readonly<Record<ISODate, DayMarker>>;
};

export function MonthCalendar({ month, onMonthChange, selected, onSelect, today, markers }: MonthCalendarProps) {
  const days = monthGrid(month);
  const monthKey = month.slice(0, 7);

  return (
    <div className={s.calendar}>
      <div className={s.header}>
        <h2 className={cx("text-headline", s.title)}>{formatDate(month, "month")}</h2>
        <IconButton icon="chevron_left" label="Previous month" onClick={() => onMonthChange(shiftMonth(month, -1))} />
        <IconButton icon="chevron_right" label="Next month" onClick={() => onMonthChange(shiftMonth(month, 1))} />
      </div>
      <div className={s.grid} role="grid" aria-label={formatDate(month, "month")}>
        {WEEKDAYS_SHORT.map((day) => (
          <span key={day} role="columnheader" className={cx("text-caption-em", s.weekday)}>
            {day}
          </span>
        ))}
        {days.map((date) => {
          const marker = markers[date];
          const label = `${formatDate(date, "long")}${marker ? `, ${marker.count} ${marker.count === 1 ? "entry" : "entries"}${marker.deadline ? ", has a deadline" : ""}` : ""}`;
          return (
            <button
              key={date}
              type="button"
              role="gridcell"
              aria-label={label}
              aria-selected={date === selected}
              aria-current={date === today ? "date" : undefined}
              onClick={() => onSelect(date)}
              className={cx("state-layer", "text-subheadline", "tabular", s.day, !date.startsWith(monthKey) && s.outside)}
            >
              <span className={s.number}>{Number(date.slice(8))}</span>
              {marker && <span className={cx(s.dot, marker.deadline && s.deadline)} aria-hidden="true" />}
            </button>
          );
        })}
      </div>
      <p className={cx("text-footnote", s.legend)}>
        <span className={s.dot} aria-hidden="true" /> has entries
        <span className={cx(s.dot, s.deadline)} aria-hidden="true" /> has a deadline
      </p>
    </div>
  );
}
