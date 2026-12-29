// Dev-only: plays a room in the built page on a stepped clock until its big moment has passed and two more exchanges, and
// films it. node v2/tools/beats/room.js <bell|wake|moon> <out dir> [S|G|F last ending] [seed]
// -> <out>/<room>-NNNN.jpg at 30 fps from one exchange before the moment, <room>.png (contact sheet), and a report line.
'use strict';
const fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }
const [id, out, ending, seed] = process.argv.slice(2), page = path.resolve(__dirname, '..', '..', 'index.html');
(async () => {
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 360, height: 660 } }); let err = '';
  p.on('pageerror', e => { err += (e.stack || e.message) + '\n'; }); p.on('console', m => { if (m.type() === 'error') err += m.text() + '\n'; });
  await p.addInitScript(s0 => { let s = s0; window.__now = 1000; window.__raf = null; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; try { localStorage.clear(); } catch (e) { /* none */ } }, +(seed || 4242));
  await p.goto('file://' + page + '?fight=' + id);
  const rep = await p.evaluate(([id, ending]) => {
    const R = RIVAL, sc = R.Scenes.fight, E = R.Engine, K = window.K = { fr: [], log: [], at: null, k: 0, n: 0 };
    R.Rooms.lastEnding = () => ending || null;
    const m = R.Beats.moments[id]; R.Beats.moments[id] = o => { o.ending = ending || o.ending; K.at = K.k; K.log.push('moment ' + o.W + 'x' + o.H + ' ' + o.ending); return m(o); };
    const tick = () => { window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; E.paused = false; if (f) f(window.__now); K.k++; };
    let after = 0, last = 0;
    for (let i = 0; i < 60 * 240; i++) {
      tick();
      if (K.k % 2 === 0) { K.fr.push(document.getElementById('game').toDataURL('image/jpeg', 0.92)); if (K.at === null && K.fr.length > 270) K.fr.shift(); }
      if (sc.cardLines && i % 40 === 0) sc.key('x');
      if (sc.picking && !sc.cardLines && sc.choice === null && i - last > 50) {
        last = i; if (K.at !== null && ++after > 3) break;
        const F = sc.F; F.p.hp = Math.max(F.p.hp, 12); if (F.r.hp < 11 && K.at !== null) F.r.hp = 11;
        const k = ['S', 'G', 'F'].filter(q => R.Rule.can(F, 'p', q)); sc.key({ S: 's', G: 'g', F: 'f' }[k[Math.floor(Math.random() * k.length)]]); K.n++;
      }
      if (sc.F && sc.F.over) break;
    }
    return { log: K.log, picks: K.n, frames: K.fr.length, hp: [sc.F.p.hp, sc.F.r.hp], line: sc.line };
  }, [id, ending]);
  fs.mkdirSync(out, { recursive: true });
  for (let i = 0; i < rep.frames; i += 50) { const a = await p.evaluate(i => K.fr.slice(i, i + 50), i); a.forEach((u, j) => fs.writeFileSync(path.join(out, id + '-' + String(i + j).padStart(4, '0') + '.jpg'), Buffer.from(u.split(',')[1], 'base64'))); }
  console.log(id, JSON.stringify(rep), err || 'no errors'); await b.close();
})();
