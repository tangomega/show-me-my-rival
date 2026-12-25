// SHOW ME MY RIVAL 2.0 - the three endings inside the real fight (the built page, a phone-sized screen, real touches).
//   node v2/tools/film_karma_scene.js [--out dir] [--blow S|G|F] [--endings SGF] [--fight kiln] [--after 6]
// He has 1 health from the start and is made to lose the first exchange to that blow. Shots every 0.45 s from the moment before
// the last blow on, as one sheet; --after n goes on through the fire into the next fight for n more shots.
'use strict';
const path = require('path'), fs = require('fs'), { chromium, devices } = require('playwright'), { execFileSync } = require('child_process');
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg('--out', '/tmp/karma-scene'), blow = arg('--blow', 'G'), past = arg('--endings', ''), fight = arg('--fight', 'kiln'), more = +arg('--after', 0);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), ctx = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(String(e && e.stack || e)));
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await page.waitForTimeout(600);
  const cdp = await ctx.newCDPSession(page), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const st = () => page.evaluate(() => { const R = RIVAL, E = R.Engine, c = document.getElementById('game').getBoundingClientRect(), sc = R.Scenes.fight, o = { scene: E.sceneName, W: E.W, H: E.H, box: { x: c.x, y: c.y, w: c.width, h: c.height } };
    if (E.sceneName === 'fight' && sc.F) { o.picking = sc.picking && !sc.cardLines; o.card = !!sc.cardLines; o.cover = !!sc.cover; o.handY = sc.handY; o.handH = sc.handH; o.over = !!sc.F.over; o.karma = R.Karma.playing(); o.hp = sc.F.p.hp; }
    if (E.sceneName === 'title') { const q = R.Scenes.title.b[0]; o.btn = { x: q.x + q.w / 2, y: q.y + q.h / 2 }; } if (E.sceneName === 'card') { o.head = R.Scenes.card.a.head; } return o; });
  const at = (s, x, y) => [s.box.x + x / s.W * s.box.w, s.box.y + y / s.H * s.box.h];
  let s = await st(); await page.touchscreen.tap(...at(s, s.btn.x, s.btn.y)); await page.waitForTimeout(500);
  await page.evaluate(({ blow, past, fight }) => { const R = RIVAL, run = R.Game.run, res = R.Rule.resolve, nf = R.Rule.newFight; run.endings = past.split('').filter(Boolean); run.marks = R.Karma.marks(run.endings); run.order = [fight, 'moon', 'seven'];
    R.Rule.newFight = function (o) { const F = nf.call(this, o); if (!run.fight) F.r.hp = 1; return F; };
    R.Rule.resolve = function (F, pm, rm) { if (!run.fight && !F.over && F === R.Scenes.fight.F) { const k = typeof pm === 'number' ? F.p.slots[pm].k : pm; if (k === blow) rm = { S: 'F', G: 'S', F: 'G' }[k]; } return res.call(this, F, pm, rm); }; R.Game.startFight(); }, { blow, past, fight });
  await page.waitForTimeout(600);
  let n = 0, shots = [], down = false, t0 = 0, left = more, pressed = 0; const x = { S: 30, G: 90, F: 150 }[blow];
  const shoot = async () => { const f = path.join(OUT, 'f' + String(n++).padStart(2, '0') + '.png'); await page.screenshot({ path: f }); shots.push(f); };
  for (let i = 0; i < 900 && n < +arg('--max', 70); i++) {
    s = await st(); const first = await page.evaluate(() => RIVAL.Game.run.fight === 0);
    if (!first) {                                         // the fire, and the next fight until he has spoken
      if (left-- <= 0) break; await shoot();
      if (s.scene === 'bookfire') { const q = await page.evaluate(() => { const b = RIVAL.Scenes.bookfire.b[0]; return [b.x + b.w / 2, b.y + b.h / 2]; }); await page.waitForTimeout(500); await page.touchscreen.tap(...at(s, ...q)); }
      else if (s.scene === 'card') { await page.waitForTimeout(500); await page.touchscreen.tap(...at(s, 90, s.H - 47)); }
      else if (s.card) await page.touchscreen.tap(...at(s, 90, 150));
      await page.waitForTimeout(400); continue;
    }
    if (!s.over) {
      if (s.card || s.cover) { await page.touchscreen.tap(...at(s, 90, 150)); await page.waitForTimeout(200); continue; }
      await shoot();
      if (s.picking && !pressed) { pressed = 1; await touch('touchStart', ...at(s, x, s.handY + s.handH / 2)); await page.waitForTimeout(900); await shoot(); await touch('touchEnd'); }      // a thumb that thinks about it
      await page.waitForTimeout(380); continue;
    }
    if (!t0) t0 = Date.now(); const t = (Date.now() - t0) / 1000;
    if (blow === 'G' && s.karma) { const want = t > 3.6 && !(t > 4.7 && t < 5.6); if (want && !down) { await touch('touchStart', ...at(s, 90, s.H - 47)); down = true; } if (!want && down) { await touch('touchEnd'); down = false; } }
    if (!s.karma && down) { await touch('touchEnd'); down = false; }
    await shoot(); await page.waitForTimeout(380);
  }
  const end = await page.evaluate(() => ({ scene: RIVAL.Engine.sceneName, endings: RIVAL.Game.run.endings, marks: RIVAL.Game.run.marks }));
  await b.close();
  try { execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(OUT, 'f%02d.png'), '-vf', 'scale=195:-1,tile=8x' + Math.ceil(shots.length / 8), '-frames:v', '1', path.join(OUT, 'sheet_' + blow + '.png')]); shots.forEach(f => fs.unlinkSync(f)); } catch (e) { console.log('no sheet: ' + e.message); }
  console.log(blow, JSON.stringify(end), shots.length + ' shots', errors.slice(0, 3).join(' | ')); process.exit(errors.length || end.endings[end.endings.length - 1] !== blow ? 1 : 0);
})();
