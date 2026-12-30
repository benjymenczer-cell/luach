// ---- Shnayim Mikra ----
const ALY = ["Rishon", "Sheni", "Shlishi", "Revi'i", "Chamishi", "Shishi", "Shevi'i"];
const ALYH = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שביעי"];
let smWeek = 0, smOpen = null, smCache = {};
// the text has ketiv [kri] pairs and (פ)/(ס) section marks: read the kri; the scroll shows the ketiv
const BRK = /\s*[({][פס][)}]\s*/g;
const kri = s => s.replace(BRK, " ").replace(/(^|\s)([\u05D0-\u05EA]+)\s*\[([^\]]+)\]/g, "$1$3").replace(/[\[\]]/g, "").trim();
const ketiv = s => s.replace(BRK, " ").replace(/\s*\[[^\]]+\]/g, "").trim();
const brk = s => (s.match(/[({]([פס])[)}]\s*$/) || [])[1] || "";
const stam = s => ketiv(s).replace(/\{[פס]\}/g, " ").replace(/[\u0591-\u05C7]/g, m => m === "\u05BE" ? " " : "").replace(/[׃|]/g, "").replace(/\s+/g, " ").trim();
const tamim = s => S.taamim === false ? s.replace(/[\u0591-\u05AF\u05BD]/g, "") : s;
// The Shabbos of the parsha to learn: the first Shabbos from today (offset by weeks) that has a weekly parsha.
function smShabbos(off) {
  let rd = todayRd + ((6 - dow(todayRd)) % 7);
  let found = 0;
  const step = off >= 0 ? 7 : -7;
  for (let i = 0; i < 80; i++) { if (parsha(rd)) { if (found === Math.abs(off)) return rd; found++; } rd += step; }
  return rd;
}
const smParts = name => name.split("–").map(p => PAR.indexOf(p)).filter(i => i >= 0);
const smKey = rd => "sm:" + heb(rd).y + ":" + parsha(rd);
const smGet = rd => { try { return JSON.parse(localStorage.getItem(smKey(rd)) || "{}"); } catch (e) { return {}; } };
const smSet = (rd, v) => { try { localStorage.setItem(smKey(rd), JSON.stringify(v)); } catch (e) {} };
const rCache = {};
async function smRashi(i) { if (!rCache[i]) rCache[i] = fetch("sm/r" + i + ".json").then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }); return rCache[i]; }
async function smLoad(i) { if (!smCache[i]) smCache[i] = fetch("sm/" + i + ".json").then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }); return smCache[i]; }
function smCount(rd) { const d = smGet(rd), parts = smParts(parsha(rd)); let done = 0; parts.forEach(p => ALY.forEach((_, a) => { if (d[p + ":" + a]) done++; })); return [done, parts.length * 7]; }

async function drawSM() { document.documentElement.classList.toggle("reading", !!smOpen);
  const rd = smShabbos(smWeek), name = parsha(rd), parts = smParts(name), g = gDate(rd), d = smGet(rd);
  setTitle();
  if (smOpen) return drawReader(rd, smOpen.p, smOpen.a);
  $("smRead").hidden = true; $("smList").hidden = false;
  let data;
  try { data = await Promise.all(parts.map(smLoad)); } catch (e) { $("smList").innerHTML = '<div class="card">Could not load the text. Open the app once with a connection; after that it works offline.</div>'; return; }
  const [done, tot] = smCount(rd);
  const pn = parsha(smShabbos(smWeek - 1)), nn = parsha(smShabbos(smWeek + 1));
  const nav = `<div class="smnav"><button class="chip" data-smw="-1" aria-label="Previous week's parsha">‹ ${esc(evName(pn))}</button>${smWeek ? `<button class="chip now" data-smw="0">${T("This week", "השבוע")}</button>` : `<span class="gd">${T("This week", "השבוע")}</span>`}<button class="chip" data-smw="1" aria-label="Next week's parsha">${esc(evName(nn))} ›</button></div>`;
  $("smList").innerHTML = nav + `<div class="card">
    <div class="smh">${S.lang === "he" ? `<div><p class="hd he">${data.map(x => esc(x.he)).join("–")}</p><p class="gd">${"שבת " + hebStr(heb(rd)).replace(/ תש.*$/, "")}</p></div>` : `<div><b style="font-size:20px">${esc(name)}</b><p class="gd">For Shabbos ${g.d} ${GM[g.m]}</p></div><p class="hd he">${data.map(x => esc(x.he)).join("–")}</p>`}</div>
    <div class="prog"><i style="width:${Math.round(done / tot * 100)}%"></i></div>
    <p class="gd">${done === tot ? T("Shnayim mikra ve'echad targum complete", "שנים מקרא ואחד תרגום – נשלם") : T(done + " of " + tot + " aliyos done", `${done} מתוך ${tot} עליות`)}</p>
    ${data.map((x, k) => `${parts.length > 1 ? `<div class="sec">${esc(S.lang === "he" ? data[k].he : name.split("–")[k])}</div>` : ""}<div>${x.aliyot.map((al, a) => {
      const on = !!d[parts[k] + ":" + a];
      return `<div class="al"><button class="tick ${on ? "on" : ""}" data-p="${parts[k]}" data-a="${a}" aria-label="${ALY[a]} ${on ? "done" : "not done"}" aria-pressed="${on}">✓</button>
        <div>${S.lang === "he" ? `<b class="he">${ALYH[a]}</b><small>${gemNums(al.ref.replace(x.book + " ", "")).replace(/-/g, "–")} · ${al.v.length} פסוקים</small>` : `<b>${ALY[a]}</b><small>${esc(al.ref.replace(x.book + " ", ""))} · ${al.v.length} pesukim</small>`}</div>
        <button class="rd" data-p="${parts[k]}" data-a="${a}" data-k="${k}">${T("Read", "קרא")}</button></div>`; }).join("")}</div>`).join("")}
    <div class="tl" style="margin-top:10px"><button class="tb" data-hft="${smShabbos(smWeek)}"><b>${T("Haftarah", "הפטרה")}</b><span class="hftLbl" data-rd="${smShabbos(smWeek)}">${T("with Rashi and Metzudas David", "עם רש״י ומצודת דוד")}</span></button></div>
    ${done ? '<button class="chip" id="smReset" style="margin-top:14px">${T("Clear ticks", "נקה סימונים")}</button>' : ""}
  </div><p class="cred"${S.lang === "he" ? " hidden" : ""}>Text: Tanach with Ta'amei Hamikra (tanach.us, public domain); Targum Onkelos (Torat Emet, CC BY-NC); Rashi (Rosenbaum &amp; Silbermann, London 1929–34, public domain), via Sefaria.</p>`;
  fillLearn(); hftLabels();
}
async function hftLabels() { try { const I = await hftLoad(); document.querySelectorAll(".hftLbl").forEach(e => { let r = +e.dataset.rd, x = null; for (; r < +e.dataset.rd + 7 && !(x = hftOn(r, I)); r++); if (x) e.textContent = S.lang === "he" ? (r !== +e.dataset.rd || dow(r) !== 6 ? evName(x.n) + " · " : "") + hftRefHe(x.h) : (r !== +e.dataset.rd || dow(r) !== 6 ? x.n + " · " : "") + x.h + (x.r ? " · " + x.r : ""); }); } catch (e) {} }
// a haftarah reference in Hebrew: "Isaiah 27:6-28:13" -> "ישעיה כ״ז:ו–כ״ח:י״ג"
const NAVI_HE = { "I Samuel": "שמואל א", "II Samuel": "שמואל ב", "I Kings": "מלכים א", "II Kings": "מלכים ב", Joshua: "יהושע", Judges: "שופטים", Isaiah: "ישעיה", Jeremiah: "ירמיה", Ezekiel: "יחזקאל", Hosea: "הושע", Joel: "יואל", Amos: "עמוס", Obadiah: "עובדיה", Jonah: "יונה", Micah: "מיכה", Nahum: "נחום", Habakkuk: "חבקוק", Zephaniah: "צפניה", Haggai: "חגי", Zechariah: "זכריה", Malachi: "מלאכי" };
const hftRefHe = h => { let t = h; for (const k of Object.keys(NAVI_HE).sort((a, b) => b.length - a.length)) t = t.split(k).join(NAVI_HE[k]); return t.replace(/\d+/g, n => gem(+n)).replace(/-/g, "–"); };
// open the Haftarah of a Shabbos or Yom Tov (rd) in the reader
async function hftOpen(rd) {
  const I = await hftLoad(); let r = rd; while (!I[isoOf(r)] && r < rd + 7) r++;
  if (!I[isoOf(r)]) return alertBox("No haftarah found for this week.");
  navPush(); S.view = "sid"; sidOpen = { hft: { iso: isoOf(r), nus: S.nusach === "s" ? "s" : "a" }, label: "Haftarah" }; save(); render(); scrollTo(0, 0);
}
document.addEventListener("click", e => { const t = e.target.closest("[data-hft]"); if (t) { e.preventDefault(); hftOpen(+t.dataset.hft); } });

async function drawReader(rd, p, a) {
  $("smList").hidden = true; $("smRead").hidden = false;
  let x, rashi = null; try { x = await smLoad(p); if (S.rashi) rashi = await smRashi(p); } catch (e) { $("smRead").innerHTML = '<div class="card">Could not load the text. Open it once with a connection; after that it works offline.</div>'; return; }
  const al = x.aliyot[a], d = smGet(rd), on = !!d[p + ":" + a];
  $("smRead").innerHTML = `<div class="rtools"><button class="chip" id="smBack">‹ ${esc(NAV.length ? backLabel() : T("All aliyos", "כל העליות"))}</button>
      <div class="tg2"${S.tikkun ? " hidden" : ""}><label><input type="checkbox" id="smTwice" ${S.twice === false ? "" : "checked"}> ${T("Mikra twice", "מקרא פעמיים")}</label><label><input type="checkbox" id="smRashi" ${S.rashi ? "checked" : ""}> ${T("Rashi", "רש״י")}</label><label><input type="checkbox" id="smTa" ${S.taamim === false ? "" : "checked"}> ${T("Taamim", "טעמים")}</label></div></div>
    <div class="seg2 tkm" role="group" aria-label="View"><button data-tk="" class="${S.tikkun ? "" : "on"}">${T("Shnayim Mikra", "שנים מקרא")}</button><button data-tk="both" class="${S.tikkun === "both" || S.tikkun === true ? "on" : ""}">${T("Tikkun", "תיקון")}</button><button data-tk="trop" class="${S.tikkun === "trop" ? "on" : ""}">${T("With trop", "עם טעמים")}</button><button data-tk="stam" class="${S.tikkun === "stam" ? "on" : ""}">${T("Without trop", "בלי טעמים")}</button></div>
    <p class="hd he" style="text-align:right">${esc(x.he)} · ${ALYH[a]}</p><p class="gd"${S.lang === "he" ? ' style="text-align:right"' : ""}>${S.lang === "he" ? gemNums(al.ref.replace(/^\S+ /, "")).replace(/-/g, "–") : ALY[a] + " · " + esc(al.ref)}</p>
    ${S.tikkun ? `<div class="tik${S.nusach === "s" ? " sf" : ""} tk-${S.tikkun === true ? "both" : S.tikkun}">${al.v.map(([c, v, t]) => `<div class="c1"><span class="vn">${gem(v).replace(/[׳״]/g, "")}</span>${esc(kri(t))}</div><div class="c2">${S.tikkun === "stam" ? `<span class="vn">${gem(v).replace(/[׳״]/g, "")}</span>` : ""}${esc(stam(t))}</div>`).join("")}</div>` : `<div class="flow">${al.v.map(([c, v, t, o], i) => { const m = esc(tamim(kri(t))), rs = rashi && rashi[a] && rashi[a][i] || [], b = brk(t), ch = i === 0 || al.v[i - 1][0] !== c;
      return `${ch ? `<div class="pch">פרק ${gem(c)}</div>` : ""}<div class="pv${b === "פ" ? " pp" : b === "ס" ? " ps" : ""}"><p class="r1"><span class="vn">${gem(v).replace(/[׳״]/g, "")}</span>${m}</p>${S.twice === false ? "" : `<p class="r2">${m}</p>`}${o ? `<p class="tg">${esc(o).replace(/\(([^)]*)\)/g, '<small class="tv">($1)</small>')}</p>` : ""}${rs.length ? `<div class="rs">${rs.map(([dh, tx]) => `<b>${esc(dh)}</b> ${esc(tx)}`).join(" ")}</div>` : ""}</div>`; }).join("")}</div>`}
    <button class="done" id="smDone" data-p="${p}" data-a="${a}">${on ? "Done ✓ · next aliyah" : "Mark " + ALY[a] + " done"}</button>`;
}

$("vSM").addEventListener("click", e => {
  const rd = smShabbos(smWeek), t = e.target.closest("button,input");
  if (!t) return;
  if (t.dataset.smw != null) { smWeek = t.dataset.smw === "0" ? 0 : smWeek + +t.dataset.smw; smOpen = null; render(); scrollTo(0, smWeek ? 0 : document.querySelector(".smnav")?.getBoundingClientRect().top + scrollY - 80 || 0); return; }
  if (t.classList.contains("tick")) { const d = smGet(rd), k = t.dataset.p + ":" + t.dataset.a; d[k] = !d[k]; smSet(rd, d); drawSM(); }
  else if (t.classList.contains("rd")) { navPush(); smOpen = { p: +t.dataset.p, a: +t.dataset.a }; drawSM(); scrollTo(0, 0); }
  else if (t.id === "smBack") { if (NAV.length) return navBack(); smOpen = null; drawSM(); scrollTo(0, 0); }
  else if (t.id === "smReset") { smSet(rd, {}); drawSM(); }
  else if (t.id === "smDone") {
    const p = +t.dataset.p, a = +t.dataset.a, d = smGet(rd); d[p + ":" + a] = true; smSet(rd, d);
    const parts = smParts(parsha(rd)), pi = parts.indexOf(p);
    smOpen = a < 6 ? { p, a: a + 1 } : pi < parts.length - 1 ? { p: parts[pi + 1], a: 0 } : null;
    drawSM(); scrollTo(0, 0);
  }
});
$("vSM").addEventListener("click", e => { const b = e.target.closest("[data-tk]"); if (!b) return; S.tikkun = b.dataset.tk || false; save(); drawSM(); });
$("vSM").addEventListener("change", e => { const k = { smTa: "taamim", smTwice: "twice", smRashi: "rashi", smTik: "tikkun" }[e.target.id]; if (k) { S[k] = e.target.checked; save(); drawSM(); } });
