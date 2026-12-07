"use server";

import { headers } from "next/headers";
import { ChromeError, openChrome } from "@/lib/chrome";
import { AUTOMATIONS } from "./data";

export type RunResult = { ok: true } | { ok: false; error: string };

const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

/**
 * Runs a recipe from AUTOMATIONS. Only takes the recipe's id, so a request can't make Chrome open
 * anything else, and only answers when Maurice is opened on this computer (not from another device).
 */
export async function runAutomation(id: string): Promise<RunResult> {
  const host = (await headers()).get("host") ?? "";
  if (!LOCAL_HOST.test(host)) return { ok: false, error: "Automations only run when Maurice is opened on this computer." };

  const automation = AUTOMATIONS.find((a) => a.id === id);
  if (!automation) return { ok: false, error: "Unknown automation." };

  try {
    await openChrome(automation);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof ChromeError ? error.message : "Chrome didn't start." };
  }
}
