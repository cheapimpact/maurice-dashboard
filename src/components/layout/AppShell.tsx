import Link from "next/link";
import type { ReactNode } from "react";
import { MauriceAvatar, Sidebar, TabBar, Toaster } from "@/components/ui";
import { PRIMARY_NAV, SIDEBAR_GROUPS } from "@/config/navigation";
import { CommandBar } from "@/features/CommandBar";
import { Reminders } from "@/features/Reminders";
import { SettingsSheet } from "./Settings";
import { SearchButton, SearchField, SettingsButton } from "./ShellButtons";
import s from "./AppShell.module.css";

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className={s.brand} aria-label="Maurice, go to Home">
      <MauriceAvatar size={compact ? 32 : 36} />
      <span className="text-headline">Maurice</span>
    </Link>
  );
}

/** Sidebar on wide screens; compact top bar + floating tab bar on phones. App-wide overlays are mounted once here. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className={s.shell}>
      <div className={s.sidebar}>
        <Sidebar
          groups={SIDEBAR_GROUPS}
          header={
            <>
              <Brand />
              <SearchField />
            </>
          }
          footer={<SettingsButton />}
        />
      </div>
      <div className={s.main}>
        <header className={s.topBar}>
          <Brand compact />
          <div className={s.topActions}>
            <SearchButton />
            <SettingsButton />
          </div>
        </header>
        <main className={s.content}>{children}</main>
      </div>
      <div className={s.tabBar}>
        <TabBar items={PRIMARY_NAV} />
      </div>
      <Toaster />
      <SettingsSheet />
      <CommandBar />
      <Reminders />
    </div>
  );
}
