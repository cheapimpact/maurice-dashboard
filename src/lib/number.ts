import { LOCALE } from "./date";

/** Numbers in the app's locale with at most one decimal, e.g. 72.5. */
export const formatNumber = (n: number) => n.toLocaleString(LOCALE, { maximumFractionDigits: 1 });

const rupiah = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Indonesian money format, as printed on tax letters: 1.234.567,00 */
export const formatRupiah = (n: number) => rupiah.format(n);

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
