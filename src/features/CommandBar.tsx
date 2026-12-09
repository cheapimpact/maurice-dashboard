"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Icon, type IconName } from "@/components/ui";
import { parseQuickAdd, type KanbanCard } from "@/components/widgets";
import { HOME, SECTIONS, hrefFor, subHref } from "@/config/navigation";
import { closeOverlay, openOverlay, useOverlay } from "@/hooks/useOverlay";
import { useCollection } from "@/hooks/usePersistentState";
import { useToday } from "@/hooks/useToday";
import { downloadBackup } from "@/lib/backup";
import { cx } from "@/lib/cx";
import { formatDate, toISODate } from "@/lib/date";
import { showToast } from "@/lib/toast";
import { goTo } from "@/lib/urlHash";
import { AUTOMATIONS, automationDetail } from "./automation/data";
import { launchAutomation } from "./automation/launch";
import { GOAL_BOARD, WEIGHT_KEY, WEIGHT_SEED, type WeightEntry } from "./body/data";
import { VIDEO_BOARD } from "./craft/data";
import { cardHref, useRecords, type AppRecord, type RecordKind } from "./records";
import { WORK_KEY, WORK_SEED, type WorkEntry } from "./work/data";
import s from "./CommandBar.module.css";

type Command = { id: string; label: string; detail?: string; icon: IconName; run: () => void };
type Group = { label: string; commands: Command[] };

const KIND_ICON: Record<RecordKind, IconName> = {
  work: "work",
  letter: "description",
  video: "movie",
  goal: "flag",
  race: "directions_run",
  study: "school",
};
const WEIGHT = /^(\d{2,3}(?:[.,]\d{1,2})?)\s*(?:kg)?$/i;

const PAGES = [
  { href: HOME.href, label: HOME.label, detail: "Briefing & overview", icon: HOME.icon },
  ...SECTIONS.flatMap((section) =>
    section.subs.map((sub) => ({ href: subHref(section, sub), label: sub.label, detail: section.label, icon: sub.icon as IconName })),
  ),
];

/** Every word of the query appears somewhere in the text. */
function matches(query: string, ...text: (string | undefined)[]) {
  const haystack = text.join(" ").toLowerCase();
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((word) => haystack.includes(word));
}

/** Ctrl/⌘ K: jump to any page or record, add a video idea, goal, work log or weight in one line. */
export function CommandBar() {
  const open = useOverlay() === "command";
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    function onKey(event: globalThis.KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      if (open) closeOverlay();
      else openOverlay("command");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label="Search"
      className={s.dialog}
      onClose={() => open && closeOverlay()}
      onClick={(e) => e.target === ref.current && closeOverlay()}
    >
      {open && <Palette />}
    </dialog>
  );
}

function Palette() {
  const router = useRouter();
  const today = useToday();
  const records = useRecords();
  const videos = useCollection<KanbanCard>(VIDEO_BOARD.storageKey, VIDEO_BOARD.seed);
  const goals = useCollection<KanbanCard>(GOAL_BOARD.storageKey, GOAL_BOARD.seed);
  const work = useCollection<WorkEntry>(WORK_KEY, WORK_SEED);
  const weights = useCollection<WeightEntry>(WEIGHT_KEY, WEIGHT_SEED);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();
  const optionId = (index: number) => `${listId}-${index}`;

  const q = query.trim();
  const open = (href: string) => goTo(href, router.push);
  const added = (message: string, href: string) => showToast({ message, action: { label: "Open", run: () => open(href) } });

  const recordCommand = (record: AppRecord): Command => ({
    id: record.key,
    label: record.title,
    detail: [record.date && formatDate(record.date, "short"), record.detail].filter(Boolean).join(" · "),
    icon: KIND_ICON[record.kind],
    run: () => open(record.href),
  });

  const groups: Group[] = [];

  if (!q) {
    const upcoming = today
      ? records
          // Open cards stay listed once overdue; past races and work deadlines don't.
          .filter((r) => r.due && r.date && (r.date >= today || r.kind === "video" || r.kind === "goal"))
          .sort((a, b) => a.date!.localeCompare(b.date!))
          .slice(0, 4)
      : [];
    groups.push({ label: "Coming up", commands: upcoming.map(recordCommand) });
  }

  groups.push({
    label: "Go to",
    commands: PAGES.filter((page) => matches(q, page.label, page.detail)).map((page) => ({
      id: page.href,
      label: page.label,
      detail: page.detail,
      icon: page.icon,
      run: () => open(page.href),
    })),
  });

  if (q) groups.push({ label: "Records", commands: records.filter((r) => matches(q, r.title, r.detail)).slice(0, 6).map(recordCommand) });

  groups.push({
    label: "Actions",
    commands: [
      { id: "settings", label: "Settings", detail: "Theme, reminders, backup", icon: "settings" as const, run: () => openOverlay("settings") },
      {
        id: "backup",
        label: "Export backup",
        detail: "Download all data as JSON",
        icon: "download" as const,
        run: () => {
          downloadBackup();
          showToast({ message: "Backup downloaded" });
        },
      },
      ...AUTOMATIONS.map((automation) => ({
        id: `automation-${automation.id}`,
        label: automation.title,
        detail: `Run · ${automationDetail(automation)}`,
        icon: "bolt" as const,
        run: () => void launchAutomation(automation),
      })),
    ].filter((command) => matches(q, command.label, command.detail)),
  });

  if (q) {
    const day = toISODate(new Date());
    const weight = WEIGHT.exec(q);
    const { title, tags } = parseQuickAdd(q);
    const add: Command[] = [];
    if (weight) {
      const kg = Number(weight[1].replace(",", "."));
      add.push({
        id: "add-weight",
        label: `Log ${kg} kg`,
        detail: "Weight · today",
        icon: "monitor_weight",
        run: () => {
          weights.add({ date: day, kg, note: "" });
          added(`Logged ${kg} kg`, hrefFor("body/weight"));
        },
      });
    }
    add.push(
      {
        id: "add-video",
        label: `New video idea “${title}”`,
        detail: "Video Production · Idea",
        icon: "movie",
        run: () => {
          const id = videos.add({ title, tags, column: VIDEO_BOARD.columns[0] });
          added("Added to Video Production", cardHref(hrefFor("craft/production"), id));
        },
      },
      {
        id: "add-goal",
        label: `New goal “${title}”`,
        detail: `Body board · ${GOAL_BOARD.columns[0]}`,
        icon: "flag",
        run: () => {
          const id = goals.add({ title, tags, column: GOAL_BOARD.columns[0] });
          added("Added to the Body board", cardHref(hrefFor("body/board"), id));
        },
      },
      {
        id: "add-work",
        label: `Log “${q}” in Work`,
        detail: "Calendar · today",
        icon: "work",
        run: () => {
          work.add({ date: day, activity: q, category: "Other", deadline: false, note: "" });
          added("Logged in Work", hrefFor("work/calendar"));
        },
      },
    );
    groups.push({ label: "Add", commands: add });
  }

  const visible = groups.filter((group) => group.commands.length > 0);
  const flat = visible.flatMap((group) => group.commands);
  const current = Math.min(active, flat.length - 1);

  useEffect(() => {
    document.getElementById(optionId(current))?.scrollIntoView({ block: "nearest" });
  });

  function run(command: Command | undefined) {
    if (!command) return;
    closeOverlay();
    command.run();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step && flat.length) {
      event.preventDefault();
      setActive((current + step + flat.length) % flat.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      run(flat[current]);
    }
  }

  let index = -1;
  return (
    <>
      <div className={s.field}>
        <Icon name="search" size={22} />
        <input
          autoFocus
          role="combobox"
          aria-expanded
          aria-controls={listId}
          aria-activedescendant={flat.length ? optionId(current) : undefined}
          aria-autocomplete="list"
          className="text-body"
          placeholder="Search, or type to add…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
        />
      </div>
      <div id={listId} role="listbox" aria-label="Results" className={s.list}>
        {visible.map((group) => (
          <div key={group.label} role="group" aria-label={group.label}>
            <p className={cx("text-caption-em", s.groupLabel)} aria-hidden>
              {group.label}
            </p>
            {group.commands.map((command) => {
              const i = ++index;
              return (
                <div
                  key={command.id}
                  id={optionId(i)}
                  role="option"
                  aria-selected={i === current}
                  className={s.option}
                  onMouseMove={() => i !== current && setActive(i)}
                  onClick={() => run(command)}
                >
                  <Icon name={command.icon} size={20} className={s.icon} />
                  <span className={cx("text-subheadline", s.label)}>{command.label}</span>
                  {command.detail && <span className={cx("text-footnote", s.detail)}>{command.detail}</span>}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <p className={cx("text-caption-2", s.footer)} aria-hidden>
        <span>↑↓ select</span>
        <span>↵ open</span>
        <span>esc close</span>
      </p>
    </>
  );
}
