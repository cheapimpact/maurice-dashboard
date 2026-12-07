"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/lib/cx";
import type { NavItem } from "./Navigation";
import s from "./Tabs.module.css";

/** iOS segmented control used as sub-navigation; scrolls sideways when the labels don't fit. */
export function Tabs({ items, label }: { items: readonly NavItem[]; label: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className={s.scroller}>
      <ul role="list" className={s.track}>
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              className={cx("text-subheadline-em", s.segment)}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

type SegmentedProps<T extends string> = {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** The same segmented control, as buttons that pick a value instead of links. */
export function Segmented<T extends string>({ label, options, value, onChange }: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className={cx(s.track, s.full)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cx("text-subheadline-em", s.segment)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
