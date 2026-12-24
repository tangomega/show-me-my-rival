// SHOW ME MY RIVAL - place 4 of the seventh fight: THE STILL WATER (ART7.md, "The wrongness": it was looking away). Black
// water without a shore, and low over it a pale moon: the back of a hood, of someone who kneels in the water with his back
// to you, so large that the horizon is his shoulders. The two of them fight between the hood and its reflection.
//
// The hood is a real form, turned for each of the STEP states and painted once: every row is a section of cloth seen from
// above, a curve that is open in front, and what is nearest to the eye wins. Cloth, folds and seam are painted over (angle,
// height), so they go round with it; the shoulders stay as they are. Inside the opening lies this same fight, very small.
// It is never seen to move: a new state waits until the picture has been away for a moment (an impact drawing, a cut).
//
// Sky, hood and mist are put together once a frame in a canvas of the picture's size (SKY); the water shows that canvas
// upside down in strips.
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, cos = M.cos, abs = M.abs, PI = M.PI, max = M.max, min = M.min, RAD = PI / 180;
  var HZ = -40, MX = 90, SX = 200, SH = 184, SP = 0.06;                        // horizon; middle of the hood; SKY is SX wide, SH high
  var FX = -12, FW = 408, FY = -136, FH = 192;                                  // the sheet of the hood: left edge and top in units, size in fine px
  // the states: yaw in degrees, radius, height of the middle, how far the head has come over the shoulder
  var STEP = [[0, 50, -74, 0], [13, 50, -74, 0], [28, 50, -74, -1], [46, 50.5, -74, -2], [76, 51, -74, -3], [97, 52, -74, -4], [115, 55, -74, -5], [142, 58, -75, -4]], NS = STEP.length;
  var Z, C, A = null, cl, mix, smooth, rnd, vn, fbm, hex;

  // ---- paint ----
  function buf(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // a ramp of palette colours with `n` clean steps between two of them, as ready pixels
  function ramp(r, n) {
    var o = new Uint32Array((r.length - 1) * n + 1), i, k, u, a, b;
    for (i = 0; i < o.length; i++) { k = min(r.length - 2, M.floor(i / n)); u = i / n - k; a = R.Pal.rgb[r[k]]; b = R.Pal.rgb[r[k + 1]]; o[i] = pack(mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u), 255); }
    return o;
  }
  function pack(r, g, b, a) { return (M.round(a) << 24 | M.round(b) << 16 | M.round(g) << 8 | M.round(r)) >>> 0; }
  function pick(q, v) { var i = M.round(v * (q.length - 1)); return q[i < 0 ? 0 : i >= q.length ? q.length - 1 : i]; }
  function alpha(c, a) { return (c & 0xffffff | M.round(cl(a) * 255) << 24) >>> 0; }
  function sheet(w, h, f) {                          // w, h and f(x, y) in fine px; f -> a pixel
    var c = buf(w, h), g = c.getContext('2d'), id = g.createImageData(w, h), d = new Uint32Array(id.data.buffer), x, y, i = 0;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) d[i++] = f(x, y);
    g.putImageData(id, 0, 0); return c;
  }

  // ---- the hood ----------------------------------------------------------------------------------
  // y in units, down; v = -1 the crown, 0 the middle, 1 the chin. Half width of the section, its depth behind and in front,
  // half the width of the opening.
  var S = { w: 0, b: 0, f: 0, o: 0, k: 0 };
  function section(y, s) {
    var r = s[1], v = (y - s[2]) / r, t = max(0, (y + 65) / 25), h = r * M.sqrt(max(0.0004, 1 - v * v));
    if (v > 0.24) h = r * 0.971 - (v - 0.24) * r * 0.42;
    S.k = smooth(-59, -46, y);                        // 0 the hood, 1 the shoulders
    S.w = h + 88 * M.pow(t, 1.75); S.b = mix(h * 0.97 + 2.5 * M.exp(-M.pow((v + 0.1) / 0.4, 2)), 46, S.k); S.f = mix(h * (1 - 0.14 * smooth(0, 0.5, v)) + 8 * (1 - smooth(-0.95, 0.2, v)), 40, S.k);
    S.o = v < -0.86 || S.k > 0.98 ? 0 : r * 0.82 * M.pow(cl((v + 0.86) / 0.8), 0.52) * (1 - 0.8 * smooth(-0.05, 0.62, v)) * (1 + 0.02 * sin(v * 9)) * (1 - S.k);
  }
  var LX = -0.3, LY = -0.42, LZ = 0.856;
  function* form(n) {
    var s = STEP[n], N = 150, px = new Float32Array(N + 1), pz = new Float32Array(N + 1), pl = new Float32Array(N + 1), pt = new Float32Array(N + 1), id = new Uint8Array(FW * FH), val = new Float32Array(FW * FH), ang = new Float32Array(FW * FH), hem = new Float32Array(FW * FH), zb = new Float32Array(FW * FH).fill(-1e9);
    var X, Y, i, j, y, a, c, e, T, th, w1, b1, f1, w, b, f, k, o, d, dp, nx, ny, nz, l, x0, x1, u, z, m, q, cv, g, im, D, v, sx = 0, sy = 0, sn = 0, x2, y2;
    for (Y = 0; Y < FH; Y++) {
      y = FY + (Y + 0.5) / 2; if (y < s[2] - s[1]) continue;
      if (Y === 90) yield;
      section(y + 0.5, s); w1 = S.w; b1 = S.b; f1 = S.f; section(y - 0.5, s); w1 -= S.w; b1 -= S.b; f1 -= S.f; section(y, s); w = S.w; b = S.b; f = S.f; k = S.k; o = S.o;
      a = s[0] * RAD * (1 - smooth(-62, -43, y)); c = cos(a); e = sin(a); T = o > 0.5 ? PI - M.asin(min(0.97, o / w)) : PI; x0 = s[3] * (1 - k);
      for (i = 0; i <= N; i++) {
        th = (i / N * 2 - 1) * T; d = abs(th) < PI / 2 ? b : f; dp = abs(th) < PI / 2 ? b1 : f1; u = sin(th); z = cos(th);
        nx = d * u; ny = -(d * w1 * u * u + w * dp * z * z); nz = w * z; l = 1 / (M.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6);
        px[i] = (MX - FX + x0 + w * u * c + d * z * e) * 2; pz[i] = -w * u * e + d * z * c; pt[i] = th;
        pl[i] = ((nx * c + nz * e) * LX + ny * LY + (-nx * e + nz * c) * LZ) * l;
      }
      for (i = 0; i < N; i++) {
        q = px[i + 1] >= px[i]; x0 = q ? px[i] : px[i + 1]; x1 = q ? px[i + 1] : px[i]; m = x1 - x0 || 1;
        for (X = max(0, M.ceil(x0 - 0.5)); X < FW && X <= x1 + 0.5; X++) {
          u = cl((X - x0) / m); if (!q) u = 1 - u; z = mix(pz[i], pz[i + 1], u); j = Y * FW + X; if (!q) z -= 4; if (z < zb[j]) continue;
          zb[j] = z; id[j] = q ? 1 : 2; val[j] = mix(pl[i], pl[i + 1], u); ang[j] = mix(pt[i], pt[i + 1], u); hem[j] = o > 0.5 ? (T - abs(ang[j])) * w * 1.1 : 99;
        }
      }
    }
    yield;
    // how deep a point lies in the opening, or how far from its edge on the outside
    d = new Float32Array(FW * FH);
    for (i = 0; i < d.length; i++) { d[i] = 99; if (id[i] === 2) { sx += i % FW; sy += i / FW | 0; sn++; } }
    for (m = 0; m < 2; m++) for (j = 0; j < d.length; j++) {
      i = m ? d.length - 1 - j : j; if (!id[i]) continue; u = m ? 1 : -1; X = i % FW; q = d[i];
      if (X + u >= 0 && X + u < FW) q = min(q, id[i + u] !== id[i] && (id[i + u] || id[i] === 2) ? 1 : d[i + u] + 1);
      z = i + u * FW; if (z > 0 && z < d.length - 1) q = min(q, id[z] !== id[i] && (id[z] || id[i] === 2) ? 1 : d[z] + 1, d[z + 1] + 1.4, d[z - 1] + 1.4);
      d[i] = q;
    }
    A.eye[n] = n > 5 ? { x: FX + sx / sn / 2, y: FY + sy / sn / 2 } : null;
    cv = buf(FW, FH); g = cv.getContext('2d'); im = g.createImageData(FW, FH); D = new Uint32Array(im.data.buffer);
    for (Y = 0; Y < FH; Y++) {
      if (Y % 48 === 47) yield;
      y = FY + (Y + 0.5) / 2; section(y, s); k = S.k; v = (y - s[2]) / s[1];
      for (X = 0; X < FW; X++) { i = Y * FW + X; if (id[i] === 1) D[i] = cloth(ang[i], v, y, k, val[i], min(d[i], hem[i]), n); else if (id[i] === 2) D[i] = inside(X, Y, d[i], val[i], A.eye[n]); }
    }
    g.putImageData(im, 0, 0); A.f[n] = cv;
  }
  function cloth(th, v, y, k, l, e, n) {
    var a = 0.22 + 0.68 * M.pow(max(0, l), 0.8), U = th * 100, V = y * 2 + 5 * sin(th * 2.2 + 0.6) * cl(v + 0.8), t, c, d, q, i, j, m;
    // stains, as on a moon
    q = fbm(U / 62 + 7, V / 40, 21, 3); a -= 0.13 * smooth(0.46, 0.74, q) * (1 - k * 0.6);
    // the one long fold, from the crown over the back to the far shoulder
    c = -0.5 + 0.95 * M.pow(cl((v + 1) / 1.5), 1.35); d = (th - c) * 50; m = 3 + 7 * cl((v + 1) / 1.4); t = smooth(-0.93, -0.5, v);
    if (d > -m && d < m * 1.7) a += t * (d < 0 ? 0.13 * (1 + d / m) : -0.3 * M.pow(1 - d / (m * 1.7), 1.4));
    // what hangs from it, and the gathers over the shoulders
    if (v > -0.5) a += smooth(-0.5, 0.1, v) * (crease((th - 0.72 + 0.4 * cl((v + 0.4) / 0.9)) * 50) + crease(-(th + 1.02 - 0.3 * cl((v + 0.6) / 1.1)) * 50));
    // slack over the nape: it hangs in long bows between the far shoulder and the fold
    if (th < c + 0.1 && v > -0.3) for (i = 0; i < 3; i++) a += 0.9 * crease((v - (0.02 + i * 0.16) - 0.16 * cos((th + 0.45) * 1.5)) * -90) * cl((c - th) * 3) * cl(1.3 - abs(th + 0.45) * (1.1 - 0.15 * i));
    // at the sides it is drawn from the brim back to the nape
    q = abs(th); if (q > 1.2 && k < 0.9) for (i = 0; i < 3; i++) a += (1.25 - i * 0.3) * crease((v - (-0.46 + i * 0.5 - i * i * 0.13) - (1.95 - q) * (0.7 - i * 0.2) + 0.06 * sin(q * 4 + i * 2)) * -(62 + i * 18)) * smooth(1.2, 1.55, q) * (1 - k);
    if (v > 0.2) { t = th * 7.5 + 2.2 * vn(th * 2.3 + 9, v * 1.3, 22); q = sin(t); a += (q > 0 ? q * 0.12 : q * 0.26) * smooth(0.22, 0.5, v) * (1 - 0.4 * k); }
    a -= 0.1 * smooth(-64, -57, y) * (1 - smooth(-56, -49, y));                 // the hood lies on the shoulders
    a -= 0.12 * k;
    // weave: a twill, slanting threads that go round with the cloth, plainer where it is in the light
    q = U + V * 0.75; t = q - M.floor(q / 4) * 4; j = M.floor(q / 4); m = (0.3 + 1.2 * vn(U / 34, V / 26, 23)) * (1.3 - a * 0.7);
    if (t < 1.1 && (M.floor(V / 2) + j) % 5) a -= 0.085 * m; else if (rnd(j, M.floor(V / 19 + j * 0.37), 25) > 0.9) a += 0.05;
    // the hem of the opening
    if (e < 12 && k < 0.6) { q = 3.6 + 1.6 * vn(V / 11, 3, 27); a += e < 1.5 ? 0.12 : e < q ? 0.05 : e < q + 1.3 ? -0.2 : -0.09 * (1 - (e - q) / 10); }
    // the seam down the middle of the back; where it had come open it is mended with gold
    c = 0.012 * sin(v * 7) + 0.01 * sin(v * 17); d = (th - c) * 100;
    if (abs(d) < 12 && k < 0.9) {
      a += abs(d) < 1 ? -0.26 : abs(d) < 2.5 ? -0.1 : abs(d) < 5 ? 0.05 : 0;
      t = V + 0.55 * d; j = M.floor(t / 7); t -= j * 7; m = 4 + rnd(j, 1, 26); q = smooth(-0.62, -0.5, v) * (1 - smooth(0.16, 0.3, v));
      if (q > 0.3) { if (t < 1.6 && abs(d) < m) return pick(C.Rgold, 0.98 - abs(d) * 0.07); if (t > 4 && abs(d) < 1) return pick(C.Rgold, 0.6); if (t < 3 && abs(d) < m) a -= 0.2; }
    }
    return pick(C.Rcloth, a < 0.8 ? a : 0.8 + (a - 0.8) * 0.5);
  }
  function crease(d) { return d < -9 || d > 16 ? 0 : 0.09 * M.exp(-(d + 1) * (d + 1) / 9) * (d < 1 ? 1 : 0) - 0.2 * M.exp(-(d - 3.5) * (d - 3.5) / 24) * (d > 0 ? 1 : 0); }
  // In the hood: a little lining, and then the same black water, the same moon.
  function inside(X, Y, e, l, eye) {
    var q, x, y, d, r;
    if (e < 9) return e < 2.5 ? pick(C.Rcloth, 0.66 - e * 0.07) : pick(C.Rin, 0.4 - e * 0.042);
    if (!eye) return pick(C.Rin, 0.03);
    x = FX + X / 2 - eye.x; y = FY + Y / 2 - eye.y - 4; r = smooth(8, 26, e); d = M.hypot(x, y + 3.6);
    if (y < 0) {
      if (d < 5.6 || y > -1.6 + abs(x) * 0.1 && abs(x) < 13) return pick(C.Rcloth, 0.9 - (x + 3) * 0.035 - max(0, abs(x) - 6) * 0.09 - (abs(x) < 0.3 && y < -2 ? 0.25 : 0));
      q = 0.02 + 0.34 * M.exp(-(d - 5.6) / 3.5) + 0.12 * M.exp(y / 3);
    } else q = (y < 0.5 ? 0.62 * M.exp(-abs(x) / 16) : 0.02) + 0.5 * smooth(7, 3, abs(x)) * M.exp(-y / 6);
    return pick(C.Rin, mix(0.02, q, r));
  }

  // ---- the sky and the mist ----------------------------------------------------------------------
  function sky() {
    var cx = (MX + 20) * 2, cy = (SH - 34) * 2, w = 440;
    A.sky = sheet(w, SH * 2, function (X, Y) {
      var d = M.hypot(X - cx, Y - cy) / 100, f = Y / (SH * 2), v;
      v = 0.03 + 0.2 * M.pow(f, 3) + 0.36 * M.exp(-max(0, d - 0.86) * 3) + 0.12 * M.exp(-max(0, d - 0.9) * 0.9);
      return pick(C.Rsky, v);
    });
  }
  function mist() {                                  // it lies on the horizon and takes the shoulders at both sides. Repeats after 360 units
    A.mist = sheet(720, 44, function (X, Y) {
      var a = X / 720, b = smooth(0.8, 1, a), y = Y / 44, v = mix(fbm(a * 9, y * 1.3, 75, 3), fbm((a - 1) * 9, y * 1.3, 75, 3), b);
      return alpha(pick(C.Rmist, 0.3 + 0.5 * y), M.round(cl(smooth(0, 1, y) * (0.25 + v * 1.05) - (1 - y) * 0.3) * 12) / 12 * 0.8);
    });
    A.side = sheet(440, 80, function (X, Y) {        // thicker towards the sides
      var x = abs(X / 2 - 110) / 100, y = Y / 80, v = smooth(0.42, 1, x) * M.pow(smooth(0.02, 1, y + 0.12 * (fbm(X / 50, 3, 76, 2) - 0.5) * y), 1.5);
      return alpha(pick(C.Rmist, 0.35 + 0.3 * y), M.round(v * 14) / 14 * 0.95);
    });
  }
  // ---- the water ---------------------------------------------------------------------------------
  var STRIP = [], LINE = [], NL = 34;
  function water() {
    var y = 0, i, s;
    if (!STRIP.length) while (y < 84) { s = y < 8 ? 0.5 : y < 28 ? 1 : 1.5; STRIP.push(y, s); y += s; }
    A.deep = sheet(360, 168, function (X, Y) {       // black depth: less and less sky in it towards you and towards the sides
      var f = Y / 168, x = abs(X - 180) / 180;
      return alpha(pick(C.Rdeep, 0.6 - f * 0.6), M.round((0.2 + 0.28 * smooth(0, 0.35, f) + 0.34 * smooth(0.4, 0.95, f) + 0.14 * smooth(0.5, 1, x)) * 24) / 24);
    });
    for (i = 0; i < NL; i++) { s = M.pow(rnd(i, 1, 101), 1.5); LINE.push([(rnd(i, 2, 101) - 0.5) * 300, HZ + 1.5 + s * 76, (3 + 16 * rnd(i, 3, 101)) * (0.3 + s), 0.1 + s * 1.05, rnd(i, 4, 101) * 6.3]); }
  }
  // footfalls: this file keeps its own pool; the old arena still gets every call
  var RN = 8, RP = [], ri = 0, now = 0, stir = 0, old = R.Art.arena7ripple;
  for (var i0 = 0; i0 < RN; i0++) RP.push({ x: 0, y: 0, p: 0, t: -99 });
  R.Art.arena7ripple = function (x, y, power) {
    var r = RP[ri]; ri = (ri + 1) % RN; r.x = x; r.y = y || 0; r.p = power > 0 ? min(1.5, power) : 0.6; r.t = now; stir = min(1, stir + r.p * 0.5);
    if (old) old(x, y, power);
  };
  function ell(g, x, y, r, w, a, c) { g.globalAlpha = a; g.strokeStyle = hex[c]; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, r, r * 0.24, 0, 0, 6.2832); g.stroke(); }
  function ring(g, x, y, r, a) { if (r < 1 || a < 0.03) return; ell(g, x, y + 0.5, r - 0.3, 1, a * 0.7, C.dk); ell(g, x, y, r, 0.5 + 0.2 * a, a * 0.8, C.wl); }

  function* build(z) {                               // yields between layers: see warm() in paint7.js
    var q = z.R, n; Z = z; cl = Z.cl; mix = Z.mix; smooth = Z.smooth; rnd = Z.rnd; vn = Z.vn; fbm = Z.fbm; hex = R.Pal.hex;
    C = {
      Rcloth: ramp([q.night[1], q.night[2], q.steel[1], q.steel[2], q.steel[3], q.steel[4], q.steel[5]], 3), Rgold: ramp([q.gold[1], q.gold[2], q.gold[3], q.gold[4], q.gold[5]], 2),
      Rin: ramp([q.night[0], q.teal[0], q.teal[1], q.steel[2], q.steel[3]], 4), Rsky: ramp([q.night[0], q.teal[0], q.teal[1], q.steel[2], q.steel[3]], 14),
      Rmist: ramp([q.teal[0], q.teal[1], q.steel[2], q.steel[3]], 4), Rdeep: ramp([q.night[0], q.teal[0]], 4),
      dk: q.teal[0], wl: q.steel[4], lt: q.steel[3], ink: q.night[0], gl: q.gold[4], bone: q.steel[5]
    };
    A = { f: [], eye: [], s: -1, t: -9, k: 0, seen: 0, cut: true, held: 0, px: 60, rx: 120 };
    sky(); yield; mist(); yield; water(); yield;
    for (n = 0; n < NS; n++) { yield* form(n); yield; }
    A.sk = buf(SX * 2, SH * 2); A.sg = A.sk.getContext('2d');
  }

  function wrap(g, cv, w, h, x, y) { x = x % w; if (x > 0) x -= w; x = Z.half(x); g.drawImage(cv, x, y, w, h); if (x + w < SX) g.drawImage(cv, x + w, y, w, h); }
  function compose(t, cx) {                          // SKY: x + 10, y from HZ - SH
    var g = A.sg, mx = Z.half(-cx * SP), y0 = SH - HZ, e = A.eye[A.s], d;
    g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false; g.globalAlpha = 1;
    g.drawImage(A.sky, mx - 10, 0, 220, SH);
    g.drawImage(A.f[A.s], 10 + FX + mx, y0 + FY, FW / 2, FH / 2);
    if (e && A.s > 5) { d = max(-5, min(5, (A.rx - A.px) * 0.06)); mite(g, 10 + mx + e.x - d, y0 + e.y + 6.5, 0); mite(g, 10 + mx + e.x + d, y0 + e.y + 6.5, 1); }
    g.drawImage(A.side, mx - 10, SH - 40, 220, 40);
    wrap(g, A.mist, 360, 22, -t * 0.5 - cx * 0.1 - 90, SH - 21);
  }
  function mite(g, x, y, gold) {                     // the two of them, as they stand now
    x = Z.half(x); y = Z.half(y); g.fillStyle = hex[C.ink]; g.fillRect(x - 0.5, y - 3.5, 1, 1); g.fillRect(x - 1, y - 2.5, 2, 2.5);
    if (gold) { g.fillStyle = hex[C.gl]; g.fillRect(x, y - 2, 0.5, 0.5); }
  }

  function back(g, t, cx, fy, o) {
    var dt = t - A.t, k = cl(o.k || 0), n = min(NS - 1, M.floor(k * NS)), hz = fy + HZ, bot = (o.bottom || fy + 44) - hz, i, j, y, s, d, q, a, x, w, f;
    // It turns only on a blow: while the world is stopped (the third picture of the same moment; a fast screen may show two),
    // or when this was not drawn for a moment behind an impact drawing. Between blows a new state waits.
    if (dt === 0) { if (++A.held > 2) A.cut = true; } else A.held = 0;
    if (dt < 0 || dt > 0.5) { A.cut = true; for (i = 0; i < RN; i++) RP[i].t = -99; }
    if (A.s < 0 || A.cut || n < A.s || k - A.k > 0.2) A.s = n;
    A.k = k; A.cut = false; A.seen = 1; stir *= 1 - min(1, max(0, dt) * 0.9); A.t = now = t;
    g.imageSmoothingEnabled = false;
    compose(t, cx);
    if (fy > SH - HZ) { g.fillStyle = hex[C.ink]; g.fillRect(0, 0, 180, fy); }
    g.drawImage(A.sk, -10, hz - SH, SX, SH);
    for (i = 0; i < STRIP.length; i += 2) {          // the mirror: still, until somebody steps on it
      y = STRIP[i]; s = STRIP[i + 1]; if (y > bot) break; f = y / 84;
      d = Z.half(sin(y * (1.05 - f * 0.62) - t * 0.9) * (0.2 + f * 2.8) * (0.16 + stir) + sin(y * 0.31 + t * 0.4) * f * 0.8);
      j = M.round((SH - s - y * 0.95) * 2); g.drawImage(A.sk, 0, j, SX * 2, s * 2, d - 10, hz + y, SX, s);
    }
    g.drawImage(A.deep, 0, hz, 180, 84);
    g.fillStyle = hex[C.lt];
    for (i = 0; i < NL; i++) {                       // a few flat threads of light: this is a surface
      q = LINE[i]; w = Z.half(q[2] * (0.8 + 0.2 * sin(t * 0.3 + q[4]))); x = Z.half(90 + q[0] - cx * q[3] - w / 2); if (x > 180 || x + w < 0) continue;
      g.globalAlpha = 0.16 + 0.12 * sin(t * 0.37 + q[4]); g.fillRect(x, Z.half(fy + q[1]), w, 0.5); if (q[3] > 0.6) g.fillRect(x + w * 0.25, Z.half(fy + q[1]) + 0.5, w * 0.4, 0.5);
    }
    // One ring, now and then, where nobody stands.
    f = t / 11; j = M.floor(f); a = (f - j) * 11; x = 90 + (rnd(j, 1, 111) < 0.5 ? -1 : 1) * (20 + 34 * rnd(j, 2, 111)); y = -29 + 13 * rnd(j, 3, 111);
    for (i = 0; i < 3; i++) if (a - i * 0.7 > 0) ring(g, x, fy + y, (a - i * 0.7) * 5.5, max(0, 1 - a / 6.5) * (0.8 - i * 0.2));
    for (i = 0; i < RN; i++) {
      q = RP[i]; a = t - q.t; d = 1.7 + q.p; if (a < 0 || a > d) continue; s = 1 + q.y / 46; x = 90 + (q.x - 90 - cx) * s;
      for (j = 0; j < 3; j++) { w = (a - j * 0.24) * (17 + q.p * 11) * (1 - a / d * 0.35); if (w > 1) ring(g, x, fy + q.y + 1, w, (1 - a / d) * (0.95 - j * 0.22)); }
    }
    g.globalAlpha = 1; g.lineWidth = 1;
  }
  function front() {}                                // nothing stands between you and it

  R.Art.PLACE7[4] = { build: build, back: back, front: front };
  var COLD = [0.74, 0.9, 1], WARM = [1, 0.62, 0.2];
  R.Art.LOOK7[4] = function (q, t, cx, fy, o, st) {
    var s = A && A.s > 0 ? A.s / (NS - 1) : 0, x = MX - cx * SP + 16 * s, r = st && st.r;
    if (A) { if (!A.seen) A.cut = true; A.seen = 0; if (st) { A.px = st.p.x; A.rx = r.x; } }
    q.amb = [0.82 - 0.08 * s, 0.9 - 0.06 * s, 0.98]; q.body = [0.52, 0.55, 0.62]; q.sky = [0.34, 0.46, 0.56];
    R.Lens7.light(x, fy - 70, 150, 0.32, COLD, true);
    if (r && !r.hidden) R.Lens7.light(r.x - cx, fy + r.y - 25, 30, 0.75, WARM);     // the gold in him is warm
    q.ray = { x: x, y: fy - 74, s: 0.12, col: COLD, len: 0.5 };
    q.knee = 0.84; q.bloom = 0.7; q.wide = 0.45; q.fog = 0.3; q.fogC = [0.16, 0.27, 0.33]; q.fogY = fy - 38; q.fogH = 16; q.fogV = 1.5;
    q.lift[1] = 0.008; q.lift[2] = 0.014; q.vig = 0.5; q.con = 1.08; q.grain = 0.01;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
