// Offline cache for the Luach app. Bump VERSION when files change.
const VERSION = "luach-v35";
// siddur texts and fonts rarely change: keep them across updates so a new version does not download them again
const KEEP = u => /\/(sid|fonts)\//.test(u);
const APP = ["styles.css", "js/calendar.js", "js/zmanim.js", "js/shnayim-mikra.js", "js/siddur.js", "js/learning.js", "js/more.js", "js/iyun.js", "js/minyanim.js", "js/app.js"];
const FILES = ["./", "index.html", ...APP, "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "fonts/FrankSofer.woff2", "fonts/FrankSofer-Bold.woff2", "fonts/Hadassah-Bold.woff2", "fonts/MekorotRashi.woff2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== "luach-data").map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  // network first for the page and its code (styles.css, js/) so updates arrive together; cache first for everything else (icons, fonts)
  const page = e.request.mode === "navigate", path = new URL(e.request.url).pathname, app = APP.find(f => path.endsWith("/" + f));
  const key = page ? "index.html" : app;
  e.respondWith(key
    ? fetch(e.request, { cache: "no-store" }).then(r => { const c = r.clone(); if (r.ok) caches.open(VERSION).then(x => x.put(key, c)); return r; }).catch(() => caches.match(key))
    : caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { const c = r.clone(); if (r.ok) caches.open(KEEP(e.request.url) ? "luach-data" : VERSION).then(x => x.put(e.request, c)); return r; })));
});
