import { exportData, importData, isBackup, write } from "@/hooks/usePersistentState";
import { toISODate } from "./date";
import { LAST_BACKUP_KEY } from "./settings";

/** Saves every stored value as maurice-backup-YYYY-MM-DD.json and remembers when. */
export function downloadBackup() {
  const backup = exportData();
  const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `maurice-backup-${toISODate(new Date())}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  write(LAST_BACKUP_KEY, toISODate(new Date()));
}

/** Replaces all data with a backup file. Returns false when the file isn't a Maurice backup. */
export async function restoreBackup(file: File): Promise<boolean> {
  try {
    const parsed: unknown = JSON.parse(await file.text());
    if (!isBackup(parsed)) return false;
    importData(parsed);
    return true;
  } catch {
    return false;
  }
}
