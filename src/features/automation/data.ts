import type { IconName } from "@/components/ui";

/** Opens websites in Chrome on this computer. Edit or add recipes here; the screen and Ctrl+K list follow. */
export type Automation = {
  id: string;
  title: string;
  icon: IconName;
  /** Chrome profile as shown in Chrome's profile menu (not the folder name). */
  profile: string;
  incognito: boolean;
  urls: readonly string[];
};

export const AUTOMATIONS = [
  {
    id: "elevenlabs-mail",
    title: "ElevenLabs + 5 Minute Mail",
    icon: "mic",
    profile: "clod",
    incognito: true,
    urls: ["https://elevenlabs.io/", "https://5minutemail.live/"],
  },
] as const satisfies readonly Automation[];

export type AutomationId = (typeof AUTOMATIONS)[number]["id"];

/** "Chrome · clod · Incognito" */
export const automationDetail = (automation: Automation) =>
  ["Chrome", automation.profile, automation.incognito && "Incognito"].filter(Boolean).join(" · ");

export const hostOf = (url: string) => new URL(url).hostname.replace(/^www\./, "");
