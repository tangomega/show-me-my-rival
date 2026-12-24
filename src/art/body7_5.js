// SHOW ME MY RIVAL - THE BELLRINGER (k5), the Rival inside the bell tower: the same creature, mended in bronze.
// A heavy triangle. The chest is a cage with a furnace in it, and where the heart was hangs a small bell. See ART7.md, "Bodies".
// K.u[1]: degrees the small bell is pushed aside, when he strikes it himself.
// K.u[0] = 1: both hands on the hilt (the off hand is found from the sword, so it never slips); in between: on its way there.
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180;
  var BZ = P7.bronze, PA = P7.patina, EM = P7.ember, AU = P7.gold, BO = P7.bone, NI = P7.night, CL = P7.cloth, WO = P7.wood, ST = P7.steel, SN = P7.stone;
  function hash(n) { n = M.imul(n + 11, 374761393); n = M.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000; }
  var HT = new Float32Array(1024), hi; for (hi = 0; hi < 1024; hi++) HT[hi] = hash(hi);
  var WV = new Float32Array(1024); for (hi = 0; hi < 1024; hi++) WV[hi] = M.sin(hi * M.PI / 512);
  function wave(a) { return WV[a * 162.97 + 4096 & 1023]; }
  function pick(r, t) { var n = r.length - 1; return r[t < 0 ? 0 : t > n ? n : t | 0]; }

  // ---------------------------------------------------------------- cloth
  var SOOT = [NI[0], WO[0], SN[1], SN[2], SN[3], SN[4]], BURNT = [NI[0], CL[0], CL[1], CL[1], CL[2], CL[3]], INN = [NI[0], NI[0], WO[0], CL[0]];
  // what is left of the red mantle: red at the neck, soot below, eaten away by fire at the hem
  function mantleCol(U, V, T, inner) {
    var k = U * 11 | 0, f = U * 11 - k, a = HT[k + 3], b = HT[k + 4], end = 0.66 + 0.34 * (a + (b - a) * f) - 0.16 * M.abs(wave(U * 34)), t;
    if (V > end) return 0;
    if (inner) return pick(INN, 1 + T * 2);
    t = 1.9 + T * 2.6 + wave(U * 40 + V * 1.5) * (0.35 + V * 0.7);
    if (V > end - 0.05) return SN[4];
    if (V > end - 0.12) return NI[0];
    return pick(V < 0.34 + 0.12 * wave(U * 23) ? BURNT : SOOT, t);
  }
  // the skirt: strips of leather, and strips of mail between them
  var LEA = [WO[0], WO[0], WO[1], WO[2], WO[3], WO[4]], LINK = [NI[0], ST[0], ST[1], ST[2], ST[3]], NS = 9;
  function skirtCol(U, V, T, inner, X, Y) {
    var q = U * NS, k = M.min(NS - 1, q | 0), f = q - k, m = k & 1, end = m ? 0.80 + 0.06 * HT[k] : 0.92 + 0.08 * HT[k + 9], g = V < 0.2 ? 0 : 0.05 + (V - 0.2) * 0.12, t;
    if (V > end || f < g || f > 1 - g) return 0;
    if (inner) return NI[0];
    t = 1.6 + T * 2.6;
    if (m) return pick(LINK, t - 1.0 + ((Y & 1) ? 0 : 0.8) - V * 0.5);
    if (V > end - 0.13) return pick(BZ, t + (V > end - 0.03 ? -1 : 0.6));
    if (V > end - 0.16) return WO[0];
    if (f < g + 0.13) t += 1; else if (f > 0.86 - g) t -= 1;
    if (M.abs(f - 0.5) < 0.13 && (M.abs(V - 0.42) < 0.035 || M.abs(V - 0.62) < 0.035)) return BZ[T > 0 ? 4 : 3];
    return pick(LEA, t);
  }

  // ---------------------------------------------------------------- iron chains: a ring, a link on its edge, a ring
  function links(q) {                                                     // heavy ones: you must be able to count them
    var n = q.N, i, x0, y0, x1, y1, dx, dy, L, left = 0, k = 0, x, y, nx, ny;
    for (i = 0; i < n - 1; i++) {
      x0 = (q.x[i * 2] + q.x[i * 2 + 1]) / 2; y0 = (q.y[i * 2] + q.y[i * 2 + 1]) / 2; x1 = (q.x[i * 2 + 2] + q.x[i * 2 + 3]) / 2; y1 = (q.y[i * 2 + 2] + q.y[i * 2 + 3]) / 2; dx = x1 - x0; dy = y1 - y0; L = M.sqrt(dx * dx + dy * dy); if (L < 0.01) continue; dx /= L; dy /= L; nx = -dy; ny = dx; if (ny < 0) { nx = -nx; ny = -ny; }
      for (; left < L; left += 2.5, k++) {
        x = x0 + dx * left; y = y0 + dy * left;
        if (k & 1) C.line(x - dx * 1.2, y - dy * 1.2, x + dx * 1.2, y + dy * 1.2, ST[2], 2);
        else {
          C.line(x - dx * 1.4, y - dy * 1.4, x + dx * 1.4, y + dy * 1.4, NI[0], 2);
          C.line(x - dx * 1.2 - nx * 0.9, y - dy * 1.2 - ny * 0.9, x + dx * 1.2 - nx * 0.9, y + dy * 1.2 - ny * 0.9, ST[1], 1);
          C.line(x - dx * 1.2 + nx * 0.9, y - dy * 1.2 + ny * 0.9, x + dx * 1.2 + nx * 0.9, y + dy * 1.2 + ny * 0.9, ST[3], 1);
        }
      }
      left -= L;
    }
  }
  function endOf(q, r, m) { var o = q.N * 2 - 2, x = (q.x[o] + q.x[o + 1]) / 2, y = M.max(r - 0.3, (q.y[o] + q.y[o + 1]) / 2); C.next(); C.cap(x, y, r, x, y, r, m); }

  // ---------------------------------------------------------------- the cage: a barrel of bronze bands, open in front
  var CC = 17, CN = 6, ROW = [[0.2, 3.8, 7.4], [2.8, 6.8, 10.6], [6.2, 8.2, 10.8], [9.8, 7.8, 9.2], [13.0, 5.8, 6.6], [15.4, 4.2, 4.7]], CAGE = C.grid(CC, CN, { sub: 1, col: farCol }), RIBS = 5, AXP = [0, 0, 0, 0];
  var GAP = [0.09, 0.12, 0.10, 0.15, 0.09, 0.06], HEART = [0, 0];
  function axis(K, d) {                                                   // a point d units down the bowed spine, and which way is ahead there
    var n = K.neck, m = K.mid, h = K.hip, dx = m[0] - n[0], dy = m[1] - n[1], L = M.sqrt(dx * dx + dy * dy) || 1, ax = h[0] - m[0], ay = h[1] - m[1], A = M.sqrt(ax * ax + ay * ay) || 1, w = d / (L + A), u = M.max(0, M.min(1, (w - 0.25) * 2));
    dx /= L; dy /= L; ax /= A; ay /= A;
    if (d < L) { AXP[0] = n[0] + dx * d; AXP[1] = n[1] + dy * d; } else { AXP[0] = m[0] + ax * (d - L); AXP[1] = m[1] + ay * (d - L); }
    dx += (ax - dx) * u; dy += (ay - dy) * u; L = M.sqrt(dx * dx + dy * dy) || 1; AXP[2] = -dy / L; AXP[3] = dx / L;
  }
  function setCage(K) {
    var i, j, th, r, c, s, f, o;
    for (i = 0; i < CN; i++) {
      r = ROW[i]; axis(K, r[0]);
      for (j = 0; j < CC; j++) { th = (4 + 352 * j / (CC - 1)) * RAD; c = M.cos(th); s = M.sin(th); f = r[1] * c * K.cos - r[2] * s * K.sin; o = i * CC + j; CAGE.x[o] = AXP[0] + AXP[2] * f; CAGE.y[o] = AXP[1] + AXP[3] * f; CAGE.z[o] = r[1] * c * K.sin + r[2] * s * K.cos; }
    }
    axis(K, 7.6); HEART[0] = AXP[0] + AXP[2] * 3.6 * K.cos; HEART[1] = AXP[1] + AXP[3] * 3.6 * K.cos;
  }
  // where in a band we are: 0..1 inside a rib (0 its upper edge), -1 between two
  function band(U, V) { var b = M.abs(U - 0.5) * 2, w = V * 5.6 - b * b * 0.75 + 0.35, k = M.floor(w), f = w - k; RK = k; return k < 0 ? 0.2 : f < 0.66 ? f / 0.66 : -1; }
  var RK = 0, FIRE = [NI[0], EM[0], EM[1], EM[2], EM[3]];
  function farCol(U, V, T, inner, X, Y) {                                 // the far wall, seen from inside: the fire on it, and its ribs against the fire
    var f = band(U, V), dx = (X - C.X0) / 2 - HEART[0], dy = (C.Y0 - Y) / 2 - HEART[1], d = M.sqrt(dx * dx + dy * dy * 0.8);
    if (!inner) return BZ[0];
    if (f >= 0) return d < 5.4 ? BZ[1] : d < 7.5 ? EM[0] : NI[0];
    return pick(FIRE, 5.0 - d * 0.44);
  }
  function nearCol(U, V, T, inner, X, Y) {
    var f = band(U, V), g = M.min(U, 1 - U), k = RK, t, e;
    if (inner) return 0;
    e = k < 0 ? 0.04 : GAP[k > 5 ? 5 : k];
    if (M.abs(U - 0.5) < 0.035) return V > 0.9 ? 0 : BZ[(V * 13 | 0) % 2 ? 1 : 2];                                                    // the spine
    if (g < e) return 0;
    if (f < 0) { return M.abs(U - 0.25) < 0.035 || M.abs(U - 0.75) < 0.035 ? BZ[1] : 0; }                                               // struts at the sides
    if (g < e + 0.018) return AU[k === 1 || k === 3 ? 4 : 2];                                                                            // where they were broken open
    t = 1.2 + T * 3.2 + (f < 0.3 ? 1 : f > 0.72 ? -1.3 : 0);
    if (f > 0.5 && HT[(U * 30 | 0) + k * 61] > 0.45) return PA[t > 2.4 ? 2 : t > 1 ? 1 : 0];
    return pick(BZ, t);
  }
  // the bell in it hangs from a thread of its own, so it swings when he stops
  var BELL = [-0.8, 0.4, 0.8, 0.4, 1.5, -0.6, 1.8, -2.6, 2.3, -4.2, 3.2, -5.4, 3.2, -6.1, -3.2, -6.1, -3.2, -5.4, -2.3, -4.2, -1.8, -2.6, -1.5, -0.6];
  function bellSh(x, y) {
    var w = y > -2.6 ? 1.7 : y > -4.2 ? 2 : 3, u = x / w;
    if (y < -5.5) return u > 0.6 ? AU[3] : u < -0.6 ? AU[2] : AU[4];
    if (y < -4.4 && y > -4.9) return AU[1];
    return AU[u > 0.72 ? 1 : u > 0.25 ? 2 : u > -0.35 ? 3 : u > -0.7 ? 4 : 2];
  }
  // what is wrong with him: the bell knows first. It swings, and then he moves (rig7: manner.wait, s.soon; the stage may say a.soon = seconds)
  function toll(P, s) {
    var b = s.k5 || (s.k5 = { a: 0, v: 0, on: false }), t = M.min(0.05, s.rdt || 0), n;
    if (s.soon > 0 && !b.on) { b.v = b.v < 0 ? -900 : 900; b.on = true; } else if (!(s.soon > 0)) b.on = false;
    for (n = 0; n < 2; n++) { b.v += (-b.a * 170 - b.v * 2.6) * t / 2; b.a += b.v * t / 2; } if (b.a > 46) b.a = 46; else if (b.a < -46) b.a = -46; if (M.abs(b.a) < 0.6 && M.abs(b.v) < 8) b.a = b.v = 0; P[33] += b.a;
  }
  function heart(K) {
    var q = K.bell, n = q.N * 2 - 2, x = (q.x[0] + q.x[1]) / 2, y = (q.y[0] + q.y[1]) / 2, a = M.atan2((q.y[n] + q.y[n + 1]) / 2 - y, (q.x[n] + q.x[n + 1]) / 2 - x) / RAD + 90;
    a = C.near(0, a) + K.u[1]; a = a > 48 ? 48 : a < -48 ? -48 : a;
    C.next(); C.cap(x + M.sin(a * RAD * 1.5) * 6.2, y - M.cos(a * RAD * 1.5) * 6.2, 0.95, x + M.sin(a * RAD * 1.5) * 6.4, y - M.cos(a * RAD * 1.5) * 6.4, 0.95, CLAP);
    C.next(); C.poly(BELL, bellSh, x, y, a, 1.12, 1.12);
  }
  var CLAP = mat([AU[1], AU[2], AU[3], AU[4]], 0.4, 3);
  var MAIL = function (t, along, side, X, Y) { return (Y & 1) ? t : t + 0.8; };
  var gut = mat([NI[0], NI[0], ST[0], ST[1], ST[2]], 0, 3.4, MAIL), belt = mat([WO[0], BZ[1], BZ[2], BZ[3], BZ[4]], 0.4, 4);
  function torso(K) {
    var h = K.hip, w = 0.86 + 0.14 * M.abs(K.sin);
    setCage(K); axis(K, 13); C.next(); C.cap(AXP[0], AXP[1], 3.7 * w, h[0], h[1] + 0.4, 3.7 * w, gut);
    C.next(); CAGE.col = farCol; C.sheet(CAGE, -1);
    if (K.sin > -0.25) heart(K);
    C.next(); CAGE.col = nearCol; C.sheet(CAGE, 1);
    C.next(); C.cap(h[0] - 4 * w, h[1] + 1.6, 1.35, h[0] + 4 * w, h[1] + 1.0, 1.35, belt); if (K.sin > 0) { C.next(); C.cap(h[0] + 4 * K.cos, h[1] + 1.1, 2, h[0] + 4 * K.cos, h[1] + 1.1, 2, belt); C.px(h[0] + 4 * K.cos, h[1] + 1.1, EM[3]); }
  }

  // ---------------------------------------------------------------- the shoulders: two bells, cut in half
  var DOME = new Float32Array(130); for (hi = 0; hi < 130; hi++) DOME[hi] = hi > 83 ? 0.70 * M.sqrt(M.max(0, 1 - M.pow((hi / 64 - 1.3) / 0.7, 2))) : 0.70 + 0.30 * M.pow(M.max(0, 1.3 - hi / 64) / 1.3, 2.4);
  function dome(v) { return DOME[(v + 1) * 64 + 0.5 | 0]; }
  var FARP = 0;
  function padSh(lon, v, l, X, Y, s) {
    var t = (FARP ? 0.6 : 0.9) + l * (FARP ? 2.2 : 3.9), k = lon + 720 >> 4; if (Y > C.Y0) return 0;
    if (v < -0.80) return pick(BZ, t + (v > -0.88 ? 1.1 : 0.4)); if (v < -0.72) return BZ[0];
    if (v > 0.28 && v < 0.40) return BZ[t > 2 ? 1 : 0]; if (v >= 0.40 && v < 0.5) return pick(BZ, t + 0.8);
    if (v < 0.28 && v > 0.28 - 0.9 * HT[k & 1023] && HT[k + 77 & 1023] > 0.45) return PA[FARP ? (t > 1.6 ? 1 : 0) : t > 3.4 ? 3 : t > 2.2 ? 2 : t > 1 ? 1 : 0];
    return pick(BZ, t);
  }
  var PCR = [-26, 0.95, -20, 0.62, -34, 0.42, -22, 0.18, -30, -0.1];
  function pad(K, far) {
    var s = far ? K.shF : K.sh, e = far ? K.elF : K.el, a = C.near(0, M.atan2(s[1] - e[1], s[0] - e[0]) / RAD - 90) * 0.45, o = far ? -14 : 16, r = far ? 0.97 : 1, i, x, y, c, n, px, py, w; a = (a > 30 ? 30 : a < -30 ? -30 : a) + o * K.sin;
    FARP = far; c = M.cos(a * RAD); n = M.sin(a * RAD); x = s[0] - n * 0.6; y = s[1] + c * 0.6;
    C.next(); C.egg(x, y, a, 0, 7.6 * r, 5.8 * r, dome, padSh);
    if (!far) for (i = 0; i < PCR.length; i += 2) { w = M.sin(PCR[i] * RAD) * 7.6 * dome(PCR[i + 1]); e = PCR[i + 1] * 5.8; if (i) C.line(px, py, x + w * c - e * n, y + w * n + e * c, AU[4]); px = x + w * c - e * n; py = y + w * n + e * c; }
  }

  // ---------------------------------------------------------------- arms: iron, and gauntlets like buckets
  var UPM = mat([NI[0], ST[0], ST[1], ST[2], ST[3]], 0.1, 3.4, MAIL), UPF = mat([NI[0], NI[1], ST[0], ST[1]], 0, 2.8, MAIL), COP = mat([BZ[0], BZ[1], BZ[2], BZ[3], BZ[4]], 0.1, 4.2), COPF = mat([BZ[0], BZ[0], BZ[1], BZ[2]], 0.2, 3), FIST = mat([NI[0], ST[0], ST[1], ST[2], ST[3], ST[4]], 0.3, 4.6), FISTF = mat([NI[0], ST[0], ST[1], ST[2]], 0.2, 3);
  var GAUN = [-11.4, -3.2, -10, -4.2, -8.8, -3.5, -1.6, -2.5, -0.6, -2.1, -0.6, 2.1, -1.6, 2.5, -8.8, 3.5, -10, 4.2, -11.4, 3.2], GUP = 1, GFAR = 0;
  function gaunSh(x, y, X, Y) {
    if (Y > C.Y0) return 0;
    var v = y * GUP / (2.4 + M.max(0, -x - 1.6) * 0.16), t = v * 1.7 + 1.9;
    if (x < -9.2) return BZ[M.max(0, M.min(4, (t + (GFAR ? 0 : 1)) | 0))]; if (x < -8.7) return NI[0];
    if (x > -1.8) return BZ[GFAR ? 1 : v > 0 ? 3 : 2];
    if (M.abs(v - 0.15) < 0.11) return GFAR ? ST[1] : ST[4];                                                                            // the ridge
    if (x > -5.6 && x < -5) return NI[0];
    return ST[M.max(0, M.min(3, (GFAR ? t * 0.55 : t * 0.95) | 0))];
  }
  function arm(K, far, what) {
    var s = far ? K.shF : K.sh, e = far ? K.elF : K.el, h = far ? K.handF : K.hand, dx = h[0] - e[0], dy = h[1] - e[1], L = M.sqrt(dx * dx + dy * dy) || 1, a, i, x, y; dx /= L; dy /= L; a = M.atan2(dy, dx) / RAD;
    if (what !== 2) { C.next(); C.cap(s[0], s[1], 3.3, e[0], e[1], 2.7, far ? UPF : UPM); }
    if (what !== 2) { x = e[0] - s[0]; y = e[1] - s[1]; C.next(); C.cap(s[0] + x * 0.58, s[1] + y * 0.58, 3.3, s[0] + x * 0.70, s[1] + y * 0.70, 3.2, far ? COPF : COP); }
    if (what === 1) return;
    C.next(); C.cap(e[0], e[1], 2.6, h[0] - dx * 4, h[1] - dy * 4, 2.2, far ? UPF : UPM); C.next(); C.cap(e[0], e[1], 2.3, e[0] + dx * 0.8, e[1] + dy * 0.8, 2.3, far ? FISTF : FIST);
    if (far && K.fg > 0.5) { C.next(); C.cap(h[0] - dx, h[1] - dy, 2.1, h[0] + dx * 1.4, h[1] + dy * 1.4, 2.0, FISTF); for (i = -1; i < 3; i++) { x = (a + (i < 0 ? -52 : (i - 1) * 17 + 4)) * RAD; L = i < 0 ? 3 : 4.6; C.next(); C.cap(h[0] + dx + M.cos(x) * 1.2, h[1] + dy + M.sin(x) * 1.2, 0.95, h[0] + dx + M.cos(x) * L, h[1] + dy + M.sin(x) * L, 0.65, FIST); } }
    GUP = dx >= 0 ? 1 : -1; GFAR = far ? 1 : 0; C.next(); C.poly(GAUN, gaunSh, h[0], h[1], a);
    if (!(far && K.fg > 0.5)) { C.next(); C.cap(h[0] - dx * 0.2, h[1] - dy * 0.2, 2.3, h[0] + dx * 1.1, h[1] + dy * 1.1, 2.0, far ? FISTF : FIST); x = h[0] + dx * 1.5; y = h[1] + dy * 1.5; if (!far) C.line(x + dy * 1.6, y - dx * 1.6, x - dy * 1.6, y + dx * 1.6, ST[1]); }
  }

  // ---------------------------------------------------------------- the sword: cast, not forged; it widens to the point like the lip of a bell
  var BL = [2.6, -2.2, 6, -2.8, 16, -2.9, 24, -3.5, 30, -4.7, 36.4, -6.6, 34.6, -2.6, 31.6, 3.0, 18, 2.6, 6, 2.6, 2.6, 2.2];
  function edgeOf(x) { return x < 16 ? -2.8 - (x - 6) * 0.01 : x < 24 ? -2.9 - (x - 16) * 0.075 : x < 30 ? -3.5 - (x - 24) * 0.2 : -4.7 - (x - 30) * 0.297; }
  function bladeSh(x, y, X, Y) {
    var e = y - edgeOf(x); if (Y > C.Y0) return 0;                        // driven into the boards
    if (x > 31.4 + (3 - y) * 0.48) return ST[4]; if (e < 0.6) return ST[5]; if (e < 1.2) return ST[3];
    if (x > 6 && x < 6.6 || x > 7.6 && x < 8.2 || x > 26.6 && x < 27.2 || x > 28.2 && x < 28.8) return BZ[3];
    if (y > 1.9) return BZ[2];
    if (y > 1.2 && HT[x * 1.2 + 40 | 0] > 0.6) return PA[1];
    return x > 28.8 ? BZ[1] : BZ[0];
  }
  var CR = [10, 1.9, 14, 0.2, 16, 1.0, 23, -1.4, 25, -0.2, 31.5, -3.6], GRD = [0.4, -7, 2, -7.4, 3.4, -4, 4.2, -1.6, 4.2, 1.6, 3.4, 4, 2, 7.4, 0.4, 7, 1.2, 3.4, 1.2, -3.4];
  function grdSh(x, y) { return x > 3.4 ? BZ[1] : M.abs(y) < 0.9 ? AU[3] : BZ[y > 0 ? 3 : 2]; }
  function sword(K, B) {
    var a = K.s, c = M.cos(a * RAD), s = M.sin(a * RAD), x = K.grip[0], y = K.grip[1], i, k = K.L / B.blade, u, v, px, py, X, Y;
    C.next(); C.line(x - c * 8.6, y - s * 8.6, x + c * 2, y + s * 2, WO[1], 2); for (i = -8; i < 2; i += 2) C.line(x + c * i, y + s * i, x + c * (i + 0.6), y + s * (i + 0.6), WO[3], 2);
    C.next(); C.poly(BL, bladeSh, x, y, a, k, 1);
    for (i = 0; i < CR.length; i += 2) { u = CR[i] * k; v = CR[i + 1]; X = x + c * u - s * v; Y = y + s * u + c * v; if (i && Y > 0) C.line(px, py, X, Y, AU[4]); px = X; py = Y; }
    C.next(); C.poly(GRD, grdSh, x, y, a); C.next(); C.cap(x - c * 9.2, y - s * 9.2, 1.5, x - c * 8.6, y - s * 8.6, 1.5, COP);
  }

  // ---------------------------------------------------------------- the head: porcelain above, the same face in bronze below, gold where they meet
  function skull(v) { return M.sqrt(M.max(0, 1 - v * v * (v < 0 ? 0.80 : 1))) * (v < 0 ? 1 - v * 0.04 : 1); }
  var RX = 4.7, RY = 5.8, HELM = [BZ[0], BZ[0], BZ[1], BZ[2], BZ[3], BZ[4]];
  function cowlSh(lon, v, l) { return pick(HELM, 1 + l * 3.2); }
  // the break runs once through the face, from the far temple to the near jaw. What was below it was cast again, in bronze, and nobody changed the expression
  function brk(a) { return a < -62 ? -9.6 : a < 2 ? -10.4 : a < 16 ? -10.4 + (a - 2) * 0.33 : a < 34 ? -5.8 + (a - 16) * 0.12 : -3.6 + (a - 34) * 0.2; }
  var CAST = [BZ[0], BZ[1], BZ[1], BZ[2], BZ[3], BZ[4]];
  function maskSh(lon, v, l) {
    var y = v * RY * 2, b = brk(lon);
    if (lon > 78 || lon < -78) return cowlSh(lon, v, l);
    if (y >= b && y < b + 1.1) return AU[4]; b = y < b ? 1 : 0; y = C.calm(lon, y, l, 0, 0.3); return b ? CAST[y] : BO[y];
  }
  var CRACK = [10, 0.98, -4, 0.78, -10, 0.62, -26, 0.44], CRACK2 = [-10, 0.62, 14, 0.52, 26, 0.36];
  function seam(K, p, x, y) {
    var i, a = K.r * RAD, X, Y, Z, qx, qy, qz, c = M.cos(a), s = M.sin(a), w;
    for (i = 0; i < p.length; i += 2) {
      w = (p[i] + K.fy) * RAD; Z = M.cos(w); X = M.sin(w) * RX * skull(p[i + 1]); Y = p[i + 1] * RY;
      if (i && Z > 0.05 && qz > 0.05) C.line(x + qx * c - qy * s, y + qx * s + qy * c, x + X * c - Y * s, y + X * s + Y * c, AU[4]);
      qx = X; qy = Y; qz = Z;
    }
  }
  function face(K) {
    var x = M.round(K.head[0] * 2) / 2, y = M.round(K.head[1] * 2) / 2, a = K.r * RAD, yaw = C.near(0, 29 + K.look);
    K.fy = yaw; C.next(); C.poly(COMB, combSh, x, y, K.r, M.abs(yaw) > 90 ? -1 : 1, 1); C.next(); C.egg(x - 0.8 * M.cos(a), y + 0.3, K.r, yaw, RX + 0.7, RY + 0.6, skull, cowlSh);
    C.egg(x, y, K.r, yaw, RX, RY, skull, maskSh); seam(K, CRACK, x, y); seam(K, CRACK2, x, y);
  }
  // the comb of the helmet, swept back
  var COMB = [5.0, 3.4, 4.2, 6.0, 1.6, 7.9, -2.0, 8.7, -6.2, 7.9, -9.0, 5.0, -6.6, 5.0, -5.6, 1.0, 0, 2];
  function combSh(x, y) { return y > 7.6 - M.abs(x + 1.6) * 0.42 ? BZ[x > -3 ? 4 : 3] : y > 6.9 - M.abs(x + 1.6) * 0.42 ? BZ[1] : BZ[2]; }
  // the gorget: a low bronze rim the head sits in
  var GOR = C.grid(13, 3, { sub: 2, col: function (U, V, T, inner) { var t = 0.5 + T * 3; if (inner) return V < 0.12 ? BZ[2] : NI[0]; if (V < 0.16) return pick(BZ, t + 1.4); if (V < 0.28) return BZ[0]; return HT[(U * 40 | 0) + 300] > 0.6 && V > 0.5 ? PA[t > 2 ? 2 : 1] : pick(BZ, t); } }), NECK = { pin: 'neck' }, PT = [0, 0, 0];
  function gorget(K) {
    var i, j, th, b, v, o;
    for (j = 0; j < 13; j++) { th = (6 + 348 * j / 12) * RAD; b = 0.5 - 0.5 * M.cos(th); for (i = 0; i < 3; i++) { v = 1 - i / 2; C.ringPt(NECK, K, th, 4.8 - 0.4 * v, 6.4 - 1.2 * v, 1.2 - (1.6 + 4.6 * b) * v, PT); o = i * 13 + j; GOR.x[o] = PT[0] + 0.4; GOR.y[o] = PT[1]; GOR.z[o] = PT[2]; } }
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
    function idl(y, n, r) { return { h: [-0.8, 14.3 + y], n: [2.2, 25.2 + n], b: -0.9, f: [6.6, 0], g: [-6.4, 0], a: [6.8, 11.6 + n * 0.8], e: -1, s: -60, r: r, of: 1, u: [1], o: [7, 12] }; }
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

  var thigh = mat([NI[0], NI[1], ST[0], ST[1], ST[2]], 0.1, 3.6, MAIL), thighF = mat([NI[0], NI[0], NI[1], ST[0]], 0, 3), greave = mat([NI[0], SN[0], ST[0], ST[1], ST[2], ST[3]], 0.2, 4.6, function (t, along) { return along > 8 && along < 9.4 ? t - 1.6 : t; }), greaveF = mat([NI[0], SN[0], ST[0], ST[1]], 0.1, 3);
  function legs(K, B, far) { var k = far ? K.knF : K.kn; C.leg(K, B, far); C.next(); C.cap(k[0] + 0.3, k[1] + 0.9, 2.3, k[0] + 0.7, k[1] - 1.4, 1.7, far ? COPF : COP); }
  G.body('k5', {
    from: 'rival2', poses: 'rival', scale: [1.45, 1.64], face: 56, shoulder: 12.4, hipw: 3, drop: 3.4, arm: [14, 14.4], leg: [13.6, 13.4], ankle: 2.2, blade: 36, head: [5.6, 3.2],
    armw: [3.3, 2.7, 2.2], legw: [3.7, 2.7, 2.2], cuff: false, solid: [6.4, 4.8, 4.2], over: over, smearCol: [BO[5], AU[5], AU[4], BZ[3]], smearW: 8, hub: [-3, 2],
    foot: [-2.8, -0.9, 3, -0.9, 6.8, -0.7, 5.6, 0.8, 2.8, 2, 2.4, 3.2, -2.2, 3.2, -3, 0.8],
    mat: { arm: UPM, armF: UPF, glove: FIST, gloveF: FISTF, leg: thigh, legF: thighF, boot: greave, bootF: greaveF },
    cloth: [
      { id: 'skirt', C: 19, N: 6, th: [6, 354], pin: 'hip', top: [3.9, 4.5], drop: 0, hem: [6.8, 8.8], len: 17.5, mem: 0.05, air: 1.6, flutter: 0.4, col: skirtCol, sub: 1 },
      { id: 'mantle', C: 15, N: 8, th: [58, 302], pin: 'neck', top: [4.2, 5], drop: 0, yoke: [7.6, 10.6, 2, 1], hem: [13, 17.5], len: 26, mem: 0.035, air: 2.2, follow: 0.3, col: mantleCol, sub: 1 },
      { id: 'chA', chain: true, N: 13, len: 50, w: 1, ph: 0, air: 1.5, damp: 7, weight: 900, flutter: 0.02, mem: 0.003, dir: [-0.4], sub: 1, solid: false, at: function (K, o) { C.ringPt(NECK, K, 2.5, 8, 9.4, 0.6, o); } },
      { id: 'chB', chain: true, N: 12, len: 45, w: 1, ph: 2, air: 1.6, damp: 7, weight: 900, flutter: 0.02, mem: 0.003, dir: [-0.6], sub: 1, solid: false, at: function (K, o) { C.ringPt(NECK, K, -2.5, 8, 9.4, 0.6, o); } },
      { id: 'bell', chain: true, N: 3, len: 5, w: 1, ph: 0, air: 0.9, flutter: 0, mem: 0.012, sub: 1, dir: [0], solid: false, at: function (K, o) { axis(K, 4.4); o[0] = AXP[0] + AXP[2] * (4.6 * K.cos + 0.9); o[1] = AXP[1] + AXP[3] * (4.6 * K.cos + 0.9); o[2] = 0; } }
    ],
    manner: { wait: 0.1 },
    live: function (P, s) { toll(P, s); var w = P[32], c, s; if (P[15] > 0.98 && P[27] < 0.5) P[14] = flat(P[14], P[12]); if (w > 0.01) { if (w > 1) w = 1; c = M.cos(P[14] * RAD) * 5.4; s = M.sin(P[14] * RAD) * 5.4; P[16] += (P[11] - c - P[16]) * w; P[17] += (P[12] - s - P[17]) * w; if (P[17] < 2) P[17] = 2; } },
    draw: function (C, K) {
      var B = this, up;
      gorget(K); C.next(); links(K.chB); endOf(K.chB, 1.5, FISTF);
      C.next(); C.sheet(K.mantle, -1); 
      if (K.sin >= 0) { C.next(); links(K.chA); endOf(K.chA, 1.3, FIST); }
      if (!K.swN || K.sb) { arm(K, false, 0); sword(K, B); if (!K.swN) pad(K, 0); }
      if (!K.off && K.swN) { arm(K, true, 0); pad(K, 1); }
      C.next(); C.sheet(K.skirt, -1);
      legs(K, B, true); legs(K, B, false);
      C.next(); C.sheet(GOR, -1);
      if (K.off) { arm(K, true, 1); pad(K, 1); }
      torso(K);
      C.next(); C.sheet(K.skirt, 1);
      C.next(); C.sheet(K.mantle, 1);
      if (K.sin < 0) { C.next(); links(K.chA); endOf(K.chA, 1.3, FIST); }
      if (K.off) arm(K, true, 2);
      if (!K.swN && !K.off) { arm(K, true, 0); pad(K, 1); }
      up = K.el[1] > K.sh[1] + 2; if (K.swN && !K.sb && !up) arm(K, false, 1);
      face(K); C.next(); C.sheet(GOR, 1);
      if (K.swN) pad(K, 0);
      if (K.swN && !K.sb && up) arm(K, false, 1);
      if (K.swN && !K.sb) { sword(K, B); arm(K, false, 2); }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
