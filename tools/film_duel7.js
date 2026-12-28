// Dev-only: a contact sheet of one moment of the champion's duel, from the built index.html, whole phone screen, by stepping its clock.
//   node tools/film_duel7.js <at> [every n-th frame, 60 a second = 12] [scale 1] [seconds 40] [presses, e.g. G or SGSSF]     OUT=<jpg>  FROM=<seconds>  ONE=1 stops at the first question after the presses
//   at: enter duel fall_r fall_p kill_S kill_G kill_F kill_cut last end_S end_G end_F alone (scene7_duel.js). CUT=1 with fall_p: he cuts
'use strict';
const fs = require('fs'), path = require('path'); let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }
const [at = 'enter', every = 12, S = 1, sec = 40, press = ''] = process.argv.slice(2), out = process.env.OUT || path.join(__dirname, 'out', 'duel7_' + at + '.jpg');
(async () => {
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 180 * S, height: 390 * S } });
  p.on('pageerror', e => console.log('PAGE', e.stack || e.message)); p.on('console', m => { if (/error|warn/.test(m.type())) console.log(m.type(), m.text()); });
  await p.addInitScript(() => { let raf = null, now = 1000; window.requestAnimationFrame = f => { raf = f; return 1; }; performance.now = () => now; window.tick = ms => { now += ms; const f = raf; raf = null; RIVAL.Engine.paused = false; if (f) f(now); }; Object.defineProperty(document, 'visibilityState', { get: () => 'visible' }); });
  await p.goto('file://' + path.resolve(__dirname, '..', process.env.PAGE_FILE || 'index.html')); await p.evaluate(() => { for (let i = 0; i < 20; i++) tick(16.7); });
  const r = await p.evaluate(([at, every, S, sec, press, from, cut, one]) => {
    const fr = [], D = RIVAL.Duel7Scene, E = RIVAL.Engine; D.go(at, { cut }); let q = press.split(''), n = 0, end = 0, log = [], last = '';
    for (let f = 0; f < sec * 60 && end < 60; f++) {
      tick(1000 / 60); const k = D.peek(); if (!k) continue; const now = (k.cine || k.phase) + (k.over ? ' OVER' : ''); if (now !== last) log.push((f / 60).toFixed(1) + ' ' + (last = now)); if (k.over) end++;
      if (k.input) { if (one && !q.length) end++; else if (++n > 20) { const m = q.length ? q.shift() : Object.keys(k.ask)[Math.floor(f / 7) % Object.keys(k.ask).length]; E.scenes ? 0 : 0; window.dispatchEvent(new KeyboardEvent('keydown', { key: { S: '1', G: '2', F: '3' }[m] })); n = 0; } }
      if (f % every === 0 && f >= from * 60) { const c = document.getElementById('game') || document.querySelector('canvas'), o = document.createElement('canvas'); o.width = 180 * S; o.height = Math.round(180 * S * c.height / c.width); const g = o.getContext('2d'); g.imageSmoothingEnabled = c.width > 180 * S; g.drawImage(c, 0, 0, o.width, o.height); fr.push([o, (f / 60).toFixed(1)]); }
    }
    const w = fr[0][0].width, h = fr[0][0].height, cols = Math.floor(1900 / (w + 3)), o = document.createElement('canvas'), g = o.getContext('2d'); o.width = cols * (w + 3); o.height = Math.ceil(fr.length / cols) * (h + 3); g.font = '11px monospace';
    fr.forEach(([c, t], i) => { const x = i % cols * (w + 3), y = (i / cols | 0) * (h + 3); g.drawImage(c, x, y); g.fillStyle = '#0f0'; g.fillText(t, x + 3, y + 11); }); return [o.toDataURL('image/jpeg', 0.88), log.join(' | '), o.width + 'x' + o.height];
  }, [at, +every, +S, +sec, press, +process.env.FROM || 0, !!process.env.CUT, !!process.env.ONE]);
  fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, Buffer.from(r[0].split(',')[1], 'base64')); console.log(out, r[2]); console.log(r[1]); await b.close();
})();
