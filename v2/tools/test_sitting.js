// The whole sitting of the true ending in the built page: the Kiln is played first so that a record exists, then
// ?seat=all goes through its rooms (three by default), the unmasking is held open with a real held touch, the
// buttons are pressed on the empty stage, and the result card must come. The record must stay untouched.
// Usage: node v2/tools/build.js && node v2/tools/test_sitting.js [--shots <dir>]
'use strict';
const path = require('path'), fs = require('fs');
const { chromium, devices } = require('playwright');
const si = process.argv.indexOf('--shots'), shots = si > 0 ? process.argv[si + 1] : null;
(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: shots ? 2 : 1 });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  const errors = [];
  page.on('pageerror', e => errors.push(String(e && e.stack || e)));
  const file = 'file://' + path.resolve(__dirname, '..', 'index.html');
  let n = 0; const shot = {};
  const snap = async name => { if (shots && !shot[name]) { shot[name] = 1; fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, String(n++).padStart(2, '0') + '-' + name + '.png') }); } };
  const state = () => page.evaluate(() => {
    const R = globalThis.RIVAL, E = R.Engine, c = document.getElementById('game').getBoundingClientRect(), name = E.sceneName, sc = R.Scenes[name] || {};
    const o = { scene: name, W: E.W, H: E.H, box: { x: c.x, y: c.y, w: c.width, h: c.height }, over: !!(R.Game.run && R.Game.run.over) };
    if (name === 'fight' && sc.F) { o.picking = sc.picking && !sc.cardLines; o.legal = R.Rule.legal(sc.F, 'p'); o.best = R.Mind.choose(sc.F, R.RNG.create(sc.F.turn * 7 + 1), { side: 'p', depth: 3, skill: 1 }).k; o.handY = sc.handY; o.handH = sc.handH; }
    if (name === 'seat' && sc.F) { o.picking = sc.picking; o.opening = sc.opening; o.legal = R.Rule.legal(sc.F, 'r'); o.handY = sc.handY; o.handH = sc.handH; o.shown = sc.shown; o.turns = sc.turns; o.room = sc.room; o.i = sc.i; o.plan = sc.plan; o.line = sc.line; o.hp = sc.F.r.hp; }
    if (name === 'unmask') { o.phase = sc.phase; o.lift = sc.lift; o.handY = sc.handY; o.handH = sc.handH; o.results = sc.results; o.presses = sc.presses; }
    if (name === 'card') { const b = R.Scenes.card.b; o.btn = { x: b.x + b.w / 2, y: b.y + b.h / 2 }; o.head = R.Scenes.card.a.head; o.lines = R.Scenes.card.a.lines; }
    return o;
  });
  const pt = (s, x, y) => ({ x: s.box.x + x / s.W * s.box.w, y: s.box.y + y / s.H * s.box.h });
  const tap = (s, x, y) => { const p = pt(s, x, y); return page.touchscreen.tap(p.x, p.y); };
  const X = { S: 30, G: 90, F: 150 }, BEATS = { S: 'G', G: 'F', F: 'S' };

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
  let rec0 = await page.evaluate(() => window.localStorage.getItem('rival2.record.v1'));

  // the ending is due only once all four forms of fight 7 are beaten; then the next run opens in the seat
  await page.goto(file); await page.waitForTimeout(900);
  const due = await page.evaluate(() => {
    const R = globalThis.RIVAL, out = [R.Seat.due()];
    ['hunt', 'duel', 'liar', 'cruel'].forEach((form, i) => {
      R.Seat.forget(); R.Bus.emit('run.start', { run: 90 + i, rules: R.RULES_VERSION, seat: 'x' });
      R.Bus.emit('fight.end', { run: 90 + i, fight: 7, room: 'seven', form, stage: 6, winner: 'p', finisher: 'S', ending: null, seat: 'x' });
      R.Bus.emit('run.end', { run: 90 + i, won: true, endings: [], seat: 'x' });
      out.push(R.Seat.due());
    });
    R.Game.newRun();
    return out;
  });
  await page.waitForTimeout(1500);
  const opened = (await state()).scene;
  const recB = await page.evaluate(() => window.localStorage.getItem('rival2.record.v1'));      // with the four test runs in it
  const rooms = [], comeBack = []; let key = '', end = null, plan = null, liftLow = null, results = null, exchanges = 0, holding = false, tStart = Date.now();
  t0 = Date.now();
  while (Date.now() - t0 < 420000 && !end) {
    const s = await state();
    if (s.scene === 'card') { end = s; await page.waitForTimeout(600); await snap('result'); break; }
    if (s.scene === 'seat') {
      plan = s.plan;
      if (rooms[rooms.length - 1] !== s.room) rooms.push(s.room);
      if (s.line && /WOUND|FIRST BLOW/.test(s.line) && !comeBack.includes(s.i)) { comeBack.push(s.i); await snap('come-back'); }
      if (s.line && /^IT (KILLS|SPARES|BETRAYS) YOU$/.test(s.line)) await snap('room-' + (s.i + 1) + '-ends');
      if (s.opening) { for (const k of ['S', 'F', 'G']) { await tap(s, X[k], s.handY + s.handH / 2); await page.waitForTimeout(220); } }
      else if (s.picking && key !== s.i + ':' + s.turns) {
        key = s.i + ':' + s.turns; exchanges++;
        if (s.i > 0 && s.turns === 1) await snap('room-' + (s.i + 1));
        const want = s.shown ? BEATS[s.shown] : null;
        await tap(s, X[want && s.legal.includes(want) ? want : s.legal[Math.floor(Math.random() * s.legal.length)]], s.handY + s.handH / 2);
      }
    } else if (s.scene === 'unmask') {
      results = s.results;
      if (s.phase === 'wait' && !holding) {
        await snap('it-waits');
        const p = pt(s, 90, 150);                                    // a short touch must not lift the mask for good
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }); await page.waitForTimeout(500);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(1200);
        liftLow = (await state()).lift;
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }); holding = true;
        await page.waitForTimeout(1200); await snap('the-mask-lifts');
      } else if (holding && s.phase !== 'wait') { await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); holding = false; await page.waitForTimeout(700); await snap('empty'); }
      else if (s.phase === 'blades') { await page.waitForTimeout(1500); await snap('the-blades-slide-out'); }
      else if (s.phase === 'second') { await page.waitForTimeout(700); await snap('the-other-hood-is-empty-too'); }
      else if (s.phase === 'buttons' && s.presses < 4) { await page.waitForTimeout(500); const p = pt(s, X[['S', 'G', 'F', 'S'][s.presses]], s.handY + s.handH / 2);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }); await page.waitForTimeout(60);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(60); await snap('the-buttons-still-answer'); }
    }
    await page.waitForTimeout(120);
  }
  const secs = Math.round((Date.now() - tStart) / 1000);
  const rec1 = await page.evaluate(() => window.localStorage.getItem('rival2.record.v1'));
  const dueAfter = await page.evaluate(() => { const R = globalThis.RIVAL; R.Seat.forget(); return R.Seat.due(); });
  await page.evaluate(() => globalThis.RIVAL.Game.newRun()); await page.waitForTimeout(1500);
  const afterScene = (await state()).scene;
  await browser.close();

  let fails = 0; const check = (c, name) => { if (!c) { fails++; console.log('FAIL ' + name); } };
  check(done && !!rec0, 'the Kiln was played and recorded first');
  check(!errors.length, 'no page error: ' + errors[0]);
  check(JSON.stringify(due) === '[false,false,false,false,true]', 'the ending is due only when all four forms are beaten (' + JSON.stringify(due) + ')');
  check(opened === 'seat', 'the next run then opens in the seat (' + opened + ')');
  check(dueAfter === false && afterScene === 'fight', 'once played, the next run is an ordinary run again (' + dueAfter + ', ' + afterScene + ')');
  check(plan && plan.length === 3 && plan[0] === 'nave' && plan[1] === 'kiln' && plan[2] === 'seven', 'three rooms: the Nave, the room with the longest record, the arena (' + plan + ')');
  check(JSON.stringify(rooms) === JSON.stringify(plan), 'every room of the plan was played in order (' + rooms + ')');
  check(results && results.length === 3, 'the unmasking got a result for each room');
  check(liftLow !== null && liftLow < 0.05, 'letting go lets the mask settle back (lift ' + liftLow + ')');
  check(!!end && /^YOU HELD \d OF 3 ROOMS$/.test(end.head), 'the result card came: ' + (end && end.head));
  if (results) {
    const most = (() => { const e = JSON.parse(rec0).sum.end; let b = null; for (const k of ['kill', 'spare', 'betray']) if (e[k] > 0 && (b === null || e[k] > e[b])) b = k; return b; })();
    check(results[2].end === most, 'in the last room it does what the player did most across all runs (' + most + ', got ' + results[2].end + ')');
    const need = results.slice(0, 2).filter(r => r.end === 'kill' || r.end === 'spare').length;
    check(comeBack.length === need, 'you come back wounded after a kill and give the first blow after a mercy (' + comeBack.length + ' of ' + need + ')');
  }
  check(recB === rec1, 'the sitting left the record untouched');
  console.log('rooms ' + rooms.join(' > ') + '; ' + exchanges + ' exchanges; ' + secs + ' s with a bot tapping at once; results ' + JSON.stringify(results) + '; ' + (end && end.head) + ' / ' + (end && end.lines && end.lines[0]));
  console.log(fails ? fails + ' failed' : 'all checks passed');
  process.exit(fails ? 1 : 0);
})();
