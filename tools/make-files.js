// Writes files.json: everything "Download for offline" saves (texts, schedules, fonts, the PDF reader).
// Run after adding data files: node tools/make-files.js  (a test checks it is up to date)
const fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
const walk = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + "/" + e.name) : [d + "/" + e.name]);
function list() {
  const fonts = [...new Set((fs.readFileSync(path.join(root, "styles.css"), "utf8").match(/fonts\/[\w-]+\.(?:ttf|woff2)/g) || []))];
  return [...fonts, ...["m", "sm", "sid", "x", "h", "pdfjs"].flatMap(walk).filter(f => !/LICENSE|README|\.md$/i.test(f))]
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
}
if (require.main === module) { const l = list(); fs.writeFileSync(path.join(root, "files.json"), JSON.stringify(l)); console.log(l.length + " files"); }
module.exports = { list };
