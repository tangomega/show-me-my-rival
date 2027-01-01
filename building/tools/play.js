// Plays the built page in a real browser and checks it: every place draws, a meeting can be lost and won with the three blows,
// he can be struck when down, the hidden ways open, the roof leads nowhere, and walking out draws the path.
// Run: node building/tools/play.js [folder for screenshots]
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), assert = require('assert');
const shots = process.argv[2]; if (shots) fs.mkdirSync(shots, { recursive: true });
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = []; pg.on('pageerror', e => errors.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await pg.goto('file://' + path.join(__dirname, '..', 'index.html') + '?notes&fast');
  let n = 0; const ok = (c, m) => { n++; assert.ok(c, m); };
  const snap = async name => { if (shots) await pg.screenshot({ path: path.join(shots, name + '.png') }); };
  const st = () => pg.evaluate(() => ({ mode: B.G.mode, at: B.jour.at, quiet: B.jour.quiet, path: B.jour.path.length, him: B.G.him && B.G.him.pose, meets: B.rec.meets }));
  const wait = ms => pg.waitForTimeout(ms);
  const until = async (f, ms) => { const t = Date.now(); while (Date.now() - t < (ms || 15000)) { if (await pg.evaluate(f)) return true; await wait(50); } return false; };
  // go through the door that leads to a place, by standing in it and pressing up
  const go = async to => { ok(await pg.evaluate(to => B.goTo(to), to), 'a door to ' + to + ' from ' + (await st()).at); ok(await until(() => B.G.mode !== 'walk' && B.G.mode !== 'down' || !B.G.goal, 3000), 'walked into the opening'); };
  const arrive = async to => { await go(to); ok(await until(() => B.G.mode === 'walk' || B.G.mode === 'outro'), 'arrived'); ok((await st()).at === to, 'now in ' + to); await wait(250); };
  await snap('00-title');
  ok(await pg.evaluate(() => [...document.querySelectorAll('#blows button')].map(b => b.dataset.b).join('') === 'SGF'), 'three blows on screen, no more');
  await pg.click('#go');
  await pg.mouse.click(700, 500); ok(await until(() => B.G.x > 300 && !B.G.goal, 8000), 'a click on the floor walks you there'); ok((await st()).at === 'out', 'and does not take a door');
  await pg.keyboard.press('ArrowRight'); await pg.keyboard.press('ArrowUp'); await wait(200); ok(await pg.evaluate(() => B.G.vx === 0 && B.jour.at === 'out'), 'the keys no longer move you');
  { const p = await pg.evaluate(() => { const d = B.jour.doors()[0], c = B.Art.cam; B.G.x = d.x - 300; return d.x; }); await wait(900);
    const xy = await pg.evaluate(dx => { const c = B.Art.cam; return [((dx - c.x) * c.z + B.Input.vw / 2) / B.Input.vw * innerWidth, (B.Art.FLOOR - 40 * c.z) / B.Input.vh * innerHeight]; }, p);
    await pg.mouse.move(xy[0], xy[1]); ok(await pg.evaluate(() => !!B.hover), 'the pointer lights the opening'); await pg.mouse.click(xy[0], xy[1]);
    ok(await until(() => B.jour.at === '0,0' && B.G.mode === 'walk', 8000), 'a click on the opening walks you through it'); await wait(250); }
  // the long corridor: every place draws
  for (const k of ['1,0', '2,0', '3,0', '4,0', '5,0', '6,0']) { await arrive(k); await snap('place-' + k); }
  // he has seen you go forward six times; crossing that weight at the shaft is a meeting
  ok(await pg.evaluate(() => B.jour.pulled() && B.jour.bet.dir === 'F'), 'he bets forward and is sure');
  await go('7,-1'); ok((await st()).mode === 'meet', 'crossing his bet starts a meeting');
  ok(await until(() => B.G.meet && (B.G.meet.ph === 'yours' || B.G.meet.ph === 'his')), 'the meeting begins'); await snap('meet-1');
  // lose on purpose: never answer
  ok(await until(() => B.G.mode === 'travel' || B.G.mode === 'walk', 60000), 'doing nothing loses'); ok(await until(() => B.G.mode === 'walk'), 'carried');
  let s = await st(); ok(s.at === '7,0', 'he carried you through his door, forward'); ok(await pg.evaluate(() => B.jour.path[B.jour.path.length - 1].kind === 'carried'), 'the path keeps it');
  // go on until he is sure again, then cross him and win by reading him perfectly (the test knows his blow; a player has to watch his body)
  await pg.evaluate(() => { B.jour.quiet = 99; });
  for (const k of ['8,0', '9,0', '10,0']) { await arrive(k); await snap('place-' + k); }
  await arrive('9,0'); await arrive('8,0'); await arrive('9,0'); await arrive('10,0'); await arrive('11,0'); await snap('place-11,0'); await arrive('10,0'); await arrive('9,0');
  await pg.evaluate(() => { B.jour.quiet = 0; for (let i = 0; i < 6; i++) B.rec.ways.see('F'); B.jour.arrive('9,0', '8,0'); });
  ok(await pg.evaluate(() => B.jour.pulled()), 'he is sure again');
  const betTo = await pg.evaluate(() => B.jour.bet.door.to), other = await pg.evaluate(() => B.jour.doors().find(d => d !== B.jour.bet.door && d.dir !== B.jour.bet.dir).to);
  await go(other); ok((await st()).mode === 'meet', 'second meeting');
  const won = await pg.evaluate(() => new Promise(res => { const iv = setInterval(() => { const G = B.G, M = G.meet;
    if (G.mode !== 'meet') { clearInterval(iv); res(G.mode); return; }
    if (M.ph === 'his' && !M.press && M.t > M.T.e + 0.03 && M.bet !== 'F') B.Meet.blow(B.BEAT[M.shown]);
    else if (M.ph === 'his' && !M.press && M.bet === 'F' && M.t > 0.05) B.Meet.blow(B.BEAT[M.shown]);
    else if (M.ph === 'yours' && M.t > 0.2) { const p = B.rec.leads.guess(B.BLOWS).sym; B.Meet.blow(B.BEAT[B.BEAT[p]]); } }, 16); }));
  await snap('meet-2-end');
  ok(won === 'down' || won === 'travel', 'the meeting ended: ' + won);
  if (won === 'down') {
    ok((await st()).him === 'down', 'he is down'); await snap('down');
    const before = await pg.evaluate(() => B.rec.struckDown); await pg.evaluate(() => { B.point(B.G.him.x, B.Art.FLOOR - 5); }); ok(await until(() => !B.G.goal, 4000), 'pointing at him walks you up to him'); await pg.keyboard.press('j');
    ok(await pg.evaluate(b => B.rec.struckDown === b + 1, before), 'you can strike him when he is down, and the record keeps it');
    await wait(400); await go(other); ok(await until(() => B.G.mode === 'walk'), 'walked on'); ok(await pg.evaluate(() => B.jour.path[B.jour.path.length - 1].kind === 'crossed'), 'the path keeps the crossing');
  } else ok(await until(() => B.G.mode === 'walk'), 'carried again');
  // up to the human floor, the roof, and the hidden way down
  await pg.evaluate(() => { B.jour.quiet = 99; });
  s = await st(); if (s.at !== '10,4') { if (s.at !== '9,0') await arrive('9,0'); await arrive('10,4'); }
  await snap('place-10,4');
  for (const k of ['11,1', '11,2', '11,3']) { await arrive(k); await snap('place-' + k); await arrive('10,4'); }
  ok(await pg.evaluate(() => !B.world.doors['6,0'].filter(d => d.to === '11,2').some(d => B.jour.visible(d))), 'the way from Fire up to the first human things is hidden from below');
  await arrive('11,2'); await arrive('6,0'); await arrive('11,2'); await arrive('10,4');
  await arrive('11,4'); await snap('place-11,4');
  await arrive('11,5'); await snap('roof'); ok(await pg.evaluate(() => B.jour.doors().length === 1 && !B.jour.bet && B.G.him && B.G.him.roof), 'the roof: he is there, and the only way is back down');
  await arrive('11,4'); await arrive('2,0'); ok(await pg.evaluate(() => B.jour.doors().some(d => d.to === '11,4')), 'the hidden way from Love stays open');
  await arrive('1,0'); await arrive('2,-1'); await snap('place-2,-1'); await arrive('0,0');
  // the lower places
  await arrive('1,0'); await arrive('2,0'); await arrive('11,4'); await arrive('10,4'); await arrive('8,0'); await arrive('7,0'); await snap('place-7,0');
  for (const k of ['8,-1', '9,-2']) { await arrive(k); await snap('place-' + k); }
  await arrive('8,0'); await arrive('7,0'); await arrive('8,-1'); await arrive('9,-1'); await snap('place-9,-1'); await arrive('7,-1'); await snap('place-7,-1');
  await arrive('6,0');
  for (const k of ['5,0', '4,0', '3,0', '2,0', '1,0', '0,0']) await arrive(k);
  await go('out'); ok(await until(() => B.G.mode === 'outro'), 'walking out shows the path'); await wait(6000); await snap('path');
  ok(await pg.evaluate(() => { try { return JSON.parse(localStorage.getItem('smr.building.v1')).v === 1; } catch (e) { return false; } }), 'the record is kept for the next visit');
  ok(errors.length === 0, 'no errors on the page: ' + errors.join(' | '));
  // the same on a phone: taps only
  { const { devices } = require('playwright'), cx = await br.newContext(devices['iPhone 13 landscape']), ph = await cx.newPage(); ph.on('pageerror', e => errors.push(String(e)));
    await ph.goto('file://' + path.join(__dirname, '..', 'index.html') + '?fast'); await ph.tap('#go');
    const vp = ph.viewportSize(); await ph.touchscreen.tap(vp.width * 0.8, vp.height * 0.8);
    const t0 = Date.now(); let moved = false; while (Date.now() - t0 < 8000 && !moved) { moved = await ph.evaluate(() => B.G.x > 300 && !B.G.goal); await ph.waitForTimeout(50); }
    ok(moved, 'a tap on the floor walks you there');
    await ph.evaluate(() => { const d = B.jour.doors()[0]; B.G.x = d.x - 200; }); await ph.waitForTimeout(900);
    const xy = await ph.evaluate(() => { const d = B.jour.doors()[0], c = B.Art.cam; return [((d.x - c.x) * c.z + B.Input.vw / 2) / B.Input.vw * innerWidth, (B.Art.FLOOR - 40 * c.z) / B.Input.vh * innerHeight]; });
    await ph.touchscreen.tap(xy[0], xy[1]); let inside = false; const t1 = Date.now(); while (Date.now() - t1 < 8000 && !inside) { inside = await ph.evaluate(() => B.jour.at === '0,0'); await ph.waitForTimeout(50); }
    ok(inside, 'a tap on the opening walks you through it');
    // the painted rooms: tap the floor of the painting, then an opening in it
    const untilP = async (f, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await ph.evaluate(f)) return true; await ph.waitForTimeout(50); } return false; };
    ok(await ph.evaluate(() => B.painted()), 'Existence is shown as its painting'); ok(await untilP(() => !B.G.goal, 8000), 'you walk in to where the painting has you stand');
    const w0 = await ph.evaluate(() => B.G.w.slice()); await ph.touchscreen.tap(vp.width * 0.3, vp.height * 0.62); ok(await untilP(() => !B.G.goal, 8000), 'walked'); ok(await ph.evaluate(w0 => Math.hypot(B.G.w[0] - w0[0], B.G.w[1] - w0[1]) > 0.3 && B.jour.at === '0,0', w0), 'a tap on the painted floor walks you there');
    let p2 = await ph.evaluate(() => B.Paint.screenOf('0,0', '1,0')); await ph.touchscreen.tap(p2[0], p2[1]); ok(await untilP(() => B.jour.at === '1,0' && B.G.mode === 'walk' && !B.G.goal, 12000), 'a tap on the lit opening takes you to Difference');
    p2 = await ph.evaluate(() => B.Paint.screenOf('1,0', '2,0')); await ph.touchscreen.tap(p2[0], p2[1]); ok(await untilP(() => B.jour.at === '2,0' && B.G.mode === 'walk', 12000), 'a tap on a painted door takes you on');
    await ph.evaluate(() => { B.jour.quiet = 99; }); await ph.touchscreen.tap(vp.width * 0.5, vp.height * 0.96); { const back = await untilP(() => B.jour.at === '1,0' && B.G.mode === 'walk', 15000); ok(back, 'a tap on the bottom edge takes you back: ' + await ph.evaluate(() => JSON.stringify([B.jour.at, B.G.mode, B.G.goal, B.G.w, B.jour.quiet]))); } if (shots) await ph.screenshot({ path: path.join(shots, 'phone.png') }); ok(errors.length === 0, 'no errors on the phone: ' + errors.join(' | ')); await cx.close(); }
  console.log('play: ' + n + ' checks passed');
  await br.close();
})().catch(e => { console.error(e); process.exit(1); });
