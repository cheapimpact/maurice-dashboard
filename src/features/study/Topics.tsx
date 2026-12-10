"use client";

import { Button, Card, CardHeader, Dialog, FieldGroup, Icon, List, ListItem, Segmented, TextArea, type IconName, type Tint } from "@/components/ui";
import w from "@/components/widgets/widgets.module.css";
import { hrefFor } from "@/config/menu";
import { setHash, useHash } from "@/lib/urlHash";
import { EMPTY_NOTE, STATUSES, useCards, useQuestions, useTopicAccuracy, useTopicNotes, type TopicStatus } from "./data";
import { MATERIALS } from "./library";
import { TESTS, topicOf, topicsOf } from "./upkp";
import s from "./Study.module.css";

const TOPIC_HASH = /topic=([\w-]+)/;

const STATUS_LOOK: Record<TopicStatus, { icon: IconName; tint: Tint; label: string }> = {
  todo: { icon: "radio_button_unchecked", tint: "gray", label: "To learn" },
  learning: { icon: "timelapse", tint: "orange", label: "Learning" },
  confident: { icon: "check_circle", tint: "green", label: "Confident" },
};

/** Study › Topics: the UPKP syllabus; each topic opens a sheet with your status, notes and the rules to read. */
export function Topics() {
  const [notes, setNotes] = useTopicNotes();
  const accuracy = useTopicAccuracy();
  const hash = useHash();
  const open = topicOf(TOPIC_HASH.exec(hash)?.[1] ?? "");

  return (
    <div className={w.stack}>
      {TESTS.map((test) => (
        <Card key={test.id}>
          <CardHeader title={test.label} subtitle={test.description} />
          <List>
            {topicsOf(test.id).map((topic) => {
              const status = notes[topic.id]?.status ?? "todo";
              const tally = accuracy.get(topic.id);
              const look = STATUS_LOOK[status];
              return (
                <ListItem
                  key={topic.id}
                  leading={<Icon name={look.icon} size={20} />}
                  tint={look.tint}
                  headline={topic.label}
                  supporting={[look.label, tally && `${tally.right}/${tally.asked} right in tryouts`, notes[topic.id]?.notes && "Has notes"]
                    .filter(Boolean)
                    .join(" · ")}
                  onClick={() => setHash(`#topic=${topic.id}`)}
                />
              );
            })}
          </List>
        </Card>
      ))}

      {open && (
        <TopicSheet
          key={open.id}
          topicId={open.id}
          note={notes[open.id] ?? EMPTY_NOTE}
          onChange={(patch) => setNotes((all) => ({ ...all, [open.id]: { ...(all[open.id] ?? EMPTY_NOTE), ...patch } }))}
          onClose={() => setHash("")}
        />
      )}
    </div>
  );
}

type SheetProps = {
  topicId: string;
  note: { status: TopicStatus; notes: string };
  onChange: (patch: Partial<{ status: TopicStatus; notes: string }>) => void;
  onClose: () => void;
};

function TopicSheet({ topicId, note, onChange, onClose }: SheetProps) {
  const topic = topicOf(topicId)!;
  const questions = useQuestions().all.filter((q) => q.topic === topic.id).length;
  const cards = useCards().all.filter((c) => c.topic === topic.id).length;

  return (
    <Dialog open onClose={onClose} headline={topic.label}>
      <p className={s.prose}>{topic.summary}</p>
      <FieldGroup label="Status">
        <Segmented label="Status" options={STATUSES} value={note.status} onChange={(status) => onChange({ status })} />
      </FieldGroup>
      <TextArea
        label="Your notes"
        rows={6}
        value={note.notes}
        onChange={(e) => onChange({ notes: e.target.value })}
        placeholder="Key points, articles to remember, mistakes you made…"
      />
      {topic.sources.length > 0 && (
        <FieldGroup label="Rules to read">
          <ul className={s.sources}>
            {topic.sources.map((source) => (
              <li key={source} className="text-subheadline">
                {source}
              </li>
            ))}
          </ul>
        </FieldGroup>
      )}
      {(MATERIALS[topic.id] || questions > 0 || cards > 0) && (
        <div className={s.sheetActions}>
          {MATERIALS[topic.id] && (
            <Button variant="tonal" icon="menu_book" href={`${hrefFor("study/materials")}#topic=${topic.id}`}>
              Read the notes
            </Button>
          )}
          {questions > 0 && (
            <Button variant="tonal" icon="quiz" href={`${hrefFor("study/tryout")}#topic=${topic.id}`}>
              Practise {questions} questions
            </Button>
          )}
          {cards > 0 && (
            <Button variant="tonal" icon="style" href={`${hrefFor("study/flashcards")}#topic=${topic.id}`}>
              Drill {cards} cards
            </Button>
          )}
        </div>
      )}
    </Dialog>
  );
}
