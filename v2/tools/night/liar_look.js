// Dev-only: one scene of the Liar (src/rooms/liar_*.js) as a contact sheet.  node v2/tools/night/liar_look.js <page.html> <out.png> <room> <what> [cols=6] [pictures=24] [scale=1] [seconds: from-to]
//   what: life | wear (his health and yours going, blows taken) | pick | enter | lost | won (the wrapped blow) | an act: shotAtYou shotAtHim caught won: hand unmask ("unmask:F=SGFFSG": the last blow and the six endings; "won:" with the colon is the won stage) | S>F:move_id (one blow: yours > his)
// Prints page errors, the length of the scene and how long the slowest pictures took to draw.
'use strict';
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), fs = require('fs'), path = require('path');
const [page, out, room, what, cols = 6, num = 24, scale = 1, span = ''] = process.argv.slice(2);
(async () => {
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 360, height: 640 } }); let err = '';
  p.on('pageerror', e => { err += e.stack + '\n'; }); p.on('console', m => { if (m.type() === 'error') err += m.text() + '\n'; });
  await p.addInitScript(() => { let s = 7; window.__now = 1000; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.real = performance.now.bind(performance); performance.now = () => window.__now; Date.now = () => 1.7e12 + window.__now; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; });
  await p.goto('file://' + path.resolve(page)); await p.waitForTimeout(300);
  const r = await p.evaluate(({ room, what, cols, num, scale, span }) => {
    const R = RIVAL, E = R.Engine, L = R.Liar7, cv = document.getElementById('game'), fr = [], ms = []; let done = false, on = false;
    R.Save.data.seen = new Proxy({}, { get: () => true, set: () => true, has: () => true }); L.first = room; R.NightGame.fresh({ again: true }); R.NightGame.room('liar', { intro: 'none' });
    const step = keep => { window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; E.paused = false; const t = performance.real(); if (f) f(window.__now); if (keep) { ms.push(performance.real() - t); const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); fr.push(c); } };
    const sc = R.Scenes.nfight; let i = 0; while (!(E.sceneName === 'nfight' && sc.picking) && i++ < 900) step(); for (i = 0; i < 30; i++) step();
    const S = sc.stage, res = w => ({ won: w, dmg: 5, p: { k: 'S', slot: 0 }, r: { k: w === 'p' ? 'F' : 'G', slot: 0 } }), api = { hit() { api.did = true; S.o.S.hit = { who: 'r', n: 5, t: S.o.S.t }; }, sfx: () => {}, say: () => {} }; let sec = 3, m;
    const run = g => { on = true; E.co(function* () { sc.wide = 1; sc.hudOff = true; yield* g; done = true; }); };
    if (what === 'life') sec = 4; else if (what === 'pick') { sec = 2; S.o.S.pick = 'G'; S.o.S.pickT = S.o.S.t; }
    else if (what === 'wear') { sec = 6; }
    else if (what === 'enter') { if (room > 1) L.go(S, room - 1); run(L.play(S, L.rooms[room].enter)); }
    else if (what === 'lost' || what === 'won') run(L.play(S, q => L.rooms[room].wrapped(q, res(what === 'won' ? 'p' : 'r'), api)));
    else if ((m = /^([SGF])>([SGF])(?::(\w+))?$/.exec(what))) { sc.F.p.hand = { S: 2, G: 2, F: 2 }; sc.F.r.hand = { S: 2, G: 2, F: 2 }; sc.F.t = 1; sc.F.now.k = m[2]; S.want = m[3] || null; sc.key(m[1].toLowerCase()); on = true; for (i = 0; i < 20 && !S.busy; i++) step(true); }
    else run(L.act(S, what.replace(/[:=].*/, ''), { n: room, size: +(/\d/.exec(what) || [0])[0], blow: (/[SGF]/.exec(what.split(':')[1] || '') || ['S'])[0], fire: () => { S.kit.shake(5); }, record: (/=([SGF]{6})/.exec(what) || [0, 'SGFFSG'])[1].split(''), names: ['THE NAVE', null, 'THE KILN', null, null, null], tear: () => {}, bang: () => {}, taps: () => 0 }));
    for (i = 0; i < 60 * 45; i++) { if (what === 'wear' && i % 50 === 25) { const s = S.o.S, k = i / 360; s.hp.r = Math.max(0.04, 1 - k); s.hp.p = 1 - k * 0.6; s.thrown = Math.min(6, 1 + (i / 50 | 0)); s.hits[i % 100 > 50 ? 'p' : 'r']++; s.hit = { who: i % 100 > 50 ? 'p' : 'r', n: 5, t: s.t }; } step(true); if (!on && i > sec * 60) break; if (on && (m ? !S.busy : done)) break; }
    if (m) sc.wide = 1; const [a, z] = span ? span.split('-').map(Number) : [0, fr.length / 60], n = Math.min(num, fr.length), w = cv.width * 1, h = cv.height, W = 180 * scale, H = Math.round(h / w * W), sh = document.createElement('canvas'), rows = Math.ceil(n / cols); sh.width = cols * (W + 4); sh.height = rows * (H + 4); const g = sh.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#f0f'; g.fillRect(0, 0, sh.width, sh.height);
    for (i = 0; i < n; i++) { const f = fr[Math.min(fr.length - 1, Math.round((a + (z - a) * i / Math.max(1, n - 1)) * 60))]; g.drawImage(f, (i % cols) * (W + 4), Math.floor(i / cols) * (H + 4), W, H); }
    ms.sort((x, y) => y - x); return { sec: fr.length / 60, slow: ms.slice(0, 4).map(x => +x.toFixed(1)), mid: +ms[ms.length >> 1].toFixed(1), last: S.last, hit: api.did, png: sh.toDataURL('image/png') };
  }, { room: +room, what, cols: +cols, num: +num, scale: +scale, span });
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); fs.writeFileSync(out, Buffer.from(r.png.split(',')[1], 'base64')); delete r.png; console.log(JSON.stringify(r)); if (err) console.log('ERRORS\n' + err.slice(0, 3000)); await b.close();
})();
