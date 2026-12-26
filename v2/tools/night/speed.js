// Dev-only: how long one picture takes on the browser's own clock while a bot plays, room by room. node v2/tools/night/speed.js [slower: 1,4] [seconds a room] [rooms: ice,bones] [page]
// The test browser draws without a graphics chip, so a phone's own number is what ?fps shows on it; this finds slow scenes.
'use strict';
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), path = require('path'), rates = (process.argv[2] || '1,4').split(',').map(Number), sec = +process.argv[3] || 8;
(async () => {
  const b = await pw.chromium.launch();
  for (const rate of rates) for (const room of (process.argv[4] || 'nave,kiln,gate,road').split(',')) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), c = await p.context().newCDPSession(p); await p.goto('file://' + path.resolve(process.argv[5] || path.resolve(__dirname, '../../night.html')) + '?seed=3'); await p.waitForTimeout(600);
    await p.evaluate(room => { const R = RIVAL; if (['nave', 'kiln', 'gate', 'road'].indexOf(room) < 0) { R.NightGame.fresh({ again: true }); R.NightGame.room(room, { intro: 'none' }); return; } R.NightGame.fresh({ step: room, night: room === 'nave' || room === 'kiln' ? 1 : 2 }); R.NightGame.step(); }, room); await p.waitForTimeout(2500); await c.send('Emulation.setCPUThrottlingRate', { rate });
    const r = await p.evaluate(sec => new Promise(done => {
      const R = RIVAL, raf = window.requestAnimationFrame.bind(window), work = [], gap = []; let last = 0; const t0 = performance.now();
      window.requestAnimationFrame = f => raf(t => { if (last) gap.push(t - last); last = t; const a = performance.now(); f(t); work.push(performance.now() - a); if (performance.now() - t0 > sec * 1000) { window.requestAnimationFrame = raf; const q = (l, u) => l.slice().sort((x, y) => x - y)[Math.floor(l.length * u)]; done({ fps: Math.round(1000 * gap.length / gap.reduce((x, y) => x + y, 0)), half: q(work, 0.5), slow: q(work, 0.95), worst: q(work, 0.999) }); } });
      setInterval(() => { const s = R.Scenes.nfight; if (s.cardLines) s.key('x'); else if (s.picking) s.key(R.Night.kinds(s.F.p.hand)[0]); }, 120);
    }), sec);
    console.log((rate + 'x slower').padEnd(11), room.padEnd(5), 'pictures a second ' + String(r.fps).padStart(3) + '   work a picture: usual ' + r.half.toFixed(1) + ' ms, 1 in 20 over ' + r.slow.toFixed(1) + ' ms, worst ' + r.worst.toFixed(1) + ' ms'); await p.close();
  }
  await b.close();
})();
