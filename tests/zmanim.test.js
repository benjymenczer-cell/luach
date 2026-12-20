// Kedassia zmanim against the printed Kedassia luach (tests/fixtures/kedassia.json, typed from Benjy's photos).
const test = require("node:test"), assert = require("node:assert");
const app = require("../tools/load.js"), K = require("./fixtures/kedassia.json");

// as the luach prints them: London time, 12-hour clock, h.mm; each time rounded the way the luach rounds it
const hm = ms => { const [h, m] = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "numeric", minute: "2-digit", hourCycle: "h23" }).format(new Date(ms)).split(":").map(Number); return ((h % 12) || 12) + "." + String(m).padStart(2, "0"); };
const RND = (ms, mode) => { const m = ms / 6e4; return (mode === "c" ? Math.ceil(m) : mode === "f" ? Math.floor(m) : Math.round(m)) * 6e4; };
const fields = z => ({ aE: [z.alos, "r"], a: [z.alos72, "c"], mE: [z.mish11, "r"], m: [z.mish52, "c"], netz: [z.netz, "c"], smE: [z.shmaMm, "f"], sm: [z.shmaM, "f"], sg: [z.shmaG, "f"], tm: [z.tefM, "f"], tg: [z.tefG, "f"],
  ch: [z.chatzos, "r"], mg: [z.mg, "r"], mk: [z.mk, "f"], plag: [z.plag, "r"], sk: [z.shkia, "f"], l: [z.lila8, "c"], rt: [z.t72, "c"], mo: [z.motzei, "c"], mrt: [z.motzeiRT, "r"], ks: [z.shkia - 15 * 6e4, "f"], fe: [z.fast7, "c"] });
const mins = s => { const [h, m] = s.split(".").map(Number); return (h % 12) * 60 + m; };
const diff = (a, b) => { let d = (mins(a) - mins(b) + 720 * 2) % 720; return d > 360 ? d - 720 : d; };

const rows = [];
for (const [d, printed] of Object.entries(K.days)) {
  const [y, m, dd] = d.split("-").map(Number), f = fields(app.zmanimKed(app.rdOf(y, m - 1, dd)));
  for (const k in printed) rows.push({ d, k, printed: printed[k], app: hm(RND(...f[k])) });
}

test("every time is within 1 minute of the printed luach", () => {
  const off = rows.filter(r => Math.abs(diff(r.app, r.printed)) > 1);
  assert.deepStrictEqual(off.map(r => `${r.d} ${K.keys[r.k]}: luach ${r.printed}, app ${r.app}`), []);
});

test("every day from 2026 to 2030 the zmanim come in order and the day is a sensible length", () => {
  for (let r = app.rdOf(2026, 0, 1); r <= app.rdOf(2030, 11, 31); r++) {
    const z = app.zmanimKed(r), d = new Date((r - 719163) * 864e5).toISOString().slice(0, 10);
    const order = [["netz", z.netz], ["shema MGA", z.shmaM], ["shema GRA", z.shmaG], ["chatzos", z.chatzos], ["mincha gedolah", z.mg], ["plag", z.plag], ["shkia", z.shkia], ["laila", z.lila8], ["Rabbeinu Tam", z.t72]];
    for (let i = 1; i < order.length; i++) assert.ok(order[i][1] > order[i - 1][1], `${d}: ${order[i][0]} is not after ${order[i - 1][0]}`);
    const day = (z.shkia - z.netz) / 36e5; assert.ok(day > 7.5 && day < 17, `${d}: netz to shkia is ${day.toFixed(1)} hours`);
    const noon = new Date(z.chatzos).toLocaleTimeString("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit" });
    assert.ok(noon >= "11:40" && noon <= "13:15", `${d}: chatzos at ${noon}`);
  }
});

// how many match to the minute today: a change may raise these, never lower them (raise them when it does)
const EXACT = { aE: 21, a: 17, mE: 22, m: 17, netz: 17, smE: 19, sm: 19, sg: 19, tm: 20, tg: 19, ch: 22, mg: 14, mk: 20, plag: 22, sk: 22, l: 16, rt: 18, ks: 4, mo: 5, mrt: 5, fe: 1 };
test("no zman matches the luach to the minute less often than before", () => {
  for (const k in EXACT) {
    const n = rows.filter(r => r.k === k && r.app === r.printed).length, of = rows.filter(r => r.k === k).length;
    assert.ok(n >= EXACT[k], `${K.keys[k]}: ${n} of ${of} exact, was ${EXACT[k]}`);
  }
});
