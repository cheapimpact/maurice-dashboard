import { cx } from "@/lib/cx";
import { Icon } from "./Icon";
import type { IconName } from "./icons";
import s from "./Chip.module.css";

type ChipProps = {
  label: string;
  icon?: IconName;
  /** Filter chip: pass `selected` + `onClick`. Without onClick the chip is a static label. */
  selected?: boolean;
  onClick?: () => void;
  className?: string;
};

export function Chip({ label, icon, selected, onClick, className }: ChipProps) {
  const leading = selected ? "check" : icon;
  const content = (
    <>
      {leading && <Icon name={leading} size={18} />}
      {label}
    </>
  );
  const classes = cx("text-subheadline-em", s.chip, selected && s.selected, leading && s.withIcon, className);
  if (!onClick) return <span className={cx(classes, s.static)}>{content}</span>;
  return (
    <button type="button" aria-pressed={selected} onClick={onClick} className={cx("state-layer", classes)}>
      {content}
    </button>
  );
}
