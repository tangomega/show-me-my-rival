// SHOW ME MY RIVAL - the scene painter of room stage: every picture of it, painted once, one pixel to a game unit.
// src/art/room_stage.js hangs them up and moves them. See LOOK6.md and ART7.md ("The classic pixel").
//
// It is scenery, and it says so: boards sawn to a shape, painted flat in two or three tones, with raw wood along the cut.
// A picture is a function (x, y) -> palette index, 0 = nothing. No noise, no grain, no blends: only shapes.
// Painting is a generator: R.Art.stage6.work(ms) does a piece of it.
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, abs = M.abs, sqrt = M.sqrt, floor = M.floor, max = M.max, min = M.min, PI = M.PI, hyp = M.hypot;
  var Q = R.Pal.R7, N = Q.night, C = Q.cloth, B = Q.bone, T = Q.steel, W = Q.wood, V = Q.violet, G = Q.gold;
  // the whole room in 32 colours: the bodies' own, and nothing the bodies do not have but two golds and two violets
  var PAL = N.slice(0, 5).concat(C.slice(0, 5), B.slice(0, 5), T, W, [Q.stone[3], V[2], V[3], G[2], G[4]]);

  function canvas(w, h) { var c; if (typeof document === 'undefined') return null; c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // cut: [dx, dy, colour] ...: raw wood wherever the board ends on that side
  function* paint(x0, y0, x1, y1, f, cut) {
    var w = x1 - x0, h = y1 - y0, b = new Uint8Array(w * h), o, X, Y, i, j, k, n = 0, cv = canvas(w, h), g, id, d, c;
    for (Y = 0, k = 0; Y < h; Y++) { for (X = 0; X < w; X++) b[k++] = f(x0 + X + 0.5, y0 + Y + 0.5) || 0; if ((n += w) > 4000) { n = 0; yield; } }
    if (cut) {
      o = b.slice();
      for (i = 0; i < cut.length; i++) { c = cut[i]; for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) { k = Y * w + X; if (!o[k]) continue; j = X + c[0]; n = Y + c[1]; if (j < 0 || n < 0 || j >= w || n >= h) continue; if (!o[n * w + j]) b[k] = c[2]; } yield; }
    }
    if (!cv) return null;
    g = cv.getContext('2d'); id = g.createImageData(w, h); d = id.data;
    for (k = 0; k < b.length; k++) if (b[k]) { c = R.Pal.rgb[b[k]]; d[k * 4] = c[0]; d[k * 4 + 1] = c[1]; d[k * 4 + 2] = c[2]; d[k * 4 + 3] = 255; }
    g.putImageData(id, 0, 0); return { cv: cv, x: x0, y: y0, w: w, h: h };
  }
  function seg(x, y, x0, y0, x1, y1) { var dx = x1 - x0, dy = y1 - y0, t = max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1))); return hyp(x - x0 - dx * t, y - y0 - dy * t); }
  function el(x, y, cx, cy, rx, ry) { x = (x - cx) / rx; y = (y - cy) / ry; return x * x + y * y < 1; }
  // blobs: [x, y, r, r2] ...
  function inside(l, x, y, dx, dy, k) { for (var i = 0; i < l.length; i += 4) if (el(x, y, l[i] + dx, l[i + 1] + dy, l[i + 2] * k, l[i + 3] * k)) return true; return false; }

  // ---- act one: a lake at night, sawn out of boards ----------------------------------------------------------------
  var MOONX = 96, MOONY = -66, SEA = -43;
  function sky(x, y) {                                         // one cloth, three flat blues, cut round the moon
    var r = hyp(x - MOONX, (y - MOONY) * 1.05); if (y > -19) return y > -17 ? W[2] : W[4];
    return r < 30 ? N[3] : r < 48 ? N[2] : N[1];
  }
  var PEAK = [-30, -30, 8, -62, 26, -46, 42, -56, 70, -36, 100, -32, 128, -50, 144, -42, 168, -66, 196, -40, 230, -30];
  function hills(x, y) {
    var i, t = 0; for (i = 0; i < PEAK.length - 2; i += 2) if (x >= PEAK[i] && x < PEAK[i + 2]) t = PEAK[i + 1] + (PEAK[i + 3] - PEAK[i + 1]) * (x - PEAK[i]) / (PEAK[i + 2] - PEAK[i]);
    t = M.round(t / 2) * 2; if (y > -20) return 0;
    if (abs(x - 40) < 5 && y > -64 && y < -50 || abs(x - 40) < (y + 72) * 0.8 && y <= -64) return abs(x - 41) < 1.1 && y > -61 && y < -57 ? G[4] : B[0];       // somebody is at home, on the hill
    return y > t ? B[0] : 0;
  }
  function moon(x, y) {                                        // painted on wood, and not asleep any more than a plate is
    var r = hyp(x, y); if (r > 17) return 0;
    if (r > 15.9) return W[4]; if (hyp(x + 4, y + 4) > 17) return B[1];
    return el(x, y, -6, 4, 4, 3) || el(x, y, 4, -7, 5, 3) || el(x, y, 5, 5, 3, 3) ? B[2] : B[3];
  }
  function wave(k) {                                           // a row of waves: every crest is a point, as children draw them
    var P = 26, col = [N[2], N[1], T[0]][k], A = [6, 7, 8][k];
    return function (x, y) { var u = ((x % P) + P) % P / P, t = A * 4 * u * (1 - u); if (y < t) return 0; return y < t + 1.2 ? [N[4], N[3], W[3]][k] : col; };
  }
  function leaves(x, y) { var u = ((x + 400) % 34) / 34 - 0.5, i = floor((x + 400) / 34) % 3; return y < -2 - [2, 7, 0][i] - 40 * u * u ? T[0] : 0; }        // a cloth cut into leaves, over everything
  function* wood1(S) {
    var i;
    S.cloth = yield* paint(-26, -184, 206, -13, sky);
    S.hills = yield* paint(-30, -78, 230, -18, hills, [[0, -1, W[2]]]);
    S.moon = yield* paint(-18, -18, 18, 18, moon);
    S.wave = []; for (i = 0; i < 3; i++) S.wave.push(yield* paint(0, 0, 286, 30, wave(i)));
    S.leaves = yield* paint(-44, -86, 232, 0, leaves, [[0, 1, W[3]]]);
  }

  // ---- red cloth ---------------------------------------------------------------------------------------------------
  // folds as broad as a hand: how far across the cloth each begins, and its tone
  function fold(u) { var P = 34, a = ((u % P) + P) % P; return a < 4 ? 2 : a < 9 ? 3 : a < 15 ? 2 : a < 18 ? 1 : a < 22 ? 2 : a < 29 ? 3 : a < 31 ? 2 : 1; }
  function* cloths(S) {
    S.leg = yield* paint(-58, -184, 24, -8, function (x, y) {  // the house curtain, tied back: one side of it
      var d = y + 64, e = 9 + (d < 0 ? M.pow(-d / 100, 1.5) * 24 : 5 * min(1, d / 14)), k = abs(d - (x + 20) * 0.12); if (x > e) return 0;
      if (k < 3) return k < 1 ? G[4] : G[2];
      return e - x < 2 ? G[2] : C[max(0, fold((x - e) * 24 / (e + 6) - 3) - (y < -110 ? 1 : 0))];
    });
    S.drop = yield* paint(0, -184, 100, 4, function (x, y) {   // the same cloth let down: one half of it. Its hem is iron
      if (y > 0) return y > 3 ? T[0] : y < 1 ? T[4] : T[2];
      if (y > -9) return y < -8 || y > -1 ? G[2] : fold(x) > 1 ? G[4] : G[2];
      return C[fold(x)];
    });
    S.sheet = yield* paint(-75, -118, 75, 0, function (x, y) { // a cloth with a light behind it
      if (y < -115) return y < -117 ? W[5] : W[3]; if (abs(x) > 73) return W[3];
      return el(x, y, 0, -46, 52, 54) ? B[4] : el(x, y, 0, -46, 80, 82) ? B[3] : B[2];
    });
  }

  // ---- lamps, one for each move ------------------------------------------------------------------------------------
  function sign(k, x, y) {                                     // what is cut into the glass: a sword, a shield, a crescent. x, y from its middle
    var a = abs(x), u, w;
    if (k === 0) { u = (x - y) * 0.7071; w = abs(x + y) * 0.7071; return (u > -2.4 && u < 7.2 && w < 1.1) || (abs(u + 2.6) < 0.9 && w < 3.8) || (u <= -2.6 && u > -6.6 && w < 1.1); }
    if (k === 1) { w = y < 1 ? 6 : 7 - y; return y > -6 && y < 7 && a < w && !(x > 0 && x < w - 2 && y > -4 && y < 4); }
    return hyp(x + 0.6, y) < 6.1 && hyp(x - 2.6, y + 1.6) > 5;
  }
  function* lamps(S) {
    var i; S.lamp = [];
    for (i = 0; i < 6; i++) S.lamp.push(yield* paint(-16, -17, 16, 14, (function (on, k) {
      var glass = [C[4], T[4], V[3]][k], deep = [C[3], T[3], V[2]][k];
      return function (x, y) {
        var r = hyp(x, y), X = abs(x);
        if (r < 9) return sign(k, x, y) ? (on ? N[0] : T[2]) : on ? (x + y > 8 ? deep : glass) : N[0];
        if (r < 11.2) return on ? G[4] : r > 10.2 ? T[2] : T[1];
        if (X > 12 && X < 14 && y > -15 && y < 2 || y > -16 && y < -14 && X < 14 || X > 10 && X < 14 && y > 0 && y < 2) return on ? T[2] : T[1];
        return 0;
      };
    })(i & 1, i >> 1)));
  }

  // ---- floor, footlights -------------------------------------------------------------------------------------------
  var DEEP = 70, PLANK = [2, 2, 1, 2, 2, 2, 1, 2, 1, 2, 2];
  function* floors(S) {
    S.floor = yield* paint(-100, -13, 280, 36, function (x, y) {      // a dozen broad planks that run away from us
      var s = 1 + y / DEEP, u = (x - 90) / s + 209, i = floor(u / 22), a = (u - i * 22) * s;
      if (y < -12) return W[4]; if (y < -11) return W[0]; if (a < 1) return W[0];
      return W[PLANK[(i + 22) % 11]];
    });
    S.lip = yield* paint(0, 13, 52, 24, function (x, y) { return y < 15 ? W[4] : y < 16 ? W[0] : y > 17 && y < 22 && abs(x % 26 - 13) < 10 ? C[1] : C[0]; });
    S.tin = yield* paint(-8, -6, 8, 5, function (x, y) { if (y > 3) return y < 5 && abs(x) < 8 ? W[1] : 0; if (!el(x, y, 0, 3, 7.4, 8)) return 0; return el(x, y, 0, 5, 6.6, 8) ? W[1] : G[4]; });
    S.shell = yield* paint(-8, -7, 8, 4, function (x, y) { if (y > 2) return abs(x) < 7 ? N[0] : 0; if (!el(x, y, 0, 2, 7, 7.6)) return 0; return el(x, y, 0, 3.4, 6, 7.4) ? N[0] : G[2]; });
    S.prompt = yield* paint(-24, -12, 24, 24, function (x, y) { if (y > 4 ? abs(x) > 22 : !el(x, y, 0, 4, 22, 15)) return 0; return y <= 4 && !el(x, y, 0, 6, 21, 15) ? W[3] : W[0]; });
    S.lorgn = yield* paint(-9, -6, 9, 30, function (x, y) { var a = abs(x), d = hyp(a - 4.3, y); if (d < 2.9) return N[0]; if (d < 4.6 || a < 1 && abs(y) < 1) return G[2]; return abs(x - 7.6) < 1 && y > 2 ? G[2] : 0; });
  }

  // ---- act two: the house, from the boards -------------------------------------------------------------------------
  var TIER = [-57, -85, -113], BOW = [0.0008, 0.0013, 0.0019], BOXES = [];
  function rail(k, x) { return M.round(TIER[k] - (x - 90) * (x - 90) * BOW[k]); }
  function person(x, y, s, k, up) {                            // somebody in evening dress, from the front, in the dark; s = half a head
    var a = abs(x), head = el(x, y, 0, 0, s * 0.85, s * 1.1), d = y - s * 1.2;
    if (up) { if (a < s * 1.1 && abs(y) < max(1, s * 0.4)) return G[2]; if (seg(a, y, s * 1.2, s * 0.4, s * 1.9, s * 2.4) < s * 0.36) return k === 2 ? N[2] : B[0]; }
    if (k === 0 && (a < s * 0.8 && y > -s * 2.3 && y < -s * 0.5 || a < s * 1.4 && abs(y + s * 0.6) < 0.8)) return N[0];
    if (k === 2 && el(x, y, 0, -s * 0.9, s * 1.05, s * 1.1)) return W[1];
    if (head) return y < -s * 0.4 ? N[0] : B[1];
    if (d > 0 && a < min(s * 2.2, s * 0.8 + d * 1.1)) return k === 0 && a < s * 0.6 - d * 0.2 ? B[2] : k === 2 ? N[2] : B[0];
    return 0;
  }
  function* house(S) {
    var i, k, s, u;
    for (k = 0; k < 2; k++) for (i = -2; i <= 2; i++) if (i || k) BOXES.push([90 + i * 36, rail(k, 90 + i * 36) - 7, (i + k + 5) % 3, [0.1, 0.7, 0.4, 0.9, 0.25][(i + 2 + k * 2) % 5]]);
    S.house = yield* paint(-12, -184, 194, -30, function (x, y) {
      var k, d, b = abs((x + 360 - 90 + 18) % 36 - 18), q;
      d = abs(x - 90);                                         // the middle box is the one with the light in it
      if (d < 12 && y > -80 && y < -57) { q = hyp(d, y + 67.5); return d > 10 || y < -78 || y > -59 ? G[2] : q < 5 ? B[4] : q < 7 ? T[2] : N[0]; }
      for (k = 0; k < 3; k++) {
        d = y - rail(k, x); if (d >= -20 && d < 0) return b > 15 ? N[2] : el(x, d, x - b, 0, 14, 19) ? N[0] : N[1];
        if (d >= 0 && d < 9) return d < 1 ? G[2] : d > 7 ? N[1] : N[2];
      }
      return y < -134 ? N[0] : N[1];
    });
    S.guest = [];
    for (i = 0; i < 18; i++) { s = [3, 4, 6][floor(i / 6)]; k = (i % 6) >> 1; u = i & 1; S.guest.push(yield* paint(-s * 3, -s * 3, s * 3, s * 4, function (x, y) { return person(x, y, s, k, u); })); }
    S.riser = [];                                              // on their feet, from behind, clapping over their heads
    for (i = 0; i < 4; i++) { k = i >> 1; u = i & 1; S.riser.push(yield* paint(-20, -12, 20, 74, function (x, y) {
      var a = abs(x), e = u ? 2.4 : 7, d = y - 22;
      if (el(a, y, e, -3, 2.6, 5.4)) return B[2];
      if (seg(a, y, e, 1, 15, 13) < 2.4 || seg(a, y, 15, 13, 12, 30) < 3) return k ? V[2] : B[0];
      if (!k && (a < 6 && y > -1 && y < 12 || a < 10 && abs(y - 12) < 1)) return N[0];
      if (el(x, y, 0, 16, 6, 7.4)) return k ? W[2] : N[0]; if (k && el(x, y, 0, 7, 5, 5)) return W[2];
      return d > 0 && a < min(16, 5 + d * 0.9) ? k ? V[2] : B[0] : 0;
    }, [[0, -1, T[1]]])); }
  }
  function* backs(S) {                                         // the same boards, from the side nobody was meant to see
    var k;
    for (k = 0; k < 2; k++) S['back' + k] = yield* paint(-34, -184, 40, -10, function (x, y) {
      var e = k ? 27 : 29, a = e - x, j = ((y + 400) % 44); if (a < 0) return seg(x, y, e, -40, e + 9, -10) < 1.4 ? W[3] : 0; if (a > 34) return a < 37 ? 0 : W[1];
      if (a < 1) return W[5]; if (a < 4 || a > 31) return W[3]; if (j < 4) return j < 1 ? W[4] : W[3];
      return abs((a - 4) * 1.4 - (j - 4)) < 2.4 ? W[2] : W[1];
    });
    S.pins = yield* paint(0, -14, 60, 16, function (x, y) { var a = x % 30 - 15; return abs(y) < 3 ? y < -2 ? W[2] : W[0] : abs(a) < 2 && y > -8 && y < 8 ? W[0] : el(a, y, 0, 9, 8, 7) && !el(a, y, 0, 9, 4, 4) ? W[0] : 0; });
  }

  // ---- what comes down out of the flies ----------------------------------------------------------------------------
  function* props(S) {
    var i; S.flat = [];
    for (i = 0; i < 4; i++) S.flat.push(yield* paint(-34, -68, 34, 2, (i >> 1 ? function (back, x, y) {      // a door; its foot at 2
      var X = abs(x), q = y < -44 ? 25 * sqrt(max(0, 1 - M.pow((y + 44) / 24, 2))) : 25; if (X > q) return 0; if (X > q - 1) return W[5];
      if (back) return X < 2 || abs(y + 28) < 2 || X > q - 4 ? W[4] : W[2];
      if (X > q - 5) return B[1]; if (X < 1) return W[0]; if (abs(y + 14) < 2 || abs(y + 44) < 2) return T[1]; if (hyp(X - 5, y + 28) < 2) return G[4];
      return X % 7 < 1 ? C[1] : C[2];
    } : function (back, x, y) {                                // a moon as high as he is, with one plank for a foot
      var Y = y + 34, r = hyp(x, Y); if (r > 33) return y > -3 && abs(x) < 16 ? W[3] : 0; if (r > 31.6) return W[5];
      if (back) return abs(x) < 2 || abs(Y) < 2 ? W[4] : W[2];
      return hyp(x + 6, Y + 6) > 33 ? B[2] : B[3];
    }).bind(null, i & 1)));
    S.bag = yield* paint(-10, -26, 10, 1, function (x, y) { var q = y < -21 ? 2 : y < -16 ? 2 + (y + 21) : y > -3 ? 6 : 8; if (abs(x) > q) return 0; if (y > -21 && y < -18) return W[0]; return x < -3 ? W[5] : x > 4 ? W[2] : W[4]; });
    S.face = yield* paint(-17, -23, 17, 23, function (x, y) {  // the face the Rival wears, without the Rival
      var v = -y / 21.5, X = abs(x), w = 15.4 * sqrt(max(0, 1 - v * v)) * (v < 0 ? 1 + v * 0.22 : 1), e; if (abs(v) > 1 || X > w) return 0;
      e = y + 1.6; if (el(X, e, 7, 0, 4.6, 2.2)) return N[0]; if (abs(y - 14) < 1 && X < 5) return N[0]; if (x > 1 && x < 3 && y > -3 && y < 8) return B[2];
      return x > w * 0.45 || y > 18 ? B[2] : B[4];
    });
    S.look = yield* paint(-5, -8, 6, 8, function (x, y) { if (!el(x, y, 0.5, 0, 5.4, 7.6)) return 0; x -= 0.5; if (y > -2 && y < 0 && abs(x) > 1 && abs(x) < 4) return N[0]; if (y > 4 && y < 5 && abs(x) < 2) return N[0]; return x > 2 ? B[2] : B[4]; });
    S.finger = yield* paint(-1, -10, 11, 10, function (x, y) { var j = floor((y + 10) / 5), Y = (y + 10) % 5; return x < [7, 9, 9, 6][j] && Y < 4 ? Y < 1 ? T[4] : T[2] : 0; });
  }

  // ---- the order of work --------------------------------------------------------------------------------------------
  var S = { rail: rail, BOXES: BOXES, DEEP: DEEP, MOONX: MOONX, MOONY: MOONY, SEA: SEA, PAL: PAL, ready: 0 }, job = null;      // ready: 1 = act one can be shown, 2 = everything
  function* all() { yield* lamps(S); yield* floors(S); yield* wood1(S); yield* cloths(S); S.ready = 1; yield* props(S); yield* house(S); yield* backs(S); S.ready = 2; }
  S.work = function (ms, want) {                               // paints for about ms, or until `want` is ready. -> true when all is done
    var end; if (S.ready === 2 || typeof document === 'undefined') return true;
    if (!job) job = all(); end = performance.now() + ms;
    while (S.ready < (want || 2)) { if (job.next().done) break; if (!want && performance.now() >= end) return false; }
    return S.ready === 2;
  };
  R.Art.stage6 = S;
})(globalThis.RIVAL = globalThis.RIVAL || {});
