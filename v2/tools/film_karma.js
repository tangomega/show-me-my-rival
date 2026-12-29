// SHOW ME MY RIVAL 2.0 - pictures of karma (v2/src/karma/karma.js) without the fight scene: the mask after different endings,
// and the three endings as they are drawn over an empty stage.   node v2/tools/film_karma.js [--out dir]
'use strict';
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const i = process.argv.indexOf('--out'), OUT = i < 0 ? '/tmp/karma' : process.argv[i + 1], root = path.join(__dirname, '..', '..');
const code = ['src/art/palette.js', 'src/art/pix.js', 'src/art/font.js', 'v2/src/core/config.js', 'v2/src/core/bus.js', 'v2/src/karma/karma.js'].map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch(), pg = await b.newPage(), errs = []; pg.on('pageerror', e => errs.push(String(e)));
  await pg.setContent('<canvas id=c></canvas><script>' + code.replace(/<\/script/gi, '<\\/script') + '</script>');
  const o = await pg.evaluate(() => {
    const R = RIVAL, K = R.Karma, big = (c, s) => { const q = document.createElement('canvas'); q.width = c.width * s; q.height = c.height * s; const g = q.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, q.width, q.height); return q.toDataURL('image/png'); };
    const L = ['', 'S', 'SS', 'SSSSSS', 'G', 'GGG', 'GGGGGG', 'F', 'FFF', 'FFFFFF', 'SGF', 'SSGFFS', 'GFGSFG', 'FSSGSF'], c = document.createElement('canvas'); c.width = 7 * 50; c.height = 2 * 70; let g = c.getContext('2d');
    g.fillStyle = R.Pal.hex[2]; g.fillRect(0, 0, c.width, c.height);
    L.forEach((e, i) => { const x = (i % 7) * 50 + 5, y = Math.floor(i / 7) * 70 + 4; K.drawMask(g, x, y, e.split(''), 1, 1); R.Font.draw(g, e || 'NONE', x + 20, y + 56, 8, { align: 'center' }); K.drawMaskSign(g, x - 14, y + 1, e.split('')); K.drawMaskMarks(g, x + 42, y + 50, e.split('')); });
    const out = { marks: big(c, 4) }, H = 360, s = document.createElement('canvas'); s.width = 8 * 182; s.height = 3 * (H + 2); const sg = s.getContext('2d');
    ['S', 'G', 'F'].forEach((blow, row) => {
      let t = 0, n = 0, col = 0; const sc = { F: { p: { hp: 30 }, r: { hp: 0 } }, hud: true, held: false, clock: () => t, rect: { x: 0, y: 16, w: 180, h: H - 121 }, stage: { pose() {} } };
      const f = document.createElement('canvas'); f.width = 180; f.height = H; g = f.getContext('2d'); const gen = K.ending(sc, { blow, room: 'kiln', endings: ['S', 'G', 'F', 'F'] }); let r = gen.next();
      while (!r.done && n++ < 1200) { t += 1 / 60; sc.held = blow === 'G' && t > 1.6 && !(t > 2.4 && t < 3); if (typeof r.value === 'function') { if (r.value()) r = gen.next(); } else r = gen.next();
        if (n % 36 === 0 && col < 8) { g.fillStyle = R.Pal.hex[3]; g.fillRect(0, 0, 180, H); g.fillStyle = R.Pal.hex[2]; g.fillRect(0, 0, 180, 16); g.fillRect(0, H - 104, 180, 104); R.Font.draw(g, 'HP ' + sc.F.p.hp, 4, H - 100, 10, {}); K.draw(g, sc); sg.drawImage(f, col++ * 182, row * (H + 2)); } }
    });
    out.endings = s.toDataURL('image/png'); return out;
  });
  for (const k in o) fs.writeFileSync(path.join(OUT, k + '.png'), Buffer.from(o[k].split(',')[1], 'base64'));
  console.log('marks.png endings.png', errs.join(' | ')); await b.close(); process.exitCode = errs.length ? 1 : 0;
})();
