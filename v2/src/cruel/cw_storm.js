// SHOW ME MY RIVAL 2.0 - the Cruel as a super boss: A TEST ONLY, not a fight. A body whose limbs hang on the Lorenz system. See v2/CRUEL_STORM.md.
//   x' = 10 (y - x)   y' = x (rho - z) - y   z' = x y - 8/3 z          rho is the dial: how hard it storms
// How high a loop rises (z at its top) says which way it falls next: low, it stays on its side; in a narrow band it goes over and comes straight back; above that it goes over for good.
// Every limb has an orbit of its own, begun a hair apart and held to the core by a thread (BIND). A limb lets go exactly when the storm drives neighbouring orbits apart
// faster than its thread pulls them together (the Lyapunov exponent of the system: 0.9 at rho 28, see CRUEL_STORM.md). Calm, they all come to the same rest, and it is one body.
//   var q = R.Storm.make(rho, seed)   q.step(sec)   q.rho = 40   q.core [x,y,z]   q.limbs [[x,y,z], ...]   q.u 0..3 how high it rears, the narrow band drawn as wide as the others   q.peak { kind: 'G'|'F'|'S', t }   the last top, and what follows from it
//   R.Storm.on(S, q)                  the body of the stage S (form 4) hangs on it
(function (R) {
  'use strict';
  var M = Math, T = R.Storm = {}, SPEED = 0.42, H = 0.004, BIND = [1.42, 1.12, 0.65, 0.98, 0.25, 3, 0.45, 1.3, 1.46];
  // the two heights at which the answer changes, measured over 15,000 loops and more for each rho
  var EDGE = [[24, 33.8, 35.12], [28, 38.55, 40.48], [32, 43.29, 45.76], [38, 50.36, 53.59], [45, 58.58, 62.62], [60, 76.1, 81.75]];
  T.edges = function (r) { var i, a, b, u; if (r <= 24) return [EDGE[0][1] * r / 24, EDGE[0][2] * r / 24]; for (i = 1; i < EDGE.length - 1 && r > EDGE[i][0]; i++); a = EDGE[i - 1]; b = EDGE[i]; u = (r - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; };
  function go(v, r, c, k, h) {
    function f(x, y, z) { return [10 * (y - x) + k * (c[0] - x), x * (r - z) - y + k * (c[1] - y), x * y - 8 / 3 * z + k * (c[2] - z)]; }
    var a = f(v[0], v[1], v[2]), b = f(v[0] + a[0] * h / 2, v[1] + a[1] * h / 2, v[2] + a[2] * h / 2), d = f(v[0] + b[0] * h / 2, v[1] + b[1] * h / 2, v[2] + b[2] * h / 2), e = f(v[0] + d[0] * h, v[1] + d[1] * h, v[2] + d[2] * h), i; for (i = 0; i < 3; i++) v[i] += (a[i] + 2 * b[i] + 2 * d[i] + e[i]) * h / 6;
  }
  T.warp = function (z, r) { var e = T.edges(r); return z < e[0] ? M.max(0, z / e[0]) : z < e[1] ? 1 + (z - e[0]) / (e[1] - e[0]) : M.min(3, 2 + (z - e[1]) / (r * 0.24)); };
  T.make = function (rho, seed) {
    var q = { rho: rho, core: [3 + (seed || 0) * 0.37, 4, 22], limbs: BIND.map(function (b, i) { return [3 + i * 0.01, 4, 22 - i * 0.01]; }), u: 0, peak: null, t: 0, tops: [] }, up = false, i, O = [0, 0, 0];
    q.step = function (sec) {
      var n = M.max(1, M.round(sec * SPEED / H)), j, z, e; while (n--) {
        z = q.core[2]; go(q.core, q.rho, O, 0, H); for (j = 0; j < BIND.length; j++) { go(q.limbs[j], q.rho, q.core, BIND[j], H); q.limbs[j][0] += (M.random() - 0.5) * 0.004; } q.t += H / SPEED;
        if (q.core[2] > z) up = true; else if (up) { up = false; e = T.edges(q.rho); q.peak = { kind: z < e[0] ? 'G' : z < e[1] ? 'F' : 'S', t: q.t, z: z }; q.tops.push(q.peak); }
      } q.u = T.warp(q.core[2], q.rho); e = q.peak ? q.t - q.peak.t : 9; if (e < 0.7) { z = { G: 0.5, F: 1.45, S: 2.7 }[q.peak.kind]; j = e < 0.12 ? e / 0.12 : e < 0.42 ? 1 : (0.7 - e) / 0.28; q.u += (z - q.u) * j; }      // at the top it is held for a moment, in the middle of its band: what follows is already certain
    };
    q.hit = function () { q.core[0] *= -0.2; q.core[1] *= -0.2; for (var j = 0; j < 9; j++) { q.limbs[j][0] += (M.random() - 0.5) * 16; q.limbs[j][2] += (M.random() - 0.5) * 10; } };      // a blow that lands in it: it is thrown out of its rest, close to where it could fall to either side
    for (i = 0; i < 400; i++) q.step(1 / 60); return q;
  };
  if (!R.Pale || !R.Rig7) return;
  var O = R.Art.pale7, G = R.Rig7, INK = R.Pal.R7.night[0], B5 = R.Pal.R7.bone[5], B4 = R.Pal.R7.bone[4], K = R.Grit.kit, NOW = null;
  function off(q, i) { var a = q.limbs[i], c = q.core; return [(a[0] - c[0]) * 1.5, (a[2] - c[2]) * 1.1]; }
  // the man in it: hips low, chest, head, two feet, the long hand. Side: x > 0 leans at you. u: he rears up
  function pose(P) {
    var q = NOW, x = M.max(-1, M.min(1, q.core[0] / 17)), u = q.u, low = u < 1 ? 1 - u : 0, y = u < 1 ? 26 + 14 * u : 40 + 9 * (u - 1), n = 26 + (u > 1 ? 8 * (u - 1) : 0), h = off(q, 0), c = off(q, 1), f = off(q, 7), g = off(q, 8);
    P[0] = -2 + x * 7; P[1] = y; P[2] = x * 26 + c[0] * 0.5; P[3] = y + n - M.abs(x) * 7 + c[1] * 0.4; P[4] = -x * 4; P[5] = 12 + low * 10 + M.max(-8, M.min(8, f[0] * 0.6)); P[6] = M.max(0, M.min(12, f[1] * 0.5)); P[7] = -13 - low * 10 + M.max(-8, M.min(8, g[0] * 0.6)); P[8] = M.max(0, M.min(12, g[1] * 0.5));
    P[20] = -x * 24 + h[0] * 3; P[32] = low * 0.5; P[33] = c[0] * 5; P[34] = u > 1.6 ? (u - 1.6) * 1.1 : 0; P[11] = P[2] + 26 + x * 18; P[12] = M.max(2, P[3] - 58 + u * 18); P[16] = P[2] - 4; P[17] = P[3] - 40;
  }
  var ARM = [[150, 1], [118, 0.92], [84, 0.98], [38, 0.9], [4, 1], [-38, 0.88]];
  function stroke(g, x0, y0, x1, y1, r0, r1, c) { var n = M.max(1, M.ceil(M.hypot(x1 - x0, y1 - y0) * 1.2)), i, u, r; for (i = 0; i <= n; i++) { u = i / n; r = r0 + (r1 - r0) * u; R.D.rect(g, M.round(x0 + (x1 - x0) * u - r), M.round(y0 + (y1 - y0) * u - r), M.max(1, M.round(r * 2)), M.max(1, M.round(r * 2)), c); } }
  // its arms: calm, they lie one behind the other along the one arm a man has; in the storm each goes its own way, and its joints let go of one another
  T.arms = function (g, ox, fy, S) {
    var q = NOW, V = S.V, a = R.Art.paleAt7(V, 'cage'), x = a.x - ox, y = fy + a.y - 18, i, d, r, w, e, l, ex, ey, hx, hy, j, gap, wild, base = -58 + q.u * 38, still = M.hypot(q.core[0] - q.limbs[4][0], q.core[2] - q.limbs[4][2]);
    for (i = 0; i < ARM.length; i++) {
      d = off(q, i + 1); wild = M.min(1, M.hypot(d[0], d[1]) / 10); r = base + (ARM[i][0] - base) * wild + d[0] * 2.4 * wild; w = (24 + d[1] * 2.2) * (i & 1 ? 1 : -1) * (0.35 + 0.65 * wild); l = ARM[i][1] * (0.86 + 0.24 * wild); gap = M.max(0, wild - 0.35) * 11;
      e = (r + w) * M.PI / 180; ex = x - M.cos(e) * 34 * l; ey = y - M.sin(e) * 34 * l; stroke(g, x, y, ex, ey, 3.2, 2.1, INK); e = (r - w * 0.8) * M.PI / 180; ex -= M.cos(e) * gap; ey -= M.sin(e) * gap; hx = ex - M.cos(e) * 38 * l; hy = M.min(fy - 2, ey - M.sin(e) * 38 * l);
      stroke(g, ex, ey, hx, hy, 2.3, 1.3, INK); if (i === 4 || wild < 0.12 && i === 0) stroke(g, ex, ey, hx, hy, 0.8, 0.5, B5); hx -= M.cos(e) * gap * 0.6; hy = M.min(fy - 2, hy - M.sin(e) * gap * 0.6);
      for (j = -1; j < 2; j++) stroke(g, hx, hy, hx - M.cos(e + j * (0.3 + wild * 0.3)) * 12, hy - M.sin(e + j * (0.3 + wild * 0.3)) * 12, 1.3, 0.5, i === 4 ? B5 : INK);
    } return still;
  };
  T.on = function (S, q) { NOW = q; O.add = function (P) { pose(P); }; S.st.behind = null; S.st.front = function (g, ox, fy) { T.arms(g, ox, fy, S); }; S.P.free = S.V.free = true; S.busy = true; S.st.breathe(false); };
  T.now = function (q) { NOW = q; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
