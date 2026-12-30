// ---- "More" tab: learning, dates, tools ----
const MONTHS_ORDER = y => leap(y) ? [7, 8, 9, 10, 11, 12, 13, 1, 2, 3, 4, 5, 6] : [7, 8, 9, 10, 11, 12, 1, 2, 3, 4, 5, 6];
const fmtG = rd => { const g = gDate(rd); return `${dow(rd) === 6 ? "Shab" : WD[dow(rd)].slice(0, 3)} ${g.d} ${GM[g.m].slice(0, 3)} ${g.y}`; };
const ldGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") ?? d; } catch (e) { return d; } };
const ldSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

// Hebrew anniversary of (hd, hm, original year hy) in Hebrew year y.
function anniv(hd, hm, hy, y, kind) {
  let m = hm;
  if (hm === 13 && !leap(y)) m = 12;                       // Adar II -> Adar
  else if (hm === 12 && leap(hy) && !leap(y)) m = 12;      // Adar I -> Adar
  else if (hm === 12 && !leap(hy) && leap(y)) m = kind === "yahrzeit" ? 12 : 13;  // Adar -> Adar I (yahrzeit) / Adar II (birthday)
  const d = Math.min(hd, mlen(m, y));
  return fx(y, m, d);
}
function nextAnniv(x) { const hy = heb(todayRd).y; for (const y of [hy - 1, hy, hy + 1]) { const r = anniv(x.hd, x.hm, x.hy, y, x.kind); if (r >= todayRd) return r; } return null; }

function learnHTML() {
  const df = dafYomi(todayRd), am = amudYomi(todayRd), th = heb(todayRd);
  return `
  <div class="card"><div class="sec" style="margin-top:0">Daily learning · ${esc(engHeb(th))}</div>
    <div class="tl">
      <button class="tb" data-gem="daf"><b>Daf Yomi</b><span>${esc(df.e)} ${df.daf}</span><span class="he hl">${df.he} ${gem(df.daf)}</span></button>
      <button class="tb" data-gem="amud"><b>Amud HaYomi</b><span>${esc(am.e)} ${am.daf}${am.side}</span><span class="he hl">${am.he} ${gem(am.daf)}${am.side === "a" ? "." : ":"}</span></button>
      <button class="tb" data-iyun="1"><b>Iyun HaAmud</b><span>Opens at ${am.daf}${am.side}</span></button>
      <button class="tb" id="mYomi"><b>Mishnah Yomis</b><span id="myLbl">…</span></button>
      <button class="tb" id="halToday"><b>Mishnah Berurah Yomis</b><span id="dhLbl">Dirshu</span></button>
      <button class="tb" id="ccToday"><b>Chofetz Chaim</b><span id="ccLbl">Today's piece</span></button>
      <button class="tb" id="shToday"><b>Shmiras HaLashon</b><span id="shLbl">Today's piece</span></button>
      <button class="tb" id="btToday"><b>Shaar HaBitachon</b><span id="btLbl">Today's piece</span></button>
      <button class="tb" id="chumashToday"><b>Chumash · Rashi</b><span>${esc(parsha(smShabbos(0)))} · ${ALY[Math.min(dow(todayRd), 6)]}</span></button>
      <button class="tb" id="tehToday"><b>Tehillim</b><span>${(r => r[0] === 119 ? "119 (" + (th.d === 25 ? "1–96" : "97–176") + ")" : r[0] + "–" + r[1])(TDAY[th.d - 1])}</span></button>
    </div><div id="myText"></div><details class="srcs"><summary>About these texts and sources</summary><p class="cred">Chofetz Chaim and Shmiras HaLashon follow the daily luach printed in the seforim (as worked out by Hebcal), in English (Rabbi Shraga Silverstein's translation) or Hebrew, via Sefaria. Halacha Yomis follows Dirshu's Daf HaYomi B'Halacha (schedule typed up by Hebcal from Dirshu's luach, to 31 Aug 2027): the Shulchan Aruch with the Mishnah Berurah and Biur Halacha on each se'if, text via Sefaria; the Mishnah Berurah notes are placed by the words they quote, so check the edge of a day's piece in your own Mishnah Berurah. Daf Yomi and Amud HaYomi open in tzuras hadaf (the Vilna Shas, from HebrewBooks.org via Shas.org); swipe for the next amud, ⌕ for any daf. The text with translation: <a href="https://www.sefaria.org/${(SEF_DAF[df.tr] || df.tr).replace(/ /g, "_")}.${df.daf}a" target="_blank" rel="noopener">Daf Yomi on Sefaria</a>, <a href="https://www.sefaria.org/${(SEF_DAF[am.tr] || am.tr).replace(/ /g, "_")}.${am.daf}${am.side}" target="_blank" rel="noopener">Amud HaYomi on Sefaria</a>. Iyun HaAmud is Dirshu's free kuntres for the Amud HaYomi: save a volume once and it opens at the day's amud. Cycles checked against Hebcal and Dirshu's luach.</p></details></div>`;
}
const sheetsHTML = () => `<div class="card"><div class="sec" style="margin-top:0">${T("Parsha sheets", "גליונות")} · ${esc(parshaName(smShabbos(0)))}</div>
    <div class="tl">${PSHEETS.filter(p => !p.hide).map(p => (p.k === "cc" && ldGet("luach-sheet-lang-cc", "cc") === "cce") ? PSHEETS.find(x => x.k === "cce") : p).map(p => p.tl ? `<button class="tb" data-sheet="${p.k}"><b>${p.n}</b><span class="shLbl" data-k="${p.k}">${esc(sheetCached(p.k)?.name || T(p.d, p.dh || p.d))}</span></button>` : `<a class="tb" href="${p.u}" target="_blank" rel="noopener"><b>${T(p.n, p.nh || p.n)}</b><span>${T(p.d, p.dh || p.d)}</span></a>`).join("")}</div>
    <p class="cred">${T("", "באר הפרשה וחוקי חיים נפתחים בגליון החדש ביותר מאוסף הגליונות של תשמע, ונשמרים בטלפון לשבת. גליונות חדשים מופיעים בדרך כלל מיום שלישי.")}</p><p class="cred"${S.lang === "he" ? " hidden" : ""}>באר הפרשה and חוקי חיים open the newest issue (Hebrew), from Tashma's gilyonos collection, and stay on the phone for Shabbos. New issues usually appear there from Tuesday.</p></div>`;
const PSHEETS = [
  { n: "באר הפרשה", d: "R' Elimelech Biderman", dh: "הרב אלימלך בידרמן", tl: "באר הפרשה", k: "bp", pick: x => /באר הפרשה/.test(x.name) && /A4/i.test(x.name) },
  { n: "חוקי חיים", d: "Dirshu halacha gilyon", dh: "גליון הלכה של דרשו", tl: "חוקי חיים", k: "cc", pick: x => /^[^A-Za-z]*חוקי חיים/.test(x.name), alt: "cce" },
  { n: "Chukai Chaim", d: "Dirshu halacha gilyon, in English", tl: "חוקי חיים", k: "cce", pick: x => /^\s*Chukai Chaim/i.test(x.name), alt: "cc", hide: 1 },
  { n: "This week's gilyonos", nh: "גליונות השבוע", d: "Gilyoines.com · 100+ sheets, Be'er HaParsha in English too", dh: "Gilyoines.com · יותר ממאה גליונות", u: "https://gilyoines.com/" },
  { n: "Dirshu sheets for Shabbos", nh: "גליונות דרשו לשבת", d: "Dirshu · all its weekly sheets", dh: "כל הגליונות השבועיים של דרשו", u: "https://www.dirshu.co.il/%d7%94%d7%95%d7%a8%d7%93%d7%95%d7%aa-%d7%93%d7%a8%d7%a9%d7%95/%d7%a2%d7%9c%d7%95%d7%a0%d7%99%d7%9d-%d7%9c%d7%94%d7%95%d7%a8%d7%93%d7%94/" }
];
async function fillLearn() {
  try { const r = btToday(todayRd, await btLoad()); if ($("btLbl")) $("btLbl").textContent = S.lang === "he" ? btLabelHe(r) : btLabel(r); } catch (e) {}
  try { const x = ccshToday(todayRd, await ccsLoad()); if ($("ccLbl")) $("ccLbl").textContent = x ? (S.lang === "he" ? ccshLabelHe("cc", x.cc) : ccshLabel("cc", x.cc).replace(/(\d)\.(\d)/g, "$1:$2")) : "Luach not yet available"; if ($("shLbl")) $("shLbl").textContent = x ? (S.lang === "he" ? ccshLabelHe("sh", x.sh) : ccshLabel("sh", x.sh).replace(/(\d)\.(\d)/g, "$1:$2")) : ""; } catch (e) {}
  try { const x = dafHalacha(todayRd, await dhLoad()); if ($("dhLbl")) $("dhLbl").textContent = x && S.lang === "he" ? (x.review ? "חזרה · " : "") + dhHe(x).replace(/^סימן/, "סי׳").replace(/סעיפים?/, "ס׳") : x ? `${x.review ? "Chazarah " : ""}MB ${dhLabel(x)}${x.daf ? ` · daf ${x.daf}${x.side || ""}` : ""}` : "Luach not yet available"; } catch (e) { if ($("dhLbl")) $("dhLbl").textContent = "Needs a connection once"; }
  try { const my = await mishnahYomis(todayRd); if ($("myLbl")) $("myLbl").innerHTML = my.length && S.lang === "he" ? `${esc(my[0].he)} ${gem(my[0].c)}:${gem(my[0].m)}${my[1] ? "–" + (my[1].c !== my[0].c ? gem(my[1].c) + ":" : "") + gem(my[1].m) : ""}` : my.length ? `${esc(my[0].e)} ${my[0].c}:${my[0].m}${my[1] ? "–" + (my[1].c !== my[0].c ? my[1].c + ":" : "") + my[1].m : ""}` : ""; } catch (e) { if ($("myLbl")) $("myLbl").textContent = "Needs a connection once"; } }
function moreHTML() {
  const dates = ldGet("luach-dates", []).map(x => ({ ...x, next: nextAnniv(x) })).sort((a, b) => a.next - b.next);
  const df = dafYomi(todayRd);
  const monthOpts = (y, sel) => MONTHS_ORDER(y || 5787).map(m => `<option value="${m}" ${m === sel ? "selected" : ""}>${mName(m, y || 5787, S.lang === "he")}</option>`).join("");
  const th = heb(todayRd);
  return `
  <div class="card"><div class="sec" style="margin-top:0">Tools</div>
    <div class="tl">
      <button class="tb" id="sheetBtn"><b>Shabbos sheet</b><span>Share this week's times</span></button>
      <button class="tb" id="compBtn"><b>Mizrach compass</b><span>Direction of Yerushalayim</span></button>
      <a class="tb" href="webcal://benjymenczer-cell.github.io/luach/luach.ics"><b>Add to iPhone Calendar</b><span>Shabbos, Yom Tov, fasts</span></a>
      <button class="tb" id="dlBtn"><b>Download for offline</b><span id="dlLbl">All texts, about 15 MB</span></button>
      <button class="tb" id="bkBtn"><b>Backup and restore</b><span>Settings, ticks and dates</span></button>
    </div><div id="toolOut"></div>
    <p class="cred">Calendar: tap the link, then Subscribe. Times are the Kedassia (London) times. To get alerts, turn off "Remove Alerts" for this calendar in iPhone Settings › Calendar › Accounts.</p></div>

  <div class="card" style="margin-top:14px"><div class="sec" style="margin-top:0">Yahrzeits and birthdays</div>
    ${dates.length ? `<div class="dl">${dates.map((x, i) => `<div class="dr"><div><b>${esc(x.name)}</b><small>${x.kind === "yahrzeit" ? "Yahrzeit" : "Birthday"} · ${x.hd} ${esc(mName(x.hm, x.hy))}${x.kind === "yahrzeit" ? " · from nightfall the evening before" : ""}</small></div><div class="dn"><b>${x.next === todayRd ? "Today" : (x.next - todayRd) + " days"}</b><small>${fmtG(x.next)}</small></div><button class="ib x" data-del="${i}" aria-label="Remove ${esc(x.name)}">×</button></div>`).join("")}</div>` : `<p class="gd">Add a yahrzeit or Hebrew birthday and the app works out its date every year.</p>`}
    <details class="add"><summary>Add a date</summary>
      <div class="frm"><label>Name<input id="dName" autocomplete="off"></label>
      <label>Type<select id="dKind"><option value="yahrzeit">Yahrzeit</option><option value="birthday">Birthday</option></select></label>
      <label>English date<input type="date" id="dG"></label><label class="ck"><input type="checkbox" id="dSun"> After shkia</label>
      <p class="gd" style="margin:0">or the Hebrew date:</p>
      <div class="row3"><select id="dHd">${Array.from({ length: 30 }, (_, i) => `<option value="${i + 1}">${S.lang === "he" ? gem(i + 1) : i + 1}</option>`).join("")}</select><select id="dHm">${monthOpts(th.y, th.m)}</select><input id="dHy" type="number" value="${th.y}" inputmode="numeric"></div>
      <button class="done" id="dAdd">Add</button></div></details></div>

  <div class="card" style="margin-top:14px"><div class="sec" style="margin-top:0">Date converter and bar mitzvah</div>
    <div class="frm"><label>English date<input type="date" id="cG"></label><label class="ck"><input type="checkbox" id="cSun"> After shkia</label>
    <div class="row3"><select id="cHd">${Array.from({ length: 30 }, (_, i) => `<option value="${i + 1}">${S.lang === "he" ? gem(i + 1) : i + 1}</option>`).join("")}</select><select id="cHm">${monthOpts(th.y, th.m)}</select><input id="cHy" type="number" value="${th.y}" inputmode="numeric"></div>
    <div class="row3"><button class="chip" id="cToH">To Hebrew</button><button class="chip" id="cToG">To English</button><button class="chip" id="cBM">Bar mitzvah</button></div>
    <div id="cOut" class="cout"></div></div></div>`;
}

async function drawMore() {
  $("moreBody").innerHTML = moreHTML(); applyLang($("moreBody"));
}

function hebFromInputs(p) { const d = +$(p + "Hd").value, m = +$(p + "Hm").value, y = +$(p + "Hy").value; return { d: Math.min(d, mlen(m, y)), m: leap(y) || m !== 13 ? m : 12, y }; }
function gFromInput(id, sunId) { const v = $(id).value; if (!v) return null; return rdOf(+v.slice(0, 4), +v.slice(5, 7) - 1, +v.slice(8, 10)) + ($(sunId).checked ? 1 : 0); }
function describeDay(rd) { const ev = events(rd), h = ev.h; return `<p><b>${fmtG(rd)}</b> = <b>${esc(engHeb(h))}</b> · <span class="he">${hebStr(h)}</span></p>${ev.ev.length ? `<p class="gd">${esc(ev.ev.join(" · "))}</p>` : ""}`; }
function shabbosOnOrAfter(rd) { let r = rd; while (dow(r) !== 6) r++; return r; }

// ---- Shabbos sheet ----
function drawSheet() {
  const fri = (() => { let r = todayRd; while (dow(r) !== 5) r++; return r; })(), sat = fri + 1, zf = Z(fri), zs = Z(sat);
  const ev = events(sat), p = parsha(sat) || ev.ev[0] || "Shabbos", h = heb(sat), cv = document.createElement("canvas");
  cv.width = 1080; cv.height = 1350; const g = cv.getContext("2d");
  const dark = "#14171c", acc = "#1d3f72", mute = "#5d6470";
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 1080, 1350); g.fillStyle = acc; g.fillRect(0, 0, 1080, 230);
  g.fillStyle = "#fff"; g.font = "600 40px Inter, sans-serif"; g.fillText("Shabbos", 70, 95);
  g.font = "700 76px Inter, sans-serif"; g.fillText(p.length > 22 ? p.slice(0, 22) : p, 70, 185);
  g.textAlign = "right"; g.font = "700 64px 'Frank Ruhl Libre', serif"; g.fillText(gem(h.d) + " " + mName(h.m, h.y, true), 1010, 185); g.textAlign = "left";
  const gd = gDate(sat); g.fillStyle = mute; g.font = "500 38px Inter, sans-serif"; g.fillText(`${gDate(fri).d}–${gd.d} ${GM[gd.m]} ${gd.y} · ${L()[0]}`, 70, 300);
  const rows = [["Kabbolas Shabbos (Friday)", tm(zf.shkia - (KED(S) ? 15 : +S.cand) * 6e4, "f"), 1], ["Shkia (Friday)", tm(zf.shkia, "f")], ["Sof zman Shema – MGA", tm(zs.shmaM, "f")], ["Sof zman Shema – Gra", tm(zs.shmaG, "f")], ["Mincha gedolah", tm(zs.mg, "r")], ["Shkia (Shabbos)", tm(zs.shkia, "f")], ["Motzei Shabbos", tm(ends(sat), "c"), 1], ["Rabbeinu Tam", tm(KED(S) ? zs.motzeiRT : zs.t72, "c")]];
  let y = 400; for (const [k, v, b] of rows) { g.fillStyle = b ? acc : dark; g.font = (b ? "700 " : "500 ") + "46px Inter, sans-serif"; g.fillText(k, 70, y); g.textAlign = "right"; g.fillText(v, 1010, y); g.textAlign = "left"; g.fillStyle = "#e3e6eb"; g.fillRect(70, y + 28, 940, 2); y += 100; }
  const mev = ev.ev.find(e => e.startsWith("Mevarchim"));
  if (mev) { const nm = h.m === lastM(h.y) ? 1 : h.m + 1, mp = moladParts(nm === 1 ? h.y + 0 : h.y, nm); g.fillStyle = mute; g.font = "500 36px Inter, sans-serif"; g.fillText(`${mev} · Molad ${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Shabbos"][mp.dow]} ${String(mp.h).padStart(2, "0")}:${String(mp.min).padStart(2, "0")} and ${mp.ch} chalakim`, 70, y + 10); }
  g.fillStyle = mute; g.font = "400 28px Inter, sans-serif"; g.fillText(KED(S) ? "Times as the Kedassia (UOHC) luach" : "Calculated times", 70, 1300);
  return cv;
}
async function shareSheet() {
  const cv = drawSheet(), out = $("toolOut");
  const blob = await new Promise(r => cv.toBlob(r, "image/png")), file = new File([blob], "Shabbos times.png", { type: "image/png" });
  const url = URL.createObjectURL(blob);
  out.innerHTML = `<img src="${url}" alt="This week's Shabbos times" style="width:100%;border-radius:12px;border:1px solid var(--line);margin-top:12px"><div class="row3" style="margin-top:8px"><button class="chip" id="shShare">Share</button><a class="chip" href="${url}" download="Shabbos times.png" style="display:grid;place-items:center;text-decoration:none">Save image</a></div>`;
  $("shShare").onclick = async () => { try { if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: "Shabbos times" }); else await navigator.share({ title: "Shabbos times", text: "Shabbos times" }); } catch (e) {} };
}

// ---- compass ----
function bearingTo(lat1, lon1, lat2, lon2) { const R = Math.PI / 180, y = Math.sin((lon2 - lon1) * R) * Math.cos(lat2 * R), x = Math.cos(lat1 * R) * Math.sin(lat2 * R) - Math.sin(lat1 * R) * Math.cos(lat2 * R) * Math.cos((lon2 - lon1) * R); return (Math.atan2(y, x) / R + 360) % 360; }
async function startCompass() {
  const out = $("toolOut"), [_, lat, lon] = L(), br = bearingTo(lat, lon, 31.7781, 35.2354);
  out.innerHTML = `<div class="comp"><div class="dial" id="dial"><div class="nN">N</div><div class="arr" id="arr" style="transform:rotate(${br}deg)"></div></div><p class="gd" id="compTxt">Yerushalayim is at ${Math.round(br)}° from north (east-south-east). Hold the phone flat; the arrow turns as you move.</p></div>`;
  const onOri = e => { const hd = e.webkitCompassHeading ?? (e.alpha != null ? 360 - e.alpha : null); if (hd == null) return; $("dial").style.transform = `rotate(${-hd}deg)`; $("compTxt").textContent = `Face the arrow: Yerushalayim is ${Math.round(br)}° from north.`; };
  try { if (typeof DeviceOrientationEvent !== "undefined" && DeviceOrientationEvent.requestPermission) { const p = await DeviceOrientationEvent.requestPermission(); if (p !== "granted") return; } addEventListener("deviceorientation", onOri, true); } catch (e) {}
}

// ---- offline download ----
async function downloadAll() {
  const lbl = $("dlLbl");
  try {
    const files = await fetch("files.json").then(r => r.json()); const cache = await caches.open("luach-data");
    let done = 0; const batch = 6;
    for (let i = 0; i < files.length; i += batch) { await Promise.all(files.slice(i, i + batch).map(f => (f.startsWith("x/") ? cache.add(f) : cache.match(f).then(hit => hit || cache.add(f))).catch(() => {}))); done = Math.min(files.length, i + batch); lbl.textContent = `Downloading ${done} of ${files.length}…`; }
    lbl.textContent = "Everything is saved for offline use";
  } catch (e) { lbl.textContent = "Download failed: try again with a connection"; }
}

// ---- backup ----
function backupUI() {
  const data = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^(luach-|sm:)/.test(k)) data[k] = localStorage.getItem(k); }
  $("toolOut").innerHTML = `<div class="frm"><label>Your backup (copy and keep it somewhere safe, e.g. a note or an email to yourself)<textarea id="bkTxt" rows="5">${esc(JSON.stringify(data))}</textarea></label>
    <div class="row3"><button class="chip" id="bkCopy">Copy</button><button class="chip" id="bkLoad">Restore from pasted text</button></div><p class="gd" id="bkMsg"></p></div>`;
  $("bkCopy").onclick = async () => { try { await navigator.clipboard.writeText($("bkTxt").value); $("bkMsg").textContent = "Copied."; } catch (e) { $("bkTxt").select(); $("bkMsg").textContent = "Select all and copy."; } };
  $("bkLoad").onclick = () => { try { const d = JSON.parse($("bkTxt").value); let n = 0; for (const k in d) if (/^(luach-|sm:)/.test(k)) { localStorage.setItem(k, d[k]); n++; } $("bkMsg").textContent = `Restored ${n} items. Reopen the app.`; } catch (e) { $("bkMsg").textContent = "That text isn't a valid backup."; } };
}

async function moreClick(e) {
  const t = e.target.closest("button"); if (!t) return;
  if (t.id === "mYomi") {
    const my = await mishnahYomis(todayRd), f = await getJSON("m/" + my[0].t + ".json"), f2 = my[1] && my[1].t !== my[0].t ? await getJSON("m/" + my[1].t + ".json") : f;
    $("myText").innerHTML = `<div class="sidb" style="font-size:${S.fs || 22}px">${my.map((x, i) => { const src = i && f2 ? f2 : f; return `<h4 class="sh">${esc(src.he || x.he)} ${gem(x.c)}:${gem(x.m)}</h4><p>${esc(src.ch[x.c - 1][x.m - 1])}</p>`; }).join("")}</div>`;
  } else if (t.id === "chumashToday") { navPush(); const a = Math.min(dow(todayRd), 6), r = smShabbos(0), parts = smParts(parsha(r)); S.view = "sm"; smWeek = 0; smOpen = { p: parts[0], a }; S.rashi = true; save(); render(); scrollTo(0, 0); }
  else if (t.id === "halToday") { navPush(); const x = dafHalacha(todayRd, await dhLoad()); if (!x) return; S.view = "sid"; sidOpen = { hal: x, label: (x.review ? "חזרה · " : "") + "משנה ברורה · " + dhHe(x) }; save(); render(); scrollTo(0, 0); }
  else if (t.id === "ccToday" || t.id === "shToday") { const x = ccshToday(todayRd, await ccsLoad()); if (!x) return; const kind = t.id === "ccToday" ? "cc" : "sh"; navPush();
    S.view = "sid"; sidOpen = { ccsh: { kind, ref: x[kind] }, label: kind === "cc" ? "חפץ חיים" : "שמירת הלשון" }; save(); render(); scrollTo(0, 0); }
  else if (t.id === "btToday") { const r = btToday(todayRd, await btLoad()); navPush(); S.view = "sid"; sidOpen = { ccsh: { kind: "bt", ref: r }, label: "שער הבטחון" }; save(); render(); scrollTo(0, 0); }
  else if (t.id === "tehToday") { navPush(); window.navSkip = 1; S.view = "sid"; sidOpen = null; save(); render(); setTimeout(() => document.querySelector('[data-t="m"]')?.click(), 50); }
  else if (t.dataset.del != null) { const list = ldGet("luach-dates", []).map(x => ({ ...x, next: nextAnniv(x) })).sort((a, b) => a.next - b.next); const rm = list[+t.dataset.del]; ldSet("luach-dates", ldGet("luach-dates", []).filter(x => !(x.name === rm.name && x.hd === rm.hd && x.hm === rm.hm && x.hy === rm.hy))); drawMore(); }
  else if (t.id === "dAdd") {
    const name = $("dName").value.trim(); if (!name) { $("dName").focus(); return; }
    const g = gFromInput("dG", "dSun"); const h = g != null ? heb(g) : hebFromInputs("d");
    const list = ldGet("luach-dates", []); list.push({ name, kind: $("dKind").value, hd: h.d, hm: h.m, hy: h.y }); ldSet("luach-dates", list); drawMore();
  }
  else if (t.id === "cToH") { const g = gFromInput("cG", "cSun"); $("cOut").innerHTML = g == null ? "Choose an English date." : describeDay(g); }
  else if (t.id === "cToG") { const h = hebFromInputs("c"); $("cOut").innerHTML = describeDay(fx(h.y, h.m, h.d)); }
  else if (t.id === "cBM") {
    const g = gFromInput("cG", "cSun"), bh = g != null ? heb(g) : hebFromInputs("c");
    const one = (age, kind) => { const r = anniv(bh.d, bh.m, bh.y, bh.y + age, "birthday"), sh = shabbosOnOrAfter(r); return `<p><b>${kind} (${age}):</b> ${fmtG(r)} · ${esc(engHeb(heb(r)))}<br><span class="gd">First Shabbos: ${fmtG(sh)} · ${esc(parsha(sh) || events(sh).ev[0] || "")}</span></p>`; };
    $("cOut").innerHTML = `<p class="gd">Born ${esc(engHeb(bh))}</p>${one(13, "Bar mitzvah")}${one(12, "Bat mitzvah")}<p class="gd">A bar mitzvah begins at nightfall on the evening before the date shown.</p>`;
  }
  else if (t.id === "sheetBtn") shareSheet();
  else if (t.id === "compBtn") startCompass();
  else if (t.id === "dlBtn") downloadAll();
  else if (t.id === "bkBtn") backupUI();
}
$("vMore").addEventListener("click", moreClick);
$("vSM").addEventListener("click", moreClick);

// ---- parsha sheets: the newest issue as a PDF, through the relay (Tashma doesn't let other pages read its files) ----
const sheetCached = k => ldGet("luach-sheet-" + k, null);
async function sheetList(p) {
  const all = await (await fetch(IY_RELAY + "?tl=" + encodeURIComponent(p.tl))).json();
  const list = all.filter(p.pick); return list.length ? list : all;
}
async function sheetFile(id) { // keep each issue's PDF in the app's offline store
  const key = "sheet:" + id; let blob = await iyTx("files", "readonly", s => s.get(key)).catch(() => null);
  if (!blob) { const r = await fetch(IY_RELAY + "?tf=" + id); if (!r.ok) throw new Error("download"); blob = await r.blob(); await iyTx("files", "readwrite", s => s.put(blob, key)).catch(() => {});
    const keep = new Set(PSHEETS.filter(x => x.tl).map(x => "sheet:" + sheetCached(x.k)?.id).concat(key)); // drop older issues
    const keys = await iyTx("files", "readonly", s => s.getAllKeys()).catch(() => []); for (const x of keys || []) if (String(x).startsWith("sheet:") && !keep.has(x)) await iyTx("files", "readwrite", s => s.delete(x)).catch(() => {}); }
  return blob;
}
async function sheetOpen(k, id) {
  const p = PSHEETS.find(x => x.k === k);
  let ov = $("iyOv"); if (!ov) { ov = document.createElement("div"); ov.id = "iyOv"; document.body.appendChild(ov); history.pushState({ iy: 1 }, ""); }
  IYCUR = { sheet: k };
  let list = null, c = sheetCached(k);
  ov.innerHTML = `<div class="iyBar"><button class="ib" data-iy="x" aria-label="Close">×</button><div class="iyT"><b class="he">${p.n}</b><span class="he" id="shName">${esc(c?.name || "")}</span></div>${p.alt ? `<button class="chip" id="shLang">${k === "cce" ? "עברית" : "English"}</button>` : ""}<select id="shPick" aria-label="Issue" hidden></select></div><div class="iyPages"><p class="iyLoad">Loading…</p></div>`;
  const box = ov.querySelector(".iyPages");
  try { list = await sheetList(p); } catch (e) {}
  const cur = id ? (list || []).find(x => x.id === id) || { id } : list?.[0] || c;
  if (!cur) { box.innerHTML = `<div class="iyMsg"><p>Couldn't reach the sheets${navigator.onLine ? "" : " (no connection)"}.</p></div>`; return; }
  if (!id && list?.[0]) { ldSet("luach-sheet-" + k, { id: list[0].id, name: list[0].name }); document.querySelectorAll(`.shLbl[data-k="${k}"]`).forEach(e => e.textContent = list[0].name); }
  if ($("shName")) $("shName").textContent = cur.name || "";
  if (list && $("shPick")) { const sp = $("shPick"); sp.innerHTML = list.slice(0, 12).map(x => `<option value="${x.id}" ${x.id === cur.id ? "selected" : ""}>${esc(x.name)}</option>`).join(""); sp.hidden = false; sp.onchange = () => sheetOpen(k, sp.value); }
  try {
    const doc = await (await pdfjs()).getDocument({ data: await (await sheetFile(cur.id)).arrayBuffer() }).promise; box.innerHTML = "";
    const w = Math.min(1600, Math.round((innerWidth || 400) * (devicePixelRatio || 2) * 1.5));
    for (let i = 1; i <= doc.numPages; i++) {
      if (IYCUR?.sheet !== k || !box.isConnected) return;
      const pg = await doc.getPage(i), vp0 = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: w / vp0.width }), cv = document.createElement("canvas");
      cv.width = vp.width; cv.height = vp.height; const cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height);
      await pg.render({ canvasContext: cx, viewport: vp }).promise; const im = new Image(); im.src = cv.toDataURL("image/jpeg", 0.85); im.alt = p.n + ", page " + i; box.appendChild(im);
    }
  } catch (e) { box.innerHTML = `<div class="iyMsg"><p>Couldn't load this issue${navigator.onLine ? "" : " (no connection)"}.</p></div>`; }
}
document.addEventListener("click", e => {
  const t = e.target.closest("[data-sheet]"); if (t) { e.preventDefault(); sheetOpen(t.dataset.sheet); return; }
  if (e.target.closest("#shLang") && IYCUR?.sheet) { const p = PSHEETS.find(x => x.k === IYCUR.sheet); ldSet("luach-sheet-lang-cc", p.alt); sheetOpen(p.alt);
    document.querySelectorAll('[data-sheet="cc"],[data-sheet="cce"]').forEach(b => { const q = PSHEETS.find(x => x.k === p.alt); b.dataset.sheet = q.k; b.querySelector("b").textContent = q.n; const l = b.querySelector(".shLbl"); l.dataset.k = q.k; l.textContent = sheetCached(q.k)?.name || q.d; }); }
});
// fetch the newest issues ahead (Thursday onwards), so they're there on Shabbos without a connection
async function sheetPrefetch() { if (!navigator.onLine) return; for (const p of PSHEETS.filter(x => x.tl)) try { const l = await sheetList(p); if (l[0]) { ldSet("luach-sheet-" + p.k, { id: l[0].id, name: l[0].name }); document.querySelectorAll(`.shLbl[data-k="${p.k}"]`).forEach(e => e.textContent = l[0].name); if (dow(todayRd) >= 3) await sheetFile(l[0].id); } } catch (e) {} }
setTimeout(sheetPrefetch, 4000);
