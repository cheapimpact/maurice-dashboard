"use client";

import { useEffect, useMemo, useRef } from "react";
import { Button, Card, CardHeader, Icon, List, ListItem } from "@/components/ui";
import w from "@/components/widgets/widgets.module.css";
import { hrefFor } from "@/config/menu";
import { cx } from "@/lib/cx";
import { useSpeechState } from "@/lib/speech";
import { setHash, useHash } from "@/lib/urlHash";
import { useCards, useQuestions } from "./data";
import { Listen, spokenParts } from "./Listen";
import { MATERIALS, readingMinutes, type Material, type MaterialSection } from "./library";
import { TESTS, TOPICS, testOf, topicOf, topicsOf, type TopicId } from "./upkp";
import s from "./Study.module.css";

const TOPIC_HASH = /topic=([\w-]+)/;
const WITH_NOTES = TOPICS.filter((topic) => MATERIALS[topic.id]);

/** Study › Materials: Maurice's study notes per topic, each part citing its rule. */
export function Materials() {
  const hash = useHash();
  const open = topicOf(TOPIC_HASH.exec(hash)?.[1] ?? "");
  const material = open && MATERIALS[open.id];
  if (open && material) return <Reading key={open.id} topicId={open.id} material={material} />;

  return (
    <div className={w.stack}>
      {TESTS.map((test) => (
        <Card key={test.id}>
          <CardHeader title={test.label} />
          <List>
            {topicsOf(test.id).map((topic) => {
              const notes = MATERIALS[topic.id];
              if (!notes) return null;
              return (
                <ListItem
                  key={topic.id}
                  leading={<Icon name={test.icon} size={20} />}
                  tint={test.tint}
                  headline={topic.label}
                  supporting={<span className={w.clamp}>{notes.sections.map((section) => section.title).join(" · ")}</span>}
                  onClick={() => setHash(`#topic=${topic.id}`)}
                />
              );
            })}
          </List>
        </Card>
      ))}
    </div>
  );
}

function Reading({ topicId, material }: { topicId: TopicId; material: Material }) {
  const topic = topicOf(topicId)!;
  const questions = useQuestions().all.filter((q) => q.topic === topicId).length;
  const cards = useCards().all.filter((c) => c.topic === topicId).length;
  const next = WITH_NOTES[WITH_NOTES.findIndex((t) => t.id === topicId) + 1];
  const spoken = useMemo(() => spokenParts(material), [material]);
  const titles = useMemo(() => material.sections.map((section) => section.title), [material]);
  const speaking = useSpeechState();
  const part = speaking.status === "idle" ? null : (spoken[speaking.index]?.part ?? null);

  // Opening a topic (or the next one) starts at its top.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  // While reading aloud, the page follows along to each new section, unless you've scrolled away.
  const shown = useRef<number | null>(null);
  useEffect(() => {
    const previous = shown.current;
    shown.current = part;
    if (part === null || previous === null || part === previous) return;
    const from = document.querySelector(`[data-part="${previous}"]`);
    const to = document.querySelector(`[data-part="${part}"]`);
    if (from && to && onScreen(from) && !onScreen(to, true)) to.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [part]);

  return (
    <article className={cx(w.stack, s.reading)}>
      <div className={w.toolbar}>
        <Button variant="text" icon="arrow_back" onClick={() => setHash("")}>
          All topics
        </Button>
        <span className={cx("text-footnote", s.muted)}>{readingMinutes(material)} min read</span>
      </div>

      <header className={cx(s.readingHead, s.part)} data-part={-1}>
        <p className={cx("text-footnote", s.muted)}>{testOf(topic.test).label}</p>
        <h2 className="text-title-1">{topic.label}</h2>
        <p className={cx("text-body", s.prose)}>{material.intro}</p>
      </header>

      <Listen spoken={spoken} titles={titles} />

      {material.sections.map((section, i) => (
        <section key={section.title} className={s.part} data-part={i}>
          <Card className={cx(part === i && s.speaking)}>
            <CardHeader title={section.title} subtitle={section.source} />
            <SectionBody section={section} />
          </Card>
        </section>
      ))}

      <div className={s.sheetActions}>
        {questions > 0 && (
          <Button variant="tonal" icon="quiz" href={`${hrefFor("study/tryout")}#topic=${topicId}`}>
            Practise {questions} questions
          </Button>
        )}
        {cards > 0 && (
          <Button variant="tonal" icon="style" href={`${hrefFor("study/flashcards")}#topic=${topicId}`}>
            Drill {cards} cards
          </Button>
        )}
        <Button variant="text" icon="topic" href={`${hrefFor("study/topics")}#topic=${topicId}`}>
          Your notes
        </Button>
        {next && (
          <Button variant="text" icon="arrow_forward" onClick={() => setHash(`#topic=${next.id}`)}>
            Next: {next.label}
          </Button>
        )}
      </div>
    </article>
  );
}

/** Whether an element shows in the window; `top` asks whether its top edge does. */
function onScreen(el: Element, top = false) {
  const box = el.getBoundingClientRect();
  return top ? box.top >= 0 && box.top < window.innerHeight : box.bottom > 0 && box.top < window.innerHeight;
}

function SectionBody({ section }: { section: MaterialSection }) {
  return (
    <div className={s.section}>
      {section.text && <p className={cx("text-body", s.prose)}>{section.text}</p>}
      {section.rows && (
        <dl className={s.rows}>
          {section.rows.map(([term, detail]) => (
            <div key={term} className={s.row}>
              <dt className="text-subheadline-em">{term}</dt>
              <dd className="text-subheadline">{detail}</dd>
            </div>
          ))}
        </dl>
      )}
      {section.points && (
        <ul className={s.points}>
          {section.points.map((point) => (
            <li key={point} className="text-body">
              {point}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
