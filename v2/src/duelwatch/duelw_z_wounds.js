// SHOW ME MY RIVAL 2.0 - the Duel read from his body: what the fight leaves on him. Nothing of it heals, so by the last light you see the whole day on him.
//   first hour: two cuts in his coat    second: the scarf is cut short, a third cut, the porcelain cracks    third: the crack runs on, the hem hangs in rags    last: a piece of the mask is gone. Behind it is nothing
// It only paints. It is read off his bar (sc.view), so a wound opens when steel lands and not before.
(function (R) {
  'use strict';
  var G = R.Rig7, B = G && G.BODY.champ, DR = R.DuelRoom, X = R.DuelWatch, M = Math, sc = R.Scenes.dwatch, P7, RED, DEEP; if (!B || !DR || !sc) return;
  P7 = G.C.P7; RED = P7.cloth[4]; DEEP = P7.cloth[2];
  // 0 untouched .. 4 beaten: whole numbers are the hours behind him
  X.worn = function () { var F = sc.view; return R.Engine.sceneName === 'dwatch' && F ? F.i + (F.rMax ? M.max(0, M.min(1, 1 - F.r / F.rMax)) : 0) : 0; };
  // [from which wound on, round his coat 0..1, down it 0..1, how far it slants, how long, how wide]. Each on both sides of him, since he turns
  var CUTS = [[0.3, 0.19, 0.2, 0.42, 0.24, 0.030], [0.7, 0.3, 0.44, -0.4, 0.22, 0.028], [1.5, 0.16, 0.62, 0.36, 0.2, 0.034], [2.6, 0.32, 0.14, -0.5, 0.26, 0.032]], w = 0;
  function cut(u, q) {
    var i, c, a, d, k; if (u > 0.5) u = 1 - u;
    for (i = 0; i < CUTS.length; i++) { c = CUTS[i]; if (w < c[0]) return 0; a = (q - c[2]) / c[4]; if (a < 0 || a > 1) continue; d = M.abs(u - c[1] - (q - c[2]) * c[3]); k = c[5] * (1 - M.pow(2 * a - 1, 2) * 0.8); if (d < k) return RED; if (a > 0.7 && d < k + 0.014) return DEEP; }
    return 0;
  }
  function tooth(u, n) { var x = M.sin(M.floor(u * n) * 78.23 + 4.1) * 43758.5; return x - M.floor(x); }
  (function (col) { B.cloth[0].col = function (U, Q, T, inner) { var c; if (w > 2.2 && Q > 1 - 0.05 - (w > 3 ? 0.2 : 0.13) * tooth(U, 23)) return 0; if (!inner && w > 0.29) { c = cut(U, Q); if (c) return c; } return col(U, Q, T, inner); }; })(B.cloth[0].col);
  function shorter(o, at) { var col = o.col; o.col = function (U, Q, T, inner) { var l = w < at[0] ? 1 : w < at[1] ? 0.66 : 0.42; if (l < 1 && Q > l - 0.09 * tooth(U, 5)) return 0; return col(U, Q, T, inner); }; }
  shorter(B.cloth[1], [1, 3]); shorter(B.cloth[2], [2, 9]);
  (function (draw) { B.draw = function (C, K) { w = X.worn(); return draw.call(this, C, K); }; })(B.draw);
  // the porcelain. A line of [across, down] that grows; then the corner over his eye breaks out
  var CRACK = [[0.3, 0.02], [0.4, 0.12], [0.33, 0.22], [0.44, 0.31], [0.4, 0.4], [0.5, 0.5], [0.44, 0.6], [0.54, 0.7], [0.5, 0.8], [0.58, 0.95]];
  DR.mask = function (dots, W, H, t) {
    var n = w < 1.6 ? 0 : w < 2 ? 4 : w < 2.5 ? 6 : 10, i, j, a, b, q, x, y; if (!n) return;
    for (i = 1; i < n; i++) { a = CRACK[i - 1]; b = CRACK[i]; q = M.ceil((b[1] - a[1]) * H); for (j = 0; j <= q; j++) dots(W, H, M.round((a[0] + (b[0] - a[0]) * j / q) * W), M.round((a[1] + (b[1] - a[1]) * j / q) * H), t, 1, P7.night[0]); }
    if (w > 2.95) for (y = 0; y < H * 0.34; y++) { x = M.round(W * (0.56 + 1.5 * M.max(0, y / H - 0.14))) + (y >> 1 & 1); dots(W, H, x, y, W, 1, P7.night[0]); }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
