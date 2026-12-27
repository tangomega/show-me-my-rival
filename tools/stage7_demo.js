// Dev-only: watches the seventh fight's choreography (src/scenes/_stage7.js). Steps the real engine by hand in a headless
// browser and writes contact sheets of the arena, 30 frames a second, to tools/out/stage7/.
//   (OLDART=1 in front: without the new clips and arenas, to exercise the fallbacks)
//   node tools/stage7_demo.js act 1|2|3|4        a running fight of that act (tells, exchanges, a string)
//   node tools/stage7_demo.js v S:catch [act] [side]      one variant (side p|r), cells S G F SS GG FF
//   node tools/stage7_demo.js cell S [act] [side]         every variant of a cell, one after another
//   node tools/stage7_demo.js enter|finish|trans|end|defeat|posture|stagger|breath [arg] [act]
//   node tools/stage7_demo.js check              coverage, no repeats, durations, one hit() each, on screen, cost
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..'), out = path.join(__dirname, 'out', 'stage7');
const FILES = ['core/rng', 'core/save', 'art/palette', 'art/pix', 'art/font', 'art/sprites', 'art/icons', 'art/backgrounds', 'art/arena7', 'art/arena7b', 'art/ui', 'art/fx', 'core/engine', 'scenes/_stage7'];

// everything below runs in the page
function harness() {
  const R = window.RIVAL, E = R.Engine;
  let raf = null, now = 1000;
  window.requestAnimationFrame = f => { raf = f; return 1; };
  let st = null;
  E.scene('demo', {
    enter() { st = window.st = R.Stage.create({ sfx(n) { window.snd.push(n); }, getFloorY: () => E.lay.floorY, getArena: () => ({ y: E.lay.arenaY, h: E.lay.arenaH }) }); },
    update(dt) { st.update(dt); }, draw(g) { st.draw(g); }
  });
  window.snd = [];
  E.init(document.getElementById('game')); Object.defineProperty(document, 'visibilityState', { get: () => 'visible' });
  E.start(); E.paused = false; E.go('demo', null, 0);
  const tick = window.tick = ms => { now += ms; const f = raf; raf = null; E.paused = false; f(now); };
  for (let i = 0; i < 4; i++) tick(16);
  const BEATS = { S: 'F', G: 'S', F: 'G' };
  const mk = window.mk = (pm, rm, o) => { o = o || {}; const w = pm === rm ? null : BEATS[pm] === rm ? 'p' : 'r', dm = o.dmg === undefined ? { S: 3, G: 2, F: 2 } : null, d = dm ? dm[w === 'p' ? pm : rm] : o.dmg;
    return { pm, rm, clash: !w, winner: w, dmgP: w === 'r' ? d : 0, dmgR: w === 'p' ? d : 0, guardBreak: w && (w === 'p' ? pm : rm) === 'F' ? (w === 'p' ? 'r' : 'p') : null, over: o.fatal ? w : null, events: o.rup ? [{ t: 'rupture' }] : [] }; };
  window.runCo = (gen, onFrame, max) => { const c = E.co(gen); let n = 0; while (!c.done && n < (max || 1200)) { tick(1000 / 60); n++; if (onFrame) onFrame(n); } return n; };
  window.shots = null;
  window.film = { cv: null, g: null, n: 0, cols: 8, cap: 0 };
  window.startFilm = (cap, cols, every) => { const F = window.film, h = E.lay.arenaH; F.cols = cols; F.cap = cap; F.n = 0; F.every = every || 2; F.k = 0; F.h = h; F.cv = document.createElement('canvas'); F.cv.width = cols * 182; F.cv.height = Math.ceil(cap / cols) * (h + 2); F.g = F.cv.getContext('2d'); F.g.fillStyle = '#f0f'; F.g.fillRect(0, 0, F.cv.width, F.cv.height); };
  window.grab = label => { const F = window.film; if (F.k++ % F.every || F.n >= F.cap) return; const x = (F.n % F.cols) * 182, y = Math.floor(F.n / F.cols) * (F.h + 2); F.g.drawImage(E.buffer, 0, E.lay.arenaY, 180, F.h, x, y, 180, F.h); R.Font.draw(F.g, String(F.n) + (label ? ' ' + label : ''), x + 2, y + 2, label ? 21 : 9, { shadow: 1 }); F.n++; };
  window.endFilm = () => { const F = window.film, rows = Math.ceil(F.n / F.cols), c = document.createElement('canvas'); c.width = F.cv.width; c.height = Math.max(1, rows * (F.h + 2)); c.getContext('2d').drawImage(F.cv, 0, 0); return c.toDataURL('image/png'); };
}

async function main() {
  const a = process.argv.slice(2), cmd = a[0] || 'act';
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 180, height: 330 }, deviceScaleFactor: 1 });
  let errs = 0;
  p.on('pageerror', e => { errs++; console.log('PAGE', e.stack || e.message); }); p.on('console', m => { if (m.type() === 'error') { errs++; console.log('ERR', m.text()); } });
  await p.setContent('<style>body{margin:0;overflow:hidden}</style><canvas id="game"></canvas>');
  for (const f of FILES) { const q = path.join(root, 'src', f + '.js'); if (fs.existsSync(q)) await p.addScriptTag({ content: fs.readFileSync(q, 'utf8') }); }
  if (process.env.OLDART) await p.evaluate(() => { const A = RIVAL.Art, f = A.anim; A.anim = (w, n) => { const d = f(w, n); return d && d.w ? null : d; }; A.arena7 = A.arena7fg = null; });      // the fallbacks, without the new clips and arenas
  await p.evaluate(harness);
  const save = async name => { const d = await p.evaluate(() => endFilm()); const f = path.join(out, name + '.png'); fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); console.log(f); };
  if (!process.env.NOWHEEL) await p.evaluate(() => st.setWheel({ spokes: ['S', 'G', 'S', 'F', 'B', 'G'], i: 0 }));
  const E4 = { 1: 'rival', 2: 'rival2', 3: 'rival2', 4: 'mirror' };

  if (cmd === 'act') {
    const act = +a[1] || 1, from = +a[2] || 0;
    const log = await p.evaluate(([act, from]) => {
      const st = window.st, E = RIVAL.Engine; st.setAct(act, { souls: 40 }); startFilm(96, 8, 2); const log = []; let lab = '';
      const seq = [['S', 'F'], ['S', 'S'], ['G', 'S'], ['S', 'G'], ['F', 'G'], ['G', 'G'], ['F', 'S'], ['F', 'F'], ['G', 'F'], ['S', 'S'], ['S', 'F'], ['G', 'S']];
      let k = 0;
      runCo(function* () {
        for (const [pm, rm] of seq) {
          const beat = k % 6 >= 3 ? k % 6 - 3 : null; lab = 'tell ' + rm; yield* st.tell(rm, { beat });
          st.breathe(true); E.timeScale = st.BREATH; yield 0.025; st.breathe(false); E.timeScale = 1;
          const r = mk(pm, rm); lab = ''; let t0 = E.time; const go = st.exchange(r, { pm, rm, beat, last: beat === 2, heavy: beat === 2, next: beat !== null && beat < 2 ? 'S' : null, act, hit() { lab = 'HIT ' + (r.winner || '='); setTimeout(() => {}, 0); } });
          yield* go; log.push(st.last + ' ' + (E.time - t0).toFixed(2)); k++; if (k * 1 > 40) break;
        }
      }, () => { if (k >= from) { grab(lab); if (/HIT/.test(lab)) lab = ''; } }, 3000);
      return log;
    }, [act, from]);
    console.log(log.join('\n')); await save('act' + act + (from ? '_' + from : ''));
  } else if (cmd === 'v' || cmd === 'cell') {
    const cell = a[1].split(':')[0], id = a[1].split(':')[1], act = +a[2] || 0, side = a[3] || 'p';
    const names = await p.evaluate(([cell, id, act0, side]) => {
      const st = window.st, E = RIVAL.Engine, L = st.variants[cell].filter(v => (!id || v.id === id) && (!act0 || v.acts.includes('' + act0))), m = cell[0], done = []; let lab = '';
      startFilm(120, 8, 2); const LOSE = { S: 'F', G: 'S', F: 'G' };
      for (const v of L) {
        const s = v.who === 'x' ? side : v.who, act = act0 || +v.acts[0]; if (st.act !== act) st.setAct(act, { souls: 40 });
        st.p.x = 52; st.r.x = 130; const pm = cell.length === 2 ? m : s === 'p' ? m : LOSE[m], rm = cell.length === 2 ? m : s === 'p' ? LOSE[m] : m; let t0;
        const n = runCo(function* () { yield* st.tell(rm, {}); t0 = E.time; lab = v.id; yield* st.exchange(mk(pm, rm), { force: v.id, act, beat: v.heavy ? 2 : null, last: true, hit() { lab = 'HIT'; } }); }, () => { if (t0 !== undefined) { grab(lab); lab = ''; } });
        done.push(v.id + ' ' + (E.time - t0).toFixed(2));
      }
      return done;
    }, [cell, id, act, side]);
    console.log(names.join(', ')); await save((id ? 'v_' + cell + '_' + id : 'cell_' + cell) + (act ? '_' + act : '') + (side === 'r' ? '_r' : ''));
  } else if (cmd === 'still') {                 // still S:catch act side "f1,f2,.." : those frames of a variant at 3x
    const cell = a[1].split(':')[0], id = a[1].split(':')[1];
    await p.evaluate(([cell, id, act, side, list, sc]) => {
      const st = window.st, E = RIVAL.Engine, m = cell[0], LOSE = { S: 'F', G: 'S', F: 'G' }, h = E.lay.arenaH, cv = document.createElement('canvas'), cols = 3; cv.width = cols * (180 * sc + 4); cv.height = Math.ceil(list.length / cols) * (h * sc + 4); const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
      st.setAct(act, { souls: 40 }); st.p.x = 52; st.r.x = 130; let n = 0, k = 0, on = false;
      const pm = cell.length === 2 || side === 'p' ? m : LOSE[m], rm = cell.length === 2 || side === 'r' ? m : LOSE[m];
      runCo(function* () { yield* st.tell(rm, {}); on = true; yield* st.exchange(mk(pm, rm), { force: id, act, last: true, hit() {} }); }, () => { if (on && list.includes(n++)) { g.drawImage(E.buffer, 0, E.lay.arenaY, 180, h, (k % cols) * (180 * sc + 4), Math.floor(k / cols) * (h * sc + 4), 180 * sc, h * sc); k++; } });
      film.cv = cv; film.n = 1; window.endFilm = () => cv.toDataURL('image/png');
    }, [cell, id, +a[2] || 1, a[3] || 'p', (a[4] || '4,10,16,22,28,34').split(',').map(Number), +a[5] || 3]);
    await save('still_' + cell + '_' + id + '_' + a[2]);
  } else if (cmd === 'motion') {                // for every phrase, in every room it is used in: when do both bodies stand still for more than 3 frames (30 a second), outside hit-stop?
    const only = a[1];
    const r = await p.evaluate(only => {
      const st = window.st, E = RIVAL.Engine, LOSE = { S: 'F', G: 'S', F: 'G' }, out = [];
      for (const cell in st.variants) for (const v of st.variants[cell]) for (const ac of v.acts) for (const side of (cell.length === 2 ? ['x'] : v.who === 'x' ? ['p', 'r'] : [v.who])) {
        const act = +ac, m = cell[0], name = cell + ':' + v.id; if (only && only !== name) continue; if (st.act !== act) st.setAct(act, { souls: 24 }); st.p.x = v.wall ? -20 : 52; st.r.x = v.wall ? 60 : 130;
        const pm = cell.length === 2 || side === 'p' ? m : LOSE[m], rm = cell.length === 2 || side === 'r' ? m : LOSE[m]; let on = false, last = '', run = 0, start = 0, n = 0, t = E.time, bad = [], t0 = 0, hit = 0;
        const sig = q => q.hidden ? '-' : q.clip + st._frame(q) + ',' + Math.round(q.x) + ',' + Math.round(q.y);
        runCo(function* () { yield* st.tell(rm, {}); on = true; t0 = E.time; yield* st.exchange(mk(pm, rm), { force: v.id, act, last: true, hit() { hit = E.time - t0; } }); on = false; }, () => { if (!on || E.time === t) return; t = E.time; n++; const s = sig(st.p) + sig(st.r) + st._pale().map(sig) + st._fx(); if (s === last) { run++; } else { if (run > 6) bad.push((start / 60).toFixed(2) + '+' + run); run = 0; start = n; } last = s; });
        if (run > 6) bad.push((start / 60).toFixed(2) + '+' + run); if (bad.length) out.push(name + ' room ' + act + ' ' + side + ': ' + bad.join(' ') + ' (hit ' + hit.toFixed(2) + ' of ' + (E.time - t0).toFixed(2) + ')');
      }
      return out;
    }, only);
    console.log(r.join('\n') || 'nothing ever stands still'); console.log(r.length + ' still');
  } else if (cmd === 'skip') {                  // every long sequence, whole and cut short at five moments: how long, and what it leaves behind
    const r = await p.evaluate(() => {
      const st = window.st, E = RIVAL.Engine, out = [], S = { }, W = ['S', 'G', 'S', 'F', 'B', 'G'];
      for (const a of [1, 2, 3, 4, 5, 6, 7]) { S['enter ' + a] = [a, () => st.enter(a)]; for (const m of 'SGF') S['finisher ' + a + m] = [a, () => st.finisher(m, a, a === 4)]; for (const b of [2, 3, 4, 5, 6, 7]) if (a !== b && a !== 4) S['transition ' + a + '-' + b] = [a, () => st.transition(a, b, { souls: 9 })]; }
      for (const m of 'SGF') S['end ' + m] = [4, () => st.end(m)]; S.defeat = [1, () => st.defeat()]; S.arm = [1, () => st.arm(W)]; S.posture = [2, () => st.posture('r')]; S['toll 0'] = [5, () => st.toll(0)]; S.bet = [6, () => st.bet('G', 2)]; S.late = [7, () => st.late('F', 'p')];
      const state = () => [st.act, st.p.who, st.p.clip, st.p.hidden, st.p.y, st.p.flip, st.r.clip, st.r.hidden, st.r.y, st.r.flip, st.p.sink, st.busy, st.long, st.skip, E.timeScale, Math.round(st.p.x / 6), Math.round(st.r.x / 6)].join(' ');
      for (const k in S) { let whole = '', T = 0, worst = 0;
        for (let i = 0; i < 6; i++) {
          st.setAct(S[k][0], { souls: 9 }); st.setWheel({ spokes: W, i: 0 }); st.p.x = 56; st.r.x = 120; st.p.flip = false; st.r.flip = true; tick(16); let t0 = E.real, ts = 0, cut = i ? T * (i - 0.5) / 5 : 99;
          runCo(S[k][1], () => { if (!ts && E.real - t0 >= cut) { st.skip = true; ts = E.real; } }); const t = E.real - t0; if (!i) { T = t; whole = state(); } else { if (ts) worst = Math.max(worst, E.real - ts); const s = state(); if (s !== whole) out.push(k + ' cut at ' + cut.toFixed(2) + '\n   ' + whole + '\n   ' + s); }
        }
        out.push(k + ': ' + T.toFixed(2) + ' s, skipped in ' + worst.toFixed(2) + (worst > 0.3 ? '  SLOW' : '') + (/^trans/.test(k) && T > 3 ? '  LONG' : ''));
      }
      return out;
    });
    console.log(r.join('\n'));
  } else if (cmd === 'arena') {                 // a caller's own room (duels 1 to 6): style 1..7, bounds, walls
    const r = await p.evaluate(() => { const st = window.st, E = RIVAL.Engine, bad = [], M = 'SGF', BEAT = { S: 'F', G: 'S', F: 'G' }; startFilm(96, 8, 12);
      for (let style = 1; style < 8; style++) { st.setWheel(null); st.setArena({ style, bounds: [-40, 220], walls: [-40, 220], back(g, t, cam, o) { g.fillStyle = '#221f2e'; g.fillRect(0, 0, 180, o.bottom); g.fillStyle = '#56566c'; g.fillRect(0, o.floorY, 180, 40); for (const x of [-46, 220]) g.fillRect(Math.round(x - cam.x), 0, 6, o.floorY); }, front() {}, opts: { who: 'rival', mask: 'jester' } });
        for (let i = 0; i < 40; i++) { const pm = M[Math.random() * 3 | 0], rm = M[Math.random() * 3 | 0]; let h = 0; runCo(function* () { yield* st.tell(rm, {}); yield* st.exchange(mk(pm, rm), { hit() { h++; } }); }, () => { if (i < 2) grab(st.last); }); if (h !== 1 || st.p.x < -41 || st.p.x > 221 || st.r.x < -41 || st.r.x > 221) bad.push(style + ' ' + st.last + ' ' + st.p.x + ' ' + st.r.x + ' h' + h); }
      } return bad; });
    console.log(r.join('\n') || 'arena ok'); await save('arena');
  } else if (cmd === 'check') {
    const r = await p.evaluate(() => {
      const st = window.st, E = RIVAL.Engine, bad = [], dur = {}, cost = {}, M = ['S', 'G', 'F'], BEAT = { S: 'F', G: 'S', F: 'G' };
      for (const act of [1, 2, 3, 4, 5, 6, 7]) {
        st.setAct(act, { souls: 40 });
        for (const rm of M) for (const pm of M) { const cell = pm === rm ? pm + pm : BEAT[pm] === rm ? pm : rm, side = pm === rm ? 'x' : BEAT[pm] === rm ? 'p' : 'r', n = st.candidates(cell, side, act).length; if (n < 3) bad.push('act ' + act + ' r' + rm + ' p' + pm + ': only ' + n); }
        let prev = '', off = 0, frames = 0, up = 0, dr = 0, worst = 0, offs = {};
        for (let i = 0; i < 260; i++) {
          const pm = M[Math.random() * 3 | 0], rm = M[Math.random() * 3 | 0], beat = i % 5 > 1 ? i % 5 - 2 : null; let hits = 0, t0 = 0;
          const n = runCo(function* () { yield* st.tell(rm, { beat }); t0 = E.time; yield* st.exchange(mk(pm, rm, { dmg: 1 + (Math.random() * 5 | 0), rup: Math.random() < 0.1 }), { beat, act, next: beat !== null && beat < 2 ? 'G' : null, hit() { hits++; } }); }, () => {
            frames++; for (const q of [st.p, st.r]) if (!q.hidden && !q.free) { const x = (q.x - (st._ex ? st._ex()[0] : 0)) * 180 / (st._ex ? st._ex()[1] : 180); if (x < 0 || x > 180) { off++; offs[st.last] = (offs[st.last] || 0) + 1; } }
          });
          const T = E.time - t0, d = dur[st.last] || (dur[st.last] = [9, 0]); d[0] = Math.min(d[0], T); d[1] = Math.max(d[1], T);
          if (hits !== 1) bad.push(st.last + ' hits ' + hits); if (n >= 1200) bad.push(st.last + ' hangs'); if (st.last === prev) bad.push('repeat ' + st.last); prev = st.last;
          if (isNaN(st.p.x + st.r.x) || st.p.y || st.r.y) bad.push(st.last + ' ends at ' + st.p.x + ',' + st.p.y + ' ' + st.r.x + ',' + st.r.y); if (st.p.x < -132 || st.p.x > 312) bad.push('out ' + st.p.x);
        }
        // cost: one second of a heavy exchange, stage only
        // cost of the stage alone, with a one-pixel readback so that the raster work is counted and not just queued
        const g = E.g, T1 = []; runCo(function* () { for (let i = 0; i < 12; i++) { const pm = M[i % 3], rm = M[(i * 2 + 1) % 3]; yield* st.tell(rm, {}); yield* st.exchange(mk(pm, rm, { dmg: 5 }), { act, heavy: i % 3 === 0 }); } }, () => { const c0 = performance.now(); st.update(0.0001); st.draw(g); g.getImageData(90, 100, 1, 1); T1.push(performance.now() - c0); });
        T1.sort((a, b) => a - b); cost[act] = 'median ' + T1[T1.length >> 1].toFixed(2) + ' ms, 95% ' + T1[Math.floor(T1.length * 0.95)].toFixed(2) + ', worst ' + T1[T1.length - 1].toFixed(2);
        cost[act + 'off'] = off + '/' + frames + ' ' + JSON.stringify(offs);
      }
      return { bad: [...new Set(bad)], dur: Object.keys(dur).map(k => k + ' ' + dur[k].map(v => v.toFixed(2)).join('-')), cost, counts: Object.keys(st.variants).map(k => k + ' ' + st.variants[k].length) };
    });
    console.log(r.counts.join('  ')); console.log(r.dur.join('\n')); console.log(r.cost); console.log(r.bad.length ? 'BAD\n' + r.bad.join('\n') : 'ok');
  } else {
    const arg = a[1], act = +a[2] || (cmd === 'enter' ? +arg : 1), every = +a[3] || 3;
    const T = await p.evaluate(([cmd, arg, act, every]) => {
      const st = window.st, E = RIVAL.Engine; st.setAct(cmd === 'trans' ? parseInt(arg) : act, { souls: 40, swap: arg === 'swap' }); startFilm(80, 8, every); if (cmd !== 'enter') { st.p.x = 56; st.r.x = 120; if (['finish', 'trans', 'end'].includes(cmd)) { st.r.def = RIVAL.Art.anim(st.r.who, 'kneel') || st.r.def; } }
      const f = { enter: () => st.enter(act), finish: () => st.finisher(arg, act, act === 4), trans: () => st.transition(+(arg + '').split('-')[0], +(arg + '').split('-')[1] || +arg + 1, { souls: 40 }), toll: () => st.toll(+arg), bet: () => st.bet('S', +arg), yank: () => st.yank(arg), late: () => st.late('S', arg), end: () => st.end(arg), defeat: () => st.defeat(), arm: () => st.arm(['S', 'G', 'S', 'F', 'B', 'G']), turn: function* () { yield 0.1; yield* st.turnWheel(1, {}); yield 0.2; yield* st.turnWheel(1, { resist: true }); yield 0.3; yield* st.turnWheel(2, { unlearned: true }); yield 0.2; }, posture: () => st.posture(arg || 'r'), stagger: () => st.stagger(arg || 'p'),
        breath: function* () { yield* st.tell(arg, {}); st.breathe(true); E.timeScale = st.BREATH; yield 0.3; st.breathe(false); E.timeScale = 1; } }[cmd];
      let t0 = E.real; runCo(f, () => grab('')); const T = E.real - t0; for (let i = 0; i < 12; i++) { tick(16.7); grab('+'); } return T.toFixed(2);
    }, [cmd, arg, act, every]);
    console.log(cmd, arg || '', T + ' s'); await save(cmd + (arg ? '_' + arg : '') + (act ? '_a' + act : ''));
  }
  await b.close(); if (errs) process.exitCode = 1;
}
main();
