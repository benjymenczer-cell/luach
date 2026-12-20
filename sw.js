// Offline cache for the Luach app. Bump VERSION when files change.
const VERSION = "luach-v33";
// siddur texts and fonts rarely change: keep them across updates so a new version does not download them again
const KEEP = u => /\/(sid|fonts)\//.test(u);
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "fonts/FrankSofer.woff2", "fonts/FrankSofer-Bold.woff2", "fonts/Hadassah-Bold.woff2", "fonts/MekorotRashi.woff2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== "luach-data").map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  // network first for the page so updates arrive; cache first for everything else (icons, fonts)
  const page = e.request.mode === "navigate";
  e.respondWith(page
    ? fetch(e.request, { cache: "no-store" }).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put("index.html", c)); return r; }).catch(() => caches.match("index.html"))
    : caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { const c = r.clone(); if (r.ok) caches.open(KEEP(e.request.url) ? "luach-data" : VERSION).then(x => x.put(e.request, c)); return r; })));
});
