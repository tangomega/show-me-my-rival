// SHOW ME MY RIVAL 2.0 - the Quarry goes down in steps: the step where he lives, the step with the head that nobody finished, the bottom, where the water stands and an older fortress lies in the rock. See z_deep.js.
// The wall over the two of them with its loose stones is the room's own (quarry_place.js) and only changes its rock.
(function (R) {
  'use strict';
  if (!R.Deep || !R.Fort.rooms.quarry) return;
  var M = Math, D = R.Deep, G = R.Grit, K = G.kit, h = G.h, st = K.st, fl = K.fl, md = K.md, FW = 384, FH = 256;

  // ------------------------------------------------------------------ 1: the head
  function rock(base, plain) { return function (x, y, v) {                   // cut with a broad chisel: long slanting grooves. And in the wall over the two of them a face as wide as the pit, asleep, only begun
    var X = x - 187, a = M.abs(X), k = fl(x + v * 40, y + 9), q = 0; if (base > 3 && !plain && y < 122) {
      if (a > 26 && a < 92) { q = 44 + M.pow((a - 59) / 33, 2) * -13 + M.sin(X * 0.2); if (M.abs(y - q) < 2.6) return k > 0.12 ? 1 : 3; if (y > q && y < q + 9 && k > 0.4 + (y - q) * 0.05) return base - 1; q = 20 + M.pow((a - 52) / 44, 2) * 9; if (M.abs(y - q) < 1.4) return k > 0.3 ? 2 : base; }
      q = 9 + y * 0.07; if (y > 30 && y < 84 && (M.abs(X - q) < 1.6 || X > 0 && X < q && k > 0.55)) return X > q - 2 ? 2 : base - 1; if (y >= 84 && y < 88 && a < 17) return k > 0.2 ? 1 : base; if (M.abs(y - 105 - M.cos(X * 0.09) * 1.6) < 1.8 && a < 40) return k > 0.12 ? 1 : 3; if (y > 109 && y < 114 && a < 26 && k > 0.5) return base - 1;
    }
    var s = st(x * 2 + v * 31, y + v * 7), w = K.big(x, y + 60, 34), c = M.abs(K.big(x + y * 0.4, y * 1.6 + 90, 46) - 0.5); if (c < 0.011 && fl(x + v * 40, y) > 0.14) return base - 2; if (c < 0.03 && s > 0.5) return base + 1; if (s < 0.07 + w * w * 0.36) return base - 1; return s > 0.93 - (1 - w) * 0.1 ? base + 1 : base;
  }; }
  function pit(x, y, v) {                                             // what is seen under the wall: the other side of the pit, step under step, ladders, huts, lamps
    var u = 89 - y, s = st(x * 2 + v * 19, y * 2 + v * 5), f = fl(x + v * 23, y), i, a = 0, d, e = K.big(x, 3, 40) * 8; for (i = 0; i < 5; i++) { a = [0, 13, 29, 47, 68][i] + (i & 1 ? e : -e) * 0.5; d = [13, 29, 47, 68, 95][i] + (i & 1 ? -e : e) * 0.5; if (u >= a && u < d) break; }
    if (d - u < 1.6) return 6; if (d - u < 3.4) return 2; if (md(x + i * 37, 96) < 5 && u > a) return md(x + i * 37, 96) < 1 || md(x + i * 37, 96) >= 4 ? 1 : md(u, 3) < 1 ? 2 : 4;
    if (md(x + i * 53, 128) > 60 && md(x + i * 53, 128) < 72 && u < a + 9) return md(x + i * 53, 128) > 64 && md(x + i * 53, 128) < 67 && u < a + 5 ? 6 : u > a + 7 ? 3 : 1;
    return s < 0.12 + (d - u) * 0.012 ? 3 : s > 0.86 ? 5 : 4;
  }
  function ledge(x, y, v) { var s = st(x + v * 31, y * 4 + v * 13), f = fl(x + v * 9, y), z = 1 + y / 50, e = md((x - 192) / z + (y > 16 ? 26 : 0), 52); if (y < 2) return s > 0.06 ? 6 : 4; if (M.abs(y - 16) < 1 || M.abs(y - 40) < 1.4 || e < 1.3 / z) return 1; if (f < 0.02) return 1; return s > 0.7 ? 5 : s < 0.2 + y / 160 ? 3 : 4; }
  // the giant's head looks down over the wall. Half of it is done, the other half is still block
  function head(X, Y, v) {
    var x = (X - 96) / 78, y = (Y - 84) / 82, t = D.mask(x, y), s = st(X + v * 17, Y + v * 29), f = fl(X + v * 40, Y), a, l; if (Y > 158) return -1;
    if (x > 0.16 + (K.big(3, Y, 14) - 0.5) * 0.26) {                  // block: cut in courses, scaffold before it
      if (x > 0.98 || y < -0.98) return -1; if (x > 0.955 || y < -0.955) return 0; a = md(Y, 27); if (a < 1.3 || md(X + M.floor(Y / 27) * 19, 41) < 1.3) return 1; if (md(X, 38) < 2.2 || md(Y + 9, 40) < 2 || M.abs(md(X + Y, 76) - 38) < 0.9) return 0; return s > 0.82 ? 5 : s < 0.2 ? 3 : 4;
    }
    if (t < 0) { a = M.sqrt(x * x + y * y); return a < 1.12 && x < 0.1 && y < 0.7 ? (f > 0.4 ? 1 : 0) : -1; } if (t === 2) return s > 0.93 ? 2 : 0; l = 0.9 - (x + 0.4) * (x + 0.4) * 0.9 - M.max(0, y) * 0.35 + (s - 0.5) * 0.4; if (t === 1) return f > 0.25 ? 1 : 3;
    return l > 0.9 ? 6 : l > 0.55 ? 5 : l > 0.3 ? 4 : 3;
  }
  var giant = {
    make: function () { return { face: D.sheets(FW, FH, rock(4)), plain: D.sheets(FW, FH, rock(4, true)), dim: D.sheets(FW, FH, rock(3)), back: D.sheets(FW, 90, pit), floor: D.sheets(FW, 120, ledge), head: D.sheets(192, 168, head) }; },
    pick: function (k) { var q = R.Lens7.state(); return k === 'face' && !(q.gl && !q.dead && q.sw > 90 && q.sw < 150) ? 'plain' : k; },
    paint: function () { }, over: function (p) { var a, i, x, y, Z = R.Lens7.state(); Z = Z.gl && !Z.dead && Z.sw > 90 && Z.sw < 180 ? 180 / Z.sw : 1; y = p.fy - 140 * Z; a = M.round(90 - p.sx * 0.5) - 96; if (y > 4) { p.g.save(); p.g.beginPath(); p.g.rect(0, 0, 180, y); p.g.clip(); K.fill(p.g, p.m[1], 0, 0, 180, y); for (i = 0; i < 60; i++) K.fill(p.g, p.m[2], h(i, p.v, 421) * 190 - 10, h(i, 1, 421) * y, 8 + h(i, 2, 421) * 20, 1); p.g.drawImage(p.q.head[p.v].get(p.hue), a, y - 160);
      for (i = 0; i < 2; i++) { x = a + (i ? 172 : 128); D.line(p.g, p.m[0], x, 0, x, y, 3); D.line(p.g, p.m[5], x - 1, 0, x - 1, y, 1); } for (i = 1; i < 5; i++) { D.line(p.g, p.m[0], a + 116, y - i * 38 + 6, a + 200, y - i * 38 + 6, 3); } p.g.restore(); K.fill(p.g, p.m[0], 0, y - 2, 180, 4); for (i = 0; i < 180; i += 4) K.fill(p.g, p.m[6], i, y - 3 - (h(i, 3, 421) > 0.7), 3, 1); } }
  };

  // ------------------------------------------------------------------ 2: the bottom
  function wet(base) { return function (x, y, v) { var s = st(x + v * 31, y * 2 + v * 7), w = K.big(x, y * 0.4, 18), d = K.big(x, 5, 9), b = md(y + 6 * K.big(x, 8, 50), 23); if (b < 1.4) return base - 2; if (d > 0.68 && y * 0.004 < d - 0.3 && s > 0.3) return base - 1; if (w > 0.7 && s > 0.62) return base + 1; return s < 0.08 ? base - 1 : s > 0.95 ? base + 1 : base; }; }
  function old(x, y, v) {                                             // arches, a stair, a round window: the fortress that stood here before this one, half in the rock
    var u = 89 - y, s = st(x * 2 + v * 19, y * 2 + v * 5), f = fl(x + v * 23, y), a = md(x, 64) - 32, d = K.lancet(a, -u, 21, -34, 40) + (f - 0.5), r = K.big(x, 4, 32) * 34 + 50; if (u > r + 3) return s > 0.8 ? 5 : 4; if (u > r) return 1;
    if (u < 12) return u > 10.6 ? 6 : u < 1 ? 2 : s > 0.55 + u * 0.03 ? 5 : s < 0.16 ? 2 : 3; if (d > 0) { if (d < 1.4) return 6; if (u < 34 && M.abs(a) < 9 && md(M.floor(x / 64), 3) === 1) return u < 30 - M.abs(a) ? 2 : 4; return s > 0.86 ? 6 : 5; } if (d > -4) return s > 0.3 ? 3 : 2; if (M.abs(u - 60) < 1.2) return 5; return md(u, 11) < 1 || md(x + M.floor(u / 11) * 9, 19) < 1 ? 2 : s < 0.14 ? 2 : s > 0.88 ? 4 : 3;
  }
  function pool(x, y, v) { var s = st((x >> 1) + v * 9, y * 3 + v * 13), b = K.big(x * 0.6, y * 3 + v * 2, 15), z = y / 120; if (y < 2) return s > 0.3 ? 6 : 2; if (b + s * 0.5 > 1.02 - z * 0.1) return y < 40 ? 5 : 4; if (b + s * 0.4 > 0.74) return 3; return s > 0.7 ? 2 : 1; }
  var bottom = {
    make: function () { return { face: D.sheets(FW, FH, wet(4)), dim: D.sheets(FW, FH, wet(3)), back: D.sheets(FW, 90, old), floor: D.sheets(FW, 120, pool) }; },
    paint: function () { },
    over: function (p) {                                              // drops fall from the wall and make rings; the light of the water climbs the stones
      var i, u, n, x, y, r, j; for (i = 0; i < 7; i++) { u = p.t * (0.5 + 0.2 * h(i, 1, 422)) + h(i, 2, 422); n = M.floor(u); u -= n; x = 90 + (h(i, n & 31, 423) - 0.5) * 190 - p.sx; y = p.fy + 8 + h(i, 3, 422) * 20; if (u < 0.35) K.fill(p.g, p.m[6], x, p.fy - 90 + (y - p.fy + 90) * u * u * 8.1, 1, 5); else { r = (u - 0.35) * 26; for (j = 0; j < 26; j++) if (h(j, i, 424) > u - 0.3) K.fill(p.g, p.m[6], x + M.cos(j / 26 * 6.28) * r, y + M.sin(j / 26 * 6.28) * r * 0.26, 2, 1); } }
      for (i = 0; i < 2; i++) { x = 90 + (i ? 26 : -38) - p.sx + M.sin(p.t + i) * 2; for (j = 0; j < 9; j++) K.fill(p.g, p.m[h(j, p.v, 425) > 0.4 ? 6 : 0], x + h(j, 1, 425) * 16 - 4, p.fy + 4 + j * 0.5, 8 + 8 * h(j, 2, 425), 1); }
    }
  };

  D.room('quarry', {
    sheet: 'back', none: ['face', 'dim', 'floor'], at: [2, 5], inks: [null, { back: 'slate/sand', floor: 'slate/sand' }, { back: 'sea/ice', floor: 'sea/ice' }], grounds: [null, giant, bottom], force: function (o, n) { o.nocrane = n > 0; },
    go: [null, { way: 'down', sec: 0.6, cause: function (S, k) { R.Fort.H.sfx('crack', 0.4, 1); R.Fort.H.sfx('stone', 0.4, 1); S.o.shiver = 1; k.shake(6); } }, { way: 'down', dark: true, sec: 0.6, cause: function (S, k) { R.Fort.H.sfx('crack', 0.35, 1); S.o.shiver = 1; k.shake(7); }, arrive: function (S, k) { R.Fort.H.sfx('splash', 0.6, 1); } }]
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
