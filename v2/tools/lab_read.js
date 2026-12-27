// Bots in the rooms of the fortress when he is read and not counted (src/night/night_read.rule.js). node v2/tools/lab_read.js [fights] [room] [his health in %]
//   A bot has eyes (how often it sees his body and the sign right), a hand (how often it still turns a falling blade, by how close he stands) and a head (what it has seen of him: F.read.m.known).
//   masher: any blow, any time. eager: any blow before he moves. waiter: only ever turns blades aside. believer: answers his body, knows no lies, no goal. fighter: reads body, sign and habits, lands whatever it can. thinker: the same, and weighs what a landed blow, a taken one and a passed one do to the goal.
//   The number after each is wins in 100; the four at the end are the thinker meeting the same man room after room (1st, 2nd, 4th, 6th fight, his mind kept).
'use strict';
const fs = require('fs'), path = require('path'), src = path.join(__dirname, '../src');
['read/read.rule.js', 'night/night.rule.js', 'night/night_read.rule.js'].forEach(f => require(path.join(src, f)));
fs.readdirSync(path.join(src, 'rooms')).filter(f => f.endsWith('.rule.js')).forEach(f => require(path.join(src, 'rooms', f)));
const R = globalThis.RIVAL, N = R.Night, A = R.NightRead, KS = N.KS, ANS = N.ANS, LATE = [0.92, 0.8, 0.5, 0.15];
const n = +process.argv[2] || 600, only = process.argv[3], pct = +process.argv[4] || 100, eyes = { body: 0.88, sign: 0.75 };
const rk = r => KS[Math.floor(r() * 3)];
function clone(F) { const c = Object.assign({}, F); c.log = []; c.seen = {}; return JSON.parse(JSON.stringify(c)); }
function leaf(F) { if (F.over) return F.over.winner === 'p' ? 1.6 : -1.6; const d = R.NightRooms.of(F); return d && d.score ? d.score(F) : F.p.hp / F.p.max - F.r.hp / F.r.max; }
function worthOf(F, a, real, when) { const d = R.NightRooms.of(F); if (when === 'late' && N.BEATS[a] === real) return -0.02 - 0.03 * F.read.near;
  if (d && d.score) { const c = clone(F); c.now = { k: real, show: real, lie: false, marks: [], sit: F.read.sit }; A.answer(c, a, when, () => 0.99); return leaf(c) - leaf(F); }
  const c = clone(F), won = N.BEATS[a] === real, same = a === real; c.t = won ? { knew: 4, saw: 2 }[when] || 2 : same ? 1 : { knew: 4, saw: 3, late: 2 }[when]; return won ? N.worth(c, 'p', a) / 8 : -N.worth(c, 'r', real) / 8; }
A.TUNE = JSON.parse(process.env.TUNE || '{}'); Object.assign(A, A.TUNE);
const late = (F, r) => [r() < LATE[F.read.near] ? ANS[F.now.k] : rk(r), 'late'];
const bots = {
  masher: (F, r) => [rk(r), ['knew', 'saw', 'late'][Math.floor(r() * 3)]], eager: (F, r) => [rk(r), 'knew'], waiter: late,
  believer: (F, r) => F.read.near >= 3 ? late(F, r) : [ANS[r() < eyes.body ? F.now.show : rk(r)], 'saw'],
  fighter: (F, r) => read(F, r, false), thinker: (F, r) => read(F, r, true)
};
function read(F, r, goal) {
  if (F.room === 'oath' && !F.oath.p) R.NightRooms.defs.oath.swear(F, 3);
  const h = A.habit(F), sure = A.sure(F), m = F.read.m, close = F.read.near >= 3; let a, v, best = null, bv = -9;
  if (h && (sure === 'sure' || sure === 'wise' && close)) { a = ANS[h]; if (!goal || worthOf(F, a, h, 'knew') > 0) return [a, 'knew']; }
  if (close) return r() < LATE[3] + 0.3 ? late(F, r) : [rk(r), 'knew'];
  const show = r() < eyes.body ? F.now.show : rk(r), lie = sure === 'wise' && m.known.sign ? r() < eyes.sign && F.now.marks.includes(m.sign) : false, real = lie ? ANS[ANS[show]] : show;
  if (!goal) return [ANS[real], 'saw'];
  for (const k of KS) { v = worthOf(F, k, real, 'saw'); if (v > bv) { bv = v; best = k; } } if (bv < 0.0) return late(F, r); return [best, 'saw'];
}
function fight(id, bot, mind, r, his) { const d = R.NightRooms.defs[id], o = Object.assign({ room: id, hp: 20, hpMax: 20, hpR: 20, hpRMax: 20, mind }, (d && d.fight) || {}); if (id === 'nave') o.steps = { p: 4, r: 4 }; o.hpR = o.hpRMax = Math.round(o.hpR * (his || pct) / 100);
  const F = N.start(o); if (F.oath) F.oath.p = 0; let i = 0; while (!F.over && i++ < 200) { if (F.oath && !F.oath.p) R.NightRooms.defs.oath.swear(F, 2 + (r() < 0.5 ? 1 : 0)); N.seal(F, r); const a = bots[bot](F, r); if (F.room === 'leak' && bot === 'thinker' && a[0] === ANS[F.now.k] && r() < 0.5) { F.call = true; a[0] = ANS[ANS[a[0]]]; } A.answer(F, a[0], a[1], r); } return F; }
module.exports = { fight, bots, R };
if (require.main === module) {
  R.Game = { rng: { next: Math.random } };
  for (const id of ['nave'].concat(Object.keys(R.NightRooms.defs))) {
    if (only && only !== id) continue; let s = id.padEnd(9), stuck = 0;
    for (const b in bots) { let w = 0, t = 0, by = {}; for (let i = 0; i < n; i++) { const F = fight(id, b, A.mind(i * 7919 + 13), Math.random); if (!F.over) { stuck++; continue; } if (F.over.winner === 'p') w++; t += F.turn; by[F.over.by] = (by[F.over.by] || 0) + 1; } s += ' ' + b + ' ' + String(Math.round(100 * w / n)).padStart(3) + ' (' + (t / n).toFixed(0) + ')'; if (b === 'thinker') s += ' ' + Object.keys(by).map(k => k + Math.round(100 * by[k] / n)).join(' '); }
    const w = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < n; i++) { const m = A.mind(i * 7919 + 13); for (let j = 0; j < 6; j++) if ((fight(id, 'thinker', m, Math.random).over || {}).winner === 'p') w[j]++; }
    console.log(s + '  | ' + [0, 1, 3, 5].map(j => Math.round(100 * w[j] / n)).join(' ') + (stuck ? '  STUCK ' + stuck : ''));
  }
}
