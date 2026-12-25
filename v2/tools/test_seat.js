// One room of the true ending in the built page: plays the Kiln as the player, then sits in the Rival's seat in
// the Kiln and checks that the hood opens with the blows of that record, that each was shown before it came,
// that the room ends, and that the sitting left the record untouched.
// Usage: node v2/tools/build.js && node v2/tools/test_seat.js [--shots <dir>]
'use strict';
const path = require('path'), fs = require('fs');
const { chromium, devices } = require('playwright');
const si = process.argv.indexOf('--shots'), shots = si > 0 ? process.argv[si + 1] : null;
(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: shots ? 2 : 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e && e.stack || e)));
  const file = 'file://' + path.resolve(__dirname, '..', 'index.html');
  let n = 0;
  const snap = async name => { if (shots) { fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, String(n++).padStart(2, '0') + '-' + name + '.png') }); } };
  const state = () => page.evaluate(() => {
    const R = globalThis.RIVAL, E = R.Engine, c = document.getElementById('game').getBoundingClientRect(), name = E.sceneName, sc = R.Scenes[name] || {};
    const o = { scene: name, W: E.W, H: E.H, box: { x: c.x, y: c.y, w: c.width, h: c.height }, over: !!(R.Game.run && R.Game.run.over) };
    if (name === 'fight' && sc.F) { o.picking = sc.picking && !sc.cardLines; o.legal = R.Rule.legal(sc.F, 'p'); o.best = R.Mind.choose(sc.F, R.RNG.create(sc.F.turn * 7 + 1), { side: 'p', depth: 3, skill: 1 }).k; o.handY = sc.handY; o.handH = sc.handH; }
    if (name === 'seat' && sc.F) { o.picking = sc.picking; o.opening = sc.opening; o.legal = R.Rule.legal(sc.F, 'r'); o.handY = sc.handY; o.handH = sc.handH; o.shown = sc.shown; o.turns = sc.turns; o.downs = sc.downs; o.from = sc.from; o.line = sc.line; o.last = sc.F.last || null; }
    if (name === 'card') { const b = R.Scenes.card.b; o.btn = { x: b.x + b.w / 2, y: b.y + b.h / 2 }; o.head = R.Scenes.card.a.head; o.result = R.Scenes.seat.result; }
    return o;
  });
  const tap = (s, x, y) => page.touchscreen.tap(s.box.x + x / s.W * s.box.w, s.box.y + y / s.H * s.box.h);
  const X = { S: 30, G: 90, F: 150 }, BEATS = { S: 'G', G: 'F', F: 'S' };       // BEATS[k] is the blow that beats k

  // 1. the player's first time in the Kiln
  await page.goto(file + '?fight=kiln'); await page.waitForTimeout(700);
  let t0 = Date.now(), done = false;
  while (Date.now() - t0 < 200000 && !done) {
    const s = await state();
    if (s.scene !== 'fight' && await page.evaluate(() => { try { const e = JSON.parse(window.localStorage.getItem('rival2.record.v1')).sum.end; return e.kill + e.spare + e.betray > 0; } catch (e) { return false; } })) { done = true; break; }   // the fight is over once its ending is saved (a lost try is saved too), whatever scene follows
    if (s.scene === 'card') { if (s.over) { done = true; break; } await page.waitForTimeout(400); await tap(s, s.btn.x, s.btn.y); }
    else if (s.scene === 'fight' && await page.evaluate(() => { const K = RIVAL.Karma, on = !!(K && K.playing()); if (on) RIVAL.Scenes.fight.held = true; return on; })) { /* a mercy asks for a held thumb: taps alone never end it */ }
    else if (s.scene === 'fight') { if (s.picking) await tap(s, X[s.best], s.handY + s.handH / 2); else await tap(s, 90, 150); }
    await page.waitForTimeout(120);
  }
  const rec0 = await page.evaluate(() => window.localStorage.getItem('rival2.record.v1'));
  const first = rec0 ? JSON.parse(rec0).first.kiln : null;

  // 2. the seat
  await page.goto(file + '?seat=kiln'); await page.waitForTimeout(900);
  await snap('opening');
  const shownLog = [], fromLog = []; let lastTurns = -1, pending = null, end = null, shot = {};
  t0 = Date.now();
  while (Date.now() - t0 < 240000 && !end) {
    const s = await state();
    if (s.scene === 'card') { end = s; await page.waitForTimeout(500); await snap('end-card'); break; }
    if (s.scene === 'seat') {
      if (s.opening) { await tap(s, X.S, s.handY + s.handH / 2); await page.waitForTimeout(250); await tap(s, X.F, s.handY + s.handH / 2); await page.waitForTimeout(250); await tap(s, X.G, s.handY + s.handH / 2); }
      else if (s.picking && s.turns !== lastTurns) {
        lastTurns = s.turns;
        shownLog.push(s.shown); fromLog.push(s.from);
        if (s.shown && !shot.shown) { shot.shown = 1; await snap('its-next-blow-is-shown'); }
        if (!s.shown && s.from === 'mind' && !shot.mind) { shot.mind = 1; await snap('third-rise-nothing-shown'); }
        // read what is shown: answer it if the answer is still in hand, otherwise anything legal
        const want = s.shown ? BEATS[s.shown] : null;
        const k = want && s.legal.includes(want) ? want : s.legal[Math.floor(Math.random() * s.legal.length)];
        await tap(s, X[k], s.handY + s.handH / 2);
      } else if (!s.picking && s.line && /GETS UP/.test(s.line) && !shot['up' + s.downs]) { shot['up' + s.downs] = 1; await snap('it-gets-up-' + s.downs); }
    }
    await page.waitForTimeout(120);
  }
  const rec1 = await page.evaluate(() => window.localStorage.getItem('rival2.record.v1'));
  await browser.close();

  let fails = 0; const check = (c, name) => { if (!c) { fails++; console.log('FAIL ' + name); } };
  check(done && !!first, 'the Kiln was played and recorded first');
  check(!errors.length, 'no page error: ' + errors[0]);
  check(!!end, 'the room in the seat came to its end');
  const list = first ? first.m.replace(/[a-z]/g, '') : '';
  const opened = shownLog.filter((k, i) => fromLog[i] === 'first').join('');
  let same = 0; while (same < opened.length && same < list.length && opened[same] === list[same]) same++;
  check(opened.length > 0 && same >= Math.min(3, opened.length), 'the first rise shows the blows of the first time, in order (' + opened + ' against ' + list.slice(0, opened.length + 2) + ')');
  check(shownLog.every((k, i) => fromLog[i] === 'first' || !k), 'only the first rise shows its blows');
  check(end && end.result && typeof end.result.downs === 'number' && end.result.downs <= 3, 'it got up at most three times');
  check(end && ['IT KILLS YOU', 'IT SPARES YOU', 'IT BETRAYS YOU'].includes(end.head), 'the room ends with what it does to you: ' + (end && end.head));
  check(rec0 === rec1, 'the sitting left the record untouched');
  console.log('first time in the Kiln: ' + list.length + ' blows. In the seat: ' + shownLog.length + ' exchanges, shown ' + shownLog.filter(Boolean).length +
    ', rises from ' + fromLog.filter((f, i) => i === 0 || f !== fromLog[i - 1]).join(' > ') + ', result ' + JSON.stringify(end && end.result) + ', ' + (end && end.head));
  console.log(fails ? fails + ' failed' : 'all checks passed');
  process.exit(fails ? 1 : 0);
})();
