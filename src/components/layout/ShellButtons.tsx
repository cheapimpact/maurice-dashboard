"use client";

import { useSyncExternalStore } from "react";
import { Icon, IconButton } from "@/components/ui";
import { openOverlay } from "@/hooks/useOverlay";
import { cx } from "@/lib/cx";
import s from "./AppShell.module.css";

const noop = () => () => {};
const isApple = () => /Mac|iPhone|iPad/.test(navigator.platform);

/** "⌘K" on Apple devices, "Ctrl K" elsewhere (and during server render). */
function useShortcutLabel() {
  return useSyncExternalStore(noop, () => (isApple() ? "⌘K" : "Ctrl K"), () => "Ctrl K");
}

/** Sidebar search field that opens the command bar. */
export function SearchField() {
  const shortcut = useShortcutLabel();
  return (
    <button type="button" className={cx("text-subheadline", s.search)} onClick={() => openOverlay("command")}>
      <Icon name="search" size={18} />
      Search
      <kbd className={cx("text-footnote", s.kbd)}>{shortcut}</kbd>
    </button>
  );
}

export function SearchButton() {
  return <IconButton icon="search" label="Search" onClick={() => openOverlay("command")} />;
}

export function SettingsButton() {
  return <IconButton icon="settings" label="Settings" onClick={() => openOverlay("settings")} />;
}
