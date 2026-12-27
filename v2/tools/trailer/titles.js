// Draws the words of the trailer with the game's own brush letters: node titles.js night.html titles.json outdir
// titles.json: { name: { lines: [[text, height, colour]], y, x, align, back } }. Colours: bone, white, red, gold, violet. y is the top in the game's 320 rows; back: a stroke of soot behind each line.
// Writes name_0..2.png, 180 x 320 with a clear ground: three layings of the soot, the letters themselves stand still.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), [, , PAGE, IN, OUT] = process.argv;
const { chromium } = require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright'));
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 360, height: 640 } }); fs.mkdirSync(OUT, { recursive: true });
  await p.goto('file://' + path.resolve(PAGE)); await p.waitForTimeout(500);
  const all = await p.evaluate((T) => {
    const S = RIVAL.Soot, out = {}, beat = S.beat; let v = 0; S.beat = () => v;
    const ink = { bone: S.BONE, white: S.WHITE, red: S.HUES[1][5], gold: S.HUES[2][5], violet: S.HUES[3][5] };
    for (const n of Object.keys(T)) for (v = 0; v < 3; v++) {
      const t = T[n], cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = 180; cv.height = 320; let y = t.y;
      t.lines.forEach(([s, h0, c], i) => {
        const h = S.fit(s, h0, 168), w = S.wide(s, h), x = t.x || 90, al = t.align || 'center', l = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x;
        if (t.back) S.stroke(g, l - 12, y - h * 0.42, w + 22, h * 1.85, 0, 0, i * 3 + 1, true, true);
        S.big(g, s, x, y, h, ink[c || 'bone'], { align: al }); y += Math.round(h * 1.75);
      });
      out[n + '_' + v] = cv.toDataURL();
    }
    S.beat = beat; return out;
  }, JSON.parse(fs.readFileSync(IN, 'utf8')));
  for (const n of Object.keys(all)) fs.writeFileSync(path.join(OUT, n + '.png'), Buffer.from(all[n].split(',')[1], 'base64'));
  await b.close(); console.log(Object.keys(all).length, 'pictures');
})().catch((e) => { console.error(e); process.exit(1); });
