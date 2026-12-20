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
  const out = {}; // rd -> [{m (minutes), type, names, star}]
  const isTime = s => /^\d{1,2}\.\d{2}$/.test(s);
  for (const pg of pages) {
    const it = pg.items.map(o => ({ ...o, s: o.s.trim() })).filter(o => o.s);
    const group = (arr, tol) => { const g = []; for (const o of [...arr].sort((a, b) => a.y - b.y || b.x - a.x)) { const last = g[g.length - 1]; const near = last && Math.abs(last.y - o.y) <= tol && last.items.some(q => Math.abs((q.x + q.w / 2) - (o.x + o.w / 2)) < 90); if (near) last.items.push(o); else g.push({ y: o.y, items: [o] }); } return g.map(x => { x.items.sort((a, b) => b.x - a.x); x.xL = Math.min(...x.items.map(q => q.x)); x.xR = Math.max(...x.items.map(q => q.x + q.w)); x.xc = (x.xL + x.xR) / 2; x.text = joinT(x.items); return x; }); };
    const heads = group(it.filter(o => o.f >= 15.6), 4).filter(h => /פ/.test(h.text));
    const titles = group(it.filter(o => o.f >= 14.6 && o.f < 15.6), 4).filter(t => /[א-ת]{2}/.test(t.text));
    const body = it.filter(o => o.f < 13);
    for (const t of titles) {
      // its column: halfway to the titles beside it in the same row; down to the next title below
      const row = titles.filter(u => Math.abs(u.y - t.y) < 12).sort((a, b) => b.xc - a.xc), i = row.indexOf(t);
      const xR = i > 0 ? (row[i - 1].xc + t.xc) / 2 : pg.w, xL = i < row.length - 1 ? (row[i + 1].xc + t.xc) / 2 : 0;
      const below = titles.filter(u => u.y > t.y + 12 && u.xc > xL && u.xc < xR).sort((a, b) => a.y - b.y)[0];
      const yB = below ? below.y - 4 : pg.h;
      const above = heads.filter(h => h.y < t.y);
      const hy = Math.max(...above.map(h => h.y)), head = above.filter(h => Math.abs(h.y - hy) < 6).sort((a, b) => Math.abs(a.xc - t.xc) - Math.abs(b.xc - t.xc))[0];
      if (!head) continue;
      const S = zShabbos(head.text.replace(/^.*?פ\s*'?\s*/, ""), nearRd); if (S == null) continue;
      const tt = t.text, maariv = /מעריב/.test(tt);
      let days = null, type = maariv ? "maariv" : "mincha";
      const fastRd = () => { for (let d = S - 6; d <= S; d++) if (events(d).kind === "fast") return d; return null; };
      if (/ערב שבת/.test(tt)) days = [S - 1];
      else if (/שבת/.test(tt) && !/מוצאי/.test(tt)) days = [S], type = maariv ? "maariv" : "mincha";
      else if (/מוצאי שבת|מוצש/.test(tt)) days = [S];
      else if (/בחול/.test(tt)) { const lim = /\(/.test(tt) ? zDays(tt.slice(tt.indexOf("("))) : [0, 1, 2, 3, 4]; days = lim.map(w => S - 6 + w); }
      else if (/תענית|צום|עשרה|טבת|אסתר|גדלי|תמוז|באב/.test(tt)) { const f = fastRd(); if (f != null) days = [f]; }
      if (!days) continue;
      const special = !/בחול|שבת/.test(tt);
      // lines of this column
      const mine = body.filter(o => o.x + o.w / 2 > xL && o.x + o.w / 2 < xR && o.y > t.y + 4 && o.y < yB);
      const lines = []; for (const o of mine.sort((a, b) => a.y - b.y || b.x - a.x)) { const l = lines[lines.length - 1]; if (l && Math.abs(l.y - o.y) <= 2.5) l.items.push(o); else lines.push({ y: o.y, items: [o] }); }
      let cur = null; const entries = [];
      for (const l of lines) {
        l.items.sort((a, b) => b.x - a.x); const text = joinT(l.items);
        if (/שקיעה|נאכט|הדלקת|קטנה|גדולה|זמן|לז"נ|לע"נ|עמוד יומי|ברורה|מנחה מעריב/.test(text)) { cur = null; continue; }
        const first = l.items[0], m = text.match(/^\*?\s*(\d{1,2})\.(\d{2})\s*\*?\s*(.*)$/);
        if (m && first.x + first.w > xR - 40) { cur = { h: +m[1], mm: +m[2], star: /^\*|^\d+\.\d+\s*\*/.test(text), rest: m[3] }; entries.push(cur); }
        else if (cur) cur.rest += ", " + text;
      }
      // a line can hold more times further along ("11.00 בית ישכר דוב 11.20 11.40"): each gets the names after it, else the nearest names
      const split = []; for (const e of entries) {
        const bits = e.rest.split(/\s*\b(\d{1,2})\.(\d{2})\b\s*/); const chunks = [{ h: e.h, mm: e.mm, rest: bits[0] }];
        for (let k = 1; k + 2 < bits.length + 1; k += 3) chunks.push({ h: +bits[k], mm: +bits[k + 1], rest: bits[k + 2] || "" });
        const named = chunks.map(c => /[א-תA-Za-z]/.test(c.rest));
        chunks.forEach((c, k) => { if (!named[k]) { let j = k + 1; while (j < chunks.length && !named[j]) j++; if (j >= chunks.length) { j = k - 1; while (j >= 0 && !named[j]) j--; } if (j >= 0 && j < chunks.length) c.rest = chunks[j].rest; } split.push({ ...e, h: c.h, mm: c.mm, rest: c.rest }); });
      }
      for (const e of split) {
        let hh = e.h; if (hh === 12) hh = type === "maariv" ? 24 : 12; else if (hh < 12) hh += 12;
        // split by day markers: names before any marker are every day of the column
        const parts = []; let rx = /\(([^)]*)\)\s*:?/g, last = 0, curDays = null, mm;
        while ((mm = rx.exec(e.rest))) { parts.push([curDays, e.rest.slice(last, mm.index)]); curDays = zDays(mm[1]); last = rx.lastIndex; }
        parts.push([curDays, e.rest.slice(last)]);
        for (const [dset, txt] of parts) {
          const names = txt.split(/[,،]/).map(s => s.replace(/[*:]/g, "").replace(/\s+/g, " ").trim()).filter(s => s && /[א-תA-Za-z]/.test(s));
          if (!names.length) continue;
          for (const d of days) {
            if (dset && !dset.includes(dow(d))) continue;
            (out[d] ||= []).push({ m: hh * 60 + e.mm, type, names, star: e.star || /\*/.test(txt), special });
          }
        }
      }
    }
  }
  // a fast day's own column replaces the ordinary weekday times of that type
  for (const d in out) { const sp = new Set(out[d].filter(x => x.special).map(x => x.type)); out[d] = out[d].filter(x => x.special || !sp.has(x.type)).sort((a, b) => a.m - b.m); }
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
