// Plays the Cruel in the built page and saves stills of its played moments: the unmasking, the offer, a wound
// handed over, a wound taken. Fails on any page error.  node v2/tools/film_cruel.js <dir> [query, e.g. fight=seven&endings=SFSSFS]
'use strict';
const path = require('path'), fs = require('fs');
const { chromium, devices } = require('playwright');
(async () => {
  const dir = process.argv[2] || path.join(__dirname, 'out', 'cruel'), q = process.argv[3] || 'fight=cruel', maxSec = +(process.argv[4] || 150);
  fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch(), ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 2 }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(String(e && e.stack || e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?' + q);
  await page.waitForTimeout(600);
  const state = () => page.evaluate(() => {
    const R = globalThis.RIVAL, E = R.Engine, c = document.getElementById('game').getBoundingClientRect(), sc = R.Scenes.fight, o = { scene: E.sceneName, W: E.W, H: E.H, box: { x: c.x, y: c.y, w: c.width, h: c.height } };
    if (E.sceneName === 'fight' && sc.F) { o.cruel = sc.F.sentence === 'cruel'; o.open = !!(sc.F.room && sc.F.room.open); o.picking = sc.picking && !sc.cardLines; o.card = !!sc.cardLines; o.cover = !!sc.cover; o.legal = R.Rule.legal(sc.F, 'p'); o.handY = sc.handY; o.handH = sc.handH; o.up = sc.stage.st && sc.stage.st.he ? sc.stage.st.he.up : 7; o.turns = sc.F.room && sc.F.room.turns; o.hp = [sc.F.p.hp, sc.F.r.hp]; o.name = sc.def.name; o.karma = !!(R.Karma && R.Karma.playing && R.Karma.playing()); }
    if (E.sceneName === 'card') { const b = R.Scenes.card.b; o.btn = { x: b.x + b.w / 2, y: b.y + b.h / 2 }; o.head = R.Scenes.card.a.head; }
    if (E.sceneName === 'title') { const b = R.Scenes.title.b[0]; o.btn = { x: b.x + b.w / 2, y: b.y + b.h / 2 }; }
    return o;
  });
  const tap = (s, x, y) => page.touchscreen.tap(s.box.x + x / s.W * s.box.w, s.box.y + y / s.H * s.box.h);
  const shot = n => page.screenshot({ path: path.join(dir, n + '.png') });
  const hold = async (s, ms, snapAt) => { const cdp = await ctx.newCDPSession(page), x = s.box.x + s.box.w / 2, y = s.box.y + s.box.h * 0.5; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); if (snapAt) { await page.waitForTimeout(snapAt); await shot('offer-held'); } await page.waitForTimeout(ms); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await cdp.detach(); };
  const t0 = Date.now(), got = {}, log = []; let offers = 0, cards = 0, names = {};
  while (Date.now() - t0 < maxSec * 1000) {
    const s = await state();
    if (s.name && !names[s.name]) { names[s.name] = 1; log.push(s.name); }
    if (s.scene === 'title') await tap(s, s.btn.x, s.btn.y);
    else if (s.scene === 'card') { log.push('card ' + s.head); if (++cards >= 3 || /DOWN|OVER|END/.test(s.head || '')) break; await page.waitForTimeout(400); await tap(s, s.btn.x, s.btn.y); }
    else if (s.scene === 'fight') {
      if (s.cruel && s.open && s.cover && !s.card) {
        offers++; await page.waitForTimeout(250);
        if (!got.offer) { got.offer = 1; await shot('offer'); }
        if (offers % 2) { await hold(s, 700, got.held ? 0 : 500); got.held = 1; await page.waitForTimeout(500); if (!got.gave) { got.gave = 1; await shot('gave'); } await page.waitForTimeout(1300); if (!got.dark) { got.dark = 1; await shot('dark-turn'); } }
        else { await tap(s, 90, 150); await page.waitForTimeout(300); if (!got.took) { got.took = 1; await shot('took'); } }
      } else if (s.picking) { if (!got.turn && s.cruel) { got.turn = 1; await shot('turn'); } const k = s.legal[Math.floor(Math.random() * s.legal.length)]; await tap(s, { S: 30, G: 90, F: 150 }[k], s.handY + s.handH / 2); if (s.cruel && !got.hit) { await page.waitForTimeout(520); got.hit = 1; await shot('exchange'); } }
      else if (s.karma) await hold(s, 2800, 0);
      else if (s.card) await tap(s, 90, 150);
      else if (s.cover) { if (s.cruel && s.up > 2.2 && s.up < 4 && !got.un) { got.un = 1; await shot('unmasking'); } if (s.cruel && s.up >= 7 && !got.un2) { got.un2 = 1; await page.waitForTimeout(500); await shot('unmasked'); } await tap(s, 90, 150); }
    }
    await page.waitForTimeout(120);
  }
  console.log(log.join(' > ')); console.log('offers ' + offers + ', stills ' + Object.keys(got).join(' '));
  if (errors.length) console.log('PAGE ERRORS:\n' + errors.slice(0, 8).join('\n'));
  await browser.close(); process.exit(errors.length ? 1 : 0);
})();
