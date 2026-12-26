// Plays one step of the duel in a real browser with real touches and fails on any page error.
// Usage: node v2/tools/test_duel_play.js [step 1..7] [--cut] [--shots dir]
// It taps a random legal button, taps cards away, and at his fall holds the thumb (or, with --cut, lifts it).
'use strict';
const path = require('path'), fs = require('fs');
const { chromium, devices } = require('playwright');
const step = +(process.argv[2] || 1), cut = process.argv.includes('--cut'), si = process.argv.indexOf('--shots'), shots = si > 0 ? process.argv[si + 1] : null;
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: shots ? 2 : 1 });
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(String(e && e.stack || e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?plain&fight=duel' + step + 'p');
  await page.waitForTimeout(600);
  let n = 0; const snap = async name => { if (shots) { fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, String(n++).padStart(2, '0') + '-' + name + '.png') }); } };
  const state = () => page.evaluate(() => { const R = globalThis.RIVAL, E = R.Engine, sc = R.Scenes.fight, c = document.getElementById('game').getBoundingClientRect();
    const o = { scene: E.sceneName, W: E.W, H: E.H, box: { x: c.x, y: c.y, w: c.width, h: c.height } };
    if (E.sceneName === 'fight' && sc.F) { o.soot = !!sc.stage.soot; o.deeds = R.Duel.deeds && R.Duel.deeds(); o.picking = sc.picking && !sc.cardLines; o.card = !!sc.cardLines; o.legal = R.Rule.legal(sc.F, 'p'); o.handY = sc.handY; o.handH = sc.handH; o.turn = sc.F.turn; o.hp = [sc.F.p.hp, sc.F.r.hp]; o.over = sc.F.over; o.pick = R.Duel.picking(sc); o.btn = R.Duel.buttons(sc); o.thumb = R.Duel.thumbing(); o.room = sc.F.room; o.line = sc.line; }
    return o; });
  const tap = (s, x, y) => page.touchscreen.tap(s.box.x + x / s.W * s.box.w, s.box.y + y / s.H * s.box.h);
  const t0 = Date.now(); let deed = null, soot = false, over = null, thumbs = 0, picks = 0, lets = 0, owns = 0, lines = [], lastTurn = -1;
  while (Date.now() - t0 < 280000) {
    const s = await state();
    if (s.soot) soot = true;
    if (s.scene !== 'fight') { over = over || 'left the fight'; break; }
    if (s.line && lines[lines.length - 1] !== s.line) lines.push(s.line);
    if (s.deeds) { await snap('kneels'); const b = s.deeds[Math.floor(Math.random() * 3)]; deed = b.id; await tap(s, b.x + 20, b.y + 10); await page.waitForTimeout(3000); await snap('deed'); await page.waitForTimeout(9000); await snap('after'); break; }
    if (s.over && step === 4 && s.over.winner === 'p') { over = s.over; await page.waitForTimeout(400); continue; }
    if (s.over) { over = s.over; await page.waitForTimeout(600); await snap('over'); break; }
    if (s.thumb === 'r') {
      thumbs++; await snap('he-is-down');
      const cdp = await ctx.newCDPSession(page), x = s.box.x + s.box.w / 2, y = s.box.y + s.box.h / 2;
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      await page.waitForTimeout(cut ? 500 : 1200); await snap('holding');
      if (cut) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(600); await snap('lifted'); await page.waitForTimeout(1500); }
      else { await page.waitForTimeout(1600); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
      await cdp.detach(); await page.waitForTimeout(400); continue;
    }
    if (s.thumb === 'p') { await snap('you-are-down'); await page.waitForTimeout(1500); continue; }
    if (s.pick) { await snap('choose'); const b = s.pick[Math.floor(Math.random() * s.pick.length)]; picks++; await tap(s, b.x + b.w / 2, b.y + b.h / 2); await page.waitForTimeout(350); continue; }
    if (s.picking && s.btn && s.btn.let && Math.random() < 0.6) { await snap('letgo'); lets++; await tap(s, s.btn.let.x + 10, s.btn.let.y + 7); await page.waitForTimeout(250); continue; }
    if (s.picking && s.btn && s.btn.own && Math.random() < 0.3) { await snap('own'); owns++; await tap(s, s.btn.own.x + 10, s.btn.own.y + 7); await page.waitForTimeout(250); }
    if (s.card) { await snap('card'); await tap(s, 90, 150); await page.waitForTimeout(350); continue; }
    if (s.picking) { if (s.turn !== lastTurn && (s.turn === 1 || s.turn === 4)) await snap('turn' + s.turn); lastTurn = s.turn; const k = s.legal[Math.floor(Math.random() * s.legal.length)]; await tap(s, { S: 30, G: 90, F: 150 }[k], s.handY + s.handH / 2); }
    await page.waitForTimeout(250);
  }
  const s = await state(); if (!soot) { console.log('the old flat stage was playing, not the one of soot and bone'); process.exitCode = 1; }
  console.log('step ' + step + (cut ? ' (cut)' : '') + ': ' + JSON.stringify(over) + ' thumbs ' + thumbs + ' chosen ' + picks + ' let go ' + lets + ' own ' + owns + ' deed ' + deed + ' room ' + JSON.stringify(s.room || {}));
  console.log(lines.slice(0, 14).join('\n'));
  await browser.close();
  if (errors.length) { console.log('PAGE ERRORS\n' + errors.join('\n')); process.exit(1); }
  if (!over || over === 'left the fight' && !thumbs) { console.log('the fight did not end'); process.exit(1); }
  console.log('ok');
})();
