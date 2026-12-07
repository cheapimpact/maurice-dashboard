import type { CSSProperties } from "react";
import { cx } from "@/lib/cx";
import type { IconName } from "./icons";

type IconProps = {
  name: IconName;
  filled?: boolean;
  size?: number;
  className?: string;
};

/** Material Symbols Rounded at a weight that sits close to SF Symbols. */
export function Icon({ name, filled = false, size = 22, className }: IconProps) {
  const style: CSSProperties = {
    fontSize: size,
    fontVariationSettings: `"FILL" ${filled ? 1 : 0}, "wght" 450, "GRAD" 0, "opsz" ${Math.min(Math.max(size, 20), 48)}`,
  };
  return (
    <span aria-hidden="true" className={cx("material-symbols-rounded", className)} style={style}>
      {name}
    </span>
  );
}
