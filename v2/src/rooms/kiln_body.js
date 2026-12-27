// SHOW ME MY RIVAL 2.0 - the Kiln: his body, the ink of this room, and the light from below. See v2/LOOK.md.
// 'forge' = the smith (src/art/body7_smith.js) with the same bones, clips and times, so everything written for the smith works on him: smithHeavy, smithLift, smithWalk, smithRun, all shared
// clips, R.Art.smithHead7(a), R.Art.smithBare7, R.Art.smith7.heat. What is new here:
//   he is a black mass with a hard torn edge of bone (rim), grey iron on it, the hammer's head one pale block: he has to be found at 90 pixels before a dark wall
//   the fire in the room lies on the feet and shins of both of you as an edge of ember, as strong as the fire is (LIT.fire). His own oven is dark until a move heats him (R.Art.smith7.heat above 0.3)
//   what is hot glows on the one who holds it (LIT.hot, which is S.o.hot): Strike = the face of his hammer, the edge of your blade; Guard = a square on the flat; Feint = the far end (his butt and shaft, your point)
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
    if (him && w === 'cloth') return l > 0.7 ? P.cloth[4] : l > 0.5 ? (s > 50 ? P.cloth[4] : P.cloth[2]) : l > 0.3 ? P.cloth[3] : P.cloth[1];
    if (him && w === 'bone') return l > 0.9 ? P.bone[5] : l > 0.7 ? (f < 20 ? BN[2] : BN[4]) : l > 0.5 ? (s < 70 ? BN[2] : BN[3]) : s > 120 ? BN[2] : INK;
    if (!him) return R.Grit.INKS.ash(c, l, f, s, e, w, him);
    if (w === 'steel') return l > 0.7 ? BN[2] : l > 0.55 ? (s > 50 ? BN[1] : ST[1]) : l > 0.35 ? (s > 90 ? ST[2] : INK) : l > 0.15 && s > 180 ? ST[1] : INK;
    return l > 0.5 && s > 210 ? ST[1] : INK;
  };

  // ------------------------------------------------------------------ light from below: every edge that looks down or towards the fire
  var ROW = new Uint8Array(256); ['stone', 'steel', 'night', 'wood'].forEach(function (n) { P[n].forEach(function (c) { ROW[c] = 1; }); }); P.wood.forEach(function (c) { ROW[c] = 2; });
  function under(C, K, him, bx, by, br) {
    var D = C.D, h = K.hip, x0 = M.max(3, M.floor(C.X0 + (h[0] - 44) * D)), x1 = M.min(C.W - 4, M.ceil(C.X0 + (h[0] + 44) * D)), y0 = M.max(3, M.floor(C.Y0 - (h[1] + 36) * D)), y1 = M.min(C.H - 4, C.Y0 + 8 * D | 0), X, Y, u, c, v = LIT.fire, w = D > 1.4 ? 2 : 1, n, a, hi = 12 + 10 * v, F = R.Grit.fine, b = R.Grit.beat() % 4 * 37;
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
  // his own coals are out: the fire of this room has one shape. While a move heats him (R.Art.smith7.heat above 0.3) they glow. The head of the hammer is one pale block
  function coal(C, K, bare, hx, hy) {
    var D = C.D, h = K.hip, x0 = M.max(2, C.X0 + (h[0] - 70) * D | 0), x1 = M.min(C.W - 3, C.X0 + (h[0] + 70) * D | 0), y0 = M.max(2, C.Y0 - (h[1] + 80) * D | 0), y1 = M.min(C.H - 3, C.Y0 + 4 * D | 0), X, Y, c, lit = R.Art.smith7.heat > 0.3;
    if (!lit) for (Y = y0; Y <= y1; Y++) for (X = x0; X <= x1; X++) { c = C.at(X, Y); if (c >= E[0] && c <= E[4]) C.glow(X, Y, INK, true); }
    if (bare || !(hx === hx) || hx === undefined) return; var gx = K.grip[0], gy = K.grip[1], L = M.sqrt((hx - gx) * (hx - gx) + (hy - gy) * (hy - gy)) || 1, ux = (hx - gx) / L, uy = (hy - gy) / L;
    heat(C, hx - ux * 7, hy - uy * 7, hx + ux * 7, hy + uy * 7, 12, function (u, v, l, c) { if (ROW[c] !== 1 && c !== INK) return 0; return M.abs(v) > 7.4 && M.abs(v) < 9 ? INK : v > 9 ? BN[4] : u > l * 0.72 ? BN[4] : BN[3]; }, 1);
  }
  // a hard edge of bone round all of him: thick above and towards you, thin behind, none below
  function rim(C, K, px, py, ux, uy) {
    var D = C.D, h = K.hip, x0 = M.max(4, C.X0 + (h[0] - 50) * D | 0), x1 = M.min(C.W - 5, C.X0 + (h[0] + 50) * D | 0), y0 = M.max(4, C.Y0 - (h[1] + 60) * D | 0), y1 = M.min(C.H - 4, C.Y0 | 0), X, Y, c, L = [], i, x, w = D > 1.4 ? 3 : 2, F = R.Grit.fine, b = R.Grit.beat() % 4 * 37;
    for (Y = y0; Y <= y1; Y++) for (X = x0; X <= x1; X++) { c = C.at(X, Y); if (!c || !ROW[c]) continue; i = (X - C.X0) / D - px; x = (C.Y0 - Y) / D - py; if (i * ux + x * uy > 3.6 && i * i + x * x < 130) continue;      // not round the pipe on his back: with an edge it reads as a horn
      if (LIT.wall) { if (!C.at(X, Y - 1) && F[((Y >> 1) + b & 127) * 128 + (X >> 1 & 127)] > 70) L.push(X, Y); continue; }      // before the lit wall he is black, with a torn thread of light along the top
      if (!C.at(X, Y - 1) || !C.at(X, Y - w) && F[((Y >> 1) + b & 127) * 128 + (X >> 1 & 127)] > 50 || !C.at(X - 1, Y) && F[((Y >> 1) + b & 127) * 128 + (X >> 1 & 127)] > 40 || !C.at(X + 1, Y) && (Y < C.Y0 - 16 * D || F[((Y >> 1) + b & 127) * 128 + (X >> 1 & 127)] > 90) || !C.at(X + w, Y) && Y < C.Y0 - 14 * D && F[((Y >> 1) + b & 127) * 128 + (X >> 1 & 127)] > 90) L.push(X, Y); }
    for (i = 0; i < L.length; i += 2) C.glow(L[i], L[i + 1], BN[4], true);
  }
  function beat() { return R.Grit.h(R.Grit.beat(), 3, 5); }

  // ------------------------------------------------------------------ him
  for (k in B.smith) q[k] = B.smith[k]; delete q.stand;
  // the scarf is longer and wider here and comes off the top of his hump, so that it is seen before the black
  q.cloth = B.smith.cloth.map(function (c) { var n = {}, j; for (j in c) n[j] = c[j]; if (c.id === 'scA') { n.len = 50; n.w = 9; n.wid = function (v) { return v < 0.12 ? 6 : 9 - 2.4 * v; }; } if (c.id === 'scB') { n.len = 22; n.w = 7; n.wid = function (v) { return v < 0.12 ? 5 : 7 - 2 * v; }; } return n; });
  // he stands as the smith stands, only the hammer lies closer on his shoulder, upright: its square head is over his back and in the picture
  var IDLE = null, WAS = null;
  q.live = function (Pz, s, a) {
    var p = G.posesOf('smith', 'idle')[0], i; NOW = s; ME = a;
    if (!IDLE) { IDLE = Array.prototype.slice.call(p); IDLE[11] += 1; IDLE[12] += 4; IDLE[14] -= 17; } WAS = Array.prototype.slice.call(p);
    for (i = 0; i < p.length; i++) p[i] = IDLE[i]; try { B.smith.live(Pz, s, a); } finally { for (i = 0; i < p.length; i++) p[i] = WAS[i]; }
  };
  // no pipe on his hump: at the size of the fight its two edges read as horns
  q.draw = function (C, K) {
    var f = C.poly; C.poly = function (a) { if (a.length === 16 && a[0] === -2.6 && a[1] === 0 || a.length === 8 && a[0] === -4.4 && a[5] === 14) return; return f.apply(C, arguments); };
    try { B.smith.draw.call(this, C, K); } finally { C.poly = f; }
  };
  q.after = function (C, K) {
    var D = C.D, s = NOW, hx = s && s.hx7, hy = s && s.hy7, x0, x1, y0, X, Y, c, dx, dy, S = on('r', 'S'), GG = on('r', 'G'), FF = on('r', 'F'), bare = R.Art.smithBare7; R.Art.smith7.rim = 0;
    B.smith.after(C, K);
    // the flue is cold: its flame comes off (a candle on his head), the hot iron that may be there stays
    var tl = M.atan2(K.neck[1] - K.hip[1], K.neck[0] - K.hip[0]) - M.PI / 2, tw = M.sqrt(196 * K.sin * K.sin + 100 * K.cos * K.cos) / 12.9, sd = K.cos < 0 ? -1 : 1, fx = -6.6 * tw * sd, cs = M.cos(tl), sn = M.sin(tl), px = K.hip[0] + fx * cs - 27 * sn, py = K.hip[1] + fx * sn + 27 * cs, ta = tl * 0.6 + 0.24 * sd, ux1 = -M.sin(ta), uy1 = M.cos(ta);
    x0 = M.max(2, C.X0 + (px - 20) * D | 0); x1 = M.min(C.W - 3, C.X0 + (px + 20) * D | 0); y0 = M.max(2, C.Y0 - (py + 30) * D | 0);
    for (Y = y0; Y < C.Y0 - (py - 14) * D; Y++) for (X = x0; X < x1; X++) { c = C.at(X, Y); if (c < E[0] || c > E[4]) continue; dx = (X - C.X0) / D - hx; dy = (C.Y0 - Y) / D - hy; if (!bare && dx * dx + dy * dy < 200) continue; dx = (X - C.X0) / D - px; dy = (C.Y0 - Y) / D - py; if (dx * ux1 + dy * uy1 > 4.4 && dx * dx + dy * dy < 600) C.glow(X, Y, 0, true); }
    coal(C, K, bare, hx, hy); rim(C, K, px, py, ux1, uy1); if (LIT.fire > 0.05) under(C, K, true);
    if ((S || GG || FF) && !bare && hx === hx && hx !== undefined) {
      var n = beat(), gx = K.grip[0], gy = K.grip[1], L = M.sqrt((hx - gx) * (hx - gx) + (hy - gy) * (hy - gy)) || 1, ux = (hx - gx) / L, uy = (hy - gy) / L;
      heat(C, gx - ux * 12, gy - uy * 12, hx, hy, 12.4, function (u, v, l) {
        var h = u - l; if (h > -7 && h < 7.4) { if (S && v < -5.6) return v < -8 ? E[4] : E[3]; if (GG && M.abs(v) < 5 && M.abs(h) < 4.2) return M.abs(v) < 2.4 + n * 1.4 && M.abs(h) < 2.2 ? E[4] : E[3]; if (S || GG) return 0; return 0; }
        return FF && M.abs(v) < 1.7 && u < 9 ? (u < 5 ? E[4] : E[3]) : 0;
      }, 8);
    }
  };
  G.body('forge', q);
  ['smithWalk', 'walk'].forEach(function (c) { var L = G.posesOf('forge', c), S = G.posesOf('smith', c), i; if (!L || L === S) return; for (i = 0; i < L.length; i++) if (L[i] !== S[i] && !L[i].up) { L[i].up = 1; L[i][12] += 3; L[i][14] -= 15; } });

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
