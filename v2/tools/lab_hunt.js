// The hunt's ladder on the real rule code: every step alone, then whole pure runs with checkpoints.
//   node v2/tools/lab_hunt.js [n=100] [steps=1,2,3] [bots=masher,strike,flee,greedy,planner,deep] [press=0.7 (overrides room.press)]
//                             [run=40 (whole pure runs for the planner; 0 = none)] [runbots=planner] [cap=120 (turns a fight may last)] [seed=0]
//   one step by hand:  node v2/tools/lab_hunt.js try=hunt.road hpR=18 gap=4 near=1 ...   (any room or cfg number)
// The press of a beating is drawn here, not in the rule: in time with probability room.press (0.7).
'use strict';
const R = require('./load.js')(), Rule = R.Rule, P = R.Seven, args = {};
process.argv.slice(2).forEach(a => { const i = a.indexOf('='); args[a.slice(0, i)] = a.slice(i + 1); });
const N = +(args.n || 100), CAP = +(args.cap || 120), PURE = ['S', 'S', 'S', 'S', 'S', 'S'];
const mind = d => (F, rng) => R.Mind.choose(F, rng, { side: 'p', depth: d }).k;
const bots = {
  masher: (F, rng) => { const l = Rule.legal(F, 'p'); return l[rng.int(l.length)]; },
  strike: (F, rng) => { const l = Rule.legal(F, 'p'); return l.includes('S') ? 'S' : l[rng.int(l.length)]; },
  flee: (F, rng) => { let l = Rule.legal(F, 'p'); const m = l.filter(k => k !== 'S'); if (m.length) l = m; return l[rng.int(l.length)]; },
  greedy: mind(1), planner: mind(3), deep: mind(4),
  // the recipe of the test players: open every hand with Guard, then plan
  guard1: (F, rng) => (F.p.thrown === 0 && Rule.left(F, 'p', 'G') > 0) ? 'G' : R.Mind.choose(F, rng, { side: 'p', depth: 3 }).k
};
const BEATER = { S: 'G', G: 'F', F: 'S' };
function play(st, bot, rng, stat) {
  const F = Rule.newFight(st.opts), pp = args.press !== undefined ? +args.press : (typeof F.room.press === 'number' ? F.room.press : 0.7);
  while (!F.over && F.turn < CAP) {
    const c = R.Mind.choose(F, rng, { depth: st.depth, skill: 1 - st.sloppy });
    const lp = Rule.legal(F, 'p'), one = lp.length === 1, sure = one && Rule.legal(F, 'r').includes(BEATER[lp[0]]);
    if (one) stat.forced++;
    if (sure) stat.sure++;                              // a forced blow he can beat for certain
    if (F.r.thrown === 0) { stat.open[c.k]++; stat.hands++; }
    const early = F.p.thrown < 2;
    const res = Rule.resolve(F, bot(F, rng), c.slot);
    if (early) { stat.e12++; if (res.won === 'p') stat.w12++; if (res.won === 'r') stat.l12++; }
    if (one && res.ev.some(e => e.t === 'room' && e.what === 'caught')) stat.fbeat++;
    if (!res.won) stat.even++;
    for (const e of res.ev) if (e.t === 'room' && e.what === 'caught') { stat.beat++; if (R.Hunt.press(F, rng.next() < pp, { k: res.p.k, beat: e.beat })) stat.press++; }
  }
  stat.turns += F.turn; if (!F.over) stat.capped++;
  return F;
}
const zero = () => ({ forced: 0, sure: 0, fbeat: 0, hands: 0, open: { S: 0, G: 0, F: 0 }, even: 0, e12: 0, w12: 0, l12: 0, beat: 0, press: 0, turns: 0, capped: 0 });
function custom() {
  const cfg = {}, room = {}, skip = ['n', 'try', 'bots', 'press', 'run', 'cap', 'hpR', 'sloppy', 'depth', 'steps', 'runbots', 'seed'];
  for (const k in args) { if (skip.includes(k)) continue; if (k in R.Cfg && k !== 'hand') cfg[k] = +args[k]; else room[k] = isNaN(+args[k]) ? args[k] : +args[k]; }
  return { opts: { sentence: args.try, cfg, room, r: { hp: +(args.hpR || 14) } }, sloppy: +(args.sloppy || 0), depth: +(args.depth || 3) };
}
function line(label, st, names) {
  for (const name of names) {
    const rng = R.RNG.create(R.RNG.hash(name + label) ^ 31 ^ (+(args.seed || 0) * 7919)), s = zero(), n = name === 'deep' ? Math.max(20, Math.round(N / 3)) : N;
    let win = 0, wt = 0, wb = 0;
    for (let g = 0; g < n; g++) { const b0 = s.beat, t0 = s.turns, F = play(st, bots[name], rng, s); if (F.over && F.over.winner === 'p') { win++; wt += s.turns - t0; wb += s.beat - b0; } }
    console.log('  ' + name.padEnd(8) + ' wins ' + (100 * win / n).toFixed(0).padStart(3) + '%  exchanges ' + (s.turns / n).toFixed(1).padStart(5) + '  beatings ' + (s.beat / n).toFixed(2) +
      '  (in a won fight: ' + (win ? (wt / win).toFixed(1) + ' exchanges, ' + (wb / win).toFixed(2) + ' beatings' : '-') + ')  forced ' + (100 * s.forced / s.turns).toFixed(0) + '% (sure loss ' + (100 * s.sure / s.turns).toFixed(1) + '%, a beating ' + (100 * s.fbeat / s.turns).toFixed(1) + '%)  he opens S/G/F ' + ['S', 'G', 'F'].map(k => (100 * s.open[k] / (s.hands || 1)).toFixed(0)).join('/') + ' of ' + s.hands + '  blows 1-2 won/lost ' + (100 * s.w12 / s.e12).toFixed(0) + '/' + (100 * s.l12 / s.e12).toFixed(0) + '  even ties ' + (100 * s.even / s.turns).toFixed(0) + '%' + (s.capped ? '  CAPPED ' + s.capped : '') + '  n ' + n);
  }
}
const names = (args.bots || 'masher,strike,flee,greedy,planner,deep').split(',');
if (args.try) { const st = custom(); console.log('by hand: ' + JSON.stringify(st.opts)); line('try', st, names); process.exit(0); }
const plan = P.of(PURE), def = P.form('hunt'), which = (args.steps || '1,2,3,4,5,6,7').split(',').map(Number);
for (const n of which) {
  const st = P.stage(plan, n), d = def.steps[n - 1] || {};
  console.log('step ' + n + '  ' + (st.opts.sentence || 'shared rule') + (st.missing ? ' (MISSING, fallback)' : '') + '  his health ' + st.opts.r.hp + '  room ' + JSON.stringify(d.room || {}) + (n >= 6 ? '  (his blows carry six kills: Strikes +' + Math.ceil(P.TUNE.ECHO * 6) + ')' : ''));
  line('step' + n, st, names);
}
const RUNS = args.run === undefined ? 40 : +args.run;
if (RUNS > 0) for (const name of (args.runbots || 'planner').split(',')) {
  const rng = R.RNG.create(R.RNG.hash(name + 'run') ^ 5), S = plan.stages.length, per = Array(S).fill(0), s = zero();
  let falls = 0, clean = 0, most = 0, stuck = 0;
  for (let g = 0; g < RUNS; g++) {
    let carry = { hp: R.Cfg.hpP, max: R.Cfg.hpP }, f = 0;
    for (let i = 1; i <= S; i++) {
      let entry = carry, here = 0;
      for (;;) {
        const F = play(P.stage(plan, i, entry), bots[name], rng, s);
        if (F.over && F.over.winner === 'p') { carry = P.rest(F); break; }
        here++; f++; per[i - 1]++; if (here >= 25) { stuck++; break; }
        entry = P.again(entry, here).carry;
      }
    }
    falls += f; if (!f) clean++; most = Math.max(most, f);
  }
  console.log('whole pure run, ' + name + ', n ' + RUNS + ': falls ' + (falls / RUNS).toFixed(1) + ' (most ' + most + ')  no fall ' + (100 * clean / RUNS).toFixed(0) + '%  falls by step ' + per.map(x => (x / RUNS).toFixed(1)).join(' ') +
    '  exchanges ' + (s.turns / RUNS).toFixed(0) + '  beatings ' + (s.beat / RUNS).toFixed(1) + (stuck ? '  GAVE UP A STEP ' + stuck + ' times' : '') + (s.capped ? '  capped fights ' + s.capped : ''));
}
