// SHOW ME MY RIVAL - place 4 of the seventh fight: THE STILL WATER (ART7.md). Black water without a shore, a moon that fills
// the sky and lies in the water a second time, and everyone who died here standing in rows. The two of them fight between
// the moon and its reflection, so both read as shapes.
//
// The sky, the moon and the far rows are put together once a frame in a canvas of the picture's own size (SKY); the water
// shows that same canvas upside down in strips that sway, so everything that moves above also moves below.
// o.k: 0 cold moon, a shadow eats it from about 0.1, whole at 0.6, from there a thin ring of gold; swords rise from 0.8.
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, cos = M.cos, abs = M.abs, PI = M.PI, max = M.max, min = M.min;
  var HZ = -46, MX = 90, MY = -64, MR = 70, SX = 200, SH = 184, SP = 0.06;     // horizon; moon; SKY is SX wide, SH high
  var Z, C, A = null, cl, mix, smooth, rnd, vn, fbm, hex;

  // ---- paint: float values over a ramp whose steps are blended, so big soft forms do not band ----
  function buf(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function sheet(wu, hu, f) {                       // f(x, y, p) in fine px writes p.r p.g p.b p.a (a 0..1)
    var w = wu * 2, h = hu * 2, c = buf(w, h), g = c.getContext('2d'), id = g.createImageData(w, h), d = id.data, p = { r: 0, g: 0, b: 0, a: 1 }, x, y, i = 0;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++, i += 4) { p.a = 1; f(x, y, p); if (p.a > 0) { d[i] = p.r; d[i + 1] = p.g; d[i + 2] = p.b; d[i + 3] = p.a * 255; } }
    g.putImageData(id, 0, 0); return c;
  }
  // the same for soft things: painted at a quarter of the points and enlarged
  function soft(wu, hu, f) { var s = sheet(wu / 2, hu / 2, function (x, y, p) { f(x * 2 + 0.5, y * 2 + 0.5, p); }), c = buf(wu * 2, hu * 2), g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(s, 0, 0, wu * 2, hu * 2); return c; }
  function ramp(p, r, v, x, y, steps) {
    var n = r.length - 1, s = (steps || 5) * n, f = cl(v) * s, i, u, a, b;
    f = M.floor(f + 0.5 + (rnd(x, y, 7) - 0.5) * 0.8) / s * n; if (f < 0) f = 0; if (f > n) f = n;
    i = min(n - 1, M.floor(f)); u = f - i; a = R.Pal.rgb[r[i]]; b = R.Pal.rgb[r[i + 1]];
    p.r = mix(a[0], b[0], u); p.g = mix(a[1], b[1], u); p.b = mix(a[2], b[2], u);
  }

  // ---- the moon ----------------------------------------------------------------------------------
  // seas: x, y, rx, ry, depth;  great craters: x, y, r, brightness of the rays
  var SEA = [[-0.42, -0.34, 0.3, 0.24, 1], [-0.12, -0.5, 0.24, 0.15, 0.85], [-0.56, 0.02, 0.24, 0.3, 0.8], [-0.22, -0.02, 0.2, 0.16, 0.6], [0.26, -0.2, 0.2, 0.16, 0.95], [0.5, 0.04, 0.17, 0.18, 0.75], [0.76, -0.16, 0.09, 0.13, 0.8], [0.18, 0.02, 0.15, 0.1, 0.5], [-0.3, 0.36, 0.15, 0.1, 0.5]];
  var BIG = [[0.36, -0.6, 0.05, 1], [-0.3, -0.12, 0.045, 0.45], [-0.62, -0.26, 0.03, 0.4], [0.44, 0.3, 0.09, 0], [0.62, 0.12, 0.06, 0], [-0.05, 0.3, 0.1, 0], [0.26, 0.68, 0.085, 0], [-0.46, 0.6, 0.095, 0.1], [0.02, -0.76, 0.07, 0], [0.1, 0.5, 0.06, 0.35], [-0.02, 0.1, 0.045, 0], [0.32, 0.12, 0.04, 0.2], [-0.72, 0.36, 0.06, 0]];
  function craters(H, w) {
    var list = BIG.slice(), i, a, r, q, x, y, d, c, e, n;
    for (i = 0; i < 300; i++) { a = rnd(i, 1, 41) * PI * 2; r = M.sqrt(rnd(i, 2, 41)) * 0.97; x = cos(a) * r; y = sin(a) * r; if (sea(x, y) > 0.4 && i % 5) continue; list.push([x, y, 0.009 + M.pow(rnd(i, 3, 41), 4) * 0.055, 0]); }
    for (i = 0; i < list.length; i++) {
      q = list[i]; d = M.sqrt(max(0.05, 1 - q[0] * q[0] - q[1] * q[1])); c = M.hypot(q[0], q[1]) || 1; n = M.ceil(q[2] * 2.1 * w / 2);
      for (y = -n; y <= n; y++) for (x = -n; x <= n; x++) {
        a = x / (w / 2); r = y / (w / 2); e = (a * q[0] + r * q[1]) / c; r = (-a * q[1] + r * q[0]) / c; e = M.hypot(e / max(0.3, d), r) / q[2] * (0.88 + 0.26 * vn(M.atan2(y, x) * 1.6 + 9, i * 3.7, 42));   // flattened towards the limb
        if (e > 2.1) continue;
        a = e < 1 ? -0.7 + 1.55 * e * e : 0.85 * M.exp(-(e - 1) * 2.6); if (q[2] > 0.05 && e < 0.22) a += 0.7 * (1 - e / 0.22);
        r = M.round((q[1] + 1) * w / 2) + y;
        if (r >= 0 && r < w) { e = M.round((q[0] + 1) * w / 2) + x; if (e >= 0 && e < w) H[r * w + e] += a * M.pow(q[2], 0.8) * (q[2] > 0.028 ? 9 : 6.5); }
      }
    }
  }
  function sea(x, y) {
    var i, q, v = 0, wx = x + (vn(x * 5 + 9, y * 5, 31) - 0.5) * 0.2 + (vn(x * 17, y * 17 + 5, 33) - 0.5) * 0.08, wy = y + (vn(x * 5, y * 5 + 9, 32) - 0.5) * 0.2 + (vn(x * 17 + 7, y * 17, 34) - 0.5) * 0.08, d;
    for (i = 0; i < SEA.length; i++) { q = SEA[i]; d = M.hypot((wx - q[0]) / q[2], (wy - q[1]) / q[3]); d = (1 - smooth(0.8, 1.1, d)) * q[4]; if (d > v) v = d; }
    return v;
  }
  function moons() {
    var w = MR * 4, wh = M.ceil(w * 0.65), H = new Float32Array(w * w), V = new Float32Array(w * w), x, y, i, u, v, d, s, r, a, q, k;
    craters(H, w);
    for (y = 0; y < wh; y++) for (x = 0; x < w; x++) { u = (x + 0.5) / w * 2 - 1; v = (y + 0.5) / w * 2 - 1; if (u * u + v * v < 1.02) H[y * w + x] += (fbm(u * 16, v * 16, 51, 3) - 0.5) * 0.9; }
    for (y = 0; y < wh; y++) for (x = 0; x < w; x++) {      // what lies below the horizon is never seen
      u = (x + 0.5) / w * 2 - 1; v = (y + 0.5) / w * 2 - 1; d = u * u + v * v; if (d > 1.02) continue; i = y * w + x;
      s = sea(u, v); a = 0.76 + (fbm(u * 3.2 + 4, v * 3.2, 52, 5) - 0.5) * 0.52 - s * (0.17 + 0.25 * fbm(u * 5, v * 5, 53, 3)) - (u * 0.07 + v * 0.05);
      for (k = 0; k < BIG.length; k++) if (BIG[k][3]) {                          // rays: thrown dust, long and uneven
        q = BIG[k]; r = M.hypot(u - q[0], v - q[1]); if (r < q[2]) { a += 0.07 * q[3]; continue; }
        a += q[3] * 0.2 * M.pow(vn((u - q[0]) / (r + 0.001) * 3.1 + 20, (v - q[1]) / (r + 0.001) * 3.1 + 20 + k * 7, 54), 3) * max(0, 1 - r / (0.75 * q[3] + 0.1)) * 1.7 * (1 - 0.6 * s) + q[3] * 0.13 * max(0, 1 - r / (q[2] * 2.6));
      }
      a += (x && y ? H[i] * 2 - H[i - 1] - H[i - w] : 0) * 0.27 * (1 - s * 0.4);
      a -= 0.2 * M.pow(d, 3.2);                                                   // the limb turns away
      V[i] = a;
    }
    A.m0 = big(C.moon, 0); A.m1 = big(C.dark, 1);
    function big(rp, dark) {
      return sheet(MR * 2, MR * 2, function (X, Y, p) {
        var u = (X + 0.5) / w * 2 - 1, v = (Y + 0.5) / w * 2 - 1, d = M.hypot(u, v); if (d > 1 || Y >= wh) { p.a = 0; return; }
        var q = V[Y * w + X];
        if (dark) q = 0.1 + (q - 0.5) * 0.5 + 0.55 * M.pow(d, 7); else q -= 0.16 * smooth(0.0, 0.75, v);
        ramp(p, rp, dark ? q : min(0.84, q), X, Y, 6); p.a = cl((1 - d) * w / 2);
      });
    }
  }

  // ---- the sky -----------------------------------------------------------------------------------
  // screen-sized plus the moon's little travel; origin: x = -20, y = HZ - SH
  function skies() {
    var w = 220, cx = (MX + 20) * 2, cy = (MY - HZ + SH) * 2;
    function sky(rp, gold) {
      return soft(w, SH, function (X, Y, p) {
        var d = M.hypot(X - cx, Y - cy) / (MR * 2), f = Y / (SH * 2), v, n;
        v = 0.05 + 0.2 * M.pow(f, 2.2) + 0.1 * M.pow(f, 9);
        if (gold) v = v * 0.8 + 0.42 * M.exp(-max(0, d - 1) * 4.2) * (0.75 + 0.5 * vn(M.atan2(Y - cy, X - cx) * 5 + 30, d * 0.7, 61)) + 0.1 * M.exp(-max(0, d - 1) * 1.6);
        else v += 0.36 * M.exp(-max(0, d - 1) * 3.4) + 0.12 * M.exp(-max(0, d - 1) * 1.1) + 0.045 * M.exp(-M.pow((d - 1.5) / 0.05, 2));
        n = fbm(X / 170, Y / 60, 62, 4); v += (n - 0.5) * 0.1 * (0.4 + f);
        ramp(p, rp, v, X, Y, 8);
      });
    }
    A.sky0 = sky(C.sky, 0); A.sky1 = sky(C.gsky, 1);
    // veils of cloud: one middle tone, so they shine on the dark and shade the moon. It repeats after 360 units.
    A.veil = soft(360, 96, function (X, Y, p) {
      var a = X / 720, w1, y = Y / 192, v, e;
      function t(s, fx, fy) { var b = smooth(0.8, 1, a); return mix(fbm(a * fx, Y / fy, s, 4), fbm((a - 1) * fx, Y / fy, s, 4), b); }
      w1 = t(71, 9, 40); v = t(73, 7, 9 + 0) * 0.62 + w1 * 0.38; e = smooth(0, 0.2, y) * smooth(1, 0.72, y);
      v = smooth(0.53, 0.72, v) * e; p.a = v * 0.62; ramp(p, C.veil, 0.25 + v * 0.75, X, Y, 6);
    });
    A.bank = soft(360, 26, function (X, Y, p) {      // the mist that lies on the horizon
      var a = X / 720, b = smooth(0.8, 1, a), y = Y / 52, v = mix(fbm(a * 14, y * 1.6, 75, 4), fbm((a - 1) * 14, y * 1.6, 75, 4), b);
      p.a = cl(smooth(0, 0.75, y) * (0.35 + v * 1.1) - (1 - y) * 0.35) * smooth(1, 0.8, y) * 0.8; ramp(p, C.veil, 0.35 + v * 0.5, X, Y, 6);
    });
  }
  function dawns() {
    A.dawn = soft(220, 70, function (X, Y, p) {
      var y = 1 - Y / 140, x = (X - 220) / 220, v = (M.exp(-y * 5.6) + 0.34 * (1 - y)) * (0.75 + 0.35 * fbm(X / 60, Y / 9, 77, 3)) * (1 - 0.45 * x * x);
      p.a = cl(v * 1.15 * smooth(1, 0.7, y)); ramp(p, C.dawn, v * 0.95, X, Y, 8);
    });
  }
  function paths() {                                  // gold light lying on the black water, torn into flat pieces
    A.path = sheet(180, 78, function (X, Y, p) {
      var y = Y / 156, x = (X - 180) / 180, v = M.exp(-x * x * 3.4) * (0.62 - 0.36 * y), n = fbm(X / (26 + 60 * y), Y / (1.6 + 3 * y), 78, 3);
      p.a = cl(v * smooth(0.3, 0.72, n) * 0.95) * smooth(0, 0.08, y) * smooth(1, 0.8, y); if (p.a > 0) ramp(p, C.dawn, 0.12 + v * 0.5 + (n - 0.5) * 0.7, X, Y, 5);
    });
  }
  function glow() {                                   // the ring of gold: a bright thread that thickens at one place, and its light
    var w = MR * 2 + 60, c = w, R2 = MR * 2;
    return sheet(w, w, function (X, Y, p) {
      var dx = X + 0.5 - c, dy = Y + 0.5 - c, d = M.hypot(dx, dy) - R2, a = M.atan2(dy, dx), th = 1.4 + 2.2 * M.pow(max(0, cos(a + 0.75)), 5) + 0.9 * vn(a * 9 + 40, 1, 81), v;
      if (d < -30 || d > 58) { p.a = 0; return; }
      v = abs(d + 0.6) < th ? 1 - abs(d + 0.6) / th * 0.35 : 0;
      if (v > 0) { ramp(p, C.gold, 0.72 + v * 0.28, X, Y, 6); p.a = cl((th - abs(d + 0.6)) * 1.2); if (p.a > 0.6) return; }
      ramp(p, C.gold, 0.62, X, Y, 6); v = d > 0 ? M.exp(-d / 9) * 0.6 + M.exp(-d / 26) * 0.2 * cl(1 - d / 58) : M.exp(d / 6) * 0.4; p.a = max(p.a < 1 ? p.a : 0, v * cl(1 - d / 58));
    });
  }

  // ---- the dead ----------------------------------------------------------------------------------
  // row: parallax, feet, height, spacing, how many each way
  var ROW = [{ p: 0.1, y: HZ + 0.5, h: 10, n: 23 }, { p: 0.17, y: HZ + 2, h: 16, n: 21 }, { p: 0.28, y: HZ + 6, h: 26, n: 13 }, { p: 0.42, y: HZ + 12, h: 39, n: 7 }], SLOT = [];
  function slots() {
    var r, i, q, sp, x, s, k;
    for (r = 0; r < 4; r++) {
      q = ROW[r]; sp = (180 + 300 * q.p) / q.n;
      for (i = 0; i < q.n; i++) {
        x = 90 + (i - (q.n - 1) / 2) * sp + (rnd(i, r, 9) - 0.5) * sp * (r > 1 ? 1.05 : 0.8); if (r === 2) x += x < 90 ? -9 : 9; if (r === 3) x += x < 90 ? -20 : 20;
        s = { r: r, x: x, h: q.h * (0.8 + rnd(i, r, 11) * 0.34), i: i, v: M.floor(rnd(i, r, 12) * 5), o: abs(x - 90) * (1.2 - r * 0.12) + [26, 10, 16, 34][r] + rnd(i, r, 13) * 26, d: rnd(i, r, 14) };
        if (r === 2 && i === 6) { s.x = 91; s.h = 26; s.o = -9; s.v = 0; }          // the first of them stands alone before the moon
        SLOT.push(s);
      }
    }
    SLOT.push({ r: 9, o: 30, x: 0 }, { r: 9, o: 62, x: 1 });
    SLOT.sort(function (a, b) { return a.o - b.o; });
    for (k = 0; k < SLOT.length; k++) SLOT[k].k = k;
  }
  // half widths of the figure over its height, 0 the tip of the hood .. 1 the water; in parts of its height
  var HV = [0, 0.03, 0.08, 0.14, 0.19, 0.225, 0.27, 0.34, 0.5, 0.72, 1], HW = [0.014, 0.05, 0.084, 0.102, 0.105, 0.112, 0.142, 0.176, 0.186, 0.2, 0.236];
  function wid(v) { var i = 0; while (i < 9 && HV[i + 1] < v) i++; v = cl((v - HV[i]) / (HV[i + 1] - HV[i])); return mix(HW[i], HW[i + 1], v * v * (3 - 2 * v)); }
  function figure(d, W, H, ox, oy, s, rp, lit, turn) {   // into RGBA bytes; ox, oy = fine px of the sheet's corner
    var h = s.h * 2, X, Y, v, wl, wr, c, i, u, q, e, bow = [0, 1, -1, 0.6, -0.5][s.v], lean = [0, 0.02, -0.03, 0.05, 0][s.v], x0 = s.x * 2 - ox, y0 = ROW[s.r].y * 2 - oy, p = { r: 0, g: 0, b: 0 }, to = s.x < 90 ? 1 : -1, det = s.r > 1, sd = s.i * 31 + s.r * 7;
    for (Y = 0; Y < h; Y++) {
      v = Y / h; e = v < 0.24 ? (0.24 - v) / 0.24 : 0; c = x0 + bow * e * e * h * 0.05 + lean * (1 - v) * h * 0.4;
      u = wid(v) * h; wl = u * (0.92 + 0.3 * rnd(sd, 1, 15) * smooth(0.3, 1, v)) + (det ? (vn(Y / 7, sd, 16) - 0.5) * 2.4 * smooth(0.35, 0.6, v) : 0); wr = u * (0.92 + 0.3 * rnd(sd, 2, 15) * smooth(0.3, 1, v)) + (det ? (vn(Y / 7, sd + 3, 16) - 0.5) * 2.4 * smooth(0.35, 0.6, v) : 0);
      for (X = M.round(c - wl); X <= M.round(c + wr); X++) {
        i = M.round(y0 - h + Y); if (X < 0 || X >= W || i < 0 || i >= H) continue; i = (i * W + X) * 4;
        u = X < c ? (X - c) / (wl || 1) : (X - c) / (wr || 1); q = 0.3 + 0.12 * v;
        if (det) {
          q += (vn(u * 3.4 + sd, v * 2.2 + u * 0.8, 17) - 0.5) * 0.42 * smooth(0.25, 0.4, v) - 0.05;                          // hanging folds
          if (v > 0.05 && v < 0.215) { e = M.hypot((u - (turn || bow * 0.1)) / 0.62, (v - 0.135) / 0.075); if (e < 1) q = 0.02; }   // nobody in the hood
          if (v > 0.22 && v < 0.27) q -= 0.1;
        }
        e = u * to;                                                                                                       // the moon comes round the edge that faces it
        if (lit && ((u * to > 0 ? wr * (to > 0) + wl * (to < 0) : wl * (to > 0) + wr * (to < 0)) * (1 - abs(u)) < (det ? 1.1 : 0.8))) q = e > 0 ? 0.98 - v * 0.35 : 0.62 - v * 0.3;
        else if (lit && Y < (det ? 2 : 1)) q = 1;
        ramp(p, rp, q, X, Y, 4); d[i] = p.r; d[i + 1] = p.g; d[i + 2] = p.b; d[i + 3] = 255;
      }
    }
  }
  function rows(n) {                                   // stand the first n of them in the water
    var r, k, q, c, i, id, s, w, h, ox, oy;
    A.n = n;
    for (r = 0; r < 4; r++) {
      q = ROW[r]; ox = -14 - 152 * q.p; w = M.ceil((208 + 304 * q.p) * 2); h = M.ceil(q.h * 1.12 + 2) * 2; ox = M.round(ox) * 2; oy = q.y * 2 - h;
      if (!q.cv) { q.cv = buf(w, h); q.cg = buf(w, h); q.gg = q.cg.getContext('2d'); q.g = q.cv.getContext('2d'); q.id = q.g.createImageData(w, h); q.ox = ox / 2; q.oy = oy / 2; q.w = w / 2; q.hh = h / 2; }
      for (c = 0; c < 2; c++) {
      id = q.id; id.data.fill(0);
      for (k = 0; k < SLOT.length && k < n; k++) { s = SLOT[k]; if (s.r === r) figure(id.data, w, h, ox, oy, s, c ? C.gsoul[r] : C.soul[r], r > 0); }
      for (k = 0; k < h; k++) if (k > h * 0.55) for (s = 0; s < w; s++) { i = (k * w + s) * 4 + 3; if (id.data[i]) id.data[i] = 255 * (1 - 0.55 * smooth(0.55, 1, k / h)); }   // they fade into the mist at their feet
      (c ? q.gg : q.g).putImageData(id, 0, 0);
      }
    }
  }
  function nears(c1, c2) {                                   // two of them close behind you, out of focus
    var out = [];
    [[1, 0.6], [-1, 0.2]].forEach(function (b, j) {
      var l = Z.lay(0, -64, 40, 0, 72), h = 210, Y, w, c;
      for (Y = 0; Y < h; Y++) { w = wid(Y / h) * h * (j ? 1 : 1.12); c = 72 + (Y < 50 ? b[0] * (50 - Y) * 0.2 : 0); Z.box(l, c - w, -112 + j * 14 + Y, M.round(w * 2), 1, Z.R.night[0]); }
      Z.rim(l, b[0] * 5, -5, c1); Z.rim(l, b[0] * 2, -2, c2);
      out.push(Z.done(l, 3).cv);
    });
    return out;
  }

  // ---- the water ---------------------------------------------------------------------------------
  // skin: bands of the surface, each with its own parallax; long flat ripples, tapered, in groups
  var BAND = [[-46, -36, 0.12], [-37, -24, 0.34], [-25, -8, 0.64], [-9, 10, 1], [8, 34, 1.42]];
  function skin(b, j, light) {
    var m = 14 + 152 * b[2], w = M.ceil(180 + 2 * m), h = b[1] - b[0], c = buf(w * 2, h * 2), g = c.getContext('2d'), i, n, x, y, L, T, k, s, a, e;
    n = M.round(w * h / (light ? 60 : 26) / (0.5 + j * 0.42));
    for (i = 0; i < n; i++) {
      y = 2 + rnd(i, j, 91 + light) * (h * 2 - 6); s = 1 + (b[0] + y / 2) / 46; x = rnd(i, j, 92 + light) * w * 2;
      if (vn(x / (90 * s + 12), (y + b[0] * 2) / (16 * s + 3), 93 + light) < (light ? 0.52 : 0.4)) continue;
      L = (10 + M.pow(rnd(i, j, 94), 2) * 60) * (0.25 + s); T = max(1, (0.6 + rnd(i, j, 95) * 2.2) * s); a = 0.35 + rnd(i, j, 96) * 0.5;
      g.fillStyle = hex[light ? C.lt : (i % 3 ? C.dk : C.dk2)]; g.globalAlpha = a * (light ? 0.42 : 0.72);
      for (k = 0; k < T; k++) { e = 1 - abs((k + 0.5) / T * 2 - 1) * 0.6; g.fillRect(M.round(x - L * e / 2 + (rnd(i, k, 97) - 0.5) * L * 0.3), M.round(y + k), M.round(L * e), 1); }
    }
    return { cv: c, x: -m, y: b[0], w: w, h: h, p: b[2] };
  }
  var STRIP = [], GX = [], GY = [], GW = [], GP = [], NG = 130;
  function water() {
    var y = 0, i, s;
    while (y < 80) { s = y < 7 ? 0.5 : y < 28 ? 1 : 1.5; STRIP.push(y, s); y += s; }
    A.dk = BAND.map(function (b, j) { return skin(b, j, 0); }); A.lt = BAND.map(function (b, j) { return skin(b, j, 1); });
    A.deep = soft(180, 80, function (X, Y, p) {      // black depth: less and less sky in it towards you and towards the sides
      var f = Y / 160, x = (X - 180) / 180; p.a = cl(0.3 * smooth(0, 0.2, f) + 0.42 * smooth(0.5, 1, f) + 0.16 * smooth(0.45, 1, abs(x)) - 0.0); ramp(p, C.deep, 0.5 - f * 0.4, X, Y, 6);
    });
    for (i = 0; i < NG; i++) { s = M.pow(rnd(i, 1, 101), 1.25); GY.push(HZ + 1 + s * 72); GX.push((rnd(i, 2, 101) + rnd(i, 3, 101) - 1) * (0.5 + 0.5 * rnd(i, 5, 101))); GW.push((0.8 + rnd(i, 4, 101) * 3) * (0.35 + s)); GP.push(rnd(i, 6, 101) * 6.3); }
  }
  // footfalls: this file keeps its own pool; the old arena still gets every call
  var RN = 8, RP = [], ri = 0, now = 0, old = R.Art.arena7ripple;
  for (var i0 = 0; i0 < RN; i0++) RP.push({ x: 0, y: 0, p: 0, t: -99 });
  R.Art.arena7ripple = function (x, y, power) {
    var r = RP[ri]; ri = (ri + 1) % RN; r.x = x; r.y = y || 0; r.p = power > 0 ? min(1.5, power) : 0.6; r.t = now;
    if (old) old(x, y, power);
  };
  function ell(g, x, y, r, w, a, c) { g.globalAlpha = a; g.strokeStyle = hex[c]; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, r, r * 0.27, 0, 0, 6.2832); g.stroke(); }
  function ring(g, x, y, r, a, bend, sx, fy) {
    var w = 1.5 + r * 0.13;
    if (r < 1 || a < 0.03) return;
    if (bend) {                                        // the water leans: inside the ring it shows another piece of sky
      g.save(); g.globalAlpha = a * 0.75; g.beginPath(); g.ellipse(x, y, r, r * 0.27, 0, 0, 6.2832); g.ellipse(x, y, max(0.1, r - w), max(0.1, (r - w) * 0.27), 0, 0, 6.2832); g.clip('evenodd');
      g.translate(0, 2 * (fy + HZ)); g.scale(1, -1); g.drawImage(A.sk, -10, fy + HZ - SH + 13, SX, SH); g.restore();
    }
    ell(g, x, y + 0.4, max(0.3, r - w * 0.7), 1, a * 0.75, C.dk); ell(g, x, y, r, 0.5 + 0.2 * a, a * 0.8, A.kg > 0.5 ? C.gl : C.wl);
  }

  function* build(z) {                                    // yields between layers: see warm() in paint7.js
    var q = z.R; Z = z; cl = Z.cl; mix = Z.mix; smooth = Z.smooth; rnd = Z.rnd; vn = Z.vn; fbm = Z.fbm; hex = R.Pal.hex;
    C = {
      moon: [q.night[2], q.steel[2], q.steel[3], q.steel[4], q.steel[5]], dark: [q.night[0], q.night[1], q.bronze[1], q.bronze[2], q.gold[2]],
      sky: [q.night[0], q.teal[0], q.teal[1], q.steel[2], q.steel[3], q.steel[4]], gsky: [q.night[0], q.bronze[0], q.bronze[1], q.bronze[2], q.gold[2], q.gold[3]],
      dawn: [q.bronze[1], q.bronze[2], q.gold[2], q.gold[3], q.gold[4]], veil: [q.teal[1], q.steel[2], q.steel[3]], gold: [q.gold[1], q.gold[2], q.gold[3], q.gold[4], q.gold[5]],
      soul: [[q.steel[1], q.steel[2]], [q.teal[1], q.steel[1], q.steel[3]], [q.night[0], q.teal[0], q.teal[1], q.steel[1], q.steel[4]], [q.night[0], q.teal[0], q.teal[1], q.steel[1], q.steel[4]]],
      gsoul: [[q.bronze[2], q.bronze[3]], [q.bronze[1], q.bronze[2], q.bronze[3]], [q.night[0], q.bronze[0], q.bronze[1], q.bronze[2], q.gold[4]], [q.night[0], q.bronze[0], q.bronze[1], q.bronze[2], q.gold[4]]],
      deep: [q.night[0], q.teal[0], q.teal[1]], dk: q.teal[0], dk2: q.night[1], lt: q.steel[3], wl: q.steel[4], gl: q.gold[4], bl: q.steel[4], bl2: q.steel[3], bl3: q.steel[2], bone: q.bone[3], bone2: q.bone[1], fl: q.ember[4], fl2: q.ember[3], wax: q.bone[2], g3: q.gold[3]
    };
    A = { n: -1, e: -1, k: 0, kg: 0, t: -9 };
    paths(); yield; moons(); yield; skies(); yield; A.ring = glow(); yield; dawns(); yield; slots(); yield; rows(66); yield;
    A.near = nears(z.R.steel[1], z.R.steel[2]); yield; A.nearg = nears(z.R.bronze[1], z.R.bronze[2]); yield; A.mask = maskArt(); yield; water(); yield;
    A.sk = buf(SX * 2, SH * 2); A.sg = A.sk.getContext('2d'); A.mc = buf(MR * 4, MR * 4); A.mg = A.mc.getContext('2d'); A.tc = buf(MR * 4, MR * 4); A.tg = A.tc.getContext('2d');
    A.sh = sheet(MR * 3, MR * 3, function (X, Y, p) { var d = M.hypot(X - MR * 3, Y - MR * 3); p.r = p.g = p.b = 0; p.a = 1 - smooth(MR * 3 - 26, MR * 3 - 1, d) ; });
  }

  // what the moon looks like now; only repainted while the shadow moves
  function eclipse(e) {
    var g = A.mg, u = 1 - smooth(0.05, 0.66, e), d = u * 2.62 * MR * 2;
    A.e = e; g.clearRect(0, 0, MR * 4, MR * 4); g.drawImage(A.m1, 0, 0);
    if (e < 0.7) {
      g = A.tg; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, MR * 4, MR * 4); g.drawImage(A.m0, 0, 0);
      g.globalCompositeOperation = 'destination-out'; g.drawImage(A.sh, M.round(-MR + d * 0.86), M.round(-MR - d * 0.5)); A.mg.drawImage(A.tc, 0, 0);
    }
  }
  function wrap(g, cv, w, h, x, y) { x = x % w; if (x > 0) x -= w; x = Z.half(x); g.drawImage(cv, x, y, w, h); if (x + w < SX) g.drawImage(cv, x + w, y, w, h); }
  function compose(t, cx) {                            // SKY: x + 10, y from HZ - SH
    var g = A.sg, mx = Z.half(-cx * SP), y0 = SH - HZ, r, q, b = 1 + 0.02 * sin(t * 1.3);
    g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.drawImage(A.sky0, mx - 10, 0, 220, SH); if (A.kd > 0.01) { g.globalAlpha = A.kd; g.drawImage(A.sky1, mx - 10, 0, 220, SH); g.globalAlpha = 1; }
    g.drawImage(A.mc, 10 + MX - MR + mx, y0 + MY - MR, MR * 2, MR * 2);
    if (A.kg > 0.01) { g.globalAlpha = min(1, A.kg * b); r = MR * 2 + 60; g.drawImage(A.ring, 10 + MX - r / 2 + mx, y0 + MY - r / 2, r, r); g.globalAlpha = 1; }
    if (A.kd > 0.01) { g.globalAlpha = A.kd * (0.7 + 0.3 * A.kg); g.drawImage(A.dawn, mx - 10, y0 + HZ - 70, 220, 70); }
    g.globalAlpha = 1 - 0.55 * A.kd; wrap(g, A.veil, 360, 96, t * 1.1 - cx * 0.08, y0 - 142);
    g.globalAlpha = 1 - 0.6 * A.kd; wrap(g, A.bank, 360, 26, -t * 1.7 - cx * 0.1 - 90, y0 + HZ - 24); g.globalAlpha = 1;
    for (r = 0; r < 2; r++) { q = ROW[r]; stand(g, q, Z.half(10 + q.ox - cx * q.p), y0 + q.oy); blades(g, r, 10 - cx * q.p, y0, t); }
  }
  function stand(g, q, x, y) { if (A.kd < 0.99) g.drawImage(q.cv, x, y, q.w, q.hh); if (A.kd > 0.01) { g.globalAlpha = A.kd; g.drawImage(q.cg, x, y, q.w, q.hh); g.globalAlpha = 1; } }
  // Swords, point down in front of them; near the end they lift them before the face, one after another.
  function blades(g, r, x0, y0, t) {
    var k, s, q = ROW[r], n = min(A.n, SLOT.length), u, x, h, y, w = r === 3 ? 1 : 0.5, L, lit;
    for (k = 0; k < n; k++) {
      s = SLOT[k]; if (s.r !== r) continue; x = Z.half(s.x + x0); if (x < -4 || x > SX) continue;
      h = s.h; u = smooth(0, 1, A.up * 1.7 - s.d * 0.7); L = h * 0.5; y = Z.half(y0 + q.y - h * mix(0.5, 0.78, u)); lit = A.kg > 0.5;
      if (u < 0.5) {
        g.globalAlpha = r < 2 ? 0.5 : 0.75; g.fillStyle = hex[lit ? C.g3 : r < 2 ? C.lt : C.bl3]; g.fillRect(x, y, w, Z.half(L * (1 - u)));
        if (r > 1) { g.fillStyle = hex[lit ? C.gl : C.bl2]; g.globalAlpha = 0.6 + 0.4 * sin(t * 0.7 + s.x); g.fillRect(x, y + 0.5, 0.5, Z.half(L * 0.3)); }
      } else {
        g.globalAlpha = 1; g.fillStyle = hex[lit ? C.g3 : C.bl2]; g.fillRect(x, Z.half(y - L * u * 1.05), w, Z.half(L * u * 1.05));
        if (lit) { g.fillStyle = hex[C.gl]; g.fillRect(x, Z.half(y - L * u * (0.55 + 0.5 * abs(sin(t * 0.8 + s.d * 9)))), w, Z.half(h * 0.1)); }
      }
      if (r > 1) { g.globalAlpha = 1; g.fillStyle = hex[lit ? C.g3 : C.bl3]; g.fillRect(x - (r === 3 ? 1.5 : 1), y, r === 3 ? 4 : 2.5, 0.5); g.fillStyle = hex[C.dk2]; g.fillRect(x, Z.half(y + (u < 0.5 ? -h * 0.055 : 0.5)), w, Z.half(h * 0.055)); }
    }
    g.globalAlpha = 1;
  }

  var HEAD = [0, 0.027, -0.03, 0.03, -0.01];
  // One of them turns to look: the hood was empty, and then there is a face in it.
  function look(g, t, cx, fy) {
    var c = 7.5, n = M.floor(t / c), u = t / c - n, k, s, i, x, y, w, h, q, j, z;
    u = smooth(0.1, 0.2, u) * smooth(0.62, 0.5, u); if (u < 0.05 || A.n < 1) return;
    for (i = 0; i < 9; i++) {
      s = SLOT[M.floor(rnd(n, i, 121) * min(A.n, SLOT.length))]; if (s.r !== 2 && s.r !== 3) continue;
      q = ROW[s.r]; x = s.x - cx * q.p; if (x < 18 || x > 162) continue;
      for (j = 0, k = 0; j < A.n && s.r === 2; j++) { z = SLOT[j]; if (z.r === 3 && abs(z.x - cx * ROW[3].p - x) < 11) k = 1; }   // not one who stands behind another
      if (s.r === 2 && k) continue;
      k = HEAD[s.v]; y = fy + q.y - s.h * 0.905; w = s.h * 0.075; h = s.h * 0.115; x = Z.half(x + k * s.h - w / 2 + (s.x < 90 ? -1 : 1) * (1 - u) * w * 0.8); w = max(0.5, Z.half(w * u));
      g.globalAlpha = 0.85; g.fillStyle = hex[A.kd > 0.5 ? C.g3 : C.wax]; g.fillRect(x, Z.half(y), w, Z.half(h * 0.7)); g.fillStyle = hex[C.bone2]; g.fillRect(x + 0.5, Z.half(y + h * 0.7), max(0.5, w - 1), 0.5);
      g.fillStyle = hex[C.dk2]; if (w > 1) { g.fillRect(x + 0.5, Z.half(y + h * 0.28), 0.5, 0.5); g.fillRect(x + w - 1, Z.half(y + h * 0.28), 0.5, 0.5); }
      g.globalAlpha = 1; return;
    }
  }

  // small lights on the water: x, y, parallax, 1 candle / 2 mask
  var FLOAT = [[34, -30, 0.35, 1], [141, -26, 0.43, 1], [-22, -27, 0.41, 1], [214, -20, 0.56, 1], [66, 13, 1.28, 2], [128, 19, 1.42, 1], [-60, 15, 1.33, 1], [262, 12, 1.26, 2], [-150, 9, 1.2, 2], [330, 17, 1.37, 1]];
  function floats(g, t, cx, fy) {
    var i, q, x, y, s, f;
    for (i = 0; i < FLOAT.length; i++) {
      q = FLOAT[i]; x = Z.half(90 + (q[0] - 90) - cx * q[2] + sin(t * 0.21 + i) * 3); if (x < -8 || x > 188) continue; s = q[2] > 1 ? 1 : 0.5; y = Z.half(fy + q[1] + sin(t * 0.7 + i * 2) * 0.5);
      if (q[3] === 1) {
        f = 0.8 + 0.2 * sin(t * 11 + i) * sin(t * 7.3 + i * 3);
        g.fillStyle = hex[C.dk2]; g.globalAlpha = 0.8; g.fillRect(x - 3 * s, y, 7 * s, s); g.globalAlpha = 1; g.fillStyle = hex[C.bone2]; g.fillRect(x - 2 * s, y - s, 5 * s, s); g.fillStyle = hex[C.wax]; g.fillRect(x - s, y - 4 * s, 2.5 * s, 3 * s);
        g.fillStyle = hex[C.fl2]; g.fillRect(x - s * 0.5, y - 7 * s, 1.5 * s, 3 * s); g.fillStyle = hex[C.fl]; g.fillRect(x, y - (7.5 + f) * s, s * 0.5, 3 * s); g.fillRect(x - s * 0.5, y - 6 * s, s * 1.5, 1.5 * s);
        for (f = 0; f < 5; f++) { g.globalAlpha = 0.5 - f * 0.09; g.fillStyle = hex[C.fl2]; g.fillRect(Z.half(x - 0.5 * s + sin(t * 2 + f * 1.7) * f * 0.35 * s), y + (2 + f * 2) * s, (2 + (f & 1)) * s, s); } g.globalAlpha = 1;
      } else {
        g.drawImage(A.mask, x - 6, y - 5, 12, 9);
      }
    }
  }
  function maskArt() {                                 // a face of porcelain, half under, mended once
    return sheet(12, 9, function (X, Y, p) {
      var x = X - 11.5, y = Y - 6.5, c = 0.94, n = 0.34, w = Y > 10, u, v, d, e;
      if (w) y = 7 - (y - 3.5) * 1.3 - 3; u = (x * c + y * n) / 9.5; v = (y * c - x * n) / 6.8; d = u * u + v * v * (u > 0 ? 1.25 : 1); if (d > 1) { p.a = 0; return; }
      e = 0.95 - 0.55 * smooth(-0.6, 0.9, v + u * 0.35) - 0.25 * d * d; if (abs(v - 0.05) < 0.12 && u < 0.2) e += 0.1;
      ramp(p, [C.dk2, C.bone2, C.wax, C.bone], e, X, Y, 3);
      if (M.hypot((u + 0.12) / 0.13, (v + 0.46) / 0.27) < 1 || M.hypot((u + 0.12) / 0.13, (v - 0.36) / 0.25) < 1 || abs(u - 0.58) < 0.05 && abs(v + 0.05) < 0.28) ramp(p, [C.dk2, C.dk], 0, X, Y, 1);
      if (abs(u - 0.32 - v * 0.35 - 0.08 * sin(v * 9)) < 0.055 && v < 0.35) ramp(p, [C.g3, C.gl], 0.8, X, Y, 1);
      if (w) p.a = 0.4 * (1 - (Y - 11) / 7) * (Y & 1 ? 1 : 0.5); else if (Y === 10) { ramp(p, [C.dk2, C.dk], 0, X, Y, 1); p.a = 0.8; }
    });
  }

  function back(g, t, cx, fy, o) {
    var dt = t - A.t, k = cl(o.k || 0), i, j, y, s, d, r, q, x, w, a, n = o.souls === undefined || o.souls === null ? 24 : max(0, min(66, o.souls | 0)), hz = fy + HZ, bot = (o.bottom || fy + 44) - hz, f, mx;
    if (dt < 0 || dt > 0.5) { A.k = k; for (i = 0; i < RN; i++) RP[i].t = -99; } else A.k += (k - A.k) * min(1, dt * 1.1);     // the shadow moves, it does not jump
    A.t = now = t;
    A.kd = smooth(0.42, 0.64, A.k); A.kg = smooth(0.52, 0.8, A.k); A.up = smooth(0.8, 0.97, A.k);
    if (n !== A.n) rows(n);
    if (A.e < 0 || abs(A.k - A.e) > 0.003 || (A.k === k && A.e !== k)) eclipse(A.k);
    g.imageSmoothingEnabled = false;
    compose(t, cx);
    if (fy > SH - HZ) { g.fillStyle = hex[Z.R.night[0]]; g.fillRect(0, 0, 180, fy); }
    g.drawImage(A.sk, -10, hz - SH, SX, SH);
    // the mirror
    for (i = 0; i < STRIP.length; i += 2) {
      y = STRIP[i]; s = STRIP[i + 1]; if (y > bot) break; f = y / 80;
      d = sin(y * (1.05 - f * 0.62) - t * 0.9) * (0.35 + f * 2.6) + sin(y * 0.31 + t * 0.5) * f * 2.4; d = Z.half(d);
      j = SH - s - y * 0.93 + sin(y * 0.8 - t * 0.7) * f * 3.2; if (j > SH - s) j = SH - s; j = M.round(j * 2);
      g.drawImage(A.sk, 0, j, SX * 2, s * 2, d - 10, hz + y, SX, s);
    }
    g.drawImage(A.deep, 0, hz, 180, 80);
    // the two nearer rows stand in it and are mirrored at their own feet
    for (r = 2; r < 4; r++) {
      q = ROW[r]; x = Z.half(q.ox - cx * q.p);
      for (i = 0; i < 13; i++) {
        s = 1 + (i > 4 ? 0.5 : 0) + (i > 8 ? 0.5 : 0); y = i + max(0, i - 5) * 0.5 + max(0, i - 9) * 0.5; if (y + s > q.hh) break; g.globalAlpha = 0.62 * (1 - i / 14);
        g.drawImage(A.kd > 0.5 ? q.cg : q.cv, 0, (q.hh - y - s) * 2, q.w * 2, s * 2, x + Z.half(sin(i * 1.3 - t * 1.1 + r) * i * 0.13), fy + q.y + y, q.w, s);
      }
      g.globalAlpha = 1;
    }
    for (i = 0; i < 5; i++) {
      q = A.dk[i]; g.globalAlpha = 0.85 + 0.15 * sin(t * 0.6 + i * 2); g.drawImage(q.cv, Z.half(q.x - cx * q.p + sin(t * 0.16 + i) * 3), fy + q.y, q.w, q.h);
      q = A.lt[i]; g.globalAlpha = (0.6 + 0.4 * sin(t * 0.8 + i * 1.7)) * (1 - 0.65 * A.kd); g.drawImage(q.cv, Z.half(q.x - cx * q.p - sin(t * 0.13 + i * 2) * 5), fy + q.y, q.w, q.h);
    }
    g.globalAlpha = 1;
    for (r = 2; r < 4; r++) { q = ROW[r]; stand(g, q, Z.half(q.ox - cx * q.p), fy + q.oy); blades(g, r, -cx * q.p, fy, t); }
    look(g, t, cx, fy);
    // the moon's path
    if (A.kd > 0.01) { g.globalAlpha = A.kd * (0.6 + 0.4 * A.kg); g.drawImage(A.path, Z.half(MX - 90 - cx * SP), hz + 2, 180, 78); g.globalAlpha = 1; }
    mx = MX - cx * SP;
    for (i = 0; i < NG; i++) {
      a = sin(t * (0.6 + (i % 7) * 0.11) + GP[i]); if (a < (A.kg > 0.5 ? -0.25 : 0.1)) continue; a = max(0.12, a); y = GY[i]; f = (y - HZ) / 72;
      w = Z.half(GW[i] * a); x = mx + GX[i] * (A.kg > 0.5 ? 74 : 62) + sin(t * 0.3 + i) * 2; if (w < 0.5) continue;
      g.globalAlpha = 0.35 + a * 0.5; g.fillStyle = hex[A.kg > 0.5 ? (i % 3 ? C.g3 : C.gl) : A.kd > 0.6 ? C.bl2 : i % 4 ? C.wl : Z.R.steel[5]]; g.fillRect(Z.half(x - w), Z.half(fy + y), w * 2, 0.5); if (f > 0.4 && w > 2) g.fillRect(Z.half(x - w * 0.45), Z.half(fy + y) + 0.5, w, 0.5);
    }
    g.globalAlpha = 1;
    floats(g, t, cx, fy);
    for (i = 0; i < 5; i++) {                            // where a drop has let go of the water
      f = (t * 0.13 + i * 0.37) % 1; j = M.floor(t * 0.13 + i * 0.37); y = -30 + rnd(i, j, 111) * 50; x = 20 + rnd(i, j, 112) * 140; ring(g, x, fy + y, f * 13 * (1 + y / 46), (1 - f) * 0.45, 0, 0, fy);
    }
    for (i = 0; i < RN; i++) {
      r = RP[i]; a = t - r.t; d = 1.7 + r.p; if (a < 0 || a > d) continue; s = 1 + r.y / 46; x = 90 + (r.x - 90 - cx) * s;
      for (j = 0; j < 3; j++) { w = (a - j * 0.24) * (17 + r.p * 11) * (1 - a / d * 0.35); if (w > 1) ring(g, x, fy + r.y + 1, w, (1 - a / d) * (0.95 - j * 0.22), j < 1, 0, fy); }
    }
    g.globalAlpha = 1; g.lineWidth = 1;
  }

  function front(g, t, cx, fy, o) {
    var i, u, x, y, s, a, L = SLOT, n = A.n, d;
    g.imageSmoothingEnabled = false;
    for (i = 0; i < 26; i++) {                           // drops fall upwards, very slowly, and faster the higher they are
      u = (i * 0.618 + t * (0.035 + (i % 5) * 0.006)) % 1; d = 0.55 + (i % 4) * 0.3; y = fy + 4 + (i % 7) * 3.5 - M.pow(u, 1.5) * 150; x = ((i * 53.7 - cx * d) % 208 + 208) % 208 - 14;
      a = min(1, u * 9) * (1 - u); s = d > 1.2 ? 1 : 0.5; g.globalAlpha = a * (d > 1.2 ? 0.75 : 0.6); g.fillStyle = hex[A.kg > 0.5 ? C.gl : C.wl]; g.fillRect(Z.half(x), Z.half(y), s, s * (1 + u * 3));
    }
    g.globalAlpha = 1;
    for (i = 0; i < L.length && i < n; i++) if (L[i].r === 9) {
      // They stay at the sides: the camera moves them more than anything else, but they never come between you and him.
      u = L[i].x; x = u ? 177 + max(-3, cx * -0.16) : 4 + min(3, cx * -0.16); g.drawImage((A.kd > 0.5 ? A.nearg : A.near)[u], Z.half(x - 36 + sin(t * 0.4 + u) * 0.6), Z.half(fy - 62 + u * 5 + sin(t * 0.5 + u * 2) * 0.7), 72, 104);
    }
  }

  function mix3(q, a, b, u) { q[0] = mix(a[0], b[0], u); q[1] = mix(a[1], b[1], u); q[2] = mix(a[2], b[2], u); }
  var L0 = [0.72, 0.9, 1], L1 = [1, 0.66, 0.24], LC = [0, 0, 0];
  // light, cold and gold: the place, the bodies, their rim from above, the mist
  var LV = [[0.6, 0.66, 0.74], [0.8, 0.76, 0.78], [0.2, 0.24, 0.33], [0.24, 0.2, 0.22], [0.3, 0.42, 0.52], [0.5, 0.32, 0.12], [0.2, 0.3, 0.36], [0.26, 0.18, 0.1]];
  R.Art.PLACE7[4] = { build: build, back: back, front: front };
  R.Art.LOOK7[4] = function (q, t, cx, fy) {
    var x = MX - cx * SP, d = A ? A.kd : 0, k = A ? A.kg : 0;
    mix3(q.amb, LV[0], LV[1], d); mix3(q.body, LV[2], LV[3], d); mix3(q.sky, LV[4], LV[5], k);
    mix3(LC, L0, L1, d); R.Lens7.light(x, fy + MY + 6, 150, 0.62 - 0.2 * d + 0.3 * k, LC, true);
    q.ray = { x: x, y: fy + MY, s: 0.1 + 0.4 * k, col: k > 0.5 ? L1 : L0, len: 0.5 };
    q.knee = 0.84; q.bloom = 0.8; q.wide = 0.5; q.fog = 0.42; mix3(q.fogC, LV[6], LV[7], d); q.fogY = fy - 40; q.fogH = 22; q.fogV = 3;
    q.lift[0] = 0.012 * d; q.lift[1] = 0.008; q.lift[2] = 0.018 * (1 - d); q.vig = 0.5; q.con = 1.08; q.grain = 0.018;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
