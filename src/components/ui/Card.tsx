import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Pressable } from "./Pressable";
import s from "./Card.module.css";

type CardProps = {
  variant?: "elevated" | "filled" | "outlined";
  /** Makes the whole card one link (M3 clickable card). */
  href?: string;
  as?: "div" | "section" | "article" | "li";
  className?: string;
  children: ReactNode;
};

export function Card({ variant = "filled", href, as: Tag = "div", className, children }: CardProps) {
  const classes = cx(s.card, s[variant], className);
  if (href) {
    return (
      <Pressable href={href} className={cx("state-layer", classes, s.clickable)}>
        {children}
      </Pressable>
    );
  }
  return <Tag className={classes}>{children}</Tag>;
}

type CardHeaderProps = { title: ReactNode; subtitle?: ReactNode; action?: ReactNode };

/** Title row reused by every card that has a heading and an optional trailing action. */
export function CardHeader({ title, subtitle, action }: CardHeaderProps) {
  return (
    <div className={s.header}>
      <div className={s.headerText}>
        <h2 className="text-headline">{title}</h2>
        {subtitle && <p className={cx("text-subheadline", s.subtitle)}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
