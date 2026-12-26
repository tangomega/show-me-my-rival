// SHOW ME MY RIVAL 2.0 - the Kiln: his body, the ink of this room, and the light from below. See v2/LOOK.md.
// 'forge' = the smith (src/art/body7_smith.js) with the same bones, clips and times, so everything written for the smith works on him: smithHeavy, smithLift, smithWalk, smithRun, all shared
// clips, R.Art.smithHead7(a), R.Art.smithBare7, R.Art.smith7.heat. What is new here:
//   the fire in the room lies on both of you from below and from the front, as a hard edge of ember, as strong as the fire is (LIT.fire)
//   what is hot glows on the one who holds it (LIT.hot, which is S.o.hot): Strike = the hot face of his hammer, the edge of your blade; Guard = the flat; Feint = the far end (his butt and shaft, your point)
//   his flue is cold: no candle on his head
// R.KilnBody.lit = { fire: 0..1.5, hot: S.o.hot, x: where the fire is, dim: 0..1 }   written by kiln_place.js for every picture
(function (R) {
  'use strict';
  if (!R.Rig7 || !R.Grit || !R.Rig7.BODY.smith) return;
  var G = R.Rig7, M = Math, P = R.Pal.R7, INK = P.night[0], E = P.ember, BN = P.bone, ST = P.steel, B = G.BODY, RAD = M.PI / 180, k, q = {}, NOW = null, ME = null;
  var LIT = { fire: 0.6, hot: null, x: 90, dim: 0 }; R.KilnBody = { lit: LIT };
  function on(side, kind) { var h = LIT.hot && LIT.hot[side]; return !!(h && h[kind]); }

  // ------------------------------------------------------------------ the ink: black and bone as in the Nave, but iron catches the light in fewer, larger pieces, and what burns, burns
  R.Grit.TEAR.kiln = [30, 26]; R.Grit.PLAIN.kiln = 1;
  R.Grit.INKS.kiln = function (c, l, f, s, e, w, him) {
    var m; if (w === 'ember') { if (R.Grit.stain.hue && R.Grit.stain.k > 0.25) { m = R.Grit.stain.ramp(); return l > 0.7 ? m[5] : l > 0.4 ? m[4] : l > 0.2 ? m[2] : INK; } return l > 0.9 ? (him && f > 70 ? E[4] : P.gold[5]) : l > 0.7 ? (him ? E[3] : E[4]) : l > 0.4 ? E[3] : l > 0.2 ? E[1] : INK; }
    if (him && w === 'cloth') return l > 0.7 ? P.cloth[4] : l > 0.5 ? (s > 40 ? P.cloth[3] : P.cloth[1]) : l > 0.3 ? P.cloth[2] : INK;
    if (!him || w === 'bone') return R.Grit.INKS.ash(c, l, f, s, e, w, him);
    if (w === 'steel') return l > 0.55 ? (f > 40 ? BN[4] : BN[2]) : l > 0.35 ? (s > 110 ? BN[1] : INK) : l > 0.15 && s > 170 ? ST[1] : INK;
    if (e && f > 44) return f > 150 ? BN[4] : BN[3];
    return l > 0.5 ? (s > 60 ? ST[1] : s > 30 ? ST[2] : INK) : l > 0.3 ? (s > 150 ? ST[0] : INK) : INK;
  };

  // ------------------------------------------------------------------ light from below: every edge that looks down or towards the fire
  var ROW = new Uint8Array(256); ['stone', 'steel', 'night', 'wood'].forEach(function (n) { P[n].forEach(function (c) { ROW[c] = 1; }); }); P.wood.forEach(function (c) { ROW[c] = 2; });
  function under(C, K, him, bx, by, br) {
    var D = C.D, h = K.hip, x0 = M.max(3, M.floor(C.X0 + (h[0] - 44) * D)), x1 = M.min(C.W - 4, M.ceil(C.X0 + (h[0] + 44) * D)), y0 = M.max(3, M.floor(C.Y0 - (h[1] + 36) * D)), y1 = M.min(C.H - 4, C.Y0 + 8 * D | 0), X, Y, u, c, v = LIT.fire, w = D > 1.4 ? 2 : 1, n, a, hi = 34 + 28 * v, F = R.Grit.fine, b = R.Grit.beat() % 4 * 37;
    if (v < 0.05) return;
    for (Y = y0; Y <= y1; Y++) {
      u = (C.Y0 - Y) / D; if (u > hi) continue; a = 1 - u / hi;
      for (X = x0; X <= x1; X++) {
        c = C.at(X, Y); if (!c || !ROW[c]) continue; n = F[((Y + b) & 127) * 128 + (X & 127)] / 256;
        if (!C.at(X + w, Y) || him && !C.at(X + 2 * w, Y) && n < a * v) { if (n < 0.25 + a * v) C.glow(X, Y, a * v > 0.5 && n < 0.5 ? E[3] : E[2], true); }
        else if (u > 2 && !C.at(X, Y + w)) { if (n < 0.35 + a * v) C.glow(X, Y, a > 0.4 && v > 0.4 ? E[3] : E[2], true); }
      }
    }
  }
  // hot iron along a line: u from 0 (hand) to 1 (end), v across it
  function heat(C, ax, ay, bx, by, wide, f, ext) {
    var D = C.D, X, Y, dx = bx - ax, dy = by - ay, L = M.sqrt(dx * dx + dy * dy) || 1, x, y, u, v, c, t, e = wide + (ext || 0) + 1; dx /= L; dy /= L;
    var x0 = M.max(2, M.floor(C.X0 + (M.min(ax, bx) - e) * D)), x1 = M.min(C.W - 3, M.ceil(C.X0 + (M.max(ax, bx) + e) * D)), y0 = M.max(2, M.floor(C.Y0 - (M.max(ay, by) + e) * D)), y1 = M.min(C.H - 3, M.ceil(C.Y0 - (M.min(ay, by) - e) * D));
    for (Y = y0; Y <= y1; Y++) for (X = x0; X <= x1; X++) { c = C.at(X, Y); if (!c) continue; x = (X + 0.5 - C.X0) / D - ax; y = (C.Y0 - Y - 0.5) / D - ay; u = x * dx + y * dy; v = -x * dy + y * dx; if (M.abs(v) > wide || u < -(ext || 0) || u > L + (ext || 0)) continue; t = f(u, v, L, c); if (t) C.glow(X, Y, t, true); }
  }
  function beat() { return R.Grit.h(R.Grit.beat(), 3, 5); }

  // ------------------------------------------------------------------ him
  for (k in B.smith) q[k] = B.smith[k]; delete q.stand;
  q.live = function (Pz, s, a) { NOW = s; ME = a; B.smith.live(Pz, s, a); };
  q.after = function (C, K) {
    var D = C.D, s = NOW, hx = s && s.hx7, hy = s && s.hy7, x0, x1, y0, X, Y, c, dx, dy, S = on('r', 'S'), GG = on('r', 'G'), FF = on('r', 'F'), bare = R.Art.smithBare7; R.Art.smith7.rim = 0;
    B.smith.after(C, K);
    // the flue is cold: its flame comes off (a candle on his head), the hot iron that may be there stays
    var tl = M.atan2(K.neck[1] - K.hip[1], K.neck[0] - K.hip[0]) - M.PI / 2, tw = M.sqrt(196 * K.sin * K.sin + 100 * K.cos * K.cos) / 12.9, sd = K.cos < 0 ? -1 : 1, fx = -6.6 * tw * sd, cs = M.cos(tl), sn = M.sin(tl), px = K.hip[0] + fx * cs - 27 * sn, py = K.hip[1] + fx * sn + 27 * cs, ta = tl * 0.6 + 0.24 * sd, ux1 = -M.sin(ta), uy1 = M.cos(ta);
    x0 = M.max(2, C.X0 + (px - 20) * D | 0); x1 = M.min(C.W - 3, C.X0 + (px + 20) * D | 0); y0 = M.max(2, C.Y0 - (py + 30) * D | 0);
    for (Y = y0; Y < C.Y0 - (py - 14) * D; Y++) for (X = x0; X < x1; X++) { c = C.at(X, Y); if (c < E[0] || c > E[4]) continue; dx = (X - C.X0) / D - hx; dy = (C.Y0 - Y) / D - hy; if (!bare && dx * dx + dy * dy < 200) continue; dx = (X - C.X0) / D - px; dy = (C.Y0 - Y) / D - py; if (dx * ux1 + dy * uy1 > 4.4 && dx * dx + dy * dy < 600) C.glow(X, Y, 0, true); }
    if (LIT.fire > 0.05) under(C, K, true);
    if ((S || GG || FF) && !bare && hx === hx && hx !== undefined) {
      var n = beat(), gx = K.grip[0], gy = K.grip[1], L = M.sqrt((hx - gx) * (hx - gx) + (hy - gy) * (hy - gy)) || 1, ux = (hx - gx) / L, uy = (hy - gy) / L;
      heat(C, gx - ux * 12, gy - uy * 12, hx, hy, 12.4, function (u, v, l) {
        var h = u - l; if (h > -7 && h < 7.4) { if (S && v < -2.5) return v < -6 ? E[4] : E[3]; if (GG && M.abs(v) < 6.4 && M.abs(h) < 4.6) return M.abs(v) < 3.6 + n * 1.6 && M.abs(h) < 2.8 ? E[4] : E[3]; if (S || GG) return 0; return 0; }
        return FF && M.abs(v) < 1.7 && u < 15 ? (u < 6 ? E[4] : u < 11 ? E[3] : E[2]) : 0;
      }, 8);
    }
  };
  G.body('forge', q);

  // ------------------------------------------------------------------ you: only in this room's ink
  (function (A) {
    var old = A.after, IR = {}; P.steel.concat(P.bone).forEach(function (c) { IR[c] = 1; });
    A.after = function (C, K) {
      if (old) old.call(this, C, K); if (R.Grit.style !== 'kiln') return;
      under(C, K, false);
      var S = on('p', 'S'), GG = on('p', 'G'), F = on('p', 'F'), a, c, s; if (!(S || GG || F) || K.L < 3) return; a = K.s * RAD; c = M.cos(a); s = M.sin(a);
      heat(C, K.grip[0] + c * 2.4, K.grip[1] + s * 2.4, K.grip[0] + c * K.L, K.grip[1] + s * K.L, 2.6, function (u, v, l, col) { if (!IR[col]) return 0; if (F && u > l * 0.6) return u > l * 0.72 ? E[4] : E[3]; if (GG && u < l * 0.56) return M.abs(v) < 1 ? E[4] : E[3]; if (S && v < 0.1) return E[3]; return 0; }, 1);
    };
  })(B.ash7);
})(globalThis.RIVAL = globalThis.RIVAL || {});
