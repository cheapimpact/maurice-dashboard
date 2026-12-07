import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

export type PressableProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & {
  /** Internal route → next/link. With `external`, a new-tab <a>. Without href → <button>. */
  href?: string;
  external?: boolean;
  className?: string;
  children: ReactNode;
};

/** The single place that decides button vs. link, shared by every clickable M3 component. */
export function Pressable({ href, external, className, children, type = "button", ...buttonProps }: PressableProps) {
  if (href) {
    const { title, "aria-label": ariaLabel, "aria-current": ariaCurrent } = buttonProps;
    const linkProps = { className, title, "aria-label": ariaLabel, "aria-current": ariaCurrent };
    return external ? (
      <a href={href} target="_blank" rel="noopener noreferrer" {...linkProps}>
        {children}
      </a>
    ) : (
      <Link href={href} {...linkProps}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={className} {...buttonProps}>
      {children}
    </button>
  );
}
