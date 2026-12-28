// Dev-only: "Watch him" at real speed by touch, on a phone-sized page. node v2/tools/watch/touch.js [page] [night]. Prints how fast it ran and what the touches did
'use strict';
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), path = require('path');
(async () => {
  const b = await pw.chromium.launch(), c = await b.newContext(pw.devices['iPhone 13']), p = await c.newPage(), err = []; p.on('pageerror', e => err.push(e.stack)); await p.goto('file://' + path.resolve(process.argv[2] || path.join(__dirname, '../../watch.html'))); await p.waitForTimeout(600);
  await p.evaluate(n => { const D = RIVAL.Watch.data(); D.taught = true; D.night = n; window.__f = []; let l = performance.now(); (function f() { const t = performance.now(); __f.push(t - l); l = t; requestAnimationFrame(f); })(); }, +process.argv[3] || 2);
  const at = (x, y) => p.evaluate(([x, y]) => { const r = document.getElementById('game').getBoundingClientRect(), E = RIVAL.Engine; return [r.left + x / E.W * r.width, r.top + y / E.H * r.height]; }, [x, y]), tap = async (x, y) => { const q = await at(x, y); await p.touchscreen.tap(q[0], q[1]); };
  const H = await p.evaluate(() => RIVAL.Engine.H); await tap(90, H - 12 - 90 + 12); const end = Date.now() + 40000; let taps = 0;
  while (Date.now() < end && await p.evaluate(() => RIVAL.Engine.sceneName !== 'wpage')) { const k = await p.evaluate(() => { const s = RIVAL.Scenes.wfight, q = s.F && s.F.now; return RIVAL.Engine.sceneName === 'wfight' && s.open && q && s.t > q.plant * (s.F.n % 2 ? 0.7 : 1.05) ? 'SGF'.indexOf(RIVAL.Watch.ANSWER[q.real]) : -1; }); if (k >= 0) { await tap(31 + k * 59, H - 40); taps++; await p.waitForTimeout(250); } else await p.waitForTimeout(12); }
  const f = await p.evaluate(() => __f.slice(10).sort((a, b) => a - b)); console.log('H', H, 'taps', taps, 'frame ms: middle', f[f.length >> 1].toFixed(1), 'slowest twentieth', f[f.length * 0.95 | 0].toFixed(1)); console.log(await p.evaluate(() => JSON.stringify(RIVAL.Scenes.wfight.log))); console.log(err[0] || 'no page error'); await p.screenshot({ path: '/tmp/rk/touch.png' }); await b.close();
})();
