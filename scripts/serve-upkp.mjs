// Serves the built UPKP app (upkp/out) like a static host would, to try it before deploying.
// Run: npm run build:upkp && npm run preview:upkp   (then open http://localhost:3003)
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../upkp/out/", import.meta.url));
const port = Number(process.env.PORT ?? 3003);
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

async function resolve(pathname) {
  const file = normalize(join(root, decodeURIComponent(pathname)));
  if (!file.startsWith(root)) return null;
  const info = await stat(file).catch(() => null);
  if (info?.isDirectory()) return join(file, "index.html");
  return info ? file : null;
}

createServer(async (req, res) => {
  const file = await resolve(new URL(req.url ?? "/", "http://localhost").pathname);
  const body = file && (await readFile(file).catch(() => null));
  if (body) {
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream", "cache-control": "no-cache" });
    return res.end(body);
  }
  res.writeHead(404, { "content-type": TYPES[".html"] });
  res.end(await readFile(join(root, "404.html")).catch(() => "Not found"));
}).listen(port, () => console.log(`UPKP app: http://localhost:${port}`));
