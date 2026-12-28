// Yom Tov, fasts, Rosh Chodesh, parsha and the learning cycles against sources outside the app.
const test = require("node:test"), assert = require("node:assert");
const app = require("../tools/load.js"), HC = require("./fixtures/hebcal.json"), DIR = require("./fixtures/dirshu.json");
const rd = d => { const [y, m, dd] = d.split("-").map(Number); return app.rdOf(y, m - 1, dd); };

// Hebcal's spelling -> the app's
const roman = { I: 1, II: 2, VII: 7, VIII: 8 };
const MONTH = { "Sh’vat": "Shevat", Iyyar: "Iyar", Tamuz: "Tammuz", Tevet: "Teves" };
function appName(t) {
  let m;
  if ((m = t.match(/^Rosh Chodesh (.+)$/))) return "Rosh Chodesh " + (MONTH[m[1]] || m[1]);
  if ((m = t.match(/^(Pesach|Shavuot|Sukkot) (I|II|VII|VIII)$/))) return { Pesach: "Pesach", Shavuot: "Shavuos", Sukkot: "Sukkos" }[m[1]] + " " + roman[m[2]];
  if ((m = t.match(/^(Pesach|Sukkot) \w+ \(CH’’M\)$/))) return "Chol HaMoed " + (m[1] === "Pesach" ? "Pesach" : "Sukkos");
  if (/^Rosh Hashana \d+$/.test(t)) return "Rosh Hashanah I";
  if (t === "Chanukah: 8th Day") return "Chanukah · day 8";
  return { "Tu BiShvat": "Tu BiShvat", "Purim Katan": "Purim Katan", "Ta’anit Esther": "Taanis Esther", Purim: "Purim", "Shushan Purim": "Shushan Purim", "Erev Pesach": "Erev Pesach",
    "Pesach Sheni": "Pesach Sheni", "Lag BaOmer": "Lag BaOmer", "Erev Shavuot": "Erev Shavuos", "Tzom Tammuz": "Shivah Asar BeTammuz", "Tish’a B’Av": "Tishah BeAv", "Tu B’Av": "Tu BeAv",
    "Erev Rosh Hashana": "Erev Rosh Hashanah", "Rosh Hashana II": "Rosh Hashanah II", "Tzom Gedaliah": "Tzom Gedaliah", "Erev Yom Kippur": "Erev Yom Kippur", "Yom Kippur": "Yom Kippur",
    "Erev Sukkot": "Erev Sukkos", "Sukkot VII (Hoshana Raba)": "Hoshana Rabbah", "Shmini Atzeret": "Shemini Atzeres", "Simchat Torah": "Simchas Torah", "Asara B’Tevet": "Asarah BeTeves" }[t];
}

test("Yom Tov, fasts and Rosh Chodesh fall on Hebcal's dates (2027-2028)", () => {
  for (const [d, t] of HC.holidays) {
    const want = appName(t); assert.ok(want, "no mapping for " + t);
    assert.ok(app.events(rd(d)).ev.includes(want), `${d}: expected "${want}" (Hebcal: ${t}), app has: ${app.events(rd(d)).ev.join(" | ")}`);
  }
});

test("no Yom Tov or fast on a day Hebcal doesn't have one (2027)", () => {
  const big = /^(Pesach \d|Shavuos \d|Sukkos \d|Rosh Hashanah I+|Yom Kippur|Shemini Atzeres|Simchas Torah|Hoshana Rabbah|Taanis Esther|Shivah Asar BeTammuz|Tishah BeAv|Tzom Gedaliah|Asarah BeTeves)$/;
  const want = new Set(HC.holidays.map(([d, t]) => d + "|" + appName(t)));
  for (let r = rd("2027-01-01"); r <= rd("2027-12-31"); r++) for (const e of app.events(r).ev) if (big.test(e)) {
    const d = new Date((r - 719163) * 864e5).toISOString().slice(0, 10);
    assert.ok(want.has(d + "|" + e), `${d}: app has "${e}", Hebcal doesn't`);
  }
});

test("parsha of each Shabbos matches Hebcal (2027, diaspora)", () => {
  // spellings differ (Shemos/Shemot, Ki Sisa/Ki Tisa, Naso/Nasso): compare consonants, with s and t alike
  const norm = s => s.replace(/^Parashat /, "").toLowerCase().replace(/[^a-z]/g, "").replace(/s/g, "t").replace(/[aeiouy]/g, "").replace(/(.)\1+/g, "$1").replace(/h$/, "");
  for (const [d, t] of HC.parshiyos) {
    const p = app.parsha(rd(d));
    assert.ok(p && norm(p) === norm(t), `${d}: app "${p}", Hebcal "${t}"`);
  }
});

test("Daf Yomi matches Hebcal", () => {
  for (const [d, t] of HC.dafYomi) { const x = app.dafYomi(rd(d)); assert.strictEqual(x.e + " " + x.daf, t, d); }
});

test("Amud HaYomi matches Dirshu's luach", () => {
  for (const [d, t] of DIR.amudYomi) { const x = app.amudYomi(rd(d)); assert.strictEqual(`${x.e} ${x.daf}${x.side}`, t, d); }
});

test("Dirshu Daf HaYomi B'Halacha matches Hebcal's own code (56 days across the cycle)", () => {
  const T = require("../x/dirshu-halacha.json"), H = require("./fixtures/dirshu-halacha-hebcal.json");
  for (const [d, want] of H) {
    const got = app.dafHalacha(rd(d), T);
    assert.deepStrictEqual(got && JSON.parse(JSON.stringify(got)), want && JSON.parse(JSON.stringify(Object.fromEntries(Object.entries(want).filter(([, v]) => v !== undefined)))), d);
  }
  assert.deepStrictEqual(JSON.parse(JSON.stringify(app.dafHalacha(rd("2026-12-21"), T))), { b: "451:23", e: "451:24", review: false, daf: 44, side: "a" });
});

test("every day of the Halacha Yomis schedule has its text", () => {
  const fs = require("fs"), path = require("path"), T = require("../x/dirshu-halacha.json");
  for (const r of T.readings) for (const part of r.split("-")) {
    const [s, f] = part.split(":").map(Number), d = JSON.parse(fs.readFileSync(path.join(__dirname, "../h", s + ".json"), "utf8"));
    assert.ok(!f || f <= d.s.length, `${r}: siman ${s} has ${d.s.length} se'ifim`);
  }
});

test("every day of Chofetz Chaim and Shmiras HaLashon shows the whole piece", () => {
  const fs = require("fs"), path = require("path"), rd = f => JSON.parse(fs.readFileSync(path.join(__dirname, "../x", f), "utf8"));
  const S = rd("cc-sh-schedule.json"), B = { ccen: rd("cc-en.json"), cche: rd("cc-he.json"), shen: rd("sh-en.json"), shhe: rd("sh-he.json") };
  const missing = [];
  S.days.forEach(([cc, sh]) => [["cc", cc], ["sh", sh]].forEach(([k, ref]) => {
    if (/Footnote/.test(ref)) return; // Hebcal's footnote days in Book II have no text of their own
    for (const l of ["en", "he"]) { const p = app.ccshPieces(k, ref, B[k + l], l === "en" ? B[k + "he"] : null); if (!p.length) missing.push(k + l + " " + ref); }
  }));
  assert.deepEqual([...new Set(missing)], []);
  // a range like 2.9–2.10 is two se'ifim (2.10 must not be read as 2.1)
  assert.deepEqual(app.ccshPieces("cc", "HilchosLH|2.9|2.10", B.cche).map(x => x.t[0]), ["Principle 2, 9", "Principle 2, 10"]);
});

test("files.json (offline download) lists every data file", () => {
  const { list } = require("../tools/make-files.js");
  assert.deepEqual(JSON.parse(require("fs").readFileSync(require("path").join(__dirname, "../files.json"), "utf8")), list(), "run: node tools/make-files.js");
});

test("Shaar HaBitachon: the 30 daily portions cover the whole sefer once, in both languages", () => {
  const fs = require("fs"), path = require("path"), rd = f => JSON.parse(fs.readFileSync(path.join(__dirname, "../x", f), "utf8"));
  const T = rd("bt-schedule.json"), en = rd("bt-en.json"), he = rd("bt-he.json");
  assert.equal(T.days.length, 30);
  const seen = [];
  for (const ref of T.days) { const p = app.ccshPieces("bt", ref, he), q = app.ccshPieces("bt", ref, en, he); assert.ok(p.length && q.length, ref); p.forEach(x => seen.push(...x.p)); }
  assert.equal(seen.length, he.flat().length);
  // a 29-day month reads portions 29 and 30 together on the 29th; a 30-day month reads portion 30 on the 30th
  let short = null, long = null;
  for (let rd = app.todayRd; rd < app.todayRd + 400 && !(short && long); rd++) { const h = app.heb(rd), n = app.heb(rd + 1); if (h.d === 29 && n.d === 1) short = rd; if (h.d === 30) long = rd; }
  assert.equal(app.btToday(short, T), T.days[28].split("|")[0] + "|" + T.days[29].split("|")[1]);
  assert.equal(app.btToday(long, T), T.days[29]);
  assert.equal(app.btToday(short - 28, T), T.days[0]);
});

test("Haftarah: every Shabbos has one, its text is complete, and the reading for known weeks is right", () => {
  const fs = require("fs"), path = require("path"), I = JSON.parse(fs.readFileSync(path.join(__dirname, "../x/haftara.json"), "utf8"));
  for (let rd = app.rdOf(2026, 9, 1); rd < app.rdOf(2032, 11, 1); rd++) if (app.dow(rd) === 6) assert.ok(I[app.isoOf(rd)], "no haftarah for " + app.isoOf(rd));
  for (const x of Object.values(I)) for (const id of [x.a, x.s].filter(Boolean)) {
    const d = JSON.parse(fs.readFileSync(path.join(__dirname, "../x/hft", id + ".json"), "utf8"));
    for (const sg of d.segs) for (const q of sg.p) assert.ok(q.t, id + " " + q.c + ":" + q.v);
  }
  assert.equal(I["2027-01-02"].h, "Isaiah 27:6-28:13, 29:22-23"); // Shemos
  assert.equal(I["2027-01-23"].h, "Judges 4:4-5:31"); // Beshalach (Ashkenaz)
});
