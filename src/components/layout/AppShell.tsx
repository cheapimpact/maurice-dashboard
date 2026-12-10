import type { ReactNode } from "react";
import { HOME, PRIMARY_NAV, SIDEBAR_GROUPS } from "@/config/navigation";
import { CommandBar } from "@/features/CommandBar";
import { Reminders } from "@/features/Reminders";
import { SettingsSheet } from "./Settings";
import { Shell } from "./Shell";
import { SearchButton, SearchField, SettingsButton } from "./ShellButtons";

/** The dashboard's shell: every section, search, reminders. App-wide overlays are mounted once here. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <Shell
      name="Maurice"
      home={HOME}
      groups={SIDEBAR_GROUPS}
      tabs={PRIMARY_NAV}
      sidebarExtra={<SearchField />}
      footer={<SettingsButton />}
      actions={
        <>
          <SearchButton />
          <SettingsButton />
        </>
      }
      overlays={
        <>
          <SettingsSheet />
          <CommandBar />
          <Reminders />
        </>
      }
    >
      {children}
    </Shell>
  );
}
