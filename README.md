# Luach

Hebrew and English calendar with zmanim and daily shkia, for Golders Green and other locations (diaspora calendar). Installable on iPhone: open the site in Safari, Share, Add to Home Screen.

## Files

- `index.html`: the page's markup
- `styles.css`: all the styles
- `js/`: the code, loaded in this order (later files use names from earlier ones):
  - `calendar.js`: Hebrew calendar, holidays, parsha
  - `zmanim.js`: sun times, the Kedassia luach, locations, settings, the Zmanim screen
  - `shnayim-mikra.js`: Shnayim Mikra
  - `siddur.js`: Siddur and Tehillim
  - `learning.js`: molad, Kiddush Levanah, tekufah, daily learning cycles
  - `more.js`: the More tab, Shabbos sheet, compass, offline download, backup
  - `iyun.js`: Iyun HaAmud reader (uses `pdfjs/`)
  - `minyanim.js`: Golders Green minyan list
  - `app.js`: screens, navigation, settings controls and start-up
- `sw.js`: offline cache. The app opens straight from the phone's copy. **Bump `VERSION` whenever you change index.html, styles.css or anything in js/**: the phone then fetches the whole new set in the background and switches to it in one go. Add any new code file to `APP`.
- `tools/make-ics.js`: makes `luach.ics` (Shabbos, Yom Tov and fast times) from the app's own code: `node tools/make-ics.js`. `tools/load.js` loads `js/calendar.js` and `js/zmanim.js` into Node for it.
- `sid/`, `fonts/`, `pdfjs/`, `x/`, `sm/`, `m/`: siddur texts, fonts, the PDF reader and other data the code loads.

## Tests

`npm test` (or `node --test tests/*.test.js`, Node 22, nothing to install) checks the app's own code against sources outside it:
- `tests/dates.test.js`: Yom Tov, fasts, Rosh Chodesh and parsha against Hebcal (diaspora); Daf Yomi against Hebcal; Amud HaYomi against Dirshu's luach.
- `tests/zmanim.test.js`: the Kedassia zmanim against the printed Kedassia luach, typed from photographed pages: weekly pages (`tests/fixtures/kedassia.json`) and the year table of Shabbos and Yom Tov times for 5787 (`kedassia-shabbos.json`): every time within a minute, no zman matching less often than now, and the zmanim in order every day to 2030.
- `tests/minyanim.test.js`: the minyan list reader on a saved copy of one week's sheet (`tests/fixtures/minyan-sample.json`): times and shuls checked by hand against the printed sheet, and the whole week must read the same as before (`minyan-expected.json`; update it when a change is meant).

GitHub runs them on every change (Actions tab). If one fails, the change is still published, so look there after pushing.

These files are the only copy of the app's code: edit them here.
