"use client";

import { useCallback, useSyncExternalStore } from "react";
import { showToast } from "@/lib/toast";

/**
 * State that survives reloads (localStorage), shared by every widget.
 * Server render and first hydration use `seed`; the stored value takes over right after,
 * so there is no hydration mismatch. Seeds must be module-level constants (stable references).
 */

const PREFIX = "dash:v1:";
const EVENT = "dash:storage";
const cache = new Map<string, { raw: string | null; value: unknown }>();

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(PREFIX + key);
  } catch {
    return null;
  }
}

function read<T>(key: string, seed: T): T {
  const raw = readRaw(key);
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  let value: T = seed;
  if (raw !== null) {
    try {
      value = JSON.parse(raw) as T;
    } catch {
      value = seed;
    }
  }
  cache.set(key, { raw, value });
  return value;
}

/** Writes one stored value from outside a component (e.g. after a backup download). */
export function write<T>(key: string, value: T) {
  const raw = JSON.stringify(value);
  cache.set(key, { raw, value });
  try {
    window.localStorage.setItem(PREFIX + key, raw);
  } catch {
    // Storage blocked (private mode): keep the in-memory value for this session.
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function usePersistentState<T>(key: string, seed: T) {
  const value = useSyncExternalStore(
    subscribe,
    () => read(key, seed),
    () => seed,
  );
  const setValue = useCallback(
    (next: T | ((current: T) => T)) => {
      const current = read(key, seed);
      write(key, typeof next === "function" ? (next as (c: T) => T)(current) : next);
    },
    [key, seed],
  );
  return [value, setValue] as const;
}

/** Same as usePersistentState, plus add / update / remove for lists of records with an id. */
export function useCollection<T extends { id: string }>(key: string, seed: readonly T[]) {
  const [items, setItems] = usePersistentState<readonly T[]>(key, seed);
  const add = useCallback((item: Omit<T, "id">) => {
    const id = crypto.randomUUID();
    setItems((list) => [...list, { ...item, id } as T]);
    return id;
  }, [setItems]);
  const update = useCallback((id: string, patch: Partial<T>) => {
    setItems((list) => list.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }, [setItems]);
  /** Deletes, then offers "Undo" in a toast that puts the record back where it was. */
  const remove = useCallback((id: string, label?: string) => {
    let removed: { item: T; index: number } | undefined;
    setItems((list) => {
      const index = list.findIndex((item) => item.id === id);
      if (index === -1) return list;
      removed = { item: list[index], index };
      return list.filter((item) => item.id !== id);
    });
    if (!removed) return;
    const { item, index } = removed;
    showToast({
      message: label ? `Deleted “${label}”` : "Deleted",
      action: { label: "Undo", run: () => setItems((list) => [...list.slice(0, index), item, ...list.slice(index)]) },
    });
  }, [setItems]);
  return { items, add, update, remove, setItems };
}

/* ── Backup ─────────────────────────────────────────────── */

/** `scope` marks a partial backup (e.g. "study."): it holds, and restores, only keys under that prefix. */
export type Backup = { app: "maurice"; version: 1; exportedAt: string; scope?: string; data: Record<string, unknown> };

/** Every stored value (or only those under `scope`), keyed without the prefix. */
export function exportData(scope = ""): Backup {
  const data: Record<string, unknown> = {};
  for (let i = 0; i < window.localStorage.length; i++) {
    const key = window.localStorage.key(i);
    if (!key?.startsWith(PREFIX + scope)) continue;
    try {
      data[key.slice(PREFIX.length)] = JSON.parse(window.localStorage.getItem(key) ?? "null");
    } catch {
      // Skip a corrupt entry rather than failing the whole backup.
    }
  }
  return { app: "maurice", version: 1, exportedAt: new Date().toISOString(), ...(scope && { scope }), data };
}

export function isBackup(value: unknown): value is Backup {
  const backup = value as Backup | null;
  return backup?.app === "maurice" && typeof backup.data === "object" && backup.data !== null;
}

/**
 * Replaces what's stored with the backup's data, then tells every widget to re-read. Only keys under
 * `scope` are touched (default: the backup's own scope), so a Study-only backup leaves everything else alone.
 */
export function importData(backup: Backup, scope = backup.scope ?? "") {
  const existing = Array.from({ length: window.localStorage.length }, (_, i) => window.localStorage.key(i));
  for (const key of existing) if (key?.startsWith(PREFIX + scope)) window.localStorage.removeItem(key);
  for (const [key, value] of Object.entries(backup.data)) {
    if (key.startsWith(scope)) window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  }
  cache.clear();
  window.dispatchEvent(new CustomEvent(EVENT));
}
