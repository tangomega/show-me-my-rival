// SHOW ME MY RIVAL - rooms 2 and 3 (ROOMS.md section 3, LOOK6.md, ART7.md "The classic pixel"): `vespers`, the belfry, and
// `leak`, the drowned vault.
//
// Everything is painted once, one pixel to a game unit, in flat tones with hard edges: f(x, y) names a colour of R.Pal.R7
// ('night2') or nothing. x, y in units, y = 0 the floor line, negative above. No noise, no blends: what is painted is what the
// lens shows. The painting is a generator that stops every few milliseconds: warm(ms) does a slice, prime() does the rest.
// The bell is one upright drawing that is turned while drawing. The water is the room itself, hung upside down in a small
// canvas once a frame and laid out in strips that sway, so whatever is above is also below.
// How the two rooms are lit (R.Art.LIGHT6) stands at the end. All positions that show the rule are the old ones.
(function (R) {
  'use strict';

  var M = Math, sin = M.sin, cos = M.cos, abs = M.abs, min = M.min, max = M.max, W = 180, PI = M.PI;

  function mod(a, n) { return ((a % n) + n) % n; }
  function cl(v) { return v > 0 ? (v < 1 ? v : 1) : 0; }                       // also turns undefined into 0
  function sm(a, b, v) { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }
  function h32(x, y, s) { var n = (M.imul(x | 0, 374761393) + M.imul(y | 0, 668265263) + M.imul(s | 0, 1442695041)) | 0; n = M.imul(n ^ (n >>> 13), 1274126177); return (n ^ (n >>> 16)) >>> 0; }
  function ix(q) { return R.Pal.R7[q.slice(0, -1)][+q.slice(-1)]; }
  function ink(q) { return R.Pal.hex[ix(q)]; }

  // ---------------------------------------------------------------- canvases
  var CLK = 0;
  function now() { return typeof performance !== 'undefined' ? performance.now() : 0; }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function* sheet(x0, y0, x1, y1, f) {
    var w = x1 - x0, h = y1 - y0, cv = canvas(w, h), g = cv.getContext('2d'), id = g.createImageData(w, h), b = id.data, i = 0, x, y, q, c;
    for (y = 0; y < h; y++) {
      for (x = 0; x < w; x++, i += 4) if ((q = f(x0 + x + 0.5, y0 + y + 0.5))) { c = R.Pal.rgb[ix(q)]; b[i] = c[0]; b[i + 1] = c[1]; b[i + 2] = c[2]; b[i + 3] = 255; }
      if ((y & 7) === 7 && now() - CLK > 5) { yield; CLK = now(); }
    }
    g.putImageData(id, 0, 0);
    return { cv: cv, x: x0, y: y0, w: w, h: h };
  }
  var half = M.round;                          // whole units only
  function put(g, s, x, y) { g.drawImage(s.cv, half(s.x + x), half(s.y + y), s.w, s.h); }
  function flip(g, s, x, y) { g.save(); g.translate(half(x), 0); g.scale(-1, 1); g.drawImage(s.cv, s.x, half(s.y + y), s.w, s.h); g.restore(); }      // mirrored about x
  function turn(g, s, x, y, a) { g.save(); g.translate(x, y); g.rotate(a); g.imageSmoothingEnabled = false; g.drawImage(s.cv, s.x, s.y, s.w, s.h); g.restore(); }
  function dot(g, x, y, w, h) { g.fillRect(half(x), half(y), w, h); }

  // A room's pictures: job(A) is a generator that hangs them on A.
  function builder(job) {
    var A = {}, it = null, done = false;
    function run(ms) { var end = now() + ms; if (done) return true; if (!it) it = job(A); do { CLK = now(); if (it.next().done) { done = true; return true; } } while (now() < end); return false; }
    return { A: A, warm: function (ms) { return typeof document === 'undefined' || run(ms); }, all: function () { if (!done) run(1e9); return A; } };
  }

  // ============================================================================================
  // vespers - the belfry. One bell, one wall of slats with the night behind it. When the bell cracks, the wall goes and the
  // moon has the room.
  // ============================================================================================
  var FSKY = 0.12, FWALL = 0.35, FFRAME = 0.7, MOONY = -34, DEPTH = 44;
  var PIV = -152, SWING = 0.23, MOUTH = 7;     // the axle above the floor; the widest angle; half height of the open mouth
  var SLAT = 20, SLATS = 9;                   // height of a slat, how many
  // half width of the bell, v units below the axle. The lip is at 91.
  var PROF = [[6, 13], [8, 21], [11, 27], [16, 31], [24, 33], [40, 34.6], [54, 37], [66, 41], [75, 46.5], [82, 52], [87, 55.6], [89.5, 56], [91, 55]];
  function bellW(v) { var i, a, b, t; if (v < 6 || v > 91) return 0; for (i = 1; PROF[i][0] < v; i++); a = PROF[i - 1]; b = PROF[i]; t = (v - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t; }
  var BR = ['bronze0', 'bronze1', 'bronze2', 'bronze3', 'bronze4'];

  // the sleeper cast on the bell, set down by hand: 17 wide, 23 high. 0 .. 4 = bronze, . = nothing
  var SLEEPER = [
    '.....3333311.....', '...33333322211...', '..3333333322211..', '.333333333222211.', '.333333333222211.', '33333333332222211', '33311133331111211', '33133333431222211',
    '33333333431222211', '33333333431222211', '33111113431111011', '34433333431233211', '33333333431222211', '33333334431222211', '.333333333011111.', '.333333333222211.', '.333333333222211.',
    '..3331111110011..', '..3333333222211..', '...33311112211...', '...33333322211...', '....333332211....', '......33211......'];
  function sleeper(x, y) { var r = SLEEPER[M.floor(y)], c = r && r[M.floor(x + 8.5)]; return c && c !== '.' ? BR[+c] : 0; }

  // a beam as a flat shape: light along one edge, dark along the other
  function plank(x, y, x0, y0, x1, y1, th) {
    var dx = x1 - x0, dy = y1 - y0, L = M.hypot(dx, dy), a = ((x - x0) * dx + (y - y0) * dy) / L, c = (-(x - x0) * dy + (y - y0) * dx) / L;
    return a < 0 || a > L || abs(c) > th / 2 ? 0 : c < 2 - th / 2 ? 'wood2' : c > th / 2 - 2 ? 'night0' : 'wood1';
  }
  var CRACK = [[17, 92], [13, 80], [18, 70], [11, 58], [16, 49], [12, 38]];       // from the lip up

  function* vesperJob(A) {
    // --- the night: rings of paler blue about a low moon, a town a long way down
    A.sky = yield* sheet(-12, -184, 192, 2, function (x, y) {
      var d = M.hypot(x - 90, y - MOONY), n = mod(x + 14, 47) - 10, roof = -7 - (h32(x / 11 | 0, 2, 5) % 4) * 2;
      if (abs(n) < 4) roof = min(roof, -24 + M.floor(abs(n)) * 4); if (y > roof) return 'night0';
      return d < 44 ? 'night4' : d < 72 ? 'night3' : 'night2';
    });
    A.moon = yield* sheet(-28, -28, 28, 28, function (x, y) {
      if (M.hypot(x, y) > 27) return 0; if (M.hypot(x + 10, (y + 8) * 1.3) < 9 || M.hypot(x - 8, (y + 13) * 1.5) < 7 || M.hypot(x - 11, y - 8) < 7) return 'steel3'; return 'steel4';
    });
    A.cloud = yield* sheet(0, 0, 96, 9, function (x, y) { return y < 3 ? (x > 30 && x < 62 ? 'night5' : 0) : y < 6 ? (x > 8 && x < 84 ? 'night3' : 0) : x < 70 ? 'night3' : 0; });

    // --- the wall of slats, each one broad board. What is between two of them is open
    A.slat = yield* sheet(0, 0, 196, SLAT, function (x, y) { return y < 1 ? 'night3' : y < 16 ? 'night1' : y < 18 ? 'night0' : 0; });
    A.slatlit = yield* sheet(0, 0, 80, SLAT, function (x, y) { return y < 1 && x > 8 && x < 72 ? 'night5' : y < 2 ? 'night3' : 0; });

    // --- oak: one post with its brace, the lamp's hook (the other is its mirror), and the beam
    A.post = yield* sheet(-1, -184, 52, 1, function (x, y) {
      if (y > -64 && y < -62 && x > 14 && x < 29) return 'steel2';
      if (x > 15) return plank(x, y, 10, -104, 52, -150, 9);
      if (y > -96 && y < -90 || y > -12 && y < -6) return y < -95 || y > -12 && y < -11 ? 'steel3' : 'steel1';
      return x > 13 ? 'night3' : x > 11 ? 'wood2' : x > 2 ? 'wood1' : 'night0';
    });
    A.beam = yield* sheet(-44, -178, 224, -156, function (x, y) {
      if (abs(abs(x - 90) - 34) < 4) return y < -177 ? 'steel3' : 'steel1';
      return y < -176 ? 'wood2' : y < -160 ? 'wood1' : 'night0';
    });

    // --- the lamps that count the silence, their light on the wall, and the ropes
    function lampAt(lit) {
      return function (x, y) {
        var a = abs(x); if (y < 3) return a < 1 ? 'steel2' : 0; if (y < 6) return a < y - 1 ? (x < 0 ? 'steel3' : 'steel2') : 0; if (y >= 17) return y < 19 && a < 5 ? 'steel2' : 0;
        if (a > 5) return 0; if (a > 4) return 'steel2'; return !lit ? (a < 1 && y > 14 ? 'steel1' : 'night0') : y < 8 ? 'ember3' : a < 2 && y > 9 && y < 15 ? 'bone4' : 'ember4';
      };
    }
    A.lamp = [yield* sheet(-6, 0, 6, 20, lampAt(0)), yield* sheet(-6, 0, 6, 20, lampAt(1))];
    A.glow = yield* sheet(-20, -20, 20, 20, function (x, y) { return M.hypot(x, y) < 19 ? 'wood1' : 0; });
    A.rope = yield* sheet(-1, 0, 1, 160, function (x, y) { return mod(y, 8) < 2 ? 'wood2' : x < 0 ? 'wood4' : 'wood3'; });
    A.sally = yield* sheet(-3, 0, 3, 24, function (x, y) { if (abs(x) > (y < 2 || y > 22 ? 2 : 3)) return 0; return M.floor(y / 6) & 1 ? (x < 1 ? 'bone2' : 'bone1') : x < 1 ? 'cloth2' : 'cloth1'; });

    // --- the floor: three rows of great flags that run to one point under the moon
    var ROWS = [0, 9, 23, 48];
    A.floor = yield* sheet(-152, 0, 332, 48, function (x, y) {
      var r = y < 9 ? 0 : y < 23 ? 1 : 2, u = (x - 90) / (1 + y / DEPTH) + 90 + r * 19;
      if (y < 1) return 'night4'; if (y > ROWS[r + 1] - 1) return 'night0'; if (mod(u, 46) < 1.2 / (1 + y / DEPTH) * 1.3) return 'night0';
      return y < ROWS[r] + 1 ? 'night3' : r < 2 ? 'night2' : 'night1';
    });
    A.pool = [
      yield* sheet(0, 0, 180, 30, function (x, y) { var u = abs(x - 90) / (1 + y / 40); return u < 30 && (y > 2 && y < 5 || y > 11 && y < 15 || y > 25 && y < 30) ? 'night3' : 0; }),
      yield* sheet(0, 0, 180, 46, function (x, y) { var u = abs(x - 90) / (1 + y / 40); return u < 27 && y > 1 && !(y > 8 && y < 9) && !(y > 22 && y < 23) ? 'night4' : u < 52 && y > 1 && !(y > 8 && y < 9) && !(y > 22 && y < 23) ? 'night3' : 0; })];

    // --- the bell in five flat bands of bronze, its mouth, its tongue, and the crack
    function skin(n) { return n < -0.88 ? 1 : n < -0.60 ? 2 : n < -0.50 ? 3 : n < -0.40 ? 4 : n < -0.24 ? 3 : n < 0.34 ? 2 : n < 0.80 ? 1 : 0; }
    A.bell = yield* sheet(-58, -10, 58, 92, function (x, y) {
      var w = bellW(y), n = x / w, k, yb, i, q;
      if (y < 9 && abs(x) < 38) {                                                              // the headstock and its straps
        if (M.hypot(x, y) < 5) return M.hypot(x, y) < 2 ? 'night0' : 'steel3'; if (abs(abs(x) - 15) < 4) return y < -8 ? 'steel4' : 'steel2'; if (y < 6) return y < -7 ? 'wood3' : y < 3 ? 'wood2' : 'wood1';
      }
      if (!w || abs(x) > w) return 0; k = M.sqrt(max(0, 1 - n * n)); if (y > 91 - MOUTH * k) return 0;
      q = 8; if (abs(x) < 9 && y > q + 33 && y < q + 56 && (i = sleeper(x, y - q - 33))) return i;
      yb = y + MOUTH * k * cl(y / 91); i = skin(n);
      if (n > 0.93 && y > 26) return 'night4';
      if (yb > 15 && yb < 17 || yb > 33 && yb < 35 || yb > 71 && yb < 74) i++; else if (yb >= 17 && yb < 18 || yb >= 35 && yb < 37 || yb >= 74 && yb < 76 || yb > 84 && yb < 86) i--;
      else if (yb >= 86 && i < 3) i++;
      return BR[max(0, min(4, i))];
    });
    A.maw = yield* sheet(-58, 82, 58, 100, function (x, y) { var e = x / 56, k = (y - 91) / MOUTH, q = e * e + k * k; return q > 1 ? 0 : k > 0.1 && q > 0.72 ? 'night5' : k > 0 && q > 0.5 ? 'bronze1' : 'night0'; });
    A.clap = yield* sheet(-8, 60, 8, 112, function (x, y) {
      var d = M.hypot(x, y - 101); if (d < 7.2) return M.hypot(x + 2, y - 99) < 2.2 ? 'steel4' : M.hypot(x + 2, y - 99) > 6.6 ? 'steel1' : 'steel2'; return abs(x) < (y > 107 ? 2 : 1.6) && y < 111 ? (x < 0 ? 'steel3' : 'steel1') : 0;
    });
    A.crack = yield* sheet(0, 30, 30, 92, function (x, y) {
      var i, a, b, c; for (i = 0; i < 5; i++) { a = CRACK[i]; b = CRACK[i + 1]; if (y <= a[1] && y > b[1]) { c = b[0] + (a[0] - b[0]) * (y - b[1]) / (a[1] - b[1]); c = M.round(c); a = i < 2 ? 4 : i < 4 ? 3 : 2; return x > c && x < c + a ? 'night0' : x >= c + a && x < c + a + 1 ? 'night5' : 0; } } return 0;
    });
  }
  var VB = builder(vesperJob);

  // bell state for this frame
  var bA = 0, bC = 0, bX = 0;
  // o.hitAt / hitD / hitP: when, which way and how hard something last struck it. The blow starts its own swing. o.hush: it hangs dead still.
  function swing(t, ring, o, cx) {
    var q = o.hitAt === undefined ? 9 : t - o.hitAt, a = q >= 0 && q < 5 ? SWING * o.hitP * o.hitD * M.exp(-0.7 * q) : 0;
    ring *= 1 - min(1, abs(a) / SWING);
    bA = ring * SWING * sin(t * 2.9) + a * sin(q * 4.4) + 0.006 * sin(t * 0.7); bA = max(-SWING, min(SWING, bA));
    bC = ring * SWING * 1.35 * sin(t * 2.9 - 0.75) + 0.014 * sin(t * 1.1) - a * 1.9 * sin(q * 4.4 - 0.5);        // the clapper comes after
    if (o.hush) bA = bC = 0;
    bA = M.round(bA * 60) / 60; bX = 90 - cx * FFRAME;                                         // it turns in steps, so its edge does not crawl
  }

  function vespersBg(g, t, cam, o) {
    var A = VB.all(), cx = cam ? cam.x || 0 : 0, fy = o.floorY - (cam ? cam.y || 0 : 0), tn = cl(o.turn), ring = cl(o.ring), f = cl(o.flash), n = o.count | 0, i, k, x, y, q,
      sh = f > 0.4 ? M.round(sin(t * 90) * f) : 0, sx = -cx * FSKY, sw = -cx * FWALL, sf = -cx * FFRAME;
    g.imageSmoothingEnabled = false; swing(t, ring, o, cx);
    put(g, A.sky, sx, fy); put(g, A.moon, 90 + sx, fy + MOONY);
    if (tn > 0.2) { g.drawImage(A.cloud.cv, half(mod(t * 2 + 20, 300) - 100 + sx), half(fy - 30), 96, 9); g.drawImage(A.cloud.cv, half(mod(t * 3 + 190, 320) - 110 + sx), half(fy - 78), 96, 9); }
    // The slats. When the room breaks (o.turn from 0.3 on) they go one after the other, from the moon outwards.
    if (tn < 1) for (i = 0; i < SLATS; i++) {
      k = abs(i - 1); q = cl((tn - 0.3 - k * 0.05) / 0.35); if (q >= 1) continue; y = fy - (i + 1) * SLAT + 1 + q * q * 220;
      if (q > 0) { g.save(); g.translate(half(90 + sw), half(y + 10)); g.rotate((i & 1 ? 1 : -1) * q * 0.7); g.drawImage(A.slat.cv, -98, -10); g.restore(); }
      else { g.drawImage(A.slat.cv, half(sw - 8), half(y) + (i % 4 === 1 ? sh : 0)); if (i < 4) g.drawImage(A.slatlit.cv, half(50 + sw), half(y) + (i % 4 === 1 ? sh : 0)); }
    }
    // the floor, a row at a time, each with its own parallax
    q = A.floor; for (i = 0; i < 48; i++) g.drawImage(q.cv, 0, i, q.w, 1, half(q.x - cx * (1 + i / DEPTH)), fy + i, q.w, 1);
    if (o.bottom > fy + 48) { g.fillStyle = ink('night1'); g.fillRect(0, fy + 48, W, o.bottom - fy - 48); }
    put(g, A.pool[tn < 0.45 ? 0 : 1], -cx, fy);
    // lamps: one for each silent turn gone by. What they light first, then the oak
    for (i = 0; i < 2; i++) if (n > i) put(g, A.glow, (i ? 153 : 27) + sf, fy - 49);
    put(g, A.beam, sf, fy + sh); put(g, A.post, sf, fy); flip(g, A.post, 180 + sf, fy);
    y = fy + PIV + (o.drop || 0);                                                               // o.drop: how far it has fallen (_ends.js)
    for (i = 0; i < 2; i++) { x = bX + (i ? 52 : -52); q = M.round((i ? 1 : -1) * bA * 52); k = mod(q, 8); g.drawImage(A.rope.cv, 0, 8 - k, 2, 150, half(x - 1), half(y + 2), 2, 150); put(g, A.sally, x, fy - 38 + q); }
    for (i = 0; i < 2; i++) { x = (i ? 153 : 27) + sf; q = ring * 0.16 * sin(t * 5 + i); g.save(); g.translate(half(x), half(fy - 62)); g.rotate(M.round(q * 20) / 20); g.drawImage(A.lamp[n > i ? 1 : 0].cv, -6, 0); g.restore(); }
    // the bell: the dark inside it, its tongue, the skin, and the crack it has from the turn on
    turn(g, A.maw, bX, y, bA); turn(g, A.clap, bX, y, bC); turn(g, A.bell, bX, y, bA);
    if (tn > 0) { k = M.ceil(62 * cl(tn / 0.12)); g.save(); g.translate(bX, y); g.rotate(bA); g.drawImage(A.crack.cv, 0, 62 - k, 30, k, 0, 92 - k, 30, k); g.restore(); }
  }

  function vespersFg(g, t, cam, o) {
    var cx = cam ? cam.x || 0 : 0, fy = o.floorY - (cam ? cam.y || 0 : 0), tn = cl(o.turn), ring = cl(o.ring), f = cl(o.flash), i, x, y, q, n, sf = -cx * FFRAME, len = 150;
    // dust shaken off the beam
    n = o.hush ? 0 : M.round(max(ring > 0.35 ? ring * 9 : 0, f * 9)); g.fillStyle = ink('night5');
    for (i = 0; i < n; i++) { q = mod(t * (0.55 + (i % 5) * 0.09) + i * 0.377, 1); x = 20 + ((i * 53) % 140) + sf; y = fy - len + q * q * len; dot(g, x, y, 1, q > 0.5 ? 3 : 2); }
    // boards of the wall, turning over as they pass
    if (tn > 0.3 && tn < 1) for (i = 0; i < 6; i++) {
      q = cl((tn - 0.3) / 0.7 * 1.5 - i * 0.09); if (q <= 0 || q >= 1) continue; x = 14 + ((i * 67) % 150) + sf; y = fy - 160 + q * q * 230; g.fillStyle = ink('night0'); if (M.floor(q * 9 + i) & 1) dot(g, x - 11, y, 22, 5); else dot(g, x - 3, y - 10, 5, 20);
    }
  }

  // ============================================================================================
  // leak - the drowned vault. One round arch and its reflection close into a ring; so does every arch behind it, down to a
  // light at the very end. A door stands in that light. It is shut. In the water it is open.
  // ============================================================================================
  var FBACK = 0.2, FNEAR = 0.55, RN = 73, RM = 48, RF = 22, LUP = 184, LDN = 96;      // radii of the near, the middle and the far arch; rows above and below the water line

  function joint(d, a, n, w) { var f = mod(a * n / PI, 1) * PI / n * d; return f < w; }      // the joints between the n stones of a half circle
  var DOORW = 7, DOORH = 19;
  function* leakJob(A) {
    var i, j, c;
    // --- far: arch behind arch, and the light at the end of them. Paler the further away
    A.far = yield* sheet(-14, -LUP, 194, 0, function (x, y) {
      var dx = x - 90, d = M.hypot(dx, y), xm = mod(dx + 54, 108) - 54, dm = M.hypot(xm, y);
      if (d < RF) return d < 15 ? 'teal4' : 'teal3'; if (d < RF + 4) return d < RF + 1 ? 'teal2' : 'teal0';
      if (dm < RM) return d < 37 ? 'teal2' : 'teal1';
      if (dm < RM + 7) return dm < RM + 1 ? 'teal2' : joint(dm, M.atan2(-y, xm), 7, 1) ? 'night0' : dm > RM + 6 ? 'night0' : 'teal1';
      return 'teal0';
    });
    // --- near: the great arch and a wall of a few huge stones
    A.near = yield* sheet(-36, -LUP, 216, 0, function (x, y) {
      var dx = mod(x, 180) - 90, d = M.hypot(dx, y), r, b, fx, fy, k;
      if (d < RN) return 0; if (d < RN + 13) return d > RN + 12 || joint(d, M.atan2(-y, dx), 9, 1.4) ? 'night0' : d < RN + 2 ? 'teal2' : 'teal1';
      if (y < -112 && y > -120) return y < -118 ? 'teal2' : y < -114 ? 'teal1' : 'night0';
      r = M.floor(y / 24); fy = y - r * 24; b = (x + (r & 1) * 26) / 52; fx = (b - M.floor(b)) * 52; k = h32(M.floor(b), r, 9) % 5;
      return fy < 1 || fx < 1 ? 'night0' : fy < 2 && k < 2 ? 'teal1' : k === 3 ? 'night0' : 'teal0';
    });
    // the same arch, lit: the half of the ring that told the truth last
    A.lit = yield* sheet(-36, -LUP, 216, 0, function (x, y) {
      var dx = mod(x, 180) - 90, d = M.hypot(dx, y); return d < RN || d >= RN + 12 || joint(d, M.atan2(-y, dx), 9, 1.4) ? 0 : d < RN + 3 ? 'teal4' : d < RN + 9 ? 'teal2' : 0;
    });
    A.lit2 = yield* sheet(-52, -52, 52, 0, function (x, y) { var d = M.hypot(x, y); return d >= RM && d < RM + 2 ? 'teal4' : 0; });
    // --- the door in the light, shut and open, and the same in the light that has gone out
    A.glass = yield* sheet(-24, -24, 24, 0, function (x, y) { var d = M.hypot(x, y); return d < 15 ? 'teal3' : d < RF ? 'teal2' : 0; });      // that light in the water
    A.door = [];
    for (i = 0; i < 4; i++) A.door.push(yield* sheet(-9, -23, 9, 0, door(i & 1, i > 1)));
    function door(open, dark) {
      return function (x, y) {
        var a = abs(x); if (a > DOORW + 1 || y < -DOORH - 1) return 0; if (a > DOORW - 1 || y < -DOORH + 1) return dark ? 'witch1' : 'night0';
        if (!open) return dark ? 'night0' : a < 1 ? 'teal1' : 'night0'; return dark ? 'witch3' : x < -2 ? 'night0' : 'steel5';
      };
    }
    A.sun = yield* sheet(-30, -30, 30, 30, function (x, y) { var d = M.hypot(x, y); return d < 21 ? 'night0' : d < 24 ? 'witch2' : d < 28 ? 'witch0' : 0; });      // once the world has turned

    // --- a tide that leaves: a long back, a lip that curls over
    A.wave = [];
    for (i = 0; i < 3; i++) A.wave.push(yield* sheet(0, 0, [33, 55, 84][i], [17, 29, 44][i], breaker([17, 29, 44][i], [33, 55, 84][i])));
    function breaker(h, w) {
      var n = w * 0.66, r = h * 0.3;
      return function (x, y) {
        var u = h - y, a, d = M.hypot(x - n, u - h + r), e = M.atan2(u - h + r, x - n);
        if (x >= n - 0.5 && d < r && d > r * (0.12 + 0.6 * (1.57 - e) / 2.2) && e > -0.75) return d > r - 2 ? 'steel5' : 'teal3';
        if (x < n) { a = h * M.pow(x / n, 1.9); return u > a ? 0 : u > h * 0.86 ? 'steel5' : a - u < 2 ? 'teal4' : a - u < 2 + h * 0.18 ? 'teal3' : a - u < h * 0.5 ? 'teal2' : 'teal1'; }
        a = r * 1.6 * M.pow(1 - (x - n) / (w - n), 2.4); return u > a ? 0 : a - u < 1.5 ? 'steel4' : 'teal2';
      };
    }
    A.ring = [];
    for (i = 0; i < 6; i++) { c = 4 + i * 4; j = M.ceil(c / 4); A.ring.push(yield* sheet(-c - 1, -j - 1, c + 1, j + 1, ringAt(c, j, i))); }
    function ringAt(r, h, k) { return function (x, y) { var a = x * x / (r * r) + y * y / (h * h), X = r - 1.6, Y = h - 1; return a <= 1 && (Y <= 0 || x * x / (X * X) + y * y / (Y * Y) > 1) ? (k < 3 ? 'teal4' : 'teal3') : 0; }; }
    // --- where the water holds still: a black disc that nothing standing on it can leave
    A.still = yield* sheet(-20, -4, 20, 6, function (x, y) { var a = x * x / 361 + y * y / 25; return a > 1 ? 0 : x * x / 289 + y * y / 14 > 1 ? 'steel5' : 'night0'; });
    A.w0 = canvas(W, LDN); A.w1 = canvas(W, LDN); A.g0 = A.w0.getContext('2d'); A.g1 = A.w1.getContext('2d');
  }
  var LB = builder(leakJob);

  // Rows the water stands above the floor line: ankle, knee, waist.
  function level(w) { return !(w > 0) ? 0 : w < 1 ? w * 5 : w < 2 ? 5 + (w - 1) * 7 : 12 + (min(3, w) - 2) * 7; }
  // Which of the two told the truth last, as the line under the health bars also says: 'b' the body, 'm' the mirror, or nothing (after a clash both may lie).
  function told(o) { var v = o.seen && o.seen(); return v && !v.tide ? v.last : null; }

  // The room upside down, in strips that sway: into A.w1, once a frame.
  function mirror(A, t, cx, tn, o, still) {
    var g = A.g0, y, s, a, q = still ? 0 : 1, m = tn > 0.5;
    g.setTransform(1, 0, 0, -1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    put(g, A.far, -cx * FBACK, 0); if (m) put(g, A.sun, 90 - cx * FBACK, 0);
    put(g, A.near, -cx * FNEAR, 0);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = ink('night0'); g.globalAlpha = 0.25; g.fillRect(0, 0, W, LDN); g.globalAlpha = 0.35; g.fillRect(0, 44, W, LDN - 44); g.globalAlpha = 1;
    g.setTransform(1, 0, 0, -1, 0, 0); if (told(o) === 'm') { put(g, A.lit2, 90 - cx * FBACK, 0); put(g, A.lit, -cx * FNEAR, 0); } if (!m) put(g, A.glass, 90 - cx * FBACK, 0); put(g, A.door[m ? 2 : 1], 90 - cx * FBACK, 0); g.setTransform(1, 0, 0, 1, 0, 0);
    g = A.g1; g.imageSmoothingEnabled = false;
    for (y = 0; y < LDN; y += 3) {
      a = q * (y < 12 ? 1 : y < 36 ? 1.6 : 2.4); s = M.round(a * sin(y * 0.9 - t * 2.2));
      g.drawImage(A.w0, 0, y, W, 3, s, y, W, 3); if (s > 0) g.drawImage(A.w0, 0, y, 2, 3, 0, y, s, 3); else if (s < 0) g.drawImage(A.w0, W - 2, y, 2, 3, W + s, y, -s, 3);
    }
  }
  // broad strokes on the water: x, y, length, speed
  var STROKE = [[10, 7, 22, 3], [120, 12, 16, -4], [64, 20, 26, 4], [196, 26, 34, -3], [20, 33, 30, 5], [150, 41, 40, -4], [84, 52, 46, 4], [210, 64, 50, -5], [30, 78, 60, 4]];
  // drips: [screen x at cam 0, row of water it lands on, period, phase, parallax]
  var DRIPS = [[33, 11, 3.1, 0.2, 0.7], [150, 20, 4.3, 1.9, 0.8], [66, 40, 6.1, 0.9, 1]];

  function leakBg(g, t, cam, o) {
    var A = LB.all(), cx = cam ? cam.x || 0 : 0, fy = o.floorY - (cam ? cam.y || 0 : 0), tn = cl(o.turn), m = tn > 0.5, still = cl(o.end) > 0.3 || !!o.hush, sb = -cx * FBACK, sn = -cx * FNEAR, i, k, x;
    g.imageSmoothingEnabled = false; mirror(A, t, cx, tn, o, still);
    put(g, A.far, sb, fy); if (m) put(g, A.sun, 90 + sb, fy); put(g, A.door[m ? 3 : 0], 90 + sb, fy); if (told(o) === 'b') put(g, A.lit2, 90 + sb, fy);
    put(g, A.near, sn, fy); if (told(o) === 'b') put(g, A.lit, sn, fy);
    // how high it can come: three marks on either pier, lit as far as the tide has reached them
    for (i = 0; i < 6; i++) { k = i >> 1; g.fillStyle = ink(o.water > k + 0.5 ? 'steel5' : 'teal2'); dot(g, (i & 1 ? 168 : 4) + sn, fy - [5, 12, 19][k] - 1, 8, 2); }
    // the leak: it runs down the wall by the right pier, wider when the tide is up
    x = 152 + sn; k = o.water > 1.5 ? 3 : 2; g.fillStyle = ink('teal2'); dot(g, x, fy - 112, k, 112); g.fillStyle = ink('teal3'); for (i = 0; i < 4; i++) dot(g, x, fy - 112 + mod(t * 60 + i * 28, 104), k, 8);
    g.drawImage(A.w1, 0, fy); g.fillStyle = ink('teal3'); g.fillRect(0, fy, W, 1);
    if (fy + LDN < o.bottom) { g.fillStyle = ink('night0'); g.fillRect(0, fy + LDN, W, o.bottom - fy - LDN); }
    if (o.hand > 0) { k = M.round(40 * cl(o.hand)); g.drawImage(A.still.cv, 0, 0, 40, 10, half(o.handX - cx - k / 2), fy - 4 - half(level(o.water)), k, 10); }
  }

  var LO = { flip: false, mask: undefined, alpha: 1 };
  // o.sunk: up to two fighters whose lower world is open water (they are going under, or have lost their reflection).
  // o.lone: a reflection with nobody above it. o.waves: { at, x, d, n }. o.who: both fighters. o.hand 0..1 at o.handX: the water holds still there.
  function leakFg(g, t, cam, o) {
    var A = LB.all(), cx = cam ? cam.x || 0 : 0, fy = o.floorY - (cam ? cam.y || 0 : 0), tn = cl(o.turn), m = tn > 0.5, still = cl(o.end) > 0.3 || !!o.hush, i, k, d, q, x, y, r, a, lv = half(level(o.water)), up = m && o.flipped === false;
    g.imageSmoothingEnabled = false;
    if (o.sunk) for (i = 0; i < 2; i++) if ((a = o.sunk[i])) { x = half(a.x - cx) - 34; q = max(0, x); r = min(W, x + 68); if (r > q) g.drawImage(A.w1, q, 1, r - q, LDN - 1, q, fy + 1, r - q, LDN - 1); }
    if ((a = o.lone) && (d = R.Art.anim(a.who, a.clip))) {
      g.save(); g.beginPath(); g.rect(0, fy + 1, W, LDN); g.clip(); g.translate(0, fy + 1); g.scale(1, m ? -1 : -0.62);
      q = max(0, (t - a.at) * 1000); if (d.loop) q %= d.total;
      LO.flip = a.flip; LO.mask = a.mask || undefined; LO.alpha = a.a;
      R.Art.fighter(g, a.who, a.clip, R.Art.frameAt(d, q), a.x - cx + (still ? 0 : sin(t * 3) * 0.7), 0, LO); g.restore();
    }
    // the skin of the water over everybody's reflection
    if (!still) for (i = 0; i < 9; i++) { d = STROKE[i]; x = mod(d[0] + t * d[3] - cx, 260) - 60; g.fillStyle = ink(i < 5 ? 'teal2' : 'teal1'); dot(g, x, fy + d[1], d[2], 1); }
    // the wave a spent tide leaves in
    if (o.waves) for (i = 0; i < 2; i++) if ((a = o.waves[i]) && (q = (t - a.at) / 0.75) >= 0 && q < 1) {
      k = A.wave[a.n - 1]; r = q < 0.18 ? 0.45 + q / 0.18 * 0.55 : 1 - (q - 0.18) / 0.82 * (q - 0.18) / 0.82; x = a.x - cx + a.d * (150 * q * (1.5 - 0.5 * q)); y = half(k.h * r);
      if (y > 0) { g.save(); g.translate(half(x), fy + 1); if (a.d < 0) g.scale(-1, 1); g.drawImage(k.cv, 0, 0, k.w, y, -half(k.w * 0.66), -y, k.w, y); g.restore(); }
      for (k = 0; k < 6 + a.n * 3; k++) {                                                     // spray, thrown off the lip
        r = q * 0.75 - (k % 5) * 0.03; if (r <= 0) continue; y = -(40 + a.n * 34 + (h32(k, 1, 173) % 70)) * r + 300 * r * r - A.wave[a.n - 1].h * 0.6; if (y > 0) continue;
        g.fillStyle = ink(k % 3 ? 'teal4' : 'steel5'); dot(g, a.x - cx + a.d * (((h32(k, 2, 173) % 190) - 40) * r + (k % 7) * 3), fy + y, 2, 2);
      }
    }
    if (lv > 0) {                                                                              // the tide stands in front of whoever stands in it
      g.globalAlpha = 0.72; g.fillStyle = ink('teal2'); g.fillRect(0, fy - lv, W, lv + 1); g.globalAlpha = 1; g.fillStyle = ink('steel4'); q = still ? 0 : M.floor(t * 6);
      for (i = -1; i < 8; i++) { x = i * 28 - mod(cx - q, 28); dot(g, x, fy - lv, 16, 1); dot(g, x + 16, fy - lv - 1, 12, 1); }
    }
    // where a body breaks the surface, and what it drags behind it
    if (o.who) for (i = 0; i < 2; i++) {
      a = o.who[i]; if (a.hidden || a.y < -lv - 1 || a.y > 44) continue;
      x = a.x - cx; r = min(150, abs(a.vx)); d = a.vx < 0 ? 1 : -1; y = fy - lv; q = still ? 0 : M.floor(t * 3 + i) & 1;
      g.fillStyle = ink('teal4'); dot(g, x - 14 - q, y, 7, 1); dot(g, x + 8 + q, y, 7, 1); g.fillStyle = ink('teal3'); dot(g, x - 10, y + 3, 20, 1);
      if (r > 30) for (k = 0; k < 3; k++) dot(g, d > 0 ? x + 12 + k * 11 : x - 12 - k * 11 - 7, y + (k & 1), 7, 1);
      if (r > 90) { g.fillStyle = ink('steel4'); dot(g, x - d * 13, y - 4, 1, 4); dot(g, x - d * 16, y - 7, 1, 3); }
    }
    if (o.hand > 0.9) { g.drawImage(A.still.cv, 0, 5, 40, 5, half(o.handX - cx - 20), fy + 1 - lv, 40, 5); }
    if (still && !o.hush) return;
    x = 153 - cx * FNEAR; if (!o.hush) put(g, A.ring[M.floor(mod(t * 5, 3))], x, fy - lv + 1);      // where the leak lands
    // Drops run from the vault to the water; the scene's flip makes them rise on screen once the world has turned.
    // If a scene does not flip the arena it passes o.flipped = false and they rise here instead.
    for (i = 0; i < DRIPS.length; i++) {
      d = DRIPS[i]; q = mod((o.hush || t) + d[3], d[2]); x = d[0] - cx * d[4]; y = fy + d[1];
      if (q < 0.55) { r = q / 0.55; if (up) r = 1 - r; g.fillStyle = ink('teal4'); dot(g, x, r * r * y, 1, 5); } else if (q < 1.75) put(g, A.ring[M.min(5, M.floor((q - 0.55) * 5))], x, y);
    }
  }

  // ============================================================================================
  R.Art = R.Art || {};
  R.Art.ROOMS = R.Art.ROOMS || {};
  R.Art.ROOMS.leak = { bg: leakBg, fg: leakFg, level: level, prime: LB.all, warm: LB.warm };
  R.Art.ROOMS.vespers = { bg: vespersBg, fg: vespersFg, prime: VB.all, warm: VB.warm };

  // ---------------------------------------------------------------- how they are lit: the place is shown as it is painted, the lamps are for the bodies
  var LIT = R.Art.LIGHT6;
  if (!LIT) return;
  var BODY = ['cloth1', 'cloth2', 'cloth3', 'cloth4', 'bone1', 'bone2', 'bone3', 'bone4', 'steel1', 'steel2', 'steel3', 'steel4', 'steel5', 'wood1', 'wood2', 'wood3', 'wood4', 'violet3', 'ember3', 'night0', 'night1', 'teal3'];
  var PALV = BODY.concat(['night2', 'night3', 'night4', 'night5', 'bronze0', 'bronze1', 'bronze2', 'bronze3', 'bronze4', 'ember4']).map(ix);
  var PALL = BODY.concat(['night2', 'teal0', 'teal1', 'teal2', 'teal4', 'witch0', 'witch1', 'witch2', 'witch3', 'patina1']).map(ix);
  var MOONC = [0.55, 0.76, 1], WARMC = [1, 0.62, 0.28], VAULT = [0.5, 0.92, 0.9], WITCH = [0.62, 0.95, 0.4];
  LIT.vespers = function (q, t, cx, fy, o) {
    var f = o.flash > 0.45 ? 0.3 : 0, tn = cl(o.turn), n = o.count | 0, i, L = R.Lens7;
    q.amb[0] = q.amb[1] = q.amb[2] = 1 + f; q.con = 1; q.gain[0] = q.gain[1] = q.gain[2] = 1.12; q.pal = PALV;
    q.body[0] = 0.84 + f; q.body[1] = 0.86 + f; q.body[2] = 0.98 + f; q.sky[0] = 0.12; q.sky[1] = 0.18; q.sky[2] = 0.3;
    L.light(90 - cx * FSKY, fy + MOONY, 110, 0.45 + tn * 0.35, MOONC, true, 0);
    for (i = 0; i < 2; i++) if (n > i) L.light((i ? 153 : 27) - cx * FFRAME, fy - 49, 60, 0.7, WARMC, true, 0);
  };
  LIT.leak = function (q, t, cx, fy, o) {
    var tn = cl(o.turn), f = o.flash > 0.45 ? 0.3 : 0;
    q.amb[0] = q.amb[1] = q.amb[2] = 1 + f; q.con = 1; q.gain[0] = q.gain[1] = q.gain[2] = 1.12; q.pal = PALL;
    q.body[0] = 0.84 + f; q.body[1] = 0.92 + f; q.body[2] = 0.96 + f; q.sky[0] = 0.08; q.sky[1] = 0.18; q.sky[2] = 0.2;
    R.Lens7.light(90 - cx * FBACK, fy - 5, 110, 0.6, tn > 0.5 ? WITCH : VAULT, true, 0);
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
