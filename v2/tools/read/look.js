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
    for (const m of ['', ...await p.evaluate(() => RIVAL.Read.MANNERS)]) { await p.evaluate(m => { RIVAL.Engine.go('rfight', { man: RIVAL.Read.man(3, m), first: 'STANDING', done() {} }); step(30); let i = 0; const sc = RIVAL.Scenes.rfight; while (sc.phase !== 'still' && i++ < 600) step(1); step(26); sc.phase = null; }, m); await shot(); }
    sheet(6, 230); await p.evaluate(() => { });
  } else {
    // a player who sees through him: one fight from the title to the page after it. Early every fourth time, up close always, one blow missed, one lie believed
    await p.evaluate(() => { const D = RIVAL.Read.data(); D.seed = 11; D.taught = true; RIVAL.Engine.go('rtitle', {}); step(40); RIVAL.Scenes.rtitle.key('OK'); });
    let end = 0; for (let i = 0; i < 1500 && end < 12; i++) {
      await p.evaluate(() => { step(8); const E = RIVAL.Engine, sc = RIVAL.Scenes.rfight, F = sc.F, A = RIVAL.Read.ANSWER; if (E.sceneName !== 'rfight') return; if (sc.win && !sc.chosen && F.now) { const b = F.now; if (F.n === 3) return; if (sc.win === 'knew' && (b.close || F.n % 4 === 0)) sc.key(A[b.real]); else if (sc.win === 'saw') sc.key(b.lie && !window.__f ? (window.__f = 1, A[b.show]) : A[b.real]); } });
      await shot(); if (await p.evaluate(() => RIVAL.Engine.sceneName === 'rpage')) end++; if (err.length) break;
    }
    console.log(await p.evaluate(() => JSON.stringify({ log: RIVAL.Scenes.rfight.log, t: RIVAL.Engine.time })));
  }
  console.log(n, 'pictures', err.slice(0, 3).join('\n') || 'no page error'); await b.close();
})();
