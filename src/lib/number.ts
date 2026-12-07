import { LOCALE } from "./date";

/** Numbers in the app's locale with at most one decimal, e.g. 72.5. */
export const formatNumber = (n: number) => n.toLocaleString(LOCALE, { maximumFractionDigits: 1 });
