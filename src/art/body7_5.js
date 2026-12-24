// SHOW ME MY RIVAL - THE BELLRINGER (k5), the Rival inside the bell tower: he wears a bell. A heavy triangle: a small calm head, a mantle cast in bronze
// that hangs from his shoulders like the thing he rings, a lip around it, one thick chain, and in the window over his heart, a small bell.
// Drawn on the grid that is shown (px): old green bronze in three tones with edges of pale brass (the tower, the boards and the player are brown), dark iron, a white face. See ART7.md, "Bodies".
// K.u[1]: degrees the small bell is pushed aside, when he strikes it himself.
// K.u[0] = 1: both hands on the hilt (the off hand is found from the sword, so it never slips); in between: on its way there.
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180;
  // Fifteen colours and no more
  var INK = P7.night[0], SOOT = P7.wood[1], B1 = P7.patina[0], B2 = P7.patina[1], B3 = P7.patina[2], BR = P7.bronze[4], BD = P7.bronze[2], GOLD = P7.gold[4], I1 = P7.steel[1], I2 = P7.steel[2], I3 = P7.steel[3], WHITE = P7.bone[5], SHADE = P7.bone[3], RED = P7.cloth[1];

  // ---------------------------------------------------------------- the mantle: one casting, round and stiff. It hangs from the neck, rather straight down than along his spine,
  // and swings by a few degrees when he moves. u: -1 .. 1 across it, v: 0 at the shoulders, 1 at the lip. In front it has a window, and the window turns with him
  var PROF = [0, 5, 0.04, 9, 0.12, 12, 0.40, 13.6, 0.66, 15.6, 0.82, 19, 0.90, 22, 1, 22.4], CAST = [], HULL = [], BA = 0, BX = 0, BY = 0, BLEN = 27, OPENU = 0.5, BACKED = false, FLOOR = 0, AIR = { launch: 1, tumble: 1, fall: 1, air: 1, leap: 1 };
  function wide(v) { var i = 0; while (i + 4 < PROF.length && PROF[i + 2] < v) i += 2; return PROF[i + 1] + (PROF[i + 3] - PROF[i + 1]) * M.max(0, M.min(1, (v - PROF[i]) / (PROF[i + 2] - PROF[i]))); }
  (function () { var i, n = PROF.length; for (i = 0; i < n; i += 2) CAST.push(PROF[i + 1], -PROF[i]); CAST.push(13, -1.08, -13, -1.08); for (i = n - 2; i >= 0; i -= 2) CAST.push(-PROF[i + 1], -PROF[i]); for (i = 0; i < CAST.length; i++) HULL.push(CAST[i]); })();
  function setMantle(K) {
    var q = K.bell, n = q.N * 2 - 2, l = K.clip === 'launch' || K.clip === 'tumble' ? 1 : 0.25, x = -K.U[0] * l, y = -K.U[1] * l - 1 + l, a = M.atan2(q.y[n] - q.y[0], q.x[n] - q.x[0]) / RAD + 90; a = C.near(0, a); a = a > 40 ? 40 : a < -40 ? -40 : a;
    BA = C.step(C.near(0, M.atan2(y, x) / RAD + 90) + a * 0.25, 4); BX = K.neck[0] + K.U[0]; BY = K.neck[1] + K.U[1]; BLEN = K.U[1] > 0.4 ? M.max(12, M.min(27, (BY - 2.4) / M.cos(BA * RAD))) : 27;
    OPENU = 0.62 * K.cos; FLOOR = AIR[K.clip] ? C.H : C.Y0; BACKED = K.sin < 0.05; for (n = 1; n < CAST.length; n += 2) HULL[n] = CAST[n] * BLEN;
  }
  function insideSh(x, y, X, Y) { return Y > FLOOR ? 0 : RED; }
  function mantleSh(x, y, X, Y) {
    var v = -y / BLEN, u = x / wide(v), o; if (Y > FLOOR) return 0;
    if (!BACKED) { o = M.abs(x - OPENU * 12) / 4.6; o = y > -8 ? M.sqrt(o * o + (y + 8) * (y + 8) / 22) : y < -16.4 ? 9 : o; if (o < 1) return 0; if (y < -16.4 && y > -17.6 && M.abs(x - OPENU * 12) < 6) return B1; if (y >= -16.4 && o < 1.3) return u > 0.75 || x > OPENU * 12 ? BD : BR; }      // an arched window over the heart, as a belfry has
    if (v > 0.80 && v < 0.85 || v > 0.27 && v < 0.31) return B1;                                      // two grooves, as every bell has
    if (v > 0.945) return u < -0.5 ? BD : BR;                                                         // the lip has been rung bright
    return u < -0.62 ? B1 : u < -0.12 ? B2 : u < 0.9 ? B3 : B2;
  }

  // ---------------------------------------------------------------- one chain, thick: a ring, a link seen from its side, a ring. At its end the clapper of a bell
  var IRON = mat([I1, I2, I3], 0, 3), IRONF = mat([INK, I1, I2], 0, 3), DARKI = mat([INK, I1, I1], 0, 3), LINK = mat([I1, I2, I2], 0, 3);
  function chain(q) {
    var i, o, x, y, dx, dy, L, px = (q.x[0] + q.x[1]) / 2, py = (q.y[0] + q.y[1]) / 2, left = 0, k = 0, u, X, Y; C.next();
    for (i = 1; i < q.N; i++) {
      o = i * 2; x = (q.x[o] + q.x[o + 1]) / 2; y = M.max(1.6, (q.y[o] + q.y[o + 1]) / 2); dx = x - px; dy = y - py; L = M.sqrt(dx * dx + dy * dy) || 0.01;
      for (u = left; u < L; u += 3.2, k++) { X = px + dx * u / L; Y = py + dy * u / L; if (k & 1) { C.next(); C.cap(X, Y, 1.5, X, Y, 1.5, IRON); C.px(X, Y, INK); } else C.line(X - dx / L * 1.6, Y - dy / L * 1.6, X + dx / L * 1.6, Y + dy / L * 1.6, I1, 2); }
      left = u - L; px = x; py = y;
    }
    C.next(); C.cap(px, M.max(2.6, py), 2.6, px, M.max(2.6, py), 2.6, IRON);
  }

  // ---------------------------------------------------------------- the small bell where the heart was. It hangs on a thread of its own, so it swings when he stops
  var AXP = [0, 0, 0, 0];
  function axis(K, d) {                                                   // a point d units down the bowed spine, and which way is ahead there
    var n = K.neck, m = K.mid, h = K.hip, dx = m[0] - n[0], dy = m[1] - n[1], L = M.sqrt(dx * dx + dy * dy) || 1, ax = h[0] - m[0], ay = h[1] - m[1], A = M.sqrt(ax * ax + ay * ay) || 1, w = d / (L + A), u = M.max(0, M.min(1, (w - 0.25) * 2));
    dx /= L; dy /= L; ax /= A; ay /= A;
    if (d < L) { AXP[0] = n[0] + dx * d; AXP[1] = n[1] + dy * d; } else { AXP[0] = m[0] + ax * (d - L); AXP[1] = m[1] + ay * (d - L); }
    dx += (ax - dx) * u; dy += (ay - dy) * u; L = M.sqrt(dx * dx + dy * dy) || 1; AXP[2] = -dy / L; AXP[3] = dx / L;
  }
  var BELL = [-1, 1, 1, 1, 2, -0.6, 2.2, -4, 3.4, -5.4, 3.4, -7, -3.4, -7, -3.4, -5.4, -2.2, -4, -2, -0.6], CLAP = mat([GOLD, GOLD, GOLD], 0, 3);
  function bellSh(x, y) { return y < -5.4 ? GOLD : x > 1 ? P7.bronze[3] : GOLD; }
  // what is wrong with him: the bell knows first. It swings, and then he moves (rig7: manner.wait, s.soon; the stage may say a.soon = seconds)
  function toll(P, s) {
    var b = s.k5 || (s.k5 = { a: 0, v: 0, on: false }), t = M.min(0.05, s.rdt || 0), n;
    if (s.soon > 0 && !b.on) { b.v = b.v < 0 ? -900 : 900; b.on = true; } else if (!(s.soon > 0)) b.on = false;
    for (n = 0; n < 2; n++) { b.v += (-b.a * 170 - b.v * 2.6) * t / 2; b.a += b.v * t / 2; } if (b.a > 46) b.a = 46; else if (b.a < -46) b.a = -46; if (M.abs(b.a) < 0.6 && M.abs(b.v) < 8) b.a = b.v = 0; P[33] += b.a;
  }
  function heart(K) {
    var q = K.bell, n = q.N * 2 - 2, a = M.atan2(q.y[n] - q.y[0], q.x[n] - q.x[0]) / RAD + 90, b = BA * RAD, d = 6.4, w = OPENU * 12, x = BX + M.sin(b) * d + M.cos(b) * w, y = BY - M.cos(b) * d + M.sin(b) * w;
    a = C.near(0, a) + K.u[1]; a = C.step(a > 40 ? 40 : a < -40 ? -40 : a, 10); b = a * RAD * 1.3;
    C.next(); C.cap(x, y + 0.6, 4.8, x, y - 6, 4.8, HOLE); C.next(); C.cap(x + M.sin(b) * 7.6, y - M.cos(b) * 7.6, 1, x + M.sin(b) * 7.6, y - M.cos(b) * 7.6, 1, CLAP); C.next(); C.poly(BELL, bellSh, x, y, a);
  }
  var HOLE = mat([INK, INK, INK], 0, 3), gut = mat([INK, SOOT, SOOT], 0, 3), belt = mat([BD, BD, BR], 0, 3);
  function torso(K) {
    var h = K.hip, n = K.neck, m = K.mid, U = K.U; C.next(); C.cap(n[0] - U[0] * 5, n[1] - U[1] * 5, 6, m[0], m[1], 5.4, gut); C.cap(m[0], m[1], 5.4, h[0], h[1] + 0.4, 4.2, gut);
    C.next(); C.cap(h[0] - 3.6, h[1] + 1.4, 1.5, h[0] + 3.6, h[1] + 1.4, 1.5, belt);
  }

  // ---------------------------------------------------------------- arms: iron, and gauntlets like buckets with one bronze rim
  var GAUN = [-10.6, -3.6, -9, -3.6, -1.6, -2.3, -1.6, 2.3, -9, 3.6, -10.6, 3.6], GFAR = 0, GUP = 1;
  function gaunSh(x, y) { return x < -8.4 ? GFAR ? BD : BR : y * GUP > 0.5 ? GFAR ? I2 : I3 : GFAR ? I1 : I2; }
  function arm(K, far, what) {                               // 0 all, 1 the upper arm, 2 forearm and hand, 3 only what comes out of the mantle: gauntlet and hand
    var s = far ? K.shF : K.sh, e = far ? K.elF : K.el, h = far ? K.handF : K.hand, dx = h[0] - e[0], dy = h[1] - e[1], L = M.sqrt(dx * dx + dy * dy) || 1; dx /= L; dy /= L;
    if (what < 2) { C.next(); C.cap(s[0], s[1], 3.4, e[0], e[1], 2.6, far ? DARKI : IRONF); }
    if (what === 1) return;
    if (what !== 3) C.next(); if (what !== 3) C.cap(e[0], e[1], 2.6, h[0] - dx * 5, h[1] - dy * 5, 2, far ? DARKI : IRONF);
    if (far && what === 3 && K.u[0] > 0.6) { C.next(); C.cap(h[0], h[1], 2, h[0], h[1], 2, LINK); return; }                       // the second hand on the hilt: only the hand
    GFAR = far ? 1 : 0; GUP = dx >= 0 ? 1 : -1; C.next(); C.poly(GAUN, gaunSh, h[0], h[1], M.atan2(dy, dx) / RAD, what === 3 ? 0.8 : 1);
    if (K.fg > (far ? 0.5 : 1.5)) { C.hand(h[0], h[1], M.atan2(dy, dx) / RAD, LINK, true, 0); return; }
    C.next(); C.cap(h[0], h[1], 2, h[0], h[1], 2, far ? LINK : IRON);
  }

  // ---------------------------------------------------------------- the sword: cast, not forged; it widens to the point like the lip of a bell
  var BL = [2, -2, 16, -2.6, 26, -4, 36.4, -7, 34, -2, 31.6, 2.6, 2, 2], GRD = [0, -6, 3, -6, 3, 6, 0, 6];
  function bladeSh(x, y) { var e = x < 16 ? -2 - (x - 2) * 0.043 : x < 26 ? -2.6 - (x - 16) * 0.14 : -4 - (x - 26) * 0.29; return y - e < 1.3 || x > 34.6 + y * 0.3 ? WHITE : x > 24 && x < 27 ? BD : y > 1 ? I1 : I2; }
  function sword(K, B) {
    if (K.in > 0.5 && K.L < 2) return;
    var a = K.s, c = M.cos(a * RAD), s = M.sin(a * RAD), x = K.grip[0], y = K.grip[1];
    C.next(); C.line(x - c * 8, y - s * 8, x + c * 2, y + s * 2, SOOT, 2);
    C.next(); C.poly(BL, bladeSh, x, y, a, K.L / B.blade, 1); C.next(); C.poly(GRD, BR, x, y, a); C.next(); C.cap(x - c * 9, y - s * 9, 1.5, x - c * 9, y - s * 9, 1.5, belt);
  }

  // ---------------------------------------------------------------- the head: a round cap with the loop a bell hangs by, and a face that has heard it all before
  var FW = 24, FH = 30, FB = new Uint8Array(FW * FH), fw = 0, fh = 0, HALF = [4, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4, 3, 2];
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < fw && y < fh && FB[y * fw + x]) FB[y * fw + x] = c; }
  function row(x, y, n, c, t) { var i, j; for (j = 0; j < t; j++) for (i = 0; i < n; i++) dot(x + i, y + j, c); }
  function mask(D, yaw, bare) {
    var x, y, l, r, m = yaw < 0 ? -1 : 1, a = M.abs(yaw), t = M.max(1, M.round(0.62 * D)), side = a > 58, c, e, n; fw = M.round((side ? 7 : 9) * D); fh = M.round(10 * D); FB.fill(0);
    c = side ? fw - t : M.round(fw * (0.5 + 0.24 * M.sin(a * RAD)));
    for (y = 0; y < fh; y++) { l = M.round((4.5 - HALF[M.min(9, y / D | 0)]) * D); r = fw - (side ? M.round(l * 0.4) : l); for (x = l; x < r; x++) FB[y * fw + x] = y >= fh - t ? SHADE : WHITE; }
    e = M.round(fh * 0.38); n = M.round(3 * D);                                        // two broad lids, a nose, a mouth as straight as a ruler
    row(c - t - n, e, n, INK, t); if (!side) row(c + t, e, M.min(n, M.max(2, fw - c - 2 * t)), INK, t);
    if (!bare) { row(c - (side ? 0 : t), e + t, t, SHADE, M.round(1.8 * D)); row(c - M.round(1.8 * D), M.round(fh * 0.75), side ? M.round(1.8 * D) : M.round(3.2 * D), INK, t); }
    x = c + (side ? -2 * t : t); for (y = 0; y < e; y++) { if (y === M.round(1.2 * D) || y === M.round(2.4 * D)) x += side ? -t : t; row(x, y, t, GOLD, 1); }                          // the crack: from under the cap to the lid
    if (m < 0) for (y = 0; y < fh; y++) for (x = 0; x < fw >> 1; x++) { c = FB[y * fw + x]; FB[y * fw + x] = FB[y * fw + fw - 1 - x]; FB[y * fw + fw - 1 - x] = c; }
  }
  var CAPP = [-5.6, -4.4, -6, -1, -5.8, 3, -4.2, 6, -1.6, 7.4, 1.8, 7.4, 4.4, 6, 5.8, 3, 5.6, 1, 3, -4.6], LOOP = [-1.8, 7, -1.8, 10.4, 1.8, 10.4, 1.8, 7];
  function capSh(x, y) { return y > 0.6 && y < 2.4 ? x > -1.6 ? BR : BD : y < 0.6 ? B2 : x > -1.6 ? B3 : B2; }
  function face(K) {
    var yaw = C.near(0, 27 + K.look), a = C.step(K.r, 12), D = C.D, s = M.sin(yaw * RAD), r = a * RAD, ox, x = K.head[0], y = K.head[1];
    C.next(); C.poly(LOOP, BD, x, y, a); C.next(); C.poly(CAPP, capSh, x, y, a, s < 0 ? -1 : 1); if (M.abs(yaw) > 104) return;
    mask(D, yaw, M.abs(a) > 20 && D < 1.4); ox = M.abs(yaw) > 58 ? 1.4 * (s < 0 ? -1 : 1) : 0.8 * s; C.next(); C.stamp(FB, fw, fh, x + ox * M.cos(r) + 1.8 * M.sin(r), y - 1.8 * M.cos(r) + ox * M.sin(r), a);
  }

  // ================================================================ how he moves: low, from the hips, the iron a beat behind
  var over = {}, POSE = G.POSE.rival;
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function sunk(p, d) { var r = mix(p, null), w = d ? 1.12 : 1; r.h = [p.h[0], M.max(3, p.h[1] - d)]; r.n = [p.n[0] + d * 0.5, p.n[1] - d * 1.25]; if (d) { r.f = [p.f[0] * w, p.f[1]]; r.g = [p.g[0] * w, p.g[1]]; } r.gl = 0; return r; }
  // the flare of the blade lies ON the boards, not in them; and two hands mean two hands, in a still picture too
  function flat(s, y) { var c = M.cos(s * RAD), low = c > 0 ? 5.2 : 1.6, q; if (y + M.sin(s * RAD) * 36 >= low || y < low) return s; q = M.asin(M.max(-1, (low - y) / 36)) / RAD; return c > 0 ? q : 180 - q; }
  function settle(p) { if (p.w === null) delete p.w; if ((p.l === undefined || p.l === 20 && p.s > -70) && !p.w && p.s !== undefined) p.s = flat(p.s, p.a[1] * 1.64); if (p.u && p.u[0] === 1) p.o = [p.a[0] - M.cos(p.s * RAD) * 5.4 / 1.45, M.max(1.2, p.a[1] - M.sin(p.s * RAD) * 5.4 / 1.64)]; return p; }
  function clip(name, d, rows) { over[name] = POSE[name].map(function (p, i) { return settle(mix(sunk(p, d), rows && rows[i] || null)); }); }
  (function () {
    var k, FLY = { leap: 1, air: 1, fall: 1, launch: 1, tumble: 1, death: 1 }; for (k in POSE) clip(k, FLY[k] ? 0 : 1);
    var two = { u: [1] }, off = { u: [0] };
    function idl(y, n, r) { return { h: [-0.8, 14.3 + y], n: [1, 26.4 + n], b: -0.4, f: [6.6, 0], g: [-6.4, 0], a: [11.6, 8.8 + n * 0.8], e: -1, s: -60, r: r, of: 1, u: [1], o: [7, 12] }; }
    over.idle = [idl(0, 0, -9), idl(0.1, 0.25, -8), idl(0.2, 0.5, -7), idl(0.2, 0.45, -7), idl(0.1, 0.1, -8), idl(0, -0.1, -10)].map(settle);
    clip('tell_S', 1, [mix(two, { a: [6, 20], s: 60, of: 1 }), mix(two, { a: [3, 34], s: 100 }),
      mix(two, { h: [-2.8, 13], n: [-3.6, 24.2], b: 1.7, f: [10.4, 0], g: [-8.6, 0], a: [-4.6, 37.4], s: 146, r: 6 }), mix(two, { h: [-2.4, 13.3], n: [-3, 24.6], b: 1.5, f: [10.4, 0], g: [-8.6, 0], a: [-3.8, 37.8], s: 140, r: 4 }), mix(two, { h: [-2.6, 13.1], n: [-3.2, 24.3], b: 1.6, f: [10.4, 0], g: [-8.6, 0], a: [-4.2, 37.5], s: 143, r: 5 })]);
    clip('tell_G', 1, [{}, {}, { h: [-1, 8.8], n: [1.4, 18.6], f: [11.6, 0], g: [-12, 0], a: [10.4, 11], s: 91, o: [9.6, 20], fg: 1 }, { h: [-1, 9.1], n: [1.3, 19], f: [11.6, 0], g: [-12, 0], a: [10.4, 11.3], s: 90, o: [9.6, 20.4], fg: 1 }, { h: [-1, 9], n: [1.3, 18.8], f: [11.6, 0], g: [-12, 0], a: [10.4, 11.2], s: 90, o: [9.6, 20.2], fg: 1 }]);
    var back = { y: 172, t: -152, l: 11 };
    clip('tell_F', 1, [{ y: 40 }, { y: 110, t: -90, l: 15 }, mix(back, { h: [-3, 10.6], n: [-5, 20.4], f: [11.4, 0], g: [-8.4, 0], a: [-9.6, 12.6], s: 205 }), mix(back, { h: [-2.7, 11], n: [-4.4, 21], f: [11.4, 0], g: [-8.4, 0], a: [-9.2, 13], s: 206 }), mix(back, { h: [-2.8, 10.8], n: [-4.6, 20.7], f: [11.4, 0], g: [-8.4, 0], a: [-9.4, 12.8], s: 206 })]);
    clip('strike', 1, [mix(two, { a: [-5, 37.4], s: 150 }), mix(two, { a: [-5.4, 38], s: 160 }), mix(two, { a: [4, 36], s: 112 }), mix(two, { h: [2.4, 9.8], n: [6.4, 21], f: [13, 0], g: [-12.6, 0.6] }), mix(two, { h: [2.2, 9], n: [7.6, 17.6], f: [13, 0], g: [-12.4, 0] })]);
    clip('clash', 1, [mix(two, { n: [5, 24] }), mix(two, { n: [6, 23.6] }), mix(two, { n: [3, 24.4] }), two]); clip('lock', 1, [mix(two, { n: [2.6, 24] }), mix(two, { n: [3.4, 24] })]);
    clip('spin', 1, [{}, {}, { a: [14, 17.6], s: -30, u: [1], of: 1 }, { a: [13.6, 20], s: -14, u: [1], of: 1 }]); clip('parry', 1, [{ n: [-5, 24.4], r: 4 }, { n: [-6, 24.4], r: 4 }, {}]); clip('thrust', 1, [{ a: [-11, 20] }, {}, {}, {}]);
    // he falls to his knees, and does not fall further: the sword stands, the hands come off it, the head goes down
    clip('death', 0, [{}, {}, { h: [-1.6, 9.6], n: [-1, 20], a: [9, 18], s: -80, l: 20, o: [6, 24], r: 12 }, { h: [-2.4, 6.4], n: [1.6, 16.6], b: -1, f: [6, 0], g: [-9.6, 0], a: [10.6, 15.6], s: -88, l: 20, o: [10, 17], r: -14 },
      { h: [-2.6, 5.4], n: [2.6, 14.8], b: -1.8, f: [6, 0], g: [-9.6, 0], a: [11.6, 13], s: -88, l: 20, w: [15, 17], o: [8, 6], r: -34 }, { h: [-2.8, 4.8], n: [3, 13.4], b: -2.2, f: [6, 0], g: [-9.6, 0], a: [6.4, 3], s: -88, l: 20, w: [15, 17], o: [8, 1.6], of: 0, r: -56 }, { h: [-3, 4.4], n: [2.6, 12.8], b: -2.4, f: [6, 0], g: [-9.6, 0], a: [5.4, 1.6], s: -88, l: 20, w: [15, 17], o: [7.4, 1], of: 0, r: -66 }]);
    // he knocks at his own chest, twice, and lets you hear that somebody is in
    function st(n, r, o, bell, x) { return { h: [-0.4, 14.8], n: [0.8 + (x || 0), 26 + n], b: -0.4, f: [5, 0], g: [-5, 0], a: [7.4, 13], s: -60, w: null, e: -1, o: o, of: 1, fg: 0, r: r, u: [0, bell] }; }
    var DOWN = [9.4, 11];
    clip('taunt', 0, [st(0, -6, DOWN, 0), st(0.2, -4, [11.6, 21], 0), st(0.3, 0, [13, 23.6], 0, -0.6), st(-0.1, -4, [6.6, 20.6], 30, 0.2), st(0.1, -3, [10.4, 21.6], -38), st(0.3, 0, [13, 23.6], 30, -0.6), st(-0.2, -5, [6.6, 20.6], 40, 0.2), st(0, -6, [10, 15], -44), st(0.2, 2, DOWN, 38, -0.6), st(0.3, 4, DOWN, -28, -0.8), st(0.2, 2, DOWN, 18, -0.5), st(0, -6, DOWN, 0)]);
    // the toll: up with all of him, and down into the boards; then he leans on it and looks at you
    var PL = { e: -1, w: [11.4, 20.4], h: [-0.6, 13], n: [3, 23.2], b: -1, f: [7, 0], g: [-7, 0], a: [11.2, 20.8], s: -90, l: 20, o: [11, 24], of: 1, fg: 0, r: -16 };
    clip('victory', 1, [{ a: [7.4, 12], s: -40, u: [1] }, { h: [-2, 13.6], n: [-2.4, 25], b: 1.4, f: [8, 0], g: [-7, 0], a: [-3, 37.6], s: 130, o: [0, 30], u: [1], r: 6 }, { h: [0, 14.4], n: [0.4, 26], f: [8, 0], g: [-7, 0], a: [6, 36], s: 80, u: [1], r: 4 }, mix(PL, { h: [0, 9.6], n: [5.4, 18.6], r: -20 }), mix(PL, { r: -26 }), mix(PL, { n: [2.4, 23.8], r: 0 })]);
    clip('bow', 1, [{ e: -1, a: [11.2, 20.8], w: [11.4, 20.4], s: -90, l: 20, o: [9, 20], of: 1, fg: 0 }, { h: [-0.6, 14], n: [1, 25], e: -1, a: [11.2, 20.8], w: [11.4, 20.4], s: -90, l: 20, o: [6, 20], of: 1, fg: 0, r: -6, u: [0, 20] }, { h: [-1.6, 12.4], n: [3.4, 21.6], b: -1.2, f: [7, 0], g: [-7, 0], e: -1, a: [11.2, 20.6], w: [11.4, 20.4], s: -90, l: 20, o: [7.4, 16.6], of: 1, fg: 0, r: -34, u: [0, -14] }, { h: [-0.8, 14], n: [1.4, 24.8], e: -1, a: [11.2, 20.8], w: [11.4, 20.4], s: -90, l: 20, o: [8, 14], of: 1, fg: 0, r: -4 }]);
  })();
  var thigh = mat([INK, I1, I1], 0, 3), thighF = mat([INK, INK, I1], 0, 3), NECK = { pin: 'neck' };
  G.body('k5', {
    px: true, from: 'rival2', poses: 'rival', scale: [1.45, 1.64], face: 56, shoulder: 12, hipw: 3, drop: 3.4, arm: [14, 14.4], leg: [13.6, 13.4], ankle: 2.2, blade: 36, head: [6.4, 2.6],
    armw: [3.4, 2.6, 2], legw: [3.7, 2.8, 2.4], cuff: false, solid: [6.4, 4.8, 4.2], over: over, smearCol: [WHITE, GOLD, P7.bronze[3], BD], smearW: 8, hub: [-3, 2],
    foot: [-3, -0.9, 6, -0.9, 6, 0.6, 3, 2, 2.4, 3.2, -2.4, 3.2, -3, 0.8],
    mat: { arm: IRONF, armF: DARKI, glove: IRON, gloveF: LINK, leg: thigh, legF: thighF, boot: IRONF, bootF: DARKI },
    cloth: [
      { id: 'chA', chain: true, N: 13, len: 42, w: 1, ph: 0, air: 1.2, damp: 7, weight: 900, flutter: 0.02, mem: 0.003, dir: [-0.4], still: true, sub: 1, solid: false, at: function (K, o) { C.ringPt(NECK, K, 2.2, 8, 9, 6, o); } },
      { id: 'bell', chain: true, N: 3, len: 5, w: 1, ph: 0, air: 0.9, flutter: 0, mem: 0.012, sub: 1, dir: [0], solid: false, at: function (K, o) { axis(K, 5); o[0] = AXP[0] + AXP[2] * 6.4 * K.cos; o[1] = AXP[1] + AXP[3] * 6.4 * K.cos; o[2] = 0; } }
    ],
    manner: { wait: 0.1 },
    live: function (P, s) { toll(P, s); var w = P[32], c, n; if (P[15] > 0.98 && P[27] < 0.5) P[14] = flat(P[14], P[12]); if (w > 0.01) { if (w > 1) w = 1; c = M.cos(P[14] * RAD) * 5.4; n = M.sin(P[14] * RAD) * 5.4; P[16] += (P[11] - c - P[16]) * w; P[17] += (P[12] - n - P[17]) * w; if (P[17] < 2) P[17] = 2; } },
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb, up = K.hand[1] > K.sh[1] - 3, upF = K.handF[1] > K.shF[1] - 3; setMantle(K);
      if (BACKED) chain(K.chA);
      C.next(); C.poly(HULL, insideSh, BX, BY, BA);
      if (!near) { arm(K, false, 0); sword(K, B); }
      if (!K.off) arm(K, true, 0); else if (!upF) arm(K, true, 1);
      C.leg(K, B, true); C.leg(K, B, false); torso(K);
      if (!BACKED) heart(K);
      C.next(); C.poly(HULL, mantleSh, BX, BY, BA);
      if (!BACKED) chain(K.chA);
      if (K.off) arm(K, true, upF ? 0 : 3);
      if (near && up) { arm(K, false, 1); }
      face(K);
      if (near) { sword(K, B); arm(K, false, up ? 2 : 3); }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
