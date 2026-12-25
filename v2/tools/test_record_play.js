// The recorder in the built page: plays the Kiln in a real browser with real taps and checks that the record in
// localStorage holds every exchange that was tapped. Usage: node v2/tools/build.js && node v2/tools/test_record_play.js
'use strict';
const path = require('path');
const { chromium, devices } = require('playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e && e.stack || e)));
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?fight=kiln');
  await page.waitForTimeout(700);
  const state = () => page.evaluate(() => {
    const R = globalThis.RIVAL, E = R.Engine, c = document.getElementById('game').getBoundingClientRect(), sc = R.Scenes.fight;
    const o = { scene: E.sceneName, W: E.W, H: E.H, box: { x: c.x, y: c.y, w: c.width, h: c.height }, rises: R.Game.run ? R.Game.run.rises : 0, over: !!(R.Game.run && R.Game.run.over) };
    if (E.sceneName === 'fight' && sc.F) { o.picking = sc.picking && !sc.cardLines; o.legal = R.Rule.legal(sc.F, 'p'); o.best = R.Mind.choose(sc.F, R.RNG.create(sc.F.turn * 7 + 1), { side: 'p', depth: 3, skill: 1 }).k; o.handY = sc.handY; o.handH = sc.handH; o.turn = sc.F.turn; }
    if (E.sceneName === 'card') { const b = R.Scenes.card.b; o.btn = { x: b.x + b.w / 2, y: b.y + b.h / 2 }; }
    return o;
  });
  const tap = (s, x, y) => page.touchscreen.tap(s.box.x + x / s.W * s.box.w, s.box.y + y / s.H * s.box.h);
  const thrown = [[]]; let lastTurn = -1, lastRise = 0, pending = null, done = false; const t0 = Date.now();
  while (Date.now() - t0 < 200000 && !done) {
    const s = await state();
    if (s.scene === 'card') { if (s.over) { done = true; break; } await page.waitForTimeout(400); await tap(s, s.btn.x, s.btn.y); }
    else if (s.scene === 'fight') {
      if (s.rises !== lastRise) { lastRise = s.rises; thrown.push([]); lastTurn = -1; pending = null; }
      if (pending && s.turn > lastTurn) { thrown[thrown.length - 1].push(pending); pending = null; }
      if (s.picking && !pending) { const k = s.best; lastTurn = s.turn; pending = k; await tap(s, { S: 30, G: 90, F: 150 }[k], s.handY + s.handH / 2); }
      else if (!s.picking) await tap(s, 90, 150);
    }
    await page.waitForTimeout(120);
  }
  const raw = await page.evaluate(() => window.localStorage.getItem('rival2.record.v1'));
  await browser.close();
  let fails = 0; const check = (c, n) => { if (!c) { fails++; console.log('FAIL ' + n); } };
  check(done, 'the Kiln was played to its end');
  check(!errors.length, 'no page error: ' + errors[0]);
  check(!!raw, 'a record is in localStorage');
  const D = raw ? JSON.parse(raw) : { runs: [], sum: { blows: {}, end: {} }, first: {} };
  const f = D.runs[0] && D.runs[0].f[0];
  const mine = thrown.filter(a => a.length).map(a => a.join(''));
  const theirs = f ? f.rises.map(r => r.m.replace(/[a-z]/g, '')) : [];
  check(f && f.room === 'kiln', 'the fight is recorded as the Kiln');
  check(JSON.stringify(mine) === JSON.stringify(theirs), 'every tapped blow is in the record, rise by rise\n  tapped   ' + mine.join(' | ') + '\n  recorded ' + theirs.join(' | '));
  check(D.first.kiln && D.first.kiln.m.replace(/[a-z]/g, '') === mine.join(''), 'first time in the Kiln is kept');
  check(f && (f.end === 'kill' || f.end === 'spare' || f.end === 'betray') && D.first.kiln.end === f.end, 'the ending is recorded: ' + (f && f.end));
  console.log('tapped ' + mine.join('').length + ' blows in ' + mine.length + ' rise(s); record is ' + (raw ? raw.length : 0) + ' bytes; ' + (fails ? fails + ' failed' : 'all checks passed'));
  process.exit(fails ? 1 : 0);
})();
