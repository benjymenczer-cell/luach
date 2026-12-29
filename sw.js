// Offline cache for the Luach app.
// When you change any file of the app (index.html, styles.css, js/), bump VERSION: the phone then fetches the whole
// new set in the background and switches to it in one go. Add any new code file to APP.
const VERSION = "luach-v64";
// siddur texts and fonts rarely change: keep them across updates so a new version does not download them again
const KEEP = u => /\/(sid|fonts|h|pdfjs)\//.test(u);
const APP = ["index.html", "styles.css", "js/calendar.js", "js/zmanim.js", "js/shnayim-mikra.js", "js/siddur.js", "js/learning.js", "js/more.js", "js/iyun.js", "js/minyanim.js", "js/home.js", "js/app.js"];
const FILES = [...APP, "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "fonts/FrankSofer.woff2", "fonts/FrankSofer-Bold.woff2", "fonts/Hadassah-Bold.woff2", "fonts/MekorotRashi.woff2"];

// install: fetch the whole set fresh (not from the browser's own cache), so one version's files always go together
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== "luach-data").map(k => caches.delete(k)))).then(() => self.clients.claim())); });

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  const path = new URL(e.request.url).pathname;
  const key = e.request.mode === "navigate" ? "index.html" : APP.find(f => path.endsWith("/" + f));
  if (key) {
    // the app itself opens at once from the phone; a fresh copy is fetched behind it for next time
    // (a safety net only: a new VERSION brings the whole set together)
    e.respondWith(caches.open(VERSION).then(c => c.match(key).then(hit => {
      const net = fetch(e.request, { cache: "no-store" }).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
      if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
      return net.catch(() => caches.match(key));
    })));
    return;
  }
  // data: this version's copy; then (for texts and fonts that are kept across versions) the saved copy; then the network,
  // and with no connection any saved copy (e.g. from "Download for offline")
  const req = e.request, keep = KEEP(req.url);
  e.respondWith((async () => {
    const ver = await caches.open(VERSION); let hit = await ver.match(req); if (hit) return hit;
    if (keep && (hit = await caches.match(req))) return hit;
    try { const r = await fetch(req); if (r.ok) (keep ? await caches.open("luach-data") : ver).put(req, r.clone()); return r; }
    catch (err) { if ((hit = await caches.match(req))) return hit; throw err; }
  })());
});
