// Tests of the rule: the three blows, the record, and simulated players against the Rival.
// Run: node building/tools/test_rule.js
const B = require('./load.js');
const assert = require('assert');
let n = 0; const ok = (c, msg) => { n++; assert.ok(c, msg); };
const pick = (r, a) => a[Math.floor(r() * a.length)];
const fresh = () => new B.Record();
const meeting = (rec, r, L, start, first) => new B.Meeting({ L, start: start == null ? L / 2 : start, first: first || 'HIS' }, rec, r);

// 1. Three blows, and nothing else.
ok(B.BLOWS.join('') === 'SGF', 'the blows are strike, guard and feint');
ok(B.BEAT.S === 'G' && B.BEAT.G === 'F' && B.BEAT.F === 'S', 'guard beats strike, feint beats guard, strike beats feint');
assert.throws(() => meeting(fresh(), B.rng(1), 14, 7, 'YOURS').yours('X'), /strike, guard or feint/); n++;
assert.throws(() => meeting(fresh(), B.rng(1), 14).his('E', 'Q', 'S', false), /strike, guard or feint/); n++;

// 2. He leads only with blows you have led with.
{ const rec = fresh(), r = B.rng(3); for (let i = 0; i < 12; i++) rec.led('G');
  const m = meeting(rec, r, 14); for (let i = 0; i < 50; i++) ok(m.hisBlow() === 'G', 'he only has your blows'); }

// 3. Answering him: the right blow moves you, earlier moves you further, the wrong blow costs what his blow is worth.
{ const m = meeting(fresh(), B.rng(1), 14); ok(m.his('E', 'G', 'S', false).by === 3 && m.pos === 10 && m.mode === 'YOURS', 'early right answer: 3 steps and the lead');
  const m2 = meeting(fresh(), B.rng(1), 14); ok(m2.his('L', 'G', 'S', false).by === 1 && m2.mode === 'HIS', 'late right answer: 1 step, he keeps the lead');
  const m3 = meeting(fresh(), B.rng(1), 14); ok(m3.his('F', 'F', 'S', false).by === -3, 'wrong answer to a strike: 3 steps back');
  const m4 = meeting(fresh(), B.rng(1), 14); ok(m4.his('F', 'G', 'S', true).by === -2, 'caught at the moment he was ready for: 2 steps back');
  const m5 = meeting(fresh(), B.rng(1), 14); m5.his('F', 'S', 'S', false); ok(m5.lock === 1 && m5.pos === 7, 'same blow: a lock, nobody moves');
  ok(m5.his('F', 'G', 'S', false).by === 3, 'the lock is added to the next blow that lands'); }

// 4. A meeting ends at a door, never at a body.
{ const m = meeting(fresh(), B.rng(1), 10, 9); m.his('E', 'G', 'S', false); ok(m.over === 'you' && m.pos === 10, 'your door ends it');
  const m2 = meeting(fresh(), B.rng(1), 10, 2); m2.his('F', 'F', 'S', false); ok(m2.over === 'him' && m2.pos === 0, 'his door ends it'); }

// 5. A feint that lands takes the guard away once.
{ const rec = fresh(); for (let i = 0; i < 30; i++) rec.leads.see('S');         // he expects a strike, so he guards
  const m = meeting(rec, B.rng(5), 18, 9, 'YOURS'); let r1 = m.yours('F');
  if (r1.k === 'won') { const r2 = m.yours('F'); ok(r2.h !== 'G', 'his guard is gone for one blow'); } else n++; }

// 6. The record learns and lets go.
{ const p = new B.Pred(B.WAYS, 0.95); for (let i = 0; i < 10; i++) p.see('F');
  const g = p.guess(['F', 'U']); ok(g.sym === 'F' && g.conf > 0.5, 'ten times forward: he is sure');
  p.lighten('F', 0.1); ok(p.guess(['F', 'U']).conf < g.conf, 'a crossed weight is lighter'); }
{ const rec = fresh(); rec.led('S'); rec.ways.see('U'); rec.times.see('E'); rec.known['a>b'] = 1;
  const r2 = fresh(); ok(r2.load(JSON.parse(JSON.stringify(rec.dump()))), 'the record loads'); ok(JSON.stringify(r2.dump()) === JSON.stringify(rec.dump()), 'and is the same record'); }

// 7. Simulated players. reads = how often a player reads his body right at each moment.
const PLAYERS = {
  'always strike early': r => ({ lead: () => 'S', time: () => 'E' }),
  'fixed cycle': r => { let i = 0, j = 0; return { lead: () => 'SGF'[i++ % 3], time: () => 'EFL'[j++ % 3] }; },
  'always late': r => ({ lead: () => pick(r, B.BLOWS), time: () => 'L' }),
  'one favourite': r => ({ lead: () => r() < 0.7 ? 'S' : pick(r, ['G', 'F']), time: () => r() < 0.7 ? 'F' : pick(r, ['E', 'L']) }),
  'win-stay lose-shift': r => { let last = 'S', won = true; return { lead: () => (last = won ? last : B.BEAT[last]), time: () => pick(r, B.MOMENTS), fb: w => (won = w) }; },
  'random': r => ({ lead: () => pick(r, B.BLOWS), time: () => pick(r, B.MOMENTS) }),
  'avoids own habits': r => { const me = new B.Pred(B.BLOWS), mt = new B.Pred(B.MOMENTS); return {
    lead: () => { const g = me.guess(B.BLOWS, r).sym, a = pick(r, B.BLOWS.filter(x => x !== g)); me.see(a); return a; },
    time: () => { const g = mt.guess(B.MOMENTS, r).sym, a = pick(r, B.MOMENTS.filter(x => x !== g)); mt.see(a); return a; } }; }
};
const READ = { E: 0.65, F: 0.88, L: 1 };
function fight(pl, rec, r, L, start) {
  const m = meeting(rec, r, L, start, rec.lib.length ? 'HIS' : 'YOURS');
  while (!m.over && m.n < 300) {
    let res;
    if (m.mode === 'HIS') { const b = m.hisBlow(), tau = pl.time(); res = m.his(tau, r() < READ[tau] ? B.BEAT[b] : pick(r, B.BLOWS.filter(x => x !== B.BEAT[b])), b); }
    else res = m.yours(pl.lead());
    if (pl.fb) pl.fb(res.by > 0);
  }
  return m;
}
function wins(name, L, off) {
  let w = 0, len = 0; const N = 2000;
  for (let i = 0; i < N / 20; i++) { const r = B.rng(1000 + i * 7919), rec = fresh(), pl = PLAYERS[name](r);
    for (let k = 0; k < 20; k++) { const m = fight(pl, rec, r, L, L / 2 - off); ok(m.over, 'every meeting ends'); if (m.over === 'you') w++; len += m.n; } }
  return { w: 100 * w / N, len: len / N };
}
console.log('wins in 100 meetings on the entrance level, by how heavy the weight was (light, heavy, heaviest), and blows per meeting');
const T = {};
for (const name in PLAYERS) { const a = wins(name, 14, 0), b = wins(name, 14, 2), c = wins(name, 14, 4); T[name] = [a.w, b.w, c.w];
  console.log('  ' + name.padEnd(20), a.w.toFixed(0).padStart(3), b.w.toFixed(0).padStart(3), c.w.toFixed(0).padStart(3), '   ', a.len.toFixed(1)); }
ok(T['always strike early'][0] < 5 && T['fixed cycle'][0] < 8 && T['always late'][0] < 5, 'a player with one habit loses to it');
ok(T['one favourite'][0] < 20 && T['win-stay lose-shift'][0] < 20, 'a player with a favourite mostly loses');
ok(T['random'][0] > 45 && T['random'][0] < 80, 'a player with no habit wins more than half on a light weight');
ok(T['avoids own habits'][0] > T['random'][0], 'a player who knows their own habits does best');
for (const name in T) ok(T[name][0] >= T[name][2], 'a heavier weight is harder: ' + name);
console.log('rule: ' + n + ' checks passed');
