// SHOW ME MY RIVAL 2.0 - the Liar read from his body: a body that tells three stories at once, and the red thread that knows which is true.
//   His hips and his sword are what they are everywhere (src/watch/watch_body.js). Here his front foot has a story of its own, and three shapes that cannot be taken for each other or for anything at his hips:
//     STRIKE  the knee comes up, the foot hangs in the air     GUARD  it stands wide, flat and heavy, the dust goes both ways     FEINT  it has slid far forward and has left a furrow
//   B.drive(body)  B.show(V, b, t)  how far each story has gone      B.at(S, part) -> [x, y] in the world, where the red is tied
//   B.draw(g, S, ox, fy, q)   his front leg and the red. q: { part: where it is, from, u: 0..1 on its way there, k: 0..1 how plain it is, taut: 0..1 pulled tight, down: 0..1 fallen to the ground, line: he is only the thread (room VII) }
(function (R) {
  'use strict';
  var G = R.Rig7, W = R.Watch, X = R.LiarWatch, M = Math, B = X.body = {}, KS = W.KS, RED = R.Pal.R7.cloth, INK = R.Soot.INK, BONE = R.Soot.WHITE, NONE = { S: 0, G: 0, F: 0 };
  var FOOT = { N: [5.4, 0, -4.6, 0], S: [6.4, 11.5, -8.4, 0], G: [15, 0, -13, 0], F: [27, 0, -5.4, 0] };
  B.drive = function (body) {
    var D = G.BODY[body], old; W.drive(body); if (D.lied) return; D.lied = true; old = D.live;
    D.live = function (P, s, a) {
      var q = a.lie, i, j, v, k, c; old.call(this, P, s, a); if (!q || a.clip !== 'rk_watch') return; c = a.watch && a.watch.c !== undefined ? a.watch.c : 1;
      for (i = 0; i < 4; i++) { v = FOOT.N[i]; for (j = 0; j < 3; j++) { k = KS[j]; v += (FOOT[k][i] - FOOT.N[i]) * q[k]; } P[5 + i] += (v * (i & 1 ? D.scale ? D.scale[1] : 1 : D.scale ? D.scale[0] : 1) - P[5 + i]) * c; }
    };
  };
  function one(k, u) { var r = { S: 0, G: 0, F: 0 }; r[k] = u; return r; }
  B.still = function (V) { if (V.watch) { V.watch.hip = NONE; V.watch.sword = NONE; } V.lie = NONE; };
  B.show = function (V, b, t) { var u = X.at(b, t); V.watch.hip = one(b.say.hip, u.hip * (b.say.hip === 'G' ? 1.22 : 1.1)); V.watch.sword = one(b.say.sword, u.sword); V.lie = one(b.say.foot, u.foot); V.watch.amp = 1; };
  // his own points: the pose the rig stands in now
  function pose(S) { var a = S.V, P = G.stateOf(a).P, d = a.flip ? -1 : 1; return { P: P, d: d, a: a, at: function (i) { return [a.x + d * P[i], a.y - P[i + 1]]; } }; }
  function blade(q, l) { var a = q.P[14] * M.PI / 180, p = q.at(11); return [p[0] + M.cos(a) * q.d * l, p[1] - M.sin(a) * l]; }
  B.at = function (S, part) { var q = pose(S), p; if (part === 'sword') return blade(q, 13); if (part === 'foot') { p = q.at(5); return [p[0] + q.d * 2, p[1] - 4]; } p = q.at(0); return [p[0] - q.d, p[1] - 1]; };
  function RC(g, c, x, y, w, h) { R.D.rect(g, M.round(x), M.round(y), w, h, c); }
  function seg(g, c, x0, y0, x1, y1, w) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i; for (i = 0; i <= n; i++) RC(g, c, x0 + (x1 - x0) * i / n - w / 2, y0 + (y1 - y0) * i / n - w / 2, w, w); }
  B.seg = seg;
  // The leg stands out from his black coat: bandaged from the knee down
  function leg(g, S, ox, fy, red) {
    var q = pose(S), f = q.at(5), h = q.at(0), up = -f[1], kx = f[0] * 0.5 + h[0] * 0.5 + q.d * (3 + up * 0.5), ky = f[1] * 0.45 + h[1] * 0.55 - up * 0.12, c = red ? RED[4] : BONE, i, l = S.V.lie || NONE, x; f = [f[0], f[1] - 2];
    if (l.F > 0.15) for (i = 0; i < 3; i++) { x = q.a.x + q.d * 5; RC(g, i === 1 ? BONE : INK, M.min(x, f[0]) - ox + i * 3, fy + 3 + i * 2, M.max(1, M.abs(f[0] - x) * l.F | 0), 1); }
    if (l.G > 0.3) for (i = -1; i < 2; i += 2) RC(g, INK, f[0] - ox + (i < 0 ? -13 : 7), fy + 2, 7, 2);
    if (l.S > 0.2) RC(g, INK, f[0] - ox - 7, fy + 1, 14, 2);
    seg(g, INK, kx - ox, fy + ky, f[0] - ox, fy + f[1], 7); seg(g, c, kx - ox, fy + ky, f[0] - ox, fy + f[1], 4);
    for (i = 1; i < 4; i++) RC(g, INK, kx + (f[0] - kx) * i / 4 - ox - 2, fy + ky + (f[1] - ky) * i / 4, 4, 1);
    RC(g, INK, f[0] - ox + (q.d > 0 ? -3 : -8), fy + f[1] - 2, 12, 6); RC(g, c, f[0] - ox + (q.d > 0 ? -2 : -7), fy + f[1] - 1, 10, 3);
  }
  // The loose end of it, from p, blown back and up, never down along his leg
  function tail(g, ox, fy, p, d, t, n, lift, taut) { var i, w, x, y; for (i = n; i >= 0; i--) { w = i / n; x = p[0] - d * i * (1.2 - 0.25 * taut); y = p[1] - i * lift + M.sin(i * 0.3 - t * 8) * 4 * w * (1 - 0.8 * taut); RC(g, INK, x - ox - 1, fy + y - 1, 4, M.round(6 - w * 3)); } for (i = n; i >= 0; i--) { w = i / n; x = p[0] - d * i * (1.2 - 0.25 * taut); y = p[1] - i * lift + M.sin(i * 0.3 - t * 8) * 4 * w * (1 - 0.8 * taut); RC(g, RED[M.sin(i * 0.5 - t * 8) > -0.2 ? 4 : 3], x - ox, fy + y, 2, M.max(1, M.round(4 - w * 3))); } }
  function knot(g, S, ox, fy, part, t, taut) {
    var q = pose(S), p = B.at(S, part), i, a, z;
    if (part === 'sword') { a = q.P[14] * M.PI / 180; for (z = 0; z < 2; z++) for (i = 3; i < 25; i++) { p = blade(q, i); if (z && i % 6 > 3) continue; RC(g, z ? RED[4] : INK, p[0] - ox - (z ? 2 : 3), fy + p[1] - (z ? 2 : 3), z ? 4 : 6, z ? 4 : 6); } p = blade(q, 22); tail(g, ox, fy, p, q.d, t, 24, 0.1, taut); return; }
    if (part === 'hip') { tail(g, ox, fy, [p[0] - q.d * 6, p[1] - 1], q.d, t, 26, 0.55, taut); RC(g, INK, p[0] - ox - 8, fy + p[1] - 5, 17, 10); RC(g, RED[4], p[0] - ox - 7, fy + p[1] - 4, 15, 8); RC(g, RED[2], p[0] - ox - 7, fy + p[1], 15, 1); RC(g, INK, p[0] - ox + q.d * 3 - 1, fy + p[1] - 3, 3, 6); RC(g, RED[4], p[0] - ox + q.d * 3, fy + p[1] - 2, 2, 5); return; }
    tail(g, ox, fy, [p[0] - q.d * 5, p[1] - 6], q.d, t, 13, 0.75, taut);
  }
  // Nothing but the thread: he himself, one red line
  function line(g, S, ox, fy, t) {
    var q = pose(S), P = q.P, h = q.at(0), n = q.at(2), f = q.at(5), r = q.at(7), a = q.at(11), o = q.at(16), e = blade(q, 30), z, c, w, wob = M.sin(t * 9) * 0.5, l = [[h, n], [[n[0], n[1] + 3], a], [[n[0], n[1] + 3], o], [a, e]];
    function bend(p, s) { return [(h[0] + p[0]) / 2 + q.d * s, (h[1] + p[1]) / 2]; } z = bend(f, 5); l.push([h, z], [z, f]); z = bend(r, 2); l.push([h, z], [z, r]);
    for (z = 0; z < 2; z++) l.forEach(function (s, i) { c = z ? RED[i === 3 ? 4 : 3 + (i & 1)] : INK; w = z ? 3 : 5; seg(g, c, s[0][0] - ox + wob, fy + s[0][1], s[1][0] - ox, fy + s[1][1] - (i > 4 ? 1 : 0), w); });
    z = [n[0] + q.d * 2 - ox, fy + n[1] - 9]; for (c = -7; c < 8; c++) { w = M.sqrt(49 - c * c) * 0.8; RC(g, INK, z[0] - w - 1, z[1] + c, M.round(w * 2) + 2, 1); } for (c = -6; c < 7; c++) { w = M.sqrt(36 - c * c) * 0.8; RC(g, BONE, z[0] - w, z[1] + c, M.round(w * 2), 1); } RC(g, INK, z[0] - 3, z[1] - 1, 2, 1); RC(g, INK, z[0] + 1, z[1] - 1, 2, 1); RC(g, INK, z[0] - 1, z[1] + 3, 3, 1); void P;
  }
  // On its way from one place to the other it is a snake, not a jump: the eye can follow it
  function way(g, S, ox, fy, a, b, u, t) { var p = B.at(S, a), q = B.at(S, b), i, n = 26, v, x, y, z, bow = 13 * (S.V.flip ? 1 : -1); for (z = 0; z < 2; z++) for (i = 0; i <= n; i++) { v = M.max(0, M.min(1, u * 1.5 - 0.5 * (i / n))); x = p[0] + (q[0] - p[0]) * v + bow * M.sin(v * M.PI) + M.sin(i * 0.7 + t * 20) * 1.6; y = p[1] + (q[1] - p[1]) * v; RC(g, z ? RED[4] : INK, x - ox - (z ? 2 : 3), fy + y - (z ? 2 : 3), z ? 4 : 6, z ? 4 : 6); } }
  B.draw = function (g, S, ox, fy, q) {
    var t = S.st.clock, k = q.k === undefined ? 1 : q.k, i, p, x, y, here = q.part && k > 0.02 && !(q.from && q.u < 1) && !q.down;
    if (q.line) { line(g, S, ox, fy, t); return; } if (S.V.clip === 'rk_watch') leg(g, S, ox, fy, here && q.part === 'foot' && k > 0.5);
    if (q.down) { p = B.at(S, 'hip'); y = M.min(0, p[1] + (4 - p[1]) * q.down * q.down); for (i = 0; i < 34; i++) { x = p[0] - 17 + i + M.sin(i * 0.6 + t * 9 * (1 - q.down)) * 3; RC(g, INK, x - ox - 1, fy + y - 1 + M.sin(i * 0.5) * 2, 3, 6); } for (i = 0; i < 34; i++) { x = p[0] - 17 + i + M.sin(i * 0.6 + t * 9 * (1 - q.down)) * 3; RC(g, RED[i % 5 ? 4 : 3], x - ox, fy + y + M.sin(i * 0.5) * 2, 2, 4); } return; }
    if (q.from && q.u < 1) { way(g, S, ox, fy, q.from, q.part, q.u, t); return; }
    if (here) { if (k < 0.99 && M.floor(t * 30) % 3 > k * 3) return; knot(g, S, ox, fy, q.part, t, q.taut || 0); }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
