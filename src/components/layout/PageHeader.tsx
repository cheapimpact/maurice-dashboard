import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import s from "./PageHeader.module.css";

type PageHeaderProps = {
  title: ReactNode;
  /** Small uppercase line above the title, e.g. the section or today's date. */
  overline?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
};

/** Large-title page header. */
export function PageHeader({ title, overline, description, actions }: PageHeaderProps) {
  return (
    <header className={s.header}>
      <div className={s.text}>
        {overline && <p className={cx("text-footnote", s.overline)}>{overline}</p>}
        <h1 className={cx("text-large-title", s.title)}>{title}</h1>
        {description && <p className={cx("text-callout", s.description)}>{description}</p>}
      </div>
      {actions && <div className={s.actions}>{actions}</div>}
    </header>
  );
}
