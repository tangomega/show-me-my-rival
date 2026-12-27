// Dev-only: how his body reads in the rooms. node v2/tools/night/look_read.js <out.png> <room,room..> [turns 3] [view 390x844]: fights a few turns in each room and lays the pictures of a row side by side: he stands, his body shows it, the blade falls, after the blow.
'use strict';
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), path = require('path'), fs = require('fs'), cp = require('child_process');
const [out, rooms, turns = '3', view = '390x844'] = process.argv.slice(2), [vw, vh] = view.split('x').map(Number);
(async () => {
  const b = await pw.chromium.launch(), tmp = out + '.d'; fs.mkdirSync(tmp, { recursive: true }); let n = 0;
  for (const id of rooms.split(',')) {
    const p = await b.newPage({ viewport: { width: vw, height: vh } }); let err = ''; p.on('pageerror', e => { err += e.stack + '\n'; }); p.on('console', m => { if (m.type() === 'error') err += m.text() + '\n'; });
    await p.addInitScript(() => { window.__now = 1000; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; });
    await p.goto('file://' + (process.env.PAGE || path.resolve(__dirname, '../../night.html')) + '?seed=7&room=' + id); await p.waitForTimeout(200);
    const r = await p.evaluate(turns => {
      const R = RIVAL, E = R.Engine, sc = R.Scenes.nfight, shots = [], log = []; let last = null, t = 0, was = null, wait = 0;
      for (let i = 0; i < 9000 && t < turns; i++) {
        window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; E.paused = false; if (f) f(window.__now); if (E.sceneName !== 'nfight' || !sc.F) continue;
        if (sc.line && sc.line !== last) log.push(last = sc.line); if (sc.cardLines) { if (++wait > 30) { sc.key('x'); wait = 0; } continue; } if (sc.choosing) break;
        if (sc.picking && sc.more[0] && /^vow/.test(sc.more[0].id)) { sc.down(90, R.NightUI.layout().more + 6); sc.up(90, R.NightUI.layout().more + 6); continue; }
        if (sc.phase !== was) { was = sc.phase; wait = 0; } else wait++;
        const pic = () => shots.push(document.getElementById('game').toDataURL('image/jpeg', 0.9));
        if (sc.phase === 'knew' && wait === 20) pic(); if (sc.phase === 'saw' && wait === 24) { pic(); sc.key(['S', 'G', 'F', 'S'][(t + 1) % 3]); wait = 0; was = 'x'; t++; } if (was === null && wait === 22 && t) pic();
      }
      return { shots, log };
    }, +turns);
    r.shots.slice(0, 9).forEach((u, i) => fs.writeFileSync(`${tmp}/${String(n).padStart(2, '0')}_${i}.jpg`, Buffer.from(u.split(',')[1], 'base64')));
    console.log(id, r.log.join(' | '), err.slice(0, 700)); if (r.shots.length) cp.execSync(`ffmpeg -v error -y -framerate 1 -i ${tmp}/${String(n).padStart(2, '0')}_%d.jpg -vf "scale=260:-1,tile=${Math.min(9, r.shots.length)}x1:padding=3" -frames:v 1 ${tmp}/row${String(n).padStart(2, '0')}.png`); n++; await p.close();
  }
  await b.close(); cp.execSync(`ffmpeg -v error -y -framerate 1 -pattern_type glob -i '${tmp}/row*.png' -vf "tile=1x${n}:padding=4" -frames:v 1 ${out}`);
})();
