// Dev-only: films a tale (src/scenes/_tale.js) by stepping the real page. No sound.
//   node tools/tale.js <id> <moves> [part] [every] [cols] [maxFrames]     contact sheet(s) -> tools/out/tale/<id>[_part].png  (every: one picture of so many frames, 60 a second)
//   moves: what is pressed, e.g. SGFG; the last goes on when they run out.  TALL=390 (default 390) is the height of the phone. SCALE=2
//   Reports the seconds, what was said, errors, and whether it came to its end.
'use strict';
const fs = require('fs'), path = require('path'); const { execSync } = require('child_process');
const { chromium } = require(path.join(execSync('npm root -g').toString().trim(), 'playwright'));
(async () => {
  const [id, moves = 'S', part = '', every = '20', cols = '10', max = '9000'] = process.argv.slice(2), H = +process.env.TALL || 390, S = +process.env.SCALE || 1, out = path.join(__dirname, 'out', 'tale'); fs.mkdirSync(out, { recursive: true });
  const page = process.env.PAGE || path.join(out, id + part + '_' + process.pid + '.html'); if (!process.env.PAGE) execSync('node ' + path.join(__dirname, 'build.js') + ' --demo --out ' + page);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 180 * S, height: H * S } }), errs = [];
  p.on('pageerror', e => errs.push(e.stack || String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript(() => { let q = [], ts = 1000; window.requestAnimationFrame = f => { q.push(f); return q.length; }; window.AudioContext = window.webkitAudioContext = undefined; window.stepFrame = () => { ts += 1000 / 60; const a = q; q = []; a.forEach(f => f(ts)); }; });
  await p.goto('file://' + page); if (!process.env.PAGE) fs.unlinkSync(page);
  const r = await p.evaluate(async ([id, moves, part, every, max]) => {
    const R = RIVAL, E = R.Engine; R.Tale.auto = moves.split(''); let last = moves.slice(-1), pics = [], said = [], n = 0, end = 0; E.go('tale_' + id, { part: part || null, back: 'title' }, 0);
    for (; n < max; n++) { if (!R.Tale.auto.length) R.Tale.auto.push(last); stepFrame(); if (n === 3 && E.sceneName !== 'tale_' + id) return { bad: E.sceneName }; const k = R.Scenes['tale_' + id].peek(); if (n > 3 && !k) { end = 1; break; } if (k && k.text && said[said.length - 1] !== k.text) said.push(k.text); if (n % every === 0) { pics.push(document.getElementById('game').toDataURL('image/jpeg', 0.85)); } if (n % 600 === 0) await new Promise(z => setTimeout(z)); }
    return { pics, said, n, end };
  }, [id, moves, part, +every, +max]);
  if (r.bad !== undefined) console.log('scene did not start, engine is at', r.bad);
  else {
    const per = +cols * 5; for (let k = 0; k * per < r.pics.length; k++) {
      const d = await p.evaluate(async ([l, cols, w, h, at, every]) => { const c = document.createElement('canvas'); c.width = cols * (w + 2); c.height = Math.ceil(l.length / cols) * (h + 2); const g = c.getContext('2d'); g.fillStyle = '#f0f'; g.fillRect(0, 0, c.width, c.height); for (let i = 0; i < l.length; i++) { const m = new Image(); m.src = l[i]; await m.decode(); g.drawImage(m, (i % cols) * (w + 2), Math.floor(i / cols) * (h + 2), w, h); } return c.toDataURL('image/jpeg', 0.85); }, [r.pics.slice(k * per, k * per + per), +cols, 180 * S, H * S, k, +every]);
      const f = path.join(out, id + (part ? '_' + part : '') + '_' + k + '.jpg'); fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); console.log(f);
    }
    console.log((r.n / 60).toFixed(1) + ' s', r.end ? 'came to its end' : 'DID NOT END'); console.log(r.said.map(x => '  ' + x).join('\n'));
  }
  console.log('errors', errs.length, errs.slice(0, 4).join('\n')); await b.close();
})();
