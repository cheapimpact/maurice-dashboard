"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};
const isApple = () => /Mac|iPhone|iPad/.test(navigator.platform);

/** "⌘K" on Apple devices, "Ctrl K" elsewhere (and during server render). */
export function useShortcutLabel(key: string) {
  return useSyncExternalStore(noop, () => (isApple() ? `⌘${key}` : `Ctrl ${key}`), () => `Ctrl ${key}`);
}
