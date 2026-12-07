import { readXlsx } from "@/lib/xlsx";
import type { Pegawai } from "./actions";

/** NIPs sent to the server per call; the server looks them up in parallel, like satu.py's 10 workers. */
export const LOOKUP_BATCH = 10;

/** The three tools and the Excel column each one reads, as in satu.py. */
export const TOOLS = {
  nip: { column: "NIP", noun: "NIP" },
  personal: { column: "ID Pegawai", noun: "ID Pegawai" },
  kantor: { column: "IDORG", noun: "IDORG" },
} as const;
export type Tool = keyof typeof TOOLS;

/** Rows of cells from pasted text or a CSV: tab-separated (copied from Excel), else ; or , separated. */
function textRows(text: string): string[][] {
  const lines = text.split(/\r?\n/).filter((line) => line.trim());
  const separator = text.includes("\t") ? "\t" : text.includes(";") ? ";" : ",";
  return lines.map((line) => line.split(separator).map((cell) => cell.trim().replace(/^"(.*)"$/, "$1").trim()));
}

/**
 * The values of one column. A header row naming the column picks it (any position);
 * without one, the first column is used and a first row that isn't a value is skipped.
 */
export function pickColumn(rows: readonly string[][], tool: Tool): string[] {
  const header = TOOLS[tool].column.toLowerCase();
  const at = rows[0]?.findIndex((cell) => cell.trim().toLowerCase() === header) ?? -1;
  const body = at >= 0 ? rows.slice(1) : rows;
  const values = body.map((row) => clean(row[Math.max(at, 0)] ?? "", tool)).filter(Boolean);
  // A header we didn't recognise ("nip baru", "No"): drop it if it isn't shaped like a value.
  if (at < 0 && values.length && !looksLikeValue(values[0], tool)) values.shift();
  return values;
}

/** NIPs are digits only ("19900101 201501 1 001" → 199001012015011001); IDs keep their text. */
function clean(cell: string, tool: Tool) {
  const text = cell.trim();
  return tool === "nip" ? text.replace(/[\s.-]/g, "") : text;
}

const looksLikeValue = (value: string, tool: Tool) => (tool === "kantor" ? /\d/.test(value) : /^\d+$/.test(value));

/** Reads pasted text into the tool's list. */
export const listFromText = (text: string, tool: Tool) => pickColumn(textRows(text), tool);

/** Reads an .xlsx (first sheet) or .csv/.txt file into the tool's list. */
export async function listFromFile(file: File, tool: Tool): Promise<string[]> {
  const rows = /\.xlsx$/i.test(file.name) ? await readXlsx(file) : textRows(await file.text());
  return pickColumn(rows, tool);
}

/** Without repeats, keeping the first of each (for groups: sending an ID twice helps nobody). */
export const unique = (values: readonly string[]) => [...new Set(values)];

/** Values that can't be sent: ID Pegawai must be a number. */
export const invalid = (values: readonly string[], tool: Tool) => (tool === "personal" ? values.filter((v) => !/^\d+$/.test(v)) : []);

/* ── Lookup results for Excel ────────────────────────── */

/** satu.py's output columns, plus why a row came back empty. */
export const PEGAWAI_COLUMNS = [
  ["idPegawai", "ID Pegawai"],
  ["nama", "Nama"],
  ["nip", "NIP"],
  ["pangkat", "Pangkat"],
  ["golongan", "Golongan"],
  ["esl1", "Es. 1"],
  ["esl2", "Es. 2"],
  ["esl3", "Es. 3"],
  ["esl4", "Es. 4"],
  ["kodeOrganisasi", "Kode Organisasi"],
  ["kodeIndukOrganisasi", "Kode Induk Organisasi"],
  ["kodeSatker", "Kode Satker"],
  ["note", "Keterangan"],
] as const satisfies readonly (readonly [keyof Pegawai, string])[];

/** Long digit strings as a formula, so Excel and Sheets keep all 18 digits of a NIP. */
const keepDigits = (value: string) => (/^\d{12,}$/.test(value) ? `="${value}"` : value);

function cells(rows: readonly Pegawai[]) {
  return rows.map((row) => PEGAWAI_COLUMNS.map(([key]) => keepDigits(row[key]).replace(/[\t\r\n]/g, " ")));
}

/** Tab-separated, ready to paste into Excel or Google Sheets. */
export function pegawaiTsv(rows: readonly Pegawai[]) {
  return [PEGAWAI_COLUMNS.map(([, label]) => label), ...cells(rows)].map((row) => row.join("\t")).join("\n");
}

export function pegawaiCsv(rows: readonly Pegawai[]) {
  const quote = (cell: string) => (/[",\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell);
  return [PEGAWAI_COLUMNS.map(([, label]) => label), ...cells(rows)].map((row) => row.map(quote).join(",")).join("\r\n");
}
