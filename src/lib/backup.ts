import { exportData, isBackup, write, type Backup } from "@/hooks/usePersistentState";
import { toISODate } from "./date";
import { downloadFile } from "./download";
import { LAST_BACKUP_KEY } from "./settings";

/** Saves every stored value (or only keys under `scope`, e.g. "study.") as a JSON file and remembers when. */
export function downloadBackup(scope?: string) {
  const today = toISODate(new Date());
  const name = scope ? `maurice-${scope.replace(/\.$/, "")}-backup-${today}.json` : `maurice-backup-${today}.json`;
  downloadFile(name, JSON.stringify(exportData(scope), null, 2), "application/json");
  write(LAST_BACKUP_KEY, today);
}

/** Reads a backup file, or null when it isn't a Maurice backup. Restore it with importData. */
export async function readBackup(file: File): Promise<Backup | null> {
  try {
    const parsed: unknown = JSON.parse(await file.text());
    return isBackup(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
