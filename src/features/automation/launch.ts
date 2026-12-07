"use client";

import { showToast } from "@/lib/toast";
import { runAutomation } from "./actions";
import type { Automation } from "./data";

/** Runs a recipe on the server and reports back in a toast. Shared by the screen and Ctrl+K. */
export async function launchAutomation(automation: Automation) {
  try {
    const result = await runAutomation(automation.id);
    showToast({ message: result.ok ? `Opened ${automation.title}` : result.error });
  } catch {
    showToast({ message: "Couldn’t reach Maurice’s server. Is it still running?" });
  }
}
