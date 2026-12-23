// SHOW ME MY RIVAL - renders the four places of the seventh fight to tools/out/arena7/*.png (needs Playwright).
// Usage: node tools/render_arena7.js [act ...] [--sheets] [--bench]
//   default: per act, one 3x sheet per k (cam.x -120 / 0 / 120), one of moments (t, flash, souls), and hero stills.
'use strict';
const fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }
const root = path.resolve(__dirname, '..'), out = path.join(__dirname, 'out', 'arena7');
const args = process.argv.slice(2), bench = args.includes('--bench');
const acts = args.filter(a => /^[1-4]$/.test(a)).map(Number); if (!acts.length) acts.push(1, 2, 3, 4);
const FILES = ['art/palette.js', 'art/pix.js', 'art/font.js', 'art/sprites.js', 'art/icons.js', 'art/backgrounds.js', 'art/arena7.js'];

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await pw.chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', e => { console.error('page error:', e.message, e.stack); process.exitCode = 1; });
  await page.setContent('<body></body>');
  for (const f of FILES) await page.addScriptTag({ path: path.join(root, 'src', f) });
  await page.evaluate(() => {
    const R = globalThis.RIVAL, W = 180, H = 214, FY = 176;
    window.shot = function (list, cols, scale) {
      const n = list.length, big = document.createElement('canvas'), rowsN = Math.ceil(n / cols), gap = 2;
      big.width = cols * (W + gap) * scale; big.height = rowsN * (H + gap) * scale;
      const G = big.getContext('2d'); G.imageSmoothingEnabled = false; G.fillStyle = '#f0f'; G.fillRect(0, 0, big.width, big.height);
      list.forEach((s, i) => {
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const g = c.getContext('2d'), cam = { x: s.x || 0, y: s.y || 0, z: 1 }, o = { floorY: FY, k: s.k || 0, flash: s.flash || 0, souls: s.souls === undefined ? 60 : s.souls, w: W, top: 0, bottom: H };
        const t = s.t === undefined ? 3.3 : s.t;
        if (s.rip) { R.Art.arena7(g, s.act, t - 0.7, cam, o); R.Art.arena7ripple(48, 0, 1); R.Art.arena7(g, s.act, t - 0.2, cam, o); R.Art.arena7ripple(132, 0, 0.6); }
        R.Art.arena7(g, s.act, t, cam, o);
        const riv = s.act === 1 ? 'rival' : 'rival2', px = s.px || 45, rx = s.rx || 135;
        if (!s.empty) { R.Art.fighter(g, 'player', s.pa || 'idle', s.pf || 0, px, FY - cam.y, null); R.Art.fighter(g, riv, s.ra || 'idle', s.rf || 0, rx, FY - cam.y - (riv === 'rival2' ? 3 : 0), { flip: true }); }
        R.Art.arena7fg(g, s.act, t, cam, o);
        G.drawImage(c, (i % cols) * (W + gap) * scale, Math.floor(i / cols) * (H + gap) * scale, W * scale, H * scale);
      });
      return big.toDataURL('image/png');
    };
    window.bench = function (act) {
      const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), cam = { x: 0, y: 0 }, o = { floorY: FY, k: 1, flash: 0.8, souls: 60, w: W, top: 0, bottom: H };
      let t0 = performance.now(); R.Art.arena7prep(act); const prep = performance.now() - t0;
      const f = n => { for (let i = 0; i < n; i++) { cam.x = Math.sin(i / 60) * 150; if (i % 20 === 0) R.Art.arena7ripple(90, 0, 1); R.Art.arena7(g, act, i / 60, cam, o); R.Art.arena7fg(g, act, i / 60, cam, o); } g.getImageData(0, 0, 1, 1); };
      f(60); t0 = performance.now(); f(400); return { act, prepMs: +prep.toFixed(1), frameMs: +((performance.now() - t0) / 400).toFixed(3) };
    };
  });
  const save = async (name, list, cols, scale) => {
    const d = await page.evaluate(([l, c, s]) => window.shot(l, c, s), [list, cols, scale || 3]);
    fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(d.split(',')[1], 'base64')); console.log(path.relative(root, path.join(out, name + '.png')));
  };
  if (bench) { for (const a of acts) console.log(JSON.stringify(await page.evaluate(x => window.bench(x), a))); await browser.close(); return; }
  for (const act of acts) {
    for (const k of [0, 0.5, 1]) await save('act' + act + '_k' + k * 10, [-120, 0, 120].map(x => ({ act, x, k, t: 3.3 + k * 2 })), 3);
    const m = { act };
    const moments = act === 1 ? [{ t: 1, k: 0.2 }, { t: 7, k: 0.8, x: 40 }, { t: 9, k: 1, x: -40, y: -20 }]
      : act === 2 ? [{ flash: 0.3 }, { flash: 1, t: 2 }, { flash: 0.8, t: 5, x: -60 }]
        : act === 3 ? [{ t: 12, k: 0.2 }, { t: 21, k: 0.7, x: 60 }, { t: 33, k: 0.4, x: -60 }]
          : [{ souls: 1, rip: 1 }, { souls: 12, k: 0.35, rip: 1 }, { souls: 60, k: 0.8, x: 30, px: 78, rx: 104, pa: 'strike', pf: 3, ra: 'guard', rf: 2, rip: 1 }];
    await save('act' + act + '_moments', moments.map(q => Object.assign({}, m, q)), 3);
    await save('act' + act + '_hero', [{ act, k: act === 3 ? 0.35 : 0, rip: act === 4 ? 1 : 0 }], 1, 4);
  }
  await save('all', [1, 2, 3, 4].map(act => ({ act, k: act === 3 ? 0.35 : 0, flash: 0 })), 4, 2);
  await browser.close();
})();
