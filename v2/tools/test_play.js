// Plays the built 2.0 page in a real browser on a phone-sized screen with real taps, to the end of the first
// playable, and fails on any page error. Usage: node v2/tools/test_play.js [--shots <dir>] [--fight hunt1] [--max <fights>]
// It taps a random legal button each turn, taps cards away and taps in the beating. The clock is the browser's own.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium, devices } = require('playwright');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const shots = arg('--shots'), fight = arg('--fight'), maxSec = +(arg('--sec') || (fight ? 240 : 1500));
(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: shots ? 2 : 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e && e.stack || e)));
  page.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/GL Driver Message/.test(m.text())) errors.push(m.type() + ': ' + m.text()); });
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + (fight ? '?fight=' + fight : ''));
  await page.waitForTimeout(700);
  let n = 0;
  const snap = async name => { if (shots) { fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, String(n++).padStart(2, '0') + '-' + name + '.png') }); } };
  const state = () => page.evaluate(() => {
    const R = globalThis.RIVAL, E = R.Engine, c = document.getElementById('game').getBoundingClientRect(), sc = R.Scenes.fight;
    const o = { scene: E.sceneName, W: E.W, H: E.H, box: { x: c.x, y: c.y, w: c.width, h: c.height }, run: R.Game.run && { fight: R.Game.run.fight, over: R.Game.run.over, rises: R.Game.run.rises } };
    if (E.sceneName === 'fight' && sc.F) { o.karma = !!(R.Karma && R.Karma.playing && R.Karma.playing()); o.picking = sc.picking && !sc.cardLines; o.card = !!sc.cardLines; o.cover = !!sc.cover; o.legal = R.Rule.legal(sc.F, 'p').filter(function (k) { return R.Rule.left(sc.F, 'p', k) > 0 || Math.random() < 0.15; }); if (!o.legal.length) o.legal = R.Rule.legal(sc.F, 'p'); o.handY = sc.handY; o.handH = sc.handH; o.turn = sc.F.turn; o.hp = [sc.F.p.hp, sc.F.r.hp]; o.id = sc.def.id; o.over = sc.F.over; }
    if (E.sceneName === 'card') { const b = R.Scenes.card.b; o.btn = { x: b.x + b.w / 2, y: b.y + b.h / 2 }; o.head = R.Scenes.card.a.head; }
    if (E.sceneName === 'bookfire') { const bs = R.Scenes.bookfire.b, b = bs[Math.floor(Math.random() * bs.length)]; o.btn = { x: b.x + b.w / 2, y: b.y + b.h / 2 }; }
    if (E.sceneName === 'title') { const b = R.Scenes.title.b[0]; o.btn = { x: b.x + b.w / 2, y: b.y + b.h / 2 }; }
    return o;
  });
  const tap = async (s, x, y) => page.touchscreen.tap(s.box.x + x / s.W * s.box.w, s.box.y + y / s.H * s.box.h);
  const t0 = Date.now(), seen = {}; let last = '', done = false, turns = 0, log = [];
  while (Date.now() - t0 < maxSec * 1000 && !done) {
    const s = await state(), key = s.scene + (s.id || '') + (s.card ? 'card' : '') + (s.cover ? 'cover' : '') + (s.head || '');
    if (key !== last) { if (!seen[key]) { seen[key] = 1; await page.waitForTimeout(350); await snap(key.replace(/[^a-z0-9]+/gi, '_')); } last = key; log.push(key); }
    if (s.scene === 'title') await tap(s, s.btn.x, s.btn.y);
    else if (s.scene === 'bookfire') { await page.waitForTimeout(500); await tap(s, s.btn.x, s.btn.y); }
    else if (s.scene === 'card') { if (s.run && s.run.over) { done = true; break; } await page.waitForTimeout(500); await tap(s, s.btn.x, s.btn.y); }
    else if (s.scene === 'fight') {
      if (s.picking) { const k = s.legal[Math.floor(Math.random() * s.legal.length)], x = { S: 30, G: 90, F: 150 }[k]; if (turns === 2 || turns === 7) await snap('turn' + turns + '_' + s.id); await tap(s, x, s.handY + s.handH / 2); turns++; }
      else if (s.karma) { const cdp = await ctx.newCDPSession(page), x = s.box.x + s.box.w / 2, y = s.box.y + (s.handY + s.handH / 2) / s.H * s.box.h;      // a mercy asks for a held thumb; held through a kill it does nothing
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await page.waitForTimeout(2800); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await cdp.detach(); }
      else if (s.card || s.cover) await tap(s, 90, 150);
    }
    await page.waitForTimeout(140);
  }
  await snap('end');
  const s = await state();
  console.log('scenes: ' + log.join(' > '));
  console.log('exchanges tapped: ' + turns + ', ended: ' + done + ', seconds: ' + Math.round((Date.now() - t0) / 1000) + ', last state: ' + JSON.stringify({ scene: s.scene, run: s.run, hp: s.hp, turn: s.turn }));
  if (errors.length) { console.log('PAGE ERRORS:\n' + errors.slice(0, 10).join('\n')); }
  await browser.close();
  process.exit(errors.length || !done ? 1 : 0);
})();
