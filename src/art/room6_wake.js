// SHOW ME MY RIVAL - THE WAKE (ROOMS.md): a chapel at night, somebody laid out under a shroud, and three tall tapers, one for each
// of your dead who gets up to fight. Candle gold on black cloth, blue night in the windows, and nobody says a word.
//
// Options: laid 0..3 (each one laid to rest takes a taper with it, a mourner lies down, and its echo stands behind you), habit 0..1 (the mourners
// look up at what it will do), trust (its taper stands still and burns higher, light falls on it), turn (the shroud sinks, everybody stands), end, snuff,
// flash (the crows go), mk / mx / mf (a mourner among the fighters), hw / hx / hold (two pallbearers), grave (it is you who lies there).
(function (R) {
  'use strict';
  var K = R.Art.kit6c, M = Math, Q = R.Pal.R7, OUT = K.OUT, cl = K.cl, sm = K.sm, nz = K.nz, fb = K.fb, num = K.num, half = K.half, rnd = K.rnd, PI = M.PI;
  var W = {}, EYE = 88, TAPER = [66, 90, 114], RX = [27, 153], RACK = [];
  (function () { var r, i; for (r = 0; r < 3; r++) for (i = 0; i < 5 - r; i++) RACK.push([(i - (4 - r) / 2) * 6, -28 - r * 9, 3 + K.h32(r * 5 + i, 1, 125) % 3]); })();

  function lutsOf() {
    W.L = {
      stone: K.lut([Q.stone[0], Q.night[1], Q.stone[1], Q.stone[2], Q.stone[3], Q.bone[1], Q.stone[4]], 40), glass: K.lut([Q.night[0], Q.night[1], Q.night[2], Q.night[3], Q.night[4], Q.steel[3]], 30),
      pall: K.lut([Q.night[0], Q.violet[0], Q.stone[1], Q.violet[1], Q.stone[3], Q.violet[2]], 32), brass: K.lut([Q.bronze[0], Q.bronze[1], Q.gold[1], Q.gold[2], Q.bronze[4]], 30), wax: K.lut([Q.wood[1], Q.wood[3], Q.wood[5], Q.bone[3], Q.bone[4]], 24),
      linen: K.lut([Q.night[1], Q.stone[2], Q.steel[2], Q.stone[5], Q.bone[3], Q.bone[4]], 36), wood: K.lut([Q.wood[0], Q.wood[1], Q.wood[2], Q.wood[3]], 24), leaf: K.lut([Q.witch[0], Q.patina[0], Q.patina[1], Q.patina[2]], 16), crow: K.lut([Q.night[0], Q.night[1], Q.night[2], Q.night[4]], 16)
    };
  }
  // ---------------------------------------------------------------- the apse: five windows full of night between clustered shafts that run up into the vault
  function wall() {
    var r = K.rel(-58, -196, 238, 0), n, x, w, h, i;
    K.form(r, -58, -196, 238, 0, 1, function (x, y) { var k = M.floor(-y / 9), ry = K.mod(-y, 9), xo = x - (k & 1) * 9, n = M.floor(xo / 18), rx = xo - n * 18, e = M.min(rx, 18 - rx, ry, 9 - ry); return 4 + (rnd(n, k, 121) - 0.5) * 1.2 - (e < 0.8 ? (0.8 - e) * 1.6 : 0) + (nz(x * 0.4, y * 0.4) - 0.5); });
    for (n = -3; n < 4; n++) {
      x = 90 + n * 44; w = 25; h = n ? 66 : 78;
      K.form(r, x - 20, -160, x + 20, -70, 1, function (X, Y) { var d = K.arch(X, Y, x, -76, w, h); return d > 5 || d < 0 ? OUT : 5 + (d < 1.7 ? 2.4 * M.sqrt(cl(1 - M.pow((d - 0.85) / 0.85, 2))) - 1 : d < 2.6 ? -1 : 4 * M.sqrt(cl(1 - M.pow((d - 3.8) / 1.2, 2)))); }, 1);
      K.form(r, x - w / 2, -160, x + w / 2, -76, 2, function (X, Y) { return K.arch(X, Y, x, -76, w, h) < 0 ? -2 : undefined; }, 1);
      K.bar(r, x, -76, x, -76 - h * 0.62, 0.9, 0.9, 2, 1); for (i = -1; i < 2; i += 2) K.form(r, x - w / 2, -76 - h * 0.8, x + w / 2, -76 - h * 0.4, 1, function (X, Y) { var d = M.abs(K.arch(X, Y, x + i * 6, -76 - h * 0.3, 12, 18)); return d < 0.7 && Y < -76 - h * 0.42 && K.arch(X, Y, x, -76, w, h) < 0 ? 2 : undefined; }, 1);
      K.form(r, x - 7, -76 - h * 0.88, x + 7, -76 - h * 0.6, 1, function (X, Y) { var d = M.sqrt(M.pow(X - x, 2) + M.pow(Y + 76 + h * 0.735, 2)); return M.abs(d - 4.6) < 0.8 ? 2 : undefined; }, 1);
      K.slab(r, x - 17, -76, 34, 3.4, 9, 1, 1); K.course(r, x - 15, x + 15, -72.6, 2, 6, 1);
      x += 22; [[-3.4, 1.6, 6], [3.4, 1.6, 6], [0, 2.6, 7]].forEach(function (q) { K.tube(r, x + q[0], -148, 0, q[1], q[1], q[2], 1); });
      K.ball(r, x, -148, 7, 4, 7, 1); K.course(r, x - 7, x + 7, -153, 3, 8, 1); K.course(r, x - 6, x + 6, -143, 1.6, 8, 1); for (i = -1; i < 2; i++) K.bar(r, x, -152, x + i * 26, -200 + M.abs(i) * 6, 1.7, 1.5, 6, 1);
    }
    W.wall = K.bake(r, { luts: [0, W.L.stone, W.L.glass], amb: 0.1, up: 0.03, dir: [0, -0.3, 0.9, 0.1], ao: 0.02, vary: 0.16, pts: [66, -84, 58, 0.8, 90, -86, 58, 0.8, 114, -84, 58, 0.8, 27, -52, 44, 0.7, 153, -52, 44, 0.7], tint: [92, 48, 16],
      haze: function (x, y) { return 0.72 * sm(-128, -186, y); }, hazeC: [8, 8, 16],
      own: function (x, y, m, z, o) {
        if (m !== 2) return false; var c = 90 + M.round((x - 90) / 44) * 44, u = x - c, a = K.mod(u + y * 0.8, 7), b = K.mod(u - y * 0.8, 7), v, q, k = M.floor((u + y * 0.8) / 7), j = M.floor((u - y * 0.8) / 7);
        v = 0.3 + 0.22 * (rnd(k, j, 122 + c) - 0.5) + 0.26 * sm(-90, -150, y) + (nz(x * 0.3, y * 0.12) - 0.5) * 0.2; if (a < 0.6 || b < 0.6) v = 0.08;
        q = M.abs(u); if (c === 90 && y > -124) {
          k = M.sqrt(u * u + M.pow(y + 107, 2)); j = y > -103.4 ? 3 + 6.2 * M.pow(cl((y + 103.4) / 9), 0.6) + (y + 94 > 0 ? (y + 94) * 0.07 : 0) : 0;
          if (k < 5) v = k > 4.2 ? 0.05 : k < 2.4 && y > -108 ? 0.1 : 0.72; else if (q < j) v = q > j - 0.8 ? 0.05 : q < 0.9 && y > -98 ? 0.95 : 0.5 + 0.14 * M.sin(u * 1.5) + (y + 90) * -0.006; else if (k > 8 && k < 9.2) v = 0.85;
        }      // somebody in the middle one
        K.ink(o, W.L.glass, v, x * 2, y * 2); return true;
      } });
  }
  function drape() {
    var r = K.rel(0, -196, 46, -16);
    K.form(r, 0, -196, 46, -16, 1, function (x, y) {
      var a = y < -92 ? 40 - 26 * M.pow(cl((y + 196) / 104), 1.7) : 14 + 12 * M.pow(cl((y + 92) / 74), 0.8), t; if (x > a) return OUT; t = x / a;
      return 6 + 3.4 * M.sin(t * 17 + M.sin(y * 0.04) * 1.2) + 1.6 * M.sin(t * 37 + 1 + y * 0.02) + (M.abs(y + 92) < 5 ? 2 : 0) + 3 * M.sin(t * PI);
    });
    K.slab(r, 0, -93.4, 15.5, 2.8, 14, 2, 1); K.ball(r, 15, -92, 1.8, 2.2, 14, 2); K.tube(r, 15.4, -90, -80, 0.8, 1.7, 14, 2);
    W.drape = K.bake(r, { luts: [0, K.lut([Q.night[0], Q.stone[0], Q.violet[0], Q.stone[1], Q.violet[1], Q.stone[3]], 24), W.L.brass], amb: 0.02, dir: [0.75, -0.1, 0.5, 0.5], ao: 0.02, vary: 0.08, haze: function (x, y) { return 0.8 * sm(-130, -186, y); }, hazeC: [7, 8, 15] });
  }
  // ---------------------------------------------------------------- the bier: three steps, a chest under its pall, three candlesticks behind the one who lies on it
  function bier() {
    var r = K.rel(24, -80, 156, -8), i, x;
    for (i = 0; i < 3; i++) { x = TAPER[i]; K.tube(r, x, -75.5, -61, 1.5, 1.7, 2, 3); K.bar(r, x - 1.2, -74, x - 1.3, -69, 0.5, 0.3, 3.2, 3); K.ball(r, x, -60.6, 4, 1.1, 2, 2); K.tube(r, x, -60, -50, 1.1, 1.4, 2, 2); K.ball(r, x, -57, 2, 1.4, 2, 2); }
    for (i = 0; i < 3; i++) { x = 30 + i * 8; K.slab(r, x, -18 - i * 6, 180 - x * 2, 7, 12 - i * 3, 4, 0.7); K.course(r, x - 1, 181 - x, -18.6 - i * 6, 1.8, 12.6 - i * 3, 4); }
    K.form(r, 48, -57, 132, -30, 1, function (x, y) { var a = M.abs(x - 90), e = 40.5 + (y + 56) * 0.045, f, t = (y + 56) / 26; if (a > e || y < -56 || y > -30.4 + M.sin(x * 0.8) * 0.4) return OUT; f = M.sin(x * 0.52 + M.sin(x * 0.19) * 1.6 + t * 0.5); return 8 + (y < -54.6 ? 1 : f * 1.5 * (0.15 + t) + M.sin(x * 1.3) * 0.5 * t) - (a > e - 2 ? (a - e + 2) * 1.5 : 0); });
    K.form(r, 48, -36, 132, -30, 2, function (x, y, z) { return (y > -35.8 && y < -34.4) || (y > -33.4 && M.sin(x * 4.2) > -0.35) ? z + 0.6 : undefined; }, 1);      // gilt braid and fringe
    K.form(r, 80, -54, 100, -36, 2, function (x, y, z) { var d = M.sqrt(M.pow(x - 90, 2) + M.pow(y + 47, 2)); return (d > 3.6 && d < 4.8 && y < -45.6) || (M.abs(x - 90) < 0.7 && y > -48 && y < -37.4) || (M.abs(y + 43) < 0.6 && M.abs(x - 90) < 3) ? z + 0.7 : undefined; }, 1);      // the hood over the blade
    W.bier = K.bake(r, { luts: [0, W.L.pall, W.L.brass, W.L.wax, W.L.stone], amb: 0.12, up: 0.2, dir: [0.2, -0.65, 0.6, 0.2], ao: 0.014, vary: 0.1, pts: [66, -78, 46, 0.55, 90, -78, 46, 0.55, 114, -78, 46, 0.55, 27, -44, 40, 0.5, 153, -44, 40, 0.5], tint: [96, 52, 20] });
  }
  function shrouds() {
    var i, j, k, u, c, r, L = { luts: [0, W.L.linen], amb: 0.2, up: 0.3, dir: [0.15, -0.7, 0.5, 0.34], ao: 0.012, vary: 0.07, tint: [38, 24, 6], pts: [9, -14, 30, 0.4, 33, -14, 30, 0.4, 57, -14, 30, 0.4] };
    for (i = 0; i < 2; i++) {
      r = K.rel(0, -13, 68, 2);
      K.form(r, 0, -13, 68, 2, 1, function (x, y) {
        var h, f, u; if (i) h = 1.6 + 1.6 * nz(x * 0.2, 4) + (x > 8 && x < 20 ? 1.2 : 0); else { h = 3.4; u = (x - 10) / 8.5; if (u * u < 1) h = M.max(h, 3 + 8.4 * M.sqrt(1 - u * u)); u = (x - 29) / 17; if (u * u < 1) h = M.max(h, 3.4 + 4.6 * M.sqrt(1 - u * u)); u = (x - 61) / 5; if (u * u < 1) h = M.max(h, 3 + 7 * M.sqrt(1 - u * u)); if (x > 20 && x < 60) h = M.max(h, 6 - (x - 20) * 0.075); }
        h *= sm(0, 3, x) * sm(68, 65, x); if (y < -h || y > 1 + M.sin(x * 0.9) * 0.6) return OUT; f = (y + h) / (h + 1); return 6.5 * M.sqrt(cl(1 - M.pow(1 - f, 2))) + 0.8 * M.sin(x * (x < 20 ? -0.34 : 0.3) + y * 1.25 + M.sin(x * 0.14) * 1.6) * sm(0.1, 0.8, f) + 0.4 * nz(x * 0.5, y * 0.9) + (i ? 1.2 : 0.35) * M.sin(x * 0.9 - y * 0.7);
      }); W[i ? 'empty' : 'shroud'] = K.bake(r, L);
      // bound three times with a dark ribbon, so that it is linen with somebody in it
      c = W[i ? 'empty' : 'shroud'].cv.getContext('2d'); c.globalCompositeOperation = 'source-atop';
      for (j = 0; j < 3; j++) for (k = 0; k < 30; k++) { u = [20.5, 38.5, 55][j] * 2 + M.round(2.4 * M.sin(k / 30 * 3.14)); c.globalAlpha = 0.86; c.fillStyle = R.Pal.hex[k < 13 ? Q.violet[2] : Q.violet[1]]; c.fillRect(u, k, 3, 1); c.globalAlpha = 0.4; c.fillStyle = R.Pal.hex[Q.violet[0]]; c.fillRect(u + 3, k, 1, 1); }
    }
    r = K.rel(0, 0, 14, 25); K.form(r, 0, 0, 14, 25, 1, function (x, y) { return y > 18 + 6 * nz(x * 0.5, 2) || x < y * 0.1 ? OUT : 3 + 1.8 * M.sin(x * 1.1 + y * 0.06); }); W.fold = K.bake(r, L);
  }
  // ---------------------------------------------------------------- votive racks, lilies, pews
  function racks() {
    var r = K.rel(-24, -62, 24, -10), i, q;
    for (i = 0; i < 3; i++) { q = 17 - i * 3.4; K.course(r, -q, q, -28 - i * 9, 1.6, 4 - i, 2); K.bar(r, -q, -27 - i * 9, -q, -25 - i * 9, 0.4, 0.4, 5, 2); K.bar(r, q, -27 - i * 9, q, -25 - i * 9, 0.4, 0.4, 5, 2); }
    K.tube(r, 0, -46, -12, 1, 1.3, 1, 2); K.bar(r, -15, -27, -8, -11, 0.7, 0.7, 1, 2); K.bar(r, 15, -27, 8, -11, 0.7, 0.7, 1, 2); K.ball(r, 0, -12, 7, 1.6, 1, 2);
    RACK.forEach(function (q) { K.tube(r, q[0], q[1] - q[2], q[1] + 0.3, 1.5, 1.7, 5, 1); });
    W.rack = K.bake(r, { luts: [0, W.L.wax, K.lut([Q.stone[0], Q.stone[1], Q.stone[2], Q.bronze[2], Q.bronze[3]], 20)], amb: 0.24, up: 0.28, dir: [0, -0.5, 0.6, 0.2], ao: 0.012 });
    r = K.rel(-30, -32, 30, 2);
    for (i = 0; i < 34; i++) { q = (rnd(i, 1, 128) - 0.5) * 52; K.bar(r, q * 0.55, -1 + rnd(i, 7, 128) * 2 - 2 * M.cos(q / 18), q + (rnd(i, 2, 128) - 0.5) * 9, -3 - rnd(i, 3, 128) * 16 * M.cos(q / 34), 0.9, 0.3, rnd(i, 4, 128) * 3, 2); }
    [[-4, -13], [-13, -9], [5, -11], [-19, -3], [-4, -4], [11, -3], [14, -8], [-10, -16], [2, -19], [20, -2]].forEach(function (p, n) { var j, a, l; for (j = 0; j < 6; j++) { a = j / 6 * 2 * PI + n; l = 2.7 + (j & 1) * 0.7; K.bar(r, p[0], p[1], p[0] + M.cos(a) * l, p[1] + M.sin(a) * l * 0.72 - 0.5, 0.8, 1.05, 6 + (j & 1), 1); K.bar(r, p[0] + M.cos(a) * l, p[1] + M.sin(a) * l * 0.72 - 0.5, p[0] + M.cos(a) * (l + 1.5), p[1] + M.sin(a) * (l + 1.4) * 0.72 - 0.4, 0.8, 0.2, 6, 1); } K.ball(r, p[0], p[1], 0.7, 0.7, 9, 3); });
    W.lily = K.bake(r, { luts: [0, W.L.linen, W.L.leaf, W.L.brass], amb: 0.22, up: 0.3, dir: [0.1, -0.7, 0.4, 0.3], ao: 0.03, vary: 0.1 });
    r = K.rel(0, -17, 112, 4); K.slab(r, 2, -13, 108, 14, 3, 1, 0.6); for (i = 0; i < 9; i++) K.form(r, 4 + i * 12, -11, 14 + i * 12, 0, 1, function (x, y, z) { var d = K.arch(x, y, 9 + i * 12, -0.5, 8, 10); return d < 0 ? z - 1.4 : undefined; }, 1);
    K.course(r, 0, 112, -15, 2.6, 4, 1); [1, 111].forEach(function (x) { K.tube(r, x, -14, 3, 2.4, 2.4, 4, 1); K.ball(r, x, -14.6, 2.4, 2.2, 5, 1); });
    W.pew = K.bake(r, { luts: [0, W.L.wood], amb: 0.12, up: 0.22, dir: [0.2, -0.6, 0.5, 0.24], ao: 0.02, vary: 0.16 });
  }
  function floorP() {
    W.floor = K.paint(-190, -13, 370, 56, 1.5, function (x, y, o) {
      var s = 1 + y / EYE, u = (x - 90) / s, v = M.log(s) * 6.4 + 3, k = M.floor(v), q = (v - k) * 9.4, a = u / 17 + (k & 1) * 0.5, n = M.floor(a), w = (a - n) * 17, e = M.min(w, 17 - w, q, 9.4 - q), t, c = M.abs(u);
      if (c < 19) { t = 0.3 + 0.1 * M.sin(u * 1.2) * 0.4 + (nz(x * 1.1, y * 1.6) - 0.5) * 0.18 - 0.2 * sm(6, 44, y); if (c > 16.4 && c < 17.6) K.ink(o, W.L.brass, t + 0.05, x * 2, y * 2); else K.ink(o, W.car, c > 18.3 ? 0.05 : t + (c > 14 && c < 15 ? -0.14 : 0), x * 2, y * 2); return; }
      t = 0.27 + ((n + k) & 1 ? 0.07 : -0.03) + 0.1 * (rnd(n, k, 7) - 0.5) + (e < 0.4 ? -0.16 : w < 1 || q < 0.8 ? 0.06 : 0) + (nz(x * 0.6, y * 1.4) - 0.5) * 0.12 + 0.1 * M.exp(-c / 60) * sm(16, -13, y); if (c < 21) t -= 0.12;
      K.ink(o, W.L.stone, t * (1 - 0.5 * sm(4, 46, y)), x * 2, y * 2);
    });
  }
  // ---------------------------------------------------------------- the living: stills of a body with no sword (body7_wake.js), near row and far row
  // 0 bowed, 1 head up, 2 looking at us, 3 rising, 4 standing, 5 laid down
  var POSES = [['kneel', 0], ['kneel', 1], ['idle', 1], ['idle', 2], ['idle', 3], ['death', 99]], MX = 27, MY = 50;
  function mourner(far, i) {
    var c = K.sheet(108, 108), g = c.getContext('2d'), p = POSES[i]; g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false; K.person(g, 'w_mourn', p[0], p[1], MX, MY, false);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = R.Pal.hex[Q.night[0]]; g.globalAlpha = far ? 0.5 : 0.12; g.fillRect(0, 0, 54, 54); W.m[far * 6 + i] = c;
  }
  function crowsP() {
    var i, r; W.crow = [];
    for (i = 0; i < 6; i++) {
      r = K.rel(-10, -12, 10, 4);
      if (i < 3) {
        K.bar(r, -3.4, -2.4, 1.6, -4.6, 1.7, 2, 2, 1); K.bar(r, -3, -2.6, -6.6, 0.2, 1.3, 0.8, 1, 1); K.bar(r, -0.4, -2.6, -0.8, 0, 0.3, 0.3, 1, 1); K.bar(r, 0.8, -2.8, 0.6, 0, 0.3, 0.3, 1, 1);
        if (i === 1) { K.ball(r, 4, -3.8, 1.8, 1.6, 3, 1); K.bar(r, 5, -3.6, 7.6, -2.2, 0.8, 0.2, 3, 1); } else if (i === 2) { K.ball(r, 2.2, -7.2, 1.8, 1.7, 3, 1); K.bar(r, 1.4, -7, -1, -6.4, 0.8, 0.2, 3, 1); } else { K.ball(r, 2.8, -7, 1.8, 1.7, 3, 1); K.bar(r, 3.6, -7, 6.4, -6.4, 0.8, 0.2, 3, 1); }
      } else { r.y0 = -10; K.bar(r, -4, -1, 3, -1.6, 1, 1.5, 3, 1); K.bar(r, 3, -2, 5.6, -1.6, 0.9, 0.2, 3, 1); var a = [-7, -1.5, 3][i - 3]; K.bar(r, 0, -1.6, -3.4, -1.6 + a * 0.62, 1.5, 1.2, 4, 1); K.bar(r, -3.4, -1.6 + a * 0.62, -8.4, -1.6 + a * 0.8, 1.2, 0.4, 4, 1); K.bar(r, 0.6, -1.6, 3.4, -1.6 + a * 0.7, 1.4, 1, 2, 1); K.bar(r, 3.4, -1.6 + a * 0.7, 6, -1.6 + a, 1, 0.3, 2, 1); }
      W.crow.push(K.bake(r, { luts: [0, W.L.crow], amb: 0.05, dir: [0.2, -0.8, 0.3, 0.7] }));
    }
  }
  function backs() {                                            // the pew in front of us: the backs of two kinds of hood, out of focus
    W.back = [0, 1].map(function (k) {
      var r = K.rel(-20, -2, 20, 46); K.form(r, -20, -2, 20, 46, 1, function (x, y) { var a = y < 17 ? 9.4 * M.pow(cl(y / 9 + 0.03), 0.55) * (1 - 0.18 * sm(9, 17, y)) + (y < 4 ? 0 : 0) : 7.6 + 11 * M.pow(cl((y - 17) / 13), 0.6), u = (x - (y < 9 ? (9 - y) * 0.28 * (k ? 1 : -0.7) : 0)) / a; if (y < 0 || u * u > 1) return OUT; return a * M.sqrt(1 - u * u) + 0.9 * M.sin(x * (y < 17 ? 0.7 : 0.55) + (y < 17 ? y * 0.2 : 0)) + (y > 15 && y < 19 ? -1.6 : 0); });
      return K.blur(K.bake(r, { luts: [0, K.lut([Q.night[0], Q.night[0], Q.night[1], Q.violet[0], Q.wood[1], Q.wood[2]], 24)], amb: 0.06, dir: [0.1, -0.95, 0.16, 0.62], ao: 0.004 }), 1.4);
    });
    W.vig = K.paint(0, 0, 1, 64, 1, function (x, y, o) { o[0] = 7; o[1] = 6; o[2] = 13; o[3] = M.pow(y / 64, 1.3) * 0.9; });
    W.g = [Q.gold[3], Q.gold[4], Q.night[4]].map(function (c, i) { return K.glow(c, 32, 1.6); });
  }
  var STEPS = [lutsOf, function () { W.car = K.lut([Q.night[0], Q.violet[0], Q.cloth[0], Q.cloth[1], Q.cloth[2]], 24); W.m = []; }, wall, drape, bier, shrouds, racks, floorP, crowsP, backs], BUILD, i0;
  for (i0 = 0; i0 < 12; i0++) STEPS.push(mourner.bind(null, i0 > 5 ? 1 : 0, i0 % 6));
  BUILD = K.painted(STEPS);

  // ================================================================ what moves
  // Who mourns: [x, feet row, parallax, ghost it stands for (-1 none), faces left]. Drawn in this order.
  var ROW = [[-58, -11, 0.7, -1, 0], [-32, -11, 0.7, -1, 0], [-8, -11, 0.7, -1, 0], [17, -11, 0.7, -1, 0], [163, -11, 0.7, -1, 1], [188, -11, 0.7, -1, 1], [212, -11, 0.7, -1, 1], [238, -11, 0.7, -1, 1],
    [-46, -4, 0.86, -1, 0], [-19, -4, 0.86, -1, 0], [6, -4, 0.86, 0, 0], [31, -5, 0.86, 1, 0], [149, -5, 0.86, 2, 1], [174, -4, 0.86, -1, 1], [199, -4, 0.86, -1, 1], [226, -4, 0.86, -1, 1]];
  var MK = [0, 0, 3, 4, 1];                                     // o.mk: a mourner among the fighters, 1 kneels, 2 rises, 3 stands, 4 looks up
  function sit(g, cv, x, y, flip, s) { g.save(); g.translate(half(x), half(y)); g.scale(flip ? -s : s, s); g.drawImage(cv, -MX, -MY, 54, 54); g.restore(); }

  // ---- the ones laid to rest stand behind you and do what you do a moment late: your own pixels, kept, in their colours
  var DEADS = ['w_ash', 'w_drowned', 'w_mirror'], EN = 24, CAP = 24000, Ec = { i: 0, t: -1, off: 0, at: null }, ECV = null, EG = null, EID = null, EU = null, ELUT = null, EW = 220, EH = 170;
  function echoes(g, t, cx, fy, a, n) {
    var i, j, q, s, to = a.flip ? 1 : -1, x, y, w, L, c, d; if (!R.Rig7 || !a.def || !a.def.hd || !R.Art.dead7) return;
    if (!Ec.at) { Ec.at = []; for (i = 0; i < EN; i++) Ec.at.push({ d: new Uint8Array(CAP), x: 0, y: 0, l: 0, u: 0, w: 0, h: 0, dir: 1, on: false, idle: false }); ECV = K.sheet(EW, EH); EG = ECV.getContext('2d'); EID = EG.createImageData(EW, EH); EU = new Uint32Array(EID.data.buffer); K.buf.begin(); ELUT = DEADS.map(function (w) { var T = R.Art.dead7[w], o = new Uint32Array(256), k; for (k = 1; k < 256; k++) o[k] = K.buf.c[T[k]]; return o; }); }
    if (t < Ec.t || t - Ec.t > 0.5) { Ec.off = to; for (i = 0; i < EN; i++) Ec.at[i].on = false; }
    if (t !== Ec.t) {
      Ec.off += M.max(-0.09, M.min(0.09, to - Ec.off)); Ec.t = t; Ec.i = (Ec.i + 1) % EN; q = Ec.at[Ec.i]; s = R.Rig7.stateOf(a); w = s.x1 - s.x0 + 1; i = s.y1 - s.y0 + 1; q.on = !a.hidden && w > 0 && w * i <= CAP && w < EW && i < EH;
      if (q.on) { for (j = 0; j < w * i; j++) q.d[j] = s.ix[j]; q.w = w; q.h = i; q.l = s.x0 - R.Rig7.X0; q.u = s.y0 - R.Rig7.Y0; q.dir = s.dir; q.x = a.x; q.y = a.y; q.idle = a.clip === 'idle' || a.clip === 'kneel' || a.clip === 'victory'; }
    }
    for (i = M.min(n, 3) - 1; i >= 0; i--) {
      q = Ec.at[(Ec.i + EN - 6 - i * 7) % EN]; if (!q.on) continue; L = ELUT[i]; d = q.d;
      for (y = 0, j = 0; y < q.h; y++) for (x = 0, c = y * EW + (q.dir < 0 ? q.w - 1 : 0); x < q.w; x++, j++, c += q.dir) EU[c] = d[j] ? L[d[j]] : 0;
      EG.putImageData(EID, 0, 0, 0, 0, q.w, q.h); g.globalAlpha = q.idle ? 0.3 : 0.5; x = q.x - cx + Ec.off * (15 + i * 12); g.drawImage(ECV, 0, 0, q.w, q.h, half(x) + (q.dir < 0 ? -q.l - q.w : q.l) / 2, half(fy + q.y - 1 - i) + q.u / 2, q.w / 2, q.h / 2); g.globalAlpha = 1;
    }
  }

  // ---- crows: they shuffle, and when o.flash strikes they go. They come back in their own time
  var Cr = { t: -1, off: [-9, -9, -9, -9, -9, -9, -9], up: false }, PERCH = [22, 46, 74, 131, 158, 55, 127], CN = 7;      // five on the beam, two on the bier itself
  function crows(g, t, o, cx, y0, fy) {
    var i, a, x, y, fr, s, im, fl = num(o.flash) > 0.55, fx;
    if (t < Cr.t) for (i = 0; i < CN; i++) Cr.off[i] = -9;
    if (fl && !Cr.up) for (i = 0; i < CN; i++) if (t - Cr.off[i] > 7) Cr.off[i] = t + i * 0.05;
    Cr.up = fl; Cr.t = t;
    for (i = 0; i < CN; i++) {
      a = t - Cr.off[i]; s = i & 1 ? 1 : -1; x = PERCH[i] - cx * (i < 5 ? 0.55 : 0.5); y = i < 5 ? y0 : fy - 56; fx = s;
      if (a >= 0 && a < 7) {                                    // away: up and out, then nothing, then a glide home
        if (a > 1.6 && a < 6.2) continue;
        if (a < 1.6) { x += s * (a * 34 + a * a * 30); y += -a * 44 + a * a * 10 + M.sin(a * 9 + i) * 3; } else { a = (7 - a) / 0.8; x += s * a * 50; y -= a * a * 34; fx = -s; }
        im = W.crow[3 + M.floor(t * 13 + i) % 3];
      } else {
        fr = K.h32(i, M.floor(t * 0.9 + i * 0.37), 131) % 7; if (i < 5) x += [0, 0, 1, 1, 2, 1, 0][K.h32(i, M.floor(t * 0.31 + i * 0.6), 132) % 7]; if (fr === 3 && M.floor(t * 6) & 1) y -= 0.5;
        im = W.crow[fr === 1 ? 1 : fr === 2 || fr === 4 ? 2 : 0]; fx = i & 1 ? -1 : 1;
      }
      g.save(); g.translate(half(x), half(y)); g.scale(fx, 1); g.drawImage(im.cv, im.x, im.y, im.w, im.h); g.restore();
    }
  }
  function smoke(g, x, y, t, i) { for (var j = 0, q; j < 14; j++) { q = K.mod(j + t * 5, 14); g.globalAlpha = 0.7 * (1 - q / 14); g.fillStyle = R.Pal.hex[Q.stone[5]]; g.fillRect(half(x + M.sin(q * 0.5 + t * 1.3 + i) * q * 0.24), half(y - q * 1.8), q < 5 ? 0.5 : 1, 1.5); } g.globalAlpha = 1; }

  function bg(g, t, cam, o) {
    var cx = num(cam && cam.x), fy = M.round(o.floorY - num(cam && cam.y)), top = num(o.top) - fy, turn = cl(num(o.turn)), end = cl(num(o.end)), laid = M.max(0, M.min(3, num(o.laid))), habit = cl(num(o.habit)), out = num(o.snuff) > 0.5, trust = num(o.trust) > 0.5, i, j, m, p, x, y, q, f, by, s, a;
    if (typeof document === 'undefined') return; if (!BUILD.ready) BUILD.prime(); g.imageSmoothingEnabled = false;
    K.put(g, W.wall, cx, fy, 0.3);
    if (!out) for (i = 0; i < 3; i++) if (laid - i < 0.5) K.light(g, W.g[0], TAPER[i] - cx * 0.4, fy - 84, 92, 84, (trust && i === M.floor(laid) ? 0.3 : 0.17) * R.Art.light6.flick(t, i * 3));      // the air round a flame
    f = 0.02 * M.sin(t * 0.5); for (i = 0; i < 2; i++) { x = (i ? 190 : -10) - cx * 0.42; g.save(); g.translate(half(x), fy); g.transform(i ? -1 : 1, 0, (i ? -1 : 1) * f * 0.3, 1, 0, 0); g.drawImage(W.drape.cv, 0, W.drape.y, W.drape.w, W.drape.h); g.restore(); }
    f = cx * 0.5; K.put(g, W.bier, cx, fy, 0.5);
    q = num(o.grave) ? 1 : cl(turn * 2); s = q < 0.75 ? W.shroud : W.empty; j = q < 0.75 ? q * 8 : 0; a = (13 - j) / 13;      // the shroud sinks flat: nobody is under it
    if (!o.grave) g.drawImage(s.cv, half(56 - f), half(fy - 55.5 - 13 * a), s.w, 13 * a + 2); else K.person(g, 'ash7', 'death', 99, 92 - f, fy - 56, false, 1);      // and then somebody is, in your cloak
    if (turn > 0.5) { j = cl(turn * 2 - 1); g.drawImage(W.fold.cv, 0, 0, 28, M.max(1, M.round(50 * j)), half(101 - f), fy - 55.5, 14, M.max(1, M.round(50 * j)) / 2); }
    for (i = 0; i < 3; i++) {                                   // three tapers, one for each ghost
      p = cl(laid - i); x = TAPER[i] - f; y = fy - 75.5; g.fillStyle = R.Pal.hex[Q.night[0]]; g.fillRect(half(x) - 0.5, y - 1.5, 1, 2); if (out) continue;
      if (trust && i === M.floor(laid)) { K.light(g, W.g[1], x, y - 7, 44, 48, 0.5); K.flame(g, x, y - 1, 2, 0, t, 60 + i, true); }      // it trusts you: its flame stands still, and gives more light
      else if (p < 0.95) { if (p < 0.4 && end < 0.5) K.light(g, W.g[1], x, y - 6, 28, 30, 0.34); K.flame(g, x, y - 1, end > 0.5 || p > 0.6 ? 0 : p > 0.25 ? 1 : 2, M.sin(t * 0.8 + i) * 0.08, t, 60 + i); }
      else smoke(g, x, y - 1, t, i);
    }
    K.ground(g, W.floor, cx, fy, EYE);
    if (!out) for (i = 0; i < 3; i++) if (laid - i < 0.5) K.light(g, W.g[0], TAPER[i] - cx * 0.86, fy + 4, 9, 44, 0.2 * R.Art.light6.flick(t, i));      // they stand in the polish too
    f = cx * 0.6;
    for (i = 0; i < 2; i++) {
      x = RX[i] - f; if (x < -40 || x > 220) continue; if (!out) K.light(g, W.g[0], x, fy - 42, 62, 56, 0.24); g.drawImage(W.rack.cv, half(x - 24), fy - 62, 48, 52);
      if (!out) for (j = 0; j < RACK.length; j++) if (end < 0.5 || j & 1) K.flame(g, x + RACK[j][0], fy + RACK[j][1] - RACK[j][2], end > 0.5 || (j + i) % 5 === 4 ? 0 : (j * 7 + i) % 3 ? 0 : 1, M.sin(t * 0.7 + j * 0.5) * 0.1, t, j + i * 20);
    }
    g.drawImage(W.lily.cv, half(58 - cx * 0.62), fy - 43, 60, 34);
    for (i = 0; i < ROW.length; i++) {
      if (i === 8) for (j = 0; j < 2; j++) { x = (j ? 158 : -88) - cx * 0.78; if (x < 184 && x > -116) g.drawImage(W.pew.cv, half(x), fy - 22, 112, 21); }
      m = ROW[i]; x = m[0] - cx * m[2]; if (x < -26 || x > 206) continue;
      q = habit * 1.7 - rnd(i, 1, 141) * 0.7; p = turn * 1.8 - rnd(i, 2, 141) * 0.8; j = q > 0.85 ? 2 : q > 0.3 || trust ? 1 : 0;
      if (p > 0.75) j = 4; else if (p > 0.3) j = 3; if (m[3] >= 0 && laid - m[3] > 0.5) j = 5; else if (end > 0.5 && j < 3) j = 0;
      g.imageSmoothingEnabled = i < 8; sit(g, W.m[j + (i < 8 ? 6 : 0)], x, fy + m[1] + (j === 0 && M.sin(t * 1.1 + i * 2.3) > 0.55 ? 0.5 : 0), m[4], i < 8 ? 0.84 : 0.94);
    }
    g.imageSmoothingEnabled = false;
    if (o.mk > 0) { p = POSES[MK[o.mk]]; K.person(g, 'w_mourn', p[0], p[1], o.mx - cx, fy, o.mf < 0); }
    if (trust && o.who && !o.who.hidden && !o.who.down) K.light(g, W.g[1], o.who.x - cx, fy + o.who.y - 30, 84, 92, 0.42);
    if (o.you && laid >= 1) echoes(g, t, cx, fy, o.you, M.floor(laid));
    if (o.hold > 0) for (i = 0; i < 2; i++) K.person(g, o.hw, 'tell_G', 3, o.hx - cx + (i ? 1 : -1) * (17 + M.round((1 - o.hold) * 26)), fy, i === 1, o.hold);      // the pallbearers
    by = top < -112 ? M.max(-122, top + 14) : top - 24; x = -cx * 0.55; g.fillStyle = R.Pal.hex[Q.night[0]]; g.fillRect(0, fy + by - 4, 180, 7); g.fillStyle = R.Pal.hex[Q.wood[0]]; g.fillRect(0, fy + by - 3.5, 180, 5); g.fillStyle = R.Pal.hex[Q.wood[2]]; g.fillRect(0, fy + by - 4, 180, 1); g.fillStyle = R.Pal.hex[Q.wood[1]]; for (i = 0; i < 9; i++) g.fillRect(half(K.mod(i * 37 + x, 330) - 60), fy + by - 1.5 + (i % 3), 24, 0.5);
    crows(g, t, o, cx, fy + by - 4, fy);
  }
  var BACKS = [-52, -20, 11, 169, 200, 232, 44, 75, 106, 137];
  function fg(g, t, cam, o) {
    var cx = num(cam && cam.x), fy = M.round(o.floorY - num(cam && cam.y)), top = num(o.top) - fy, h = (num(o.bottom) || fy + 44) - fy, turn = cl(num(o.turn)), habit = cl(num(o.habit)), i, x, y, q, side, b;
    if (typeof document === 'undefined') return; if (!BUILD.ready) BUILD.prime();
    g.imageSmoothingEnabled = true; g.drawImage(W.vig.cv, 0, fy + 3, 180, h);
    for (i = 0; i < BACKS.length; i++) {
      x = BACKS[i] - cx * 1.2; side = i < 6; if (x < -24 || x > 204) continue; q = cl(habit * 1.6 - rnd(i, 3, 142) * 0.6); b = W.back[i & 1];
      y = fy + h - 44 + (side ? 12 : 22) - q * 3 + (q < 0.5 && M.sin(t * 0.9 + i * 1.9) > 0.6 ? 0.5 : 0); if (side) y -= cl(turn * 1.5 - rnd(i, 4, 142) * 0.5) * 6;
      g.drawImage(b.cv, x - 23 + q * (x < 90 ? 2 : -2), y, 46, 55);
    }
    g.imageSmoothingEnabled = false;
    for (i = 0; i < 16; i++) {                                  // petals and candle soot, very slow
      y = top + K.mod(rnd(i, 5, 143) * 200 + t * (4 + (i % 4) * 1.5), 20 - top); x = K.mod(rnd(i, 6, 143) * 200 + M.sin(t * 0.7 + i) * 7 - cx, 200) - 10; g.fillStyle = R.Pal.hex[i % 3 ? Q.wood[4] : Q.bone[3]]; g.fillRect(half(x), half(fy + y), i % 3 ? 0.5 : 1.5, i % 3 ? 0.5 : 1);
    }
  }
  R.Art.ROOMS.wake = { bg: bg, fg: fg, prime: BUILD.prime, warm: BUILD.warm };

  // ================================================================ the light: what is left of three tapers, two racks of small flames, and the night outside
  var GOLD = [1, 0.62, 0.27], NIGHT = [0.34, 0.5, 0.9];
  R.Art.LIGHT6 = R.Art.LIGHT6 || {};
  R.Art.LIGHT6.wake = function (q, t, cx, fy, o) {
    var laid = num(o.laid), out = num(o.snuff) > 0.5, trust = cl(num(o.trust)), end = cl(num(o.end)), L = R.Art.light6, i, k, n = 0, x = 0;
    for (i = 0; i < 3; i++) { k = cl(1 - (laid - i)); n += k; x += TAPER[i] * k; } x = n > 0.1 ? x / n : 90; k = n / 3;
    q.amb = [0.44 + 0.08 * k, 0.43 + 0.05 * k, 0.62]; q.body = [0.66, 0.62, 0.74]; q.sky = [0.16 + 0.1 * k, 0.18 + 0.03 * k, 0.32];
    if (!out) {
      if (n > 0.1) L.lamp(x - cx * 0.5, fy - 82, 74 + 18 * n, (0.42 + 0.2 * n) * (1 - 0.5 * end) * L.flick(t, 1), GOLD, true);
      for (i = 0; i < 2; i++) L.lamp(RX[i] - cx * 0.6, fy - 42, 62, 0.7 * (1 - 0.55 * end) * L.flick(t, 4 + i * 3), GOLD, true);
      L.lamp(90 - cx * 0.8, fy + 6, 90, 0.3 * k, GOLD);
      if (trust > 0.05 && o.who && !o.who.hidden) L.lamp(o.who.x - cx, fy - 46, 56, 0.6 * trust, GOLD);
    } else { q.amb = [0.26, 0.28, 0.46]; q.body = [0.34, 0.36, 0.54]; }
    L.lamp(90 - cx * 0.3, fy - 118, 90, 0.4, NIGHT); L.lamp(90 - cx * 0.9, fy - 10, 110, 0.2 + 0.12 * laid / 3, NIGHT);
    q.fog = 0.34; q.fogH = 24; q.fogV = 4; q.fogC = [0.28 + 0.08 * k, 0.24 + 0.03 * k, 0.34]; q.lift = [0.012, 0.007, 0.022]; q.sat = 1.02; q.con = 1.08; q.bloom = 0.6; q.wide = 0.5; q.vig = 0.66; q.grain = 0.02;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
