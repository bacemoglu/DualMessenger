// Writes tools/inter-display-700-em.json: the advance width, in em, of each Latin, Vietnamese, Romanian and Cyrillic character in the
// headline font (Inter Display Bold, the site's own font files), without letter spacing. build.py uses it to size the
// home page headline on phones so that each of its two lines fits the column.
// Run against a local build (python3 -m http.server --directory dist 8790):
//   node tools/glyph_widths.js http://127.0.0.1:8790/
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
(async () => {
  const base = process.argv[2] || 'http://127.0.0.1:8790/';
  let chars = '';
  for (let c = 0x20; c < 0x7f; c++) chars += String.fromCharCode(c);
  for (let c = 0xa0; c < 0x180; c++) chars += String.fromCharCode(c);
  for (let c = 0x400; c < 0x460; c++) chars += String.fromCharCode(c);
  chars += 'ƠơƯưȘșȚț';
  for (let c = 0x1ea0; c < 0x1efa; c++) chars += String.fromCharCode(c);
  chars += '‘’“”–—…‹›«»„';
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const p = await b.newPage();
  await p.goto(base + 'ru/', { waitUntil: 'networkidle' });   // a page that loads both the Latin and the Cyrillic files
  const widths = await p.evaluate(async (chars) => {
    const h = document.querySelector('.hero h1');
    const family = getComputedStyle(h).fontFamily;
    const probe = document.createElement('span');
    probe.style.cssText = `position:absolute;visibility:hidden;white-space:pre;font-weight:700;font-size:1000px;letter-spacing:0;font-family:${family}`;
    document.body.appendChild(probe);
    probe.textContent = chars; await document.fonts.ready;
    await Promise.all([document.fonts.load(`700 1000px ${family}`, 'Aa'), document.fonts.load(`700 1000px ${family}`, 'Жж'), document.fonts.load(`700 1000px ${family}`, 'ơưșạ')]);
    const out = {};
    for (const ch of chars) { probe.textContent = ch; out[ch] = +(probe.getBoundingClientRect().width / 1000).toFixed(4); }
    probe.remove();
    return out;
  }, chars);
  const file = path.join(__dirname, 'inter-display-700-em.json');
  fs.writeFileSync(file, JSON.stringify(widths, null, 0) + '\n');
  console.log('wrote', file, Object.keys(widths).length, 'characters');
  await b.close();
})();
