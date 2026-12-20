// Loads the app's own calendar and zmanim code into Node, so tools use exactly what the app uses.
const fs = require("fs"), vm = require("vm"), path = require("path");
const dummy = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => "" : dummy, apply: () => dummy, construct: () => dummy });
const ctx = vm.createContext({ console, Intl, Date, Math, JSON, document: dummy, window: dummy, localStorage: { getItem: () => null, setItem() {} }, navigator: {}, addEventListener() {}, setTimeout() {}, setInterval() {} });
const src = ["calendar.js", "zmanim.js"].map(f => fs.readFileSync(path.join(__dirname, "../js", f), "utf8")).join("\n");
vm.runInContext(src + "\n;globalThis.__api = { heb, events, zmanimKed, rdOf, dow, mName };", ctx);
module.exports = ctx.__api;
