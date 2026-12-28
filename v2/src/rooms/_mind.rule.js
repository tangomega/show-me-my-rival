// SHOW ME MY RIVAL 2.0 - how the Rival thinks in a room whose goal gives a score (R.NightRooms: score(F) -> -1..1, good for the player).
//   He plays every pair of blows through on a copy of the state, some exchanges deep, and mixes his blows so that no single answer beats him. He sees only what lies open: a room with hidden things gives guess(F), a copy in which they are drawn anew.
//   R.NightMind.mix(F, depth) -> { p: {S, G, F}, r: {S, G, F}, v }     what each side should throw how often
//   R.NightMind.extra(F, w)   what was added to a hit from outside the room (the coal, a thing found on the way): rooms with hits of their own add it back
(function (R) {
  'use strict';
  var KS = ['S', 'G', 'F'], M = R.NightMind = { DEPTH: 2, SLIP: 0.12 };
  function copy(F) { var q = {}, k; for (k in F) if (k !== 'log' && k !== 'seen') q[k] = F[k]; q = JSON.parse(JSON.stringify(q)); q.log = []; q.seen = {}; q.habits = []; q.sim = true; return q; }
  function leaf(F) { return F.over ? (F.over.winner === 'p' ? 1 : -1) : Math.max(-0.98, Math.min(0.98, R.NightRooms.of(F).score(F))); }
  // the mix of a small table (rows: the player's blows, he wants it high) by regret matching
  function solve(A) {
    var n = A.length, m = A[0].length, rp = [], rr = [], sp = [], sr = [], i, j, t, x, y, u, w, v = 0, z; for (i = 0; i < n; i++) rp[i] = sp[i] = 0; for (j = 0; j < m; j++) rr[j] = sr[j] = 0;
    function norm(r) { var s = 0, o = [], q; for (q = 0; q < r.length; q++) s += Math.max(0, r[q]); for (q = 0; q < r.length; q++) o[q] = s > 0 ? Math.max(0, r[q]) / s : 1 / r.length; return o; }
    for (t = 1; t <= 160; t++) {
      x = norm(rp); y = norm(rr); v = 0; u = []; w = []; for (i = 0; i < n; i++) { u[i] = 0; for (j = 0; j < m; j++) u[i] += y[j] * A[i][j]; v += x[i] * u[i]; } for (j = 0; j < m; j++) { w[j] = 0; for (i = 0; i < n; i++) w[j] += x[i] * A[i][j]; }
      for (i = 0; i < n; i++) { rp[i] = Math.max(0, rp[i] + u[i] - v); sp[i] += t * x[i]; } for (j = 0; j < m; j++) { rr[j] = Math.max(0, rr[j] + v - w[j]); sr[j] += t * y[j]; }
    }
    z = t * (t - 1) / 2; for (i = 0; i < n; i++) sp[i] /= z; for (j = 0; j < m; j++) sr[j] /= z; v = 0; for (i = 0; i < n; i++) for (j = 0; j < m; j++) v += sp[i] * sr[j] * A[i][j]; return { p: sp, r: sr, v: v };
  }
  function play(F, a, b) { var c = copy(F); c.now = { k: b, habit: null, bet: false }; R.Night.resolve(c, a, false); return c; }
  function look(F, d) {
    var ps = R.Night.kinds(F.p.hand), rs = R.Night.kinds(F.r.hand), A = ps.map(function (a) { return rs.map(function (b) { var c = play(F, a, b); return c.over || d <= 1 ? leaf(c) : look(c, d - 1).v * 0.97; }); }), q = solve(A); q.ps = ps; q.rs = rs; return q;
  }
  M.mix = function (F, depth) { var q = look(F, depth || M.DEPTH), o = { p: {}, r: {}, v: q.v }; KS.forEach(function (k) { o.p[k] = o.r[k] = 0; }); q.ps.forEach(function (k, i) { o.p[k] = q.p[i]; }); q.rs.forEach(function (k, i) { o.r[k] = q.r[i]; }); return o; };
  M.his = function (F, hs) { var d = R.NightRooms.of(F), q = M.mix(d.guess ? d.guess(F) : F, F.watch ? 2 : d.depth), n = hs.length; return hs.map(function (k) { return (1 - M.SLIP) * (q.r[k] || 0) + M.SLIP / n; }); };
  // would he be a fool to throw k now, habit or not? Against your best mix it leaves him clearly worse off than his own
  M.fool = function (F, k) { var d = R.NightRooms.of(F), G = d.guess ? d.guess(F) : F, q = look(G, 2), v = 0; q.ps.forEach(function (a, i) { var c = play(G, a, k); v += q.p[i] * (c.over ? leaf(c) : look(c, 1).v); }); return v - q.v > 0.3; };
  M.extra = function (F, w) { return w - R.Night.W[Math.min(F.t, 5)]; };
  // health as a score: who has more of his own
  M.health = function (F) { return F.p.hp / F.p.max - F.r.hp / F.r.max; };
  M.free = function (F, res) { F.p.hand = { S: 2, G: 2, F: 2 }; F.r.hand = { S: 2, G: 2, F: 2 }; F.t = 0; F.fresh = false; res.ev = res.ev.filter(function (e) { return e !== 'hand'; }); };      // blows are not spent here
})(globalThis.RIVAL = globalThis.RIVAL || {});
