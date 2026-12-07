import { exportData, importData, isBackup, write } from "@/hooks/usePersistentState";
import { toISODate } from "./date";
import { downloadFile } from "./download";
import { LAST_BACKUP_KEY } from "./settings";

/** Saves every stored value as maurice-backup-YYYY-MM-DD.json and remembers when. */
export function downloadBackup() {
  const today = toISODate(new Date());
  downloadFile(`maurice-backup-${today}.json`, JSON.stringify(exportData(), null, 2), "application/json");
  write(LAST_BACKUP_KEY, today);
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
