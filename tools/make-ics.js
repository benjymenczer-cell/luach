// Makes luach.ics (Shabbos, Yom Tov and fast times for London, Kedassia) from the app's own code: node tools/make-ics.js
const c = require("./load.js"), fs = require("fs");
const LAT = 51.57, LON = -0.073;
const isYK = rd => { const h = c.heb(rd); return h.m === 7 && h.d === 10; };
const YT = { 7: [1, 2, 10, 15, 16, 22, 23], 1: [15, 16, 21, 22], 3: [6, 7] };
const isYT = rd => { const h = c.heb(rd); return (YT[h.m] || []).includes(h.d); };
const holy = rd => c.dow(rd) === 6 || isYT(rd);
const z = rd => c.zmanimKed(rd);
const fl = ms => Math.floor(ms / 6e4) * 6e4, ce = ms => Math.ceil(ms / 6e4) * 6e4;
const stamp = ms => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
const day = rd => new Date((rd - 719163) * 864e5).toISOString().slice(0, 10).replace(/-/g, "");
const hhmm = ms => new Date(ms).toLocaleTimeString("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit" });
const esc = s => s.replace(/[,;\\]/g, m => "\\" + m);
const out = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Luach//Kedassia London//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Luach – Shabbos & Yom Tov (London)", "X-WR-TIMEZONE:Europe/London", "REFRESH-INTERVAL;VALUE=DURATION:P7D", "X-PUBLISHED-TTL:P7D"];
let n = 0;
const ev = (uid, start, end, title, desc, alarm, allDay) => {
  out.push("BEGIN:VEVENT", "UID:" + uid + "@luach", "DTSTAMP:20261220T000000Z");
  if (allDay) out.push("DTSTART;VALUE=DATE:" + start, "DTEND;VALUE=DATE:" + end); else out.push("DTSTART:" + stamp(start), "DTEND:" + stamp(end));
  out.push("SUMMARY:" + esc(title)); if (desc) out.push("DESCRIPTION:" + esc(desc)); out.push("TRANSP:TRANSPARENT");
  if (alarm) out.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + esc(title), "TRIGGER:-PT" + alarm + "M", "END:VALARM");
  out.push("END:VEVENT"); n++;
};
const a = c.rdOf(2026, 11, 1), b = c.rdOf(2029, 11, 31);
for (let rd = a; rd <= b; rd++) {
  const Z = z(rd), e = c.events(rd), names = e.ev.filter(x => !x.startsWith("Omer"));
  if (names.length) ev("d" + rd, day(rd), day(rd + 1), names.join(" · "), e.h.d + " " + c.mName(e.h.m, e.h.y) + " " + e.h.y, 0, true);
  const tom = holy(rd + 1), now = holy(rd);
  if (tom && !now) { const t = fl(Z.shkia - 15 * 6e4); ev("k" + rd, t, t + 15 * 6e4, (c.dow(rd + 1) === 6 && !isYT(rd + 1) ? "Kabbolas Shabbos " : "Candle lighting ") + hhmm(t), "Shkia " + hhmm(fl(Z.shkia)), 60); }
  if (tom && now && c.dow(rd) !== 5) { const t = ce(Z.motzei); ev("k" + rd, t, t + 15 * 6e4, "Candle lighting after " + hhmm(t), "", 0); }
  if (now && !tom) { const t = ce(Z.motzei); ev("m" + rd, t, t + 10 * 6e4, (c.dow(rd) === 6 ? "Motzei Shabbos " : "Yom Tov ends ") + hhmm(t), "Rabbeinu Tam " + hhmm(Math.round(Z.motzeiRT / 6e4) * 6e4), 0); }
  if (e.kind === "fast" && !e.ev.some(x => x.startsWith("Tishah"))) { const s0 = ce(Z.alos), s1 = ce(Z.fast7); ev("f" + rd, s0, s1, "Fast " + hhmm(s0) + "–" + hhmm(s1), "", 0); }
}
// Haftarah reminder: 09:00 the day before each Shabbos / first day of Yom Tov, with a link that opens it in the app
const HF = JSON.parse(fs.readFileSync(require("path").join(__dirname, "../x/haftara.json"), "utf8"));
for (let rd = a; rd <= b; rd++) {
  const iso = day(rd).replace(/(\d{4})(\d\d)(\d\d)/, "$1-$2-$3"), x = HF[iso]; if (!x || holy(rd - 1)) continue;
  const t = Date.parse(new Date((rd - 1 - 719163) * 864e5).toISOString().slice(0, 10) + "T09:00:00" + (new Date((rd - 1 - 719163) * 864e5 + 12 * 36e5).toLocaleString("en-GB", { timeZone: "Europe/London", timeZoneName: "short" }).includes("BST") ? "+01:00" : "Z"));
  out.push("BEGIN:VEVENT", "UID:h" + rd + "@luach", "DTSTAMP:20261228T000000Z", "DTSTART:" + stamp(t), "DTEND:" + stamp(t + 10 * 6e4), "SUMMARY:" + esc("Haftarah · " + x.n + ": " + x.h),
    "DESCRIPTION:" + esc((x.r ? x.r + ". " : "") + "Open in the luach: https://benjymenczer-cell.github.io/luach/#hft"), "URL:https://benjymenczer-cell.github.io/luach/#hft", "TRANSP:TRANSPARENT",
    "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + esc("Haftarah: " + x.h), "TRIGGER:PT0M", "END:VALARM", "END:VEVENT"); n++;
}
out.push("END:VCALENDAR");
fs.writeFileSync(require("path").join(__dirname, "../luach.ics"), out.join("\r\n") + "\r\n");
console.log(n, "events");
