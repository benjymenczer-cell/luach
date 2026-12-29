// ---- molad, Kiddush Levanah, tekufah ----
// Molad (Reingold): moment in days from R.D. epoch, Jerusalem mean time.
function molad(y, m) {
  const yy = m < 7 ? y + 1 : y;
  const me = m - 7 + Math.floor((235 * yy - 234) / 19);
  return EPOCH - 876 / 25920 + me * (29 + 13753 / 25920);
}
// as a JS time (ms, UTC): Jerusalem mean time is UTC + 2h 20m 56.6s (35.2354°E)
const moladMs = (y, m) => (molad(y, m) - 719163) * 864e5 - (35.2354 / 15) * 3600e3;
function moladParts(y, m) { const x = molad(y, m), day = Math.floor(x), f = x - day; const p = Math.round(f * 25920); return { dow: ((day % 7) + 7) % 7, h: Math.floor(p / 1080), min: Math.floor((p % 1080) / 18), ch: (p % 1080) % 18 }; }
// Tekufos (Shmuel): every 91 days 7.5 hours; anchor = Tekufas Teves 5787, 6 Jan 2027 22:30 (as printed in the UOHC luach)
const TEK0 = Date.UTC(2027, 0, 6, 22, 30), TEKSTEP = (91 * 24 + 7.5) * 3600e3, TEKN = ["Teves", "Nisan", "Tammuz", "Tishrei"];
function tekufahOn(rd) { const a = (rd - 719163) * 864e5, b = a + 864e5; const k0 = Math.ceil((a - TEK0) / TEKSTEP); const t = TEK0 + k0 * TEKSTEP; return t < b ? { ms: t, name: TEKN[((k0 % 4) + 4) % 4] } : null; }

// ---- daily learning cycles ----
const DAFS = [["Berachos","ברכות",64],["Shabbos","שבת",157],["Eruvin","עירובין",105],["Pesachim","פסחים",121],["Shekalim","שקלים",22],["Yoma","יומא",88],["Sukkah","סוכה",56],["Beitzah","ביצה",40],["Rosh Hashanah","ראש השנה",35],["Taanis","תענית",31],["Megillah","מגילה",32],["Moed Katan","מועד קטן",29],["Chagigah","חגיגה",27],["Yevamos","יבמות",122],["Kesubos","כתובות",112],["Nedarim","נדרים",91],["Nazir","נזיר",66],["Sotah","סוטה",49],["Gittin","גיטין",90],["Kiddushin","קידושין",82],["Bava Kamma","בבא קמא",119],["Bava Metzia","בבא מציעא",119],["Bava Basra","בבא בתרא",176],["Sanhedrin","סנהדרין",113],["Makkos","מכות",24],["Shevuos","שבועות",49],["Avodah Zarah","עבודה זרה",76],["Horayos","הוריות",14],["Zevachim","זבחים",120],["Menachos","מנחות",110],["Chullin","חולין",142],["Bechoros","בכורות",61],["Arachin","ערכין",34],["Temurah","תמורה",34],["Kerisos","כריתות",28],["Meilah","מעילה",37],["Niddah","נדה",73]];
const SEF_DAF = {"Berachos":"Berakhot","Shabbos":"Shabbat","Taanis":"Taanit","Moed Katan":"Moed_Katan","Rosh Hashanah":"Rosh_Hashanah","Yevamos":"Yevamot","Kesubos":"Ketubot","Bava Kamma":"Bava_Kamma","Bava Metzia":"Bava_Metzia","Bava Basra":"Bava_Batra","Makkos":"Makkot","Shevuos":"Shevuot","Avodah Zarah":"Avodah_Zarah","Horayos":"Horayot","Menachos":"Menachot","Bechoros":"Bekhorot","Kerisos":"Keritot","Shekalim":"Jerusalem_Talmud_Shekalim"};
function dafYomi(rd) {
  const start = rdOf(2020, 0, 5), total = DAFS.reduce((a, x) => a + x[2] - 1, 0);
  let n = ((rd - start) % total + total) % total;
  for (const [e, he, last] of DAFS) {
    if (n < last - 1) { const daf = n + 2; let label = e, heL = he;
      if (e === "Meilah" && daf > 22) { if (daf <= 25) { label = "Kinnim"; heL = "קנים"; } else if (daf <= 33) { label = "Tamid"; heL = "תמיד"; } else { label = "Middos"; heL = "מדות"; } }
      return { e: label, he: heL, daf, tr: e }; }
    n -= last - 1;
  }
}
let MIDX = null;
const mIndex = () => MIDX || (MIDX = fetch("m/index.json").then(r => r.json()));
async function mishnahYomis(rd) {
  const idx = await mIndex(), total = idx.reduce((a, x) => a + x[2].reduce((p, q) => p + q, 0), 0);
  const start = rdOf(1947, 4, 20), day = ((rd - start) % (total / 2) + total / 2) % (total / 2);
  const out = []; let k = day * 2;
  for (let t = 0; t < idx.length && out.length < 2; t++) for (let c = 0; c < idx[t][2].length && out.length < 2; c++) {
    if (k < idx[t][2][c]) { while (out.length < 2 && k < idx[t][2][c]) { out.push({ t, e: idx[t][0], he: idx[t][1], c: c + 1, m: k + 1 }); k++; } k = 0; }
    else k -= idx[t][2][c];
  }
  return out;
}
// ---- Dirshu Amud HaYomi: one amud a day, every day; a masechta ending on an "a" side has no "b" (Dirshu learns Yoma to 88b, Shekalim to 22a) ----
const AMUD_A_END = { Berachos: 1, Eruvin: 1, Shekalim: 1, "Rosh Hashanah": 1, Taanis: 1, Megillah: 1, "Moed Katan": 1, Chagigah: 1, "Bava Metzia": 1, Horayos: 1, Menachos: 1, Chullin: 1, Bechoros: 1, Arachin: 1, Temurah: 1, Niddah: 1 };
const AMUDS = DAFS.map(([e, he, last]) => [e, he, (last - 1) * 2 - (AMUD_A_END[e] ? 1 : 0)]);
function amudYomi(rd) {
  // anchor: Sukkah 2a on Mon 19 Oct 2026 (Dirshu luach; checked to Taanis 4a on 5 Jul 2027)
  const total = AMUDS.reduce((a, x) => a + x[2], 0);
  let before = 0; for (const x of AMUDS) { if (x[0] === "Sukkah") break; before += x[2]; }
  let n = (((rd - rdOf(2026, 9, 19) + before) % total) + total) % total;
  for (const [e, he, cnt] of AMUDS) {
    if (n < cnt) { const daf = 2 + (n >> 1), side = n & 1 ? "b" : "a"; return { e, he, daf, side, tr: e }; }
    n -= cnt;
  }
}

// ---- Dirshu Daf HaYomi B'Halacha: one amud of Mishnah Berurah each Sunday to Thursday, chazarah on Friday and Shabbos ----
// The schedule is a table typed up from Dirshu's luach (by Hebcal, @hebcal/learning, BSD-2-Clause), not a formula: x/dirshu-halacha.json.
// It runs out at the end of the typed-up luach (31 Aug 2027 for now); after that dafHalacha() gives null.
let DH = null;
const dhLoad = () => DH || (DH = getJSON("x/dirshu-halacha.json"));
const DH_START = rdOf(2022, 1, 20); // Sunday 20 Feb 2022, the third cycle's first day
function dafHalacha(rd, T) { // T: the loaded table
  const wk0 = DH_START - dow(DH_START), ord = r => { const n = r - wk0, w = Math.floor(n / 7); return w * 5 + (n - w * 7); }, R = T.readings;
  const split = s => { const i = s.indexOf("-"); return i < 0 ? [s, undefined] : [s.slice(0, i), s.slice(i + 1)]; };
  if (rd < DH_START) return null;
  const w = dow(rd);
  if (w < 5) {
    const i = ord(rd); if (i >= R.length) return null;
    const [b, e] = split(R[i]); let am = {};
    if (i >= T.amud.from) { let v0 = T.amud.volumes[0]; for (const v of T.amud.volumes) { if (v > i) break; v0 = v; }
      let n = i - v0; for (const [at, c] of Object.entries(T.amud.extra)) if (+at >= v0 && +at < i) n += c; am = { daf: 2 + Math.floor(n / 2), side: n % 2 ? "b" : "a" }; }
    return { b, e, review: false, ...am };
  }
  const f = ord(rd - w), l = f + 4; if (l >= R.length) return null;
  const [b] = split(R[f]), [lb, le] = split(R[l]), e = le ?? lb;
  return { b, e: e === b ? undefined : e, review: true };
}
// "451:23" -> [451, 23]; a whole siman ("393") -> [393, 0] at the start, [393, Infinity] at the end
const dhRef = (s, end) => { const [a, b] = s.split(":"); return [+a, b ? +b : end ? Infinity : 0]; };
const dhLabel = x => { const [s1, f1] = dhRef(x.b), [s2, f2] = x.e ? dhRef(x.e, 1) : [s1, f1]; const p = (s, f) => f && f !== Infinity ? `${s}:${f}` : `${s}`; return `${p(s1, f1)}${x.e ? "–" + (s2 === s1 && f2 !== Infinity ? f2 : p(s2, f2)) : ""}`; };
// in Hebrew for the reader's heading: סימן תנ״א, סעיפים כ״ג–כ״ד
const dhHe = x => { const [s1, f1] = dhRef(x.b), [s2, f2] = x.e ? dhRef(x.e, 1) : [s1, f1], sf = f => f && f !== Infinity ? gem(f) : "";
  if (s1 === s2) return `סימן ${gem(s1)}${f1 ? (x.e && f2 !== f1 ? `, סעיפים ${sf(f1)}–${f2 === Infinity ? "סוף" : sf(f2)}` : `, סעיף ${sf(f1)}`) : ""}`;
  return `סימן ${gem(s1)}${f1 ? " סעיף " + sf(f1) : ""} – סימן ${gem(s2)}${f2 && f2 !== Infinity ? " סעיף " + sf(f2) : ""}`; };

// ---- Chofetz Chaim and Shmiras HaLashon yomi (the daily luach printed in the seforim; schedule worked out by Hebcal, @hebcal/learning,
// BSD-2-Clause, stored day by day from 12 Sep 2026 in x/cc-sh-schedule.json); text from Sefaria: Hebrew, and Rabbi Shraga Silverstein's English (CC-BY) ----
let CCS = null;
const ccsLoad = () => CCS || (CCS = getJSON("x/cc-sh-schedule.json"));
function ccshToday(rd, T) { const [y, m, d] = T.start.split("-").map(Number), i = rd - rdOf(y, m - 1, d); return i >= 0 && i < T.days.length ? { cc: T.days[i][0], sh: T.days[i][1] } : null; }
const CC_NODE = { Hakdamah: ["Preface"], Psichah: ["Introduction to the Laws of the Prohibition of Lashon Hara and Rechilut", "Opening Comments"],
  Lavin: ["Introduction to the Laws of the Prohibition of Lashon Hara and Rechilut", "Negative Commandments"], Asin: ["Introduction to the Laws of the Prohibition of Lashon Hara and Rechilut", "Positive Commandments"],
  Arurin: ["Introduction to the Laws of the Prohibition of Lashon Hara and Rechilut", "Curses"], HilchosLH: ["Part One, The Prohibition Against Lashon Hara"], HilchosRechilus: ["Part Two, The Prohibition Against Rechilut"], Tziyurim: ["Illustrations"] };
const CC_NAME = { Hakdamah: ["Preface", "הקדמה"], Psichah: ["Introduction: opening", "פתיחה"], Lavin: ["Introduction: the negative commandments", "פתיחה · לאוין"], Asin: ["Introduction: the positive commandments", "פתיחה · עשין"],
  Arurin: ["Introduction: the curses", "פתיחה · ארורין"], HilchosLH: ["Hilchos Lashon Hara", "הלכות לשון הרע"], HilchosRechilus: ["Hilchos Rechilus", "הלכות רכילות"], Tziyurim: ["Illustrations", "ציורים"] };
const SH_NODE = { Hakdamah: "Introduction", "Shar Hazechira": "The Gate of Remembering", "Shar Hatvuna": "The Gate of Discerning", "Shar Hatorah": "The Gate of Torah", "Chasimas Hasefer": "Epilogue", x: "" };
const SH_NAME = { Hakdamah: ["Introduction", "הקדמה"], "Shar Hazechira": ["Shaar HaZechirah", "שער הזכירה"], "Shar Hatvuna": ["Shaar HaTevunah", "שער התבונה"], "Shar Hatorah": ["Shaar HaTorah", "שער התורה"], "Chasimas Hasefer": ["Chasimas HaSefer", "חתימת הספר"], x: ["", ""] };
const cp = s => { const [a, b] = String(s).split(".").map(Number); return [a, b || 0]; }; // "2.10" -> [2, 10]
// the day's piece as [{title, paras}] from the book's text (book: x/cc-en.json etc.)
// alt: the same book in the other language, to fill paragraphs the translation leaves empty
function ccshPieces(kind, ref, book, alt) {
  const out = ccshRaw(kind, ref, book);
  if (alt) { const o2 = ccshRaw(kind, ref, alt); out.forEach((x, i) => { x.p = x.p.map((t, j) => t ? t : o2[i]?.p[j] ? { alt: o2[i].p[j] } : t); }); }
  out.forEach(x => { x.p = x.p.filter(t => t); }); return out.filter(x => x.p.length);
}
// ---- Haftarah: which one is read on a Shabbos or Yom Tov (Hebcal's tables, diaspora), and its text with Rashi and Metzudas David ----
let HFTI = null; const hftLoad = () => HFTI || (HFTI = getJSON("x/haftara.json"));
const isoOf = rd => { const g = gDate(rd); return `${g.y}-${String(g.m + 1).padStart(2, "0")}-${String(g.d).padStart(2, "0")}`; };
function hftOn(rd, I) { const x = I[isoOf(rd)]; if (!x) return null; const sef = S.nusach === "s" && x.s; return { ...x, id: sef ? x.s : x.a, nus: sef ? "s" : "a" }; }
// Shaar HaBitachon: what each part is about (the introduction and the seven chapters)
const BT_NAME = [["Introduction · why trust matters", "הקדמה · מעלות הבטחון"], ["1 · What trust is", "פרק א · מהות הבטחון"], ["2 · The seven grounds of trust", "פרק ב · שבע הסבות"],
  ["3 · The five premises", "פרק ג · חמש ההקדמות"], ["4 · What to trust Hashem for", "פרק ד · הדברים שבוטחים בהם"], ["5 · One who trusts and one who doesn't", "פרק ה · ההפרש בין הבוטח לזולתו"],
  ["6 · Answering those who wait to be rich first", "פרק ו · בטעות המאחרים עד שיתעשרו"], ["7 · What harms trust", "פרק ז · הדברים המפסידים את הבטחון"]];
function ccshRaw(kind, ref, book) {
  const f = ref.split("|"), out = [];
  if (kind === "bt") { // Shaar HaBitachon: book = [introduction, chapter 1 … 7]; ref "c.p|c.p"
    const [c1, p1] = cp(f[0]), [c2, p2] = f[1] ? cp(f[1]) : [c1, p1];
    for (let c = c1; c <= c2; c++) { const ch = book[c]; if (!ch) continue; const from = c === c1 ? p1 : 1, to = Math.min(c === c2 ? p2 : ch.length, ch.length);
      out.push({ t: [(c ? `Chapter ${c}` : "Introduction") + (from > 1 || to < ch.length ? ` · ${from}${to > from ? "–" + to : ""}` : ""), (c ? `פרק ${gem(c)}` : "הקדמה")], p: ch.slice(from - 1, to) }); }
    return out;
  }
  if (kind === "cc") {
    const [k, b, e0] = f, e = e0 ? e0.split(",").filter(x => x).pop() : e0; /* "33,34" -> "34"; keep "2.10" a string */ let node = book; for (const p of CC_NODE[k]) node = node?.[p];
    if (!node) return out;
    if (k === "HilchosLH" || k === "HilchosRechilus") {
      const [p1, s1] = cp(b), [p2, s2] = e ? cp(e) : [p1, s1];
      for (let p = p1; p <= p2; p++) { const pr = node["Principle " + p]; if (!pr) continue; const from = p === p1 ? s1 : 1, to = p === p2 ? s2 : (pr[""] || []).length;
        if (from <= 1 && pr["Opening Comments"]) out.push({ t: [`Principle ${p}: opening`, `כלל ${gem(p)} · הקדמה`], p: pr["Opening Comments"].flat() });
        for (let s = Math.max(from, 1); s <= to; s++) if (pr[""]?.[s - 1]) out.push({ t: [`Principle ${p}, ${s}`, `כלל ${gem(p)} סעיף ${gem(s)}`], p: [pr[""][s - 1]].flat() }); }
    } else if (k === "Tziyurim") { for (let i = +b; i <= +(e || b); i++) if (node["Illustration " + i]) out.push({ t: [`Illustration ${i}`, `ציור ${gem(i)}`], p: node["Illustration " + i].flat() }); }
    else { const L = node.flat(), from = b ? +b : 1, to = e ? +e : b ? +b : L.length; out.push({ t: CC_NAME[k], p: L.slice(from - 1, to) }); }
  } else {
    const [bk, k, b, e] = f, node = book[bk === "1" ? "Book I" : "Book II"]?.[SH_NODE[k]]; if (!node) return out;
    if (k === "Hakdamah") { out.push({ t: SH_NAME[k], p: node.flat().slice(+b - 1, +(e || b)) }); return out; }
    const [c1, p1] = cp(b), [c2, p2] = e ? cp(e) : [c1, p1];
    for (let c = c1; c <= c2; c++) { const ch = node[c - 1]; if (!ch) continue; const from = c === c1 ? p1 : 1, to = c === c2 ? p2 : ch.length;
      out.push({ t: [`${SH_NAME[k][0] ? SH_NAME[k][0] + ", " : ""}chapter ${c}${from > 1 || to < ch.length ? `:${from}${to > from ? "–" + to : ""}` : ""}`, `${SH_NAME[k][1] ? SH_NAME[k][1] + " " : ""}פרק ${gem(c)}`], p: ch.slice(from - 1, to).flat() }); }
  }
  return out;
}
// the whole sefer as sections to open: [{g: [en, he], items: [{t: [en, he], ref}]}]
function ccshToc(kind, book) {
  if (kind === "bt") return [{ g: ["Shaar HaBitachon", "שער הבטחון"], items: book.map((x, c) => ({ t: BT_NAME[c] || [`Chapter ${c}`, `פרק ${gem(c)}`], ref: `${c}.1|${c}.999` })) }];
  if (kind === "cc") {
    const intro = ["Hakdamah", "Psichah", "Lavin", "Asin", "Arurin"].map(k => ({ t: CC_NAME[k], ref: `${k}|1|999` }));
    const pr = (k, he) => Object.keys(book[CC_NODE[k][0]] || {}).map((x, i) => ({ t: [`Principle ${i + 1}`, `כלל ${gem(i + 1)}`], ref: `${k}|${i + 1}.0|${i + 1}.999` }));
    return [{ g: ["Preface and introduction", "הקדמה ופתיחה"], items: intro }, { g: CC_NAME.HilchosLH, items: pr("HilchosLH") }, { g: CC_NAME.HilchosRechilus, items: pr("HilchosRechilus") },
      { g: CC_NAME.Tziyurim, items: Object.keys(book.Illustrations || {}).map((x, i) => ({ t: [`Illustration ${i + 1}`, `ציור ${gem(i + 1)}`], ref: `Tziyurim|${i + 1}|${i + 1}` })) }];
  }
  const ch = (bk, k) => (book[bk === "1" ? "Book I" : "Book II"]?.[SH_NODE[k]] || []).map((x, i) => ({ t: [`Chapter ${i + 1}`, `פרק ${gem(i + 1)}`], ref: `${bk}|${k}|${i + 1}.1|${i + 1}.999` }));
  return [{ g: ["Book I · Introduction", "חלק א · הקדמה"], items: [{ t: SH_NAME.Hakdamah, ref: "1|Hakdamah|1|999" }] },
    ...["Shar Hazechira", "Shar Hatvuna", "Shar Hatorah", "Chasimas Hasefer"].map(k => ({ g: ["Book I · " + SH_NAME[k][0], "חלק א · " + SH_NAME[k][1]], items: ch("1", k) })),
    { g: ["Book II", "חלק ב"], items: ch("2", "x") }, { g: ["Book II · " + SH_NAME["Chasimas Hasefer"][0], "חלק ב · " + SH_NAME["Chasimas Hasefer"][1]], items: ch("2", "Chasimas Hasefer") }];
}
// Orach Chaim by hilchos, for the Mishnah Berurah's whole-sefer contents: [start siman, name]
const OC_HIL = [[1, "הנהגת אדם בבוקר"], [8, "ציצית"], [25, "תפילין"], [46, "ברכות השחר"], [51, "פסוקי דזמרה"], [58, "קריאת שמע"], [89, "תפילה"], [127, "נשיאת כפים"], [131, "נפילת אפים"], [135, "קריאת התורה"], [150, "בית הכנסת"], [155, "נטילת ידים"], [167, "בציעת הפת וסעודה"], [182, "ברכת המזון"], [202, "ברכות הפירות"], [217, "ברכות הריח, הראייה ושאר ברכות"], [232, "מנחה"], [235, "מעריב"], [239, "קריאת שמע שעל המטה"], [242, "שבת"], [417, "ראש חודש"], [429, "פסח"], [489, "ספירת העומר"], [495, "יום טוב"], [530, "חול המועד"], [549, "תשעה באב ושאר תעניות"], [581, "ראש השנה"], [604, "יום הכפורים"], [625, "סוכה"], [669, "שמיני עצרת ושמחת תורה"], [670, "חנוכה"], [686, "פורים"]];
const ocToc = () => OC_HIL.map(([a, n], i) => ({ g: n, from: a, to: (OC_HIL[i + 1]?.[0] || 698) - 1 }));
// Shaar HaBitachon: one portion for each day of the Hebrew month (a 29-day month reads days 29 and 30 together)
let BTS = null; const btLoad = () => BTS || (BTS = getJSON("x/bt-schedule.json"));
function btToday(rd, T) { const h = heb(rd), d = h.d, last = !heb(rd + 1).d || heb(rd + 1).d === 1;
  if (d === 29 && last) return T.days[28].split("|")[0] + "|" + T.days[29].split("|")[1];
  return T.days[Math.min(d, 30) - 1]; }
const btLabel = ref => { const [a, b] = ref.split("|").map(cp), nm = c => c ? "ch. " + c : "Intro";
  return a[0] === b[0] ? `${nm(a[0])}:${a[1]}–${b[1]}` : `${nm(a[0])}:${a[1]} – ${nm(b[0])}:${b[1]}`; };
const ccshLabel = (kind, ref) => { const f = ref.split("|");
  if (kind === "cc") { const [k, b, e] = f; return `${CC_NAME[k][0]}${b ? " " + b : ""}${e && e !== b ? "–" + e.split(",").pop() : ""}`; }
  const [bk, k, b, e] = f; return `${bk === "2" ? "Book II, " : ""}${SH_NAME[k][0] || "chapter"} ${b}${e && e !== b ? "–" + e : ""}`; };

// the same labels in Hebrew (for the app in Hebrew): numbers as Hebrew letters
const gemNums = t => t.replace(/(\d+)\.(\d+)/g, "$1:$2").replace(/\d+/g, n => gem(+n));
const ccshLabelHe = (kind, ref) => { const f = ref.split("|");
  if (kind === "cc") { const [k, b, e] = f; return gemNums(`${CC_NAME[k][1]}${b ? " " + b : ""}${e && e !== b ? "–" + e.split(",").pop() : ""}`); }
  const [bk, k, b, e] = f; return gemNums(`${bk === "2" ? "חלק ב׳, " : ""}${SH_NAME[k][1] || "פרק"} ${b}${e && e !== b ? "–" + e : ""}`); };
const btLabelHe = ref => { const [a, b] = ref.split("|").map(cp), nm = c => c ? "פרק " + gem(c) : "הקדמה";
  return a[0] === b[0] ? `${nm(a[0])}, ${gem(a[1])}–${gem(b[1])}` : `${nm(a[0])}:${gem(a[1])} – ${nm(b[0])}:${gem(b[1])}`; };

// ---- Kiddush Levanah: may it be said on the night that begins on the evening of rd? ----
// From 3 days after the molad (or 7, if that's the minhag: S.kl7) until half a month after it (14 days 18 h 22 min 1⅔ ch.);
// not on Friday night or the night of Yom Tov; in Av only from Motzei Tishah BeAv, in Tishrei only from Motzei Yom Kippur.
function klNight(rd) {
  const h = heb(rd + 1), z = Z(rd), z2 = Z(rd + 1); // the night belongs to the next Hebrew day
  const ms = moladMs(h.y, h.m), from = ms + (S.kl7 ? 7 : 3) * 864e5, sof = ms + (14 * 24 + 18) * 3600e3 + 22 * 6e4 + 1.67 * 3333 - 6e4;
  const nightA = z.tzeis, nightB = z2.alos72 || z2.netz;
  if (h.d > 16 || from > nightB || sof < nightA) return null;
  const why = dow(rd) === 5 ? "Friday night: usually left for Motzei Shabbos" : events(rd + 1).kind === "yt" && events(rd).kind !== "yt" ? "Yom Tov night: usually left for Motzei Yom Tov"
    : h.m === 5 && h.d < 10 ? "In Av, from Motzei Tishah BeAv" : h.m === 7 && h.d < 11 ? "In Tishrei, from Motzei Yom Kippur" : "";
  return { from, sof, ok: !why, why, until: Math.min(sof, nightB), last: sof < Z(rd + 1).tzeis, motzaei: dow(rd) === 6 };
}
