// SHOW ME MY RIVAL 2.0 - the Liar read from his body: the screen. Above, your health and how much thread is still in him. Below, your three buttons, which in room VI are no longer safe from him.
(function (R) {
  'use strict';
  var W = R.Watch, X = R.LiarWatch, K = R.Soot, M = Math, U = X.ui = {}, RED = R.Pal.R7.cloth, KS = W.KS, NAME = W.ui.NAME;
  function RC(g, c, x, y, w, h) { R.D.rect(g, M.round(x), M.round(y), w, h, c); }
  U.top = function (g, sc) {
    var F = sc.view, y = W.ui.layout().top, T = W.ui.T, i, w = 78, n = M.round(w * F.cuts / F.all), t = R.Engine.real, a, L = sc.lag; K.slab(g, 0, y + 14, false); T(g, 'YOU', 3, y + 5, K.BONE); for (i = 0; i < F.max; i++) RC(g, i < F.hp ? K.WHITE : K.DEEP, 23 + i * 6, y + 4, 5, 8);
    T(g, 'HIM', 177, y + 5, K.ASH, 'right'); for (i = 0; i < w; i++) { a = y + 8 + M.sin(i * 0.4 + t * 5) * (i < n ? 1.6 : 0); RC(g, i < n ? RED[4] : i < L ? K.WHITE : K.DEEP, 155 - i, a - (i < n ? 1 : 0), 1, i < n ? 3 : 1); }      // his thread: what is cut off is gone
  };
  U.rects = function () { var L = W.ui.layout(); return [0, 1, 2].map(function (i) { return { i: i, x: 2 + i * 59, w: 58, y: L.cards, h: L.cardH }; }); };
  U.hit = function (x, y) { var l = U.rects(), i, b; for (i = 0; i < 3; i++) { b = l[i]; if (x >= b.x - 1 && x < b.x + b.w + 1 && y >= b.y - 4 && y < b.y + b.h + 6) return i; } return null; };
  U.kindAt = function (sc, i) { var b = sc.b; return b && b.cards && sc.cardsOn ? X.card(b, i, sc.t) : (sc.F.i === 5 ? sc.F.order : KS)[i]; };
  function face(g, sc, b, k, x, y, w, press, dim) {
    var ink = press ? K.WHITE : dim ? K.DUST : K.INK, m = M.round((b.h - 62) / 2), s = w / b.w; if (w < 3) return; if (s > 0.97 && R.Sign && R.Sign.button(g, sc, { k: k, x: x, y: y, w: b.w, h: b.h }, function (c) { K.sign(g, k, x + 15, y + 9 + m, 28, c); W.ui.T(g, NAME[k], x + 29, y + 45 + m, c, 'center'); })) return;
    K.paper(g, x, y, M.round(w), b.h, 31 + KS.indexOf(k), { kind: press ? 2 : dim ? 3 : 0 }); if (s < 0.6) return; K.sign(g, k, x + M.round(w / 2) - 14, y + 9 + m, 28, ink); W.ui.T(g, NAME[k], x + w / 2, y + 45 + m, ink, 'center');
  }
  // face down: his red thread is tied round it
  U.back = function (g, x, y, w, h, press) { var t = R.Engine.real, i; if (w < 3) return; K.paper(g, x, y, M.round(w), h, 44, { kind: press ? 2 : 3 }); if (w < 20) return; for (i = 0; i < w - 4; i++) RC(g, RED[4], x + 2 + i, y + h * 0.5 + M.sin(i * 0.2 + t * 4) * 1.5, 1, 3); for (i = 0; i < h - 4; i++) RC(g, RED[3], x + w / 2 - 1 + M.sin(i * 0.2 + t * 4) * 1.2, y + 2 + i, 3, 1); K.him(g, x + w / 2, y + h * 0.34, 0, false); };
  U.hand = function (g, sc) {
    var L = W.ui.layout(), rs = U.rects(), b = sc.b, q = sc.cardsOn && b && b.cards, t = sc.t, i, j, s, u, l; K.slab(g, L.y, R.Engine.H - L.y, true);
    if (!q) { rs.forEach(function (r) { var k = U.kindAt(sc, r.i), press = sc.pressed === r.i, w = r.w, f = sc.flip || 0; if (f > 0) { w = r.w * M.abs(1 - 2 * f); if (f > 0.5) { U.back(g, r.x + (r.w - w) / 2, r.y, w, r.h); return; } } face(g, sc, r, k, r.x + M.round((r.w - w) / 2), r.y, w, press, !sc.open && !press || sc.only && sc.only !== k); }); return; }
    l = [0, 1, 2].map(function (i) { return { x: rs[i].x, y: rs[i].y, z: 0 }; });
    for (i = 0; i < q.swaps.length; i++) { s = q.swaps[i]; if (t < s.t0 || t >= s.t1) continue; u = W.ease((t - s.t0) / (s.t1 - s.t0)); j = rs[s.b].x - rs[s.a].x; l[s.a] = { x: rs[s.a].x + j * u, y: rs[s.a].y - M.sin(u * M.PI) * 15, z: 1 }; l[s.b] = { x: rs[s.b].x - j * u, y: rs[s.b].y + M.sin(u * M.PI) * 7, z: -1 }; }
    l.map(function (p, i) { p.i = i; return p; }).sort(function (a, b) { return a.z - b.z; }).forEach(function (p) { U.back(g, M.round(p.x), M.round(p.y), rs[p.i].w, rs[p.i].h, sc.pressed === p.i); });
  };
  // the last three: what happens to the drawing of you. The words say what is done, never what it is worth
  var ROWS = [['S', 'CUT IT DOWN'], ['G', 'PUT IT ON'], ['F', 'TURN YOUR BACK']];
  function rows() { var b = W.ui.layout().bottom; return ROWS.map(function (q, i) { return { k: q[0], s: q[1], x: 2, y: b - 114 + i * 38, w: 176, h: 37 }; }); }
  U.choice = function (g, sc) { var l = rows(); K.slab(g, l[0].y - 4, 400, true); l.forEach(function (b, i) { var dn = sc.pressed === b.k, y = b.y + (dn ? 1 : 0), h; K.paper(g, b.x, y, b.w, b.h, 60 + i, { kind: dn ? 2 : 0, deep: 3 }); K.sign(g, b.k, b.x + 8, y + 7, 22, dn ? K.BONE : K.INK); h = K.fit(b.s, 14, 134); K.big(g, b.s, b.x + 38, y + 18 - (h >> 1), h, dn ? K.WHITE : K.INK); }); };
  U.chosen = function (y) { var l = rows(), i; for (i = 0; i < 3; i++) if (y >= l[i].y && y < l[i].y + l[i].h + 1) return l[i].k; return null; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
