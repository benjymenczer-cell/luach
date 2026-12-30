function extrasHTML(rd) {
  const out = [], z = Z(rd), now = Date.now();
  if (rd === todayRd) {
    out.push('<div class="cd" id="cd"></div>');
    if (now > z.tzeis) { const nh = heb(rd + 1), ne = events(rd + 1).ev.filter(e => !e.startsWith("Omer")); out.push(`<div class="info">${T("After nightfall it is ", "מצאת הכוכבים: ")}<b>${esc(S.lang === "he" ? hebStr(nh) : engHeb(nh))}</b>${ne.length ? " · " + esc(ne.map(evName).join(" · ")) : ""}</div>`); }
  }
  const h = heb(rd);
  // Kiddush Levanah window for this month
  const ms = moladMs(h.y, h.m), from3 = ms + 3 * 864e5, from7 = ms + 7 * 864e5, sof = ms + (14 * 24 + 18) * 3600e3 + 22 * 6e4 + 1.67 * 3333 - 6e4;
  const dayA = msOf(rd), dayB = dayA + 864e5 + 12 * 3600e3;
  if (from3 < dayB && sof > dayA && h.d <= 15) {
    const kn = klNight(rd);
    out.push(`<div class="info">${T("Kiddush Levanah: from ", "קידוש לבנה: מ־")}${fmtWhen(from3)} (${T("7 days", "7 ימים")}: ${fmtWhen(from7)}) ${T("until", "עד")} <b>${fmtWhen(sof, "f")}</b>`
      + (kn ? `<br>${kn.ok ? `<b>${T("Tonight", "הלילה")}${kn.motzaei ? T(" (Motzei Shabbos)", " (מוצאי שבת)") : ""}${kn.last ? T(", the last night", ", הלילה האחרון") : ""}</b>${kn.last ? ` ${T("until", "עד")} ${fmtWhen(kn.until, "f")}` : ""} · <button class="lk" data-kl="1">${T("Open", "פתח")}</button>` : esc(kn.why)}` : "")
      + ` · <button class="lk" data-kl7="1">${S.kl7 ? T("Waiting 7 days", "ממתינים 7 ימים") : T("Waiting 3 days", "ממתינים 3 ימים")}</button></div>`);
  }
  const ev = events(rd);
  if (ev.ev.some(e => e.startsWith("Mevarchim")) || h.d === 29 || h.d === 30 || h.d === 1) { const nm = h.d >= 23 ? (h.m === lastM(h.y) ? 1 : h.m === 6 ? 7 : h.m + 1) : h.m, ny2 = nm === 7 && h.m === 6 ? h.y + 1 : h.y, mp = moladParts(ny2, nm);
    out.push(`<div class="info">Molad ${esc(mName(nm, ny2))}: <b>${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Shabbos"][mp.dow]} ${String(mp.h).padStart(2, "0")}:${String(mp.min).padStart(2, "0")}</b> and ${mp.ch} chalakim (Yerushalayim time)</div>`); }
  const tk = tekufahOn(rd); if (tk) out.push(`<div class="info">Tekufas ${tk.name}: <b>${new Date(tk.ms).toISOString().slice(11, 16)}</b> (Shmuel). Many avoid drinking water from half an hour before to half an hour after.</div>`);
  return out.join("");
}
const fmtWhen = (ms, mode) => { const d = new Date(ms); const day = new Intl.DateTimeFormat(S.lang === "he" ? "he" : "en-GB", { timeZone: L()[3], weekday: "short", day: "numeric", month: "short" }).format(d); return day + " " + tm(ms, mode || "c"); };
function tick() {
  if (S.view === "home") { const n = nextZman(), k = n ? n[0] + n[1] : ""; if (k !== window.homeNext) { window.homeNext = k; return render(); } if ($("hIn") && n) $("hIn").textContent = zIn(n[1]); return; }
  if (typeof ZNEXT !== "undefined" && ZNEXT && (S.view === "today") && sel === todayRd) { if (Date.now() >= ZNEXT.ms) render(); else if ($("zIn")) $("zIn").textContent = zIn(ZNEXT.ms); }
  const el = $("cd"); if (!el) return;
  const z = Z(todayRd), now = Date.now(), k = KED(S), rows = [["Netz", z.netz, "c"], ["Sof zman Shema (MGA)", z.shmaM, "f"], ["Sof zman Shema (Gra)", z.shmaG, "f"], ["Chatzos", z.chatzos, "r"], ["Mincha gedolah", z.mg, k ? "r" : "c"], ["Plag haMincha", z.plag, k ? "r" : "c"], ["Shkia", z.shkia, "f"], [k ? "Laila" : "Tzeis", k ? z.lila8 : z.tzeis, "c"]];
  if (holy(todayRd + 1) && !holy(todayRd)) rows.push([KED(S) ? "Kabbolas Shabbos" : "Candle lighting", z.shkia - (KED(S) ? 15 : +S.cand) * 6e4, "f"]);
  const nx = rows.filter(r => r[1] > now).sort((a, b) => a[1] - b[1])[0];
  if (!nx) { el.hidden = true; return; }
  const md = nx[2] || "f", tr = (md === "c" ? Math.ceil : md === "r" ? Math.round : Math.floor)(nx[1] / 6e4) * 6e4; // count to the minute that is shown
  const m = Math.max(0, Math.ceil((tr - now) / 6e4)), hh = Math.floor(m / 60), mm = m % 60;
  el.hidden = false; el.innerHTML = `<span>${T("Next: ", "הבא: ")}<b style="font-size:16px" class="${znc(nx[0])}">${esc(zn(nx[0]))}</b> ${T("at", "ב־")} ${tm(nx[1], nx[2] || "f")}</span><b>${hh ? hh + (S.lang === "he" ? ":" + String(mm).padStart(2, "0") : "h " + mm + "m") : mm + (S.lang === "he" ? " דק׳" : "m")}</b>`;
}
setInterval(tick, 30000);
document.addEventListener("click", e => { if (e.target.closest("#navHome")) { NAV.length = 0; S.view = "home"; save(); render(); scrollTo(0, 0); } else if (e.target.closest("#navBack")) navBack(); else if (e.target.closest("#navToday")) { sel = todayRd; setMonthFrom(sel); render(); scrollTo(0, 0); } });
function alertBox(t) { const d = document.createElement("div"); d.className = "info"; d.textContent = t; $("vSet").prepend(d); setTimeout(() => d.remove(), 8000); }
function setTitle() {
  const t = $("title"), he = S.lang === "he", sub = x => `<span${he ? ' class="he"' : ""}>${esc(x)}</span>`, set = (a, b) => { t.innerHTML = `<b${he ? ' class="he"' : ""}>${esc(a)}</b>${b ? sub(b) : ""}`; };
  const short = rd => he ? WD_HE[dow(rd)] : WD[dow(rd)];
  if (S.view === "home") return set(T("Luach", "לוח"), "");
  if (S.view === "find") return set(T("Search", "חיפוש"), "");
  if (S.view === "more") return set(T("Tools & settings", "כלים והגדרות"), "");
  if (S.view === "pg") return set(S.pg === "sheets" ? T("Parsha sheets", "גליונות לשבת") : T("Mishnah Yomis", "משנה יומית"), S.pg === "sheets" ? parshaName(smShabbos(0)) : dateLines(todayRd)[1]);
  if (S.view === "sid" && (sidOpen?.hal || sidOpen?.ccsh || sidOpen?.hft)) { const k = sidOpen.hft ? ["Haftarah", "הפטרה"] : sidOpen.hal ? ["Mishnah Berurah", "משנה ברורה"] : sidOpen.ccsh.kind === "cc" ? ["Chofetz Chaim", "חפץ חיים"] : sidOpen.ccsh.kind === "bt" ? ["Shaar HaBitachon", "שער הבטחון"] : ["Shmiras HaLashon", "שמירת הלשון"]; return set(T(...k), ""); }
  if (S.view === "sid") return set(T("Siddur", "סידור"), nusach() === "s" ? T("Nusach Sefard", "נוסח ספרד") : T("Nusach Ashkenaz", "נוסח אשכנז"));
  if (S.view === "sm") return set(T("Shnayim Mikra", "שנים מקרא"), parshaName(smShabbos(smWeek)) + (smWeek ? (smWeek < 0 ? T(" · earlier week", " · שבוע קודם") : T(" · coming week", " · שבוע הבא")) : ""));
  if (S.view === "today" || S.view === "min") return set((S.view === "min" ? T("Minyanim", "מניינים") : T("Zmanim", "זמנים")) + (sel !== todayRd ? " · " + short(sel) : ""), dateLines(sel)[he ? 0 : 0]);
  const first = rdOf(cy, cm, 1), last = rdOf(cy, cm + 1, 1) - 1, a = heb(first), b = heb(last), hm = `${mName(a.m, a.y, true)}${a.m !== b.m ? " – " + mName(b.m, b.y, true) : ""} ${gem(b.y)}`;
  if (he) { t.innerHTML = `<b class="he">${hm}</b><span class="he">${GM_HE[cm]} ${cy}</span>`; return; }
  t.innerHTML = `<b>${GM[cm]} ${cy}</b><span class="he">${hm}</span>`;
}

function drawGrid() {
  const first = rdOf(cy, cm, 1), n = rdOf(cy, cm + 1, 1) - first, cells = [];
  for (let i = 0; i < dow(first); i++) cells.push('<div class="cell pad"></div>');
  for (let i = 0; i < n; i++) {
    const rd = first + i, ev = events(rd), h = ev.h, lab = ev.ev.filter(e => !e.startsWith("Omer") && !e.startsWith("Mevarchim")).join(" · ");
    const hd = h.d === 1 ? gem(1) + `<span class="mn"> ${mName(h.m, h.y, true)}</span>` : gem(h.d);
    cells.push(`<button class="cell ${ev.kind} ${rd === todayRd ? "today" : ""} ${rd === sel ? "sel" : ""}" data-rd="${rd}" aria-label="${i + 1} ${GM[cm]}, ${esc(engHeb(h))}, shkia ${tm(Z(rd).shkia, "f")}${lab ? ", " + esc(lab) : ""}">
      <span class="m"></span>${klNight(rd)?.ok ? '<span class="kl" title="Kiddush Levanah tonight">☾</span>' : ""}<span class="t"><span class="g">${i + 1}</span><span class="h he">${hd}</span></span>
      <span class="l">${esc(lab)}</span>${S.gridShkia ? `<span class="s">${tm(Z(rd).shkia, "f")}</span>` : ""}</button>`);
  }
  $("grid").innerHTML = cells.join(""); $("grid").classList.toggle("sk", !!S.gridShkia);
  $("dayCard").innerHTML = dayHTML(sel, true);
}

function drawList() {
  const first = rdOf(cy, cm, 1), n = rdOf(cy, cm + 1, 1) - first, rows = [];
  for (let i = 0; i < n; i++) {
    const rd = first + i, ev = events(rd), z = Z(rd), st = shabTimes(rd);
    const notes = [...ev.ev, ...st.map(s => s[0] + " " + s[1])].join(" · ");
    rows.push(`<tr class="${ev.kind} ${rd === todayRd ? "today" : ""}" data-rd="${rd}"><td class="n">${WD[dow(rd)].slice(0, 3)} ${i + 1}</td><td class="he">${gem(ev.h.d)} ${mName(ev.h.m, ev.h.y, true)}</td><td class="n">${tm(z.netz, "c")}</td><td class="n sk">${tm(z.shkia, "f")}</td><td>${esc(notes)}</td></tr>`);
  }
  $("list").tBodies[0].innerHTML = rows.join("");
}

function render() {
  document.documentElement.dataset.view = S.view;
  gpsLocOpt();
  if (S.view === "list") { S.view = "month"; S.mview = "list"; } if (S.view === "set") S.view = "more";
  const mv = S.view === "month" ? (S.mview === "list" ? "list" : "month") : S.view;
  for (const [v, id] of [["home", "vHome"], ["find", "vFind"], ["pg", "vPg"], ["today", "vToday"], ["min", "vMin"], ["month", "vMonth"], ["list", "vList"], ["sid", "vSid"], ["sm", "vSM"], ["more", "vMore"], ["more", "vSet"]]) $(id).hidden = mv !== v;
  document.querySelectorAll(".tabs button").forEach(b => b.toggleAttribute("aria-current", b.dataset.v === S.view) || (b.dataset.v === S.view && b.setAttribute("aria-current", "page")));
  const tabV = S.view === "sid" && NAV[NAV.length - 1]?.v === "sm" ? "sm" : S.view; // a Learn text opened in the reader still belongs to Learn
  document.querySelectorAll(".tabs button").forEach(b => b.dataset.v === tabV ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  const noArrows = !["today", "min", "month"].includes(S.view); // day/month arrows only where they mean something
  $("prev").disabled = $("next").disabled = noArrows;
  $("prev").style.visibility = $("next").style.visibility = noArrows ? "hidden" : ""; // Learn has its own week buttons in the Shnayim Mikra card
  $("prev").setAttribute("aria-label", S.view === "today" || S.view === "min" ? "Previous day" : S.view === "sm" ? "Previous parsha" : "Previous month");
  $("next").setAttribute("aria-label", S.view === "today" || S.view === "min" ? "Next day" : S.view === "sm" ? "Next parsha" : "Next month");
  setTitle();
  { let bb = $("backBar"); if (!bb) { bb = document.createElement("div"); bb.id = "backBar"; document.querySelector("main").prepend(bb); }
    const own = (S.view === "sid" && (sidOpen || $("sidRead") && !$("sidRead").hidden)) || (S.view === "sm" && smOpen); // those screens have their own back button
    const back = S.view === "home" || own ? "" : NAV.length ? `<button class="chip" id="navBack">‹ ${esc(backLabel())}</button>` : `<button class="chip" id="navHome">‹ ${T("Home", "בית")}</button>`;
    const home = (S.view === "today" || S.view === "min") && sel !== todayRd ? `<button class="chip" id="navToday">${T("Today", "היום")} ›</button>` : "";
    bb.innerHTML = back || home ? `${back || "<span></span>"}${home}` : ""; bb.hidden = !(back || home); }
  $("calcOpts").hidden = KED(S);
  if (S.view === "today") setTimeout(tick, 0);
  if (S.view === "min") { const ev = events(sel), h = ev.h, g = gDate(sel);
    $("minHead").innerHTML = `<p class="hd${S.lang === "he" ? " he" : ""}" style="font-size:24px">${esc(dateLines(sel)[0])}</p><p class="gd">${esc(dateLines(sel)[1])}${ev.ev.length ? " · " + ev.ev.map(e => esc(evName(e))).join(" · ") : ""}</p>`; fillDav(sel); }
  if (S.view === "today") $("todayCard").innerHTML = dayHTML(sel).replace("<!--SLOT-->", "");
  if (S.view === "home") drawHome();
  if (S.view === "find") drawFind();
  if (S.view === "pg") drawPg();
  if (S.view === "month" && S.mview !== "list") { drawGrid(); const g = gDate(sel); $("jump").value = `${g.y}-${String(g.m + 1).padStart(2, "0")}-${String(g.d).padStart(2, "0")}`; }
  if (S.view === "month" && S.mview === "list") drawList();
  if (S.view === "more") drawMore();
  if (S.view === "sm") drawSM();
  if (S.view === "sid") drawSiddur();
}
// ---- back navigation: a stack of screens, tied to the browser history so the swipe/back gesture works too ----
const NAV = [];
const VNAME = { home: "Home", find: "Search", pg: "Back", today: "Zmanim", min: "Minyanim", month: "Month", sid: "Siddur", sm: "Learn", more: "More" };
function navPush() { NAV.push({ v: S.view, pg: S.pg, sel, cy, cm, smWeek, smOpen, sidOpen, y: scrollY }); history.pushState({ nav: NAV.length }, ""); }
function navBack() { if (NAV.length) history.back(); }
// the back button names the screen it returns to
function backLabel() {
  const t = NAV[NAV.length - 1]; if (!t) return "";
  if (t.v === "sm") return t.smOpen ? ALY[t.smOpen.a] : S.view === "sm" && smOpen ? "All aliyos" : "Learn";
  if (t.v === "sid") return t.sidOpen ? T("Back", "חזרה") : T("Siddur", "סידור");
  if (t.v === "month") return S.lang === "he" ? T("", "לוח השנה") : GM[t.cm];
  if (t.v === "today") return t.sel === todayRd ? "Today" : WD[dow(t.sel)].slice(0, 3) + " " + gDate(t.sel).d + " " + GM[gDate(t.sel).m].slice(0, 3);
  if (t.v === "home") return T("Home", "בית");
  return S.lang === "he" ? "חזרה" : VNAME[t.v] || "Back";
}
addEventListener("popstate", () => {
  const t = NAV.pop(); if (!t) return;
  S.view = t.v; S.pg = t.pg; sel = t.sel; cy = t.cy; cm = t.cm; smWeek = t.smWeek; smOpen = t.smOpen; sidOpen = t.sidOpen; save(); render(); requestAnimationFrame(() => scrollTo(0, t.y || 0));
});
const setMonthFrom = rd => { const g = gDate(rd); cy = g.y; cm = g.m; };
function move(k) {
  if (S.view === "sm") { smWeek += k; smOpen = null; render(); return; }
  if (S.view === "today" || S.view === "min") { sel += k; setMonthFrom(sel); }
  else { cm += k; if (cm < 0) { cm = 11; cy--; } if (cm > 11) { cm = 0; cy++; } const f = rdOf(cy, cm, 1), l = rdOf(cy, cm + 1, 1); sel = todayRd >= f && todayRd < l ? todayRd : f; }
  render();
}

$("sLoc").innerHTML = LOCS.map((l, i) => `<option value="${i}">${l[0]}</option>`).join("") + '<option value="gps">Current location (GPS)</option>';
$("sLuach").value = S.luach; $("sLoc").value = S.loc === "gps" ? "gps" : S.loc; $("sCand").value = S.cand; $("sEnd").value = S.end; $("sFmt").value = S.fmt; $("sSkin").value = S.skin || ""; $("sGrid").value = S.gridShkia ? "1" : "0";
$("sGrid").addEventListener("change", e => { S.gridShkia = e.target.value === "1"; save(); render(); });
// look ("skin"): a class on <html>; the blue look uses Heebo/Assistant, fetched only when chosen
function applySkin() {
  document.documentElement.classList.toggle("skin-lh", S.skin === "lh");
  if (S.skin === "lh" && !$("skinFonts")) { const l = document.createElement("link"); l.id = "skinFonts"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Assistant:wght@400;600;700;800&family=Heebo:wght@500;700;800;900&display=swap"; document.head.appendChild(l); }
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", S.skin === "lh" ? "#0a2f5c" : "#ffffff");
}
applySkin();
if (location.hash === "#hft") setTimeout(() => { history.replaceState(null, "", location.pathname); hftOpen(todayRd); }, 300);
$("sSkin").onchange = () => { S.skin = $("sSkin").value; save(); applySkin(); };
// GPS position: kept, and refreshed quietly each time the app opens, so the zmanim follow you when you travel
function gpsSet(p) {
  const lat = +p.coords.latitude.toFixed(4), lon = +p.coords.longitude.toFixed(4), old = S.gps;
  if (old && kmTo(old.lat, old.lon, lat, lon) < 1) { old.tz = Intl.DateTimeFormat().resolvedOptions().timeZone; return; }
  S.gps = { lat, lon, tz: Intl.DateTimeFormat().resolvedOptions().timeZone }; gpsName();
}
function gpsLocOpt() { const o = $("sLoc").querySelector('option[value="gps"]'); if (o) o.textContent = S.gps && S.loc === "gps" ? "Current location: " + gpsLabel().replace(" (GPS)", "") : "Current location (GPS)"; }
if (S.loc === "gps") {
  gpsName();
  navigator.geolocation?.getCurrentPosition(p => { const before = JSON.stringify(S.gps); gpsSet(p); if (JSON.stringify(S.gps) !== before) { save(); render(); } gpsLocOpt(); }, () => {}, { enableHighAccuracy: false, timeout: 15000, maximumAge: 10 * 60e3 });
}
gpsLocOpt();
for (const [id, k] of [["sLuach", "luach"], ["sLoc", "loc"], ["sCand", "cand"], ["sEnd", "end"], ["sFmt", "fmt"]])
  $(id).addEventListener("change", e => {
    if (k === "loc" && e.target.value === "gps") {
      navigator.geolocation.getCurrentPosition(p => { gpsSet(p); S.loc = "gps"; save(); render(); },
        () => { e.target.value = 0; S.loc = 0; save(); render(); alertBox("Location wasn't allowed. Allow it for Safari in iPhone Settings › Privacy › Location Services."); }, { enableHighAccuracy: false, timeout: 15000 });
      return;
    }
    S[k] = k === "loc" ? +e.target.value : e.target.value; save(); render(); });
document.querySelectorAll(".mvt button").forEach(b => b.onclick = () => { S.mview = b.dataset.mv; save(); render(); });
$("prev").onclick = () => move(-1);
$("next").onclick = () => move(1);
$("goToday").onclick = () => { sel = todayRd; setMonthFrom(sel); render(); };
$("jump").addEventListener("change", e => { const v = e.target.value; if (!v) return; sel = rdOf(+v.slice(0, 4), +v.slice(5, 7) - 1, +v.slice(8, 10)); setMonthFrom(sel); render(); });
document.querySelectorAll(".tabs button").forEach(b => b.onclick = () => {
  NAV.length = 0;
  if ((b.dataset.v === "today" || b.dataset.v === "min") && S.view === b.dataset.v) sel = todayRd;
  if (b.dataset.v === "today") setMonthFrom(sel);
  if (b.dataset.v === "sm" && S.view === "sm") { smWeek = 0; smOpen = null; }
  if (b.dataset.v === "sid" && S.view === "sid") sidOpen = null;
  S.view = b.dataset.v; save(); render(); scrollTo(0, 0);
});
$("dayCard").addEventListener("click", e => { const b = e.target.closest("[data-goday]"); if (!b) return; navPush(); sel = +b.dataset.goday; S.view = "today"; save(); render(); scrollTo(0, 0); });
$("grid").addEventListener("click", e => { const c = e.target.closest("[data-rd]"); if (!c) return; sel = +c.dataset.rd; render(); $("dayCard").scrollIntoView({ behavior: "smooth", block: "start" }); });
$("list").addEventListener("click", e => { const c = e.target.closest("[data-rd]"); if (!c) return; navPush(); sel = +c.dataset.rd; S.view = "today"; save(); render(); scrollTo(0, 0); });
addEventListener("keydown", e => { if (/SELECT|INPUT/.test(e.target.tagName)) return; if (e.key === "ArrowLeft") move(-1); if (e.key === "ArrowRight") move(1); });
S.view = "home"; // the app always opens on Home
applyLang();
render();
if ("serviceWorker" in navigator) {
  const hadSW = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(r => r.update()).catch(() => {});
  // the app can stay open for days on a phone: look for a new version each time it comes back to the front
  document.addEventListener("visibilitychange", () => { if (!document.hidden) navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {}); });
  // when a new version takes over, reload once so the new screens show straight away
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (hadSW && Date.now() - (+sessionStorage.getItem("swr") || 0) > 60000) { sessionStorage.setItem("swr", Date.now()); location.reload(); } });
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) { const n = new Date(); if (rdOf(n.getFullYear(), n.getMonth(), n.getDate()) !== todayRd) location.reload(); } });
// Kiddush Levanah: open the text, or switch between waiting 3 and 7 days after the molad
document.addEventListener("click", e => {
  const b = e.target.closest("[data-kl],[data-kl7]"); if (!b) return;
  if (b.dataset.kl7) { S.kl7 = !S.kl7; save(); render(); return; }
  const nus = nusach(), path = nus === "a" ? ["Weekday", "Maariv", "Birkat HaLevana"] : ["Kiddush Levanah"];
  navPush(); S.view = "sid"; sidOpen = { nus, path, svc: "night", label: "Kiddush Levanah" }; save(); render(); scrollTo(0, 0);
});
