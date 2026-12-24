// SHOW ME MY RIVAL - THE DRAUGHT (ROOMS.md): a gallery at the top of the world with its great window torn out. The last sun lies
// in a notch between two peaks, and there is a wind.
//
// One smoothed wind moves everything: two war banners, six candles, grass, snow, leaves, both cloaks. How to read it at a glance:
//   whose   while nobody holds it, your banners (brown) hang on the left and its (red) on the right. Who takes it takes all four poles.
//           The sun, the clouds and all that flies take its colour: gold is yours, blood is its. It blows from him at the other
//   how much   six candles: one goes out for each breath held, yours from the left, its from the right
// Options: wind -1..1, side, pot 0..6, gust, blow, out, flash, turn (the wall goes), torn, fly, scrap (the ends), sweep (a banner goes by).
(function (R) {
  'use strict';
  var K = R.Art.kit6c, M = Math, Q = R.Pal.R7, OUT = K.OUT, cl = K.cl, sm = K.sm, nz = K.nz, fb = K.fb, num = K.num, half = K.half, rnd = K.rnd, B = K.buf, PI = M.PI;
  var D = {}, SX = 118, SY = -82, SP = 0.1;                    // the sun: world x, y, parallax
  var POLE = [32, -44, 147, 236], CAND = [65, 75, 85, 95, 105, 115], CH = [9, 6, 10, 7, 11, 8], TW = 1.75, EYE = 88;

  // ---------------------------------------------------------------- the wind. w = light things, wb = cloth, ph = distance blown, fl = flutter
  var Wd = { t: -1, w: 0, wb: 0, vb: 0, ph: 0, fl: 0, own: 0, lit: [1, 1, 1, 1, 1, 1] };
  function potOf(o) { return M.max(0, M.min(6, o.out !== undefined ? num(o.out) : o.pot === undefined ? num(o.count) * 2 : num(o.pot))); }
  function windStep(t, o) {
    // It blows from whoever holds it (o.side: where the Rival stands). o.blow: a blow sends it that way instead.
    var gust = cl(num(o.gust)), wind = M.max(-1, M.min(1, num(o.wind))), pot = potOf(o);
    var dir = (num(o.blow) || wind * (o.side || 1)) < 0 ? -1 : 1, to = dir * (M.abs(wind) * (0.16 + pot * 0.11) * (1 - gust) + gust), dt = t - Wd.t, i, n, h, want;
    var snap = Wd.t < 0 || dt < 0 || dt > 0.5;
    if (dt !== 0) {
      Wd.t = t;
      if (snap) { Wd.w = Wd.wb = to; Wd.vb = 0; Wd.own = wind; dt = 0; if (!Wd.ph) Wd.ph = 40; }
      n = M.max(1, M.ceil(dt / 0.02)); h = dt / n;
      for (i = 0; i < n; i++) { Wd.w += (to - Wd.w) * M.min(1, h * 9); Wd.vb += ((to - Wd.wb) * 46 - Wd.vb * 8) * h; Wd.wb += Wd.vb * h; }
      Wd.own += (wind - Wd.own) * M.min(1, dt * 5);
      Wd.ph += dt * (Wd.w * 120 + (gust > 0.05 ? dir * gust * 160 : 0)); Wd.fl += dt * (0.7 + M.abs(Wd.w) * 2.6);
      for (i = 0; i < 6; i++) { want = (wind < 0 ? 5 - i : i) < M.floor(pot + 0.01) ? 0 : 1; Wd.lit[i] = snap ? want : cl(Wd.lit[i] + (want > Wd.lit[i] ? 1 : -1) * dt * 5); }
    }
  }

  // ================================================================ paint
  function lutsOf() {
    D.L = {
      sky: K.lut([Q.night[1], Q.night[2], Q.violet[1], Q.violet[2], Q.cloth[2], Q.ember[2], Q.ember[3], Q.ember[4]], 64),
      snow: K.lut([Q.night[0], Q.night[1], Q.night[2], Q.violet[1], Q.night[3], Q.night[4], Q.night[5], Q.bone[3]], 40),
      stone: K.lut([Q.stone[0], Q.stone[1], Q.stone[2], Q.stone[3], Q.bone[1], Q.stone[4], Q.bone[2]], 40),
      wax: K.lut([Q.wood[1], Q.wood[2], Q.wood[4], Q.wood[5], Q.bone[4]], 20), iron: K.lut([Q.stone[0], Q.steel[0], Q.steel[1], Q.steel[2], Q.steel[3]], 24)
    };
  }
  function skyP() {
    D.sky = K.paint(-24, -206, 204, 6, 1, function (x, y, o) {
      var d = M.sqrt(M.pow((x - SX) * 0.62, 2) + M.pow(y - SY, 2)), v = 0.03 + 0.17 * sm(-190, -70, y) + 0.5 * M.exp(-d / 26) + 0.3 * M.exp(-d / 70), n = fb(x * 0.012 + 3, y * 0.055 + (x - 90) * 0.004, 4), s;
      v += (n - 0.5) * 0.3 * (0.4 + v); K.ink(o, D.L.sky, v, x, y); s = rnd(x * 2 | 0, y * 2 | 0, 9); if (y < -120 && s < 0.004 && n < 0.56) { s = 60 + s * 26000; o[0] += s; o[1] += s; o[2] += s * 1.1; }
    });
    // the light of whoever holds the wind, laid over it: gold, blood
    D.dye = [Q.gold[3], Q.cloth[3]].map(function (c) { c = R.Pal.rgb[c]; return K.paint(-24, -206, 204, 6, 0.5, function (x, y, o) { var d = M.sqrt(M.pow((x - SX) * 0.5, 2) + M.pow(y - SY, 2)); o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; o[3] = 0.5 * M.exp(-d / 54) + 0.16 * sm(-206, -90, y); }); });
    D.sun = [Q.gold[5], Q.ember[4], Q.ember[3]].map(function (c, i) { return K.glow(c, 24, i ? 1.3 : 0.5); });
  }
  // a strip of torn cloud that repeats every 360 units, lit from below by the sun
  function cloud(h, seed, thr, ramp) {
    var L = K.lut(ramp, 32), W = 360; function den(x, y) { var v = (y / h - 0.45) * 2; return fb(x / W * 6, y * 0.05 + seed, 4, 6) + 0.16 * fb(x / W * 30, y * 0.16 + seed, 2, 30) - M.abs(v) * 0.26 - 0.9 * sm(0.55, 1, M.abs((y + 0.5) / h * 2 - 1)); }
    return K.paint(0, 0, W, h, 1, function (x, y, o) { var d = den(x, y), l; o[3] = sm(thr, thr + 0.1, d) * 0.94; if (o[3] <= 0) return; l = d - den(x, y + 3); K.ink(o, L, 0.24 + l * 5.5 + (1 - sm(thr, thr + 0.16, d)) * 0.34, x, y); });
  }
  function clouds() { D.mist = K.paint(0, 0, 4, 60, 2, function (x, y, o) { var c = R.Pal.rgb[Q.violet[0]]; o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; o[3] = sm(0, 44, y); }); D.c1 = cloud(44, 3, 0.46, [Q.violet[0], Q.violet[1], Q.violet[2], Q.cloth[3], Q.ember[3], Q.ember[4]]); D.c2 = cloud(56, 19, 0.44, [Q.night[0], Q.night[1], Q.night[2], Q.violet[2], Q.cloth[3], Q.cloth[4]]); }
  // Peaks: each is a cone that leans on its neighbours; where two meet a spur runs down. pk = [x, top, slope, ...]
  function range(x0, x1, pk, base, seed, L, snowLine, haze, hazeC, lx, key) {
    var r = K.rel(x0, -124, x1, base);
    function H(x, y) { var z = -400, i, dx, q, w; for (i = 0; i < pk.length; i += 3) { dx = x - pk[i] + (nz(y * 0.09 + i, seed) - 0.5) * 9; q = y - pk[i + 1]; w = M.abs(dx) * pk[i + 2] * (0.8 + 0.4 * nz(dx * 0.11 + i * 7, seed + 3)); w = (q - w) * 0.62; if (w > z) z = w; } return z; }
    K.form(r, x0, -124, x1, base, 1, function (x, y) { var z = H(x, y); if (z < (nz(x * 0.9, seed) - 0.5) * 2.4) return OUT; return z + 10 * (1 - M.abs(2 * nz(x * 0.1 + y * 0.05, y * 0.06 - x * 0.03 + seed) - 1)) + 6 * (1 - M.abs(2 * nz(x * 0.24 + y * 0.12 + 9, y * 0.13 - x * 0.06 + seed) - 1)) + 3.4 * (1 - M.abs(2 * nz(x * 0.6 - y * 0.2, y * 0.34 + seed) - 1)) + 1.4 * nz(x * 1.3, y * 1.1); });
    return K.bake(r, { luts: [0, L], amb: 0.06, vary: 0.05, haze: haze, hazeC: hazeC, ao: 0.004, own: function (x, y, m, z, o) {
      var i, a, b, nx, ny, n, v, sn, X = M.round((x - x0) * 2), Y = M.round((y + 124) * 2), k = Y * r.w + X; a = X ? r.H[k - 1] : z; b = X < r.w - 1 ? r.H[k + 1] : z; if (a === OUT) a = z - 5; if (b === OUT) b = z - 5; nx = a - b; a = Y ? r.H[k - r.w] : z; b = Y < r.h - 1 ? r.H[k + r.w] : z; if (a === OUT) a = z - 5; if (b === OUT) b = z; ny = a - b;
      nx = -nx; ny = -ny; n = 1 / M.sqrt(nx * nx + ny * ny + 1.6); nx *= n; ny *= n; i = x < lx ? 1 : -1;
      sn = sm(-3, 3, snowLine - y + (nz(x * 0.3, y * 0.16 + seed) - 0.5) * 40 + (nz(x * 1.1, y * 0.5) - 0.5) * 16 - ny * 14 - M.abs(nx) * 10);
      v = 0.07 + 0.17 * sn + key * M.max(0, nx * i * 0.8 - ny * 0.3) * (0.3 + sn); v = M.round(v * 9) / 9 * 0.7 + v * 0.3; K.ink(o, L, v, X, Y); return true;
    } });
  }
  function peaks() {
    var hz = R.Pal.rgb[Q.violet[2]].map(function (v, i) { return v * 0.62 + [30, 16, 34][i]; });
    D.far = range(-14, 194, [2, -92, 1.25, 38, -108, 1.35, 66, -84, 1.5, 92, -101, 1.6, 104, -86, 2.3, 142, -103, 1.35, 168, -90, 1.4, 196, -100, 1.3, 118, -66, 1], 0, 11, D.L.snow, -48, function (x, y) { return cl(0.12 + 0.66 * sm(-72, -26, y) + 0.3 * M.exp(-M.abs(x - SX) / 16) * sm(-100, -60, y)); }, hz, SX, 0.62);
  }
  function nearer() {
    D.mid = range(-32, 212, [-22, -66, 0.9, 14, -50, 0.8, 46, -60, 1, 78, -42, 0.8, 116, -36, 0.7, 152, -56, 0.95, 186, -44, 0.8, 214, -68, 1], 0, 31, D.L.snow, -52, function (x, y) { return 0.5 * sm(-44, -16, y); }, [34, 22, 48], SX, 0.4);
    // a village far below: a roof line and a few windows that are still awake
    var g = D.mid.cv.getContext('2d'), i, x, y; for (i = 0; i < 26; i++) { x = 58 + rnd(i, 1, 4) * 100; y = -26 + rnd(i, 2, 4) * 8 - 6 * M.sin(x * 0.07); g.fillStyle = R.Pal.hex[Q.night[0]]; g.fillRect((x + 32) * 2 | 0, (y + 124) * 2 | 0, 5 + rnd(i, 3, 4) * 5 | 0, 9); g.fillStyle = R.Pal.hex[i % 3 ? Q.ember[3] : Q.gold[4]]; if (i % 4 !== 1) g.fillRect((x + 32) * 2 + 2 | 0, (y + 124) * 2 + 3 | 0, 1, 1 + (i & 1)); }
  }
  // ---- the wall: courses of stone, a moulded frame round the hole where the window stood. Every break follows the masonry
  var BLW = 13, BLH = 7;
  function gone(n, k) {
    var x = n * BLW + (k & 1) * 6 + 6, y = -k * BLH - 4, j = rnd(n, k, 41) - 0.5, dx = x - 90, dy = y + 62;
    if (y > -13) return false; if (y < -171 - 18 * nz(n * 0.45, 44)) return true;      // its broken crest, seen when we are carried up past it
    if (y > -62) return M.abs(dx) < 62 + j * 12 && y < -17 + (rnd(n, 3, 42) - 0.5) * 12;
    return M.sqrt(dx * dx + dy * dy * 0.92) < 62 + j * 13 || (dx > -6 && dx < 44 && y < -96 && y > -150 && M.abs(dx - 18) < 26 + (y + 96) * 0.3 + j * 8);
  }
  function wall() {
    var X0 = -54, X1 = 234, r = K.rel(X0, -190, X1, 0);
    K.form(r, X0, -190, X1, 0, 1, function (x, y) {
      var k = M.floor(-y / BLH), ry = K.mod(-y, BLH), xo = x - (k & 1) * 6, n = M.floor(xo / BLW), rx = xo - n * BLW, d, z, e; if (gone(n, k)) return OUT;
      e = M.min(rx, BLW - rx, ry, BLH - ry); z = 6 + 3 * (rnd(n, k, 43) - 0.5) - (e < 1.1 ? (1.1 - e) * 2.6 : 0) + (nz(x * 0.5, y * 0.5) - 0.5) * 1.5;
      d = y < -62 ? M.sqrt((x - 90) * (x - 90) + (y + 62) * (y + 62) * 0.92) : M.abs(x - 90);
      if (d < 78 && y < -14) { d = (78 - d) / 16; if (d > 0) z = 7 + (d < 0.28 ? 4 * M.sqrt(cl(1 - M.pow(d / 0.14 - 1, 2))) : d < 0.6 ? 2.6 * M.sqrt(cl(1 - M.pow((d - 0.44) / 0.16, 2))) - 1 : 3.4 * M.sqrt(cl(1 - M.pow((d - 0.82) / 0.24, 2))) - 2) - (e < 0.8 ? (0.8 - e) * 1.8 : 0); }
      if (y > -14) z = y > -3 ? 13 : y < -11.5 ? 14 : 9 - (e < 1 ? (1 - e) * 2 : 0);
      return z;
    });
    D.wall = K.bake(r, { luts: [0, D.L.stone], amb: 0.12, up: 0.08, ao: 0.008, vary: 0.18, pts: [104, -76, 120, 0.95], tint: [118, 48, 26], haze: function (x, y) { return 0.62 * sm(-104, -176, y); }, hazeC: [13, 14, 28] });
  }
  // ---- the ledge with the six candles; iron poles; the floor
  function ledge() {
    var r = K.rel(46, -40, 134, -10), i, x;
    K.slab(r, 53, -20, 75, 7, 6, 1, 0.8); K.course(r, 50, 131, -22, 2.6, 7, 1); K.slab(r, 57, -16, 67, 4, 4, 1, 1);
    for (i = 0; i < 6; i++) {
      x = CAND[i]; K.tube(r, x, -22 - CH[i], -21.4, 2, 2.2, 9, 2); K.ball(r, x, -21.6, 3.4, 0.9, 8, 2); K.bar(r, x + (i & 1 ? 1.6 : -1.7), -21 - CH[i], x + (i & 1 ? 1.8 : -1.8), -17 - CH[i] * 0.5, 0.6, 0.45, 10.4, 2);
      K.form(r, x - 2, -22 - CH[i], x + 2, -20.6 - CH[i], 2, function (X, Y, z) { return Y < -21.5 - CH[i] + M.abs(X - x) * -0.2 + 0.4 ? z - 1.2 : z; }, 1);
    }
    D.ledge = K.bake(r, { luts: [0, D.L.stone, D.L.wax], amb: 0.2, up: 0.14, dir: [0.4, -0.5, 0.6, 0.24], ao: 0.012, pts: [70, -40, 40, 0.35, 90, -42, 40, 0.35, 110, -40, 40, 0.35] });
  }
  function floorP() {
    var L = D.L.stone, sn = K.lut([Q.night[1], Q.night[2], Q.night[3], Q.night[4], Q.steel[4]], 24);
    function tile(x, y, o) {
      var s = 1 + y / EYE, u = (x - 90) / s, v = M.log(s) * 5.4 + 3, k = M.floor(v), q = v - k, a = u / 24 + (k & 1) * 0.5 + 0.2, n = M.floor(a), e, t, w; q *= 24 / 5.4 * 2.4; w = (a - n) * 24;
      e = M.min(w, 24 - w, q, 24 / 5.4 * 2.4 - q); t = 0.24 + 0.16 * (rnd(n, k, 7) - 0.5) + (e < 0.5 ? -0.17 : w < 1.1 || q < 0.9 ? 0.07 : 0) + (nz(x * 0.7, y * 1.6) - 0.5) * 0.12 + (nz(x * 0.12, y * 0.3) - 0.5) * 0.16;
      if (rnd(n, k, 8) < 0.22 && M.abs(w - 12 + (nz(q * 0.8, n) - 0.5) * 16) < 0.35) t = 0.04;
      t += 0.14 * M.exp(-M.abs(x - 104) / 40) * sm(20, -13, y); t *= 1 - 0.55 * sm(4, 46, y); K.ink(o, L, t, x * 2, y * 2); return e;
    }
    D.floor = K.paint(-190, -13, 370, 56, 1.5, function (x, y, o) { tile(x, y, o); });
    D.snow = K.paint(-190, -13, 370, 56, 1, function (x, y, o) { var n = fb(x * 0.028, y * 0.11 + 5, 4) + 0.3 * sm(2, -13, y) + 0.12 * sm(10, 40, y); o[3] = sm(0.5, 0.6, n) * 0.9; if (o[3] > 0) K.ink(o, sn, 0.3 + (n - fb(x * 0.028 + 0.1, y * 0.11 + 5.2, 4) - 0.1) * 1.4 - 0.3 * sm(4, 46, y), x, y); });
  }
  // ---- banners: what the cloth is made of, 96 x 40 units: 1 cloth, 2 hem, 3 the mark (a hood over a blade), 0 torn away
  var FLW = 180, FLH = 76, TEX = null, TONE = null;
  function cloths() {
    var k, x, y, e, d, my, c; TEX = [];
    for (k = 0; k < 2; k++) {
      TEX.push(c = new Uint8Array(FLW * FLH));
      for (x = 0; x < FLW; x++) for (y = 0; y < FLH; y++) {
        e = FLW * (0.86 + 0.14 * nz(y * 0.11, k * 9 + 2)) - (M.abs(y - FLH * 0.5) < 9 ? (9 - M.abs(y - FLH * 0.5)) * 4.4 : 0) - 12 * nz(y * 0.45, k + 40);
        if (x > e || (x > FLW * 0.45 && nz(x * 0.13 + k * 30, y * 0.2) < 0.18 * x / FLW)) continue;
        d = M.sqrt((x - 62) * (x - 62) + (y - 34) * (y - 34)); my = x - 62; c[y * FLW + x] = y < 4 || y > FLH - 5 || x < 3 ? 2 : (d > 17 && d < 23 && my < 8) || (M.abs(y - 34) < 2.4 && my > -9 && my < 62) || (M.abs(y - 34) < 12 && my > 18 && my < 23) ? 3 : 1;
      }
    }
    function p(a) { return a.map(function (i) { return B.c[i]; }); } B.begin();
    TONE = [[null, p([Q.wood[1], Q.wood[2], Q.wood[3], Q.wood[4], Q.wood[5]]), p([Q.bronze[0], Q.wood[1], Q.bronze[2], Q.bronze[2], Q.wood[4]]), p([Q.wood[4], Q.wood[5], Q.bone[3], Q.bone[4], Q.bone[4]])],
      [null, p([Q.cloth[0], Q.cloth[1], Q.cloth[2], Q.cloth[3], Q.cloth[4]]), p([Q.cloth[0], Q.ember[1], Q.ember[2], Q.ember[2], Q.ember[3]]), p([Q.ember[1], Q.ember[2], Q.ember[3], Q.ember[4], Q.gold[4]])]];
  }
  // Cloth on a pole at (x, y) in the picture, blown along dir with force f 0..1; k: 0 yours, 1 its; z: size
  function flag(k, x, y, dir, f, z, ph) {
    var T = TEX[k], C = TONE[k], u, v, X = x * 2, Y = y * 2, th0 = 1.5 * M.pow(1 - M.min(1, f * 1.12), 1.35), th, w = 0, s, t, c, a, i, h = FLH * z, n = FLW * z, step = 0.8, sx = 0, amp = 0.16 + 0.32 * f, fr = 0.052 / z, ca, lx = -99, row;
    if (x < -100 || x > 280) return;
    for (u = 0; u < n; u += step) {
      s = u / n; w = M.sin(u * fr - ph * 3.4) + 0.4 * M.sin(u * fr * 2.3 - ph * 5.1 + 1);
      th = th0 * (1 - 0.16 * s) + amp * w * M.min(1, s * 3 + 0.12) + (f < 0.35 ? 0.5 * M.sin(u * 0.13 / z) * (1 - f / 0.35) : 0); ca = M.cos(th);
      X += dir * ca * step; Y += M.sin(th) * step * (0.55 + 0.45 * f + 0.1); i = M.min(FLW - 1, u / z | 0);
      t = 2.1 + 1.5 * M.cos(u * fr - ph * 3.4 + 0.5) * (0.4 + 0.6 * f) + (1 - ca) * (M.sin(u * 0.19 / z) * 1.6 - 0.4); row = X | 0; if (row < 0 || row >= 360) continue;
      for (v = 0; v < h; v++) { c = T[(v / z | 0) * FLW + i]; if (!c) continue; a = t + 0.5 * M.sin(v * 0.11 / z + u * 0.07 / z) - v / h * 0.5; a = a < 0 ? 0 : a > 4 ? 4 : a | 0; B.dot(row, Y + v, C[c][a]); if (ca > 0.5) B.dot(row - dir, Y + v, C[c][a]); }
    }
  }
  var BUILD = K.painted([lutsOf, skyP, clouds, peaks, nearer, wall, ledge, floorP, cloths, near]);
  function near() {                                            // over the fighters' feet only at the corners, out of focus
    var r = K.rel(0, 0, 90, 60);
    [[8, 40, 26, 30], [36, 50, 20, 22], [62, 57, 16, 14], [20, 30, 13, 13]].forEach(function (q, i) { K.form(r, q[0] - q[2], q[1] - q[3], q[0] + q[2], q[1] + q[3], 1, function (x, y) { var a = (x - q[0]) / q[2], b = (y - q[1]) / q[3], c = 0.94, d = M.max(M.abs(a * c + b * 0.3), M.abs(b * c - a * 0.34)) + (nz(x * 0.2 + i * 9, y * 0.2) - 0.5) * 0.3; return d > 0.74 ? OUT : i * 4 + 12 * (1 - M.max(M.abs(a * c + b * 0.3), M.abs(b * c - a * 0.34))); }); });
    D.near = K.blur(K.bake(r, { luts: [0, K.lut([Q.night[0], Q.stone[0], Q.stone[1], Q.stone[2]], 16)], amb: 0.14, dir: [0.4, -0.8, 0.2, 0.5] }), 2);
    D.vig = K.paint(0, 0, 1, 64, 1, function (x, y, o) { o[0] = 7; o[1] = 9; o[2] = 18; o[3] = M.pow(y / 64, 1.5) * 0.85; });
  }

  // ================================================================ every frame
  function tile(g, s, off, y, a) { var x = -K.mod(off, 360); if (a <= 0) return; g.globalAlpha = a; g.drawImage(s.cv, x, y, s.w, s.h); if (x + 360 < 180) g.drawImage(s.cv, x + 360, y, s.w, s.h); g.globalAlpha = 1; }
  // grass: tufts in the joints of the floor and under the parapet. Each blade bends by itself
  var TUFT = [];
  (function () { var i; for (i = 0; i < 30; i++) TUFT.push({ x: -58 + i * 10.4 + rnd(i, 1, 60) * 9, y: i % 3 ? -12.5 : -2 + rnd(i, 2, 60) * 20, n: 4 + rnd(i, 3, 60) * 5 | 0, h: 5 + rnd(i, 4, 60) * 6 }); })();
  function grass(cx, fy, t, near) {
    var i, j, k, q, x, y, a, X, Y, w = Wd.w, c, l, L = near ? [Q.night[0], Q.stone[0], Q.stone[1]] : [Q.wood[1], Q.wood[2], Q.wood[4]], n;
    for (i = 0; i < (near ? 14 : TUFT.length); i++) {
      if (near) { x = [-6, 2, 8, 15, 24, 158, 166, 173, 179, 186, 34, 148, -14, 194][i] - K.mod(cx * 1.5 + 40, 80) * 0.6 + 24; y = fy + 44; n = 7; l = 15 + rnd(i, 1, 61) * 18; } else { q = TUFT[i]; x = q.x - cx * (1 + q.y / EYE); y = fy + q.y; n = q.n; l = q.h; }
      if (x < -20 || x > 200) continue;
      for (j = 0; j < n; j++) {
        a = (rnd(i, j, 62) - 0.5) * 0.9 * (1 - 0.6 * M.abs(w)); X = (x + (rnd(i, j, 63) - 0.5) * (near ? 9 : 5)) * 2; Y = y * 2; c = B.c[L[(i + j) % 3]];
        for (k = 0; k < l * 2; k++) { q = k / (l * 2); a += (w * 1.55 - a * 0.35) * 0.05 * (0.5 + q) + 0.05 * M.sin(t * (5 + M.abs(w) * 9) + i + j * 1.3 - q * 3) * (0.25 + M.abs(w)); if (a > 1.5) a = 1.5; if (a < -1.5) a = -1.5; X += M.sin(a); Y -= M.cos(a); B.dot(X, Y, c); if (near && q < 0.7 || q < 0.3) B.dot(X + 1, Y, c); }
      }
    }
  }
  // what the wind carries. set 0 behind the fighters, 1 in front of them
  function blown(t, cx, fy, top, set, o, turn) {
    var w = Wd.w, a = M.abs(w), gust = cl(num(o.gust)), h = 30 - top, i, k, x, y, len, d = w < 0 ? -1 : 1, own = Wd.own, C = own > 0.35 ? [Q.gold[3], Q.wood[5], Q.gold[4], Q.bone[4]] : own < -0.35 ? [Q.cloth[3], Q.cloth[4], Q.cloth[5], Q.ember[3]] : [Q.night[4], Q.night[5], Q.steel[4], Q.bone[3]], n, s, u, amp, th, X, quiet = gust < 0.3, e, pot = potOf(o);
    // snow: fine, everywhere, always; thicker once the wall is gone
    n = (set ? 34 : 70) + turn * (set ? 50 : 90) + a * 40; for (i = 0; i < n; i++) {
      k = i * 2 + set; s = 0.5 + rnd(k, 2, 111) * (set ? 1.4 : 0.9); x = K.mod(rnd(k, 1, 111) * 220 + Wd.ph * s - cx * (set ? 1.2 : 0.6) + M.sin(t * 1.3 + k) * 3, 220) - 20; y = fy + top + K.mod(rnd(k, 3, 111) * h + t * (13 + 16 * s) * (1 - a * 0.55), h);
      if (set && y > fy - 50 && y < fy + 1 && i % 3) continue; e = B.c[i % 5 ? Q.night[4] : i % 2 ? Q.steel[4] : Q.bone[4]]; len = 1 + a * 5 * s; B.run(x * 2, y * 2, len, e); if (set && i % 4 === 0) B.run(x * 2, y * 2 + 1, len, e);
    }
    // leaves and shreds that turn over
    n = (set ? 3 : 6) + a * (set ? 8 : 12); for (i = 0; i < n; i++) {
      k = i * 2 + set; x = K.mod(rnd(k, 1, 113) * 240 + Wd.ph * (0.9 + rnd(k, 2, 113) * 0.7) - cx * (set ? 1.2 : 0.8), 240) - 30; y = fy + top + K.mod(rnd(k, 3, 113) * h + t * (9 + (k % 5) * 3) * (1 - a * 0.7) + M.sin(t * (2 + k % 3) + k) * (4 + a * 5), h);
      s = M.sin(t * (6 + a * 9) + k * 2); u = 1 + M.abs(s) * 2; for (len = -2; len <= 2; len++) B.run((x + len * 0.55) * 2 - u, y * 2 + len * (s > 0 ? 1 : -1), u + 1, B.c[C[(k + (len > 0 ? 1 : 0)) & 1]]);
    }
    // threads of air: long, thin at both ends, one more for every breath that is held
    n = set ? (gust > 0.25 ? 1 + gust * 3 : pot * 0.4) : 1 + pot * 0.8 + gust * 4; if (a < 0.1) n = 0;
    for (i = 0; i < n; i++) {
      k = i * 2 + set; s = 2 + rnd(k, 2, 112) * 1.4; len = 30 + 60 * a * (0.4 + 1.2 * rnd(k, 4, 112)) + gust * 40; u = rnd(k, 1, 112) * 360 + Wd.ph * s; x = K.mod(u - cx * 0.8, 380) - 100; e = M.floor((u - cx * 0.8) / 380);
      y = top + 14 + K.mod(rnd(k, 3, 112) + e * 0.37, 1) * (h - 26); if (y > -54 && y < 4 && quiet) y = -64 - K.mod(y, 40); amp = 2 + 5 * rnd(k, 6, 112); th = set && gust > 0.5 ? 2 : 1;
      for (X = 0; X < len * 2; X++) { s = X / (len * 2); v3(x * 2 + X, (fy + y + amp * M.sin(s * 5 + t * 2 + k)) * 2, s, th, B.c[C[(d > 0 ? s > 0.7 : s < 0.3) ? 3 : s > 0.3 && s < 0.7 ? 1 : 0]]); }
    }
  }
  function v3(X, Y, s, th, c) { var q = M.sin(s * PI); if (q < 0.3 && (X | 0) % 5 > q * 16) return; B.dot(X, Y, c); if (q > 0.5) B.dot(X, Y + 1, c); if (th > 1 && q > 0.3) { B.dot(X, Y - 1, c); if (q > 0.7) B.dot(X, Y + 2, c); } }
  function scrap(x, y, s, t, k) {                              // what the wind has of a body: a rag that turns over and gets smaller
    var r = (k ? 22 : 28) * (1 - s), f = M.sin(t * 9), i, C = TONE[k][1]; for (i = -r; i <= r; i++) B.run(x * 2 - r + M.abs(i) * 0.4 + f * i * 0.7, y * 2 + i * (0.35 + 0.5 * M.abs(f)), r * 2 - M.abs(i) * 0.9, C[f * i > 0 ? 3 : 1 + (i & 1)]);
  }

  function bg(g, t, cam, o) {
    var cx = num(cam && cam.x), fy0 = M.round(o.floorY - num(cam && cam.y)), top = num(o.top) - fy0, turn = cl(num(o.turn)), fly = num(o.fly), torn = num(o.torn), i, j, p, q, x, y, by, n, w, fy, a, own, f, up, h = num(o.bottom) || fy0 + 44, wv;
    if (typeof document === 'undefined') return; if (!BUILD.ready) BUILD.prime(); B.begin(); windStep(t, o); w = Wd.w; own = Wd.own; a = M.abs(w);
    R.Art.wind7 = num(R.Art.wind7) + w * 150;                   // both cloaks feel it
    g.imageSmoothingEnabled = true; K.put(g, D.sky, cx, fy0, 0.04);
    p = 0.45 + 0.55 * a + potOf(o) * 0.05; if (own > 0.03) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = cl(own * p); K.put(g, D.dye[0], cx, fy0, 0.04); g.restore(); } if (own < -0.03) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = cl(-own * (p + 0.2)); K.put(g, D.dye[1], cx, fy0, 0.04); g.restore(); }
    fy = fy0 + M.round(fly * 46); x = SX - cx * SP; y = fy + SY;
    K.light(g, D.sun[2], x, y, 110, 70, 0.3 - 0.1 * M.abs(own)); K.light(g, D.sun[1], x, y, 28, 24, 0.7); K.light(g, D.sun[0], x, y, 14, 14, 1);
    tile(g, D.c2, cx * 0.1 - Wd.ph * 0.42 + 200, fy - 168 + 18 * (1 - turn), 0.9); tile(g, D.c1, cx * 0.08 - Wd.ph * 0.22 + 60, fy - 122, 0.8); if (turn > 0.3) tile(g, D.c2, cx * 0.1 - Wd.ph * 0.6 + 20, fy - 206, sm(0.3, 1, turn));
    g.imageSmoothingEnabled = false;
    if (num(o.flash) > 0.5) { g.globalAlpha = 0.55; g.fillStyle = R.Pal.hex[Q.bone[4]]; g.fillRect(0, 0, 180, fy); g.globalAlpha = 1; }
    K.put(g, D.far, cx, fy, 0.1); K.put(g, D.mid, cx, fy, 0.2);
    if (fly > 0) { g.imageSmoothingEnabled = true; g.drawImage(D.mist.cv, 0, fy - 52, 180, 60); g.imageSmoothingEnabled = false; g.fillStyle = R.Pal.hex[Q.violet[0]]; g.fillRect(0, fy + 8, 180, M.max(0, h - fy)); }      // mist fills the valley under us
    fy = fy0 + M.round(fly * 200);                              // o.fly: we are up there with it, and the ledge drops away
    if (turn <= 0) K.put(g, D.wall, cx, fy, 0.55); else {       // the wall goes, piece by piece, out into the night; the parapet stays
      n = D.wall; if (turn < 1) for (j = 0; j < 7; j++) for (i = 0; i < 9; i++) {
        q = turn * TW - 0.4 * rnd(i, j, 91) - 0.05 * j; if (q >= 1) continue; q = q > 0 ? q : 0; wv = (rnd(i, j, 92) - 0.5); x = n.x + i * 32 - cx * 0.55; if (x < -40 || x > 190) continue;
        g.save(); g.translate(half(x + 16 + q * wv * 40 + q * q * w * 60), half(fy - 190 + j * 25.5 + 12.5 + q * q * 230)); g.rotate(q * q * wv * 2.4); g.drawImage(n.cv, i * 64, j * 51, 64, j === 6 ? 46 : 51, -16, -12.5, 32, j === 6 ? 23 : 25.5); g.restore();
      }
      g.drawImage(n.cv, 0, 352, n.w * 2, 28, half(n.x - cx * 0.55), fy - 14, n.w, 14);
    }
    K.ground(g, D.floor, cx, fy, EYE); g.globalAlpha = 0.5 + 0.5 * turn; K.ground(g, D.snow, cx, fy, EYE); g.globalAlpha = 1;
    // the poles, and the two cloths on each side: yours, its. o.torn: +1 its own go with it, -1 yours do
    by = M.max(-128, top + 14); x = cx * 0.8;
    for (i = 0; i < 4; i++) { q = half(POLE[i] - x); if (q > -6 && q < 186) { g.fillStyle = R.Pal.hex[Q.stone[0]]; g.fillRect(q - 1.5, fy + by, 3.5, -by - 12); g.fillStyle = R.Pal.hex[Q.steel[1]]; g.fillRect(q - 0.5, fy + by, 1, -by - 12); g.fillStyle = R.Pal.hex[i < 2 ? Q.gold[2] : Q.cloth[3]]; g.fillRect(q + (i < 2 ? -1.5 : 1.5), fy + by, 0.5, -by - 12); g.fillStyle = R.Pal.hex[Q.bronze[2]]; g.fillRect(q - 2.5, fy + by - 1, 5.5, 2); g.fillRect(q - 1, fy + by - 6, 2, 5); g.fillRect(q - 0.5, fy + by - 8, 1, 2); g.fillStyle = R.Pal.hex[Q.stone[1]]; g.fillRect(q - 3.5, fy - 15, 7.5, 4); } }
    f = M.abs(num(o.gust)) * 0.35; p = 0.34 + 0.11 * potOf(o);
    for (i = 0; i < 4; i++) {
      n = i < 2 ? 0 : 1; if (n ? torn > 0 : torn < 0) continue; up = 1;
      if (!torn) { if (n === 0 && own < 0 || n === 1 && own > 0) { up = 1 - M.abs(own) * 2; if (up < 0) { n = 1 - n; up = -up; } } }      // it takes the other's poles as well: his cloth comes down, the holder's goes up
      q = n ? -own : own; j = M.abs(Wd.wb) < 0.04 ? (n ? -1 : 1) : Wd.wb < 0 ? -1 : 1;
      flag(n, POLE[i] - x, fy + by + 1 + (1 - up) * 70, j, cl(q > 0.05 ? q * p + f + 0.1 * a : 0.06 + 0.24 * a + f * 0.6), 0.96, Wd.fl * 0.9 + i * 2);
    }
    if (torn && M.abs(torn) < 1) { q = M.abs(torn); n = torn > 0 ? 1 : 0; flag(n, POLE[n * 2] - x + q * (w < 0 ? -1 : 1) * 230, fy + by - q * 40, w < 0 ? -1 : 1, 0.9, 1, Wd.fl); }
    blown(t, cx, fy0, top, 0, o, turn); if (!fly) grass(cx, fy, t, false);
    if (o.scrap > 0 && o.scrap < 1) { q = o.scrap; scrap(o.sx - cx + (o.tx - o.sx) * q, fy0 + o.sy + (-52 - o.sy) * q - M.sin(q * 3.14) * 34, q, t, o.sc ? 1 : 0); }
    if (!(o.scrap > 0)) B.flush(g);
    x = cx * 0.66; K.put(g, D.ledge, cx, fy, 0.66);
    for (i = 0; i < 6; i++) {
      q = CAND[i] - x; y = fy - 22 - CH[i]; g.fillStyle = R.Pal.hex[Q.night[0]]; g.fillRect(half(q) - 0.5, y - 1, 1, 2); p = Wd.lit[i];
      if (p > 0.05) { K.light(g, D.sun[1], q, y - 4, 22, 22, 0.32 * p); K.flame(g, q, y - 0.5, p > 0.7 ? 2 : p > 0.4 ? 1 : 0, w * 1.25, t, 40 + i); }
      else for (n = 0; n < 9; n++) { p = K.mod(n + t * 7, 9) * 0.8; g.fillStyle = R.Pal.hex[p > 4 ? Q.stone[3] : Q.stone[5]]; g.fillRect(half(q + p * p * 1.0 * w + M.sin(p + t * 3) * (1 - a)), half(y - 2 - p * 2.4 * (1.05 - a)), p > 3 ? 1.5 : 1, 1); }      // smoke where a flame was, pulled out along the wind
    }
    if (o.scrap > 0) B.flush(g);
    if (fly > 0 && o.flier) { p = o.you; K.person(g, p.who, p.clip, K.frameOf(p), p.x - cx, fy, p.flip); if (!o.scrap) { p = o.flier; K.person(g, p.who, p.clip, K.frameOf(p), p.x - cx, fy0 + p.y, p.flip, 1, p.mask); } }
  }
  function fg(g, t, cam, o) {
    var cx = num(cam && cam.x), fy = M.round(o.floorY - num(cam && cam.y)), top = num(o.top) - fy, fly = num(o.fly) * 260, x, h = (num(o.bottom) || fy + 44) - fy, i;
    if (typeof document === 'undefined') return; if (!BUILD.ready) BUILD.prime(); B.begin();
    blown(t, cx, fy, top, 1, o, cl(num(o.turn))); if (!fly) grass(cx, fy + h - 44, t, true);
    if (o.sweep > 0 && o.sweep < 1) flag(o.sc ? 1 : 0, o.sd > 0 ? -150 + o.sweep * 370 : 330 - o.sweep * 370, fy - 74, o.sd < 0 ? -1 : 1, 0.86, 1.72, t * 2.4);
    B.flush(g); g.imageSmoothingEnabled = true; g.drawImage(D.vig.cv, 0, fy + 4, 180, h);
    for (i = 0; i < 2; i++) { x = i ? 150 - cx * 0.35 : -28 - cx * 0.35; if (x < 190 && x > -90) { g.save(); if (i) { g.translate(x + 70, 0); g.scale(-1, 1); x = 0; } g.drawImage(D.near.cv, x, fy + h - 44 + fly, 90, 60); g.restore(); } }
    g.imageSmoothingEnabled = false;
  }
  R.Art.ROOMS.draught = { bg: bg, fg: fg, prime: BUILD.prime, warm: BUILD.warm };

  // ================================================================ the light: one low sun, in the colours of whoever holds the wind
  var SUN = [1, 0.5, 0.24], RAY = { x: 0, y: 0, s: 0, col: SUN, len: 0.8 }, CAN = [1, 0.62, 0.28], G0 = [1, 0.5, 0.24], GY = [1, 0.72, 0.3], GR = [1, 0.17, 0.15];
  R.Art.LIGHT6 = R.Art.LIGHT6 || {};
  R.Art.LIGHT6.draught = function (q, t, cx, fy, o) {
    var u = Wd.own, A = u < 0 ? GR : GY, k = M.min(1, M.abs(u)), i, x = SX - cx * SP, y = fy + SY + num(o.fly) * 46, f = num(o.flash), lamp = R.Art.light6.lamp, n = 0, s = 0, pot = potOf(o) / 6;
    for (i = 0; i < 3; i++) SUN[i] = G0[i] + (A[i] - G0[i]) * k;
    q.amb = [0.62 + f, 0.62 + f, 0.8 + f]; q.body = [0.54, 0.54, 0.7]; q.sky = [0.16 + SUN[0] * 0.2, 0.16 + SUN[1] * 0.2, 0.3];
    lamp(x, y + 14, 130, 0.9 + 0.25 * pot * k, SUN, true); RAY.x = x; RAY.y = y; RAY.s = 0.5 + 0.35 * num(o.gust); q.ray = RAY;
    for (i = 0; i < 6; i++) if (Wd.lit[i] > 0.3) { n++; s += CAND[i]; } if (n) lamp(s / n - cx * 0.66, fy - 36, 34 + n * 5, 0.13 * n * R.Art.light6.flick(t, 2), CAN, true);
    lamp(90 - cx, fy + 14, 90, 0.35, SUN);
    q.fog = 0.42 + 0.3 * M.abs(Wd.w); q.fogH = 26; q.fogV = 8 + Wd.w * 90; q.fogC = [0.26 + 0.1 * SUN[0], 0.24 + 0.08 * SUN[1], 0.42]; q.lift = [0.012, 0.006, 0.026]; q.sat = 0.98; q.con = 1.1; q.bloom = 0.52; q.vig = 0.6; q.grain = 0.02; q.gust = 0;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
