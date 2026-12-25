// One step of a played fight 7, for a player who sees only the screen. The first call for a name starts a real
// browser that stays open in the background; every call does one thing with a real touch and films what follows
// until the game waits for you again.
//   node v2/tools/drive7.js <name> new <endings> [stage]     e.g. new FFSFSF     a new fight 7 from the six endings
//   node v2/tools/drive7.js <name> pick S|G|F                press that button
//   node v2/tools/drive7.js <name> tap [x y]                 tap the screen (cards, played scenes), in game pixels
//   node v2/tools/drive7.js <name> hold <ms> [x y]           keep a finger down
//   node v2/tools/drive7.js <name> look                      do nothing, film 3 seconds
//   node v2/tools/drive7.js <name> quit                      close the browser (always do this at the end)
// Output: DIR/<name>/NNN.jpg (a sheet of what happened, the last frame large) and one line of what the screen says.
// DIR is $P7 or /tmp/p7.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium, devices } = require('playwright');
const http = require('http'), { spawn } = require('child_process');
const argv = process.argv.slice(2), name = argv[0] || 'x';
const dir = path.join(process.env.P7 || '/tmp/p7', name), page0 = path.resolve(__dirname, '..', 'index.html');
let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 20000; const PORT = 21000 + h;
const ask = (args) => new Promise((res, rej) => { const r = http.request({ host: '127.0.0.1', port: PORT, method: 'POST', timeout: 60000 }, x => { let b = ''; x.on('data', d => b += d); x.on('end', () => res(b)); }); r.on('error', rej); r.end(JSON.stringify(args)); });
if (argv[1] !== '__serve') {
  (async () => {
    fs.mkdirSync(dir, { recursive: true });
    let up = true; try { await ask(['ping']); } catch (e) { up = false; }
    if (!up) { if (argv[1] === 'quit') { console.log('{"did":"quit"}'); return; } spawn(process.execPath, [__filename, name, '__serve'], { detached: true, stdio: 'ignore', env: process.env }).unref(); for (let i = 0; i < 60; i++) { await new Promise(r => setTimeout(r, 300)); try { await ask(['ping']); break; } catch (e) { /* not up yet */ } } }
    console.log(await ask(argv.slice(1)));
  })().catch(e => { console.log('DRIVER ERROR ' + (e && e.message)); process.exit(1); });
} else (async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(String(e && e.message || e)));
  const state = () => page.evaluate(() => {
    const R = globalThis.RIVAL, E = R.Engine, c = document.getElementById('game').getBoundingClientRect(), sc = R.Scenes.fight, run = R.Game.run || {}, sv = run.seven || {};
    const o = { scene: E.sceneName, W: E.W, H: E.H, box: { x: c.x, y: c.y, w: c.width, h: c.height }, stage: sv.n, over: !!run.over };
    if (E.sceneName === 'fight' && sc.F) {
      const V = sc.def.view ? sc.def.view(sc.F) : sc.F, hand = s => s.map(x => (x.spent ? '-' : '') + x.k).join(' ');
      o.picking = !!(sc.picking && !sc.cardLines); o.card = sc.cardLines || null; o.cover = !!sc.cover; o.line = sc.line || null; o.name = sc.def.name;
      o.you = { hp: V.p.hp, hand: hand(V.p.slots) }; o.he = { hp: V.r.hp, hand: hand(V.r.slots) }; o.legal = R.Rule.legal(sc.F, 'p'); o.handY = sc.handY; o.handH = sc.handH; o.turn = sc.F.turn;
    }
    if (E.sceneName === 'card') { const b = R.Scenes.card.b; o.btn = { x: b.x + b.w / 2, y: b.y + b.h / 2 }; o.card = [R.Scenes.card.a.head].concat(R.Scenes.card.a.lines || []); }
    return o;
  });
  let busy = Promise.resolve(), idle = Date.now();
  setInterval(() => { if (Date.now() - idle > 25 * 60000) process.exit(0); }, 30000);
  async function run(cmd, a1, a2, a3) {
    if (cmd === 'ping') return 'ok';
    if (cmd === 'quit') { setTimeout(() => process.exit(0), 100); return '{"did":"quit"}'; }
    const frames = [], snap = async () => frames.push(await page.screenshot({ type: 'jpeg', quality: 70 }));
    if (cmd === 'new') { await page.goto('file://' + page0 + '?fight=seven&endings=' + a1 + (a2 ? '&stage=' + a2 : '')); await page.evaluate(() => { try { localStorage.clear(); } catch (e) { /* none */ } }); await page.goto('file://' + page0 + '?fight=seven&endings=' + a1 + (a2 ? '&stage=' + a2 : '')); await page.waitForTimeout(500); }
    let s = await state();
    const P = (x, y) => [s.box.x + x / s.W * s.box.w, s.box.y + y / s.H * s.box.h];
    const touch = async (x, y, ms) => { const cdp = await ctx.newCDPSession(page), [px, py] = P(x, y); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: px, y: py }] }); const t0 = Date.now(); while (Date.now() - t0 < ms) { await page.waitForTimeout(250); await snap(); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
    let did = cmd;
    if (cmd === 'pick') {
      if (s.scene !== 'fight' || !s.picking) did = 'NOT DONE: the buttons are not lit now';
      else if (!s.legal.includes(a1)) did = 'NOT DONE: you have no ' + a1 + ' left';
      else await page.touchscreen.tap(...P({ S: 30, G: 90, F: 150 }[a1], s.handY + s.handH / 2));
    } else if (cmd === 'tap') {
      if (s.scene === 'card' && a1 === undefined) await page.touchscreen.tap(...P(s.btn.x, s.btn.y)); else await page.touchscreen.tap(...P(+(a1 || 90), +(a2 || 150)));
    } else if (cmd === 'hold') await touch(+(a2 || 90), +(a3 || 150), +(a1 || 1500));
    const t0 = Date.now(), max = cmd === 'look' ? 3000 : 20000; let still = 0, last = '';
    while (Date.now() - t0 < max) {
      await page.waitForTimeout(280); await snap(); s = await state();
      const waits = s.scene === 'card' || s.scene === 'title' || (s.scene === 'fight' && (s.picking || s.card)), key = JSON.stringify([s.scene, s.picking, s.card, s.line, s.cover]);
      still = key === last ? still + 1 : 0; last = key;
      if (cmd !== 'look' && waits && Date.now() - t0 > 700 && still >= 1) break;
      if (cmd !== 'look' && s.scene === 'fight' && !s.picking && still >= 14) break;
    }
    const n = fs.readdirSync(dir).filter(f => f.endsWith('.jpg')).length, out = path.join(dir, String(n).padStart(3, '0') + '.jpg');
    const pick = [], step = Math.max(1, Math.ceil((frames.length - 1) / 11)); for (let i = 0; i < frames.length - 1; i += step) pick.push(frames[i].toString('base64'));
    const lastB = frames[frames.length - 1].toString('base64'), sheet = await ctx.newPage();
    await sheet.setViewportSize({ width: 1500, height: 720 });
    await sheet.setContent('<body style="margin:0;background:#222;display:flex;gap:6px;align-items:flex-start"><div style="display:flex;flex-wrap:wrap;gap:4px;width:1080px">' + pick.map(b => '<img style="height:356px" src="data:image/jpeg;base64,' + b + '">').join('') + '</div><img style="height:720px" src="data:image/jpeg;base64,' + lastB + '"></body>');
    await sheet.waitForTimeout(150); await sheet.screenshot({ path: out, type: 'jpeg', quality: 72 }); await sheet.close();
    const waiting = s.scene === 'fight' && !s.picking && !s.card;
    return JSON.stringify({ did, sheet: out, scene: s.scene, stage: s.stage, place: s.name, buttons_lit: !!s.picking, card: s.card || undefined, line: s.line || undefined, you: s.you, he: s.he, can_throw: s.picking ? s.legal : undefined, waiting_for_a_touch_or_still_playing: waiting || undefined, run_over: s.over || undefined, errors: errors.length ? errors.slice(-3) : undefined });
  }
  http.createServer((q, r) => { let b = ''; q.on('data', d => b += d); q.on('end', () => { idle = Date.now(); busy = busy.then(() => run(...JSON.parse(b || '[]'))).then(x => r.end(x), e => r.end('DRIVER ERROR ' + (e && e.message))); }); }).listen(PORT, '127.0.0.1');
})();
