"use client";

import { Checklist, EntryLog, type Field } from "@/components/widgets";
import s from "@/components/widgets/widgets.module.css";
import { formatDate } from "@/lib/date";
import { CLAIM_ACTIONS, CLAIMS_KEY, CLAIMS_SEED, UPLOAD_GROUPS, UPLOAD_KEY, type Claim } from "./data";

const CLAIM_FIELDS: readonly Field[] = [
  { name: "date", label: "Date", type: "date", required: true },
  { name: "video", label: "Video", type: "text", required: true },
  { name: "claimant", label: "Claimant", type: "text", required: true },
  { name: "part", label: "Part (timestamp)", type: "text" },
  { name: "action", label: "Action", type: "select", options: CLAIM_ACTIONS },
  { name: "note", label: "Note", type: "text" },
];

export function Release() {
  return (
    <div className={s.stack}>
      <Checklist storageKey={UPLOAD_KEY} groups={UPLOAD_GROUPS} title="Before publishing" />
      <EntryLog<Claim>
        storageKey={CLAIMS_KEY}
        seed={CLAIMS_SEED}
        fields={CLAIM_FIELDS}
        title="Content ID claim log"
        subtitle="So claim patterns show up before you pick footage or music"
        addLabel="Log claim"
        emptyText="No claims yet. All clear."
        sort={(a, b) => b.date.localeCompare(a.date)}
        row={(claim) => ({
          overline: `${formatDate(claim.date, "medium")} · ${claim.action}`,
          headline: `${claim.video} · ${claim.claimant}`,
          supporting: [claim.part, claim.note].filter(Boolean).join(" · "),
        })}
      />
    </div>
  );
}
