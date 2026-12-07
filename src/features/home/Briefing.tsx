"use client";

import Link from "next/link";
import { Card, MauriceAvatar } from "@/components/ui";
import { hrefFor } from "@/config/navigation";
import { useHour } from "@/hooks/useToday";
import { cx } from "@/lib/cx";
import { useSummary } from "./useSummary";
import s from "./Briefing.module.css";

type Message = { id: string; text: string; href?: string };

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** "A, B and 2 more". */
function names(items: readonly { title: string }[], max = 3) {
  const shown = items.slice(0, max).map((item) => item.title);
  const rest = items.length - shown.length;
  return rest > 0 ? `${shown.join(", ")} and ${rest} more` : shown.join(", ");
}

function greeting(hour: number | null) {
  if (hour === null) return "Hey! Here's your rundown.";
  const part = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
  return `Good ${part}! Here's your rundown.`;
}

/** Maurice's daily briefing: one message per thing worth knowing, each opening the screen it's about. */
export function Briefing() {
  const hour = useHour();
  const { workToday, deadline, inProgress, exportReady, latestWeight, daysSinceWeigh, run, whenPhrase, today, overdueCards, dueSoonCards } =
    useSummary();

  const workLine = workToday.length
    ? `You've logged ${workToday.length} work ${workToday.length === 1 ? "entry" : "entries"} today.`
    : "Nothing in today's work log yet. Any document validations to note down?";
  const deadlineLine = deadline ? ` Next deadline: ${deadline.activity}, ${whenPhrase(deadline.date)}.` : "";

  const [nearest] = inProgress;
  const craftLine = exportReady.length
    ? `${plural(exportReady.length, "video")} ${exportReady.length === 1 ? "is" : "are"} exported and ready to upload: ${exportReady.map((video) => video.title).join(", ")}.`
    : nearest
      ? `${plural(inProgress.length, "WIP video")} in progress. Closest to done: ${nearest.title} (${nearest.column}).`
      : "The production board is empty. Got a new video idea?";

  const messages: Message[] = [
    { id: "hi", text: greeting(hour) },
    { id: "work", text: workLine + deadlineLine, href: hrefFor("work/calendar") },
    { id: "craft", text: craftLine, href: hrefFor("craft/production") },
  ];
  const firstCard = overdueCards[0] ?? dueSoonCards[0];
  if (firstCard) {
    const overdue = overdueCards.length ? `${plural(overdueCards.length, "card")} past due: ${names(overdueCards)}.` : "";
    const soon = dueSoonCards.length
      ? `Due ${dueSoonCards.every((card) => card.date === today) ? "today" : "soon"}: ${names(dueSoonCards)}.`
      : "";
    messages.push({ id: "cards", text: [overdue, soon].filter(Boolean).join(" "), href: firstCard.href });
  }
  if (run) {
    const status = run.registered ? "You're registered." : "You haven't signed up yet.";
    messages.push({ id: "run", text: `Next race: ${run.name}, ${whenPhrase(run.date)}. ${status}`, href: hrefFor("body/races") });
  }
  if (!latestWeight) {
    messages.push({ id: "weight", text: "You haven't logged your weight yet. Hop on the scale?", href: hrefFor("body/weight") });
  } else if (daysSinceWeigh !== null && daysSinceWeigh >= 7) {
    messages.push({ id: "weight", text: `It's been ${daysSinceWeigh} days since you last weighed in.`, href: hrefFor("body/weight") });
  }

  return (
    <Card>
      <section className={s.row} aria-label="Briefing from Maurice">
        <MauriceAvatar size={44} className={s.avatar} />
        <div className={s.thread}>
          <ul role="list" className={s.bubbles}>
            {messages.map((message) => (
              <li key={message.id}>
                {message.href ? (
                  <Link href={message.href} className={cx("text-body", s.bubble, s.link)}>
                    {message.text}
                  </Link>
                ) : (
                  <span className={cx("text-body", s.bubble)}>{message.text}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </Card>
  );
}
