// Dev-only: looks at the "Know him" prototype on a stepped clock. node v2/tools/read/look.js poses|run <out dir> [page]
'use strict';
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), fs = require('fs'), path = require('path'), cp = require('child_process');
const [mode, out, page] = process.argv.slice(2);
(async () => {
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 } }); let err = []; p.on('pageerror', e => err.push(e.stack)); p.on('console', m => { if (m.type() === 'error') err.push(m.text()); });
  await p.addInitScript(() => { let s = 7; window.__now = 1000; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    window.step = n => { while (n--) { window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; RIVAL.Engine.paused = false; f && f(window.__now); } }; });
  await p.goto('file://' + path.resolve(page || path.join(__dirname, '../../read.html'))); fs.mkdirSync(out, { recursive: true }); if (err.length) { console.log(err); process.exit(1); } await p.evaluate(() => step(30));
  if (err.length) console.log(err[0]); let n = 0; const shot = async () => { const u = await p.evaluate(() => document.getElementById('game').toDataURL('image/jpeg', 0.95)); fs.writeFileSync(path.join(out, 'a' + String(n++).padStart(4, '0') + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); };
  await shot();
  const sheet = (cols, w) => cp.execSync(`ffmpeg -v error -y -framerate 1 -i ${out}/a%04d.jpg -vf "scale=${w}:-1:flags=area,tile=${cols}x${Math.ceil(n / cols)}:padding=3" -frames:v 1 ${out}/sheet.png`);
  if (mode === 'poses') {
    n = 0; await p.evaluate(() => { RIVAL.Engine.go('rfight', { man: RIVAL.Read.man(3), slow: true, done() {} }); step(60); });
    for (const k of 'SGF') for (const m of [[], ['look'], ['foot'], ['hand'], ['look', 'foot'], ['foot', 'hand']]) {
      await p.evaluate(([k, m]) => { const Q = RIVAL.Read; const f = Q.begin; const sc = RIVAL.Scenes.rfight; Q.begin = F => { const b = f(F); b.show = k; b.marks = m; b.lie = false; b.real = k; return b; }; RIVAL.Engine.go('rfight', { man: Q.man(3), slow: true, done() {} }); step(30); let i = 0; while (sc.phase !== 'body' && i++ < 600) step(1); step(26); Q.begin = f; sc.phase = null; }, [k, m]); await shot();
    }
    sheet(6, 230); await p.evaluate(() => { });
  } else {
    // a player who sees: mode run[:deep] plays the lesson and one fight
    await p.evaluate(() => { const D = RIVAL.Read.data(); D.seed = 11; RIVAL.Scenes.rtitle.down; RIVAL.Engine.go('rfight', { man: RIVAL.Read.man(11), lesson: false, draw: RIVAL.Read.rnd(4), done(r) { window.__r = r; } }); });
    for (let i = 0; i < 900; i++) {
      await p.evaluate(i => { step(6); const sc = RIVAL.Scenes.rfight, F = sc.F, A = RIVAL.Read.ANSWER; if (sc.card) sc.key('OK'); if (sc.win && !sc.chosen && F.now) { const r = F.n % 5; if (r === 0 && sc.win === 'knew') sc.key(A[F.now.real]); else if (r === 1 && sc.win === 'late') sc.key(A[F.now.real]); else if (r === 2 && sc.win === 'saw') sc.key(A[F.now.show]); else if (r === 3 && sc.win === 'saw') sc.key(A[F.now.real]); else if (r === 4 && sc.win === 'saw') sc.key(F.now.real); } }, i);
      await shot(); if (await p.evaluate(() => !!window.__r) || err.length) break;
    }
    console.log(await p.evaluate(() => JSON.stringify({ log: RIVAL.Scenes.rfight.log, t: RIVAL.Engine.time })));
  }
  console.log(n, 'pictures', err.slice(0, 3).join('\n') || 'no page error'); await b.close();
})();
