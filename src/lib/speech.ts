import { useSyncExternalStore } from "react";

/**
 * Read-aloud on the browser's own speech engine (Web Speech API): free, and offline whenever the
 * device has the voice installed. One reader for the whole app, since the browser only speaks one
 * thing at a time.
 *
 * Text is queued as short pieces and spoken one after another. That keeps Chrome from cutting off
 * long utterances, and lets pause work the same everywhere: it stops the current piece and play
 * starts that piece again (the browsers' own pause() is unreliable on Android).
 */

export type SpeechStatus = "idle" | "playing" | "paused";
export type SpeechState = { readonly status: SpeechStatus; readonly index: number };
export type SpeechOptions = { voice: SpeechSynthesisVoice | null; lang: string; rate: number };

const IDLE: SpeechState = { status: "idle", index: 0 };

let state = IDLE;
let queue: readonly string[] = [];
let options: SpeechOptions = { voice: null, lang: "", rate: 1 };
/** Bumped on every start, pause and stop, so events from a cancelled piece are ignored. */
let run = 0;
/** Held so Chrome can't garbage-collect the utterance mid-sentence and drop its end event. */
let current: SpeechSynthesisUtterance | null = null;
const listeners = new Set<() => void>();

/** Forgets the piece being read, so a late end or error event from it does nothing. */
function detach() {
  if (current) current.onend = current.onerror = null;
  current = null;
}

function set(next: SpeechState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function speak(index: number) {
  const synth = window.speechSynthesis;
  const token = ++run;
  detach();
  if (index >= queue.length) {
    set(IDLE);
    return;
  }
  set({ status: "playing", index });

  const start = () => {
    if (token !== run) return;
    const utterance = new SpeechSynthesisUtterance(queue[index]);
    utterance.voice = options.voice;
    utterance.lang = options.voice?.lang ?? options.lang;
    utterance.rate = options.rate;
    utterance.onend = () => {
      if (token === run) speak(index + 1);
    };
    utterance.onerror = () => {
      if (token !== run) return;
      detach();
      set(IDLE);
    };
    current = utterance;
    if (synth.paused) synth.resume();
    synth.speak(utterance);
  };

  // Speaking straight after cancel() can drop the new piece, so give the engine a moment. A fresh
  // start speaks at once instead: iPhone only allows speech that starts inside the tap.
  if (synth.speaking || synth.pending) {
    synth.cancel();
    setTimeout(start, 60);
  } else {
    start();
  }
}

export const speech = {
  play(pieces: readonly string[], opts: SpeechOptions, from = 0) {
    queue = pieces;
    options = { ...opts };
    speak(from);
  },
  pause() {
    if (state.status !== "playing") return;
    run++;
    detach();
    window.speechSynthesis.cancel();
    set({ status: "paused", index: state.index });
  },
  resume() {
    if (state.status === "paused") speak(state.index);
  },
  stop() {
    run++;
    detach();
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    if (state !== IDLE) set(IDLE);
  },
  /** Takes effect at once: the piece being read starts again at the new speed. */
  setRate(rate: number) {
    options = { ...options, rate };
    if (state.status === "playing") speak(state.index);
  },
};

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useSpeechState(): SpeechState {
  return useSyncExternalStore(subscribe, () => state, () => IDLE);
}

// ── Voices ────────────────────────────────────────────

let voices: readonly SpeechSynthesisVoice[] = [];

function subscribeVoices(onChange: () => void) {
  const synth = window.speechSynthesis;
  const update = () => {
    voices = synth.getVoices();
    onChange();
  };
  voices = synth.getVoices();
  synth.addEventListener("voiceschanged", update);
  // Safari fills the list without always firing voiceschanged.
  const timer = setTimeout(update, 300);
  return () => {
    synth.removeEventListener("voiceschanged", update);
    clearTimeout(timer);
  };
}

const NONE = () => () => {};

/** The device's voices; null when this browser can't speak (or during server render). */
export function useVoices(): readonly SpeechSynthesisVoice[] | null {
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  return useSyncExternalStore(
    supported ? subscribeVoices : NONE,
    () => (supported ? voices : null),
    () => null,
  );
}

/** The best voice for a language ("id"): one installed on the device first, so it works offline. */
export function pickVoice(list: readonly SpeechSynthesisVoice[], lang: string): SpeechSynthesisVoice | null {
  const matches = list.filter((voice) => voice.lang.replace("_", "-").toLowerCase().split("-")[0] === lang);
  return matches.find((voice) => voice.localService) ?? matches[0] ?? null;
}
