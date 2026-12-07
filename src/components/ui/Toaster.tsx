"use client";

import { useSyncExternalStore } from "react";
import { dismissToast, getToast, subscribeToast } from "@/lib/toast";
import { cx } from "@/lib/cx";
import s from "./Toaster.module.css";

/** Renders the current toast; mount once in the app shell. */
export function Toaster() {
  const toast = useSyncExternalStore(subscribeToast, getToast, () => null);
  return (
    <div className={s.region} role="status" aria-live="polite">
      {toast && (
        <div key={toast.id} className={cx("text-subheadline", s.toast)}>
          <span className={s.message}>{toast.message}</span>
          {toast.action && (
            <button
              type="button"
              className={cx("text-subheadline-em", s.action)}
              onClick={() => {
                toast.action?.run();
                dismissToast();
              }}
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
