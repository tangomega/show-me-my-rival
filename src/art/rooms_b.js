// SHOW ME MY RIVAL - rooms 2 and 3 (ROOMS.md section 3, LOOK6.md): `vespers`, the belfry, and `leak`, the drowned vault.
//
// Everything is painted once, in fine pixels (two to a game unit; far, soft things one), straight into canvases by sheet():
// a function of the place (x, y in units, y = 0 the floor line, negative above) that picks a tone from a stepped ramp of
// R.Pal.R7. The painting is a generator that stops every few milliseconds: warm(ms) does a slice, prime() does the rest.
// The bell is one upright drawing that is turned while drawing. The water is the room itself, hung upside down in a small
// canvas once a frame and laid out in strips that sway, so whatever is above is also below.
// How the two rooms are lit (R.Art.LIGHT6) stands at the end. All positions that show the rule are the old ones.
(function (R) {
  'use strict';

  var M = Math, sin = M.sin, cos = M.cos, abs = M.abs, min = M.min, max = M.max, W = 180, PI = M.PI;

  // ---------------------------------------------------------------- numbers
  function mod(a, n) { return ((a % n) + n) % n; }
  function cl(v) { return v > 0 ? (v < 1 ? v : 1) : 0; }                       // also turns undefined into 0
  function sm(a, b, v) { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }
  function gau(v, w) { v /= w; return M.exp(-v * v); }
  function h32(x, y, s) { var n = (M.imul(x | 0, 374761393) + M.imul(y | 0, 668265263) + M.imul(s | 0, 1442695041)) | 0; n = M.imul(n ^ (n >>> 13), 1274126177); return (n ^ (n >>> 16)) >>> 0; }
  function rnd(x, y, s) { return h32(x, y, s) / 4294967296; }
  var N = new Float32Array(4096); (function () { for (var i = 0; i < 4096; i++) N[i] = rnd(i, 3, 97); })();
  function n2(x, y, s) {                       // smooth noise from a table; it repeats every 64 cells
    var i = M.floor(x), j = M.floor(y), u = x - i, v = y - j, a, b, k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); i += s * 7; j += s * 13; k = (i + 1) & 63; i &= 63;
    a = N[(j & 63) << 6 | i] * (1 - u) + N[(j & 63) << 6 | k] * u; b = N[((j + 1) & 63) << 6 | i] * (1 - u) + N[((j + 1) & 63) << 6 | k] * u; return a + (b - a) * v;
  }
  function f3(x, y, s) { return n2(x, y, s) * 0.55 + n2(x * 2.1 + 5.2, y * 2.1 + 3.1, s + 1) * 0.3 + n2(x * 4.3, y * 4.3, s + 2) * 0.15; }

  // ---------------------------------------------------------------- colour: ramps of R7 stepped finer. 'night1+stone2*0.5' is a mix
  function c7(q) { return R.Pal.rgb[R.Pal.R7[q.slice(0, -1)][+q.slice(-1)]]; }
  function mixc(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function ramp(stops, n) {
    var s = stops.split(' ').map(function (q) { var m = /^(\w+)\+(\w+)\*([\d.]+)$/.exec(q); return m ? mixc(c7(m[1]), c7(m[2]), +m[3]) : c7(q); }), i, f, j, c, d = new Uint8Array(n * 3);
    for (i = 0; i < n; i++) { f = i / (n - 1) * (s.length - 1); j = min(s.length - 2, M.floor(f)); c = mixc(s[j], s[j + 1], f - j); d[i * 3] = c[0]; d[i * 3 + 1] = c[1]; d[i * 3 + 2] = c[2]; }
    return { n: n, d: d };
  }
  var PX = [0, 0, 0, 0], XX = 0, YY = 0;       // the pixel being painted: colour, cover 0..1; its place, for the grain between two steps
  function T(r, v, a) {
    var i = M.floor(cl(v) * (r.n - 0.001) + (N[(XX * 13 + YY * 71) & 4095] - 0.5) * 0.45); i = (i < 0 ? 0 : i >= r.n ? r.n - 1 : i) * 3;
    PX[0] = r.d[i]; PX[1] = r.d[i + 1]; PX[2] = r.d[i + 2]; PX[3] = a === undefined ? 1 : a;
  }

  // ---------------------------------------------------------------- canvases
  var CLK = 0;
  function now() { return typeof performance !== 'undefined' ? performance.now() : 0; }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // f(x, y) paints with T(), or does nothing. d = pixels to a unit.
  function* sheet(x0, y0, x1, y1, d, f) {
    var w = M.round((x1 - x0) * d), h = M.round((y1 - y0) * d), cv = canvas(w, h), g = cv.getContext('2d'), id = g.createImageData(w, h), b = id.data, i = 0, x, y;
    for (y = 0; y < h; y++) {
      for (x = 0; x < w; x++, i += 4) { PX[3] = 0; XX = x; YY = y; f(x0 + (x + 0.5) / d, y0 + (y + 0.5) / d); if (PX[3] > 0) { b[i] = PX[0]; b[i + 1] = PX[1]; b[i + 2] = PX[2]; b[i + 3] = PX[3] * 255; } }
      if ((y & 3) === 3 && now() - CLK > 5) { yield; CLK = now(); }
    }
    g.putImageData(id, 0, 0);
    return { cv: cv, x: x0, y: y0, w: w / d, h: h / d };
  }
  // the same drawing twice as large in hard pixels: it can be turned and keeps its edges
  function crisp(s) { var c = canvas(s.cv.width * 2, s.cv.height * 2), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(s.cv, 0, 0, c.width, c.height); s.cv = c; return s; }
  function half(v) { return M.round(v * 2) / 2; }
  function put(g, s, x, y, soft) { if (soft) g.imageSmoothingEnabled = true; g.drawImage(s.cv, half(s.x + x), half(s.y + y), s.w, s.h); if (soft) g.imageSmoothingEnabled = false; }
  function flip(g, s, x, y) { g.save(); g.translate(half(x), 0); g.scale(-1, 1); g.drawImage(s.cv, s.x, half(s.y + y), s.w, s.h); g.restore(); }      // mirrored about x
  function turn(g, s, x, y, a) { g.save(); g.translate(x, y); g.rotate(a); g.imageSmoothingEnabled = true; g.drawImage(s.cv, s.x, s.y, s.w, s.h); g.restore(); }
  function dot(g, x, y, w, h) { g.fillRect(half(x), half(y), w, h); }
  function ink(q) { return R.Pal.hex[R.Pal.R7[q.slice(0, -1)][+q.slice(-1)]]; }

  // A room's pictures: job(A) is a generator that hangs them on A.
  function builder(job) {
    var A = {}, it = null, done = false;
    function run(ms) { var end = now() + ms; if (done) return true; if (!it) it = job(A); do { CLK = now(); if (it.next().done) { done = true; return true; } } while (now() < end); return false; }
    return { A: A, warm: function (ms) { return typeof document === 'undefined' || run(ms); }, all: function () { if (!done) run(1e9); return A; } };
  }

  // ---------------------------------------------------------------- squared stone: courses of ch units, blocks of bw. -> what to add to the tone
  function ashlar(x, y, ch, bw, s) {
    var r = M.floor(y / ch), fy = y - r * ch, b = x / bw + (r & 1) * 0.5 + N[(r * 7 + s) & 4095] * 0.3, i = M.floor(b), fx = (b - i) * bw, k = N[(i * 31 + r * 17 + s) & 4095], v = (k - 0.5) * 0.13;
    if (fy < 0.5 || fx < 0.5) return v * 0.3 - 0.11;
    if (fy < 1.1) v += 0.06; else if (fy > ch - 0.6) v -= 0.05;
    if (k > 0.93) v -= 0.05;
    return v + (f3(x * 0.32, y * 0.4, s & 15) - 0.5) * 0.16;
  }

  // ============================================================================================
  // vespers - the belfry. Cold night behind the slats, and a bell the colour of old bread.
  // ============================================================================================
  var FSKY = 0.12, FWALL = 0.35, FFRAME = 0.7, MOONY = -36, DEPTH = 44;
  var PIV = -152, SWING = 0.23, MOUTH = 7;     // the axle above the floor; the widest angle; half height of the open mouth
  // half width of the bell, v units below the axle. The lip is at 91.
  var PROF = [[6, 13], [8, 21], [11, 27], [16, 31], [24, 33], [40, 34.6], [54, 37], [66, 41], [75, 46.5], [82, 52], [87, 55.6], [89.5, 56], [91, 55]];
  function bellW(v) { var i, a, b, t; if (v < 6 || v > 91) return 0; for (i = 1; PROF[i][0] < v; i++); a = PROF[i - 1]; b = PROF[i]; t = (v - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t; }

  // how far (x, y) lies inside a pointed opening: > 0 in, < 0 out
  function pointed(x, y, cx, hw, spring, sill, k) {
    var u = abs(x - cx), r = hw * k, d;
    if (y > spring) { d = hw - u; return min(d, sill - y); }
    return r - M.hypot(u + r - hw, y - spring);
  }
  function opening(x, y) { return max(pointed(x, y, 90, 38, -96, -13, 1.4), pointed(x, y, 23, 13.5, -122, -28, 1.6), pointed(x, y, 157, 13.5, -122, -28, 1.6)); }

  // the sleeper cast on the bell: height of the relief at (u, w) from the middle of the face, eyes shut
  function bump(x, y, rx, ry, h) { var d = x * x / (rx * rx) + y * y / (ry * ry); return d < 1 ? h * M.sqrt(1 - d) : 0; }
  function sleeper(u, w) {
    var a = abs(u), h = bump(u, w - 0.5, 11.5, 15.5, 4.2), e;
    if (h <= 0) return 0;
    h += bump(u, w + 2.2, 1.3 + max(0, w + 6) * 0.12, 6.6, 1.6);                              // the nose
    e = w + 4.6 + 0.045 * (a - 5.4) * (a - 5.4); h -= gau(e + 1.7, 1.3) * gau(a - 5.4, 4) * 0.9; h += gau(e - 1.4, 1.2) * gau(a - 5.6, 3.6) * 0.95;    // brow and lid
    h -= gau(e - 2.7, 0.42) * gau(a - 5.6, 2.9) * 1.2;                                        // where the lid closes
    h -= gau(w - 7.6 + a * a * 0.018, 0.4) * sm(4.4, 3.4, a) * 1.2; h += gau(w - 6.4, 0.8) * gau(a - 1, 2.4) * 0.6 + gau(w - 9, 0.9) * gau(a, 2.6) * 0.7;       // the lips
    h -= gau(a - 8.6, 1.6) * gau(w - 5, 4) * 0.7;
    return h;
  }

  function* vesperJob(A) {
    var sky = ramp('night0 night1 night2 night3+violet2*0.18 night4 night5', 26), wall = ramp('night0 stone0+night1*0.5 night1+stone2*0.35 night2+stone3*0.3 night3+stone4*0.25 steel2', 24),
      slat = ramp('night0 night1 night2+wood1*0.25 night3 night5 steel4', 22), oak = ramp('wood0+night0*0.4 wood1+night1*0.35 wood2+night2*0.2 wood3 wood4', 22), oakC = ramp('night0 night1+wood1*0.3 night3+wood2*0.3 night4+wood4*0.2 steel3', 20),
      iron = ramp('stone0 stone1+steel0*0.5 stone2+steel1*0.5 steel2 steel3 steel4', 18), flag = ramp('night0 stone1+night1*0.4 stone2+night2*0.35 stone3+night3*0.4 stone4+steel3*0.4', 24),
      bronze = ramp('bronze0+night0*0.4 bronze0 bronze1 bronze2 bronze3 bronze4', 30), skin = ramp('bronze0+night0*0.4 bronze0+night1*0.5 bronze1+night2*0.5 bronze2+night3*0.5 steel2+bronze3*0.4', 20), cold = ramp('night1 night2+bronze1*0.4 steel2 steel3 steel4', 18), moon = ramp('night4 night5 steel2 steel3 steel4', 22),
      warm = ramp('ember0 ember1+bronze1*0.5 ember2+gold2*0.5 ember3 ember4 gold5', 16), wool = ramp('cloth0 cloth1 cloth1+bone1*0.4 bone1 bone2', 14), hemp = ramp('bronze0 wood2 wood3 wood4 wood5', 14), bar = ramp('night3 steel3', 6), i, k, q;

    // --- far: a moon, thin cloud, and a town a long way down
    A.sky = yield* sheet(-12, -184, 192, 2, 1, function (x, y) {
      var d = M.hypot(x - 90, (y - MOONY) * 1.1), v, roof, n;
      n = mod(x + 14, 47) - 10; roof = -9 - 3 * n2(x * 0.09, 2, 5) - (N[(x / 7 | 0) * 5 & 4095] < 0.4 ? 2.5 : 0); if (abs(n) < 4.5) roof = min(roof, -24 + abs(n) * (abs(n) < 1 ? 6 : 2.6) - 5 * N[(x / 47 | 0) * 3 & 4095]);
      if (y > roof) { T(sky, 0.08 + 0.12 * sm(roof + 6, roof, y) * gau(x - 90, 50)); return; }
      v = 0.16 + 0.42 * M.exp(-d / 26) + 0.16 * M.exp(-d / 80) + (f3(x * 0.022 + 3, y * 0.055, 5) - 0.5) * (0.26 + 0.2 * M.exp(-d / 40)); T(sky, v);
    });
    A.moon = yield* sheet(-19, -19, 19, 19, 2, function (x, y) {
      var d = M.hypot(x, y) / 18, s, u, q; if (d > 1) return;
      u = x + (n2(x * 0.3, y * 0.3, 3) - 0.5) * 5; q = y + (n2(x * 0.3 + 9, y * 0.3, 5) - 0.5) * 5; s = sm(0.35, 0.65, gau(M.hypot(u + 7, q + 4), 5.5) + gau(M.hypot(u + 1, (q + 7) * 1.4), 5) + 0.9 * gau(M.hypot(u - 6, q - 1), 4) + 0.7 * gau(M.hypot(u + 4, q - 8), 4.5)); T(moon, 0.80 - s * 0.30 - 0.2 * d * d * d + (f3(x * 0.4, y * 0.4, 4) - 0.5) * 0.16, cl((1 - d) * 24));
    });
    A.veil = yield* sheet(0, -76, 240, -8, 1, function (x, y) {                               // drifting cloud. It repeats after 240 units
      var b = sm(190, 240, x), v = f3(x * 0.03, y * 0.1, 11) * (1 - b) + f3((x - 240) * 0.03, y * 0.1, 11) * b; v = sm(0.5, 0.74, v) * sm(-76, -56, y) * sm(-8, -20, y); if (v > 0) T(sky, 0.3 + v * 0.3, v * 0.7);
    });

    // --- the wall with its three openings, and what is left in them once the slats are gone
    A.wall = yield* sheet(-24, -184, 204, 0, 2, function (x, y) {
      var d = opening(x, y), v, m = M.hypot(x - 90, y + 40), e;
      if (d > 0) return;
      if (y > -13) { if (y < -9 && abs(x - 90) < 42) { T(wall, y < -11.6 ? 0.62 * gau(x - 90, 30) + 0.24 : 0.2); return; } T(wall, 0.10 + ashlar(x, y, 8, 21, 5) * 0.6 + 0.05 * gau(x - 90, 30)); return; }
      v = 0.20 + 0.12 * (n2(x * 0.03, y * 0.03, 3) - 0.5) + 0.10 * sm(-40, -150, y);
      if (d > -3.2) { e = -d / 3.2; v = (abs(x - 90) > 60 ? 0.30 : 0.36 * M.exp(-m / 60) + 0.16) * (1 - 0.5 * e) + (e < 0.2 ? 0.14 : 0); T(wall, v + ashlar(x * 0.2, y, 9, 40, 9) * 0.5); return; }      // the splayed edge takes the moon
      if (d > -8) { e = (-d - 3.2) / 4.8; v += 0.07 * (1 - e) - (e > 0.88 ? 0.12 : 0); T(wall, v + ashlar(M.atan2(y + 96, x - 90) * 60, d, 30, 11, 21) * 0.8); return; }                      // a ring of voussoirs
      if (abs(y + 158) < 2.4) { T(wall, y < -159.6 ? 0.42 : y < -157 ? 0.28 : 0.08); return; }
      T(wall, v + ashlar(x, y, 9, 22, 7));
    });
    A.slats = yield* sheet(8, -146, 172, -12, 2, function (x, y) {
      var c = abs(x - 90) < 39 ? 0 : abs(x - 23) < 15 ? 1 : abs(x - 157) < 15 ? 2 : 3, q, r, i, g, d, t;
      if (c === 3 || c && (y > -27 || y < -144) || !c && y < -140) return;
      i = M.floor(y / 9); t = (N[(i * 37 + c * 91) & 4095] - 0.5); q = y - i * 9 + (N[(i * 11 + c * 7) & 4095] > 0.82 ? (x - 90) * 0.05 * (t > 0 ? 1 : -1) : 0) + t * 0.8;
      if (q < 0.4 || q > 6.6) return; r = (q - 0.4) / 6.2;
      d = M.hypot((x - 90) * 0.85, y - MOONY); g = c ? 0.30 : M.exp(-d / 26);
      if (r < 0.10) T(slat, 0.20 + 0.75 * g); else if (r > 0.9) T(slat, 0.06 + 0.5 * g); else T(slat, 0.13 + 0.12 * g + (n2(x * 0.05, y * 1.6 + i * 9, 13) - 0.5) * 0.16 - r * 0.05 - (c ? 0 : abs(abs(x - 90) - 19) < 1.6 ? 0.08 : 0));
    });
    A.stubs = yield* sheet(8, -146, 172, -12, 2, function (x, y) {                            // torn ends that hung on
      var o = abs(x - 90) < 39 ? 38 - abs(x - 90) : 13.5 - min(abs(x - 23), abs(x - 157)), i = M.floor(y / 9), s = x < 23 || x > 90 && x < 157 ? (x < 23 ? 0 : 1) : 1, k, q = y - i * 9; if (opening(x, y) <= 0 || o <= 0 || o > 16) return;
      k = h32(i, (x / 90 | 0) + s, 85); if (k % 3 === 0) return; q -= o * ((k >> 4) % 5) * 0.12; if (q < 0.4 || q > 6 || o > 2 + (k >> 8) % 9 + 3 * n2(y * 1.3, 3, 4)) return;
      T(slat, q < 1 ? 0.42 : 0.14 + (n2(x * 0.1, y * 1.6, 13) - 0.5) * 0.16);
    });

    // --- oak: one post with its brace and lamp arm (the other is its mirror), the beam above. [x0, y0, x1, y1, thick]
    function timber(list, x, y, seed) {
      var i, b, dx, dy, L, a, c, g, v, hit = false;
      for (i = 0; i < list.length; i++) {
        b = list[i]; dx = b[2] - b[0]; dy = b[3] - b[1]; L = M.hypot(dx, dy); dx /= L; dy /= L; a = (x - b[0]) * dx + (y - b[1]) * dy; c = ((x - b[0]) * -dy + (y - b[1]) * dx) / b[4] * 2;
        if (b[5]) { a += (n2(c * 3, i, 3) - 0.5) * 7; } if (a < 0 || a > L || abs(c) > 1) continue; hit = true;
        g = n2(a * 0.05, c * 2.8 + seed + i * 5, 7) * 0.6 + n2(a * 0.12, c * 7 + i, 9) * 0.4; v = 0.30 + (g - 0.5) * 0.44 - abs(c) * 0.06; if (g < 0.26) v -= 0.12;
        if (abs(dy) > 0.9) c = -c; if (c > 1 - 1.4 / b[4]) T(oakC, 0.62 + (g - 0.5) * 0.4); else if (c < -1 + 1.4 / b[4]) T(oak, 0.10); else T(oak, v + 0.10 * c);
      }
      return hit;
    }
    function strap(x, y, x0, y0, w, h) {
      var u = (x - x0) / w, v = (y - y0) / h, t, k; if (u < 0 || u > 1 || v < 0 || v > 1) return false;
      t = 0.34 + (v < 0.2 ? 0.2 : 0) - (v > 0.8 ? 0.2 : 0) + (f3(x * 0.3, y * 0.3, 5) - 0.5) * 0.24 + 0.16 * u; k = M.hypot(min(abs(u - 0.2), abs(u - 0.8)) * w, (v - 0.5) * h); if (k < 1.2) t = k < 0.7 ? 0.72 : 0.12; T(iron, t); return true;
    }
    var POST = [[13, -76, 48, -148, 7.5], [8, -184, 8, 1, 14], [14, -62.4, 31, -62.4, 2.6], [14, -52, 23, -61, 2]];
    function post(list, split) {
      return function (x, y) {
        if (!timber(list, x, y, 1)) return;
        if (strap(x, y, 0.6, -10, 14.8, 6) || strap(x, y, 0.6, -84, 14.8, 6) || strap(x, y, 0.6, -152, 14.8, 6)) return;
        if (x < 15) { var i = M.floor((y + 74) / 5.2), q = y + 74 - i * 5.2, k = mod(x - 3.4 + (q - 2.6) * 0.12, 1.9); if (y > -72 && y < -20 && x > 3 && x < 12 && x < 3 + (3 + (i * 7) % 6) * 1.9 * 0.55 && q > 1 && q < 4.2) { if (k < 0.55) T(oak, 0.06); else if (k < 1) T(oak, 0.52); } }    // somebody has kept count
        if (split) { q = x - 8 - sin(y / 7) * 1.4 - (y + 80) / 40 - (n2(y * 0.6, 1, 2) - 0.5) * 2; k = 1.7 * sm(-150, -95, y) * sm(-14, -46, y); if (abs(q) < k) T(oak, 0); else if (q > 0 && q < k + 0.8 && k > 0.2) T(oak, 0.8); }
      };
    }
    A.post = yield* sheet(-1, -184, 52, 1, 2, post(POST, 0));
    A.post2 = yield* sheet(-1, -184, 52, 1, 2, post([[13, -76, 25, -101, 7.5, 1], [48, -148, 41, -122, 7.5, 1]].concat(POST.slice(1)), 1));
    A.beam = yield* sheet(-44, -176, 224, -155, 2, function (x, y) { if (!timber([[-50, -165.5, 230, -165.5, 18]], x, y, 4)) return; for (var i = 0; i < 2; i++) if (strap(x, y, i ? 117 : 54, -175, 9, 19)) return; });

    // --- the lamps that count the silence, and the ropes
    function lampAt(lit) {
      return function (x, y) {
        var a = abs(x), v; if (y < 3) { if (a < 0.5 || M.abs(M.hypot(x, y - 1.6) - 1.5) < 0.4) T(iron, 0.5); return; }
        if (y < 7) { if (a < 1 + (y - 3) * 1.15) T(iron, 0.46 - x * 0.05 - (y > 6.3 ? 0.25 : 0)); return; }
        if (y > 17) { if (y < 19.5 && a < 5.4 - (y - 17) * 0.5) T(iron, 0.44 - x * 0.05 - (y > 18.6 ? 0.2 : 0)); return; }
        if (a > 4.6) return; if (a > 3.9 || abs(x + 0) < 0.3 && !lit || abs(y - 12) < 0.3 && !lit) { T(iron, 0.34 - x * 0.04); return; }
        if (!lit) { T(cold, 0.12 + 0.18 * gau(x - y * 0.4 + 6, 1)); if (a < 0.9 && y > 13.6) T(cold, 0.4); return; }
        v = M.hypot(x * 1.5, (y - 12.5) * 0.75); T(warm, 0.98 - v * 0.13); if (a < 0.9 && y > 14.6) T(warm, 0.5);
      };
    }
    A.lamp = [yield* sheet(-6, 0, 6, 20, 2, lampAt(0)), yield* sheet(-6, 0, 6, 20, 2, lampAt(1))];
    A.rope = yield* sheet(-1.5, 0, 1.5, 160, 2, function (x, y) { if (abs(x) > 1.1) return; T(hemp, 0.42 - x * 0.2 + (mod(y + x * 1.6, 4) < 1.3 ? -0.26 : 0.06)); });
    A.sally = yield* sheet(-3, 0, 3, 24, 2, function (x, y) { var w = 2.5 * sm(0, 3, y) * sm(24, 20, y) + 0.4, b; if (abs(x) > w + (N[(y * 2 | 0) * 9 & 4095] - 0.5) * 0.7) return; b = mod(y + x * 0.7, 6); T(wool, (b < 2 ? 0.8 : 0.42) - abs(x) * 0.1 - x * 0.05 + (n2(x * 2, y * 2, 3) - 0.5) * 0.3); });
    A.tiny = yield* sheet(-3, 0, 3, 8, 2, function (x, y) { var w = y < 1 ? 0.5 : 0.9 + (y - 1) * 0.16 + sm(4, 6.6, y) * 0.9; if (y > 6.8 || abs(x) > w) return; T(bronze, 0.36 - x * 0.12 + (abs(x + 0.8) < 0.4 ? 0.22 : 0) - (y > 6.2 ? 0.16 : 0)); });

    // --- the floor: flags that run to one point under the moon, and the light that falls on them
    A.floor = yield* sheet(-152, -3, 332, 48, 2, function (x, y) {
      var s = 1 + max(-3, y) / DEPTH, u = (x - 90) / s + 90, v = DEPTH / s * 2.4, r = M.floor(v / 9), fv = v - r * 9, b = u / 23 + (r & 1) * 0.5 + N[(r * 19) & 4095] * 0.4, i = M.floor(b), fu = (b - i) * 23, k = N[(i * 53 + r * 29) & 4095], t;
      t = 0.36 + (k - 0.5) * 0.14 + (f3(u * 0.13, v * 0.2, 3) - 0.5) * 0.24 - 0.17 * sm(8, 40, y) + 0.12 * gau(u - 90, 46) * sm(26, 0, y);
      if (fu < 0.7 || fv < 0.8) t -= 0.17; else if (fv > 8.1) t += 0.08; if (y < -1) t *= 0.6;
      if (k > 0.7) { r = abs(fu - 11 - (n2(v * 0.7, i, 6) - 0.5) * 9 - (v - r * 9 - 4) * 0.7); if (r < 0.4) t -= 0.16; }                                                   // cracked
      T(flag, t);
    });
    function pool(open) { return function (x, y) { var s = 1 + y * 1.5 / DEPTH, u = (x - 90) / s, e = sm(39, 34, abs(u)), v = M.sqrt(max(0, y)) * 1.35, q; if (y < 0.5) return; q = open ? 1 : sm(0.5, 0.62, v % 1) * sm(1, 0.92, v % 1); e *= q * sm(42, 4, y) * (0.75 + 0.25 * sin(u * 0.5)); if (abs(abs(u) - 19) < 1.3) e *= 0.3; if (e > 0.02) T(bar, 0.6, e * (open ? 0.42 : 0.5)); }; }
    A.pool = [yield* sheet(0, 0, 180, 44, 1, pool(0)), yield* sheet(0, 0, 180, 44, 1, pool(1))];

    // --- the wheel, the bell, its mouth, its eyes, the light that slides on it, and its tongue
    A.wheel = yield* sheet(-54, -54, 54, 54, 2, function (x, y) {
      var r = M.hypot(x, y), a, d; if (r > 53 || r < 7) return; if (r > 47.5) { d = (53 - r) / 5.5; T(oak, d < 0.16 ? 0.5 : d < 0.34 ? 0.12 : d > 0.86 ? 0.46 : 0.30 + (n2(M.atan2(y, x) * 9, d * 3, 5) - 0.5) * 0.3); return; }
      a = mod(M.atan2(y, x), PI / 4); d = min(a, PI / 4 - a) * r; if (d < 1.9) T(oak, d > 1.3 ? 0.14 : 0.34 - y * 0.002);
    });
    A.bell = crisp(yield* sheet(-58, -10, 58, 92, 2, function (x, y) {
      var lip = 91 - MOUTH * M.sqrt(max(0, 1 - x * x / 3136)), w, n, u, v, h, e, z, k, i, yb;
      if (y < 9 && y > -9 && abs(x) < 38 - max(0, y) * 1.4) {                                  // the headstock and its straps
        e = abs(abs(x) - 14); z = M.hypot(x, y); if (z < 4.4) { T(iron, z < 1.4 ? 0.1 : 0.62 - z * 0.06 - x * 0.03); return; } if (e < 3) { T(iron, 0.36 + (e > 2.3 ? -0.2 : 0) + (y < -7.6 ? 0.2 : 0) + (M.hypot(e, mod(y, 6) - 3) < 0.9 ? 0.3 : 0)); return; }
        if (y < 6.4 || abs(x) > 13) { T(y < -7.6 ? oakC : oak, 0.3 - y * 0.012 + (n2(x * 0.06, y * 0.8, 21) - 0.5) * 0.4); return; }
      }
      if (y > lip) return;
      yb = y + MOUTH * 0.16 * sm(40, 91, y); w = bellW(y); if (abs(x) > w || !w) return;
      n = x / w; u = M.asin(n) * 36; z = lip - y;                                             // z = how far above the lip
      // bronze that has hung in the cold for a long time: a broad dull light, dark flanks, and the moon on the very edge
      v = 0.27 + 0.20 * gau(n + 0.36, 0.30) - 0.20 * sm(0.15, 0.95, n) - 0.16 * sm(0.62, 1, -n) - 0.10 * sm(40, 8, y) + 0.07 * sm(62, 86, y) * (1 - 0.6 * sm(0, 0.8, n));
      v += (f3(u * 0.10, yb * 0.05, 11) - 0.5) * 0.15 + (n2(u * 0.9, yb * 0.12, 17) - 0.5) * 0.05;
      e = [15, 35, 38, 72, 75]; for (i = 0; i < 5; i++) { h = yb - e[i]; if (h > 0) v -= 0.15 * sm(4 + 26 * n2(u * 0.6, i * 5, 13) * n2(u * 0.13, i * 3, 19), 0, h) * sm(0.35, 0.7, n2(u * 0.6, i * 5, 13)); }      // rain has run down from every ledge
      function step(at, up, dn) { var q = yb - at; if (q > 0 && q < up) v += 0.15; else if (q >= up && q < up + dn) v -= 0.14; }
      step(13.4, 0.8, 1); step(16.6, 1.6, 1.2); step(33.6, 1.5, 1.2); step(36.8, 0.6, 0.8); step(69.4, 1.8, 1.4); step(73.4, 0.6, 0.8);
      if (z < 1.6) v += 0.10; else if (z < 3) v -= 0.12;
      if (yb > 20.4 && yb < 32.4) {                                                          // a line of writing, worn past reading
        k = M.floor((u + 63) / 6); e = mod(u + 63, 6); i = h32(k, 5, 3); h = yb - 20.8;
        if (k % 7 !== 3) { e = min(abs(e - 1.1) - (i & 1 ? 0 : 0.2), i & 2 && h < 5 ? abs(e - 3.9) : 9, i & 4 && h > 5 ? abs(e - 3.7) : 9, i & 8 ? abs(h - 1) + (e > 4.2 ? 9 : 0) : 9, i & 16 ? abs(h - 5.6) + (e > 4.2 || e < 0.9 ? 9 : 0) : 9, i & 32 ? abs(h - 10) + (e > 4.2 ? 9 : 0) : 9); if (h > 0.4 && h < 11 && e < 0.62) v += e < 0.25 ? -0.17 : -0.11; else if (e < 1.05) v += 0.05; }
      }
      e = yb - 52.6; if (abs(u) < 13 && abs(e) < 17) {                                        // the sleeper
        h = sleeper(u, e); i = sleeper(u + 0.4, e) - sleeper(u - 0.4, e); k = sleeper(u, e + 0.4) - sleeper(u, e - 0.4);
        if (h > 0) v += max(-0.26, min(0.22, i * 0.26 - k * 0.20)) + 0.03 - (h < 1.2 ? 0.08 : 0); else v -= 0.05 * sm(17, 15, M.hypot(u * 1.25, e));
      }
      if (yb > 76.6 && yb < 85.4) {                                                          // a row of lids below him
        k = M.floor((u + 63) / 8.4); e = u + 63 - (k + 0.5) * 8.4; h = yb - 81 + 0.06 * e * e; i = sm(3.4, 2.8, abs(e)); v += (gau(h + 1, 0.9) * 0.10 - gau(h - 0.4, 0.4) * 0.22 + gau(h - 1.3, 0.5) * 0.08) * i;
      }
      e = w - abs(x); if (e < 0.5 && y > 14) { T(cold, (0.30 + 0.55 * sm(44, 88, y)) * (n < 0 ? 1 : 0.85)); return; }
      if (e < 1 && y > 60) { T(cold, 0.18 + 0.24 * sm(60, 90, y)); return; }
      if (n > 0.55 && N[(XX * 7 + YY * 3) & 4095] < sm(0.5, 0.9, n) * 1.2) { T(skin, 0.10 + v * 1.0 + 0.10 * sm(0.75, 0.95, n)); return; }
      T(bronze, min(0.80, v));
    }));
    A.maw = crisp(yield* sheet(-58, 82, 58, 100, 2, function (x, y) {                         // looking up into it
      var e = x / 56, k = (y - 91) / MOUTH, q = e * e + k * k, i; if (q > 1) return; i = x * x / 2700 + (y - 90.4) * (y - 90.4) / (MOUTH * MOUTH * 0.72);
      if (i > 1) { T(k > 0.1 ? cold : bronze, k > 0.1 ? 0.62 - 0.35 * abs(e) : 0.3); return; }                                                                   // the far lip: the moon stands behind it
      T(bronze, 0.04 + 0.22 * sm(-0.1, 0.9, k) * (1 - e * e) - (abs(i - 0.6) < 0.06 ? 0.05 : 0));
    }));
    A.awake = yield* sheet(-56, 44, 56, 88, 2, function (x, y) {                       // the same eyes, open
      if (y > 70) { lids(x, y); return; } if (y > 56 || abs(x) > 13) return;
      var a, e, u = M.asin(x / 36.6) * 36, w = y - 52.6, k; a = abs(u); k = a - 5.6; e = w + 3.3 + 0.045 * (a - 5.4) * (a - 5.4); if (abs(k) > 3.7) return;
      q = 1.7 * M.sqrt(max(0, 1 - k * k / 13.7)); if (abs(e) > q) return; if (abs(e) > q - 0.5) { T(bronze, 0.08); return; } k = M.hypot(k, e); T(k < 0.62 ? bronze : warm, k < 0.62 ? 0 : 0.78 - k * 0.16);
    });
    function lids(x, y) {
      var yb = y + MOUTH * 0.16 * sm(40, 91, y), w = bellW(y), u, k, e, h; if (abs(x) > w - 2 || yb < 76 || yb > 86) return; u = M.asin(x / w) * 36; k = M.floor((u + 63) / 8.4); e = u + 63 - (k + 0.5) * 8.4; h = abs(yb - 80.6 + 0.03 * e * e);
      if (abs(e) < 3 && h < 1.15 * M.sqrt(1 - e * e / 9)) { if (h > 1.15 * M.sqrt(1 - e * e / 9) - 0.45) T(bronze, 0.05); else { h = M.hypot(e, h); T(h < 0.5 ? bronze : warm, h < 0.5 ? 0 : 0.54 - h * 0.10); } }
    }
    A.sheen = yield* sheet(-9, 8, 9, 82, 1, function (x, y) { var c = -14 - 7 * sm(50, 84, y) + 16, e = gau(x - c + 2, 3.4 + 0.03 * y) * sm(8, 20, y) * sm(82, 70, y) * (0.7 + 0.5 * f3(x * 0.2, y * 0.12, 8)); if (e > 0.05) T(bronze, 0.92, min(0.5, e * 0.42)); });
    A.clap = crisp(yield* sheet(-8, 60, 8, 112, 2, function (x, y) {
      var a = abs(x), d; if (y > 94 && y < 108) { d = M.hypot(x / 6.6, (y - 101) / 6.4); if (d <= 1) { T(iron, 0.34 + 0.3 * gau(x + 2.4, 2) * gau(y - 98.4, 2.6) - 0.24 * d * d + (y > 104 ? 0.06 : 0) + (abs(y - 101) < 0.7 ? -0.12 : 0)); if (d > 0.86 && x < 0) T(cold, 0.66); return; } }
      if (y < 96 && a < 1.7) T(iron, 0.3 - x * 0.12); if (y >= 107 && y < 111 && a < 2.2 - (y - 107) * 0.2) T(iron, 0.3 - x * 0.06);
    }));
    // --- near: out of focus, at the very edges
    A.near = yield* sheet(-14, -190, 14, 60, 0.5, function (x, y) { var w = 5.5 + 2.4 * gau(y + 40, 12); T(oak, 0.02, sm(w + 3, w - 2, abs(x)) * 0.94); });
    A.nearbell = yield* sheet(-22, 0, 22, 44, 0.5, function (x, y) { var w = y < 6 ? 3 : 9 + sm(20, 40, y) * 7, e = sm(w + 3, w - 2, abs(x)) * sm(43, 38, y); T(oak, 0.02, e * 0.94); });
  }
  var VB = builder(vesperJob);

  // bell state for this frame
  var bA = 0, bC = 0, bX = 0;
  // o.hitAt / hitD / hitP: when, which way and how hard something last struck it. The blow starts its own swing.
  function swing(t, ring, o, cx) {
    var q = o.hitAt === undefined ? 9 : t - o.hitAt, a = q >= 0 && q < 5 ? SWING * o.hitP * o.hitD * M.exp(-0.7 * q) : 0;
    ring *= 1 - min(1, abs(a) / SWING);
    bA = ring * SWING * sin(t * 2.9) + a * sin(q * 4.4) + 0.006 * sin(t * 0.7); bA = max(-SWING, min(SWING, bA));
    bC = ring * SWING * 1.35 * sin(t * 2.9 - 0.75) + 0.014 * sin(t * 1.1) - a * 1.9 * sin(q * 4.4 - 0.5);        // the clapper comes after
    bX = 90 - cx * FFRAME;
  }

  function vespersBg(g, t, cam, o) {
    var A = VB.all(), cx = cam ? cam.x || 0 : 0, fy = o.floorY - (cam ? cam.y || 0 : 0), tn = cl(o.turn), ring = cl(o.ring), f = cl(o.flash), n = o.count | 0, i, k, x, y, q, a,
      storm = tn > 0.6 && (mod(t, 5.3) < 0.07 || (mod(t, 5.3) > 0.14 && mod(t, 5.3) < 0.2)), sh = tn > 0 && tn < 1 ? sin(t * 60) : f > 0.4 ? sin(t * 90) * f * 0.7 : 0, sx = -cx * FSKY, sw = -cx * FWALL, sf = -cx * FFRAME;
    g.imageSmoothingEnabled = false; swing(t, ring, o, cx);
    // the night
    put(g, A.sky, sx, fy, true); put(g, A.moon, 90 + sx, fy + MOONY);
    g.globalAlpha = 0.75; x = mod(t * 1.6 - cx * 0.16, 240); put(g, A.veil, -x, fy, true); if (x > 60) put(g, A.veil, 240 - x, fy, true); g.globalAlpha = 1;
    if (storm) { g.globalAlpha = 0.4; g.fillStyle = ink('steel4'); g.fillRect(0, 0, W, fy); g.globalAlpha = 1; }
    g.fillStyle = ink('night0');                                                              // swifts, that sleep on the wing
    for (i = 0; i < 7; i++) { a = t * (0.5 + i * 0.03) + i * 1.9; x = 90 + sx + cos(a) * (26 + i * 5); y = fy - 44 + sin(a * 1.3) * 9 - i * 1.5; k = sin(t * 11 + i * 2) > 0 ? 0.5 : -0.5; dot(g, x, y, 1, 0.5); dot(g, x - 1.5, y - k, 1.5, 0.5); dot(g, x + 1, y - k, 1.5, 0.5); }
    // the wall, and the slats behind its edge: they drop out of the openings when the room breaks
    if (tn < 1) put(g, A.slats, sw + sh * 0.4, fy + M.round(tn * tn * 150)); if (tn > 0) put(g, A.stubs, sw, fy);
    put(g, A.wall, sw, fy);
    if (tn > 0 && tn < 1) { g.fillStyle = ink('night0'); }
    // flags, a row of a unit at a time, each with its own parallax
    q = A.floor; for (i = 0; i < 51; i++) g.drawImage(q.cv, 0, i * 2, q.cv.width, 2, half(q.x - cx * (1 + (i - 3) / DEPTH)), fy - 3 + i, q.w, 1);
    k = ring > 0.45 || tn > 0.5 ? 0.86 + 0.14 * sin(t * 9) : 0.93 + 0.07 * sin(t * 0.8);
    g.globalCompositeOperation = 'lighter'; if (tn < 0.5) { g.globalAlpha = k * (1 - tn * 2); put(g, A.pool[0], -cx, fy, true); } else { g.globalAlpha = k * (tn * 2 - 1); put(g, A.pool[1], -cx, fy, true); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    // oak
    put(g, A.beam, sf, fy + (tn > 0.5 ? 2 : 0) + sh * 0.5); put(g, A.post, sf, fy); flip(g, tn > 0.5 ? A.post2 : A.post, 180 + sf, fy);
    // a child's bell for every year. They hang on threads and hear the big one before we do
    for (i = 0; i < 12; i++) {
      x = (i < 6 ? 18 + i * 5.4 : 135 + (i - 6) * 5.4) + sf; y = fy - 154 + 9 + (i * 23 % 6) * 6.5; a = 0.05 * sin(t * 1.3 + i * 1.7) + (ring * 0.35 + f * 0.3) * sin(t * 13 + i * 2.3);
      g.fillStyle = ink('stone3'); k = y - fy + 155; g.save(); g.translate(x, fy - 155); g.rotate(a * 0.3); g.fillRect(-0.25, 0, 0.5, k); g.translate(0, k); g.rotate(a); g.drawImage(A.tiny.cv, -3, 0, 6, 8); g.restore();
    }
    // ropes over the wheel and down either side; the woollen grips ride up and down with the swing
    y = fy + PIV; turn(g, A.wheel, bX, y, bA);
    for (i = 0; i < 2; i++) {
      x = bX + (i ? 52 : -52); q = (i ? 1 : -1) * bA * 52; k = mod(q, 4);
      g.drawImage(A.rope.cv, 0, 8 - M.round(k * 2), 6, 300, half(x - 1.5), half(y + 2), 3, 150); put(g, A.sally, x, fy - 38 + q);
    }
    // lamps: one for each silent turn gone by
    for (i = 0; i < 2; i++) { x = (i ? 153 : 27) + sf; k = 0.03 * sin(t * 1.4 + i * 2) + ring * 0.16 * sin(t * 5 + i); g.save(); g.translate(half(x), half(fy - 61)); g.rotate(k); g.drawImage(A.lamp[n > i ? 1 : 0].cv, -6, 0, 12, 20); g.restore(); }
    // the bell: the dark inside it, its tongue, the skin, and the light that stays where it is while the bronze goes by
    turn(g, A.maw, bX, y, bA); turn(g, A.clap, bX, y, bC); turn(g, A.bell, bX, y, bA);
    if (ring > 0.3) { g.globalAlpha = sm(0.3, 0.8, ring); turn(g, A.awake, bX, y, bA); g.globalAlpha = 1; }
    g.globalAlpha = 0.75; g.save(); g.translate(bX - bA * 58, y); g.rotate(bA * 0.7); g.imageSmoothingEnabled = true; g.drawImage(A.sheen.cv, A.sheen.x - 12, A.sheen.y, 18, 74); g.restore(); g.globalAlpha = 1;
    if (f > 0.04) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = f * f * 0.22; turn(g, A.bell, bX, y, bA); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    // dust turning in the light
    g.fillStyle = ink('steel3');
    for (i = 0; i < 22; i++) { x = 30 + ((i * 37) % 122) + sin(t * 0.4 + i * 2.1) * 6 + sw; y = (i * 29 + t * (2 + i % 3)) % 62; g.globalAlpha = 0.35 + 0.35 * sin(t * 0.9 + i); if (g.globalAlpha > 0.1) dot(g, x, fy - 62 + y, 0.5, 0.5); }
    g.globalAlpha = 1; g.imageSmoothingEnabled = false;
  }

  function vespersFg(g, t, cam, o) {
    var A = VB.all(), cx = cam ? cam.x || 0 : 0, fy = o.floorY - (cam ? cam.y || 0 : 0), tn = cl(o.turn), ring = cl(o.ring), f = cl(o.flash), i, x, y, q, n, sf = -cx * FFRAME, len = 150;
    // dust shaken off the frame
    n = M.round(max(ring > 0.35 ? (ring - 0.25) * 44 : 0, f * 26)); g.fillStyle = ink('bone2'); g.globalAlpha = 0.6;
    for (i = 0; i < n; i++) { q = mod(t * (0.55 + (i % 5) * 0.09) + i * 0.377, 1); x = 14 + ((i * 53) % 152) + sf + sin(t * 2 + i) * 2; y = fy - len + q * q * len; dot(g, x, y, i % 4 ? 0.5 : 1, q > 0.5 ? 2 : 1); }
    g.globalAlpha = 1;
    // the frame coming apart: splinters turning over, sparks off the iron
    if (tn > 0.05) for (i = 0; i < 14; i++) {
      q = mod(t * (0.7 + (i % 4) * 0.12) + i * 0.618, tn < 1 ? 1 : 2.6); if (q > 1) continue; n = i & 1 ? 1 : -1;
      if (i < 7) { x = (i & 1 ? 163 : 15) + sf - n * q * (10 + (i * 13) % 40); y = fy - len + 4 + q * q * len * 0.9; g.fillStyle = ink(q < 0.4 ? 'ember4' : q < 0.7 ? 'ember3' : 'ember1'); dot(g, x, y, 0.5, q > 0.35 ? 1.5 : 1); }
      else { x = 20 + ((i * 47) % 140) + sf + n * q * 14; y = fy - len + q * q * (len + 6); g.fillStyle = ink(i & 2 ? 'wood3' : 'wood2'); if (M.floor(t * 9 + i) & 1) dot(g, x, y, 4, 1); else dot(g, x + 1, y - 1, 1, 4); }
    }
    g.imageSmoothingEnabled = true;
    x = -5 - cx * 1.5 + sin(t * 0.6) * 1.5 + ring * sin(t * 2.9 - 1) * 5; if (x > -20 && x < 200) g.drawImage(A.near.cv, x - 14, fy - 190, 28, 250);
    x = 184 - cx * 1.5; if (x > -30 && x < 210) { g.save(); g.translate(x, fy - 186); g.rotate(0.04 * sin(t * 0.8) + ring * 0.2 * sin(t * 4)); g.drawImage(A.nearbell.cv, -22, 0, 44, 44); g.restore(); }
    g.imageSmoothingEnabled = false;
  }

  // ============================================================================================
  // leak - the drowned vault. One round arch and its reflection close into a ring; so does every arch behind it, down to a
  // light at the very end. What stands in that light is not what the water shows there.
  // ============================================================================================
  var FBACK = 0.2, FNEAR = 0.55, RN = 73, RM = 48, RF = 21, LUP = 184, LDN = 96;      // radii of the near, the middle and the far arch; rows above and below the water line

  function vous(d, a, n, s) { var i = M.floor(a * n), f = a * n - i; return (N[(i * 13 + s) & 4095] - 0.5) * 0.12 - (f < 0.05 ? 0.13 : 0); }      // the stones of an arch
  function* leakJob(A) {
    var mist = ramp('teal1 teal2 teal3 teal4 steel4 steel5', 30), stone = ramp('night0 teal0 teal1+stone2*0.4 teal1+stone3*0.6 stone4+teal2*0.5 stone5+teal3*0.4', 26), lit = ramp('teal0 teal1 teal2 teal3 teal4', 24),
      moss = ramp('teal0 patina0 patina1 patina2', 12), dark = ramp('night0 teal0 teal1', 8), wit = ramp('witch0 witch1 witch2 witch3', 14), pale = ramp('teal1 teal2+stone4*0.6 steel3 steel4 steel5', 16), foam = ramp('teal0 teal1 teal2 teal3 teal4 steel5', 24), i, c;

    // --- far: arch behind arch, and the light at the end of them
    A.far = yield* sheet(-14, -LUP, 194, 0, 2, function (x, y) {
      var dx = x - 90, d = M.hypot(dx, y), v, k, a, xm, dm, gl = M.exp(-max(0, d - RF) / 26);
      if (d < RF) {                                                                           // the passage: five rings, each paler than the last
        k = d / RF; v = 0.92 - 0.10 * k; for (i = 1; i < 5; i++) { a = M.pow(0.66, i) * RF; if (d > a) { v = [0, 0.50, 0.62, 0.74, 0.84][i] - 0.12 * sm(a, a / 0.66, d) + (d < a + 0.7 ? 0.12 : 0); break; } }
        T(mist, v - 0.05 + (n2(x * 0.3, y * 0.3, 3) - 0.5) * 0.05); return;
      }
      if (d < RF + 4) { T(lit, d < RF + 0.6 ? 0.98 : 0.66 - (d - RF) * 0.06 + vous(d, M.atan2(-y, dx), 5.4, 3)); return; }
      xm = mod(dx + 54, 108) - 54; dm = M.hypot(xm, y);
      if (dm < RM) { v = 0.13 + 0.48 * gl * gl + 0.10 * gl + 0.07 * M.exp(y / 14); T(lit, v + ashlar(x, y, 6, 13, 31) * (0.35 + 0.5 * gl)); return; }                                // the wall round it, wet with light
      if (dm < RM + 6) { k = (dm - RM) / 6; T(stone, 0.50 - 0.16 * k + (k < 0.12 ? 0.26 * gau(xm, 60) : 0) - (k > 0.9 ? 0.16 : 0) + vous(dm, M.atan2(-y, xm), 7.6, 9) * 0.9); return; }
      T(stone, 0.31 - 0.20 * sm(-50, -118, y) + ashlar(x, y, 7, 17, 41) * 0.8 + 0.05 * sm(-20, 0, y));
    });

    // --- near: the great arch, its piers, and a row of small stone people with their backs to you
    var lamps = [10, 169];
    A.near = yield* sheet(-36, -LUP, 216, 0, 2, function (x, y) {
      var dx = mod(x, 180) - 90, d = M.hypot(dx, y), v, k, e, j, q, wet, gl, p = 90 - abs(dx);     // p = units from the axis of the pier
      if (d < RN) {                                                                           // weed, hanging off the arch
        if (abs(dx) > 66 || d < RN - 17) return; j = M.floor(x / 1.3); q = -M.sqrt(RN * RN - dx * dx); k = N[(j * 7) & 4095]; e = (k > 0.45 ? 11 * k * k * n2(j * 0.21, 1, 5) * 1.7 : 0) + 1.2; if (y < q + e && abs(x / 1.3 - j - 0.5) < 0.48 - 0.32 * (y - q) / e) T(moss, 0.66 - 0.5 * (y - q) / e + (n2(j, y, 3) - 0.5) * 0.3); return;
      }
      gl = 0; for (j = 0; j < 2; j++) gl += 0.26 * M.exp(-M.hypot(x - lamps[j], y + 33) / 11);
      if (d < RN + 10) {
        k = (d - RN) / 10; v = 0.40 - 0.12 * k + vous(d, M.atan2(-y, abs(dx)), 9.6, 17) + (f3(x * 0.25, y * 0.25, 5) - 0.5) * 0.18; if (k < 0.07) { T(lit, 0.80 - 0.25 * sm(-20, -73, y) - 0.12 * n2(x * 0.3, y * 0.3, 2)); return; } if (k < 0.2) v += 0.07; if (k > 0.9) v = 0.10; else if (k > 0.8) v += 0.06;
        if (n2(x * 0.12, y * 0.12, 8) + 0.25 * n2(x * 0.7, y * 0.7, 9) > 0.86) { T(moss, 0.32 + v * 0.5); return; } T(stone, v + gl); return;
      }
      if (y < -99 && y > -102.4) { T(stone, y < -101.4 ? 0.52 : y < -100 ? 0.36 : 0.10); return; }
      if (y <= -102.4 && y > -120) {                                                          // the niches
        q = mod(x + 4.5, 12) - 6; e = y > -113 ? 4.1 - abs(q) : 4.1 - M.hypot(q, y + 113); j = M.floor((x + 4.5) / 12);
        if (e > 0) { k = N[(j * 41 + 5) & 4095]; q = (q - (k - 0.5) * 0.8) / (0.9 + 0.16 * k); i = y + 102.4 + 11.4 + k; c = i < 0 ? 0 : i < 3.4 ? 1.55 * M.sqrt(max(0, 1 - (i - 1.8) * (i - 1.8) / 3.4)) : 1.5 + 1.3 * sm(3, 5, i) + (i - 5) * 0.06; if (k > 0.86) c = 0; if (abs(q) < c) { T(stone, 0.40 - q * 0.07 + (abs(q) > c - 0.5 ? 0.12 : 0) + (i > 5 ? (mod(q * 1.3 + 0.3, 1) < 0.3 ? -0.10 : 0) : 0) - i * 0.012); return; } T(stone, 0.05 + (e < 0.6 ? 0.05 : 0)); return; }
        T(stone, 0.27 + (e > -0.9 ? 0.11 : 0) + (f3(x * 0.3, y * 0.3, 7) - 0.5) * 0.1); return;
      }
      if (y <= -120 && y > -123) { T(stone, y < -122 ? 0.42 : y < -121 ? 0.27 : 0.08); return; }
      v = y < -122 ? 0.20 - 0.12 * sm(-126, -170, y) : 0.25; v += ashlar(x, y, 8, 19, 51); wet = sm(0.52, 0.66, n2(x * 0.23, y * 0.018, 12)) * sm(-99, -92, y); v -= wet * 0.07;
      if (p < 11) { if (p > 10.4) v -= 0.14; else v += 0.07 - (p > 9.6 ? -0.10 : 0); for (j = 1; j < 4; j++) if (abs(y + 7 * j - 2) < 0.45 && p < 9 - j) v = 0.62; }                     // how high it has been: three marks
      k = sm(-9, -1, y + 2.5 * n2(x * 0.2, 1, 4)); if (k > 0) { T(moss, v * (1 - 0.35 * k) + 0.05); return; }
      T(stone, v + gl);
    });
    A.shrine = yield* sheet(-6, -40, 6, -24, 2, function (x, y) {                             // a shell of stone with a cold flame in it
      var a = abs(x), r = M.hypot(x, y + 34); if (y < -28 && r < 4.6 && y > -39) { if (r > 3.7) { T(stone, 0.66 - x * 0.03); return; } T(lit, 0.62 - r * 0.10); return; } if (y >= -28 && y < -26.6 && a < 5.4) { T(stone, 0.74); return; } if (y >= -26.6 && y < -24.4 && a < 4 - (y + 26.6)) T(stone, 0.34);
    });
    // --- who stands in the light, and who stands there in the water
    A.angel = yield* sheet(-12, -22, 12, 0.5, 2, function (x, y) {                            // folded wings, higher than the bowed head
      var a = abs(x), h = y + 22, e, w, q; e = min(M.hypot(x * 1.1, h - 6.4) - 1.9, h > 8 && h < 18.6 ? a - (1.5 + 1.1 * gau(h - 9.6, 1.4) + max(0, h - 11) * 0.17) : 9, h >= 18.6 ? a - (h < 19.4 ? 5.4 : 4.6) : 9);
      q = (h - 0.8) / 16; if (q > 0 && q < 1) { w = 6.4 - 4.0 * q; w = abs(a - w) - 2.6 * M.pow(sin(PI * M.pow(q, 0.8)), 0.8); if (h > 5 && a > 5.4 - 3.4 * q && mod(h + a * 0.9, 2.6) < 0.5) w = 1; e = min(e, w); }
      if (e > 0) return; T(dark, 0.26 + (e > -0.5 && y < -2 ? 0.5 : 0));
    });
    A.other = yield* sheet(-11, -21, 11, 0.5, 2, function (x, y) {
      var a = abs(x), h = y + 21, w = h < 1 ? 0 : h < 6 ? 2.6 * M.sqrt(max(0, 1 - (h - 5) * (h - 5) / 17)) : 2.5 + 3.1 * sm(5, 9.5, h) + (h - 9) * 0.07; if (h > 6 && h < 7) w = 2.6; if (a > w) return; e = M.hypot(x, (h - 4.8) * 1.7); var e; T(e < 0.95 ? wit : dark, e < 0.95 ? 0.95 - e * 0.2 : 0.08 + (a > w - 0.6 ? 0.4 : 0));
    });
    A.sun = yield* sheet(-34, -34, 34, 34, 2, function (x, y) {                              // once the world has turned: the light is a hole with a burning edge
      var d = M.hypot(x, y), a = M.atan2(y, x), r = 20.4, k = n2(a * 5 + 20, 2, 5) * 0.7 + n2(a * 13 + 40, 5, 7) * 0.3, e; k *= 1; e = M.abs(a) > 2.8 ? sm(2.8, PI, abs(a)) : 0; k = k * (1 - e) + 0.5 * e;
      if (d < r - 1.4) { T(dark, 0.02 + 0.16 * sm(8, r, d)); return; } if (d < r + 0.5 + k * 1.5) { T(wit, 0.97 - 0.2 * abs(d - r)); return; }
      e = 1 - (d - r) / (3 + 10 * k); if (e > 0) T(wit, 0.30 + 0.45 * e, e * e * 0.75);
    });

    // --- the water: the shade that comes up with depth, the skin (light and dark strokes, wider towards you), a body for the tide, its edge
    A.deep = yield* sheet(0, 0, 8, LDN, 1, function (x, y) { T(dark, 0.22 - 0.2 * sm(0, 60, y), 0.30 + 0.50 * sm(0, 70, y)); });
    function skin(s, light) {
      return function (x, y) {
        var Y = 13 * M.log(1 + y / 7), b = sm(190, 240, x), f = 0.11 / (1 + y * 0.022), v = n2(x * f, Y * 1.7, s) * (1 - b) + n2((x - 240) * f, Y * 1.7, s) * b; b = sm(20, 50, abs(x - 120)) ;
        v = (v - (light ? 0.76 : 0.70)) * 7; if (v > 0 && y > 0.6) T(light ? lit : dark, light ? 0.78 + 0.2 * v : 0.12, cl(v) * (light ? 0.34 * sm(74, 26, y) : 0.62));
      };
    }
    A.skin = [yield* sheet(0, 0, 240, LDN, 2, skin(3, 0)), yield* sheet(0, 0, 240, LDN, 2, skin(9, 1))];
    A.tide = yield* sheet(0, 0, 240, 22, 2, function (x, y) {
      var b = sm(190, 240, x), v = n2(x * 0.06, y * 0.75, 21) * (1 - b) + n2((x - 240) * 0.06, y * 0.75, 21) * b; T(foam, 0.40 - 0.28 * sm(0, 14, y) + (v > 0.7 ? 0.16 : v < 0.3 ? -0.08 : 0) + 0.18 * sm(1.6, 0, y), 0.50 + 0.26 * sm(0, 14, y));
    });
    A.edge = yield* sheet(0, -2, 240, 2, 2, function (x, y) { var q = 0.7 * sin(x * PI / 24) * sin(x * PI / 60), k = n2(x * 64 / 240, 3, 5); if (abs(y - q) < 0.5) T(foam, 0.80 + 0.2 * sm(0.4, 0.7, k)); else if (y > q && y < q + 1.1) T(foam, 0.62, 0.8); });

    // --- the leak itself: a crack over the right-hand pier, and what has been coming out of it all this time
    A.leak = yield* sheet(-3, 0, 3, 100, 2, function (x, y) { var q = 0.5 * sin(y * 0.16) * sm(0, 20, y), w = 0.55 + 0.9 * sm(20, 100, y); if (abs(x - q) > w) return; T(foam, 0.50 + 0.5 * n2(x * 2.2, y * 0.10, 3), 0.34 + 0.4 * n2(x * 2 + 9, y * 0.07, 6)); });

    // --- a tide that leaves: a long back, a lip that curls over
    A.wave = [];
    for (i = 0; i < 3; i++) A.wave.push(yield* sheet(0, 0, [33, 55, 84][i], [17, 29, 44][i], 2, breaker([17, 29, 44][i])));
    function breaker(h) {
      var w = [33, 55, 84][[17, 29, 44].indexOf(h)], n = w * 0.66, r = h * 0.3;
      return function (x, y) {
        var u = h - y, a, d, v = 0, k = f3(x * 0.16, y * 0.16 + x * 0.10, 13);
        if (x < n) { a = h * M.pow(x / n, 1.9); if (u < a) { d = a - u; v = 0.52 - 0.34 * sm(0, h * 0.7, d) + (d < 0.9 ? 0.5 : 0) + (sin(d * 1.5 - x * 0.12 + k * 4) > 0.75 ? 0.17 * sm(h, 0, d) : 0); } }
        else { a = r * 1.6 * M.pow(1 - (x - n) / (w - n), 2.4); if (u < a) v = 0.30 + (a - u < 0.9 ? 0.55 : 0); }
        d = M.hypot(x - n, u - h + r); a = M.atan2(u - h + r, x - n); if (x >= n - 0.5 && d < r && d > r * (0.12 + 0.6 * (1.57 - a) / 2.2) && a > -0.75) v = d > r - 0.9 ? 1 : 0.62 - 0.25 * (r - d) / r + (k > 0.6 ? 0.15 : 0);
        if (v && u > h * 0.62 && k > 0.62 - 0.12 * u / h) v = 0.88 + 0.12 * k; if (v) T(foam, v, 0.93);
      };
    }
    // --- and what is down there. It only ever wanted to help
    var ARM = [[6, 23, 5.4, 11, 4.6, 3], [5.4, 11, 5.6, 8, 3.2, 4.8], [3.8, 8, 2.4, 3.4, 1.5, 1.2], [2.4, 3.4, 2.9, 0.6, 1.2, 0.8], [5, 7, 4.8, 2, 1.5, 1.2], [6.4, 7, 7, 1.6, 1.5, 1.2], [7.5, 7.8, 9.2, 3, 1.4, 1.1], [7.4, 9.6, 10.2, 7.4, 1.6, 1.1]];
    A.hand = yield* sheet(0, 0, 12, 22, 2, function (x, y) {
      var b = 0, s = 0, q, dx, dy, k, r, d; for (var j = 0; j < 8; j++) { q = ARM[j]; dx = q[2] - q[0]; dy = q[3] - q[1]; k = cl(((x - q[0]) * dx + (y - q[1]) * dy) / (dx * dx + dy * dy)); r = (q[4] + (q[5] - q[4]) * k) / 2; d = M.hypot(x - q[0] - dx * k, y - q[1] - dy * k) / r; if (d < 1 && (!b || d < 0.75)) { b = 1; s = 0.62 + (q[0] + dx * k - x) / r * 0.26 - (d > 0.8 ? 0.16 : 0) - 0.25 * sm(12, 22, y); } }
      if (b) T(pale, s);
    });
    A.ring = [];
    for (i = 0; i < 6; i++) { c = 3 + i * 4; A.ring.push(yield* sheet(-c - 2, -M.ceil(c / 4) - 1, c + 2, M.ceil(c / 4) + 1, 2, ringAt(c, i))); }
    function ringAt(r, k) { return function (x, y) { var d = M.hypot(x, y * 4), e = abs(d - r) / (0.35 + 1.5 * abs(y * 4) / r); if (e < 1) T(foam, 0.92 - k * 0.06, 0.62 - k * 0.09); else if (k > 1 && abs(d - r * 0.6) < 0.4 + 1.2 * abs(y * 4) / r) T(foam, 0.7, 0.3 - k * 0.04); }; }
    A.w0 = canvas(W * 2, LDN * 2); A.w1 = canvas(W * 2, LDN * 2); A.g0 = A.w0.getContext('2d'); A.g1 = A.w1.getContext('2d');
  }
  var LB = builder(leakJob);

  // Rows the water stands above the floor line: ankle, knee, waist.
  function level(w) { return !(w > 0) ? 0 : w < 1 ? w * 5 : w < 2 ? 5 + (w - 1) * 7 : 12 + (min(3, w) - 2) * 7; }

  // The room upside down, in strips that sway: into A.w1, once a frame.
  function mirror(A, t, cx, tn, still) {
    var g = A.g0, y, h, s, a, q = still ? 0.12 : 1;
    g.setTransform(2, 0, 0, 2, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.setTransform(2, 0, 0, -2, 0, 0);
    s = A.far; g.drawImage(s.cv, half(s.x - cx * FBACK), s.y, s.w, s.h);
    if (tn > 0.01) { g.globalAlpha = tn; g.drawImage(A.sun.cv, half(56 - cx * FBACK), -34, 68, 68); g.globalAlpha = 1; }
    g.drawImage(A.other.cv, half(79 - cx * FBACK), -21, 22, 21.5); s = A.near; g.drawImage(s.cv, half(s.x - cx * FNEAR), s.y, s.w, s.h);
    for (y = 0; y < 2; y++) g.drawImage(A.shrine.cv, half((y ? 163 : 4) - cx * FNEAR), -40, 12, 16);
    g.setTransform(2, 0, 0, 2, 0, 0); g.drawImage(A.deep.cv, 0, 0, W, LDN);
    g = A.g1; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
    for (y = 0; y < LDN * 2; y += h) {                                                        // fine pixels here
      h = y < 24 ? 2 : y < 72 ? 3 : 4; a = q * (0.7 + y * 0.028); s = M.round(a * sin(y * 0.50 - t * 2.6) + a * 0.6 * sin(y * 0.21 + t * 1.7));
      g.drawImage(A.w0, 0, y, W * 2, h, s, y, W * 2, h); if (s > 0) g.drawImage(A.w0, 0, y, 4, h, 0, y, s, h); else if (s < 0) g.drawImage(A.w0, W * 2 - 4, y, 4, h, W * 2 + s, y, -s, h);
    }
  }
  function tile(g, s, x, y) { x = -mod(x, 240); g.drawImage(s.cv, half(x), half(y), s.w, s.h); if (x < -60) g.drawImage(s.cv, half(x + 240), half(y), s.w, s.h); }
  // drips: [screen x at cam 0, row of water it lands on, period, phase, parallax]
  var DRIPS = [[33, 9, 3.1, 0.2, 0.7], [150, 16, 4.3, 1.9, 0.8], [92, 30, 5.2, 3.1, 1], [66, 40, 6.1, 0.9, 1], [124, 5, 3.7, 2.6, 0.6]];

  function leakBg(g, t, cam, o) {
    var A = LB.all(), cx = cam ? cam.x || 0 : 0, fy = o.floorY - (cam ? cam.y || 0 : 0), tn = cl(o.turn), still = cl(o.end) > 0.3, sb = -cx * FBACK, sn = -cx * FNEAR, i, k, a, x, y, s;
    g.imageSmoothingEnabled = false; mirror(A, t, cx, tn, still);
    put(g, A.far, sb, fy); if (tn > 0.01) { g.globalAlpha = tn; put(g, A.sun, 90 + sb, fy); g.globalAlpha = 1; } put(g, A.angel, 90 + sb, fy);
    // light off the water, crawling along the underside of the arch
    put(g, A.near, sn, fy); g.fillStyle = ink(tn > 0.5 ? 'witch2' : 'teal4');
    for (i = 0; i < 40; i++) {
      a = 0.06 + i * 0.0765; k = sin(t * 1.7 + i * 1.3) + sin(t * 1.1 - i * 0.7); if (k < 0.3) continue;
      g.globalAlpha = min(0.6, (k - 0.3) * 0.6); s = RN + 1.5 + (i * 7 % 5); dot(g, 90 - cos(a) * s + sn, fy - sin(a) * s, 1.5 + (i % 3), 0.5);
    }
    g.globalAlpha = 1;
    for (i = 0; i < 2; i++) {                                                                 // two cold flames
      x = (i ? 169 : 10) + sn; put(g, A.shrine, x, fy); k = M.floor(t * 9 + i * 3) % 3; g.fillStyle = ink(tn > 0.5 ? 'witch2' : 'teal4'); dot(g, x - 1, fy - 33, 2, 4); dot(g, x - 0.5 + (k - 1) * 0.5, fy - 35.5, 1, 3); g.fillStyle = ink('steel5'); dot(g, x - 0.5, fy - 31.5, 1, 2.5);
    }
    // the leak: it runs down the wall by the right pier, a little harder when the tide is up
    x = 147 + sn; k = cl(o.water / 3); s = mod(t * 60, 4); g.save(); g.beginPath(); g.rect(x - 6, fy - 78, 12, 78); g.clip(); g.globalAlpha = 0.55 + 0.4 * k; g.drawImage(A.leak.cv, half(x - 3), half(fy - 82 + s), 6, 100); g.globalAlpha = 1; g.restore();
    // the water
    g.drawImage(A.w1, 0, fy, W, LDN); g.globalAlpha = still ? 0.4 : 1; tile(g, A.skin[0], cx + t * 2.2, fy); g.globalAlpha = 1;
    g.fillStyle = ink('teal2'); g.globalAlpha = 0.7; g.fillRect(0, fy, W, 0.5); g.globalAlpha = 1;
    if (fy + LDN < o.bottom) { g.fillStyle = ink('night0'); g.fillRect(0, fy + LDN, W, o.bottom - fy - LDN); }
  }

  var LO = { flip: false, mask: undefined, alpha: 1 };
  // o.sunk: up to two fighters whose lower world is open water (they are going under, or have lost their reflection).
  // o.lone: a reflection with nobody above it. o.waves: { at, x, d, n }. o.who: both fighters. o.hand 0..1 at o.handX.
  function leakFg(g, t, cam, o) {
    var A = LB.all(), cx = cam ? cam.x || 0 : 0, fy = o.floorY - (cam ? cam.y || 0 : 0), tn = cl(o.turn), m = tn > 0.5, still = cl(o.end) > 0.3, i, k, d, q, x, y, r, a, lv = half(level(o.water)), up = m && o.flipped === false;
    g.imageSmoothingEnabled = false;
    if (o.sunk) for (i = 0; i < 2; i++) if ((a = o.sunk[i])) { x = half(a.x - cx) - 34; q = max(0, x); r = min(W, x + 68); if (r > q) g.drawImage(A.w1, q * 2, 1, (r - q) * 2, LDN * 2 - 1, q, fy + 0.5, r - q, LDN - 0.5); }
    if ((a = o.lone) && (d = R.Art.anim(a.who, a.clip))) {
      g.save(); g.beginPath(); g.rect(0, fy + 1, W, LDN); g.clip(); g.translate(0, fy + 1); g.scale(1, m ? -1 : -0.62);
      q = max(0, (t - a.at) * 1000); if (d.loop) q %= d.total;
      LO.flip = a.flip; LO.mask = a.mask || undefined; LO.alpha = a.a;
      R.Art.fighter(g, a.who, a.clip, R.Art.frameAt(d, q), a.x - cx + sin(t * 3) * 0.7, 0, LO); g.restore();
    }
    // the skin of the water over everybody's reflection: light, and in the turned world a cold white
    g.globalAlpha = still ? 0.3 : 0.85; tile(g, A.skin[1], cx - t * 3.1, fy); g.globalAlpha = 1;
    // the wave a spent tide leaves in
    if (o.waves) for (i = 0; i < 2; i++) if ((a = o.waves[i]) && (q = (t - a.at) / 0.75) >= 0 && q < 1) {
      k = A.wave[a.n - 1]; r = q < 0.18 ? 0.45 + q / 0.18 * 0.55 : 1 - (q - 0.18) / 0.82 * (q - 0.18) / 0.82; x = a.x - cx + a.d * (150 * q * (1.5 - 0.5 * q)); y = half(k.h * r);
      if (y > 0.5) { g.save(); g.translate(half(x), fy + 1); if (a.d < 0) g.scale(-1, 1); g.drawImage(k.cv, 0, 0, k.w * 2, y * 2, -half(k.w * 0.66), -y, k.w, y); g.restore(); }
      for (k = 0; k < 14 + a.n * 7; k++) {                                                    // spray, thrown off the lip
        r = q * 0.75 - (k % 5) * 0.03; if (r <= 0) continue; y = -(40 + a.n * 34 + (h32(k, 1, 173) % 70)) * r + 300 * r * r - A.wave[a.n - 1].h * 0.6; if (y > 0) continue;
        g.fillStyle = ink(k % 3 ? 'teal4' : 'steel5'); dot(g, a.x - cx + a.d * (((h32(k, 2, 173) % 190) - 40) * r + (k % 7) * 3), fy + y, k % 4 ? 0.5 : 1, k % 4 ? 1.5 : 2);
      }
    }
    if (lv > 0) {                                                                              // the tide stands in front of whoever stands in it
      x = -mod(cx + t * 4, 240); for (i = 0; i < 2; i++) { q = half(x + i * 240); if (q < W && q > -240) g.drawImage(A.tide.cv, 0, 0, 480, lv * 2, q, fy - lv, 240, lv); }
      tile(g, A.edge, cx - t * 7, fy - lv - 2);
    }
    // where a body breaks the surface, and what it drags behind it
    if (o.who) for (i = 0; i < 2; i++) {
      a = o.who[i]; if (a.hidden || a.y < -lv - 1 || a.y > 44) continue;
      x = a.x - cx; r = min(150, abs(a.vx)); d = a.vx < 0 ? 1 : -1; y = fy - lv; q = 1.5 * sin(t * 4 + i * 2);
      g.fillStyle = ink('steel4'); g.globalAlpha = 0.9; dot(g, x - 13 - q, y, 6, 0.5); dot(g, x + 8 + q, y, 6, 0.5); g.globalAlpha = 0.5; dot(g, x - 17 - q * 2, y + 1.5, 9, 0.5); dot(g, x + 9 + q * 2, y + 1.5, 9, 0.5); g.fillStyle = ink('teal4'); dot(g, x - 9, y + 2.5, 18, 0.5); g.globalAlpha = 1; g.fillStyle = ink('steel4');
      if (r > 30) for (k = 0; k < 5; k++) { g.globalAlpha = 0.9 - k * 0.15; dot(g, d > 0 ? x + 10 + k * 7 : x - 10 - k * 7 - r * 0.12, y - (k & 1) * 0.5 + (k > 2 ? 1 : 0), 3 + r * 0.1, 0.5); } g.globalAlpha = 1;
      if (r > 90) { dot(g, x - d * 13, y - 4, 1, 4); dot(g, x - d * 16, y - 7 - q, 0.5, 3); dot(g, x - d * 10, y - 6 + q, 0.5, 2); }
    }
    r = cl(o.hand); if (r > 0) { y = half(22 * r); g.drawImage(A.hand.cv, 0, 0, 24, y * 2, half(o.handX - cx - 6 + 0.5 * sin(t * 20)), fy - lv - y, 12, y); g.fillStyle = ink('steel5'); dot(g, o.handX - cx - 8, fy - lv, 16, 0.5); g.fillStyle = ink('teal4'); dot(g, o.handX - cx - 11, fy - lv + 1.5, 22, 0.5); }
    // Where the leak lands
    x = 147 - cx * FNEAR; g.fillStyle = ink('steel4'); for (i = 0; i < 7; i++) { q = mod(t * 2.1 + i * 0.37, 1); g.globalAlpha = 0.8 * (1 - q); dot(g, x + (N[i * 7] - 0.5) * 16 * q, fy - lv - 5 * (0.5 + N[i * 3]) * 4 * q * (1 - q), 0.5, 1); } q = mod(t * 1.3, 1); g.globalAlpha = 0.8 * (1 - q); put(g, A.ring[min(2, M.floor(q * 3))], x, fy - lv + 1); g.globalAlpha = 1;
    // Drops run from the vault to the water; the scene's flip makes them rise on screen once the world has turned.
    // If a scene does not flip the arena it passes o.flipped = false and they rise here instead.
    for (i = 0; i < DRIPS.length; i++) {
      d = DRIPS[i]; q = mod(t + d[3], d[2]); x = d[0] - cx * d[4]; y = fy + d[1];
      if (q < 0.55) { r = q / 0.55; if (up) r = 1 - r; g.fillStyle = ink('teal4'); dot(g, x, r * r * y, 0.5, 2 + r * 5); } else if (q < 1.75) put(g, A.ring[M.floor((q - 0.55) * 5)], x, y);
    }
  }

  // ============================================================================================
  R.Art = R.Art || {};
  R.Art.ROOMS = R.Art.ROOMS || {};
  R.Art.ROOMS.leak = { bg: leakBg, fg: leakFg, level: level, prime: LB.all, warm: LB.warm };
  R.Art.ROOMS.vespers = { bg: vespersBg, fg: vespersFg, prime: VB.all, warm: VB.warm };

  // ---------------------------------------------------------------- how they are lit
  var LIT = R.Art.LIGHT6, L6 = R.Art.light6;
  if (!LIT) return;
  LIT.vespers = function (q, t, cx, fy, o) {
    var f = cl(o.flash), tn = cl(o.turn), ring = cl(o.ring), n = o.count | 0, i, m = 90 - cx * FSKY, b = 90 - cx * FFRAME;
    q.amb = [0.80, 0.80, 0.92]; q.body = [0.56, 0.58, 0.74]; q.sky = [0.16, 0.24, 0.38];
    L6.lamp(m, fy + MOONY, 120, 0.8 + tn * 0.35, [0.55, 0.76, 1], true);
    for (i = 0; i < 2; i++) if (n > i) L6.lamp((i ? 153 : 27) - cx * FFRAME, fy - 49, 62, 0.9 * L6.flick(t, i * 3), [1, 0.62, 0.28], true);
    L6.lamp(b, fy - 104, 84, 0.34 + 0.22 * f + 0.12 * ring, [1, 0.72, 0.42]);
    q.ray = { x: m, y: fy + MOONY, s: 0.75 + tn * 0.45, col: [0.5, 0.72, 1], len: 0.75 };
    q.fog = 0.4; q.fogC = [0.18, 0.23, 0.38]; q.fogH = 30; q.lift = [0.004, 0.006, 0.026]; q.bloom = 0.6; q.wide = 0.4; q.knee = 0.72; q.sat = 1.08;
  };
  LIT.leak = function (q, t, cx, fy, o) {
    var tn = cl(o.turn), x = 90 - cx * FBACK, c = L6.mix([0.55, 0.92, 0.95], [0.62, 0.95, 0.40], tn), i;
    q.amb = L6.mix([0.92, 0.98, 1.0], [0.86, 0.80, 0.92], tn); q.body = L6.mix([0.54, 0.62, 0.68], [0.60, 0.60, 0.70], tn); q.sky = L6.mix([0.10, 0.22, 0.25], [0.16, 0.2, 0.2], tn);
    L6.lamp(x, fy - 5, 118, 0.75, c, true); for (i = 0; i < 2; i++) L6.lamp((i ? 169 : 10) - cx * FNEAR, fy - 33, 44, 0.55 * L6.flick(t, i * 4), c, false);
    q.ray = { x: x, y: fy - 4, s: 0.55 - 0.2 * tn, col: c, len: 0.7 };
    q.fog = 0.45; q.fogC = L6.mix([0.16, 0.34, 0.36], [0.20, 0.24, 0.24], tn); q.fogH = 22; q.lift = [0, 0.010, 0.016]; q.bloom = 0.6; q.wide = 0.45; q.knee = 0.74; q.sat = 1.08 - 0.2 * tn;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
