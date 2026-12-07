import type { ReactNode } from "react";
import { Card, Icon, tintStyle, type IconName, type Tint } from "@/components/ui";
import { cx } from "@/lib/cx";
import s from "./widgets.module.css";

type StatCardProps = {
  icon: IconName;
  label: string;
  value: ReactNode;
  supporting?: ReactNode;
  tint?: Tint;
  href?: string;
};

/** Widget-style figure: tinted icon + label, big rounded value, one supporting line. */
export function StatCard({ icon, label, value, supporting, tint = "blue", href }: StatCardProps) {
  return (
    <Card href={href} className={s.stat}>
      <span className={cx("text-subheadline-em", s.statLabel)} style={tintStyle(tint)}>
        <Icon name={icon} size={20} filled className={s.statIcon} />
        {label}
      </span>
      <span className={cx("tabular", s.statValue, s.clamp)}>{value}</span>
      {supporting && <span className={cx("text-footnote", s.muted, s.clamp)}>{supporting}</span>}
    </Card>
  );
}
