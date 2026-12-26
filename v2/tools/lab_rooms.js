// Bots on the goals of single rooms (v2/src/rooms/<id>.rule.js). node v2/tools/lab_rooms.js [fights] [room]
//   random: any blow. guard: Guard whenever he can. greedy: one turn ahead by what a landed blow is worth, no knowledge of him.
//   learner: greedy, but believes the habits his fights have shown him. reader: greedy, knows all his habits.
//   In the Leak "caller" is greedy that also calls SAME on the likeliest of his blows. A win rate says how a rule leans, not how it feels.
// Before the table it plays 2000 fights a room with random buttons and checks what must never happen.
'use strict';
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '../src/rooms'); require('../src/night/night.rule.js');
fs.readdirSync(dir).filter(f => f.endsWith('.rule.js')).forEach(f => require(path.join(dir, f)));
const R = globalThis.RIVAL, N = R.Night, n = +process.argv[2] || 3000, rnd = Math.random, only = process.argv[3], other = s => s === 'p' ? 'r' : 'p';
const spread = (F, know) => { const ks = N.kinds(F.r.hand), h = N.habitNow(F), q = {}; let on = h && (know === 2 || know === 1 && N.known(F).some(x => x.sit === h[0] && x.k === h[2])); for (const k of ks) q[k] = (on ? 1 - F.hold : 1) / ks.length; if (on && q[h[1]] !== undefined) q[h[1]] += F.hold; return q; };
const best = (F, know) => { const q = spread(F, know); let b = null, bv = -1e9; for (const a of N.kinds(F.p.hand)) { let v = 0; for (const k in q) { const w = N.winner(F, a, k); v += q[k] * (w === 'p' ? 1 : -1) * N.worth(F, w, w === 'p' ? a : k, false); } v += rnd() * 1e-6; if (v > bv) { bv = v; b = a; } } return [b, bv, q]; };
const bots = {
  random: F => { const k = N.kinds(F.p.hand); if (F.room === 'leak' && rnd() < 0.5) F.call = true; return k[Math.floor(rnd() * k.length)]; },
  guard: F => F.p.hand.G ? 'G' : bots.random(F),
  greedy: F => best(F, 0)[0], learner: F => call(F, 1), reader: F => call(F, 2)
};
function call(F, know) { const [a, , q] = best(F, know); if (F.room !== 'leak') return a; let k = null, m = 0; for (const z in q) if (F.p.hand[z] > 0 && q[z] > m) { m = q[z]; k = z; } if (m >= 0.5) { F.call = true; return k; } return a; }
if (N.kinds) for (const id in R.NightRooms.defs) bots.caller = F => call(F, 0);
function fight(id, bot, seen) { const F = N.start(Object.assign({ room: id, habits: N.draw(rnd, 3), hold: 0.6, bet: false }, R.NightRooms.defs[id].fight)); let i = 0; while (!F.over && i++ < 300) { N.seal(F, rnd); const a = bots[bot](F), r = N.resolve(F, a, false); if (seen) seen(F, r, a); } return F; }
const bad = (c, s) => { if (!c) { console.log('  BROKEN: ' + s); process.exitCode = 1; } };
for (const id in R.NightRooms.defs) {
  if (only && only !== id) continue; const d = R.NightRooms.defs[id]; console.log(id);
  for (let i = 0; i < 2000; i++) { let hp = null; fight(id, 'random', (F, r) => {
    bad(F.p.hp >= 0 && F.r.hp >= 0 && F.p.hp <= F.p.max && F.r.hp <= F.r.max, 'health out of its bar'); bad(!F.over || F.over.winner === 'p' || F.over.winner === 'r', 'over without a winner'); bad(!F.over || r.last, 'over, but not the last');
    const s = d.told ? d.told(r, F, 'BOTH STRIKE') : ''; bad(s.length > 0 && !/undefined|NaN/.test(s), 'told: ' + s); if (!F.over) { for (const k of N.kinds(F.p.hand)) bad(d.fact(F, k)[0].length <= 10, 'fact too long: ' + d.fact(F, k)[0]); if (d.foot) bad(d.foot(F).length <= 36, 'foot too long'); }
    if (id === 'leak') bad(r.ev.indexOf('right') < 0 || r.dmg === 0 && r.won === 'p', 'a right call that hurts'); if (id === 'draught') bad(F.stones >= 0 && (F.stones > 0) === !(F.over && F.over.by === 'fall'), 'stones ' + F.stones); if (id === 'stage') bad(F.acts.p.length < 3 && F.acts.r.length < 3 || !!F.over, 'three kinds and no curtain');
  }); }
  for (const b in bots) { let w = 0, t = 0, by = {}; for (let i = 0; i < n; i++) { const F = fight(id, b); bad(!!F.over, 'a fight without an end'); if (F.over.winner === 'p') w++; t += F.turn; by[F.over.by] = (by[F.over.by] || 0) + 1; }
    console.log('  ' + b.padEnd(8) + ' wins ' + (100 * w / n).toFixed(0).padStart(3) + '  exchanges ' + (t / n).toFixed(1).padStart(5) + '  ended by ' + Object.keys(by).sort().map(k => k + ' ' + Math.round(100 * by[k] / n)).join(', ')); }
}
