/**
 * One app-wide toast at a time (a new one replaces the old), e.g. "Deleted · Undo".
 * A tiny external store so any code, hooks included, can show one without React context.
 */
export type Toast = { id: number; message: string; action?: { label: string; run: () => void } };

let current: Toast | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

export function showToast(toast: Omit<Toast, "id">, duration = 5000) {
  clearTimeout(timer);
  current = { ...toast, id: Date.now() };
  emit();
  timer = setTimeout(dismissToast, duration);
}

export function dismissToast() {
  clearTimeout(timer);
  current = null;
  emit();
}

export function subscribeToast(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getToast = () => current;
