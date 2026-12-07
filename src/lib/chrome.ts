import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";

/** Server-only helpers that start Google Chrome on the machine running Maurice (Windows paths). */

const localAppData = process.env.LOCALAPPDATA ?? "";

const CHROME_PATHS = [
  path.join(process.env.PROGRAMFILES ?? String.raw`C:\Program Files`, "Google", "Chrome", "Application", "chrome.exe"),
  path.join(process.env["PROGRAMFILES(X86)"] ?? String.raw`C:\Program Files (x86)`, "Google", "Chrome", "Application", "chrome.exe"),
  path.join(localAppData, "Google", "Chrome", "Application", "chrome.exe"),
];

const LOCAL_STATE = path.join(localAppData, "Google", "Chrome", "User Data", "Local State");

export class ChromeError extends Error {}

function findChrome() {
  const found = CHROME_PATHS.find((candidate) => existsSync(candidate));
  if (!found) throw new ChromeError("Google Chrome isn't installed on this computer.");
  return found;
}

/** Chrome's --profile-directory wants the folder ("Profile 11"), people know the name ("clod"). */
async function profileDirectory(name: string) {
  let cache: Record<string, { name?: string }>;
  try {
    cache = JSON.parse(await readFile(LOCAL_STATE, "utf8")).profile.info_cache;
  } catch {
    throw new ChromeError("Couldn't read Chrome's profile list.");
  }
  const entry = Object.entries(cache).find(([, info]) => info.name?.toLowerCase() === name.toLowerCase());
  if (!entry) {
    const names = Object.values(cache).map((info) => info.name).filter(Boolean).join(", ");
    throw new ChromeError(`No Chrome profile named “${name}”. Profiles: ${names}.`);
  }
  return entry[0];
}

type OpenOptions = { profile: string; incognito: boolean; urls: readonly string[] };

/** Opens the URLs as tabs of one new window. If Chrome is already running, it just adds the window. */
export async function openChrome({ profile, incognito, urls }: OpenOptions) {
  const chrome = findChrome();
  const directory = await profileDirectory(profile);
  const args = [`--profile-directory=${directory}`, ...(incognito ? ["--incognito"] : ["--new-window"]), ...urls];
  await new Promise<void>((resolve, reject) => {
    const child = spawn(chrome, args, { detached: true, stdio: "ignore", windowsHide: false });
    child.once("error", () => reject(new ChromeError("Chrome didn't start.")));
    child.once("spawn", () => {
      child.unref();
      resolve();
    });
  });
}
