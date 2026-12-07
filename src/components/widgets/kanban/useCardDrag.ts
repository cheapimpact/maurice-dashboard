"use client";

import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

export type DropTarget = { column: string; beforeId: string | null; noop: boolean };

type Session = {
  id: string;
  pointerId: number;
  touch: boolean;
  source: HTMLElement;
  startX: number;
  startY: number;
  x: number;
  y: number;
  offsetX: number;
  offsetY: number;
  active: boolean;
  target: DropTarget | null;
  timer?: number;
  frame?: number;
  cleanup: () => void;
};

const MOUSE_SLOP = 5;
const TOUCH_SLOP = 8;
const LONG_PRESS = 250;
const EDGE = 56;

/** Where a card would land if dropped at (x, y): nearest column, before the first card below the pointer. */
function findTarget(board: HTMLElement, session: Session): DropTarget | null {
  const columns = [...board.querySelectorAll<HTMLElement>("[data-column]")];
  let best: HTMLElement | null = null;
  let bestDistance = Infinity;
  for (const column of columns) {
    const rect = column.getBoundingClientRect();
    const distance = session.x < rect.left ? rect.left - session.x : session.x > rect.right ? session.x - rect.right : 0;
    if (distance < bestDistance) [best, bestDistance] = [column, distance];
  }
  if (!best) return null;

  const cards = [...best.querySelectorAll<HTMLElement>("[data-card]")];
  const others = cards.filter((card) => card.dataset.card !== session.id);
  const before = others.find((card) => {
    const rect = card.getBoundingClientRect();
    return session.y < rect.top + rect.height / 2;
  });
  const beforeId = before?.dataset.card ?? null;

  // Dropping right where the card already is changes nothing; don't draw a drop line for it.
  const index = cards.findIndex((card) => card.dataset.card === session.id);
  const nextId = index === -1 ? undefined : (cards[index + 1]?.dataset.card ?? null);
  return { column: best.dataset.column!, beforeId, noop: nextId !== undefined && nextId === beforeId };
}

const sameTarget = (a: DropTarget | null, b: DropTarget | null) =>
  a?.column === b?.column && a?.beforeId === b?.beforeId && a?.noop === b?.noop;

/**
 * Pointer-based card dragging that works with mouse, pen and touch (long-press on touch, so
 * swiping still scrolls). A floating copy follows the pointer; the board edges auto-scroll.
 */
export function useCardDrag(onDrop: (id: string, target: DropTarget) => void) {
  const boardRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const session = useRef<Session | null>(null);
  const suppressClick = useRef(false);
  const onDropRef = useRef(onDrop);
  const [dragging, setDragging] = useState<{ id: string; width: number } | null>(null);
  const [target, setTarget] = useState<DropTarget | null>(null);

  useEffect(() => {
    onDropRef.current = onDrop;
  });

  // Touch: once a drag is live, stop the page from scrolling under the finger. Registered up front
  // (non-passive) so the browser treats the board's touchmoves as cancelable.
  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const block = (event: TouchEvent) => {
      if (session.current?.active && event.cancelable) event.preventDefault();
    };
    board.addEventListener("touchmove", block, { passive: false });
    return () => board.removeEventListener("touchmove", block);
  }, []);

  // Place the floating copy under the pointer as soon as it mounts.
  useLayoutEffect(() => {
    if (dragging) placeGhost();
  }, [dragging]);

  useEffect(() => () => session.current?.cleanup(), []);

  function placeGhost() {
    const s = session.current;
    const ghost = ghostRef.current;
    if (s && ghost) ghost.style.transform = `translate(${s.x - s.offsetX}px, ${s.y - s.offsetY}px) rotate(1.5deg)`;
  }

  function retarget() {
    const s = session.current;
    const board = boardRef.current;
    if (!s?.active || !board) return;
    const next = findTarget(board, s);
    if (!sameTarget(next, s.target)) {
      s.target = next;
      setTarget(next);
    }
  }

  function autoScroll() {
    const s = session.current;
    if (!s?.active) return;
    const board = boardRef.current;
    const speed = (overlap: number) => Math.min(18, Math.ceil(overlap / 3));
    if (board) {
      const rect = board.getBoundingClientRect();
      if (s.x < rect.left + EDGE) board.scrollLeft -= speed(rect.left + EDGE - s.x);
      else if (s.x > rect.right - EDGE) board.scrollLeft += speed(s.x - (rect.right - EDGE));
    }
    if (s.y < EDGE) window.scrollBy(0, -speed(EDGE - s.y));
    else if (s.y > window.innerHeight - EDGE) window.scrollBy(0, speed(s.y - (window.innerHeight - EDGE)));
    retarget();
    s.frame = requestAnimationFrame(autoScroll);
  }

  function activate() {
    const s = session.current;
    if (!s || s.active) return;
    s.active = true;
    document.documentElement.dataset.dragging = "";
    if (s.touch) navigator.vibrate?.(8);
    setDragging({ id: s.id, width: s.source.getBoundingClientRect().width });
    retarget();
    s.frame = requestAnimationFrame(autoScroll);
  }

  function end(drop: boolean) {
    const s = session.current;
    if (!s) return;
    s.cleanup();
    session.current = null;
    if (!s.active) return;
    delete document.documentElement.dataset.dragging;
    // The click that follows pointerup must not open the card.
    suppressClick.current = true;
    setTimeout(() => (suppressClick.current = false), 0);
    setDragging(null);
    setTarget(null);
    if (drop && s.target && !s.target.noop) onDropRef.current(s.id, s.target);
  }

  function onPointerDown(event: ReactPointerEvent<HTMLElement>, id: string) {
    if (!event.isPrimary || event.button !== 0 || session.current) return;
    const source = event.currentTarget;
    const rect = source.getBoundingClientRect();
    const touch = event.pointerType === "touch";

    const onMove = (e: PointerEvent) => {
      const s = session.current;
      if (!s || e.pointerId !== s.pointerId) return;
      s.x = e.clientX;
      s.y = e.clientY;
      const moved = Math.hypot(s.x - s.startX, s.y - s.startY);
      if (!s.active) {
        if (s.touch && moved > TOUCH_SLOP) end(false); // a swipe: let the page scroll
        else if (!s.touch && moved > MOUSE_SLOP) activate();
        return;
      }
      placeGhost();
      retarget();
    };
    const onUp = (e: PointerEvent) => e.pointerId === session.current?.pointerId && end(true);
    const onCancel = (e: PointerEvent) => e.pointerId === session.current?.pointerId && end(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && end(false);
    const onContextMenu = (e: Event) => session.current?.active && e.preventDefault();

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("keydown", onKey);
    window.addEventListener("contextmenu", onContextMenu);

    const s: Session = {
      id,
      pointerId: event.pointerId,
      touch,
      source,
      startX: event.clientX,
      startY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
      active: false,
      target: null,
      cleanup: () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onCancel);
        window.removeEventListener("keydown", onKey);
        window.removeEventListener("contextmenu", onContextMenu);
        clearTimeout(s.timer);
        if (s.frame) cancelAnimationFrame(s.frame);
      },
    };
    if (touch) s.timer = window.setTimeout(activate, LONG_PRESS);
    session.current = s;
  }

  /** Spread onto each draggable card. */
  function cardProps(id: string) {
    return {
      "data-card": id,
      onPointerDown: (event: ReactPointerEvent<HTMLElement>) => onPointerDown(event, id),
      onClickCapture: (event: { preventDefault(): void; stopPropagation(): void }) => {
        if (!suppressClick.current) return;
        event.preventDefault();
        event.stopPropagation();
      },
    };
  }

  return { boardRef, ghostRef, dragging, target, cardProps };
}
