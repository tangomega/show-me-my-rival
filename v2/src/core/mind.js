// SHOW ME MY RIVAL 2.0 - R.Mind: how a seat picks its blow (pure). It looks a few exchanges ahead with the real rule
// (R.Rule.peek, so every room sentence is understood without extra code), solves each exchange as a small game of
// mixes, and plays the mix. It reads nothing but the public state F, and it is asked BEFORE the other seat chooses.
(function (R) {
  'use strict';
  var Rule;

  // Value of the 3x3 (or smaller) zero-sum game A[i][j] for the row player, and the row mix that earns it.
  function solve(A, nr, nc, mix) {
    var best = -1e9, bp = [0, 0, 0], i, j, r1, r2, c1, c2, x, v;
    function ev(p) { var m = 1e9; for (var c = 0; c < nc; c++) { var s = 0; for (var r = 0; r < nr; r++) s += p[r] * A[r][c]; if (s < m) m = s; } return m; }
    for (i = 0; i < nr; i++) { x = [0, 0, 0]; x[i] = 1; v = ev(x); if (v > best) { best = v; bp = x; } }
    for (r1 = 0; r1 < nr; r1++) for (r2 = r1 + 1; r2 < nr; r2++) for (c1 = 0; c1 < nc; c1++) for (c2 = c1 + 1; c2 < nc; c2++) {
      var a = A[r1][c1], b = A[r1][c2], c = A[r2][c1], d = A[r2][c2], den = (a - b) - (c - d);
      if (Math.abs(den) < 1e-12) continue;
      var t = (d - c) / den; if (t < 0 || t > 1) continue;
      x = [0, 0, 0]; x[r1] = t; x[r2] = 1 - t; v = ev(x); if (v > best + 1e-12) { best = v; bp = x; }
    }
    if (nr === 3 && nc === 3) {      // full support: x.A = v on every column, sum x = 1
      var M = [], k, pv, f, ok = true;
      for (j = 0; j < 3; j++) M.push([A[0][j], A[1][j], A[2][j], -1, 0]);
      M.push([1, 1, 1, 0, 1]);
      for (i = 0; i < 4 && ok; i++) {
        pv = i; for (k = i; k < 4; k++) if (Math.abs(M[k][i]) > Math.abs(M[pv][i])) pv = k;
        if (Math.abs(M[pv][i]) < 1e-12) { ok = false; break; }
        var tmp = M[i]; M[i] = M[pv]; M[pv] = tmp;
        for (k = 0; k < 4; k++) if (k !== i) { f = M[k][i] / M[i][i]; for (j = i; j < 5; j++) M[k][j] -= f * M[i][j]; }
      }
      if (ok) {
        x = [M[0][4] / M[0][0], M[1][4] / M[1][1], M[2][4] / M[2][2]];
        if (x[0] > -1e-9 && x[1] > -1e-9 && x[2] > -1e-9) { for (i = 0; i < 3; i++) if (x[i] < 0) x[i] = 0; v = ev(x); if (v > best + 1e-12) { best = v; bp = x; } }
      }
    }
    if (mix) { mix[0] = bp[0]; mix[1] = bp[1]; mix[2] = bp[2]; }
    return best;
  }

  // How good F looks for `side`, -1..1, when the looking ahead stops. A sentence may add its own term (hook value).
  function stand(F, side) {
    if (F.over) return F.over.winner === side ? 1 : -1;
    var me = F[side], he = F[Rule.other(side)];
    var v = (me.hp / me.max - he.hp / he.max) * 0.8;
    var s = Rule.sentenceOf(F);
    if (s && s.value) v += s.value(F, side) || 0;
    return v > 0.95 ? 0.95 : v < -0.95 ? -0.95 : v;
  }

  function value(F, side, depth, mixOut, kindsOut) {
    if (F.over || depth <= 0) return stand(F, side);
    var opp = Rule.other(side), mine = Rule.legal(F, side), his = Rule.legal(F, opp), A = [], i, j;
    for (i = 0; i < mine.length; i++) {
      A.push([]);
      for (j = 0; j < his.length; j++) {
        var res = side === 'p' ? Rule.peek(F, mine[i], his[j]) : Rule.peek(F, his[j], mine[i]);
        A[i].push(value(res.F, side, depth - 1));
      }
    }
    if (kindsOut) for (i = 0; i < mine.length; i++) kindsOut.push(mine[i]);
    return solve(A, mine.length, his.length, mixOut);
  }

  // opts: { side:'r', depth:3, skill:0..1 (the share of turns it thinks; the rest it throws any legal blow) }
  // Returns { k, slot, mix:{S,G,F}, thought:bool }.
  function choose(F, rng, opts) {
    Rule = R.Rule; opts = opts || {};
    var side = opts.side || 'r', kinds = Rule.legal(F, side), mixm = { S: 0, G: 0, F: 0 }, k, i;
    var thought = !(typeof opts.skill === 'number' && rng.next() >= opts.skill);
    if (kinds.length === 1) { k = kinds[0]; mixm[k] = 1; }
    else if (!thought) { var own = kinds.filter(function (q) { return Rule.left(F, side, q) > 0; }); k = (own.length ? own : kinds)[rng.int((own.length ? own : kinds).length)];   /* a careless blow is one he holds, never a letting go */ for (i = 0; i < kinds.length; i++) mixm[kinds[i]] = 1 / kinds.length; }
    else {
      var mix = [0, 0, 0], ks = [];
      value(F, side, opts.depth || 3, mix, ks);
      var tr = Math.max(opts.tremble || 0, F[side].thrown === 0 ? (opts.open === undefined ? 0.45 : opts.open) : 0);   // the first blow of a hand is never a habit
      if (tr) { opts = Object.assign({}, opts, { tremble: tr }); }
      if (opts.tremble) for (i = 0; i < ks.length; i++) mix[i] = mix[i] * (1 - opts.tremble) + opts.tremble / ks.length;   // never quite the same opening
      var u = rng.next(), s = 0; k = null;
      for (i = 0; i < ks.length; i++) { mixm[ks[i]] = mix[i]; s += mix[i]; if (k === null && u < s) k = ks[i]; }
      if (k === null) for (i = ks.length - 1; i >= 0; i--) if (mix[i] > 0) { k = ks[i]; break; }
      if (k === null) k = ks[0];
    }
    var sl = Rule.slotOf(F, side, k); return { k: k, slot: sl, mix: mixm, thought: thought };   // a kind he does not hold: he lets go (the rule takes the kind's letter)
  }

  R.Mind = { choose: choose, value: function (F, side, depth) { Rule = R.Rule; return value(F, side, depth); }, solve: solve, stand: function (F, s) { Rule = R.Rule; return stand(F, s); } };
})(globalThis.RIVAL = globalThis.RIVAL || {});
