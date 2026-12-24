// SHOW ME MY RIVAL - THE TORN SAINT (k2), the Rival of the second movement: what the rose window left of the Penitent.
// A cross with two banners. No feet: he hangs over the slates by a crown of window lead. What is wrong with him: the banners run on his time and not on the
// weather's. A gust sends them the other way, and when nobody moves they stop in the middle of a fold, in the air. See ART7.md, "Bodies".
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, sin = C.wave, RAD = M.PI / 180;
  var CL = P7.cloth, AU = P7.gold, BO = P7.bone, NI = P7.night, ST = P7.steel, TE = P7.teal;
  function pick(r, t) { var n = r.length - 1; return r[t < 0 ? 0 : t > n ? n : t | 0]; }
  function worn(n) { var k = M.imul((n | 0) + 7, 374761393); k = M.imul(k ^ (k >>> 13), 1274126177); return ((k ^ (k >>> 16)) >>> 0) % 100; }

  // ---------------------------------------------------------------- wet cloth: nearly black in the folds, blood red on the ridges, a thread of cold light on the wettest
  var RED = [NI[0], CL[0], CL[1], CL[2], CL[3]], ROBE = [NI[0], CL[0], CL[1], CL[1], CL[2]], DEEP = [NI[0], NI[0], CL[0], CL[1], CL[2]], INN = [CL[0], CL[0], CL[0], CL[1], CL[1]];
  // where the cloth is torn off: long fangs of different length, never two alike. x runs across the hem, n is how many, deep how far they are cut
  // cut once into a table for each hem: the colours ask at every pixel
  var FG = {};
  function fang(x, n, deep, seed) {
    var t = FG[seed], i; if (!t) { t = FG[seed] = new Float32Array(513); for (i = 0; i < 513; i++) t[i] = fang0(i / 512, n, deep, seed); }
    return t[x * 512 & 511];
  }
  function fang0(x, n, deep, seed) {
    var a = x * n, i = M.floor(a), f = a - i, k = worn(i + seed), m = 0.3 + 0.4 * worn(i * 3 + seed + 11) / 100, u = f < m ? f / m : (1 - f) / (1 - m);
    u = 1 - deep * (1 - u) - deep * 0.6 * (k / 100); return u > 0.93 ? 0.93 : u;                // the last threads are too thin to be more than noise
  }
  function mantleCol(U, V, T, inner) {
    var t, p, e = fang(U, 6, 0.3, 3);
    if (V > e) return 0;
    if (inner) return pick(INN, 1.2 + T * 1.8 + V * 0.8);
    p = sin(U * 40 + sin(V * 5 + U * 7) * 0.8); t = 1.75 + T * 2.5 + p * (0.25 + V * 0.8);
    if (V > e - 0.05) return CL[t > 2 ? 1 : 0];
    if (V > 0.05 && V < 0.11) return worn((U * 34 | 0) + 5) < 30 ? CL[1] : AU[t > 2.4 ? 2 : 1];
    if (p > 0.93 && T > 0.62 && V > 0.2) return BO[1];
    return pick(RED, t);
  }
  function robeCol(U, V, T, inner) {
    var t, p, e = fang(U, 8, 0.38, 21);
    if (V > e) return 0;
    if (inner) return pick(INN, 0.6 + T * 1.5);
    p = sin(U * 50 + V * 2.2); t = 1.5 + T * 2.2 + p * (0.35 + V * 0.6) - V * 0.4;
    if (p > 0.95 && T > 0.7 && V < 0.8) return BO[1];
    return pick(ROBE, t + 0.4 - (V > e - 0.12 ? 0.9 : 0));
  }
  function banner(n, seed) {
    return function (U, V, T, inner) {
      var t, e = fang(U, n, 0.2, seed), a = U < 0.5 ? U : 1 - U;
      if (V > e) return 0;
      if (V > 0.5 && a < 0.1 && worn((V * 26 | 0) + seed) < 45) return 0;                          // bites out of the edge
      t = 1.35 + T * 2.6; if (inner) t -= 0.8;
      if (V > 0.04 && V < 0.8 && a > 0.1 && a < 0.2 && worn((V * 40 | 0) + seed) > 24) return AU[t > 2.7 ? 2 : 1];   // what is left of the braid
      if (T > 0.8 && a > 0.41 && V < 0.8 && !inner) return BO[1];
      return pick(RED, t);
    };
  }
  function bw(v) { return v < 0.18 ? 3 + 4.6 * v / 0.18 : 7.6 - 2.2 * (v - 0.18); }
  function bw2(v) { return v < 0.2 ? 2.4 + 3.4 * v / 0.2 : 5.8 - 1.6 * (v - 0.2); }
  // the simulated line says where a banner goes; the storm runs down it as a wave, its fold turned to and from the light.
  // K.u[1]: the lie of a feint: the banners close round him, and for a moment there is only cloth
  var UP = 0, FALL = false;                                      // how high he is; if he is falling
  function storm(K, q, amp, ph, span, lift) {
    var N = q.N, i, v, a, b, dx, dy, l, w, x, y, z, wx, hx, th, r, s = K.u[1], y0, X = q.x, Y = q.y, Z = q.z, px0 = 0, py0 = 0, up = M.max(0.12, M.min(1, (K.neck[1] - 8) / 22));
    amp *= up; lift *= up; if (FALL) { amp *= 0.8; lift = 0; }
    for (i = 0; i < N; i++) {
      v = i / (N - 1); a = i ? i - 1 : 0; b = i < N - 1 ? i + 1 : i;
      x = (X[i * 2] + X[i * 2 + 1]) / 2; y = (Y[i * 2] + Y[i * 2 + 1]) / 2; hx = (X[i * 2 + 1] - X[i * 2]) / 2; wx = (Y[i * 2 + 1] - Y[i * 2]) / 2; l = M.sqrt(hx * hx + wx * wx) || 1;
      dx = hx / l; dy = wx / l; th = v * span - K.own * 9.5 + ph;
      w = amp * M.min(1, v * 1.8) * (0.55 + 0.45 * v); a = M.sin(th) * w + M.sin(th * 0.43 + 1.7) * w * 0.5;
      x += dx * a; y += dy * a + lift * v; z = Z[i * 2] * 0.3 + M.cos(th) * w * 1.7;
      if (s > 0.01) {                                             // round and round him, from the crown to the rags
        th = v * 12 + ph * 2 + K.t * 9; r = 9.5 - 2.5 * v; y0 = K.neck[1] + 12 - v * (K.neck[1] + 6);
        px0 = K.neck[0] + (K.hip[0] - K.neck[0]) * v + M.cos(th) * r; py0 = y0 + M.sin(th) * 2.2;
        x += (px0 - x) * s; y += (py0 - y) * s; z += (M.sin(th) * r - z) * s; hx *= 1 - s; wx += (l * 1.9 - wx) * s;
      }
      if (y < 1.6 - UP) { y = 1.2 - UP + 0.4 * M.sin(i * 2.1); wx *= 0.35; }           // it lies on the slates, it does not go through them
      X[i * 2] = x - hx; X[i * 2 + 1] = x + hx; Y[i * 2] = y - wx; Y[i * 2 + 1] = y + wx; Z[i * 2] = z - 0.6 * hx; Z[i * 2 + 1] = z + 0.6 * hx;
    }
  }

  // the rags of the robe: the wind has the ends of them, and when he sinks they spread over the slates
  function rags(K) {
    var q = K.robe, C_ = q.C, i, j, o, v, w, s = M.max(0, 25 - K.hip[1]) * 0.09, x, d;
    for (i = 2; i < q.N; i++) for (j = 0; j < C_; j++) {
      o = i * C_ + j; v = i / (q.N - 1); w = v * v; x = (q.x[o] - K.hip[0]) * s * w;
      q.x[o] += x - w * 3.4 + M.sin(K.own * 7.5 - v * 5 + j * 1.3) * w * 1.7; d = q.x[o] - K.hip[0]; if (d < -13) q.x[o] = K.hip[0] - 13 - 5 * (1 - 1 / (1 - (d + 13) * 0.1)); else if (d > 12) q.x[o] = K.hip[0] + 12 + 4 * (1 - 1 / (1 + (d - 12) * 0.1)); if (q.y[o] < 0.6) q.y[o] = 0.6 + (j % 3) * 0.4;
    }
  }

  // The rags as a whip: he has no feet, so this is what he runs and kicks with. u: [turn over its length, -, the way it leaves the hip in degrees (-90 down, 0 ahead, 180 back), how much]
  var LEN7 = 33;
  function whip(K) {
    var q = K.robe, C_ = q.C, N = q.N, m = M.min(1, K.u[3]), i, j, o, v, a, c, s, x = K.hip[0], y = K.hip[1], w, th, l, st = LEN7 / (N - 1), run = K.clip === 'sprint' || K.clip === 'wallrun' || K.clip === 'wallclash';
    if (m < 0.02) return;
    for (i = 1; i < N; i++) {
      v = i / (N - 1); a = (K.u[2] + K.u[0] * v + M.sin(K.own * (run ? 15 : 3.4) - v * 4.4) * v * (run ? 24 : 9)) * RAD; c = M.cos(a); s = M.sin(a); x += c * st; y += s * st; w = 4.4 * (1 - v) + 2.2; l = m * M.min(1, v * 3);
      for (j = 0; j < C_; j++) {
        o = i * C_ + j; th = (4 + 352 * j / (C_ - 1)) * RAD; a = M.cos(th) * w + M.sin(j * 2.6) * v * 1.3;
        q.x[o] += (x - s * a - q.x[o]) * l; q.y[o] += (y + c * a - q.y[o]) * l; q.z[o] += (M.sin(th) * w - q.z[o]) * l;
      }
    }
  }

  // ---------------------------------------------------------------- the crown: a piece of the rose window, bent round his neck by the fall
  // spikes: [angle round the neck, height, how far it leans out, a kink]
  var SP = [112, 10, 6, 0.6, 156, 21, 11, -0.6, 184, 18, 10, 0.5, 206, 24, 10, -0.5, 228, 20, 9, 0.5, 250, 22.5, 10, -0.5, 274, 14, 8, 0.6, 302, 8, 4, -0.5], NS = SP.length / 4;
  // glass still in its lead: [cell, from, to, ramp]
  var PANE = [1, 0.48, 0.8, 0, 2, 0.48, 0.8, 1, 3, 0.48, 0.8, 0, 2, 0.15, 0.48, 2, 4, 0.48, 0.8, 2, 5, 0.42, 0.7, 0], GL = [[TE[1], TE[2], TE[3]], [AU[0], AU[1], AU[2]], [AU[1], AU[2], AU[3]]];
  var LINK = [0.48, 1, 1, 1, 1, 1, 1, 0, 0.8, 0, 1, 1, 1, 1, 0, 0], NL = NS;
  var NECK = { pin: 'neck' }, PT = [0, 0, 0], A = [0, 0, 0], B_ = [0, 0, 0], Q = [0, 0, 0, 0, 0, 0, 0, 0], pane_ = null;
  var lead = mat([NI[0], ST[1], ST[2], ST[2], ST[3]], 0.6, 4);
  function spike(K, i, v, o) {
    var k = i * 4, th = (SP[k] + SP[k + 3] * 7 * M.sin(v * 3.1)) * RAD, r = v * v * 0.6 + v * 0.4;
    C.ringPt(NECK, K, th, 2.7 + SP[k + 2] * 1.25 * r, 3.7 + SP[k + 2] * r, 0.6 - SP[k + 1] * v, o); return o;
  }
  function paneSh(x, y, X, Y) { var k = (X + Y * 2) % 13; return pane_[k < 2 ? 2 : k < 8 ? 1 : 0]; }
  function crown(K, near) {
    var i, j, k, v;
    for (k = 0; k < PANE.length; k += 4) {
      i = PANE[k]; spike(K, i, PANE[k + 1], A); spike(K, i + 1, PANE[k + 1], B_); if ((A[2] + B_[2] > 0) !== near) continue;
      Q[0] = A[0]; Q[1] = A[1]; Q[2] = B_[0]; Q[3] = B_[1]; spike(K, i, PANE[k + 2], A); spike(K, i + 1, PANE[k + 2], B_); Q[4] = B_[0]; Q[5] = B_[1]; Q[6] = A[0]; Q[7] = A[1];
      pane_ = GL[PANE[k + 3]]; C.poly(Q, paneSh, 0, 0, 0);
    }
    for (j = 0; j < 2; j++) for (i = 0; i < NS - 1; i++) {
      if (!LINK[j * NL + 1 + i]) continue; v = LINK[j * NL]; spike(K, i, v, A); spike(K, i + 1, v, B_); if ((A[2] + B_[2] > 0) !== near) continue;
      C.line(A[0], A[1], B_[0], B_[1], ST[1], 2);
    }
    for (i = 0; i < NS; i++) {
      spike(K, i, 0.5, A); if ((A[2] > 0) !== near) continue; spike(K, i, 0, A);
      for (j = 1; j < 6; j++) { spike(K, i, j / 5, B_); if (j < 5) C.cap(A[0], A[1], 1.15 - j * 0.12, B_[0], B_[1], 1.03 - j * 0.12, lead); else C.line(A[0], A[1], B_[0], B_[1], ST[2], 1); A[0] = B_[0]; A[1] = B_[1]; }
    }
  }

  // ---------------------------------------------------------------- the face: half a mask, and what is under it
  var RY = 5.9, RX = 4.3;
  function skull(v) { return M.sqrt(M.max(0, 1 - v * v)) * (v < 0 ? 1 + v * 0.20 : 1); }
  // the edge of the break: at each height, how far round the near side the porcelain still reaches. [v, lon]
  var EDGE = [-1, -100, -0.66, -96, -0.52, -62, -0.40, -50, -0.24, -17, -0.02, -12, 0.12, -4, 0.34, -10, 0.46, -20, 0.60, -38, 0.76, -44, 1, -70];
  function edge(v) { var i; for (i = 2; i < EDGE.length - 2; i += 2) if (v < EDGE[i]) break; return EDGE[i - 1] + (EDGE[i + 1] - EDGE[i - 1]) * (v - EDGE[i - 2]) / (EDGE[i] - EDGE[i - 2]); }
  // where it is broken open there is the same face, not broken yet: grey, wet, and as calm. It has already happened
  var WET = [NI[1], ST[1], ST[1], ST[2], ST[3], ST[3]];
  function maskSh(lon, v, l) {
    var d = lon - edge(v), t; if (lon > 84 || lon < -96) return NI[0];
    if (d >= 0 && d < 9 && v < 0.96) return d < 5 ? AU[4] : AU[2];
    if (lon > 78 || lon < -78) return NI[0];
    t = C.calm(lon, v * RY * 2, l, 0, 0.7); return d < 0 ? d > -7 && t > 0 ? ST[1] : WET[t] : BO[t];
  }
  function hoodSh() { return NI[0]; }
  function face(K) {
    var x = M.round(K.head[0] * 2) / 2, y = M.round(K.head[1] * 2) / 2, a = K.r * RAD, yaw = C.near(0, 16 + K.look);
    C.next(); C.egg(x - 0.6 * M.cos(a), y + 0.2, K.r, yaw, RX + 0.4, RY + 0.4, skull, hoodSh); C.egg(x, y, K.r, yaw, RX, RY, skull, maskSh);
  }

  // ---------------------------------------------------------------- the body under it
  var MAIL = function (t, along, side, X, Y) { return (Y & 1) === 0 && (X + (Y & 2)) % 4 === 0 ? t + 0.8 : t; };
  var mail = mat([NI[0], NI[1], NI[2], ST[1], ST[2]], 0.1, 2.8, MAIL), mailF = mat([NI[0], NI[1], NI[1], NI[2]], 0, 2.4);
  var plate = mat([NI[0], ST[0], ST[1], ST[1], ST[2], ST[4]], -0.2, 4.9), plateF = mat([NI[0], ST[0], ST[1], ST[2]], 0, 3);
  // where the lead went in: from the throat across the breast, down to the belt. [side, along the spine from the neck]
  var SEAM = [[-0.4, 1.5, 0.6, -1.5, -0.5, -4, 1.4, -6.5, 0.4, -9.5, 1.6, -12.5], [0.6, -1.5, 3, -3.5, 2.6, -5.5], [1.4, -6.5, -1.8, -8, -2.4, -10.5], [0.4, -9.5, 2.8, -10.5]];
  function seams(K) {
    var i, j, p, x, y, X, Y, m = K.sin / 0.62 * 1.5, n = K.neck, U = K.U, F = K.F, b;
    for (i = 0; i < SEAM.length; i++) for (p = SEAM[i], j = 0; j < p.length; j += 2) {
      b = (K.mid[0] - n[0] + U[0] * 14) * 0.1; X = n[0] + F[0] * (p[j] + m) + U[0] * p[j + 1] + b * 0; Y = n[1] + F[1] * (p[j] + m) + U[1] * p[j + 1];
      if (j) { C.line(x, y - 0.5, X, Y - 0.5, AU[0], 1); C.line(x, y, X, Y, i ? AU[4] : AU[5], 1); } x = X; y = Y;
    }
  }
  function torso(K) {
    var h = K.hip, m = K.mid, n = K.neck, U = K.U, w = 0.8 + 0.2 * M.abs(K.cos);
    C.next(); C.cap(m[0], m[1], 3.3 * w, h[0], h[1] + 0.6, 3.5 * w, mail); C.cap(n[0] - U[0] * 5, n[1] - U[1] * 5, 4.8 * w, m[0], m[1], 3.3 * w, mail);
    C.next(); C.cap(n[0] - U[0] * 1.5, n[1] - U[1] * 1.5, 2.4, n[0] + U[0] * 2.6, n[1] + U[1] * 2.6, 1.9, plateF);
    if (K.cos > -0.1) seams(K);
  }
  // the guard: two arms of twisted lead, one bent up and one bent down
  var GRD = [0, -4.6, 1.4, -4.2, 0.6, -2, 0.7, 2.2, -0.6, 4.6, -1.6, 4.4, -0.6, 2, -0.5, -2.4];
  function guard(C, K) { C.poly(GRD, ST[2], K.grip[0] + M.cos(K.s * RAD) * 1.9, K.grip[1] + M.sin(K.s * RAD) * 1.9, K.s); }

  // water: it runs to the lowest thread and lets go
  function drip(C, K) {
    var q = K.robe, o, i, u, x, y;
    for (i = 0; i < 4; i++) { u = K.own * 1.3 + i * 0.37; u -= M.floor(u); if (u > 0.8) continue; o = (q.N - 3) * q.C + 2 + i * 2; x = q.x[o]; y = q.y[o] - 2 - 26 * u * u; if (y < 0.5) continue; x = G.X0 + x * 2; y = G.Y0 - y * 2; C.glow(x, y, ST[3], false); if (u > 0.3) C.glow(x, y - 1, ST[2], false); }
  }
  var NOGL = { gl: 0 }, PL = { w: [13, 22.6] };

  // he swims. The hips draw a wave and the rags hand it on; the sword and the far hand lie along him. 0 over the slates, 1 up a wall, 2 the rags only
  function swim(up) {
    var r = [], i, p, w, q = up === 2 ? 8 : 6;
    for (i = 0; i < q; i++) {
      w = i * M.PI / 3; p = { h: [-1, 13 + 1.5 * M.sin(w)], n: [11, 18.4 + 1.1 * M.sin(w - 1.2)], b: 1.2 * M.sin(w + 0.5) - 0.4, f: [-12, 8], g: [-13, 10], a: [-6, 11.4 + M.sin(w - 1)], s: 184 + 4 * M.sin(w - 2), o: [-3, 15 + M.sin(w)], oe: 1, y: 16 * M.sin(w + 1), t: -16 * M.sin(w + 1), r: -14, u: [0, 0, 192 + 12 * M.sin(w - 2), 1] };
      if (up === 1) { p = G.turned(p, 90, [1.45, 1.66], 0, 14, 5); p.u = [0, 0, 282 + 12 * M.sin(w - 2), 1]; p.w = p.a; } r.push(up === 2 ? { u: [0, 0, 276 + 10 * M.sin(w - 2), 1] } : p);
    }
    return r;
  }
  function TAIL(n, u) { var r = [], i; for (i = 0; i < n; i++) r.push({ u: [u[0] + (i % 3 - 1) * 4, u[1], u[2] + (i % 2) * 2, u[3]] }); return r; }
  G.body('k2', {
    from: 'rival2', poses: 'rival', scale: [1.45, 1.66], face: 38, shoulder: 7.2, hipw: 2, drop: 3.2, arm: [11.2, 12], leg: [14.2, 14.2], ankle: 2, blade: 37.4, head: [8, 1.3],
    armw: [2.4, 1.6, 1.25], bladew: [3, 1.4], smearCol: [BO[5], ST[5], ST[4], ST[3]], quillon: 4.4, hub: [-1, 1],
    steel: [NI[0], ST[1], ST[1], ST[3], ST[4], ST[5]], guard: guard,
    mat: { arm: mail, armF: mailF, glove: plate, gloveF: plateF },
    solid: [4.9, 4.2, 1.4],
    cloth: [
      { id: 'robe', C: 15, N: 9, th: [4, 356], pin: 'hip', top: [3.6, 4], drop: -2, hem: [7, 8.6], len: function (th) { return 26 + 2.4 * M.sin(th * 0.09); }, mem: 0.018, air: 2.6, flutter: 2.2, still: true, col: robeCol, sub: 2 },
      { id: 'mantle', C: 15, N: 7, th: [56, 322], pin: 'neck', top: [2.4, 3.4], drop: 1, yoke: [4.9, 9.2, 2.4, 0.8], hem: [8, 12], len: function (th) { return 17 + 8 * M.pow(0.5 - 0.5 * M.cos(th * RAD), 2); }, mem: 0.03, air: 2.6, flutter: 2, follow: 0.45, col: mantleCol, sub: 2 },
      { id: 'banA', chain: true, N: 15, len: 60, w: 7, wid: bw, ph: 0, air: 3, mem: 0.014, weight: 80, dir: [-3.4], stops: true, against: true, at: function (K, o) { o[0] = K.sh[0] - K.F[0] * 1.5; o[1] = K.sh[1] + 1.5; o[2] = 2; }, col: banner(3, 40), solid: false },
      { id: 'banB', chain: true, N: 15, len: 52, w: 6, wid: bw2, ph: 2, air: 3.4, mem: 0.014, weight: -130, dir: [-5], stops: true, against: true, at: function (K, o) { o[0] = K.neck[0] - K.F[0] * 2; o[1] = K.neck[1] - 1; o[2] = -3; }, col: banner(2, 71), solid: false }
    ],
    over: {
      idle: [                                              // hung by the neck from the storm, arms out, the point of the sword asking the slates a question
        { h: [-0.4, 16.4], n: [0.2, 28], b: 0.4, f: [1, 0], g: [-1.6, 0], a: [11.4, 23.4], s: -66, e: -1, o: [-9.6, 21], oe: -1, fg: 1, r: -3 },
        { h: [-0.6, 16.8], n: [0.1, 28.4], b: 0.5, f: [1, 0], g: [-1.6, 0], a: [11.5, 24], s: -64, o: [-10, 21.8], fg: 1, r: -1 },
        { h: [-0.7, 17], n: [0, 28.6], b: 0.6, f: [1, 0], g: [-1.6, 0], a: [11.6, 24.2], s: -63, o: [-10.2, 22.2], fg: 1, r: 0 },
        { h: [-0.5, 16.7], n: [0.2, 28.2], b: 0.5, f: [1, 0], g: [-1.6, 0], a: [11.5, 23.8], s: -65, o: [-9.8, 21.4], fg: 1, r: -2 }],
      sprint: swim(0), wallrun: swim(1),
      kick: [                                              // once round, and the rags come after: a whip with a man for a handle
        { h: [-1, 14.6], n: [2, 25.6], b: -0.8, f: [4, 0], g: [-4, 0], a: [-8, 19], s: 206, o: [10, 20], of: 1, fg: 1, y: -30, r: -8, u: [-20, 0, -110, 1] },
        { h: [0, 15], n: [3, 26], b: -1.6, f: [4, 0], g: [-4, 0], a: [7, 20], s: 160, sb: 1, o: [-9, 22], y: 150, r: -10, u: [-50, 0, -130, 1] },
        { h: [6, 15.4], n: [-6, 20], b: 1.6, f: [18, 14], g: [14, 12], a: [-22, 15], s: 190, o: [-12, 31], oe: 1, fg: 1, y: 330, t: 20, r: 24, u: [16, 0, -10, 1] },
        { h: [3, 15.4], n: [-3, 25.4], b: 0.4, f: [12, 12], g: [8, 8], a: [-15, 18], s: 200, o: [-9, 28], fg: 1, y: 346, t: 10, r: 10, u: [60, 0, 0, 1] },
        { h: [0, 15.8], n: [1, 27.4], b: 0.2, f: [4, 0], g: [-4, 0], a: [-6, 19], s: 204, o: [8, 22], fg: 1, y: 360, r: 0, u: [-20, 0, -70, 1] }]
    },
    tweak: {
      tell_S: [NOGL, { gl: 0, h: [-1.6, 16.4], n: [-1, 28] }, { gl: 0, h: [-2.4, 17], n: [-4.4, 28.4], b: 1.8, a: [-9, 40], s: 170, o: [13, 32] }, { gl: 0, h: [-2.2, 17.4], n: [-3.8, 28.9], b: 1.7, a: [-8.2, 40.6], s: 163, o: [13.4, 31.4] }, { gl: 0, h: [-2.3, 17.2], n: [-4, 28.6], b: 1.8, a: [-8.4, 40.4], s: 165, o: [13.4, 31] }],
      tell_G: [NOGL, { gl: 0, h: [0, 10.6], n: [1.4, 21] }, { gl: 0, h: [-0.4, 8.8], n: [1.2, 19] }, { gl: 0, h: [-0.4, 9.2], n: [1.1, 19.6] }, { gl: 0, h: [-0.4, 9], n: [1.1, 19.3] }], tell_F: [NOGL, { gl: 0, h: [-2, 12.4], n: [-4.6, 22] }, { gl: 0, h: [-3.4, 10.2], n: [-7.6, 19], r: -9 }, { gl: 0, h: [-3, 10.6], n: [-6.8, 19.6], r: -8 }, { gl: 0, h: [-3.1, 10.4], n: [-7, 19.3], r: -8 }],
      bentback: [{ u: [-10, 0, -80, 1] }].concat(TAIL(4, [-52, 0, -48, 1])).map(function (p, i) { if (i) { p.a = [-17 - 0.1 * i, 16]; p.w = p.a; p.s = 268 + i % 3; } return p; }), airlock: [{ u: [60, 0, 80, 1] }].concat(TAIL(4, [105, 0, 88, 1])), undone: TAIL(4, [70, 0, 8, 1]),
      bladeat: TAIL(5, [-30, 0, -112, 1]), wallclash: swim(2),
      taunt: [PL, PL, PL, PL, PL, PL, PL, PL, PL, PL, { w: [11, 22.6] }, { w: [9, 22.6] }],
      feint: [null, { u: [0, 0.5] }, { u: [0, 1] }, { u: [0, 1] }, { u: [0, 0] }, null]
    },
    live: function (P, s, a) { UP = M.max(0, -a.y); FALL = !!a.def.rise; },
    draw: function (C, K) {
      var B = this, far = K.cos < 0;
      rags(K); whip(K); storm(K, K.banB, 3.6, 2.4, 9, 17); storm(K, K.banA, 4.2, 0, 8, -2);
      C.next(); C.sheet(K.banB, K.u[1] > 0.3 ? -1 : 0); if (!far) { C.next(); C.sheet(K.banA, K.u[1] > 0.3 ? -1 : 0); }
      C.next(); if (!far) crown(K, false);
      C.next(); C.sheet(K.mantle, -1, -4.5);
      if (!K.swN || K.sb) { C.arm(K, B, false, 0); C.blade(K, B); }
      if (!K.off) C.arm(K, B, true, 0);
      C.next(); C.sheet(K.robe, -1);
      torso(K);
      C.next(); C.sheet(K.robe, 1);
      if (K.swN && !K.sb) C.arm(K, B, false, 1);
      if (K.off) C.arm(K, B, true, 1);
      C.next(); if (far) crown(K, false);
      C.next(); C.sheet(K.mantle, 2, -4.5);
      if (far) { C.next(); crown(K, true); face(K); }
      C.next(); C.sheet(K.mantle, 1);
      if (!far) { face(K); C.next(); crown(K, true); }
      if (far) { C.next(); C.sheet(K.banA, K.u[1] > 0.3 ? -1 : 0); }
      if (K.off) C.arm(K, B, true, 2);
      if (K.swN && !K.sb) { C.blade(K, B); C.arm(K, B, false, 2); }
      if (K.u[1] > 0.3) { C.next(); C.sheet(K.banB, 1); C.next(); C.sheet(K.banA, 1); }
    },
    after: drip
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
