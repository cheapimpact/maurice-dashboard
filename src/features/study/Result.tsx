"use client";

import { useState } from "react";
import { Button, Card, CardHeader, Icon, List, ListItem, Segmented } from "@/components/ui";
import { EmptyState, StatCard } from "@/components/widgets";
import w from "@/components/widgets/widgets.module.css";
import { cx } from "@/lib/cx";
import { formatDate } from "@/lib/date";
import type { TryoutResult } from "./data";
import { LETTERS, LEVELS, MINUTES_PER_QUESTION, kindOf, topicOf, type Level, type Question } from "./upkp";
import s from "./Study.module.css";

type Filter = "wrong" | "all";
const FILTERS = [
  { value: "wrong", label: "Wrong & skipped" },
  { value: "all", label: "All" },
] as const;

type ResultProps = {
  result: TryoutResult;
  byId: ReadonlyMap<string, Question>;
  level: Level | null;
  onRetry: (questionIds: readonly string[]) => void;
  onClose: () => void;
};

/** Score, per-topic breakdown and a review of every question with its explanation. */
export function Result({ result, byId, level, onRetry, onClose }: ResultProps) {
  const [filter, setFilter] = useState<Filter>("wrong");
  const test = kindOf(result.test);
  const target = level && result.test !== "snack" ? LEVELS[level].targets[result.test] : null;

  const rows = result.questionIds
    .map((id, i) => ({ question: byId.get(id), answer: result.answers[i], number: i + 1 }))
    .filter((row): row is { question: Question; answer: number | null; number: number } => Boolean(row.question));
  const wrong = rows.filter((row) => row.answer !== row.question.answer);
  const shown = filter === "wrong" ? wrong : rows;

  const byTopic = new Map<string, { right: number; asked: number }>();
  for (const { question, answer } of rows) {
    const tally = byTopic.get(question.topic) ?? { right: 0, asked: 0 };
    tally.asked += 1;
    if (answer === question.answer) tally.right += 1;
    byTopic.set(question.topic, tally);
  }

  return (
    <div className={w.stack}>
      <div className={w.toolbar}>
        <Button variant="text" icon="arrow_back" onClick={onClose}>
          Tryouts
        </Button>
        {wrong.length > 0 && (
          <Button variant="tonal" icon="restart_alt" onClick={() => onRetry(wrong.map((row) => row.question.id))}>
            Retry {wrong.length} wrong
          </Button>
        )}
      </div>

      <div className={w.statGrid}>
        <StatCard
          icon={test.icon}
          tint={test.tint}
          label={result.topic ? `${test.short} · ${topicOf(result.topic)?.label}` : test.short}
          value={result.score}
          supporting={
            result.test === "snack"
              ? "Scale 0–100 · practice, not counted on Plan"
              : target === null
                ? `Scale ${result.test === "tp" ? "200–800" : "0–100"}`
                : result.score >= target
                  ? `Target ${target} met`
                  : `${target - result.score} below target ${target}`
          }
        />
        <StatCard icon="check_circle" tint="green" label="Right" value={`${result.correct}/${result.total}`} supporting={formatDate(result.date, "medium")} />
        <StatCard icon="timer" tint="gray" label="Time" value={`${Math.max(1, Math.round(result.seconds / 60))} min`} supporting={`${result.total * MINUTES_PER_QUESTION} min allowed`} />
      </div>

      {byTopic.size > 1 && (
        <Card>
          <CardHeader title="By topic" />
          <List>
            {[...byTopic].map(([topic, tally]) => (
              <ListItem key={topic} headline={topicOf(topic)?.label ?? topic} supporting={`${tally.right}/${tally.asked} right`} />
            ))}
          </List>
        </Card>
      )}

      <Card>
        <CardHeader title="Review" />
        <Segmented label="Show" options={FILTERS} value={filter} onChange={setFilter} />
        {shown.length === 0 ? (
          <EmptyState text="Nothing wrong. Every answer was right." />
        ) : (
          <ol className={s.review}>
            {shown.map(({ question, answer, number }) => (
              <li key={`${number}-${question.id}`} className={s.reviewItem}>
                <p className={cx("text-footnote", s.muted)}>
                  {number}. {topicOf(question.topic)?.label}
                </p>
                <p className={cx("text-body", s.prompt)}>{question.prompt}</p>
                <ul className={s.reviewOptions}>
                  {question.options.map((option, i) => {
                    const isAnswer = i === question.answer;
                    const isPicked = i === answer;
                    if (!isAnswer && !isPicked) return null;
                    return (
                      <li key={i} className={cx("text-subheadline", s.reviewOption, isAnswer ? s.right : s.wrong)}>
                        <Icon name={isAnswer ? "check_circle" : "cancel"} size={18} filled />
                        <span>
                          {LETTERS[i]}. {option}
                          {isPicked && !isAnswer && " (your answer)"}
                        </span>
                      </li>
                    );
                  })}
                  {answer === null && <li className={cx("text-subheadline", s.muted)}>Skipped</li>}
                </ul>
                {(question.explanation || question.source) && (
                  <p className={cx("text-subheadline", s.explanation)}>
                    {question.explanation}
                    {question.source && <span className={s.source}> {question.source}</span>}
                  </p>
                )}
              </li>
            ))}
          </ol>
        )}
      </Card>
    </div>
  );
}
