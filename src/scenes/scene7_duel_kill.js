// SHOW ME MY RIVAL - his last blow, when you lose (scene7_duel.js). He does the greatest thing that can be done with a sword, and you live.
//   S  one cut, down the middle of the world: your hood, the grass, the clouds, the sky. Behind it is the morning
//   G  you will not stay down. Seven swings, seven steps back, and at the seventh he drops his own sword to catch you
//   F  he runs past, and nothing has happened; only that he holds two swords
//   cut  for somebody who cut him while he was down: the same, without a word and without a sun
// The large pictures are painted here, over st.wild: whole units, flat colours, the field from behind his back (field) and three close ones.
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, Q = R.Pal.R7, hex = R.Pal.hex, N = Q.night, S = Q.steel, G = Q.gold, T = Q.teal, W = Q.wood, B = Q.bone, U = Q.patina, C = R.Pal.C;
  function noise(i) { var x = M.sin(i * 127.1 + 11.7) * 43758.5453; return x - M.floor(x); }
  function box(g, c, x, y, w, h) { if (w <= 0 || h <= 0) return; g.fillStyle = hex[c]; g.fillRect(M.round(x), M.round(y), M.round(w), M.round(h)); }
  function rowsOf(g, c, x, y, a) { for (var i = 0; i < a.length; i += 3) box(g, c, x + a[i], y, a[i + 1], a[i + 2]), y += a[i + 2]; }      // [from x, how wide, how many rows], one below the other
  // a flat shape with corners, a row at a time
  function poly(g, c, p, dx, dy) {
    var y, i, n = p.length, lo = 1e9, hi = -1e9, x, a, j; dx = dx || 0; dy = dy || 0; for (i = 1; i < n; i += 2) { lo = M.min(lo, p[i]); hi = M.max(hi, p[i]); } g.fillStyle = hex[c];
    for (y = M.round(lo); y < M.round(hi); y++) { a = []; for (i = 0; i < n; i += 2) { j = (i + 2) % n; if (p[i + 1] <= y + 0.5 !== p[j + 1] <= y + 0.5) a.push(p[i] + (y + 0.5 - p[i + 1]) * (p[j] - p[i]) / (p[j + 1] - p[i + 1])); } a.sort(function (q, r) { return q - r; }); for (i = 0; i + 1 < a.length; i += 2) { x = M.round(a[i] + dx); g.fillRect(x, y + dy, M.max(1, M.round(a[i + 1] + dx) - x), 1); } }
  }
  function disc(g, c, x, y, r, end) { var i, w; g.fillStyle = hex[c]; for (i = -r; i <= r && y + i < end; i++) { w = M.round(M.sqrt((r + 0.3) * (r + 0.3) - i * i)); g.fillRect(x - w, y + i, w * 2, 1); } }

  // two clips of the pair hold / held7, for hands without a sword
  if (R.Rig7 && R.Rig7.POSE) (function () {
    var A = R.Rig7, V = A.POSE.rival, P = A.POSE.player, free = {}, k; for (k in V.lookhands7[0]) if (k === 'in' || k === 'q' || k === 's' || k === 'l') free[k] = V.lookhands7[0][k];
    function bare(p) { var r = {}, i; for (i in p) r[i] = p[i]; for (i in free) r[i] = free[i]; return r; }
    A.clip('hold0', [150, 200, 300, 420, 420, 1200, 1200], { fast: 0.12, quiet: true, loop: true, loopFrom: 5 }); V.hold0 = V.hold.map(bare); P.hold0 = P.hold;
    A.clip('beside0', [500, 1500, 1500], { fast: 0.2, quiet: true, loop: true, loopFrom: 1 }); V.beside0 = [V.kneel[0], V.kneel[1], V.kneel[1]].map(bare); P.beside0 = P.kneel.slice(0, 2).concat([P.kneel[1]]);
  })();

  R.Duel7Kill = function (d) {
    var k = d.k, st = d.st, P = d.P, V = d.V, cam = d.cam, K = d.karma, sfx = d.sfx, clock = 0, o = {};
    function* run(sec, fn) { var t = 0; while (t < sec) { if (fn) fn(t / sec); clock += 1 / 60; yield 1 / 60; t += 1 / 60; } if (fn) fn(1); }
    function paint(fn) { st.wild = function (g, h) { g.save(); g.imageSmoothingEnabled = false; fn(g, h, M.floor(h / 2)); g.restore(); return true; }; }
    function clean() { st.wild = null; st.aux = null; cam.hold = null; cam.zf = 0; cam.fast = 6; k.dark(0); k.black(0); }
    function put(a, x) { k.halt(a); a.x = a.px = x; a.y = 0; a.hidden = false; }
    // a sword that nobody of the two is drawn with. Lying flat: hilt at x, y, the blade to the side s. up: it stands in the ground
    function sword(g, x, y, s, up) {
      x = M.round(x); y = M.round(y);
      if (up) { box(g, N[0], x - 1, y - 27, 4, 27); box(g, S[3], x, y - 18, 2, 18); box(g, S[5], x, y - 18, 1, 18); box(g, W[4], x - 3, y - 19, 8, 2); box(g, W[2], x, y - 26, 2, 7); return; }
      box(g, N[0], M.min(x, x + s * 33), y - 1, 33, 4); box(g, W[2], s > 0 ? x : x - 7, y, 7, 2); box(g, W[4], x + s * 8 - 1, y - 2, 2, 6); box(g, S[5], s > 0 ? x + 9 : x - 32, y, 23, 1); box(g, S[3], s > 0 ? x + 9 : x - 31, y + 1, 22, 1);
    }
    function carry(fn) { st.aux = { step: function () {}, draw: function (g, layer, fy, ox) { if (layer === 2) fn(g, fy, ox); } }; }

    // ---------------------------------------------------------------- the field from behind his back
    // o: wind (which drawing of the grass), drift (the clouds), lamp (which drawing of the lights), cut 0..1 the line on the ground, up 0..1 the line in the sky, open: half of how wide it is, night: there will be no morning
    var CL = [[14, 28, 52], [118, 46, 70], [52, 84, 84], [-10, 132, 58], [126, 150, 60]];
    function heaven(g, hz, half) {
      var c = o.night ? [N[0], N[0], N[1], N[1], T[0]] : [N[0], N[1], N[2], C.bruiseViolet, B[1]], i, q, x, s = o.open > 0 ? (half < 0 ? -o.open : o.open) : 0, y = [0, 0.22, 0.46, 0.72, 0.9, 1], a;
      g.save(); g.beginPath(); if (half < 0) g.rect(0, 0, 90 - o.open, hz); else g.rect(90 + o.open, 0, 90, hz); g.clip();
      for (i = 0; i < 5; i++) { a = M.round(hz * y[i]); box(g, c[i], -2, a, 184, hz * y[i + 1] - a + 1); if (i) { box(g, c[i], 20 + s + i * 9, a - 2, 46, 2); box(g, c[i], 104 + s - i * 7, a - 3, 58, 3); } }
      if (!o.night) for (i = 0; i < 9; i++) box(g, S[3], noise(i + 3) * 180 + s, noise(i + 40) * hz * 0.4, 1 + (i % 3 === 0), 1 + (i % 3 === 0));
      for (i = 0; i < 5; i++) { q = CL[i]; x = q[0] + s * 1.3 + M.floor(o.drift * (1 + i * 0.3)); c = o.night ? N[1] : i > 2 ? B[1] : N[2]; a = hz * q[1] / 210; box(g, c, x + 12, a - 6, q[2] * 0.4, 3); box(g, c, x + 5, a - 3, q[2] * 0.8, 3); box(g, c, x, a, q[2], 4); box(g, o.night ? N[1] : i > 2 ? B[2] : B[1], x + 8, a + 4, q[2] * 0.7, 1); }
      g.restore();
    }
    var SIXES = [18, 42, 63, 116, 139, 164];
    function field(g, h, body) {
      var hz = M.round(h * 0.56), i, j, y, x, w, u, n, c, z, day = o.open > 0;
      if (day) { box(g, G[5], 90 - o.open, 0, o.open * 2, hz); if (o.open > 5) { g.save(); g.beginPath(); g.rect(90 - o.open, 0, o.open * 2, hz); g.clip(); disc(g, G[4], 90, hz - 6, 30, hz); g.restore(); } }
      heaven(g, hz, -1); heaven(g, hz, 1);
      if (o.up > 0 && !day) box(g, B[5], 90, hz * (1 - o.up), 1, hz * o.up + 1);
      box(g, o.night ? T[0] : T[1], 0, hz, 180, h - hz); box(g, day ? G[4] : o.night ? T[1] : T[2], 0, hz - 1, 180, 1);
      // the six, with their lights
      for (i = 0; i < 6; i++) { if (o.gone > i) continue; x = SIXES[i] + (o.walk ? M.round(o.walk * (i < 3 ? 1 : 1)) : 0); y = hz - (o.walk ? M.min(4, M.floor(o.walk / 8)) * 0 : 0); box(g, N[0], x, y - 8, 3, 2); box(g, N[0], x - 1, y - 6, 5, 6); j = noise(i * 7 + o.lamp) > 0.4 ? 1 : 0; box(g, G[4], x + (i & 1 ? -4 : 5), y - 5 - j, 2, 2 + j); }
      // the light on the grass comes from the line, and is wider the nearer it is
      if (o.cut > 0) for (y = 0; y < (h - hz) * o.cut; y++) { n = o.cut < 1 || !day ? 0 : M.min(o.open, 40) * (0.7 + y / (h - hz) * 1.6); i = o.cut < 1 ? M.round((h - hz) * 0.32) - y : y; if (i < 0) continue; w = M.max(n ? 1 : 0, M.round(n)); if (n) box(g, W[4], 90 - w - noise(i) * 7, hz + i, w * 2 + noise(i) * 7 + noise(i + 50) * 7, 1); else box(g, B[5], 90, hz + i, 1, 1); }
      // the grass: rows that come nearer, every blade bent by the same wind
      for (i = 0; i < 13; i++) {
        z = i / 12; y = hz + 3 + M.round((h - hz) * M.pow(z, 1.7)); n = 26 - i; c = i > 8 ? N[0] : i > 4 ? T[0] : o.night ? N[1] : T[0];
        for (j = 0; j < n; j++) { x = (j + noise(i * 31 + j)) * 190 / n - 5; w = 2 + z * 17 * (0.5 + noise(i * 17 + j * 3)); if (i > 7 && x > 58 && x < 122) w *= 0.35; u = M.round((M.sin(o.wind * 0.9 + x * 0.05 + i) + 1) * (1 + z * 3)); if (o.cut > 0 && M.abs(x - 90) < 26 * o.cut) u = (x < 90 ? -1 : 1) * M.round(2 + z * 6); box(g, c, x, y - w * 0.5, 1 + (i > 6), w * 0.5 + 2); box(g, c, x + u * 0.5, y - w, 1, w * 0.5 + 1); }
      }
      if (body) body(g, h, hz);
    }
    // you, from the front, on your knees. And he, from behind; blade: 'up' it stands, 'down' it is over your head
    function you(g, x, y, open) {
      rowsOf(g, N[0], x, y - 21, [-3, 6, 1, -5, 10, 2, -6, 12, 7, -8, 16, 4, -10, 20, 5, -11, 22, 2]);
      rowsOf(g, W[3], x, y - 20, [-3, 6, 1, -4, 8, 2, -5, 10, 5]); rowsOf(g, W[2], x, y - 12, [-7, 14, 3, -9, 18, 6, -10, 20, 2]); box(g, W[1], x - 1, y - 9, 2, 8); box(g, W[4], x - 4, y - 19, 2, 6);
      box(g, N[0], x - 3, y - 17, 6, 6); box(g, open ? B[5] : B[3], x - 2, y - 16, 4, 4); box(g, N[0], x - 2, y - 15, 1, 1); box(g, N[0], x + 1, y - 15, 1, 1);
    }
    // since he has thrown off the cloak: the dark shirt under it, and bare arms
    function worn(c) { return V.open7 === null || V.open7 === undefined ? c : c === W[5] ? N[2] : c === W[4] ? N[1] : c === B[3] ? N[2] : c; }
    function he(g, x, y, blade, lit, step) {
      var e = N[0], dn = blade === 'down' ? 3 : 0;
      if (blade === 'up') { box(g, e, x - 2, y - 82, 4, 36); box(g, S[5], x - 1, y - 81, 1, 36); box(g, S[3], x, y - 80, 1, 35); }
      if (blade === 'down') { box(g, e, x - 1, y - 94, 3, 50); box(g, S[5], x, y - 95, 1, 50); box(g, S[3], x - 1, y - 66, 1, 20); }
      y += dn; rowsOf(g, e, x, y - 48, [-5, 10, 1, -6, 12, 8, -8, 16, 2, -11, 22, 4, -12, 24, 9, -11, 22, 12, -10, 20, 8, -7, 14, 4]);
      box(g, W[1], x - 5, y - 47, 10, 8); box(g, W[2], x - 4, y - 46, 5, 2); box(g, W[5], x - 3, y - 40, 6, 2); rowsOf(g, worn(B[3]), x, y - 38, [-7, 14, 2, -10, 20, 4]);
      rowsOf(g, worn(W[5]), x, y - 32, [-11, 22, 8, -10, 20, 12, -9, 18, 7]); [-7, -2, 4].forEach(function (q, i) { box(g, worn(W[4]), x + q, y - 31 + i * 2, 2, 24 - i * 3); }); if (lit) { box(g, B[5], x - 11, y - 36, 1, 26); box(g, B[5], x + 10, y - 36, 1, 26); }
      if (blade) { box(g, e, x - 14, y - 35, 4, 9); box(g, W[5], x - 13, y - 34, 3, 7); box(g, e, x + 10, y - 35, 4, 9); box(g, W[5], x + 10, y - 34, 3, 7); }
      box(g, W[1], x - 6 + (step ? 1 : 0), y - 5, 5, 4); box(g, B[4], x + 1 - (step ? 1 : 0), y - 5, 5, 4 + (step ? 1 : 0));
    }
    // ---------------------------------------------------------------- close: his face, and the blade before it. a: how far it shakes
    function blade(g, h, a) {
      var y = M.round(h * 0.2), x = 90, s = M.round(a), c = o.night;
      box(g, c ? N[0] : N[1], 0, 0, 180, h); box(g, c ? N[0] : N[2], 0, h * 0.3, 180, h * 0.2); box(g, c ? N[1] : C.bruiseViolet, 0, h * 0.5, 180, h * 0.5); box(g, c ? N[1] : C.bruiseViolet, 24, h * 0.5 - 4, 60, 4); box(g, T[0], 0, h * 0.72, 180, h);
      // shoulders, hood, hair; the half of him that is a mask, the half that is a face
      poly(g, N[0], [28, h, 34, y + 172, 56, y + 142, 124, y + 142, 146, y + 172, 154, h]); poly(g, worn(W[5]), [32, h, 37, y + 174, 58, y + 145, 122, y + 145, 143, y + 174, 150, h]); poly(g, worn(W[4]), [108, h, 112, y + 150, 124, y + 150, 143, y + 176, 150, h]); poly(g, worn(B[3]), [44, y + 176, 58, y + 143, 122, y + 143, 136, y + 176, 90, y + 206]);
      poly(g, N[0], [40, y + 60, 44, y + 18, 62, y - 2, 92, y - 8, 122, y, 138, y + 22, 141, y + 62, 134, y + 106, 112, y + 144, 90, y + 152, 68, y + 144, 46, y + 106]);
      poly(g, B[4], [47, y + 50, 90, y + 36, 90, y + 148, 70, y + 139, 51, y + 104]); poly(g, B[3], [47, y + 74, 54, y + 72, 58, y + 104, 76, y + 138, 70, y + 139, 51, y + 104]); poly(g, W[5], [90, y + 36, 134, y + 50, 129, y + 104, 110, y + 139, 90, y + 148]); poly(g, W[4], [128, y + 60, 134, y + 50, 129, y + 104, 110, y + 139, 104, y + 142, 120, y + 104]);
      poly(g, W[1], [43, y + 62, 46, y + 20, 63, y + 1, 92, y - 5, 120, y + 3, 135, y + 24, 138, y + 62, 128, y + 40, 116, y + 50, 104, y + 36, 88, y + 46, 74, y + 36, 58, y + 52, 50, y + 46]); poly(g, W[2], [58, y + 14, 74, y + 4, 96, y + 2, 80, y + 12, 66, y + 26]);
      box(g, N[0], 55, y + 71, 18, 7); box(g, N[0], 51, y + 74, 4, 3); box(g, N[0], 64, y + 78, 2, 30); box(g, B[5], 64, y + 72, 3, 3);      // the mask: a slit, and the crack under it
      box(g, W[1], 106, y + 64, 20, 3); box(g, B[5], 108, y + 72, 15, 6); box(g, N[0], 112, y + 71, 6, 7); box(g, B[5], 113, y + 72, 2, 2); box(g, W[2], 106, y + 70, 18, 2); box(g, W[2], 106, y + 122, 12, 2);
      // the blade, upright, and you in it
      g.save(); g.translate(s, 0); poly(g, N[0], [74, h - 66, 74, 26, 90, 2, 106, 26, 106, h - 66]); poly(g, S[3], [76, h - 66, 76, 27, 90, 5, 104, 27, 104, h - 66]); poly(g, S[5], [76, h - 66, 76, 27, 90, 5, 90, h - 66]); box(g, S[1], 101, 27, 3, h - 94);
      g.save(); g.beginPath(); g.rect(76, h * 0.5, 28, 60); g.clip(); box(g, c ? N[1] : S[1], 76, h * 0.5, 28, 60); box(g, c ? N[0] : B[2], 76, h * 0.5, 28, 34); you(g, 90 - s * 2, M.round(h * 0.5) + 48); box(g, T[0], 76, h * 0.5 + 48, 28, 12); g.restore(); box(g, S[5], 76, h * 0.5 - 2, 28, 2); box(g, S[5], 76, h * 0.5 + 60, 28, 2);
      box(g, N[0], 56, h - 68, 68, 12); box(g, W[4], 58, h - 66, 64, 8); box(g, W[5], 58, h - 66, 64, 2);
      box(g, N[0], 64, h - 57, 52, 60); box(g, B[4], 66, h - 55, 48, 55); for (i = 0; i < 4; i++) { box(g, B[3], 66, h - 45 + i * 12, 48, 2); box(g, N[0], 66, h - 43 + i * 12, 48, 1); } g.restore(); var i;
    }
    // ---------------------------------------------------------------- close: you. part 0..1: the hood comes open; steel: the point over your forehead; ray: half of how wide the light on your face is; eyes 0 shut 1 open
    function face(g, h, part, steel, ray, eyes) {
      var y = M.round(h * 0.42), i, p = M.round(part * 9) / 9, q = p * p, L, H = o.night;
      box(g, ray > 20 ? T[1] : N[1], 0, 0, 180, h); box(g, T[0], 0, h * 0.5, 180, h); for (i = 0; i < 24; i++) poly(g, N[0], [i * 8 - 4, h, i * 8 + (noise(i) * 12 - 6), h * (0.6 + noise(i + 9) * 0.2), i * 8 + 5, h]);
      // shoulders and coat
      poly(g, N[0], [4, h, 16, y + 128, 50, y + 98, 130, y + 98, 164, y + 128, 176, h]); poly(g, N[2], [9, h, 20, y + 130, 52, y + 102, 128, y + 102, 160, y + 130, 171, h]); poly(g, N[1], [72, y + 100, 108, y + 100, 118, h, 62, h]);
      // the inside of the hood, hair, the mask
      if (p < 0.5) poly(g, W[1], [38, y + 40, 48, y - 26, 90, y - 52, 132, y - 26, 142, y + 40, 128, y + 110, 52, y + 110]);
      poly(g, N[0], [47, y + 30, 51, y - 6, 64, y - 26, 82, y - 34, 98, y - 34, 116, y - 26, 129, y - 6, 133, y + 30, 126, y + 70, 110, y + 98, 98, y + 106, 82, y + 106, 70, y + 98, 54, y + 70]); if (p > 0.3) { poly(g, W[1], [49, y + 34, 53, y - 5, 66, y - 24, 83, y - 31, 97, y - 31, 114, y - 24, 127, y - 5, 131, y + 34, 122, y + 12, 112, y + 16, 100, y + 4, 90, y + 14, 78, y + 4, 68, y + 18, 58, y + 12]); poly(g, W[2], [60, y - 4, 72, y - 18, 86, y - 25, 78, y - 10, 66, y + 6]); }
      poly(g, B[3], [56, y + 24, 65, y + 2, 90, y - 6, 115, y + 2, 124, y + 24, 122, y + 62, 108, y + 92, 98, y + 100, 82, y + 100, 72, y + 92, 58, y + 62]); poly(g, B[2], [108, y, 115, y + 2, 124, y + 24, 122, y + 62, 108, y + 92, 98, y + 100, 94, y + 100, 110, y + 74, 114, y + 24]);
      if (ray > 0) { L = [56, y + 24, 65, y + 2, 90, y - 6, 115, y + 2, 124, y + 24, 122, y + 62, 108, y + 92, 98, y + 100, 82, y + 100, 72, y + 92, 58, y + 62]; g.save(); g.beginPath(); g.rect(90 - ray, 0, ray * 2, h); g.clip(); poly(g, B[5], L); poly(g, N[3] || N[2], [9, h, 20, y + 130, 52, y + 102, 128, y + 102, 160, y + 130, 171, h]); poly(g, W[4], [58, y + 6, 66, y - 16, 84, y - 28, 100, y - 28, 114, y - 18, 122, y + 4, 112, y + 6, 100, y - 8, 90, y + 4, 78, y - 6, 68, y + 8]); g.restore(); }
      [62, 100].forEach(function (x, n) { var e = n ? 1 : 0; if (!eyes) { box(g, N[0], x + 1, y + 38, 16, 2); box(g, N[0], n ? x + 15 : x, y + 36, 3, 2); return; } rowsOf(g, N[0], x, y + 31, [4, 10, 2, 1, 16, 3, 0, 18, 4, 2, 14, 2]); box(g, ray > 20 ? W[5] : B[2], x + 6 + e, y + 34, 5, 5); box(g, B[5], x + 6 + e, y + 34, 2, 2); }); box(g, ray > 20 ? B[3] : B[2], 91, y + 44, 3, 18); box(g, B[1], 88, y + 62, 5, 2); box(g, B[1], 81, y + 78, 18, 2);
      // the hood itself, in two halves, each with its own weight
      if (p < 1) [-1, 1].forEach(function (s) {
        var a = s < 0 ? 0 : 180, f = function (x) { return s < 0 ? x : 180 - x; }, dx = s * M.round(q * 34 + p * 12), dy = M.round(q * p * 210), e = p * 26;
        poly(g, N[0], [f(90), y - 66 + e * 0.4, f(60 - e), y - 56 + e, f(34 - e), y - 10 + e, f(28 - e), y + 50, f(40), y + 122, f(66), y + 116, f(50), y + 72, f(50), y + 20, f(62), y - 12, f(90), y - 24 + e * 0.6], dx, dy); poly(g, s < 0 ? W[4] : W[3], [f(90), y - 62 + e * 0.4, f(62 - e), y - 52 + e, f(38 - e), y - 8 + e, f(32 - e), y + 50, f(43), y + 118, f(60), y + 112, f(46), y + 72, f(46), y + 18, f(59), y - 16, f(90), y - 29 + e * 0.6], dx, dy); a = a;
        poly(g, W[2], [f(48 - e), y - 12 + e, f(54 - e), y - 18 + e, f(44), y + 60, f(50), y + 108, f(43), y + 100, f(37), y + 50], dx, dy);
      });
      if (p === 1) [-1, 1].forEach(function (a) { var f = function (x) { return a < 0 ? x : 180 - x; }; poly(g, N[0], [f(18), y + 124, f(30), y + 108, f(56), y + 92, f(66), y + 100, f(60), y + 116, f(40), y + 128, f(28), y + 150, f(16), y + 146]); poly(g, a < 0 ? W[4] : W[3], [f(21), y + 126, f(32), y + 111, f(56), y + 95, f(63), y + 101, f(57), y + 113, f(38), y + 124, f(26), y + 146, f(19), y + 143]); poly(g, W[2], [f(30), y + 124, f(40), y + 114, f(58), y + 104, f(56), y + 112, f(38), y + 122]); });
      if (p < 1 && part > 0) box(g, N[0], 90, y - 70, 1, 40);
      // a finger over the forehead
      if (steel) { poly(g, N[0], [78, -4, 102, -4, 102, y - 44, 90, y - 18, 78, y - 44]); poly(g, S[5], [80, -4, 90, -4, 90, y - 22, 80, y - 45]); poly(g, S[3], [90, -4, 100, -4, 100, y - 45, 90, y - 22]); }
    }
    // ---------------------------------------------------------------- close: your sword on his hand. u: how far the cloth has come, turn: he has turned the hilt to you, take: your fingers
    function wipe(g, h, u, turn, take) {
      var y = M.round(h * 0.5), x, i, s = turn ? -1 : 1, X = function (a) { return turn ? 180 - a : a; }, F = function (c, a, b, w, q) { box(g, c, turn ? 180 - a - w : a, b, w, q); };
      box(g, G[5], 0, 0, 180, h); box(g, G[4], 0, h * 0.3, 180, h * 0.12); box(g, W[5], 0, h * 0.42, 180, h); box(g, T[1], 0, h * 0.72, 180, h); for (i = 0; i < 20; i++) poly(g, T[0], [i * 10 - 6, h, i * 10 + 6, h * (0.72 + noise(i + 4) * 0.1), i * 10 + 6, h]);
      if (!turn) { poly(g, N[0], [118, h, 104, y + 46, 116, y + 22, 180, y + 10, 180, h]); poly(g, W[5], [122, h, 108, y + 47, 118, y + 25, 180, y + 13, 180, h]); poly(g, W[4], [140, h, 134, y + 40, 146, y + 26, 158, y + 24, 152, h]); }
      F(N[0], -10, y - 8, 150, 16); F(S[3], -8, y - 6, 146, 12); F(S[4], -8, y - 6, 146, 5); if (!turn) for (i = 0; i < 26; i++) { x = noise(i) * 128; if (x < 128 - u * 140) box(g, i % 3 ? T[1] : W[3], x, y - 5 + noise(i + 30) * 8, 4 + noise(i + 60) * 7, 2); }
      F(S[5], M.max(-8, 130 - u * 140), y - 6, M.min(146, u * 140), 4);
      F(N[0], 136, y - 20, 9, 40); F(W[4], 138, y - 18, 5, 36); F(N[0], 145, y - 7, 40, 14); F(W[2], 145, y - 5, 40, 10); for (i = 0; i < 5; i++) F(W[4], 148 + i * 8, y - 5, 3, 10);
      function hand(px, py, c, c2, up) { rowsOf(g, N[0], px, py - 12, [-20, 40, 2, -23, 46, 22, -20, 40, 8]); rowsOf(g, c, px, py - 10, [-18, 36, 2, -21, 42, 18, -18, 36, 8]); for (var j = 0; j < 3; j++) box(g, N[0], px - 11 + j * 11, py - 10, 1, up ? 18 : 14); box(g, c2, px - 20, py + 10, 38, 4); }
      if (!turn) { x = 128 - u * 134; box(g, N[0], x - 19, y - 17, 38, 32); box(g, B[4], x - 17, y - 15, 34, 28); box(g, B[3], x - 17, y + 6, 34, 7); hand(x, y - 22, W[5], W[4], 0); poly(g, B[4], [x - 24, 0, x + 6, 0, x + 17, y - 34, x - 17, y - 34]); box(g, B[3], x - 14, y - 60, 28, 3); box(g, B[3], x - 13, y - 48, 28, 3); }
      else { hand(150, y + 14, W[5], W[4], 1); poly(g, B[4], [134, y + 28, 166, y + 28, 180, h, 142, h]); box(g, B[3], 138, y + 44, 32, 3); box(g, B[3], 140, y + 60, 36, 3); if (take > 0) { x = -26 + take * 48; poly(g, N[0], [-10, y + 44, x - 10, y + 16, x + 8, y + 4, x - 8, y - 14, -10, y + 6]); poly(g, N[2], [-10, y + 40, x - 12, y + 13, x + 2, y + 4, x - 10, y - 10, -10, y + 10]); hand(x, y + 2, W[3], W[2], 0); } }
      s = s; X = X;
    }

    // ================================================================ STRIKE
    function* strike() {
      var y = 0, u, i, t;
      o = { wind: 0, drift: 0, lamp: 0, cut: 0, up: 0, open: 0 }; K.trust = 0.3; K.snap = true;
      put(P, 66); put(V, 142); k.face(P); k.face(V); st.top = 'r'; cam.fast = 3; cam.hold = 90; cam.zf = 1.3; k.play(P, 'kneel', 0.4, 0, 1); k.play(V, 'stand'); sfx('clank', { pitch: 0.6, vol: 0.5 });
      yield 0.4; t = k.walk(V, 108); for (i = 0; i < 2; i++) { sfx('step', { pitch: 0.7, vol: 0.6 }); yield t / 2; } k.play(V, 'guard', 0.5, 0, 1); yield 0.6;
      // he sets the blade upright, and waits until it has stopped shaking
      u = 0; paint(function (g, h) { blade(g, h, y); }); d.music(null, 1.2); sfx('draw', { pitch: 0.6, vol: 0.8 });
      yield* run(2.5, function (q) { y = q > 0.72 ? 0 : M.sin(M.floor(clock * 20) * 2.1) * 3.4 * (1 - q / 0.72); if (q < 0.7 && M.floor(q * 24) > u) { u = M.floor(q * 24); sfx('tick', { pitch: 1.6 - q, vol: 0.35 * (1 - q) }); } });
      yield 0.5;
      // and the whole field waits too: first the lights, then the clouds, then the grass
      paint(function (g, h) { field(g, h, function (g2, h2, hz) { you(g2, 90, hz + 26); he(g2, 90, M.round(h2 * 0.88), 'up'); }); }); sfx('gust', { pitch: 0.8, vol: 0.5 });
      yield* run(3, function (q) { if (q < 0.42) o.lamp = M.floor(clock * 6); if (q < 0.62) o.drift = M.floor(q * 10); if (q < 0.8) o.wind = M.floor(clock * 8) * (q < 0.6 ? 1 : 0.5); });
      sfx('silence', { vol: 0.6 }); yield 1;
      // one cut, one drawing
      paint(function (g, h) { var hz = M.round(h * 0.56); box(g, B[5], 0, 0, 180, h); box(g, N[0], 0, hz, 88, 1); box(g, N[0], 93, hz, 90, 1); you(g, 90, hz + 26); he(g, 90, M.round(h * 0.88), 'down'); box(g, N[0], 89, 0, 3, h); }); sfx('cut_big', { pitch: 1.1 }); d.buzz(40); yield 0.05;
      paint(function (g, h) { field(g, h, function (g2, h2, hz) { you(g2, 90, hz + 26); he(g2, 90, M.round(h2 * 0.88), 'down'); }); }); yield 2;
      // your hood
      var part = 0, eye = 0, ray = 0; paint(function (g, h) { face(g, h, part, true, ray, eye); }); yield 1; part = 0.01; sfx('string', { pitch: 1.5, vol: 0.5 }); yield 0.6;
      sfx('whoosh_f', { pitch: 0.6, vol: 0.4 }); yield* run(0.85, function (q) { part = 0.1 + q * 0.9; }); part = 1; sfx('step', { pitch: 0.5, vol: 0.4 }); yield 0.3; eye = 1; sfx('tick', { vol: 0.5 }); yield 1;
      // and behind you it goes on
      paint(function (g, h) { field(g, h, function (g2, h2, hz) { you(g2, 90, hz + 26, true); he(g2, 90, M.round(h2 * 0.88), 'down', o.open > 8); }); }); yield 0.35;
      sfx('whoosh_s', { pitch: 0.7 }); yield* run(0.4, function (q) { o.cut = q * 0.99; }); yield 0.25; sfx('cut_big', { pitch: 0.8, vol: 0.7 }); yield* run(0.24, function (q) { o.up = q; }); yield 0.7;
      sfx('big_bell', { pitch: 0.7 }); d.music('altar1', 2); d.buzz([60, 40, 120]); o.cut = 1; yield* run(2.4, function (q) { o.open = q < 0.04 ? 1 : q < 0.08 ? 3 : M.round(3 + 58 * k.eOut((q - 0.08) / 0.92)); o.wind = M.floor(clock * 8); o.lamp = M.floor(clock * 6); }); yield 0.5;
      // it falls on your face
      ray = 1; eye = 0; paint(function (g, h) { face(g, h, 1, false, ray, eye); }); yield* run(0.9, function (q) { ray = M.round(1 + 60 * q * q); }); eye = 1; yield 0.8;
      // he wipes your sword, and gives it to you hilt first
      var w = 0, turn = 0, take = 0; paint(function (g, h) { wipe(g, h, w, turn, take); }); sfx('draw', { pitch: 1.3, vol: 0.5 }); yield* run(1.1, function (q) { w = k.eIO(q); }); yield 0.2; turn = 1; sfx('clank', { pitch: 1.4, vol: 0.4 }); yield 0.7; sfx('step', { pitch: 0.8, vol: 0.4 }); yield* run(0.5, function (q) { take = k.eOut(q); }); sfx('bell', { pitch: 1, vol: 0.5 }); yield 0.7;
      gift(0.92); yield 1.5;
    }
    // the picture it ends with: your sword on his open hand, the hilt to you
    function gift(trust) {
      clean(); K.trust = trust; K.snap = true; put(P, 68); put(V, 112); k.face(P); k.face(V); st.top = 'p'; k.play(P, 'lookhands7', 0.5, 0, 2); k.play(V, 'offhand', 0.4, 0, 1); cam.fast = 99; cam.hold = 92; cam.zf = 1.6;
      carry(function (g, fy, ox) { sword(g, 79 - ox, fy - 20, 1); });
    }

    // ================================================================ GUARD
    var SW = ['strike', 'slash2', 'thrust', 'strike', 'slash2', 'strike'], LEAD = [0.1, 0.12, 0.13, 0.2, 0.28, 0.4], REST = [0.32, 0.4, 0.55, 0.8, 1, 1.3];
    function* guard() {
      var i, x, t; K.trust = 0.25; K.snap = true; put(P, 40); put(V, 82); k.face(P); k.face(V); st.top = 'p'; cam.fast = 4; cam.hold = 70; cam.zf = 1.4; k.play(P, 'kneel', 0.2, 0, 1); k.play(V, 'guard', 0.3, 0, 1); yield 1; K.snap = false;
      sfx('step', { pitch: 0.8 }); k.play(P, 'rise', 0.6); yield 0.75;
      for (i = 0; i < 6; i++) {
        x = V.x - (i < 3 ? 36 : 35); k.play(P, 'tell_S', LEAD[i] * 1.6, i > 3 ? 1 : 0, 3); yield LEAD[i] * 1.6 + (i > 3 ? 0.25 : 0.06); k.cut(P, SW[i], LEAD[i]); k.go(P, x, LEAD[i], k.eIn); sfx('whoosh_s', { pitch: 1 - i * 0.07, vol: 0.8 - i * 0.1 }); yield LEAD[i];
        k.play(V, 'parry', 0.2, 0, 1); sfx('clash_g', { pitch: 1.1 - i * 0.08, vol: 1 - i * 0.13 }); if (i < 4) k.spark(x + 20, -30, 9 - i * 2, 0, 1.2, 120, 21, 10); k.hold(0.1 - i * 0.012); k.shake(4 - i * 0.6); d.buzz(30 - i * 4);
        k.go(V, V.x + 16 - i, 0.34 + i * 0.05, k.eOut); sfx('step', { pitch: 0.7, vol: 0.5 }); yield 0.2; k.play(V, 'guard', 0.25, 0, 1); K.trust = 0.25 + (i + 1) * 0.1; cam.hold = (P.x + V.x) / 2 + 6; cam.fast = i === 2 ? 99 : 4; cam.zf = [1.4, 1.5, 1, 1.05, 1.7, 1.8][i]; if (i === 4) { k.play(P, 'kneel', 0.3, 0, 1); sfx('clank', { pitch: 0.6, vol: 0.6 }); yield 0.9; k.play(P, 'rise', 0.9); yield 0.9; } else if (i > 1) { k.play(P, 'stagger', 0.4); yield 0.3; k.play(P, 'low', 0.3); }
        yield REST[i] * 0.8;
      }
      // the seventh does not arrive
      cam.zf = 1.9; k.play(P, 'tell_S', 0.9, 1, 3); yield 1.15; k.cut(P, 'slash2', 0.5); k.go(P, P.x + 6, 0.5, k.eIO); sfx('whoosh_f', { pitch: 0.6, vol: 0.4 }); yield 0.42; k.play(P, 'stagger', 0.5); k.go(P, P.x + 5, 0.4, k.eOut); yield 0.12;
      var sx = V.x + 12, sy = -26, land = false; k.play(V, 'lookhands7', 0.1, 0, 1); carry(function (g, fy, ox) { sword(g, sx - ox, fy + sy, 1); }); sfx('dash', { vol: 0.6 }); k.dashTo(V, P.x + 21, 0.2, k.eIn);
      yield* run(0.2, function (q) { sy = -26 + 26 * q * q; sx += 0.3; }); land = true; sy = 1; sfx('clang', { pitch: 0.7, vol: 0.8 }); d.buzz(40);
      cam.fast = 4; k.pair(V, P, 'hold0', 'held7', 21); k.hold(0.08); sfx('step', { pitch: 0.5 }); cam.hold = P.x + 8; yield 3.1; sfx('bell', { pitch: 0.8, vol: 0.5 }); K.trust = 0.92; yield 0.9;
      // one knee, and something to hold on to
      k.go(V, P.x + 30, 0.6, k.eIO); k.play(V, 'beside0', 0.6); k.play(P, 'offer', 0.7, 0, 1); yield 0.9; k.play(P, 'kneel', 0.5, 0, 1); sfx('clank', { pitch: 0.7, vol: 0.7 }); sfx('land', { vol: 0.4 }); yield 1.4;
      cam.fast = 1.5; cam.zf = 1.6; yield 3; land = land; t = 0;
    }

    // ================================================================ FEINT
    function* feint() {
      var q, i, t, open = 0, tilt = 0, up = 0; K.trust = 0.45; K.snap = true;
      put(P, 78); put(V, 172); k.face(P); k.face(V); st.top = 'r'; cam.fast = 3; cam.hold = 100; cam.zf = 1; k.play(P, 'guard', 0.4, 0, 1); k.play(V, 'stand'); yield 0.6; k.play(V, 'dash', 0.5, 0, 1); sfx('draw', { pitch: 0.7, vol: 0.6 }); d.music(null, 1); yield 0.9;
      k.play(V, 'sprint'); V.trail = 0.3; sfx('dash'); k.go(V, 106, 0.32, k.eIn); yield 0.32; k.cut(V, 'iaidraw', 0.05); k.go(V, 26, 0.16, k.eOut); sfx('whoosh_s', { pitch: 0.8 }); yield 0.05; k.silhouette(5); k.hold(0.1); d.buzz(20); yield 0.12;
      // your hand is shut, and you have not looked at it yet
      k.play(P, 'lookhands7', 0.1, 0, 1); P.flip = false; yield 0.9; k.play(V, 'stand'); V.flip = true; cam.hold = 60; cam.zf = 1.4; yield 1.3; k.play(P, 'lookhands7'); sfx('step', { pitch: 1.2, vol: 0.4 }); yield 1.3;
      paint(function (g, h) { fist(g, h, open); }); yield 1; for (i = 1; i < 4; i++) { open = i; sfx('tick', { pitch: 1 - i * 0.1, vol: 0.4 }); yield 0.16; } yield 1.3;
      // somebody far away has seen it
      paint(function (g, h) { crowd(g, h, tilt); }); sfx('gust', { vol: 0.4 }); yield 1.2; tilt = 1; yield 0.09; tilt = 2; sfx('string', { pitch: 1.2, vol: 0.35 }); yield 1.4;
      // and there he stands, with two
      o = { wind: 0, drift: 0, lamp: 0, cut: 0, up: 0, open: 0 }; paint(function (g, h) { o.wind = M.floor(clock * 8); field(g, h, function (g2, h2, hz) { var y = hz + 58; he(g2, 90, y, null); [-1, 1].forEach(function (s) { box(g2, N[0], 88 + s * 14, y - 24, 4, 34); box(g2, S[5], 89 + s * 14, y - 18, 1, 27); box(g2, S[3], 90 + s * 14, y - 18, 1, 26); box(g2, s < 0 ? W[4] : S[1], 86 + s * 14, y - 20, 8, 2); }); behind(g2, 90, M.round(h2 * 0.97)); }); }); sfx('bell', { pitch: 0.8, vol: 0.5 }); yield* run(2.8);
      // he weighs it, nods, and gives it back
      clean(); K.trust = 0.7; put(P, 78); put(V, 34); P.flip = true; V.flip = false; st.top = 'r'; k.play(P, 'lookhands7', 0.1, 0, 0); k.play(V, 'lookhands7', 0.4, 0, 2); cam.fast = 99; cam.hold = 58; cam.zf = 1.6; carry(function (g, fy, ox) { sword(g, V.x + 36 - ox, fy - 33 + up, -1); }); d.music('altar1', 2); yield 0.9; cam.fast = 3;
      for (i = 0; i < 2; i++) { up = -2; yield 0.1; up = -3; yield 0.16; up = -1; yield 0.08; up = 1; sfx('clank', { pitch: 1.5, vol: 0.25 }); yield 0.2; up = 0; yield 0.4; }
      K.trust = 0.92; k.play(V, 'offhand', 0.5, 0, 1); sfx('step', { pitch: 0.7, vol: 0.5 }); yield* run(0.4, function (u) { up = 13 * k.eIO(u); }); k.play(P, 'lookhands7', 0.6, 0, 2); yield 0.8; sfx('bell', { pitch: 1, vol: 0.5 }); yield 1.9; q = t = 0;
    }
    // your hand. open: 0 shut .. 3 there is nothing in it
    function fist(g, h, n) {
      var y = M.round(h * 0.5), i, a = [0, 10, 22, 34][n], c = W[3];
      box(g, N[1], 0, 0, 180, h); box(g, C.bruiseViolet, 0, h * 0.3, 180, h * 0.2); box(g, B[1], 0, h * 0.42, 180, h * 0.1); box(g, T[1], 0, h * 0.52, 180, h); for (i = 0; i < 22; i++) poly(g, N[0], [i * 9 - 6, h, i * 9 + 5 + noise(i) * 6, h * (0.68 + noise(i + 4) * 0.14), i * 9 + 5, h]);
      poly(g, N[0], [-4, y + 62, 58, y + 26, 74, y + 56, 20, y + 106, -4, y + 120]); poly(g, N[2], [-4, y + 66, 57, y + 30, 70, y + 55, 18, y + 101, -4, y + 114]); poly(g, W[2], [44, y + 34, 60, y + 25, 78, y + 55, 64, y + 68]);
      poly(g, N[0], [54, y + 30, 64, y - 4, 88, y - 18, 116, y - 14, 128, y + 8, 122, y + 40, 96, y + 58, 72, y + 58]); poly(g, c, [57, y + 30, 66, y - 1, 89, y - 15, 114, y - 11, 125, y + 9, 119, y + 38, 95, y + 55, 74, y + 55]);
      if (n > 1) poly(g, W[4], [70, y + 24, 78, y + 2, 98, y - 6, 114, y + 2, 114, y + 26, 94, y + 42, 78, y + 42]);
      for (i = 0; i < 4; i++) { var x = 76 + i * 14, k0 = y - 12 + M.abs(i - 1.5) * 3; if (n < 2) { poly(g, N[0], [x - 7, k0 - 3 - a, x + 8, k0 - 3 - a, x + 9, k0 + 32 - a, x - 6, k0 + 32 - a]); poly(g, i & 1 ? c : W[4], [x - 5, k0 - 1 - a, x + 6, k0 - 1 - a, x + 7, k0 + 30 - a, x - 4, k0 + 30 - a]); box(g, W[2], x - 4, k0 + 22 - a, 10, 2); } else { poly(g, N[0], [x - 8, k0 + 8, x - 7 + (i - 1.5) * a * 0.3, k0 + 2 - a, x - 3 + (i - 1.5) * a * 0.3, k0 - 3 - a, x + 4 + (i - 1.5) * a * 0.3, k0 - 3 - a, x + 8 + (i - 1.5) * a * 0.3, k0 + 2 - a, x + 9, k0 + 8]); poly(g, c, [x - 6, k0 + 9, x - 5 + (i - 1.5) * a * 0.3, k0 + 3 - a, x - 2 + (i - 1.5) * a * 0.3, k0 - 1 - a, x + 3 + (i - 1.5) * a * 0.3, k0 - 1 - a, x + 6 + (i - 1.5) * a * 0.3, k0 + 3 - a, x + 7, k0 + 9]); } }
      if (n < 2) { poly(g, N[0], [62, y + 22, 74, y + 12, 104, y + 22, 106, y + 36, 76, y + 38]); poly(g, W[4], [66, y + 24, 76, y + 15, 102, y + 25, 103, y + 33, 78, y + 35]); } else { poly(g, N[0], [58, y + 34, 54, y + 2, 44, y - 12 - a * 0.4, 54, y - 18 - a * 0.4, 72, y + 10]); poly(g, W[4], [60, y + 32, 57, y + 2, 48, y - 11 - a * 0.4, 54, y - 14 - a * 0.4, 69, y + 11]); }
    }
    // three of the six, as near as they will ever be. n: how far the one in the middle has tilted his head
    function crowd(g, h, n) {
      var hz = M.round(h * 0.62), i, x, y, w, t, j = noise(M.floor(clock * 6)) > 0.4 ? 1 : 0; box(g, C.bruiseViolet, 0, 0, 180, h); box(g, B[1], 0, h * 0.2, 180, h); box(g, B[1], 30, h * 0.2 - 3, 80, 3); box(g, B[2], 0, h * 0.4, 180, h); box(g, B[2], 84, h * 0.4 - 4, 70, 4); box(g, C.ember, 0, h * 0.54, 180, h); box(g, T[1], 0, hz, 180, h);
      for (i = 0; i < 3; i++) {
        x = [28, 92, 154][i]; y = hz + 34 + (i === 1 ? 10 : 0); w = [13, 11, 16][i]; t = i === 1 ? n : 0;
        poly(g, N[0], [x - w, y - 78, x - 5, y - 88, x + 5, y - 88, x + w, y - 78, x + w + 4, y, x - w - 4, y]); disc(g, N[0], x + t * 4, y - 100 + t * 2, i === 2 ? 11 : 10, h); box(g, N[0], x - 4 + t, y - 92, 8, 8); if (i === 1) poly(g, N[0], [x - 11 + t * 5, y - 101 - t * 2, x + t * 7, y - 116 + t, x + 11 + t * 4, y - 98 + t * 4]);
        box(g, N[0], x + w, y - 74, 5, 34); box(g, N[0], x + w + 1, y - 44, 9, 3); box(g, N[0], x + w + 2, y - 41, 11, 14); box(g, G[4], x + w + 4, y - 38 - j, 7, 9 + j); box(g, B[5], x + w + 6, y - 35 - j, 3, 5);
      }
      for (i = 0; i < 40; i++) { x = i * 5 - 6; w = 16 + noise(i) * 30; poly(g, i & 1 ? T[0] : N[0], [x, h, x + M.sin(clock * 2 + i) * 3 + 5, hz + 40 - w * 0.4, x + 8, h]); } box(g, N[0], 0, hz + 78, 180, h);
    }
    // you from behind, near; and you where you lie
    function behind(g, x, y) { rowsOf(g, N[0], x, y - 42, [-5, 10, 2, -9, 18, 4, -11, 22, 14, -16, 32, 4, -19, 38, 24]); rowsOf(g, W[3], x, y - 40, [-5, 10, 2, -8, 16, 4, -9, 18, 12]); rowsOf(g, W[2], x, y - 21, [-14, 28, 4, -17, 34, 20]); box(g, W[4], x - 7, y - 36, 4, 12); [-10, -1, 8].forEach(function (q) { box(g, W[1], x + q, y - 16, 2, 16); }); }
    function lies(g, x, y, sw) {
      rowsOf(g, N[0], x, y - 14, [-19, 10, 1, -22, 17, 2, -24, 34, 3, -25, 44, 3, -26, 52, 5]); rowsOf(g, W[3], x, y - 13, [-18, 8, 2, -21, 15, 4, -23, 17, 5]); rowsOf(g, W[4], x, y - 13, [-17, 5, 1, -20, 5, 2]);
      rowsOf(g, W[2], x, y - 10, [-5, 14, 3, -6, 23, 5]); rowsOf(g, W[1], x, y - 9, [2, 2, 7]); box(g, N[2], x + 10, y - 5, 9, 3); box(g, W[4], x + 19, y - 5, 6, 3); box(g, W[3], x - 2, y - 3, 14, 2); box(g, W[5], x + 12, y - 3, 4, 2); if (sw) sword(g, x + 34, y - 2, 1);
    }

    // ================================================================ what you taught him
    function* cutdown() {
      var i, t, w = 0; K.trust = 0; K.broken = 9; K.snap = true; d.music(null, 0.8);
      put(P, 66); put(V, 142); k.face(P); k.face(V); st.top = 'r'; cam.fast = 3; cam.hold = 90; cam.zf = 1.2; k.play(P, 'kneel', 0.4, 0, 1); k.play(V, 'stand'); sfx('clank', { pitch: 0.6, vol: 0.5 }); yield 0.9;
      t = k.walk(V, 104); for (i = 0; i < 2; i++) { sfx('step', { pitch: 0.6, vol: 0.6 }); yield t / 2; } k.play(V, 'stand'); yield 0.8;
      o = { wind: 0, drift: 0, lamp: 0, cut: 0, up: 0, open: 0, night: true, gone: 0 };
      paint(function (g, h) { o.wind = M.floor(clock * 6); field(g, h, function (g2, h2, hz) { you(g2, 90, hz + 26); he(g2, 90, M.round(h2 * 0.88), 'up'); }); }); yield* run(2.6);
      paint(function (g, h) { box(g, B[5], 0, 0, 180, h); }); sfx('cut_big', { pitch: 0.7 }); d.buzz(80); yield 0.7;
      paint(function (g, h) { o.wind = M.floor(clock * 6); field(g, h, function (g2, h2, hz) { he(g2, 90, M.round(h2 * 0.88), null); box(g2, N[0], 104, h2 * 0.88 - 24, 4, 32); box(g2, S[5], 105, h2 * 0.88 - 18, 1, 25); lies(g2, 90, hz + 26); }); }); yield* run(2);
      // he lays your sword beside you
      clean(); put(P, 62); put(V, 116); k.face(V); P.hidden = true; k.play(V, 'offhand', 0.8, 0, 1); cam.fast = 99; cam.hold = 86; cam.zf = 1.5; w = -20; carry(function (g, fy, ox) { lies(g, 58 - ox, fy + 2); sword(g, 86 - ox, fy + w, 1); }); yield 0.5; cam.fast = 2;
      yield* run(1, function (q) { w = -20 + 21 * k.eIO(q); }); sfx('clank', { pitch: 0.5, vol: 0.6 }); yield 0.7; k.play(V, 'stand'); yield 0.6; k.walk(V, 230); for (i = 0; i < 4; i++) { sfx('step', { pitch: 0.6, vol: 0.5 - i * 0.1 }); yield 0.36; }
      // and the lights go with him
      o.gone = 0; w = 0; paint(function (g, h) {
        o.wind = M.floor(clock * 5); field(g, h, function (g2, h2, hz) { var y = hz + 34 - w * 34, z = w < 0.4 ? 2 : 1; if (w < 0.98) { box(g2, N[0], 92 - z * 3, y - 11 * z - 2, z * 6, 11 * z + 2); box(g2, W[5], 93 - z * 3, y - 8 * z, z * 6 - 2, 7 * z); box(g2, W[1], 92 - z, y - 11 * z, z * 2, z * 2); for (var j = 0; j < 3; j++) if (w < 0.9) box(g2, G[4], 92 + z * (j * 3 - 6) + (j > 1 ? z * 3 : 0), y - 5 * z + (j & 1), z, z + 1); } lies(g2, 74, M.round(h2 * 0.86), true); });
      }); yield* run(4.2, function (q) { w = q; o.gone = M.floor(M.max(0, q - 0.35) * 10); if (q > 0.35 && M.floor(q * 40) % 4 === 0) o.lamp++; }); sfx('lamp_off', { pitch: 0.7, vol: 0.4 }); o.gone = 6; yield 1.6;
    }

    return { kill: function* (m, cut) { clock = 0; K.snap = false; clean(); k.reset(); if (!cut) K.broken = null; d.wide(true); if (cut) yield* cutdown(); else if (m === 'G') yield* guard(); else if (m === 'F') yield* feint(); else yield* strike(); } };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
