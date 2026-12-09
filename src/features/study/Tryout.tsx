"use client";

import { useCallback, useState } from "react";
import { Button, Card, CardHeader, Dialog, FieldGroup, Icon, IconButton, List, ListItem, Segmented, SelectField, TextArea, TextField } from "@/components/ui";
import { EmptyState } from "@/components/widgets";
import w from "@/components/widgets/widgets.module.css";
import { usePersistentState } from "@/hooks/usePersistentState";
import { formatDate, toISODate } from "@/lib/date";
import { showToast } from "@/lib/toast";
import { setHash, useHash } from "@/lib/urlHash";
import { STARTER_QUESTIONS } from "./bank";
import { SESSION_KEY, SESSION_SEED, knownRight, usePlan, useQuestions, useResults, type TryoutResult, type TryoutSession } from "./data";
import { Exam } from "./Exam";
import { Result } from "./Result";
import {
  LETTERS,
  MINUTES_PER_QUESTION,
  SNACK,
  TOPICS,
  kindOf,
  pickSnack,
  scoreFor,
  shuffle,
  testOf,
  topicOf,
  topicsOf,
  type Question,
  type ScoredTest,
  type TryoutKind,
} from "./upkp";
import s from "./Study.module.css";

const TOPIC_HASH = /topic=([\w-]+)/;
const TEST_OPTIONS = [
  { value: "tp", label: "Tes Potensi" },
  { value: "tskkwk", label: "TSKKWK" },
] as const;
const ALL_TOPICS = "All topics";
const COUNTS = [10, 20, 30, 50];

/** Study › Tryout: timed practice from the question bank, scored like the real test, with a history to review. */
export function Tryout() {
  const [session, setSession] = usePersistentState<TryoutSession | null>(SESSION_KEY, SESSION_SEED);
  const { add, remove, items: results } = useResults();
  const { all, byId } = useQuestions();
  const [plan] = usePlan();
  const [reviewing, setReviewing] = useState<string | null>(null);

  function start(test: TryoutKind, topic: string | null, questionIds: readonly string[]) {
    const startedAt = Date.now();
    setReviewing(null);
    setSession({
      test,
      topic,
      questionIds,
      answers: questionIds.map(() => null),
      flagged: questionIds.map(() => false),
      current: 0,
      startedAt,
      endsAt: startedAt + questionIds.length * MINUTES_PER_QUESTION * 60_000,
    });
    window.scrollTo({ top: 0 });
  }

  const finish = useCallback(
    (endedAt: number) => {
      if (!session) return;
      const correct = session.questionIds.filter((id, i) => byId.get(id)?.answer === session.answers[i]).length;
      const total = session.questionIds.length;
      const id = add({
        date: toISODate(new Date()),
        test: session.test,
        topic: session.topic,
        correct,
        total,
        score: scoreFor(session.test, correct, total),
        seconds: Math.round((Math.min(endedAt, session.endsAt) - session.startedAt) / 1000),
        questionIds: session.questionIds,
        answers: session.answers,
      });
      setSession(null);
      setReviewing(id);
      window.scrollTo({ top: 0 });
    },
    [session, byId, add, setSession],
  );

  if (session) {
    const questions = session.questionIds.map((id) => byId.get(id)).filter((q): q is Question => Boolean(q));
    if (questions.length === session.questionIds.length) {
      return <Exam session={session} questions={questions} onChange={(patch) => setSession({ ...session, ...patch })} onFinish={finish} />;
    }
    // One of its questions was deleted (e.g. a backup restore), so the answers no longer line up.
    return (
      <Card>
        <EmptyState text="This tryout used a question that’s gone now, so I can’t finish it." />
        <div className={s.startRow}>
          <span />
          <Button onClick={() => setSession(null)}>Discard tryout</Button>
        </div>
      </Card>
    );
  }

  const open = results.find((result) => result.id === reviewing);
  if (open) {
    const retry = (ids: readonly string[]) => start(open.test, open.topic, shuffle(ids));
    return <Result result={open} byId={byId} level={plan.level} onRetry={retry} onClose={() => setReviewing(null)} />;
  }

  return (
    <div className={w.stack}>
      <Snack
        count={Math.min(SNACK.count, all.length)}
        last={results.findLast((result) => result.test === "snack")}
        onStart={() => start("snack", null, pickSnack(all, knownRight(results, byId)))}
      />
      <Setup questions={all} onStart={start} />
      <History
        results={results}
        onOpen={setReviewing}
        onDelete={(r) => remove(r.id, r.test === "snack" ? "snack test" : `${testOf(r.test).short} tryout`)}
      />
      <Bank />
    </div>
  );
}

/** A quick round across every topic for a spare ten minutes, leaning on what you haven't got right yet. */
function Snack({ count, last, onStart }: { count: number; last: TryoutResult | undefined; onStart: () => void }) {
  const lastScore = last ? ` · last score ${last.score}` : "";
  return (
    <Card>
      <CardHeader
        title="Snack test"
        subtitle={`${count} questions from every topic, new ones first · ${count * MINUTES_PER_QUESTION} min${lastScore}`}
        action={
          <Button icon="play_arrow" disabled={count === 0} onClick={onStart}>
            Start
          </Button>
        }
      />
    </Card>
  );
}

function Setup({ questions, onStart }: { questions: readonly Question[]; onStart: (test: ScoredTest, topic: string | null, ids: readonly string[]) => void }) {
  const hash = useHash();
  // A topic sheet links here with #topic=…; your own picks win once you touch the controls.
  const linked = topicOf(TOPIC_HASH.exec(hash)?.[1] ?? "");
  const [choice, setChoice] = useState<{ test: ScoredTest; topic: string | null } | null>(null);
  const [count, setCount] = useState(20);

  const test: ScoredTest = choice?.test ?? (linked && linked.test !== "psikotes" ? linked.test : "tp");
  const topic = choice ? choice.topic : linked?.test === test ? linked.id : null;
  const topics = topicsOf(test).filter((t) => questions.some((q) => q.topic === t.id));
  const pool = questions.filter((q) => (topic ? q.topic === topic : topicOf(q.topic)?.test === test));
  const n = Math.min(count, pool.length);
  const topicOptions = [ALL_TOPICS, ...topics.map((t) => t.label)];

  function pick(next: { test: ScoredTest; topic: string | null }) {
    setChoice(next);
    if (hash) setHash("");
  }

  return (
    <Card>
      <CardHeader title="New tryout" subtitle={`${MINUTES_PER_QUESTION} min per question · ${test === "tp" ? "scored 200–800" : "scored 0–100"}`} />
      <div className={s.form}>
        <Segmented label="Test" options={TEST_OPTIONS} value={test} onChange={(value) => pick({ test: value, topic: null })} />
        <div className={s.pair}>
          <SelectField
            label="Topic"
            options={topicOptions}
            value={topic ? topicOf(topic)!.label : ALL_TOPICS}
            onChange={(e) => pick({ test, topic: topics[topicOptions.indexOf(e.target.value) - 1]?.id ?? null })}
          />
          <SelectField
            label="Questions"
            options={COUNTS.map(String)}
            value={String(count)}
            onChange={(e) => setCount(Number(e.target.value))}
          />
        </div>
        <div className={s.startRow}>
          <p className={`text-subheadline ${s.muted}`}>
            {pool.length === 0
              ? "No questions for this yet. Add some below."
              : `${n} of ${pool.length} questions, ${n * MINUTES_PER_QUESTION} min`}
          </p>
          <Button icon="play_arrow" disabled={n === 0} onClick={() => onStart(test, topic, shuffle(pool.map((q) => q.id)).slice(0, n))}>
            Start
          </Button>
        </div>
      </div>
    </Card>
  );
}

function History({ results, onOpen, onDelete }: { results: readonly TryoutResult[]; onOpen: (id: string) => void; onDelete: (r: TryoutResult) => void }) {
  return (
    <Card>
      <CardHeader title="History" subtitle={results.length ? `${results.length} tryouts` : undefined} />
      {results.length === 0 ? (
        <EmptyState text="Your scores show up here after your first tryout." />
      ) : (
        <List>
          {[...results].reverse().map((result) => {
            const test = kindOf(result.test);
            return (
              <ListItem
                key={result.id}
                leading={<Icon name={test.icon} size={20} />}
                tint={test.tint}
                overline={formatDate(result.date, "medium")}
                headline={`${result.topic ? topicOf(result.topic)?.label : test.short} · ${result.score}`}
                supporting={`${result.correct}/${result.total} right · ${Math.max(1, Math.round(result.seconds / 60))} min`}
                onClick={() => onOpen(result.id)}
                trailing={<IconButton icon="delete" label="Delete this tryout" onClick={() => onDelete(result)} />}
              />
            );
          })}
        </List>
      )}
    </Card>
  );
}

const QUESTION_TOPICS = TOPICS.filter((topic) => topic.test !== "psikotes");
const TOPIC_LABELS = QUESTION_TOPICS.map((topic) => topic.label);

/** Your own questions (from tryout books, e-learning, colleagues) next to the starter set. */
function Bank() {
  const { items, add, remove } = useQuestions();
  const [adding, setAdding] = useState(false);

  function save(data: FormData) {
    const text = (name: string) => String(data.get(name) ?? "").trim();
    const topic = QUESTION_TOPICS.find((t) => t.label === text("topic"))?.id;
    const options = LETTERS.map((letter) => text(`option${letter}`));
    const answer = LETTERS.indexOf(text("answer") as (typeof LETTERS)[number]);
    const prompt = text("prompt");
    const last = options.findLastIndex(Boolean);
    if (!topic || !prompt || !options[answer]) {
      showToast({ message: "Not saved: the right answer needs its option filled in." });
      return;
    }
    if (options.slice(0, last + 1).some((option) => !option)) {
      showToast({ message: "Not saved: fill the options in order, A, B, C…" });
      return;
    }
    add({ topic, prompt, options: options.slice(0, last + 1), answer, explanation: text("explanation") || undefined, source: text("source") || undefined });
    showToast({ message: "Question added" });
  }

  return (
    <Card>
      <CardHeader
        title="Question bank"
        subtitle={`${STARTER_QUESTIONS.length} starter questions${items.length ? ` + ${items.length} of yours` : ""}`}
        action={
          <Button variant="text" icon="add" onClick={() => setAdding(true)}>
            Add question
          </Button>
        }
      />
      {items.length === 0 ? (
        <EmptyState text="Add questions from tryout books or the KLC e-learning. They join the tryouts right away." />
      ) : (
        <List>
          {items.map((question) => (
            <ListItem
              key={question.id}
              overline={topicOf(question.topic)?.label}
              headline={<span className={w.clamp}>{question.prompt}</span>}
              supporting={`Answer ${LETTERS[question.answer]}. ${question.options[question.answer]}`}
              trailing={<IconButton icon="delete" label="Delete this question" onClick={() => remove(question.id, "question")} />}
            />
          ))}
        </List>
      )}
      <Dialog open={adding} onClose={() => setAdding(false)} headline="Add question" onSubmit={save}>
        <SelectField name="topic" label="Topic" options={TOPIC_LABELS} defaultValue={TOPIC_LABELS[4]} />
        <TextArea name="prompt" label="Question" required rows={3} />
        <FieldGroup label="Options">
          <div className={s.optionFields}>
            {LETTERS.map((letter, i) => (
              <TextField key={letter} name={`option${letter}`} label={letter} required={i < 2} />
            ))}
          </div>
        </FieldGroup>
        <SelectField name="answer" label="Right answer" options={LETTERS} />
        <TextArea name="explanation" label="Explanation (optional)" rows={2} />
        <TextField name="source" label="Source (optional)" placeholder="E.g. PP 94/2021 Pasal 8" />
      </Dialog>
    </Card>
  );
}
