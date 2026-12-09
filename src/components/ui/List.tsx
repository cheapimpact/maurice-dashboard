import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Icon } from "./Icon";
import { Pressable } from "./Pressable";
import { tintStyle, type Tint } from "./tint";
import s from "./List.module.css";

/** Inset-grouped list (iOS Settings style). Place inside a Card. */
export function List({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <ul role="list" className={cx(s.list, className)}>
      {children}
    </ul>
  );
}

type ListItemProps = {
  headline: ReactNode;
  supporting?: ReactNode;
  overline?: ReactNode;
  /** Icon shown in a colored rounded tile. */
  leading?: ReactNode;
  tint?: Tint;
  trailing?: ReactNode;
  /** Keep `trailing` visible with a mouse too (for a row's main action, not secondary buttons). */
  pinTrailing?: boolean;
  href?: string;
  external?: boolean;
  /** Makes the row a button (e.g. to open a sheet) when it has no href. */
  onClick?: () => void;
};

export function ListItem({ headline, supporting, overline, leading, tint, trailing, pinTrailing, href, external, onClick }: ListItemProps) {
  const body = (
    <>
      {leading && (
        <span className={s.tile} style={tintStyle(tint)}>
          {leading}
        </span>
      )}
      <span className={s.text}>
        {overline && <span className={cx("text-caption-2", s.overline)}>{overline}</span>}
        <span className={cx("text-body", s.headline)}>{headline}</span>
        {supporting && <span className={cx("text-subheadline", s.supporting)}>{supporting}</span>}
      </span>
      {(href || onClick) && !trailing && <Icon name={external ? "open_in_new" : "chevron_right"} size={18} className={s.chevron} />}
    </>
  );
  return (
    <li className={cx(s.item, Boolean(leading) && s.withTile)}>
      {href || onClick ? (
        <Pressable href={href} external={external} onClick={onClick} className={cx("state-layer", s.row, s.interactive)}>
          {body}
        </Pressable>
      ) : (
        <div className={s.row}>{body}</div>
      )}
      {trailing && <span className={cx(s.trailing, pinTrailing && s.pinned)}>{trailing}</span>}
    </li>
  );
}
