// Bots in the rooms of the fortress when he shows you a blow and may be lying (src/night/night_read.rule.js). node v2/tools/lab_read.js [fights] [room]
//   random: any blow. believe: always believes him. doubt: never does. reader: works out at which moment the lie can still be, and counts what he still holds, spends a look when it is even, and plays for the room's goal. careful: the same without looks.
//   Each: wins in 100 (exchanges, how many of them hit nobody).
'use strict';
const fs = require('fs'), path = require('path'), src = path.join(__dirname, '../src');
['read/read.rule.js', 'night/profile.rule.js', 'night/night.rule.js', 'night/night_read.rule.js'].forEach(f => require(path.join(src, f)));
fs.readdirSync(path.join(src, 'rooms')).filter(f => f.endsWith('.rule.js')).forEach(f => require(path.join(src, 'rooms', f)));
const R = globalThis.RIVAL, N = R.Night, A = R.NightRead, ANS = N.ANS, n = +process.argv[2] || 500, only = process.argv[3], rnd = Math.random; Object.assign(A, JSON.parse(process.env.TUNE || '{}'));
const any = F => { const k = N.kinds(F.p.hand); return k[Math.floor(rnd() * k.length)]; }, has = (F, k) => F.p.hand[k] > 0 ? k : any(F);
const val = (F, a, k) => { const w = N.winner(F, a, k); return w === 'p' ? N.worth(F, 'p', a, false) : w === 'r' ? -N.worth(F, 'r', k, false) : 0; };
// he keeps a list of the moments at which the lie can still be
const lied = F => { const m = F.read.m, s = F.now.show, p = A.place(F); if (F.now.looked && Object.keys(m.learned).length) return F.now.lie ? 1 : 0; if (!F.r.hand[s]) return 1; if (!F.r.hand[ANS[ANS[s]]]) return 0; let l = A.ways(m).filter(w => w.join() !== F.from && A.PLACES.every(q => !m.facts[q] || (m.facts[q] === 'lie') === w.includes(q))); if (!l.length) l = [m.at]; return l.filter(w => w.includes(p)).length / l.length; };
const reader = looks => F => { let p = lied(F); if (looks && p > 0.2 && p < 0.8 && A.canLook(F)) { A.look(F); p = lied(F); } const s = F.now.show, real = ANS[ANS[s]]; let b = null, bv = -1e9; for (const a of N.kinds(F.p.hand)) { const v = (1 - p) * val(F, a, s) + p * val(F, a, real) + rnd() * 1e-6; if (v > bv) { bv = v; b = a; } } return b; };
const bots = { random: any, believe: F => has(F, ANS[F.now.show]), doubt: F => has(F, F.now.show), careful: reader(false), reader: reader(true) };
for (const id of ['nave'].concat(Object.keys(R.NightRooms.defs))) {
  if (only && only !== id || id === 'outer') continue; let s = id.padEnd(9);
  for (const b in bots) { let w = 0, t = 0, d = 0, stuck = 0; for (let i = 0; i < n; i++) { const o = Object.assign({ room: id, hp: 20, hpMax: 20, hpR: 20, hpRMax: 20, habits: [], bet: false, read: A.mind(i * 7919 + 13) }, (R.NightRooms.defs[id] || {}).fight || {}); if (id === 'nave') o.steps = { p: 4, r: 4 }; R.Profile.open(o, R.Profile.here(R.Profile.fresh(rnd), id));
      const F = N.start(o); let c = 0; while (!F.over && c++ < 200) { if (F.oath && !F.oath.p) R.NightRooms.defs.oath.swear(F, 2); N.seal(F, rnd); const at = F.read.m.at.join(), r = N.resolve(F, bots[b](F), false, rnd); if (!r.won) d++; if (r.moved) F.from = at; } if (!F.over) stuck++; else if (F.over.winner === 'p') w++; t += F.turn; }
    s += '  ' + b + ' ' + String(Math.round(100 * w / n)).padStart(3) + ' (' + (t / n).toFixed(0) + ', ' + Math.round(100 * d / t) + '%)' + (stuck ? ' STUCK ' + stuck : ''); }
  console.log(s);
}
