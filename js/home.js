// Home screen: today at a glance, then one button for each part of the app. Also the language switch (English or Hebrew).
const T = (en, he) => S.lang === "he" ? he : en;
const WD_HE = ["יום ראשון", "יום שני", "יום שלישי", "יום רביעי", "יום חמישי", "יום שישי", "שבת קודש"];
const GM_HE = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"];
// a day's date in the chosen language: [main line, second line]
function dateLines(rd) {
  const g = gDate(rd), h = heb(rd);
  return S.lang === "he" ? [hebStr(h), `${WD_HE[dow(rd)]} · ${g.d} ב${GM_HE[g.m]} ${g.y}`] : [`${WD[dow(rd)]} ${g.d} ${GM[g.m]} ${g.y}`, engHeb(h)];
}
// event and parsha names in Hebrew
const HE_WORDS = { Bereishis: "בראשית", Noach: "נח", "Lech Lecha": "לך לך", Vayeira: "וירא", "Chayei Sarah": "חיי שרה", Toldos: "תולדות", Vayeitzei: "ויצא", Vayishlach: "וישלח", Vayeishev: "וישב", Mikeitz: "מקץ", Vayigash: "ויגש", Vayechi: "ויחי",
  Shemos: "שמות", "Va'eira": "וארא", Bo: "בא", Beshalach: "בשלח", Yisro: "יתרו", Mishpatim: "משפטים", Terumah: "תרומה", Tetzaveh: "תצוה", "Ki Sisa": "כי תשא", Vayakhel: "ויקהל", Pekudei: "פקודי",
  Vayikra: "ויקרא", Tzav: "צו", Shemini: "שמיני", Tazria: "תזריע", Metzora: "מצורע", "Acharei Mos": "אחרי מות", Kedoshim: "קדושים", Emor: "אמור", Behar: "בהר", Bechukosai: "בחקותי",
  Bamidbar: "במדבר", Naso: "נשא", Behaaloscha: "בהעלותך", Shelach: "שלח", Korach: "קרח", Chukas: "חקת", Balak: "בלק", Pinchas: "פינחס", Mattos: "מטות", Masei: "מסעי",
  Devarim: "דברים", Vaeschanan: "ואתחנן", Eikev: "עקב", "Re'eh": "ראה", Shoftim: "שופטים", "Ki Seitzei": "כי תצא", "Ki Savo": "כי תבוא", Nitzavim: "נצבים", Vayeilech: "וילך", Haazinu: "האזינו", "Vezos Haberachah": "וזאת הברכה",
  "Erev Rosh Hashanah": "ערב ראש השנה", "Rosh Hashanah I": "ראש השנה א׳", "Rosh Hashanah II": "ראש השנה ב׳", "Tzom Gedaliah": "צום גדליה", "Shabbos Shuvah": "שבת שובה", "Erev Yom Kippur": "ערב יום הכיפורים", "Yom Kippur Katan": "יום כיפור קטן", "Yom Kippur": "יום הכיפורים",
  "Erev Sukkos": "ערב סוכות", "Chol HaMoed Sukkos": "חול המועד סוכות", "Hoshana Rabbah": "הושענא רבה", "Shemini Atzeres": "שמיני עצרת", "Simchas Torah": "שמחת תורה", Sukkos: "סוכות",
  "Erev Chanukah": "ערב חנוכה", Chanukah: "חנוכה", day: "נר", "Asarah BeTeves": "עשרה בטבת", "Tu BiShvat": "ט״ו בשבט", "Purim Katan": "פורים קטן", "Shabbos Shekalim": "שבת שקלים", "Shabbos Zachor": "שבת זכור",
  "Taanis Esther": "תענית אסתר", "Shushan Purim": "שושן פורים", Purim: "פורים", "Shabbos Parah": "שבת פרה", "Shabbos HaChodesh": "שבת החודש", "Shabbos HaGadol": "שבת הגדול", "Erev Pesach": "ערב פסח",
  "Chol HaMoed Pesach": "חול המועד פסח", "Pesach Sheni": "פסח שני", Pesach: "פסח", "Omer tonight:": "ספירת העומר הלילה:", "Lag BaOmer": "ל״ג בעומר", "Erev Shavuos": "ערב שבועות", Shavuos: "שבועות",
  "Shivah Asar BeTammuz": "שבעה עשר בתמוז", "Shabbos Chazon": "שבת חזון", "Tishah BeAv": "תשעה באב", "Shabbos Nachamu": "שבת נחמו", "Tu BeAv": "ט״ו באב", Mevarchim: "מברכים", "Rosh Chodesh": "ראש חודש",
  "Adar I": "אדר א׳", "Adar II": "אדר ב׳", Cheshvan: "חשון", Kislev: "כסלו", Teves: "טבת", Shevat: "שבט", Adar: "אדר", Nisan: "ניסן", Iyar: "אייר", Sivan: "סיון", Tammuz: "תמוז", Av: "אב", Elul: "אלול", Tishrei: "תשרי" };
const HE_KEYS = Object.keys(HE_WORDS).sort((a, b) => b.length - a.length);
const HE_RE = new RegExp("(^|[\\s·–(:])(" + HE_KEYS.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")(?=$|[\\s·–):])", "g");
function heName(s) { if (!s) return s; return s.replace(HE_RE, (m, a, w) => a + HE_WORDS[w]).replace(/(^|\s)(\d{1,2})(?=$|\s|·)/g, (m, a, n) => a + gem(+n)); }
const evName = s => S.lang === "he" ? heName(s) : s;
const parshaName = rd => evName(parsha(rd));

// the next zman to come today: [name, ms]
function nextZman() {
  const now = Date.now(), k = KED(S);
  const list = rd => { const z = Z(rd); return [["Alos hashachar", z.alos], ["Netz hachamah", z.netz], ["Sof zman Shema (MGA)", z.shmaM], ["Sof zman Shema (Gra)", z.shmaG], ["Chatzos", z.chatzos], ["Mincha gedolah", z.mg], ["Plag haMincha", z.plag], ["Shkia", z.shkia], [k ? "Laila" : "Tzeis", k ? z.lila8 : z.tzeis]]; };
  return list(todayRd).find(x => x[1] && x[1] > now) || list(todayRd + 1).find(x => x[1] && x[1] > now) || null;
}

// one button for each part of the app
const HOME = [
  { id: "today", en: "Zmanim", he: "זמני היום", ic: '<path d="M3 17h18M6 17a6 6 0 0 1 12 0M12 5v2M5 10l1.5 1M19 10l-1.5 1M7 21h10"/>', sub: () => { const n = nextZman(); return n ? `${zn(n[0])} ${tm(n[1], "f")}` : T("Shkia ", "שקיעה ") + tm(Z(todayRd).shkia, "f"); } },
  { id: "min", en: "Minyanim", he: "מניינים", ic: '<circle cx="8" cy="7" r="2.5"/><circle cx="16" cy="7" r="2.5"/><path d="M3.5 19v-2.5a4.5 4.5 0 0 1 9 0V19M11.5 19v-2.5a4.5 4.5 0 0 1 9 0V19"/>', sub: () => T("Golders Green", "גולדרס גרין") },
  { id: "month", en: "Calendar", he: "לוח השנה", ic: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', sub: () => S.lang === "he" ? mName(heb(todayRd).m, heb(todayRd).y, true) : GM[gDate(todayRd).m] },
  { id: "sid", en: "Siddur", he: "סידור", ic: '<path d="M6 3h11a2 2 0 0 1 2 2v16H8a2 2 0 0 1-2-2V3z"/><path d="M6 17a2 2 0 0 1 2-2h11M10 7h6M10 10h6"/>', sub: () => nusach() === "s" ? T("Nusach Sefard", "נוסח ספרד") : T("Nusach Ashkenaz", "נוסח אשכנז") },
  { id: "teh", en: "Tehillim", he: "תהלים", ic: '<path d="M12 3c-3 4-3 7 0 9 3-2 3-5 0-9zM5 21c1-5 4-8 7-9 3 1 6 4 7 9"/>', sub: () => { const r = TDAY[heb(todayRd).d - 1]; return r[0] === 119 ? "119" : (S.lang === "he" ? `${gem(r[0])}–${gem(r[1])}` : `${r[0]}–${r[1]}`); } },
  { id: "sm", en: "Shnayim Mikra", he: "שנים מקרא", ic: '<path d="M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5zM12 6v14"/>', sub: () => parshaName(smShabbos(0)) },
  { id: "hft", en: "Haftarah", he: "הפטרה", ic: '<path d="M5 4h10l4 4v12H5z"/><path d="M15 4v4h4M8 12h8M8 16h8"/>', sub: () => parshaName(smShabbos(0)) },
  { id: "daf", en: "Daf Yomi", he: "דף יומי", ic: '<rect x="4" y="3" width="16" height="18" rx="1.5"/><rect x="9" y="7" width="6" height="7"/><path d="M6 7h1M6 10h1M17 7h1M17 10h1M6 17h12"/>', sub: () => { const d = dafYomi(todayRd); return S.lang === "he" ? `${d.he} ${gem(d.daf)}` : `${d.e} ${d.daf}`; } },
  { id: "amud", en: "Amud HaYomi", he: "עמוד היומי", ic: '<rect x="6" y="3" width="12" height="18" rx="1.5"/><path d="M9 8h6M9 11h6M9 14h4"/>', sub: () => { const a = amudYomi(todayRd); return S.lang === "he" ? `${a.he} ${gem(a.daf)}${a.side === "a" ? "." : ":"}` : `${a.e} ${a.daf}${a.side}`; } },
  { id: "iyun", en: "Iyun HaAmud", he: "עיון העמוד", ic: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>', sub: () => T("Dirshu", "דרשו") },
  { id: "mb", en: "Mishnah Berurah", he: "משנה ברורה", ic: '<path d="M4 5h7v15H4zM13 5h7v15h-7z"/><path d="M6 9h3M15 9h3M6 12h3M15 12h3"/>', sub: () => T("Dirshu daily", "דרשו יומי"), lbl: "dhLbl" },
  { id: "my", en: "Mishnah Yomis", he: "משנה יומית", ic: '<path d="M4 6h16M4 10h16M4 14h10M4 18h7"/>', sub: () => "", lbl: "myLbl" },
  { id: "cc", en: "Chofetz Chaim", he: "חפץ חיים", ic: '<path d="M7 11h10M7 15h6"/><path d="M4 5h16v11a3 3 0 0 1-3 3H8l-4 3z"/>', sub: () => "", lbl: "ccLbl" },
  { id: "sh", en: "Shmiras HaLashon", he: "שמירת הלשון", ic: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>', sub: () => "", lbl: "shLbl" },
  { id: "bt", en: "Shaar HaBitachon", he: "שער הבטחון", ic: '<path d="M6 21V9a6 6 0 0 1 12 0v12M4 21h16M10 21v-5h4v5"/>', sub: () => "", lbl: "btLbl" },
  { id: "sheets", en: "Parsha sheets", he: "גליונות", ic: '<path d="M7 3h8l4 4v14H7z"/><path d="M4 6v15h12"/>', sub: () => "באר הפרשה · חוקי חיים" },
  { id: "kl", en: "Kiddush Levanah", he: "קידוש לבנה", ic: '<path d="M15 3a8 8 0 1 0 6 13A7 7 0 0 1 15 3z"/>', sub: () => { const k = klNight(todayRd); return k?.ok ? T("Tonight", "הלילה") : k ? T("Not tonight", "לא הלילה") : ""; } },
  { id: "derech", en: "Tefillas haderech", he: "תפילת הדרך", ic: '<path d="M8 21l3-18M16 21l-3-18M12 7v2M12 12v2M12 17v2"/>', sub: () => "" },
  { id: "more", en: "Tools & settings", he: "כלים והגדרות", ic: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>', sub: () => "" }
];

// Home's sections
const HSEC = [["Davening", "תפילה", ["today", "min", "sid", "teh", "kl", "derech"]], ["This week", "פרשת השבוע", ["sm", "hft", "sheets"]],
  ["Daily learning", "לימוד יומי", ["daf", "amud", "iyun", "mb", "my", "cc", "sh", "bt"]], ["More", "עוד", ["month", "more"]]];
const subOf = x => { try { return x.sub() || ""; } catch (e) { return ""; } };
const tileHTML = x => `<button class="htile" data-home="${x.id}"><svg viewBox="0 0 24 24" aria-hidden="true">${x.ic}</svg><b>${T(x.en, x.he)}</b><span${x.lbl ? ` id="${x.lbl}"` : ""}>${esc(subOf(x))}</span></button>`;
// recently opened tefillos and kapitlach: "continue where you left off"
function recentAdd() {
  const o = sidOpen; if (!o || o.hal || o.ccsh || o.hft || (o.teh && !(o.range && o.range[0] === o.range[1] && !o.half))) return;
  const key = JSON.stringify(o.path || o.book || o.range || o.derech || o.label);
  const old = (S.recent || []).find(x => x.key === key), ent = { key, o, en: o.teh ? "Tehillim " + o.range[0] : o.label, he: o.teh ? "תהלים " + gem(o.range[0]) : old?.he || null, nus: o.nus };
  S.recent = [ent, ...(S.recent || []).filter(x => x.key !== key)].slice(0, 4);
  save();
  // the Hebrew name of a tefillah, from the siddur's own contents
  if (!ent.he && o.path) sidIndex(o.nus || nusach()).then(idx => { let l = idx, n; for (const k of o.path) { n = (l || []).find(x => x.e === k); l = n?.c; } if (n) { ent.he = n.t; save(); } }).catch(() => {});
}
const recentHTML = () => (S.recent || []).length ? `<div class="hsec">${T("Recently opened", "נפתחו לאחרונה")}</div><div class="card hrec">${S.recent.map((x, i) => `<button class="tb" data-rec="${i}"><b${S.lang === "he" && x.he ? ' class="he"' : ""}>${esc(S.lang === "he" && x.he ? x.he : x.en)}</b><span>${x.o.teh ? T("Tehillim", "תהלים") : x.nus === "s" ? T("Siddur · Sefard", "סידור · ספרד") : T("Siddur · Ashkenaz", "סידור · אשכנז")}</span></button>`).join("")}</div>` : "";
// Home in the layout chosen in Settings: button grid, sefer list, or side menu
const rowHTML = (x, cls) => `<button class="hrow ${cls || ""}" data-home="${x.id}"><i><svg viewBox="0 0 24 24" aria-hidden="true">${x.ic}</svg></i><span class="hrt"><b>${T(x.en, x.he)}</b><small${x.lbl ? ` id="${x.lbl}"` : ""}>${esc(subOf(x))}</small></span></button>`;
function homeList() {
  const n = nextZman(), [d1] = dateLines(todayRd), ev = events(todayRd).ev.filter(e => !/^Omer/.test(e));
  const open = S.hOpen || {};
  return `<button class="hbar" data-home="today"><i class="hdot"></i><b>${esc(d1)}</b><span>${esc(locName())}${n ? " · " + esc(zn(n[0])) + " " + tm(n[1], "f") : ""}</span></button>
    ${ev.length ? `<p class="hev2">${ev.map(e => esc(evName(e))).join(" · ")}</p>` : ""}
    ${(S.recent || []).length ? `<details class="hcard" open><summary>${T("Recently opened", "נפתחו לאחרונה")}</summary>${S.recent.map((x, i) => `<button class="hrow" data-rec="${i}"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h4v15H4zM10 5h4v15h-4zM16 6l3.5-1 3 14-3.5 1z"/></svg></i><span class="hrt"><b${S.lang === "he" && x.he ? ' class="he"' : ""}>${esc(S.lang === "he" && x.he ? x.he : x.en)}</b><small>${x.o.teh ? T("Tehillim", "תהלים") : x.nus === "s" ? T("Siddur · Sefard", "סידור · ספרד") : T("Siddur · Ashkenaz", "סידור · אשכנז")}</small></span></button>`).join("")}</details>` : ""}
    ${HSEC.map(([en, he, ids], k) => `<details class="hcard" data-sec="${k}"${open[k] === false ? "" : " open"}><summary>${T(en, he)}</summary>${ids.map(id => rowHTML(HOME.find(x => x.id === id))).join("")}</details>`).join("")}`;
}
function homeMenu() {
  const n = nextZman(), [d1, d2] = dateLines(todayRd);
  return `<div class="mtoday" data-home="today"><b>${esc(d1)}</b><span>${esc(d2)}</span>${n ? `<em>${T("Next", "הבא")} · ${esc(zn(n[0]))} · ${tm(n[1], "f")} <small id="hIn">${zIn(n[1])}</small></em>` : ""}</div>
    ${(S.recent || []).length ? `<div class="mcard">${S.recent.slice(0, 2).map((x, i) => `<button class="hrow tile" data-rec="${i}"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h11a2 2 0 0 1 2 2v16H8a2 2 0 0 1-2-2V3z"/></svg></i><span class="hrt"><b>${esc(S.lang === "he" && x.he ? x.he : x.en)}</b><small>${T("Continue", "המשך")}</small></span></button>`).join("")}</div>` : ""}
    <div class="mcard">${["today", "min", "sid", "teh", "sm", "daf"].map(id => rowHTML(HOME.find(x => x.id === id), "tile")).join("")}</div>
    <p class="mhint">${T("Everything else is in the menu ☰", "כל השאר בתפריט ☰")}</p>`;
}
function drawerOpen(on) {
  const d = $("drawer");
  if (!on) { d.hidden = true; document.documentElement.classList.remove("drawer-on"); return; }
  const n = nextZman();
  d.innerHTML = `<div class="dscrim" data-dclose></div><nav class="dpanel"><div class="dhead"><img src="icon-180.png" alt=""><b>${T("Luach", "לוח")}</b></div>
    ${HSEC.map(([en, he, ids]) => `<div class="dsec">${T(en, he)}</div>${ids.map(id => { const x = HOME.find(y => y.id === id); return `<button class="drow" data-home="${x.id}"><svg viewBox="0 0 24 24" aria-hidden="true">${x.ic}</svg>${T(x.en, x.he)}</button>`; }).join("")}`).join("")}
    <button class="drow" data-dsearch><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>${T("Search", "חיפוש")}</button>
    ${n ? `<p class="dfoot">${T("Next", "הבא")} · ${esc(zn(n[0]))} · ${tm(n[1], "f")}</p>` : ""}</nav>`;
  d.hidden = false; requestAnimationFrame(() => document.documentElement.classList.add("drawer-on"));
}
function drawHome() {
  document.documentElement.dataset.home = S.homeLayout || "grid";
  if (S.homeLayout === "list") { $("vHome").innerHTML = homeList(); fillLearn(); return; }
  if (S.homeLayout === "menu") { $("vHome").innerHTML = homeMenu(); return; }
  const [d1, d2] = dateLines(todayRd), ev = events(todayRd).ev.filter(e => !/^Omer/.test(e)), n = nextZman();
  $("vHome").innerHTML = `<div class="hhead">
      <button class="hpill" data-home="today"><p class="hdate">${esc(d1)}</p><p class="hsub">${esc(d2)} · ${esc(locName())}</p></button>
      ${ev.length ? `<p class="hev">${ev.map(e => esc(evName(e))).join(" · ")}</p>` : ""}
      ${n ? `<div class="hnext"><span>${T("Next", "הזמן הבא")} · ${esc(zn(n[0]))}</span><b>${tm(n[1], "f")}</b><em id="hIn">${zIn(n[1])}</em></div>` : ""}
    </div>
    ${recentHTML()}
    ${HSEC.map(([en, he, ids]) => `<div class="hsec">${T(en, he)}</div><div class="hgrid">${ids.map(id => tileHTML(HOME.find(x => x.id === id))).join("")}</div>`).join("")}`;
  fillLearn();
}
// open a part of the app from Home
async function homeOpen(id) {
  const go = (v, f) => { navPush(); S.view = v; f && f(); save(); render(); scrollTo(0, 0); };
  if (["today", "min", "month", "more"].includes(id)) return go(id, () => { sel = todayRd; setMonthFrom(sel); });
  if (id === "sid") return go("sid", () => { sidOpen = null; });
  if (id === "sm") return go("sm", () => { smWeek = 0; smOpen = null; });
  if (id === "hft") return hftOpen(smShabbos(0));
  if (id === "daf" || id === "amud") return gemTap(id);
  if (id === "iyun") return iyunTap();
  if (id === "teh") return moreClick({ target: { closest: () => ({ id: "tehToday", dataset: {} }) } });
  if (id === "mb") return moreClick({ target: { closest: () => ({ id: "halToday", dataset: {} }) } });
  if (id === "cc") return moreClick({ target: { closest: () => ({ id: "ccToday", dataset: {} }) } });
  if (id === "sh") return moreClick({ target: { closest: () => ({ id: "shToday", dataset: {} }) } });
  if (id === "bt") return moreClick({ target: { closest: () => ({ id: "btToday", dataset: {} }) } });
  if (id === "my" || id === "sheets") return go("pg", () => { S.pg = id; });
  if (id === "kl") return go("sid", () => { sidOpen = nusach() === "s" ? { nus: "s", path: ["Kiddush Levanah"], svc: "night", label: "Kiddush Levanah" } : { nus: "a", path: ["Weekday", "Maariv", "Birkat HaLevana"], svc: "night", label: "Kiddush Levanah" }; });
  if (id === "derech") return go("sid", () => { sidOpen = { nus: nusach(), derech: 1, label: "Tefillas haderech" }; });
}
document.addEventListener("click", e => {
  if (e.target.closest("#hSet")) return homeOpen("more");
  if (e.target.closest("#hMenu")) return drawerOpen(true);
  if (e.target.closest("[data-dclose]")) return drawerOpen(false);
  if (e.target.closest("[data-dsearch]")) { drawerOpen(false); navPush(); S.view = "find"; save(); render(); return; }
  if (e.target.closest("#drawer [data-home]")) drawerOpen(false);
  if (e.target.closest("#hSrch")) { navPush(); S.view = "find"; save(); render(); setTimeout(() => $("fq")?.focus(), 50); return; }
  const rc = e.target.closest("[data-rec]"); if (rc) { const x = S.recent[+rc.dataset.rec]; navPush(); S.view = "sid"; sidOpen = x.o; save(); render(); scrollTo(0, 0); return; }
  const fr = e.target.closest("[data-find]"); if (fr) { const r = FOUND[+fr.dataset.find]; if (r) r.go(); return; }
  const t = e.target.closest("[data-home]"); if (t) { e.preventDefault(); homeOpen(t.dataset.home); } });

// a screen of its own for Mishnah Yomis and for the parsha sheets
async function drawPg() {
  const box = $("vPg");
  if (S.pg === "sheets") { box.innerHTML = sheetsHTML(); return; }
  box.innerHTML = `<div class="card"><p class="gd">${T("Loading…", "טוען…")}</p></div>`;
  try {
    const my = await mishnahYomis(todayRd), f = await getJSON("m/" + my[0].t + ".json"), f2 = my[1] && my[1].t !== my[0].t ? await getJSON("m/" + my[1].t + ".json") : f;
    if (S.view !== "pg" || S.pg !== "my") return;
    box.innerHTML = `<div class="card"><div class="sidb" style="font-size:${S.fs || 22}px">${my.map((x, i) => { const src = i && f2 ? f2 : f; return `<h4 class="sh">${esc(src.he || x.he)} ${gem(x.c)}:${gem(x.m)}</h4><p>${esc(src.ch[x.c - 1][x.m - 1])}</p>`; }).join("")}</div>
      <p class="cred">${T("Mishnah Yomis: two mishnayos a day, text via Sefaria.", "משנה יומית: שתי משניות ליום, הטקסט מספריא.")}</p></div>`;
  } catch (e) { box.innerHTML = `<div class="card"><p>${T("Needs a connection once to download.", "צריך חיבור לאינטרנט פעם אחת להורדה.")}</p></div>`; }
}

// fixed words of the page itself (Settings, Calendar), in Hebrew when the app is set to Hebrew
const I18N = { "Home screen": "מסך הבית", "Button grid": "כפתורים", "Sefer list": "רשימה", "Side menu": "תפריט צד", "Navy and gold": "כחול כהה וזהב", "Blue": "כחול", "All texts, about 15 MB": "כל הטקסטים, כ-15 מגה", "Settings, ticks and dates": "הגדרות, סימונים ותאריכים", "Add a date": "הוספת תאריך", "Name": "שם", "Type": "סוג", "Yahrzeit": "יארצייט", "Birthday": "יום הולדת",
  "English date": "תאריך לועזי", "After shkia": "אחרי השקיעה", "or the Hebrew date:": "או התאריך העברי:", "Add": "הוסף", "To Hebrew": "לעברי", "To English": "ללועזי", "Bar mitzvah": "בר מצוה",
  "Calendar: tap the link, then Subscribe. Times are the Kedassia (London) times. To get alerts, turn off \"Remove Alerts\" for this calendar in iPhone Settings › Calendar › Accounts.": "יומן: הקש על הקישור ואז Subscribe. הזמנים לפי כדסיה (לונדון).",
  "Add a yahrzeit or Hebrew birthday and the app works out its date every year.": "הוסף יארצייט או יום הולדת עברי והאפליקציה תחשב את התאריך בכל שנה.", "Language": "שפה", "Times follow": "הזמנים לפי", "Luach": "לוח", "Kedassia (UOHC), London": "כדסיה (התאחדות), לונדון", "Calculated for a location": "חישוב למקום", "Place": "מקום", "Location": "מיקום",
  "Shabbos and Yom Tov": "שבת ויום טוב", "Candle lighting": "הדלקת נרות", "Ends": "צאת", "15 min before shkia": "15 דק׳ לפני השקיעה", "18 min before shkia": "18 דק׳ לפני השקיעה", "20 min before shkia": "20 דק׳ לפני השקיעה", "40 min before shkia": "40 דק׳ לפני השקיעה",
  "Tzeis (8.5°)": "צאת הכוכבים (8.5°)", "50 min after shkia": "50 דק׳ אחרי השקיעה", "72 min (Rabbeinu Tam)": "72 דק׳ (ר״ת)", "Display": "תצוגה", "Look": "עיצוב", "Classic": "קלאסי", "Blue (Luach Hayom style)": "כחול",
  "Time format": "תבנית שעה", "24-hour": "24 שעות", "12-hour": "12 שעות", "Shkia on month grid": "שקיעה בלוח החודשי", "Hide": "הסתר", "Show": "הצג", "How the times are worked out": "איך הזמנים מחושבים", "Settings": "הגדרות",
  "Grid": "לוח", "List": "רשימה", "Go to": "עבור ל", "Today": "היום", "Sun": "א׳", "Mon": "ב׳", "Tue": "ג׳", "Wed": "ד׳", "Thu": "ה׳", "Fri": "ו׳", "Shab": "ש״ק", "Yom Tov": "יום טוב", "Fast": "תענית",
  "Rosh Chodesh, Chol HaMoed, Chanukah, Purim": "ראש חודש, חול המועד, חנוכה, פורים", "Date": "תאריך", "Hebrew": "עברי", "Netz": "הנץ", "Shkia": "שקיעה", "Notes": "הערות",
  "Tools": "כלים", "Shabbos sheet": "דף שבת", "Share this week's times": "שיתוף זמני השבוע", "Mizrach compass": "מצפן מזרח", "Direction of Yerushalayim": "כיוון ירושלים", "Add to iPhone Calendar": "הוספה ליומן האייפון",
  "Shabbos, Yom Tov, fasts": "שבתות, ימים טובים, תעניות", "Download for offline": "הורדה לשימוש ללא חיבור", "Backup and restore": "גיבוי ושחזור", "Yahrzeits and birthdays": "יארצייטים וימי הולדת", "Date converter and bar mitzvah": "המרת תאריכים ובר מצוה" };
function applyLang(root) {
  const he = S.lang === "he";
  document.documentElement.lang = he ? "he" : "en"; document.documentElement.dir = he ? "rtl" : "ltr"; document.documentElement.classList.toggle("lang-he", he);
  if (!he) return;
  const w = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) { const k = n.nodeValue.trim(); if (I18N[k]) n.nodeValue = n.nodeValue.replace(k, I18N[k]); }
}
$("sLang").value = S.lang === "he" ? "he" : "en";
$("sLang").addEventListener("change", e => { S.lang = e.target.value; save(); location.reload(); });

// Search: every Home button, every tefillah in the siddur (both nuschaos), and Tehillim by kapitel
let FOUND = [];
function drawFind() {
  if (!$("fq")) $("vFind").innerHTML = `<div class="fbox"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="fq" type="search" autocomplete="off" placeholder="${T("Search tefillos, Tehillim, learning…", "חיפוש תפילות, תהלים, לימוד…")}"></div><div id="fres"></div>`;
  findRun();
}
const fnorm = t => String(t || "").toLowerCase().replace(/[\u0591-\u05C7'"״׳’\-]/g, "").replace(/\s+/g, " ").trim();
async function findRun() {
  const q = fnorm($("fq")?.value), out = $("fres"); if (!out) return;
  if (!q) { out.innerHTML = `<p class="gd fhint">${T("Type a word in English or Hebrew, e.g. Ashrei, Mincha, הבדלה, Tehillim 20.", "הקלד מילה בעברית או באנגלית, למשל אשרי, מנחה, הבדלה, תהלים כ.")}</p>`; return; }
  const R = [], go = f => () => { navPush(); f(); save(); render(); scrollTo(0, 0); };
  for (const x of HOME) if (fnorm(x.en + " " + x.he).includes(q)) R.push({ t: T(x.en, x.he), s: T("Open", "פתח"), go: () => homeOpen(x.id) });
  const tm = q.match(/^(?:tehillim|tehilim|psalm|תהלים|kapitel|פרק)?\s*(\d{1,3}|[א-ת]{1,3})$/);
  if (tm) { const k = /\d/.test(tm[1]) ? +tm[1] : hebNum(tm[1]); if (k >= 1 && k <= 150) R.push({ t: T("Tehillim " + k, "תהלים " + gem(k)), s: T("Kapitel", "פרק"), go: go(() => { S.view = "sid"; sidOpen = { teh: 1, range: [k, k], label: "תהלים " + gem(k) }; recentAdd(); }) }); }
  for (const nus of nusach() === "s" ? ["s", "a"] : ["a", "s"]) {
    let idx; try { idx = await sidIndex(nus); } catch (e) { continue; }
    const walk = (l, p, ph) => { for (const x of l) { const pp = [...p, x.e], hh = [...ph, x.t];
      if (x.c) walk(x.c, pp, hh);
      else if (fnorm(x.t + " " + x.e + " " + ph.join(" ") + " " + p.join(" ")).includes(q) && R.length < 60) R.push({ t: S.lang === "he" ? x.t : x.e, he: S.lang === "he", s: (S.lang === "he" ? (nus === "s" ? "ספרד" : "אשכנז") + " · " + ph.join(" ‹ ") : (nus === "s" ? "Sefard" : "Ashkenaz") + " · " + p.join(" › ")), go: go(() => { S.view = "sid"; sidOpen = { nus, path: pp, svc: svcFor(pp), label: x.e }; recentAdd(); }) }); } };
    walk(idx, [], []);
  }
  if (fnorm($("fq")?.value) !== q) return; // a newer search has started
  FOUND = R;
  out.innerHTML = R.length ? `<div class="card"><div class="tl">${R.map((r, i) => `<button class="tb" data-find="${i}"><b${r.he ? ' class="he"' : ""}>${esc(r.t)}</b><span>${esc(r.s)}</span></button>`).join("")}</div></div>` : `<p class="gd fhint">${T("Nothing found.", "לא נמצא.")}</p>`;
}
const hebNum = t => [...t.replace(/[״׳"']/g, "")].reduce((a, c) => a + ({ א: 1, ב: 2, ג: 3, ד: 4, ה: 5, ו: 6, ז: 7, ח: 8, ט: 9, י: 10, כ: 20, ל: 30, מ: 40, נ: 50, ס: 60, ע: 70, פ: 80, צ: 90, ק: 100 }[c] || 0), 0);
document.addEventListener("input", e => { if (e.target.id === "fq") findRun(); });

document.addEventListener("toggle", e => { const d = e.target; if (d.matches?.("details[data-sec]")) { S.hOpen = { ...(S.hOpen || {}), [d.dataset.sec]: d.open }; save(); } }, true);
$("sHome").value = S.homeLayout || "grid";
$("sHome").addEventListener("change", e => { S.homeLayout = e.target.value; if (e.target.value === "menu" && !S.skin) { S.skin = "lh"; $("sSkin").value = "lh"; applySkin(); } save(); });
document.documentElement.dataset.home = S.homeLayout || "grid";
addEventListener("popstate", () => { if (!$("drawer").hidden) drawerOpen(false); });

// Calendar: tap the month at the top to jump to any month and year (English or Hebrew)
let MP = null; // { heb: bool, y }
function mpOpen() {
  const he = S.lang === "he", h = heb(rdOf(cy, cm, 15));
  MP = { heb: he, y: he ? h.y : cy };
  let d = $("mpick"); if (!d) { d = document.createElement("div"); d.id = "mpick"; document.body.append(d); }
  mpDraw(); d.hidden = false; requestAnimationFrame(() => { d.classList.add("on"); d.querySelector(".mpy .on")?.scrollIntoView({ block: "center" }); });
}
function mpClose() { const d = $("mpick"); if (d) { d.classList.remove("on"); setTimeout(() => d.hidden = true, 200); } }
function mpDraw() {
  const d = $("mpick"), hy = heb(todayRd).y, gy = gDate(todayRd).y;
  const years = MP.heb ? Array.from({ length: 141 }, (_, i) => hy - 100 + i) : Array.from({ length: 141 }, (_, i) => gy - 100 + i);
  const curM = MP.heb ? heb(rdOf(cy, cm, 15)).m : cm, curY = MP.heb ? heb(rdOf(cy, cm, 15)).y : cy;
  const months = MP.heb ? MONTHS_ORDER(MP.y).map(m => [m, mName(m, MP.y, true)]) : GM.map((n, i) => [i, S.lang === "he" ? GM_HE[i] : n]);
  d.innerHTML = `<div class="mpscrim" data-mp="x"></div><div class="mpsheet">
    <div class="mphead"><div class="seg2"><button data-mp="g" class="${MP.heb ? "" : "on"}">${T("English", "לועזי")}</button><button data-mp="h" class="${MP.heb ? "on" : ""}">${T("Hebrew", "עברי")}</button></div>
      <button class="chip" data-mp="t">${T("Today", "היום")}</button><button class="ib" data-mp="x" aria-label="Close">×</button></div>
    <div class="mpbody"><div class="mpy">${years.map(y => `<button data-mpy="${y}" class="${y === MP.y ? "on" : ""}">${MP.heb ? gem(y) : y}</button>`).join("")}</div>
      <div class="mpm">${months.map(([m, n]) => `<button data-mpm="${m}" class="${MP.y === curY && m === curM ? "cur" : ""}${MP.heb ? " he" : ""}">${esc(n)}</button>`).join("")}</div></div></div>`;
}
document.addEventListener("click", e => {
  if (e.target.closest("#title") && (S.view === "month" || S.view === "list")) return mpOpen();
  const b = e.target.closest("[data-mp],[data-mpy],[data-mpm]"); if (!b || !$("mpick")?.contains(b)) return;
  const k = b.dataset.mp;
  if (k === "x") return mpClose();
  if (k === "g" || k === "h") { const h = heb(rdOf(cy, cm, 15)); MP = { heb: k === "h", y: k === "h" ? h.y : cy }; mpDraw(); $("mpick").querySelector(".mpy .on")?.scrollIntoView({ block: "center" }); return; }
  if (k === "t") { sel = todayRd; setMonthFrom(todayRd); save(); render(); return mpClose(); }
  if (b.dataset.mpy) { MP.y = +b.dataset.mpy; const top = $("mpick").querySelector(".mpy").scrollTop; mpDraw(); $("mpick").querySelector(".mpy").scrollTop = top; return; }
  if (b.dataset.mpm != null) {
    const rd = MP.heb ? fx(MP.y, +b.dataset.mpm, 1) : rdOf(MP.y, +b.dataset.mpm, 1);
    navPush(); setMonthFrom(rd); sel = MP.heb ? rd : (gDate(todayRd).y === MP.y && gDate(todayRd).m === +b.dataset.mpm ? todayRd : rd); save(); render(); mpClose();
  }
});
