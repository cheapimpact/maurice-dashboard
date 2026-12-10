"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button, Dialog, Segmented, Switch } from "@/components/ui";
import { closeOverlay, useOverlay } from "@/hooks/useOverlay";
import { importData, usePersistentState } from "@/hooks/usePersistentState";
import { downloadBackup, readBackup } from "@/lib/backup";
import { cx } from "@/lib/cx";
import { formatDate } from "@/lib/date";
import { LAST_BACKUP_KEY, REMINDERS_KEY } from "@/lib/settings";
import { THEME_KEY, type ThemeMode } from "@/lib/theme";
import { showToast } from "@/lib/toast";
import s from "./Settings.module.css";

const THEME_OPTIONS = [
  { value: "system", label: "Automatic" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const satisfies readonly { value: ThemeMode; label: string }[];

type Permission = NotificationPermission | "unsupported";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={s.section}>
      <h3 className={cx("text-footnote", s.sectionTitle)}>{title}</h3>
      {children}
    </section>
  );
}

type SettingsProps = {
  /** Back up and restore only keys under this prefix. The UPKP app passes "study.". */
  scope?: string;
  /** Deadline reminders belong to the full dashboard. */
  reminders?: boolean;
};

type BodyProps = SettingsProps & { mode: ThemeMode; setMode: (mode: ThemeMode) => void };

function SettingsBody({ mode, setMode, scope, reminders: showReminders = true }: BodyProps) {
  const [reminders, setReminders] = usePersistentState(REMINDERS_KEY, false);
  const [lastBackup] = usePersistentState<string | null>(LAST_BACKUP_KEY, null);
  // Only rendered in the browser (while the sheet is open), so reading Notification here is safe.
  const [permission, setPermission] = useState<Permission>(() => ("Notification" in window ? Notification.permission : "unsupported"));
  const fileInput = useRef<HTMLInputElement>(null);

  async function toggleReminders(on: boolean) {
    if (!on || permission === "unsupported") return setReminders(false);
    const result = permission === "granted" ? permission : await Notification.requestPermission();
    setPermission(result);
    setReminders(result === "granted");
  }

  async function restore(file: File | undefined) {
    if (!file) return;
    const backup = await readBackup(file);
    if (!backup) return showToast({ message: "That file isn’t a Maurice backup" });
    // A Study backup (or the UPKP app) only replaces Study data; a full backup replaces everything.
    const only = scope ?? backup.scope;
    if (!window.confirm(only ? "Replace your Study progress with this backup?" : "Replace everything in Maurice with this backup?")) return;
    importData(backup, only);
    showToast({ message: "Backup restored" });
  }

  return (
    <>
      <Section title="Appearance">
        <Segmented label="Theme" options={THEME_OPTIONS} value={mode} onChange={setMode} />
      </Section>

      {showReminders && (
        <Section title="Reminders">
          <Switch
            label="Remind me the day before"
            supportingText="Work deadlines, races and cards with a due date. Works while Maurice is open in a tab."
            checked={reminders && permission === "granted"}
            disabled={permission === "unsupported" || permission === "denied"}
            onChange={(event) => toggleReminders(event.currentTarget.checked)}
          />
          {permission === "denied" && (
            <p className={cx("text-footnote", s.note)}>Notifications are blocked for this site. Allow them in the browser’s site settings.</p>
          )}
        </Section>
      )}

      <Section title="Backup">
        <p className={cx("text-subheadline", s.note)}>
          {scope ? "Your progress lives only on this device; export it to move it to Maurice on your computer." : "Everything lives only in this browser."}{" "}
          Last backup: {lastBackup ? formatDate(lastBackup, "medium") : "never"}.
        </p>
        <div className={s.actions}>
          <Button variant="tonal" icon="download" onClick={() => downloadBackup(scope)}>
            Export
          </Button>
          <Button variant="outlined" icon="upload" onClick={() => fileInput.current?.click()}>
            Restore…
          </Button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(event) => {
              void restore(event.currentTarget.files?.[0]);
              event.currentTarget.value = "";
            }}
          />
        </div>
      </Section>
    </>
  );
}

/** App settings sheet, mounted once in the shell. Also keeps the page's theme in sync with the stored choice. */
export function SettingsSheet(props: SettingsProps) {
  const open = useOverlay() === "settings";
  const [mode, setMode] = usePersistentState<ThemeMode>(THEME_KEY, "system");

  useEffect(() => {
    const root = document.documentElement;
    if (mode === "system") delete root.dataset.theme;
    else root.dataset.theme = mode;
  }, [mode]);

  return (
    <Dialog open={open} onClose={closeOverlay} headline="Settings">
      {open && <SettingsBody {...props} mode={mode} setMode={setMode} />}
    </Dialog>
  );
}
