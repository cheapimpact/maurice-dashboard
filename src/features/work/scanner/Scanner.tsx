"use client";

import { useEffect, useEffectEvent, useRef, useState, type DragEvent } from "react";
import { Button, Card, CardHeader, Icon, IconButton, List, ListItem } from "@/components/ui";
import { CopyButton, EmptyState } from "@/components/widgets";
import w from "@/components/widgets/widgets.module.css";
import { useCollection } from "@/hooks/usePersistentState";
import { useShortcutLabel } from "@/hooks/useShortcutLabel";
import { cx } from "@/lib/cx";
import { formatDate, toISODate } from "@/lib/date";
import { downloadFile } from "@/lib/download";
import { formatRupiah } from "@/lib/number";
import { showToast } from "@/lib/toast";
import { SPKTNP_KEY, SPKTNP_SEED } from "../data";
import { crop, readDocument, readLines, type Progress } from "./ocr";
import { fillGaps, readSpktnp, toCsv, toRecord, toTsv, type Draft, type Reading, type SpktnpRecord } from "./spktnp";
import { Review, type Snippets } from "./Review";
import s from "./Scanner.module.css";

type State =
  | { phase: "idle" }
  | { phase: "reading"; file: string; progress: Progress | null }
  | { phase: "review"; file: string; reading: Reading; snippets: Snippets };

const ACCEPT = "application/pdf,image/*";
const readable = (type: string) => type.startsWith("image/") || type === "application/pdf";

/** Screenshots come off the clipboard as "image.png": name them by when they were pasted instead. */
function pastedName(type: string) {
  const now = new Date();
  const time = [now.getHours(), now.getMinutes(), now.getSeconds()].map((n) => String(n).padStart(2, "0")).join(".");
  return `Pasted ${toISODate(now)} ${time}.${type.split("/")[1] ?? "png"}`;
}

/** The first image or PDF in a paste: a screenshot, a copied image, or a file copied in Finder/Explorer. */
function fromPaste(files: readonly File[]) {
  const file = files.find((f) => readable(f.type));
  if (!file) return undefined;
  return /^image\.\w+$/.test(file.name) || !file.name ? new File([file], pastedName(file.type), { type: file.type }) : file;
}

/** The Paste button: the async clipboard only holds images (not copied files), and the browser may ask first. */
async function readClipboard(): Promise<File | undefined> {
  for (const item of await navigator.clipboard.read()) {
    const type = item.types.find(readable);
    if (type) return new File([await item.getType(type)], pastedName(type), { type });
  }
  return undefined;
}

/** Pastes meant for a text field (the command bar, an amount) are left alone. */
const isTyping = (target: EventTarget | null) =>
  target instanceof Element && Boolean(target.closest("input, textarea, select, [contenteditable=''], [contenteditable='true']"));

/** Work › Scanner: drop an SPKTNP (PDF or photo/scan), check the values, keep a table of them. */
export function Scanner() {
  const { items, add, update, remove } = useCollection<SpktnpRecord>(SPKTNP_KEY, SPKTNP_SEED);
  const [state, setState] = useState<State>({ phase: "idle" });

  async function read(file: File | undefined) {
    if (!file) return;
    setState({ phase: "reading", file: file.name, progress: null });
    try {
      const { canvas, lines } = await readDocument(file, (progress) =>
        setState((current) => (current.phase === "reading" ? { ...current, progress } : current)),
      );
      const first = readSpktnp(lines);
      const reading = { ...first, draft: fillGaps(first, await readLines(canvas, first.gaps.map((gap) => gap.box))) };
      const { header, lhpu, table } = reading.snippets;
      const snippets = { header: crop(canvas, header), lhpu: crop(canvas, lhpu), table: crop(canvas, table) };
      setState({ phase: "review", file: file.name, reading, snippets });
    } catch {
      setState({ phase: "idle" });
      showToast({ message: "Couldn’t read that file. Try a PDF or a clear photo." });
    }
  }

  function save(file: string, draft: Draft) {
    const record = toRecord(draft, file);
    const existing = record.nomor ? items.find((item) => item.nomor === record.nomor) : undefined;
    if (existing) update(existing.id, record);
    else add(record);
    showToast({ message: `${existing ? "Updated" : "Saved"} ${record.nomor || "letter"}` });
    setState({ phase: "idle" });
  }

  return (
    <div className={w.stack}>
      {state.phase === "review" ? (
        <Review
          key={state.file}
          file={state.file}
          reading={state.reading}
          snippets={state.snippets}
          onSave={(draft) => save(state.file, draft)}
          onDiscard={() => setState({ phase: "idle" })}
        />
      ) : (
        <Upload reading={state.phase === "reading" ? state : null} onFile={read} />
      )}
      <Saved records={items} onDelete={(record) => remove(record.id, record.nomor)} />
    </div>
  );
}

function Upload({ reading, onFile }: { reading: { file: string; progress: Progress | null } | null; onFile: (file?: File) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const pasteKey = useShortcutLabel("V");

  // Ctrl/⌘ V anywhere on the page reads what's on the clipboard.
  const onPaste = useEffectEvent((event: ClipboardEvent) => {
    if (reading || event.defaultPrevented || isTyping(event.target)) return;
    event.preventDefault();
    const file = fromPaste([...(event.clipboardData?.files ?? [])]);
    if (file) onFile(file);
    else showToast({ message: "No image or PDF on the clipboard. Copy a screenshot, photo or file of the letter first." });
  });
  useEffect(() => {
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, []);

  async function pasteButton() {
    if (!navigator.clipboard?.read) {
      showToast({ message: `This browser can’t read the clipboard from a button. Press ${pasteKey} instead.` });
      return;
    }
    try {
      const file = await readClipboard();
      if (file) onFile(file);
      else showToast({ message: `No image on the clipboard. Copy a screenshot or photo first, or press ${pasteKey} for a copied file.` });
    } catch {
      showToast({ message: `Couldn’t open the clipboard. Press ${pasteKey} instead.` });
    }
  }

  function drop(event: DragEvent) {
    event.preventDefault();
    setOver(false);
    if (!reading) onFile(event.dataTransfer.files[0]);
  }

  const progress = reading?.progress;
  const status = !progress || progress.stage === "loading" ? "Getting the reader ready (first time takes a moment)…" : "Reading the letter…";

  return (
    <Card>
      <div
        className={cx(s.drop, over && s.over)}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={drop}
      >
        {reading ? (
          <div className={s.reading} role="status">
            <p className="text-headline">{reading.file}</p>
            <p className={cx("text-subheadline", s.muted)}>{status}</p>
            <progress className={s.progress} max={1} value={progress?.stage === "reading" ? progress.value : undefined} />
          </div>
        ) : (
          <>
            <Icon name="document_scanner" size={36} className={s.dropIcon} />
            <p className="text-headline">Drop an SPKTNP here</p>
            <p className={cx("text-subheadline", s.muted)}>
              PDF, scan or photo, or paste a screenshot with {pasteKey}. It’s read on this device; nothing is uploaded.
            </p>
            <div className={s.dropActions}>
              <Button icon="upload_file" onClick={() => input.current?.click()}>
                Choose file
              </Button>
              <Button variant="tonal" icon="content_paste" onClick={pasteButton}>
                Paste
              </Button>
            </div>
            <input
              ref={input}
              type="file"
              accept={ACCEPT}
              hidden
              onChange={(e) => {
                onFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </>
        )}
      </div>
    </Card>
  );
}

function Saved({ records, onDelete }: { records: readonly SpktnpRecord[]; onDelete: (record: SpktnpRecord) => void }) {
  async function copyAll() {
    await navigator.clipboard.writeText(toTsv(records));
    showToast({ message: "Table copied. Paste it into Excel or Google Sheets." });
  }

  return (
    <Card>
      <CardHeader
        title="Saved letters"
        subtitle={records.length ? `${records.length} on this device` : undefined}
        action={
          records.length > 0 && (
            <div className={s.headerActions}>
              <IconButton icon="content_copy" label="Copy table for Excel or Sheets" onClick={copyAll} />
              <IconButton
                icon="download"
                label="Download CSV"
                onClick={() => downloadFile(`spktnp-${toISODate(new Date())}.csv`, `\uFEFF${toCsv(records)}`, "text/csv")}
              />
            </div>
          )
        }
      />
      {records.length === 0 ? (
        <EmptyState text="Scan your first SPKTNP and I’ll keep its numbers here." />
      ) : (
        <List>
          {records.map((record) => (
            <ListItem
              key={record.id}
              leading={<Icon name="description" size={20} />}
              tint="indigo"
              headline={record.nomor || "No number"}
              supporting={[
                record.tanggal && formatDate(record.tanggal),
                record.lhpuNomor && `LHPU ${record.lhpuNomor}`,
                `Rp ${formatRupiah(record.amounts.total[0])}`,
              ]
                .filter(Boolean)
                .join(" · ")}
              trailing={
                <>
                  <CopyButton text={toTsv([record], false)} label="Copy row" />
                  <IconButton icon="delete" label={`Delete ${record.nomor}`} onClick={() => onDelete(record)} />
                </>
              }
            />
          ))}
        </List>
      )}
    </Card>
  );
}
