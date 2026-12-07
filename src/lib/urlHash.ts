"use client";

import { useSyncExternalStore } from "react";

/**
 * The URL hash as state, e.g. "#card=abc" keeps a card's sheet open across reloads and makes it linkable.
 * Next.js doesn't report hash changes, so setHash announces them itself.
 */
const EVENT = "dash:hash";

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

export function useHash() {
  return useSyncExternalStore(subscribe, () => window.location.hash, () => "");
}

/** Replaces the hash without a new history entry (keeps Next.js' history state). */
export function setHash(hash: string) {
  const { pathname, search } = window.location;
  window.history.replaceState(window.history.state, "", `${pathname}${search}${hash}`);
  window.dispatchEvent(new Event(EVENT));
}

/** Navigates to an in-app link; on the same page a hash-only link just updates the hash. */
export function goTo(href: string, push: (href: string) => void) {
  const url = new URL(href, window.location.href);
  if (url.pathname === window.location.pathname && url.hash) setHash(url.hash);
  else push(href);
}
