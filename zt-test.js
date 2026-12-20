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
          const names = txt.split(/[,،]/).map(s => s.replace(/[*:]/g, "").replace(/\s+/g, " ").trim()).filter(s => s && /[א-תA-Za-z]/.test(s));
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
  for (let i = 0; i < items.length; ) {
    if (ltr(items[i])) { let j = i; while (j + 1 < items.length && (ltr(items[j + 1]) || (/^[.\-:/&']$/.test(items[j + 1].s) && j + 2 < items.length && ltr(items[j + 2])))) j++;
      const run = items.slice(i, j + 1).reverse(); let t = ""; run.forEach((o, k) => { if (k) { const p = run[k - 1]; t += o.x - (p.x + p.w) > 1.2 ? " " : ""; } t += o.s; });
      parts.push({ s: t, x: run[0].x, w: run[run.length - 1].x + run[run.length - 1].w - run[0].x }); i = j + 1; }
    else parts.push(items[i++]);
  }
  let s = ""; parts.forEach((o, i) => { if (i) { const p = parts[i - 1]; s += p.x - (o.x + o.w) > 1.2 ? " " : ""; } s += o.s; });
  return s.replace(/[()]/g, c => c === "(" ? ")" : "(").replace(/\s+/g, " ").trim();
}
