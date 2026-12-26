// SHOW ME MY RIVAL 2.0 - THE DUEL in soot and bone: every blow YOU win, the three last blows and the blunt one. Contract: v2/DUEL-SOOT.md
// Two eyes: the stage's own, and far(S): the same two bodies, alive, a finger high, in a painting of the whole hour (st.wild). There the landscape answers.
(function (R) {
  'use strict';
  if (!R.DuelRoom || !R.Rig7 || !R.Grit || !R.Grit.kit) return;
  var D = R.DuelRoom, H = R.Fort.H, K = R.Grit.kit, M = Math, PI = M.PI, G = R.Rig7, V7 = G.POSE.rival, P7 = G.POSE.player, U = R.Grit.stain.HUES[0], INK = K.INK, PR = K.P, h3 = K.h, cl = H.cl, near = H.near, jump = H.jump, loose = H.loose, ground = H.ground, stone = H.stone, clang = H.clang, land = function (c, S, d) { H.land(c, S, d); D.close(S); if (S.o.hour === 2 && !S.o.part) S.o.part = { x: c.L.x, y: 40, a: 0, k: 1 }; return d; };
  var RED = [PR.cloth[4], PR.cloth[3], PR.cloth[4], PR.cloth[2]], HOOD = [PR.wood[5], PR.wood[4], PR.wood[5], PR.wood[3]];
  function F(g, c, x, y, w, h) { K.fill(g, c, x, y, w, h); }
  function ink(g, x, y, w, h) { K.fill(g, INK, x, y, w, h); }
  function bone(g, x, y, w, h) { K.fill(g, U[6], x, y, w, h); }
  function at(a, x) { a.x = a.px = x; }
  function mute(k, v) { k.sfx('silence', 1, v || 1); }
  function v3(t) { return M.floor(t * 6) % 3; }  // which of the three drawings
  function tw(o, k, v, s, e) { R.Engine.tween(o, k, v, s, e); }

  // == bodies that only these blows need (units and letters as poses7.js)
  function clip(n, dur, o, his, yours) { o.quiet = true; G.clip(n, dur, o); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  // looking for something in the sky; the blade forgotten in the hand
  clip('dy_up', [220, 900, 900], { loop: true, loopFrom: 1, fast: 0.1 }, [
  { h: [0, 16], n: [0, 27.8], f: [5, 0], g: [-4, 0], a: [11, 15], s: -52, o: [-4, 14], r: 8 }, { h: [-0.6, 16], n: [-1.8, 27.8], b: 0.8, f: [5, 0], g: [-4, 0], a: [9, 13], s: -66, o: [-4, 13], r: 44 }, { h: [-0.6, 16], n: [-2, 27.6], b: 0.9, f: [5, 0], g: [-4, 0], a: [9, 13], s: -67, o: [-4, 13], r: 48 }], [
  { h: [0, 10.4], n: [0, 19.6], f: [4, 0], g: [-4, 0], a: [6, 10], l: 0, o: [-3, 10], r: 8 }, { h: [-0.6, 10.4], n: [-1.8, 19.6], b: 0.6, f: [4, 0], g: [-4, 0], a: [4, 9], l: 0, o: [-4, 9], r: 44 }, { h: [-0.6, 10.3], n: [-2, 19.4], b: 0.7, f: [4, 0], g: [-4, 0], a: [4, 9], l: 0, o: [-4, 9], r: 48 }]);
  // he was hit. He bows his head to it, and stands up straight
  clip('dy_nod', [120, 260, 520, 260, 700], { fast: 0.06 }, [
  { h: [-2, 15], n: [-5, 26], b: 1.4, f: [6, 0], g: [-7, 0], a: [-6, 14], s: 214, o: [6, 21], r: 12 }, { h: [0, 15], n: [3, 25.4], b: -0.8, f: [6, 0], g: [-6, 0], a: [4, 13], s: -78, o: [-3, 12], r: -20 }, { h: [0, 15.4], n: [2.6, 25.8], b: -0.8, f: [5, 0], g: [-5, 0], a: [5, 13], s: -84, o: [-3, 12], r: -44 },
  { h: [0, 16], n: [0.6, 27.4], f: [4, 0], g: [-4, 0], a: [8, 15], s: -88, o: [4, 14], r: -18 }, { h: [0, 16.2], n: [0, 28], b: 0.3, f: [3.6, 0], g: [-3, 0], a: [8.6, 21], s: -90, o: [9.4, 22], of: 1, r: 4 }]);
  // you are one more blade in the field: down on your heels, the hood closed, the steel upright before you; and out of it
  clip('dy_still', [240, 900, 900], { loop: true, loopFrom: 1, fast: 0.05 }, null, [
  { h: [-3, 5], n: [0, 12.4], b: -1.4, f: [4, 0], g: [-6, 0], a: [6, 11], s: 88, o: [6, 9], of: 1, r: -20 }, { h: [-2.4, 4], n: [0.4, 10.8], b: -1.8, f: [3, 0], g: [-5, 0], a: [5, 10], s: 90, o: [5, 8], of: 1, r: -34 }, { h: [-2.4, 4], n: [0.4, 10.7], b: -1.8, f: [3, 0], g: [-5, 0], a: [5, 10], s: 90, o: [5, 8], of: 1, r: -35 }]);
  // it is over, and you have not turned round: the blade out and low behind the stroke
  clip('dy_past', [60, 2000], { contact: 0, fast: 0.03 }, [
  { h: [1, 11], n: [7, 21], b: 0.6, f: [13, 0], g: [-14, 0], a: [19, 14], s: -14, o: [-8, 20], r: -8 }, { h: [0, 13], n: [3.4, 24], b: 0.2, f: [9, 0], g: [-10, 0], a: [15, 11], s: -34, o: [-6, 16], r: -14 }], [
  { h: [1, 7], n: [6, 14], b: 0.6, f: [10, 0], g: [-11, 0], a: [15, 9], s: 8, o: [-7, 14], r: -8 }, { h: [0.4, 7.6], n: [4.6, 15], b: 0.4, f: [8, 0], g: [-9, 0], a: [13, 10], s: 4, o: [-6, 13], r: -12 }]);

  // == THE FAR EYE
  // The hour as one painting, 180 wide, the floor at row 0. Three drawings of each. b(x, y): how light it is, 0..6; the strokes break it up
  var UP = 340, DN = 124, SKY = {}, SW = [], DAY = 1;
  function lev(x, y) { return K.st(M.round(x * 0.32 - y * 1.1), M.round(x * 0.32 + y * 1.1)); }  // level strokes, upright ones on the steel
  function up(x, y) { return lev(y, x); }
  function tone(v, x, y, amp, seed) { return cl(M.floor(v + (lev(x + seed * 17, y + seed * 29) - 0.5) * amp + (K.fl(x + seed * 40, y) - 0.5) * 0.7 + 0.5), 0, 6); }
  function planted(i) { var z = i / 130; z = z * z; return { x: h3(i, 3, 71) * 196 - 8, y: 1 + z * 56, h: 6 + z * 62 + h3(i, 5, 71) * (5 + z * 26), l: (h3(i, 7, 71) - 0.5) * 0.3, z: z }; }
  var FIELD = []; (function () { for (var i = 0; i < 130; i++) { var q = planted(i); if (q.z < 0.3 || M.abs(q.x - 90) > 46) FIELD.push(q); } })();
  var PAINT = [
  function (x, y, v) {  // before day: a crack of bone along the edge of the world
    var e = (K.fl(x + v * 9, y) - 0.5) * 3, a = -y; if (y >= 0) { a = 1.2 - y * 0.05; return y < 2 ? tone(3, x, y, 3, v) : tone(a + (K.st(x * 2, y * 3) > 0.86 - y * 0.0006 ? 1.6 : 0), x, y * 2, 1.4, v); }
    if (a + e < 3 + K.big(x, 0, 30) * 7) return 1; a /= DAY; if (a + e < 26 + K.big(x, 9, 40) * 12) return a < 17 ? 6 : tone(5, x, y, 2.6, v); return tone(2.6 - a * 0.022, x, y, 2.8, v);
  },
  function (x, y, v) {  // sunrise: half a sun, and a bridge over fog
    var a = -y, r = M.sqrt((x - 90) * (x - 90) + (a + 16) * (a + 16)) - (DAY - 1) * 9, e = (K.fl(x + v * 11, y) - 0.5) * 3, p, q;
    if (y >= 0) { if (y < 2) return 5; if (y < 15) return tone(1 - (y > 11 ? 1 : 0) + (K.st(x, y * 3) > 0.8 ? 1.5 : 0), x, y, 1, v); p = K.md(x + 20, 52) - 26; q = y - 15; if (M.abs(p) > 19 || M.sqrt(p * p + (q < 20 ? (20 - q) * (20 - q) * 0.9 : 0)) > 19 + e * 0.3) if (q < 74 + K.big(x, 3, 14) * 26) return tone(0.6 - q * 0.004, x, y, 1.6, v); return tone(3.2 + q * 0.012 + K.big(x + v * 3, y * 3, 26) * 1.6, x * 0.5 | 0, y * 3, 2.4, v); }
    if (r + e < 66) return 6; if (r + e < 70) return tone(4.5, x, y, 3, v); return tone(3.5 - (r - 70) * 0.022, x, y, 2.4, v);
  },
  function (x, y, v) {  // noon: a white page, and under it a sea of cloud
    var a = -y, c, w; if (y < 44) return tone(5.75 - (a > 150 ? (a - 150) * 0.006 : 0), x, y, 1.5, v); w = 12 * M.sin(x * 0.05 + 1) + 7 * M.sin(x * 0.13); c = y - 50 - w; if (c < 0) return tone(5.7, x, y, 1, v);
    c = K.big(x + 7, y * 2.4 + M.abs(M.sin(x * 0.045 + y * 0.09)) * 16, 20); return tone(3.1 + c * 3 - (y - 50) * 0.012, x, y * 2, 2.6, v);
  },
  function (x, y, v) {  // the last light: half the world white, half of it black, the sword between them
    var a = -y, b = x - 180, e = (K.fl(x + v * 13, y) - 0.5) * 5 + (lev(x, y + v * 9) - 0.5) * 12; if (y >= 0) return b + e > y * 0.1 + 2 ? (y < 2 ? 3 : tone(0.2 + (K.fl(x, y * 2) > 0.93 ? 1.6 : 0), x, y, 1, v)) : (y < 2 ? 3 : tone(5.8 - y * 0.007 - (lev(x, y * 2) > 0.86 ? 2 : 0), x, y, 1.2, v));
    if (b > 0) return b * b * 1.6 + (a - 46) * (a - 46) < 1500 + e * 60 ? 5 : tone(0.5 + (a < 12 ? 2 : 0), x, y, 1.8, v); return (b + 52) * (b + 52) + a * a < 1300 ? 6 : tone(a < 6 ? 6 : 5.2 - a * 0.008, x, y, 0.9, v);
  }];
  function later(h, o) { [0, 1, 2].forEach(function (v) { setTimeout(function () { sky(h, v, o.dawn); steel(h, v); }, 300 + v * 250); }); }  // painted ahead
  function sky(h, v, dawn) { var b = h > 1 ? 0 : M.min(3, M.floor((dawn || 0) * 4)), n = h * 4 + b, q = SKY[n] || (SKY[n] = []); if (!q[v]) { DAY = 1 + b * 0.8; q[v] = K.sheet(h > 2 ? 360 : 180, UP + DN, function (x, y) { return PAINT[h](x, y - UP, v); }); } return q[v].get(0); }
  // the great sword, 60 wide, its middle at 30. At noon we stand on its guard: the grip above, the blade below
  function steel(h, v) {
  var q = SW[h] || (SW[h] = []), w = v; return (q[v] || (q[v] = h === 2 ? K.sheet(180, UP + DN, function (x, y) {
    var a = UP - y, u = M.abs(x - 90), e = (K.fl(x + w * 21, y) - 0.5) * 2, s = up(x + w * 5, y); y -= UP;
    if (a > 0) { if (u > (a > 206 ? 19 - M.abs(a - 224) * 0.8 : 10.5 + (a < 14 ? (14 - a) * 0.8 : 0)) + e) return -1; if (a > 14 && a < 204) { if (K.md(a + (x - 90) * 0.7, 13) < 2.4) return u < 9 ? 3 : 1; } return x > 96 && s > 0.62 ? 2 : 0; }
    if (y < 13) { if (x < 5 + e || x > 174 + e) return -1; if (y > 9 + M.sin(x * 0.1) + e && u > 24) return -1; return y < 1 ? 1 : s > 0.88 ? 2 : 0; }
    if (u > 25 - y * 0.03 + e) return -1; if (u < 3) return s > 0.4 ? 3 : 1; return x > 107 && s > 0.6 ? 3 : s > 0.93 ? 2 : 0; })
    : K.sheet(60, UP + 6, function (x, y) {
      var a = UP - y, u = M.abs(x - 30), e = (K.fl(x + w * 21, y) - 0.5) * 1.6, s = up(x + w * 5, y); if (u > 15 + a * 0.018 + e) return -1; if (a < 5 && u > 15 + a * 0.02 - (5 - a)) return 0; if (u > 12.6 + a * 0.018 && (h === 1 ? 1 : x > 30)) return s > 0.3 ? (h ? 3 : 4) : 1; if (u < 2.2) return s > 0.55 ? 2 : 0; return s > 0.94 ? (h ? 2 : 1) : 0; }))).get(0);
  }
  // a dry stroke: bristles that run out. a, b 0..1: how much of it is there
  function dry(g, c, x0, y0, x1, y1, w, a, b, seed) {
  var n = M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0))), flat = M.abs(x1 - x0) > M.abs(y1 - y0), i, j, u, t, q = v3(R.Engine.real || 0); if (n < 1) return;
  for (i = M.floor(n * (a || 0)); i <= n * (b === undefined ? 1 : b); i++) { u = i / n; t = w * M.sqrt(M.max(0.03, 1 - u * u * 0.9)); for (j = 0; j < t; j++) if (K.st(i + (seed || 0) * 13, j * 5 + q * 31) > 0.12 + u * 0.55) F(g, c, x0 + (x1 - x0) * u + (flat ? 0 : j - t / 2), y0 + (y1 - y0) * u + (flat ? j - t / 2 : 0), flat ? 2 : 1, flat ? 1 : 2); }
  }
  function blade(g, x, y, h, lean, c, edge) { var i, w = h > 34 ? 3 : h > 14 ? 2 : 1, q; for (i = 0; i < h; i++) { q = x + lean * i; F(g, c, q - (w >> 1), y - i, w, 1); if (edge !== undefined && i > h * 0.3 && i < h * 0.74) F(g, edge, q - (w >> 1) + w - 1, y - i, 1, 1); } q = x + lean * h * 0.78; F(g, c, q - w * 1.5 - 1, y - h * 0.78, w * 3 + 2, M.max(1, w - 1)); if (edge !== undefined) F(g, edge, q - w * 1.5, y - h * 0.78, w * 3, 1); }
  // one body, alive, at any size; col: flat in one colour
  function fig(S, g, a, x, y, z, col, sy) { g.save(); g.imageSmoothingEnabled = false; g.translate(M.round(x), M.round(y)); g.scale(z, sy === undefined ? z : sy); try { R.Art.live7(g, a, 0, 0, S.st.clock, col === undefined ? 0 : 1, col); } finally { g.restore(); } }
  // q: hour; z their size; k how much of the way counts; x the middle; sky, mid, over: lists of f(g, fy, t, w); p, r: { x, y } where a body is
  function far(S, q) {
  var st = S.st, w = { S: S, hour: S.o.hour, z: 0.36, k: 0.42, x: 90, sx: 90, hum: 0, sky: [], mid: [], over: [], p: {}, r: {}, jolt: 0, shade: 1, side: S.o.dawn > 0.5 ? -1 : 1 }, i; for (i in q) w[i] = q[i];
  function body(g, a, o, fy, sh) {
    if (a.hidden || o.off) return; var x = o.x === undefined ? w.x + (a.x - S.mid) * w.k : o.x, y = (o.y === undefined ? a.y * w.k : o.y) + (w.tilt || 0) * (x - 90), dark = w.hour === 3 ? (x - w.sx) * w.side > 0 : o.lit, c = a === S.P ? PR.wood[4] : INK, e = dark ? U[5] : w.hour === 0 ? U[6] : U[6], n;
    o.X = x; o.Y = y; if (sh) { fig(S, g, a, x, fy + 1, w.z, INK, -w.z * 2.6); return; }
    for (n = 0; n < 4; n++) fig(S, g, a, x + (n === 0) - (n === 1), fy + y + (n === 2) - (n === 3), w.z, w.hour === 3 ? U[6] : w.hour === 0 || dark || o.rim ? e : U[w.hour === 2 ? 6 : 5]);
    fig(S, g, a, x, fy + y, w.z, a === S.P && !w.p.col ? undefined : c); n = a.flip ? -1 : 1; if (a === S.V && a.eyeY) { F(g, PR.bone[5], x + n * a.eyeX * w.z - 1, fy + y - a.eyeY * w.z - 1, 2, 3); F(g, RED[0], x - n * 2 - 1, fy + y - (a.eyeY - 9) * w.z, 4, 2); F(g, RED[1], x - n * 4 - cl(a.vx * 0.02, -5, 5), fy + y - (a.eyeY - 11) * w.z, 2, 3); }
  }
  st.wild = function (g, h, fy) {
    var t = st.clock, v = v3(t), j = w.jolt ? M.round((h3(M.floor(t * 40), 1, 5) - 0.5) * w.jolt * 2) : 0, n, i, b, s; w.H = h; w.fy = fy; w.t = t; g.save(); g.imageSmoothingEnabled = false; g.translate(0, j); F(g, w.hour === 2 ? U[5] : U[1], 0, -6, 180, h + 12);
    if (w.hour === 3) { g.save(); g.translate(w.sx, 0); g.scale(w.side, 1); g.drawImage(sky(3, v), -180, fy - UP); g.restore(); } else g.drawImage(sky(w.hour, v, S.o.dawn), 0, fy - UP); for (i = 0; i < w.sky.length; i++) w.sky[i](g, fy, t, w);
    s = steel(w.hour, v); n = w.hum > 0.03 ? M.round(M.sin(t * 90) * (1 + w.hum * 3)) : 0; b = w.hour === 2 ? 90 : 30; if (w.tilt) for (i = 0; i < 180; i += 3) g.drawImage(s, i, 0, 3, UP + DN, i + n, fy - UP + M.round((i - 90) * w.tilt), 3, UP + DN); else { if (n) { g.drawImage(s, w.sx - b - n * 2, fy - UP); g.drawImage(s, w.sx - b + n * 2, fy - UP); } g.drawImage(s, w.sx - b + n, fy - UP); }
    if (w.hour === 0 || w.hour === 3) for (i = 0; i < FIELD.length; i++) { b = FIELD[i]; if (w.hour === 3 && (b.z > 0.02 && i % 4)) continue; n = w.hum > 0.03 ? M.round(M.sin(t * 70 + i) * w.hum * 1.4) : 0; if (w.fell && w.fell(b)) { ink(g, b.x, fy + b.y - 1, b.h * 0.8, 1); continue; } blade(g, b.x + n, fy + b.y, b.h, b.l, w.hour === 3 && (b.x - w.sx) * w.side > 0 ? U[2] : INK, w.hour === 0 && b.z > 0.05 ? U[h3(i, 1, 1) > 0.5 ? 3 : 2] : undefined); }
    if (w.shade && (w.hour === 1 || w.hour === 3)) { body(g, S.P, w.p, fy, 1); body(g, S.V, w.r, fy, 1); }
    for (i = 0; i < w.mid.length; i++) w.mid[i](g, fy, t, w); body(g, S.V, w.r, fy); body(g, S.P, w.p, fy); for (i = 0; i < w.over.length; i++) w.over[i](g, fy, t, w); D.drift(g, 0, fy, t, S.V.x > S.P.x ? -1 : 1, 1); g.restore(); return true;
  }; return w;
  }
  function back(S) { S.st.wild = null; }

  // == tools of these moves
  D.hour = (function (f) { return function (S, n) { f(S, n); later(S.o.hour, S.o); }; })(D.hour);
  function add(cell, id, flags, fn, hours) { D.add(cell, id, 'p', flags, function* (c, A, L, d, S) { S.V.haste = S.P.haste = 1; var q = S.fx, live = D.life(S, A, L, q), age = 0, z9 = flags.indexOf('z') >= 0; q.step = null;
  q.hook = function (dt) { var z = S.o.part; live(dt); if (q.step) q.step(dt); age = z ? age + dt : 0; if (z && age > 0.3 && !z9) z.k = M.max(0, z.k - dt * 0.8); };  // what was cut open closes again
  try { yield* fn(c, A, L, d, S, S.kit, q, S.o); } finally { S.st.wild = null; if (!z9) S.o.part = null; q.step = null; S.P.haste = S.V.haste = 1; } }, hours); }
  function thud(S, x, v) { var k = S.kit; k.ring(x, 0, 34 + 34 * v, 0.2, 0.34, 11, 4); k.puff(x - 12, -80, true); k.puff(x + 12, 80, true); k.shake(2 + 3 * v); k.kick(0, 4 + 4 * v); k.sfx('land', 0.6, 1); k.hit.slabs(x, 1, v); }
  function hum(S, v) { S.o.ring = M.max(S.o.ring || 0, v); S.kit.sfx('big_bell', 0.42, v); S.kit.sfx('bell_far', 0.6, v * 0.7); }
  function cutGround(S, a, b) { var q = S.o.cuts; if (q.length > 12) q.splice(0, 2); q.push(a, b); }
  // the wait before the one stroke: nobody moves
  function hush(S, sec) { mute(S.kit, 0.8); S.kit.hit.hush(sec, 0.4); }
  function end(S, d) { return { a: S.mid - d * 52, l: S.mid + d * 52 }; }
  // he goes back on his own feet, upright, the point drawing a line in the ground, and bows his head to it
  function* back1(S, L, x, t) { var k = S.kit, n, d = x > L.x ? 1 : -1, m = M.max(3, M.round(t / 0.06)); k.go(L, x, t, k.eOut); L.skid = t; for (n = 0; n < m; n++) { k.spark(L.x - d * 10, -1, 2, d > 0 ? PI + 0.5 : -0.5, 0.6, 150, 23, 21); if (n % 2) k.puff(L.x, d * 30, false); yield t / m; } }
  function* nod(S, L) { var k = S.kit; k.play(L, 'dy_nod', 0.9, 1, 4); yield 0.62; }
  function run(S, A, x, v) { var t = M.max(0.16, M.abs(x - A.x) / (v || 280)); A.trail = 0; A.land = ''; A.flip = x < A.x; S.kit.play(A, 'sprint'); S.kit.go(A, x, t, S.kit.eLin); return t; }

  // == STRIKE against his FEINT

  // Up the great sword at a run, until you are a spark in the sky; and down along it, one white line
  add('S', 'climb', 'h', function* (c, A, L, d, S, k, q, o) {
  var e = end(S, d), x = o.swordX, w, n, u = { y: 0, top: 0, f: 0 };
  near(S, 1.2); k.play(L, 'tell_F', 0.3, 0, 3); k.play(A, 'tell_S', 0.3, 0, 1); hush(S, 0.4); yield 0.3; k.cut(L, 'thrust', 0.2); k.go(L, x + d * 34, 0.2, k.eIn); run(S, A, x - d * 13, 330); k.sfx('dash', 1.1); yield 0.18;  // his point goes where you were going to be
  k.play(A, 'wallrun'); A.flip = d < 0; k.lift(A, -150, 0.42, k.eIn); near(S, 1); k.line(L.x - d * 30, -26, L.x - d * 84, -26, 3, 0.16); for (n = 0; n < 4; n++) { k.sfx('step', 1.1 + n * 0.14); k.sfx('tick', 1.4 + n * 0.1, 0.5); k.spark(A.x + d * 6, A.y, 5, PI / 2, 1, 130, 23, 22); yield 0.09; } k.play(L, 'dy_up');
  // the picture: a sword as tall as the sky, and a scratch of light that climbs it
  w = far(S, { r: { x: 90 + d * 34 } }); w.p.x = w.sx - d * 5; w.p.y = -8; k.play(A, 'wallrun');
  w.mid.push(function (g, fy) { dry(g, U[6], w.sx - d * 3, fy - 2, w.sx - d * 3, fy + u.y, 2, 0, 1, 1); if (!u.f && u.y < -4) for (var i = 0; i < 7; i++) F(g, i & 1 ? PR.gold[5] : U[6], w.sx - d * 3 + (h3(i, M.floor(w.t * 20), 2) - 0.5) * 12, fy + u.y + h3(i, M.floor(w.t * 20), 3) * 22, 1, 2); if (u.f) dry(g, U[6], w.sx + d * 14, fy - 178, w.sx + d * 14, fy + w.p.y - 6, 5, 0, 1, 2); });
  tw(u, 'y', -176, 0.95, 'in'); for (n = 0; n < 19; n++) { yield 0.05; w.p.y = u.y; if (n % 2 === 0) k.sfx('step', 1 + n * 0.05, 0.9 - n * 0.03); if (n % 3 === 0) k.sfx('clash_s', 1.3 + n * 0.05, 0.25); }
  u.f = 1; w.p.y = -178; k.play(A, 'flip', 0.5, 1, 3); tw(w.p, 'x', w.sx + d * 14, 0.4, 'io'); mute(k); yield 0.46; k.pose(A, 'overback', 1); w.p.col = 1; k.sfx('eye_open', 1.6, 0.4); yield 0.16;
  k.sfx('whoosh_s', 0.5); k.pose(A, 'axe', 1); k.play(L, 'tell_G', 0.2, 0, 2); tw(w.p, 'y', -20, 0.2, 'in'); yield 0.2;
  back(S); at(A, L.x - d * 50); A.flip = d < 0; k.halt(A); A.y = -70; jump(S, 1.1, L.x - d * 8); k.cut(A, 'axe', 0.05); k.lift(A, 0, 0.05, k.eIn); yield 0.05; ground(A, k); k.line(A.x + d * 20, -200, A.x + d * 24, -4, 9, 0.34); land(c, S, d); hum(S, 1); thud(S, A.x + d * 24, 1); k.go(L, L.x + d * 10, 0.2); k.play(L, 'stagger', 0.3, 0, 2); k.sfx('clang', 0.5); k.hold(0.12); yield 0.28;
  k.play(L, 'du_down', 0.24); yield 0.34; loose(S, 1.05); k.play(A, 'flip', 0.4, 1, 5); k.hop(A, e.a + d * 6, 20, 0.4); A.land = 'land'; yield 0.36; k.play(L, 'dy_nod', 0.8, 2, 4); k.go(L, e.l, 0.5, k.eIO); yield 0.6;
  });


  // He opens his side, to have you come. You turn round and walk away until you are a dot; he waits. Then you come, and the cut does not stop at him
  add('S', 'dot', '', function* (c, A, L, d, S, k, q, o) {
  var e = end(S, d), w, n, u = { a: 0, b: 0 }, X;
  near(S, 1.15); k.play(L, 'du_open', 0.4); k.play(A, 'turnaway', 0.3); yield 0.4; k.play(A, 'walk'); A.flip = d > 0; k.go(A, A.x - d * 30, 0.5, k.eLin); k.sfx('step', 0.9, 0.7); yield 0.3; k.sfx('step', 0.8, 0.5); yield 0.16;
  w = far(S, { r: { x: 90 + d * 40 }, z: 0.34 }); X = 90 - d * (o.hour === 2 ? 76 : 84); w.p.x = 90 - d * 60; tw(w.p, 'x', X, 0.55, 'lin'); k.halt(A); k.play(L, 'du_rest', 0.3); for (n = 0; n < 3; n++) { k.sfx('step', 0.7 - n * 0.05, 0.4 - n * 0.1); yield 0.18; } A.flip = d < 0; k.pose(A, 'iaidraw', 1); hush(S, 0.5); yield 0.55;
  w.sky.push(function (g, fy) { for (var i = 0; i < 180 && u.b > 0; i += 2) { var h = u.b * (15 + K.big(i, 4, 30) * 16); F(g, U[o.hour < 3 ? 0 : 6], i, fy - 7 - h, 2, h + 6); } }); w.over.push(function (g, fy) { if (u.a > 0) dry(g, U[o.hour % 2 ? 6 : 0], X, fy - 6, X + d * 190 * u.a, fy - 6, 5, 0, 1, 3); }); w.mid.push(function (g, fy) { for (var i = 0; i < 26 && A.clip === 'sprint'; i++) { var a = h3(i, 4, 4), x = X + (w.p.x - X) * a; if (h3(i, 6, 4) > 0.3) F(g, U[a > 0.6 ? 5 : 3], x, fy - 1 - a * 6 * h3(i, M.floor(w.t * 14), 4), 3, 2); } });
  k.play(A, 'sprint'); tw(w.p, 'x', 90 + d * 18, 0.5, 'in'); for (n = 0; n < 7; n++) { k.sfx('step', 0.9 + n * 0.1, 0.4 + n * 0.08); yield 0.068; } k.play(L, 'tell_G', 0.1, 0, 1);
  k.sfx('screen_cut'); k.play(A, 'dy_past'); w.p.x = 90 + d * 74; tw(u, 'a', 1, 0.06, 'lin'); yield 0.09; mute(k); k.hold(0.14); yield 0.12; tw(u, 'b', 1, 0.4, 'out'); k.sfx('gust', 0.5); yield 0.45;
  back(S); at(A, L.x + d * 54); A.y = 0; o.part = { x: L.x, y: -30, a: 0.02, k: 1 }; cutGround(S, S.mid - d * 150, S.mid + d * 150); jump(S, 1.25, L.x + d * 24); S.st.top = 'r'; k.play(A, 'dy_past'); k.silhouette(12); yield 0.12; k.line(L.x - d * 120, -24, L.x + d * 120, -26, 6, 0.26); land(c, S, d); A.flip = d < 0; L.flip = d > 0; k.play(L, 'twisted', 0.2); k.sfx('cut_big', 0.7); k.hold(0.1); yield 0.36;  // the cut arrives when you are already past him
  k.play(L, 'dy_nod', 0.9, 1, 4); yield 0.24; loose(S, 1.05); k.play(A, 'walk'); A.haste = 1.7; A.flip = d > 0; k.go(A, e.a, 1.15, k.eLin); for (n = 0; n < 5; n++) { k.sfx('step', 0.9 + (n & 1) * 0.1, 0.5); if (n === 2) { L.flip = d > 0; k.go(L, e.l, 0.5, k.eIO); } yield 0.23; } A.haste = 1; A.flip = d < 0;
  });

  // Four of the dead hold your feet: from pommel to pommel, each a head higher than the last, until you stand above him
  add('S', 'stairs', '', function* (c, A, L, d, S, k, q, o) {
  var e = end(S, d), n, H4 = [18, 37, 57, 78], sh = [0, 0, 0, 0], X = function (n) { return e.l - d * (100 - n * 21); };
  q.back.push(function (g, ox, fy, t) { for (var i = 0; i < 4; i++) { var a = sh[i] > 0 ? M.sin(t * 80) * sh[i] * 0.05 : 0, x = X(i) - ox, y, h = H4[i], G = h - M.min(17, h * 0.45), n = o.hour ? 0 : 5, l = (i % 2 ? -0.03 : 0.04) + a, X1; for (y = 0; y < h; y++) { X1 = x + l * y; if (y < G) { ink(g, X1 - 4 - K.fl(y, i * 9) * n, fy - y, 8 + (K.fl(y, i * 9) + K.fl(y, i * 9 + 5)) * n, 1); F(g, U[up(y, i * 20) > 0.18 ? 6 : 4], X1 - 3, fy - y, 3, 1); F(g, U[up(y, i * 9 + 4) > 0.4 ? 3 : 1], X1, fy - y, 2, 1); } else { ink(g, X1 - 3, fy - y, 6, 1); if (y % 3) F(g, U[4], X1 - 2, fy - y, 3, 1); } } X1 = x + l * h; X1 = x + l * G; ink(g, X1 - 11, fy - G - 1, 22, 5); bone(g, X1 - 10, fy - G, 20, 2); F(g, U[3], X1 - 10, fy - G + 2, 20, 1); X1 = x + l * h; ink(g, X1 - 5, fy - h - 1, 10, 6); bone(g, X1 - 4, fy - h, 8, 3); F(g, U[3], X1 - 3, fy - h + 3, 6, 1); } });
  jump(S, 1.14, S.mid + d * 2); at(S.P, e.a - d * 6); at(L, e.l); k.play(L, 'tell_F', 0.3, 0, 3); k.play(A, 'tell_S', 0.24, 0, 1); hush(S, 0.4); yield 0.5; k.cut(L, 'thrust', 0.24); k.go(L, e.l - d * 7, 0.2, k.eIn); k.play(A, 'leap', 0.1); A.trail = 0.3; yield 0.04;
  for (n = 0; n < 4; n++) { k.hop(A, X(n), 9, 0.17, -H4[n]); yield 0.17; k.halt(A); A.y = -H4[n]; A.x = X(n); sh[n] = 1; tw(sh, n, 0, 0.5, 'out'); k.play(A, n < 3 ? 'crouchland' : 'land', 0.09, 0, 1); k.sfx('clank', 1 + n * 0.16, 0.6); k.sfx('bell', 1.2 + n * 0.2, 0.35); k.spark(A.x, A.y, 5, PI / 2, 2, 90, 23, 22); if (n === 1) k.play(L, 'tell_G', 0.4, 0, 2); if (n === 2) k.play(L, 'dy_up', 0.3, 0, 1); yield n === 3 ? 0.05 : 0.035; if (n < 3) k.play(A, 'leap', 0.07); }
  k.play(A, 'du_high', 0.2, 0, 1); mute(k, 0.8); k.cam.zf = 1.08; yield 0.42;  // for once you look down at him
  k.play(A, 'air', 0.1, 0, 1); k.hop(A, L.x - d * 30, 5, 0.17, -54); yield 0.14; k.cut(A, 'axe', 0.07); k.lift(A, 0, 0.08, k.eIn); k.go(A, L.x - d * 40, 0.08); k.sfx('whoosh_s', 0.7); yield 0.08; ground(A, k); k.line(A.x + d * 8, -104, A.x + d * 27, -6, 7, 0.2); land(c, S, d); thud(S, A.x + d * 14, 0.7); k.play(L, 'stagger', 0.3, 0, 2); S.P.free = S.V.free = false; near(S, 1.1);
  yield* back1(S, L, e.l + d * 14, 0.34); k.play(L, 'turnaway', 0.5); yield 0.5; k.play(A, 'land', 0.2); run(S, A, e.a, 130); k.play(L, 'stand', 0.3); L.flip = d > 0; k.go(L, e.l, 0.3); yield 0.34;
  }, '013');

  // He looks for your shadow on the steel, to know where you are. At noon nobody has one
  add('S', 'noon', '', function* (c, A, L, d, S, k, q, o) {
  var e = end(S, d), w, n, u = { a: 0 };
  near(S, 1.2); k.play(L, 'tell_F', 0.3, 0, 3); k.play(A, 'tell_S', 0.24, 0, 1); yield 0.3; k.cut(L, 'thrust', 0.16); k.go(L, S.mid + d * 22, 0.16, k.eIn); k.play(A, 'leap', 0.08); k.sfx('leap', 0.7); k.lift(A, -170, 0.24, k.eOut); A.trail = 0.3; k.puff(A.x, 0, true); yield 0.26; A.hidden = true;
  jump(S, 1.3, L.x); k.play(L, 'stand', 0.2); hush(S, 0.9); yield 0.2; k.play(L, 'dy_nod', 0.8, 2, 2); k.sfx('tick', 0.8); yield 0.34; L.flip = d < 0; k.play(L, 'dy_nod', 0.8, 2, 2); k.sfx('tick', 0.7); yield 0.36;  // left. Right. Nothing on the steel but his own feet
  A.hidden = false; w = far(S, { lit: 0 }); w.p.x = 90 + d * 19; w.p.y = -184; w.r.x = 90 + d * 26; k.play(A, 'du_high', 0.2, 0, 1); w.over.push(function (g, fy) { if (u.a) dry(g, INK, w.p.X, fy + w.p.Y - 14, 90 + d * 19, fy - 190, 3, 0, 1, 5); }); yield 0.44; k.pose(A, 'axe', 1); u.a = 1; k.sfx('whoosh_s', 0.45); tw(w.p, 'y', -10, 0.24, 'in'); tw(w.p, 'x', 90 + d * 14, 0.24, 'in'); yield 0.2; k.play(L, 'dy_up', 0.1, 1, 1); yield 0.04;
  back(S); at(A, L.x - d * 49); k.halt(A); A.y = -60; A.flip = d < 0; L.flip = d > 0; jump(S, 1.1, L.x - d * 10); k.cut(A, 'axe', 0.05); k.lift(A, 0, 0.05, k.eIn); yield 0.05; ground(A, k); k.line(A.x + d * 14, -190, A.x + d * 24, -4, 8, 0.24); land(c, S, d); thud(S, A.x + d * 16, 0.8); o.part = { x: L.x, y: 40, a: 0, k: 1 }; k.sfx('gust', 0.6); k.hold(0.1);
  k.play(L, 'swept', 0.3); loose(S, 1.05); yield* back1(S, L, e.l, 0.44); k.play(A, 'flip', 0.4, 1, 5); k.hop(A, e.a, 18, 0.4); A.land = 'land'; yield* nod(S, L);
  }, '2');

  // == GUARD against his STRIKE

  // His stroke opens the plain and the sky to the edge of the world. Behind your small blade a wedge of it stays whole
  add('G', 'lee', 'h', function* (c, A, L, d, S, k, q, o) {
  var e = end(S, d), w, u = { k: 0 }, x, hr = o.hour, dn = hr === 1 || hr === 2 ? 15 : 0;
  near(S, 1.05); k.play(L, 'du_high', 0.5); k.play(A, 'tell_G', 0.5, 0, 2); hush(S, 0.7); yield 0.7; k.play(A, 'guard', 0.12, 0, 1); k.cut(L, 'strike', 0.16); k.sfx('swing', 0.5); k.go(L, A.x + d * 50, 0.16, k.eIn); L.trail = 0.2; yield 0.16;
  k.arc(L, 0, 46, 1); clang(S, A.x + d * 18, -34, 1.3); k.play(A, 'deflect', 0.3, 1, 2); k.sfx('clang', 0.4); k.sfx('door_burst', 0.6, 0.9); k.hold(0.16); yield 0.1;
  w = far(S, { jolt: 2, sx: 90 + d * 66, z: 0.5, k: 0.5 }); x = 90 + d * 14; w.p.x = x; w.r.x = x + d * 25; w.p.rim = 1;
  // two arms of a cut that part at his blade and run out of the picture: above you through the sky, below you through the ground
  w.sky.push(function (g, fy) { var i, X, a, b, n = u.k * 190, v = v3(w.t); for (i = 0; i < n; i++) { X = x - d * (6 + i); a = 10 + i * 0.62 + (K.fl(i + v * 7, 2) - 0.5) * 3; b = 10 + i * 1.5 + (K.big(i, 5, 12) - 0.5) * 14 * M.min(1, i / 30); ink(g, X, fy - b - 3, 1, b - a + 6); F(g, U[hr === 2 ? (K.st(i, v * 9) > 0.3 ? 2 : 1) : 6], X, fy - b, 1, b - a); if (K.st(i * 3, v * 31) > 0.62) F(g, U[hr === 2 ? 0 : 4], X, fy - b + (b - a) * h3(i, v, 3), 1, (b - a) * 0.4); } });
  w.mid.push(function (g, fy) { var i, X, a, b, n = u.k * 190, v = v3(w.t); for (i = 0; i < n; i++) { X = x - d * (6 + i); a = dn + 4 + i * 0.34; b = dn + 5 + i * 0.62 + (K.fl(i, 7 + v) - 0.5) * 4; bone(g, X, fy + a - 2, 1, 2 + (K.st(i, 60) > 0.5 ? 2 : 0)); ink(g, X, fy + a, 1, b - a); if (K.st(i, v * 40 + 3) > 0.5) F(g, U[5], X, fy + b, 1, 2); if (h3(i, 1, 8) > 0.86) ink(g, X, fy + a - (1 - u.k) * 40 * h3(i, 2, 8) - 5, 3, 4); } });
  k.sfx('thunder', 0.7); k.sfx('stone', 0.5); tw(u, 'k', 1, 0.3, 'out'); yield 0.3; w.jolt = 1; k.sfx('gust', 0.5); yield 0.35; w.jolt = 0; mute(k, 0.7); yield 0.5;  // and in the middle of it, you
  back(S); cutGround(S, A.x - d * 14, A.x - d * 74); o.part = { x: A.x, y: -60, a: -0.6 * d, k: 1 }; jump(S, 1.5, A.x + d * 18); k.play(A, 'lock', 0.3); k.play(L, 'lock', 0.3); k.sfx('tick', 0.6); yield 0.34;  // his blade still lies on yours
  k.play(A, 'parry', 0.12, 1, 2); k.play(L, 'swept', 0.14); clang(S, A.x + d * 18, -44, 0.5, -0.6); k.sfx('guard_break', 1.2); yield 0.13; k.cut(A, 'pommel', 0.09); k.go(A, L.x - d * 36, 0.09, k.eIn); yield 0.09;
  land(c, S, d); k.ring(L.x - d * 6, -26, 34, 1, 0.22, 23, 4); k.sfx('shove', 0.7); loose(S, 1.05); k.play(L, 'hit', 0.14, 1, 1); yield* back1(S, L, e.l, 0.4); k.play(A, 'stand', 0.2); yield* nod(S, L);
  });

  // You are not where he strikes, the great sword is. It hums, and what hums in his hands is his own blow. You lay a hand on the steel, and it is quiet
  add('G', 'hum', '', function* (c, A, L, d, S, k, q, o) {
  var e = end(S, d), x = o.swordX, j = 1, n, u = { r: 0 };
  near(S, 1.15); k.play(A, 'tell_G', 0.3, 0, 2); k.go(A, x - d * 12, 0.34, k.eIO); k.play(L, 'tell_S', 0.4, 0, 3); k.go(L, x + d * 66, 0.36, k.eIO); hush(S, 0.4); yield 0.5; k.cut(L, 'strike', 0.17); k.go(L, x + d * 44, 0.17, k.eIn); L.trail = 0.2; k.sfx('swing', 0.6); yield 0.07; k.play(A, 'sway', 0.14, 0, 1); k.go(A, x - d * 42, 0.12, k.eOut); yield 0.1;
  q.back.push(function (g, ox, fy, t) { if (u.r <= 0) return; for (var i = 0; i < 5; i++) { var X = x + (i - 2) * 8 + M.sin(t * 95 + i * 2) * u.r * 3; for (var y = 0; y < 190; y += 2) if (K.st(i * 9 + y, M.floor(t * 12) * 7 + i) > 0.8 - u.r * 0.3) F(g, U[i & 1 ? 6 : 4], X - ox, fy - y, 1, 5); } });
  k.arc(L, 0, 46, 1); clang(S, x + d * 6, -44, 1.2); hum(S, 1.2); u.r = 1; k.sfx('clang', 0.4); k.shake(6); k.hold(0.14); k.ring(x, -44, 90, 1, 0.5, 23, 5); k.play(L, 'lock'); L.haste = 0; near(S, 1.3); q.step = function () { j = -j; L.x += j * 1.5; if (L.x === L.px) L.x += j; }; for (n = 0; n < 5; n++) { k.ring(x, -44 - n * 14, 40 + n * 16, 1, 0.3, 23, 2); k.spark(L.x - d * 22, -34, 4, -PI / 2, 4, 130, 23, 22); k.sfx('bell', 0.5 + n * 0.02, 0.5 - n * 0.06); yield 0.12; }  // he holds on to it. It does not help
  L.haste = 1; k.play(L, 'stagger', 0.3, 0, 1); k.go(A, x - d * 13, 0.3, k.eIO); k.play(A, 'offhand', 0.3, 0, 2); yield 0.3; k.sfx('candle_out', 0.6); q.step = null; u.r = 0; o.ring = 0; mute(k); k.hit.hush(0.5, 0.4); k.puff(x - d * 6, 0, true, -28); yield 0.55;  // your palm. Silence
  k.play(L, 'tell_G', 0.2, 0, 0); k.cut(A, 'thrust', 0.1); k.go(A, L.x - d * 46, 0.1, k.eIn); k.sfx('whoosh_f', 1.2); yield 0.1; k.line(A.x, -18, L.x + d * 34, -26, 3, 0.18); land(c, S, d); k.play(L, 'twisted', 0.24); loose(S, 1.1); k.play(L, 'lookhands7', 0.6, 0, 2); yield* back1(S, L, e.l, 0.4); yield 0.2; k.play(A, 'land', 0.2); run(S, A, e.a, 130); yield* nod(S, L);
  });

  // He drives you back the length of the plain, your blade a plough. When the stroke is spent he is far from home, and you take him back along the same furrow
  add('G', 'plough', '', function* (c, A, L, d, S, k, q, o) {
  var x0 = S.mid + d * 22, x1 = S.mid - d * 92, x2 = S.mid + d * 60, f = { a: x0, b: x0 }, n, t;
  function clods(X, n, s) { for (var i = 0; i < n; i++) k.spark(X, -2, 3, s > 0 ? -0.8 : PI + 0.8, 0.7, 170 + i * 30, 23, 21); if (o.hour !== 2) k.burst('dust', X, -2, 5, s > 0 ? -0.9 : PI + 0.9, 0.8, 1.6); }
  q.front.push(function (g, ox, fy, t) { var a = M.min(f.a, f.b), b = M.max(f.a, f.b), x, v = v3(t), z; for (x = a; x < b; x += 2) { z = M.min(1, (x - a) / 12, (b - x) / 12 + 0.3); ink(g, x - ox, fy + 1, 2, 7 * z); F(g, U[K.st(x, v * 9) > 0.3 ? 6 : 4], x - ox, fy + 7 * z + (K.fl(x, v) - 0.5) * 2, 2, 2); if (K.fl(x, 5) > 0.7) F(g, U[5], x - ox, fy - 1 - K.fl(x, 9) * 3, 2, 2); } });
  near(S, 1.1); k.play(L, 'tell_S', 0.4, 0, 3); k.play(A, 'dash', 0.3); k.go(A, x0, 0.3, k.eIO); k.go(L, x0 + d * 74, 0.3, k.eIO); yield 0.34; k.play(A, 'du_plant', 0.16); k.sfx('stone', 1.1); k.shake(2); hush(S, 0.3); yield 0.34; k.cut(L, 'spin', 0.18); L.trail = 0.3; k.go(L, x0 + d * 53, 0.18, k.eIn); k.sfx('swing', 0.5); yield 0.18;
  clang(S, x0 + d * 22, -28, 1.2); k.sfx('clang', 0.45); k.hold(0.1); k.play(A, 'deflect', 0.2, 1, 1); A.haste = 0.12; k.play(L, 'lock'); t = 0.62; k.go(A, x1, t, k.eOut); k.go(L, x1 + d * 53, t, k.eOut); S.P.free = S.V.free = true; k.cam.zf = 1.15; k.cam.fast = 14;
  for (n = 0; n < 12; n++) { f.b = A.x + d * 6; k.cam.hold = A.x + d * 26; clods(A.x + d * 4, 2, -d); k.sfx('stone', 0.7 + n * 0.03, 0.6 - n * 0.04); k.shake(2.5 - n * 0.18); yield t / 12; } f.b = x1 + d * 6; mute(k, 0.8); A.haste = 1; k.cam.zf = 1.35; k.play(L, 'stagger', 0.7, 2, 3); yield 0.5;
  k.sfx('tick', 1.3); k.play(A, 'tell_S', 0.18, 0, 1); yield 0.2; k.cut(A, 'uppercut', 0.08); k.go(A, x1 - d * 9, 0.08); S.st.top = 'p'; yield 0.08; k.arc(A, 1, 36, 1); land(c, S, d); clods(A.x + d * 12, 5, d); k.sfx('cut_big', 0.8); k.play(L, 'hit', 0.1, 1, 1); t = 0.56; k.cam.zf = 1.05; yield 0.05; k.play(L, 'skid'); k.go(L, x2, t, k.eOut); L.skid = t; k.play(A, 'dash'); k.go(A, x2 - d * 56, t, k.eOut);
  for (n = 0; n < 10; n++) { k.cam.hold = L.x - d * 28; clods(L.x - d * 8, 2, d); k.sfx('stone', 1 - n * 0.03, 0.5 - n * 0.04); yield t / 10; } S.P.free = S.V.free = false; near(S, 1.1); k.play(A, 'land', 0.2); k.play(L, 'crouchland', 0.5, 1, 4); yield 0.4; cutGround(S, x1, x2); k.play(L, 'dy_nod', 0.7, 3, 4); yield 0.4;
  });

  // == FEINT against his GUARD

  // You are gone among the planted blades: one more of them, quite still. He walks past you. You ring your blade, so that he can turn round
  add('F', 'among', '', function* (c, A, L, d, S, k, q, o) {
  var e = end(S, d), xs = [-140, -84, 62, 102], n, X = S.mid + d * 14, r = 0;
  near(S, 1.1); k.play(L, 'guard', 0.3, 0, 2); k.play(A, 'tell_F', 0.2, 1, 3); yield 0.26; k.play(A, 'slide'); A.trail = 0.3; k.sfx('dash', 1.3); k.go(A, S.mid + d * 10, 0.16, k.eIn); k.play(L, 'tell_G', 0.2, 0, 3); k.puff(A.x, 0, true); yield 0.15; k.dark(0.4); yield 0.05;
  function great(g, x, fy, h, l, b) { for (var y = 0; y < h; y++) { var w = y < h * 0.72 ? 7 : 3; ink(g, x + l * y - w / 2 - 2, fy + b - y, w + 4, 1); if (y < h * 0.7) F(g, U[up(y, h | 0) > 0.3 ? 5 : 3], x + l * y - 3, fy + b - y, 3, 1); } ink(g, x + l * h * 0.74 - 9, fy + b - h * 0.76 - 1, 19, 6); F(g, U[5], x + l * h * 0.74 - 8, fy + b + 1 - h * 0.76, 16, 2); }
  q.front.push(function (g, ox, fy) { for (var i = 0; i < xs.length; i++) great(g, S.mid + xs[i] - ox, fy, [92, 60, 112, 70][i], [0.12, -0.1, 0.05, 0.2][i], [20, 24, 32, 10][i]); });
  k.dark(0); at(A, X); k.halt(A); A.flip = d < 0; k.play(A, 'dy_still', 0.05, 1, 2); at(L, S.mid + d * 82); jump(S, 1.25, S.mid + d * 34); S.st.top = 'p'; hush(S, 1.2); k.play(L, 'stalk'); k.go(L, X + d * 38, 0.8, k.eLin); tw(k.cam, 'hold', S.mid + d * 4, 1.5, 'io');
  for (n = 0; n < 3; n++) { k.sfx('step', 0.6, 0.6); yield 0.3; } k.play(L, 'stand', 0.2); k.sfx('tick', 0.5); yield 0.4; k.play(L, 'stalk'); k.go(L, X - d * 56, 0.86, k.eLin); for (n = 0; n < 3; n++) { k.sfx('step', 0.6, 0.6); yield 0.3; }  // he has passed you
  k.play(L, 'stand', 0.1); yield 0.1; k.sfx('bell', 1.5, 1); k.sfx('clash_s', 1.6, 0.5); k.ring(X + d * 6, -30, 26, 1, 0.4, 23, 2); k.spark(X + d * 6, -34, 5, -PI / 2, 3, 80, 23, 22); A.flip = d > 0; k.play(A, 'idle', 0.2); yield 0.34; L.flip = d < 0; k.play(L, 'guard', 0.14, 0, 1); yield 0.16;  // here
  S.st.top = 'p'; k.cut(A, 'thrust', 0.09); k.go(A, L.x + d * 46, 0.09, k.eIn); yield 0.09; k.line(A.x, -17, L.x - d * 40, -24, 3, 0.18); land(c, S, -d); L.flip = d < 0; k.play(L, 'twisted', 0.24); near(S, 1.1, L.x + d * 16); yield* back1(S, L, L.x - d * 18, 0.26); yield* nod(S, L);
  jump(S, 1.05, S.mid); q.front.length = 0; S.P.free = S.V.free = false; at(A, e.a + d * 22); at(L, e.l - d * 12); A.flip = d < 0; L.flip = d > 0; k.play(L, 'walk'); k.go(L, e.l, 0.3, k.eLin); k.play(A, 'land', 0.3); k.go(A, e.a, 0.3); yield 0.3;
  }, '0');

  // You throw your blade so high that it is gone. He looks up. You go and stand beside him and look up too
  add('F', 'gone', '', function* (c, A, L, d, S, k, q, o) {
  var e = end(S, d), b = { y: 0, on: 0, a: 0, q: 0 }, n;
  q.front.push(function (g, ox, fy, t) { if (!b.on) return; if (b.on > 3) { b.q += b.on === 4 ? 0.3 : 0.38; var r = b.on === 4 ? 4 + 3 * M.sin(b.q * 2) : 26, C = b.on === 4 ? 1 : M.cos(b.q), s = b.on === 4 ? 0 : M.sin(b.q), z, X = b.x - ox, Y = fy + b.y; if (b.on === 4) { ink(g, X - r - 2, Y - 2, r * 2 + 4, 5); ink(g, X - 2, Y - r - 2, 5, r * 2 + 4); bone(g, X - r, Y, r * 2, 1); bone(g, X, Y - r, 1, r * 2); return; } for (z = -8; z < r; z++) ink(g, X + C * z - 2, Y + s * z - 2, 5, 5); for (z = -7; z < 8; z++) ink(g, X - s * z - 1, Y + C * z - 1, 4, 4); for (z = 0; z < r; z++) bone(g, X + C * z - 1, Y + s * z - 1, 3, 3); for (z = -6; z < 7; z++) F(g, U[5], X - s * z, Y + C * z, 2, 2); for (z = -8; z < 0; z++) F(g, HOOD[1], X + C * z, Y + s * z, 2, 2); return; } var i, x = b.x - ox, y = fy + b.y, up1 = b.on < 2 ? 1 : -1; for (i = 0; i < 30; i++) { ink(g, x - 2, y - i * up1, 4, 1); bone(g, x - 1, y - i * up1, 2, 1); } ink(g, x - 6, y + 1, 12, 3); F(g, U[5], x - 5, y + 2, 10, 1); F(g, HOOD[1], x - 1, y + 4, 3, 7); if (b.on < 3) dry(g, U[o.hour === 2 ? 1 : 6], x, y + up1 * 10, x, y + up1 * 70, 2, 0, 1, 5); });
  near(S, 1.1); k.play(L, 'guard', 0.3, 0, 2); k.play(A, 'tell_S', 0.3, 0, 2); k.go(A, A.x + d * 8, 0.3); hush(S, 0.3); yield 0.42; A.carry = ''; k.play(A, 'overback', 0.14, 0, 1); b.x = A.x + d * 8; b.y = -40; b.on = 1; tw(b, 'y', -330, 0.24, 'in'); k.sfx('whoosh_s', 1.2); k.sfx('swing', 1.4); yield 0.24;
  b.on = 0; k.play(A, 'dy_up', 0.3, 0, 1); k.play(L, 'tell_G', 0.2, 0, 1); yield 0.2; k.play(L, 'dy_up'); mute(k); near(S, 1); yield 0.5; A.flip = d < 0; k.play(A, 'walk'); k.go(A, L.x - d * 38, 0.95, k.eLin); near(S, 1.2); for (n = 0; n < 4; n++) { k.sfx('step', 0.9, 0.35); yield 0.24; } k.play(A, 'dy_up'); near(S, 1, L.x - d * 12); yield 0.5;  // a good deal of nothing happens. Then a star that was not there
  b.x = L.x + d * 38; b.y = -196; b.on = 4; k.sfx('eye_open', 1.7, 0.4); yield 0.5; k.sfx('whoosh_f', 0.6); b.on = 5; tw(b, 'y', -34, 0.5, 'in'); for (n = 0; n < 5; n++) { k.sfx('whoosh_f', 0.9 + n * 0.12, 0.3 + n * 0.1); yield 0.096; } b.y = -30; b.on = 3; clang(S, b.x, -3, 0.5); k.sfx('stone', 1.1); k.shake(3); k.puff(b.x, 0, true); L.flip = d < 0; k.play(L, 'stand', 0.1); yield 0.3;
  k.play(A, 'pushaside', 0.1, 0, 1); k.go(A, L.x - d * 40, 0.1); yield 0.1; L.flip = d > 0; k.pose(A, 'pushaside', 2); land(c, S, d); k.sfx('shove', 0.9); k.ring(L.x - d * 5, -30, 26, 1, 0.2, 23, 3); k.play(L, 'hit', 0.2, 1, 1); k.hold(0.05); yield 0.05; k.play(L, 'stagger', 0.4, 0, 2); near(S, 1); yield* back1(S, L, b.x + d * 36, 0.34);
  k.play(L, 'dy_nod', 0.8, 1, 4); k.play(A, 'walk'); k.go(A, b.x - d * 9, 0.36, k.eLin); yield 0.38; k.play(A, 'land', 0.2); b.on = 0; A.carry = undefined; k.sfx('draw', 1.2); yield 0.16; k.play(A, 'flip', 0.4, 1, 5); k.hop(A, e.a, 20, 0.44); A.land = 'land'; k.sfx('leap', 1.1); k.play(L, 'stand', 0.3); k.go(L, e.l, 0.4); yield 0.46;
  });

  // You do not cut him. You cut the ground, once round him, and he goes down with it by a man's height. Now you are the taller one
  add('F', 'taller', 'h', function* (c, A, L, d, S, k, q, o) {
  var e = end(S, d), w, u = { a: 0, y: 0 }, X = L.x, W = 27, n;
  near(S, 1.2); k.play(L, 'du_plant', 0.3); k.play(A, 'tell_S', 0.3, 0, 3); hush(S, 0.3); yield 0.44; k.cut(A, 'low', 0.1); k.play(A, 'slash2', 0.2, 1, 2); k.go(A, A.x + d * 10, 0.1); yield 0.1; k.sfx('stone', 0.7); k.sfx('cut_big', 0.8); clang(S, A.x + d * 24, -2, 0.6, d > 0 ? -0.6 : PI + 0.6); yield 0.1;
  w = far(S, { x: 90 - d * 10, k: 0.55, z: 0.46, sx: 90 - d * 48, shade: 0, jolt: 1, r: { rim: 1 }, p: { rim: 1, lit: o.hour === 3 ? 0 : undefined } });  // the crack runs from your point to him, round behind him, and closes
  w.mid.push(function (g, fy) { var i, s = 90 - d * 10 + (A.x - S.mid) * w.k + d * 10, x2 = 90 - d * 10 + (X - S.mid) * w.k, r = 34, R2 = o.hour === 1 ? 5 : 12, i1 = M.min(1, u.a * 2.4), t2 = M.max(0, (u.a - 0.42) / 0.58), a, x, y, y0 = o.hour === 1 ? 7 : 16, x3 = x2 - d * r; for (i = 0; i < 40 * i1; i++) { a = i / 40; x = s + (x3 - s) * a; y = 5 + (y0 - 5) * a + (K.fl(i, 4) - 0.5) * 3; ink(g, x - 2, fy + y - 1, 5, 5); bone(g, x - 1, fy + y, 4, 2); } for (i = 0; i < 90 * t2; i++) { a = PI + i / 90 * PI * 2; x = x2 + d * M.cos(a) * r; y = y0 + M.sin(a) * R2; ink(g, x - 2, fy + y - 1, 5, 6); bone(g, x - 1, fy + y + 2, 4, 2); if (i > 90 * t2 - 5) F(g, U[5], x, fy + y - 9 * h3(i, M.floor(w.t * 20), 1), 2, 5); } });
  tw(u, 'a', 1, 0.62, 'io'); for (n = 0; n < 8; n++) { k.sfx('stone', 1.1 + n * 0.06, 0.4 + n * 0.05); yield 0.078; } w.jolt = 0; mute(k, 0.8); yield 0.3;
  back(S); q.front.push(function (g, ox, fy, t) { if (u.y < 0.5) return; var x = X - ox, i, y, v = v3(t); ink(g, x - W, fy, W * 2, 22); for (i = -W; i < W; i++) { y = M.sqrt(M.max(0, 1 - i * i / (W * W))) * 6; ink(g, x + i, fy + y, 1, 26); F(g, U[K.st(i + 40, v * 9) > 0.3 ? 6 : 4], x + i, fy + y + (K.big(i + 50, v, 5) - 0.5) * 3, 1, K.fl(i + 50, v) > 0.5 ? 2 : 1); if (K.fl(i + 50, 3) > 0.6) F(g, U[3], x + i, fy + y + 4, 1, 5 + K.fl(i + 50, 8) * 9); } });
  q.back.push(function (g, ox, fy) { if (u.y < 0.5) return; for (var i = -W - 4; i < W + 4; i += 2) { var y = M.sqrt(M.max(0, 1 - i * i / ((W + 4) * (W + 4)))) * 6; ink(g, X - ox + i, fy - y, 2, y * 2 + 4); F(g, U[5], X - ox + i, fy - y - 1, 2, 1); } });
  jump(S, 1.2, X - d * 34); L.sink = true; tw(u, 'y', 30, 0.2, 'in'); q.step = function () { L.y = u.y; L.x = X; }; k.sfx('door_burst', 0.6); k.sfx('stone', 0.5); k.shake(5); k.burst('dust', X - d * 20, 0, 12, -PI / 2, 1.5, 2); k.burst('dust', X + d * 20, 0, 12, -PI / 2, 1.5, 2); k.play(L, 'guard', 0.3, 0, 2); yield 0.24; k.sfx('land', 0.5); k.kick(0, 6); yield 0.3;
  k.play(A, 'walk'); k.go(A, X - d * 44, 0.45, k.eLin); yield 0.45; k.play(A, 'stand', 0.2); k.play(L, 'dy_up', 0.4, 0, 1); k.sfx('tick', 0.7); yield 0.6;  // he has to look up. He sees that it is good
  k.play(A, 'bladeat', 0.2, 0, 1); k.go(A, X - d * 38, 0.12); yield 0.17; land(c, S, d); k.halt(L); L.flip = d > 0; k.sfx('clash_s', 1.7, 0.5); k.play(L, 'dy_nod', 0.4, 1, 2); yield 0.55; k.play(A, 'du_hand', 0.24); k.play(L, 'tell_G', 0.2, 0, 1); yield 0.3; q.step = null; k.sfx('leap', 0.6); tw(u, 'y', 8, 0.3, 'out');
  k.play(L, 'leap', 0.12); k.go(L, e.l, 0.4, k.eOut); L.sink = false; k.lift(L, -10, 0.24, k.eOut); loose(S, 1.05); yield 0.24; k.lift(L, 0, 0.16, k.eIn); k.play(A, 'flip', 0.36, 1, 5); k.hop(A, e.a, 16, 0.4); yield 0.2; k.play(L, 'stand', 0.2); q.front.length = q.back.length = 0; k.puff(X, 0, true); yield 0.3;  // and he takes your hand out of it
  }, '013');

  // You turn your blade until the sun stands in it, and send it to him: over the ground, up his coat, into his face. He guards himself against the light
  add('F', 'glint', '', function* (c, A, L, d, S, k, q, o) {
  var e = end(S, d), b = { k: 0, x: 0, y: 0, r: 5 }, n, T = 0;
  function src() { var h = A.rig7.hist, r = h[2] * PI / 180; return [A.x + d * (h[0] + M.cos(r) * h[3] * 0.6), A.y - h[1] - M.sin(r) * h[3] * 0.6]; }
  q.front.push(function (g, ox, fy, t) { if (b.k < 0.03) return; var s = src(), n = M.abs(b.x - s[0]), i, j, u, y, w, v = 41 * v3(t), r = b.r * b.k, x; for (i = 4; i < n - r; i++) { u = i / n; x = s[0] + (b.x - s[0]) * u - ox; y = fy + s[1] + (b.y - s[1]) * u; w = 1 + u * r * 1.5; for (j = -w; j <= w; j++) if (K.st(i + 40, (j * 6 | 0) + v) > 0.62 + 0.2 * (1 - b.k)) F(g, U[6], x, y + j, 2, 1); }
    for (j = -r - 1; j <= r + 1; j++) { w = M.sqrt(M.max(0, (r + 1) * (r + 1) - j * j)) + (K.fl(j + 20, v) - 0.5) * 3; ink(g, b.x - ox - w - 1, fy + b.y + j, w * 2 + 2, 1); if (M.abs(j) <= r) bone(g, b.x - ox - w, fy + b.y + j, w * 2, 1); } for (j = 0; j < 4; j++) { w = r + 4 + 5 * h3(j, T | 0, 9); n = j * PI / 2 + 0.6; bone(g, b.x - ox + M.cos(n) * w, fy + b.y + M.sin(n) * w, 2, 1); } });
  q.step = function (dt) { T += dt * 12; if (b.on) { b.x += (L.x - d * (L.eyeX - 3) - b.x) * 0.4; b.y += (3 - L.eyeY - b.y) * 0.4; } }; near(S, 1.08); k.play(L, 'guard', 0.3, 0, 1); k.play(A, 'du_salute', 0.3, 0, 1); hush(S, 0.4); yield 0.5; b.x = A.x + d * 26; b.y = 1; k.sfx('eye_open', 1.5, 0.5); tw(b, 'k', 1, 0.16, 'out'); yield 0.24;
  tw(b, 'x', L.x - d * 6, 0.62, 'io'); for (n = 0; n < 5; n++) { k.sfx('glass_clink', 1.2 + n * 0.1, 0.25); yield 0.128; } tw(b, 'y', -(L.eyeY || 44) + 3, 0.42, 'io'); tw(b, 'r', 6, 0.42, 'in'); yield 0.36;  // it climbs up his coat
  k.play(L, 'tell_G', 0.1, 1, 3); S.st.top = 'p'; mute(k, 0.8); L.hurt = 0.05; k.go(L, L.x + d * 5, 0.2, k.eOut); b.on = 1; yield 0.42;  // his blade is before his eyes now, and there he keeps it
  k.play(A, 'sprint'); k.go(A, L.x - d * 66, 0.24, k.eLin); yield 0.22; tw(b, 'k', 0, 0.12, 'in'); k.cut(A, 'slash2', 0.08); k.go(A, L.x - d * 58, 0.09, k.eIn); yield 0.085; k.line(A.x + d * 6, -4, L.x + d * 26, -28, 4, 0.18); land(c, S, d); k.sfx('cut_big', 1.1); k.hold(0.07); k.play(L, 'twisted', 0.24); near(S, 1.1); yield* back1(S, L, e.l, 0.4);
  k.play(A, 'land', 0.2); run(S, A, e.a, 150); yield* nod(S, L); A.flip = d < 0;
  }, '123');

  // The great sword is a balance, and its guard is the beam. He waits for you to come down on him; you come down on the other end
  add('F', 'balance', 'h', function* (c, A, L, d, S, k, q, o) {
  var e = end(S, d), w, n, X = 90 - d * 74;
  near(S, 1.15); k.play(L, 'guard', 0.3, 0, 2); k.play(A, 'crouchland', 0.36, 1, 2); hush(S, 0.3); yield 0.42; k.play(A, 'leap', 0.08); k.sfx('leap', 0.6); k.lift(A, -170, 0.24, k.eOut); A.trail = 0.3; k.puff(A.x, 0, true); yield 0.12; k.play(L, 'tell_G', 0.24, 0, 3); yield 0.2;
  w = far(S, { p: { x: 90 - d * 30, y: -178, rim: 1 }, r: { x: 90 + d * 62, rim: 1 }, tilt: 0 }); k.pose(A, 'overback', 1); mute(k, 0.9); tw(w.p, 'x', X, 0.5, 'out'); yield 0.5; k.pose(A, 'axe', 1); k.sfx('whoosh_s', 0.5); tw(w.p, 'y', 0, 0.2, 'in'); yield 0.2;
  k.play(A, 'crouchland', 0.3, 1, 2); k.sfx('door_burst', 0.5); k.sfx('clang', 0.35); hum(S, 1); w.jolt = 5; w.hum = 0.6; tw(w, 'tilt', -d * 0.34, 0.12, 'out'); k.play(L, 'launch', 0.3, 0, 2); tw(w.r, 'y', -120, 0.6, 'out'); tw(w.r, 'x', 90 + d * 46, 0.6, 'lin'); k.sfx('gust', 0.5); yield 0.2; w.jolt = 0; k.play(L, 'flung'); L.haste = 0.6; tw(w, 'hum', 0, 0.6);  // the clouds go down with your end, and he goes up with his
  k.play(A, 'sprint'); tw(w.p, 'x', 90 + d * 22, 0.42, 'in'); for (n = 0; n < 5; n++) { k.sfx('step', 1 + n * 0.12, 0.7); yield 0.084; } k.play(A, 'leap', 0.1); tw(w.p, 'y', -80, 0.14, 'out'); yield 0.13;
  back(S); k.halt(A); k.halt(L); L.haste = 1; at(L, S.mid + d * 40); at(A, L.x - d * 46); A.y = -76; L.y = -92; A.flip = d < 0; L.flip = d > 0; k.play(L, 'float'); k.play(A, 'air', 0.2, 0, 1); jump(S, 1.05, L.x - d * 20); hush(S, 0.4); k.lift(L, -96, 0.3); k.lift(A, -84, 0.3); yield 0.26;  // up here nobody has any weight
  k.cut(A, 'spin', 0.08); yield 0.08; k.slash(A.x + d * 10, A.y - 24, 40, H.rad(d, -0.2), d, 10, 0.8, 1); land(c, S, d); k.halt(L); k.play(L, 'undone', 0.3, 0, 1); k.sfx('cut_big', 0.9); k.lift(L, 0, 0.34, k.eIn); k.go(L, e.l + d * 8, 0.34); k.lift(A, 0, 0.4, k.eIn); k.go(A, e.a + d * 14, 0.4); k.play(A, 'flip', 0.3, 2, 4); A.land = 'crouchland'; yield 0.26; k.play(L, 'crouchland', 0.6, 0, 3); L.flip = d > 0; loose(S, 1.05); yield 0.08; thud(S, L.x, 1); o.part = { x: L.x, y: 40, a: 0, k: 1 }; hum(S, 0.5);
  yield 0.4; k.play(L, 'dy_nod', 0.7, 2, 4); yield 0.6;
  }, '2');

  // == THE LAST BLOWS.

  // You greet each other. You drive him into the foot of the great sword, and the cut goes on without you: a crack of light, up to where the sky ends
  add('S', 'foot', 'hz', function* (c, A, L, d, S, k, q, o) {
  var w, u = { a: 0 }, n, x = o.swordX, dark = o.hour === 2, X = 90 + d * (dark ? 6 : 26);
  near(S, 1.1); k.play(A, 'du_salute'); k.play(L, 'du_salute'); k.sfx('draw', 0.8, 0.7); hush(S, 0.8); yield 0.95;
  w = far(S, { sx: X, z: 0.4, p: { x: dark ? X - d * 72 : 90 - d * 80 }, r: { x: X, rim: 1, lit: 1 } }); u.x = w.p.x; k.play(L, 'tell_F', 0.4, 0, 3); k.pose(A, 'iaidraw', 1); mute(k); yield 0.6;
  w.mid.push(function (g, fy) { if (u.a <= 0) return; var y, b, X, v = v3(w.t); for (y = 0; y < 230 * u.a; y++) { X = w.sx + M.round((K.big(y, 3, 17) - 0.5) * 11); b = 1 + (y < 90 ? 3 - y / 30 : 0) + (up(y, v * 11) > 0.6 ? 1 : 0); bone(g, X - b / 2, fy - y, b, 1); if (y % 37 === 20) dry(g, U[5], X, fy - y, X + (y % 2 ? 11 : -11), fy - y - 17, 2, 0, 1, y); } });
  k.play(A, 'sprint'); tw(w.p, 'x', X - d * 24, 0.44, 'in'); for (n = 0; n < 6; n++) { k.sfx('step', 0.9 + n * 0.12, 0.6); yield 0.068; } k.play(A, 'thrust', 0.06, 1, 2); k.play(L, 'slamwall', 0.4, 1, 1); L.flip = d > 0; yield 0.04; k.sfx('final_blow'); w.over.push(function (g, fy) { if (u.a < 0.3) dry(g, U[dark ? 0 : 6], u.x, fy - 7, X - d * 2, fy - 8, 6, 0, 1, 2); }); w.jolt = 5; k.hold(0.2);
  if (w.hour === 0 || w.hour === 3) w.fell = function (b) { return M.abs(b.x - w.sx) < u.a * 150 - b.y && b.z < 0.4; }; tw(u, 'a', 1, 0.8, 'in'); for (n = 0; n < 8; n++) { k.sfx('stone', 0.6 + n * 0.1, 0.8); w.jolt = 4 - n * 0.3; yield 0.1; } w.hum = 1; hum(S, 1.4); k.sfx('thunder', 0.6); tw(w, 'hum', 0, 1.1, 'lin'); w.jolt = 1; yield 0.9;
  back(S); at(L, x); at(A, x - d * 46); A.flip = d < 0; jump(S, 1.35, x - d * 14); k.pose(A, 'thrust', 2); k.play(L, 'slamwall', 0.5, 1, 2); land(c, S, d); L.flip = d > 0; k.play(L, 'slamwall', 0.4, 1, 1); hum(S, 0.8); yield 0.5; k.play(A, 'land', 0.4); k.go(A, x - d * 72, 0.6, k.eIO); k.play(L, 'dy_nod', 1.4, 1, 4); yield 0.9; k.cam.zf = 1.05; S.mid = x; yield 0.4;
  });

  // Your cut goes over his head and he has guarded for nothing. You put your blade away. Then the sky behind him comes apart along the cut
  add('F', 'sky', 'hz', function* (c, A, L, d, S, k, q, o) {
  var e = end(S, d), w, u = { k: 0 }, hr = o.hour, n;
  near(S, 1.1); k.play(L, 'du_plant', 0.4); k.pose(A, 'iaidraw', 0); k.go(A, S.mid - d * 32, 0.36, k.eIO); yield 0.36; k.play(A, 'iaidraw', 0.4, 0, 1); hush(S, 0.6); yield 0.6; k.play(L, 'tell_G', 0.1, 0, 2); k.play(A, 'iaidraw', 0.3, 2, 3); k.sfx('screen_cut'); k.sfx('swing', 0.5); k.line(L.x - d * 150, -56, L.x + d * 150, -112, 8, 0.3); k.kick(0, -4); yield 0.4;
  mute(k); k.play(L, 'stand', 0.3); yield 0.4; k.play(L, 'dy_nod', 0.4, 1, 1); yield 0.45; k.play(A, 'sheathe7', 0.8); k.play(L, 'stand', 0.3); yield 0.62; k.sfx('sheathe', 1);  // he looks down at himself. Nothing
  w = far(S, { x: 90, shade: hr === 3 ? 0 : 1, sx: 90 - d * 58, p: { x: 90 - d * 18 }, r: { x: 90 + d * 20 } }); k.play(A, 'stand'); yield 0.4;
  function edgeOf(i, s) { return -98 - (i - 90) * d * 0.36 + s * (u.k * (20 + 20 * K.big(i, s + 5, 22))) + (K.fl(i, v3(w.t)) - 0.5) * 3 * u.k; }
  w.sky.push(function (g, fy) { for (var i = 0, a, b; i < 180 * M.min(1, u.k * 5); i++) { var x = d > 0 ? i : 179 - i; a = edgeOf(x, -1); b = edgeOf(x, 1); F(g, hr === 1 ? U[6] : INK, x, fy + a - 3, 1, b - a + 6); F(g, hr === 1 ? INK : U[hr === 2 ? 1 : 6], x, fy + a, 1, b - a); if (hr % 3 && K.fl(x, 3) > 0.5) F(g, U[3], x, fy + a + (b - a) * h3(x, 2, 2), 1, 3); if (K.st(x, 9) > 0.7) F(g, U[hr === 1 ? 6 : hr ? 3 : 4], x, fy + b, 1, 9 * u.k); } });
  k.sfx('thunder', 0.5); k.sfx('gust', 0.4); tw(u, 'k', 0.12, 0.3, 'in'); yield 0.34; w.jolt = 2; k.sfx('door_burst', 0.4); k.sfx('big_bell', 0.5); tw(u, 'k', 1, 0.7, 'out'); L.flip = d < 0; k.play(L, 'dy_up', 0.4, 0, 1); yield 0.5; w.jolt = 0; yield 0.9;  // he turns round and looks at it
  back(S); o.part = { x: S.mid, y: -98, a: -0.34 * d, k: 1 }; at(A, S.mid - d * 40); jump(S, 1.25, S.mid + d * 10); k.play(L, 'stand', 0.2); yield 0.3; L.flip = d > 0; k.play(L, 'dy_nod', 0.5, 1, 1); k.sfx('tick', 0.6); yield 0.4; n = { y: -190 }; q.front.push(function (g, ox, fy) { if (n.y < -34) for (var i = -1; i < 2; i++) dry(g, i ? INK : U[hr === 1 ? 6 : 5], L.x - ox - d * 130, fy + n.y + 46 + i * 5, L.x - ox + d * 130, fy + n.y - 46 + i * 5, i ? 4 : 8, 0, 1, 6 + i); }); k.sfx('whoosh_s', 0.4); tw(n, 'y', -34, 0.22, 'in'); yield 0.23; land(c, S, d); L.flip = d > 0; k.line(L.x - 9, -40, L.x + 9, -16, 3, 0.4, RED[0], RED[0]); k.sfx('final_blow', 0.8); k.play(L, 'du_down', 0.7); k.hold(0.12); loose(S, 1.05); yield 1;  // it was for him too
  k.play(A, 'land', 0.3); k.go(A, e.a + d * 10, 0.5, k.eIO); yield 0.4;
  });

  // He puts everything into one stroke; you hold your blade upright and go through it. Back to back. Nobody moves. A piece of his scarf comes down
  add('G', 'backs', 'hz', function* (c, A, L, d, S, k, q, o) {
  var w, n, u = { a: 0 }, r = { y: -96, on: 0 };
  near(S, 1.05); k.play(L, 'du_high', 0.6); k.play(A, 'du_high', 0.6); k.sfx('draw', 0.7); hush(S, 1); yield 1; w = far(S, { z: 0.46, sx: 90, p: { x: 90 - d * 66 }, r: { x: 90 + d * 66 } }); yield 0.5;
  k.play(A, 'sprint'); k.play(L, 'sprint'); tw(w.p, 'x', 90 - d * 14, 0.3, 'in'); tw(w.r, 'x', 90 + d * 14, 0.3, 'in'); for (n = 0; n < 4; n++) { k.sfx('step', 0.8 + n * 0.15); yield 0.062; } k.cut(L, 'strike', 0.05); k.play(A, 'guard', 0.05, 0, 1); yield 0.05;
  w.over.push(function (g, fy) { if (u.a <= 0) return; dry(g, U[o.hour === 2 ? 0 : 6], 0, fy - 9, 180, fy - 9, 3, 0, 1, 4); }); w.sky.push(function (g, fy) { if (u.a > 0) F(g, o.hour === 2 ? INK : U[6], 0, 0, 180, fy); }); k.sfx('screen_cut'); k.sfx('clang', 0.5); u.a = 1; tw(w.p, 'x', 90 + d * 13, 0.05); tw(w.r, 'x', 90 - d * 13, 0.05); k.play(A, 'dy_past'); k.play(L, 'dy_past'); w.jolt = 4; yield 0.08; k.hold(0.24); yield 0.06; u.a = 0; w.jolt = 0; w.hum = 0.4; tw(w, 'hum', 0, 0.8); mute(k); yield 0.9;
  back(S); at(A, S.mid + d * 25); at(L, S.mid - d * 25); A.flip = d < 0; L.flip = d > 0; k.pose(A, 'dy_past', 1); k.pose(L, 'dy_past', 1); jump(S, 1.35, S.mid); r.on = 1; q.front.push(function (g, ox, fy, t) { if (!r.on) return; for (var i = 0; i < 6; i++) F(g, RED[i & 3], L.x - ox + d * 16 + M.sin(r.y * 0.09) * 9 + i * 2 * M.cos(r.y * 0.13), fy + r.y + M.sin(i + r.y * 0.1) * 2, 3, 3); }); tw(r, 'y', -2, 1.5, 'lin'); hush(S, 1.4);
  yield 0.8; k.play(A, 'dy_nod', 0.3, 3, 3); yield 0.72; k.sfx('tick', 0.5); land(c, S, -d); L.flip = d > 0; L.white = 12; k.halt(L); k.play(L, 'du_down', 0.8); k.sfx('final_blow', 0.6); k.sfx('land', 0.5); yield 0.7; S.st.top = 'r'; k.cam.zf = 1.1; k.cam.hold = L.x - d * 16; if (o.hour !== 3) { n = L.x - d * 62; A.flip = d > 0; k.play(A, 'crouchland', 0.2, 0, 1); yield 0.2; k.sfx('leap', 0.8); k.play(A, 'flip', 0.5, 1, 5); k.hop(A, n, 62, 0.5); A.land = 'land'; yield 0.56; A.flip = d < 0; } else { k.play(A, 'stand', 0.3); yield 0.4; A.flip = d > 0; } L.flip = d > 0; k.play(A, 'dy_nod', 0.6, 2, 4); S.mid = L.x - d * 30; yield 0.6; r.on = 0;  // only then he sinks. You go back over him; under the sword you stay, the last crossing starts from there
  });

  // == THE BLOW THAT IS STOPPED
  // R.DuelRoom.blunt*(c, A, L, d, S, raw): the one who is struck holds a blade of A's own; the blow stops dead on it, held up in one hand, without a step. What it weighed goes into the ground behind him. Then a tap
  clip('dy_one', [90, 1200], { loop: true, loopFrom: 1, fast: 0.03 }, [
  { h: [0, 15], n: [1, 26], f: [6, 0], g: [-6, 0], a: [10, 24], s: 40, o: [-5, 13], r: 0 }, { h: [0, 16], n: [0, 27.6], b: 0.3, f: [5, 0], g: [-5, 0], a: [13, 33], s: 164, o: [-4, 13], r: 6 }], [
  { h: [0, 9], n: [1, 17], f: [5, 0], g: [-5, 0], a: [8, 16], s: 40, o: [-4, 9] }, { h: [0, 10.4], n: [0, 19.4], b: 0.2, f: [4, 0], g: [-4, 0], a: [10, 25], s: 160, o: [-3, 9], r: 10 }]);
  D.blunt = function* (c, A, L, d, S, raw) {
  var k = S.kit, r = A === S.P ? 38 : 48, n, v = cl((raw || 6) / 12, 0.3, 1);
  near(S, 1.15); k.play(L, 'stand', 0.2); k.play(A, 'du_high', 0.34); hush(S, 0.4); yield 0.5; k.cut(A, 'strike', 0.12); k.go(A, L.x - d * r, 0.12, k.eIn); A.trail = 0.15; k.sfx('swing', 0.6); yield 0.05; k.play(L, 'dy_one', 0.06, 0, 1); yield 0.07;
  k.pose(L, 'dy_one', 1); S.st.top = L === S.P ? 'p' : 'r'; clang(S, L.x - d * 14, L === S.P ? -40 : -58, 1.2); k.sfx('clang', 0.5); k.sfx('door_burst', 0.6, v); A.haste = 0; k.hold(0.14); k.shake(2 + 5 * v); for (n = 0; n < 5; n++) { k.puff(L.x + d * (8 + n * 12), d * (40 + n * 20), true); stone(S, L.x + d * (14 + n * 14 * v), -2, 5, d); } cutGround(S, L.x + d * 12, L.x + d * (40 + 70 * v)); k.hit.gust(d, v); yield 0.12;
  near(S, 1.4, L.x - d * 12); mute(k); k.hit.hush(0.7, 0.4); yield 0.75; k.go(A, L.x - d * (r - 4), 0.2); A.haste = 0.5; k.sfx('tick', 1.5, 1); k.spark(L.x - d * 6, -30, 3, -PI / 2, 2, 60, 23, 22); L.white = 14; c.fire(); yield 0.3; A.haste = 1; near(S, 1.1); k.play(A, 'land', 0.24); k.go(A, L.x - d * 80, 0.4, k.eOut); k.play(L, 'dy_nod', 0.5, 3, 4); yield 0.44;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
