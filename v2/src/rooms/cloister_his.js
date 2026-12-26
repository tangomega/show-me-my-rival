// SHOW ME MY RIVAL 2.0 - the Cloister: his evening round, the blows he wins, and how you are put out. See v2/LOOK.md, cloister_place.js for the options and the kit.
// A = him, L = you. His Strike runs to the LEFT end of the row, his Feint to the RIGHT end, his Guard stays at the last candle. T is the stand this blow ends at, W the way the blow runs (-1 left, 1 right).
// He is polite. Nothing he does is hurried, except when you do not look.
(function (R) {
  'use strict';
  var PI = Math.PI, M = Math, F = R.Fort, H = F.H, G7 = R.Rig7, V7 = G7.POSE.rival, P7 = G7.POSE.player, Q = R.Pal.R7, INK = Q.night[0], BONE = Q.bone, STEEL = Q.steel, STONE = Q.stone, RED = Q.cloth, WOOD = Q.wood, FIRE = Q.ember, ID = 'cloister';
  var S, k, st, cam, o, B, T = 0, TW = [], sfx = H.sfx;
  function near(z, x) { H.near(S, z, x); } function jump(z, x) { H.jump(S, z, x); } function loose(z) { H.loose(S, z); }
  function rnd(a, b) { return a + M.random() * (b - a); } function cl(v, a, b) { return v < a ? a : v > b ? b : v; } function io(u) { return u * u * (3 - 2 * u); }

  // the kit of the place, or something plain where it is missing
  function lend(s) { S = s; k = s.kit; st = s.st; cam = st.cam; o = s.o; T = 0; TW.length = 0; B = R.CloisterKit; }
  function X(i) { return B.X[i]; }
  function light(i, side) { B.light(S, i, side); } function snuff(i) { B.snuff(S, i); }
  function tw(q, key, to, sec) { for (var i = TW.length - 1; i >= 0; i--) if (TW[i].q === q && TW[i].key === key) TW.splice(i, 1); TW.push({ q: q, key: key, a: q[key] || 0, b: to, t: 0, n: sec }); }
  function tick(dt) { var i, z, u; dt *= R.Engine.timeScale; T += dt; for (i = TW.length - 1; i >= 0; i--) { z = TW[i]; z.t += dt; u = cl(z.t / z.n, 0, 1); z.q[z.key] = z.a + (z.b - z.a) * io(u); if (u >= 1) TW.splice(i, 1); } S.P.drift = S.V.drift = 0; }

  // ================================================================ bodies that only this file needs (units and letters: show/art/poses7.js). l 0: the pole is drawn here
  function clip(n, dur, q, his, yours) { q.quiet = q.quiet !== false; G7.clip(n, dur, q); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  // low behind the pole, both hands on it, all of him a wedge
  clip('ch_low', [120, 260, 260], { loop: true, loopFrom: 1, fast: 0.05 }, [{ h: [-5, 13], n: [-4, 23], b: 0.4, f: [6, 0], g: [-9, 0], a: [-6, 14], l: 0, o: [6, 15], of: 1, r: 0 }, { h: [-4, 9.4], n: [6, 16.6], b: -1.3, f: [9, 0], g: [-13, 0], a: [13, 6], l: 0, o: [4, 7], of: 1, r: 4 }, { h: [-4, 9.8], n: [6, 17], b: -1.3, f: [9, 0], g: [-13, 0], a: [13, 6], l: 0, o: [4, 7], of: 1, r: 4 }]);
  // the pole up over somebody, and down
  clip('ch_over', [170, 110, 700], { contact: 1, snap: [0.4, 0, 0], fast: 0.06 }, [{ h: [-1, 16], n: [0, 27], b: 0.3, f: [5, 0], g: [-6, 0], a: [4, 36], l: 0, o: [-3, 27], of: 1, r: -8 }, { h: [0, 15.6], n: [2, 26.4], b: -0.2, f: [6, 0], g: [-7, 0], a: [9, 33], l: 0, o: [1, 25], of: 1, r: -14 }, { h: [0, 15.6], n: [2.2, 26.2], b: -0.2, f: [6, 0], g: [-7, 0], a: [9, 32.4], l: 0, o: [1, 24.6], of: 1, r: -16 }]);
  // he pulls something along behind him
  clip('ch_haul', [90, 200, 200], { loop: true, loopFrom: 1, fast: 0.05 }, [{ h: [0, 14], n: [-3, 24], b: 0.6, f: [7, 0], g: [-6, 0], a: [-6, 23], l: 0, o: [-1, 21], of: 1, r: 0 }, { h: [1, 11.6], n: [9, 19.6], b: -1, f: [9, 0], g: [-10, 0], a: [-3, 24], l: 0, o: [3, 22], of: 1, r: 2 }, { h: [1, 12], n: [9, 20], b: -1, f: [9, 0], g: [-10, 0], a: [-3, 24.4], l: 0, o: [3, 22.4], of: 1, r: 2 }]);
  // the pole held out over your head from behind you
  clip('ch_long', [400, 400], { loop: true, fast: 0.12 }, [{ h: [-1, 16.4], n: [0, 27.4], b: 0, f: [2, 0], g: [-3, 0], a: [8, 33], l: 0, o: [0, 27], of: 1, r: -10 }, { h: [-1, 16.2], n: [0.2, 27], b: 0, f: [2, 0], g: [-3, 0], a: [8, 32.6], l: 0, o: [0, 26.6], of: 1, r: -12 }]);
  // a knuckle on iron
  clip('ch_rap', [120, 60, 120, 60, 300], { contact: 1, fast: 0.04 }, [{ h: [0, 16], n: [1, 27], b: 0, f: [4, 0], g: [-5, 0], a: [4, 33], l: 0, o: [6, 26], of: 1, r: -6 }, { h: [0, 16], n: [2, 26.8], b: -0.2, f: [4, 0], g: [-5, 0], a: [4, 33], l: 0, o: [15, 27], of: 1, r: -14 }, { h: [0, 16], n: [1, 27], b: 0, f: [4, 0], g: [-5, 0], a: [4, 33], l: 0, o: [8, 26], of: 1, r: -8 }, { h: [0, 16], n: [2, 26.8], b: -0.2, f: [4, 0], g: [-5, 0], a: [4, 33], l: 0, o: [15, 27], of: 1, r: -14 }, { h: [0, 16], n: [0.6, 27], b: 0, f: [4, 0], g: [-5, 0], a: [4, 33], l: 0, o: [5, 24], of: 1, r: 12 }]);
  // you: a cone on your head; your hand goes out; by the collar; running with a light in your hand; the light held close
  clip('ch_blind', [150, 150, 150, 150], { loop: true, fast: 0.06 }, null, [{ h: [-2, 8.6], n: [-3, 17.4], b: 0.6, f: [3, 0], g: [-4, 0], a: [-8, 10], s: 210, o: [4, 27], of: 1, r: 0 }, { h: [0, 8.2], n: [0, 17], b: 0, f: [5, 0], g: [-3, 1], a: [-6, 9], s: 216, o: [7, 25], of: 1, r: 0 }, { h: [2, 8.6], n: [3, 17], b: -0.4, f: [4, 0], g: [-4, 0], a: [-6, 11], s: 206, o: [8, 27], of: 1, r: 0 }, { h: [0, 8.2], n: [0, 17], b: 0, f: [2, 1], g: [-5, 0], a: [-8, 9], s: 214, o: [4, 25], of: 1, r: 0 }]);
  clip('ch_want', [300, 500, 500], { loop: true, loopFrom: 1, fast: 0.12 }, null, [{ h: [-1, 9.4], n: [0, 18.4], b: 0, f: [4, 0], g: [-4, 0], a: [-7, 9], s: 205, o: [6, 14], of: 1, r: 0 }, { h: [1, 9], n: [4, 17.4], b: -0.6, f: [6, 0], g: [-6, 0], a: [-7, 9], s: 200, o: [15, 18], of: 1, fg: 1, r: 4 }, { h: [1.4, 9], n: [4.6, 17.2], b: -0.6, f: [6, 0], g: [-6, 0], a: [-7, 9], s: 200, o: [15.6, 18.4], of: 1, fg: 1, r: 6 }]);
  clip('ch_collar', [90, 90, 90, 90], { loop: true, fast: 0.05 }, null, [{ h: [5, 8], n: [-2, 15], b: 1, f: [14, 6], g: [10, 1], a: [8, 20], s: 70, o: [4, 23], of: 1, r: 24 }, { h: [5, 7.4], n: [-2, 14.6], b: 1.2, f: [15, 1], g: [13, 7], a: [10, 17], s: 50, o: [3, 23], of: 1, r: 28 }, { h: [5, 8], n: [-2, 15], b: 1, f: [12, 0], g: [15, 4], a: [9, 21], s: 80, o: [4, 23], of: 1, r: 22 }, { h: [5, 7.4], n: [-2, 14.8], b: 1.2, f: [15, 4], g: [11, 0], a: [11, 18], s: 60, o: [3, 23], of: 1, r: 26 }]);
  clip('ch_carry', [90, 80, 90, 90, 80, 90], { loop: true, fast: 0.08, go: [160, 0] }, null, P7.sprint.map(function (p) { var r = {}, q; for (q in p) r[q] = p[q]; r.l = 0; r.a = [10, 17]; r.o = [7, 15]; r.of = 1; r.n = [p.n[0] - 2, p.n[1] + 1]; r.y = 0; r.t = 0; r.s = 0; return r; }));
  clip('ch_keep', [500, 420, 500, 420], { loop: true, fast: 0.2 }, null, [{ h: [-3, 5], n: [0, 13.4], b: -0.8, f: [5, 0], g: [-7, 0], a: [8, 12], l: 0, o: [6, 11], of: 1, r: -14 }, { h: [-3, 4.8], n: [0.2, 13], b: -1, f: [5, 0], g: [-7, 0], a: [8, 11.6], l: 0, o: [6, 10.6], of: 1, r: -18 }, { h: [-3, 5], n: [-0.2, 13.5], b: -0.8, f: [5, 0], g: [-7, 0], a: [7.8, 12], l: 0, o: [6, 11], of: 1, r: -10 }, { h: [-3, 4.8], n: [0, 13], b: -1, f: [5, 0], g: [-7, 0], a: [8, 11.8], l: 0, o: [6, 10.8], of: 1, r: -20 }]);

  // ================================================================ drawn by hand
  function fill(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, w, h); }
  function rags(i, j) { return R.Grit.h(i, j, R.Grit.beat() % 3); }
  // where a hand of his (or yours) is, from the numbers of a pose
  function hand(a, p) { var b = G7.BODY && G7.BODY[a.who], s = b && b.scale || (a === S.P ? [1.32, 1.42] : [1.45, 1.66]); return [a.x + (a.flip ? -1 : 1) * p[0] * s[0], a.y - p[1] * s[1]]; }
  // the cone: mouth at x y, open in the direction a; n long, r wide
  function cone(g, x, y, a, n, r) {
    var i, j, c = M.cos(a), s = M.sin(a), w, e; for (i = -0.5; i <= n; i += 0.5) { w = r * (0.2 + 0.8 * M.pow(1 - i / n, 0.75)); e = w + 0.8; for (j = -e; j <= e; j += 0.5) fill(g, M.abs(j) > w || i < 0 ? INK : i < 1.5 || M.abs(j) > w - 1.2 && rags(i | 0, 3) > 0.12 ? BONE[5] : INK, x - c * i - s * j, y - s * i + c * j, 1, 1); }
    for (i = 0; i < 3; i++) fill(g, INK, x - c * (n + i) - 0.5, y - s * (n + i) - 0.5, 2, 2);
  }
  // his pole from the cone's end x0 y0 to the hook's end x1 y1. m: { cone: direction of its mouth (default along the pole), size, wick: 1 a white flame on the hook, bend }
  function pole(g, x0, y0, x1, y1, m) {
    var dx = x1 - x0, dy = y1 - y0, n = M.max(1, M.sqrt(dx * dx + dy * dy)), i, u, z, x, y, hor = M.abs(dx) > M.abs(dy), q = m || {}, h; dx /= n; dy /= n;
    for (z = 0; z < 2; z++) for (i = 0; i <= n; i += 0.5) { u = i / n; h = (q.bend || 0) * M.sin(u * PI); x = x0 + dx * i - dy * h; y = y0 + dy * i + dx * h; if (!z) fill(g, INK, x - 1.5, y - 1.5, 3.5, 3.5); else if (rags(i >> 1, 11) > 0.1) fill(g, rags(i >> 2, 12) > 0.25 ? BONE[4] : BONE[2], x - (hor ? 0 : 0.5), y - (hor ? 0.5 : 0), 1.5, 1.5); }
    x = x1; y = y1; for (i = 0; i < 9; i++) { u = i / 8 * PI * 1.15; fill(g, INK, x + dx * M.sin(u) * 4 - dy * (1 - M.cos(u)) * 2.4 - 0.5, y + dy * M.sin(u) * 4 + dx * (1 - M.cos(u)) * 2.4 - 0.5, 2, 2); fill(g, BONE[4], x + dx * M.sin(u) * 4 - dy * (1 - M.cos(u)) * 2.4, y + dy * M.sin(u) * 4 + dx * (1 - M.cos(u)) * 2.4, 1, 1); }
    cone(g, x0, y0, q.cone === undefined ? M.atan2(-dy, -dx) : q.cone, 9 * (q.size || 1), 4.6 * (q.size || 1)); if (q.wick) flame(g, x + dx * 4, y + dy * 4 - 1, 'r', q.wick, q.lean || 0);
  }
  function flame(g, x, y, side, s, lean) { B.flame(g, x, y, s, side, lean, 9); }
  function thread(g, x, y, n, c, a) { for (var i = 0; i < n; i++) if (rags(i >> 1, 33) > 0.2) fill(g, c, x + M.sin(T * 3 - i * 0.22) * i * 0.13 * a + M.sin(T * 1.3 + i * 0.09) * i * 0.08 * a, y - i, 1.5 - i / n * 0.5, 1); }
  function wet(x, v, n) { for (var i = 0; i < (n || 4); i++) k.spark(x + rnd(-6, 6), -1, 2, -PI / 2 + v * 0.5, 1, 110, 28, 23); }

  // ---------------------------------------------------------------- a page: the whole picture as torn ink (the brush of the Draught)
  function br() { return R.Draught && R.Draught.brush; }
  var DARK = [INK, INK, STONE[0], STONE[1], BONE[2]], PALE = [INK, BONE[2], BONE[3], BONE[4], BONE[5]], TAN = [INK, WOOD[2], WOOD[4], WOOD[5] || WOOD[4], BONE[4]], CLOTH = [INK, WOOD[1], WOOD[2], WOOD[3], WOOD[4]], IRON = [INK, INK, STONE[1], STONE[2], BONE[3]];
  function ground(g, HH, cx, cy, r) {      // black, dry strokes of rain and a torn hole of light round the flame
    var i, x, y, l, v = R.Grit.beat() % 3; g.fillStyle = R.Pal.hex[INK]; g.fillRect(0, 0, 180, HH); if (r > 0) { K7(g, STONE[1], cx, cy, r * 1.25); K7(g, STONE[2], cx, cy, r); }
    for (i = 0; i < 34; i++) { x = (R.Grit.h(i, 1, 51) * 230 - T * 130 * (0.6 + R.Grit.h(i, 4, 51)) % 230 + 460) % 230 - 20; y = (R.Grit.h(i, 2, 51) * HH + T * 420 * (0.6 + R.Grit.h(i, 4, 51))) % HH; for (l = 0; l < 14; l += 2) if (R.Grit.h(i, l, v) > 0.2) K7.f(g, i % 3 ? STONE[2] : BONE[2], x - l * 0.35, y + l, 1, 2); }
  }
  function K7(g, c, x, y, r) { g.fillStyle = R.Pal.hex[c]; R.Grit.kit.torn(g, x, y, r); g.fill(); } K7.f = function (g, c, x, y, w, h) { R.Grit.kit.fill(g, c, x, y, w, h); };
  function big(D, x, y, side, s, lean) {      // a flame as high as a hand, on the page
    var n = 62 * s, i, w, c, j, m = side === 'p', q = m ? [FIRE[1], FIRE[2], FIRE[3], FIRE[4] || BONE[5]] : [BONE[1], BONE[3], BONE[5], BONE[5]]; for (i = 0; i < n; i++) { j = i / n; w = (m ? 15 : 7) * s * M.sin(M.min(1, j * 1.12 + 0.13) * PI * 0.93); c = x + lean * i * 0.8 + M.sin(T * 13 - i * 0.12) * i * (m ? 0.07 : 0.02); for (var u = -w; u <= w; u++) { var e = M.abs(u) / (w + 0.01), f = R.Grit.kit.st(i + 40 * (R.Grit.beat() % 3), (u + 30) | 0); if (e > 0.88 && f < 0.5) continue; D.dot(M.round(c + u), M.round(y - i), q[e + (f - 0.5) * 0.4 + j * 0.25 < 0.42 ? 3 : e + (f - 0.5) * 0.4 < 0.7 ? 2 : e < 0.86 ? 1 : 0]); } }
    if (!m) for (i = 0; i < 90 * s; i++) { c = x + lean * n * 0.8 + M.sin(T * 3 - i * 0.07) * i * 0.12; for (j = 0; j < 3; j++) D.dot(M.round(c + j), M.round(y - n - i), INK); }
    D.limb([x, y + 1, 1.6, x + lean * 3, y - 8, 1.2], [INK, INK, INK, INK, INK], { seed: 3 });
  }
  function wax(D, x, y, HH) { D.limb([x, y + 8, 11, x + 1, HH + 20, 13], PALE, { seed: 8, dry: 0.7, lit: -0.12 }); D.limb([x - 9, y + 12, 3.4, x - 10, y + 40, 4.4], PALE, { seed: 12 }); D.limb([x + 8, y + 10, 3, x + 9, y + 26, 3.8], PALE, { seed: 14 }); }
  function fingers(D, x, y, a, s, m, sd, curl) {      // a hand from the side: x y the wrist, a its way
    var i, c = M.cos(a), n = M.sin(a), q, b, l, w, X, Y; D.limb([x, y, 9 * s, x + c * 20 * s, y + n * 20 * s, 10.5 * s], m, { seed: sd, k: 3, dry: 1, lit: -0.12 });
    for (i = 3; i >= 0; i--) { w = (i - 1.5) * 5.6 * s; X = x + c * 24 * s - n * w; Y = y + n * 24 * s + c * w; q = []; b = a + (i - 1.5) * 0.09; for (l = 0; l < 3; l++) { var L = [14, 11, 8][l] * s * (i === 3 ? 0.8 : i === 1 ? 1.05 : 1), X1 = X + M.cos(b) * L, Y1 = Y + M.sin(b) * L; q.push(X, Y, (4.6 - l * 0.6) * s, X1, Y1, (4.1 - l * 0.6) * s); X = X1; Y = Y1; b += curl; } D.limb(q, m, { seed: sd + 3 + i * 5, dry: 1, lit: -0.12 }); }
    X = x + c * 9 * s + n * 8 * s; Y = y + n * 9 * s - c * 8 * s; b = a - 0.7; D.limb([X, Y, 5 * s, X + M.cos(b) * 13 * s, Y + M.sin(b) * 13 * s, 4.4 * s, X + M.cos(b) * 13 * s, Y + M.sin(b) * 13 * s, 4.4 * s, X + M.cos(b) * 13 * s + M.cos(b + 0.6) * 10 * s, Y + M.sin(b) * 13 * s + M.sin(b + 0.6) * 10 * s, 3.4 * s], m, { seed: sd + 31, k: 2 });
  }
  function bell(D, x, y, s) { D.limb([x, y - 74 * s, 9 * s, x, y - 44 * s, 22 * s, x, y - 44 * s, 22 * s, x, y - 14 * s, 34 * s], IRON, { seed: 5, k: 8 * s, dry: 0.9, lit: -0.1 }); D.limb([x, y - 260 * s, 5 * s, x, y - 76 * s, 5 * s], IRON, { seed: 6, dry: 0.9 }); var i, u; for (i = -38; i <= 38; i++) { u = M.sqrt(1 - i * i / 1500); for (var j = 0; j < 5; j++) D.dot(M.round(x + i * s), M.round(y - 4 + u * 7 * s + j), j < 1 ? INK : R.Grit.kit.st(i + 60, j + 9 * (R.Grit.beat() % 3)) > 0.25 ? BONE[j < 3 ? 5 : 3] : INK); } }
  // runs a page for sec seconds: f(D, HH, u, g)
  function* page(sec, r, f) {
    var q = { u: 0, on: true, z: cam.zf, h: cam.hold }, t = 0, D = br(), HH = R.Engine.H, last; if (!D) { yield sec; return; }
    var draw = function (g) { if (!q.on) return; var c = r(q.u); ground(g, HH, c[0], c[1] * HH, c[2]); D.wet(HH); f(D, HH, q.u, g); D.lay(g); }; S.list.push(draw); o.over = 0; jump(1, cam.foc); last = T;
    try { while (t < sec) { yield 0.016; t += M.max(0.016, T - last); last = T; q.u = M.min(1, t / sec); } } finally { q.on = false; o.over = 1; jump(q.z || 1, q.h === null ? cam.foc : q.h); }
  }

  // ================================================================ words that several moves use
  function add(cell, id, flags, fn) {
    F.add(ID, cell, id, 'r', flags, function* (c, A, L, d, s) {
      lend(s); var t0 = st.tick, dim = o.dim || 0; c.lit = false; s.list = S.fx.front;
      st.tick = function (dt) { if (t0) t0(dt); tick(dt); };
      try { yield* fn(c, A, L, B.next(S)); } finally { st.tick = t0; TW.length = 0; o.dim = dim; o.over = 1; o.lean = 0; A.airborne = L.airborne = false; A.land = L.land = ''; B.behind(S, A, 0); }
    });
  }
  function off(a) { H.ground(a, k); a.sink = false; }
  function put(a, x, y) { k.halt(a); a.x = a.px = x; a.y = y || 0; a.airborne = a.y !== 0; a.land = ''; }
  function look(a, w) { a.flip = w < 0; }
  function thud(a, v) { off(a); k.shake(2 + 4 * v); k.kick(0, 5 * v); k.puff(a.x - 7, -70, true); k.puff(a.x + 7, 70, true); wet(a.x, 0, 3 + v * 4); sfx('land', 0.9 - 0.35 * v); sfx('plash', 1.1, 0.5 * v); }
  // the blow and its candle in one moment. w: which way you are thrown
  function hit(c, q, w) { var i = q.stand; H.land(c, S, w); if (!c.lit) { c.lit = true; light(i, 'r'); if (q.turned.length) B.sweep(S, w, 0.09 * q.turned.length); B.push(X(i), w * 6); } }
  function tap(L, y, w) { L.white = 30; L.hurt = 0.1; k.hold(0.05); k.kick(w * 4, 1); k.shake(2.4); k.spark(L.x, y, 10, w > 0 ? -0.4 : PI + 0.4, 1.5, 240, 28, 23); sfx('hit', 0.9, 0.6); }
  function goes(a, x, v) { return M.max(0.12, M.abs(x - a.x) / v); }
  // home: he glides, you walk or run; both at once, each at his own speed
  function* home(A, L, how) {
    var xl = S.mid - 33, xa = S.mid + 33, ta = cl(M.abs(A.x - xa) / 170, 0.16, 0.7), tl = cl(M.abs(L.x - xl) / 150, 0.16, 0.7); loose(1); st.top = 'p';
    look(A, M.abs(xa - A.x) > 20 ? xa - A.x : -1); k.play(A, 'walk'); k.go(A, xa, ta, k.eIO); if (M.abs(xl - L.x) > 8) { look(L, xl - L.x); k.play(L, how || (tl > 0.3 ? 'sprint' : 'walk')); k.go(L, xl, tl, k.eIO); } yield M.max(ta, tl); look(A, -1); look(L, 1); if (how !== 'keep') k.play(L, 'guard', 0.14, 0, 1);
  }

  // ================================================================ S: his Strike beats your Feint. Everything runs left
  // He sweeps the walk. The pole goes low along the whole row, every flame ducks, and you are what he sweeps.
  add('S', 'thebroom', 'h', function* (c, A, L, q) {
    var i, t = q.x, x0 = M.max(L.x, t + 74), z = { on: false }, n, u, a0, a1, y;
    S.fx.front.push(function (g, ox, fy) { if (!z.on) return; var h = hand(A, [13, 6]); pole(g, h[0] - 44 - ox, fy - 7, h[0] + 30 - ox, fy + h[1] - 6, { cone: PI }); });
    near(1.2); if (L.x < x0 - 4) { u = goes(L, x0, 190); k.play(L, 'flurry'); k.go(L, x0, u, k.eIO); k.play(A, 'walk'); look(A, -1); k.go(A, x0 + 46, u, k.eIO); for (i = 0; i < 3; i++) { sfx('whoosh_f', 1.1 + i * 0.15, 0.6); yield u / 3; } } else k.go(A, x0 + 50, 0.2, k.eIO);      // you drive him along the row. He lets you
    k.play(L, 'tell_F', 0.2, 0, 3); k.play(A, 'ch_low', 0.2, 0, 0); z.on = false; sfx('charge', 0.8, 0.6); sfx('curtain', 0.6, 0.6); yield 0.2; z.on = true; k.play(A, 'ch_low'); k.play(L, 'leap', 0.12); sfx('dash', 0.6); A.trail = 0.7; k.go(A, L.x + 40, 0.1, k.eIn); yield 0.1;
    tap(L, -5, -1); sfx('clank', 1.3); L.flip = false; k.play(L, 'flung'); L.airborne = true; L.trail = 0.6; near(1, t + 26); tw(o, 'lean', -1, 0.12); a0 = A.x; a1 = t + 34; n = M.max(9, M.round((a0 - a1) / 9)); st.top = 'r';
    for (i = 1; i <= n; i++) { u = i / n; A.x = A.px = a0 + (a1 - a0) * u; L.x = L.px = A.x - 40 - 12 * M.sin(u * PI); y = -22 - 52 * M.sin(u * PI * 0.92); L.y = y; if (i % 3 === 1) { sfx('glass_clink', 0.7 + u * 0.7, 0.5); sfx('candle_out', 1.2, 0.5); k.spark(A.x - 34, -6, 6, -PI / 2 + 0.7, 1, 210, 28, 23); wet(A.x - 30, -1, 2); } yield 0.024; }      // you turn over in the air before it, along all of them
    put(L, t - 12, 0); k.play(L, 'slam', 0.05, 1, 1); hit(c, q, -1); thud(L, 1); sfx('clank', 0.6); k.ring(L.x, 0, 48, 0.22, 0.3, 23, 4); tw(o, 'lean', 0.5, 0.3); if (c.fatal) return; k.play(L, 'slam', 0.24, 2, 3); k.hop(L, t - 28, 10, 0.24); yield 0.26; tw(o, 'lean', 0, 0.3);
    z.on = false; k.play(A, 'cl_bow', 0.24, 0, 1); sfx('step', 0.6, 0.5); yield 0.3; k.play(L, 'rise', 0.26); yield 0.26; yield* home(A, L);      // and a small bow, to the floor he has cleaned
  });

  // He plants the pole and flies round it like a sheet in the wind. The first time round it is cloth. The second time there are feet in it.
  add('S', 'thesheet', 'h', function* (c, A, L, q) {
    var t = q.x, px = t + 26, i, n = 30, th, r;
        near(1.15); look(A, -1); k.play(L, 'tell_F', 0.2, 0, 3); k.play(A, 'walk'); r = goes(A, px + 26, 260); k.go(A, px + 26, r, k.eIO); k.go(L, L.x + (t - 24 - L.x) * 0.3, r, k.eIO); yield r; k.play(A, 'cl_plant'); sfx('whoosh_s', 0.7, 0.6); yield 0.12; sfx('clank', 0.5); sfx('stone', 1.1, 0.7); k.spark(px, -1, 14, -PI / 2, 1.6, 220, 28, 23); k.shake(3); near(1.2, t);
    if (L.x < px - 40 || L.x > px - 14) { k.play(L, 'dash', 0.1); L.trail = 0.2; look(L, t - 26 - L.x || 1); k.go(L, t - 14, 0.2, k.eIn); } else k.go(L, t - 14, 0.2); k.play(A, 'cl_fly'); A.airborne = true; A.trail = 1.2; sfx('curtain', 0.7);
    for (i = 0; i <= n; i++) {
      th = i / n * PI * 4; r = M.cos(th); A.flip = r > 0; A.x = A.px = px + (r > 0 ? 9 : -9) * (0.4 + 0.6 * M.abs(r)); A.y = -12 * M.min(1, i / 8); st.top = M.sin(th) > 0 ? 'p' : 'r'; tw(o, 'lean', -r * 0.8, 0.05);
      if (i === 5) { look(L, 1); k.cut(L, 'thrust', 0.08); sfx('whoosh_f', 1.2, 0.6); } if (i === 9) { tap(L, -30, -1); k.play(L, 'sway', 0.2, 0, 1); sfx('curtain', 1.7, 0.9); k.go(L, t - 22, 0.2); wet(px, -1, 5); } if (i === 14 || i === 24) { sfx('gust', 0.9 + i * 0.02, 0.6); k.arc(A, 1, 46, 0); }
      if (i === 18) k.play(L, 'guard', 0.1, 0, 1); if (i === 23) break; yield i < 12 ? 0.034 : 0.026;
    }
    put(A, px - 6, -24); A.flip = true; st.top = 'r'; hit(c, q, -1); sfx('shove', 0.6); k.ring(t - 14, -26, 44, 1, 0.24, 23, 4); tw(o, 'lean', -1, 0.06); if (c.fatal) { k.lift(A, 0, 0.2, k.eIn); return; } loose(1);
    k.play(L, 'launch', 0.3); L.airborne = true; L.trail = 0.3; k.hop(L, t - 66, 22, 0.36); yield 0.16; k.play(A, 'cl_fly'); k.go(A, px + 24, 0.3, k.eIO); k.lift(A, 0, 0.34, k.eIO); yield 0.2; thud(L, 0.6); k.play(L, 'skid', 0.3); k.go(L, t - 74, 0.24, k.eOut); for (i = 0; i < 4; i++) { wet(L.x + 6, 1, 2); yield 0.05; } tw(o, 'lean', 0, 0.3);
    off(A); k.play(A, 'cl_plant'); sfx('stone', 1.4, 0.4); k.play(L, 'land', 0.2); yield 0.16; yield* home(A, L);
  });

  // You run for the left end, first at last. Outside, arch by arch, somebody goes the same way and does not seem to hurry.
  add('S', 'archbyarch', '', function* (c, A, L, q) {
    var t = q.x, x0 = M.max(L.x, t + 104), i, n, a0, a1, z = { on: false, y: -38, dip: 0 }, u;
    S.fx.front.push(function (g, ox, fy) { if (!z.on) return; var h = hand(A, [9, 32.6]); pole(g, h[0] + 34 - ox, fy + z.y + z.dip * 14, h[0] - 22 - ox, fy + h[1] - 4 - z.dip * 14, { cone: PI / 2 * z.dip }); });
    near(1.1); look(A, 1); k.play(A, 'cl_back'); sfx('curtain', 0.7, 0.5); u = goes(L, x0, 200); if (L.x < x0 - 6) { k.play(L, 'flurry'); k.go(L, x0, u, k.eIO); k.go(A, x0 + 40, u + 0.06, k.eIO); yield u + 0.08; } else yield 0.2;
    A.free = true; a0 = A.x; a1 = t - 30; B.behind(S, A, 1); look(A, -1); k.play(A, 'walk'); A.y = -5; sfx('step', 0.5, 0.4); look(L, -1); k.play(L, 'sprint'); L.trail = 0.2; n = M.max(24, M.round((x0 - t - 12) / 4.4)); k.go(L, t + 20, n * 0.034, k.eLin); cam.fast = 5; near(1.05, (x0 + t) / 2);
    for (i = 1; i <= n; i++) { A.x = A.px = a0 + (a1 - a0) * M.min(1, i / (n - 3)); if (i % 4 === 0) { sfx('step', 1.1 + (i % 8 ? 0 : 0.1), 0.6); wet(L.x + 6, 1, 1); } if (i % 6 === 3) sfx('curtain', 1.3, 0.25); if (i === n - 8) near(1.3, t); yield 0.034; }
    B.behind(S, A, 0); put(A, a1, 0); look(A, 1); k.play(A, 'ch_long'); z.on = true; sfx('silence', 1, 0.4); sfx('string', 0.6, 0.5); k.halt(L); k.play(L, 'skid', 0.16); L.skid = 0.2; k.go(L, t + 14, 0.1, k.eOut); k.hold(0.06); yield 0.1;      // he is there, and he holds the bar for you
    st.top = 'r'; sfx('clank', 0.5); tap(L, -34, 1); hit(c, q, -1); k.play(L, 'flung', 0.3, 0, 4); L.flip = true; L.airborne = true; k.hop(L, t + 4, 18, 0.26); if (c.fatal) { yield 0.26; off(L); k.play(L, 'slam', 0.1, 1, 2); return; } tw(z, 'dip', 1, 0.2); yield 0.26; k.play(L, 'slam', 0.05, 1, 1); thud(L, 0.9); yield 0.1; k.play(L, 'slam', 0.3, 2, 4); yield 0.34;      // your feet go on without you
    z.on = false; k.play(A, 'cl_bow', 0.24, 0, 1); yield 0.2; k.play(L, 'tumble', 0.24); look(L, -1); k.go(L, L.x - 24, 0.24); st.top = 'p'; k.play(A, 'walk'); look(A, 1); k.go(A, t + 40, 0.26, k.eIO); yield 0.26; yield* home(A, L);
  });
  // ================================================================ G: his Guard beats your Strike. On the spot, one candle between two people
  function* close(A, L, t) { var u; near(1.35, t); look(L, 1); look(A, -1); u = M.max(goes(L, t - 27, 260), goes(A, t + 27, 240)); if (L.x > t + 10 || A.x < t - 10) st.top = 'p'; k.play(A, 'walk'); k.go(A, t + 27, u, k.eIO); k.play(L, 'dash', 0.1); L.trail = 0.2; k.go(L, t - 27, u, k.eIO); yield u; }
  // You strike. The bar is in the way. And something comes down over your head, with one quiet knock, and it is dark.
  add('G', 'theknock', 'h', function* (c, A, L, q) {
    var t = q.x, z = { on: true, x: 0, y: -74, up: 1, head: false }, i;
    S.fx.front.push(function (g, ox, fy) { if (!z.on) return; var h = hand(A, [9, 33]), hx = L.x + (z.head ? M.sin(T * 9) * 2 : 0) + 1 - ox, hy = fy + z.y; pole(g, hx, hy, h[0] + 24 - ox, fy + h[1] - 2, { cone: PI / 2, size: 1.75, bend: -3 * z.up }); });
    z.on = false; yield* close(A, L, t); k.cut(L, 'strike', 0.2); sfx('whoosh_s', 0.9, 0.7); k.play(A, 'ch_over', 0.24, 0, 1); yield 0.2; z.on = true; H.clang(S, t + 2, -46, 0.7); sfx('clang', 0.7, 0.7); near(1.55, t - 6); yield 0.12;
    sfx('silence', 1, 0.6); k.play(L, 'stagger', 0.3, 0, 1); tw(z, 'y', -46, 0.14); tw(z, 'up', 0, 0.2); yield 0.12;
    // seen from inside: a ring of rain and light over you that becomes small, and shuts
    yield* page(0.62, function () { return [90, 0.5, 0]; }, function (D, HH, u, g) {
      var r = 104 * M.pow(1 - M.min(1, u / 0.72), 0.8), i, a, x, y, cy = HH * 0.5, b = R.Grit.beat() % 3; g.fillStyle = R.Pal.hex[INK]; g.fillRect(0, 0, 180, HH); if (r > 2) { K7(g, BONE[3], 90, cy, r * 1.08); K7(g, BONE[5], 90, cy, r * 0.96); K7(g, BONE[4], 92, cy + 3, r * 0.7); var w = r / 104; D.limb([90, cy + 60 * w, 34 * w, 90, cy + 6 * w, 26 * w], DARK, { seed: 4, k: 6, lit: -0.1 }); D.limb([90 - 40 * w, cy - 6 * w, 4 * w, 90, cy - 18 * w, 8 * w, 90, cy - 18 * w, 8 * w, 90 + 40 * w, cy - 6 * w, 4 * w], DARK, { seed: 5, k: 5, lit: -0.2 }); D.limb([90, cy - 4 * w, 11 * w, 90, cy + 8 * w, 9 * w], PALE, { seed: 7, lit: 0.3 }); }
      for (i = 0; i < 70; i++) { a = i / 70 * PI * 2; for (x = r + 6; x < 190; x += 7) if (R.Grit.h(i, x | 0, b) > 0.72) { y = cy + M.sin(a) * x; D.dash(90 + M.cos(a) * x, y, 90 + M.cos(a) * (x + 9), y + M.sin(a) * 9, 1.4, x < r + 40 ? STEEL[2] : STONE[1], 0.3, i); } }
    });
    z.y = -29; z.head = true; o.dim = 1; k.halt(L); look(L, 1); hit(c, q, -1); sfx('bell', 1.6, 0.8); sfx('hit', 0.5, 0.5); k.ring(L.x, -36, 26, 1, 0.3, 28, 3); if (c.fatal) { k.play(L, 'ch_blind', 0.3); return; } k.play(L, 'ch_blind'); near(1.5, t - 4); yield 0.3;
    k.play(A, 'ch_rap', 0.5); for (i = 0; i < 2; i++) { yield 0.17; sfx('glass_clink', 0.6 + i * 0.05, 0.9); sfx('clash_g', 1.5, 0.4); k.ring(L.x + 4, -36, 16, 1, 0.2, 28, 2); k.shake(1); k.go(L, L.x - 3, 0.08); } yield 0.2;      // anybody in there?
    tw(z, 'y', -76, 0.2); tw(o, 'dim', 0, 0.3); sfx('clank', 1.5, 0.5); k.play(A, 'ch_over', 0.2, 0, 0); z.head = false; k.play(L, 'stagger', 0.4); k.go(L, L.x - 18, 0.4, k.eOut); yield 0.24; z.on = false; yield 0.12; yield* home(A, L, 'walk');
  });

  // Your blade goes into his sleeve, and so does the flame. When the sleeve comes off, it is his flame.
  add('G', 'thesleeve', 'h', function* (c, A, L, q) {
    var t = q.x, was = q.old || o.who[q.stand], i;
    yield* close(A, L, t); k.cut(L, 'thrust', 0.18); sfx('whoosh_f', 0.9, 0.7); k.play(A, 'cl_sleeve', 0.2); near(1.5, t); yield 0.18; sfx('curtain', 0.8, 0.9); sfx('lock', 0.6, 0.6); k.hold(0.05); st.top = 'r'; yield 0.1;
    yield* page(0.86, function (u) { return [84, 0.5, u < 0.3 ? 62 : u < 0.55 ? 0 : 54]; }, function (D, HH, u) {      // one candle, and a sleeve that goes over it from the right to the left and is gone
      var y = HH * 0.6, x = 270 - 420 * io(cl(u / 0.95, 0, 1)), i, w; wax(D, 84, y, HH); if (x > 84) { if (was) big(D, 84, y, was === 'p' ? 'p' : 'r', 1.05, -0.12 - 0.5 * cl((190 - x) / 100, 0, 1)); } else big(D, 84, y, 'r', M.min(1.15, (84 - x) / 60 + 0.2), 0);
      D.limb([x - 60, HH * 0.34, 20, x + 10, HH * 0.22, 40, x - 20, HH * 0.42, 34, x + 24, HH * 0.84, 56, x + 60, HH * 0.16, 50, x + 96, HH * 0.8, 62], DARK, { seed: 9, k: 16, dry: 0.5, lit: -0.42 }); for (i = 0; i < 7; i++) { w = M.sin(T * 7 + i) * 5; D.dash(x - 34 + i * 17, HH * 0.4, x - 52 + i * 21 + w, HH * 1.02, 2.2, i & 1 ? BONE[3] : BONE[2], 0.42, i + 20); }
    });
    hit(c, q, -1); sfx('candle_out', 0.7, 0.9); sfx('lamp_on', 1.6, 0.3); k.play(A, 'cl_unveil', 0.5, 1, 2); if (c.fatal) return; near(1.1, t - 10); k.play(L, 'twisted', 0.3, 0, 2); k.go(L, t - 34, 0.2); yield 0.24; look(L, -1); k.play(L, 'stagger', 0.4); k.go(L, t - 56, 0.36, k.eOut); L.skid = 0.3; sfx('draw', 1.2, 0.5); wet(t - 40, -1, 4); yield 0.22;      // he turns you about by your own sword and lets you go, like a door
    k.play(A, 'cl_bow', 0.24, 0, 1); sfx('curtain', 1.6, 0.4); yield 0.3; look(L, 1); k.play(L, 'guard', 0.2, 0, 1); yield 0.12; yield* home(A, L);
  });

  // ================================================================ F: his Feint beats your Guard. Everything runs right
  // He offers you a light. You take it. There is a hook under it, and it has you by the collar.
  add('F', 'alight', 'h', function* (c, A, L, q) {
    var t = q.x, x0 = M.min(L.x, t - 84), z = { on: false, wick: 1 }, i, n, u, a0, a1;
    S.fx.front.push(function (g, ox, fy) {
      if (!z.on) return; var h; h = hand(A, [-3, 24]); pole(g, h[0] + 26 - ox, fy + h[1] + 5, L.x + 3 - ox, fy + L.y - 24, { cone: 0.2, wick: z.wick * 0.6, lean: -1, bend: 2 }); });
    near(1.25); k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'cl_offer'); look(A, -1); sfx('curtain', 0.8, 0.5); u = goes(L, x0, 170); if (u > 0.13) { k.go(L, x0, u, k.eIO); L.skid = u; } k.go(A, x0 + 60, M.max(0.26, u), k.eIO); yield M.max(0.3, u + 0.04);
    sfx('string', 1.2, 0.3); tw(o, 'dim', 0.6, 0.3); near(1.5, x0 + 26); yield 0.2; k.play(L, 'ch_want', 0.5, 0, 1); yield 0.22;
    yield* page(0.92, function (u) { return [96, 0.42, 46 + 8 * M.sin(T * 9) * 0.4 + u * 8]; }, function (D, HH, u) {      // your hand, his light. Then the iron turns over
      var y = HH * 0.46, s = io(cl(u / 0.62, 0, 1)), f = cl((u - 0.66) / 0.18, 0, 1), hx = 116 - 26 * f, hy = y - 4 - 34 * M.sin(f * PI * 0.5), i, a, b;
      D.limb([210, y + 34, 5, hx + 12, hy + 10, 4.4], IRON, { seed: 6, dry: 0.9, lit: 0.12 }); for (i = 0, b = []; i < 6; i++) { a = 0.9 - i * (0.62 + 0.1 * f) + f * 3.4; b.push(hx + M.cos(a) * 13, hy - 2 - M.sin(a) * 13, 3.8 - i * 0.4, hx + M.cos(a - 0.62) * 13, hy - 2 - M.sin(a - 0.62) * 13, 3.4 - i * 0.4); } D.limb(b, IRON, { seed: 7, k: 1, lit: 0.2 });
      if (f < 0.4) big(D, hx - 12, hy, 'r', 0.8, -0.1); D.limb([-30, y + 92, 24, -34 + 50 * s, y + 46, 15], CLOTH, { seed: 22, dry: 0.95 }); fingers(D, -30 + 58 * s, y + 38 - 12 * s, -0.42, 1.25, TAN, 40, 0.1 + 0.55 * f); });
    z.on = true; st.top = 'r'; sfx('lock', 1.1, 0.9); sfx('yank', 1); tap(L, -26, 1); look(A, 1); k.play(A, 'ch_haul'); look(L, -1); k.play(L, 'ch_collar'); loose(1); cam.fast = 9; tw(o, 'dim', 0, 0.2); tw(o, 'lean', 1, 0.2); a0 = A.x; a1 = t + 36; n = M.max(10, M.round((a1 - a0) / 8)); A.trail = 0.8;
    for (i = 1; i <= n; i++) { u = i / n; u = u * u * (1.6 - 0.6 * u); A.x = A.px = a0 + (a1 - a0) * u; L.x = L.px = M.min(t - 12, A.x - 48 + 4 * M.sin(i)); L.y = -4 * M.abs(M.sin(i * 0.9)); if (i % 3 === 0) { sfx('step', 1.3, 0.5); sfx('glass_clink', 0.8 + u * 0.5, 0.35); wet(L.x - 8, -1, 3); } yield 0.027; }      // on your heels, past every candle
    put(L, t - 11, 0); hit(c, q, 1); z.wick = 0; sfx('clank', 0.55); k.spark(t - 4, -B.H, 14, 0.3, 1.8, 240, 23, 28); tw(o, 'lean', -0.6, 0.3); if (c.fatal) { z.on = false; return; } z.on = false; k.play(L, 'slam', 0.4, 1, 4); thud(L, 0.8); k.play(A, 'land', 0.3, 0, 1); yield 0.4; tw(o, 'lean', 0, 0.3); look(A, -1); k.play(A, 'cl_bow', 0.24, 0, 1); k.play(L, 'rise', 0.28); yield 0.28; yield* home(A, L);
  });

  // It gets dark, and one white light walks away along the row. You follow it with your guard up. He walks behind you all the time and holds it out over your head.
  add('F', 'thelantern', 'h', function* (c, A, L, q) {
    var t = q.x, x0 = M.min(L.x, t - 78), z = { x: 0, y: -44, s: 1, on: 0, see: 0, tip: 0 }, u, i, n;
    S.fx.front.push(function (g, ox, fy) { if (z.see > 0) { var h = hand(A, [8, 33]), x = z.x - ox, y = fy + z.y + z.tip * 14; pole(g, h[0] - 18 - ox + z.tip * 34, fy + h[1] + 2 - z.tip * 4, x, y + 1, { cone: z.tip > 0.2 ? 0.4 : PI, bend: -4, size: 1.2 }); } if (z.on) flame(g, z.x + 3 - ox, fy + z.y + z.tip * 14, 'r', z.s, (o.lean || 0) * 0.5); });
    near(1.2); k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'cl_bow', 0.24, 0, 1); u = goes(L, x0, 170); k.go(L, x0, u, k.eIO); k.go(A, x0 + 58, M.max(u, 0.2), k.eIO); yield M.max(u, 0.24); z.x = A.x - 12; z.on = 1; tw(o, 'dim', 1, 0.16); sfx('candle_out', 0.7, 0.9); sfx('hunt_silence', 1, 0.5); A.free = true; yield 0.18; A.hidden = true; yield 0.14;
    near(1.35, x0 + 30); cam.fast = 3; n = M.max(0.9, (t - z.x) / 78); tw(z, 'x', t, n); k.play(L, 'stalk'); k.go(L, t - 22, n + 0.1, k.eIO); cam.hold = null; for (i = 0; i < 6; i++) { cam.hold = (L.x + z.x) / 2; sfx('step', 0.9 + (i & 1) * 0.12, 0.5); if (i === 2) sfx('bell_far', 0.6, 0.4); if (i === 3) { put(A, L.x - 26, 0); look(A, 1); k.play(A, 'ch_long'); } yield n / 6; }
    k.play(L, 'guard', 0.2, 1, 2); A.x = A.px = t - 50; st.top = 'p'; sfx('silence', 1, 0.5); yield 0.18; A.hidden = false; z.see = 1; tw(o, 'dim', 0.3, 0.14); near(1.5, t - 16); sfx('string', 0.5, 0.7); k.hold(0.06); yield 0.3; look(L, -1); k.play(L, 'land', 0.2, 0, 1); yield 0.16;      // the light hangs on a pole. The pole goes over you. Behind you he inclines his head
    sfx('whoosh_s', 0.7, 0.9); tw(z, 'tip', 1, 0.09); tw(z, 'y', -B.H - 14, 0.09); yield 0.08; z.on = 0; st.top = 'r'; hit(c, q, 1); sfx('bell', 1.3, 0.7); tw(o, 'dim', 0, 0.2); if (c.fatal) { z.see = 0; return; } loose(1); look(L, -1); k.play(L, 'launch', 0.3, 0, 2); L.airborne = true; L.trail = 0.3; k.hop(L, t + 34, 20, 0.34); yield 0.14; z.see = 0; k.play(A, 'ch_over', 0.2, 1, 2); yield 0.2; thud(L, 0.6); k.play(L, 'tumble', 0.3); k.go(L, t + 48, 0.26, k.eOut); yield 0.3;
    // and he goes over you with the pole, back to his end
    k.play(L, 'rise', 0.26); A.trail = 0.4; k.play(A, 'cl_fly'); sfx('clank', 0.8, 0.6); sfx('curtain', 1.1, 0.7); i = M.max(L.x + 14, S.mid + 33); k.hop(A, i, 58, 0.46); L.trail = 0; yield 0.2; look(L, -1); k.play(L, 'dash', 0.1); k.go(L, L.x - 40, 0.26, k.eIO); yield 0.27; off(A); k.play(A, 'land', 0.1, 0, 1); yield* home(A, L);
  });

  // ================================================================ coming in
  // Seven spikes in the dark. He does his evening round and does not look up. You strike a light of your own, and the cone turns round before he does.
  function* enter(s) {
    lend(s); var P = s.P, V = s.V, t0 = st.tick, i; st.tick = function (dt) { if (t0) t0(dt); tick(dt); };
    try {
      o.dim = 1; o.hold = 1; P.free = V.free = true; put(P, X(0) - 62, 0); look(P, 1); P.hidden = true; put(V, X(4) - 84, 0); look(V, 1); k.play(V, 'cl_offer'); jump(1.6, X(4) - 14); sfx('bell_far', 0.5, 0.5); sfx('gust', 0.6, 0.5);
      k.go(V, X(4) - 42, 1.2, k.eIO); yield 1.24; light(4, 'r'); k.shake(0.6); yield 0.5; jump(1, X(2)); P.hidden = false; k.play(V, 'cl_back'); k.go(V, X(5) - 42, 0.8, k.eIO);                          // the wick goes from spike to spike
      k.play(P, 'walk'); k.go(P, X(0) - 20, 1.2, k.eLin); for (i = 0; i < 4; i++) { sfx('step', 0.9 + i * 0.05, 0.6); sfx('plash', 1.7, 0.25); wet(P.x, 0, 3); if (i === 2) k.play(V, 'cl_offer'); yield 0.3; } light(5, 'r'); k.play(P, 'stand'); yield 0.36; k.play(V, 'cl_back');
      jump(1.6, X(0) - 6); k.cut(P, 'slash2', 0.12); yield 0.12; sfx('clash_s', 1.4, 0.7); k.spark(X(0) - 6, -8, 22, -0.8, 1.3, 240, 23, 21); k.shake(1.5); yield 0.24; k.cut(P, 'uppercut', 0.1); yield 0.1; sfx('clash_s', 1.7, 0.8); sfx('ember', 1, 1); k.spark(X(0) - 2, -20, 24, -0.9, 1.2, 230, 23, 21); light(0, 'p'); k.play(P, 'stand'); yield 0.6;      // a spark from the stone, and it burns
      jump(1.75, V.x + 2); k.halt(V); sfx('silence', 1, 0.6); tw(o, 'dim', 0.4, 0.6); yield 0.5; k.play(V, 'cl_turn'); for (i = 0; i < 4; i++) { sfx('clank', 1.8 - i * 0.1, 0.35); yield 0.3; } yield 0.4;                                       // the cone comes round over his shoulder and looks at you. He has not moved
      look(V, -1); k.play(V, 'stand', 0.2); sfx('curtain', 0.8, 0.6); yield 0.34; loose(1); P.free = V.free = false; k.play(V, 'cl_sweep', 0.5, 0, 1); V.trail = 0.9; sfx('dash', 0.5); sfx('curtain', 1.2, 0.7); k.go(V, s.mid + 18, 0.56, k.eIn); tw(o, 'lean', -1, 0.4); k.play(P, 'dash', 0.12); k.go(P, s.mid - 26, 0.5, k.eIO); yield 0.46; k.cut(P, 'strike', 0.1); k.cut(V, 'cl_sweep', 0.1); yield 0.1; H.clang(s, s.mid - 4, -32, 1); sfx('clang', 0.6); tw(o, 'dim', 0, 0.3);
      B.clear(s); k.play(P, 'skid'); k.go(P, s.mid - 40, 0.4, k.eOut); P.skid = 0.4; k.play(V, 'stand'); k.go(V, s.mid + 40, 0.44, k.eOut); for (i = 0; i < 4; i++) { wet(P.x + 8, 1, 3); yield 0.1; } tw(o, 'lean', 0, 0.5); k.play(P, 'guard', 0.3, 0, 1); k.play(V, 'cl_bow'); near(1.1, s.mid); yield 0.8; k.play(V, 'stand'); yield 0.2;      // one gust between the arches, and nothing burns
    } finally {
      st.tick = t0; TW.length = 0; o.dim = o.lean = o.hold = 0; P.hidden = V.hidden = P.free = V.free = false; put(P, s.mid - 33, 0); put(V, s.mid + 33, 0); look(P, 1); look(V, -1); k.play(P, 'idle'); k.play(V, 'idle'); cam.hold = null; cam.zf = 0; cam.fast = 6;
    }
  }

  // ================================================================ how you lose
  // It is late. He puts out the walk, one flame after the other, and each takes a piece of the picture with it. You run after him and light them again. Then there is the one in your hand.
  function* lost(s) {
    lend(s); var P = s.P, V = s.V, t0 = st.tick, b0 = st.behind, f0 = st.front, z = { on: false, hang: 0, x: 0, y: -60, mine: 0, dip: 0, v: 0 }, blk = [0, 0, 0, 0, 0, 0, 0], i, j, u, w, step = X(1) - X(0), smoke = 0;
    function gone() { return R.Scenes.nfight && R.Scenes.nfight.stage !== s; }
    s.list = []; st.tick = function (dt) { if (t0) t0(dt); tick(dt); };
    st.behind = function (g, ox, fy, h) {      // a piece of the walk that is dark: torn at its sides, behind the two of them
      if (b0) b0(g, ox, fy, h); if (gone()) return; var i, y, v, a, b, e; for (i = 0; i < 7; i++) { v = blk[i]; if (v <= 0.02) continue; for (y = 0; y < fy + 170; y += 3) { e = (R.Grit.h(y >> 2, i, 91) - 0.5) * 7 + rags(y, i) * 2; a = X(i) - ox - step / 2 * v - (i === 0 ? 120 * v : 0) - e * 0.6; b = X(i) - ox + step / 2 * v + (i === 6 ? 120 * v : 0) + e + 5; fill(g, INK, a, y, M.max(1, b - a), 3); } if (v > 0.9) { a = X(i) - ox; fill(g, STONE[2], a - 0.5, fy - B.H + 2, 1, B.H - 2); fill(g, STONE[2], a - 3, fy - B.H + 4, 6, 1); } }
      if (z.hang) { a = z.x - ox; pole(g, a - 28, fy - 58, a + 34, fy - 62, { cone: PI / 2 }); fill(g, BONE[3], a, fy - 65, 2, 6); } if (z.smoke) thread(g, z.smoke - ox, fy - 14, 70, BONE[3], 1); };
    st.front = function (g, ox, fy, h) {
      if (gone()) { st.front = f0 || null; st.behind = b0 || null; return; } var q; if (z.on) { q = hand(V, [9, 33]); pole(g, V.x + (V.flip ? -1 : 1) * 22 - ox, fy + z.y + z.dip * (62 - B.H - 8), q[0] - (V.flip ? -1 : 1) * 26 - ox, fy + q[1] + 6 - z.dip * 14, { cone: PI / 2, size: 1.2 }); }
      if (z.mine > 0) { q = hand(P, [P.clip === 'ch_keep' ? 8 : 10, P.clip === 'ch_keep' ? 13 : 19]); flame(g, q[0] - ox, fy + q[1], 'p', z.mine, P.clip === 'ch_keep' ? 0 : (P.flip ? 0.7 : -0.7)); } for (var j = 0; j < s.list.length; j++) s.list[j](g); if (f0) f0(g, ox, fy, h); };
    if (R.Art.hit7) R.Art.hit7.clear(); if (R.Scenes.nfight) { R.Scenes.nfight.hud = false; R.Scenes.nfight.line = null; } P.free = V.free = true; k.halt(P); k.halt(V); P.hidden = V.hidden = false; P.airborne = V.airborne = false; B.commit(s); o.hold = 1; o.over = 0; B.show(s); near(1, 166); k.go(V, cl(V.x, 104, 236), 0.4, k.eIO); look(V, P.x - V.x); if (P.y) k.lift(P, 0, 0.2, k.eIn);
    // the seven answer: yours go out, one beat each. His stay
    k.play(V, 'cl_bow'); if (!P.down) k.play(P, 'kneel', 0.5); yield 0.4; for (i = 0; i < 7; i++) if (o.who[i] === 'p' && o.lit[i] > 0) { snuff(i); sfx('candle_out', 1.2 - i * 0.05, 0.9); yield 0.17; } sfx('bell_far', 0.5, 0.7); yield 0.3;
    // the round: from the left to the right, never faster, never slower
    look(V, -1); k.play(V, 'walk'); u = cl(M.abs(V.x - X(0) - 24) / 260, 0.2, 0.7); k.go(V, X(0) - 24, u, k.eIO); yield u; look(V, 1); z.on = true; k.play(V, 'ch_long'); if (P.x > X(1)) { look(P, -1); } k.play(P, 'rise', 0.4); st.top = 'p';
    for (i = 0; i < 7; i++) {
      k.go(V, X(i) - 22, 0.2, k.eIO); if (i === 3) { near(1, 184); cam.fast = 3; } yield 0.2; tw(z, 'dip', 1, 0.08); yield 0.08; snuff(i); sfx('clank', 1.5 - i * 0.07, 0.6); sfx('candle_out', 0.9, 0.8); tw(blk, i, 1, 0.12); k.shake(1); tw(z, 'dip', 0, 0.1); yield 0.08;
      if (!i) { k.play(P, 'ch_carry'); z.mine = 1; look(P, X(0) - P.x); k.go(P, X(0) + 14, 0.7, k.eIO); sfx('ember', 1, 1); } if (i === 2) { look(P, 1); light(0, 'p'); tw(blk, 0, 0, 0.1); k.go(P, X(1) - 6, 0.36, k.eIO); } if (i === 3) { light(1, 'p'); tw(blk, 1, 0, 0.14); k.go(P, X(2) - 10, 0.62, k.eIO); } if (i === 5) { light(2, 'p'); tw(blk, 2, 0.25, 0.3); k.go(P, X(3) - 12, 0.8, k.eIO); } if (i > 1 && i < 6) { sfx('step', 1.2 - i * 0.08, 0.7); wet(P.x, -1, 2); }      // you light three again
    }
    // and he comes back the same way
    k.play(P, 'stagger', 0.5); k.halt(P); look(V, -1); yield 0.2; k.play(V, 'walk'); z.on = false; k.go(V, X(3) + 26, 0.5, k.eIO); yield 0.36; k.play(P, 'ch_keep'); look(P, 1); yield 0.14;
    for (i = 2; i >= 0; i--) { B.gust(s, 0.5, 0.2); snuff(i); tw(blk, i, 1, 0.16); sfx('candle_out', 0.8 - (2 - i) * 0.1, 0.9); yield 0.22; } o.rain = 0.25; o.dim = 1; near(1.6, P.x + 14); cam.fast = 3; z.on = false; sfx('silence', 1, 0.8); yield 0.5; k.play(V, 'ch_over', 0.6, 0, 1); sfx('hunt_breath', 0.9, 0.5); yield 0.3;
    // two hands round one flame, and the iron that comes down over it
    yield* page(2.3, function (u) { return [90, 0.56, 58 * M.max(0, 1 - M.pow(cl((u - 0.3) / 0.5, 0, 1), 2)) + M.sin(T * 11) * 1.5]; }, function (D, HH, u) {
      var y = HH * 0.66, f = cl((u - 0.22) / 0.52, 0, 1), by = -30 + (y + 34) * io(f), sh = M.sin(T * 21) * (1 + 1.4 * f), q = cl(1.05 - f * 0.62, 0.2, 1);
      if (f < 0.97) big(D, 90 + sh * 0.4, y - 8, 'p', q, M.sin(T * 5) * 0.08 * (1 - f)); D.limb([-24, HH + 20, 30, 34, y + 40, 16], CLOTH, { seed: 21, dry: 0.95 }); D.limb([204, HH + 20, 30, 146, y + 40, 16], CLOTH, { seed: 25, dry: 0.95 }); if (f > 0) bell(D, 90, by, 1.05);
      fingers(D, 40 + sh, y + 34, -0.62, 1.2, TAN, 40, -0.16); mirror(D, 140 - sh, y + 34, 1.2, TAN, 60); });
    P.hidden = true; z.mine = 0; for (i = 0; i < 7; i++) blk[i] = 1; sfx('bell', 0.7, 0.9); sfx('candle_out', 0.5, 1); k.shake(2); put(V, X(3) + 8, 0); look(V, 1); z.x = X(4) + 8; z.smoke = X(3) - 14; V.hidden = true; jump(1.25, X(3) + 12); yield 0.9;      // nothing but a thread
    V.hidden = false; z.y = -60; k.play(V, 'cl_hang'); sfx('step', 0.5, 0.4); yield 0.5; z.hang = 1; V.pole = 0; sfx('clank', 1.1, 0.7); yield 0.5; look(V, -1); k.play(V, 'cl_bow'); sfx('curtain', 0.6, 0.4); near(1.1, X(3) + 6); cam.fast = 1; yield 1.4;
    st.tick = function (dt) { if (gone()) { st.tick = t0; delete V.pole; return; } if (t0) t0(dt); T += dt; };      // the picture stays: he, his pole on its nail, a thread of smoke
  }
  function mirror(D, x, y, s, m, sd) { var E = { limb: function (q, m1, o1) { D.limb(q.map(function (v, i) { return i % 3 ? v : 2 * x - v; }), m1, o1); } }; fingers(E, x, y, -0.62, s, m, sd, -0.16); }
  F.on(ID, { enter: enter, lost: lost });
})(globalThis.RIVAL = globalThis.RIVAL || {});
