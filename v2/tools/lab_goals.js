// Bots on the rooms whose goal gives a score (src/rooms/<id>.rule.js with score). node v2/tools/lab_goals.js [fights] [room,room]
//   random: any blow.   forget: plays well, but as if there were no goal, only health.   goal: looks ahead with the room's goal.   sharp: the same, and knows his habits.
//   "forget" is the number to watch: the nearer it is to "goal", the more the room plays like every other room.
//   First 400 random fights check what must never happen: no end, a word too long, a line with undefined in it.
'use strict';
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '../src/rooms'); require('../src/night/night.rule.js');
fs.readdirSync(dir).filter(f => f.endsWith('.rule.js')).forEach(f => require(path.join(dir, f)));
const R = globalThis.RIVAL, N = R.Night, MI = R.NightMind, D = R.NightRooms.defs, n = +process.argv[2] || 300, only = process.argv[3] ? process.argv[3].split(',') : null, rnd = Math.random, KS = N.KS;
D._plain = { id: '_plain', score: MI.health };
const draw = (w, ks) => { let s = ks.reduce((a, k) => a + (w[k] || 0), 0); if (s <= 0) return ks[Math.floor(rnd() * ks.length)]; let u = rnd() * s; for (const k of ks) { u -= w[k] || 0; if (u <= 0) return k; } return ks[ks.length - 1]; };
const plain = F => { const q = N.start({ room: '_plain', hp: F.p.hp, hpMax: F.p.max, hpR: F.r.hp, hpRMax: F.r.max }); q.p.hand = N.clone(F.p.hand); q.r.hand = N.clone(F.r.hand); q.t = F.t; q.took = F.took; return MI.mix(q, 1).p; };
const believe = F => { const h = N.habitNow(F), ks = N.kinds(F.r.hand), d = D[F.room]; if (!h ) return null; const m = MI.mix(d.guess ? d.guess(F) : F, 1).r, q = {}; ks.forEach(k => q[k] = (1 - F.hold) * (m[k] || 0)); if (q[h[1]] !== undefined) q[h[1]] += F.hold; return q; };
const reply = (F, q) => { let b = null, bv = -9; const d = D[F.room], G = d.guess ? d.guess(F) : F; for (const a of N.kinds(F.p.hand)) { let v = 0; for (const k in q) { if (!q[k]) continue; const c = N.clone(G); c.sim = true; c.now = { k, habit: null }; N.resolve(c, a, false); v += q[k] * (c.over ? (c.over.winner === 'p' ? 1 : -1) : MI.mix(c, 1).v); } if (v > bv) { bv = v; b = a; } } return b; };
const bots = {
  random: F => draw({ S: 1, G: 1, F: 1 }, N.kinds(F.p.hand)),
  forget: F => draw(plain(F), N.kinds(F.p.hand)),
  goal: F => { const d = D[F.room]; return draw(MI.mix(d.guess ? d.guess(F) : F, 2).p, N.kinds(F.p.hand)); },
  sharp: F => { const q = believe(F); return q ? reply(F, q) : bots.goal(F); }
};
const bad = (c, s) => { if (!c) { console.log('  BROKEN: ' + s); process.exitCode = 1; } };
function press(F, bot, id) {      // what a thumb does before the blow: an oath, a snare
  const d = D[id]; let a;
  if (id === 'oath' && !F.oath.p) d.swear(F, bot === 'random' ? 1 + Math.floor(rnd() * 3) : 2 - (rnd() < 0.35 ? 1 : 0));
  if (id === 'snare' && !F.set) d.act(F, 'set' + KS[Math.floor(rnd() * 3)]);
  return bots[bot](F);
}
function fight(id, bot, see) { const F = N.start(Object.assign({ room: id, habits: N.draw(rnd, 3), hold: 0.6 }, D[id].fight)); let i = 0; while (!F.over && i++ < 200) { N.seal(F, rnd); const a = press(F, bot, id), r = N.resolve(F, a, false); if (see) see(F, r); } return F; }
for (const id in D) {
  if (id === '_plain' || only && !only.includes(id) || !D[id].score) continue; const d = D[id], line = [];
  for (let i = 0; i < 400; i++) fight(id, 'random', (F, r) => {
    const s = d.told(r, F, 'BOTH STRIKE'); bad(s.length && !/undefined|NaN|null/.test(s), 'told: ' + s); bad(!F.over || F.over.winner, 'over without a winner'); bad(F.p.hp >= 0 && F.r.hp >= 0, 'health');
    if (!F.over) { bad(N.kinds(F.p.hand).length > 0 && N.kinds(F.r.hand).length > 0, 'an empty hand'); for (const k of N.kinds(F.p.hand)) { const f = d.fact(F, k); bad(f[0].length <= 10, 'fact too long: ' + f[0]); } const f = d.foot ? d.foot(F) : ''; bad(f.length <= 31 && !/undefined/.test(f), 'foot: ' + f); } });
  for (const b in bots) { let w = 0, t = 0, g = 0, m = b === 'random' || b === 'forget' ? n * 2 : n; for (let i = 0; i < m; i++) { const F = fight(id, b); bad(!!F.over, 'a fight without an end'); if (!F.over) continue; if (F.over.winner === 'p') w++; t += F.turn; if (F.over.by !== 'hp') g++; } line.push(b + ' ' + String(Math.round(100 * w / m)).padStart(3) + ' (' + (t / m).toFixed(0) + ' ex, goal ' + Math.round(100 * g / m) + ')'); }
  console.log(id.padEnd(9) + line.join('   '));
}
