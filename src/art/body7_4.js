// SHOW ME MY RIVAL - YOU (k4), the Rival of the still water, with every mask off: the Ashen's own hood, cloak, bandages and broken sword,
// in wet black ink, and gold in every place where he was ever broken. See ART7.md, "Bodies".
// Proportions, cut of the cloth and key poses are read from ash7 (body7_ash.js), so the two can never drift apart; only the clips he plays alone are his.
// The gold is baked into maps over (U, V) of each cloth and into (angle, height) of the body: it follows whatever it is in. It never blinks.
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, sin = C.wave, RAD = M.PI / 180, NI = P7.night, TE = P7.teal, ST = P7.steel, AU = P7.gold, EM = P7.ember;
  var TIME = 0, GONE = 0, OVER = false;                                      // set at the start of draw: seconds, and how much of him has run back into the water

  // ---------------------------------------------------------------- what is baked once: a cloud for the running hem, and the maps of gold
  var NZ = new Uint8Array(4096);
  (function () {
    function h(x, y) { var k = M.imul(x + 31, 374761393) ^ M.imul(y + 17, 668265263); k = M.imul(k ^ (k >>> 13), 1274126177); return ((k ^ (k >>> 16)) >>> 0) % 1000 / 1000; }
    var x, y, a, b, u, v;
    for (y = 0; y < 64; y++) for (x = 0; x < 64; x++) { a = x >> 2; b = y >> 3; u = (x & 3) / 4; v = (y & 7) / 8; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); NZ[y * 64 + x] = 255 * ((h(a, b) * (1 - u) + h((a + 1) & 15, b) * u) * (1 - v) + (h(a, (b + 1) & 7) * (1 - u) + h((a + 1) & 15, (b + 1) & 7) * u) * v); }
  })();
  function cloud(U, V) { return NZ[((V * 64) & 63) * 64 + ((U * 64) & 63)] / 255; }        // long drops, not grain
  // seams: [half width at the start, at the end, U, V, U, V, ...], widths in game units; su, sv = how many units the cloth measures
  function bake(w, h, su, sv, L) {
    var o = new Uint8Array(w * h), i, k, x, y, s, ax, ay, bx, by, dx, dy, t, d, r, n, v, g;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      g = 0;
      for (i = 0; i < L.length; i++) {
        s = L[i]; n = (s.length - 4) / 2;
        for (k = 0; k < n; k++) {
          ax = s[2 + k * 2] * su; ay = s[3 + k * 2] * sv; bx = s[4 + k * 2] * su - ax; by = s[5 + k * 2] * sv - ay; dx = (x + 0.5) / w * su - ax; dy = (y + 0.5) / h * sv - ay;
          t = (dx * bx + dy * by) / (bx * bx + by * by); t = t < 0 ? 0 : t > 1 ? 1 : t; dx -= bx * t; dy -= by * t; d = M.sqrt(dx * dx + dy * dy); r = s[0] + (s[1] - s[0]) * (k + t) / n;
          v = d < r - 0.32 ? 4 : d < r ? 3 : d < r + 0.42 ? 1 : 0; if (v > g) g = v;
        }
      }
      o[y * w + x] = g;
    }
    return { w: w, h: h, d: o };
  }
  function vein(q, U, V) { var x = U * q.w | 0, y = V * q.h | 0; return q.d[(y < q.h ? y : q.h - 1) * q.w + (x < q.w ? x : q.w - 1)]; }
  // the lamp of this place is cold and takes the warmth out of everything: so the gold is painted a step hotter than it should look, and red where it meets the ink
  var HOT = [0, EM[1], AU[3], EM[4], AU[5]], WARM = [0, EM[1], AU[3], EM[4], EM[4]], COOL = [0, AU[0], AU[2], EM[4], EM[4]];         // the heart, the arm and the break in the blade; the cloak; the rest
  function molten(g) { return HOT[g]; }
  function warm(g) { return WARM[g]; }
  function cooled(g) { return COOL[g]; }
  var CLOAKG = bake(168, 84, 34, 21, [
    [0.68, 0.34, 0.15, 0, 0.17, 0.16, 0.105, 0.32, 0.13, 0.50, 0.085, 0.70, 0.10, 0.95], [0.32, 0.2, 0.105, 0.32, 0.045, 0.44, 0.035, 0.60], [0.3, 0.22, 0.13, 0.50, 0.165, 0.585],
    [0.62, 0.3, 0.48, 0, 0.55, 0.18, 0.515, 0.36, 0.61, 0.52, 0.58, 0.70, 0.66, 0.95], [0.34, 0.2, 0.55, 0.18, 0.64, 0.29, 0.70, 0.26], [0.3, 0.2, 0.61, 0.52, 0.53, 0.64, 0.54, 0.84],
    [0.5, 0.26, 0.88, 0, 0.82, 0.20, 0.86, 0.42, 0.79, 0.60, 0.81, 0.90]]);
  var CAPEG = bake(150, 30, 42, 7, [
    [0.78, 0.5, 0.02, 0.25, 0.09, 0.5, 0.15, 0.32, 0.20, 0.62, 0.21, 1], [0.32, 0.2, 0.15, 0.32, 0.17, 0], [0.6, 0.36, 0.47, 0, 0.50, 0.45, 0.57, 0.6, 0.58, 1],
    [0.45, 0.3, 0.70, 0, 0.67, 0.5, 0.72, 1], [0.6, 0.4, 0.98, 0.3, 0.9, 0.55, 0.84, 0.4, 0.77, 1]]);
  var SKIRTG = bake(110, 30, 28, 7.4, [[0.3, 0.2, 0.05, 0, 0.09, 0.4, 0.06, 0.9], [0.3, 0.2, 0.9, 0, 0.86, 0.5, 0.91, 0.95]]);
  var HOODG = bake(128, 60, 30, 14, [[0.4, 0.24, 0.31, 0.05, 0.325, 0.24, 0.285, 0.38, 0.31, 0.56, 0.29, 0.8], [0.22, 0.2, 0.325, 0.24, 0.39, 0.34, 0.41, 0.5], [0.3, 0.2, 0.66, 0.05, 0.69, 0.3, 0.64, 0.6]]);
  // limbs: along the bone (0..10 units), across it (5 units; side comes as -1..1)
  var FOREG = bake(40, 20, 10, 5, [[0.5, 0.34, 0.03, 0.70, 0.15, 0.44, 0.27, 0.58, 0.40, 0.36, 0.56, 0.52], [0.24, 0.2, 0.27, 0.58, 0.36, 0.86]]);
  var UPG = bake(40, 20, 10, 5, [[0.5, 0.45, 0.04, 0.35, 0.22, 0.60, 0.42, 0.42, 0.66, 0.6]]);
  var THIGHG = bake(40, 20, 10, 5, [[0.3, 0.22, 0.16, 0.2, 0.32, 0.46, 0.46, 0.34, 0.62, 0.6]]), SHING = bake(40, 20, 10, 5, [[0.22, 0.2, 0.18, 0.7, 0.3, 0.42, 0.42, 0.5]]);
  function vein1(q, a, side) { var x = a * q.w / 20 | 0, y = (side * 2 + 2.5) * q.h / 5 | 0; return a < 0.3 || y < 0 || x >= q.w || y >= q.h ? 0 : q.d[y * q.w + x]; }

  // ---------------------------------------------------------------- ink: black, and where the cloth turns to the light, wet
  function pick(r, t) { var n = r.length - 1; return r[t < 0 ? 0 : t > n ? n : t | 0]; }
  var INK = [NI[0], NI[0], TE[0], NI[1], ST[1]], HOODI = [NI[0], NI[0], TE[0], NI[1], NI[1], ST[1]], UNDER = [NI[0], TE[0], NI[1], NI[2], ST[1]];
  var TR = new Float32Array(1024); (function () { for (var i = 0; i < 1024; i++) TR[i] = 0.045 * M.sin(i / 512 * 23 + 1) + 0.05 * M.sin(i / 512 * 41); })();
  function tear(U) { return TR[U * 512 & 1023]; }              // the Ashen's torn hem, without the loose threads
  // holes near the hem that climb slowly and close again: the cloth is running off him
  function runs(U, V, from) { var k = (V - from) / (1 - from); return k > 0 && cloud(U * 1.5, V * 0.55 + TIME * 0.045) < k * k * 0.62 || GONE > 0 && cloud(U * 1.7 + 0.3, V * 0.8) < GONE * (0.55 + V * 0.75); }
  function cloakCol(U, V, T, inner) {
    var g, t;
    if (inner && OVER || V > 0.965 - tear(U) || runs(U, V, 0.62)) return 0;
    if (inner) return T > 0.45 ? NI[1] : NI[0];
    g = V < 0.88 ? vein(CLOAKG, U, V) : 0; if (g) return warm(g);
    g = sin(U * 38 + sin(V * 3 + U * 7) * 0.8); t = 1.35 + T * 2.2 + g * (0.3 + V * 0.85);
    if (g > 0.8 && T > 0.12 && V > 0.12 && V < 0.8) return g > 0.88 + 0.22 * M.abs(V - 0.42) && T > 0.3 ? ST[2] : NI[2];                              // wet: a thin light along the crest of a fold
    return pick(INK, t);
  }
  function capeCol(U, V, T, inner) {
    var g;
    if (inner && OVER || V > 0.97 - tear(U + 0.3) * 1.3 || GONE > 0 && runs(U, V, 0.9)) return 0;
    if (inner) return NI[0];
    g = vein(CAPEG, U, V); if (g) return molten(g);
    if (T > 0.62 && V > 0.1 && (g = sin(U * 34 + 2)) > 0.5) return T > 0.78 ? ST[2] : NI[2]; return pick(INK, 1.5 + T * 2.6 + sin(U * 34 + 2) * V * 0.8);
  }
  function skirtCol(U, V, T, inner) {
    var g;
    if (V > 0.97 - tear(U + 0.6) * 1.2 || GONE > 0 && runs(U, V, 0.9)) return 0; if (inner) return NI[0];
    g = vein(SKIRTG, U, V); if (g) return cooled(g);
    return pick(UNDER, 1.1 + T * 2.2 + sin(U * 44) * (0.3 + V * 0.6));
  }
  function stripCol(U, V, T, inner) { return V > 0.9 ? AU[2] : inner ? NI[1] : T > 0.2 ? ST[1] : NI[2]; }
  function trailCol(U, V, T) { return GONE > 0.8 || V > 0.7 && cloud(U * 0.3 + 0.1, V * 0.9 - TIME * 0.12) < V - 0.55 ? 0 : T > 0.55 ? NI[1] : NI[0]; }
  function trailW(v) { return 5.4 * (1 - v * v) * (0.55 + 0.45 * M.min(1, v * 4)) + 0.5; }

  // ---------------------------------------------------------------- the hood: the Ashen's, stitch for stitch
  var HC = 17, HN = 7, HD = C.grid(HC, HN, { sub: 2, col: function (U, V, T, inner) {
    var c = M.abs(U - 0.5) * 2, g, t;
    if (GONE > 0.5 && cloud(U * 2, V) < GONE - 0.5) return 0;
    if (inner) return NI[0];
    g = vein(HOODG, U, V); if (g && V > 0.05) return cooled(g);
    if (V < 0.085) return T > 0.1 ? ST[2] : T > -0.3 ? ST[1] : NI[2];
    if (V < 0.12) return NI[0];
    t = 1.2 + T * 3.1 + sin(c * 11 + V * 5) * (0.2 + 0.5 * V) * M.min(1, c * 3) - (c > 0.7 ? (c - 0.7) * 1.6 : 0);
    return pick(HOODI, t);
  } });
  var HOODR = [[3.9, 0.0, 4.6, 3.3, 0.2], [2.5, 0.3, 5.2, 4.2, 0.8], [0.2, 0.6, 5.7, 4.7, 1.8], [-2.4, 0.9, 5.2, 4.4, 3.0], [-4.9, 1.5, 3.6, 3.2, 3.6], [-7.2, 1.9, 1.7, 1.6, 2.0], [-9.4, 0.7, 0.4, 0.4, 0.2]];
  function hood(K) {
    var i, j, q, a = K.r * RAD, ca = M.cos(a), sa = M.sin(a), yw = C.near(0, 34 + K.look) * RAD, cy = M.cos(yw), sy = M.sin(yw), ph, f, u, s, X, o, top, w, sway = M.max(-1, M.min(1, K.vx / 200));
    for (i = 0; i < HN; i++) {
      q = HOODR[i];
      for (j = 0; j < HC; j++) {
        ph = (j / (HC - 1) * 2 - 1) * M.PI; top = M.cos(ph);
        f = q[0] + (i < 2 ? (top > 0 ? top * 1.7 : top * 2.0) : 0); u = q[1] + q[2] * (top > 0 ? top * (1 + 0.05 * top) : top) - (top < 0 ? q[4] * top * top : 0); s = q[3] * M.sin(ph) * (1 - 0.12 * top);
        if (i > 3) { w = i - 3; f -= M.abs(sway) * w * 0.7; u += (sway * 0.9 + 0.12 * M.sin(K.t * 2.3 + i)) * w; }
        X = f * cy + s * sy; o = i * HC + j;
        HD.x[o] = K.head[0] + X * ca - u * sa; HD.y[o] = K.head[1] + X * sa + u * ca; HD.z[o] = f * sy - s * cy;
      }
    }
    K.fy = yw / RAD;
  }
  // nobody: a dark in the shape of a head, the cracks a face would have, and two points that do not move
  var RX = 3.4, RY = 4.6, FACE = [[AU[2], 10, 0.92, 2, 0.62, 8, 0.36], [AU[3], 2, -0.16, -4, -0.42, 5, -0.62, 0, -0.95], [AU[2], -4, -0.42, -34, -0.34, -58, -0.55], [AU[2], 5, -0.62, 36, -0.5]], EYE = [-21, 21];
  function skull(v) { return M.sqrt(M.max(0, 1 - v * v)) * (v < 0 ? 1 + v * 0.22 : 1); }
  function faceSh() { return NI[0]; }
  function face(K, x, y) {
    var a = K.r * RAD, c = M.cos(a), s = M.sin(a), yaw = 90 - K.fy, i, k, p, w, X, Y, Z, px, py, pz;
    C.egg(x, y, K.r, yaw, RX, RY, skull, faceSh);
    for (i = 0; i < FACE.length; i++) for (p = FACE[i], k = 1; k < p.length; k += 2) {
      w = (p[k] + yaw) * RAD; Z = M.cos(w); X = M.sin(w) * RX * skull(p[k + 1]); Y = p[k + 1] * RY;
      if (k > 1 && Z > 0 && pz > 0) C.line(x + px * c - py * s, y + px * s + py * c, x + X * c - Y * s, y + X * s + Y * c, p[0]);
      px = X; py = Y; pz = Z;
    }
    for (i = 0; i < 2; i++) { w = (EYE[i] + yaw) * RAD; if (M.cos(w) < 0.12) continue; X = M.sin(w) * RX; Y = 0.10 * RY; px = x + X * c - Y * s; py = y + X * s + Y * c; C.px(px, py, AU[5]); C.px(px - 0.5, py, i ? AU[4] : AU[5]); }
  }
  function head(K) {
    var a = K.r * RAD;
    C.next(); C.sheet(HD, -1); face(K, K.head[0] + 1.1 * M.cos(K.fy * RAD) * M.cos(a), K.head[1] - 0.4); C.next(); C.sheet(HD, 1);
  }

  // ---------------------------------------------------------------- the body
  // materials with gold in them: the ramp ends in gold, and a seam is a crooked line along the limb
  var BAND = [NI[0], NI[1], NI[2], ST[1], ST[2]];
  function golden(r, hot) { return r.concat(hot ? HOT.slice(1) : COOL.slice(1)); }                  // tones 5..8 are gold
  function crook(x, n, a) { x = x / n; x -= M.floor(x); return a * (x < 0.5 ? x * 4 - 1 : 3 - x * 4); }
  function wrap(t, a, side) { var k = (a + side * 0.9) % 4.4; if (k < 0.9 && k >= 0) t -= 1.6; return t > 4.9 ? 4.9 : t; }
  function goldArm(t, a, side) { var g = vein1(FOREG, a, side); return g ? 4 + g : wrap(t, a, side); }
  function goldSleeve(t, a, side) { var g = vein1(UPG, a, side); return g ? 4 + g : t > 4.9 ? 4.9 : t; }
  function goldLeg(t, a, side) { var g = vein1(THIGHG, a, side); return g ? 4 + g : wrap(t, a, side); }
  function goldShin(t, a, side) { var g = vein1(SHING, a, side); return g ? 4 + g : wrap(t, a, side); }
  function dullWrap(t, along, side) { t = wrap(t, along, side); return t; }
  var linen = mat(golden(BAND, true), 0.9, 3.4, goldArm), linenF = mat([NI[0], NI[1], NI[1], NI[2], ST[1]], 0.6, 3, dullWrap);
  var sleeve = mat(golden([NI[0], NI[0], NI[1], NI[2], ST[1]], true), 0.4, 3, goldSleeve), sleeveF = mat([NI[0], NI[0], NI[1]], 0.3, 2);
  var hose = mat(golden([NI[0], NI[0], NI[1], NI[2], ST[1]], false), 0.5, 2.8, goldLeg), hoseF = mat([NI[0], NI[0], NI[1]], 0.2, 2);
  var shin = mat(golden([NI[0], NI[0], NI[1], NI[2], ST[1]], false), 0.6, 3, goldShin), shinF = mat([NI[0], NI[0], NI[1], NI[2]], 0.6, 2.6, dullWrap);
  var MAIL = function (t, along, side, X, Y) { return (Y & 1) === 0 && (X + (Y & 2)) % 4 === 0 ? t + 1 : t; };
  var mail = mat([NI[0], NI[1], ST[0], ST[1], ST[2], ST[3]], 0.4, 2.6, MAIL), hide = mat(UNDER, 0.3, 2.6), belt = mat([NI[0], NI[1], NI[2]], 0.4, 2.2);
  var palm = mat([NI[0], NI[1], NI[2], ST[1]], 0.7, 2.8), palmF = mat([NI[0], NI[1], NI[1], NI[2]], 0.5, 2.6), steelM = mat([ST[0], ST[1], ST[2], ST[3]], 0.6, 2.6);
  var G1 = mat([EM[1]], 0, 0), G2 = mat([AU[3]], 0, 0), G3 = mat([EM[4]], 0, 0), G4 = mat([AU[5]], 0, 0);

  function limb(K, B, far, what) {
    var s = far ? K.shF : K.sh, e = far ? K.elF : K.el, h = far ? K.handF : K.hand, w = B.armw, m = far ? palmF : palm, dx = h[0] - e[0], dy = h[1] - e[1], L = M.sqrt(dx * dx + dy * dy) || 1, a, c, n, k; dx /= L; dy /= L;
    if (what !== 2) { C.next(); C.cap(s[0], s[1], w[0], e[0], e[1], w[1], far ? sleeveF : sleeve); }
    if (what === 1) return;
    C.next(); C.cap(e[0], e[1], w[1], h[0] - dx * 1.6, h[1] - dy * 1.6, w[2], far ? linenF : linen);
    if (far && K.fg > 0.5) { C.next(); C.hand(h[0], h[1], M.atan2(dy, dx) / RAD, linenF, true, 0); return; }
    C.next(); C.cap(h[0] - dx * 0.7, h[1] - dy * 0.7, 1.45, h[0] + dx * 0.4, h[1] + dy * 0.4, 1.4, m);
    a = K.s * RAD; c = M.cos(a); n = M.sin(a);
    for (k = -1; k < 2; k++) C.px(h[0] + dx * 1.1 + c * k, h[1] + dy * 1.1 + n * k, far ? NI[2] : ST[2]);
  }
  // a point on the trunk: th degrees round it (0 in front, 90 the near side), d 0 at the neck, 1 at the hip
  var Q = [0, 0, 0];
  function on(K, th, d, r) {
    var c = M.cos(th * RAD), s = M.sin(th * RAD), a = d < 0.5 ? K.neck : K.mid, b = d < 0.5 ? K.mid : K.hip, u = d < 0.5 ? d * 2 : d * 2 - 1, f = r * (c * K.cos - s * K.sin);
    Q[0] = a[0] + (b[0] - a[0]) * u + K.F[0] * f; Q[1] = a[1] + (b[1] - a[1]) * u + K.F[1] * f; Q[2] = r * (c * K.sin + s * K.cos);
  }
  // [half width at the start, at the end, angle, height, ...]
  var CHEST = [[0.95, 0.5, 74, 0.24, 52, 0.42, 34, 0.58, 44, 0.74, 28, 0.96], [0.8, 0.35, 34, 0.58, 6, 0.46, -24, 0.34], [0.6, 0.3, 34, 0.58, 62, 0.68, 80, 0.84], [0.6, 0.3, 190, 0.1, 172, 0.4, 196, 0.62, 180, 0.95]], HEART = [34, 0.58];
  function chest(K) {
    var p, i, k, n, x, y, z, r, l;
    C.next();
    for (l = 0; l < 3; l++) for (i = 0; i < 4; i++) for (p = CHEST[i], n = p.length, k = 2; k < n; k += 2) {
      on(K, p[k], p[k + 1], 4.0); r = p[0] + (p[1] - p[0]) * (k - 2) / (n - 4) + (l === 0 ? 0.45 : l === 2 ? -0.42 : 0);
      if (k > 2 && Q[2] > 0.3 && z > 0.3 && r > 0.2) C.cap(x, y, r, Q[0], Q[1], r, l === 0 ? G1 : l === 1 ? G2 : G3);
      x = Q[0]; y = Q[1]; z = Q[2];
    }
    on(K, HEART[0], HEART[1], 4.0); if (Q[2] > 0.6) { C.cap(Q[0], Q[1], 1.5, Q[0], Q[1], 1.5, G3); C.cap(Q[0], Q[1], 0.9, Q[0], Q[1], 0.9, G4); }
  }
  function torso(K) {
    var h = K.hip, m = K.mid, n = K.neck, U = K.U, F = K.F, w = 0.84 + 0.16 * M.abs(K.cos);
    C.next(); C.cap(m[0], m[1], 4.1 * w, h[0], h[1] + 0.4, 4.2 * w, hide); C.cap(n[0] - U[0] * 4.2, n[1] - U[1] * 4.2, 4.1 * w, m[0], m[1], 4.1 * w, hide);
    chest(K);
    C.next(); C.cap(h[0] - F[0] * 3.6, h[1] + 1.8 - F[1] * 3.6, 1.1, h[0] + F[0] * 3.6, h[1] + 1.8 + F[1] * 3.6, 1.1, belt); if (K.cos > 0) C.cap(h[0] + 1.6, h[1] + 1.8, 0.9, h[0] + 1.6, h[1] + 1.8, 0.9, steelM);
  }
  function gorget(K) {
    var n = K.neck, U = K.U, F = K.F, k = K.sin;
    C.next(); C.cap(n[0] - U[0] * 2.6 + F[0] * 1.3 * k, n[1] - U[1] * 2.6 + F[1] * 1.3 * k, 3.2, n[0] + F[0] * k, n[1] + F[1] * k, 3.2, mail);
  }

  // ---------------------------------------------------------------- the sword: the same notches in the same places; where yours wears an iron sleeve, his is mended with gold
  var BL = [1.6, -1.35, 0, 0, 0, 0, 0, 0, 0, 0, 1.6, 1.35], LEN = 1;
  function bladeCol(x, y) {
    var u = x / LEN, w = 1.35 - 0.35 * u, n, z;
    if (y > w - 0.9) { n = u * 29; if ((n > 12.2 && n < 13.2) || (n > 22 && n < 22.8) || (n > 6.4 && n < 7)) return 0; }
    z = M.abs(u - 0.49 - y * 0.045); if (z < 0.022) return AU[5]; if (z < 0.05) return EM[4];                                     // the break
    if (y > w - 0.72) return y > w - 0.45 || u < 0.9 ? ST[5] : ST[4];                                                                  // the edge is wide and white: his guard must read in front of six other blades
    z = M.abs(u - 0.49); if (z < 0.33 && M.abs(y + 0.15 - crook(x + 1, 11, 0.4)) < 0.26) return z < 0.18 ? AU[4] : AU[2];            // what ran out of it, thinner and thinner
    return y > 0 ? ST[2] : NI[1];
  }
  function sword(K, B) {
    var L = K.L, c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0], y = K.grip[1], fl = c < -0.2 ? -1 : 1, q = 3.1;
    if (L < 2) return; if (y < 3 && M.abs(s) < 0.2) q = 1.2;
    LEN = L; BL[2] = L - 3; BL[3] = -1.0; BL[4] = L; BL[5] = 0.3; BL[6] = L - 1.4; BL[7] = 1.0; BL[8] = L - 6; BL[9] = 1.1;
    if (s < -0.9 && L < B.blade * 0.86) { LEN = B.blade; BL[2] = BL[4] = BL[6] = BL[8] = L; BL[3] = -1.2; BL[5] = 0; BL[7] = 0.6; BL[9] = 1.2; }
    C.next(); C.poly(BL, bladeCol, x, y, K.s, 1, fl);
    C.next(); C.line(x - c * 5.4, y - s * 5.4, x + c * 1.6, y + s * 1.6, NI[2], 2);
    C.next(); C.cap(x + c * 1.8 + s * q, y + s * 1.8 - c * q, 0.75, x + c * 1.8 - s * q, y + s * 1.8 + c * q, 0.75, steelM);
    C.cap(x - c * 5.8, y - s * 5.8, 1.15, x - c * 5.8, y - s * 5.8, 1.15, steelM);
  }
  function twoHands(K, B) {                                                 // as the Ashen holds it: the far hand on the hilt, exactly
    var w = K.u[0], c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x, y, ax = K.shF[0], ay = K.shF[1], dx, dy, d, L1 = B.arm[0], L2 = B.arm[1], p, h, sd;
    if (w < 0.02) return; x = K.handF[0] + (K.grip[0] - c * 3.7 - K.handF[0]) * w; y = K.handF[1] + (K.grip[1] - s * 3.7 - K.handF[1]) * w;
    dx = x - ax; dy = y - ay; d = M.sqrt(dx * dx + dy * dy) || 0.01; if (d > L1 + L2) { p = L1; h = 0; } else { p = (d * d + L1 * L1 - L2 * L2) / (2 * d); h = M.sqrt(M.max(0, L1 * L1 - p * p)); }
    K.handF[0] = x; K.handF[1] = y; sd = K.u[1] ? 1 : -1; K.elF[0] = ax + dx / d * p - sd * dy / d * h; K.elF[1] = ay + dy / d * p + sd * dx / d * h;
  }

  // what falls off the hem: drops of him, each on its own slow clock, left behind when he moves
  var drop = mat([NI[0], NI[0], NI[1]], 0.6, 2);
  function drops(K) {
    var q = K.cloak, i, j, o, p, x, y, r;
    for (i = 0; i < 5; i++) {
      p = K.t * (0.32 + 0.05 * (i % 3)) + i * 0.377; p -= M.floor(p); j = (i * 4 + 2) % q.C; o = (q.N - 2) * q.C + j;
      y = q.y[o] - 1; if (y > K.hip[1] + 1) continue; y -= 13 * p * p; if (y < 0.5) continue;                 // only from cloth that hangs x = q.x[o] - M.max(-9, M.min(9, K.vx * 0.05)) * p; r = 0.75 * (1 - p * 0.55);
      C.cap(x, y, r, x - K.vx * 0.006, y + 1 + p * 2.6, r * 0.35, drop);
    }
  }

  // ---------------------------------------------------------------- what he does alone. Nothing is hurried and nothing is wasted
  var OWN = {
    victory: [                                                              // he does not bow over you. He lets the point down, and looks
      { h: [0, 10.4], n: [1.2, 18.9], f: [5, 0], g: [-4, 0], a: [8, 11.4], s: -40, u: [1], r: -5 },
      { h: [0, 10.6], n: [0.6, 19.4], f: [4.4, 0], g: [-4, 0], a: [8.6, 13.6], s: -66, u: [1], r: -3 },
      { h: [0, 10.7], n: [0.1, 19.7], b: 0.3, f: [4.4, 0], g: [-4, 0], a: [9.6, 15.6], s: -90, w: [10.2, 12.2], l: 11.6, o: [10, 14.8], of: 1, r: 0 },
      { h: [0, 10.7], n: [0, 19.8], b: 0.4, f: [4.4, 0], g: [-4, 0], a: [9.6, 15.6], s: -90, w: [10.2, 12.2], l: 11.6, o: [10, 14.8], of: 1, r: 2 },
      { h: [0, 10.7], n: [0.2, 19.7], b: 0.2, f: [4.4, 0], g: [-4, 0], a: [9.6, 15.6], s: -90, w: [10.2, 12.2], l: 11.6, o: [10, 14.8], of: 1, r: -8 },
      { h: [0, 10.7], n: [0.3, 19.6], b: 0.1, f: [4.4, 0], g: [-4, 0], a: [9.6, 15.6], s: -90, w: [10.2, 12.2], l: 11.6, o: [10, 14.8], of: 1, r: -12 }],
    taunt: [                                                                // the blade upright before nobody's face
      { h: [0, 10.5], n: [1, 19], f: [5, 0], g: [-4.4, 0], a: [8, 13], s: 30, o: [6, 12], r: -4 },
      { h: [0, 10.6], n: [0.4, 19.4], b: 0.2, f: [4.6, 0], g: [-4.2, 0], a: [8.4, 17], s: 88, o: [4, 14], of: 1, r: -1 },
      { h: [0, 10.6], n: [0.3, 19.5], b: 0.2, f: [4.6, 0], g: [-4.2, 0], a: [8.4, 17.2], s: 90, o: [4, 14.2], of: 1, r: 0 },
      { h: [-0.2, 10.5], n: [1, 19], b: -0.3, f: [5.2, 0], g: [-4.8, 0], a: [8, 12], s: -30, u: [0.7], r: -5 }],
    bow: [                                                                  // a hand on the heart, the blade turned away
      { h: [0, 10.6], n: [1, 19.2], f: [4, 0], g: [-3.4, 0], a: [4, 11], s: -70, o: [6, 13], of: 1, r: -4 },
      { h: [-1.6, 10.6], n: [2.4, 18.4], b: -0.2, f: [4, 0], g: [-3.4, 0], a: [-4.6, 10], s: 208, o: [5.6, 14.4], of: 1, r: -14 },
      { h: [-3, 10.4], n: [4.2, 16.6], b: -0.8, f: [4, 0], g: [-3.4, 0], a: [-5.6, 10], s: 202, o: [6.6, 12.8], of: 1, r: -34 },
      { h: [-0.8, 10.6], n: [1.6, 19], f: [4, 0], g: [-3.4, 0], a: [-2, 10.4], s: 224, o: [5.4, 14], of: 1, r: -4 }],
    death: [                                                                // the blade holds him up a while; then he is water
      { h: [0, 9.2], n: [-2.4, 17.6], b: 1.6, f: [5, 0], g: [-5.4, 0], a: [6, 17], s: 20, o: [4, 15], of: 1, r: 16 },
      { h: [-1, 8], n: [-1.4, 16.6], b: 0.8, f: [5, 0], g: [-7, 0], a: [8, 14], s: -50, o: [5, 13], of: 1, r: 6 },
      { h: [-3, 6.2], n: [0, 14.8], b: -0.6, f: [5, 0], g: [-9.4, 0], a: [10.4, 12.4], s: -86, w: [11, 9.2], l: 8.8, o: [10, 11.6], of: 1, y: -10, t: 10, r: -8, u: [0, 0, 0, 0.1] },
      { h: [-3.6, 5.8], n: [0, 14], b: -1.2, f: [5, 0], g: [-9.6, 0], a: [10.6, 12], s: -90, w: [11.4, 8.8], l: 8.4, o: [10.4, 11.2], of: 1, y: -16, t: 16, r: -20, u: [0, 0, 0, 0.22] },
      { h: [-3.7, 5.7], n: [0.2, 13.4], b: -1.5, f: [5, 0], g: [-9.6, 0], a: [10.6, 11.8], s: -90, w: [11.4, 8.6], l: 8.2, o: [10.4, 11], of: 1, y: -16, t: 16, r: -30, u: [0, 0, 0, 0.36] },
      { h: [-3.8, 5.4], n: [0.8, 12.2], b: -1.8, f: [5, 0], g: [-9.6, 0], a: [10.6, 10.8], s: -90, w: [11.4, 8.2], l: 7.8, o: [10.2, 9.6], of: 1, y: -16, t: 16, r: -42, u: [0, 0, 0, 0.5] },
      { h: [-3.6, 4.4], n: [2.6, 8.6], b: -2, f: [4.4, 0], g: [-9.6, 0], a: [10.4, 5], s: -90, w: [11.4, 7], l: 6.6, o: [9.4, 3.4], of: 1, r: -56, u: [0, 0, 0, 0.7] },
      { h: [-3, 3], n: [5, 3.6], b: -1.2, f: [3, 0], g: [-9, 0], a: [11, 0.8], s: -90, w: [11.4, 5.4], l: 5, o: [10.2, 0.6], of: 1, r: -78, u: [0, 0, 0, 1] }]
  };
  OWN.taunt2 = OWN.taunt;

  function draw(C, K) {
    var B = this, near = K.swN && !K.sb, bk = K.u[2] > 0.5, fr = K.off || K.u[0] > 0.5;
    TIME = K.t; GONE = K.u[3]; twoHands(K, B); hood(K);
    if (GONE < 0.6) drops(K);
    C.sheet(K.trailA, 0); C.sheet(K.trailB, 0);
    C.next(); C.sheet(K.cloak, -1); C.next(); C.sheet(K.cape, -1);
    if (!near) { limb(K, B, false, 0); sword(K, B); }
    if (!fr) limb(K, B, true, 0);
    C.next(); C.sheet(K.skirt, -1);
    C.leg(K, B, true); C.leg(K, B, false); torso(K);
    C.next(); C.sheet(K.skirt, 1);
    if (near) limb(K, B, false, 1);
    if (fr) limb(K, B, true, bk ? 0 : 1);
    if (K.cos < 0) gorget(K);
    C.next(); OVER = true; C.sheet(K.cloak, 2, -12); OVER = false; C.next(); C.sheet(K.cloak, 1);
    C.next(); OVER = true; C.sheet(K.cape, 2, -12); OVER = false; C.next(); C.sheet(K.cape, 1);
    if (K.cos >= 0) gorget(K);
    if (near && bk) { sword(K, B); C.next(); C.sheet(K.strip, 0); limb(K, B, false, 2); }
    head(K); if (bk) near = false;
    if (near) sword(K, B);
    if (fr && !bk) limb(K, B, true, 2);
    if (near) { C.next(); C.sheet(K.strip, 0); limb(K, B, false, 2); }
  }

  // the end of him: the ink runs out from between the seams, and what mended him stands there a moment longer than he does
  var KEEP = new Uint8Array(256);
  AU.forEach(function (c, i) { if (i > 1) KEEP[c] = 1; }); EM.forEach(function (c, i) { if (i > 2) KEEP[c] = 1; });
  function after(C, K) {
    var g = K.u[3], X, Y, x0, x1, y0, c, k; if (g < 0.02) return;
    x0 = C.X0 - 60; x1 = C.X0 + 60; y0 = C.Y0 - 84; g = g * 1.05 - 0.05;
    for (Y = y0; Y < C.Y0 + 4; Y++) for (X = x0; X < x1; X++) { c = C.at(X, Y); if (!c) continue; k = NZ[((Y * 2) & 63) * 64 + ((X * 2) & 63)] / 255 * 0.8 + (C.Y0 - Y) / 84 * 0.2; if (k < (KEEP[c] ? (g - 0.58) * 2.5 : g)) C.glow(X, Y, 0, true); }
  }

  // ---------------------------------------------------------------- built on the Ashen, as soon as there is one
  function trail(id, ph, back, down, z, len) {
    return { id: id, chain: true, N: 9, len: len, w: 3, wid: trailW, ph: ph, dir: [-0.12], air: 4.2, weight: 230, damp: 3, mem: 0.006, solid: false, col: trailCol,
      at: function (K, o) { o[0] = K.neck[0] - K.F[0] * back - K.U[0] * down; o[1] = K.neck[1] - K.F[1] * back - K.U[1] * down; o[2] = z; } };
  }
  function make(A) {
    var d = {}, k, cols = { cloak: cloakCol, cape: capeCol, skirt: skirtCol, strip: stripCol };
    ['scale', 'face', 'shoulder', 'hipw', 'drop', 'arm', 'leg', 'ankle', 'blade', 'head', 'armw', 'legw', 'solid', 'cuff', 'tweak', 'hub', 'foot'].forEach(function (n) { if (A[n] !== undefined) d[n] = A[n]; });
    d.from = 'player'; d.poses = 'player'; d.over = {};
    for (k in A.over) d.over[k] = A.over[k]; for (k in OWN) d.over[k] = OWN[k];
    d.mat = { arm: sleeve, armF: sleeveF, glove: linen, gloveF: linenF, leg: hose, legF: hoseF, boot: shin, bootF: shinF };
    d.smearCol = [AU[5], AU[4], AU[3], AU[2]];
    d.cloth = A.cloth.map(function (q) { var o = {}, n; for (n in q) o[n] = q[n]; if (cols[q.id]) o.col = cols[q.id]; return o; });
    d.cloth.push(trail('trailA', 0, 3, 8, -1, 16), trail('trailB', 2.1, 2.6, 10, 2, 13));
    d.draw = draw; d.after = after;
    // what is wrong with him: he does what you do while you think, a third of a second before you do it. In a stance too, but there the blade stays where it is
    d.manner = { level: 0, breath: 0, echo: 0.34 };
    d.live = function (P, s, a) { var b = P[14]; if (s.echo < 0) return; G.habit(P, s.echo, a.clip === 'idle' ? 1 : 0.6); if (a.clip !== 'idle') P[14] = b; }; G.body('k4', d);
  }
  var body0;
  if (G.BODY.ash7) make(G.BODY.ash7);
  else { body0 = G.body; G.body = function (id, def) { var r = body0(id, def); if (id === 'ash7') { G.body = body0; make(r); } return r; }; }        // the files may come in any order
})(globalThis.RIVAL = globalThis.RIVAL || {});
