import Link from "next/link";
import type { ReactNode } from "react";
import { MauriceAvatar, Sidebar, TabBar, Toaster, type NavGroup, type NavItem } from "@/components/ui";
import s from "./AppShell.module.css";

type ShellProps = {
  /** Shown next to Maurice's face; the brand links to `home`. */
  name: string;
  home: NavItem;
  groups: readonly NavGroup[];
  tabs: readonly NavItem[];
  /** Under the brand in the sidebar, e.g. the search field. */
  sidebarExtra?: ReactNode;
  /** Bottom of the sidebar. */
  footer: ReactNode;
  /** Top-right buttons on phones. */
  actions: ReactNode;
  /** Sheets and listeners mounted once (settings, command bar, …). */
  overlays?: ReactNode;
  children: ReactNode;
};

function Brand({ name, home, compact = false }: { name: string; home: NavItem; compact?: boolean }) {
  return (
    <Link href={home.href} className={s.brand} aria-label={`${name}, go to ${home.label}`}>
      <MauriceAvatar size={compact ? 32 : 36} />
      <span className="text-headline">{name}</span>
    </Link>
  );
}

/**
 * Sidebar on wide screens; compact top bar + floating tab bar on phones. Shared by the dashboard
 * (AppShell) and the standalone UPKP app, which pass their own menus and overlays.
 */
export function Shell({ name, home, groups, tabs, sidebarExtra, footer, actions, overlays, children }: ShellProps) {
  return (
    <div className={s.shell}>
      <div className={s.sidebar}>
        <Sidebar
          groups={groups}
          header={
            <>
              <Brand name={name} home={home} />
              {sidebarExtra}
            </>
          }
          footer={footer}
        />
      </div>
      <div className={s.main}>
        <header className={s.topBar}>
          <Brand name={name} home={home} compact />
          <div className={s.topActions}>{actions}</div>
        </header>
        <main className={s.content}>{children}</main>
      </div>
      <div className={s.tabBar}>
        <TabBar items={tabs} />
      </div>
      <Toaster />
      {overlays}
    </div>
  );
}
