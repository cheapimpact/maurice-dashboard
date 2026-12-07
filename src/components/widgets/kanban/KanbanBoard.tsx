"use client";

import { useId, useMemo, useState, type KeyboardEvent } from "react";
import { Chip, Dialog, Icon, TextField } from "@/components/ui";
import { useCollection, usePersistentState } from "@/hooks/usePersistentState";
import { useToday } from "@/hooks/useToday";
import { cx } from "@/lib/cx";
import { showToast } from "@/lib/toast";
import { setHash, useHash } from "@/lib/urlHash";
import { CardFace } from "./CardFace";
import { CardSheet } from "./CardSheet";
import { matchesQuery, moveCard, parseQuickAdd, type BoardConfig, type KanbanCard } from "./kanban";
import { useCardDrag } from "./useCardDrag";
import s from "./Kanban.module.css";

type Limits = Readonly<Record<string, number>>;
const NO_LIMITS: Limits = {};
const CARD_HASH = /^#card=(.+)$/;

/**
 * Board shared by every feature (videos, goals). Cards: drag (long-press on touch) or Alt+arrow keys
 * to move and reorder, click for the detail sheet. Columns can carry a WIP limit.
 */
export function KanbanBoard({ board }: { board: BoardConfig }) {
  const { storageKey, columns, seed, doneColumn, itemName } = board;
  const { items, add, update, remove, setItems } = useCollection<KanbanCard>(storageKey, seed);
  const [limits, setLimits] = usePersistentState<Limits>(`${storageKey}.limits`, NO_LIMITS);
  const today = useToday();
  const hash = useHash();
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const [adding, setAdding] = useState<string | null>(null);
  const [limitFor, setLimitFor] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const hintId = useId();

  // A card whose column no longer exists (renamed column) shows up in the first one instead of vanishing.
  const columnOf = (card: KanbanCard) => (columns.includes(card.column) ? card.column : columns[0]);
  const countIn = (column: string) => items.filter((card) => columnOf(card) === column).length;

  const openId = CARD_HASH.exec(hash)?.[1];
  const openCard = items.find((card) => card.id === openId) ?? null;
  const allTags = useMemo(() => [...new Set(items.flatMap((card) => card.tags ?? []))].sort(), [items]);
  const filtering = query.trim() !== "" || tag !== null;
  const visible = (card: KanbanCard) => matchesQuery(card, query) && (!tag || Boolean(card.tags?.includes(tag)));

  function warnIfOver(column: string, count: number) {
    const limit = limits[column];
    if (limit && count > limit) showToast({ message: `${column} is over its limit (${count}/${limit})` });
  }

  function move(id: string, column: string, beforeId: string | null) {
    const card = items.find((c) => c.id === id);
    if (!card) return;
    setItems((list) => moveCard(list, id, column, beforeId, columnOf));
    if (columnOf(card) !== column) {
      setAnnouncement(`Moved “${card.title}” to ${column}`);
      warnIfOver(column, countIn(column) + 1);
    }
  }

  const { boardRef, ghostRef, dragging, target, cardProps } = useCardDrag((id, drop) => move(id, drop.column, drop.beforeId));
  const draggedCard = dragging && items.find((card) => card.id === dragging.id);

  /** Alt+←/→ moves a card to the neighbouring column, Alt+↑/↓ reorders it. */
  function onCardKey(event: KeyboardEvent, card: KanbanCard, list: readonly KanbanCard[]) {
    if (!event.altKey) return;
    const column = columnOf(card);
    const c = columns.indexOf(column);
    const i = list.findIndex((other) => other.id === card.id);
    const moves: Record<string, [string, string | null] | null> = {
      ArrowLeft: c > 0 ? [columns[c - 1], null] : null,
      ArrowRight: c < columns.length - 1 ? [columns[c + 1], null] : null,
      ArrowUp: i > 0 ? [column, list[i - 1].id] : null,
      ArrowDown: i < list.length - 1 ? [column, list[i + 2]?.id ?? null] : null,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const next = moves[event.key];
    if (!next) return;
    move(card.id, ...next);
    requestAnimationFrame(() => boardRef.current?.querySelector<HTMLElement>(`[data-card="${CSS.escape(card.id)}"]`)?.focus());
  }

  function quickAdd(column: string, text: string) {
    const { title, tags } = parseQuickAdd(text);
    if (!title) return;
    // While a tag filter is on, the new card gets that tag so it doesn't vanish from view.
    add({ title, column, tags: [...new Set([...tags, ...(tag ? [tag] : [])])] });
    warnIfOver(column, countIn(column) + 1);
  }

  const shown = filtering ? items.filter(visible).length : items.length;

  return (
    <div className={s.root}>
      <div className={s.toolbar}>
        <label className={s.search}>
          <Icon name="search" size={18} />
          <input
            type="search"
            className="text-subheadline"
            placeholder={`Search ${itemName}s`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        {allTags.length > 0 && (
          <div role="group" aria-label="Filter by tag" className={s.tags}>
            {allTags.map((t) => (
              <Chip key={t} label={`#${t}`} selected={tag === t} onClick={() => setTag(tag === t ? null : t)} />
            ))}
          </div>
        )}
        {filtering && (
          <p className={cx("text-footnote", s.matches)} aria-live="polite">
            {shown} of {items.length}
            <button
              type="button"
              className={s.clear}
              onClick={() => {
                setQuery("");
                setTag(null);
              }}
            >
              Clear
            </button>
          </p>
        )}
      </div>

      <div ref={boardRef} className={s.board}>
        {columns.map((column) => {
          const all = items.filter((card) => columnOf(card) === column);
          const cards = all.filter(visible);
          const limit = column === doneColumn ? undefined : limits[column];
          const over = Boolean(limit && all.length > limit);
          const isTarget = target?.column === column && !target.noop;
          return (
            <section key={column} aria-label={column} className={s.column} data-column={column} data-over={isTarget ? "" : undefined}>
              <header className={s.columnHeader}>
                <h2 className="text-subheadline-em">{column}</h2>
                {column === doneColumn ? (
                  <span className={cx("text-subheadline", "tabular", s.count)}>{all.length}</span>
                ) : (
                  <button
                    type="button"
                    className={cx("text-subheadline", "tabular", s.count, s.limitButton, over && s.over)}
                    title="Set a limit"
                    aria-label={`${all.length}${limit ? ` of ${limit}` : ""} ${all.length === 1 && !limit ? itemName : `${itemName}s`}. Set a limit for ${column}`}
                    onClick={() => setLimitFor(column)}
                  >
                    {limit ? `${all.length}/${limit}` : all.length}
                  </button>
                )}
              </header>

              <ul role="list" className={s.cards} data-drop-end={isTarget && target.beforeId === null ? "" : undefined}>
                {cards.map((card) => (
                  <li key={card.id}>
                    <button
                      type="button"
                      className={s.card}
                      aria-describedby={hintId}
                      data-dragging={dragging?.id === card.id ? "" : undefined}
                      data-drop={isTarget && target.beforeId === card.id ? "" : undefined}
                      {...cardProps(card.id)}
                      onClick={() => setHash(`#card=${card.id}`)}
                      onKeyDown={(e) => onCardKey(e, card, cards)}
                    >
                      <CardFace card={card} today={today} done={column === doneColumn} />
                    </button>
                  </li>
                ))}
              </ul>

              {adding === column ? (
                <input
                  autoFocus
                  className={cx("text-subheadline", s.quickAdd)}
                  placeholder={`New ${itemName}, add #tags`}
                  aria-label={`New ${itemName} in ${column}`}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setAdding(null);
                    if (e.key !== "Enter") return;
                    e.preventDefault();
                    quickAdd(column, e.currentTarget.value);
                    e.currentTarget.value = "";
                  }}
                  onBlur={(e) => {
                    if (e.currentTarget.value.trim()) quickAdd(column, e.currentTarget.value);
                    setAdding(null);
                  }}
                />
              ) : (
                <button type="button" className={cx("text-subheadline", s.addRow)} onClick={() => setAdding(column)}>
                  <Icon name="add" size={18} />
                  Add {itemName}
                </button>
              )}
            </section>
          );
        })}
      </div>

      <p id={hintId} hidden>
        Alt plus arrow keys moves the {itemName}.
      </p>
      <p className="visually-hidden" aria-live="polite">
        {announcement}
      </p>

      {draggedCard && (
        <div ref={ghostRef} className={cx(s.card, s.ghost)} style={{ width: dragging.width }} aria-hidden>
          <CardFace card={draggedCard} today={today} done={columnOf(draggedCard) === doneColumn} />
        </div>
      )}

      <CardSheet
        card={openCard}
        column={openCard ? columnOf(openCard) : columns[0]}
        columns={columns}
        itemName={itemName}
        onChange={(patch) => {
          if (!openCard) return;
          update(openCard.id, patch);
          if (patch.column && patch.column !== columnOf(openCard)) warnIfOver(patch.column, countIn(patch.column) + 1);
        }}
        onDelete={() => {
          if (!openCard) return;
          setHash("");
          remove(openCard.id, openCard.title);
        }}
        onClose={() => setHash("")}
      />

      <Dialog
        open={limitFor !== null}
        onClose={() => setLimitFor(null)}
        headline={limitFor ? `${limitFor} limit` : "Limit"}
        onSubmit={(data) => {
          const value = Number(data.get("limit"));
          const column = limitFor!;
          setLimits((current) => {
            const next: Record<string, number> = { ...current };
            if (value > 0) next[column] = Math.floor(value);
            else delete next[column];
            return next;
          });
        }}
      >
        {limitFor && (
          <TextField
            key={limitFor}
            name="limit"
            label="Most cards at once"
            type="number"
            min={0}
            inputMode="numeric"
            defaultValue={limits[limitFor] ?? ""}
            placeholder="No limit"
            supportingText="Keeps work in progress small. Leave empty for no limit."
          />
        )}
      </Dialog>
    </div>
  );
}

