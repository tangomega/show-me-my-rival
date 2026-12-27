// Dev-only: films exchanges of a detailed room in the built page on a stepped clock.
// node v2/tools/beats/ring.js <page.html> <out dir> <room> "<S|G|F|SS|GG|FF>:<p|r|x>:<weight>[:id][:last]" ...   env EVERY=6 (a still every n frames of 60), COLS=8, SCALE=1, FULL=1 (keep every frame as jpg), REST=1.2 (seconds of stance before each)
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')); }
const [page, out, room, ...list] = process.argv.slice(2), N = +(process.env.EVERY || 6), COLS = +(process.env.COLS || 8), SC = +(process.env.SCALE || 1), FULL = !!process.env.FULL, REST = +(process.env.REST || 0.8);
(async () => {
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 360 * SC, height: 660 * SC } }); let err = '';
  p.on('pageerror', e => { err += (e.stack || e.message) + '\n'; }); p.on('console', m => { if (m.type() === 'error') err += m.text() + '\n'; });
  await p.addInitScript(() => { let s = 4242; window.__now = 1000; window.__raf = null; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; try { localStorage.clear(); } catch (e) { /* none */ } });
  await p.goto('file://' + path.resolve(page) + '?fight=' + room);
  fs.mkdirSync(out, { recursive: true });
  const rep = await p.evaluate(([list, N, FULL, REST]) => {
    const R = RIVAL, sc = R.Scenes.fight, E = R.Engine, K = window.K = { fr: [], log: [], k: 0 }; let now = '', last = null, changes = 0;
    const tick = () => { window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; E.paused = false; if (f) f(window.__now); K.k++; };
    for (let i = 0; i < 20; i++) tick();
    if (!sc.stage.classic) return { bad: 'not the detailed stage' };
    let over = false; sc.cardLines = null; sc.picking = false;
    sc.co = E.co(function* () {
      for (const a of list) {
        const [cell, w, n, id, z] = a.split(':'), BEAT = { S: 'F', G: 'S', F: 'G' }, k = cell[0], m = cell.length > 1 ? { p: k, r: k } : w === 'p' ? { p: k, r: BEAT[k] } : { p: BEAT[k], r: k };
        now = 'rest'; sc.wide = 0; sc.line = null; yield REST; now = a; const t0 = E.time; let th = 0; sc.wide = 1;
        yield* sc.stage.exchange({ p: m.p, r: m.r, won: w === 'x' ? null : w, w: +n, dmg: +n, last: z === 'last' }, { id: id || undefined, hit: () => { th = E.time - t0; } });
        K.log.push(a + ' -> ' + sc.stage.last + ' ' + (E.time - t0).toFixed(2) + 's, hit at ' + th.toFixed(2)); if (z === 'last') { now = 'end'; yield 2; }
      }
      over = true; yield 999;
    });
    const cv = document.getElementById('game');
    for (let i = 0; i < 60 * 90 && !over; i++) { tick(); const u = cv.toDataURL('image/jpeg', FULL ? 0.95 : 0.8); if (u !== last) changes++; last = u; if (FULL || i % N === 0) K.fr.push([u, now + ' ' + (i / 60).toFixed(2)]); }
    return { log: K.log, frames: K.k, changed_per_second: (changes / (K.k - 20) * 60).toFixed(1), n: K.fr.length };
  }, [list, N, FULL, REST]);
  if (rep.n) for (let i = 0; i < rep.n; i += 40) { const a = await p.evaluate(i => K.fr.slice(i, i + 40), i); a.forEach((u, j) => fs.writeFileSync(path.join(out, 'f' + String(i + j).padStart(5, '0') + '.jpg'), Buffer.from(u[0].split(',')[1], 'base64'))); }
  await b.close(); console.log(JSON.stringify(rep, null, 1), err || 'no errors');
  if (rep.n && !FULL) { const per = COLS * 5; for (let s = 0; s * per < rep.n; s++) cp.execFileSync('ffmpeg', ['-v', 'error', '-y', '-start_number', String(s * per), '-i', path.join(out, 'f%05d.jpg'), '-frames:v', '1', '-vf', 'crop=iw:ih*0.78:0:0,scale=240:-1:flags=area,tile=' + COLS + 'x5:padding=3', path.join(out, 'sheet' + s + '.png')]); }
})();
