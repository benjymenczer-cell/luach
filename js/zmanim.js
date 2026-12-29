// ---- sun (NOAA) ----
const R = Math.PI / 180;
function solar(jd) {
  const T = (jd - 2451545) / 36525;
  const L0 = (280.46646 + T * (36000.76983 + T * 0.0003032)) % 360;
  const M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
  const C = Math.sin(M * R) * (1.914602 - T * (0.004817 + 0.000014 * T)) + Math.sin(2 * M * R) * (0.019993 - 0.000101 * T) + Math.sin(3 * M * R) * 0.000289;
  const om = 125.04 - 1934.136 * T;
  const lam = L0 + C - 0.00569 - 0.00478 * Math.sin(om * R);
  const eps = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60 + 0.00256 * Math.cos(om * R);
  const decl = Math.asin(Math.sin(eps * R) * Math.sin(lam * R));
  const yy = Math.tan(eps * R / 2) ** 2;
  const eot = 4 / R * (yy * Math.sin(2 * L0 * R) - 2 * e * Math.sin(M * R) + 4 * e * yy * Math.sin(M * R) * Math.cos(2 * L0 * R) - 0.5 * yy * yy * Math.sin(4 * L0 * R) - 1.25 * e * e * Math.sin(2 * M * R));
  return { decl, eot };
}
function sunEv(base, lat, lon, alt, dir) {
  let t = 720 - 4 * lon;
  for (let i = 0; i < 3; i++) {
    const s = solar((base + t * 6e4) / 864e5 + 2440587.5);
    const noon = 720 - 4 * lon - s.eot;
    if (!dir) { t = noon; continue; }
    const ch = (Math.sin(alt * R) - Math.sin(lat * R) * Math.sin(s.decl)) / (Math.cos(lat * R) * Math.cos(s.decl));
    if (Math.abs(ch) > 1) return null;
    t = noon + dir * 4 * Math.acos(ch) / R;
  }
  return base + t * 6e4;
}
function zmanim(rd, lat, lon) {
  const b = msOf(rd), E = (a, d) => sunEv(b, lat, lon, a, d);
  const netz = E(-0.833, -1), shkia = E(-0.833, 1), noon = E(0, 0);
  const sh = (shkia - netz) / 12, a72 = netz - 72 * 6e4, t72 = shkia + 72 * 6e4, mh = (t72 - a72) / 12;
  return {
    alos: E(-16.1, -1), mish: E(-11.5, -1), netz, shkia, chatzos: noon,
    shmaM: a72 + 3 * mh, shmaG: netz + 3 * sh, tefM: a72 + 4 * mh, tefG: netz + 4 * sh,
    mg: noon + Math.max(30 * 6e4, sh / 2), mk: netz + 9.5 * sh, plag: netz + 10.75 * sh,
    tzeis: E(-8.5, 1), t72,
    // extra definitions used by the Kedassia (UOHC) luach
    alos72: a72, mish11: E(-11, -1), mish52: netz - 52 * 6e4, shmaMm: (() => { const a = E(-16.1, -1), t = E(-16.1, 1); return a == null || t == null ? null : a + 3 * (t - a) / 12; })(),
    lila8: E(-8, 1), fast7: E(-7.083, 1), motzei: E(-8.5, 1), motzeiRT: shkia + 74 * 6e4
  };
}

// Kedassia (UOHC) London luach. Fitted to its printed pages for winter (Dec–Jan) and summer (Jun–Sep):
// sun at 51.60N 0.075W, sunrise and sunset at 0.85 deg below the horizon; when the sun never reaches 16.1 deg (midsummer)
// early alos is chatzos halaila; mincha gedolah is half an hour of the 72-minute day after chatzos (at least 30 min);
// motzei Shabbos R"T is the later of 74 min after shkia and 8 min after motzei Shabbos.
const KED_LAT = 51.60, KED_LON = -0.075;
function zmanimKed(rd) {
  const b = msOf(rd), E = (a, d) => sunEv(b, KED_LAT, KED_LON, a, d);
  const netz = E(-0.85, -1), shkia = E(-0.85, 1), noon = E(0, 0), chL = noon - 12 * 36e5, chN = noon + 12 * 36e5;
  const sh = (shkia - netz) / 12, a72 = netz - 72 * 6e4, t72 = shkia + 72 * 6e4, mh = (t72 - a72) / 12;
  const aE = E(-16.1, -1) ?? chL, tE = E(-16.1, 1) ?? chN, motzei = E(-8.5, 1);
  return {
    alos: aE, mish: E(-11.5, -1), netz, shkia, chatzos: noon,
    shmaM: a72 + 3 * mh, shmaG: netz + 3 * sh, tefM: a72 + 4 * mh, tefG: netz + 4 * sh,
    mg: noon + Math.max(30 * 6e4, mh / 2), mk: netz + 9.5 * sh, plag: netz + 10.75 * sh,
    tzeis: motzei, t72, alos72: a72, mish11: E(-11, -1) ?? chL, mish52: netz - 52 * 6e4, shmaMm: aE + 3 * (tE - aE) / 12,
    lila8: E(-8, 1), fast7: E(-7.083, 1), motzei, motzeiRT: Math.max(shkia + 74 * 6e4, Math.ceil(motzei / 6e4) * 6e4 + 8 * 6e4)
  };
}



const LOCS = [
  ["Golders Green", 51.5724, -0.1941, "Europe/London"],
  ["Hendon", 51.5865, -0.2290, "Europe/London"],
  ["Edgware", 51.6136, -0.2750, "Europe/London"],
  ["Stamford Hill", 51.5700, -0.0730, "Europe/London"],
  ["Manchester (Salford)", 53.5030, -2.2610, "Europe/London"],
  ["Gateshead", 54.9527, -1.6034, "Europe/London"],
  ["Antwerp", 51.2194, 4.4025, "Europe/Brussels"],
  ["Brooklyn", 40.6782, -73.9442, "America/New_York"]
];
const $ = i => document.getElementById(i);
let S = { loc: 0, cand: "18", end: "t85", fmt: "24", view: "today", luach: "ked" };
try { Object.assign(S, JSON.parse(localStorage.getItem("luach-settings") || "{}")); } catch (e) {}
if (S.view === "grid") S.view = "month";
const save = () => { try { localStorage.setItem("luach-settings", JSON.stringify(S)); } catch (e) {} };

const now = new Date();
const todayRd = rdOf(now.getFullYear(), now.getMonth(), now.getDate());
let cy = now.getFullYear(), cm = now.getMonth(), sel = todayRd;

const KED = S => S.luach !== "calc";
const LOC_HE = { "Golders Green": "גולדרס גרין", "Hendon": "הנדון", "Edgware": "אדג׳וור", "Stamford Hill": "סטמפורד היל", "Manchester (Salford)": "מנצ׳סטר", "Gateshead": "גייטסהד", "Antwerp": "אנטוורפן", "Brooklyn": "ברוקלין", "London (Kedassia)": "לונדון (כדסיה)" };
const locName = () => { const n = L()[0]; return S.lang === "he" && LOC_HE[n] ? LOC_HE[n] : n; };
const L = () => KED(S) ? ["London (Kedassia)", 51.60, -0.075, "Europe/London"] : (S.loc === "gps" && S.gps ? [gpsLabel(), S.gps.lat, S.gps.lon, S.gps.tz] : (LOCS[S.loc] || LOCS[0]));
const zc = {};
// GPS: the place's name (a town from the list within 15 km, else looked up), or the coordinates until a name is known
const gpsLabel = () => { const g = S.gps; if (!g) return "Current location"; if (g.name) return g.name + " (GPS)"; return `${Math.abs(g.lat).toFixed(2)}°${g.lat >= 0 ? "N" : "S"} ${Math.abs(g.lon).toFixed(2)}°${g.lon >= 0 ? "E" : "W"} (GPS)`; };
const kmTo = (a, b, c, d) => { const r = Math.PI / 180, x = (d - b) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r; return 6371 * Math.hypot(x, y); };
async function gpsName() {
  const g = S.gps; if (!g || g.name) return;
  const near = LOCS.map(l => [l[0], kmTo(g.lat, g.lon, l[1], l[2])]).sort((a, b) => a[1] - b[1])[0];
  if (near && near[1] < 15) g.name = near[0];
  else try { const j = await (await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${g.lat}&longitude=${g.lon}&localityLanguage=en`)).json(); g.name = j.city || j.locality || j.principalSubdivision || ""; } catch (e) {}
  if (g.name && S.gps === g) { save(); if (typeof render === "function") render(); }
}
const Z = rd => { const k = S.luach + S.loc + (S.loc === "gps" && S.gps ? S.gps.lat + "," + S.gps.lon : "") + ":" + rd; return zc[k] || (zc[k] = KED(S) ? zmanimKed(rd) : zmanim(rd, L()[1], L()[2])); };
function tm(ms, mode) {
  if (ms == null || isNaN(ms)) return "—";
  const u = 6e4, v = mode === "f" ? Math.floor(ms / u) * u : mode === "c" ? Math.ceil(ms / u) * u : Math.round(ms / u) * u;
  const o = { timeZone: L()[3], hour: S.fmt === "24" ? "2-digit" : "numeric", minute: "2-digit", hour12: S.fmt === "12" };
  return new Intl.DateTimeFormat("en-GB", o).format(new Date(v)).replace(/\s?[ap]m$/i, "");
}
const GM = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const WD = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Shabbos"];
const gDate = rd => { const d = new Date(msOf(rd)); return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate() }; };
const hebStr = h => gem(h.d) + " " + mName(h.m, h.y, true) + " " + gem(h.y);
const engHeb = h => h.d + " " + mName(h.m, h.y) + " " + h.y;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const ends = rd => { const z = Z(rd); if (KED(S)) return z.motzei; return S.end === "m72" ? z.shkia + 72 * 6e4 : S.end === "m50" ? z.shkia + 50 * 6e4 : z.tzeis; };
const holy = rd => dow(rd) === 6 || (heb(rd).m === 7 && heb(rd).d === 10) || isYT(rd);
function shabTimes(rd) {
  const out = [], z = Z(rd), todayH = holy(rd), tomH = holy(rd + 1);
  if (tomH) {
    if (todayH && dow(rd) !== 5) out.push(["Candle lighting", T("after ", "אחרי ") + tm(ends(rd), "c")]);
    else out.push([KED(S) ? "Kabbolas Shabbos" : "Candle lighting", tm(z.shkia - (KED(S) ? 15 : +S.cand) * 6e4, "f")]);
  }
  if (todayH && !tomH) { out.push([dow(rd) === 6 ? "Motzei Shabbos" : "Yom Tov ends", tm(ends(rd), "c")]); if (KED(S)) out.push(["Motzei Shabbos R\"T", tm(z.motzeiRT, "r")]); }
  const ev = events(rd);
  if (ev.kind === "fast") {
    if (ev.ev.some(e => e.startsWith("Tishah"))) out.push(["Fast began", T("shkia the evening before", "שקיעה בערב הקודם")]);
    else out.push(["Fast begins", tm(z.alos, "c")]);
    out.push(["Fast ends", tm(KED(S) ? z.fast7 : z.tzeis, "c")]);
  }
  return out;
}

// zmanim names in Hebrew when the app is set to Hebrew
const isHe = () => S.lang === "he";
const ZHE = { "Alos hashachar": "עלות השחר", "Alos hashachar – early (16.1°)": "עלות השחר – מוקדם (16.1°)", "Alos hashachar (72 min)": "עלות השחר (72 דק׳)", "Alos hashachar (16.1°)": "עלות השחר (16.1°)",
  "Misheyakir – early": "משיכיר – מוקדם", "Misheyakir": "משיכיר", "Misheyakir (11.5°)": "משיכיר (11.5°)", "Netz hachamah": "הנץ החמה", "Netz (sunrise)": "הנץ החמה", "Netz": "הנץ",
  "Sof zman Shema – MGA early": "סוף זמן ק״ש – מג״א מוקדם", "Sof zman Shema – MGA": "סוף זמן ק״ש – מג״א", "Sof zman Shema – from netz": "סוף זמן ק״ש – מהנץ", "Sof zman Shema – Gra": "סוף זמן ק״ש – גר״א",
  "Sof zman Shema (MGA)": "סוף זמן ק״ש (מג״א)", "Sof zman Shema (Gra)": "סוף זמן ק״ש (גר״א)",
  "Sof zman Tefillah – from alos": "סוף זמן תפילה – מעלות", "Sof zman Tefillah – from netz": "סוף זמן תפילה – מהנץ", "Sof zman Tefillah – MGA": "סוף זמן תפילה – מג״א", "Sof zman Tefillah – Gra": "סוף זמן תפילה – גר״א",
  "Chatzos": "חצות", "Mincha gedolah": "מנחה גדולה", "Mincha ketanah": "מנחה קטנה", "Plag haMincha": "פלג המנחה", "Shkias hachamah": "שקיעת החמה", "Shkia (sunset)": "שקיעת החמה", "Shkia": "שקיעה",
  "Laila": "לילה", "Laila – Rabbeinu Tam": "לילה – ר״ת", "Tzeis hakochavim (8.5°)": "צאת הכוכבים (8.5°)", "Tzeis – Rabbeinu Tam (72 min)": "צאת הכוכבים – ר״ת (72 דק׳)", "Tzeis": "צאת הכוכבים",
  "Candle lighting": "הדלקת נרות", "Kabbolas Shabbos": "קבלת שבת", "Motzei Shabbos": "מוצאי שבת", "Yom Tov ends": "מוצאי יום טוב", "Motzei Shabbos R\"T": "מוצאי שבת ר״ת",
  "Fast began": "תחילת הצום", "Fast begins": "תחילת הצום", "Fast ends": "סוף הצום" };
const zn = n => isHe() && ZHE[n] ? ZHE[n].replace(/\(([^)]*)\)/g, "\u2067($1)\u2069") + "\u200F" : n; // isolate the bracket so it doesn't flip
const znc = n => isHe() && ZHE[n] ? " he" : "";
let ZNEXT = null;
const zIn = ms => { const m = Math.ceil((ms - Date.now()) / 6e4), he = S.lang === "he"; return m <= 0 ? (he ? "עכשיו" : "now") : m < 60 ? (he ? `בעוד ${m} דק׳` : `in ${m} min`) : (he ? `בעוד ${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")} שע׳` : `in ${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min`); };
// the date at the top of a day, in the app's language only
function dayTop(rd, ev) {
  const [a, b] = dateLines(rd);
  return `<p class="hd${isHe() ? " he" : ""}">${esc(a)}</p><p class="gd${isHe() ? " he" : ""}">${esc(b)}</p>
    ${ev.ev.length ? `<div class="evs">${ev.ev.map((e, i) => `<span class="${i === 0 && (ev.kind === "yt" || dow(rd) === 6) ? "k" : ""}${isHe() ? " he" : ""}">${esc(evName(e))}</span>`).join("")}</div>` : ""}`;
}
function dayHead(rd, ev, h, g, big, z) {
  return `${dayTop(rd, ev)}
    <div class="big">${big.map(b => `<div class="${b[2] || ""}"><small class="${znc(b[0])}">${b[3] ? (isHe() ? "הבא · " : "Next · ") : ""}${esc(zn(b[0]))}</small><b>${esc(b[1])}</b>${b[3] ? `<em id="zIn">${b[3]}</em>` : ""}</div>`).join("")}</div>
    <button class="tb fullday" data-goday="${rd}"><b>${isHe() ? "כל זמני היום ›" : "Full day and zmanim ›"}</b><span>${zn("Netz")} ${tm(z.netz, "c")} · ${zn("Shkia")} ${tm(z.shkia, "f")} · ${KED(S) ? zn("Laila") + " " + tm(z.lila8, "c") : zn("Tzeis") + " " + tm(z.tzeis, "c")}</span></button>`;
}
function dayHTML(rd, compact) {
  const ev = events(rd), h = ev.h, z = Z(rd), g = gDate(rd), st = shabTimes(rd), live = rd === todayRd, nowMs = Date.now();
  const R = (name, ms, mode, k) => ({ name, t: tm(ms, mode), ms, k });
  const rows = KED(S) ? [
    R("Alos hashachar – early (16.1°)", z.alos, "r"), R("Alos hashachar (72 min)", z.alos72, "c"),
    R("Misheyakir – early", z.mish11, "r"), R("Misheyakir", z.mish52, "c"), R("Netz hachamah", z.netz, "c"),
    R("Sof zman Shema – MGA early", z.shmaMm, "f"), R("Sof zman Shema – MGA", z.shmaM, "f"), R("Sof zman Shema – from netz", z.shmaG, "f"),
    R("Sof zman Tefillah – from alos", z.tefM, "f"), R("Sof zman Tefillah – from netz", z.tefG, "f"),
    R("Chatzos", z.chatzos, "r"), R("Mincha gedolah", z.mg, "r"), R("Mincha ketanah", z.mk, "f"), R("Plag haMincha", z.plag, "r"),
    R("Shkias hachamah", z.shkia, "f", 1), R("Laila", z.lila8, "c"), R("Laila – Rabbeinu Tam", z.t72, "c")
  ] : [
    R("Alos hashachar (16.1°)", z.alos, "c"), R("Misheyakir (11.5°)", z.mish, "c"), R("Netz (sunrise)", z.netz, "c"),
    R("Sof zman Shema – MGA", z.shmaM, "f"), R("Sof zman Shema – Gra", z.shmaG, "f"),
    R("Sof zman Tefillah – MGA", z.tefM, "f"), R("Sof zman Tefillah – Gra", z.tefG, "f"),
    R("Chatzos", z.chatzos, "r"), R("Mincha gedolah", z.mg, "c"), R("Mincha ketanah", z.mk, "c"), R("Plag haMincha", z.plag, "c"),
    R("Shkia (sunset)", z.shkia, "f", 1), R("Tzeis hakochavim (8.5°)", z.tzeis, "c"), R("Tzeis – Rabbeinu Tam (72 min)", z.t72, "c")
  ];
  // today: the first box is the next zman still to come (with a countdown); other days: shkia
  const nx = live && rows.find(r => r.ms != null && r.ms > nowMs);
  ZNEXT = nx ? { ms: nx.ms, name: nx.name } : null;
  const big = [nx ? [nx.name, nx.t, "k nx", zIn(nx.ms)] : ["Shkia", tm(z.shkia, "f"), "k"], ...st.slice(0, 2)];
  const cls = r => (r.k ? "k" : "") + (live && r.ms != null && r.ms < nowMs && !r.k ? " past" : "");
  if (compact) return dayHead(rd, ev, h, g, big, z);
  return `${dayTop(rd, ev)}
    <div class="big">${big.map(b => `<div class="${b[2] || ""}"><small class="${znc(b[0])}">${b[3] ? (isHe() ? "הבא · " : "Next · ") : ""}${esc(zn(b[0]))}</small><b>${esc(b[1])}</b>${b[3] ? `<em id="zIn">${b[3]}</em>` : ""}</div>`).join("")}</div>
    <!--SLOT--><div id="zmPane">
    <div class="sec zsec"><span>${isHe() ? "זמני היום" : "Zmanim"} · ${esc(locName())}</span></div>
    <dl class="zl${isHe() ? " zhe" : ""}">${rows.map(r => `<dt class="${cls(r)}${znc(r.name)}">${zn(r.name)}</dt><dd class="${cls(r)}">${r.t}</dd>`).join("")}${st.slice(2).map(r => `<dt class="${znc(r[0])}">${esc(zn(r[0]))}</dt><dd>${esc(r[1])}</dd>`).join("")}</dl>
    ${z.alos == null ? '<div class="note">In midsummer the sun does not reach 16.1° below the horizon here, so there is no alos by degrees; many follow 72 minutes before netz (' + tm(z.netz - 72 * 6e4, "c") + ').</div>' : ""}
    ${extrasHTML(rd)}
    <div class="note">${KED(S) ? T("Following the Kedassia (UOHC) luach for London", "לפי לוח כדסיה (התאחדות) לונדון") : T("Candle lighting " + S.cand + " min before shkia", "הדלקת נרות " + S.cand + " דק׳ לפני השקיעה")} · ${T("change in Settings", "לשינוי בהגדרות")}</div></div>`;
}
