// ---- Iyun HaAmud: Dirshu's free kuntres, opened at any amud ----
// Pages come through a small relay (Supabase function "luach-iyun", project Luach) that passes on only
// the byte ranges needed from amudhayomi.com. Each amud is drawn once and kept on the phone as pictures,
// and today's and tomorrow's amud are fetched in the background, so they open instantly and offline.
const IYUN_BASE = "https://amudhayomi.com/wp-content/uploads/";
const IY_RELAY = "https://qdeqbkqfrtqjnuqvcxqm.supabase.co/functions/v1/luach-iyun";
// [file, masechta, first amud, amudim, first page, page exceptions "index:page"]
const IYUN_CAT = [["2026/12/Iyun-HaAmud-Suka-2-Vol-22-FULL-1.pdf", "Sukkah", "29b", 55, 6, "26:60"], ["2026/10/Iyun-HaAmud-Vol-21.pdf", "Sukkah", "2a", 56, 7, ""], ["2026/08/Iyun-HaAmud-Yuma-3-%D7%93%D7%A3-%D7%A1%D7%91-%D7%A4%D7%97.pdf", "Yoma", "62a", 54, 7, ""], ["2026/08/Iyun-HaAmud-Yuma-2-%D7%93%D7%A3-%D7%9B%D7%97-%D7%A1%D7%91.pdf", "Yoma", "28a", 69, 7, "19:46"], ["2026/04/Iyun-HaAmud-Yuma-1-%D7%93%D7%A3-%D7%91-%D7%9B%D7%97.pdf", "Yoma", "2a", 53, 7, ""], ["2026/03/Iyun-HaAmud-Pesachim-Vol-17.pdf", "Shekalim", "2a", 41, 7, "8:25,23:56"], ["2026/01/Iyun-HaAmud-Pesachim-4-%D7%93%D7%A3-%D7%A4%D7%96-%D7%A7%D7%9B%D7%90.pdf", "Pesachim", "87a", 70, 7, "59:126,60:131"], ["2025/10/Iyun-HaAmud-Pesachim-3-%D7%93%D7%A3-%D7%A0%D7%97-%D7%A4%D7%95.pdf", "Pesachim", "58a", 58, 7, ""], ["2025/09/Iyun-HaAmud-Pesachim-2-%D7%93%D7%A3-%D7%9C-%D7%A0%D7%96-.pdf", "Pesachim", "30b", 55, 6, ""], ["2025/07/Iyun-HaAmud-Pesachim-1-%D7%93%D7%A3-%D7%91-%D7%9C-2.pdf", "Pesachim", "2a", 58, 7, "5:18,17:44,51:114"], ["2025/06/Iyun-HaAmud-Eiruvin-4-%D7%93%D7%A3-%D7%A4%D7%91-%D7%A7%D7%94-1.pdf", "Eruvin", "82a", 47, 7, ""], ["2025/03/Iyun-HaAmud-Eiruvin-3-%D7%93%D7%A3-%D7%A0%D7%91-%D7%A4%D7%91.pdf", "Eruvin", "52b", 60, 6, ""], ["2025/03/Iyun-HaAmud-Eiruvin-2-%D7%93%D7%A3-%D7%9B%D7%95-%D7%A0%D7%91.pdf", "Eruvin", "26b", 53, 5, "29:66"], ["2025/01/Iyun-HaAmud-Vol-9-3.pdf", "Eruvin", "2a", 50, 11, "14:41"], ["2024/11/Iyun-HaAmud-Vol.-8-3.pdf", "Shabbos", "126b", 63, 6, "27:63"], ["2024/09/Iyun-HaAmud-Shabbos-4-%D7%93%D7%A3-%D7%A6%D7%95-%D7%A7%D7%9B%D7%95.pdf", "Shabbos", "96a", 62, 7, ""], ["2024/07/Iyun-HaAmud-Shabbos-3-%D7%93%D7%A3-%D7%A1%D7%97-%D7%A6%D7%95.pdf", "Shabbos", "68a", 57, 17, ""], ["2024/05/Iyun-HaAmud-5.pdf", "Shabbos", "36b", 63, 8, ""], ["2024/02/Dirshu-Iyun-HaAmud-Vol-4.pdf", "Shabbos", "2a", 70, 17, ""], ["2024/01/Iyun-HaAmud-Vol-3.pdf", "Berachos", "32a", 65, 9, "58:127"], ["2023/11/Iyun-HaAmud-Digital-File-11-23-23_compressed.pdf", "Berachos", "2a", 30, 13, ""], ["2023/11/Iyun-HaAmud-Vol-2-Reduced-2-1.pdf", "Berachos", "17a", 30, 11, "15:42,16:47,18:53,27:72,28:77"]];
let IYIDX = null;
// pages for amud i of a volume: its Gemara page, then the iyun pages up to the next Gemara page.
// Where amud a and b face each other (b straight after a), the iyun for both follows the b page, so a gets it too.
function iyAmudPages(pg, i, last) {
  const end = j => j + 1 < pg.length ? pg[j + 1] - 1 : Math.min(last, pg[j] + 3), out = [pg[i]];
  let j = i; if (i + 1 < pg.length && pg[i + 1] === pg[i] + 1 && end(i + 1) > pg[i + 1]) j = i + 1;
  for (let p = pg[j] + 1; p <= end(j); p++) out.push(p);
  return out;
}
function iyIndexVol(f, tr, first, n, p0, exs, into) {
  const ex = Object.fromEntries(exs ? exs.split(",").map(x => x.split(":").map(Number)) : []);
  let daf = parseInt(first), side = first.slice(-1), page = p0; const list = [];
  for (let i = 0; i < n; i++) {
    if (i) { const wasB = side === "b"; if (wasB) { daf++; side = "a"; } else side = "b"; page = ex[i] ?? page + (wasB ? 3 : 1); }
    list.push([daf + side, page]);
  }
  const name = `${tr} ${list[0][0]}–${list[n - 1][0]}`;
  const pgs = list.map(x => x[1]);
  list.forEach(([am, pg], i) => { into[tr + " " + am] ||= { f: decodeURIComponent(f), u: IYUN_BASE + f, page: pg, pages: iyAmudPages(pgs, i, 9999), name }; });
}
function iyCat(a) {
  if (!IYIDX) {
    IYIDX = {};
    for (const v of ldGet("luach-iycat", [])) iyIndexVol(...v, IYIDX); // volumes found after this version was built
    for (const v of IYUN_CAT) iyIndexVol(...v, IYIDX);
  }
  return IYIDX[a.tr + " " + a.daf + a.side] || null;
}
function iyunUrl(a) { const c = iyCat(a); return c ? c.u : "https://amudhayomi.com/"; }
function iyunLink(a) { const c = iyCat(a); return c ? c.u + "#page=" + c.page : "https://amudhayomi.com/"; }
const iyKey = a => a.tr + " " + a.daf + a.side;
// the Gemara itself in tzuras hadaf: one amud of the Vilna Shas a PDF, from HebrewBooks.org via Shas.org's free service
const GEM_API = "https://www.shas.org/daf-pdf/api/";
const gemUrl = a => `${GEM_API}?masechta=${a.tr === "Kerisos" ? "kereisos" : a.tr.toLowerCase().replace(/ /g, "-")}&daf=${a.daf}&amud=${a.side}`;
const pgKey = a => (a.g ? "g:" : "") + iyKey(a);
function iyStep(a, dir) {
  const i = AMUDS.findIndex(x => x[0] === a.tr); if (i < 0) return null;
  let n = (a.daf - 2) * 2 + (a.side === "b" ? 1 : 0) + dir, k = i;
  if (n < 0) { k = (i + AMUDS.length - 1) % AMUDS.length; n = AMUDS[k][2] - 1; }
  else if (n >= AMUDS[i][2]) { k = (i + 1) % AMUDS.length; n = 0; }
  return { tr: AMUDS[k][0], e: AMUDS[k][0], he: AMUDS[k][1], daf: 2 + (n >> 1), side: n & 1 ? "b" : "a", g: a.g };
}

let PDFJS = null;
async function pdfjs() {
  if (!PDFJS) { PDFJS = await import("../pdfjs/pdf.min.mjs"); PDFJS.GlobalWorkerOptions.workerSrc = "pdfjs/pdf.worker.min.mjs"; }
  return PDFJS;
}
function iyDB() {
  return new Promise((ok, no) => { const r = indexedDB.open("luach-iyun", 2); r.onupgradeneeded = () => { for (const s of ["vols", "files", "pages"]) if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s, s === "vols" ? { keyPath: "id" } : undefined); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
}
async function iyTx(store, mode, fn) { const db = await iyDB(); return new Promise((ok, no) => { const t = db.transaction(store, mode), s = t.objectStore(store); const r = fn(s); t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error); }); }
const iyVols = () => iyTx("vols", "readonly", s => s.getAll()).then(v => v || []);

// open documents: a saved volume from the phone, or the relay (only the needed byte ranges are fetched)
const IYDOCS = new Map();
async function iyDoc(key, make) {
  if (!IYDOCS.has(key)) { IYDOCS.set(key, make()); if (IYDOCS.size > 3) { const [k, p] = IYDOCS.entries().next().value; IYDOCS.delete(k); p.then(d => d.destroy()).catch(() => {}); } }
  try { return await IYDOCS.get(key); } catch (e) { IYDOCS.delete(key); throw e; }
}
async function iySource(a) {
  if (a.g) return { key: "g:" + iyKey(a), pages: [1], open: async () => (await pdfjs()).getDocument({ url: gemUrl(a) }).promise };
  const k = iyKey(a);
  for (const v of await iyVols().catch(() => [])) {
    const i = v.entries.findIndex(x => x[0] + " " + x[1] + x[2] === k);
    if (i >= 0) return { key: "v:" + v.id, pages: iyAmudPages(v.entries.map(x => x[3]), i, v.pages),
      open: async () => { const lib = await pdfjs(), blob = await iyTx("files", "readonly", s => s.get(v.id)); return lib.getDocument({ data: await blob.arrayBuffer() }).promise; } };
  }
  const c = iyCat(a); if (!c) return null;
  return { key: "r:" + c.f, pages: c.pages, name: c.name, f: c.f,
    open: async () => (await pdfjs()).getDocument({ url: IY_RELAY + "?f=" + encodeURIComponent(c.f), disableAutoFetch: true, disableStream: true, rangeChunkSize: 524288 }).promise };
}
// draw an amud's pages to JPEG pictures and keep them (about 0.3 MB a page)
const IY_W = 1170, IY_VER = 2;
async function iyPages(a, onPage) {
  const k = pgKey(a), have = await iyTx("pages", "readonly", s => s.get(k)).catch(() => null);
  if (have && have.imgs?.length && have.v === IY_VER) { have.imgs.forEach((b, i) => onPage && onPage(b, i, have.imgs.length)); return have.imgs; }
  const src = await iySource(a); if (!src) return null;
  const doc = await iyDoc(src.key, src.open), list = src.pages.filter(p => p <= doc.numPages), imgs = [];
  for (const p of list) {
    const page = await doc.getPage(p), vp0 = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale: (a.g ? 1600 : IY_W) / vp0.width }); // the daf is dense: sharper, for zooming in
    const cv = document.createElement("canvas"); cv.width = vp.width; cv.height = vp.height;
    const cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height);
    await page.render({ canvasContext: cx, viewport: vp }).promise; page.cleanup();
    const b = await new Promise(r => cv.toBlob(r, "image/jpeg", 0.82)); cv.width = cv.height = 0;
    imgs.push(b); onPage && onPage(b, imgs.length - 1, list.length);
  }
  await iyTx("pages", "readwrite", s => s.put({ imgs, at: Date.now(), v: IY_VER }, k)).catch(() => {});
  iyPrune();
  return imgs;
}
async function iyPrune() { // keep the 60 most recent amudim (Gemara and Iyun HaAmud together)
  try { const db = await iyDB(); const all = []; await new Promise(ok => { const t = db.transaction("pages", "readonly"); t.objectStore("pages").openCursor().onsuccess = e => { const c = e.target.result; if (c) { all.push([c.key, c.value.at || 0]); c.continue(); } else ok(); }; });
    all.sort((x, y) => y[1] - x[1]); for (const [k] of all.slice(60)) await iyTx("pages", "readwrite", s => s.delete(k)); } catch (e) {}
}

// ---- reader ----
let IYCUR = null;
async function iyGo(a) {
  IYCUR = a; const me = a;
  let ov = $("iyOv"); if (!ov) { ov = document.createElement("div"); ov.id = "iyOv"; document.body.appendChild(ov); history.pushState({ iy: 1 }, ""); }
  const he = a.he || (DAFS.find(d => d[0] === a.tr) || [])[1] || "";
  ov.innerHTML = `<div class="iyBar"><button class="ib" data-iy="x" aria-label="Close">×</button><div class="iyT"><b>${a.g ? "" : "Iyun · "}${esc(a.tr)} ${a.daf}${a.side}</b><span class="he">${he} ${gem(a.daf)}${a.side === "a" ? "." : ":"}</span></div>
    <button class="ib" data-iy="g" aria-label="Go to another amud">⌕</button><button class="ib" data-iy="p" aria-label="Previous amud">‹</button><button class="ib" data-iy="n" aria-label="Next amud">›</button></div>
    <div class="iyGo" hidden>${iyPickHTML(a)}<div class="iyMore"></div></div><div class="iyPages"><p class="iyLoad">Loading ${esc(a.tr)} ${a.daf}${a.side}…</p></div>`;
  const box = ov.querySelector(".iyPages"); let shown = 0;
  try {
    const imgs = await iyPages(a, (b, i, n) => {
      if (IYCUR !== me) return; if (!shown++) box.innerHTML = "";
      const im = new Image(); im.src = URL.createObjectURL(b); im.alt = `${a.tr} ${a.daf}${a.side}, page ${i + 1} of ${n}`; im.onload = () => URL.revokeObjectURL(im.src); box.appendChild(im);
    });
    if (IYCUR !== me) return;
    if (imgs && a.g && !box.querySelector(".gemCred")) box.insertAdjacentHTML("beforeend", GEM_CRED);
    if (!imgs) box.innerHTML = `<div class="iyMsg"><p>Dirshu hasn't published the Iyun HaAmud for <b>${esc(a.tr)} ${a.daf}${a.side}</b> yet.</p><p><button class="tb" data-iy="find"><b>Check Dirshu's newest kuntres</b><span>Looks for a volume published since this update</span></button></p></div>`;
    else { const nx = iyStep(a, 1); if (nx) iyPages(nx).catch(() => {}); } // next amud ready for turning
  } catch (e) {
    if (IYCUR === me) box.innerHTML = `<div class="iyMsg"><p>Couldn't load ${esc(a.tr)} ${a.daf}${a.side}${navigator.onLine ? "" : " (no connection, and it isn't saved on this phone yet)"}.</p><p><button class="tb" data-iy="r"><b>Try again</b></button></p></div>`;
  }
}
const GEM_CRED = `<p class="gemCred">Vilna Shas page from <a href="https://hebrewbooks.org/shas" target="_blank" rel="noopener">HebrewBooks.org</a> (Moznaim / הוצאת ח. וגשל), via <a href="https://www.shas.org/daf-pdf/api/api-documentation.html" target="_blank" rel="noopener">Shas.org</a>. Free for non-commercial use under HebrewBooks.org's licence terms.</p>`;
function iyClose() { $("iyOv")?.remove(); IYCUR = null; }
addEventListener("popstate", e => { if ($("iyOv")) { iyClose(); e.stopImmediatePropagation(); } });
function iyPickHTML(a) {
  const mas = a.g ? AMUDS.map(x => x[0]) : AMUDS.map(x => x[0]).filter(m => IYUN_CAT.some(v => v[1] === m) || ldGet("luach-iycat", []).some(v => v[1] === m));
  if (!mas.includes(a.tr)) mas.push(a.tr);
  return `<div class="iyPick"${a.g ? ' data-g="1"' : ""}><select class="iyM" aria-label="Masechta">${mas.map(m => `<option ${m === a.tr ? "selected" : ""}>${esc(m)}</option>`).join("")}</select><input class="iyD" type="number" inputmode="numeric" min="2" max="176" value="${a.daf}" aria-label="Daf"><select class="iyS" aria-label="Amud"><option value="a" ${a.side === "a" ? "selected" : ""}>a .</option><option value="b" ${a.side === "b" ? "selected" : ""}>b :</option></select><button class="ib iyGoB" data-iygo="1">Open</button></div>`;
}
function iyPicked(box) { const q = c => box.querySelector(c).value, tr = q(".iyM"), d = DAFS.find(x => x[0] === tr); return { tr, e: tr, he: d ? d[1] : "", daf: Math.max(2, Math.min(+q(".iyD") || 2, d ? d[2] : 176)), side: q(".iyS"), g: !!box.dataset.g }; }
async function iyMore(a) { // saved-for-offline volumes, shown under the picker
  const el = document.querySelector("#iyOv .iyMore"); if (!el) return;
  if (a.g) { el.innerHTML = `<p class="gd iyNote">Any amud of Shas. Pages you open stay on the phone for offline use; today's Daf Yomi is fetched ahead.</p>`; return; }
  const vols = await iyVols().catch(() => []), src = await iySource(a), saved = src && src.key.startsWith("v:");
  el.innerHTML = `${src && !saved ? `<button class="tb iySave" data-iy="save"><b>Save ${esc(src.name)} on this phone</b><span>Whole volume for offline use · about ${src.f.includes("Vol-9") ? 20 : 40}–60 MB</span></button>` : ""}
    ${vols.map(v => `<div class="dr"><div><b>${esc(v.name)}</b><small>Saved on this phone</small></div><button class="ib x" data-iydel="${esc(v.id)}" aria-label="Remove ${esc(v.name)}">×</button></div>`).join("")}<p class="gd iyNote">Recent amudim stay on the phone automatically. Pages from Dirshu's free kuntres at amudhayomi.com.</p>`;
}
async function iySaveVol(a, btn) {
  const src = await iySource(a); if (!src || !src.f) return;
  const set = t => btn && (btn.querySelector("span").textContent = t);
  try {
    set("Downloading…");
    const r = await fetch(IY_RELAY + "?f=" + encodeURIComponent(src.f)); if (!r.ok) throw new Error("Download failed");
    const total = +r.headers.get("Content-Length") || 0, rd = r.body.getReader(), parts = []; let got = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; set(total ? `Downloading… ${Math.round(got / total * 100)}%` : `Downloading… ${(got / 1e6).toFixed(0)} MB`); }
    const blob = new Blob(parts, { type: "application/pdf" }), id = src.f, entries = [];
    for (const [k, c] of Object.entries(IYIDX)) if (c.f === src.f) { const [tr, am] = k.split(" "); entries.push([tr, parseInt(am), am.slice(-1), c.page]); }
    entries.sort((x, y) => x[3] - y[3]);
    const doc = await (await pdfjs()).getDocument({ data: await blob.arrayBuffer() }).promise, pages = doc.numPages; doc.destroy();
    try { await navigator.storage?.persist?.(); } catch (e) {}
    await iyTx("files", "readwrite", s => s.put(blob, id));
    await iyTx("vols", "readwrite", s => s.put({ id, name: src.name, pages, entries, added: Date.now() }));
    set("Saved"); iyMore(a);
  } catch (e) { set(e.message || "Couldn't save it"); }
}
async function iyDel(id) { await iyTx("files", "readwrite", s => s.delete(id)); await iyTx("vols", "readwrite", s => s.delete(id)); }
// volumes Dirshu publishes after this version: read the new PDF once to find where each amud starts
const GEMV = { "א": 1, "ב": 2, "ג": 3, "ד": 4, "ה": 5, "ו": 6, "ז": 7, "ח": 8, "ט": 9, "י": 10, "כ": 20, "ל": 30, "מ": 40, "נ": 50, "ס": 60, "ע": 70, "פ": 80, "צ": 90, "ק": 100 };
async function iyFindNew(a, say) {
  const known = new Set([...IYUN_CAT.map(v => decodeURIComponent(v[0])), ...ldGet("luach-iycat", []).map(v => decodeURIComponent(v[0]))]);
  const list = await (await fetch(IY_RELAY + "?list=1")).json();
  const fresh = list.filter(x => !known.has(x.f) && x.date >= "2026-12-15").sort((x, y) => y.date.localeCompare(x.date));
  const seenT = new Set();
  for (const x of fresh) {
    if (seenT.has(x.title)) continue; seenT.add(x.title);
    say(`Reading ${x.title} (one time only)…`);
    const doc = await (await pdfjs()).getDocument({ url: IY_RELAY + "?f=" + encodeURIComponent(x.f), disableAutoFetch: true, disableStream: true, rangeChunkSize: 1048576 }).promise;
    const names = [...DAFS.map(d => [d[0], d[1].replace(/ /g, "")]), ["Eruvin", "ערובין"]], ents = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const s = (await (await doc.getPage(i)).getTextContent()).items.map(t => t.str).join(" ").trim().slice(0, 240);
      if (!/^(\S \S ){4}/.test(s)) continue;
      const c = s.replace(/\s/g, "");
      for (const [e, he] of names) { const m = c.match(new RegExp(he + "(?:העדה)?([א-ק]{1,3})([.:])")); if (m) { const d = [...m[1]].reduce((p, ch) => p + (GEMV[ch] || 0), 0); if (!ents.some(z => z[0] === e && z[1] === d && z[2] === (m[2] === "." ? "a" : "b"))) ents.push([e, d, m[2] === "." ? "a" : "b", i]); break; } }
    }
    doc.destroy();
    if (!ents.length) continue;
    const ex = []; for (let i = 1; i < ents.length; i++) { const exp = ents[i - 1][3] + (ents[i - 1][2] === "b" ? 3 : 1); if (ents[i][3] !== exp) ex.push(i + ":" + ents[i][3]); }
    const add = ldGet("luach-iycat", []); add.push([encodeURIComponent(x.f).replace(/%2F/g, "/"), ents[0][0], ents[0][1] + ents[0][2], ents.length, ents[0][3], ex.join(",")]); ldSet("luach-iycat", add); IYIDX = null;
    if (iyCat(a)) return true;
  }
  return false;
}
const iyunTap = () => iyGo(amudYomi(todayRd));
// today's Daf Yomi (both amudim) or Amud HaYomi in tzuras hadaf
const gemDaf = rd => { const d = dafYomi(rd); return { tr: d.tr, e: d.e, he: d.he, daf: d.daf, side: "a", g: 1 }; };
const gemTap = k => iyGo(k === "amud" ? { ...amudYomi(todayRd), g: 1 } : gemDaf(todayRd));
// fetch today's and tomorrow's amud quietly once the app has settled
setTimeout(() => { if (navigator.onLine) { const a = amudYomi(todayRd), g = gemDaf(todayRd);
  iyPages(a).then(() => iyPages(amudYomi(todayRd + 1))).then(() => iyPages(g)).then(() => iyPages({ ...g, side: "b" })).catch(() => {}); } }, 4000);
document.addEventListener("click", async e => {
  const t = e.target;
  if (t.closest("[data-iyun]")) { e.preventDefault(); return iyunTap(); }
  const gm = t.closest("[data-gem]"); if (gm) { e.preventDefault(); return gemTap(gm.dataset.gem); }
  const g = t.closest("[data-iygo]"); if (g) { e.preventDefault(); return iyGo(iyPicked(g.closest(".iyPick"))); }
  const d = t.closest("[data-iydel]"); if (d) { await iyDel(d.dataset.iydel); return IYCUR && iyMore(IYCUR); }
  const b = t.closest("#iyOv [data-iy]"); if (!b || !IYCUR) return; const k = b.dataset.iy;
  if (k === "x") history.state?.iy ? history.back() : iyClose();
  else if (k === "g") { const p = $("iyOv").querySelector(".iyGo"); p.hidden = !p.hidden; if (!p.hidden) iyMore(IYCUR); }
  else if (k === "p" || k === "n") { const s = iyStep(IYCUR, k === "n" ? 1 : -1); if (s) iyGo(s); }
  else if (k === "r") iyGo(IYCUR);
  else if (k === "save") iySaveVol(IYCUR, b);
  else if (k === "find") { const a = IYCUR, sp = b.querySelector("span"); try { const ok = await iyFindNew(a, m => sp.textContent = m); if (ok) iyGo(a); else sp.textContent = "Not published yet. Try again in a few days."; } catch (err) { sp.textContent = "Couldn't reach Dirshu's site."; } }
});
// swipe between amudim (left = next, right = previous), and tap a page to zoom
document.addEventListener("touchstart", e => { const p = e.target.closest?.(".iyPages"); if (p && e.touches.length === 1) p._t = [e.touches[0].clientX, e.touches[0].clientY, Date.now()]; }, { passive: true });
document.addEventListener("touchend", e => {
  const p = e.target.closest?.(".iyPages"); if (!p || !p._t || !IYCUR || p.classList.contains("z")) return;
  const [x, y, t] = p._t, dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y; p._t = null;
  if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy) && Date.now() - t < 600) { const s = iyStep(IYCUR, dx < 0 ? 1 : -1); if (s) iyGo(s); }
}, { passive: true });
document.addEventListener("click", e => { const im = e.target.closest?.(".iyPages img"); if (im) { const p = im.parentElement, r = im.getBoundingClientRect(), fy = (e.clientY - r.top) / r.height, fx = (e.clientX - r.left) / r.width; p.classList.toggle("z"); if (p.classList.contains("z")) { p.scrollLeft = fx * p.scrollWidth - p.clientWidth / 2; im.scrollIntoView({ block: "nearest" }); p.scrollTop = im.offsetTop + fy * im.offsetHeight - p.clientHeight / 2; } } });
