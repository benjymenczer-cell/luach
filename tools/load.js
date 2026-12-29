// Loads the app's own code (js/, all but app.js) into Node, so tools and tests use exactly what the app uses.
// The page itself (document, storage, network) is replaced by do-nothing stand-ins.
const fs = require("fs"), vm = require("vm"), path = require("path");
const FILES = ["calendar", "zmanim", "shnayim-mikra", "siddur", "learning", "more", "iyun", "minyanim", "home"];
const dummy = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => "" : dummy, apply: () => dummy, construct: () => dummy });
const store = { getItem: () => null, setItem() {}, removeItem() {} };
const ctx = vm.createContext({ console, Intl, Date, Math, JSON, document: dummy, window: dummy, location: dummy, history: dummy, localStorage: store, sessionStorage: store, navigator: {}, indexedDB: dummy, caches: dummy,
  addEventListener() {}, setTimeout() {}, setInterval() {}, requestAnimationFrame() {}, scrollTo() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), fetch: () => new Promise(() => {}), innerWidth: 400, innerHeight: 800, performance: { now: () => 0 } });
for (const f of FILES) vm.runInContext(fs.readFileSync(path.join(__dirname, "../js", f + ".js"), "utf8"), ctx, { filename: "js/" + f + ".js" });
// any top-level name of the app's code, e.g. app.heb, app.zmanimKed, app.amudYomi
module.exports = new Proxy({}, { get: (t, k) => typeof k === "string" ? vm.runInContext(`typeof ${k} === "undefined" ? undefined : ${k}`, ctx) : undefined });
