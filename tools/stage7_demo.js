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
const FILES = ['core/rng', 'core/save', 'art/palette', 'art/pix', 'art/font', 'art/sprites', 'art/icons', 'art/backgrounds', 'art/arena7', 'art/ui', 'art/fx', 'core/engine', 'scenes/_stage7'];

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
  } else if (cmd === 'check') {
    const r = await p.evaluate(() => {
      const st = window.st, E = RIVAL.Engine, bad = [], dur = {}, cost = {}, M = ['S', 'G', 'F'], BEAT = { S: 'F', G: 'S', F: 'G' };
      for (const act of [1, 2, 3, 4]) {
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
      const st = window.st, E = RIVAL.Engine; st.setAct(cmd === 'trans' ? +arg : act, { souls: 40, swap: arg === 'swap' }); startFilm(80, 8, every); if (cmd !== 'enter') { st.p.x = 56; st.r.x = 120; if (cmd !== 'defeat' && cmd !== 'breath') { st.r.def = RIVAL.Art.anim(st.r.who, 'kneel') || st.r.def; } }
      const f = { enter: () => st.enter(act), finish: () => st.finisher(arg, act, act === 4), trans: () => st.transition(+arg, +arg + 1, { souls: 40 }), end: () => st.end(arg), defeat: () => st.defeat(), posture: () => st.posture(arg || 'r'), stagger: () => st.stagger(arg || 'p'),
        breath: function* () { yield* st.tell(arg, {}); st.breathe(true); E.timeScale = st.BREATH; yield 0.3; st.breathe(false); E.timeScale = 1; } }[cmd];
      let t0 = E.real; runCo(f, () => grab('')); const T = E.real - t0; for (let i = 0; i < 12; i++) { tick(16.7); grab('+'); } return T.toFixed(2);
    }, [cmd, arg, act, every]);
    console.log(cmd, arg || '', T + ' s'); await save(cmd + (arg ? '_' + arg : '') + (act ? '_a' + act : ''));
  }
  await b.close(); if (errs) process.exitCode = 1;
}
main();
