// SHOW ME MY RIVAL - the champion's duel (fight 7 for the one who spared all six): its rules and his mind. No drawing here (scenes/scene7_duel.js).
// Two equals: the same health, the same damage, no healing, and he never says what is not so.
//   A round is three exchanges. Before it both raise an order of the three blows; both orders are open. The raised blow of an exchange hits for RAISED
//   and wins a tie, unless the other raised the same one. Every other blow may still be played, for its plain damage.
//   Each of them falls once, at half health. The one who stands gives the sword back, or cuts. When you fall later, he does what you did to him.
// He learns: twenty-two ways to guess what you do next, weighed by how well each of them has guessed so far, over a balanced play that cannot be read.
(function (R) {
  'use strict';
  var M = ['S', 'G', 'F'], BASE = [3, 2, 2], TUNE = { HP: 40, HALF: 20, CUT: 8, RAISED: 4, SURE: 0.75, SAYS: 0.45, HEED: 0.4, ETA: 1.2, PRIOR: 3 };
  function beats(a, b) { return a === b ? 0 : (a === 0 && b === 2) || (a === 1 && b === 0) || (a === 2 && b === 1) ? 1 : -1; }
  function dmg(m, raised) { return raised ? TUNE.RAISED : BASE[m]; }
  // what a (against b) is worth to the one who raised A, when the other raised B: health taken, or lost
  function pay(A, B, a, b) { var na = a === A, nb = b === B, k = beats(a, b) || (na ? 1 : 0) - (nb ? 1 : 0); return k > 0 ? dmg(a, na) : k < 0 ? -dmg(b, nb) : 0; }
  // the play nobody can read, for whoever raised A against B: found by letting two players regret (once per pair, then kept)
  var EQ = {};
  function even(A, B) {
    var k = A * 3 + B, a = [0, 0, 0], b = [0, 0, 0], ca = [1, 1, 1], cb = [1, 1, 1], t, i, j, x, s; if (EQ[k]) return EQ[k];
    for (t = 0; t < 6000; t++) { for (i = j = 0, x = 1; x < 3; x++) { if (a[x] > a[i]) i = x; if (b[x] > b[j]) j = x; } ca[i]++; cb[j]++; for (x = 0; x < 3; x++) { a[x] += pay(A, B, x, j); b[x] -= pay(A, B, i, x); } }
    s = ca[0] + ca[1] + ca[2]; return (EQ[k] = ca.map(function (c) { return c / s; }));
  }
  function draw(p, rnd) { var u = rnd(), i; for (i = 0; i < 2; i++) if ((u -= p[i]) < 0) return i; return 2; }

  // A way to guess: [measured from which blow, and in which case]. y, x: your last blow and his; a, b: what you and he raised now
  var WAYS = [
    ['a', 0], ['b', 0], ['y', 0], ['x', 0], ['', 0], ['a', 'ya'], ['b', 'yb'], ['a', 'n3'], ['b', 'n3'], ['y', 'n3'], ['x', 'n3'], ['a', 'ya2'], ['b', 'yb2'], ['', 'y'], ['', 'n3'],
    ['a', 'n2'], ['b', 'n2'], ['y', 'n2'], ['x', 'n2'], ['a', 'w'], ['b', 'w'], ['y', 'w']];
  function from(w, h, a, b) { return w === 'a' ? a : w === 'b' ? b : w === 'y' ? h.y : w === 'x' ? h.x : 0; }
  function which(w, h) { return !w ? 0 : w === 'ya' ? h.oa : w === 'yb' ? h.ob : w === 'ya2' ? h.oa * 4 + h.pa : w === 'yb2' ? h.ob * 4 + h.pb : w === 'n3' ? h.n % 3 : w === 'n2' ? h.n % 2 : w === 'y' ? h.y + 1 : h.w; }
  function mind() { return { h: { y: -1, x: -1, oa: 3, ob: 3, pa: 3, pb: 3, n: 0, w: 0 }, seen: WAYS.map(function () { return {}; }), score: WAYS.map(function () { return 0; }), base: 0 }; }
  // how each way sees your next blow
  function views(m, a, b) {
    var e = even(a, b);
    return WAYS.map(function (w, i) {
      var r = from(w[0], m.h, a, b), k, n; if (r < 0) return e; k = m.seen[i][which(w[1], m.h)] || [0, 0, 0]; n = k[0] + k[1] + k[2] + TUNE.PRIOR;
      return [0, 1, 2].map(function (q) { return (k[(q - r + 3) % 3] + TUNE.PRIOR * e[q]) / n; });
    });
  }
  function guess(m, a, b) {
    var v = views(m, a, b), e = even(a, b), top = Math.max.apply(null, m.score.concat(m.base)), s = Math.exp(TUNE.ETA * (m.base - top)) * 2, o = e.map(function (x) { return x * s; });
    v.forEach(function (d, i) { var w = Math.exp(TUNE.ETA * (m.score[i] - top)), q; s += w; for (q = 0; q < 3; q++) o[q] += w * d[q]; });
    return o.map(function (x) { return x / s; });
  }
  function learn(m, a, b, y, x) {
    var v = views(m, a, b), e = even(a, b), h = m.h, p = pay(a, b, y, x);
    m.base = m.base * 0.93 + Math.log(Math.max(0.02, e[y]));
    WAYS.forEach(function (w, i) {
      var r = from(w[0], h, a, b), q, k, j; m.score[i] = m.score[i] * 0.93 + Math.log(Math.max(0.02, v[i][y])); if (r < 0) return;
      q = which(w[1], h); k = m.seen[i][q] = m.seen[i][q] || [0, 0, 0]; for (j = 0; j < 3; j++) k[j] *= 0.9; k[(y - r + 3) % 3]++;
    });
    h.pa = h.oa; h.pb = h.ob; h.oa = (y - a + 3) % 3; h.ob = (y - b + 3) % 3; h.y = y; h.x = x; h.n++; h.w = p > 0 ? 1 : p < 0 ? 2 : 0;
  }

  // ---------------------------------------------------------------- the duel
  // d: { hp, max, fell: { p, r }, cut (what you did when he fell: null, false, true), over, order: { p, r } | null, k (0..2), n (exchanges), mind }
  var D = { TUNE: TUNE, MOVES: M };
  D.start = function () { return { hp: { p: TUNE.HP, r: TUNE.HP }, max: TUNE.HP, fell: { p: false, r: false }, cut: null, over: null, order: null, k: 0, n: 0, round: 0, down: null, mind: mind(), sealed: null, thinks: null }; };
  // Both orders at once: he has settled his before he sees yours
  D.raise = function (d, mine, rnd) {
    var his = [0, 1, 2], i, j, t; for (i = 2; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); t = his[i]; his[i] = his[j]; his[j] = t; }
    d.order = { p: mine.slice(), r: his.map(function (m) { return M[m]; }) }; d.k = 0; d.round++; return d.order;
  };
  D.up = function (d, who) { return d.order ? d.order[who][d.k] : null; };
  // He makes up his mind before you choose. Once somebody has fallen he says what he expects, and it is what he expects: thinks = your blow, or null when he cannot tell
  D.seal = function (d, rnd) {
    var a = M.indexOf(D.up(d, 'p')), b = M.indexOf(D.up(d, 'r')), g = guess(d.mind, a, b), e = even(b, a), i, j, v, best = 0, bv = -99, top = 0;
    for (i = 1; i < 3; i++) if (g[i] > g[top]) top = i; d.thinks = g[top] >= TUNE.SAYS ? M[top] : null;
    if (D.speaks(d) && d.thinks && rnd() < TUNE.HEED) g = [0, 1, 2].map(function (q) { return q === top ? 1 : 0; });      // what he says, he often goes by; not always, or it would be a recipe
    for (i = 0; i < 3; i++) { v = rnd() * 1e-6; for (j = 0; j < 3; j++) v += g[j] * pay(b, a, i, j); if (v > bv) { bv = v; best = i; } }
    d.sealed = M[rnd() < TUNE.SURE ? best : draw(e, rnd)]; return d.sealed;
  };
  D.speaks = function (d) { return d.fell.p || d.fell.r; };
  // What a blow of yours would do: { hits: against which blow of his, n: for how much }
  D.look = function (d, m) { var a = M.indexOf(D.up(d, 'p')), i = M.indexOf(m); return { raised: i === a, n: dmg(i, i === a) }; };
  // -> { pm, rm, winner 'p' | 'r' | null, clash, dmg, raised (the winner's blow was his raised one), tie (won a tie by the raised blow), fell: who | null, over }
  D.play = function (d, move) {
    var a = M.indexOf(D.up(d, 'p')), b = M.indexOf(D.up(d, 'r')), y = M.indexOf(move), x = M.indexOf(d.sealed), v = pay(a, b, y, x), w = v > 0 ? 'p' : v < 0 ? 'r' : null, l = w === 'p' ? 'r' : 'p', n = Math.abs(v), fell = null;
    learn(d.mind, a, b, y, x);
    if (w) {
      if (!d.fell[l] && d.hp[l] - n <= TUNE.HALF) { n = d.hp[l] - TUNE.HALF; d.fell[l] = true; fell = l; d.down = l; }
      d.hp[l] = Math.max(0, d.hp[l] - n); if (!d.hp[l]) d.over = w;
    }
    d.n++; d.k++; d.sealed = null; if (d.k > 2) d.order = null;
    return { pm: move, rm: M[x], winner: w, clash: !w, dmg: n, raised: w === 'p' ? y === a : w === 'r' ? x === b : false, tie: !!w && y === x, fell: fell, over: d.over };
  };
  // He is down: G gives the sword back, S cuts him. You are down: he does what you did, and gives it back when he has not fallen yet. -> true: it was a cut
  D.answer = function (d, move) {
    var l = d.down, cut = l === 'r' ? move === 'S' : d.cut === true; if (!l) return false;
    if (l === 'r') d.cut = cut; if (cut) d.hp[l] = Math.max(1, d.hp[l] - TUNE.CUT); d.down = null; return cut;
  };
  D.pay = pay; D.even = even; D.guess = guess; R.Duel7 = D;
})(globalThis.RIVAL = globalThis.RIVAL || {});
