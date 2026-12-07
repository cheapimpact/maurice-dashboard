"use client";

import { useRef, useState, type DragEvent } from "react";
import { Button, Card, CardHeader, Icon, IconButton, List, ListItem } from "@/components/ui";
import { CopyButton, EmptyState } from "@/components/widgets";
import w from "@/components/widgets/widgets.module.css";
import { useCollection } from "@/hooks/usePersistentState";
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
            <p className={cx("text-subheadline", s.muted)}>PDF, scan or photo. It’s read on this device; nothing is uploaded.</p>
            <Button icon="upload_file" onClick={() => input.current?.click()}>
              Choose file
            </Button>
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
