import type { CSSProperties } from "react";

/** Apple system colors usable as an accent for icon tiles, widgets and charts. */
export type Tint = "red" | "orange" | "yellow" | "green" | "teal" | "blue" | "indigo" | "purple" | "pink" | "gray";

/** Fixed order for lists that cycle colors (never re-ordered, so an item keeps its color). */
export const TINT_ORDER: readonly Tint[] = ["blue", "orange", "green", "indigo", "pink", "teal", "purple", "red"];

/** Sets --tint for a component's CSS to pick up. */
export const tintStyle = (tint: Tint = "blue") => ({ "--tint": `var(--color-${tint})` }) as CSSProperties;
