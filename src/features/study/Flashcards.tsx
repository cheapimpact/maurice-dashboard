"use client";

import { useEffect, useState } from "react";
import { Button, Card, CardHeader, Chip, Dialog, IconButton, List, ListItem, SelectField, TextArea, TextField } from "@/components/ui";
import { EmptyState } from "@/components/widgets";
import w from "@/components/widgets/widgets.module.css";
import { usePersistentState } from "@/hooks/usePersistentState";
import { useToday } from "@/hooks/useToday";
import { cx } from "@/lib/cx";
import { showToast } from "@/lib/toast";
import { setHash, useHash } from "@/lib/urlHash";
import { STARTER_CARDS } from "./bank";
import { REVIEWS_KEY, REVIEWS_SEED, useCards } from "./data";
import { TOPICS, isDue, isTopicId, review, shuffle, topicOf, type Flashcard } from "./upkp";
import s from "./Study.module.css";

const TOPIC_HASH = /topic=([\w-]+)/;
const CARD_TOPICS = TOPICS.filter((topic) => topic.test === "tskkwk");
const CARD_TOPIC_LABELS = CARD_TOPICS.map((topic) => topic.label);

/** Study › Flashcards: facts to know by heart, spaced out so the ones you miss come back sooner. */
export function Flashcards() {
  const today = useToday();
  const { all, items, add, remove } = useCards();
  const [reviews, setReviews] = usePersistentState(REVIEWS_KEY, REVIEWS_SEED);
  const hash = useHash();
  const [picked, setPicked] = useState<string | null | undefined>(undefined);
  const [queue, setQueue] = useState<readonly string[] | null>(null);
  const [adding, setAdding] = useState(false);
  // Counts answers so the same card coming straight back (the last one, missed) still starts face down.
  const [turn, setTurn] = useState(0);

  // A topic sheet links here with #topic=…; a chip you tap wins.
  const linked = TOPIC_HASH.exec(hash)?.[1] ?? null;
  const topic = picked === undefined ? (linked && isTopicId(linked) ? linked : null) : picked;
  const topics = CARD_TOPICS.filter((t) => all.some((card) => card.topic === t.id));
  const deck = all.filter((card) => !topic || card.topic === topic);
  const due = today ? deck.filter((card) => isDue(reviews[card.id], today)) : [];

  function filter(next: string | null) {
    setPicked(next);
    setQueue(null);
    if (hash) setHash("");
  }

  function answer(card: Flashcard, knew: boolean) {
    if (!today || !queue) return;
    setReviews((all) => ({ ...all, [card.id]: review(all[card.id], knew, today) }));
    // Missed cards go to the back of today's pile and come round again.
    setQueue(knew ? queue.slice(1) : [...queue.slice(1), card.id]);
    setTurn((n) => n + 1);
  }

  function saveCard(data: FormData) {
    const text = (name: string) => String(data.get(name) ?? "").trim();
    const topicId = CARD_TOPICS.find((t) => t.label === text("topic"))?.id;
    if (!topicId || !text("front") || !text("back")) {
      showToast({ message: "Not saved: a card needs both sides." });
      return;
    }
    add({ topic: topicId, front: text("front"), back: text("back"), source: text("source") || undefined });
    showToast({ message: "Card added" });
  }

  const current = queue?.length ? all.find((card) => card.id === queue[0]) : undefined;

  return (
    <div className={w.stack}>
      <div className={w.chips} role="group" aria-label="Topic">
        <Chip label="All topics" selected={!topic} onClick={() => filter(null)} />
        {topics.map((t) => (
          <Chip key={t.id} label={t.label} selected={topic === t.id} onClick={() => filter(t.id)} />
        ))}
      </div>

      {queue === null ? (
        <Card>
          <CardHeader
            title={today ? (due.length ? `${due.length} cards due` : "All caught up") : "Flashcards"}
            subtitle={`${deck.length} cards${topic ? ` in ${topicOf(topic)?.label}` : ""} · missed cards come back the same day, known ones after 1, 3, 7, 14, then 30 days`}
          />
          <div className={s.startRow}>
            <Button variant="text" onClick={() => setQueue(shuffle(deck.map((card) => card.id)))} disabled={deck.length === 0}>
              Drill all {deck.length}
            </Button>
            <Button icon="play_arrow" onClick={() => setQueue(shuffle(due.map((card) => card.id)))} disabled={due.length === 0}>
              Review due
            </Button>
          </div>
        </Card>
      ) : current ? (
        <Drill key={turn} card={current} left={queue.length} onAnswer={(knew) => answer(current, knew)} onStop={() => setQueue(null)} />
      ) : (
        <Card>
          <EmptyState text="Done for now. The cards you knew will come back in a few days." />
          <div className={s.startRow}>
            <span />
            <Button variant="tonal" onClick={() => setQueue(null)}>
              Back to the deck
            </Button>
          </div>
        </Card>
      )}

      <Card>
        <CardHeader
          title="Your cards"
          subtitle={`${STARTER_CARDS.length} starter cards${items.length ? ` + ${items.length} of yours` : ""}`}
          action={
            <Button variant="text" icon="add" onClick={() => setAdding(true)}>
              Add card
            </Button>
          }
        />
        {items.length === 0 ? (
          <EmptyState text="Add the facts you keep forgetting: article numbers, deadlines, definitions." />
        ) : (
          <List>
            {items.map((card) => (
              <ListItem
                key={card.id}
                overline={topicOf(card.topic)?.label}
                headline={card.front}
                supporting={<span className={w.clamp}>{card.back}</span>}
                trailing={<IconButton icon="delete" label={`Delete “${card.front}”`} onClick={() => remove(card.id, card.front)} />}
              />
            ))}
          </List>
        )}
        <Dialog open={adding} onClose={() => setAdding(false)} headline="Add card" onSubmit={saveCard}>
          <SelectField name="topic" label="Topic" options={CARD_TOPIC_LABELS} defaultValue={topic ? topicOf(topic)?.label : undefined} />
          <TextArea name="front" label="Front (question)" required rows={2} />
          <TextArea name="back" label="Back (answer)" required rows={3} />
          <TextField name="source" label="Source (optional)" placeholder="E.g. UU 17/2003 Pasal 6" />
        </Dialog>
      </Card>
    </div>
  );
}

type DrillProps = { card: Flashcard; left: number; onAnswer: (knew: boolean) => void; onStop: () => void };

/** One card: think of the answer, flip, then say honestly whether you knew it. Space flips, 1 / 2 answer. */
function Drill({ card, left, onAnswer, onStop }: DrillProps) {
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select, dialog")) return;
      if (event.key === " " && !flipped) {
        event.preventDefault();
        setFlipped(true);
      } else if (flipped && (event.key === "1" || event.key === "2")) {
        onAnswer(event.key === "2");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flipped, onAnswer]);

  return (
    <Card>
      <div className={s.cardTop}>
        <p className={cx("text-footnote", s.muted)}>
          {topicOf(card.topic)?.label} · {left} left
        </p>
        <Button variant="text" onClick={onStop}>
          Stop
        </Button>
      </div>
      <div className={s.face} aria-live="polite">
        <p className={cx("text-title-3", s.front)}>{card.front}</p>
        {flipped && (
          <>
            <p className={cx("text-body", s.back)}>{card.back}</p>
            {card.source && <p className={cx("text-footnote", s.muted)}>{card.source}</p>}
          </>
        )}
      </div>
      <div className={s.drillActions}>
        {flipped ? (
          <>
            <Button variant="tonal" onClick={() => onAnswer(false)}>
              Didn’t know
            </Button>
            <Button onClick={() => onAnswer(true)}>Knew it</Button>
          </>
        ) : (
          <Button variant="tonal" onClick={() => setFlipped(true)}>
            Show answer
          </Button>
        )}
      </div>
    </Card>
  );
}
