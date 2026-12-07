"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { usePersistentState } from "@/hooks/usePersistentState";
import { cx } from "@/lib/cx";
import { Icon } from "./Icon";
import type { IconName } from "./icons";
import s from "./Navigation.module.css";

export type NavItem = { href: string; label: string; icon: IconName };
export type NavGroup = { label?: string; items: readonly NavItem[] };

/** "/" only matches itself; other items also stay active on their child routes. */
export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

const COLLAPSED_KEY = "nav.collapsed";
const NONE_COLLAPSED: readonly string[] = [];

function NavRows({ items, pathname }: { items: readonly NavItem[]; pathname: string }) {
  return (
    <ul role="list" className={s.rows}>
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.href}>
            <Link href={item.href} aria-current={active ? "page" : undefined} className={cx("text-subheadline", s.row)}>
              <Icon name={item.icon} size={19} filled={active} className={s.rowIcon} />
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

type SidebarProps = { groups: readonly NavGroup[]; header?: ReactNode; footer?: ReactNode };

/**
 * macOS-style source list: translucent, grouped, accent-tinted icons. Desktop only.
 * Labelled groups collapse from their header; which ones are closed is remembered.
 */
export function Sidebar({ groups, header, footer }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = usePersistentState(COLLAPSED_KEY, NONE_COLLAPSED);
  // Animate only after a click, so groups stored as closed don't visibly fold up on page load.
  const [animate, setAnimate] = useState(false);

  function toggle(label: string) {
    setAnimate(true);
    setCollapsed((list) => (list.includes(label) ? list.filter((l) => l !== label) : [...list, label]));
  }

  return (
    <nav aria-label="Main menu" className={s.sidebar}>
      {header}
      <div className={cx(s.groups, animate && s.animate)}>
        {groups.map((group, index) => {
          if (!group.label) return <NavRows key={index} items={group.items} pathname={pathname} />;
          const open = !collapsed.includes(group.label);
          const id = `nav-${group.label.toLowerCase()}`;
          return (
            <div key={group.label} className={s.group}>
              <button
                type="button"
                className={cx("text-caption-em", s.groupToggle)}
                aria-expanded={open}
                aria-controls={id}
                onClick={() => toggle(group.label!)}
              >
                {group.label}
                <Icon name="chevron_right" size={16} className={s.disclosure} />
              </button>
              <div id={id} className={s.collapse} data-collapsed={open ? undefined : ""} inert={!open}>
                <NavRows items={group.items} pathname={pathname} />
              </div>
            </div>
          );
        })}
      </div>
      {footer && <div className={s.footer}>{footer}</div>}
    </nav>
  );
}

/** iOS-style floating tab bar. Phones only. */
export function TabBar({ items }: { items: readonly NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main menu" className={s.tabBar}>
      <ul role="list" className={s.tabs}>
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href}>
              <Link href={item.href} aria-current={active ? "page" : undefined} className={s.tab}>
                <Icon name={item.icon} size={24} filled={active} />
                <span className={s.tabLabel}>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
