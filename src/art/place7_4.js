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
  var FX = -12, FW = 408, FY = -146, FH = 212;                                  // the sheet of the hood: left edge and top in units, size in fine px
  // the states: yaw in degrees, radius, height of the middle, how far the head has come over the shoulder
  // and how much of a moon it still is
  var STEP = [[0, 41, -91, 0, 1], [20, 41, -91, 0, 0.7], [42, 41.5, -91, 1, 0.4], [64, 42, -91, 2, 0.2], [100, 43.5, -90, 3, 0], [114, 45, -89, 3, 0], [130, 47, -88, 2, 0], [146, 49, -87, 0, 0]], NS = STEP.length;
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
  // A mesh: rings of cloth from the point that hangs down the back (0) over the widest place (7) and the neck (10) to the
  // shoulders (15). In radii: height of the ring's middle (down), how far back it lies, half width, depth behind and in
  // front, tilt in degrees (90: it stands upright and looks back). th runs round a ring: 0 behind, +-PI in front.
  var RING = [
    [-0.80, 1.00, 0.00, 0.00, 0.00, 96], [-0.87, 0.94, 0.09, 0.07, 0.07, 86], [-0.93, 0.82, 0.22, 0.15, 0.10, 72], [-0.93, 0.62, 0.45, 0.33, 0.22, 57],
    [-0.80, 0.41, 0.70, 0.53, 0.50, 43], [-0.56, 0.23, 0.90, 0.72, 0.88, 28], [-0.31, 0.12, 1.00, 0.85, 1.08, 18], [-0.05, 0.05, 1.04, 0.92, 1.10, 11],
    [0.20, 0.00, 1.01, 0.88, 1.02, 5], [0.41, 0.02, 0.92, 0.81, 0.92, 1], [0.56, 0.05, 0.86, 0.76, 0.84, 0], [0.67, 0.06, 1.06, 0.84, 0.94, 0],
    [0.80, 0.04, 1.52, 0.95, 1.08, 0], [0.96, 0.00, 2.05, 1.06, 1.22, 0], [1.22, 0.00, 2.55, 1.14, 1.32, 0], [1.75, 0.00, 2.95, 1.22, 1.42, 0]
  ], NK = RING.length - 1;
  // long folds: they start under the point and all fall the same way. [angle at the crown, at the shoulders, from ring, to ring, height, width]
  var FOLD = [
    [0.95, -0.62, 3.4, 14, 0.085, 0.30], [0.28, -1.05, 4.2, 13.5, 0.055, 0.22], [1.75, 0.10, 4.6, 14.5, 0.075, 0.26], [2.20, 0.62, 6.0, 15, 0.060, 0.22],
    [-0.45, -1.55, 5.0, 14, 0.060, 0.24], [-1.15, -2.05, 5.4, 14, 0.070, 0.24], [-1.75, -2.60, 6.6, 14, 0.050, 0.2], [2.75, 1.25, 7.4, 15, 0.055, 0.22], [-2.30, -3.0, 8.2, 14, 0.05, 0.2]
  ];
  var O = { a: 0, b: 0, c: 0, d: 0, e: 0, f: 0, x: 0, y: 0, z: 0, h: 0 }, Q6 = [0, 0, 0, 0, 0, 0];
  function ringAt(u) {
    var i = min(NK - 1, M.floor(u)), t = u - i, a = RING[max(0, i - 1)], b = RING[i], c = RING[i + 1], d = RING[min(NK, i + 2)], k;
    for (k = 0; k < 6; k++) Q6[k] = b[k] + 0.5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k])));
    return Q6;
  }
  function open(u) { return u < 5.5 || u > 10.35 ? 0 : 0.98 * M.pow(cl((u - 5.5) / 1.7), 0.5) * M.pow(cl((10.35 - u) / 2.9), 0.75) * (1 + 0.05 * sin(u * 3.1)); }
  function lap(x, w) { x = x < 0 ? x / w : x / (w * 0.4); return M.exp(-x * x); }       // a fold: it rises slowly and falls off steeply
  function relief(th, u, tw, T) {                    // how far the cloth stands out, in radii
    var h = 0, i, f, c, t, d, n;
    for (i = 0; i < FOLD.length; i++) {
      f = FOLD[i]; if (u < f[2] || u > f[3]) continue; t = (u - f[2]) / (f[3] - f[2]);
      c = mix(f[0], f[1], t * t * (2 - t)) + 0.05 * sin(u * 1.3 + i * 2); d = th - c; if (d > PI) d -= 2 * PI; else if (d < -PI) d += 2 * PI;
      if (abs(d) < 1) h += f[4] * lap(d, f[5]) * smooth(0, 0.3, t) * (1 - smooth(0.85, 1, t));
    }
    n = smooth(8.6, 10, u) * (1 - smooth(10.6, 12.2, u)); if (n > 0) h += n * 0.022 * (1 - 0.75 * tw) * sin(th * 15 + 2.5 * sin(th * 3.1) + u * 1.2);       // gathered at the nape
    if (u > 10 && u < 14.4) for (i = 0; i < 3; i++) h += 0.055 * lap(u - (11.3 + i * 0.95) - 0.55 * cos(th * 0.8 + 0.3) + 0.3, 0.42) * smooth(10, 11, u) * (1 - smooth(0.5, 1.3, abs(th + 0.2)) * 0.9);
    if (u > 10.8) h += 0.16 * smooth(10.8, 13, u) * (0.6 - M.pow(abs(sin(th * 3.6 + 1.1 * sin(th * 2.3 + 1) + u * 0.2)), 0.7));                                                              // the cloak falls from the shoulders
    if (tw > 0.02 && u > 8.4 && u < 13.4) h += tw * 0.055 * sin(th * 4 + (u - 8.4) * 1.2 + sin(th * 2)) * smooth(8.4, 10, u) * (1 - smooth(11.4, 13.4, u));   // wrung by the turn
    if (u > 5 && T < PI) { d = T - abs(th); h += 0.05 * M.exp(-d * d * 120) - 0.03 * M.exp(-(d - 0.2) * (d - 0.2) * 90); }                                       // the hem
    return h;
  }
  function* form(n) {
    var s = STEP[n], R1 = s[1], tw = sin(s[0] * RAD * 0.5), NI = 132, NJ = 124, W = NI + 1, N = W * (NJ + 1), size = FW * FH;
    var px = new Float32Array(N), py = new Float32Array(N), pz = new Float32Array(N), pt = new Float32Array(N), ph = new Float32Array(N), pe = new Float32Array(N), pl = new Float32Array(N), pf = new Int8Array(N);
    var id = new Uint8Array(size), val = new Float32Array(size), ang = new Float32Array(size), row = new Float32Array(size), hem = new Float32Array(size), rel = new Float32Array(size), zb = new Float32Array(size).fill(-1e9);
    var X, Y, i, j, k, u, r, T, th, h, a, c, e, d, q, x, y, z, m, l, ax, ay, az, bx, by, bz, nx, ny, nz, i0, i1, i2, D, cv, g, im, sx = 0, sy = 0, sn = 0, w0, w1, w2, x0, x1, y0, y1, step;
    for (j = 0, i = 0; j <= NJ; j++) {
      u = j / NJ * NK; r = ringAt(u); T = PI - open(u); a = s[0] * RAD * (1 - smooth(9.6, 12.6, u)); c = cos(a); e = sin(a); ay = sin(r[5] * RAD); az = cos(r[5] * RAD);
      for (k = 0; k <= NI; k++, i++) {
        th = (k / NI * 2 - 1) * T; h = relief(th, u, tw, T); d = abs(th) < PI / 2 ? r[3] : r[4]; m = 1 + h / max(0.12, r[2]);
        x = r[2] * sin(th) * m; q = d * cos(th) * m; z = r[1] + q * az; y = r[0] + q * ay;
        if (u < 5) x += 0.30 * smooth(4.4, 0, u);                                   // the point has slipped a little to one side
        px[i] = (MX - FX + s[3] * (1 - smooth(9, 13, u)) + (x * c + z * e) * R1) * 2; pz[i] = (z * c - x * e) * R1 * 2; py[i] = (s[2] + y * R1 - FY) * 2;
        pt[i] = th; ph[i] = h; pe[i] = T < PI ? (T - abs(th)) * r[2] * R1 : 99;
      }
    }
    yield;
    for (j = 0, i = 0; j <= NJ; j++) for (k = 0; k <= NI; k++, i++) {
      i0 = k ? i - 1 : i; i1 = k < NI ? i + 1 : i; ax = px[i1] - px[i0]; ay = py[i1] - py[i0]; az = pz[i1] - pz[i0];
      i0 = j ? i - W : i; i1 = j < NJ ? i + W : i; bx = px[i1] - px[i0]; by = py[i1] - py[i0]; bz = pz[i1] - pz[i0];
      nx = ay * bz - az * by; ny = az * bx - ax * bz; nz = ax * by - ay * bx; l = 1 / (M.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6);
      pl[i] = (nx * LX + ny * LY + nz * LZ) * l;
    }
    yield;
    for (j = 0; j < NJ; j++) {
      if (j === 62) yield;
      for (k = 0; k < NI; k++) for (step = 0; step < 2; step++) {
        i = j * W + k; i0 = step ? i + 1 : i; i1 = step ? i + W + 1 : i + 1; i2 = i + W;
        x0 = px[i0]; y0 = py[i0]; ax = px[i1] - x0; ay = py[i1] - y0; bx = px[i2] - x0; by = py[i2] - y0; m = ax * by - ay * bx; if (abs(m) < 1e-5) continue;
        q = min(y0, py[i1], py[i2]); y1 = max(y0, py[i1], py[i2]); if (y1 < 0 || q > FH) continue; x = min(x0, px[i1], px[i2]); x1 = max(x0, px[i1], px[i2]);
        for (Y = max(0, M.ceil(q - 0.5)); Y < FH && Y + 0.5 <= y1; Y++) for (X = max(0, M.ceil(x - 0.5)); X < FW && X + 0.5 <= x1; X++) {
          w1 = ((X + 0.5 - x0) * by - (Y + 0.5 - y0) * bx) / m; w2 = (ax * (Y + 0.5 - y0) - ay * (X + 0.5 - x0)) / m; w0 = 1 - w1 - w2; if (w0 < -1e-4 || w1 < -1e-4 || w2 < -1e-4) continue;
          z = pz[i0] * w0 + pz[i1] * w1 + pz[i2] * w2; r = Y * FW + X; if (z <= zb[r]) continue;
          zb[r] = z; id[r] = m > 0 ? 1 : 2; val[r] = pl[i0] * w0 + pl[i1] * w1 + pl[i2] * w2; ang[r] = pt[i0] * w0 + pt[i1] * w1 + pt[i2] * w2;
          row[r] = (j + (step ? w1 + w2 : w2)) / NJ * NK; hem[r] = pe[i0] * w0 + pe[i1] * w1 + pe[i2] * w2; rel[r] = ph[i0] * w0 + ph[i1] * w1 + ph[i2] * w2;
        }
      }
    }
    yield;
    // how deep a point lies in the opening, or how far from its edge on the outside
    d = new Float32Array(size);
    for (i = 0; i < size; i++) { d[i] = 99; if (id[i] === 2) { sx += i % FW; sy += i / FW | 0; sn++; } }
    for (m = 0; m < 2; m++) for (j = 0; j < size; j++) {
      i = m ? size - 1 - j : j; if (!id[i]) continue; u = m ? 1 : -1; X = i % FW; q = d[i];
      if (X + u >= 0 && X + u < FW) q = min(q, id[i + u] !== id[i] && (id[i + u] || id[i] === 2) ? 1 : d[i + u] + 1);
      z = i + u * FW; if (z > 0 && z < size - 1) q = min(q, id[z] !== id[i] && (id[z] || id[i] === 2) ? 1 : d[z] + 1, d[z + 1] + 1.4, d[z - 1] + 1.4);
      d[i] = q;
    }
    A.eye[n] = n > 3 ? { x: FX + sx / sn / 2 + (n < 5 ? 3 : 0), y: FY + sy / sn / 2 } : null;
    cv = buf(FW, FH); g = cv.getContext('2d'); im = g.createImageData(FW, FH); D = new Uint32Array(im.data.buffer);
    for (Y = 0; Y < FH; Y++) {
      if (Y % 53 === 52) yield;
      for (X = 0; X < FW; X++) {
        i = Y * FW + X; if (id[i] === 2) D[i] = inside(X, Y, d[i], val[i], A.eye[n]);
        else if (id[i]) {                             // a step in depth above or beside: something hangs over this and shades it
          q = 0; for (k = 1; k < 7; k += 2) { if (Y >= k && id[i - k * FW] === 1 && zb[i - k * FW] - zb[i] > 3 + k * 2) q += 0.33; if (X >= k && id[i - k] === 1 && zb[i - k] - zb[i] > 3 + k * 2) q += 0.2; }
          D[i] = cloth(ang[i], row[i], FY + (Y + 0.5) / 2, val[i], rel[i], hem[i], min(1, q), n);
        }
      }
    }
    thread(D, zb, id, s, tw);
    g.putImageData(im, 0, 0); A.f[n] = cv;
    if (A.eye[n]) {                                   // the small one lies behind the brim
      again(g, A.eye[n]); yield; im = g.getImageData(0, 0, FW, FH); q = new Uint32Array(im.data.buffer); for (i = 0; i < size; i++) if (id[i] !== 2) q[i] = D[i]; g.putImageData(im, 0, 0);
    }
  }
  var LX = -0.34, LY = -0.36, LZ = 0.869;
  // the seas of the moon, as stains: [angle, ring, half width, half height, depth]
  var SEA = [[-0.62, 5.0, 0.40, 0.9, 1], [-0.86, 6.0, 0.44, 0.9, 1], [-0.95, 7.1, 0.34, 0.8, 0.85], [-0.22, 5.3, 0.24, 0.5, 0.75], [-1.2, 8.0, 0.22, 0.6, 0.8], [0.72, 4.6, 0.22, 0.45, 0.7], [-0.12, 8.0, 0.14, 0.3, 0.6], [1.5, 6.0, 0.3, 0.8, 0.9], [1.85, 7.0, 0.32, 0.9, 0.8], [-1.9, 6.8, 0.3, 0.9, 0.8]];
  function cloth(th, u, y, l, h, e, q, n) {
    var f = STEP[n][4], a = mix(0.30 + 0.56 * M.pow(max(0, l), 0.75), 0.42 + 0.46 * M.pow(max(0, l), 0.6), f), k = smooth(9.6, 12, u), i, m, d, x, z, v = 0, U = th * 100, V = u * 22;
    x = fbm(th * 2.6 + 9, u * 0.9, 21, 3) - 0.5; z = fbm(th * 2.6 + 30, u * 0.9, 24, 3) - 0.5;
    for (i = 0; i < SEA.length; i++) { m = SEA[i]; d = M.hypot((th - m[0] + x * 0.7) / m[2], (u - m[1] + z * 2.4) / m[3]); v = max(v, m[4] * smooth(1.2, 0.5, d)); }
    a -= v * 0.17 * (1 - k); a += h * 1.1 - 0.05 - q * 0.24;
    a = mix(a, a * mix(0.78, 0.6, f), k);                   // the shoulders lie in the mist, and are seen second
    if (u > 10.4) {                                   // the hood ends on the shoulders in a loose edge; from under it the cloak falls in pleats
      d = u - (11.55 + 0.42 * cos(th - 0.25) + 0.2 * sin(th * 5 + 1) + 0.06 * sin(th * 13)); x = M.pow(abs(sin(th * 5.3 + 1.1 * sin(th * 2.3 + 1) + u * 0.15)), 0.55);
      a += d < 0 ? 0.10 * M.exp(d * 3.5) : (x - 0.8) * 0.34 * smooth(0, 0.9, d) - 0.27 * M.exp(-d * 3.2);
    }
    // weave, plainer where it is in the light
    x = U + V * 0.75; z = x - M.floor(x / 4) * 4; i = M.floor(x / 4); m = (0.2 + 1.1 * vn(U / 34, V / 26, 23)) * (1.3 - a);
    if (z < 1.1 && (M.floor(V / 2) + i) % 5) a -= 0.05 * m;
    if (e < 6) a += e < 0.8 ? 0.12 : e < 2 ? 0.03 : e < 2.6 ? -0.14 : 0;
    return pick(C.Rcloth, a < 0.84 ? a : 0.84 + (a - 0.84) * 0.5);
  }
  // Where it was torn it is mended: one thin vein of gold, off the middle, with two branches. [angle, ring, ...]
  var VEIN = [[0.66, 2.6, 0.62, 3.6, 0.50, 4.6, 0.46, 5.5, 0.36, 6.3, 0.33, 7.2, 0.22, 8.1, 0.16, 9.3], [0.46, 5.5, 0.60, 6.1, 0.66, 6.8, 0.78, 7.3], [0.33, 7.2, 0.18, 7.5, 0.08, 7.9]];
  function thread(D, zb, id, s, tw) {
    var b, q, i, t, th, u, r, h, d, m, x, y, z, a, X, Y, j, g, w;
    for (b = 0; b < VEIN.length; b++) for (q = VEIN[b], i = 0; i + 3 < q.length; i += 2) for (t = 0; t < 1; t += 0.012) {
      u = mix(q[i + 1], q[i + 3], t); th = mix(q[i], q[i + 2], t) + 0.012 * sin(u * 11 + b); r = ringAt(u); h = relief(th, u, tw, PI); d = r[3]; m = 1 + h / max(0.12, r[2]);
      x = r[2] * sin(th) * m + (u < 5 ? 0.30 * smooth(4.4, 0, u) : 0); g = d * cos(th) * m; z = r[1] + g * cos(r[5] * RAD); y = r[0] + g * sin(r[5] * RAD); a = s[0] * RAD * (1 - smooth(9.6, 12.6, u));
      X = M.floor((MX - FX + s[3] * (1 - smooth(9, 13, u)) + (x * cos(a) + z * sin(a)) * s[1]) * 2); Y = M.floor((s[2] + y * s[1] - FY) * 2); j = Y * FW + X; if (X < 1 || Y < 1 || X >= FW - 1 || Y >= FH - 1 || id[j] !== 1) continue;
      if ((z * cos(a) - x * sin(a)) * s[1] * 2 < zb[j] - 3) continue;
      w = vn(u * 5 + b * 9, 2, 26); D[j] = pick(C.Rgold, w > 0.45 ? 0.8 : 0.55); if (w > 0.72) D[j + 1] = pick(C.Rgold, 1); 
    }
  }
  // the same hood once more, very small, at the edge of the small water, and under it its reflection
  function again(g, e) {
    var w = 58, h = 30, c = buf(w, h), q = c.getContext('2d'), f; q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(A.f[0], 0, 0, w, h);
    q.globalCompositeOperation = 'lighter'; q.globalAlpha = 0.16; q.drawImage(A.f[0], 0, 0, w, h); q.globalAlpha = 1;
    q.globalCompositeOperation = 'destination-in'; f = q.createRadialGradient(w / 2, h - 6, 10, w / 2, h - 6, 27); f.addColorStop(0, '#000'); f.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = f; q.fillRect(0, 0, w, h);
    f = M.round((e.x - FX) * 2 - w / 2); w = M.round((e.y + 4 - FY) * 2);
    g.imageSmoothingEnabled = false; g.drawImage(c, f, w - h); g.globalAlpha = 0.3; g.save(); g.translate(0, w * 2); g.scale(1, -1); g.drawImage(c, f, w - h); g.restore(); g.globalAlpha = 1;
  }
  // In the hood: a little lining, and then the same black water, the same moon.
  function inside(X, Y, e, l, eye) {
    var q, x, y, d, r;
    if (e < 9) return e < 2.5 ? pick(C.Rcloth, 0.5 - e * 0.07) : pick(C.Rin, 0.4 - e * 0.042);
    if (!eye) return pick(C.Rin, 0.03);
    x = FX + X / 2 - eye.x; y = FY + Y / 2 - eye.y - 4; r = smooth(8, 26, e); d = M.hypot(x, y + 3.6);
    q = y < 0 ? 0.02 + 0.36 * M.exp(-max(0, d - 4) / 4) + 0.14 * M.exp(y / 3) : (y < 0.5 ? 0.62 * M.exp(-abs(x) / 16) : 0.02);
    return pick(C.Rin, mix(0.02, q, r));
  }

  // ---- the sky and the mist ----------------------------------------------------------------------
  function sky() {
    var cx = (MX + 20) * 2, cy = (SH - 50) * 2, w = 440;
    A.sky = sheet(w, SH * 2, function (X, Y) {
      var d = M.hypot(X - cx, Y - cy) / 100, f = Y / (SH * 2), v;
      v = 0.03 + 0.2 * M.pow(f, 3) + 0.5 * M.exp(-d * d * 0.95) + 0.06 * M.exp(-d * 0.9);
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
    if (e && A.s > 4) { d = max(-5, min(5, (A.rx - A.px) * 0.06)); mite(g, 10 + mx + e.x - d, y0 + e.y + 6.5, 0); mite(g, 10 + mx + e.x + d, y0 + e.y + 6.5, 1); }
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
    R.Lens7.light(x, fy - 86, 150, 0.32, COLD, true);
    if (r && !r.hidden) R.Lens7.light(r.x - cx, fy + r.y - 25, 30, 0.75, WARM);     // the gold in him is warm
    q.ray = { x: x, y: fy - 88, s: 0.12, col: COLD, len: 0.5 };
    q.knee = 0.84; q.bloom = 0.7; q.wide = 0.45; q.fog = 0.3; q.fogC = [0.16, 0.27, 0.33]; q.fogY = fy - 38; q.fogH = 16; q.fogV = 1.5;
    q.lift[1] = 0.008; q.lift[2] = 0.014; q.vig = 0.5; q.con = 1.08; q.grain = 0.01;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
