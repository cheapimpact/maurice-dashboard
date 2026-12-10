"use client";

import { useEffect } from "react";

/** Turns on the offline cache (public/sw.js). Production only: in dev it would serve stale code. */
export function RegisterServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Without it the app still works online; it just can't open offline.
      });
    }
  }, []);
  return null;
}
