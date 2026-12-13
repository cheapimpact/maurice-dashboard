// Runs Automation › Launchers without Maurice's server: opens a recipe's sites in Chrome.
//   npm run launch                    runs the only recipe, or lists them when there are several
//   npm run launch -- elevenlabs-mail runs that recipe
// Uses the same recipes (src/features/automation/data.ts) and Chrome code (src/lib/chrome.ts) as the
// dashboard; Node 24 reads the TypeScript directly.
import { AUTOMATIONS, automationDetail, hostOf } from "../src/features/automation/data.ts";
import { ChromeError, openChrome } from "../src/lib/chrome.ts";

const describe = (a) => `  ${a.id.padEnd(20)} ${a.title} (${automationDetail(a)}: ${a.urls.map(hostOf).join(", ")})`;
const list = () => console.log(`Launchers:\n${AUTOMATIONS.map(describe).join("\n")}\n\nRun one with: npm run launch -- <id>`);

const id = process.argv[2];
if (!id && AUTOMATIONS.length !== 1) {
  list();
  process.exit(0);
}

const automation = id ? AUTOMATIONS.find((a) => a.id === id) : AUTOMATIONS[0];
if (!automation) {
  console.error(`No launcher called "${id}".\n`);
  list();
  process.exit(1);
}

try {
  await openChrome(automation);
  console.log(`Opened ${automation.title}.`);
} catch (error) {
  console.error(error instanceof ChromeError ? error.message : "Chrome didn't start.");
  process.exit(1);
}
