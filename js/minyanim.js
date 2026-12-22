// ---- Golders Green minyan list ("מנין צעטיל", published by GGBH at ggbh.info/Timetable/mincha-times2.pdf) ----
// Reads the PDF's text with positions and turns it into Mincha and Maariv minyanim for each date.
const PAR_HE = ["בראשית", "נח", "לך לך", "וירא", "חיי שרה", "תולדות", "ויצא", "וישלח", "וישב", "מקץ", "ויגש", "ויחי", "שמות", "וארא", "בא", "בשלח", "יתרו", "משפטים", "תרומה", "תצוה", "כי תשא", "ויקהל", "פקודי", "ויקרא", "צו", "שמיני", "תזריע", "מצורע", "אחרי מות", "קדושים", "אמור", "בהר", "בחוקותי", "במדבר", "נשא", "בהעלותך", "שלח", "קרח", "חקת", "בלק", "פנחס", "מטות", "מסעי", "דברים", "ואתחנן", "עקב", "ראה", "שופטים", "כי תצא", "כי תבוא", "נצבים", "וילך", "האזינו"];
const PAR_EN = ["Bereishis", "Noach", "Lech Lecha", "Vayeira", "Chayei Sarah", "Toldos", "Vayeitzei", "Vayishlach", "Vayeishev", "Mikeitz", "Vayigash", "Vayechi", "Shemos", "Va'eira", "Bo", "Beshalach", "Yisro", "Mishpatim", "Terumah", "Tetzaveh", "Ki Sisa", "Vayakhel", "Pekudei", "Vayikra", "Tzav", "Shemini", "Tazria", "Metzora", "Acharei Mos", "Kedoshim", "Emor", "Behar", "Bechukosai", "Bamidbar", "Naso", "Behaaloscha", "Shelach", "Korach", "Chukas", "Balak", "Pinchas", "Mattos", "Masei", "Devarim", "Vaeschanan", "Eikev", "Re'eh", "Shoftim", "Ki Seitzei", "Ki Savo", "Nitzavim", "Vayeilech", "Haazinu"];
const zNorm = s => s.replace(/[^א-ת]/g, "").replace(/וו/g, "ו").replace(/יי/g, "י");
// the Shabbos (rd) that reads a parsha named in Hebrew, nearest to the given day
function zShabbos(heName, nearRd) {
  const first = zNorm(heName.split(/[-–]/)[0]); let k = PAR_HE.findIndex(p => zNorm(p) === first);
  if (k < 0) k = PAR_HE.findIndex(p => first.startsWith(zNorm(p)) || zNorm(p).startsWith(first)); if (k < 0) return null;
  let best = null;
  for (let rd = nearRd - 21; rd <= nearRd + 35; rd++) if (dow(rd) === 6 && (parsha(rd) || "").split("–")[0] === PAR_EN[k]) { if (best == null || Math.abs(rd - nearRd) < Math.abs(best - nearRd)) best = rd; }
  return best;
}
const zDays = s => { // "(ב - ה)" -> [1..4]; "(א ב ג)" -> [0,1,2]; letters are days of the week from Sunday
  const L = "אבגדהו", m = s.replace(/[^אבגדהו\-]/g, "");
  if (m.includes("-")) { const [a, b] = m.split("-"); const out = []; for (let i = L.indexOf(a[0]); i <= L.indexOf(b[0]); i++) out.push(i); return out; }
  return [...m].map(c => L.indexOf(c)).filter(i => i >= 0);
};
function zParse(pages, nearRd) {
  const out = {}; // rd -> [{m (minutes), type, names, star, special}]
  for (const pg of pages) {
    const it = pg.items.map(o => ({ ...o, s: o.s.trim() })).filter(o => o.s);
    const group = (arr, tol) => { const g = []; for (const o of [...arr].sort((a, b) => a.y - b.y || b.x - a.x)) { const last = g[g.length - 1]; const near = last && Math.abs(last.y - o.y) <= tol && last.items.some(q => Math.abs((q.x + q.w / 2) - (o.x + o.w / 2)) < 90); if (near) last.items.push(o); else g.push({ y: o.y, items: [o] }); } return g.map(x => { x.items.sort((a, b) => b.x - a.x); x.xL = Math.min(...x.items.map(q => q.x)); x.xR = Math.max(...x.items.map(q => q.x + q.w)); x.xc = (x.xL + x.xR) / 2; x.text = joinT(x.items); return x; }); };
    const heads = group(it.filter(o => o.f >= 15.6), 4).filter(h => /פ/.test(h.text));
    const titles = group(it.filter(o => o.f >= 14.6 && o.f < 15.6), 4).filter(t => /[א-ת]{2}/.test(t.text));
    if (!titles.length || !heads.length) continue;
    const body = it.filter(o => o.f < 13);
    // the page's columns: those of the top row of titles
    const y0 = Math.min(...titles.map(t => t.y)), top = titles.filter(t => t.y - y0 < 12).sort((a, b) => b.xc - a.xc);
    const cols = top.map((t, i) => ({ xc: t.xc, xR: i ? (top[i - 1].xc + t.xc) / 2 : pg.w, xL: i < top.length - 1 ? (top[i + 1].xc + t.xc) / 2 : 0 }));
    const colW = pg.w / cols.length, colOf = x => cols.findIndex(c => x >= c.xL && x < c.xR);
    const hy = Math.min(...heads.filter(h => h.y < y0).map(h => h.y)), hrow = heads.filter(h => h.y < y0 && Math.abs(h.y - hy) < 6);
    cols.forEach(c => { const h = [...hrow].sort((a, b) => Math.abs(a.xc - c.xc) - Math.abs(b.xc - c.xc))[0]; c.S = h ? zShabbos(h.text.replace(/^.*?פ\s*'?\s*/, ""), nearRd) : null; });
    // which columns each title heads: the columns it is nearest to among the titles of its row
    for (const t of titles) { const row = titles.filter(u => Math.abs(u.y - t.y) < 12); t.cols = cols.map((c, i) => i).filter(i => [...row].sort((a, b) => Math.abs(a.xc - cols[i].xc) - Math.abs(b.xc - cols[i].xc))[0] === t && Math.abs(t.xc - cols[i].xc) < colW * 0.75); }
    const daysFor = (tt, S) => {
      if (S == null) return null;
      if (/ערב שבת/.test(tt)) return [S - 1];
      if (/מוצאי שבת|מוצש/.test(tt)) return [S];
      if (/שבת/.test(tt)) return [S];
      if (/בחול/.test(tt)) { const lim = /\(/.test(tt) ? zDays(tt.slice(tt.indexOf("("))) : [0, 1, 2, 3, 4]; return lim.map(w => S - 6 + w); }
      if (/תענית|צום|עשרה|טבת|אסתר|גדלי|תמוז|באב/.test(tt)) { for (let d = S - 6; d <= S; d++) if (events(d).kind === "fast") return [d]; }
      return null;
    };
    for (const t of titles) {
      if (!t.cols.length) continue;
      const tt = t.text, type = /מעריב/.test(tt) ? "maariv" : "mincha", special = !/בחול|שבת/.test(tt);
      const below = titles.filter(u => u.y > t.y + 12 && u.cols.some(i => t.cols.includes(i))).sort((a, b) => a.y - b.y)[0], yB = below ? below.y - 4 : pg.h;
      const xR = Math.max(...t.cols.map(i => cols[i].xR)), xL = Math.min(...t.cols.map(i => cols[i].xL));
      const mine = body.filter(o => o.x + o.w / 2 > xL && o.x + o.w / 2 < xR && o.y > t.y + 4 && o.y < yB);
      const lines = []; for (const o of mine.sort((a, b) => a.y - b.y || b.x - a.x)) { const l = lines[lines.length - 1]; if (l && Math.abs(l.y - o.y) <= 2.5) l.items.push(o); else lines.push({ y: o.y, items: [o] }); }
      const entries = [], cur = {}; // cur: the entry each column is in the middle of
      for (const l of lines) {
        // split the line at the columns it crosses; a piece that starts with a time at its column's edge starts an entry
        const segs = t.cols.map(i => ({ i, items: l.items.filter(o => colOf(o.x + o.w / 2) === i).sort((a, b) => b.x - a.x) })).filter(g => g.items.length);
        const starts = segs.filter(g => { const tx = joinT(g.items); return /^\*?\s*\d{1,2}\.\d{2}/.test(tx) && g.items[0].x + g.items[0].w > cols[g.i].xR - 40; });
        let open = null;
        for (const g of segs) {
          const text = joinT(g.items);
          if (/שקיעה|נאכט|הדלקת|קטנה|גדולה|זמן|לז"נ|לע"נ|עמוד יומי|ברורה|מנחה מעריב|\bv\d/.test(text)) { open = null; cur[g.i] = null; continue; }
          const m = starts.includes(g) && text.match(/^\*?\s*(\d{1,2})\.(\d{2})\s*\*?\s*(.*)$/);
          if (m) { open = { h: +m[1], mm: +m[2], star: /^\*|^\d+\.\d+\s*\*/.test(text), rest: m[3], cols: starts.length > 1 ? [g.i] : t.cols }; entries.push(open); cur[g.i] = open; }
          else if (open) open.rest += " " + text;
          else if (cur[g.i]) cur[g.i].rest += ", " + text;
        }
      }
      // a line can hold more times further along ("11.00 בית ישכר דוב 11.20 11.40"): each gets the names after it, else the nearest names
      const split = []; for (const e of entries) {
        const bits = e.rest.split(/\s*\b(\d{1,2})\.(\d{2})\b\s*/); const chunks = [{ h: e.h, mm: e.mm, rest: bits[0] }];
        for (let k = 1; k + 1 < bits.length; k += 3) chunks.push({ h: +bits[k], mm: +bits[k + 1], rest: bits[k + 2] || "" });
        const named = chunks.map(c => /[א-תA-Za-z]/.test(c.rest));
        chunks.forEach((c, k) => { if (!named[k]) { let j = k + 1; while (j < chunks.length && !named[j]) j++; if (j >= chunks.length) { j = k - 1; while (j >= 0 && !named[j]) j--; } if (j >= 0 && j < chunks.length) c.rest = chunks[j].rest; } split.push({ ...e, h: c.h, mm: c.mm, rest: c.rest }); });
      }
      for (const e of split) {
        let hh = e.h; if (hh === 12) hh = type === "maariv" ? 24 : 12; else if (hh < 12) hh += 12;
        const days = [...new Set(e.cols.flatMap(i => daysFor(tt, cols[i].S) || []))];
        // names before a day marker are every day of the column; a marker such as (ב - ה) holds for the names after it
        const parts = []; let rx = /\(([^)]*)\)\s*:?/g, last = 0, curDays = null, mm;
        while ((mm = rx.exec(e.rest))) { parts.push([curDays, e.rest.slice(last, mm.index)]); curDays = zDays(mm[1]); last = rx.lastIndex; }
        parts.push([curDays, e.rest.slice(last)]);
        for (const [dset, txt] of parts) {
          const names = txt.split(/[,،]/).flatMap(s => s.split(/(?<=[א-ת"'״])\s+(?=(?:\d+\s+)?[A-Za-z])/)) // a Hebrew name followed by an English one is two shuls
            .map(s => s.replace(/[*:]/g, "").replace(/\s+/g, " ").trim()).filter(s => s && /[א-תA-Za-z]/.test(s));
          if (!names.length) continue;
          for (const d of days) { if (dset && !dset.includes(dow(d))) continue; (out[d] ||= []).push({ m: hh * 60 + e.mm, type, names, star: e.star || /\*/.test(txt), special }); }
        }
      }
    }
  }
  // a fast day's own column replaces the ordinary weekday times of that type; merge minyanim at the same time
  for (const d in out) {
    const sp = new Set(out[d].filter(x => x.special).map(x => x.type)), keep = out[d].filter(x => x.special || !sp.has(x.type)), by = {};
    for (const x of keep) { const k = x.m + x.type; if (by[k]) { for (const n of x.names) if (!by[k].names.includes(n)) by[k].names.push(n); by[k].star ||= x.star; } else by[k] = { ...x, names: [...x.names] }; }
    out[d] = Object.values(by).sort((a, b) => a.m - b.m);
  }
  return out;
}
function joinT(items) {
  // the PDF stores right-to-left text visually: runs of Latin letters and digits come out backwards ("Walk Green 23", "40" "." "4"), and brackets mirrored
  const ltr = o => !/[א-ת]/.test(o.s) && /[A-Za-z0-9]/.test(o.s), parts = [];
  items = [...items].sort((a, b) => b.x - a.x); // right to left, as the line reads
  for (let i = 0; i < items.length; ) {
    if (ltr(items[i])) { let j = i; while (j + 1 < items.length && (ltr(items[j + 1]) || (/^[.\-:/&']$/.test(items[j + 1].s) && j + 2 < items.length && ltr(items[j + 2])))) j++;
      const run = items.slice(i, j + 1).sort((a, b) => a.x - b.x); /* left to right, whatever order the PDF stored them in */ let t = ""; run.forEach((o, k) => { if (k) { const p = run[k - 1]; t += o.x - (p.x + p.w) > 1.2 ? " " : ""; } t += o.s; });
      parts.push({ s: t, x: run[0].x, w: run[run.length - 1].x + run[run.length - 1].w - run[0].x }); i = j + 1; }
    else parts.push(items[i++]);
  }
  // a wide gap next to an English name is a shul of its own with no comma ("בית שמואל, ברידזש ליין   23 Green Walk")
  let s = ""; parts.forEach((o, i) => { if (i) { const p = parts[i - 1], g = p.x - (o.x + o.w); s += g > 12 && (ltr(o) || ltr(p)) && /[א-תA-Za-z]/.test(p.s) && /[א-תA-Za-z]/.test(o.s) ? ", " : g > 1.2 ? " " : ""; } s += o.s; });
  return s.replace(/[()]/g, c => c === "(" ? ")" : "(").replace(/\s+/g, " ").trim();
}

// ---- Davening times: the Golders Green minyan list (Mincha and Maariv), read from the weekly PDF ----
// The PDF comes through the app's relay; the parsed list is kept on the phone so it works offline.
const DAV_SRC = IY_RELAY + "?g=mincha-times2.pdf", DAV_KEY = "luach-davening";
let DAV = null, DAVLOAD = null;
function davCached() { if (S.minSrc === "lh") return lhCached(); if (!DAV) DAV = ldGet(DAV_KEY, null); return DAV; }
const davKind = (t, rd) => t === "shacharis" ? "Shacharis" : t === "maariv" ? (dow(rd) === 6 ? "Maariv · Motzei Shabbos" : "Maariv") : dow(rd) === 5 ? "Mincha and Kabbolas Shabbos" : "Mincha";
async function davItems(doc) {
  const P = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const p = await doc.getPage(i), vp = p.getViewport({ scale: 1 }), t = await p.getTextContent();
    P.push({ w: vp.width, h: vp.height, items: t.items.filter(x => x.str.trim()).map(x => ({ x: x.transform[4], y: vp.height - x.transform[5], s: x.str, w: x.width, f: Math.hypot(x.transform[0], x.transform[1]) })) });
  }
  return P;
}
async function davLoad(force) {
  if (S.minSrc === "lh") return lhLoad(force);
  const c = davCached();
  if (!force && c && Date.now() - c.at < 4 * 36e5) return c;
  if (!navigator.onLine) return c;
  if (DAVLOAD) return DAVLOAD;
  DAVLOAD = (async () => {
    const r = await fetch(DAV_SRC, { cache: "no-store" }); if (!r.ok) throw new Error("Couldn't fetch the list");
    const buf = await r.arrayBuffer(), lib = await pdfjs();
    const doc = await lib.getDocument({ data: buf.slice(0) }).promise, pages = await davItems(doc); doc.destroy();
    const days = zParse(pages, todayRd);
    if (!Object.keys(days).length) throw new Error("Couldn't read the list");
    const old = davCached()?.days || {}, keep = {};
    for (const d in old) if (+d >= todayRd - 42) keep[d] = old[d];
    DAV = { at: Date.now(), updated: r.headers.get("Last-Modified") || "", days: { ...keep, ...days }, upto: Math.max(...Object.keys(days).map(Number)) };
    ldSet(DAV_KEY, DAV);
    try { await iyTx("files", "readwrite", s => s.put(new Blob([buf], { type: "application/pdf" }), "davening.pdf")); } catch (e) {}
    return DAV;
  })().finally(() => { DAVLOAD = null; });
  return DAVLOAD;
}
const davTm = m => { let h = Math.floor(m / 60) % 24; const mm = String(m % 60).padStart(2, "0"); if (S.fmt === "12") h = h % 12 || 12; else h = String(h).padStart(2, "0"); return h + ":" + mm; };
// one spelling for each shul (the sheet shortens some names in places)
const DAV_NAMES = [[/^ב'?\s*ישכר דוב$/, "בית ישכר דוב"], [/^ק'\s*אהל משה$/, "קהילת אהל משה"], [/^ג"ג ב"ה$/, "ג״ג ב״ה"], [/^(Walk|Green)\b.*\b23\b.*/i, "23 Green Walk"], [/^23 Green W(al)?k$/i, "23 Green Walk"], [/Finchley Road 845|^845 Finchley Road$/i, "845 Finchley Road"]];
const davName = n => { for (const [re, to] of DAV_NAMES) if (re.test(n)) return to; return n; };
let davMode = "next", davAllNext = false;
const davFavs = () => S.davFav || [];
const davNow = () => { const p = {}; for (const { type, value } of new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date())) p[type] = +value; return p.hour * 60 + p.minute; };
// a day the sheet doesn't cover yet: the same weekday from the latest week it does cover, marked as an estimate
function davGuess(rd) {
  const c = davCached(); if (!c || c.days[rd] || dow(rd) === 6 || events(rd).kind === "fast" || events(rd).kind === "yt") return null;
  for (let d = rd - 7; d >= rd - 35; d -= 7) if (c.days[d] && !c.days[d].some(x => x.special)) return { from: d, list: c.days[d] };
  return null;
}
function davDay(rd) { // the day's minyanim with tidy names, and only my shuls when that filter is on
  const c = davCached(); let raw = c && c.days[rd]; if (!raw) { const g = davGuess(rd); raw = g && g.list; } if (!raw) return null;
  const fav = davFavs(), only = S.davMine && fav.length;
  return raw.map(x => ({ ...x, names: [...new Set(x.names.map(davName))] })).map(x => only ? { ...x, names: x.names.filter(n => fav.includes(n)) } : x).filter(x => x.names.length);
}
function davRow(x, rd, mins, live) {
  const fav = davFavs(), z = Z(rd), sk = Math.floor((z.shkia - msOf(rd)) / 6e4) + new Date(z.shkia).getTimezoneOffset() * 0;
  const skM = (() => { const p = {}; for (const { type, value } of new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date(z.shkia))) p[type] = +value; return p.hour * 60 + p.minute; })();
  const after = x.type === "mincha" && x.m > skM;
  const names = [...x.names].sort((a, b) => (fav.includes(b) - fav.includes(a)));
  return `<div class="dvr${live && x.m < mins - 1 ? " past" : ""}"><b>${davTm(x.m)}</b><span class="dvn">${names.map(n => `<button class="dvc${fav.includes(n) ? " fav" : ""}" data-shul="${esc(n)}" aria-label="${esc(n)}${fav.includes(n) ? ", one of my shuls" : ""}">${fav.includes(n) ? "★ " : ""}${esc(n)}</button>`).join("")}${x.star ? `<small class="dvs" title="Mincha followed by Maariv">+ מעריב</small>` : ""}${after ? `<small class="dvs late">after shkia</small>` : ""}</span></div>`;
}
function davHTML(rd) {
  const c = davCached(), live = rd === todayRd, mins = live ? davNow() : -1, fav = davFavs();
  if (!live && davMode === "all") davMode = "next"; // on other days "Next" already shows the whole day
  const upd = c && c.updated ? new Date(c.updated).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "";
  const lh = S.minSrc === "lh";
  const head = `<div class="dvsrc" role="tablist" aria-label="Minyan list">${[["ggbh", "GGBH sheet"], ["lh", "Luach Hayom"]].map(([k, t]) => `<button role="tab" data-src="${k}" aria-selected="${(lh ? "lh" : "ggbh") === k}">${t}</button>`).join("")}</div>
    <div class="sec dvh">Golders Green / Hendon<span>${upd ? (lh ? "updated " : "list of ") + upd : ""}</span></div>`;
  if (!c) return head + `<p class="gd">${navigator.onLine ? "Loading the minyan list…" : "Open once with a connection to get the minyan list."}</p>`;
  const list = davDay(rd), guess = !c.days[rd] && davGuess(rd);
  const warn = guess ? `<p class="dvwarn">The new minyan list isn't out yet. These are last week's times (${WD[dow(guess.from)]} ${gDate(guess.from).d} ${GM[gDate(guess.from).m]}): check them, as times near shkia move each week.</p>` : "";
  const seg = `<div class="dvseg" role="tablist">${[["next", live ? "Next" : "All"], ...(lh ? [["shacharis", "Shacharis"]] : []), ["mincha", dow(rd) === 5 ? "Mincha · Kabbolas Shabbos" : "Mincha"], ["maariv", "Maariv"], ...(live ? [["all", "All"]] : [])].map(([k, t]) => `<button role="tab" aria-selected="${davMode === k}" data-dvm="${k}">${t}</button>`).join("")}${fav.length ? `<button class="dvmine${S.davMine ? " on" : ""}" data-dvmine="1" aria-pressed="${!!S.davMine}">★ My shuls</button>` : ""}</div>`;
  if (!list || !list.length) {
    const why = S.davMine && fav.length && c.days[rd]?.length ? "None of your shuls are on the list for this day." : dow(rd) === 6 ? (S.minSrc === "lh" ? "Luach Hayom hasn't put up this Shabbos's minyanim yet." : "Shabbos times are in the full list.") : "The current minyan list doesn't cover this day yet.";
    return head + seg + `<p class="gd">${why}</p><div class="dvf"><span></span><button class="lk" id="davWeek">All days ›</button></div>`;
  }
  let rows, hero = "";
  if (davMode === "next" && live) {
    const up = list.filter(x => x.m >= mins - 1);
    if (up.length) { const n = up[0], d = n.m - mins; hero = `<div class="dvhero"><small>Next ${davKind(n.type, rd)}</small><b>${davTm(n.m)}</b><span>${d <= 0 ? "now" : d < 60 ? "in " + d + " min" : "in " + Math.floor(d / 60) + " h " + (d % 60) + " min"}</span><em class="he">${esc(n.names.join(" · "))}</em></div>`; }
    else { const t = davDay(rd + 1); hero = t && t.length ? `<div class="dvhero"><small>No more minyanim today · tomorrow first</small><b>${davTm(t[0].m)}</b><span></span><em class="he">${esc(t[0].names.join(" · "))}</em></div>` : `<p class="gd">No more minyanim today on the list.</p>`; }
    rows = davAllNext ? list : up.slice(1, 9);
  } else rows = davMode === "next" || davMode === "all" ? list : list.filter(x => x.type === davMode);
  let lastT = ""; const body = rows.map(x => { const lab = x.type !== lastT && (davMode === "next" || davMode === "all") ? `<div class="dvt">${davKind(x.type, rd)}</div>` : ""; lastT = x.type; return lab + davRow(x, rd, mins, live); }).join("");
  return head + warn + seg + hero + `<div class="dvl">${body || (hero ? "" : `<p class="gd">None for this day.</p>`)}</div>
    <div class="dvf">${davMode === "next" && live ? `<button class="lk" id="davMore">${davAllNext ? "Next only" : "Whole day (" + list.length + ")"}</button>` : "<span></span>"}<button class="lk" id="davWeek">All days ›</button></div>
    ${fav.length ? "" : `<p class="dvtip">Tip: tap a shul to make it one of yours; then "My shuls" shows just those.</p>`}`;
}
async function fillDav(rd) {
  const box = $("davTimes"); if (!box) return;
  box.innerHTML = davHTML(rd);
  try { const before = davCached()?.at; await davLoad(); if ($("davTimes") && davCached()?.at !== before) $("davTimes").innerHTML = davHTML(rd); }
  catch (e) { if (!davCached() && $("davTimes")) $("davTimes").innerHTML = `<div class="sec dvh">Minyanim · Golders Green</div><p class="gd">Couldn't get the minyan list just now.</p>`; }
}
// keep today's countdown current: redraw just after each minute turns, and straight away when the app comes back to the front
const davTick = () => { const b = $("davTimes"); if (b && S.view === "min" && sel === todayRd && !document.hidden) b.innerHTML = davHTML(sel); };
const davEveryMinute = () => setTimeout(() => { davTick(); davEveryMinute(); }, 60000 - Date.now() % 60000 + 250);
davEveryMinute();
document.addEventListener("visibilitychange", () => { if (!document.hidden) davTick(); });
function davWeek() {
  let ov = $("iyOv"); if (!ov) { ov = document.createElement("div"); ov.id = "iyOv"; document.body.appendChild(ov); history.pushState({ iy: 1 }, ""); }
  IYCUR = { dav: 1 };
  const c = davCached(), days = c ? Object.keys(c.days).map(Number).filter(d => d >= todayRd).sort((a, b) => a - b) : [];
  const dayBlock = d => { const g = gDate(d), ev = events(d), list = davDay(d) || [];
    return `<section class="dvday"><h3>${WD[dow(d)]} ${g.d} ${GM[g.m]}<span class="he">${hebStr(ev.h)}${ev.ev.length ? " · " + ev.ev.map(esc).join(" · ") : ""}</span></h3>${["shacharis", "mincha", "maariv"].map(t => { const r = list.filter(x => x.type === t); return r.length ? `<div class="dvt">${davKind(t, d)}</div>` + r.map(x => davRow(x, d, -1, false)).join("") : ""; }).join("") || `<p class="gd">No minyanim for this day on the list.</p>`}</section>`; };
  ov.innerHTML = `<div class="iyBar"><button class="ib" data-iy="x" aria-label="Close">×</button><div class="iyT"><b>Minyanim</b><span>Golders Green${c && c.updated ? " · list of " + new Date(c.updated).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : ""}</span></div></div>
    <div class="iyPages dvweek">${days.length ? days.map(dayBlock).join("") : `<p class="iyLoad">No list yet.</p>`}<p class="dvfoot">${S.minSrc === "lh" ? `<button class="lk" id="lhSite">Luach Hayom website ›</button>` : `<button class="lk" id="davPdf">Original sheet (PDF)</button>`}</p></div>`;
}
async function davPdf() {
  let ov = $("iyOv"); if (!ov) { ov = document.createElement("div"); ov.id = "iyOv"; document.body.appendChild(ov); history.pushState({ iy: 1 }, ""); }
  IYCUR = { dav: 1 };
  ov.innerHTML = `<div class="iyBar"><button class="ib" data-iy="x" aria-label="Close">×</button><div class="iyT"><b>Minyan list</b><span>Golders Green</span></div></div><div class="iyPages"><p class="iyLoad">Loading…</p></div>`;
  const box = ov.querySelector(".iyPages");
  try {
    let blob = null; try { await davLoad(); blob = await iyTx("files", "readonly", s => s.get("davening.pdf")); } catch (e) {}
    if (!blob) throw new Error("no file");
    const doc = await (await pdfjs()).getDocument({ data: await blob.arrayBuffer() }).promise; box.innerHTML = "";
    for (let i = 1; i <= doc.numPages; i++) {
      const p = await doc.getPage(i), vp0 = p.getViewport({ scale: 1 }), vp = p.getViewport({ scale: 1400 / vp0.width }), cv = document.createElement("canvas");
      cv.width = vp.width; cv.height = vp.height; const cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height);
      await p.render({ canvasContext: cx, viewport: vp }).promise; const im = new Image(); im.src = cv.toDataURL("image/jpeg", 0.85); im.alt = "Minyan list, page " + i; box.appendChild(im);
    }
  } catch (e) { box.innerHTML = `<div class="iyMsg"><p>Couldn't load the minyan list${navigator.onLine ? "" : " (no connection)"}.</p></div>`; }
}
document.addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t || !t.closest("#davTimes, #iyOv")) return;
  const redraw = () => { if ($("davTimes")) $("davTimes").innerHTML = davHTML(sel); if ($("iyOv")?.querySelector(".dvweek")) { const y = $("iyOv").querySelector(".iyPages").scrollTop; davWeek(); $("iyOv").querySelector(".iyPages").scrollTop = y; } };
  if (t.id === "davMore") { davAllNext = !davAllNext; redraw(); }
  else if (t.id === "davPdf") davPdf();
  else if (t.id === "davWeek") davWeek();
  else if (t.dataset.src) { S.minSrc = t.dataset.src === "lh" ? "lh" : ""; save(); davMode = "next"; redraw(); fillDav(sel); }
  else if (t.id === "lhSite") window.open("https://minyan.luachhayom.com/", "_blank", "noopener");
  else if (t.dataset.dvm) { davMode = t.dataset.dvm; redraw(); }
  else if (t.dataset.dvmine) { S.davMine = !S.davMine; save(); redraw(); }
  else if (t.dataset.shul) { const n = t.dataset.shul, f = davFavs(); S.davFav = f.includes(n) ? f.filter(x => x !== n) : [...f, n]; if (!S.davFav.length) S.davMine = false; save(); redraw(); }
});

// ---- Luach Hayom's minyan list (minyan.luachhayom.com, via the relay): times worked out per day as their site does ----
// Fixed times, or minutes from sunrise/sunset (sun at 51.57N 0.07W, 0.833°), R"T = sunset + 72, Mincha gedolah = chatzos + the
// larger of 30 min and half an hour of the 72-minute day. Erev Shabbos and Shabbos use their weekly special lists when given.
const LH_KEY = "luach-lh";
let LH = null, LHLOAD = null, LHVIEW = null;
const lhRaw = () => LH || (LH = ldGet(LH_KEY, null));
const lhMin = (ms) => { const p = {}; for (const { type, value } of new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23" }).formatToParts(new Date(ms))) p[type] = +value; return p.hour * 60 + p.minute + p.second / 60; };
function lhSeason(d, rd) { const g = gDate(rd), iso = `${g.y}-${String(g.m + 1).padStart(2, "0")}-${String(g.d).padStart(2, "0")}`;
  const s = (d.meta?.seasons || []).find(x => x.from <= iso && iso <= x.to); return s ? s.id : (lhIsDst(rd) ? "summer" : "winter"); }
const lhIsDst = rd => new Date(msOf(rd) + 12 * 36e5).toLocaleString("en-GB", { timeZone: "Europe/London", timeZoneName: "short" }).includes("BST");
function lhTime(w, ctx) {
  if (!w) return null;
  if (w.type === "fixed" && w.time) { const [h, m] = w.time.split(":").map(Number); return h * 60 + m; }
  if (w.type === "sunset") return Math.round(ctx.set + (w.offset || 0));
  if (w.type === "rabbeinu_tam") return Math.round(ctx.set + ctx.rt + (w.offset || 0));
  if (w.type === "sunrise") return Math.round(ctx.rise + (w.offset || 0));
  if (w.type === "tzeis") return Math.round(ctx.tz + (w.offset || 0));
  if (w.type === "mincha_gedola") return Math.floor(ctx.noon + Math.max(30, (ctx.set - ctx.rise + 144) / 24));
  return null; // "text" (e.g. בזמנו): no clock time
}
function lhDay(d, sp, rd) {
  const z = zmanim(rd, 51.57, -0.07), ctx = { rise: Math.round(lhMin(z.netz)), set: Math.round(lhMin(z.shkia)), noon: Math.round(lhMin(z.chatzos)), tz: Math.round(lhMin(z.tzeis)), /* whole minutes, as their site */ rt: d.meta?.rabbeinu_tam_minutes_after_sunset || 72 };
  const place = id => d.places[id] || Object.values(d.places).find(p => p.label === id || p.name_en === id);
  const gg = id => place(id)?.area === "golders-green";
  const name = id => { const p = place(id); return p ? (p.label || p.name_en || id) : id; };
  const wd = dow(rd), season = lhSeason(d, rd), L = (sp && sp.lists) || d.special?.lists || {}, out = [];
  const fromList = (key, type) => (L[key] || []).filter(x => gg(x.place)).forEach(x => { const m = x.time ? lhTime({ type: "fixed", time: x.time }, ctx) : lhTime(x.when, ctx); if (m != null) out.push({ type, m, names: [name(x.place)], special: 1 }); });
  if (wd === 6) { fromList("shabbos_shacharis", "shacharis"); fromList("shabbos_mincha", "mincha"); fromList("motzash_maariv", "maariv"); }
  else {
    const friM = wd === 5 && (L.friday_mincha || []).some(x => gg(x.place)), friE = wd === 5 && (L.friday_maariv || []).some(x => gg(x.place));
    for (const m of d.minyanim) {
      if (!gg(m.place) || (m.season && m.season !== season) || (m.days && !m.days.includes(wd))) continue;
      const type = m.kind || "mincha"; if ((friM && type === "mincha") || (friE && type === "maariv")) continue;
      const t = lhTime(m.when, ctx); if (t == null) continue;
      out.push({ type, m: t, names: [name(m.place)], note: m.update_en || m.note_en || "" });
    }
    if (friM) fromList("friday_mincha", "mincha"); if (friE) fromList("friday_maariv", "maariv");
  }
  // one row per time and kind, with every shul at that time
  const rows = {}; for (const x of out) { const k = x.type + x.m; (rows[k] = rows[k] || { ...x, names: [] }).names.push(...x.names); }
  const order = { shacharis: 0, mincha: 1, maariv: 2 };
  return Object.values(rows).map(x => ({ ...x, names: [...new Set(x.names)] })).sort((a, b) => a.m - b.m || order[a.type] - order[b.type]);
}
function lhCached() {
  const r = lhRaw(); if (!r || !r.data) return null;
  if (LHVIEW && LHVIEW.at === r.at && LHVIEW.from === todayRd) return LHVIEW;
  const days = {}; for (let rd = todayRd - 1; rd <= todayRd + 13; rd++) { if (events(rd).kind === "yt") continue; days[rd] = lhDay(r.data, r.special, rd); }
  return (LHVIEW = { at: r.at, from: todayRd, updated: r.data.meta?.updated || r.data.last_updated || "", days, upto: todayRd + 13 });
}
async function lhLoad(force) {
  const c = lhRaw();
  if (!force && c && Date.now() - c.at < 2 * 36e5) return lhCached();
  if (!navigator.onLine) return lhCached();
  if (LHLOAD) return LHLOAD;
  LHLOAD = (async () => {
    const [d, sp] = await Promise.all([fetch(IY_RELAY + "?lh=data").then(r => { if (!r.ok) throw new Error("lh"); return r.json(); }), fetch(IY_RELAY + "?lh=special").then(r => r.ok ? r.json() : null).catch(() => null)]);
    // keep only what the app uses: the places and minyanim of Golders Green, the seasons and the special lists
    const gg = Object.fromEntries(Object.entries(d.places || {}).filter(([, p]) => p.area === "golders-green").map(([k, p]) => [k, { area: p.area, label: p.label, name_en: p.name_en }]));
    const data = { meta: { seasons: d.meta?.seasons, rabbeinu_tam_minutes_after_sunset: d.meta?.rabbeinu_tam_minutes_after_sunset, updated: d.meta?.updated || d.last_updated }, places: gg,
      minyanim: (d.minyanim || []).filter(m => gg[m.place]), special: d.special && { lists: d.special.lists } };
    LH = { at: Date.now(), data, special: sp && sp.lists ? { lists: sp.lists } : null }; LHVIEW = null; ldSet(LH_KEY, LH);
    return lhCached();
  })().finally(() => { LHLOAD = null; });
  return LHLOAD;
}
