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
- `sw.js`: offline cache. Bump `VERSION` when files change, and add any new code file to `APP`.
