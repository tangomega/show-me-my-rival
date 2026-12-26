// SHOW ME MY RIVAL - the champion's duel (fight 7 for the one who spared all six): its rules and his mind. No drawing here (scenes/scene7_duel.js).
// Two equals: the same health, the same damage, no healing, and he never says what is not so.
//   What hits you is yours: a blow that lands goes over into the sword of the one it hit. There it wins a tie, and it hits for LV: 6, then 8 when it
//   comes back, then 10. A 10 breaks when it lands. Each carries one at a time, a new one takes the place of the old one. Every other blow hits for BASE.
//   The oath: while he carries an 8 or a 10 he does not play the one blow that beats it, and says so.
//   Each of them falls once, at half health. The one who stands gives the sword back, or cuts. Cut him, and he owes you one: when you fall, or with his next blow.
// He learns, from past turns only: many plain habits and many ways to count, each weighed by how well it has foretold you (a mind may be kept from duel to duel).
// He leans on that reading by LEAN and keeps himself covered against being wrong in it.
(function (R) {
  'use strict';
  var M = ['S', 'G', 'F'], TUNE = { HP: 56, HALF: 28, CUT: 8, BASE: 3, LV: [6, 8, 10], OATH: 2, LEAN: 0.75, SURE: 0.85, SHARE: 0.03, PRIOR: 3 };
  // a carried blow as a number: 0 nothing, else 1 + move * 3 + step - 1
  function mv(h) { return h ? Math.floor((h - 1) / 3) : -1; }
  function step(h) { return h ? (h - 1) % 3 + 1 : 0; }
  function over(a) { return (a + 1) % 3; }                                                       // the blow that beats a
  function sworn(b) { return step(b) >= TUNE.OATH ? over(mv(b)) : -1; }
  // a and b carried, x against y -> k 1 | 0 | -1, n damage, s step of the blow that landed, a and b afterwards
  function meet(a, b, x, y) {
    var p = mv(a) === x, r = mv(b) === y, k = x === y ? (p ? 1 : 0) - (r ? 1 : 0) : x === over(y) ? 1 : -1, s, w, l; if (!k) return { k: 0, n: 0, s: 0, a: a, b: b };
    s = k > 0 ? (p ? step(a) : 0) : r ? step(b) : 0; w = s ? 0 : k > 0 ? a : b; l = s === 3 ? (k > 0 ? b : a) : 1 + (k > 0 ? x : y) * 3 + s;
    return { k: k, n: s ? TUNE.LV[s - 1] : TUNE.BASE, s: s, a: k > 0 ? w : l, b: k > 0 ? l : w };
  }
  // a game of three against three, solved: [what it is worth, the first one's play, the other one's]. Row is you
  function solve(m) {
    var i, j, k, q, a, b, c, d, z, u, w, v, p, s;
    function ok() { for (var e = 0; e < 3; e++) if (p[0] * m[0][e] + p[1] * m[1][e] + p[2] * m[2][e] < v - 1e-7 || s[0] * m[e][0] + s[1] * m[e][1] + s[2] * m[e][2] > v + 1e-7) return false; return true; }
    for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) { p = [0, 0, 0]; s = [0, 0, 0]; p[i] = s[j] = 1; v = m[i][j]; if (ok()) return [v, p, s]; }
    for (i = 0; i < 2; i++) for (k = i + 1; k < 3; k++) for (j = 0; j < 2; j++) for (q = j + 1; q < 3; q++) {
      a = m[i][j]; b = m[i][q]; c = m[k][j]; d = m[k][q]; z = a - b - c + d; if (Math.abs(z) < 1e-12) continue; u = (d - c) / z; w = (d - b) / z; if (u < 0 || u > 1 || w < 0 || w > 1) continue;
      p = [0, 0, 0]; s = [0, 0, 0]; p[i] = u; p[k] = 1 - u; s[j] = w; s[q] = 1 - w; v = (a * d - b * c) / z; if (ok()) return [v, p, s];
    }
    function three(t) {                                                                          // all three buttons on both sides
      var f = [0, 1, 2].map(function (e) { return [0, 1, 2].map(function (g) { var x = (e + 1) % 3, y = (e + 2) % 3, l = (g + 1) % 3, n = (g + 2) % 3; return t[x][l] * t[y][n] - t[x][n] * t[y][l]; }); }), all = 0, r = [0, 0, 0], h = [0, 0, 0];
      f.forEach(function (e, x) { e.forEach(function (g, y) { all += g; r[x] += g; h[y] += g; }); }); v = (t[0][0] * f[0][0] + t[0][1] * f[0][1] + t[0][2] * f[0][2]) / all; p = r.map(function (e) { return e / all; }); s = h.map(function (e) { return e / all; });
    }
    three(m); return [v, p, s];
  }
  // What it is worth to carry a while he carries b, in health; and the play nobody can read. Worked out once
  var WORTH = [], EVEN = [];
  function table(a, b, lost) { var f = sworn(b); return [0, 1, 2].map(function (x) { return [0, 1, 2].map(function (y) { if (y === f) return 99; var o = meet(a, b, x, y); return o.k * o.n * (lost || 1) + 0.93 * (WORTH[o.a * 10 + o.b] || 0); }); }); }
  function work() { var t, i, n; for (t = 0; t < 40; t++) { n = []; for (i = 0; i < 100; i++) { EVEN[i] = solve(table(Math.floor(i / 10), i % 10)); n[i] = EVEN[i][0]; } WORTH = n; } }
  function even(a, b) { if (!EVEN.length) work(); return EVEN[a * 10 + b]; }
  function draw(p, rnd) { var u = rnd(), i; for (i = 0; i < 2; i++) if ((u -= p[i]) < 0) return i; return 2; }

  // ---------------------------------------------------------------- how he reads you. h: your last blow y, the one before z, his last x, how it went w (1 you, 2 he), n turns, s who is behind, vy vx the last time under an oath
  var FROM = [function () { return 0; }, function (h, a) { return mv(a); }, function (h, a, b) { return mv(b); }, function (h) { return h.y; }, function (h) { return h.x; }, function (h) { return h.n % 3; }, function (h) { return h.z; }, function (h) { return (h.n >> 1) % 3; }];
  var CASE = [function () { return 0; }, function (h) { return h.w; }, function (h, a, b) { return (a ? 1 : 0) + (b ? 2 : 0); }, function (h) { return h.n % 2; }, function (h) { return h.s; }], COUNT = [], HABIT = [];
  function pair(f, g) { return function (h, a, b) { return f(h, a, b) * 4 + g(h, a, b) + 5; }; }
  (function () {
    var f = FROM, two = CASE[3], w = CASE[1], none = f[0], i, on = [none, function (h, a) { return a ? 0 : -1; }, function (h, a, b) { return b ? 0 : -1; }, function (h, a) { return a ? -1 : 0; }, function (h, a, b) { return b ? -1 : 0; }, function (h) { return h.w === 2 ? 0 : -1; }, function (h) { return h.w === 1 ? 0 : -1; }, function (h) { return h.w ? -1 : 0; }, function (h, a) { return step(a) > 1 ? 0 : -1; }, function (h, a, b) { return step(b) > 1 ? 0 : -1; }, function (h) { return h.n % 2 ? -1 : 0; }, function (h) { return h.n % 2 ? 0 : -1; }];
    [none, f[3], f[4], f[1], f[2], pair(f[1], f[2]), pair(w, f[3]), pair(f[3], f[4]), pair(f[3], f[6]), two, f[5], pair(two, f[2]), pair(two, f[1]), pair(f[5], f[3]), pair(two, f[3]), pair(two, f[4]), pair(f[5], f[2]), pair(f[5], f[1]), pair(f[5], f[4])].forEach(function (g) { COUNT.push([null, g]); });
    f.forEach(function (g) { CASE.forEach(function (c) { COUNT.push([g, c]); }); });
    [none, function (h) { return 2 + h.vy; }, function (h) { return 6 + h.vx; }].forEach(function (c) { COUNT.push([function (h, a, b) { return sworn(b) < 0 ? -1 : mv(b); }, c]); });
    for (i = 0; i < 216; i++) HABIT.push({ from: f[i % 6], by: Math.floor(i / 6) % 3, on: on[Math.floor(i / 18)], w: (i < 18 ? 3 : 1) * (i % 6 === 2 && Math.floor(i / 6) % 3 === 1 ? (i < 18 || i >= 36 && i < 54 || i >= 162 && i < 180 ? 15 : 2) : 1) / 72 });
  })();
  var NC = COUNT.length, ALL = NC + HABIT.length + 2, FIRST = [];
  (function () { var s = 0, i; for (i = 0; i < ALL; i++) s += FIRST[i] = i < NC ? 1 / NC : i < ALL - 2 ? HABIT[i - NC].w : i < ALL - 1 ? 0.5 : 0.1; FIRST = FIRST.map(function (x) { return x / s; }); })();
  function mind() { return { h: null, seen: [], w: FIRST.slice(), mean: FIRST.slice() }; }
  function fresh(m) { m.h = { y: -1, z: -1, x: -1, w: 0, n: 0, s: 0, vy: -1, vx: -1 }; return m; }
  function guess(m, a, b) {
    var e = even(a, b)[1], h = m.h, sum = 0, f = [0, 0, 0], say = [], lo = (1 - TUNE.SURE) / 2;
    COUNT.forEach(function (c, i) {
      var r = c[0] ? c[0](h, a, b) : 0, key = i + '_' + c[1](h, a, b), k = m.seen[key] || [0, 0, 0], pr = c[0] ? 1 : TUNE.PRIOR, n = k[0] + k[1] + k[2] + pr; if (r < 0) return;
      say[i] = { p: [0, 1, 2].map(function (q) { return (k[(q - r + 3) % 3] + pr * e[q]) / n; }), r: r, key: key };
    });
    HABIT.forEach(function (c, i) { var r = c.from(h, a, b), q = (r + c.by) % 3; if (r >= 0 && c.on(h, a, b) >= 0) say[NC + i] = { p: [0, 1, 2].map(function (x) { return x === q ? TUNE.SURE : lo; }) }; });
    say[ALL - 2] = { p: e.map(function (x) { return Math.max(0.02, x); }) }; say[ALL - 1] = { p: [1 / 3, 1 / 3, 1 / 3] };
    say.forEach(function (s, i) { sum += m.w[i]; for (var q = 0; q < 3; q++) f[q] += m.w[i] * s.p[q]; });
    m.say = say; m.f = f.map(function (x) { return x / sum; }); return m.f;
  }
  function learn(m, b, y, x, k) {
    var h = m.h, sum = 0, f = Math.max(0.001, m.f[y]), v = sworn(b);
    m.say.forEach(function (s, i) { m.w[i] *= Math.max(0.02, s.p[y]) / f; if (!s.key) return; var c = m.seen[s.key] = m.seen[s.key] || [0, 0, 0], d = COUNT[i][0] ? 0.85 : 0.92, q; for (q = 0; q < 3; q++) c[q] *= d; c[(y - s.r + 3) % 3]++; });
    m.w.forEach(function (w) { sum += w; }); m.w = m.w.map(function (w, i) { w /= sum; m.mean[i] += (w - m.mean[i]) / (h.n + 2); return (1 - TUNE.SHARE) * w + TUNE.SHARE * (FIRST[i] + m.mean[i]) / 2; });      // you may change your ways at any time, or go back to old ones
    if (v >= 0) { h.vy = (y - mv(b) + 3) % 3; h.vx = (x - mv(b) + 3) % 3; } h.z = h.y; h.y = y; h.x = x; h.w = k > 0 ? 1 : k < 0 ? 2 : 0; h.n++;
  }

  // ---------------------------------------------------------------- the duel
  // d: { hp, max, fell: { p, r }, cut (what you did when he fell: null, false, true), owes, over, held: { p, r } as numbers, n (exchanges), given (health your own blows took from you), mind }
  var D = { TUNE: TUNE, MOVES: M };
  D.start = function (m) { return { hp: { p: TUNE.HP, r: TUNE.HP }, max: TUNE.HP, fell: { p: false, r: false }, cut: null, owes: false, over: null, held: { p: 0, r: 0 }, n: 0, given: 0, down: null, mind: fresh(m || mind()), sealed: null }; };
  D.carries = function (d, who) { var h = d.held[who]; return h ? { m: M[mv(h)], step: step(h), n: TUNE.LV[step(h) - 1] } : null; };
  D.oath = function (d) { var v = sworn(d.held.r); return v < 0 ? null : M[v]; };                  // the blow he will not play now
  // He makes up his mind before you choose
  D.seal = function (d, rnd) {
    var a = d.held.p, b = d.held.r, t, g, z, l = TUNE.LEAN; d.mind.h.s = d.hp.p < d.hp.r ? 1 : d.hp.p > d.hp.r ? 2 : 0; g = guess(d.mind, a, b); t = table(a, b);
    z = [0, 1, 2].map(function (y) { return l * (g[0] * t[0][y] + g[1] * t[1][y] + g[2] * t[2][y]); });
    d.sealed = M[draw(solve(t.map(function (r) { return r.map(function (v, y) { return z[y] + (1 - l) * v; }); }))[2], rnd)]; return d.sealed;
  };
  // The most a blow of yours can do now, and the most it can cost: over all he may still play
  D.look = function (d, m) { var x = M.indexOf(m), f = sworn(d.held.r), o = { win: 0, lose: 0 }, y, q; for (y = 0; y < 3; y++) if (y !== f) { q = meet(d.held.p, d.held.r, x, y); if (q.k > 0) o.win = Math.max(o.win, q.n); if (q.k < 0) o.lose = Math.max(o.lose, q.n + (d.owes && d.fell.p ? TUNE.CUT : 0)); } return o; };
  // -> { pm, rm, winner 'p' | 'r' | null, clash, dmg (what the blow is), took (what it took: a fall stops it), step (0 plain .. 3), tie, repaid, fell: who | null, over }
  D.play = function (d, move) {
    var x = M.indexOf(move), y = M.indexOf(d.sealed), o = meet(d.held.p, d.held.r, x, y), w = o.k > 0 ? 'p' : o.k < 0 ? 'r' : null, l = w === 'p' ? 'r' : 'p', n = o.n, fell = null, paid = false;
    learn(d.mind, d.held.r, x, y, o.k); d.held.p = o.a; d.held.r = o.b;
    if (w) {
      if (!d.fell[l] && d.hp[l] - n <= TUNE.HALF) { n = d.hp[l] - TUNE.HALF; d.fell[l] = true; fell = l; d.down = l; } else if (l === 'p' && d.owes && d.fell.p) { paid = true; d.owes = false; n += TUNE.CUT; }
      n = Math.min(n, d.hp[l]); d.hp[l] -= n; if (!d.hp[l]) d.over = w; if (w === 'r' && o.s) d.given += Math.min(n, o.n);
    }
    d.n++; d.sealed = null;
    return { pm: move, rm: M[y], winner: w, clash: !w, dmg: o.n, took: n, step: o.s, tie: !!w && x === y, repaid: paid, fell: fell, over: d.over };
  };
  // He is down: G gives the sword back, S cuts him. You are down: he cuts if he owes you one. -> true: it was a cut
  D.answer = function (d, move) {
    var l = d.down, cut = l === 'r' ? move === 'S' : d.owes; if (!l) return false;
    if (l === 'r') { d.cut = d.owes = cut; } else d.owes = false; if (cut) d.hp[l] = Math.max(1, d.hp[l] - TUNE.CUT); d.down = null; return cut;
  };
  D.mind = mind; D.even = function (d) { return even(d.held.p, d.held.r)[1]; }; D.meet = meet; R.Duel7 = D;
})(globalThis.RIVAL = globalThis.RIVAL || {});
