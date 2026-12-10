// Offline cache for the UPKP app. `npm run build:upkp` fills in VERSION, FILES and FONTS
// (scripts/upkp-precache.mjs); a new deploy changes VERSION, so phones fetch the new files once
// and use them from the next launch.
const VERSION = "dev";
const FILES = [];
const FONTS = [];
const CACHE = `upkp-${VERSION}`;
const FONT_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com"];

async function store(cache, url, init) {
  const response = await fetch(url, init);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  // Safari won't answer a page load with a redirected response, so keep a clean copy.
  const copy = response.redirected ? new Response(await response.clone().blob(), { headers: response.headers }) : response.clone();
  await cache.put(url, copy);
  return response;
}

async function precache() {
  const cache = await caches.open(CACHE);
  await Promise.all(FILES.map((url) => store(cache, url, { cache: "reload" })));
  // The icon font comes from Google Fonts: keep its stylesheet and the font files it names.
  await Promise.all(
    FONTS.map(async (url) => {
      try {
        const css = await (await store(cache, url)).text();
        const files = [...css.matchAll(/url\(([^)]+)\)/g)].map((match) => match[1].replace(/["']/g, ""));
        await Promise.all(files.map((file) => store(cache, file)));
      } catch {
        // Icons fall back to their names until the next online launch caches them.
      }
    }),
  );
}

self.addEventListener("install", (event) => event.waitUntil(precache()));

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

/** /study/plan, /study/plan/ → /study/plan/index.html (how the static export names pages). */
function candidates(url) {
  const path = url.pathname;
  if (path.endsWith("/")) return [path, `${path}index.html`];
  return /\.[a-z0-9]+$/i.test(path) ? [path] : [path, `${path}/index.html`];
}

async function respond(request) {
  const cache = await caches.open(CACHE);
  const url = new URL(request.url);
  const keys = url.origin === self.location.origin ? candidates(url) : [request.url];
  for (const key of keys) {
    const hit = await cache.match(key, { ignoreSearch: url.origin === self.location.origin });
    if (hit) return hit;
  }
  try {
    const response = await fetch(request);
    if (response.ok && url.origin !== self.location.origin) await cache.put(request.url, response.clone());
    return response;
  } catch (error) {
    // Offline and not cached: open the app's start page rather than the browser's error page.
    const fallback = request.mode === "navigate" && (await cache.match("/study/plan/index.html"));
    if (fallback) return fallback;
    throw error;
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin && !FONT_HOSTS.includes(url.hostname)) return;
  event.respondWith(respond(request));
});
