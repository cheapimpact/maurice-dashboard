import { LOCALE } from "./date";

/** Numbers in the app's locale with at most one decimal, e.g. 72.5. */
export const formatNumber = (n: number) => n.toLocaleString(LOCALE, { maximumFractionDigits: 1 });

/**
 * Rupiah as plain digits, no thousands or decimal separators: 1234567.
 * Tax letters print whole rupiah (always ",00"), so this rounds to the rupiah.
 */
export const formatRupiah = (n: number) => String(Math.round(n));

/**
 * Reads an amount typed or OCR'd the Indonesian way: "1.234.567,00", "1234567", "1.234.567".
 * Two digits after the last separator are cents; anything else is thousands. Null if no digits.
 */
export function parseRupiah(text: string): number | null {
  const cents = /^(.*?)[.,](\d{2})$/.exec(text.trim());
  const whole = (cents ? cents[1] : text).replace(/\D/g, "");
  if (!whole && !cents) return null;
  return Number(whole || "0") + (cents ? Number(cents[2]) / 100 : 0);
}
