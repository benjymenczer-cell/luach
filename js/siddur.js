// ---- Siddur and Tehillim ----
const SID = { a: null, s: null }, sidFiles = {};
let sidOpen = null;          // {nus, path:[enTitles], svc, label}
const nusach = () => S.nusach === "s" ? "s" : "a";
// a list item's name in the app's language
const nm = (en, he) => S.lang === "he" && he ? `<b class="he">${he}</b>` : `<b>${esc(en)}</b>`;
const getJSON = u => fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
const sidIndex = n => SID[n] || (SID[n] = getJSON("sid/" + n + "/index.json"));
const sidFile = (n, f) => sidFiles[n + f] || (sidFiles[n + f] = getJSON("sid/" + n + "/" + f + ".json"));
const norm = s => s.trim().replace(/[”“״]/g, '"').replace(/[’׳]/g, "'");

// Find a node by a path of English titles; returns the full node (with text).
async function sidNode(n, path) {
  let list = await sidIndex(n), node = null, i = 0;
  for (; i < path.length; i++) {
    node = (list || []).find(x => norm(x.e) === norm(path[i]));
    if (!node) return null;
    if (node.f != null) { node = await sidFile(n, node.f); i++; break; }
    list = node.c;
  }
  for (; i < path.length; i++) { node = (node.c || []).find(x => norm(x.e) === norm(path[i])); if (!node) return null; }
  return node;
}

// ---- the day's facts for the siddur ----
function sidCtx(svc) {
  const now = Date.now(), z = Z(todayRd);
  let rd = todayRd;
  if (svc === "night" && !(now < z.netz)) rd = todayRd + 1;           // Maariv belongs to the coming day
  if (svc !== "night" && now < z.netz - 6 * 3600e3) rd = todayRd;     // small hours: still today
  const h = heb(rd), w = dow(rd), ev = events(rd), am = lastM(h.y);
  const m = h.m, d = h.d;
  const rc = d === 30 || (d === 1 && m !== 7);
  const yt = isYT(rd) || (m === 7 && d === 10);
  const ch = isCH(h);
  const ck = rd - fx(h.y, 9, 25), chanukah = ck >= 0 && ck < 8;
  const purim = m === am && (d === 14 || d === 15);
  const fast = ev.kind === "fast";
  const tishabav = ev.ev.some(e => e.startsWith("Tishah"));
  const aseres = m === 7 && d >= 1 && d <= 10;
  const winter = (m === 7 && (d > 22 || (d === 22 && svc !== "shacharis"))) || (m >= 8) || (m === 1 && (d < 15 || (d === 15 && svc === "shacharis")));
  const Y = gDate(ny(h.y)).y, leapNext = (Y + 1) % 4 === 0;
  const tal = rd >= rdOf(Y, 11, leapNext ? 6 : 5) && rd < fx(h.y, 1, 15);
  const motzei = svc === "night" && (dow(rd - 1) === 6 || isYT(rd - 1));
  const omer = rd - fx(h.y, 1, 15) + (svc === "night" ? 0 : 1);   // the count said tonight
  const om = m <= 3 && omer >= 1 && omer <= 49 ? omer : 0;
  const elul = (m === 6) || (m === 7 && d <= 21);
  const noTach = w === 6 || yt || rc || ch || chanukah || m === 1 || (m === 2 && (d === 14 || d === 18)) || (m === 3 && d <= 12) ||
    (m === 5 && (d === 9 || d === 15)) || (m === 7 && d >= 9) || (m === 6 && d === 29) || (m === 11 && d === 15) || (m === am && (d === 14 || d === 15)) ||
    (leapNext && false) || (svc === "mincha" && (holy(rd + 1) || isYT(rd + 1)));
  const monThu = w === 1 || w === 4;
  const avinu = (aseres && w !== 6 && !(d === 9 && svc === "mincha") && !(d <= 2)) || (fast && !tishabav);
  const lamnatz = !(rc || chanukah || purim || ch || yt || tishabav || (m === 1 && d === 14) || (m === 7 && d === 9) || w === 6);
  const torahDay = monThu || rc || ch || chanukah || purim || fast;
  return { rd, h, w, ev, rc, yt, ch, chanukah, purim, fast, tishabav, aseres, winter, tal, motzei, om, elul, noTach, monThu, avinu, lamnatz, torahDay, svc,
    rosh: m === 7 && d <= 2, sukkos: m === 7 && d >= 15 && d <= 23, pesach: m === 1 && d >= 15 && d <= 22, shavuos: m === 3 && (d === 6 || d === 7), shabbos: w === 6 };
}
function ctxNotes(c) {
  const n = [];
  n.push(c.winter ? "Mashiv haruach" : "Morid hatal");
  if (c.svc !== "none") n.push(c.tal ? "Vesein tal umatar" : "Vesein brachah");
  if (c.aseres) n.push("Aseres Yemei Teshuvah additions");
  if (c.rc || c.ch) n.push("Yaaleh veyavo");
  if (c.chanukah || c.purim) n.push("Al hanissim");
  if (c.fast) n.push("Aneinu" + (c.svc === "mincha" ? "" : " (Mincha)"));
  if (c.avinu && c.svc !== "night") n.push("Avinu Malkeinu");
  if (c.svc !== "night") n.push(c.noTach ? "No Tachanun" : "Tachanun");
  if (c.motzei) n.push("Atah chonantanu");
  if (c.om) n.push("Omer tonight: day " + c.om);
  if (c.elul) n.push("LeDavid Hashem ori");
  if (S.lang !== "he") return n;
  const H = { "Mashiv haruach": "משיב הרוח", "Morid hatal": "מוריד הטל", "Vesein tal umatar": "ותן טל ומטר", "Vesein brachah": "ותן ברכה", "Aseres Yemei Teshuvah additions": "תוספות עשרת ימי תשובה", "Yaaleh veyavo": "יעלה ויבוא",
    "Al hanissim": "על הניסים", "Aneinu": "עננו", "Aneinu (Mincha)": "עננו (במנחה)", "Avinu Malkeinu": "אבינו מלכנו", "No Tachanun": "אין אומרים תחנון", "Tachanun": "תחנון", "Atah chonantanu": "אתה חוננתנו", "LeDavid Hashem ori": "לדוד ה׳ אורי" };
  return n.map(x => H[x] || x.replace(/^Omer tonight: day (\d+)/, (m, d) => "ספירת העומר הלילה: " + gem(+d)));
}

// ---- conditions on labels within the text ----
const DOWL = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי"];
function labelCond(lab, c) {
  const L = norm(lab).replace(/[:\s]+$/, "");
  if (/מדלגין/.test(L)) return { ok: !((c.rc && !c.chanukah) || (c.pesach && c.h.d >= 17)), why: "half Hallel today" };
  if (/^(בעשי"ת|בעשרת ימי תשובה|בעשי'ת)/.test(L)) return { ok: c.aseres, why: "Aseres Yemei Teshuvah", replace: /מסיים|יסיים/.test(L) };
  if (/^בקיץ/.test(L)) return { ok: !c.winter, why: "summer" };
  if (/^בחורף/.test(L)) return { ok: c.winter, why: "winter" };
  if (/^בימות החמה/.test(L)) return { ok: !c.tal, why: "summer" };
  if (/^בימות הגשמים/.test(L)) return { ok: c.tal, why: "winter" };
  if (/^(בראש חו?דש ובחול המועד|בר"ח ובחוה"מ|בראש חודש וחול המועד)/.test(L)) return { ok: c.rc || c.ch || c.yt, why: "Rosh Chodesh / Chol HaMoed" };
  if (/^(בראש חו?דש|בר"ח|לר"ח)$/.test(L) || /^בראש חו?דש:?$/.test(L)) return { ok: c.rc, why: "Rosh Chodesh" };
  if (/^(ביו"ט|ביום טוב)/.test(L)) return { ok: c.yt, why: "Yom Tov" };
  if (/^(בחול המועד|בחוה"מ)/.test(L)) return { ok: c.ch, why: "Chol HaMoed" };
  if (/^בחנוכה ו(ב)?פורים|על הניסים/.test(L)) return { ok: c.chanukah || c.purim, why: "Chanukah / Purim" };
  if (/^בחנוכה/.test(L)) return { ok: c.chanukah, why: "Chanukah" };
  if (/^בפורים/.test(L)) return { ok: c.purim, why: "Purim" };
  if (/^במנחת תשעה באב/.test(L)) return { ok: c.tishabav, why: "Tishah BeAv" };
  if (/^בתענית צבור|^בתענית ציבור|^בתענית/.test(L)) return { ok: c.fast, why: "fast days" };
  if (/^(במוצאי שבת|במוצ"ש|במוצאי שבת ויו"ט|למוצאי שבת)/.test(L)) return { ok: c.motzei, why: "Motzei Shabbos" };
  if (/^בשבת( אומר| אומרים)?$/.test(L)) return { ok: c.shabbos, why: "Shabbos" };
  if (/^בראש השנה/.test(L)) return { ok: c.rosh, why: "Rosh Hashanah" };
  if (/^בסוכות|^לסכות|^לסוכות/.test(L)) return { ok: c.sukkos, why: "Sukkos", inline: true };
  if (/^בפסח|^לפסח/.test(L)) return { ok: c.pesach, why: "Pesach", inline: true };
  if (/^בשבועות|^לשבועות/.test(L)) return { ok: c.shavuos, why: "Shavuos", inline: true };
  const dw = L.match(/^(?:ב|ביום )(ראשון|שני|שלישי|רביעי|חמישי|שישי) בשבת/);
  if (dw) return { ok: DOWL.indexOf(dw[1]) === c.w, why: "another day", family: "dow" };
  if (/^(בשבת|ביום השבת)$/.test(L)) return { ok: c.shabbos, why: "Shabbos", family: "dow" };
  return null;
}
// Section-level rules, by English title (and its ancestors).
function nodeCond(e, path, c, nus) {
  const t = norm(e), inWeek = /Weekday/.test(path.join("/")) || (nus === "s" && /Weekday|Rosh Chodesh/.test(path[0] || ""));
  if (/^Tachanun$|^Vidui/.test(t)) return { ok: !c.noTach, why: "no Tachanun today" };
  if (/Monday (and|&) Thursday/.test(t)) return { ok: c.monThu && !c.noTach, why: "only Monday and Thursday" };
  if (/^Avinu Malk/.test(t)) return { ok: c.avinu, why: "only on fasts and the Ten Days" };
  if (/^Lamenatze|^Lamnatz/.test(t)) return { ok: c.lamnatz, why: "not said today" };
  if (/^Barchi Nafshi/.test(t) && inWeek) return { ok: c.rc, why: "only on Rosh Chodesh" };
  if (/^(LeDavid|L'David Hashem)$/.test(t)) return { ok: c.elul, why: "only from Elul to Hoshana Rabbah" };
  if (/^Torah Reading( for Fast Day)?$/.test(t) && inWeek) return { ok: /Fast/.test(t) ? c.fast : c.torahDay, why: "no Torah reading today" };
  if (/^(Additions for Motza|Motzaei Shabbat)/.test(t) && inWeek) return { ok: c.motzei, why: "only on Motzei Shabbos" };
  if (/^Sefirat HaOmer/.test(t)) return { ok: !!c.om, why: "only during the Omer" };
  if (/\(Israel\)|State of Israel|Israeli Soldiers/.test(t)) return { ok: false, why: "not said by many communities" };
  return null;
}

// ---- rendering ----
let blk = 0;
const hideBox = (why, inner) => { const id = "h" + (blk++); return `<details class="off"><summary>Not said today · ${esc(why)}</summary>${inner}</details>`; };
const isNote = s => /^<small>[^]*<\/small>$/.test(s) && s.replace(/<[^>]+>/g, "").length > 70;
function segHTML(seg, c) {
  // inline festival options: keep only today's
  seg = seg.replace(/<small>([^<]{1,16})<\/small>\s*([^:<]*:)/g, (all, lab, txt) => { const k = labelCond(lab, c); if (!k || !k.inline) return all; return k.ok ? `<small>${lab}</small> ${txt}` : `<span class="offi">${all}</span>`; });
  return seg.replace(/<br\s*\/?>/g, "<br>");
}
function renderSegs(segs, c) {
  const out = []; let i = 0;
  while (i < segs.length) {
    const s = segs[i], m = s.match(/^<small>([^<]{1,45})<\/small>\s*(.*)$/s);
    const k = m ? labelCond(m[1], c) : null;
    if (k && !k.inline) {
      const lab = `<small class="lab">${m[1]}</small> `;
      let body = [];
      if (m[2]) body.push(m[2]);
      if (!m[2] || k.family === "dow") {
        let j = i + 1;
        if (k.family === "dow") { while (j < segs.length) { const n = segs[j].match(/^<small>([^<]{1,45})<\/small>/); const kk = n && labelCond(n[1], c); if (kk && kk.family === "dow") break; body.push(segs[j]); j++; } }
        else if (j < segs.length) { body.push(segs[j]); j++; }
        i = j;
      } else i++;
      const html = body.filter(b => !isNote(b) || S.notes).map(b => `<p>${segHTML(b, c)}</p>`).join("");
      if (k.ok) { if (k.replace && out.length) out[out.length - 1] = hideBox("replaced today", out[out.length - 1]); out.push(`<div class="ins">${lab}${html}</div>`); }
      else out.push(hideBox(k.why, lab + html));
      continue;
    }
    // omer count lines: "<small>date</small><br>N. ..."
    const om = s.match(/^<small>[^<]*<\/small>\s*<br>\s*(\d{1,2})\./);
    if (om) { const n = +om[1]; if (n === c.om) out.push(`<p class="today-line">${segHTML(s, c)}</p>`); else if (S.notes) out.push(`<p class="dim">${segHTML(s, c)}</p>`); i++; continue; }
    if (isNote(s)) { if (S.notes) out.push(`<p class="note2">${segHTML(s, c)}</p>`); i++; continue; }
    out.push(`<p>${segHTML(s, c)}</p>`); i++;
  }
  return out.join("");
}
function renderNode(n, c, path, depth, nus) {
  if (c.selHTML && depth > 0 && /^(Vidui|Avinu Malk|Tachanun)/.test(n.e)) { const pre = c.selHTML; c.selHTML = ""; return pre + renderNode(n, c, path, depth, nus); }
  const k = depth > 0 ? nodeCond(n.e, path, c, nus) : null;
  const head = depth > 0 ? `<h${Math.min(depth + 2, 5)} class="sh">${esc(n.t)}</h${Math.min(depth + 2, 5)}>` : "";
  const body = n.s ? renderSegs(n.s, c) : (n.c || []).map(x => renderNode(x, c, [...path, n.e], depth + 1, nus)).join("");
  const out = k && !k.ok ? hideBox(k.why, head + body) : head + body;
  return depth >= 1 && depth <= 2 ? `<section class="cv">${out}</section>` : out; // sections off screen skip layout until scrolled near
}

// ---- Tehillim ----
const TDAY = [[1,9],[10,17],[18,22],[23,28],[29,34],[35,38],[39,43],[44,48],[49,54],[55,59],[60,65],[66,68],[69,71],[72,76],[77,78],[79,82],[83,87],[88,89],[90,96],[97,103],[104,105],[106,107],[108,112],[113,118],[119,119],[119,119],[120,134],[135,139],[140,144],[145,150]];
const TWEEK = [[1,29],[30,50],[51,72],[73,89],[90,106],[107,119],[120,150]];
let TEH = null;
const teh = () => TEH || (TEH = getJSON("sid/tehillim.json"));

// ---- screens ----
function todayList() {
  const nus = nusach(), w = dow(todayRd), c = sidCtx("shacharis"), cn = sidCtx("night");
  const A = nus === "a", L = [];
  const add = (label, path, svc, he) => L.push({ label, path, svc, he });
  if (w === 6) {
    add("Shacharis", A ? ["Shabbat", "Shacharit"] : ["Shabbat Morning Services"], "shacharis", "שחרית");
    add("Musaf", A ? ["Shabbat", "Musaf LeShabbat"] : ["Musaf"], "shacharis", "מוסף");
    add("Mincha", A ? ["Shabbat", "Minchah"] : ["Shabbat Mincha"], "mincha", "מנחה");
    add("Seudah shlishis", A ? ["Shabbat", "Third Meal"] : ["Third Meal"], "mincha", "סעודה שלישית");
    add("Maariv (Motzei Shabbos)", A ? ["Weekday", "Maariv"] : ["Weekday Maariv"], "night", "מעריב");
    add("Havdalah", A ? ["Shabbat", "Havdalah"] : ["Motzaei Shabbat ", "Havdala"], "night", "הבדלה");
  } else {
    add("Shacharis", A ? ["Weekday", "Shacharit"] : ["Weekday Shacharit"], "shacharis", "שחרית");
    if (c.rc || c.chanukah || c.ch) add(c.chanukah || (c.ch && !c.pesach) ? "Hallel (full)" : "Hallel (half)", A ? ["Festivals", "Rosh Chodesh", "Hallel"] : ["Rosh Chodesh", "Hallel"], "shacharis", "הלל");
    if (c.rc) add("Musaf Rosh Chodesh", A ? ["Festivals", "Rosh Chodesh", "Musaf Amidah for Rosh Chodesh"] : ["Rosh Chodesh", "Mussaf"], "shacharis", "מוסף לראש חודש");
    if (c.yt || c.ch) add("Yom Tov tefillos", A ? ["Festivals", "Shalosh Regalim"] : ["Holidays"], "shacharis", "תפילות יום טוב");
    add("Mincha", A ? ["Weekday", "Minchah"] : (w === 5 ? ["Shabbat Eve Mincha"] : ["Weekday Mincha"]), "mincha", "מנחה");
    if (w === 5) {
      add("Kabbolas Shabbos", A ? ["Shabbat", "Kabbalat Shabbat"] : ["Kabbalat Shabbat"], "night", "קבלת שבת");
      add("Maariv for Shabbos", A ? ["Shabbat", "Maariv"] : ["Shabbat Eve Maariv"], "night", "מעריב לשבת");
      add("Friday night Kiddush and zemiros", A ? ["Shabbat", "Shabbat Evening"] : ["Shabbat Evening Meal"], "night", "ליל שבת");
    } else add("Maariv", A ? ["Weekday", "Maariv"] : ["Weekday Maariv"], "night", "מעריב");
    if (cn.chanukah) add("Chanukah candles", A ? ["Festivals", "Chanukah"] : ["Chanukah", "Menorah Lighting"], "night", "הדלקת נר חנוכה");
  }
  if (klNight(todayRd)?.ok) add("Kiddush Levanah tonight", A ? ["Weekday", "Maariv", "Birkat HaLevana"] : ["Kiddush Levanah"], "night", "קידוש לבנה");
  return L;
}
// more tefillos and brachos (from the Sefard siddur and other Sefaria texts, the same in every nusach unless a path is given per nusach)
function EXTRA(nus, c) {
  const h = c.h, m = h.m, d = h.d, w = c.w, A = nus === "a", tmr = events(c.rd + 1), ytTmr = tmr.kind === "yt" && events(c.rd).kind !== "yt";
  const S = (label, he, path, now) => ({ label, he, path, nus: "s", now: !!now });
  return [
    S("Shabbos candle lighting", "הדלקת נרות שבת", ["Shabbat Candle Lighting"], w === 5),
    S("Eruv Tavshilin", "עירוב תבשילין", ["Eruv Tavshilin"], ytTmr),
    { label: "Sefiras HaOmer", he: "ספירת העומר", path: ["Weekday", "Maariv", "Sefirat HaOmer"], nus: "a", now: c.om >= 1 && c.om <= 49 },
    S("Bedikas chametz", "בדיקת חמץ", ["Nissan", "Search for Hametz"], m === 1 && (d === 13 || d === 14)),
    S("Biur chametz", "ביעור חמץ", ["Nissan", "Burning Hametz"], m === 1 && d === 14),
    S("Birkas HaIlanos", "ברכת האילנות", ["Blessings", "Blossoming Fruit Tree"], m === 1),
    S("Parshas HaMan", "פרשת המן", ["Various Prayers & Segulot", "Parashat Haman Reading for Tuesday Beshalach"], w === 2 && parsha(c.rd + 4) === "Beshalach"),
    S("Tefillas HaShlah", "תפילת השל״ה", ["Various Prayers & Segulot", "Prayer of the Shelah"], m === 2 && d >= 28),
    S("Tefillah for parnassah", "תפילה על הפרנסה", ["Various Prayers & Segulot", "Prayer for Livelihood"]),
    S("Igeres HaRamban", "אגרת הרמב״ן", ["Various Prayers & Segulot", "Letter of Ramban"]),
    S("Shesh Zechiros and Ani Maamin", "שש זכירות · י״ג עיקרים", ["Additional Prayers "]),
    { label: "Pirkei Avos", he: "פרקי אבות", book: "x/avos.json", para: 1, now: w === 6 && ((m === 1 && d >= 22) || (m >= 2 && m <= 6)) },
    { label: "Shir HaShirim", he: "שיר השירים", book: "x/shir.json", now: w === 5 || (m === 1 && d >= 15 && d <= 22) },
    { label: "Perek Shirah", he: "פרק שירה", book: "x/perek.json", para: 1 },
    S("Kiddush for Shabbos day", "קידושא רבא", ["Shabbat Day Meal", "Shabbat Day Kiddush"], w === 6),
    S("Mezuzah", "ברכת המזוזה", ["Blessings", "Mezuzah"]),
    S("Tevilas keilim", "טבילת כלים", ["Blessings", "Immersing Utensils"]),
    S("Hafrashas challah", "הפרשת חלה", ["Blessings", "Separating Challah"]),
    S("Bris milah", "ברית מילה", ["Various Blessings", "Circumcision"]),
    S("Pidyon haben", "פדיון הבן", ["Various Blessings", "Redeeming Firstborn"]),
    S("Sheva brachos", "שבע ברכות", ["Various Blessings", "Sheva Berachot"])
  ].sort((x, y) => y.now - x.now); // what's in season first
}
const EVERY = nus => nus === "a" ? [
  ["Bentching", ["Berachot", "Birkat HaMazon"], "ברכת המזון"], ["Brachos", ["Berachot", "Birkat Hanehenin"], "ברכות הנהנין"], ["Asher Yatzar", ["Weekday", "Shacharit", "Preparatory Prayers", "Asher Yatzar"], "אשר יצר"],
  ["Tefillas haderech", ["@derech"], "תפילת הדרך"], ["Krias Shema al hamitah", ["Weekday", "Maariv", "Keri'at Shema al Hamita"], "קריאת שמע על המטה"], ["Kiddush Levanah", ["Weekday", "Maariv", "Birkat HaLevana"], "קידוש לבנה"], ["Kaddish", ["Kaddish"], "קדיש"]
] : [
  ["Upon arising", ["Upon Arising"], "השכמת הבוקר"], ["Bentching", ["Birchat HaMazon"], "ברכת המזון"], ["Brachos", ["Various Blessings"], "ברכות"], ["Krias Shema al hamitah", ["Bedtime Shema"], "קריאת שמע על המטה"], ["Tefillas haderech", ["@derech"], "תפילת הדרך"], ["Tefillas haderech · flying", ["Blessings", "Air Traveler's Prayer"], "תפילת הדרך לטסים"],
  ["Kiddush Levanah", ["Kiddush Levanah"], "קידוש לבנה"], ["Other tefillos and segulos", ["Various Prayers & Segulot"], "תפילות וסגולות"]
];

// the day's own selichos on a fast (Sefaria's Ashkenaz and Sefard siddurim)
const FAST_SEL = { "Tzom Gedaliah": ["Fast of Gedalia", null], "Asarah BeTeves": ["Ten of Tevet", "Selichot for Asara B'Tevet"], "Taanis Esther": ["Fast of Esther", "Selichot for Taanit Esther"], "Shivah Asar BeTammuz": ["Seventeen of Tamuz", "Selichot for 17 Tamuz"] };
function fastSelPath(nus, c) { const f = c.fast && c.ev.ev.find(e => FAST_SEL[e]); if (!f) return null; const x = FAST_SEL[f][nus === "a" ? 0 : 1]; return x ? (nus === "a" ? ["Festivals", "Selichot", x] : ["Fast Days", x]) : null; }
function SEASONAL(nus, c) {
  const h = c.h, m = h.m, d = h.d, am = lastM(h.y), A = nus === "a";
  return [
    { label: "Megillas Esther", he: "מגילת אסתר", book: "x/megillah.json", now: m === am && d >= 13 && d <= 15 },
    { label: "Haggadah shel Pesach", he: "הגדה של פסח", file: "x/haggadah.json", now: m === 1 && d >= 10 && d <= 16 },
    { label: "Eichah", he: "מגילת איכה", book: "x/eicha.json", now: m === 5 && d >= 8 && d <= 10 },
    { label: "Kinnos", he: "קינות", file: "x/kinnos.json", now: m === 5 && d >= 8 && d <= 10 },
    { label: "Selichos", he: "סליחות", path: fastSelPath(nus, c) || (A ? ["Festivals", "Selichot"] : ["Fast Days"]), now: m === 6 && d >= 20 || (m === 7 && d <= 9) || c.fast },
    { label: "Hoshanos", he: "הושענות", path: A ? ["Festivals", "Sukkot", "Hosha'anot"] : ["Sukkot"], now: m === 7 && d >= 15 && d <= 21 },
    { label: "Chanukah candles", he: "הדלקת נר חנוכה", path: A ? ["Festivals", "Chanukah"] : ["Chanukah"], now: c.chanukah || (m === 9 && d === 24) },
    { label: "Yom Tov davening", he: "תפילות יום טוב", path: A ? ["Festivals", "Shalosh Regalim"] : ["Holidays"], now: c.yt || c.ch }
  ];
}
async function drawSiddur() { document.documentElement.classList.toggle("reading", !!sidOpen);
  const host = $("sidHome"), rd = $("sidRead"); setTitle();
  if (sidOpen) return drawSidRead();
  host.hidden = false; rd.hidden = true;
  const nus = nusach(), c = sidCtx("shacharis"), h = c.h, dom = h.d, tw = TWEEK[dow(todayRd)];
  const td = TDAY[dom - 1], td2 = dom === 29 && mlen(h.m, h.y) === 29 ? TDAY[29] : null;
  const tRange = r => S.lang === "he" ? (r[0] === 119 ? "קי״ט" : gem(r[0]) + "–" + gem(r[1])) : r[0] === 119 ? (dom === 25 ? "119:1–96" : "119:97–176") : r[0] + "–" + r[1];
  const list = todayList();
  host.innerHTML = `
    <div class="seg2" role="group" aria-label="Nusach"><button data-n="a" class="${nus === "a" ? "on" : ""}">${T("Ashkenaz", "אשכנז")}</button><button data-n="s" class="${nus === "s" ? "on" : ""}">${T("Sefard", "ספרד")}</button></div>
    <div class="card"><div class="sec" style="margin-top:0">${T("Today", "היום")} · ${esc(S.lang === "he" ? hebStr(heb(todayRd)) : engHeb(heb(todayRd)))}${c.ev.ev.length ? " · " + esc(evName(c.ev.ev[0])) : ""}</div>
      <div class="evs">${ctxNotes(c).map(x => `<span>${esc(x)}</span>`).join("")}</div>
      <div class="tl">${list.map((x, i) => `<button class="tb" data-i="${i}" data-svc="${x.svc}"><div class="tbx">${nm(x.label, x.he)}</div></button>`).join("")}</div></div>
    <div class="card" style="margin-top:14px"><div class="sec" style="margin-top:0">${T("Tehillim", "תהלים")}</div>
      <div class="tl"><button class="tb" data-t="m"><b>${T("Today's Tehillim · day " + dom, "תהלים יומי · יום " + gem(dom))}</b><span>${tRange(td)}${td2 ? ", " + tRange(td2) : ""}</span></button>
      <button class="tb" data-t="w"><b>${T("Weekly · " + WD[dow(todayRd)], "שבועי · " + WD_HE[dow(todayRd)])}</b><span>${S.lang === "he" ? gem(tw[0]) + "–" + gem(tw[1]) : tw[0] + "–" + tw[1]}</span></button>
      <button class="tb" data-t="all"><b>${T("All 150 kapitlach", "כל ספר תהלים")}</b><span>${T("Choose a kapitel", "בחר פרק")}</span></button></div></div>
    <div class="card" style="margin-top:14px"><div class="sec" style="margin-top:0">${T("Seasonal", "לפי הזמן")}</div>
      <div class="tl">${SEASONAL(nus, c).map((x, i) => `<button class="tb${x.now ? " now" : ""}" data-x="${i}">${nm(x.label, x.he)}${x.now ? '<span class="nowt">${T("In season", "בזמנו")}</span>' : ""}</button>`).join("")}</div></div>
    <div class="card" style="margin-top:14px"><div class="sec" style="margin-top:0">${T("Every day", "בכל יום")}</div>
      <div class="tl">${EVERY(nus).map((x, i) => `<button class="tb" data-e="${i}">${nm(x[0], x[2])}</button>`).join("")}</div></div>
    <div class="card" style="margin-top:14px"><div class="sec" style="margin-top:0">${T("More tefillos and brachos", "עוד תפילות וברכות")}</div>
      <div class="tl">${EXTRA(nus, c).map((x, i) => `<button class="tb${x.now ? " now" : ""}" data-m="${i}">${nm(x.label, x.he)}${x.now ? '<span class="nowt">${T("Today", "היום")}</span>' : ""}</button>`).join("")}</div></div>
    <details class="card toc" style="margin-top:14px"><summary>${T("Full contents of the siddur", "תוכן הסידור המלא")}</summary><div id="toc">Loading…</div></details>
    <p class="cred">Siddur text: Torat Emet and the Metsudah siddur (1981), via Sefaria. Tehillim: tanach.us (public domain). The day's changes are worked out by the app; check with your Rav on any doubt.</p>`;
  host.querySelector(".toc").addEventListener("toggle", async e => {
    if (!e.target.open) return;
    try { const idx = await sidIndex(nus); const tree = (l, p) => `<ul>${l.map(x => `<li>${x.c ? `<details><summary>${esc(x.t)} <small>${esc(x.e)}</small></summary>${tree(x.c, [...p, x.e])}</details>` : `<button class="lk" data-p='${esc(JSON.stringify([...p, x.e]))}'>${esc(x.t)} <small>${esc(x.e)}</small></button>`}</li>`).join("")}</ul>`;
      $("toc").innerHTML = tree(idx, []); } catch (err) { $("toc").textContent = "Could not load. Open once with a connection."; }
  }, { once: true });
}

function svcFor(path) { const p = path.join(" ").toLowerCase(); return /maariv|kabbalat|evening|havdal|chanukah|bedtime|shema al|levan|motzaei/.test(p) ? "night" : /mincha|third meal/.test(p) ? "mincha" : "shacharis"; }
async function drawSidRead() {
  const host = $("sidRead"); $("sidHome").hidden = true; host.hidden = false;
  const pages = S.sidPages === true; // scroll by default; pages if chosen
  host.innerHTML = `<div class="rtools sr"><button class="chip" id="sidBack">‹ ${esc(NAV.length ? backLabel() : (S.lang === "he" ? "סידור" : "Siddur"))}</button><div class="tg2"><button class="chip" id="sidToc" aria-label="Contents">☰ ${T("Contents", "תוכן")}</button><button class="chip" id="sidMode">${pages ? T("Scroll", "גלילה") : T("Pages", "דפים")}</button><button class="chip" id="fsM" aria-label="Smaller text">A−</button><button class="chip" id="fsP" aria-label="Larger text">A+</button></div></div>
    <div class="sidRun" id="sidRun"></div><div id="sidTocWrap" class="sidTocBox" hidden><label class="sidNoteT"><input type="checkbox" id="sidNotes" ${S.notes ? "checked" : ""}> Show instructions</label><div id="sidTocBox"></div></div>
    <div id="sidFrame" class="sidFrame${pages ? " pg" : ""}"><div id="sidBody" class="sidb" style="font-size:${S.fs || 22}px">Loading…</div></div>
    <div class="sidFoot" id="sidFoot"${pages ? "" : " hidden"}><button class="ib" id="pgNext" aria-label="Next page">‹</button><span id="pgNum"></span><button class="ib" id="pgPrev" aria-label="Previous page">›</button></div>`;
  await sidFill(); sidLayout();
}
async function sidFill() { document.documentElement.classList.toggle("reading", !!sidOpen); recentAdd();
  const o = sidOpen;
  try {
    if (o.book) {
      const bk = await getJSON(o.book);
      const vn = j => `<span class="vn">${gem(j + 1).replace(/[׳״]/g, "")}</span>`; // a book of verses runs on; mishnayos and Perek Shirah get a line each
      $("sidBody").innerHTML = `<p class="hd he">${esc(o.label)}</p>` + bk.map((ch, i) => `<h3 class="sh">פרק ${gem(i + 1)}</h3>` + (o.para ? ch.map((v, j) => `<p>${vn(j)}${esc(tamim(v))}</p>`).join("") : `<p>${ch.map((v, j) => vn(j) + esc(tamim(v))).join(" ")}</p>`)).join("");
      return;
    }
    if (o.file) {
      const n = await getJSON(o.file), c = sidCtx(o.svc); blk = 0;
      $("sidBody").innerHTML = renderNode(n, c, [], 0, o.nus).replace(/^/, `<p class="hd he">${esc(n.t)}</p>`);
      return;
    }
    if (o.ccsh) { // Chofetz Chaim / Shmiras HaLashon of the day, in English (Silverstein) or Hebrew
      const he = !!S.ccHe, book = await getJSON(`x/${o.ccsh.kind}-${he ? "he" : "en"}.json`), alt = he ? null : await getJSON(`x/${o.ccsh.kind}-he.json`).catch(() => null), parts = ccshPieces(o.ccsh.kind, o.ccsh.ref, book, alt);
      const title = o.ccsh.kind === "cc" ? ["Chofetz Chaim", "חפץ חיים"] : o.ccsh.kind === "bt" ? ["Shaar HaBitachon", "שער הבטחון"] : ["Shmiras HaLashon", "שמירת הלשון"];
      const flat = ccshToc(o.ccsh.kind, book).flatMap(g => g.items), i = flat.findIndex(x => x.ref === o.ccsh.ref), other = o.ccsh.today && o.ccsh.today !== o.ccsh.ref;
      const nav = i >= 0 ? `<p class="ccnav">${flat[i - 1] ? `<button class="chip" data-cct="${flat[i - 1].ref}">‹ ${esc(flat[i - 1].t[he ? 1 : 0])}</button>` : "<span></span>"}${flat[i + 1] ? `<button class="chip" data-cct="${flat[i + 1].ref}">${esc(flat[i + 1].t[he ? 1 : 0])} ›</button>` : ""}</p>` : "";
      $("sidBody").innerHTML = `<p class="hd he">${title[1]}</p><p class="ccsw">${other ? `<button class="lk" data-cct="${o.ccsh.today}">Today's piece</button> · ` : ""}<button class="lk" id="ccLang">${he ? "English" : "עברית"}</button></p>`
        + `<div class="${he ? "" : "en"}" ${he ? "" : 'dir="ltr"'}>${parts.map(x => `<h3 class="sh">${esc(x.t[he ? 1 : 0])}</h3>${x.p.map(t => t.alt ? `<p class="he" dir="rtl">${t.alt}</p>` : `<p>${t}</p>`).join("")}`).join("") || "<p>Not found.</p>"}</div>`
        + nav + (o.ccsh.kind === "bt" ? `<p class="cred">${he ? "" : "English: Rabbi Yosef Sebag's translation (CC-BY, dafyomireview.com). "}Hebrew: Sefaria's vocalised edition (CC0). One portion a day, by the day of the Hebrew month: this app's own division.</p>` : he ? "" : `<p class="cred">English: Rabbi Shraga Silverstein's translation (CC-BY), via Sefaria.</p>`);
      return;
    }
    if (o.hft) { // Haftarah: pasuk by pasuk, with Rashi / Metzudas David / English (JPS 1917) to switch on
      const I = await hftLoad(), x = I[o.hft.iso], id = o.hft.nus === "s" && x.s ? x.s : x.a, d = await getJSON(`x/hft/${id}.json`);
      const T = (k, l) => `<button class="chip${(k === "Tr" ? S.hftTr !== false : S["hft" + k]) ? " on" : ""}" data-hftt="${k}">${l}</button>`;
      const [yy, mm, dd] = o.hft.iso.split("-").map(Number), hrd = rdOf(yy, mm - 1, dd), nm = dow(hrd) === 6 && !isYT(hrd) && !x.r ? parsha(hrd) : x.n;
      $("sidBody").innerHTML = `<p class="hd he">הפטרה</p><p class="ccsw" style="text-align:center">${esc(evName(nm))}${x.r && S.lang !== "he" ? " · " + esc(x.r) : ""}</p>
        <p class="hftt">${T("Ra", "רש״י")}${T("Md", "מצודת דוד")}${T("En", S.lang === "he" ? "אנגלית" : "English")}${T("Tr", "טעמים")}${x.s ? `<button class="chip" data-hftn="${o.hft.nus === "s" ? "a" : "s"}">${o.hft.nus === "s" ? (S.lang === "he" ? "אשכנז" : "Ashkenaz") : (S.lang === "he" ? "ספרד" : "Sefard")} ›</button>` : ""}</p>`
        + d.segs.map(sg => `<h3 class="sh">${esc(sg.ref)}</h3>` + sg.p.map(q => `<div class="hp"><p class="hpt"><span class="vn">${gem(q.v).replace(/[׳״]/g, "")}</span>${esc(S.hftTr === false ? kri(q.t).replace(/[\u0591-\u05AF\u05BD\u05C0]/g, "") : kri(q.t))}</p>`
          + (S.hftEn && q.en ? `<p class="hpe">${esc(q.en)}</p>` : "")
          + (S.hftRa && q.ra.length ? `<p class="hpc"><b>רש״י</b> ${q.ra.map(esc).join(" ")}</p>` : "")
          + (S.hftMd && q.md.length ? `<p class="hpc"><b>מצודת דוד</b> ${q.md.map(esc).join(" ")}</p>` : "") + `</div>`).join("")).join("")
        + `<p class="cred"${S.lang === "he" ? " hidden" : ""}>Text: Tanach with Ta'amei Hamikra; Rashi; Metzudas David; English: JPS 1917 (public domain); via Sefaria. Haftarah tables: Hebcal (${o.hft.nus === "s" ? "Sefard" : "Ashkenaz"} custom, outside Eretz Yisroel).</p>`;
      return;
    }
    if (o.derech) { // Tefillas haderech as laid out in the siddur: small instructions, then each tefillah with its first word large
      const d = await getJSON("x/derech.json"), keep = t => t.replace(/<(?!\/?small>)[^>]*>/g, "");
      const big = t => { const m = keep(t).match(/^(\S+)(.*)$/s); return m ? `<b class="dfw">${m[1]}</b>${m[2]}` : keep(t); };
      $("sidBody").innerHTML = `<p class="hd he dtitle">${esc(d.title)}</p>` + d.s.map(x => x.i ? `<p class="dins">${esc(x.i)}</p>`
        : x.h ? `<h3 class="sh">${esc(x.h)}</h3>`
        : `<p class="dtx">${x.pre ? `<small class="dpre">${esc(x.pre)}</small> ` : ""}${big(x.t)}</p>`).join("")
        + `<p class="ccsw"><button class="lk" id="derechSef">${T("Full chassidish version (נוסח ספרד)", "הנוסח החסידי (נוסח ספרד)")} ›</button></p>`;
      return;
    }
    if (o.hal) { // the day's Daf HaYomi B'Halacha: each se'if of the Shulchan Aruch, then its Mishnah Berurah, then any Biur Halacha
      const [s1, f1] = dhRef(o.hal.b), [s2, f2] = o.hal.e ? dhRef(o.hal.e, 1) : [s1, f1 || Infinity], out = [`<p class="hd he">${esc(o.label)}</p>`];
      for (let si = s1; si <= s2; si++) {
        const d = await getJSON(`h/${si}.json`), from = si === s1 ? Math.max(f1, 1) : 1, to = si === s2 ? Math.min(f2, d.s.length) : d.s.length;
        out.push(`<h3 class="sh">סימן ${gem(si)}</h3>`);
        for (let k = from; k <= to; k++) {
          out.push(`<h4 class="sh2">סעיף ${gem(k)}</h4><p class="sa">${d.s[k - 1]}</p>`);
          if (d.m[k - 1]?.length) out.push(`<div class="mbr"><div class="mbt">משנה ברורה</div>${d.m[k - 1].map(c => `<p>${c}</p>`).join("")}</div>`);
          if (d.b[k - 1]?.length) out.push(`<details class="bhl"><summary>ביאור הלכה</summary>${d.b[k - 1].map(c => `<p>${c}</p>`).join("")}</details>`);
        }
      }
      const one = o.hal.whole ? s1 : 0, nav = one ? `<p class="ccnav">${one > 1 ? `<button class="chip" data-halt="${one - 1}">‹ סימן ${gem(one - 1)}</button>` : "<span></span>"}${one < 697 ? `<button class="chip" data-halt="${one + 1}">סימן ${gem(one + 1)} ›</button>` : ""}</p>` : "";
      if (o.hal.today) out.splice(1, 0, `<p class="ccsw"><button class="lk" data-halt="today">Today's Mishnah Berurah</button></p>`);
      $("sidBody").innerHTML = out.join("") + nav; return;
    }
    if (o.teh) {
      const ps = await teh(), [a, b] = o.range, out = [];
      for (let k = a; k <= b; k++) {
        let vs = ps[k - 1], from = 1;
        if (k === 119 && o.half) { from = o.half === 1 ? 1 : 97; vs = vs.slice(from - 1, o.half === 1 ? 96 : 176); }
        out.push(`<h3 class="sh">מזמור ${gem(k)}</h3><p>${vs.map((v, i) => `<span class="vn">${gem(from + i).replace(/[׳״]/g, "")}</span>${esc(tamim(v))}`).join(" ")}</p>`);
      }
      $("sidBody").innerHTML = `<p class="hd he">${esc(o.label)}</p>` + out.join("") + (o.pick ? "" : "");
      return;
    }
    const n = await sidNode(o.nus, o.path);
    if (!n) { $("sidBody").textContent = "This section isn't in this nusach's text."; return; }
    const c = sidCtx(o.svc); blk = 0;
    const sp = o.svc === "shacharis" && /Shacharit/.test(o.path.join(" ")) && !c.tishabav && fastSelPath(o.nus, c);
    if (sp) { const sn = await sidNode(o.nus, sp); if (sn) c.selHTML = `<section class="cv"><h3 class="sh">סליחות לתענית</h3>${renderNode(sn, { ...c, selHTML: "" }, sp.slice(0, -1), 0, o.nus)}</section>`; }
    $("sidBody").innerHTML = `<p class="hd he">${esc(n.t)}</p>${o.notes || /Amid/.test(o.path.join(" ")) ? `<div class="evs" style="direction:ltr">${ctxNotes(c).map(x => `<span>${esc(x)}</span>`).join("")}</div>` : ""}` + renderNode(n, c, o.path.slice(0, -1), 0, o.nus);
  } catch (e) { $("sidBody").textContent = "Could not load the text. Open it once with a connection; after that it works offline."; }
}

// ---- printed-siddur reader: pages turned like a sefer (right to left), running head, contents ----
let PG = { k: 0, n: 1, w: 0 };
function sidHeads() { return [...$("sidBody").querySelectorAll("h3.sh,h4.sh")]; }
function sidLayout() {
  const fr = $("sidFrame"), b = $("sidBody"); if (!fr || !b) return;
  // a fleuron after each section's title line, the first word of each paragraph set large
  b.querySelectorAll("p.hd").forEach(h => { if (!h.nextElementSibling?.classList.contains("orn")) h.insertAdjacentHTML("afterend", '<div class="orn" aria-hidden="true">❦</div>'); });
  if (fr.classList.contains("pg")) {
    const tabs = 12, foot = $("sidFoot").offsetHeight || 44;
    scrollTo(0, 0); const top = fr.getBoundingClientRect().top;
    const h = Math.max(300, innerHeight - top - tabs - foot - 14);
    fr.style.height = h + "px"; const w = fr.clientWidth; PG.w = w;
    b.style.columnWidth = (w - 44) + "px"; b.style.columnGap = "44px"; b.style.height = h + "px";
    if (!$("sidEnd")) b.insertAdjacentHTML("beforeend", '<i id="sidEnd" aria-hidden="true" style="display:block;height:1px"></i>');
    b.style.transition = "none"; b.style.transform = "none";
    requestAnimationFrame(() => { // pages = the column the last line falls in (works the same in Safari and Chrome)
      PG.n = Math.max(1, Math.floor(($("sidEnd").getBoundingClientRect().left - b.getBoundingClientRect().left) / w) + 1);
      PG.k = Math.min(PG.k, PG.n - 1); sidGo(PG.k, true);
    });
  } else { fr.style.height = ""; b.style.columnWidth = b.style.columnGap = b.style.height = b.style.transform = b.style.transition = ""; sidRunHead(); }
}
function sidGo(k, now) {
  const fr = $("sidFrame"); if (!fr) return; PG.k = Math.max(0, Math.min(PG.n - 1, k));
  const b = $("sidBody"); // the columns run left to right inside the frame; turning a page slides them along
  b.style.transition = now ? "none" : "transform .3s ease"; b.style.transform = `translateX(${-PG.k * PG.w}px)`;
  $("pgNum").textContent = `עמוד ${gem(PG.k + 1).replace(/[׳״]/g, "")} · ${PG.k + 1} / ${PG.n}`;
  $("pgNext").disabled = PG.k >= PG.n - 1; $("pgPrev").disabled = PG.k <= 0;
  setTimeout(sidRunHead, now ? 0 : 420);
}
function sidRunHead() { // the section the reader is in, as a printed running head
  const fr = $("sidFrame"), run = $("sidRun"); if (!fr || !run) return;
  const pg = fr.classList.contains("pg"), r = fr.getBoundingClientRect(), hs = sidHeads(); let cur = null;
  for (const h of hs) { const q = h.getBoundingClientRect(); if (pg ? q.left < r.right - 2 : q.top < 140) cur = h; else break; } // in order, so stop at the first one further on
  const title = $("sidBody").querySelector("p.hd")?.textContent || "";
  run.innerHTML = `<span><i class="tocI" aria-hidden="true">☰</i> ${esc(title)}</span>${cur ? `<b>${esc(cur.textContent)}</b>` : ""}`;
}
function sidPageOf(el) { const fr = $("sidFrame"), r = fr.getBoundingClientRect(), q = el.getBoundingClientRect(); return Math.max(0, Math.floor((q.left - r.left + PG.k * PG.w + 4) / PG.w)); }
// scroll to a heading: open any folded part around it, then correct a few times, as sections lay out on the way
function sidJump(h) {
  for (let d = h.closest("details:not([open])"); d; d = d.parentElement?.closest("details:not([open])")) d.open = true;
  const off = () => { const run = $("sidRun"); return (run ? run.getBoundingClientRect().bottom : 100) + 8; };
  let n = 0; const fix = () => { const dy = h.getBoundingClientRect().top - off(); if (Math.abs(dy) > 3 && n++ < 8) { scrollBy(0, dy); requestAnimationFrame(() => requestAnimationFrame(fix)); } else sidRunHead(); };
  h.scrollIntoView({ block: "start" }); requestAnimationFrame(fix);
}
function sidToc() {
  const wrap = $("sidTocWrap"), box = $("sidTocBox"); if (!wrap.hidden) { wrap.hidden = true; return; }
  const hs = sidHeads();
  box.innerHTML = hs.length ? hs.map((h, i) => `<button class="lk ${h.tagName === "H4" ? "sub" : ""}" data-h="${i}">${esc(h.textContent)}</button>`).join("") : `<p class="gd">One section only.</p>`;
  wrap.hidden = false;
  const o = sidOpen;
  if (o?.hal) { const cur = dhRef(o.hal.b)[0];
    box.insertAdjacentHTML("beforeend", `<div class="cctoc"><div class="sidNoteT">משנה ברורה · כל הספר</div>${ocToc().map(g => `<details${cur >= g.from && cur <= g.to ? " open" : ""}><summary>${esc(g.g)} <small>${gem(g.from)}${g.to > g.from ? "–" + gem(g.to) : ""}</small></summary><div class="kap">${Array.from({ length: g.to - g.from + 1 }, (_, i) => g.from + i).map(n => `<button class="chip${n === cur ? " cur" : ""}" data-halt="${n}">${gem(n).replace(/[׳״]/g, "")}</button>`).join("")}</div></details>`).join("")}</div>`); return; }
  if (!o?.ccsh) return;
  getJSON(`x/${o.ccsh.kind}-${S.ccHe ? "he" : "en"}.json`).then(book => { const he = !!S.ccHe, today = o.ccsh.today || o.ccsh.ref;
    box.insertAdjacentHTML("beforeend", `<div class="cctoc"><div class="sidNoteT">${he ? "כל הספר" : "The whole sefer"}</div>${ccshToc(o.ccsh.kind, book).map(g => `<details${g.items.some(x => x.ref === o.ccsh.ref) ? " open" : ""}><summary>${esc(g.g[he ? 1 : 0])}</summary>${g.items.map(x => `<button class="lk sub${x.ref === o.ccsh.ref ? " cur" : ""}" data-cct="${x.ref}">${esc(x.t[he ? 1 : 0])}</button>`).join("")}</details>`).join("")}</div>`); }).catch(() => {});
}
document.addEventListener("click", e => {
  if (!$("sidFrame")) return;
  const t = e.target.closest("button");
  const hf = e.target.closest("[data-hftt]"); if (hf && sidOpen?.hft) { const k = "hft" + hf.dataset.hftt; S[k] = k === "hftTr" ? S[k] === false : !S[k]; save(); sidFill().then(() => sidLayout()); return; }
  const hn = e.target.closest("[data-hftn]"); if (hn && sidOpen?.hft) { sidOpen = { ...sidOpen, hft: { ...sidOpen.hft, nus: hn.dataset.hftn } }; sidFill().then(() => sidLayout()); return; }
  if (e.target.closest("#derechSef")) { navPush(); sidOpen = { nus: "s", path: ["Blessings", "Traveler's Prayer"], svc: "shacharis", label: "Tefillas haderech" }; PG.k = 0; sidFill().then(() => { sidLayout(); scrollTo(0, 0); }); return; }
  if (e.target.closest("#ccLang")) { S.ccHe = !S.ccHe; save(); sidFill(); return; }
  const ht = e.target.closest("[data-halt]"); if (ht && sidOpen?.hal) { const o = sidOpen, today = o.hal.today || o.hal, lbl = o.todayLabel || o.label, n = ht.dataset.halt;
    sidOpen = n === "today" ? { hal: today, label: lbl } : { hal: { b: n + ":1", e: n + ":999", whole: 1, today }, label: "משנה ברורה · סימן " + gem(+n), todayLabel: lbl };
    $("sidTocWrap").hidden = true; PG.k = 0; sidFill().then(() => { sidLayout(); scrollTo(0, 0); }); return; }
  const cct = e.target.closest("[data-cct]"); if (cct && sidOpen?.ccsh) { const c = sidOpen.ccsh; sidOpen = { ...sidOpen, ccsh: { kind: c.kind, ref: cct.dataset.cct, today: c.today || c.ref } }; $("sidTocWrap").hidden = true; PG.k = 0; sidFill().then(() => { sidLayout(); scrollTo(0, 0); }); return; }
  const tw = $("sidTocWrap"); if (tw && !tw.hidden && !e.target.closest("#sidTocWrap,#sidToc,#sidRun")) { tw.hidden = true; return; } // tap outside closes the contents
  if (t?.id === "sidMode") { S.sidPages = S.sidPages !== true; save(); PG.k = 0; drawSidRead(); return; }
  if (t?.id === "sidToc") { sidToc(); return; }
  if (t?.dataset.h != null) { const h = sidHeads()[+t.dataset.h]; $("sidTocWrap").hidden = true; if ($("sidFrame").classList.contains("pg")) sidGo(sidPageOf(h), true); else sidJump(h); return; }
  if (e.target.closest("#sidRun")) { sidToc(); return; }
  if (t?.id === "pgNext") return sidGo(PG.k + 1); if (t?.id === "pgPrev") return sidGo(PG.k - 1);
  const fr = e.target.closest("#sidFrame.pg"); if (!fr || e.target.closest("summary,button,a,input,details[open]>*:not(summary)")) return;
  const r = fr.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
  if (x < 0.3) sidGo(PG.k + 1); else if (x > 0.7) sidGo(PG.k - 1); // left side turns forward, as in a sefer
});
document.addEventListener("touchstart", e => { const fr = e.target.closest?.("#sidFrame.pg"); if (fr && e.touches.length === 1) fr._t = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
document.addEventListener("touchend", e => { const fr = e.target.closest?.("#sidFrame.pg"); if (!fr || !fr._t) return; const dx = e.changedTouches[0].clientX - fr._t[0], dy = e.changedTouches[0].clientY - fr._t[1]; fr._t = null; if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) sidGo(PG.k + (dx > 0 ? 1 : -1)); }, { passive: true });
document.addEventListener("keydown", e => { if (!$("sidFrame")?.classList.contains("pg") || $("sidRead")?.hidden) return; if (e.key === "ArrowLeft" || e.key === " ") { e.preventDefault(); sidGo(PG.k + 1); } else if (e.key === "ArrowRight") sidGo(PG.k - 1); });
addEventListener("scroll", () => { if ($("sidFrame") && !$("sidFrame").classList.contains("pg")) sidRunHead(); }, { passive: true });
let sidRz; addEventListener("resize", () => { clearTimeout(sidRz); sidRz = setTimeout(() => { if ($("sidFrame") && !$("sidRead").hidden) sidLayout(); }, 200); });
function tehPicker() { document.documentElement.classList.add("reading");
  const host = $("sidRead"); $("sidHome").hidden = true; host.hidden = false;
  host.innerHTML = `<div class="rtools"><button class="chip" id="sidBack">‹ ${esc(NAV.length ? backLabel() : "Siddur")}</button></div><p class="hd he">תהלים</p><div class="kap">${Array.from({ length: 150 }, (_, i) => `<button class="chip" data-k="${i + 1}">${i + 1}</button>`).join("")}</div>`;
}

$("vSid").addEventListener("click", e => {
  const t = e.target.closest("button,summary"); if (!t || t.tagName === "SUMMARY") return;
  const nus = nusach();
  if (t.dataset.n) { S.nusach = t.dataset.n; save(); drawSiddur(); return; }
  if (t.dataset.i != null || t.dataset.e != null || t.dataset.m != null || t.dataset.x != null || t.dataset.p || t.dataset.t || t.dataset.k) { if (window.navSkip) window.navSkip = 0; else navPush(); }
  if (t.dataset.i != null) { const x = todayList()[+t.dataset.i]; sidOpen = { nus, path: x.path, svc: x.svc, label: x.label, notes: 1 }; }
  else if (t.dataset.e != null) { const x = EVERY(nus)[+t.dataset.e]; sidOpen = x[1][0] === "@derech" ? { nus, derech: 1, label: x[0] } : { nus, path: x[1], svc: svcFor(x[1]), label: x[0] }; }
  else if (t.dataset.m != null) { const x = EXTRA(nus, sidCtx("shacharis"))[+t.dataset.m]; sidOpen = x.path ? { nus: x.nus || nus, path: x.path, svc: svcFor(x.path), label: x.label } : { nus, book: x.book, para: x.para, label: x.he, svc: "night" }; }
  else if (t.dataset.x != null) { const x = SEASONAL(nus, sidCtx("shacharis"))[+t.dataset.x]; sidOpen = x.path ? { nus, path: x.path, svc: svcFor(x.path), label: x.label } : { nus, book: x.book, file: x.file, label: x.he, svc: "night" }; }
  else if (t.dataset.p) { const p = JSON.parse(t.dataset.p); sidOpen = { nus, path: p, svc: svcFor(p), label: p[p.length - 1] }; }
  else if (t.dataset.t) {
    const h = heb(todayRd), dom = h.d;
    if (t.dataset.t === "all") { tehPicker(); return; }
    if (t.dataset.t === "w") { const r = TWEEK[dow(todayRd)]; sidOpen = { teh: 1, range: r, label: "תהלים ליום " + ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"][dow(todayRd)] }; }
    else { const r = TDAY[dom - 1]; sidOpen = { teh: 1, range: [r[0], r[1]], half: r[0] === 119 ? (dom === 25 ? 1 : 2) : 0, label: "תהלים ליום " + gem(dom) + " לחודש" };
      if (dom === 29 && mlen(h.m, h.y) === 29) sidOpen.range = [140, 150]; }
  }
  else if (t.dataset.k) { const k = +t.dataset.k; sidOpen = { teh: 1, range: [k, k], label: "תהלים " + gem(k) }; }
  else if (t.id === "sidBack") { if (NAV.length) return navBack(); sidOpen = null; PG.k = 0; drawSiddur(); scrollTo(0, 0); return; }
  else if (t.id === "fsP" || t.id === "fsM") { S.fs = Math.max(16, Math.min(34, (S.fs || 22) + (t.id === "fsP" ? 2 : -2))); save(); $("sidBody").style.fontSize = S.fs + "px"; sidLayout(); return; }
  else return;
  PG.k = 0; scrollTo(0, 0); drawSidRead();
});
$("vSid").addEventListener("change", e => { if (e.target.id === "sidNotes") { S.notes = e.target.checked; save(); drawSidRead(); } });
