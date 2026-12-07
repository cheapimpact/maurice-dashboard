"use client";

import { useRef, useState } from "react";
import { Button, Card, CardHeader, IconButton, Segmented, TextArea, TextField } from "@/components/ui";
import { EmptyState } from "@/components/widgets";
import w from "@/components/widgets/widgets.module.css";
import { usePersistentState } from "@/hooks/usePersistentState";
import { cx } from "@/lib/cx";
import { toISODate } from "@/lib/date";
import { downloadFile } from "@/lib/download";
import { showToast } from "@/lib/toast";
import { createGroup, lookupPegawai, type GroupResult, type Pegawai } from "./actions";
import { invalid, listFromFile, listFromText, LOOKUP_BATCH, pegawaiCsv, pegawaiTsv, TOOLS, unique, type Tool } from "./list";
import s from "./Satu.module.css";

/** Role ID and Unit ID are kept (they rarely change); the token and the results are not. */
const IDS_KEY = "work.satu";
const IDS_SEED = { roleId: "5", unitId: "17250" };

const TOOL_OPTIONS = [
  { value: "nip", label: "Info by NIP" },
  { value: "personal", label: "Group Personal" },
  { value: "kantor", label: "Group Kantor" },
] as const satisfies readonly { value: Tool; label: string }[];

const EMPTY_LISTS: Record<Tool, string> = { nip: "", personal: "", kantor: "" };

/** Work › SATU: satu.py in the browser. Look up employees by NIP, create Nadine groups. */
export function Satu() {
  const [token, setToken] = useState("");
  const [ids, setIds] = usePersistentState(IDS_KEY, IDS_SEED);
  const [tool, setTool] = useState<Tool>("nip");
  const [lists, setLists] = useState(EMPTY_LISTS);
  const setList = (which: Tool) => (text: string) => setLists((l) => ({ ...l, [which]: text }));

  function groupFromLookup(idPegawai: string[]) {
    setLists((l) => ({ ...l, personal: idPegawai.join("\n") }));
    setTool("personal");
    showToast({ message: `${idPegawai.length} ID Pegawai ready for a personal group. Name it and send.` });
  }

  return (
    <div className={w.stack}>
      <Card>
        <CardHeader title="SATU session" subtitle="Used for every tool below. The token stays only while this page is open." />
        <div className={s.form}>
          <TextArea
            label="Bearer token"
            value={token}
            rows={3}
            spellCheck={false}
            autoComplete="off"
            className={s.token}
            placeholder="Bearer eyJ…"
            supportingText="From satu.kemenkeu.go.id: DevTools › Network › any service.kemenkeu.go.id request › Authorization."
            onChange={(e) => setToken(e.target.value)}
          />
          <div className={s.pair}>
            <TextField label="Role ID" inputMode="numeric" value={ids.roleId} onChange={(e) => setIds({ ...ids, roleId: e.target.value.trim() })} />
            <TextField label="Unit ID" inputMode="numeric" value={ids.unitId} onChange={(e) => setIds({ ...ids, unitId: e.target.value.trim() })} />
          </div>
        </div>
      </Card>

      <Segmented label="Tool" options={TOOL_OPTIONS} value={tool} onChange={setTool} />

      {/* All three stay mounted, so a lookup keeps running and its results stay while you switch. */}
      <div hidden={tool !== "nip"}>
        <Lookup token={token} text={lists.nip} onText={setList("nip")} onGroup={groupFromLookup} />
      </div>
      <div hidden={tool !== "personal"}>
        <Group kind="personal" token={token} ids={ids} text={lists.personal} onText={setList("personal")} />
      </div>
      <div hidden={tool !== "kantor"}>
        <Group kind="kantor" token={token} ids={ids} text={lists.kantor} onText={setList("kantor")} />
      </div>
    </div>
  );
}

/* ── The list to work on: pasted, or read from Excel/CSV ── */

function ListInput({ tool, text, onText, disabled }: { tool: Tool; text: string; onText: (text: string) => void; disabled?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const { column, noun } = TOOLS[tool];
  const values = listFromText(text, tool);
  // Groups send each ID once; a lookup keeps every row so results line up with the input.
  const repeats = tool === "nip" ? 0 : values.length - unique(values).length;
  const count = values.length - repeats;

  async function choose(file: File | undefined) {
    if (!file) return;
    try {
      const values = await listFromFile(file, tool);
      if (!values.length) {
        showToast({ message: `No ${noun} found in ${file.name}. The column should be headed “${column}”.` });
        return;
      }
      onText(values.join("\n"));
      showToast({ message: `${values.length} ${noun} from ${file.name}` });
    } catch {
      showToast({ message: `Couldn’t read ${file.name}. Use an .xlsx or .csv file.` });
    }
  }

  return (
    <div className={s.list}>
      <TextArea
        label={`${noun} list`}
        value={text}
        rows={6}
        spellCheck={false}
        disabled={disabled}
        className={s.mono}
        placeholder={`Paste the “${column}” column from Excel, one per line`}
        supportingText={
          count
            ? `${count} ${noun}${repeats ? ` (${repeats} repeat${repeats > 1 ? "s" : ""} left out)` : ""}`
            : `Or choose an Excel/CSV file with a “${column}” column.`
        }
        onChange={(e) => onText(e.target.value)}
      />
      <div className={s.listActions}>
        <Button variant="tonal" icon="upload_file" disabled={disabled} onClick={() => input.current?.click()}>
          Choose Excel or CSV
        </Button>
        {text && (
          <Button variant="text" disabled={disabled} onClick={() => onText("")}>
            Clear
          </Button>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept=".xlsx,.csv,.txt,text/csv,text/plain,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        hidden
        onChange={(e) => {
          void choose(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}

/* ── Tool 1: Get info by NIP ─────────────────────────── */

type LookupProps = { token: string; text: string; onText: (text: string) => void; onGroup: (idPegawai: string[]) => void };

function Lookup({ token, text, onText, onGroup }: LookupProps) {
  const [rows, setRows] = useState<Pegawai[]>([]);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const stop = useRef(false);
  const running = progress !== null;

  async function run() {
    const nips = listFromText(text, "nip");
    if (!token.trim()) return showToast({ message: "Paste a Bearer token first." });
    if (!nips.length) return showToast({ message: "Paste NIPs or choose an Excel file first." });

    stop.current = false;
    setRows([]);
    setProgress({ done: 0, total: nips.length });
    try {
      for (let i = 0; i < nips.length && !stop.current; i += LOOKUP_BATCH) {
        const result = await lookupPegawai(nips.slice(i, i + LOOKUP_BATCH), token);
        if (!result.ok) {
          showToast({ message: result.error });
          break;
        }
        setRows((r) => [...r, ...result.rows]);
        setProgress({ done: Math.min(i + LOOKUP_BATCH, nips.length), total: nips.length });
        if (result.expired) {
          showToast({ message: "Token expired. Paste a fresh one from SATU and run again." });
          break;
        }
      }
    } catch {
      showToast({ message: "Couldn’t reach Maurice’s server. Is it still running?" });
    } finally {
      setProgress(null);
    }
  }

  const found = rows.filter((row) => !row.note).length;
  const groupIds = unique(rows.map((row) => row.idPegawai).filter((id) => /^\d+$/.test(id)));

  async function copy() {
    await navigator.clipboard.writeText(pegawaiTsv(rows));
    showToast({ message: "Table copied. Paste it into Excel or Google Sheets." });
  }

  return (
    <div className={w.stack}>
      <Card>
        <CardHeader title="Get info by NIP" subtitle="Nama, pangkat, eselon, kode organisasi and satker, from HRIS." />
        <div className={s.form}>
          <ListInput tool="nip" text={text} onText={onText} disabled={running} />
          {progress && (
            <div className={s.running} role="status">
              <progress className={s.progress} max={progress.total} value={progress.done} />
              <span className={cx("text-footnote", "tabular", s.muted)}>
                {progress.done} of {progress.total}
              </span>
            </div>
          )}
          <div className={s.actions}>
            {running ? (
              <Button variant="tonal" icon="close" onClick={() => (stop.current = true)}>
                Stop after this batch
              </Button>
            ) : (
              <Button icon="person_search" onClick={run}>
                Look up
              </Button>
            )}
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Results"
          subtitle={rows.length ? `${found} found · ${rows.length - found} with a note` : undefined}
          action={
            rows.length > 0 && (
              <div className={s.headerActions}>
                <IconButton icon="content_copy" label="Copy table for Excel or Sheets" onClick={copy} />
                <IconButton
                  icon="download"
                  label="Download CSV"
                  onClick={() => downloadFile(`satu-pegawai-${toISODate(new Date())}.csv`, `﻿${pegawaiCsv(rows)}`, "text/csv")}
                />
                <IconButton
                  icon="group_add"
                  label="Make a personal group from these"
                  disabled={!groupIds.length || running}
                  onClick={() => onGroup(groupIds)}
                />
              </div>
            )
          }
        />
        {rows.length === 0 ? (
          <EmptyState text="Look up a list of NIPs and I’ll put what HRIS says here. Nothing is saved." />
        ) : (
          <div className={s.tableWrap}>
            <table className={cx("text-subheadline", s.table)}>
              <thead className="text-footnote">
                <tr>
                  <th scope="col">NIP</th>
                  <th scope="col">Nama</th>
                  <th scope="col">Pangkat</th>
                  <th scope="col">Unit</th>
                  <th scope="col">ID Pegawai</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={`${row.query}-${i}`} className={cx(row.note && s.noted)}>
                    <td className="tabular">{row.nip}</td>
                    <td>{row.nama || row.note}</td>
                    <td>{row.pangkat}</td>
                    <td>{row.nama ? [row.esl4, row.esl3].filter(Boolean)[0] ?? row.note : ""}</td>
                    <td className="tabular">{row.idPegawai}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

/* ── Tools 2 and 3: post a group ─────────────────────── */

type GroupProps = {
  kind: "personal" | "kantor";
  token: string;
  ids: { roleId: string; unitId: string };
  text: string;
  onText: (text: string) => void;
};

function Group({ kind, token, ids, text, onText }: GroupProps) {
  const [name, setName] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<GroupResult | null>(null);
  const { noun } = TOOLS[kind];
  const values = unique(listFromText(text, kind));
  const bad = invalid(values, kind);

  async function send() {
    if (!token.trim()) return showToast({ message: "Paste a Bearer token first." });
    if (!name.trim()) return showToast({ message: "Give the group a name." });
    if (!values.length) return showToast({ message: `Paste ${noun} or choose an Excel file first.` });
    setSending(true);
    setResult(null);
    try {
      const answer = await createGroup({ kind, token, roleId: ids.roleId, unitId: ids.unitId, name, ids: values });
      setResult(answer);
      showToast({ message: answer.ok ? `Group “${name.trim()}” created with ${values.length} ${noun}.` : answer.error });
    } catch {
      showToast({ message: "Couldn’t reach Maurice’s server. Is it still running?" });
    } finally {
      setSending(false);
    }
  }

  return (
    <Card>
      <CardHeader
        title={kind === "personal" ? "Post group personal" : "Post group kantor"}
        subtitle={kind === "personal" ? "A Nadine recipient group of people, by ID Pegawai." : "A Nadine recipient group of offices, by IDORG."}
      />
      <div className={s.form}>
        <TextField label="Nama grup" value={name} disabled={sending} onChange={(e) => setName(e.target.value)} />
        <ListInput tool={kind} text={text} onText={onText} disabled={sending} />
        {bad.length > 0 && (
          <p className={cx("text-footnote", s.error)} role="alert">
            Not a number: {bad.slice(0, 5).join(", ")}
            {bad.length > 5 ? ` and ${bad.length - 5} more` : ""}. ID Pegawai is digits only.
          </p>
        )}
        <div className={s.actions}>
          <Button icon="group_add" disabled={sending || bad.length > 0} onClick={send}>
            {sending ? "Sending…" : values.length ? `Create group with ${values.length} ${noun}` : "Create group"}
          </Button>
        </div>
        {result && (
          <div className={cx(s.result, !result.ok && s.resultFailed)} role="status">
            <p className="text-subheadline-em">{result.ok ? "Created." : result.error}</p>
            {result.response && <pre className={cx("text-footnote", s.response)}>{result.response}</pre>}
          </div>
        )}
      </div>
    </Card>
  );
}
