// SHOW ME MY RIVAL 2.0 - the Kiln, painted three times by a rougher hand (grit7.js says which). Same stage contract as place7_kiln.js: back, front, light, live.
// Few shapes, large, each with a torn edge: the mouth of the furnace is the whole back wall, what hangs before it is black. The fire is drawn anew 16 times a second,
// the paint is laid on anew six times a second (three layings in turn), and the bodies move at the full rate before it.
(function (R) {
  'use strict';
  if (!R.Grit || !R.Lens7) return;
  var M = Math, sin = M.sin, abs = M.abs, G = R.Grit, P = R.Pal.R7, N = G.N, INK = P.night[0], E = P.ember, Y = P.gold, B = P.bone, C = P.cloth, W = P.wood, UP = 300, DN = 104, MG = 46, FW = 180 + MG * 2, FH = UP + DN, SET = {}, LIVE = { flare: 0, jolt: 0, heat: 0 };
  var PW = 0.24, SPR = -70, AR = 78;            // how fast the wall passes; where the arch springs, its radius
  function abgr(c) { var q = R.Pal.rgb[c]; return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; }
  function sheet(w, h, f) { var c = document.createElement('canvas'), g, d, u, x, y, v; c.width = w; c.height = h; g = c.getContext('2d'); d = g.createImageData(w, h); u = new Uint32Array(d.data.buffer); for (y = 0; y < h; y++) for (x = 0; x < w; x++) { v = f(x, y); if (v) u[y * w + x] = abgr(v); } g.putImageData(d, 0, 0); return c; }
  function fl(x, y) { return G.flake[(y & 127) * N + (x & 127)] / 256; }
  function st(x, y) { return G.stroke[(y & 127) * N + (x & 127)] / 256; }
  function big(x, y, s) { x /= s; y /= s; var a = M.floor(x), b = M.floor(y), u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (G.h(a, b, 9) * (1 - u) + G.h(a + 1, b, 9) * u) * (1 - v) + (G.h(a, b + 1, 9) * (1 - u) + G.h(a + 1, b + 1, 9) * u) * v; }
  function arch(x, y) { x -= 90; return y > SPR ? abs(x) : M.sqrt(x * x + (y - SPR) * (y - SPR)); }      // how far from the axis of the mouth

  // ---------------------------------------------------------------- the wall and the floor of each hand: f(x, y, v) with x in the world, y from the floor, v the laying
  var WALL = {
    soot: function (x, y, v) {
      var d = arch(x, y) + (big(x + v * 31, y, 9) - 0.5) * 9 + (fl(x + v * 40, y) - 0.5) * 4, s = st(x + v * 17, y + v * 29), top;
      if (y > -7) return y > -6 + fl(x, v * 9) * 3 ? INK : E[1];
      top = -168 + big(x, 3, 14) * 52 + big(x, 8, 5) * 18;                                     // soot has run down the wall and over the arch
      if (y < top) return s > 0.93 && y > top - 40 ? E[0] : INK;
      if (y < top + 10 && fl(x, y + v * 9) < 0.5) return INK;
      if (d < AR * 0.62) return s > 0.9 ? Y[4] : y > -30 && s < 0.14 ? Y[4] : Y[5];
      if (d < AR * 0.86) return s > 0.78 ? Y[5] : s < 0.1 ? Y[3] : Y[4];
      if (d < AR) return s > 0.72 ? Y[4] : s < 0.16 ? E[2] : Y[3];
      if (d < AR + 7) return fl(x, y) < 0.14 ? E[2] : INK;
      if (d < AR + 34) return s > 0.8 ? E[3] : s < 0.2 ? E[1] : E[2];
      return s > 0.86 ? E[2] : s < 0.24 ? C[0] : E[1];
    },
    cut: function (x, y, v) {
      var d = arch(x, y), a = M.atan2(y - SPR - 18, x - 90), n = 84, k = a / M.PI * n + big(x, y, 16) * 2.4 + v * 0.33, w, r = M.floor(k), c, q;
      if (y > -4) return y > -3 ? INK : B[4];
      if (d < AR - 4) return 0;                                                                // the mouth: the fire is drawn there
      if (d < AR + 3) return fl(x + v * 21, y) < 0.16 ? INK : B[4];
      if (d < AR + 8) return INK;
      q = d - AR - 8; w = 0.66 - q / 170 + (G.h(r, 0, 3) - 0.5) * 0.3; c = M.abs(k - r - 0.5) * 2;      // strokes that start at the arch and run out thin
      if (q > 24 + 120 * G.h(r, 1, 4)) return INK; if (d > AR + 40 && (r & 1)) return INK;
      return c < w && fl(x, y + v * 11) > 0.1 ? (q < 26 ? E[3] : q < 62 ? E[2] : C[1]) : INK;
    },
    rust: function (x, y, v) {
      var d = arch(x, y) * 1.36 + (big(x, y, 13) - 0.5) * 10 + (fl(x + v * 30, y) - 0.5) * 3, s = st(x + v * 23, y + v * 7), f = fl(x, y), i, j, c;
      if (y > -5) return y > -4 ? INK : E[2];
      if (d < AR - 8) return 0;
      if (d < AR) return s > 0.7 ? Y[3] : s < 0.2 ? E[1] : E[3];
      if (d < AR + 24) { i = M.floor((y > SPR ? y : M.atan2(y - SPR, x - 90) * 60) / 15); return ((y > SPR ? y : M.atan2(y - SPR, x - 90) * 60) / 15 - i) < 0.12 ? INK : f < 0.2 ? INK : f > 0.84 ? W[3] : W[1 + (i & 1)]; }
      j = M.floor((y + 400 + big(x, y, 30) * 6) / 26); i = M.floor((x + 200 + (j & 1) * 22) / 44);          // slabs, not bricks
      if ((y + 400 + big(x, y, 30) * 6) / 26 - j < 0.09 || (x + 200 + (j & 1) * 22) / 44 - i < 0.05) return INK;
      c = G.h(i, j, 5); if (y < -150 - big(x, 4, 18) * 60) return s > 0.94 ? W[1] : INK;
      return f < 0.16 ? INK : s > 0.88 ? (d < AR + 70 ? E[1] : W[2]) : c < 0.4 ? C[0] : c < 0.75 ? W[1] : C[1];
    }
  };
  var FLOOR = {
    soot: function (x, y, v) { var k = 1 + y / 60, u = (x - 90) / k, s = st(M.round(u * 0.7) + v * 31, y * 5 + v * 13), a = abs(u); if (y < 3) return a < 74 && s > 0.3 ? Y[3] : INK; return s > 0.80 + y / 260 + a / 420 ? (a < 46 && y < 26 ? Y[3] : a < 80 ? E[2] : E[1]) : INK; },
    cut: function (x, y, v) { var k = M.floor(M.sqrt(y + 1) * 2.3 + big(x, y, 22) * 1.3), a = abs(x - 90), n = G.h(k, M.floor((x + G.h(k, 2, 2) * 60) / 34), 6), t = M.sqrt(y + 1) * 2.3 + big(x, y, 22) * 1.3 - k; return y < 2 ? INK : n > 0.34 + a / 260 + y / 210 && t < 0.42 && fl(x + v * 19, y) > 0.14 ? (n > 0.72 ? E[3] : B[3]) : INK; },
    rust: function (x, y, v) { var k = 1 + y / 60, u = (x - 90) / k + 400, j = M.floor(M.sqrt(y + 1) * 0.9), i = M.floor((u + j * 19) / 40), s = st(x + v * 11, y), f = fl(x, y), c = G.h(i, j, 8); if (M.sqrt(y + 1) * 0.9 - j < 0.05 || (u + j * 19) / 40 - i < 0.04) return INK; if (y < 3) return E[2]; return f < 0.2 ? INK : s > 0.86 ? (abs(u - 400) < 44 ? E[2] : W[2]) : c < 0.35 ? W[1] : c < 0.7 ? C[0] : P.stone[1]; }
  };
  // what hangs before the fire: chains, hooks, a blade or two, one great hammer. Outlines only, black, with a burnt edge
  function hung(kind, edge) {
    var w = 40, hh = 150; return sheet(w, hh, function (x, y) {
      var X = x - 20 + (fl(x, y) - 0.5) * 1.6, t = y, n;
      if (kind === 3) { if (t < 92) { n = t % 12; return abs(X) < (n < 8 ? 3 : 1.4) && !(n > 2 && n < 6 && abs(X) < 1.2) ? INK : 0; } if (t > 136) return 0; return abs(X) < 18 ? (X > 13 + fl(y, x) * 3 ? edge : INK) : 0; }
      if (t < 74) { n = t % 7; return abs(X) < (n < 5 ? 2 : 1) && !(n > 1 && n < 4 && abs(X) < 0.8) ? INK : 0; }
      t -= 74; if (kind === 0) n = t < 4 ? 8 : t < 58 ? 3.6 : 3.6 - (t - 58) * 0.4; else if (kind === 1) n = t < 8 ? 1.6 : t < 48 ? 6.5 + sin(t * 0.09) * 2 : 6 - (t - 48) * 0.7; else n = t < 20 ? 1.8 : t < 40 ? M.sqrt(M.max(0, 100 - (t - 30) * (t - 30))) * (X > 0 ? 1 : 0.15) : 0;
      return abs(X) < n ? (X > n - 1.6 && fl(x * 3, y) > 0.3 ? edge : INK) : 0;
    });
  }
  var HANG = [[-24, -118, 1, 0.34], [4, -150, 0, 0.42], [26, -176, 2, 0.3], [50, -196, 0, 0.36], [132, -190, 1, 0.34], [150, -132, 3, 0.52], [190, -124, 0, 0.42], [216, -150, 1, 0.34], [-52, -160, 0, 0.42]];
  function build(s) {
    var q = SET[s] = { wall: [], floor: [], hang: [] }, v;
    for (v = 0; v < 3; v++) (function (v) { q.wall.push(sheet(FW, UP, function (x, y) { return WALL[s](x - MG, y - UP, v); })); q.floor.push(sheet(FW + 200, DN, function (x, y) { return FLOOR[s](x - MG - 100, y, v); })); })(v);
    for (v = 0; v < 4; v++) q.hang.push(hung(v, s === 'soot' ? E[1] : s === 'cut' ? B[4] : E[2]));
    return q;
  }

  // ---------------------------------------------------------------- the fire: a sheet of tongues with torn sides, 16 drawings a second
  var FB = null, FQ = -1, FS = '';
  var HEATS = { soot: [Y[4], Y[3], E[3]], cut: [E[2], E[3], Y[4]], rust: [E[1], E[2], E[3]] };
  function fire(s, f, hot) {
    var w = 180, hh = 170, x, y, u, t = f / 16, k, q, n, c, col = HEATS[s], hi;
    if (!FB) { FB = { c: document.createElement('canvas') }; FB.c.width = w; FB.c.height = hh; FB.g = FB.c.getContext('2d'); FB.d = FB.g.createImageData(w, hh); FB.u = new Uint32Array(FB.d.data.buffer); }
    u = FB.u; u.fill(s === 'soot' ? 0 : abgr(s === 'cut' ? INK : E[0]));
    for (k = 0; k < 3; k++) { c = abgr(col[k]); hi = (s === 'soot' ? [66, 40, 18] : s === 'cut' ? [104, 62, 30] : [84, 54, 24])[k] * (1 + hot * 0.9);
      for (x = 0; x < w; x++) {
        q = 0.55 + 0.45 * sin(x * 0.11 + t * 2.3 + k * 2) * sin(x * 0.047 - t * 1.4 + k); q += 0.35 * (G.flake[((f * 3) & 127) * N + ((x >> 1) + k * 31 & 127)] / 256 - 0.5); n = hi * M.max(0.1, q);
        for (y = 0; y < n && y < hh; y++) { if (y > n * 0.45 && G.stroke[((y + f * 5) & 127) * N + ((x * 2 + k * 40) & 127)] < 256 * (y / n - 0.35)) continue; if (s === 'cut' && G.stroke[((y >> 2) + f * 7 & 127) * N + ((x * 3) & 127)] < 88) continue; u[(hh - 1 - y) * w + x] = c; }
      } }
    FB.g.putImageData(FB.d, 0, 0);
  }

  function make(s) {
    var A = { style: 1, tag: 'k', bounds: [-132, 312], walls: [null, null], mirror: false, hold: true, live: LIVE, stl: s };
    A.pal = [INK, P.night[1]].concat(E, Y, B, C, W, P.stone, P.steel);
    A.prime = function () { if (!SET[s]) build(s); }; A.warm = function () { A.prime(); return true; };
    A.back = function (g, t, cam, o) {
      var cx = cam && cam.x || 0, fy = o.floorY, v = M.floor(t * 6) % 3, q, i, x, a, z, f = M.floor(t * 16), S = R.Lens7.state(), fl_ = LIVE.flare || 0, jt = LIVE.jolt || 0; A.prime(); if (G.rush.k > 0) { G.smear(g, 180, fy, -cx * 3 - t * 900 * (G.rush.x || 0.2), [INK, E[0], E[1], E[2], Y[3], Y[5]]); if (R.Lens7.place) R.Lens7.place(true); return; } q = SET[s]; z = S.gl && !S.dead && S.sw > 90 ? 180 / S.sw : 1;
      if (f !== FQ || FS !== s) { FQ = f; FS = s; fire(s, f, fl_); }
      x = M.round(-cx * PW);
      if (s !== 'soot') g.drawImage(FB.c, x, fy - 4 - 170);
      g.drawImage(q.wall[v], x - MG, fy - UP);
      if (s === 'soot') g.drawImage(FB.c, 12, 0, 156, 170, x + 12, fy - 5 - 170, 156, 170);
      for (i = 0; i < HANG.length; i++) { a = HANG[i]; x = 90 + (a[0] - 90 - cx * a[3]) * (1 + (z - 1) * a[3]) + sin(t * (0.7 + a[3]) + i * 2) * 2.4 + sin(t * 27 + i) * jt * 3; if (x > -24 && x < 204) g.drawImage(q.hang[a[2]], M.round(x) - 20, fy + a[1] - 40 + M.round(sin(t * 31 + i) * jt)); }
      flakes(g, t, cx, fy, s, fl_);
      g.fillStyle = R.Pal.hex[INK]; g.fillRect(0, fy, 180, DN + 60); g.drawImage(q.floor[v], M.round(-cx * 0.9) - MG - 100, fy);
      if (R.Lens7.place) R.Lens7.place(true);
    };
    A.front = function (g, t, cam, o) { G.over(); };
    A.light = function (q, t, cx, fy) { q.flat = 1; q.pal = A.pal; };
    return A;
  }
  // burnt paper instead of sparks: lumps of two to five pixels that turn as they rise
  function flakes(g, t, cx, fy, s, hot) {
    var i, u, x, y, w, n = 16 + M.round(hot * 26); for (i = 0; i < n; i++) { u = (G.h(i, 1, 2) + t * (0.1 + G.h(i, 2, 2) * 0.16)) % 1; x = (G.h(i, 3, 2) * 240 + sin(t * 1.3 + i) * 12 - cx * 0.5 + 480) % 220 - 20; y = -12 - u * 190; w = 1 + M.floor(G.h(i, 4, 2) * 3.4 * abs(sin(t * 3 + i)));
      g.fillStyle = R.Pal.hex[s === 'soot' ? (i % 3 ? INK : E[2]) : i % 3 ? E[2] : Y[4]]; g.fillRect(M.floor(x), fy + M.floor(y), w, 1 + (i & 1)); }
  }
  R.Art.gritArena = { soot: make('soot'), cut: make('cut'), rust: make('rust') };
  G.arena = function (plain) { return G.style ? R.Art.gritArena[G.style] || plain : plain; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
