import type { ISODate } from "@/lib/date";
import { formatRupiah, parseRupiah } from "@/lib/number";

/**
 * Template for SPKTNP letters (Surat Penetapan Kembali Tarif dan/atau Nilai Pabean).
 * Works on OCR lines: printed text is read reliably; the handwritten bits (letter number,
 * LHPU number, the day of both dates) are best guesses the user confirms against the scan.
 */

export type Box = { x0: number; y0: number; x1: number; y1: number };
export type OcrWord = { text: string; bbox: Box };
export type OcrLine = { text: string; bbox: Box; words: OcrWord[] };

/** Rows of the letter's table, in printed order. The last one is the total. */
export const TAX_ROWS = [
  { key: "beaMasuk", label: "Bea Masuk", match: /bea\s*masuk/i },
  { key: "bmad", label: "BMAD/BMI/BMTP", match: /BMAD/i },
  { key: "bmas", label: "BMAS/BMIS/BMTPs", match: /BMAS|BMIS/i },
  { key: "cukai", label: "Cukai", match: /\bcukai\b/i },
  { key: "ppn", label: "PPN", match: /\bPPN\b/i },
  { key: "ppnbm", label: "PPnBM", match: /PPnBM/i },
  { key: "pph22", label: "PPh Pasal 22", match: /PPh/i },
  { key: "denda", label: "Denda", match: /\bdenda\b/i },
  { key: "total", label: "Jumlah Tagihan", match: /jumlah/i },
] as const;

export type TaxKey = (typeof TAX_ROWS)[number]["key"];
/** [kekurangan, kelebihan] in rupiah. */
export type Amounts = Record<TaxKey, readonly [number, number]>;

export type SpktnpRecord = {
  id: string;
  file: string;
  nomor: string;
  tanggal: ISODate;
  npwp: string;
  lhpuNomor: string;
  lhpuTanggal: ISODate;
  amounts: Amounts;
};

/** What the review form edits: plain strings, exactly as shown in the inputs. */
export type Draft = {
  nomor: string;
  tanggal: string;
  npwp: string;
  lhpuNomor: string;
  lhpuTanggal: string;
  amounts: Record<TaxKey, [string, string]>;
};

export type DraftField = Exclude<keyof Draft, "amounts">;

/** A table cell OCR skipped, and where it is on the page, so it can be re-read on its own. */
export type Gap = { key: TaxKey; column: 0 | 1; box: Box };

export type Reading = {
  draft: Draft;
  /** Fields with handwriting in them: always worth a look. */
  handwritten: readonly DraftField[];
  gaps: readonly Gap[];
  /** Where to crop the scan so the user can compare: letter number + date, the LHPU reference, the table. */
  snippets: { header?: Box; lhpu?: Box; table?: Box };
};

const MONTHS = ["januari", "februari", "maret", "april", "mei", "juni", "juli", "agustus", "september", "oktober", "november", "desember"];
const MONTH = `(${MONTHS.join("|")})`;
const AMOUNT = /\d{1,3}(?:[.,]\d{3})*[.,]\d{2}(?!\d)/g;
const AMOUNT_ONE = new RegExp(AMOUNT.source);

/** "250,000.00" or "0.00" as read becomes "250.000,00" / "0,00", like the letter prints them. */
function cleanAmount(text: string) {
  const value = parseRupiah(text);
  return value === null ? "" : formatRupiah(value);
}

/** A handwritten day OCR'd as "|", "l" or "I" is almost always a 1. */
function readDay(token: string) {
  if (/^[|lI!\]]$/.test(token)) return 1;
  const day = Number(token.replace(/\D/g, ""));
  return day >= 1 && day <= 31 ? day : null;
}

function isoDate(dayToken: string, month: string, year: string): string {
  const day = readDay(dayToken);
  const m = MONTHS.indexOf(month.toLowerCase()) + 1;
  if (!day || !m) return "";
  return `${year}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

const union = (...boxes: (Box | undefined)[]): Box | undefined => {
  const list = boxes.filter((b): b is Box => Boolean(b));
  if (!list.length) return undefined;
  return {
    x0: Math.min(...list.map((b) => b.x0)),
    y0: Math.min(...list.map((b) => b.y0)),
    x1: Math.max(...list.map((b) => b.x1)),
    y1: Math.max(...list.map((b) => b.y1)),
  };
};

export function emptyDraft(): Draft {
  const amounts = Object.fromEntries(TAX_ROWS.map((row) => [row.key, ["", ""]])) as Record<TaxKey, [string, string]>;
  return { nomor: "", tanggal: "", npwp: "", lhpuNomor: "", lhpuTanggal: "", amounts };
}

export function readSpktnp(lines: readonly OcrLine[]): Reading {
  const draft = emptyDraft();
  const find = (test: RegExp) => lines.findIndex((line) => test.test(line.text));

  // "Nomor : SPKTNP- 123 /BC/BC.09/2026" (the title line says "(SPKTNP)" without a dash)
  const nomorAt = find(/SPKTNP\s*-/i);
  const nomorLine = lines[nomorAt];
  const nomor = nomorLine && /SPKTNP\s*-?\s*(.*?)\s*(\/\s*BC\b.*)$/i.exec(nomorLine.text);
  if (nomor) draft.nomor = `SPKTNP-${nomor[1].replace(/\D/g, "")}${nomor[2].replace(/\s+/g, "")}`;

  // "Tanggal : 1 Desember 2026", the first Tanggal line under the number
  const tanggalLine = lines.slice(Math.max(nomorAt, 0)).find((line) => /^\W*Tanggal\b/i.test(line.text));
  const tanggal = tanggalLine && new RegExp(`Tanggal\\s*:?\\s*(\\S{0,3}?)\\s*${MONTH}\\s*(\\d{4})`, "i").exec(tanggalLine.text);
  if (tanggal) draft.tanggal = isoDate(tanggal[1], tanggal[2], tanggal[3]);

  const npwpLine = lines[find(/NPWP/i)];
  if (npwpLine) draft.npwp = npwpLine.text.replace(/^.*?NPWP/i, "").replace(/\D/g, "");

  // "... Laporan Hasil Penelitian Ulang Nomor 456 /LHPU/BC.093/2026 tanggal 1" + "Desember 2026, ..."
  const lhpuAt = find(/LHPU/i);
  const lhpuLine = lines[lhpuAt];
  const lhpuText = lhpuLine ? `${lhpuLine.text} ${lines[lhpuAt + 1]?.text ?? ""}` : "";
  const lhpu = /Nomor\s*(.*?)\s*(\/\s*LHPU\s*\/\s*\S+?)(?=\s|$)/i.exec(lhpuText);
  if (lhpu) draft.lhpuNomor = `${lhpu[1].replace(/\D/g, "")}${lhpu[2].replace(/\s+/g, "")}`;
  const lhpuDate = new RegExp(`LHPU\\S*\\s+tanggal\\s*(\\S{0,3}?)\\s*${MONTH}\\s*(\\d{4})`, "i").exec(lhpuText);
  if (lhpuDate) draft.lhpuTanggal = isoDate(lhpuDate[1], lhpuDate[2], lhpuDate[3]);

  // Table: the first line with an amount that names the row. Paragraphs mentioning "denda" have no amounts.
  const tableLines = lines.filter((line) => line.text.match(AMOUNT));
  const rows = TAX_ROWS.map((row) => {
    const line = tableLines.find((l) => row.match.test(l.text));
    const amounts = (line?.words ?? []).flatMap((word) => {
      const amount = AMOUNT_ONE.exec(word.text);
      return amount ? [{ text: cleanAmount(amount[0]), box: word.bbox }] : [];
    });
    return { key: row.key, line, amounts };
  });

  // Where the two columns sit, from the rows where both amounts were read. OCR sometimes skips a
  // cell, so each amount goes to the column it sits in, and a skipped cell becomes a gap to re-read.
  const pairs = rows.flatMap(({ amounts }) => (amounts.length === 2 ? [amounts] : []));
  const left = union(...pairs.map(([a]) => a.box));
  const right = union(...pairs.map(([, b]) => b.box));
  const split = left && right ? (left.x1 + right.x0) / 2 : undefined;
  const gaps: Gap[] = [];
  for (const { key, line, amounts } of rows) {
    const cells: [string, string] = ["", ""];
    amounts.forEach((amount, i) => {
      const column = split === undefined ? i : (amount.box.x0 + amount.box.x1) / 2 < split ? 0 : 1;
      if (column === 0 || column === 1) cells[column] ||= amount.text;
    });
    draft.amounts[key] = cells;
    if (!line || !left || !right || split === undefined) continue;
    const { y0, y1 } = line.bbox;
    // Room on the left for a longer number than any read so far (amounts are right-aligned).
    if (!cells[0]) gaps.push({ key, column: 0, box: { x0: 2 * left.x0 - left.x1, x1: split, y0, y1 } });
    if (!cells[1]) gaps.push({ key, column: 1, box: { x0: split, x1: right.x1 + 20, y0, y1 } });
  }

  // Crops for the review: from "Nomor" in the LHPU sentence to the end of that line.
  const lhpuFrom = lhpuLine?.words.findLast((word) => /^Nomor$/i.test(word.text));
  return {
    draft,
    handwritten: ["nomor", "tanggal", "lhpuNomor", "lhpuTanggal"],
    gaps,
    snippets: {
      header: union(nomorLine?.bbox, tanggalLine?.bbox),
      lhpu: lhpuLine && { ...lhpuLine.bbox, x0: lhpuFrom?.bbox.x0 ?? lhpuLine.bbox.x0 },
      table: union(...rows.map(({ line }) => line?.bbox)),
    },
  };
}

/** The draft with the amounts found when the gaps were re-read (texts[i] is gaps[i] read on its own). */
export function fillGaps(reading: Reading, texts: readonly string[]): Draft {
  const amounts = { ...reading.draft.amounts };
  reading.gaps.forEach((gap, i) => {
    const amount = texts[i]?.match(AMOUNT_ONE)?.[0];
    if (!amount) return;
    const pair: [string, string] = [...amounts[gap.key]];
    pair[gap.column] = cleanAmount(amount);
    amounts[gap.key] = pair;
  });
  return { ...reading.draft, amounts };
}

/* ── Checks and conversion ─────────────────────────────── */

export type Check = { ok: true } | { ok: false; message: string };

/** Rows 1–8 must add up to Jumlah Tagihan in both columns: catches most misread amounts. */
const COLUMNS = [[0, "Kekurangan"], [1, "Kelebihan"]] as const;

export const isEmptyAmount = (text: string) => parseRupiah(text) === null;

export function checkTotals(draft: Draft): Check {
  const empty = TAX_ROWS.flatMap((row) =>
    COLUMNS.filter(([column]) => isEmptyAmount(draft.amounts[row.key][column])).map(([, name]) => `${row.label} (${name})`),
  );
  if (empty.length) {
    return { ok: false, message: `Couldn’t read ${empty.join(", ")}. Type ${empty.length > 1 ? "them" : "it"} from the scan.` };
  }
  for (const [column, name] of COLUMNS) {
    const values = TAX_ROWS.map((row) => parseRupiah(draft.amounts[row.key][column]) ?? 0);
    const total = values.pop()!;
    const sum = values.reduce((a, b) => a + b, 0);
    if (Math.round(sum * 100) !== Math.round(total * 100)) {
      return { ok: false, message: `${name} rows add up to ${formatRupiah(sum)}, but Jumlah Tagihan says ${formatRupiah(total)}.` };
    }
  }
  return { ok: true };
}

export function toRecord(draft: Draft, file: string): Omit<SpktnpRecord, "id"> {
  const amount = (text: string) => parseRupiah(text) ?? 0;
  const amounts = Object.fromEntries(
    TAX_ROWS.map((row) => {
      const [kekurangan, kelebihan] = draft.amounts[row.key];
      return [row.key, [amount(kekurangan), amount(kelebihan)] as const];
    }),
  ) as Amounts;
  return {
    file,
    nomor: draft.nomor.trim(),
    tanggal: draft.tanggal,
    npwp: draft.npwp.replace(/\D/g, ""),
    lhpuNomor: draft.lhpuNomor.trim(),
    lhpuTanggal: draft.lhpuTanggal,
    amounts,
  };
}

/* ── Spreadsheet export ────────────────────────────────── */

const HEADER = [
  "Nomor SPKTNP",
  "Tanggal SPKTNP",
  "NPWP",
  "Nomor LHPU",
  "Tanggal LHPU",
  ...TAX_ROWS.flatMap((row) => [`${row.label} (Kekurangan)`, `${row.label} (Kelebihan)`]),
  "File",
];

/** Plain numbers for spreadsheets: 1234567 or 1234567.5 (no thousands separators). */
const plain = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

function cells(record: SpktnpRecord) {
  return [
    record.nomor,
    record.tanggal,
    // As a formula, so Excel and Sheets keep the leading zeros of a 16-digit NPWP.
    record.npwp ? `="${record.npwp}"` : "",
    record.lhpuNomor,
    record.lhpuTanggal,
    ...TAX_ROWS.flatMap((row) => record.amounts[row.key].map(plain)),
    record.file,
  ];
}

/** Tab-separated, ready to paste into Excel or Google Sheets. */
export function toTsv(records: readonly SpktnpRecord[], header = true) {
  const rows = [...(header ? [HEADER] : []), ...records.map(cells)];
  return rows.map((row) => row.map((cell) => cell.replace(/[\t\n]/g, " ")).join("\t")).join("\n");
}

export function toCsv(records: readonly SpktnpRecord[]) {
  const quote = (cell: string) => (/[",\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell);
  return [HEADER, ...records.map(cells)].map((row) => row.map(quote).join(",")).join("\r\n");
}
