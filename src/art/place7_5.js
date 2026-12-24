// SHOW ME MY RIVAL - place 5 of the seventh fight, THE TOLL: a timber stage hung in a bell tower over a furnace (ART7.md).
// The bell and the wheels are painted once, upright, and turned while drawing: one call each, any angle, no stepping.
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, cos = M.cos, abs = M.abs, min = M.min, max = M.max, TAU = M.PI * 2, Z, A = null;
  var PIV = -162, LIP = 110, SWING = 0.165;              // the bell's axle above the floor, how far below it the mouth is, the widest angle
  var EDGE = 14, DEPTH = 44, REAR = -8;                  // the stage: front edge, eye height, back edge (units from the floor line)

  // ---------------------------------------------------------------- colour: the ramps of R7, stepped finer, and a few mixed
  var RGB = [[0, 0, 0]], C = {};
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function sm(a, b, v) { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }
  function gau(v, w) { v /= w; return M.exp(-v * v); }
  function mixc(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function c7(q) { return R.Pal.rgb[R.Pal.R7[q.slice(0, -1)][+q.slice(-1)]]; }
  // stops 'night1', or 'night1+ember2*0.3' for a mix; n tones
  function ramp(name, stops, n) {
    var s = stops.split(' ').map(function (q) { var m = /^(\w+)\+(\w+)\*([\d.]+)$/.exec(q); return m ? mixc(c7(m[1]), c7(m[2]), +m[3]) : c7(q); }), i, f, j, o = C[name] = [];
    for (i = 0; i < n; i++) { f = i / (n - 1) * (s.length - 1); j = min(s.length - 2, M.floor(f)); o.push(RGB.length); RGB.push(mixc(s[j], s[j + 1], f - j)); }
    return o;
  }
  function colours() {
    var i, k, a, b, o; RGB.length = 1; PX = 0;
    ramp('cool', 'night0 night1 night1+stone2*0.5 stone2+night2*0.5 stone3+night3*0.45 stone4+night4*0.4', 11);
    ramp('warm', 'night0+ember0*0.35 stone0+ember0*0.6 stone1+ember0*0.55 stone1+ember1*0.42 stone2+ember1*0.6 ember2+stone2*0.35', 11);
    C.wall = [C.cool]; a = C.cool; b = C.warm;
    for (k = 1; k < 4; k++) { o = []; for (i = 0; i < 11; i++) { o.push(RGB.length); RGB.push(mixc(RGB[a[i]], RGB[b[i]], k / 4)); } C.wall.push(o); }
    C.wall.push(C.warm);
    ramp('sky', 'night1 night2 night3 night4 night5+steel4*0.3 steel4', 14);
    ramp('moon', 'steel3 steel4 steel5', 7);
    ramp('wood', 'wood0 wood1 wood2 wood3 wood4', 15);
    ramp('woodW', 'ember0 wood1+ember0*0.5 wood2+ember1*0.5 wood3+ember2*0.6 ember3+wood4*0.3 ember4', 15);
    ramp('woodC', 'night0 night1+wood0*0.4 night2+wood1*0.4 night3+wood3*0.4 night4+wood4*0.3 night5', 15);
    ramp('bronze', 'bronze0 bronze1 bronze2 bronze3 bronze4 gold5+bronze4*0.4', 19);
    ramp('bronzeW', 'ember0+bronze0*0.5 ember1+bronze1*0.6 ember2+bronze2*0.6 ember3+bronze3*0.45 ember4', 15);
    ramp('pat', 'patina0+bronze0*0.5 patina0+bronze1*0.3 patina1+bronze1*0.2 patina2+bronze2*0.25 patina3+bronze3*0.15', 13);
    ramp('patB', 'bronze0 patina0+bronze1*0.6 patina1+bronze2*0.55 patina2+bronze3*0.5 patina3+bronze4*0.5', 13);
    ramp('iron', 'stone0 stone1 stone2+steel1*0.4 steel2+stone3*0.5 steel3', 13);
    ramp('ironW', 'stone0+ember0*0.5 ember0+stone2*0.35 ember1+stone3*0.4 ember2+stone4*0.3 ember3', 11);
    ramp('fire', 'ember0 ember1 ember2 ember3 ember4 gold5', 16);
    ramp('gold', 'gold1 gold2 gold3 gold4 gold5', 9);
  }
  function T(r, v, x, y, rough) { return Z.tone(r, v, x, y, rough === undefined ? 0.5 : rough); }

  // ---------------------------------------------------------------- noise from a table: fast, and it repeats every 64 cells
  var N = new Float32Array(4096);
  function n2(x, y, s) {
    var i = M.floor(x), j = M.floor(y), u = x - i, v = y - j, a, b, i1; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); i += s * 7; j += s * 13; i1 = (i + 1) & 63; i &= 63;
    a = N[(j & 63) << 6 | i] * (1 - u) + N[(j & 63) << 6 | i1] * u; b = N[((j + 1) & 63) << 6 | i] * (1 - u) + N[((j + 1) & 63) << 6 | i1] * u; return a + (b - a) * v;
  }
  function f3(x, y, s) { return n2(x, y, s) * 0.55 + n2(x * 2.1 + 5.2, y * 2.1 + 3.1, s + 1) * 0.3 + n2(x * 4.3, y * 4.3, s + 2) * 0.15; }

  // ---------------------------------------------------------------- bake (own version: local colours, faster blur)
  function bake(l, r) {
    var cv = document.createElement('canvas'), w = l.w, h = l.h, n = w * h, g, id, d, k, c, s = l.img.d, p, a, b, i, j, ch, q, acc, L, st, S0, t, m;
    cv.width = w; cv.height = h; g = cv.getContext('2d'); id = g.createImageData(w, h); d = id.data; PX += n;
    if (!r) for (k = 0, j = 0; k < n; k++, j += 4) { c = s[k]; if (c) { p = RGB[c]; d[j] = p[0]; d[j + 1] = p[1]; d[j + 2] = p[2]; d[j + 3] = 255; } }
    else if (r === 1) {                                   // a little soft: whole numbers, one pass
      a = new Uint8Array(n * 4); for (k = 0, j = 0; k < n; k++, j += 4) { c = s[k]; if (c) { p = RGB[c]; a[j] = p[0]; a[j + 1] = p[1]; a[j + 2] = p[2]; a[j + 3] = 255; } }
      for (i = 0, k = 0; i < h; i++) for (j = 0; j < w; j++, k += 4) {
        p = j ? -4 : 0; q = j < w - 1 ? 4 : 0; m = i ? -w * 4 : 0; t = i < h - 1 ? w * 4 : 0; c = k + 3;
        acc = a[c + m + p] + a[c + m + q] + a[c + t + p] + a[c + t + q] + 2 * (a[c + m] + a[c + t] + a[c + p] + a[c + q]) + 4 * a[c]; if (!acc) continue;
        d[c] = acc >> 4; acc = 255 / acc;
        for (c = k; c < k + 3; c++) d[c] = (a[c + m + p] + a[c + m + q] + a[c + t + p] + a[c + t + q] + 2 * (a[c + m] + a[c + t] + a[c + p] + a[c + q]) + 4 * a[c]) * acc;
      }
    } else for (ch = 0; ch < 4; ch++) {
      a = new Float32Array(n); b = new Float32Array(n);
      for (k = 0; k < n; k++) { c = s[k]; a[k] = c ? ch < 3 ? RGB[c][ch] : 255 : 0; }
      for (q = 0; q < 2; q++) {
        L = q & 1 ? h : w; st = q & 1 ? w : 1; m = 1 / (2 * r + 1);
        for (i = 0; i < (q & 1 ? w : h); i++) {
          S0 = q & 1 ? i : i * w; acc = a[S0] * r; for (j = 0; j <= r; j++) acc += a[S0 + st * min(L - 1, j)];
          for (j = 0; j < L; j++) { b[S0 + st * j] = acc * m; acc += a[S0 + st * (j + r + 1 < L ? j + r + 1 : L - 1)] - a[S0 + st * (j > r ? j - r : 0)]; }
        }
        t = a; a = b; b = t;
      }
      if (ch < 3) for (k = 0; k < n; k++) d[k * 4 + ch] = a[k]; else for (k = 0; k < n; k++) { c = a[k]; if (c > 0.8) { t = 255 / c; d[k * 4] = l3[k * 3] * t; d[k * 4 + 1] = l3[k * 3 + 1] * t; d[k * 4 + 2] = l3[k * 3 + 2] * t; } d[k * 4 + 3] = c; }
      if (ch === 0) l3 = new Float32Array(n * 3); if (ch < 3) for (k = 0; k < n; k++) l3[k * 3 + ch] = a[k];
    }
    g.putImageData(id, 0, 0); l.cv = cv; l.img = null; l3 = null; return l;
  }
  var PX = 0, l3 = null;
  // a sprite: a layer around its own middle, in fine pixels
  function spr(x0, y0, x1, y1) { return { ox: x0, oy: y0, w: x1 - x0, h: y1 - y0, img: R.Pix.make(x1 - x0, y1 - y0), cv: null }; }
  function turn(g, s, x, y, a, soft) { g.save(); g.translate(x, y); g.rotate(a); if (soft) g.imageSmoothingEnabled = true; g.drawImage(s.cv, s.ox / 2, s.oy / 2, s.w / 2, s.h / 2); g.restore(); }
  function at(g, s, x, y) { g.drawImage(s.cv, Z.half(x + s.ox / 2), Z.half(y + s.oy / 2), s.w / 2, s.h / 2); }
  // twice as large in hard pixels, so that a turned drawing keeps its edges
  function crisp(s) { var c = document.createElement('canvas'), g; c.width = s.w * 2; c.height = s.h * 2; g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(s.cv, 0, 0, s.w * 2, s.h * 2); s.cv = c; return s; }

  // ================================================================ far: the wall of the tower
  function windowAt(x, y, wx, top, bot, w) {              // 0 outside, 1 sky, 2 the lit reveal, 3 the dark reveal
    var u = abs(x - wx), h = y < top + w * 1.6 ? w * M.sqrt(cl((y - top) / (w * 1.6))) : w, H = y < top - 5 + (w + 4) * 1.6 ? (w + 4) * M.sqrt(cl((y - top + 5) / ((w + 4) * 1.6))) : w + 4;
    if (y > top && y < bot && u < h) return 1;
    if (y > top - 5 && y < bot + 6 && u < H) return y > bot ? 2 : (x < wx) === (wx < 90) ? 3 : 2;
    return 0;
  }
  var WIN = [[25, -146, -84, 6.5], [155, -146, -84, 6.5], [74, -152, -98, 5], [106, -152, -98, 5]];
  function wall() {
    var l = Z.lay(0.14, -182, 6), last = 0;
    Z.each(l, function (X, Y) {
      if (Y > -152 && X & 1) return last;                 // low down it is all haze: two pixels at a time
      return last = brick(X, Y);
    });
    function brick(X, Y) {
      var x = X / 2, y = Y / 2, e = x < 32 ? 32 - x : x > 148 ? x - 148 : 0, s = 1 + e * 0.017, yc = (y + 44) / s, u = e ? e * (1 + e * 0.006) * 1.2 + 200 * (x > 90) : x, r = M.floor(yc / 8.5), fy = yc / 8.5 - r, bx = u / 19 + (r & 1) * 0.5 + N[(r & 63) * 7 & 4095] * 0.3, b = M.floor(bx), fx = bx - b,
        big = n2(x * 0.03, y * 0.03, 3), v, w, k, q, d, cold = 0, c;
      if (y < -20) for (k = x < 90 ? 0 : 1; k < 4; k += 2) { q = WIN[k]; if (abs(x - q[0]) < 12 && y < -76) { c = windowAt(x, y, q[0], q[1], q[2], q[3]);
        if (c === 1) { d = abs(x - q[0]); if (d < 0.7 || abs((y - q[1]) % 15 - 7) < 0.6) return C.cool[1]; c = M.hypot(x - 158.6, y + 112); return c < 3.6 ? T(C.moon, 0.95 - 0.5 * gau(M.hypot(x - 157.8, y + 113), 1.1), X, Y) : T(C.sky, 0.50 + 0.36 * sm(q[1], q[2], y) + 0.45 * (f3(x * 0.12 + 3, y * 0.09, 5) - 0.5) + (k === 1 ? 0.3 * gau(c, 11) : 0), X, Y); }
        if (c) return T(C.sky, c === 2 ? 0.46 - abs(y + 110) * 0.003 : 0.04, X, Y); }
        // its light, falling inwards
        d = (y - q[1]) * (k & 1 ? -0.55 : 0.55) * (k > 1 ? -0.3 : 1); if (y > q[1] + 6 && abs(x - q[0] - d) < 24) cold += gau(x - q[0] - d, 5 + (y - q[1]) * 0.10) * 0.3 * (1 - sm(-90, -20, y)); }
      v = 0.17 + 0.16 * big + cold;
      // masonry shows where light rakes it, and rests elsewhere
      d = 0.35 + 0.9 * sm(0.45, 0.75, n2(x * 0.045 + 9, y * 0.05, 8)) + cold;
      q = N[(b * 31 + r * 17) & 4095] - 0.5; v += q * 0.13 * d;
      if (fy < 0.09 || fx < 0.04) v -= 0.10 * d; else if (fy < 0.2) v += 0.05 * d;
      // the shafts in the corners, and one string course
      d = abs(e ? e : min(x - 32, 148 - x)); if (d < 5) { q = (e ? -d : d) / 5; v += 0.02 + 0.12 * gau(q + (x < 90 ? -0.3 : 0.3) * (e ? 1 : 1), 0.35) - 0.12 * sm(0.75, 1, abs(q)); }
      d = yc + 40; if (d > -3 && d < 1.5) v += d < -1.4 ? 0.12 : d < 0.4 ? 0.02 : -0.12;
      // tall blind arches, under it
      if (!e && y > -80) { d = abs(((x - 32) % 29) - 14.5); q = y < -22 ? 11.5 * M.sqrt(cl((y + 37) / 15)) : 11.5; if (d < q - 2.4) v = 0.14 + 0.62 * sm(-42, -4, y) * (1 - 0.35 * d / 10) + 0.05 * (big - 0.5); else if (d < q - 1.2) v -= 0.10; else if (d < q + 1.8 && y > -39) v += y < -22 && M.abs(M.sin(M.atan2(y + 22, d) * 9)) < 0.25 ? 0 : 0.11; }
      w = sm(-92, -8, y + 14 * (big - 0.5)); v += 0.10 * sm(-40, 2, y) + 0.34 * sm(-12, 22, y); v -= 0.10 * sm(-30, -90, y) * sm(50, 0, abs(x - 90));
      c = C.wall[max(0, min(4, M.round(w * 4 + (N[(X * 13 + Y * 71) & 4095] - 0.5) * 0.6)))]; return T(c, v, X, Y, 0.4);
    }
    return bake(l, 1);
  }

  // ================================================================ wheels
  // R0 radius, n teeth, sp spokes; ir / wr = ramps; dim = how far it stands back in the haze
  function wheel(R0, n, sp, tooth, hub, r1, dim, seed) {
    var m = M.ceil((R0 + tooth + 2) * 2), l = spr(-m, -m, m, m);
    Z.each(l, function (X, Y) {
      var x = (X + 0.5) / 2, y = (Y + 0.5) / 2, r = M.hypot(x, y), a = (M.atan2(y, x) / TAU + 1) % 1, u = a * n, tu = abs(u - M.floor(u) - 0.5) * 2, rw = R0 * 0.17, v = 0, h, s, d, k, q;
      if (r > R0) { if (r > R0 + tooth || tu > 0.66 - 0.32 * (r - R0) / tooth) return 0; v = 0.52 + (u % 1 < 0.35 ? 0.16 : u % 1 > 0.6 ? -0.18 : 0) + (r > R0 + tooth - 0.7 ? 0.12 : 0); }
      else if (r > R0 - rw) {                             // the rim: two fillets and a sunk web with bolts
        d = (R0 - r) / rw; v = d < 0.12 ? 0.62 : d < 0.2 ? 0.26 : d > 0.88 ? 0.56 : d > 0.8 ? 0.24 : 0.4;
        q = a * sp * 3; q = abs(q - M.floor(q) - 0.5) * TAU * r / sp / 3; k = abs(r - R0 + rw * 0.5); if (d > 0.2 && d < 0.8) { s = M.hypot(q, k); if (s < rw * 0.17) v = 0.6 - 0.25 * s / rw * 6; else if (s < rw * 0.25) v = 0.2; }
        q = a * sp + 0.5; q = abs(q - M.floor(q) - 0.5) * TAU * r / sp; if (q > TAU * r / sp / 2 - 0.5) v -= 0.18;
      } else if (r < hub) { d = r / hub; v = d < 0.28 ? 0.14 : d < 0.36 ? 0.7 : d < 0.62 ? 0.42 : d < 0.7 ? 0.24 : d < 0.94 ? 0.5 : 0.68; }
      else {                                              // spokes that swell at both ends, like the great wheel of a clock
        s = a * sp + 0.5; d = abs(s - M.floor(s) - 0.5) * TAU * r / sp; q = (r - hub) / (R0 - rw - hub); h = R0 * 0.042 + R0 * 0.10 * M.pow(abs(q * 2 - 1), 4.5) + R0 * 0.028 * gau(q - 0.5, 0.07); if (d > h) return 0;
        v = d > h - 0.8 ? 0.6 : d > h - 1.5 ? 0.3 : 0.44; if (abs(q - 0.5) < 0.05) v += 0.12;
      }
      v += (f3(x * 0.16, y * 0.16, seed) - 0.5) * 0.28; s = f3(x * 0.09 + 3, y * 0.09, seed + 4) + (v < 0.35 ? 0.12 : 0);
      return T(s > 0.60 && r1 === C.bronze ? C.patB : r1, v * dim, X, Y);
    });
    return l;
  }

  function broken(s) {                                    // the same wheel with a bite torn out of it
    var c = document.createElement('canvas'), g, i, a, m = s.w / 2; c.width = s.w; c.height = s.h; g = c.getContext('2d'); g.drawImage(s.cv, 0, 0); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(m - 8, m - 22);
    for (i = 0; i <= 10; i++) { a = -2.55 + i * 0.13; g.lineTo(m + cos(a) * m * (i === 0 || i === 10 ? 0.62 + (i % 3) * 0.2 : 1.5), m + sin(a) * m * 1.5); } g.lineTo(m + 12, m - 44); g.lineTo(m + 3, m - 36); g.fill();
    return { ox: s.ox, oy: s.oy, w: s.w, h: s.h, cv: c };
  }

  // ================================================================ timber
  // one squared beam from a to b, w thick. lit: how much of the furnace reaches it (0..1) at its two ends
  function beam(l, x0, y0, x1, y1, w, seed, f0, f1, dim) {
    var L = M.hypot(x1 - x0, y1 - y0) * 2, dx = (x1 - x0) * 2 / L, dy = (y1 - y0) * 2 / L, up = dx < 0 || dx === 0 && dy < 0 ? -1 : 1;
    if (dim === undefined) dim = 1;
    Z.poly(l, [(x0 * 2 - dy * w), (y0 * 2 + dx * w), (x1 * 2 - dy * w), (y1 * 2 + dx * w), (x1 * 2 + dy * w), (y1 * 2 - dx * w), (x0 * 2 + dy * w), (y0 * 2 - dx * w)], function (X, Y) {
      var a = (X - x0 * 2) * dx + (Y - y0 * 2) * dy, b = ((X - x0 * 2) * -dy + (Y - y0 * 2) * dx) / w * up, f = f0 + (f1 - f0) * a / L, g, v, k = a / 2;
      g = n2(k * 0.045, b * 3.2 + seed, seed) * 0.6 + n2(k * 0.11, b * 7 + 7, seed + 3) * 0.4;
      v = 0.30 + (g - 0.5) * 0.42; if (g < 0.27) v -= 0.12;
      if (b > 0.35) v -= 0.10;                            // the side that turns away
      if (abs(b - 0.35) < 0.06) v += 0.08;
      if (b < -1 + 3 / w) return T(f > 0.5 ? C.wood : C.woodC, (0.52 + (g - 0.5) * 0.3) * dim, X, Y);
      if (b > 1 - 3 / w && f > 0.05) return T(C.woodW, (0.30 + f * 0.5 + (g - 0.5) * 0.3) * dim, X, Y);
      if (b > 0.35 && f > 0.25) return T(C.woodW, (v + f * 0.22) * dim, X, Y);
      return T(f < 0.2 ? C.woodC : C.wood, v * dim, X, Y);
    });
  }
  function strap(l, x, y, w, h, f) {                      // an iron band with two bolts, around an upright or level beam
    Z.each(l, function (X, Y, c) { if (!c) return; var u = (X / 2 - x) / w, v = (Y / 2 - y) / h, e = min(u, v, 1 - u, 1 - v), t = 0.42 + (f3(X * 0.1, Y * 0.1, 5) - 0.5) * 0.3 - v * 0.12; if ((w > h ? v : u) < 0.2) t += 0.16; if ((w > h ? v : u) > 0.82) t -= 0.2; e = w > h ? min(abs(u - 0.2), abs(u - 0.8)) * w : min(abs(v - 0.2), abs(v - 0.8)) * h; k = M.hypot(e, w > h ? (v - 0.5) * h : (u - 0.5) * w); if (k < 1.1) t = k < 0.7 ? 0.7 : 0.15; return T(f ? C.ironW : C.iron, t, X, Y); }, x * 2, y * 2, (x + w) * 2, (y + h) * 2); var k;
  }
  function frame() {
    var l = Z.lay(0.42, -184, 6), i, s, x;
    // behind: rafters that cross the well, further off, so paler and thinner
    beam(l, -76, -128, 40, -170, 6, 21, 0, 0, 0.62); beam(l, 256, -128, 140, -170, 6, 22, 0, 0, 0.62);
    beam(l, -78, -88, 8, -88, 7, 23, 0.1, 0.1, 0.7); beam(l, 172, -88, 258, -88, 7, 24, 0.1, 0.1, 0.7);
    for (i = 0; i < 2; i++) {
      s = i ? -1 : 1; x = i ? 180 : 0;
      beam(l, x + s * 6, -108, x + s * 46, -160, 8, 3 + i, 0.12, 0, 0.9);                    // the brace
      beam(l, x - s * 6, -52, x - s * 60, 0, 9, 7 + i, 0.4, 0.9, 0.9);
      beam(l, x, -184, x, 6, 15, 11 + i, 0, 1);                                             // the king post
      beam(l, x - s * 66, -184, x - s * 66, 6, 12, 15 + i, 0, 0.8, 0.85);
      strap(l, x - 7.5, -112, 15, 8); strap(l, x - 7.5, -58, 15, 8, 1); strap(l, x - 7.5, -20, 15, 6, 1);
    }
    beam(l, -80, -166, 260, -166, 17, 31, 0, 0, 0.95);                                       // the headstock's bearer
    strap(l, 52, -175, 9, 17); strap(l, 119, -175, 9, 17);
    return bake(l, 0);
  }

  // ================================================================ the bell
  var PROF = [[13, 11], [15, 20], [18, 28], [23, 33.5], [32, 36.5], [46, 38.2], [62, 40.5], [76, 44], [88, 49.5], [97, 55], [104, 59.5], [108, 60.5], [110, 60]];
  function bell() {
    var U = 136, V = 120, W2 = U * 2, H2 = V * 2, H = new Float32Array(W2 * H2), pr = new Float32Array(H2 + 4), i, j, k, y, q, a, b, t, cr, br, front, inside;
    for (i = 0; i < H2 + 4; i++) { y = i / 2; for (k = 0; k < PROF.length - 2 && PROF[k + 1][0] < y; k++); a = PROF[k]; b = PROF[k + 1]; t = cl((y - a[0]) / (b[0] - a[0])); pr[i] = y < 13 ? 0 : a[1] + (b[1] - a[1]) * t; }
    for (k = 0; k < 2; k++) for (q = pr.slice(), i = 32; i < 216; i++) pr[i] = (q[i - 3] + q[i - 2] + q[i - 1] + q[i] + q[i + 1] + q[i + 2] + q[i + 3]) / 7;
    function wAt(y) { var i = max(0, min(H2, y * 2)), f = i | 0; return pr[f] + (pr[f + 1] - pr[f]) * (i - f); }
    // the skin of the bell, unrolled: height of the relief. u = angle * 40 from the middle, v = units below the axle
    function cap(x0, y0, r0, x1, y1, r1, h) {
      var m = max(r0, r1), X, Y, dx = x1 - x0, dy = y1 - y0, qq = dx * dx + dy * dy || 1, t, r, d, o;
      for (Y = M.floor((min(y0, y1) - m) * 2); Y <= (max(y0, y1) + m) * 2; Y++) for (X = M.floor((min(x0, x1) - m) * 2); X <= (max(x0, x1) + m) * 2; X++) {
        t = cl(((X / 2 - x0) * dx + (Y / 2 - y0) * dy) / qq); r = r0 + (r1 - r0) * t; d = M.hypot(X / 2 - x0 - dx * t, Y / 2 - y0 - dy * t) / r; if (d >= 1) continue;
        o = Y * W2 + X + U; d = h * M.sqrt(1 - d * d); if (o >= 0 && o < H.length && H[o] < d) H[o] = d;
      }
    }
    function ring(v, r, h) { cap(-68, v, r, 68, v, r, h); }
    function mourner(u, s, kind, z) {                     // z = its size; s = the way it walks
      var y = 69;
      cap(u, y - 15 * z, 2.2, u - s * 1.6, y - 1.5, 3.9, 1.6); cap(u - s * 2.5, y - 6, 1.5, u - s * 5.2, y - 0.8, 1.5, 1);
      cap(u + s * 0.9, y - 17.4 * z, 2.2, u - s * 0.6, y - 15.5 * z, 2.4, 2.1); cap(u + s, y - 12.5 * z, 1.4, u + s * 4.6, y - 10.5 * z, 1, 2);
      if (kind === 0) { cap(u + s * 5, y - 23, 0.6, u + s * 5, y - 0.5, 0.6, 1.4); cap(u + s * 5, y - 21, 2.1, u + s * 5, y - 20, 1.6, 1.8); }                      // a lamp
      else if (kind === 1) { cap(u + s * 4.6, y - 24, 0.4, u + s * 4.6, y - 9, 1.1, 1.8); cap(u + s * 2.6, y - 10.4, 0.7, u + s * 6.6, y - 10.4, 0.7, 1.6); }        // a sword, held up
      else { cap(u + s * 5, y - 24, 0.6, u + s * 5, y - 0.5, 0.6, 1.4); cap(u + s * 4, y - 22, 1.2, u - s * 2, y - 21, 0.8, 1.1); cap(u + s * 4, y - 20.6, 1, u - s * 1, y - 19.8, 0.5, 1); }    // a banner
    }
    ring(20.5, 1, 1.5); ring(23.5, 1.7, 2.4); ring(26.5, 0.8, 1.2);
    for (i = -11; i <= 11; i++) {                          // a line of writing nobody reads any more
      q = i * 5.6; j = Z.h32(i, 5, 3); cap(q, 29.6, 0.7, q, 35, 0.7, 1.5); if (j & 1) cap(q, 29.8, 0.6, q + 2.6, 31.4, 0.6, 1.4); if (j & 2) cap(q, 32.4, 0.6, q + 2.8, 32.4, 0.6, 1.4); if (j & 4) cap(q + 2.6, 32, 0.6, q + 2.6, 35, 0.6, 1.4); if (j & 8) cap(q, 34.8, 0.6, q + 2.4, 34.2, 0.6, 1.4);
    }
    ring(38, 0.8, 1.2); ring(40.5, 1.5, 2);
    for (i = 0; i < 6; i++) { a = -M.PI / 2 + (i - 2.5) * 0.5; cap(cos(a) * 4, 53 + sin(a) * 4, 0.9, cos(a) * 10.5, 53 + sin(a) * 9.5, 0.45, 1.5); }                     // the saint, and his six blades
    cap(0, 54, 3, 0, 68, 5.6, 1.9); cap(0, 50.4, 2.5, 0, 52, 2.2, 2.8); cap(-3.4, 57, 1.5, 0, 61, 1.2, 2.4); cap(3.4, 57, 1.5, 0, 61, 1.2, 2.4); cap(0, 58, 0.7, 0, 68.6, 0.5, 3);
    for (i = 1; i < 6; i++) { mourner(-4 - i * 12, 1, i % 3, 0.94 + 0.06 * (i & 1)); mourner(4 + i * 12, -1, (i + 1) % 3, 1 - 0.06 * (i & 1)); }
    ring(71.5, 1.4, 2); ring(74, 0.7, 1.1);
    for (i = -15; i <= 15; i++) cap(i * 4.2, 78.4, 1.2, i * 4.2 + 1.3, 80.6, 0.5, 1.2);        // leaves
    ring(84, 0.7, 1.1); ring(94.5, 1.1, 1.8); ring(97.5, 1.8, 2.6); ring(101, 1, 1.6);
    // the crack, [u, v] pairs, and its branches
    cr = [[22, 112], [20.5, 103], [23.5, 97], [20, 90], [21.5, 84], [16.5, 77], [18.5, 70], [14, 62], [16, 55], [12.5, 47], [14.5, 41], [12, 33]]; br = [[[20, 90], [26, 85], [27.5, 78], [32, 73]], [[14, 62], [8, 58], [6.5, 52]], [[23.5, 97], [30, 95.5], [35, 91]], [[16.5, 77], [10, 74.5], [7, 70]]];
    function crack(u, v) {                                // distance, less the width there
      var m = 9, k, i, q, a, b, t, d, dx, dy;
      if (u < 2 || u > 38 || v < 30) return 9;
      for (k = 0; k < 5; k++) for (q = k ? br[k - 1] : cr, i = 0; i < q.length - 1; i++) { a = q[i]; b = q[i + 1]; dx = b[0] - a[0]; dy = b[1] - a[1]; t = cl(((u - a[0]) * dx + (v - a[1]) * dy) / (dx * dx + dy * dy)); d = M.hypot(u - a[0] - dx * t, v - a[1] - dy * t) - (k ? 0.65 - 0.5 * (i + t) / (q.length - 1) : 0.35 + 0.95 * sm(33, 105, v)); if (d < m) m = d; }
      return m;
    }
    var E = 0.155, RY = 60 * E;
    front = spr(-126, -24, 126, (LIP + 2) * 2);
    Z.each(front, function (X, Y) {
      var x = (X + 0.5) / 2, y = (Y + 0.5) / 2, w, yb = y + 4, k, z, n, f, u, h, hx, hy, o, v, d, p, s, c, lip = y > 80 && abs(x) < 60.4 ? LIP - E * M.sqrt(60.4 * 60.4 - x * x) : LIP;
      if (y > lip) return 0;
      for (k = 0; k < 5; k++) { w = wAt(yb); z = w * w - x * x; yb = y + E * M.sqrt(z > 0 ? z : 0); }
      w = wAt(yb); if (abs(x) > w || yb < 13.2) return 0;
      n = x / w; f = M.asin(n); u = f * 40; o = min(H2 - 2, max(1, M.round(yb * 2))) * W2 + max(1, min(W2 - 2, M.round(u * 2) + U)); h = H[o]; hx = H[o + 1] - H[o - 1]; hy = H[o + W2] - H[o - W2];
      // bronze: a broad light from the left, a thin hard streak beside it, a warm one coming back from the right
      v = 0.27 + 0.33 * gau(n + 0.42, 0.24) + 0.16 * gau(n + 0.63, 0.035) + 0.14 * gau(n - 0.62, 0.2) - 0.24 * sm(0.72, 1, abs(n)) - 0.10 * sm(60, 14, yb) + 0.07 * sm(80, 100, yb);
      v += (f3(u * 0.09, yb * 0.05, 11) - 0.5) * 0.18; if (yb > 41 && yb < 70 && h < 0.3) v -= 0.07;
      d = hx * 0.22 - hy * 0.24; v += (d > 0.34 ? 0.34 : d < -0.24 ? -0.24 : d) + h * 0.035;
      c = crack(u, yb); if (c < 0) return T(C.gold, 0.55 + 0.6 * cl(-c), X, Y, 0.2); if (c < 1) { if (crack(u - 0.9, yb - 0.6) < 0) return T(C.bronze, 0.1, X, Y); v += 0.12; }
      if (yb > 107) v += 0.18;
      // verdigris runs down from every ledge that holds water, further where the bronze is old
      p = 0; for (k = 0; k < 4; k++) { s = [18, 41.5, 72.5, 98][k]; d = yb - s; if (d > -1.5) { d = d / ((1.5 + 44 * M.pow(n2(u * 0.55, k * 5, 13), 2.8) * (1.25 - 0.2 * k)) * (0.5 + n2(u * 0.055 + 2, k * 3, 19))); p = max(p, 1.05 - d); } }
      p = cl(p) * (0.55 + 0.75 * f3(u * 0.12, yb * 0.07, 17)) + 0.25 * sm(34, 16, yb); if (h > 1.2) p -= 0.3; p -= 0.22 * gau(n + 0.42, 0.3);
      p += (n2(u * 1.3, yb * 0.35, 29) - 0.5) * 0.22; if (p > 0.50) return T(C.pat, v * 1.05 - 0.04 + 0.26 * (p - 0.5) / 0.5, X, Y);
      if (p > 0.34) return T(C.patB, v * 1.0 - 0.02, X, Y);
      if (abs(n) > 0.955) return T(n > 0 || yb > 88 ? C.bronzeW : C.pat, n > 0 ? 0.42 + 0.35 * sm(40, 108, yb) : 0.5, X, Y);
      d = sm(0.35, 0.95, n) * 0.6 + sm(84, 108, yb) * 0.55; if (d > 0.55) return T(C.bronzeW, v + 0.04, X, Y);
      return T(C.bronze, v, X, Y);
    });
    // crown loops, and the block it hangs from
    for (i = -2; i <= 2; i++) Z.line(front, i * 13, 34, i * 9, 8, 7, 6, function (t, s, X, Y) { return T(s < -0.3 ? C.pat : C.bronze, 0.42 - s * 0.28 + (t > 0.85 ? -0.2 : 0), X, Y); });
    Z.each(front, function (X, Y, c) { var x = X / 2, y = Y / 2, b = y / 11, g; if (abs(x) > 40 - 10 * b * b && y > -4 || y > 7.5 || abs(x) > 40) return; g = n2(x * 0.06, y * 0.8, 41); if (abs(abs(x) - 22) < 4) return T(C.iron, 0.4 + (y < -10 ? 0.2 : 0) + (abs(abs(x) - 22) > 3.3 ? -0.2 : 0), X, Y); return T(y < -9.5 ? C.woodC : C.wood, 0.34 + (g - 0.5) * 0.5 - b * 0.12, X, Y); }, -90, -24, 90, 16);
    bake(front, 0);
    // the mouth, seen from below: the far inner wall takes the furnace
    inside = spr(-126, (LIP - 12) * 2, 126, (LIP + 12) * 2);
    Z.each(inside, function (X, Y) {
      var x = (X + 0.5) / 2, y = (Y + 0.5) / 2 - LIP, q = x * x / 3648 + y * y / (RY * RY), i, v, n = x / 60, c;
      if (q > 1) return 0;
      i = x * x / 3170 + (y + 0.4) * (y + 0.4) / (RY * RY * 0.78);
      if (i > 1) return T(C.bronzeW, (y > 0 ? 0.80 : 0.5) - 0.2 * abs(n) + 0.12 * (n2(x * 0.3, 1, 4) - 0.5), X, Y);       // the thickness of the lip
      c = abs(x - 27 + (y - 4) * 0.7 + 1.3 * sin(y * 1.1)); if (y > -3 && c < 0.9) return T(C.gold, 0.8, X, Y, 0.2);
      v = 0.10 + 0.50 * sm(-0.2, 0.95, y / RY + 0.10 * n) * (1 - 0.5 * n * n) + 0.10 * (abs(i - 0.62) < 0.05 ? 1 : 0) + (f3(x * 0.12, y * 0.35, 23) - 0.5) * 0.12;
      return T(C.bronzeW, v, X, Y);
    });
    bake(inside, 0); return { front: crisp(front), inside: crisp(inside) };
  }
  function clapper() {                                    // hangs from (0, 0), its ball 72 below
    var l = spr(-26, 0, 26, 184);
    Z.line(l, 0, 0, 0, 140, 7, 9, function (t, s, X, Y) { return T(C.ironW, 0.34 - s * 0.24 + 0.25 * sm(0.6, 1, t), X, Y); });
    Z.line(l, 0, 160, 0, 176, 11, 7, function (t, s, X, Y) { return T(C.ironW, 0.55 - s * 0.2 + t * 0.2, X, Y); });
    Z.disc(l, 0, 148, 19, function (X, Y, u, v) { var d = M.sqrt(max(0, 1 - u * u - v * v)); if (abs(v + 0.1) < 0.09) return T(C.gold, 0.35 + 0.4 * d - u * 0.2, X, Y); return T(C.ironW, 0.18 + 0.28 * d + 0.42 * sm(0.1, 0.95, v) - u * 0.14 + (f3(X * 0.08, Y * 0.08, 6) - 0.5) * 0.2, X, Y); }, 17);
    bake(l, 0); return crisp(l);
  }

  // ================================================================ the stage: boards that run to one point, gaps with the furnace in them
  function boards(st) {
    var m = 14 + M.ceil(152 * (1 + EDGE / DEPTH)), l = { ox: -m * 2, oy: REAR * 2, w: (180 + 2 * m) * 2, h: (34 - REAR) * 2 }, H1 = EDGE * 2; l.img = R.Pix.make(l.w, l.h);
    Z.each(l, function (X, Y) {
      var y = Y / 2, x = X / 2, s = 1 + min(y, EDGE) / DEPTH, u = (x - 90) / s + 90, B = 12.5, bi, bf, g, v, d, vv, ch, q, k, e;
      if (Y < H1) {
        bi = M.floor(u / B); bf = (u / B - bi); q = N[(bi * 37 + 11) & 4095]; vv = DEPTH / s;
        if (Y < REAR * 2 + 3 && q > 0.4 + Y * 0.02 + 0.3) return 0;                      // boards do not end in one line
        ch = st * (0.3 + 0.7 * sm(0.35, 0.6, n2(u * 0.05 + 3, vv * 0.16, 27))) * sm(-2, EDGE, y + 6 * n2(u * 0.4, 2, 9) - 3); // how charred
        d = min(bf, 1 - bf) * B; g = 0.42 + 0.35 * N[(bi * 91 + 5) & 4095] + ch * 0.5;
        if (d < g) return 0;
        e = (abs(u - 90) > 66 || st > 0.6) && N[(bi * 53 + 3) & 4095] > 0.84; if (e && y > EDGE - 5 - 6 * n2(bf * 3, bi, 30) - st * 3) return abs(y - 9.5) < 1.8 && y > EDGE - 4 - 6 * n2(bf * 3, bi, 30) - st * 3 ? T(y < 8.6 ? C.woodW : C.wood, y < 8.6 ? 0.5 : 0.16, X, Y) : 0;     // broken short, the joist showing
        if (d < g + 0.55 / s) return T(C.woodW, 0.36 + 0.18 * n2(u, y, 3) + ch * 0.2, X, Y);
        v = 0.30 + (q - 0.5) * 0.20 + (n2(u * 1.5, vv * 0.10 + bi * 5, 33) - 0.5) * 0.34 + (n2(u * 4.4, vv * 0.22 + bi * 9, 35) - 0.5) * 0.16 + 0.10 * gau(bf - 0.3, 0.25);
        k = abs(vv - 38 - (bi & 1) * 1.2); if (k < 0.42 && (abs(bf - 0.22) < 0.05 || abs(bf - 0.78) < 0.05)) return C.iron[1];
        v -= 0.10 * sm(2, REAR, y); v += 0.05 * sm(4, EDGE, y); if (Y === H1 - 1) v += 0.16;
        if (ch > 0.4) { q = n2(u * 1.1, vv * 0.7, 44); return q > 0.66 && ch > 0.55 ? T(C.fire, 0.15 + (q - 0.66) * 2.2 * ch, X, Y) : T(C.wood, v * 0.4, X, Y); }
        return T(C.wood, v, X, Y);
      }
      // the front: one long adzed beam, iron on it, its lower edge in the light
      y -= EDGE; q = ((u % 58) + 58) % 58; k = y / 9; if (y > 9.3 && abs(q - 4) >= 3.4 && (y > 24 || abs(abs(q > 33 ? q - 62 : q - 4) - 5 - (y - 8) * 1.25) >= 2.3)) return 0; g = n2(u * 0.07, y * 0.9, 51) * 0.6 + n2(u * 0.22, y * 2, 53) * 0.4; ch = st * sm(0.4, 0.7, n2(u * 0.06, y * 0.1, 55) + k * 0.25);
      if (y > 8.6 + 0.6 * n2(u * 0.3, 0, 57) - ch * 1.4) {                              // the trestle it stands on, black against the fire
        d = q - 4; e = abs(d) < 3.4 ? d / 3.4 : abs(abs(d > 29 ? d - 58 : d) - 5 - (y - 8) * 1.25) < 2.3 && y < 24 ? ((d > 29 ? d - 58 : d) < 0 ? 1 : -1) * (abs(d > 29 ? d - 58 : d) - 5 - (y - 8) * 1.25) / 2.3 : 9;
        if (e === 9) return 0; return abs(e) > 0.72 ? T(C.woodW, 0.30 + 0.16 * sm(8, 20, y) + 0.2 * (g - 0.5), X, Y) : T(C.wood, 0.10 + (g - 0.5) * 0.3, X, Y);
      }
      if (q < 8) { e = min(q, 8 - q); d = M.hypot(q - 4, (y % 4.6) - 2.3); return y > 8 ? T(C.ironW, 0.75, X, Y) : d < 1.2 ? T(C.iron, d < 0.8 ? 0.62 : 0.1, X, Y) : T(C.iron, 0.36 + (e < 0.5 ? 0.16 : 0) - k * 0.1 + (g - 0.5) * 0.2, X, Y); }
      if (q < 9) return C.wood[0];
      if (y < 0.6) return T(C.wood, 0.55, X, Y);
      if (y > 7.6 - 0.8 * g) return T(C.woodW, 0.62 + (g - 0.5) * 0.6, X, Y);
      if (ch > 0.35) return T(n2(u * 0.9, y * 0.9, 58) > 0.64 ? C.fire : C.wood, 0.14 + 0.2 * ch * k, X, Y);
      v = 0.22 + (g - 0.5) * 0.55; if (g < 0.3) v -= 0.1; return T(k > 0.55 ? C.woodW : C.wood, v - 0.02 + 0.1 * k, X, Y);
    });
    return bake(l, 0);
  }

  // ================================================================ fire: a strip that repeats sideways, ten pictures that repeat in time
  var FN = 10, FW = 128, FH = 52;
  function fires() {
    var out = [], f, l;
    for (f = 0; f < FN; f++) {
      l = spr(0, 0, FW * 2, FH * 2);
      Z.each(l, function (X, Y) {
        var u = X / (FW * 2), y = 1 - Y / (FH * 2), t = f / FN, q, h, v;
        q = (n2p(u * 8, y * 4, 8, 4, t, 4) - 0.5) * 1.5 * y; h = n2p(u * 16 + q, y * 2.2, 16, 8, t, 4, 2) * 0.66 + n2p(u * 32 + q * 2, y * 5, 32, 16, t, 8, 4) * 0.34;
        v = (h - 0.5) * 2.1 + 0.86 - y * 1.45 + 0.25 * (n2p(u * 4, 0.5, 4, 1, 0, 1, 7) - 0.5); if (v < 0.2) return 0; v = (v - 0.2) / 1.5;
        return T(C.fire, 0.04 + v * 0.88, X, Y, 0.2);
      });
      out.push(bake(l, 0));
    }
    return out;
  }
  // noise that repeats after px cells sideways and moves up `run` cells while t goes 0..1 (run divides 64 cells -> loops when py = run)
  function n2p(x, y, px, py, t, run, s) {
    var i, j, u, v, a, b, i1; y += t * run; i = M.floor(x); j = M.floor(y); u = x - i; v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); s = (s || 1) * 11;
    i1 = (((i + 1) % px) + px) % px + s & 63; i = ((i % px) + px) % px + s & 63; a = ((j % run) + run) % run + s & 63; b = (((j + 1) % run) + run) % run + s & 63;
    return (N[a << 6 | i] * (1 - u) + N[a << 6 | i1] * u) * (1 - v) + (N[b << 6 | i] * (1 - u) + N[b << 6 | i1] * u) * v;
  }

  // ================================================================ ropes, weights, the near dark
  function rope() { var l = spr(-4, 0, 4, 400); Z.each(l, function (X, Y) { var s = (X + 0.5) / 2.6, k; if (abs(s) > 1) return 0; k = (((Y + X * 1.6) % 7) + 7) % 7; return T(C.wood, (k < 1.2 ? 0.12 : 0.62 - k * 0.04) - s * 0.2, X, Y); }); return bake(l, 0); }
  function sheave() {
    var l = spr(-15, -15, 15, 15);
    Z.disc(l, 0, 0, 13, function (X, Y, u, v) { var d = M.hypot(u, v), k; for (k = 0; k < 3; k++) if (M.hypot(u - 0.5 * cos(k * 2.094), v - 0.5 * sin(k * 2.094)) < 0.2) return C.iron[1]; return T(C.iron, d > 0.88 ? 0.62 : d > 0.74 ? 0.2 : d < 0.18 ? 0.75 : 0.45, X, Y); });
    return bake(l, 0);
  }
  function weight() {
    var l = spr(-20, -16, 20, 56);
    Z.line(l, 0, -14, 0, 4, 5, 5, function (t, s, X, Y) { return abs(s) < 0.3 && t < 0.5 ? 0 : T(C.iron, 0.4 - s * 0.2, X, Y); });
    Z.each(l, function (X, Y, c) { var y = Y / 52, w = 12 + 5 * y, s = (X + 0.5) / w, v; if (y < 0 || abs(s) > 1) return; v = 0.44 - s * 0.10 + (f3(X * 0.07, Y * 0.07, 61) - 0.5) * 0.4; if (s > 0.6) v -= 0.12; if (s < -0.85) v += 0.14; if (Y < 2) v += 0.2; if (abs(y - 0.25) < 0.06 || abs(y - 0.75) < 0.06) return T(C.iron, v - 0.08 + (abs(s) < 0.12 ? 0.3 : 0), X, Y); return y > 0.94 ? T(C.ironW, 0.8, X, Y) : y > 0.6 ? T(C.ironW, v + 0.05, X, Y) : T(C.iron, v, X, Y); }, -20, 0, 20, 52);
    return bake(l, 0);
  }
  function near() {
    var l = spr(-60, 0, 60, 200), a = spr(-140, -60, 140, 60), i, y;
    for (i = 0; i < 9; i++) { y = i * 21; Z.line(l, 0, y, 0, y + 15, i & 1 ? 7 : 17, i & 1 ? 7 : 17, function (t, s, X, Y) { return (i & 1) || abs(s) > 0.52 || Y < y - 4 || Y > y + 19 ? s < -0.5 ? C.iron[3] : C.iron[1] : 0; }); }
    beam(a, -66, -18, 52, -18, 22, 71, 0, 0, 0.30); Z.each(a, function (X, Y, c) { return c && (X > 84 || abs(X + 40) < 8) ? T(C.iron, 0.14 + (X > 96 || abs(X + 36) < 2 ? 0.1 : 0), X, Y) : undefined; });
    Z.line(a, 60, -16, 64, 34, 5, 5, C.iron[2]); Z.disc(a, 64, 42, 10, function (X, Y, u, v) { return u * u + v * v > 0.4 ? C.iron[2] : 0; });
    return { chain: bake(l, 2), beam: bake(a, 3) };
  }

  // the rail along the back edge, knocked together from what was there, and broken where someone went over
  function rail() {
    var l = Z.lay(0.82, -26, -2), i, x, a, b, q;
    for (i = -4; i < 9; i++) {
      x = i * 37 + 8 + N[i + 40] * 12; a = 14 + N[i + 60] * 5; q = (i + 1) * 37 + 8 + N[i + 41] * 12; b = 14 + N[i + 61] * 5;
      if ((i + 5) % 5 === 2) { beam(l, x, -a + 1, x + 15, -a + 8, 4, i + 70, 0.22, 0.3, 0.72); beam(l, q, -b + 1, q - 8, -b + 3, 4, i + 71, 0.22, 0.3, 0.72); }
      else { if (i & 1) beam(l, x, -a + 12, q, -b + 9, 3, i + 80, 0.3, 0.3, 0.6); beam(l, x - 3, -a + 2, q + 3, -b + 3, 4.4, i + 70, 0.22, 0.22, 0.75); }
    }
    for (i = -4; i < 10; i++) { x = i * 37 + 8 + N[i + 40] * 12; a = 17 + N[i + 60] * 6; beam(l, x + (N[i + 80] - 0.5) * 3, -a, x, -2, 5.4, i + 90, 0.21, 0.9, 0.75); }
    return bake(l, 0);
  }
  // single flames, for what has caught fire
  function licks() {
    var out = [], f, l;
    for (f = 0; f < FN; f++) {
      l = spr(-26, -44, 26, 2);
      Z.each(l, function (X, Y) {
        var y = -Y / 44, t = f / FN, q = (n2p(X / 9 + 9, y * 2.4, 32, 8, t, 4, 3) - 0.5) * 3 * y, v = (n2p(X / 5.5 + 20 + q, y * 1.5, 32, 8, t, 4, 5) * 0.7 + n2p(X / 2.6 + 20 + q * 2, y * 3.4, 32, 8, t, 8, 6) * 0.3 - 0.5) * 1.9 + 1.0 - y * 1.25 - X * X / 676 * (0.7 + y); if (v < 0.3) return 0; return T(C.fire, 0.16 + 0.72 * v - 0.1 * y, X, Y, 0.2);
      });
      out.push(bake(l, 0));
    }
    return out;
  }
  // light in the air: cold shafts from the windows, warm breath out of the pit
  function glows() {
    var c = document.createElement('canvas'), g, q, i, p = R.Pal.rgb, a = p[R.Pal.R7.night[5]], b = mixc(p[R.Pal.R7.ember[2]], p[R.Pal.R7.gold[2]], 0.45).map(M.round);
    c.width = 180; c.height = 150; g = c.getContext('2d'); q = g.createLinearGradient(0, 0, 60, 150); q.addColorStop(0, 'rgba(' + a + ',.10)'); q.addColorStop(1, 'rgba(' + a + ',0)'); g.fillStyle = q;
    for (i = 0; i < 7; i++) { g.beginPath(); g.moveTo(4 + i * 1.5, 0); g.lineTo(30 - i * 1.5, 0); g.lineTo(150 - i * 6, 150); g.lineTo(50 + i * 6, 150); g.fill(); }
    A.shaft = c;
    c = document.createElement('canvas'); c.width = 1; c.height = 32; g = c.getContext('2d'); q = g.createLinearGradient(0, 0, 0, 32); [1, 2, 3, 3, 1].forEach(function (k, i) { q.addColorStop([0, 0.25, 0.55, 0.75, 1][i], 'rgba(' + p[R.Pal.R7.ember[k]] + ',' + [0, 0.7, 0.85, 0.6, 0][i] + ')'); }); g.fillStyle = q; g.fillRect(0, 0, 1, 32); A.hot = c;
    c = document.createElement('canvas'); c.width = 128; c.height = 64; g = c.getContext('2d'); g.scale(1, 0.5); q = g.createRadialGradient(64, 128, 0, 64, 128, 64); q.addColorStop(0, 'rgba(' + b + ',.75)'); q.addColorStop(0.35, 'rgba(' + b + ',.34)'); q.addColorStop(0.7, 'rgba(' + b + ',.09)'); q.addColorStop(1, 'rgba(' + b + ',0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); A.breath = c;
  }

  function* build(z) {                                    // yields between layers: see warm() in paint7.js
    var i, l; Z = z; for (i = 0; i < 4096; i++) N[i] = Z.rnd(i, 3, 97);
    colours(); A = {}; yield; A.wall = wall(); yield; A.frame = frame(); yield; A.boards = [boards(0)]; yield; A.boards.push(boards(0.85)); yield; A.fire = fires(); yield;
    A.rope = rope(); A.weight = weight(); yield; A.clap = clapper(); yield; A.bell = bell(); yield;
    l = wheel(64, 56, 8, 4.5, 11, C.wood, 0.86, 2); yield; A.great = bake(l, 1); yield; A.second = bake(wheel(43, 36, 6, 4.5, 8, C.bronze, 0.72, 6), 1); A.broke = broken(A.second); yield;
    A.small = crisp(bake(wheel(21, 18, 5, 4, 5, C.iron, 0.9, 9), 0)); A.sheave = crisp(sheave()); yield; A.near = near(); yield;
    l = null; A.rail = rail(); yield; A.lick = licks(); yield; glows(); yield; l = wheel(34, 20, 6, 6, 8, C.iron, 0.3, 12); A.dark = bake(l, 2);
    PLACE.px = PX;
  }

  // ---------------------------------------------------------------- drawing
  function fireRow(g, x, y, f, h) { var k, s = A.fire[f % FN]; x = ((x % FW) + FW) % FW - FW; for (k = 0; k < 3; k++) if (x + k * FW < 180) g.drawImage(s.cv, Z.half(x + k * FW), Z.half(y), FW, h); }
  function bellAngle(t, o) { return -(o.swing === null || o.swing === undefined ? sin(t * 1.05) * 0.62 : o.swing) * SWING; }
  function back(g, t, cx, fy, o) {
    var k = o.k || 0, f = o.flash || 0, a = bellAngle(t, o), c, x, y, i, s, q, l, sh = f > 0.3 ? sin(t * 90) * f * 0.8 : 0, ff = M.floor(t * 14), e, n;
    Z.put(g, A.wall, cx, fy); g.fillStyle = R.Pal.hex[R.Pal.R7.ember[0]]; g.fillRect(0, fy + 6, 180, 40);
    // far fire behind the stage
    fireRow(g, 20 - cx * 0.4, fy - 14 - k * 14, ff + 5, FH);
    // the train of wheels: each drives the next
    e = t * 0.11; turn(g, A.great, 14 - cx * 0.26, fy - 96, e, true);
    if (k < 0.6) turn(g, A.second, 178 - cx * 0.26, fy - 84, -e * 1.55 + 0.1, true); else {                                                // off its axle, on a chain
      x = 172 - cx * 0.26; q = sin(t * 1.3) * 0.06; g.save(); g.translate(x, fy - 124); g.rotate(q); g.fillStyle = R.Pal.hex[R.Pal.R7.stone[1]]; for (i = -14; i < 11; i++) g.fillRect(i & 1 ? -0.5 : -1.5, i * 4, i & 1 ? 1 : 3, 4.5); g.restore();
      g.save(); g.translate(x - sin(q) * 74, fy - 50); g.scale(0.74, 1); g.rotate(4.0 + q * 2); g.imageSmoothingEnabled = true; s = A.broke; g.drawImage(s.cv, s.ox / 2, s.oy / 2, s.w / 2, s.h / 2); g.restore();
    }
    turn(g, A.second, 262 - cx * 0.26, fy - 120, e * 1.55, true); turn(g, A.second, -78 - cx * 0.26, fy - 60, -e * 1.55, true);
    g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.globalAlpha = 0.8 + 0.2 * sin(t * 0.6);
    x = 25 - cx * 0.2; g.drawImage(A.shaft, x - 8, fy - 134, 90, 105); g.save(); g.translate(155 - cx * 0.2 + 8, fy - 134); g.scale(-1, 1); g.drawImage(A.shaft, 0, 0, 90, 105); g.restore();
    g.globalAlpha = 0.40 + 0.08 * sin(t * 5.3) + 0.05 * sin(t * 12.7) + k * 0.25; x = 90 - cx * 0.5; g.drawImage(A.breath, x - 170, fy - 62 - k * 14, 340, 62 + k * 14);
    g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'source-over';
    Z.put(g, A.frame, cx, fy, 0, sh);
    e = t * 0.5; turn(g, A.small, -26 - cx * 0.42, fy - 122, e, true); turn(g, A.small, 206 - cx * 0.42, fy - 118, -e, true);
    // ropes that run, and what hangs on them
    for (i = 0; i < 4; i++) {
      x = [22, 160, -44, 232][i] - cx * 0.46; if (x < -20 || x > 200) continue; y = [-88, -98, -70, -84][i] + sin(t * 0.42 + i * 1.7) * 13;
      l = A.rope; q = -128 - (i & 1) * 6; e = i & 1 ? -1 : 1;                   // up from the weight, over its pulley, away to the block of the bell
      n = M.round((y - 5 - q) * 2); g.drawImage(l.cv, 0, 400 - n, l.w, n, Z.half(x - 2), fy + q, 4, n / 2); at(g, A.weight, x, fy + y);
      g.save(); g.translate(x + e * 5, fy + q - 5.5); g.rotate(e * -0.38 + (e > 0 ? 0 : M.PI)); g.scale(1, e); g.rotate(-M.PI / 2); g.drawImage(l.cv, 0, 90 - M.round((y + 120) * 2), l.w, 90, -2, 0, 4, 45); g.restore();
      g.fillStyle = R.Pal.hex[R.Pal.R7.stone[1]]; g.fillRect(Z.half(x + e * 5 - 1), fy - 184, 2, 184 + q); turn(g, A.sheave, x + e * 5, fy + q, e * y / 6, true);
    }
    // the bell
    x = 90 - cx * 0.5; y = fy + PIV; s = bellLag(t, a, o);
    turn(g, A.bell.inside, x, y, a, true);
    turn(g, A.clap, x - sin(a) * 36, y + cos(a) * 36, s, true);
    turn(g, A.bell.front, x, y, a, true);
    if (f > 0.04) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = f * f * 0.28; turn(g, A.bell.front, x, y, a, true); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    Z.put(g, A.rail, cx, fy);
    // under the boards
    fireRow(g, 60 - cx * 0.95, fy - 12 - k * 3, ff, FH);
    g.globalAlpha = 0.46 + 0.08 * sin(t * 5.3) + 0.05 * sin(t * 12.7); g.drawImage(A.hot, 0, fy - 10, 180, 30); g.globalAlpha = 1;
    // the boards
    l = A.boards[k < 0.45 ? 0 : 1]; n = (EDGE - REAR) * 2;
    for (i = 0; i < n; i++) g.drawImage(l.cv, 0, i, l.w, 1, Z.half(l.ox / 2 - cx * (1 + (i / 2 + REAR) / DEPTH)), fy + REAR + i / 2, l.w / 2, 0.5);
    g.drawImage(l.cv, 0, n, l.w, l.h - n, Z.half(l.ox / 2 - cx * (1 + EDGE / DEPTH)), fy + EDGE, l.w / 2, (l.h - n) / 2);
    // what has caught fire
    if (k > 0.25) for (i = 0; i < 9; i++) {
      x = -132 + i * 53 + (i * 29 % 17) - cx * (1 + EDGE / DEPTH); e = cl((k - 0.25 - (i * 5 % 9) * 0.06) * 2.2); if (e < 0.05 || x < -8 || x > 188) continue;
      s = A.lick[(ff + i * 5) % FN]; n = 23 * (0.25 + 0.75 * e) * (0.75 + (i * 7 % 5) * 0.08); g.drawImage(s.cv, Z.half(x - 13), Z.half(fy + EDGE + 3 - n), 26, n);
    }
    // dust: every beam lets go of it when the bell speaks; a little always hangs in the cold light
    g.fillStyle = R.Pal.hex[R.Pal.R7.wood[4]];
    if (f > 0.02) for (i = 0; i < 90; i++) {
      e = 1 - f; q = N[i * 7]; s = N[i * 11 + 3]; x = (((M.floor(i / 6) * 61 % 230) + (q - 0.5) * 9 * (0.5 + e) - cx * 0.6) % 230 + 230) % 230 - 24; y = fy - 158 + (i / 6 % 3 | 0) * 34 + e * (0.35 + e) * (60 + 70 * s) - q * 14;
      if (y > fy - 2) continue; c = s > 0.7 && e < 0.5 ? 1 : 0.5; g.globalAlpha = f > 0.3 ? 0.9 : f * 3; g.fillRect(Z.half(x), Z.half(y), c, c + (e > 0.2 && e < 0.7 ? 1 : 0));
    }
    g.globalAlpha = 0.5; g.fillStyle = R.Pal.hex[R.Pal.R7.night[5]];
    for (i = 0; i < 22; i++) { x = ((i * 31.7 - cx * 0.45 + sin(t * 0.3 + i) * 6 + t * 1.2) % 190 + 190) % 190 - 5; y = fy - 60 - ((i * 23.1 - t * 1.7) % 84 + 84) % 84; g.fillRect(Z.half(x), Z.half(y), 0.5, 0.5); }
    g.globalAlpha = 1;
    // sparks
    for (i = 0; i < 34; i++) {
      s = 0.10 + (i % 7) * 0.025; e = (i * 0.618 + t * s) % 1; x = ((i * 47.3 - cx * (0.4 + (i % 5) * 0.12) + sin(t * 1.1 + i * 2) * 7 * e) % 196 + 196) % 196 - 8; y = fy + 20 - e * (90 + (i % 4) * 30);
      if (e > 0.94) continue; g.fillStyle = R.Pal.hex[R.Pal.R7.ember[e < 0.35 ? 4 : e < 0.7 ? 3 : 2]]; c = i % 5 === 0 && e < 0.6 ? 1 : 0.5; g.fillRect(Z.half(x), Z.half(y), c, c);
    }
  }
  function bellLag(t, a, o) { return o.swing === null || o.swing === undefined ? -sin(t * 1.05 - 0.7) * 0.62 * 0.26 : a * 1.5 + sin(t * 2.6) * 0.03; }
  function front(g, t, cx, fy, o) {
    var k = o.k || 0, f = o.flash || 0, x, i, e;
    if (k > 0.3) fireRow(g, 10 - cx * 1.5, fy + 34 - k * 12, M.floor(t * 14) + 3, FH);
    turn(g, A.dark, -6 - cx * 1.5, fy + 44, t * 0.16, true); turn(g, A.dark, 208 - cx * 1.5, fy + 48, -t * 0.16, true);
    for (i = 0; i < 2; i++) { x = (i ? 262 : -66) - cx * 1.5; if (x > -30 && x < 210) g.drawImage(A.near.chain.cv, Z.half(x - 30 + sin(t * 0.7) * 1.5), fy - 184 + i * 12, 60, 100); }
    x = -34 - cx * 1.5; if (x > -70 && x < 250) at(g, A.near.beam, x, min(fy - 126, 12));
  }

  var PLACE = R.Art.PLACE7[5] = { build: build, back: back, front: front, px: 0 };

  R.Art.LOOK7[5] = function (q, t, cx, fy, o) {
    var f = o.flash || 0, k = o.k || 0, L = R.Lens7.light, fl = 0.9 + 0.07 * sin(t * 9.1) + 0.05 * sin(t * 23.7 + 1);
    q.amb = [0.62 + f * 0.3, 0.60 + f * 0.24, 0.70 + f * 0.12]; q.body = [0.5, 0.46, 0.54]; q.sky = [0.14, 0.2, 0.32];
    L(90 - cx * 0.8, fy + 30, 120 + k * 30, (0.95 + k * 0.35) * fl, [1, 0.48, 0.22], true);
    L(20, fy - 140, 110, 0.75, [0.5, 0.7, 1], true);
    L(90 - cx * 0.5, fy - 48, 64, 0.5 + f * 0.5, [1, 0.70, 0.40]);
    q.ray = { x: 90 - cx * 0.8, y: fy + 40, s: 0.5 + k * 0.3, col: [1, 0.5, 0.22], len: 0.8 };
    q.haze = 0.5 + k * 0.5; q.hazeY = fy - 4; q.fog = 0.35; q.fogC = [0.36, 0.17, 0.12]; q.fogH = 40; q.lift = [0.012, 0.004, 0.016]; q.sat = 1.08; q.bloom = 0.8;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
