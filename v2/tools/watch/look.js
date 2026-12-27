// Dev-only: looks at "Watch him" on a stepped clock. node v2/tools/watch/look.js poses|blow|run|lesson <out dir> [page] [night]
'use strict';
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), fs = require('fs'), path = require('path'), cp = require('child_process');
const [mode, out, page, night] = process.argv.slice(2);
(async () => {
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 780 } }), err = []; p.on('pageerror', e => err.push(e.stack));
  await p.addInitScript(() => { let s = 7; window.__now = 1000; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    window.step = n => { while (n--) { window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; RIVAL.Engine.paused = false; f && f(window.__now); } }; });
  await p.goto('file://' + path.resolve(page || path.join(__dirname, '../../watch.html'))); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true }); await p.evaluate(() => step(30)); let n = 0;
  const shot = async () => { const u = await p.evaluate(() => document.getElementById('game').toDataURL('image/jpeg', 0.95)); fs.writeFileSync(path.join(out, 'a' + String(n++).padStart(4, '0') + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); };
  const sheet = (cols, w, crop) => cp.execSync(`ffmpeg -v error -y -framerate 1 -i ${out}/a%04d.jpg -vf "${crop ? 'crop=iw:ih*0.42:0:ih*0.36,' : ''}scale=${w}:-1:flags=area,tile=${cols}x${Math.ceil(n / cols)}:padding=3" -frames:v 1 ${out}/sheet.png`);
  const go = (o) => p.evaluate(o => { window.__r = null; const s0 = RIVAL.Scenes.wfight; s0.F = null;  RIVAL.Engine.go('wfight', Object.assign({ night: 1, draw: RIVAL.Watch.rnd(5), done(r) { window.__r = r; } }, o)); let i = 0; while (!s0.F && i++ < 200) step(1); }, o);
  const force = q => p.evaluate(q => { const W = RIVAL.Watch; W.__b = W.__b || W.begin; W.begin = F => { W.__b(F); const b = W.blow(F.m, F.draw, q); b.rest = 0.4; F.now = b; return b; }; }, q);
  if (mode === 'poses') for (const [r, s] of [['S', 0], ['G', 0], ['F', 0], ['S', 'G'], ['S', 'F'], ['G', 'S'], ['G', 'F'], ['F', 'S'], ['F', 'G']]) { await force({ real: r, show: s || null }); await go({ night: +night || 1 }); for (const at of ['rest', 'plant', 'up', 'end']) { await p.evaluate(at => { const sc = RIVAL.Scenes.wfight; let i = 0; const T = () => { const b = sc.b; return !b ? 9 : { rest: -0.05, plant: b.plant - 0.03, up: b.sword + 0.31 * b.s, end: b.swing - 0.03 }[at]; }; do step(1); while (!(sc.b && sc.t >= T() && sc.open) && i++ < 900); }, at); await shot(); } }
  else if (mode === 'blow') { await force({ real: 'G', show: 'S', change: night ? 'F' : null }); await go({ night: 3 }); await p.evaluate(() => { let i = 0; do step(1); while (!(RIVAL.Scenes.wfight.t > -0.05 && RIVAL.Scenes.wfight.open) && i++ < 900); }); for (let i = 0; i < 40; i++) { await shot(); await p.evaluate(() => step(4)); } }
  else {
    await p.evaluate(([m, n]) => { const D = RIVAL.Watch.data(); D.taught = m !== 'lesson'; D.night = n; RIVAL.Engine.go('wtitle', {}); step(40); }, [mode, +night || 1]); await shot(); await p.evaluate(() => { RIVAL.Scenes.wtitle.key('OK'); }); let end = 0;
    for (let i = 0; i < 700 && end < 12; i++) { await p.evaluate(() => { step(8); const E = RIVAL.Engine, sc = RIVAL.Scenes.wfight, A = RIVAL.Watch.ANSWER, b = sc.F && sc.F.now; if (E.sceneName !== 'wfight' || !sc.open || sc.press) return; if (!b) { sc.key(sc.only || 'SGF'[(window.__q = (window.__q || 0) + 1) % 3]); return; } const n = sc.F.n; if (n % 5 === 0) { if (b.show ? sc.t > b.turn - 0.15 : sc.t > b.plant + 0.2) sc.key(A[b.show || b.real]); } else if (n % 5 === 1) { if (sc.t > b.swing) sc.key(A[b.real]); } else if (n % 5 === 2 ? sc.t > b.start + 0.2 : sc.t > b.plant + 0.1) sc.key(A[b.real]); }); await shot(); if (await p.evaluate(() => RIVAL.Engine.sceneName === 'wpage')) end++; if (err.length) break; }
    console.log(await p.evaluate(() => JSON.stringify(RIVAL.Scenes.wfight.log)));
  }
  if (mode === 'poses') sheet(8, 220, true); if (mode === 'blow') sheet(10, 180, true); console.log(n, 'pictures', err.slice(0, 2).join('\n') || 'no page error'); await b.close();
})();
