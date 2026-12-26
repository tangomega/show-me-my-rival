// SHOW ME MY RIVAL 2.0 - the last three places of the Hunt in soot and bone: BARE HANDS, THE DARK, THE HUNT TURNS. They stand in for those of hunt_places.js and hunt_turn.js
// and keep everything these say about the fight: what is out, what is in, what each beating has left, where a blade was dragged.
//   hands  a pit. The sun has come down into it, torn and red, behind the ribs of a gate; swords with rags stand round it, and bone light lies where the two stand
//   dark   soot in which something stands. A contact tears a sheet of light open, and it is him, all round you, nearer each time
//   turn   the road again, black, before a white sun with a torn red rim; swords without end, some as high as towers; those who stood by the road lie in it
// What is large is painted once, on a sheet, and only shown. The sheets of a place are made when it first stands there, or before, while you choose (warm()).
(function (R) {
  'use strict';
  var PL = R.HuntPlace, S = R.Soot; if (!PL || !S || !PL.kit) return;
  var M = Math, PI = M.PI, K = PL.kit, U = PL.pen, HOW = PL.how, box = K.box, bar = K.bar, noise = K.noise, clamp = K.clamp, mix = K.mix, broke = K.broke, bears = K.bears, fl = S.fl, st = S.st, big = S.big1;
  var Q7 = R.Pal.R7, T = S.HUES[0], H = S.HUES[1], INK = U.INK, WHITE = U.WHITE, PAPER = U.PAPER, RED = U.RED, DARK = U.DARK, G1 = U.G1, G2 = U.G2, G3 = U.G3, KEEP = {};

  // ---------------------------------------------------------------- sheets. f(x, y) -> a number of the palette, or -1
  function abgr(c) { var q = R.Pal.rgb[c]; return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; }
  // full: there is no hole in it, which makes it quicker to show
  function paint(w, h, f, full) { var cv = document.createElement('canvas'), g, d, u, x, y, c; cv.width = w; cv.height = h; g = cv.getContext('2d', { alpha: !full }); d = g.createImageData(w, h); u = new Uint32Array(d.data.buffer); for (y = 0; y < h; y++) for (x = 0; x < w; x++) if ((c = f(x, y)) >= 0) u[y * w + x] = abgr(c); g.putImageData(d, 0, 0); return cv; }
  // patches that no ruler has made: three sizes of noise, bent along the strokes. 0..1, the middle is 0.5
  function patch(x, y, z, k) { var w = (st(x, y) - 0.5) * z * 0.35; x += (big(x, y, z * 0.7, k + 1) - 0.5) * z + w; y += (big(x + 50, y, z * 0.6, k + 2) - 0.5) * z - w; return big(x + y * 0.5, y - x * 0.5, z, k) * 0.62 + big(x - y, y + x, z * 0.5, k + 3) * 0.38; }
  function put(g, cv, x, y) { g.drawImage(cv, M.round(x), M.round(y)); }
  var LIST = { hands: ['sky', 'ribs', 'haze', 'floor'], dark: ['soot', 'tear0', 'tear1', 'tear2', 'rag0', 'rag1'], turn: ['noon', 'wedges', 'road', 'tower0', 'tower1', 'tower2'] }, MAKE = {};
  function get(id) { return KEEP[id] || (KEEP[id] = MAKE[id]()); }
  // one sheet of the place that comes next, once in a while, and only while you think
  var NEXT = { hands: 'dark', dark: 'turn' }, idle = 0;
  function warm(id, v) { var l = LIST[NEXT[id]], i; if (!l || v.S.busy || (idle += v.dt) < 0.7) return; idle = 0; for (i = 0; i < l.length; i++) if (!KEEP[l[i]]) { get(l[i]); return; } }

  // ---------------------------------------------------------------- a sword in the ground, painted once for each size and lean: a lit side, a dark side, notches, a rag on some
  // far: 0 in the light, 1 grey, 2 and 3 only sensed: black where there is light behind it
  var BLADES = {};
  function sword(g, x, y, l, a, seed, th, far, rag) {
    l = M.round(l / 2) * 2; a = M.round(clamp(a, -1.6, 1.6) * 12) / 12; seed = seed % 5; var k = l + '.' + a + '.' + seed + '.' + th + '.' + far + (rag ? 'r' : ''), q = BLADES[k], w, h, ox, oy, s, c, tone, sh, gx, gy;
    if (!q) {
      s = M.sin(a); c = M.cos(a); w = M.ceil(M.abs(s) * l + l * 0.5 + 14); h = M.ceil(M.max(6, c * l) + l * 0.2 + 9); ox = M.round(w / 2 - s * l / 2); oy = h - 4; sh = far === 3 ? 4 : far === 2 ? 3 : far; gx = ox + s * l * 0.7; gy = oy - c * l * 0.7;
      tone = function (X, Y) {
        var dx = X - ox, dy = oy - Y, u = dx * s + dy * c, v = dx * c - dy * s, f = fl(X + seed * 31, Y), d = st(X * 2 + seed * 17, Y * 2), r;
        if (rag && l > 20) { r = M.abs(X - gx + (Y - gy) * 0.16) + (f - 0.5) * 2; if (Y > gy - 1 && Y < gy + l * (0.2 + 0.16 * noise(seed + 3)) + (noise((X >> 1) + seed) - 0.5) * 9 && r < 1.6 + l * 0.055 + (Y - gy) * 0.06) return d > 0.86 ? 3 : d > 0.45 ? 2 : 1; }
        if (u < -1 || u > l) return -1; v = M.abs(v) * (v < 0 ? -1 : 1);
        if (u < l * 0.7) { r = th * 0.5 + 0.35 - (f > 0.9 ? 0.7 : 0); if (M.abs(v) > r) return -1; return v <= 0 ? (d < 0.12 ? 3 : 5) : d < 0.5 ? 2 : 3; }
        if (u < l * 0.7 + th * 0.6 + 1) return M.abs(v) < l * 0.1 + th * 0.8 ? (v < 0 ? 5 : 3) : -1;
        if (u > l - 2 - th * 0.5) return M.abs(v) < th * 0.5 + 1 ? 4 : -1; return M.abs(v) < th * 0.5 + 0.4 ? ((u | 0) % 4 ? 3 : 2) : -1;
      };
      var a0 = []; for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) a0.push(tone(i, j));
      q = BLADES[k] = { ox: ox, oy: oy, cv: paint(w, h, function (X, Y) { var t = a0[Y * w + X], i = Y * w + X; if (t >= 0) return T[M.max(0, t - sh)]; if (far) return -1; return X && a0[i - 1] >= 0 || X < w - 1 && a0[i + 1] >= 0 || Y && a0[i - w] >= 0 || Y < h - 1 && a0[i + w] >= 0 ? INK : -1; }) };
    }
    put(g, q.cv, x - q.ox, y - q.oy);
  }
  // what a sheet that reaches so far up over the floor leaves open
  function under(g, v, high) { if (v.fy > high) box(g, INK, 0, 0, 180, v.fy - high); }
  // dust and ash. It is the only thing that is never still
  function ash(g, v, n, c, c2, up) { var i, u, x, y; for (i = 0; i < n; i++) { u = ((noise(i + 11) + v.now * (0.02 + noise(i + 5) * 0.05)) % 1 + 1) % 1; if (up) u = 1 - u; x = ((noise(i + 31) * 230 + M.sin(v.now * 0.9 + i) * 8 - v.now * 7 - v.cx * (0.5 + noise(i + 3) * 0.8)) % 220 + 220) % 220 - 20; y = v.fy - 190 + u * 220; box(g, i % 3 ? c : c2, x, y, 1 + i % 3, 1 + (i % 5 === 0 ? 1 : 0)); } }

  // ================================================================ 3 BARE HANDS
  var SR = 98;
  MAKE.pit = function () {                                                    // the walls of the pit, and what light falls down them. The floor is at y 300, the middle at x 140
    return paint(280, 304, function (X, Y) {
      var x = X - 140, y = Y - 300, s = st(X, Y), f = fl(X, Y), r = M.sqrt(x * x + (y + 58) * (y + 58)), b = big(X, Y, 26), c = big(X + 90, Y * 0.4, 13), w;
      if (r < SR + 26 * b + 8 && s > 0.62) return f > 0.5 ? H[1] : H[0];
      w = x + y * 0.55; w = ((w % 74) + 74) % 74; if (y > -250 + b * 60 && w < 17 + b * 14 && c > 0.4) return s > 0.7 ? T[3] : s > 0.4 ? T[2] : s > 0.2 ? T[1] : T[0];      // slanted light, broken by the wall
      return s > 0.8 && c > 0.35 ? T[2] : s > 0.5 && c > 0.3 ? T[1] : T[0];
    }, true);
  };
  MAKE.sky = function () { var cv = document.createElement('canvas'), g; cv.width = 280; cv.height = 304; g = cv.getContext('2d', { alpha: false }); g.drawImage(get('pit'), 0, 0); g.drawImage(get('sun'), 140 - SR - 10, 242 - SR - 10); return cv; };      // one sheet, as long as the sun is whole
  MAKE.sun = function () {
    var n = SR + 10; return paint(n * 2, n * 2, function (X, Y) {
      var x = X - n, y = Y - n, r = M.sqrt(x * x + y * y), a = M.atan2(y, x), s = st(X + 40, Y + 9), f = fl(X, Y), b = patch(X, Y, 34, 4), e = SR - 3 + (big(a * 60 + 400, 3, 7) - 0.5) * 9 + (f - 0.5) * 5, up = -y / SR;
      if (r > e) return r < e + 7 && s > 0.8 ? H[3] : -1; if (r > e - 5) return s > 0.4 ? H[3] : H[2];
      if (b > 0.74 - up * 0.3) return b > 0.84 - up * 0.3 ? (s > 0.8 ? H[2] : s > 0.3 ? H[1] : H[0]) : s > 0.6 ? H[3] : s > 0.2 ? H[2] : H[1];                   // soot has settled on it from above
      if (s < 0.07) return H[1]; if (s < 0.2) return H[2]; return s < 0.55 - up * 1.1 + (b - 0.5) * 0.5 ? H[3] : H[4];
    });
  };
  // three broken gates, one behind the other, or the ribs of something that was once whole. What is left of them bends over the fight
  var RIB = [[-56, 116, 6, 22], [62, 88, 7, 16], [-86, 176, 10, 50], [92, 208, 11, 62], [-128, 262, 15, 70], [130, 160, 15, 34], [-176, 210, 17, 40], [178, 262, 17, 60]];
  MAKE.ribs = function () {
    return paint(420, 290, function (X, Y) {
      var x = X - 210, h = 288 - Y, i, q, s = st(X * 2, Y), f = fl(X, Y), u, c, w, d, e; if (h < 0) return -1;
      for (i = 0; i < RIB.length; i++) {
        q = RIB[i]; e = q[1] + (noise((X >> 1) + i * 9) - 0.5) * 26; if (h > e) continue; u = h / q[1]; d = q[0] < 0 ? 1 : -1; c = q[0] + d * (q[3] * u * u * u - 7 * M.sin(u * PI)); w = q[2] * (1 - u * u * 0.75) + (f - 0.5) * 2 + (h < 9 ? 4 : 0) + ((h + i * 7) % 29 < 4 ? 2.2 : 0) + (big(h, i, 6) - 0.5) * 3;
        if (i & 1 && h > 40 && h < 58 && x * d > c * d + (big(Y, i, 5) - 0.5) * w) continue;                     // bitten through
        x = X - 210 - c; if (M.abs(x) > w) { continue; } x *= d; if (x > w - 1.7) return s > 0.3 ? T[4] : T[1]; if (x > w * 0.35) return s > 0.66 ? T[3] : s > 0.5 ? T[1] : INK; return s > 0.9 ? T[2] : s > 0.8 ? T[1] : INK;
      }
      x = X - 210; e = 9 * M.abs(M.sin(X * 0.05)) + big(X, 5, 11) * 15 - 5 + (M.abs(x) > 50 ? 5 : -5); return h < e ? (h > e - 1.8 && s > 0.4 ? T[3] : s > 0.86 ? T[2] : INK) : -1;      // what fell down
    });
  };
  MAKE.haze = function () { return paint(480, 34, function (X, Y) { var h = 33 - Y, s = st(X, Y * 2), f = fl(X, Y), e = 5 + big(X, 2, 23) * 26 + (f - 0.5) * 7; if (h > e || s < 0.36 + h * 0.012) return -1; return h > e - 3 ? T[3] : s > 0.8 ? T[5] : T[4]; }); };
  function flags(X, Y, x, y, wide, seed) { var s = st(M.round(X * 0.55) + seed, Y * 5 + seed), f = fl(X + seed, Y), e = wide * M.sqrt(M.max(0, 1 - M.pow((y - 9) / 30, 2))) + (big(Y, seed, 2.4) - 0.5) * 70; return M.abs(x) < e ? (s < 0.1 + (M.abs(x) > e - 24 ? 0.3 : 0) ? 0 : s < 0.3 ? 3 : s < 0.46 ? 4 : f < 0.05 ? 1 : 5) : M.abs(x) < e + 40 && s > 0.62 ? 3 : s > 0.93 ? 2 : s > 0.86 ? 1 : 0; }
  MAKE.floor = function () {                                                  // stones of the pit; the light lies on them where the two stand
    return paint(500, 230, function (X, Y) {
      var x = X - 250, y = Y - 12, k = 1 + M.max(0, y) / 70, t, s = st(X, Y), f = fl(X, Y); if (Y < 1) return s > 0.3 ? T[4] : INK;
      if (y > 2 && (M.abs(y - 9) < 0.6 || M.abs(y - 25) < 0.9 || M.abs(y - 50) < 1.2 || M.abs(y - 88) < 1.6) && f > 0.2) return INK; if (y > 2 && M.abs((((x / k + (y < 9 ? 0 : y < 25 ? 17 : y < 50 ? 5 : 26)) % 41) + 41) % 41) < 0.8 && f > 0.3) return INK;
      t = flags(X, Y, x, y, 104, 7); if (y > 54 && s > 0.85 && big(X, Y, 20) > 0.5) t = 2; return T[t];
    }, true);
  };
  function hands(g, v) {
    var i, a, x, y, z, sx = 90 - v.cx * 0.1, sy = v.fy - 58, r = SR, n = 26, out, lean, s; warm('hands', v); under(g, v, 298); a = broke(2); put(g, get(a > 0 ? 'pit' : 'sky'), sx - 140, v.fy - 300);
    function whole(X, Y) { put(g, get('sun'), X - SR - 10, Y - SR - 10); }
    if (a > 0) K.halves(g, sx, sy - 34, r, -0.2, 9 * a, 26 * a, function (X, Y) { whole(X, Y + 34); }); a = broke(1);      // the second time he lies there it has come apart, right across
    if (a > 0) { for (i = 0; i < 9; i++) { if (i / 9 > a) break; x = sx + 24 - i * 2.2 + (i & 1 ? 5 : -4); y = sy - r - 3 + i * 10; bar(g, INK, x, y, sx + 24 - (i + 1) * 2.2 + (i & 1 ? -4 : 5), y + 10, i < 5 ? 4 : 2); } bar(g, INK, sx + 12, sy - r + 50 * a, sx + 34, sy - r + 50 * a + 24, 2); bar(g, INK, sx + 16, sy - r + 30 * a, sx - 12, sy - r + 48 * a, 1); }
    for (i = 0; i < 9; i++) { x = ((noise(i) * 330 + v.now * (4 + i % 4 * 3) - v.cx * 0.15) % 330 + 330) % 330 - 90; y = sy - r + 12 + i * 17; box(g, INK, x, y, 26 + i % 4 * 17, 2); box(g, INK, x + 9, y + 2, 20 + i % 3 * 9, 1); box(g, i % 3 ? INK : H[2], x + 20, y - 1, 24, 1); }      // smoke goes across it
    if (bears(5)) { for (i = 0; i < 27; i++) { y = sy - r - 8 + i * 6; if (y > v.fy - 12) break; x = sx + 4 + (noise(i + 3) - 0.5) * 12; box(g, INK, x - 6 - i * 0.25, y, 12 + i * 0.5, 6); box(g, i % 3 ? T[4] : H[5], x - 7 - i * 0.25, y, 1, 6); } }      // through the earth and out again: the sun is in two
    if (bears(4)) { x = 42 - v.cx * 0.06; y = v.fy - 146; K.halves(g, x, y, 11, 1.15, 9, 7, function (X, Y, i) { K.disc(g, T[4], X, Y, 11, 5); box(g, T[2], X - 6 + i * 3, Y - 4, 5, 1); box(g, T[2], X - 3 + i * 4, Y + 3, 4, 2); }); }      // the moon he hit you with: two halves of it, small and pale, and they drift
    put(g, get('ribs'), 90 - v.cx * 0.35 - 210, v.fy - 12 - 288); put(g, get('haze'), 90 - v.cx * 0.7 - 240, v.fy - 12 - 33); put(g, get('floor'), 90 - v.cx - 250, v.fy - 12);
    if (bears(5)) for (i = 0; i < 15; i++) { y = v.fy - 11 + i * i * 0.6; x = 94 - v.cx + (noise(i + 3) - 0.5) * 14; box(g, INK, x - 3 - i, y, 6 + i * 2, 1.2 * i + 2); box(g, RED, x - 1, y, 2, 1.2 * i + 2); }
    for (s = 0; s < 2; s++) for (i = 0; i < n; i++) {                              // the ring: far ones small, near ones large and at the rim of the picture. Every body that lands breaks some
      a = PI + i / n * 2 * PI; x = 90 + M.cos(a) * 118; z = M.sin(a); if ((z > 0.3) !== !!s) continue; y = v.fy + (z < 0 ? z * 10 - 1 : z * 62 + 4); if (z > 0.25 && M.abs(x - 90) < 74 || z <= 0.25 && M.abs(x - 90) < 70) continue; x -= v.cx * (1 + z * 0.12); if (x < -30 || x > 210) continue;
      out = i % 5 < v.harm ? broke(1 + i % 5) : 0; lean = (noise(i + 12) - 0.5) * 0.5; if (bears(4)) lean += x < 90 ? -1.2 : 1.2; else if (out > 0) lean = mix(lean, i & 1 ? 1.4 : -1.4, out); sword(g, x, y, (z < 0 ? 44 : 44 + z * 40) * (0.8 + noise(i + 2) * 0.45), lean, i, z > 0.3 ? 3 : 2, 0, i % 3 === 0);
    }
    if (v.harm) { x = 90 - v.cx; for (i = 0; i < 7; i++) bar(g, INK, x, v.fy + 16, x + M.cos(i * 0.9) * 50, v.fy + 16 + M.sin(i * 0.9) * 13, 1); U.poly(g, INK, [x - 24, v.fy + 16, x - 8, v.fy + 11, x + 14, v.fy + 12, x + 26, v.fy + 17, x + 9, v.fy + 22, x - 14, v.fy + 21]); for (i = 0; i < 9; i++) { a = i * 0.7; box(g, i % 3 ? INK : T[3], x + M.cos(a) * (28 + noise(i) * 14), v.fy + 16 + M.sin(a) * 9 - 2, 3 + i % 3, 3); } }      // where he was thrown down
    K.grooves(g, v, INK, DARK); K.shadow(g, v, v.st.r, INK, 0.5, 0.45); K.shadow(g, v, v.st.p, INK, 0.5, 0.45); ash(g, v, 26, T[4], RED, true); K.ink(K.all); K.outline(g, v, v.st.r, PAPER, 6); K.outline(g, v, v.st.p, PAPER, 6);
  }

  // ================================================================ 4 THE DARK
  MAKE.soot = function () {                                                   // they are as high as the picture. You are never sure of it
    return paint(420, 330, function (X, Y) {
      var h = 329 - Y, s = st(X, Y), f = fl(X, Y), i, x, w, b = big(X, Y, 24), c = big(X + 70, Y, 9), t = 0, k; for (i = 0; i < 6; i++) {
        x = X - 24 - i * 74 - noise(i + 3) * 24; k = 0.8 + noise(i) * 0.45; w = h / k; x /= k; if (i & 1) x = -x; if (w > 236) continue;
        w = w < 150 ? 38 - w * 0.12 + (c - 0.5) * 6 : w < 186 ? 28 - (w - 150) * 0.5 : M.sqrt(M.max(0, 1 - M.pow((w - 206) / 24, 2))) * 15; if (M.abs(x - (h / k > 150 ? (h / k - 150) * 0.16 : 0)) > w) continue; t = x < -w + 5 ? 2 : 1; break;
      }
      if (t === 2 && s > 0.62) return T[2]; if (t) return s > 0.44 && b > 0.32 ? T[1] : INK; return s > 0.965 && f > 0.4 ? T[1] : INK;
    }, true);
  };
  // a sheet of light, torn out of the soot: the floor is at y 190, the middle at x 130
  function tear(id, wide, high) {
    return paint(260, 236, function (X, Y) {
      var x = X - 130, y = Y - 190, s = st(X + id * 37, Y + id * 11), f = fl(X + id * 23, Y), b = patch(X, Y + id * 50, 24, 3), d; x += y * (id & 1 ? -0.12 : 0.14);
      if (y >= 0) { s = st(M.round(X * 0.55) + id * 9, Y * 5); d = wide - 6 - y * 0.7 + (big(Y, id, 3) - 0.5) * 50 - M.abs(x); return d > 0 && s > 0.3 + y * 0.014 && y > 1 ? T[y < 16 ? 5 : y < 30 ? 4 : 3] : -1; }
      d = M.min(wide + (big(Y, id + 4, 13) - 0.5) * 40 + (big(Y, id, 4) - 0.5) * 12 - M.abs(x), high + (big(X, id + 7, 15) - 0.5) * 60 + (big(X, id, 3) - 0.5) * 16 + y) + (f - 0.5) * 6; if (d < 0) return s > 0.86 && d > -16 ? T[1] : -1;
      if (d < 26 && s < 0.4 - d * 0.013) return -1; if (d < 5) return T[3]; if (b > 0.76) return s > 0.4 ? T[4] : T[3]; return s < 0.05 ? T[3] : s < 0.2 ? T[4] : s > 0.86 ? T[6] : T[5];
    });
  }
  MAKE.tear0 = function () { return tear(0, 80, 128); }; MAKE.tear1 = function () { return tear(1, 86, 112); }; MAKE.tear2 = function () { return tear(2, 76, 142); }; MAKE.rag0 = function () { return tear(3, 50, 66); }; MAKE.rag1 = function () { return tear(4, 56, 58); };
  // one of those who stand there: him, in one tone, with his face in another
  var ONE = {}; function one(g, c, m, x, y, z, flip) {
    var k = c + '.' + m, q = ONE[k], Y, a, i, h, s; if (!q) { Y = R.Scenes.hfight.stage.kit; a = Y.actor('k8', 0, false); Y.play(a, 'stand'); s = R.Art.shed8; R.Art.shed8 = 0; q = ONE[k] = document.createElement('canvas'); q.width = 120; q.height = 90; h = q.getContext('2d'); for (i = 0; i < 9; i++) { h.clearRect(0, 0, 120, 90); R.Art.live7(h, a, 60, 88, i * 0.05, 1, c); } box(h, m, 64, 39, 5, 7); R.Art.shed8 = s; }
    g.save(); g.translate(M.round(x), M.round(y)); g.scale(flip ? -z : z, z); g.drawImage(q, -60, -88); g.restore();
  }
  // In the dark he is made of something: soot, a shade for every limb, and only his cloth is red. On a page of its own that is lit he is as black as ever
  var MASS = new Uint8Array(PL.mass); MASS[INK] = Q7.steel[1]; MASS[Q7.stone[2]] = Q7.stone[3]; MASS[Q7.stone[4]] = Q7.stone[5]; MASS[DARK] = Q7.stone[2];
  function solid(st, V) { var q = Object.getOwnPropertyDescriptor(V, 'map7'), own = V.map7; V.mass9 = true; Object.defineProperty(V, 'map7', { configurable: true, get: function () { var m = q && q.get ? q.get.call(V) : own; return m === MASS && st.wild ? null : m; }, set: function (m) { if (q && q.set) q.set.call(V, m); own = m; } }); }
  // THE LIGHT KEEPS STILL: 0 none, 2 the large sheet, 3 a scrap on the one who lost. Whatever it is, it stays for HOLD seconds, the large one longer, so there are never more than three changes in one second
  var ROW = null, HOLD = 0.34, now = 0, since = -9, at = 90, who = null, count = 0, PAGE = null, LIT = null, GAP = [0, 0.7, 0.93, 0.56, 0.2, 0.36];
  function crowd(fn) { var i, z; for (i = 0; i < 7; i++) { z = 0.62 + M.min(8, count) * 0.07 + i * 2 % 3 * 0.1; fn(90 + (i - 3) * 38 + noise(i + 4) * 12, z, i & 1, i); } }
  function light(v, want, lost) {
    var t = R.Engine.real || 0, g; if (t < since) since = -9; if (LIT !== v.S) { LIT = v.S; now = 0; count = 0; since = -9; } if (want === 1) want = now || 3; if (want === now && (want !== 3 || !lost || lost === who) || t - since < (now === 2 ? 0.5 : HOLD)) return;
    if (want && !now) count++; now = want; since = t; who = want === 3 ? lost : null; at = who ? who.x : (v.st.p.x + v.st.r.x) / 2; if (!now) return;
    if (!PAGE) { PAGE = document.createElement('canvas'); PAGE.width = 260; PAGE.height = 236; } g = PAGE.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 260, 236); g.drawImage(get(now === 2 ? 'tear' + count % 3 : 'rag' + (count & 1)), 0, 0);
    g.globalCompositeOperation = 'source-atop'; crowd(function (x, z, f, i) { x += 130 - at; one(g, i === 0 || i === 6 ? T[2] : T[3], WHITE, x, 190, z, f); }); g.globalCompositeOperation = 'source-over';      // the light finds them: they are only where it is
  }
  function dark(g, v) {
    var P = v.st.p, V = v.st.r, L = PL.lamp, e = PL.dread, x, w = R.Scenes.hfight, sx = mix(90 - v.cx * 0.06, P.x - v.cx, e), sy = mix(v.fy - 64, v.fy - 26, e), r = mix(61, 27, e), i, j, h = v.harm, won, lost = null, k = PL.glow > 0.46 ? 2 : PL.glow > 0 ? 3 : L > 0.62 ? 2 : L > 0.26 ? 1 : 0, busy = v.S.busy; warm('dark', v);
    won = w && w.F && w.last && !w.last.run ? w.last.won : 'x'; if (k === 3) { lost = won === 'p' ? V : won === 'r' ? P : null; if (lost && lost.hidden) lost = null; } light(v, k, lost); k = now; lost = k === 3 ? who : null;
    under(g, v, 326); box(g, INK, 0, v.fy, 180, v.bot); put(g, get('soot'), 90 - v.cx * 0.3 - 210, v.fy - 329);
    if (!ROW || ROW.n !== count) { if (!ROW) { ROW = document.createElement('canvas'); ROW.width = 330; ROW.height = 130; } ROW.n = count; j = ROW.getContext('2d'); j.clearRect(0, 0, 330, 130); crowd(function (x, z, f, i) { one(j, T[1], i % 3 ? T[2] : T[3], x + 75, 128, z, f); }); }
    put(g, ROW, -75 - v.cx, v.fy - 128);
    if (k) put(g, PAGE, at - v.cx - 130, v.fy - 190);
    function gap(a) { for (j = 1; j <= h; j++) if (M.abs(a - GAP[M.min(5, j)]) < 0.045 * broke(j)) return true; return bears(0) && M.abs(a - 0.75) < 0.07 || noise(M.floor(a * 90)) > 0.94; }
    U.halo(g, k === 2 ? DARK : RED, sx, sy, r, h > 1 || e > 0.6 ? 2 : 1, gap);
    for (i = 1; i <= h; i++) if (broke(i) > 0) { x = GAP[M.min(5, i)] * 2 * PI; bar(g, k === 2 ? DARK : RED, sx + M.cos(x) * r, sy + M.sin(x) * r, sx + M.cos(x + 0.3) * (r + 26 * broke(i)), sy + M.sin(x + 0.3) * (r + 26 * broke(i)), 1); }      // the ring is bent open
    if (bears(0)) for (i = 0; i < 7; i++) bar(g, i % 3 ? DARK : RED, sx - 9 + i * 3, sy - r + 3, sx - 12 + i * 4 + noise(i) * 4, sy - r - 18 - noise(i + 4) * 90, 1);
    for (i = 0; i < 12; i++) box(g, i % 3 ? T[1] : T[2], ((noise(i) * 230 - v.cx) % 220 + 220) % 220 - 30, v.fy + 4 + i * i * 0.7, 14 + i * 4, 1);
    if (!k) for (i = 0; i < 9; i++) { box(g, T[2], P.x - v.cx - 30 + i * 7 + noise(i) * 4, v.fy + 1 + i % 3, 3 + i % 2 * 2, 1); if (busy) box(g, DARK, V.x - v.cx - 30 + i * 7 + noise(i) * 4, v.fy + 1 + i % 3, 3 + i % 2 * 2, 1); }
    if (bears(1)) K.pit(g, 90 - v.cx, v.fy + 4, 24, k === 2 ? T[2] : T[1], INK, k === 2 ? PAPER : DARK, k === 2 ? PAPER : RED);
    K.grooves(g, v, k ? RED : DARK, INK); for (i = 0; i < v.out; i++) sword(g, 28 + (i * 61 + PL.part * 23) % 130 - v.cx, v.fy - 4 - i % 3 * 2 - (1 - broke(i + 1)) * 70, 34, (noise(i + 4) - 0.5) * 0.5, i, 2, k === 2 ? 0 : 1, i % 2 === 0); ash(g, v, 12, T[2], T[3], true); K.ink(k === 2 ? K.none : K.all);
    won = k === 2 || k === 3 && lost === V ? null : !(busy || v.st !== v.S.st || e > 0.5) ? U.DIM : MASS; V.dark9 = true; if (!V.mass9) solid(v.st, V); V.map7 = won;
    // who is who, even in the blackest of it: a red thread is his, a grey one yours
    if (k === 2) { K.outline(g, v, V, WHITE); K.outline(g, v, P, WHITE); } else if (k === 3 && lost) { K.outline(g, v, V, lost === V ? PAPER : DARK, lost === V ? 8 : 4); K.outline(g, v, P, lost === P ? PAPER : G2, 4); } else { K.outline(g, v, V, k || busy || e > 0.5 ? RED : DARK, 4); K.outline(g, v, P, k ? WHITE : busy ? G3 : G2, 4); }
  }

  // ================================================================ 5 THE HUNT TURNS
  var TR = 72, N0 = 96;
  MAKE.night = function () {                                                  // the sky is burnt, and the light comes through it in rays that are not whole. The horizon is at y 300, the sun 50 above it
    return paint(300, 312, function (X, Y) {
      var x = X - 150, y = Y - 250, r = M.sqrt(x * x + y * y), a = M.atan2(y, x), s = st(X, Y), f = fl(X, Y), b = big(X, Y, 28), q = big(a * 22 + 90, 3, 1.3, 5), l = big(a * 9 + 50, 7, 1, 6), far = 100 + l * 190;
      if (r < TR + 16 + f * 12) return s > 0.7 ? T[2] : s > 0.4 ? T[1] : INK; if (q > 0.56 && r < far && b > 0.26) { q = (q - 0.56) * 4 - r / far; return s > 0.62 - q * 0.3 ? (r < 150 ? T[3] : T[2]) : s > 0.3 ? T[1] : INK; }
      return s > 0.72 && b > 0.5 ? T[1] : INK;
    }, true);
  };
  MAKE.white = function () {
    return paint(N0 * 2, N0 * 2, function (X, Y) {
      var x = X - N0, y = Y - N0, r = M.sqrt(x * x + y * y), a = M.atan2(y, x), s = st(X, Y), f = fl(X, Y), b = big(X, Y, 25, 8), e = TR + (big(a * 50 + 300, 3, 6) - 0.5) * 8 + (f - 0.5) * 3, t = big(a * 40 + 200, 5, 2, 2);
      if (r < e - 4) return s < 0.045 ? T[3] : s < 0.15 && b > 0.45 ? T[4] : s < 0.3 ? T[5] : T[6]; if (r < e + 1.5) return s > 0.12 ? T[4] : T[2]; if (r < e + 3 + t * t * 26 && t > 0.42 && s > 0.3) return s > 0.66 ? T[4] : T[2]; return -1;      // the rim is torn, and pieces of it fly
    });
  };
  MAKE.noon = function () { var cv = document.createElement('canvas'), g; cv.width = 300; cv.height = 312; g = cv.getContext('2d', { alpha: false }); g.drawImage(get('night'), 0, 0); g.drawImage(get('white'), 150 - N0, 250 - N0); return cv; };      // one sheet, as long as the sun is whole
  // the four slabs it is cut into: slanted cuts, torn, none through the middle and no two alike
  var CUT = [-99, -36, 9, 41, 99], TILT = [-0.5, -0.36, -0.5, -0.62, -0.5], SLIDE = [[-0.9, -0.55], [0.75, -0.2], [-0.5, 0.3], [0.9, 0.7]];
  MAKE.wedges = function () {
    var g = get('white').getContext('2d'), d = new Uint32Array(g.getImageData(0, 0, N0 * 2, N0 * 2).data.buffer); return SLIDE.map(function (l, n) {
      var cv = document.createElement('canvas'), h, q, u, x, y, i, e, a, b; cv.width = cv.height = N0 * 2; h = cv.getContext('2d'); q = h.createImageData(N0 * 2, N0 * 2); u = new Uint32Array(q.data.buffer);
      for (y = -N0; y < N0; y++) for (x = -N0; x < N0; x++) { e = (big(x + 120, 3, 9) - 0.5) * 9 + (big(x + 90, 7, 3) - 0.5) * 3; a = y - x * TILT[n] - CUT[n] + e; b = CUT[n + 1] + x * TILT[n + 1] - y - e; i = (y + N0) * N0 * 2 + x + N0; if (a > 0 && b > 0) { u[i] = d[i]; if (u[i] && (b < 2.5 && n < 3)) u[i] = abgr(T[3]); } }
      h.putImageData(q, 0, 0); return cv;
    });
  };
  // Swords as high as towers, stuck there by nobody
  function tower(id, l, w, a) {
    var W = w * 5 + 40 + M.ceil(l * M.abs(a)); return paint(W, l + 4, function (X, Y) {
      var h = l + 2 - Y, x = X - (a < 0 ? W - w * 2.5 - 14 : w * 2.5 + 14) - h * a, s = st(X * 2 + id * 9, Y + id * 40), f = fl(X, Y + id * 30), b = big(X, Y, 14, id), k = h / l, r = w * (0.62 + k * 0.35) + (f - 0.5) * 1.6;
      if (k > 0.8 && k < 0.8 + 7 / l && M.abs(x) < w * 2.3 + f * 3) return h - 0.8 * l > 4.6 || s < 0.3 ? T[5] : s > 0.8 ? T[2] : INK; if (k > 0.8 && k < 0.985) return M.abs(x) < w * 0.4 ? (x < -w * 0.1 ? T[4] : h % 7 < 2 ? T[2] : INK) : -1; if (k >= 0.985) return M.abs(x) < w * 0.8 ? T[2] : -1;
      if (k > 0.44 + 0.2 * noise((X >> 1) + id) && x > -w * 1.1 && x < w * 2 - (0.8 - k) * 30 + (big(Y, id, 5) - 0.5) * 9) return s > 0.8 ? T[2] : s > 0.45 ? T[1] : INK;      // a banner of rags
      if (M.abs(x) > r || b > 0.74 && M.abs(x) > r - 3) return -1; if ((id & 1 ? -x : x) < -r + 2.6) return s > 0.15 ? T[5] : T[3]; return s > 0.88 ? T[2] : s > 0.8 ? T[1] : INK;
    });
  }
  MAKE.tower0 = function () { return tower(1, 138, 9, -0.13); }; MAKE.tower1 = function () { return tower(2, 156, 11, 0.1); }; MAKE.tower2 = function () { return tower(3, 104, 6, 0.2); };
  // the road, from the sun to your feet and out of the picture. In it lie the ones who stood beside it: a robe, a face, the ring that was round their heads
  // each with the sword that did it
  var LIE = [[-206, 12, 0.8, 1], [-138, 9, 0.75, -1], [118, 10, 0.75, 1], [200, 11, 0.8, -1], [-168, 34, 1.3, 1], [-62, 36, 1.4, -1], [62, 38, 1.4, 1], [172, 34, 1.3, -1], [2, 78, 1.9, 1], [-134, 84, 2, -1], [136, 86, 2, 1], [-30, 140, 2.6, -1]];
  function lie(X, Y) {
    var i, q, x, y, e, s, f, d; for (i = LIE.length - 1; i >= 0; i--) {
      q = LIE[i]; x = (X - q[0]) / q[2] * q[3]; y = (q[1] - Y) / q[2]; if (x < -30 || x > 44 || y < -5 || y > 36) continue; s = st(X * 2 + i * 9, Y * 2); f = (fl(X + i * 20, Y) - 0.5) * 2;
      if ((x - 25) * (x - 25) / 15 + (y - 4) * (y - 4) / 10 < 1) return M.abs(x - 26 + y * 0.12) < 1 && (M.abs(y - 6) < 0.8 || M.abs(y - 3) < 0.8) || x < 22 && y < 5 ? 0 : 5;
      e = x < -26 || x > 26 ? 0 : (x < -20 ? 7 + (x + 20) * 0.5 : x < -9 ? 4.5 : x < 2 ? 4.5 + (x + 9) * 0.42 : x < 12 ? 10 : 10 - (x - 12) * 0.42) + f;
      d = x + 3 + y * 0.16; if (y > e && y < 34) { if (y > 23 && y < 25.2 ? M.abs(d) < 4.6 : M.abs(d) < (y > 25 ? 0.9 : 1.1)) return y > 25 ? 3 : d < 0.4 ? 4 : 2; } if (y < e && y > -1.5) return y > e - 1.3 - 1 / q[2] ? (s > 0.1 ? 3 : 2) : x > 8 && x < 20 && y > 2 && s > 0.3 ? 3 : s > 0.62 ? 2 : s > 0.12 ? 1 : 0;
      e = (x - 31) * (x - 31) / 130 + (y - 2) * (y - 2) / 16; if (e < 1.3 && e > 0.72 && f > -0.7) return 3;
    } return -1;
  }
  MAKE.road = function () {
    return paint(500, 260, function (X, Y) {
      var x = X - 250, y = Y - 12, s = st(M.round(X * 0.55), Y * 5), f = fl(X, Y), g = st(X, Y), t, half = 26 + (y + 12) * 1.55 + (big(Y, 4, 7) - 0.5) * 9, d; if (Y < 1) return g > 0.2 ? WHITE : INK; if (y > -3 && (t = lie(x, y)) >= 0) return T[t]; if (y < -1) return s > 0.9 ? T[3] : s > 0.84 ? T[1] : INK;
      d = M.abs(x) - half; if (M.abs(d) < 2.5 + y * 0.05) return f > 0.25 ? T[s > 0.4 ? 3 : 2] : INK; if (d < 0) return y > 3 && M.abs(M.abs(x) - half * 0.45) < 1.5 + y * 0.05 && f > 0.3 ? T[3] : s > 0.95 ? T[3] : s > 0.88 ? T[1] : INK;
      return s > 0.97 ? T[2] : s > 0.9 ? T[1] : INK;
    }, true);
  };
  // The light of the sun on the ground under the two of them, calm, so that you see them: its middle at (110, 0), their feet at y 12
  MAKE.lit = function () {
    return paint(220, 30, function (X, Y) {
      var x = M.abs(X - 110), s = st(X, Y * 3), f = fl(X, Y), l = 104 - (Y > 12 ? (Y - 12) * 4.2 : 0) + (big(Y * 6, 2, 9) - 0.5) * 26, q = Y > 15 ? (Y - 15) / 16 : 0; if (x > l || f < q || s < q * 0.8) return -1; if (x > l - 9) return s > 0.5 ? T[4] : -1;
      return s < 0.08 ? T[3] : s < 0.3 ? T[4] : s < 0.5 ? T[5] : T[6];
    });
  };
  var BRK = [0, 0, 0, 0], WIND = 0, HAD = null;
  function clear(v, x, r) { return (v.st.p.hidden || M.abs(x - v.st.p.x + v.cx) > r) && (v.st.r.hidden || M.abs(x - v.st.r.x + v.cx) > r); }
  function turn(g, v) {
    var Z = R.HuntTurn, V = v.st.r, P = v.st.p, n = v.S && v.S.turn || { p: 0, r: 0 }, lv = M.max(n.p, n.r), all = n.p + n.r, t, i, j, x, y, l, a, u, e, sx = 90 - v.cx * 0.06, sy = v.fy - 62, r = TR, hz = v.fy - 12, row, wild, d = V.x > P.x ? -1 : 1, X, Y, sc = R.Scenes.hfight, mine = Z && Z.mine || [];
    // You choose: whatever flies stands still. The light does not change
    if (HAD !== (v.S && v.S.turned)) { HAD = v.S && v.S.turned; BRK = [0, 0, 0, 0]; } i = sc && sc.picking && !(v.S && v.S.busy) && all > 0; if (!i) WIND += v.dt; t = WIND;
    for (i = 0; i < 4; i++) BRK[i] += ((lv >= [1, 3, 4, 5][i] ? 1 : 0) - BRK[i]) * M.min(1, v.dt * 3.4); wild = BRK[3];
    under(g, v, 308); put(g, get(BRK[1] < 0.02 ? 'noon' : 'night'), sx - 150, sy - 250);
    if (lv) for (i = 0; i < 6 + lv * 5; i++) { x = ((noise(i) * 260 - t * (3 + lv * lv * 2.4 + i % 3 * 3)) % 260 + 260) % 260 - 50; box(g, i % 4 ? T[1] : T[3], x, noise(i + 7) * (hz - 10), 8 + i % 5 * (4 + lv * 2), 1 + (i % 6 === 0 ? 1 : 0)); }
    if (BRK[1] < 0.02) {
      for (i = 0; i < M.min(4, all); i++) { a = [-0.95, -2.2, -1.5, -0.25][i]; x = sx + M.cos(a) * (r + 6); y = sy + M.sin(a) * (r + 6); for (j = 1; j < 7; j++) { u = r + 6 - j * 9; e = a + (noise(i * 7 + j) - 0.4) * 0.05 * (j + 1); X = sx + M.cos(e) * u; Y = sy + M.sin(e) * u; bar(g, INK, x, y, X, Y, j < 3 ? 4 : j < 5 ? 2 : 1); if (j === 3) bar(g, INK, X, Y, sx + M.cos(e + 0.4) * (u - 9), sy + M.sin(e + 0.4) * (u - 9), 1); x = X; y = Y; } }      // the cracks come from above: down where the two of them stand it stays white
    } else {                                                                 // four slabs, and the dark between them
      e = BRK[1]; u = BRK[2];
      for (i = 0; i < 4; i++) { l = SLIDE[i]; a = e * 5 + u * 8 + wild * (7 + 5 * M.sin(t * 1.7 + i * 2)); y = wild * 0.1 * M.sin(t * 1.1 + i * 1.7) + u * (noise(i) - 0.5) * 0.1; g.save(); g.translate(M.round(sx + l[0] * a), M.round(sy + l[1] * a)); if (M.abs(y) > 0.01) g.rotate(y); g.drawImage(get('wedges')[i], -N0, -N0); g.restore(); }
      if (u > 0.1) for (i = 0; i < 22; i++) { a = noise(i) * 6.28 + t * wild * 0.5; x = r * (0.5 + noise(i + 9) * 0.9) + u * 16; box(g, i % 3 ? WHITE : T[4], sx + M.cos(a) * x, sy + M.sin(a) * x, 2 + i % 3, 2 + i % 2); }
    }
    for (i = 0; i < 5; i++) { x = [6, 178, 34, -62, 236][i] - v.cx * 0.22; l = get('tower' + [0, 1, 2, 1, 0][i]); y = wild ? wild * (M.sin(t * 0.8 + i) * 5 - 6) : 0; if (x > -60 && x < 210) put(g, l, x - l.width / 2, hz + 4 - l.height + y); }      // the great ones; at five they, too, come loose
    l = get('road'); X = M.round(90 - v.cx - 250); if (wild < 0.05) put(g, l, X, hz); else for (i = -4; i < 46; i++) { y = M.round(4 * wild * M.sin(i * 0.35 - t * 6) - 2 * wild); j = i * 4 - X; if (j >= 0 && j < 496) { box(g, INK, i * 4, hz + y, 4, 9); g.drawImage(l, j, 0, 4, 260, i * 4, hz + y, 4, 260); } }
    put(g, get('lit'), sx - 110, hz);
    for (row = 0; row < 4; row++) for (j = -1; j < [30, 20, 9, 6][row]; j++) {     // as far as the eye reaches. The more stand in the two of them, the fewer stand here
      if (noise(j * 7 + row * 13) < all * 0.055) continue; l = [13, 28, 52, 84][row]; x = ((j * [7, 11, 26, 38][row] + noise(j + row * 40) * 9 - v.cx * [0.25, 0.5, 1.15, 1.4][row]) % 210 + 210) % 210 - 15; y = [hz + 2, hz + 8, v.fy + 50, v.fy + 98][row] + noise(j + row * 9) * 5;
      if (row > 1 && M.abs(x - 90) < 56 || row < 2 && M.abs(x - 90) < 74 || row < 2 && all > 1 && !clear(v, x, 16 + all * 2)) continue; a = (noise(j * 5 + row * 7) - 0.5) * 0.6; if (wild > 0.02 && row < 3) { u = (t * (0.16 + noise(j + 3) * 0.2) + noise(j + row * 17)) % 1; y -= u * wild * (120 + 60 * row); a += u * wild * (noise(j + 8) - 0.5) * 9; if (y < 30) continue; a = ((a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; }      // at five they leave the ground
      sword(g, x, y, l * (0.8 + noise(j * 3 + row) * 0.45), a, j + 5, row > 2 ? 4 : row > 0 ? 2 : 1, row === 0 ? 3 : row === 1 ? 2 : 0, row > 1 && j % 3 === 0);
    }
    HOW.grooves(g, v, WHITE, G2); HOW.shadow(g, v, P, WHITE, 1.5 * d, all > 5 ? 0.7 : 1.1); HOW.shadow(g, v, V, T[1], 0.8 * d, 0.4); ash(g, v, 20, T[4], T[2], lv > 3);
    HOW.SUN.x = sx + v.cx; HOW.SUN.y = sy - v.fy; HOW.SUN.r = r; HOW.ink(function (yy, q) { if (yy > 9) { q[0] = q[1] = 0; } else HOW.round(yy, q); }, true);
    if (mine.length && !P.hidden) for (e = P.flip ? -1 : 1, i = 0; i < mine.length; i++) {                                  // yours, while you choose
      l = mine[i]; x = P.x - v.cx + l[0] * e; y = v.fy + P.y - l[1]; a = l[2] * e; u = -l[3]; X = x + a * (l[4] + 7); j = y + u * (l[4] + 7); bar(g, INK, x, y, X, j, 3); bar(g, G3, x, y, x + a * l[4], y + u * l[4], 1); bar(g, WHITE, x + a * (l[4] + 2), y + u * (l[4] + 2), X, j, 2); x += a * l[4]; y += u * l[4]; bar(g, RED, x - u * 3, y + a * 3, x + u * 3, y - a * 3, 1);
    }
    i = sc && sc.picking && !(v.S && v.S.busy); [V, P].forEach(function (f) { if (all > 2 && !i) { HOW.outline(g, { cx: v.cx - 1, fy: v.fy, st: v.st }, f, f === V ? RED : INK, 4); HOW.outline(g, { cx: v.cx + 1, fy: v.fy - 1, st: v.st }, f, f === V ? RED : INK, 4); } HOW.outline(g, v, f, WHITE, 6); });      // with many swords in them: a second line, red round him, ink round you. While you choose only the one
  }

  PL.sheets = { get: get, sword: sword }; PL.state = function () { return now; };      // for the tools: the light of the dark
  PL.show.hands = hands; PL.show.dark = dark;
  PL.old5 = PL.show.turn; Object.defineProperty(PL.show, 'turn', { configurable: true, enumerable: true, get: function () { return turn; }, set: function (f) { PL.old5 = f; } });      // hunt_turn.js is read after this file and puts its own place there
})(globalThis.RIVAL = globalThis.RIVAL || {});
