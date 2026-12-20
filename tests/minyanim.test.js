// The Golders Green minyan list reader, on a saved copy of one week's sheet (tests/fixtures/minyan-sample.json:
// the PDF's text with positions, as pdf.js reads it in the app; list of 18 Dec 2026, weeks of Vayigash, Vayechi, Shemos).
const test = require("node:test"), assert = require("node:assert");
const app = require("../tools/load.js"), S = require("./fixtures/minyan-sample.json"), EXPECTED = require("./fixtures/minyan-expected.json");
const pages = S.pages.map(p => ({ w: p.w, h: p.h, items: p.items.map(([x, y, s, w, f]) => ({ x, y, s, w, f })) }));
const days = app.zParse(pages, S.todayRd);
const day = d => { const [y, m, dd] = d.split("-").map(Number); return days[app.rdOf(y, m - 1, dd)] || []; };
const at = (d, type, hhmm) => { const [h, m] = hhmm.split(":").map(Number); const x = day(d).find(x => x.type === type && x.m === h * 60 + m); return x ? JSON.parse(JSON.stringify(x.names.map(app.davName))) : null; }; // (copied out of the app's context so arrays compare plainly)

// read off the printed sheet by hand
test("times and shuls read off the sheet by hand", () => {
  assert.deepStrictEqual(at("2026-12-20", "mincha", "15:25"), ["אור חדש", "גור"], "Asarah BeTeves Mincha 3.25");
  assert.deepStrictEqual(at("2026-12-20", "maariv", "16:20"), ["סיני", "עץ חיים"], "Maariv after the fast 4.20");
  assert.ok(at("2026-12-25", "mincha", "15:40").includes("גור"), "Erev Shabbos Mincha and Kabbolas Shabbos 3.40");
  assert.ok(at("2026-12-21", "maariv", "22:00").includes("בית ישכר דוב"), "Maariv 10.00");
  assert.deepStrictEqual(at("2026-12-21", "maariv", "19:30").slice(0, 3), ["בית שמואל", "ברידזש ליין", "23 Green Walk"], "Maariv 7.30: three shuls, the English one on its own");
  assert.deepStrictEqual(at("2026-12-19", "mincha", "12:30"), ["בית ישכר דוב", "ברידזש ליין", "הענדאן עדת"], "Shabbos Mincha 12.30");
});

test("every weekday has Mincha and Maariv; Friday and Shabbos have Mincha only", () => {
  for (let r = app.rdOf(2026, 11, 13); r <= app.rdOf(2027, 0, 2); r++) {
    const list = days[r] || [], d = new Date((r - 719163) * 864e5).toISOString().slice(0, 10), w = app.dow(r);
    assert.ok(list.some(x => x.type === "mincha"), d + ": no Mincha");
    if (w === 5 || w === 6) assert.ok(!list.some(x => x.type === "maariv"), d + ": Maariv on Friday or Shabbos");
    else assert.ok(list.some(x => x.type === "maariv"), d + ": no Maariv");
    for (const x of list) assert.ok(x.m >= 11 * 60 && x.m <= 24 * 60, `${d}: ${x.type} at ${x.m} minutes`);
  }
});

test("the whole sheet reads the same as before (update tests/fixtures/minyan-expected.json when a change is meant)", () => {
  assert.deepStrictEqual(JSON.parse(JSON.stringify(days)), EXPECTED);
});
