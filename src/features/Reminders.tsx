"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { usePersistentState } from "@/hooks/usePersistentState";
import { addDays, toISODate } from "@/lib/date";
import { REMINDERS_KEY, REMINDERS_SENT_KEY } from "@/lib/settings";
import { goTo } from "@/lib/urlHash";
import { useRecords } from "./records";

const NONE: readonly string[] = [];
const CHECK_EVERY = 30 * 60 * 1000;

/**
 * Sends one browser notification per deadline the day before and on the day itself
 * (work deadlines, races, open cards with a due date). Renders nothing; mounted once in the shell.
 */
export function Reminders() {
  const router = useRouter();
  const records = useRecords();
  const [enabled] = usePersistentState(REMINDERS_KEY, false);
  const [sent, setSent] = usePersistentState(REMINDERS_SENT_KEY, NONE);

  useEffect(() => {
    if (!enabled || !("Notification" in window) || Notification.permission !== "granted") return;

    function check() {
      const today = toISODate(new Date());
      const tomorrow = addDays(today, 1);
      const due = records
        .filter((record) => record.due && (record.date === today || record.date === tomorrow))
        .map((record) => ({ record, id: `${record.key}@${record.date}` }))
        .filter(({ id }) => !sent.includes(`${id}:${today}`));
      if (due.length === 0) return;

      for (const { record } of due) {
        const notification = new Notification(record.date === today ? `Today: ${record.title}` : `Tomorrow: ${record.title}`, {
          body: record.detail,
          icon: "/icon.png",
          tag: record.key,
        });
        notification.onclick = () => {
          window.focus();
          goTo(record.href, router.push);
        };
      }
      // Remember per day, so "tomorrow" and "today" each fire once; keep the list short.
      setSent((list) => [...list, ...due.map(({ id }) => `${id}:${today}`)].slice(-200));
    }

    check();
    const timer = setInterval(check, CHECK_EVERY);
    return () => clearInterval(timer);
  }, [enabled, records, sent, setSent, router]);

  return null;
}
