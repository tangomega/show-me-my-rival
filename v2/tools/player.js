// A seat for a test player who cannot hold a phone: replays a list of presses on the built page with real touches
// and a stepped clock, then says what is on the screen and saves a picture of it.
// Usage: node v2/tools/player.js --seed 7 --moves "S G F K S ..." [--shot out.png] [--fight hunt1] [--film dir]
//   S G F  the three buttons.   K  tap in a beating when it asks (leave it out to take the beating).
//   H      hold your thumb down (asked for when the screen asks for it); L  let go for a while.   1 2 3 4  a button at the fire, from the top.
// It stops with a picture (--shot) at each of those moments, and prints only what the screen shows.
// The same seed and the same moves always give the same fight. Cards are tapped away and their words are printed.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium, devices } = require('playwright');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const moves = (arg('--moves') || '').trim().split(/[\s,]+/).filter(Boolean).map(s => s.toUpperCase());
const seed = arg('--seed') || '1', fight = arg('--fight'), shot = arg('--shot'), film = arg('--film');
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 2 });
  const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page), errors = [], out = [];
  page.on('pageerror', e => errors.push(String(e && e.stack || e)));
  await page.clock.install({ time: new Date('2026-12-25T10:00:00Z') });
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?seed=' + seed + (fight ? '&fight=' + fight : ''));
  const run = ms => page.clock.runFor(ms);
  await run(600);
  const state = () => page.evaluate(() => {
    const R = globalThis.RIVAL, E = R.Engine, c = document.getElementById('game').getBoundingClientRect(), sc = R.Scenes.fight, Rule = R.Rule;
    const o = { scene: E.sceneName, W: E.W, H: E.H, box: { x: c.x, y: c.y, w: c.width, h: c.height } };
    if (E.sceneName === 'fight' && sc.F) {
      const F = sc.F; o.id = sc.def.id; o.name = sc.def.name; o.picking = sc.picking && !sc.cardLines; o.card = sc.cardLines; o.cover = !!sc.cover; o.line = sc.line; o.handY = sc.handY; o.handH = sc.handH;
      o.karma = !!(R.Karma && R.Karma.playing && R.Karma.playing()); o.turn = F.turn; o.over = F.over;
      o.you = { hp: F.p.hp, max: F.p.max }; o.he = { hp: F.r.hp, max: F.r.max }; o.pot = F.pot; o.room = F.room;
      o.buttons = ['S', 'G', 'F'].map(k => { const n = Rule.left(F, 'p', k), s = Rule.slotOf(F, 'p', k), his = Rule.left(F, 'r', k), tw = his && n ? Rule.tieWinner(F, k) : undefined;
        return (sc.brink && sc.brink[k] ? R.Karma.TEXT.name[k] + ' (the ' + R.NAME[k].toLowerCase() + ' sign)' : R.NAME[k]) + ': ' + (n ? n + ' left, hits ' + (Rule.weight(F, 'p', s) + F.pot) + (tw === undefined ? '' : ', tie: ' + (tw === 'p' ? 'yours' : tw === 'r' ? 'his' : 'next hit +' + F.cfg.tieStep)) : 'spent'); });
      const hs = ['S', 'G', 'F'].map(k => R.NAME[k] + ' ' + Rule.left(F, 'r', k)), hl = Rule.legal(F, 'r');
      o.his = hs.join(', ') + '; his next blow hits ' + (Rule.weight(F, 'r', Rule.slotOf(F, 'r', hl[0])) + F.pot);
      o.legal = Rule.legal(F, 'p'); o.steps = sc.def.id === 'hunt1' ? F.room.gap : undefined;
      o.book = R.Book && R.Book.pages && F.book ? R.Book.pages(F).map(p => 'page: your ' + R.NAME[p.k] + ' is written, his ' + R.NAME[p.a] + ' +' + p.bonus + ' (' + p.st + ')') : [];
      o.kick = sc.cover ? 'beating' : null;
    }
    if (E.sceneName === 'card') { const a = R.Scenes.card.a, b = R.Scenes.card.b; o.btn = { x: b.x + b.w / 2, y: b.y + b.h / 2 }; o.card = [a.head].concat(a.lines || []); o.end = !!(R.Game.run && R.Game.run.over); }
    if (E.sceneName === 'bookfire') { const b = R.Scenes.bookfire; o.fire = [b.head].concat(b.b.map(q => q.label + (q.sub ? ': ' + q.sub : ''))); o.fb = b.b.map(q => [q.x + q.w / 2, q.y + q.h / 2]); }
    if (E.sceneName === 'title') { const b = R.Scenes.title.b[0]; o.btn = { x: b.x + b.w / 2, y: b.y + b.h / 2 }; }
    return o;
  });
  const P = (s, x, y) => ({ x: s.box.x + x / s.W * s.box.w, y: s.box.y + y / s.H * s.box.h });
  const tap = async (s, x, y) => { const p = P(s, x, y); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }); await run(60); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await run(60); };
  let i = 0, guard = 0, lastLine = null, lastCard = '', frame = 0, stop = null, clock = 0;
  const snap = async () => { if (film) { fs.mkdirSync(film, { recursive: true }); await page.screenshot({ path: path.join(film, String(frame++).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 70 }); } };
  while (guard++ < 6000 && !stop) {
    const s = await state();
    if (s.line && s.line !== lastLine) { out.push('  ' + s.line + (s.you ? '   [you ' + s.you.hp + ', him ' + s.he.hp + ']' : '')); lastLine = s.line; }
    if (s.card && JSON.stringify(s.card) !== lastCard) { lastCard = JSON.stringify(s.card); out.push('CARD: ' + s.card.filter(Boolean).join(' | ')); await snap(); }
    if (s.scene === 'title') { await tap(s, s.btn.x, s.btn.y); await run(700); continue; }
    if (s.scene === 'card') { if (s.end) { stop = 'THE END of the first playable'; break; } await run(600); await tap(s, s.btn.x, s.btn.y); await run(700); continue; }
    if (s.scene === 'bookfire') { const n = +moves[i]; if (!(n >= 1 && n <= s.fb.length)) { stop = 'AT THE FIRE. ' + s.fire[0] + '\n' + s.fire.slice(1).map((t, j) => '  ' + (j + 1) + '  ' + t).join('\n'); break; } i++; await run(600); await tap(s, ...s.fb[n - 1]); await run(300); continue; }
    if (s.scene === 'fight') {
      if (s.karma) {
        const asks = await page.evaluate(() => RIVAL.Karma.asks());
        if (!asks) { await run(100); if (guard % 3 === 0) await snap(); continue; }
        if (moves[i] === 'L') { i++; out.push('(you let go)'); await run(1500); }
        else if (moves[i] === 'H') { i++; out.push('(you hold)'); const p = P(s, 90, s.handY + 40); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }); for (let k = 0; k < 30; k++) { await run(100); if (k % 6 === 0) await snap(); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await run(100); }
        else { stop = 'THE SCREEN ASKS YOU TO HOLD (H) ... or let go (L)'; break; }
        continue;
      }
      if (s.card) { await run(300); await tap(s, 90, 150); await run(200); continue; }
      if (s.cover) {
        const top = await page.evaluate(() => { const g = globalThis.RIVAL.Scenes.fight; return g.beatPhase || null; });
        if (top === 'top' && moves[i] === 'K') { i++; out.push('(you tap: kick)'); await tap(s, 90, 150); }
        await run(100); if (guard % 5 === 0) await snap(); continue;
      }
      if (s.picking) {
        if (i >= moves.length || !'SGF'.includes(moves[i])) { stop = 'YOUR TURN'; break; }
        if (!s.legal.includes(moves[i])) { stop = 'YOUR TURN (your ' + moves[i] + ' is spent, pick another; presses used so far: ' + i + ')'; break; }
        out.push('turn ' + (s.turn + 1) + ' in ' + s.name + ': you press ' + moves[i]);
        await tap(s, { S: 30, G: 90, F: 150 }[moves[i]], s.handY + s.handH / 2); i++;
        for (let k = 0; k < 5; k++) { await run(120); await snap(); }
        continue;
      }
    }
    await run(100); if (film && guard % 3 === 0) await snap();
  }
  const s = await state();
  console.log(out.join('\n'));
  console.log('\n== ' + (stop || 'stopped') + ' ==');
  if (s.scene === 'fight' && !s.over) {
    console.log(s.name + ', exchange ' + (s.turn + 1) + '. You ' + s.you.hp + ' of ' + s.you.max + ' health, him ' + s.he.hp + ' of ' + s.he.max + '.' + (s.pot ? ' Tie bonus waiting: +' + s.pot + '.' : '') + (s.steps !== undefined ? ' Steps between you: ' + s.steps + '.' : ''));
    console.log('His hand: ' + s.his); console.log('Your buttons:'); s.buttons.forEach(b => console.log('  ' + b)); s.book.forEach(b => console.log('  ' + b));
  }
  console.log('presses used: ' + i + ' of ' + moves.length);
  if (shot) await page.screenshot({ path: shot });
  if (errors.length) console.log('PAGE ERRORS:\n' + errors.slice(0, 5).join('\n'));
  await browser.close();
  process.exit(errors.length ? 1 : 0);
})();
