// SHOW ME MY RIVAL 2.0 - the three endings inside the real fight (the built page, a phone-sized screen, real touches).
//   node v2/tools/film_karma_scene.js [--out dir] [--blow S|G|F] [--endings SGF]
// The Rival is made to lose the first exchange to that blow. Shots every 0.45 s from the last blow on, as one sheet.
'use strict';
const path = require('path'), fs = require('fs'), { chromium, devices } = require('playwright'), { execFileSync } = require('child_process');
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg('--out', '/tmp/karma-scene'), blow = arg('--blow', 'G'), past = arg('--endings', '');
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
  await page.evaluate(({ blow, past }) => { const R = RIVAL, run = R.Game.run, res = R.Rule.resolve; run.endings = past.split('').filter(Boolean); run.marks = R.Karma.marks(run.endings);
    R.Rule.resolve = function (F, pm, rm) { if (!F.over && F === R.Scenes.fight.F) { const k = typeof pm === 'number' ? F.p.slots[pm].k : pm; if (k === blow) { F.r.hp = 1; rm = { S: 'F', G: 'S', F: 'G' }[k]; } } return res.call(this, F, pm, rm); }; }, { blow, past });
  let n = 0, shots = [], down = false, t0 = 0, cardAt = 0; const lets = blow === 'G';
  for (let i = 0; i < 400; i++) {
    s = await st();
    if (s.scene !== 'fight') { if (t0) break; await page.waitForTimeout(150); continue; }
    if (!s.over) { if (s.card || s.cover) await page.touchscreen.tap(...at(s, 90, 150)); else if (s.picking) await page.touchscreen.tap(...at(s, { S: 30, G: 90, F: 150 }[blow], s.handY + s.handH / 2)); await page.waitForTimeout(200); continue; }
    if (!t0) t0 = Date.now(); const t = (Date.now() - t0) / 1000;
    if (lets && s.karma) { const want = t > 3.2 && !(t > 4.3 && t < 5.2); if (want && !down) { await touch('touchStart', ...at(s, 90, s.H - 47)); down = true; } if (!want && down) { await touch('touchEnd'); down = false; } }
    if (!s.karma && down) { await touch('touchEnd'); down = false; }
    const f = path.join(OUT, 'f' + String(n++).padStart(2, '0') + '.png'); await page.screenshot({ path: f }); shots.push(f); await page.waitForTimeout(380);
    if (n > 30) break;
  }
  const end = await page.evaluate(() => ({ scene: RIVAL.Engine.sceneName, endings: RIVAL.Game.run.endings, marks: RIVAL.Game.run.marks }));
  await b.close();
  try { execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(OUT, 'f%02d.png'), '-vf', 'scale=195:-1,tile=8x' + Math.ceil(shots.length / 8), '-frames:v', '1', path.join(OUT, 'sheet_' + blow + '.png')]); shots.forEach(f => fs.unlinkSync(f)); } catch (e) { console.log('no sheet: ' + e.message); }
  console.log(blow, JSON.stringify(end), shots.length + ' shots', errors.slice(0, 3).join(' | ')); process.exit(errors.length || end.endings[end.endings.length - 1] !== blow ? 1 : 0);
})();
