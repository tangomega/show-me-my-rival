// SHOW ME MY RIVAL - the champion's duel under real taps on a phone-sized page.   node tools/test_duel7_taps.js
// Impatient tapping may skip a scene but never choose; a whole duel can be played with a finger; every moment ends without an error.
'use strict';
const path = require('path'); let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }
const U = 390 / 180, X = { S: 32, G: 90, F: 148 }, wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await pw.chromium.launch(); let fails = 0; const ok = (c, t) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + t); };
  const page = async name => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()); }); await p.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await wait(500); await p.evaluate(a => RIVAL.Duel7Scene.go(a), name); return p; };
  const peek = p => p.evaluate(() => { const k = RIVAL.Duel7Scene.peek(); return k && { input: k.input, ask: k.ask && Object.keys(k.ask), phase: k.phase, cine: k.cine, hp: k.hp, over: k.over, y: RIVAL.Engine.lay.btnY + 20 }; });
  const tap = (p, x, y) => p.touchscreen.tap(x * U, y * U);
  async function hasty(name) { const p = await page(name); let k; for (let i = 0; i < 40; i++) { await tap(p, 45, 330); await wait(160); } k = await peek(p); ok(k && k.ask && k.hp.r >= 20, name + ': tapping in haste skips and does not choose (' + JSON.stringify(k) + ')'); ok(!p.errs.length, name + ': no error ' + p.errs.join('; ').slice(0, 300)); await p.context().close(); }
  async function whole(cut) {
    const p = await page('duel'), t0 = Date.now(); let k, last, n = 0, low = false; await p.evaluate(() => { RIVAL.Duel7.TUNE.HP = 12; RIVAL.Duel7.TUNE.HALF = 6; RIVAL.Duel7.TUNE.CUT = 3; RIVAL.Duel7Scene.go('duel'); });      // a short duel: this machine is slow
    while (Date.now() - t0 < 75000) { last = k; k = await peek(p); if (!k) { await wait(50); continue; } if (k.over) { ok(true, (cut ? 'cutting' : 'giving back') + ': a whole duel by finger, ' + n + ' taps, ' + k.hp.p + ':' + k.hp.r); low = true; break; }
      if (k.input) { const m = k.phase === 'fall' ? (cut ? 'S' : 'F') : k.ask[n * 7 % 5 % k.ask.length]; await tap(p, X[m], k.y); n++; await wait(60); } else { if (k.cine) await tap(p, 90, 150); await wait(90); } }
    ok(low, 'it came to its end' + (low ? '' : ', ' + n + ' taps, ' + JSON.stringify(k))); ok(!p.errs.length, 'no error ' + p.errs.join('; ').slice(0, 300)); await p.context().close();
  }
  await Promise.all([hasty('fall_r'), whole(false), whole(true)]); await b.close(); console.log(fails ? 'test_duel7_taps: ' + fails + ' FAILED' : 'test_duel7_taps: all passed'); process.exit(fails ? 1 : 0);
})();
