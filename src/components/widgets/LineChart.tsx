"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { useElementWidth } from "@/hooks/useElementWidth";
import { cx } from "@/lib/cx";
import { daysBetween, formatDate, type ISODate } from "@/lib/date";
import { formatNumber as fmt } from "@/lib/number";
import s from "./LineChart.module.css";

export type Point = { date: ISODate; value: number };

type LineChartProps = {
  points: readonly Point[];
  /** Accessible name, e.g. "Weight trend". */
  label: string;
  unit: string;
  reference?: { value: number; label: string };
  height?: number;
};

const PAD = { top: 16, right: 56, bottom: 28, left: 40 };

function niceStep(range: number) {
  const steps = [0.5, 1, 2, 5, 10, 20, 50];
  return steps.find((step) => range / step <= 4) ?? 100;
}


/** Single-series time line: 2px line, ringed end-dot, hairline grid, crosshair tooltip. */
export function LineChart({ points, label, unit, reference, height = 240 }: LineChartProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);

  const data = [...points].sort((a, b) => a.date.localeCompare(b.date));
  const values = data.map((p) => p.value).concat(reference ? [reference.value] : []);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const step = niceStep(Math.max(rawMax - rawMin, 1));
  const yMin = Math.floor((rawMin - step / 2) / step) * step;
  const yMax = Math.ceil((rawMax + step / 2) / step) * step;
  const ticks = Array.from({ length: Math.round((yMax - yMin) / step) + 1 }, (_, i) => yMin + i * step);

  const span = Math.max(daysBetween(data[0].date, data[data.length - 1].date), 1);
  const plotW = Math.max(width - PAD.left - PAD.right, 1);
  const plotH = height - PAD.top - PAD.bottom;
  const x = (date: ISODate) => PAD.left + (daysBetween(data[0].date, date) / span) * plotW;
  const y = (v: number) => PAD.top + (1 - (v - yMin) / (yMax - yMin)) * plotH;

  const path = data.map((p, i) => `${i ? "L" : "M"}${x(p.date).toFixed(1)},${y(p.value).toFixed(1)}`).join("");
  const last = data[data.length - 1];
  const shown = active === null ? null : data[active];

  function nearest(event: PointerEvent<SVGRectElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const px = event.clientX - box.left + PAD.left;
    let best = 0;
    data.forEach((p, i) => {
      if (Math.abs(x(p.date) - px) < Math.abs(x(data[best].date) - px)) best = i;
    });
    setActive(best);
  }

  function onKey(event: KeyboardEvent<SVGSVGElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const delta = event.key === "ArrowRight" ? 1 : -1;
    setActive((i) => Math.min(Math.max((i ?? data.length) + delta, 0), data.length - 1));
  }

  return (
    <div ref={ref} className={s.wrap}>
      {width > 0 && (
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={`${label}: ${data.length} entries, latest ${fmt(last.value)} ${unit}. Use the left/right arrow keys to step through each point.`}
          tabIndex={0}
          onKeyDown={onKey}
          onBlur={() => setActive(null)}
          className={s.svg}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} className={s.grid} />
              <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className={cx("text-caption-2", s.axis)}>
                {fmt(t)}
              </text>
            </g>
          ))}
          <text x={PAD.left} y={height - 8} className={cx("text-caption-2", s.axis)}>
            {formatDate(data[0].date, "short")}
          </text>
          <text x={width - PAD.right} y={height - 8} textAnchor="end" className={cx("text-caption-2", s.axis)}>
            {formatDate(last.date, "short")}
          </text>

          {reference && (
            <g>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(reference.value)} y2={y(reference.value)} className={s.reference} />
              <text x={width - PAD.right + 6} y={y(reference.value)} dy="0.32em" className={cx("text-caption-2", s.axis)}>
                {reference.label}
              </text>
            </g>
          )}

          <path d={path} className={s.line} />
          <circle cx={x(last.date)} cy={y(last.value)} r={4} className={s.dot} />
          <text x={x(last.date) + 10} y={y(last.value)} dy="0.32em" className={cx("text-caption-em", "tabular", s.endLabel)}>
            {fmt(last.value)}
          </text>

          {shown && (
            <g pointerEvents="none">
              <line x1={x(shown.date)} x2={x(shown.date)} y1={PAD.top} y2={PAD.top + plotH} className={s.crosshair} />
              <circle cx={x(shown.date)} cy={y(shown.value)} r={5} className={s.dot} />
            </g>
          )}
          <rect
            x={PAD.left}
            y={PAD.top}
            width={plotW}
            height={plotH}
            fill="transparent"
            onPointerMove={nearest}
            onPointerLeave={() => setActive(null)}
          />
        </svg>
      )}
      {shown && (
        <div
          className={s.tooltip}
          style={{ left: Math.min(Math.max(x(shown.date), 64), width - 64), top: Math.max(y(shown.value) - 12, 0) }}
          aria-live="polite"
        >
          <span className="text-caption-2">{formatDate(shown.date, "medium")}</span>
          <span className={cx("text-subheadline-em", "tabular")}>
            {fmt(shown.value)} {unit}
          </span>
        </div>
      )}
    </div>
  );
}
