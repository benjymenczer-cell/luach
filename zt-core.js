// ---- Hebrew calendar (arithmetic, Reingold & Dershowitz) ----
const EPOCH = -1373427;
const leap = y => ((7 * y + 1) % 19) < 7;
function elapsed(y) {
  const m = Math.floor((235 * y - 234) / 19);
  const p = 12084 + 13753 * m;
  let d = 29 * m + Math.floor(p / 25920);
  if ((3 * (d + 1)) % 7 < 3) d++;
  return d;
}
const nyC = {};
function ny(y) {
  if (nyC[y] != null) return nyC[y];
  const a = elapsed(y - 1), b = elapsed(y), c = elapsed(y + 1);
  const corr = (c - b === 356) ? 2 : ((b - a === 382) ? 1 : 0);
  return (nyC[y] = EPOCH + b + corr);
}
const ylen = y => ny(y + 1) - ny(y);
const lastM = y => leap(y) ? 13 : 12;
function mlen(m, y) {
  if ([2, 4, 6, 10, 13].includes(m)) return 29;
  if (m === 12 && !leap(y)) return 29;
  if (m === 8 && ylen(y) % 10 !== 5) return 29;
  if (m === 9 && ylen(y) % 10 === 3) return 29;
  return 30;
}
function fx(y, m, d) {
  let r = ny(y) + d - 1;
  if (m < 7) {
    for (let i = 7; i <= lastM(y); i++) r += mlen(i, y);
    for (let i = 1; i < m; i++) r += mlen(i, y);
  } else for (let i = 7; i < m; i++) r += mlen(i, y);
  return r;
}
function heb(rd) {
  let y = Math.floor((rd - EPOCH) / (35975351 / 98496));
  while (ny(y + 1) <= rd) y++;
  while (ny(y) > rd) y--;
  let m = rd < fx(y, 1, 1) ? 7 : 1;
  while (rd > fx(y, m, mlen(m, y))) m++;
  return { y, m, d: rd - fx(y, m, 1) + 1 };
}
const rdOf = (y, m, d) => Math.floor(Date.UTC(y, m, d) / 864e5) + 719163; // m 0-based
const msOf = rd => (rd - 719163) * 864e5;
const dow = rd => ((rd % 7) + 7) % 7; // 0 = Sunday

// ---- names ----
const MEN = ["", "Nisan", "Iyar", "Sivan", "Tammuz", "Av", "Elul", "Tishrei", "Cheshvan", "Kislev", "Teves", "Shevat", "Adar", "Adar II"];
const MHE = ["", "ניסן", "אייר", "סיון", "תמוז", "אב", "אלול", "תשרי", "חשון", "כסלו", "טבת", "שבט", "אדר", "אדר ב׳"];
const mName = (m, y, he) => (m === 12 && leap(y)) ? (he ? "אדר א׳" : "Adar I") : (he ? MHE : MEN)[m];
function gem(n) {
  const o = ["", "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט"], t = ["", "י", "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ"], h = ["", "ק", "ר", "ש", "ת"];
  n %= 1000; let s = "";
  while (n >= 400) { s += "ת"; n -= 400; }
  if (n >= 100) { s += h[Math.floor(n / 100)]; n %= 100; }
  if (n === 15) s += "טו"; else if (n === 16) s += "טז"; else s += t[Math.floor(n / 10)] + o[n % 10];
  return s.length === 1 ? s + "׳" : s.slice(0, -1) + "״" + s.slice(-1);
}

// ---- holidays (diaspora) ----
const YT = { 7: [1, 2, 10, 15, 16, 22, 23], 1: [15, 16, 21, 22], 3: [6, 7] };
const isYT = rd => { const h = heb(rd); return (YT[h.m] || []).includes(h.d); };
const isCH = h => (h.m === 7 && h.d >= 17 && h.d <= 21) || (h.m === 1 && h.d >= 17 && h.d <= 20);

function events(rd) {
  const h = heb(rd), { y, m, d } = h, w = dow(rd), am = leap(y) ? 13 : 12;
  const ev = []; let kind = "";
  const add = (n, k) => { ev.push(n); if (k && (!kind || k === "yt")) kind = k; };
  if (m === 7) {
    if (d <= 2) add("Rosh Hashanah " + (d === 1 ? "I" : "II"), "yt");
    if ((d === 3 && w !== 6) || (d === 4 && w === 0)) add("Tzom Gedaliah", "fast");
    if (d === 9) add("Erev Yom Kippur");
    if (d === 10) add("Yom Kippur", "yt");
    if (d === 14) add("Erev Sukkos");
    if (d === 15 || d === 16) add("Sukkos " + (d - 14), "yt");
    if (d >= 17 && d <= 20) add("Chol HaMoed Sukkos", "ch");
    if (d === 21) add("Hoshana Rabbah", "ch");
    if (d === 22) add("Shemini Atzeres", "yt");
    if (d === 23) add("Simchas Torah", "yt");
  }
  const c = rd - fx(y, 9, 25);
  if (c >= 0 && c < 8) add("Chanukah · day " + (c + 1), "fest");
  if (m === 9 && d === 24) add("Erev Chanukah");
  if (m === 10 && d === 10) add("Asarah BeTeves", "fast");
  if (m === 11 && d === 15) add("Tu BiShvat");
  if (leap(y) && m === 12 && d === 14) add("Purim Katan");
  if (m === am) {
    if ((d === 13 && w !== 6) || (d === 11 && w === 4)) add("Taanis Esther", "fast");
    if (d === 14) add("Purim", "fest");
    if (d === 15) add("Shushan Purim");
  }
  if (m === 1) {
    if (d === 14) add("Erev Pesach");
    if (d === 15 || d === 16) add("Pesach " + (d - 14), "yt");
    if (d >= 17 && d <= 20) add("Chol HaMoed Pesach", "ch");
    if (d === 21 || d === 22) add("Pesach " + (d - 14), "yt");
  }
  if (m === 2 && d === 14) add("Pesach Sheni");
  if (m === 2 && d === 18) add("Lag BaOmer", "fest");
  if (m === 3 && d === 5) add("Erev Shavuos");
  if (m === 3 && (d === 6 || d === 7)) add("Shavuos " + (d - 5), "yt");
  if (m === 4 && ((d === 17 && w !== 6) || (d === 18 && w === 0))) add("Shivah Asar BeTammuz", "fast");
  if (m === 5 && ((d === 9 && w !== 6) || (d === 10 && w === 0))) add("Tishah BeAv", "fast");
  if (m === 5 && d === 15) add("Tu BeAv");
  if (m === 6 && d === 29) add("Erev Rosh Hashanah");
  // Yom Kippur Katan: the day before Rosh Chodesh, brought forward to Thursday from Friday/Shabbos (not before Tishrei, Teves or Iyar)
  { const rcd = (x) => { const q = heb(x); return q.d === 1 || q.d === 30; };
    const firstRc = r => rcd(r) && !rcd(r - 1);
    for (const k of [1, 2, 3]) { const t = rd + k; if (!firstRc(t)) continue; const q = heb(t); const mm = q.d === 30 ? (q.m === lastM(q.y) ? 1 : q.m + 1) : q.m;
      if ([7, 10, 2].includes(mm)) break; let e = t - 1; while (dow(e) === 5 || dow(e) === 6) e--; if (e === rd) add("Yom Kippur Katan"); break; } }
  if (d === 30 || (d === 1 && m !== 7)) add("Rosh Chodesh " + mName(d === 30 ? (m === lastM(y) ? 1 : m + 1) : m, y), "rc");
  const om = rd - fx(y, 1, 15) + 1;
  if (m <= 3 && om >= 1 && om <= 49) ev.push("Omer tonight: " + om);
  if (w === 6) {
    const p = parsha(rd); if (p) { ev.unshift(p); }
    const sp = special(rd, h); if (sp) ev.push(sp);
  }
  return { h, ev, kind: kind || (w === 6 ? "shab" : "") };
}

function special(rd, h) {
  const { y, m, d } = h, am = leap(y) ? 13 : 12;
  const s = [];
  if (m === 7 && d >= 3 && d <= 9) s.push("Shabbos Shuvah");
  const a1 = fx(y, am, 1), n1 = fx(y, 1, 1);
  if (m >= 11 || m === 1) {
    if (rd >= a1 - 6 && rd <= a1) s.push("Shabbos Shekalim");
    if (rd >= fx(y, am, 14) - 7 && rd <= fx(y, am, 13)) s.push("Shabbos Zachor");
    if (rd + 7 >= n1 - 6 && rd + 7 <= n1) s.push("Shabbos Parah");
    if (rd >= n1 - 6 && rd <= n1) s.push("Shabbos HaChodesh");
  }
  if (m === 1 && d >= 8 && d <= 14) s.push("Shabbos HaGadol");
  if (m === 5 && d >= 3 && d <= 9) s.push("Shabbos Chazon");
  if (m === 5 && d >= 10 && d <= 16) s.push("Shabbos Nachamu");
  if (d >= 23 && d <= 29 && m !== 6) s.push("Mevarchim " + mName(m === lastM(y) ? 1 : m + 1, y));
  return s.join(" · ");
}

// ---- parsha (diaspora) ----
const PAR = ["Bereishis", "Noach", "Lech Lecha", "Vayeira", "Chayei Sarah", "Toldos", "Vayeitzei", "Vayishlach", "Vayeishev", "Mikeitz", "Vayigash", "Vayechi",
  "Shemos", "Va'eira", "Bo", "Beshalach", "Yisro", "Mishpatim", "Terumah", "Tetzaveh", "Ki Sisa", "Vayakhel", "Pekudei",
  "Vayikra", "Tzav", "Shemini", "Tazria", "Metzora", "Acharei Mos", "Kedoshim", "Emor", "Behar", "Bechukosai",
  "Bamidbar", "Naso", "Behaaloscha", "Shelach", "Korach", "Chukas", "Balak", "Pinchas", "Mattos", "Masei",
  "Devarim", "Vaeschanan", "Eikev", "Re'eh", "Shoftim", "Ki Seitzei", "Ki Savo", "Nitzavim", "Vayeilech", "Haazinu"];
const parC = {};
function fill(map, rds, from, to, order, last) {
  const n = to - from + 1, comb = new Set(order.slice(0, Math.max(0, n - rds.length)));
  const slots = [];
  for (let i = from; i <= to; i++) {
    if (comb.has(i)) { slots.push(PAR[i] + "–" + PAR[i + 1]); i++; } else slots.push(PAR[i]);
  }
  if (last) slots[slots.length - 1] = last;
  rds.forEach((r, i) => { if (slots[i]) map[r] = slots[i]; });
}
function shabs(a, b) { const r = []; for (let x = a; x <= b; x++) if (dow(x) === 6 && !isYT(x) && !isCH(heb(x))) r.push(x); return r; }
function parYear(y) {
  if (parC[y]) return parC[y];
  const mp = {};
  const t = shabs(ny(y), fx(y, 7, 22));
  if (t.length === 2) { mp[t[0]] = "Vayeilech"; mp[t[1]] = "Haazinu"; } else if (t.length === 1) mp[t[0]] = "Haazinu";
  // Bereishis..Bamidbar before Shavuos; in the rare years with a spare Shabbos, Naso is also read before Shavuos
  const A = shabs(fx(y, 7, 24), fx(y, 3, 5)), B = shabs(fx(y, 3, 8), fx(y, 5, 9));
  const spare = A.length > 34 ? A.splice(34) : [];
  fill(mp, A, 0, 33, [31, 28, 26, 21]);
  fill(mp, [...spare, ...B], 34, 43, [41, 38]);
  const nw = dow(ny(y + 1));
  fill(mp, shabs(fx(y, 5, 10), ny(y + 1) - 1), 44, 50, [], (nw === 4 || nw === 6) ? "Nitzavim–Vayeilech" : "Nitzavim");
  return (parC[y] = mp);
}
const parsha = rd => parYear(heb(rd).y)[rd] || "";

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
