"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button, Card, Dialog, IconButton } from "@/components/ui";
import { cx } from "@/lib/cx";
import type { TryoutSession } from "./data";
import { LETTERS, kindOf, topicOf, type Question } from "./upkp";
import s from "./Study.module.css";

/** Whole seconds since the epoch, re-rendering once a second (null before the browser takes over). */
function subscribeSecond(onTick: () => void) {
  const timer = setInterval(onTick, 1000);
  return () => clearInterval(timer);
}
const useSeconds = () => useSyncExternalStore(subscribeSecond, () => Math.floor(Date.now() / 1000), () => null);

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

type ExamProps = {
  session: TryoutSession;
  questions: readonly Question[];
  onChange: (patch: Partial<TryoutSession>) => void;
  onFinish: (endedAt: number) => void;
};

/** One question per screen with a countdown and a numbered grid, like the CAT. Answers save as you go. */
export function Exam({ session, questions, onChange, onFinish }: ExamProps) {
  const now = useSeconds();
  const [confirming, setConfirming] = useState(false);
  const { current, answers, flagged } = session;
  const question = questions[current];
  const left = now === null ? null : Math.max(0, Math.floor(session.endsAt / 1000) - now);
  const unanswered = answers.filter((answer) => answer === null).length;

  // Finishes once, even if the timer and a click (or Strict Mode's double effect) both fire.
  const finished = useRef(false);
  const end = useCallback(
    (at: number) => {
      if (finished.current) return;
      finished.current = true;
      onFinish(at);
    },
    [onFinish],
  );

  // Time's up (also when coming back to a tryout that ran out while the page was closed).
  useEffect(() => {
    if (left === 0) end(session.endsAt);
  }, [left, end, session.endsAt]);

  const go = (index: number) => onChange({ current: Math.min(Math.max(index, 0), questions.length - 1) });
  const pick = (option: number) => onChange({ answers: answers.map((a, i) => (i === current ? option : a)) });
  const toggleFlag = () => onChange({ flagged: flagged.map((f, i) => (i === current ? !f : f)) });
  const finish = () => (unanswered > 0 ? setConfirming(true) : end(Date.now()));
  const what = session.test === "snack" ? "snack test" : "tryout";

  // On a keyboard: A–E (or 1–5) answers, ← → moves, F marks “not sure”. Typing in a field or a dialog is left alone.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (confirming || event.metaKey || event.ctrlKey || event.altKey || target?.closest("input, textarea, select, dialog")) return;
      const key = event.key.toLowerCase();
      const option = Math.max(LETTERS.indexOf(key.toUpperCase() as (typeof LETTERS)[number]), "12345".indexOf(key));
      if (key.length === 1 && option >= 0 && option < question.options.length) pick(option);
      else if (event.key === "ArrowLeft") go(current - 1);
      else if (event.key === "ArrowRight") go(current + 1);
      else if (key === "f") toggleFlag();
      else return;
      event.preventDefault();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className={s.exam}>
      <div className={s.examBar}>
        <div>
          <p className="text-headline tabular">
            Question {current + 1} of {questions.length}
          </p>
          <p className={cx("text-footnote", s.muted)}>
            {kindOf(session.test).short} · {topicOf(question.topic)?.label}
          </p>
        </div>
        <span
          className={cx("tabular", s.timer, left !== null && left < 60 && s.timerLow)}
          role="timer"
          aria-label={left === null ? "Time left" : `${clock(left)} left`}
        >
          {left === null ? "–:––" : clock(left)}
        </span>
      </div>

      <Card>
        <p className={cx("text-title-3", s.prompt)}>{question.prompt}</p>
        <div role="radiogroup" aria-label="Answer" className={s.options}>
          {question.options.map((option, i) => (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={answers[current] === i}
              aria-keyshortcuts={`${LETTERS[i]} ${i + 1}`}
              className={cx("state-layer", s.option)}
              onClick={() => pick(i)}
            >
              <span className={s.letter}>{LETTERS[i]}</span>
              <span className="text-body">{option}</span>
            </button>
          ))}
        </div>
        <div className={s.examNav}>
          <IconButton icon="chevron_left" label="Previous question" onClick={() => go(current - 1)} disabled={current === 0} />
          <Button variant={flagged[current] ? "tonal" : "text"} icon="flag" onClick={toggleFlag} aria-pressed={flagged[current]}>
            Not sure
          </Button>
          {current < questions.length - 1 ? (
            <IconButton icon="chevron_right" label="Next question" variant="tonal" onClick={() => go(current + 1)} />
          ) : (
            <Button onClick={finish}>Finish</Button>
          )}
        </div>
      </Card>

      <Card>
        <div className={s.gridHead}>
          <p className={cx("text-footnote", s.muted)}>
            {questions.length - unanswered} answered · {flagged.filter(Boolean).length} not sure
          </p>
          <Button variant="text" onClick={finish}>
            Finish {what}
          </Button>
        </div>
        <nav aria-label="Questions" className={s.numbers}>
          {questions.map((q, i) => (
            <button
              key={q.id}
              type="button"
              aria-current={i === current ? "step" : undefined}
              aria-label={`Question ${i + 1}${answers[i] !== null ? ", answered" : ""}${flagged[i] ? ", not sure" : ""}`}
              className={cx("tabular", s.number, answers[i] !== null && s.answered, flagged[i] && s.flagged)}
              onClick={() => go(i)}
            >
              {i + 1}
            </button>
          ))}
        </nav>
        <p className={cx("text-footnote", s.muted, s.keys)}>Keys: A–E to answer · ← → to move · F for not sure</p>
      </Card>

      <Dialog
        open={confirming}
        onClose={() => setConfirming(false)}
        headline="Finish now?"
        submitLabel="Finish"
        onSubmit={() => end(Date.now())}
      >
        <p className={s.prose}>
          {unanswered} {unanswered === 1 ? "question is" : "questions are"} still unanswered. They count as wrong.
        </p>
      </Dialog>
    </div>
  );
}
