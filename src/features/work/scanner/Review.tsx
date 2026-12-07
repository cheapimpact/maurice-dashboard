"use client";
/* eslint-disable @next/next/no-img-element -- the crops are data URLs made on this device; next/image has nothing to optimize */

import { useState } from "react";
import { Button, Card, CardHeader, Icon, TextField } from "@/components/ui";
import { CopyButton } from "@/components/widgets";
import { cx } from "@/lib/cx";
import type { Crop } from "./ocr";
import { checkTotals, cleanAmount, isEmptyAmount, TAX_ROWS, type Draft, type DraftField, type Reading, type TaxKey } from "./spktnp";
import s from "./Scanner.module.css";

/** Crops of the scan to compare the guesses with. */
export type Snippets = { header?: Crop; lhpu?: Crop; table?: Crop };

/** At 3/4 of its pixel size (about 1.5x print size) handwriting is easy to check, and it stays sharp on high-DPI screens. */
const Snippet = ({ crop, alt }: { crop?: Crop; alt: string }) =>
  crop && <img className={s.snippet} src={crop.src} width={Math.round(crop.width * 0.75)} height={Math.round(crop.height * 0.75)} alt={alt} />;

type ReviewProps = {
  file: string;
  reading: Reading;
  snippets: Snippets;
  onSave: (draft: Draft) => void;
  onDiscard: () => void;
};

/** One read letter, every value editable; handwritten ones are flagged next to their crop of the scan. */
export function Review({ file, reading, snippets, onSave, onDiscard }: ReviewProps) {
  const [draft, setDraft] = useState(reading.draft);
  const check = checkTotals(draft);

  const field = (name: DraftField, label: string, type = "text") => {
    const value = draft[name];
    // "/LHPU/…" or "SPKTNP-/…": the handwritten number wasn't read at all.
    const missing = !value || /^\/|-\//.test(value);
    const hint = reading.handwritten.includes(name)
      ? missing
        ? "Handwritten, couldn’t read it: type it from the scan"
        : "Handwritten: check it against the scan"
      : undefined;
    return (
      <TextField
        label={label}
        type={type}
        value={value}
        className={cx(hint && s.handwritten, missing && s.missing)}
        supportingText={hint}
        onChange={(e) => setDraft((d) => ({ ...d, [name]: e.target.value }))}
      />
    );
  };

  const setAmount = (key: TaxKey, column: 0 | 1, value: string) =>
    setDraft((d) => {
      const pair: [string, string] = [...d.amounts[key]];
      pair[column] = value;
      return { ...d, amounts: { ...d.amounts, [key]: pair } };
    });

  return (
    <Card>
      <CardHeader title="Check and save" subtitle={file} />
      <div className={s.review}>
        <Snippet crop={snippets.header} alt="Letter number and date, as scanned" />
        <div className={s.pair}>
          {field("nomor", "Nomor")}
          {field("tanggal", "Tanggal", "date")}
        </div>
        {field("npwp", "NPWP")}

        <Snippet crop={snippets.lhpu} alt="LHPU number and date, as scanned" />
        <div className={s.pair}>
          {field("lhpuNomor", "Nomor LHPU")}
          {field("lhpuTanggal", "Tanggal LHPU", "date")}
        </div>

        <Snippet crop={snippets.table} alt="The table, as scanned" />
        <table className={s.table}>
          <thead className="text-footnote">
            <tr>
              <th scope="col">Uraian</th>
              <th scope="col">Kekurangan (Rp)</th>
              <th scope="col">Kelebihan (Rp)</th>
            </tr>
          </thead>
          <tbody>
            {TAX_ROWS.map((row) => (
              <tr key={row.key} className={cx(row.key === "total" && s.totalRow)}>
                <th scope="row" className="text-subheadline">
                  {row.label.replaceAll("/", "/\u200B")}
                </th>
                {([0, 1] as const).map((column) => {
                  const value = draft.amounts[row.key][column];
                  const name = `${row.label}, ${column === 0 ? "kekurangan" : "kelebihan"}`;
                  return (
                    <td key={column}>
                      <div className={s.amountCell}>
                        <input
                          className={cx("text-subheadline", "tabular", s.amount, isEmptyAmount(value) && s.amountEmpty)}
                          inputMode="numeric"
                          aria-label={name}
                          value={value}
                          onChange={(e) => setAmount(row.key, column, e.target.value)}
                          // Typed or pasted "1.234.567,00" becomes 1234567 once you leave the cell.
                          onBlur={(e) => setAmount(row.key, column, cleanAmount(e.target.value))}
                        />
                        <CopyButton className={s.copy} text={cleanAmount(value)} label={`Copy ${name}`} disabled={isEmptyAmount(value)} />
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>

        <p className={cx("text-footnote", s.check, !check.ok && s.checkFailed)} role="status">
          <Icon name={check.ok ? "check" : "warning"} size={16} />
          {check.ok ? "Rows 1–8 add up to Jumlah Tagihan." : check.message}
        </p>

        <div className={s.actions}>
          <Button variant="text" onClick={onDiscard}>
            Discard
          </Button>
          <Button icon="check" onClick={() => onSave(draft)}>
            Save to list
          </Button>
        </div>
      </div>
    </Card>
  );
}
