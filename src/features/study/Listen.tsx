"use client";

import { useEffect, useMemo } from "react";
import { Button, Card, IconButton, Segmented } from "@/components/ui";
import w from "@/components/widgets/widgets.module.css";
import { usePersistentState } from "@/hooks/usePersistentState";
import { cx } from "@/lib/cx";
import { pickVoice, speech, useSpeechState, useVoices } from "@/lib/speech";
import type { Material } from "./library";
import s from "./Study.module.css";

const RATES = ["0.75", "1", "1.25", "1.5", "2"] as const;
type Rate = (typeof RATES)[number];
const RATE_OPTIONS = RATES.map((value) => ({ value, label: `${value}×` }));

/** One spoken piece and the part of the page it reads: -1 is the intro, then each section in order. */
export type Spoken = { text: string; part: number };

/** Study › Materials: reads a topic's notes aloud with the device's Indonesian voice. */
export function Listen({ spoken, titles }: { spoken: readonly Spoken[]; titles: readonly string[] }) {
  const voices = useVoices();
  const { status, index } = useSpeechState();
  const [stored, setStored] = usePersistentState<string>("study.speechRate", "1");
  const rate: Rate = RATES.find((r) => r === stored) ?? "1";
  const voice = useMemo(() => voices && pickVoice(voices, "id"), [voices]);

  // Leaving the page, or opening another topic, ends the reading.
  useEffect(() => () => speech.stop(), []);

  if (!voices) return null;

  const active = status !== "idle";
  const part = spoken[index]?.part ?? -1;

  function toggle() {
    if (status === "playing") speech.pause();
    else if (status === "paused") speech.resume();
    else speech.play(spoken.map((piece) => piece.text), { voice, lang: "id-ID", rate: Number(rate) });
  }

  function changeRate(next: Rate) {
    setStored(next);
    speech.setRate(Number(next));
  }

  let line: string;
  if (active) {
    const where = part < 0 ? "Introduction" : `${titles[part]} (${part + 1} of ${titles.length})`;
    line = `${status === "paused" ? "Paused" : "Reading"}: ${where}`;
  } else if (voice) {
    line = `Voice: ${voice.name}${voice.localService ? "" : " · needs internet"}`;
  } else if (voices.length > 0) {
    line = "No Indonesian voice on this device";
  } else {
    line = "Reads the notes aloud in Bahasa Indonesia.";
  }

  return (
    <Card className={cx(s.listen, active && s.listenActive)}>
      <Button variant={status === "playing" ? "tonal" : "filled"} icon={status === "playing" ? "pause" : "play_arrow"} onClick={toggle}>
        {status === "playing" ? "Pause" : status === "paused" ? "Resume" : "Listen"}
      </Button>
      <IconButton icon="stop" label="Stop reading" onClick={speech.stop} disabled={!active} />
      <p className={cx("text-footnote", w.clamp, s.listenLine)}>{line}</p>
      <div className={s.speed}>
        <Segmented label="Reading speed" options={RATE_OPTIONS} value={rate} onChange={changeRate} />
      </div>
      {!active && !voice && voices.length > 0 && (
        <p className={cx("text-footnote", s.listenNote)}>
          Until you add an Indonesian voice in the device&apos;s speech settings, it reads with{" "}
          {fallbackName(voices)}, which mispronounces Indonesian.
        </p>
      )}
    </Card>
  );
}

function fallbackName(voices: readonly SpeechSynthesisVoice[]) {
  const fallback = voices.find((voice) => voice.default) ?? voices[0];
  return fallback.name.split(" - ")[0];
}

/** Pieces longer than this are split at sentence ends, so no single utterance runs long. */
const MAX_PIECE = 220;

/**
 * The notes as spoken pieces: the intro, then each section's title and content. Sources are left
 * out (rule numbers read badly and are on screen anyway).
 */
export function spokenParts(material: Material): Spoken[] {
  const pieces: Spoken[] = [];
  const add = (text: string, part: number) => {
    for (const sentence of sentences(sayable(text))) pieces.push({ text: sentence, part });
  };
  add(material.intro, -1);
  material.sections.forEach((section, part) => {
    add(section.title, part);
    if (section.text) add(section.text, part);
    section.rows?.forEach(([term, detail]) => add(`${term}${/[.!?:]$/.test(term) ? "" : ":"} ${detail}`, part));
    section.points?.forEach((point) => add(point, part));
  });
  return pieces;
}

function sentences(text: string): string[] {
  const whole = /[.!?:;]$/.test(text) ? text : `${text}.`;
  if (whole.length <= MAX_PIECE) return [whole];
  // Long ones split at sentence ends, and a sentence that is still long at its commas.
  return whole.split(/(?<=[.!?;])\s+(?=[A-Z0-9“"(])/).flatMap((sentence) => {
    const pieces: string[] = [];
    for (const clause of sentence.split(/(?<=,)\s+/)) {
      const last = pieces.length - 1;
      if (last >= 0 && pieces[last].length + clause.length < MAX_PIECE) pieces[last] += ` ${clause}`;
      else pieces.push(clause);
    }
    return pieces;
  });
}

/**
 * How the notes' symbols are said in Indonesian. Only affects what is heard: "p → q" becomes
 * "jika p maka q", "2 : 3" becomes "2 banding 3", "4–20" becomes "4 sampai 20", "S-1/D-IV" becomes
 * "S-1 atau D-IV", "III/a" becomes "tiga a", and so on.
 */
const SAY: readonly (readonly [RegExp, string])[] = [
  [/(?<![\w~])(~?[pqr]) → (~?[pqr])(?!\w)/g, "jika $1 maka $2"],
  [/~/g, "bukan "],
  [/\s*≡\s*/g, ", setara dengan, "],
  [/\s*→\s*/g, ", "],
  [/(\d|\/[a-e])\s*–\s*(?=\d|[IV]+\/)/g, "$1 sampai "],
  [/\s*–\s*/g, " dan "],
  [/ : /g, " banding "],
  [/ = /g, " sama dengan "],
  [/\s*×\s*/g, " kali "],
  [/\s*÷\s*/g, " dibagi "],
  [/−\s*/g, "minus "],
  [/²/g, " kuadrat"],
  [/°/g, " derajat"],
  [/\s*·\s*/g, ", "],
  [/\|/g, ""],
  [/\(\s+/g, "("],
  [/\b([A-Z][A-Za-z]*) (\d+)\/(\d{4})\b/g, "$1 nomor $2 tahun $3"],
  [/\bIV\/([a-e])\b/g, "empat $1"],
  [/\bIII\/([a-e])\b/g, "tiga $1"],
  [/\bII\/([a-e])\b/g, "dua $1"],
  [/\bI\/([a-e])\b/g, "satu $1"],
  [/ \/ /g, " atau "],
  [/(\w)\/(?=[A-Z])/g, "$1 atau "],
  [/(\w)\/(\w)/g, "$1 per $2"],
  [/\s+,/g, ","],
  [/\s{2,}/g, " "],
];

function sayable(text: string): string {
  return SAY.reduce((out, [pattern, said]) => out.replace(pattern, said), text).trim();
}
