// SHOW ME MY RIVAL - whole seventh fights, played in a real browser through the real scene.
//
//   node tools/test_fight7.js [--forms 2,3;6,5] [--verbose]
//
// Builds src/ into a temp file (index.html is not read or written) and opens it in Chromium with a stepped clock. For every
// pair of middle movements one fight 7 is played from the first card to the screen after it: key presses only, a scripted
// player that usually sees the answer (so the fights reach every movement) and sometimes does not.
//
// Asserts, for each fight: no page error and no console error; the buttons always come back (STALL_S of game time);
// when they light, the Rival's move is already in the stored save and what the scene shows is not more than the rules
// allow; a page reloaded at the buttons, in the middle of an exchange or in the middle of a transition comes back to the same
// sealed move or to the next movement; and tools/sim.js, given the same arrival, dice and picks, makes the same commits
// and gets the same result, blow for blow, up to the end of the fight and the brain the save keeps.
//
// Dice: a reloaded page draws new ones, which no replay could follow, so the test puts the old state back after a reload.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const cp = require('child_process');
const sim = require('./sim.js');
const HR = globalThis.RIVAL;

const T0 = Date.now(), URL0 = 'http://game.test/', STALL_S = 45, FRAME = 1000 / 30;
const verbose = process.argv.includes('--verbose');
const M = [2, 3, 5, 6, 7, 11, 12];
let PAIRS = [];                                                      // all 21 pairs, each order used about as often
M.forEach((a, i) => M.forEach((b, j) => { if (a < b) PAIRS.push((i + j) % 2 ? [b, a] : [a, b]); }));
PAIRS = PAIRS.map((p, i) => i % 3 ? p.concat(M.filter(x => p.indexOf(x) < 0)[i % 3]) : p);      // two of three have five stages, as a mixed run does
const fi = process.argv.indexOf('--forms');
if (fi > 0) PAIRS = process.argv[fi + 1].split(';').map(p => p.split(',').map(Number));

let checks = 0, fails = 0;
function okAt(at, c, msg) { checks++; if (!c) { fails++; if (fails <= 30) console.log('FAIL [' + at + '] ' + msg); } return !!c; }
function canon(v) { return Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.keys(v).sort().reduce((o, k) => { o[k] = canon(v[k]); return o; }, {}) : v; }
const J = v => JSON.stringify(canon(v));

// ------------------------------------------------------------------ recorder: the same code in the page and beside the sim
function install(R, log) {
  const state = d => ({ over: d.over, hp: [d.p.hp, d.r.hp], tension: d.tension, altar: JSON.parse(JSON.stringify(d.altar)) });
  const bc = R.Brain.create, rec = R.Run.record, af = R.Altar.finish, pp = R.Press7.play, po = R.Press7.out, rp = R.Red7.play, ro = R.Red7.out, kp = R.Knot7.play, ko = R.Knot7.out, ep = R.Echo7.play, eo = R.Echo7.out, hp = R.Heave7.play, sp = R.Shape7.play, wp = R.Weigh7.play;
  R.Brain.create = function () {
    const b = bc.apply(this, arguments), c = b.commit;
    b.commit = function (q) {
      const x = q.ctx || {}, rng = q.rng.state(), s = c.apply(this, arguments);
      log.push({ k: 'commit', phase: x.phase, turn: x.turn, rng, legalR: q.legalR.slice(), legalP: q.legalP.slice(), exploit: q.exploit, honesty: q.honestyBase, noTell: !!q.noTell, mimic: !!q.mimic, move: s.move, tell: s.tell });
      return s;
    };
    return b;
  };
  R.Run.record = function (run, meta, res, sealed) {
    const out = rec.apply(this, arguments), d = run.duel;
    log.push({ k: 'blow', phase: d.phase, turn: res.turn, pm: res.pm, rm: res.rm, seal: sealed.move, dmg: [res.dmgP, res.dmgR], state: state(d) });
    return out;
  };
  R.Altar.finish = function (duel) {
    const m = af.apply(this, arguments);
    log.push({ k: 'finish', phase: duel.phase, m });
    return m;
  };
  const pressed = (f, m) => function (duel) {                         // the storm's held blow, the row of the ruthless
    const phase = duel.phase, out = f.apply(this, arguments);
    log.push({ k: 'press', phase, m: m || out.pm, rm: out.rm || null, out: JSON.parse(JSON.stringify(out)), state: state(duel) });
    return out;
  };
  R.Press7.play = pressed(pp); R.Press7.out = pressed(po, 'B'); R.Red7.play = pressed(rp); R.Red7.out = pressed(ro, 'B'); R.Knot7.play = pressed(kp); R.Knot7.out = pressed(ko, 'B'); R.Echo7.play = pressed(ep); R.Echo7.out = pressed(eo, 'B'); R.Heave7.play = pressed(hp); R.Shape7.play = pressed(sp); R.Weigh7.play = pressed(wp);
  return () => { R.Brain.create = bc; R.Run.record = rec; R.Altar.finish = af; R.Press7.play = pp; R.Press7.out = po; R.Red7.play = rp; R.Red7.out = ro; R.Knot7.play = kp; R.Knot7.out = ko; R.Echo7.play = ep; R.Echo7.out = eo; R.Heave7.play = hp; R.Shape7.play = sp; R.Weigh7.play = wp; };
}

// ------------------------------------------------------------------ in the page
function pageInit() {                                                // before any script of the page
  let q = [];
  window.__ts = 0;
  window.requestAnimationFrame = f => { q.push(f); return q.length; };
  window.__one = ms => { window.__ts += ms; const a = q; q = []; a.forEach(f => f(window.__ts)); };
  window.__frames = 0;
}
function pageTools(src) {                                            // after the game has booted
  window.__log = [];
  (0, eval)('(' + src + ')')(RIVAL, window.__log);
  RIVAL.Game.brain = RIVAL.Brain.create(RIVAL.Game.brain.serialize());     // the boot made it before the recorder came
  const G = RIVAL.Game, E = RIVAL.Engine;
  window.__peek = () => (E.sceneName === 'duel' && RIVAL.Scenes.duel.peek()) || null;
  // Runs the clock until the buttons are live, the fight is over, or max seconds have passed.
  window.__until = (ms, max) => {
    let t = 0;
    for (;;) {
      const p = window.__peek(), s = E.sceneName;
      if (p && p.input) break;
      if (window.__began && s !== 'duel') return { gone: s, last: G.last && { won: G.last.won, land: !!G.last.land }, t: t / 1000, log: window.__log.splice(0), run: G.run && JSON.stringify(G.run) };
      if (t > max * 1000) return { stall: true, scene: s, phase: G.run && G.run.phase, log: window.__log.splice(0) };
      window.__one(ms); t += ms; window.__frames++;
      if (E.sceneName === 'duel') window.__began = true;
    }
    const p = window.__peek(), r = G.run, d = r.duel, key = Object.keys(localStorage).map(k => localStorage.getItem(k)).filter(v => v && v.indexOf('"run"') >= 0)[0];
    return { t: t / 1000, peek: p, pending: r.pending && JSON.parse(JSON.stringify(r.pending)), phase: d.phase, turn: d.turn, act: d.altar.act, hp: [d.p.hp, d.r.hp], rng: G.rng.state(),
             known: RIVAL.Altar.known(d), ask: d.altar.pick ? JSON.parse(JSON.stringify(d.altar.pick)) : null, press: d.altar.press || d.altar.red || d.altar.knot || d.altar.echo || d.altar.heave || d.altar.shape ? JSON.parse(JSON.stringify(d.altar.press || d.altar.red || d.altar.knot || d.altar.echo || d.altar.heave || d.altar.shape)) : null, tolls: RIVAL.Altar.tolls(d), play: d.altar.play ? JSON.parse(JSON.stringify(d.altar.play.seq[d.altar.play.i])) : null, saved: key ? JSON.parse(key).run : null, log: window.__log.splice(0) };
  };
  const pick = RIVAL.Scenes7.pick;                                      // which long scenes came, kept over a reload
  RIVAL.Scenes7.pick = function () { const q = pick.apply(this, arguments); if (q) sessionStorage.setItem('__scenes', (sessionStorage.getItem('__scenes') || '') + q.scene.id + ' '); return q; };
  window.__key = k => window.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
  window.__colours = () => {
    const c = document.getElementById('game'), n = document.createElement('canvas'); n.width = 90; n.height = 160;
    const g = n.getContext('2d'); g.drawImage(c, 0, 0, 90, 160);
    const d = g.getImageData(0, 0, 90, 160).data, s = new Set();
    for (let i = 0; i < d.length; i += 4) s.add(d[i] << 16 | d[i + 1] << 8 | d[i + 2]);
    return s.size;
  };
}

async function main() {
  const ok = (c, m) => okAt('all', c, m);
  let pw;
  try { pw = require('playwright'); } catch (e) {
    try { pw = require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')); } catch (x) { console.log('FAIL test_fight7 needs playwright with Chromium (npm i -g playwright): the scene was not tested'); process.exit(1); }
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fight7-')), file = path.join(dir, 'index.html');
  let browser = null;
  try {
    cp.execFileSync(process.execPath, [path.join(__dirname, 'build.js'), '--out', file], { stdio: 'ignore' });
    const html = fs.readFileSync(file, 'utf8');
    const arr = sim.runChain({ bot: 'adaptive', tag: 'adaptive', seed: 7100, idx: 0, runs: 60, unlocks: 'all', arrivals: PAIRS.length + 10, noTiming: true }).arrivals.filter(a => !HR.Karma.pure(a.run.scars));      // a pure route has its own fight, never one of these forms
    ok(arr.length > 0, 'the sim never reached duel 7');
    browser = await pw.chromium.launch();
    const cover = { acts: {}, reload: { buttons: 0, exchange: 0, transition: 0, string: 0, press: 0, ask: 0 }, ask: { p_yes: 0, p_no: 0, r_yes: 0, r_no: 0, page_yes: 0, page_no: 0 }, press: { won: 0, lost: 0, clash: 0, out: 0 }, won: 0, blows: 0, commits: 0, frames: 0, scenes: {} };
    const at = process.argv.indexOf('--at'); if (at > 0) { const i = +process.argv[at + 1]; await fight(browser, html, i, arr[i % arr.length], cover); console.log((fails ? 'FAILED ' + fails : 'ALL PASS') + ' - fight ' + i + ', ' + checks + ' checks'); process.exitCode = fails ? 1 : 0; return; }      // one of them, by its number
    let next = 0;                                                    // a page for every two fights, four at the most
    const lane = async () => { while (next < PAIRS.length) { const i = next++; await fight(browser, html, i, arr[i % arr.length], cover); } };
    await Promise.all(Array.from({ length: Math.min(4, Math.ceil(PAIRS.length / 2)) }, lane));
    const need = [...new Set((PAIRS.length > 1 ? [1, 8, 4] : cover.won ? [1, 4] : [1]).concat(...PAIRS))];
    need.forEach(id => ok(cover.acts[id] > 0, 'movement ' + id + ' was never played'));
    if (fi < 0) {
      ok(cover.won < PAIRS.length, 'no fight was lost');
      ok(cover.won >= 5, 'only ' + cover.won + ' of ' + PAIRS.length + ' fights reached the ending');
      ok(cover.ask.p_yes + cover.ask.p_no + cover.ask.r_yes + cover.ask.r_no > 0, 'nobody fell from the Scale'); ok(cover.ask.page_yes + cover.ask.page_no > 0, 'the Page never asked');
      Object.keys(cover.reload).forEach(k => ok(cover.reload[k] >= (k === 'press' || k === 'ask' ? 1 : 3), 'only ' + cover.reload[k] + ' reloads: ' + k));
    }
    console.log('fight 7 in the browser: ' + PAIRS.length + ' fights (middle movements ' + PAIRS.map(p => p.join('')).join(' ') + '), ' + cover.won + ' won, ' + cover.blows + ' exchanges and ' + cover.commits +
      ' commits equal to the sim, ' + cover.frames + ' frames; reloads at the buttons ' + cover.reload.buttons + ' (' + cover.reload.string + ' inside a string, ' + cover.reload.press + ' with a blow held), in an exchange ' + cover.reload.exchange + ', in a transition ' + cover.reload.transition + '; the held blow: ' + JSON.stringify(cover.press) + '; the questions: ' + JSON.stringify(cover.ask) + '; long scenes: ' + JSON.stringify(cover.scenes));
  } finally {
    if (browser) await browser.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
  console.log((fails ? 'FAILED ' + fails : 'ALL PASS') + ' - ' + checks + ' checks, ' + ((Date.now() - T0) / 1000).toFixed(1) + ' s');
  process.exit(fails ? 1 : 0);
}

async function fight(browser, html, idx, arrival, cover) {
  const form = [idx % 2 ? 8 : 1].concat(PAIRS[idx], 4), rng = HR.RNG.create(90001 + idx), log = [], errs = [];
  const run0 = JSON.parse(JSON.stringify(arrival.run)), diceAt = 0x1234567 + idx * 7919;
  run0.form7 = form; run0.pending = null; run0.duel = null; run0.phase = 1;
  const meta0 = HR.Run.defaultMeta();
  meta0.seenTutorial = true;
  HR.Run.UNLOCKS.forEach(u => { meta0.unlocked[u.id] = true; });
  meta0.altar.law = HR.Altar.LAWS.length; meta0.altar.seen = idx % 4;
  const where = 'form ' + form.join(''), ok = (c, m) => okAt(where, c, m), skill = idx % 5 === 4 ? 0.08 : 0.74;     // two of ten play badly
  const ctx = await browser.newContext({ viewport: { width: 180, height: 330 }, deviceScaleFactor: 1 }), page = await ctx.newPage();
  page.on('pageerror', e => errs.push(String(e && e.stack || e).slice(0, 300)));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
  await page.addInitScript(pageInit);
  await page.route('**/*', r => r.request().url() === URL0 ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort());
  const boot = async () => { await page.goto(URL0); await page.evaluate(pageTools, install.toString()); };
  const until = async () => { const s = await page.evaluate(([ms, max]) => window.__until(ms, max), [FRAME, STALL_S]); (s.log || []).forEach(x => log.push(x)); return s; };
  const reload = async () => {                                       // the page closes as it stands
    const left = await page.evaluate(() => ({ log: window.__log.splice(0), dice: RIVAL.Game.rng.state(), frames: window.__frames }));
    left.log.forEach(x => log.push(x)); cover.frames += left.frames;
    await boot();
    await page.evaluate(([dice, ms]) => { for (let i = 0; i < 20; i++) window.__one(ms); window.__resumable = RIVAL.Game.hasRun(); RIVAL.Game.startFlow(); RIVAL.Game.rng.setState(dice); }, [left.dice, FRAME]);
  };
  const step = n => page.evaluate(([n, ms]) => { for (let i = 0; i < n; i++) { window.__one(ms); window.__frames++; } }, [n, FRAME]);

  await boot();
  await page.evaluate(([run, brain, meta, dice]) => {
    const G = RIVAL.Game;
    G.run = run; G.meta = meta; G.brain = RIVAL.Brain.create(brain); G.rng = RIVAL.RNG.create(1); G.rng.setState(dice); G.save();
    RIVAL.Engine.go('duel', null, 0);
  }, [run0, arrival.brain, meta0, diceAt]);

  // One reload in every movement, and one inside the first string: the kind (0 at the buttons, 1 in an exchange, 2 in the
  // transition that follows) and the turn differ from fight to fight, so that every movement meets every kind.
  const kind = ph => (idx + ph) % 3, done = {}, plan = ph => ({ buttons: 1 + (idx + ph) % 3, exchange: 2 + (idx + ph) % 2 });
  let s, end = null, n = 0, last = null, colours = {};
  for (;;) {
    s = await until();
    if (s.stall) { ok(false, 'stall: no buttons for ' + STALL_S + ' s of game time (scene ' + s.scene + ', movement ' + s.phase + ')'); break; }
    if (s.gone) { end = s; break; }
    if (++n > 400) { ok(false, 'the fight does not end'); break; }
    const p = s.peek, tag = 'movement ' + s.act + ' turn ' + s.turn;
    cover.acts[s.act] = 1;
    ok(form[s.phase - 1] === s.act, tag + ': the scene plays another movement than the run drew');

    if (p.choosing) {                                                // the finisher, or the ending
      const open = ['S', 'G', 'F'].filter(m => p.legal[m]), m = open[rng.int(open.length)], ph = s.phase;
      ok(open.length >= 2 && !s.pending, tag + ': finishers ' + open.join(''));
      await page.evaluate(k => window.__key(k), m);
      if (p.choosing === 'fin' && kind(ph) === 2) {
        // The transition: the rules are done and saved in the frame of the choice, so a page closed anywhere in it
        // opens on the next movement.
        await step([2, 25, 60, 110][(idx + ph) % 4]);
        if (!await page.evaluate(() => { const q = window.__peek(); return !!(q && q.input); })) {
          await reload(); cover.reload.transition++;
          s = await until();
          if (ok(!s.stall && !s.gone, 'after movement ' + ph + ': a page reloaded in the transition ' + (s.stall ? 'stalls' : 'left the fight')))
            ok(s.phase === ph + 1 && s.turn === 1 && !s.peek.choosing && s.pending, 'after movement ' + ph + ': a page reloaded in the transition opens at movement ' + s.phase + ' turn ' + s.turn);
          else break;
          await turn(s);
          continue;
        }
      }
      continue;
    }
    await turn(s);
  }
  async function turn(s) {
    const p = s.peek, tag = 'movement ' + s.act + ' turn ' + s.turn + (s.press ? ' held at pose ' + s.press.n : ''), pl = plan(s.phase), k = s.known;
    if (s.ask) {                                                     // the Scale and the Page ask, and nothing is sealed
      ok(!s.pending && p.tell === null && !!p.legal.B && s.saved && J(s.saved.duel.altar.pick) === J(s.ask), tag + ': a question that is not stored, or that shows a stance');
      if (rng.next() < 0.4) {
        await reload(); cover.reload.ask++; const b = await until();
        if (!ok(!b.stall && !b.gone && J(b.ask) === J(s.ask) && J(b.hp) === J(s.hp) && b.turn === s.turn, tag + ': a page reloaded at the question found ' + J([b.ask, b.hp, b.turn]) + ' for ' + J([s.ask, s.hp, s.turn]))) return;
      }
      cover.ask[(s.ask.who || 'page') + (rng.next() < 0.5 ? (await page.evaluate(() => window.__key('b')), '_yes') : (await page.evaluate(() => window.__key('g')), '_no'))]++;
      return;
    }
    // Sealed, stored, and not on the screen.
    if (!ok(s.pending && s.pending.sealed && s.pending.turn === s.turn && s.pending.phase === s.phase, tag + ': the buttons lit before the Rival had sealed')) return;
    ok(s.saved && J(s.saved.pending) === J(s.pending), tag + ': the sealed move is not in the stored save');
    const sealed = s.pending.sealed, y = s.play;                      // the recital: a blow of yours comes without its stance, unless its challenge was met
    const shown = s.press ? true : y ? !(['S', 'G', 'F'].indexOf(y.blow) >= 0 && y.blow === sealed.move) || !!y.met : k.n ? k.shown[k.i] : !s.tolls && sealed.shown !== false;
    ok(p.tell === (shown ? sealed.tell : null), tag + ': the stance on screen is ' + p.tell + ', the rules show ' + (shown ? sealed.tell : 'none'));
    ok(!('move' in p) && !('sealed' in p) && (s.press || k.out.indexOf(sealed.move) >= 0), tag + ': what the scene tells about the seal');
    if (!colours[s.act]) { colours[s.act] = await page.evaluate(() => window.__colours()); ok(colours[s.act] >= 8, tag + ': the canvas shows only ' + colours[s.act] + ' colours'); }

    const inString = !s.press && k.n > 0 && k.i > 0 && !done.s, held = s.press && !done.p;
    ok((!!s.press && s.press.carry === undefined && s.press.half === undefined) === !!p.legal.B, tag + ': the button to break off is ' + (p.legal.B ? 'there without' : 'missing with') + ' a held blow');      // carry: the house of the Toll, half: the shapes of the Thief. Nobody can leave those
    if ((kind(s.phase) === 0 && !done['b' + s.phase] && s.turn >= pl.buttons) || inString || held) {
      if (held) { done.p = 1; cover.reload.press++; }
      done['b' + s.phase] = 1; if (inString) { done.s = 1; cover.reload.string++; }
      await reload(); cover.reload.buttons++;
      const b = await until();
      if (!ok(!b.stall && !b.gone && b.pending, tag + ': a page reloaded at the buttons does not come back to them')) return;
      ok(J(b.pending) === J(s.pending) && b.turn === s.turn && b.phase === s.phase && J(b.hp) === J(s.hp) && J(b.press) === J(s.press), tag + ': a page reloaded at the buttons found another turn or another sealed move');
      ok(b.peek.tell === p.tell && ['S', 'G', 'F', 'B'].every(m => !!b.peek.legal[m] === !!p.legal[m]), tag + ': a page reloaded at the buttons shows another stance or other buttons ' + J(p) + ' ' + J(b.peek));
    }
    const open = ['S', 'G', 'F'].filter(m => p.legal[m]), win = { S: 'G', G: 'F', F: 'S' }[sealed.move];
    const m = s.press && rng.next() < 0.2 ? 'B' : rng.next() < skill && open.indexOf(win) >= 0 ? win : open[rng.int(open.length)];
    if (s.press) cover.press[m === 'B' ? 'out' : m === win ? 'won' : m === sealed.move ? 'clash' : 'lost']++;
    await page.evaluate(x => window.__key(x), m);
    if (kind(s.phase) === 1 && !done['x' + s.phase] && s.turn >= pl.exchange) {             // the blow is resolved and saved, its picture is not finished
      done['x' + s.phase] = 1;
      await step(6 + (idx * 5 + s.phase * 3) % 14);
      const st = await page.evaluate(() => { const r = RIVAL.Game.run, d = r && r.duel; return { live: !!(window.__peek() || {}).input, turn: d && d.turn, over: d && d.over }; });
      if (!st.live && !st.over) { await reload(); cover.reload.exchange++; }
    }
  }

  // ---- the end, and the same fight in the simulator
  ok(errs.length === 0, 'page errors: ' + errs.slice(0, 3).join(' | '));
  if (end) {
    const blows = log.filter(x => x.k === 'blow'), finishers = log.filter(x => x.k === 'finish').map(x => x.m), won = !!(end.last && end.last.won);
    ok(end.last && end.gone === (end.last.land ? 'where' : won ? 'victory' : 'death'), 'the screen after the fight is ' + end.gone + ' after ' + J(end.last));
    if (won) cover.won++;
    const slog = [], undo = install(HR, slog);
    try {
      const out = sim.runChain({ bot: 'script', tag: 'fight7', seed: 0, idx: 0, runs: 1, unlocks: 'natural', meta: meta0, from: [{ run: run0, brain: arrival.brain }], noTiming: true,
        script: { runs: [{ seed: run0.seed, now: 1.7e12, finishNow: 1.7e12 + 3e5, boss: 'unmasked', form, wheel: run0.wheel7, lead: run0.lead7, law: run0.law, relicId: run0.relicId || null, rngState: diceAt, moves: blows.map(x => x.pm), presses: log.filter(x => x.k === 'press').map(x => x.m), drafts: [], finishers }] } });
      ok(out.stats.wins === (won ? 1 : 0), 'the sim ' + (out.stats.wins ? 'won' : 'lost') + ' the fight the scene ' + (won ? 'won' : 'lost'));
    } catch (e) { ok(false, 'the sim cannot replay the fight: ' + (e && e.message)); } finally { undo(); }
    let k = 0;
    while (k < Math.max(log.length, slog.length) && J(log[k]) === J(slog[k])) k++;
    ok(k === log.length && k === slog.length, 'scene and sim part at record ' + k + ' of ' + log.length + '/' + slog.length + ': scene ' + J(log[k] || null).slice(0, 420) + ' sim ' + J(slog[k] || null).slice(0, 420));
    cover.blows += blows.length; cover.commits += log.filter(x => x.k === 'commit').length;
    if (verbose) console.log(where + ': ' + (won ? 'won' : 'lost') + ' in ' + blows.length + ' exchanges, ' + ((Date.now() - T0) / 1000).toFixed(1) + ' s');
  }
  (await page.evaluate(() => (sessionStorage.getItem('__scenes') || '').split(' ').filter(Boolean))).forEach(id => { cover.scenes[id] = (cover.scenes[id] || 0) + 1; });
  cover.frames += await page.evaluate(() => window.__frames);
  await ctx.close();
}

main().catch(e => { console.log('FAIL test_fight7: ' + (e && e.stack || e)); process.exit(1); });
