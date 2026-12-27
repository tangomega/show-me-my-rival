// Bots in the rooms of the fortress when he can be watched (src/night/night_read.rule.js). node v2/tools/lab_read.js [fights] [room]
//   random: any blow before he moves. watcher: watches whenever he can and believes the body. counter: never watches, one turn ahead, knows the habits his fights showed him.
//   player: a careful person. Takes what is worth more: his best blow now, or a look first. Sees the body right 92 times in 100 and the sign, once he knows it, 85. blind: the same without knowing about signs or empty blows.
//   Each: wins in 100 (exchanges), and how many of his turns were looks.
'use strict';
const fs = require('fs'), path = require('path'), src = path.join(__dirname, '../src');
['read/read.rule.js', 'night/night.rule.js', 'night/night_read.rule.js'].forEach(f => require(path.join(src, f)));
fs.readdirSync(path.join(src, 'rooms')).filter(f => f.endsWith('.rule.js')).forEach(f => require(path.join(src, 'rooms', f)));
const R = globalThis.RIVAL, N = R.Night, A = R.NightRead, ANS = N.ANS, n = +process.argv[2] || 500, only = process.argv[3], rnd = Math.random; Object.assign(A, JSON.parse(process.env.TUNE || '{}'));
const any = F => { const k = N.kinds(F.p.hand); return k[Math.floor(rnd() * k.length)]; };
const spread = F => { const ks = N.kinds(F.r.hand), h = N.habitNow(F), q = {}, on = h && N.known(F).some(x => x.sit === h[0] && x.k === h[2]); for (const k of ks) q[k] = (on ? 1 - F.hold : 1) / ks.length; if (on && q[h[1]] !== undefined) q[h[1]] += F.hold; return q; };
const val = (F, a, k, light) => { const w = N.winner(F, a, k); return w === 'p' ? light ? 0.3 : N.worth(F, 'p', a, false) : -N.worth(F, 'r', k, false); };
const best = (F, q, light) => { let b = null, bv = -1e9; for (const a of N.kinds(F.p.hand)) { let v = 0; for (const k in q) v += q[k] * val(F, a, k, light); v += rnd() * 1e-6; if (v > bv) { bv = v; b = a; } } return [b, bv]; };
const seen = (F, smart) => { const show = rnd() < 0.92 ? F.now.show : N.KS[Math.floor(rnd() * 3)], m = F.read.m, ks = N.kinds(F.r.hand); let lie = 0.1; if (smart) { if (!F.r.hand[show]) lie = 1; else if (m.known.sign) lie = rnd() < 0.85 ? F.now.lie ? 0.95 : 0.02 : 0.35; else lie = 0.35; } const real = ANS[ANS[show]], q = {}; for (const k of ks) q[k] = 0.02; if (q[show]) q[show] += 1 - lie; if (q[real]) q[real] += lie; return q; };
// a look is spent where the best blow now is not good enough, sooner when the hand is nearly over
const player = smart => F => { const s = spread(F), b = best(F, s, false); if (!A.canWatch(F)) return [b[0], 'knew']; let look = 0; for (const k in s) { let v = -9; for (const a of N.kinds(F.p.hand)) v = Math.max(v, val(F, a, k, false)); look += s[k] * v; } if ((look - b[1]) < (SAVE / F.read.looks)) return [b[0], 'knew']; return [best(F, seen(F, smart), false)[0], 'saw']; }, SAVE = 0.8;
const bots = { random: F => [any(F), 'knew'], watcher: F => A.canWatch(F) ? [F.p.hand[ANS[F.now.show]] ? ANS[F.now.show] : any(F), 'saw'] : [any(F), 'knew'], counter: F => [best(F, spread(F), false)[0], 'knew'], blind: player(false), player: player(true) };
for (const id of ['nave'].concat(Object.keys(R.NightRooms.defs))) {
  if (only && only !== id || id === 'outer') continue; let s = id.padEnd(9);
  for (const b in bots) { let w = 0, t = 0, l = 0, stuck = 0; for (let i = 0; i < n; i++) { const o = Object.assign({ room: id, hp: 20, hpMax: 20, hpR: 20, hpRMax: 20, habits: N.draw(rnd, 3), hold: 0.68, bet: false, mind: A.mind(i * 7919 + 13) }, (R.NightRooms.defs[id] || {}).fight || {}); if (id === 'nave') o.steps = { p: 4, r: 4 }; o.mind.known.sign = i % 2 === 0;
      const F = N.start(o); let c = 0; while (!F.over && c++ < 200) { if (F.oath && !F.oath.p) R.NightRooms.defs.oath.swear(F, 2); N.seal(F, rnd); const a = bots[b](F); if (a[1] === 'saw') l++; A.answer(F, a[0], a[1], false, rnd); } if (!F.over) stuck++; else if (F.over.winner === 'p') w++; t += F.turn; }
    s += '  ' + b + ' ' + String(Math.round(100 * w / n)).padStart(3) + ' (' + (t / n).toFixed(0) + ', ' + Math.round(100 * l / t) + '%)' + (stuck ? ' STUCK ' + stuck : ''); }
  console.log(s);
}
