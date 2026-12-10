// After `next build upkp`: lists every file in upkp/out into out/sw.js so the app is cached for
// offline use on first open. The version is a hash of the files, so each changed build updates phones.
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const out = fileURLToPath(new URL("../upkp/out/", import.meta.url));
const swPath = join(out, "sw.js");

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => (entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)])));
  return nested.flat();
}

const files = (await walk(out)).filter((file) => file !== swPath).sort();
const hash = createHash("sha256");
let bytes = 0;
for (const file of files) {
  const body = await readFile(file);
  bytes += body.length;
  hash.update(relative(out, file)).update(body);
}
const urls = files.map((file) => encodeURI(`/${relative(out, file).split(sep).join("/")}`));

// The icon font stylesheet (Google Fonts) linked from the pages.
const html = await readFile(join(out, "index.html"), "utf8");
const fonts = [...new Set([...html.matchAll(/href="(https:\/\/fonts\.googleapis\.com\/[^"]+)"/g)].map((match) => match[1].replaceAll("&amp;", "&")))];

const version = hash.digest("hex").slice(0, 12);
const sw = (await readFile(swPath, "utf8"))
  .replace('const VERSION = "dev";', `const VERSION = ${JSON.stringify(version)};`)
  .replace("const FILES = [];", `const FILES = ${JSON.stringify(urls)};`)
  .replace("const FONTS = [];", `const FONTS = ${JSON.stringify(fonts)};`);
if (!sw.includes(version)) throw new Error("sw.js placeholders not found");
await writeFile(swPath, sw);

console.log(`sw.js: ${urls.length} files (${(bytes / 1024 / 1024).toFixed(1)} MB), ${fonts.length} font stylesheet(s), version ${version}`);
