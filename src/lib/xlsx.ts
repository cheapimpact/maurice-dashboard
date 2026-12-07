/**
 * Reads the first sheet of an .xlsx file as rows of cell text, in the browser, with no library:
 * an .xlsx is a zip of XML files, and DecompressionStream unzips it. Enough for lists (a NIP or ID
 * column); styles are ignored and formulas give their last calculated value.
 */
export async function readXlsx(file: Blob): Promise<string[][]> {
  const read = await unzip(file);
  const xml = async (path: string) => {
    const text = await read(path);
    return text === null ? null : new DOMParser().parseFromString(text, "application/xml");
  };
  // Elements by local name, whatever namespace prefix the writer used.
  const all = (node: Document | Element, name: string) => [...node.getElementsByTagNameNS("*", name)];
  const textOf = (node: Element) => all(node, "t").map((t) => t.textContent ?? "").join("");

  const shared = await xml("xl/sharedStrings.xml");
  const strings = shared ? all(shared, "si").map(textOf) : [];

  const sheet = (await xml(await firstSheetPath(xml, all))) ?? (await xml("xl/worksheets/sheet1.xml"));
  if (!sheet) throw new Error("No sheet found in this file.");

  return all(sheet, "row").map((row) => {
    const cells: string[] = [];
    for (const cell of all(row, "c")) {
      const column = columnIndex(cell.getAttribute("r")) ?? cells.length;
      const type = cell.getAttribute("t");
      const value = all(cell, "v")[0]?.textContent ?? "";
      cells[column] = type === "s" ? (strings[Number(value)] ?? "") : type === "inlineStr" ? textOf(cell) : value;
    }
    return Array.from(cells, (cell) => (cell ?? "").trim());
  });
}

/** "B12" → 1 (column B). Null when the cell has no reference. */
function columnIndex(ref: string | null) {
  const letters = ref?.match(/^[A-Z]+/)?.[0];
  if (!letters) return null;
  return [...letters].reduce((n, letter) => n * 26 + letter.charCodeAt(0) - 64, 0) - 1;
}

/** The workbook's first sheet, by way of workbook.xml and its relationships. */
async function firstSheetPath(
  xml: (path: string) => Promise<Document | null>,
  all: (node: Document | Element, name: string) => Element[],
) {
  const fallback = "xl/worksheets/sheet1.xml";
  const [workbook, rels] = await Promise.all([xml("xl/workbook.xml"), xml("xl/_rels/workbook.xml.rels")]);
  const sheet = workbook && all(workbook, "sheet")[0];
  const id = sheet && [...sheet.attributes].find((a) => a.localName === "id")?.value;
  const target = rels && id ? all(rels, "Relationship").find((r) => r.getAttribute("Id") === id)?.getAttribute("Target") : null;
  if (!target) return fallback;
  return target.startsWith("/") ? target.slice(1) : `xl/${target}`;
}

/** Minimal zip reader: finds each file through the central directory and inflates it on request. */
async function unzip(file: Blob) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const view = new DataView(bytes.buffer);
  const utf8 = new TextDecoder();

  // End of central directory: 22 bytes plus a comment of up to 64 KB, at the very end.
  let end = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 22 - 0xffff); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      end = i;
      break;
    }
  }
  if (end < 0) throw new Error("This isn’t an .xlsx file.");

  const files = new Map<string, { method: number; size: number; local: number }>();
  let at = view.getUint32(end + 16, true);
  for (let n = view.getUint16(end + 10, true); n > 0 && view.getUint32(at, true) === 0x02014b50; n--) {
    const nameLength = view.getUint16(at + 28, true);
    const name = utf8.decode(bytes.subarray(at + 46, at + 46 + nameLength));
    files.set(name, { method: view.getUint16(at + 10, true), size: view.getUint32(at + 20, true), local: view.getUint32(at + 42, true) });
    at += 46 + nameLength + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
  }

  return async (name: string): Promise<string | null> => {
    const entry = files.get(name);
    if (!entry) return null;
    const start = entry.local + 30 + view.getUint16(entry.local + 26, true) + view.getUint16(entry.local + 28, true);
    const data = bytes.slice(start, start + entry.size);
    if (entry.method === 0) return utf8.decode(data);
    const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return new Response(stream).text();
  };
}
