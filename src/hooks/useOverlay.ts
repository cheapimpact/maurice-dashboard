"use client";

import { useSyncExternalStore } from "react";

/**
 * Which app-wide sheet is open. Each sheet is mounted once in the shell and any button
 * (sidebar, top bar, command bar) can open it without prop drilling.
 */
export type Overlay = "settings" | "command" | null;

let current: Overlay = null;
const listeners = new Set<() => void>();

export function openOverlay(overlay: Overlay) {
  current = overlay;
  listeners.forEach((listener) => listener());
}

export const closeOverlay = () => openOverlay(null);

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useOverlay(): Overlay {
  return useSyncExternalStore(subscribe, () => current, () => null);
}
