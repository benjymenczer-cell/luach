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
