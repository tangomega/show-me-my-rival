// SHOW ME MY RIVAL 2.0 - THE DUEL: the blows he wins, and the ties. Plan: v2/DUEL-SOOT.md. The sentence above a move says what it is.
// He is never dirty: he greets, he waits, there is one stroke, and the land answers it. A = him, L = you, d the way from him to you. In a tie: P and V.
(function (R) {
  'use strict';
  if (!R.DuelRoom || !R.Rig7) return;
  var D = R.DuelRoom, H = R.Fort.H, G = R.Rig7, M = Math, PI = M.PI, Q = R.Pal.R7, K = R.Grit.kit, INK = Q.night[0], BONE = Q.bone, RED = Q.cloth, WOOD = Q.wood;
  var S, k, st, cam, o, q, T = 0;

  // ---------------------------------------------------------------- poses that only these moves need
  function clip(n, dur, opt, his, yours) { opt.quiet = true; G.clip(n, dur, opt); G.POSE.rival[n] = his || G.POSE.rival.stand.slice(0, 1); G.POSE.player[n] = yours || G.POSE.player.stand.slice(0, 1); }
  // the free hand goes up and is there when the hilt comes; his own blade stays low
  clip('dh_reach', [160, 700, 700], { loop: true, loopFrom: 1, fast: 0.1 },
    [{ h: [0, 17], n: [0.4, 28.2], b: 0.3, f: [2.4, 0], g: [-2, 0], a: [-4, 14.6], s: 214, o: [10, 26], oe: 1, of: 1, fg: 1, r: 10 }, { h: [0, 17], n: [0, 28.6], b: 0.6, f: [2.4, 0], g: [-2, 0], a: [-4, 14.8], s: 214, o: [5.4, 41], oe: 1, of: 1, fg: 1, r: 22 }, { h: [0, 17], n: [0, 28.5], b: 0.6, f: [2.4, 0], g: [-2, 0], a: [-4, 14.7], s: 214, o: [5.4, 40.8], oe: 1, of: 1, fg: 1, r: 22 }]);
  // straight as a post, the free hand out before him: what he holds in it he gives
  clip('dh_give', [140, 120, 500], { contact: 1, fast: 0.05 },
    [{ h: [-1, 15.6], n: [-0.6, 26.6], b: 0.5, f: [6, 0], g: [-7, 0], a: [-6, 16], s: 236, o: [6, 22], of: 1, r: 0 }, { h: [3.6, 14.4], n: [7, 25], b: 0, f: [12, 0], g: [-9, 0], a: [-7, 17], s: 214, o: [21, 22.6], of: 1, r: -4 }, { h: [3, 14.8], n: [6, 25.6], b: 0, f: [12, 0], g: [-8, 0], a: [-7, 16], s: 216, o: [18, 21.6], of: 1, r: -8 }]);
  // the point before the other's face, and there it stays. 40 apart
  clip('dh_point', [120, 900, 900], { loop: true, loopFrom: 1, contact: 1, fast: 0.03 },
    [{ h: [-2, 14.4], n: [-1, 25.4], b: 0.4, f: [8, 0], g: [-8, 0], a: [-12, 25], s: -8, e: 1, o: [5, 23], of: 1 }, { h: [-1, 14], n: [0, 25], b: 0.3, f: [10, 0], g: [-9, 0], a: [-9, 25], s: -18, e: 1, o: [7, 23], of: 1, r: -8 }, { h: [-1, 13.9], n: [0, 24.8], b: 0.3, f: [10, 0], g: [-9, 0], a: [-9, 24.9], s: -18, e: 1, o: [7, 22.8], of: 1, r: -8 }],
    [{ h: [-2, 9.6], n: [-1, 18], b: 0.2, f: [6, 0], g: [-7, 0], a: [2, 13], s: 40, o: [-5, 13], r: 14 }, { h: [1.4, 10.6], n: [3, 19.6], b: 0.4, f: [8, 0], g: [-9, 0.6], a: [13, 18], s: 56, e: 1, o: [-7, 13], r: 20 }, { h: [1.4, 10.5], n: [3, 19.4], b: 0.4, f: [8, 0], g: [-9, 0.6], a: [13, 17.9], s: 56, e: 1, o: [-7, 12.8], r: 20 }]);
  // you with your own blade in your arms
  clip('dh_hug', [200, 500, 300], { fast: 0.05 }, null,
    [{ h: [-3, 8], n: [-4, 16.8], b: -0.6, f: [6, 0], g: [-7, 0], a: [4, 12], s: 74, o: [4.4, 15], of: 1, r: -14 }, { h: [-2, 9.4], n: [-1, 18], b: -0.6, f: [5, 0], g: [-6, 0], a: [4.6, 12], s: 78, o: [4.6, 15.4], of: 1, r: -22 }, { h: [-0.6, 10.8], n: [-0.4, 19.8], b: 0, f: [4, 0], g: [-4, 0], a: [4, 11], s: 60, o: [4, 12], of: 1, r: 4 }]);

  // ---------------------------------------------------------------- words
  function sfx(n, p, v) { k.sfx(n, p || 1, v === undefined ? 1 : v); }
  function play(a, n, t, f0, f1) { k.play(a, n, t, f0, f1); }
  function go(a, x, t, e) { k.go(a, x, t, e); }
  function rest(a) { play(a, 'idle', 0.26); }
  function mid(n, push) { if (push) S.go(H.cl(S.mid + push, 152, 212)); return S.mid + n * 52; }
  function* wait(sec) { while (sec > 0) { yield M.min(0.05, sec); sec -= 0.05; } }
  // A hold is not a still. As soon as both stand still, one thing goes on: before day their breath, at sunrise and noon a gust with his scarf in it, in the last light the great shadow too
  D.drift = function (g, ox, fy, t, dir, v) { var n = o ? o.hour : 0, i, j, x, y, l, c = [BONE[3], BONE[5], INK, BONE[2]][n]; for (i = 0; i < 9; i++) { x = K.md(hash(i, 1) * 230 + dir * t * (56 + 80 * hash(i, 2)), 230) - 25; y = n === 2 ? -3 - 50 * hash(i, 3) : hash(i, 3) * 34 - 9; l = (7 + 13 * hash(i, 4)) * v; for (j = 0; j < l; j += 2) if (K.st(i * 31 + j, i * 7 + (t * 6 | 0)) > 0.3) K.fill(g, c, x - dir * j, fy + y + (j > l * 0.6 ? 1 : 0), 2, 1); } };
  D.life = function (S, A, L, q) {
    var n = 0, v = 0, t = 0, far = 0, ax, ay, lx, ly, ac, lc, dir = S.V.x > S.P.x ? -1 : 1, h = S.o;
    o = h; cam = S.st.cam; q.front.push(function (g, ox, fy) {
      if (v < 0.1) return; if (h.hour) { D.drift(g, ox, fy, t, dir, v); return; }
      [A, L].forEach(function (a, i) { var p = (t * 0.62 + i * 0.4) % 1, f = a.flip ? -1 : 1, j; if (a.hidden || !a.eyeY || p > 0.8) return; for (j = 0; j < 7; j++) if (hash(j, i + 3) > p * 0.9 - 0.1) dot(g, BONE[p < 0.45 ? 4 : 3], a.x - ox + f * (a.eyeX + 3 + p * 15 + hash(j, 6) * 7 * p) - 2, fy + a.y - a.eyeY + 4 - p * 8 + (hash(j, 7) - 0.5) * 9 * p, 2 + 4 * p, 1); });
    });
    return function (dt) {
      D.tick(S, dt);
      var m = M.abs(A.x - ax) + M.abs(L.x - lx) > 50 * dt || M.abs(A.y - ay) + M.abs(L.y - ly) > 0.2 || A.clip !== ac || L.clip !== lc; ax = A.x; ay = A.y; lx = L.x; ly = L.y; ac = A.clip; lc = L.clip; if (!(dt > 0)) return; t += dt; n = m ? 0 : n + dt; D.still(S, n); v += ((n > 0.16 ? 1 : 0) - v) * M.min(1, dt * 6);
      if (v > 0.1) S.kit.hit.gust(dir, v * (0.62 + 0.4 * M.sin(t * 4.3))); if (h.hour === 3 && n > 0.2 && far < 0.06 && h.dawn < 0.94) { far += dt * 0.09; h.dawn += dt * 0.09; }
    };
  };
  function add(cell, id, who, flags, hours, fn) {
    D.add(cell, id, who, flags, function* (c, A, L, d, s) {
      S = s; k = s.kit; st = s.st; cam = st.cam; o = s.o; q = s.fx; T = 0; var w0 = o.wind, a0 = A.carry, l0 = L.carry, n0 = o.neg, live = D.life(s, A, L, q);
      q.hook = function (dt) { T += dt; A.drift = L.drift = 0; live(dt); if (q.step) q.step(dt); }; q.step = null; A.flip = d < 0; L.flip = d > 0;
      try { yield* fn(c, A, L, d); } finally { o.wind = w0; o.neg = n0; o.part = null; o.flash = 0; q.step = null; A.carry = a0; L.carry = l0; A.sink = L.sink = false; A.land = L.land = ''; A.airborne = L.airborne = false; if (!c.done) c.fire(); }
    }, hours);
  }
  // both stand where the move begins: he at his place, you n away
  function* stance(A, L, d, n, sec) { var m = (A.x + L.x) / 2, a = m - d * n / 2, b = m + d * n / 2; sec = sec || 0.3; if (M.abs(A.x - a) > 4) { play(A, 'walk'); go(A, a, sec, k.eIO); } if (M.abs(L.x - b) > 4) { play(L, 'walk'); go(L, b, sec, k.eIO); } if (A.md || L.md) yield sec; }
  function wide(x) { S.P.free = S.V.free = false; cam.hold = x === undefined ? null : x; cam.zf = 1; cam.fast = 8; }
  function near(z, x) { cam.zf = z; cam.hold = x === undefined ? null : x; cam.fast = 8; }
  function look(z, x) { H.jump(S, z, x); }                                    // CUT
  function back(z) { S.P.free = S.V.free = false; cam.hold = null; cam.zf = z || 1; cam.zt = z || 1; cam.foc = (S.P.x + S.V.x) / 2; cam.look = 0; cam.fast = 10; }      // CUT to both
  function hit(c, d, y) { H.land(c, S, d); D.close(S); if (o.hour === 2 && !o.part) o.part = { x: c.L.x, y: 40, a: 0, k: 1 }; if (y !== undefined) { c.L.y = y; c.L.airborne = y < 0; } }
  function cut(x0, x1) { o.cuts.push(M.min(x0, x1), M.max(x0, x1)); while (o.cuts.length > 16) o.cuts.shift(); }
  function hum(v) { o.ring = v; sfx('big_bell', 0.5, v); sfx('toll', 0.6, 0.6 * v); }
  function dust(x, d, n, step) { for (var i = 0; i < n; i++) k.puff(x + d * i * (step || 16), d * (90 - i * 8), i < 3); }
  // you slide on your feet, your point in the ground
  function* skate(L, d, x, t) { var n = M.round(t / 0.06), i; k.halt(L); L.y = 0; L.airborne = false; L.flip = d > 0; play(L, 'skid'); L.skid = t; L.trail = 0.1; go(L, x, t, k.eOut); for (i = 0; i < n; i++) { if (i < n * 0.7) k.spark(L.x - d * 12, -1, 3, d > 0 ? PI + 0.5 : -0.5, 0.6, 180, BONE[5], BONE[4]); if (!(i % 3)) k.puff(L.x + d * 6, d * 40, false); yield 0.06; } }
  function* fall(L, d, x, h, t) { k.halt(L); L.flip = d > 0; play(L, 'flung'); L.trail = t * 0.5; k.hop(L, x, h, t); yield t; k.halt(L); L.y = 0; L.airborne = false; play(L, 'slam', 0.05, 1, 1); k.shake(3); k.kick(0, 4); k.puff(x - 8, -70, true); k.puff(x + 8, 70, true); sfx('land', 0.7); yield 0.05; }

  // ---------------------------------------------------------------- drawn by hand, on the grid of the picture
  function U() { return cam.zt > 1.45 ? 0.5 : 1; }
  function dot(g, c, x, y, w, h) { var u = U(); g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x / u) * u, M.round(y / u) * u, M.max(u, M.round(w / u) * u), M.max(u, M.round((h === undefined ? w : h) / u) * u)); }
  function bar(g, c, x0, y0, x1, y1, w) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)) / U())), i; for (i = 0; i <= n; i++) dot(g, c, x0 + (x1 - x0) * i / n - w / 2, y0 + (y1 - y0) * i / n - w / 2, w); }
  // the picture of the place as it stands, to lay it down again another way: the world cut, split, humming
  var CP = null; function world(g) { var c = g.canvas; if (!CP) CP = document.createElement('canvas'); if (CP.width !== c.width || CP.height !== c.height) { CP.width = c.width; CP.height = c.height; } var z = CP.getContext('2d'); z.imageSmoothingEnabled = false; z.clearRect(0, 0, c.width, c.height); z.drawImage(c, 0, 0); g.imageSmoothingEnabled = false; return g.getTransform(); }
  function lay(g, m, x, y, w, h, tx) { var a = m.a, X = M.max(0, x * a + m.e), Y = M.max(0, y * a + m.f), X1 = M.min(CP.width, (x + w) * a + m.e), Y1 = M.min(CP.height, (y + h) * a + m.f); if (X1 > X && Y1 > Y) g.drawImage(CP, X, Y, X1 - X, Y1 - Y, (X - m.e) / a + tx, (Y - m.f) / a, (X1 - X) / a, (Y1 - Y) / a); }
  // a blade with its hilt at x, y and its point at angle a (0 ahead, -PI/2 up). mine: yours, with a strip of brown
  function sword(g, x, y, a, len, mine, lag) {
    var c = M.cos(a), s = M.sin(a), i, w = mine ? 2 : 2.4, z = mine ? WOOD : RED, u, p; bar(g, INK, x, y, x + c * len, y + s * len, w + 2); bar(g, INK, x, y, x - c * 8, y - s * 8, 3.4); bar(g, BONE[4], x + c * 2, y + s * 2, x + c * len, y + s * len, w); bar(g, BONE[5], x + c * 4, y + s * 4, x + c * len * 0.96, y + s * len * 0.96, 1);
    bar(g, BONE[3], x - s * 4, y + c * 4, x + s * 4, y - c * 4, 2); for (i = 0; i < 9; i++) { p = i / 9; u = M.sin(T * 13 - i * 0.7) * (1 + p * 2); dot(g, i & 1 ? z[3] : z[2], x - c * 8 + (lag ? lag[0] : 0) * p + u * M.abs(s), y - s * 8 + (lag ? lag[1] : 9) * p + u * M.abs(c), 2.4 - p); }
  }
  function hand(a, f, h) { var p = a.rig7 && a.rig7.hist; return p ? [a.x + (a.flip ? -p[0] : p[0]), a.y - p[1]] : [a.x + (a.flip ? -1 : 1) * (f || 8), a.y - (h || 26)]; }
  function hash(i, j) { return R.Grit.h(i, j, 71); }
  // one column of a torn opening in the ground, w high, c inside, lip on its edge: no steps, the edge frays out in bristles
  function gash(g, x, y, w, c, lip, i) { var v = 31 * (T * 6 % 3 | 0), e = (K.fl(i + v, 3) - 0.5) * 2; if (w < 0.6) return; y += e * 0.6; dot(g, c, x, y - w * 0.4, 1, w); if (K.st(i, v) > 0.35) dot(g, lip, x, y - w * 0.4 - 1, 1, 1); if (K.st(i * 2, v + 9) > 0.5) dot(g, lip, x, y + w * 0.6, 1, 1 + (K.st(i, v + 50) > 0.7 ? 1 : 0)); if (K.st(i * 3, v + 70) > 0.8) dot(g, c, x, y + w * 0.6 + 2 + hash(i, 4) * w * 0.5, 1, 1); }
  // his outline, as tall as sc says, torn, on whatever stands behind: read off his own picture (Z: a second he, who moves by himself)
  function giant(g, Z, X, fy, sc, dir) {
    var s, w, z, r, j, u, A, B, i, a, b, e, f, W = G, v = 7 * (T * 6 % 3 | 0); W.advance(Z, st.clock); s = W.stateOf(Z); if (!s.raw || !(s.rx1 >= s.rx0)) return; w = s.rx1 - s.rx0 + 1; z = s.d; g.fillStyle = R.Pal.hex[INK];
    function runs(j) { var q = [], x, on = -1, gap = 0; if (j < 0 || j > s.ry1 - s.ry0) return q; for (x = 0; x <= w; x++) if (x < w && s.raw[j * w + x]) { if (on < 0) on = x; gap = 0; } else if (on >= 0 && (++gap > z || x === w)) { q.push(on, x - gap + 1); on = -1; gap = 0; } return q; }
    for (r = 0; r < fy + 4; r++) { u = W.Y0 - r / sc * z - s.ry0; j = M.floor(u); if (j < -1) break; if (j !== e) { A = runs(j); B = runs(j + 1); e = j; } f = u - j; if (A.length !== B.length) { if (f > 0.5) A = B; else B = A; } for (i = 0; i < A.length; i += 2) { a = A[i] + (B[i] - A[i]) * f; b = A[i + 1] + (B[i + 1] - A[i + 1]) * f; a = (a + s.rx0 - W.X0) / z * sc * dir; b = (b + s.rx0 - W.X0) / z * sc * dir; if (a > b) { u = a; a = b; b = u; } a += (K.fl(r, v) - 0.5) * 2.6; b += (K.fl(r, v + 60) - 0.5) * 2.6; if (b > a) g.fillRect(M.round(X + a), fy - r, M.max(1, M.round(b - a)), 1); u = W.Y0 - r / sc * z - s.ry0; } }
  }
  // mist, or dust: a pale page that rises behind them
  var MIST = []; function mist(g, y, h) { var v = T * 5 % 3 | 0, c, i; if (!MIST[v]) MIST[v] = K.sheet(180, 230, function (x, y) { var e = K.big(x + 20, 2, 34) * 26 + K.fl(x + v * 9, y) * 6; if (y < e) return -1; e = 5.6 - (y < e + 9 ? 1.4 : 0) + (K.st((x * 0.3 - y * 1.1 | 0) + v * 40, x * 0.3 + y * 1.1 | 0) - 0.5) * 1.6; return y > 222 && K.st(x * 3, y * 9 + v * 30) > 0.5 ? -1 : M.max(3, M.min(6, M.round(e))); }); c = MIST[v].get(0); h = M.min(230, M.round(h)); if (h > 2) g.drawImage(c, 0, 0, 180, h, 0, y - h, 180, h); }

  // ================================================================ S: his Strike beats your Feint
  // He greets you. You take that for a chance and come. He only ends his greeting: he lowers the blade, and you are under it.
  add('S', 'greeting', 'r', '', '0123', function* (c, A, L, d) {
    var x = A.x; yield* stance(A, L, d, 104); x = A.x; near(1.2); play(A, 'du_salute', 0.3, 0, 1); sfx('draw', 0.8, 0.5); yield* wait(0.66);
    play(L, 'sprint'); L.trail = 0.3; go(L, x + d * 76, 0.16, k.eIn); sfx('dash', 1.2, 0.6); yield 0.16; play(L, 'flip'); k.hop(L, x + d * 96, 15, 0.26); sfx('whoosh_f', 1.3, 0.6); yield 0.28; play(L, 'dash', 0.1); L.trail = 0.3; go(L, x + d * 56, 0.12, k.eIn); yield 0.08; play(L, 'thrust', 0.14, 0, 1); look(1.4, x + d * 27); sfx('silence', 1, 0.8); k.hold(0.05); yield 0.1;
    play(A, 'du_salute', 0.05, 2, 3); yield 0.055; k.pose(A, 'du_salute', 3); k.line(x + d * 13, -92, x + d * 50, -5, 6, 0.2, BONE[5], BONE[5]); hit(c, d); L.x = L.px = x + d * 56; play(L, 'gutted', 0.2); sfx('cut_big', 0.7); k.hold(0.1); k.spark(L.x - d * 6, -26, 16, H.rad(d, -0.5), 0.9, 300, BONE[5], BONE[4]); cut(x + d * 30, x + d * 96); dust(x + d * 44, d, 5, 14); yield* k.slowmo(0.2, 0.24);
    wide(); yield* skate(L, d, mid(d, d * 14), 0.44); play(L, 'kneel', 0.2); sfx('step', 0.7); yield 0.34; play(L, 'rise', 0.26); yield 0.27; play(L, 'du_salute', 0.4, 0, 1); sfx('draw', 1.2, 0.5); yield 0.4; play(L, 'du_salute', 0.2, 2, 3); rest(A); yield 0.2;      // now you greet him too
  });

  // He lifts the blade to the sky and lets you finish all your feints. Then it comes down where he stands, and the plain opens as far as you.
  add('S', 'plumb', 'r', 'h', '013', function* (c, A, L, d) {
    var x, r = { u: 0, w: 0, x0: 0, x1: 0 }, i, y; yield* stance(A, L, d, 118); x = A.x; wide((A.x + L.x) / 2); play(A, 'du_high'); sfx('draw', 0.6, 0.8);
    for (i = 0; i < 3; i++) { yield i ? 0.1 : 0.3; play(L, i === 1 ? 'dash' : 'sprint'); L.trail = 0.12; go(L, x + d * [84, 74, 92][i], 0.15, k.eIO); sfx('whoosh_f', 1.1 + i * 0.1, 0.45); yield 0.15; play(L, 'feint', 0.16); yield 0.1; play(L, 'flip', 0.24); k.hop(L, x + d * [116, 110, 108][i], 10, 0.24); yield 0.24; play(L, 'guard', 0.2, 0, 1); }      // he has not moved
    sfx('silence', 1, 1); near(1.2, x + d * 46); yield* wait(0.42);
    q.back.push(function (g, ox, fy) { if (r.sky > 0) { dot(g, BONE[5], x + d * 30 - ox - r.sky * 2, 0, r.sky * 4, fy); dot(g, INK, x + d * 30 - ox + r.sky * 2, 0, 1, fy); } });
    q.front.push(function (g, ox, fy) { if (r.u <= 0) return; var n = 118 * r.u, j, a, w, e; for (j = 0; j < n; j++) { a = x + d * (26 + j) - ox; gash(g, a, fy + w0(j), r.w * M.min(1, (n - j) / 22, (j + 5) / 14) * (2 + 7 * K.big(j + 9, 3, 13)) * (0.6 + j / 150), o.hour ? INK : BONE[5], o.hour ? BONE[5] : BONE[3], j); } }); function w0(j) { return 2 + (K.big(j, 5, 24) - 0.5) * 7; }
    k.cut(A, 'strike', 0.07); yield 0.07; r.sky = 1.6; k.hold(0.07); k.line(x + d * 30, -190, x + d * 30, 0, 6, 0.12, BONE[5], BONE[5]); k.shake(5); k.kick(0, 8); sfx('screen_cut', 0.7); sfx('cut_big', 0.5); H.stone(S, x + d * 30, -2, 14, d); yield 0.05; r.sky = 0; wide(x + d * 60); sfx('ice_crack', 0.5); sfx('crack', 0.5);
    for (i = 1; i <= 8; i++) { r.u = i / 8 * M.min(1, (d * (L.x - x) + 6) / 118); r.w = 1; if (i & 1) { H.stone(S, x + d * (26 + 100 * r.u), -4, 6, d); k.puff(x + d * (24 + 92 * r.u), 0, true); } if (i === 4) play(L, 'deflect', 0.2, 0, 1); yield 0.022; }
    cut(x + d * 26, L.x + d * 14); hit(c, d); r.w = 2; k.shake(7); sfx('door_burst', 0.6); sfx('thunder', 0.8, 0.7); for (i = 0; i < 4; i++) H.stone(S, L.x + (i - 1.5) * 9, -6, 9, i & 1 ? 1 : -1); k.hit.slabs(L.x, d, 1.3); y = mid(d, d * 18); play(L, 'launch', 0.3, 0, 2);
    L.trail = 0.4; k.hop(L, L.x + d * 8, 84, 0.62); yield 0.3; r.w = 1.2; play(L, 'undone', 0.4, 0, 2); yield 0.32; yield* fall(L, d, L.x + d * 6, 4, 0.08); r.w = 0.7; play(L, 'slam', 0.3, 2, 4); go(L, y, 0.3, k.eOut); yield 0.34;
    play(A, 'idle', 0.3); r.w = 0.35; yield 0.3; play(L, 'getup7', 0.7, 2, 6); yield 0.72;
  });

  // He is on your other side before you have seen him leave. First the world comes apart along the line, sun and sky and all; and last of all you.
  add('S', 'horizon', 'r', 'h', '0123', function* (c, A, L, d) {
    var x, y = -30, r = { n: 0, s: 0, to: 0 }; yield* stance(A, L, d, 108); x = S.mid - d * 6; wide(S.mid); play(A, 'iaidraw', 0.4, 0, 1); sfx('lock', 0.7, 0.6);
    yield 0.24; play(L, 'dash', 0.1); L.trail = 0.2; go(L, x - d * 8, 0.18, k.eIO); sfx('whoosh_f', 1.2, 0.5); yield 0.22; play(L, 'flip'); k.hop(L, x + d * 18, 12, 0.24); yield 0.26; play(L, 'dash', 0.1); go(L, x, 0.12, k.eIO); yield 0.12; play(L, 'tell_F', 0.3, 0, 2); sfx('silence', 1, 1); yield* wait(0.5);
    // everything above the line slides down along it: the picture itself is cut, and it never stops until it falls shut
    y = -58; q.back.push(function (g, ox, fy) { var z = r.s * d, X, Y, sx, m = r.s > 0.4 ? world(g) : null, a, h, e, v = 31 * (T * 6 % 3 | 0), lx = x - ox; if (m) { a = m.a; for (X = 0; X < 180; X += 4) { Y = fy + y + (X - lx) * d * 0.13; sx = X - z; if (sx < 0) sx = -sx; if (sx > 176) sx = 352 - sx; h = z * d * 0.13; g.drawImage(CP, sx * a + m.e, M.max(0, m.f), 4 * a, (Y - h) * a, X, h, 4, Y - h); } R.Lens7.place(true); }
      if (r.n > 0 || m) for (X = 0; X < 180; X++) { Y = fy + y + (X - lx) * d * 0.13; e = r.n + M.min(2.5, r.s * 0.12) * K.big(X, 7, 17) * 1.6; dot(g, INK, X, Y - e * 0.4, 1, e + 1); if (r.n || K.st(X, v) > 0.3) dot(g, BONE[5], X, Y - e * 0.4 - (r.n || 1), 1, r.n * 1.6 || 1); if (m && K.st(X * 2, v + 40) > 0.86) dot(g, INK, X, Y + e + hash(X, 3) * 9 * M.min(1, r.s / 9), 1, 2); } });
    q.step = function (dt) { if (r.to) { r.v = (r.v || 1.5) + dt * 60; r.s = M.min(34, r.s + r.v * dt); } else r.s += (0 - r.s) * M.min(1, dt * 9); }; play(A, 'iaidraw', 0.05, 2, 3); go(A, x + d * 58, 0.034, k.eLin); yield 0.034; play(A, 'iaidraw', 0.2, 3, 4); r.n = 4; k.pose(L, 'tell_F', 2); k.hold(0.06); sfx('screen_cut', 1.1); yield 0.07; r.n = 1.5; yield 0.05; r.n = 0; r.to = 1; sfx('hunt_silence', 1, 0.6); play(A, 'sheathe', 0.9, 0, 2); yield* wait(0.3);      // hardly anything has happened
    sfx('stone', 0.4, 1); sfx('gust', 0.5, 0.9); k.shake(2); for (var i = 0; i < 4; i++) { H.stone(S, x + d * (46 - i * 30), y + (46 - i * 30) * 0.13, 4, -d); if (i === 1) L.hurt = 0.05; yield 0.17; } k.shake(2); sfx('stone', 0.55, 0.6);
    hit(c, d); L.x = L.px = x; play(L, 'gutted', 0.25); sfx('cut_big', 0.9); k.line(x - d * 30, -34, x + d * 30, -26, 4, 0.14, BONE[5], BONE[5]); k.hold(0.1); yield* k.slowmo(0.2, 0.3); play(A, 'sheathe', 0.3, 2, 4); wide(); L.flip = d > 0; play(L, 'du_down'); sfx('land', 1.1, 0.6); yield 0.3; r.to = 0; sfx('door_burst', 0.5, 0.5); yield 0.3;      // and it falls shut
    play(A, 'walk'); A.flip = d > 0; st.top = 'p'; go(A, mid(-d), 1.1, k.eLin); yield 0.7; play(L, 'rise', 0.36); go(L, mid(d), 0.4, k.eIO); L.flip = d > 0; yield 0.42; A.flip = d < 0; rest(A);      // he walks back past you, to where he stood
  });

  // He leaps until the sun has him. His scarf comes down first, so that you know; you cut at the scarf.
  add('S', 'warning', 'r', 'h', '2', function* (c, A, L, d) {
    var r = { on: 0, x: 0, y: -170, cut: 0, t: 0 }, x, i; yield* stance(A, L, d, 90); x = L.x; wide(S.mid); play(A, 'crouchland', 0.24, 1, 2); yield 0.3; play(A, 'leap', 0.12); A.trail = 0.4; k.lift(A, -260, 0.24, k.eIn); dust(A.x, -d, 3); dust(A.x, d, 3); sfx('leap', 0.6); sfx('whoosh_s', 0.6); k.shake(3); yield 0.26; A.hidden = true; cam.hold = S.mid; play(L, 'guard', 0.3, 0, 1);
    r.x = x - d * 10; r.on = 1; q.step = function (dt) { r.t += dt; r.y += dt * (r.cut ? 40 : 150 - 70 * M.min(1, r.t)); if (r.cut) r.cut += dt; };
    q.front.push(function (g, ox, fy) { if (!r.on || r.y > 4) return; var i, j, a, b, s = r.t * 5, n = 44; for (j = 0; j < 2; j++) for (i = 0; i < n; i++) { a = r.x - ox + (i - n / 2) * 0.9 + M.sin(s * 0.7) * 9; b = fy + r.y + M.sin(i * 0.33 + s) * 4 + (i - n / 2) * M.sin(s * 0.7) * 0.5; if (r.cut) { a += (i < n / 2 ? -1 : 1) * r.cut * 26; b += (i < n / 2 ? 1 : 0) * r.cut * 20; } if (j) dot(g, M.sin(i * 0.33 + s) > 0 ? RED[4] : RED[3], a, b - 2, 2, 5); else dot(g, INK, a - 1, b - 3, 3, 7); } });
    sfx('hunt_silence', 1, 0.5); yield 0.85; play(L, 'tell_S', 0.24, 0, 2); yield 0.26; k.cut(L, 'slash2', 0.1); go(L, x - d * 8, 0.12); yield 0.1; r.cut = 0.01; k.arc(L, 1, 28, 0); sfx('whoosh_f', 1.2); yield 0.2; play(L, 'stand'); sfx('silence', 1, 1); yield 0.24;
    A.hidden = false; A.x = A.px = L.x - d * 46; A.y = -230; A.airborne = true; play(A, 'strike', 0.1, 0, 1); A.trail = 0.3; k.lift(A, 0, 0.1, k.eLin); yield 0.05; k.cut(A, 'strike', 0.045); yield 0.05; H.ground(A, k); k.line(A.x + d * 24, -200, A.x + d * 30, 0, 7, 0.16, BONE[5], BONE[5]);
    hit(c, d); sfx('cut_big', 0.5); hum(1); k.shake(7); k.kick(0, 9); k.ring(A.x + d * 26, 0, 110, 0.18, 0.4, BONE[5], 4); o.part = { x: A.x + d * 26, y: 40, a: PI / 2, k: 0 }; q.step = function (dt) { r.y += dt * 60; if (o.part) o.part.k = M.min(1, o.part.k + dt * 4); }; play(L, 'slam', 0.05, 1, 1); yield 0.12; play(L, 'slam', 0.3, 2, 3); k.hop(L, L.x + d * 26, 20, 0.34); play(A, 'crouchland', 0.5, 1, 4); yield 0.36; k.puff(L.x, d * 40, true); sfx('land', 0.8);
    go(L, mid(d, d * 10), 0.24, k.eOut); yield 0.4; q.step = function (dt) { if (o.part) o.part.k = M.max(0, o.part.k - dt * 1.3); }; play(A, 'rise', 0.4); yield 0.3; play(L, 'rise', 0.44); yield 0.46;
  });

  // ================================================================ G: his Guard beats your Strike
  // You run the whole way and strike with everything. His blade stands in the ground, his hands lie on it. What moves is the plain behind him.
  add('G', 'post', 'r', '', '0123', function* (c, A, L, d) {
    var x, i; yield* stance(A, L, d, 122); x = A.x; wide(); play(A, 'idle', 0.3); play(L, 'tell_S', 0.3, 0, 3); yield 0.4; play(L, 'sprint'); L.trail = 0.4; sfx('dash', 0.9); go(L, x + d * 46, 0.32, k.eIn); yield 0.2; k.cut(L, 'strike', 0.12); yield 0.12; look(1.4, x + d * 14);
    st.top = 'r'; H.clang(S, x + d * 16, -24, 1.1); sfx('clang', 0.6); play(L, 'lock', 0.2); o.wind = -d; dust(x - d * 10, -d, 6, 20); k.shake(4); yield 0.2; back(1); sfx('gust', 0.6, 0.9); for (i = 0; i < 5; i++) { k.puff(x - d * (24 + i * 24), -d * 90, true); H.stone(S, x - d * (20 + i * 22), -2, 3, -d); yield 0.05; }      // it has gone through him and out over the plain
    o.wind = 0.1; near(1.35, x + d * 16); for (i = 0; i < 2; i++) { go(L, L.x + d * 3, 0.07); yield 0.09; go(L, L.x - d * 3, 0.07); sfx('clash_s', 0.8 + i * 0.1, 0.4); yield 0.09; } sfx('silence', 1, 0.6); yield 0.3;
    play(A, 'du_plant'); yield 0.24; back(1); hit(c, d); sfx('seal', 0.5); sfx('stone', 0.6); hum(0.35); k.ring(x + d * 8, 0, 90, 0.2, 0.34, BONE[5], 4); k.shake(4); k.kick(0, 6); play(L, 'launch', 0.24, 0, 2); k.hop(L, L.x + d * 22, 26, 0.34); yield 0.34; H.ground(L, k); sfx('step', 0.8); play(L, 'crouchland', 0.4, 1, 3); go(L, mid(d, d * 10), 0.42, k.eIO); L.skid = 0.3; play(A, 'idle', 0.3); yield 0.45; play(L, 'rise', 0.3); yield 0.3;
  });

  // He sends your blade up into the sky. You both look after it. He catches it, turns it round, and gives it back, hilt first: against your chest.
  add('G', 'giveback', 'r', '', '0123', function* (c, A, L, d) {
    var x, r = { on: 0, x: 0, y: 0, a: 0, va: 0, vx: 0, vy: 0, held: 0, lag: [0, 0] }, h, t; yield* stance(A, L, d, 96); x = A.x; near(1.2); play(L, 'tell_S', 0.24, 0, 3); play(A, 'guard', 0.3, 0, 1); yield 0.24; k.cut(L, 'strike', 0.16); L.trail = 0.2; go(L, x + d * 44, 0.16, k.eIn); yield 0.07; k.cut(A, 'slash2', 0.09); yield 0.09;
    H.clang(S, x + d * 22, -30, 0.9, -PI / 2); h = hand(L, 10, 24); q.front.push(function (g, ox, fy) { if (r.on) sword(g, r.x - ox, fy + r.y, r.a, 24, true, r.lag); }); r.on = 1; r.x = h[0]; r.y = h[1]; r.vx = -d * 14; r.vy = -372; r.va = -d * 17; r.a = -PI / 2;
    q.step = function (dt) { if (r.held) return; r.vy += 420 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.a += r.va * dt; r.lag[0] = -r.vx * 0.1; r.lag[1] = -r.vy * 0.04; }; L.carry = ''; play(L, 'stand'); sfx('whoosh_f', 0.8); go(L, x + d * 58, 0.26); L.white = 0; wide(); yield 0.24; play(A, 'stand', 0.3); sfx('whoosh_f', 1.5, 0.3); yield* wait(0.5); sfx('whoosh_f', 1.7, 0.3); yield* wait(0.3); play(A, 'dh_reach', 0.24, 0, 1);
    while (r.y < -66) yield 0.016; r.held = 1; play(A, 'dh_reach', 0.4, 1, 2); r.x = x + d * 7; r.y = -66; r.a = -PI / 2; r.lag = [0, 9]; sfx('seal', 1.4, 0.8); k.hold(0.05); look(1.35, x + d * 26); yield 0.34;      // it is yours. He turns it round
    play(A, 'dh_give', 0.3, 0, 0); q.step = function (dt) { t = M.min(1, (t || 0) + dt / 0.26); r.x = x + d * (7 + 9 * t); r.y = -66 + 28 * t; r.a = -PI / 2 + (d > 0 ? -1 : 1) * PI / 2 * t; }; sfx('whoosh_s', 1.3, 0.4); yield 0.42; sfx('silence', 1, 0.5); yield 0.16;
    k.cut(A, 'dh_give', 0.07); q.step = null; h = L.x - x; go(A, L.x - d * 42, 0.07, k.eIn); r.x += h * 0 + (L.x - d * 42 - x) + d * 13; yield 0.06; r.x = L.x - d * 5; r.y = -26; hit(c, d); back(1.1); sfx('hunt_step', 1.2, 0.8); sfx('shove', 0.8); play(L, 'gutted', 0.2); k.hold(0.06); yield 0.09; r.on = 0; L.carry = undefined; play(L, 'dh_hug', 0.5); yield* skate2(L, d, mid(d, d * 12)); rest(A); play(L, 'dh_hug', 0.3, 1, 2); yield 0.4;
  });
  function* skate2(L, d, x) { L.skid = 0.4; go(L, x, 0.44, k.eOut); k.puff(L.x, d * 50, true); yield 0.18; k.puff(L.x, d * 40, false); yield 0.3; }

  // He draws a line across the ground behind him. You may drive him as far as that. Not further.
  add('G', 'theline', 'r', '', '0123', function* (c, A, L, d) {
    var x, i, X, r = { u: 0, w: 1 }; yield* stance(A, L, d, 88); x = A.x; X = x - d * 42; wide(x + d * 20); A.flip = d > 0; play(A, 'walk'); go(A, x - d * 20, 0.3, k.eLin); yield 0.3; k.cut(A, 'slash2', 0.12); yield 0.1; sfx('clash_s', 0.5, 0.9); sfx('stone', 0.8, 0.8); k.arc(A, 1, 40, 1);
    // from the edge of the ground down to the edge of the picture, wider as it comes nearer
    q.back.push(function (g, ox, fy) { var y, n = (o.hour === 2 ? 14 : 84) * r.u, e, w, v = 31 * (T * 6 % 3 | 0), a; for (y = -1; y < n; y++) { e = (K.big(y, 6, 11) - 0.5) * 6 + (K.fl(y, v) - 0.5) * 1.6; w = (2 + y * 0.075) * r.w; a = X - d * y * 0.3 - ox + e; dot(g, INK, a - w / 2 - 1, fy + y, w + 3, 1); dot(g, BONE[5], a - w / 2, fy + y, w * (K.st(y * 2, v) > 0.25 ? 0.8 : 0.4), 1); if (K.st(y * 3, v + 20) > 0.8) dot(g, BONE[4], a + d * (w + 2 + hash(y, 2) * 7), fy + y, 2, 1); } });
    for (i = 1; i < 6; i++) { r.u = i / 5; H.stone(S, X, -2, 3, i & 1 ? 1 : -1); k.spark(X - d * i * 4, i * 9, 4, -PI / 2, 2, 130, BONE[5], BONE[4]); yield 0.03; } k.shake(1.5); yield 0.1; A.flip = d < 0; play(A, 'walk'); go(A, x, 0.3, k.eLin); yield 0.3; play(A, 'guard', 0.2, 0, 1); yield 0.14;
    for (i = 0; i < 3; i++) { k.cut(L, ['strike', 'slash2', 'strike'][i], 0.15); L.trail = 0.12; go(L, A.x + d * 48, 0.15, k.eIn); yield 0.14; k.pose(A, 'parry', i & 1 ? 2 : 1); H.clang(S, A.x + d * 23, [-34, -22, -36][i], 0.3 + i * 0.15); sfx('parry', 1.1 - i * 0.12, 0.8); go(A, x - d * [11, 22, 31][i], 0.14, k.eOut); A.skid = 0.14; k.puff(A.x - d * 8, -d * 40, false); yield 0.17; }
    k.cut(L, 'thrust', 0.16); L.trail = 0.2; go(L, A.x + d * 50, 0.16, k.eIn); yield 0.15; play(A, 'lock', 0.2); look(1.3, A.x + d * 14); H.clang(S, A.x + d * 24, -28, 1); play(L, 'lock', 0.2); sfx('clang', 0.7); r.w = 1.7; H.stone(S, X + d * 4, -2, 8, -d); yield 0.2; for (i = 0; i < 3; i++) { k.puff(L.x + d * 9, d * 50, i === 0); go(L, L.x + d * 2, 0.08); sfx('step', 1.2, 0.4); k.spark(X + d * 3, -1, 3, -PI / 2, 1.4, 90, BONE[5], BONE[4]); yield 0.1; go(L, L.x - d * 2, 0.05); yield 0.05; } sfx('silence', 1, 0.6); yield 0.26;      // his heel is on it
    play(A, 'press', 0.2, 0, 1); go(A, A.x + d * 12, 0.06, k.eIn); yield 0.06; back(1); hit(c, d); sfx('hunt_step', 0.7); sfx('stone', 0.7); k.ring(A.x + d * 24, -26, 46, 1, 0.2, BONE[5], 4); k.shake(4); L.x += d * 6; play(L, 'launch', 0.3, 0, 2); k.hop(L, L.x + d * 40, 12, 0.24); L.trail = 0.3; yield 0.24; yield* skate(L, d, mid(d, d * 16), 0.42); q.step = function (dt) { r.w = M.max(0.3, r.w - dt * 4); r.u = M.max(0, r.u - dt * 2.2); }; play(A, 'walk'); go(A, A.x + d * 14, 0.3, k.eLin); play(L, 'land', 0.3); yield 0.34; rest(A); yield 0.12;
  });

  // He is not there, and you have struck the great sword. It answers you.
  add('G', 'greatsword', 'r', 'h', '0123', function* (c, A, L, d) {
    var X = H.cl(o.swordX, 118, 242), r = { v: 0, t: 0 }, i, x; wide((X + L.x) / 2); play(A, 'walk'); A.flip = X < A.x; go(A, X + d * 6, M.max(0.2, M.abs(X - A.x) / 90), k.eLin); yield A.md; A.flip = d < 0; play(A, 'idle', 0.3); x = X + d * 92; if (d * (L.x - x) < -8) { play(L, 'walk'); go(L, x, 0.3, k.eIO); yield 0.3; } play(L, 'tell_S', 0.24, 0, 3); yield 0.36;
    play(L, 'sprint'); L.trail = 0.3; go(L, X + d * 38, 0.26, k.eIn); sfx('dash'); yield 0.13; k.cut(L, 'strike', 0.13); yield 0.05; play(A, 'sway', 0.2, 0, 1); A.trail = 0.16; go(A, X - d * 46, 0.12, k.eOut); sfx('whoosh_s', 1.1, 0.5); yield 0.08;
    st.top = 'p'; hum(1); look(1.18, X - d * 3); k.hold(0.11); k.shake(6); k.spark(X + d * 6, -30, 22, H.rad(d, -0.4), 2.2, 300, BONE[5], BONE[4]); q.step = function (dt) { if (r.v) { r.t += dt; o.ring = M.max(o.ring, 1 - r.t * 0.6); } }; r.v = 1; L.hurt = 0.1; play(L, 'lock', 0.2);
    q.back.push(function (g, ox, fy) { var e = 5 * (1 - r.t / 0.9), y, m; if (!r.v || e < 0.5) return; m = world(g); for (y = 0; y < fy; y += 5) lay(g, m, 0, y, 180, M.min(5, fy - y), M.round(M.sin(y * 0.11 - r.t * 40) * e)); R.Lens7.place(true); });      // the whole view hums with it
    for (i = 0; i < 9; i++) { L.x += (i & 1 ? 1 : -1) * 2; yield 0.034; if (i === 3) back(1); }      // up the steel, through your arms
    hit(c, d); sfx('thunder', 1.2, 0.6); sfx('shove', 0.6); play(L, 'launch', 0.3, 0, 2); yield* fall(L, d, L.x + d * 34, 30, 0.4); play(L, 'slam', 0.3, 2, 4); go(L, X + d * 84, 0.24, k.eOut); hum(0.4); yield 0.34; play(A, 'walk'); if (M.abs(X - S.mid) < 40) mid(0, d * 12); go(A, mid(-d), 0.5, k.eIO); yield 0.24; play(L, 'rise', 0.4); yield 0.42; rest(A);
  });

  // ================================================================ F: his Feint beats your Guard
  // He walks the whole way to you, his point in the dust. He lays a hand on your guard and lowers it, as one closes a book.
  add('F', 'lowered', 'r', '', '0123', function* (c, A, L, d) {
    var x, i; yield* stance(A, L, d, 104); wide(); play(L, 'guard', 0.2, 0, 2); play(A, 'walk'); x = L.x; go(A, x - d * 42, 1.2, k.eLin); near(1.3, x - d * 14); cam.fast = 2; for (i = 0; i < 4; i++) { sfx('step', 0.7 + (i & 1) * 0.06, 0.7); k.spark(A.x - d * 14, -1, 2, H.rad(-d, -0.5), 0.6, 60, BONE[5], BONE[4]); if (i > 1) L.hurt = 0.03; yield 0.3; }
    play(L, 'guard', 0.2, 2, 2); look(1.5, x - d * 18); sfx('silence', 1, 0.6); st.top = 'r'; play(A, 'pushaside', 0.62, 0, 2); play(L, 'pushed', 0.62, 0, 2); yield 0.24; sfx('seal', 1.6, 0.5); yield 0.44; play(A, 'tell_F', 0.14, 1, 2); go(A, x - d * 48, 0.14); yield 0.16;
    k.cut(A, 'slash2', 0.05); yield 0.05; back(1.1); k.arc(A, 1, 44, 1); hit(c, d); k.line(A.x + d * 14, -6, x + d * 10, -46, 5, 0.14, BONE[5], BONE[5]); sfx('cut_big', 1); play(L, 'twisted', 0.3); L.trail = 0.3; k.hop(L, x + d * 26, 16, 0.32); yield 0.32; H.ground(L, k); play(L, 'crouchland', 0.3, 1, 2); go(L, mid(d, d * 14), 0.34, k.eOut); L.skid = 0.3; for (i = 0; i < 4; i++) { k.puff(L.x, d * 30, i === 0); yield 0.08; } play(A, 'land', 0.3); yield 0.12; rest(A); play(L, 'rise', 0.3); yield 0.3;
  });

  // He throws his blade into the sky and comes to you with empty hands. You guard yourself against the man. The blade falls into his hand, and does not stop falling.
  add('F', 'skyfall', 'r', 'h', '0123', function* (c, A, L, d) {
    var x, r = { on: 0, x: 0, y: 0, vy: 0, a: 0, va: 0, lag: [0, 9] }, i; yield* stance(A, L, d, 104); wide(); play(L, 'guard', 0.2, 0, 1); play(A, 'uppercut', 0.3, 0, 1); yield 0.34; A.carry = ''; play(A, 'du_high', 0.16, 1, 1); x = A.x;
    q.front.push(function (g, ox, fy) { if (r.on) sword(g, r.x - ox, fy + r.y, r.a, 44, false, r.lag); }); q.step = function (dt) { if (r.on === 1) { r.y += r.vy * dt; r.x += r.vx * dt; if (r.y < -330) r.on = 0; } }; r.on = 1; r.x = x + d * 10; r.y = -56; r.a = -PI / 2; r.vy = -560; r.vx = d * 100; r.a += d * 0.17; r.lag = [-d * 5, 22]; sfx('whoosh_s', 0.7); sfx('draw', 1.2); k.kick(0, -4); yield 0.4;
    o.part = { x: L.x - d * 40, y: -200, a: PI / 2, k: 0, len: 150 }; q.step = function (dt) { var z = o.part; if (!z) return; r.p = (r.p || 0) + dt; z.k = r.p < 0.24 ? r.p * 3 : M.max(0, 0.72 - (r.p - 0.24) * 0.62); }; r.on = 0; sfx('gust', 0.7, 0.6); play(L, 'guard', 0.3, 1, 2); yield 0.24;
    play(A, 'du_open'); yield 0.3; play(A, 'walk'); go(A, L.x - d * 47, 1, k.eLin); near(1.2, L.x - d * 26); for (i = 0; i < 3; i++) { sfx('step', 0.75, 0.6); yield 0.33; }
    play(L, 'guard', 0.2, 2, 3); sfx('silence', 1, 0.8); play(A, 'du_high', 0.3, 0, 2); yield* wait(0.5); r.on = 2; r.x = A.x + d * 7; r.a = PI / 2; r.y = -250; r.lag = [0, -20]; q.step = function (dt) { r.y += 1500 * dt; }; sfx('whoosh_s', 1.6, 0.8); wide(); while (r.y < -72) yield 0.016; r.on = 0; q.step = null; sfx('seal', 0.9); A.carry = undefined; play(A, 'strike', 0.04, 1, 1); k.hold(0.05); k.cut(A, 'strike', 0.045); yield 0.045;
    k.line(A.x + d * 8, -190, A.x + d * 34, -2, 7, 0.16, BONE[5], BONE[5]); hit(c, d); sfx('cut_big', 0.55); sfx('guard_break', 0.6); k.shake(6); k.kick(0, 9); k.hit.slabs(L.x, d, 1.1); cut(A.x + d * 28, L.x + d * 30); play(L, 'slam', 0.05, 1, 1); yield 0.1; play(A, 'land', 0.4); play(L, 'slam', 0.24, 2, 2); k.hop(L, L.x + d * 24, 15, 0.26); yield 0.27; k.puff(L.x, d * 40, true); sfx('land', 0.8); play(L, 'tumble', 0.4, 2, 4); go(L, mid(d, d * 18), 0.36, k.eOut); yield 0.44; rest(A); play(L, 'rise', 0.4); yield 0.42;
  });

  // Mist rises, and on it stands his shadow, twice as tall and more as he is. It strikes. You guard against it. Only then does he.
  add('F', 'shadow', 'r', 'h', '13', function* (c, A, L, d) {
    var r = { m: 0, to: 1, s: 1.1 }, x, Z; yield* stance(A, L, d, 122); x = A.x; wide(S.mid); play(L, 'guard', 0.2, 0, 1); play(A, 'du_high'); sfx('draw', 0.5, 0.7); o.neg = false;
    Z = Object.assign({}, A, { rig7: null, hidden: false, y: 0, x: 0, px: 0, trail: 0 }); play(Z, 'du_high');
    q.back.push(function (g, ox, fy) { if (r.m > 0.01) { mist(g, fy, r.m * 224); if (r.m > 0.25) giant(g, Z, x - ox + d * 25, fy, r.s, d); } });
    q.step = function (dt) { r.m += (r.to - r.m) * M.min(1, dt * (r.to ? 5 : 4)); r.s += ((r.to ? 2.45 : 1) - r.s) * M.min(1, dt * 5); Z.t += dt * 1000 * (Z.pre > 0 && Z.t < Z.pre ? Z.rate : 1); }; sfx('gust', 0.5, 0.6); yield 0.75; sfx('hunt_breath', 0.6, 0.7); yield 0.3;
    play(Z, 'strike', 0.2); sfx('whoosh_s', 0.35, 1); yield 0.12; play(L, 'deflect', 0.4, 0, 1); k.shake(3); L.hurt = 0.04; dust(L.x, d, 4, 9); yield 0.3; play(L, 'guard', 0.2, 2, 3); sfx('silence', 1, 0.8); yield 0.36;      // it goes over you, and weighs nothing. He still has his blade up
    k.cut(A, 'du_low', 0.1); A.trail = 0.3; go(A, L.x - d * 58, 0.1, k.eIn); sfx('dash', 0.7); yield 0.1; k.line(x + d * 20, -12, L.x + d * 40, -20, 4, 0.2, BONE[5], BONE[5]); hit(c, d); sfx('cut_big', 1.2); k.hold(0.08); play(L, 'gutted', 0.3); dust(A.x, -d, 5, 22); yield* k.slowmo(0.2, 0.2);
    r.to = 0; wide(); play(L, 'launch', 0.3, 0, 2); yield* fall(L, d, L.x + d * 18, 14, 0.3); play(L, 'slam', 0.3, 2, 4); go(L, mid(d, d * 16), 0.3, k.eOut); play(A, 'land', 0.4); yield 0.36; play(A, 'walk'); A.flip = d < 0; go(A, mid(-d), 0.4, k.eIO); play(L, 'getup7', 0.5, 2, 5); yield 0.5; rest(A);
  });

  // He walks behind the great sword and does not come out. Behind you the blades of the field begin to ring, one after the other. He waits until you have turned back to him.
  add('F', 'ringing', 'r', 'h', '03', function* (c, A, L, d) {
    var X = H.cl(o.swordX, 118, 242), b = [], i, x, n = 5; wide((X + L.x) / 2 + d * 8); x = X + d * 74; play(L, 'guard', 0.2, 0, 1); if (d * (L.x - x) < -6 || d * (L.x - x) > 12) { play(L, 'walk'); go(L, x, 0.4, k.eIO); } st.top = 'p'; play(A, 'walk'); A.flip = X < A.x; go(A, X, M.max(0.3, M.abs(X - A.x) / 70), k.eLin); yield A.md; A.hidden = true; play(L, 'guard', 0.2, 1, 2); cam.hold = (X + L.x) / 2 + d * 8; sfx('hunt_silence', 1, 0.6); yield 0.5;
    for (i = 0; i < n; i++) b.push({ x: x + d * (56 - i * 11 + hash(i, 9) * 3), l: 26 + hash(i, 4) * 18, a: (hash(i, 5) - 0.5) * 0.3, t: -1 });
    function field(g, ox, fy) { var i, z, a, l, j; for (i = 0; i < n; i++) { z = b[i]; if (z.t < 0) continue; a = -PI / 2 + z.a + (z.t < 0.6 ? M.sin(z.t * 70) * 0.1 * (0.6 - z.t) : 0); l = z.l; bar(g, INK, z.x - ox, fy + 2, z.x - ox + M.cos(a) * l, fy + M.sin(a) * l, 4); bar(g, z.t < 0.3 || !o.hour ? BONE[5] : BONE[3], z.x - ox, fy + 1, z.x - ox + M.cos(a) * l, fy + M.sin(a) * l, z.t < 0.12 ? 3 : 1); bar(g, INK, z.x - ox - 4, fy - l * 0.8, z.x - ox + 4, fy - l * 0.8, 2); } }
    q.back.push(field); q.step = function (dt) { for (var i = 0; i < n; i++) if (b[i].t >= 0) b[i].t += dt; };
    for (i = 0; i < n; i++) { b[i].t = 0; sfx('glass_clink', 0.5 + i * 0.09, 0.9); sfx('bell', 1.2 + i * 0.14, 0.4); k.spark(b[i].x, -b[i].l, 4, -PI / 2, 2, 100, BONE[5], BONE[4]); if (i === 1) { L.flip = d < 0; play(L, 'guard', 0.14, 0, 2); go(L, x + d * -4, 0.2); } yield [0.34, 0.26, 0.2, 0.15, 0.12][i]; }
    play(L, 'deflect', 0.2, 0, 1); sfx('silence', 1, 1); yield 0.3; A.hidden = false; A.x = A.px = X; A.flip = d < 0; play(A, 'walk'); go(A, L.x - d * 50, 0.45, k.eLin); near(1.3, L.x - d * 20); yield 0.46; play(A, 'du_high'); sfx('step', 0.6, 0.9); yield 0.3; L.flip = d > 0; play(L, 'stagger', 0.2, 0, 1); yield 0.2;
    k.cut(A, 'strike', 0.05); yield 0.05; back(1.05); k.arc(A, 0, 46, 1); hit(c, d); sfx('cut_big', 0.8); hum(0.5); for (i = 0; i < n; i++) b[i].t = 0; play(L, 'launch', 0.3, 0, 2); yield* fall(L, d, x + d * 18, 18, 0.3); play(L, 'slam', 0.3, 2, 4); yield 0.36; play(A, 'land', 0.3); play(L, 'rise', 0.4); yield 0.3; rest(A); yield 0.12;
  });

  // He greets you and steps backwards off the edge of the world. Something runs under the clouds beneath your feet, and you guard the wrong side of the sword.
  add('F', 'offtheedge', 'r', 'h', '2', function* (c, A, L, d) {
    var r = { x: 0 }, x, X, i; yield* stance(A, L, d, 104); x = L.x; X = A.x; wide(S.mid); play(L, 'guard', 0.2, 0, 1); play(A, 'du_salute'); yield 0.6; play(A, 'float', 0); A.sink = true; st.top = 'r'; k.hop(A, X - d * 6, 16, 0.62, 190); sfx('whoosh_s', 0.5, 0.7); yield 0.5; o.part = { x: X, y: 70, a: 0.1, k: 0 }; q.step = function (dt) { if (o.part) o.part.k = M.min(1, o.part.k + dt * 3); }; sfx('gust', 0.6, 0.8); yield 0.12; A.hidden = true; k.halt(A); cam.hold = S.mid;
    play(L, 'guard', 0.3, 1, 2); yield 0.4; r.x = X; q.step = function (dt) { r.x += d * 190 * dt; if (o.part) { o.part.x = r.x; } }; sfx('hunt_breath', 0.5, 0.8); for (i = 0; i < 4; i++) { yield 0.17; if (i === 2) { L.flip = d < 0; play(L, 'guard', 0.14, 0, 2); } } q.step = null; play(L, 'deflect', 0.2, 0, 1); sfx('silence', 1, 1); yield 0.36;
    A.hidden = false; A.sink = true; A.y = 170; A.x = A.px = x - d * 44; A.airborne = true; A.flip = d < 0; play(A, 'uppercut', 0.1, 0, 1); A.trail = 0.4; k.lift(A, -46, 0.16, k.eOut); sfx('whoosh_s', 1.2); k.line(A.x, 170, A.x + d * 4, -20, 6, 0.16, BONE[5], BONE[5]); o.part = { x: A.x, y: 60, a: PI / 2, k: 1 }; yield 0.09; L.flip = d > 0; k.cut(A, 'slash2', 0.05); yield 0.05;
    k.arc(A, 1, 46, 1); hit(c, d); sfx('cut_big', 0.9); k.shake(4); play(L, 'launch', 0.3, 0, 2); k.hop(L, x + d * 4, 58, 0.56); L.trail = 0.4; go(A, X + d * 22, 0.5, k.eIO); k.lift(A, -70, 0.2, k.eOut); yield 0.2; play(A, 'flip', 0.3, 1, 4); k.lift(A, 0, 0.32, k.eIn); play(L, 'undone', 0.3, 0, 2); yield 0.34; H.ground(A, k); A.sink = false; play(A, 'crouchland', 0.3, 1, 3); yield 0.02; yield* fall(L, d, x + d * 6, 4, 0.06); play(L, 'slam', 0.3, 2, 4); q.step = function (dt) { if (o.part) o.part.k = M.max(0, o.part.k - dt * 1.6); }; yield 0.4; play(A, 'rise', 0.3); go(L, mid(d), 0.4, k.eIO); play(L, 'rise', 0.4); yield 0.4;
  });

  // ================================================================ the same from both
  function both(f) { f(S.P, 1); f(S.V, -1); }
  function greet() { both(function (a) { play(a, 'du_salute', 0.8); }); }

  // From both ends of the plain they come, and there is one sound. Everything between them and the horizon leans away from it.
  add('SS', 'onesound', 'x', 'h', '0123', function* (c, A, L, d0) {
    var P = S.P, V = S.V, d = V.x > P.x ? 1 : -1, m = S.mid, r = { s: 0, to: 0 }, i; yield* stance(P, V, d, 136, 0.4); wide(m); both(function (a) { play(a, 'du_low'); }); sfx('silence', 1, 1); yield* wait(0.6); both(function (a, s) { play(a, 'sprint'); a.trail = 0.4; go(a, m - s * d * 25, 0.3, k.eIn); }); sfx('dash', 0.8); yield 0.19; k.cut(P, 'strike', 0.1); k.cut(V, 'strike', 0.1); yield 0.105;
    q.back.push(function (g, ox, fy) { var u = M.round(r.s), X = m - ox, F = o.hour === 2 ? [INK, BONE[5]] : [BONE[5], INK], w, y, z, e; if (u < 1) return; w = world(g); lay(g, w, 0, 0, X, 560, -u); lay(g, w, X, 0, 180 - X, 560, u); z = 31 * (T * 6 % 3 | 0); for (y = 0; y < fy + 130; y++) { e = u * M.min(1, 0.4 + M.abs(y - fy + 30) / 190); w = X - e * (0.55 + 0.9 * K.big(y, 3, 21)) - (K.fl(y, z) - 0.5) * 2; e = X + e * (0.55 + 0.9 * K.big(y, 40, 21)) + (K.fl(y, z + 50) - 0.5) * 2; dot(g, F[1], w - 1, y, e - w + 2, 1); dot(g, F[0], w, y, e - w, 1); if (K.st(y * 2, z) > 0.82) dot(g, F[0], w - 3 - 7 * hash(y, 5), y, 2 + 5 * hash(y, 6), 1); if (K.st(y * 2, z + 60) > 0.82) dot(g, F[0], e + 2 + 4 * hash(y, 7), y, 2 + 5 * hash(y, 8), 1); } R.Lens7.place(true); }); q.step = function (dt) { r.s += (r.to - r.s) * M.min(1, dt * (r.to ? 16 : 5)); };      // the picture has a seam, there where they met
    c.fire(); k.hold(0.14); look(1.5, m); H.clang(S, m, -31, 1.3); sfx('clang', 0.45); sfx('screen_cut', 0.6); both(function (a) { play(a, 'lock', 0.2); }); yield 0.16; back(1); r.to = 9; hum(0.7); sfx('thunder', 0.7, 0.8); sfx('gust', 0.5); k.shake(5); cut(m - 60, m - 12); cut(m + 12, m + 60);
    for (i = 0; i < 6; i++) { k.puff(m - 22 - i * 15, -100, true); k.puff(m + 22 + i * 15, 100, true); H.stone(S, m - 16 - i * 15, -2, 3, -1); H.stone(S, m + 16 + i * 15, -2, 3, 1); yield 0.05; } near(1.4, m); for (i = 0; i < 4; i++) { both(function (a, s) { go(a, m - s * d * (i & 1 ? 25 : 23), 0.09); }); k.spark(m, -31, 5, -PI / 2, 3, 150, BONE[5], BONE[4]); sfx('clash_s', 0.7 + i * 0.07, 0.4); yield 0.12; }
    r.to = 0; wide(); both(function (a, s) { play(a, 'skid'); a.skid = 0.4; go(a, m - s * d * 58, 0.44, k.eOut); }); sfx('clash', 0.8); yield 0.5; greet(); yield 0.56;
  });

  // They pass each other. Nobody is hit. Between them somebody else's blade, planted here long ago, falls into three.
  add('SS', 'between', 'x', '', '0123', function* (c, A, L, d0) {
    var P = S.P, V = S.V, d = V.x > P.x ? 1 : -1, m = S.mid, r = { t: -1, k: 0 }, h = 46, B = M.abs(m - o.swordX) < 40 ? o.swordX - 40 : m; yield* stance(P, V, d, 116); wide(m);
    q.back.push(function (g, ox, fy) { var i, a, b, t, x, y, x1, y1, f; for (i = 0; i < 3; i++) { a = h * [0, 0.36, 0.68][i] * r.k; b = h * [0.36, 0.68, 1][i] * r.k; t = r.t < 0 || !i ? 0 : M.max(0, r.t - (i === 2 ? 0 : 0.16)); f = M.min(1.5, t * 4) * (i === 2 ? 1 : -1); x = B - ox + (i === 2 ? 1 : -1) * M.min(22, t * 50); y = fy - M.max(2, a - 210 * t * t); x1 = x + M.sin(f) * (b - a); y1 = y - M.max(0, M.cos(f)) * (b - a); bar(g, INK, x, y, x1, y1, 5); bar(g, BONE[4], x, y, x1, y1, 2); if (i === 2) { bar(g, INK, x1 - 6, y1 + 3, x1 + 6, y1 + 3, 3); } if (i === 2 && t > 0 && !r.a && a - 210 * t * t < 2) { r.a = 1; sfx('clank', 1.3); k.puff(B + 14, 20, false); } } });
    q.step = function (dt) { r.k = M.min(1, r.k + dt * 7); if (r.t >= 0) r.t += dt; }; sfx('seal', 0.8, 0.5); both(function (a) { play(a, 'tell_S', 0.4, 0, 3); }); yield* wait(0.62); both(function (a, s) { a.trail = 0.16; play(a, 'iaidraw', 0.1, 1, 2); go(a, m + s * d * 46, 0.1, k.eLin); }); sfx('dash', 1.2); yield 0.05; k.line(m - 60, -20, m + 60, -34, 4, 0.16, BONE[5], BONE[5]); k.line(m - 60, -36, m + 60, -17, 4, 0.16, BONE[5], BONE[5]); c.fire(); k.hold(0.06); sfx('clash', 1.2); sfx('screen_cut', 1.4, 0.6); yield 0.06;
    both(function (a) { play(a, 'iaidraw', 0.2, 3, 4); }); sfx('silence', 1, 0.8); near(1.08, m); yield* wait(0.4); r.t = 0; sfx('glass_clink', 0.6); yield* wait(0.62); sfx('clank', 0.9, 0.6);
    both(function (a) { play(a, 'du_turn'); }); yield 0.24; both(function (a, s) { a.flip = !a.flip; play(a, 'walk'); }); wide(m); go(P, m - d * 52, 0.95, k.eLin); go(V, m + d * 52, 0.95, k.eLin); yield 0.95; both(function (a, s) { a.flip = s * d < 0; rest(a); }); r.k = 1; q.step = function (dt) { r.k = M.max(0, r.k - dt * 5); r.t += dt; }; yield 0.2;      // each back to his own side, past the other
  });

  // Nobody begins. It takes so long that a bird sits down on the point of his blade. When it has had enough, both of them lower the steel.
  function bird(g, x, y, f, w, rim) { function b(c, i, j) { function e(X, Y, W, H) { dot(g, c, x + i + (f < 0 ? -X - W : X), y + j + Y, W, H); } e(-3, -4, 6, 3); e(2, -6, 3, 3); e(5, -5, 1, 1); e(-6, -3, 4, 1.5); if (w === 0) { e(-1, -1, 1, 1); e(1, -1, 1, 1); } else if (w > 0) { e(-2, -7, 3, 3); e(-4, -10, 3, 4); e(-6, -11, 2, 2); } else { e(-2, -1, 3, 3); e(-4, 1, 3, 3); } } b(rim, 1, 0); b(rim, -1, 0); b(rim, 0, 1); b(rim, 0, -1); b(INK, 0, 0); }
  add('GG', 'nobody', 'x', '', '0123', function* (c, A, L, d0) {
    var P = S.P, V = S.V, d = V.x > P.x ? 1 : -1, m = S.mid, r = { u: 0, x: 0, y: -400, f: d, w: 1, h: 0 }, q0; yield* stance(P, V, d, 124, 0.36); wide(m); both(function (a) { play(a, 'guard', 0.3, 0, 2); }); sfx('guard_up', 0.8, 0.5); yield 0.4; sfx('hunt_silence', 1, 0.8);
    function tip() { var h = V.rig7.hist, f = V.flip ? -1 : 1; return [V.x + f * (h[0] + M.cos(h[2] * PI / 180) * h[3]), V.y - h[1] - M.sin(h[2] * PI / 180) * h[3]]; }
    q.front.push(function (g, ox, fy) { bird(g, r.x - ox, fy + r.y, r.f, r.w, BONE[o.hour === 2 ? 5 : 4]); });
    q.step = function (dt) { var p = tip(), z; r.u += dt; if (r.off) { r.off += dt; z = r.off; r.x = q0[0] - d * z * (40 + 90 * z); r.y = q0[1] - z * (120 + 60 * z) + M.sin(z * 26) * 2; r.f = -d; r.w = M.sin(z * 46) > 0 ? 1 : -1; return; } z = 1 - M.min(1, r.u / 1.15); if (z > 0) { z = z * z * (1.6 - 0.6 * z); r.x = p[0] - d * M.sin(z * 4.2) * 78; r.y = p[1] - 190 * z + M.sin(r.u * 24) * 2; r.f = M.cos(z * 4.2) > 0 ? d : -d; r.w = z < 0.05 || M.sin(r.u * 40) > 0 ? 1 : -1; } else { r.x = p[0]; r.y = p[1] - (r.h > 0 ? r.h * 14 : 0); r.h -= dt; r.w = r.h > 0 ? 1 : 0; } };
    yield 0.8; near(1.18, m); yield 0.42; sfx('tick', 1.8, 0.5); yield 0.42; r.f = -d; yield 0.36; r.h = 0.14; sfx('tick', 2, 0.4); yield 0.3; r.f = d; L.hurt = 0.03; yield 0.5;
    q0 = [r.x, r.y]; r.off = 0.01; sfx('whoosh_f', 1.9, 0.4); c.fire(); yield 0.16; wide(m); both(function (a) { play(a, 'du_salute'); }); sfx('bow', 0.7, 0.7); yield 0.8;
  });

  // Both put the point on the same spot of the ground and lean on it. Neither gives way. The ground does.
  add('GG', 'oneground', 'x', 'h', '0123', function* (c, A, L, d0) {
    var P = S.P, V = S.V, d = V.x > P.x ? 1 : -1, m = S.mid, r = { u: 0 }, i, i1; both(function (a, s) { play(a, 'walk'); go(a, m - s * d * 27, 0.6, k.eLin); }); near(1.3, m); yield 0.6; both(function (a) { play(a, 'du_plant'); }); yield 0.24; H.clang(S, m, -8, 0.8, -PI / 2); c.fire(); sfx('seal', 0.5); k.shake(3);
    q.front.push(function (g, ox, fy) { var j, s, w, a; for (s = -1; s < 2; s += 2) for (j = 0; j < 84 * r.u; j++) { w = (1 - j / (84 * r.u + 1)) * (4 + 7 * K.big(j, 7 + s, 9)) * r.u + 1; a = (K.big(j + 200, 9 + s, 17) - 0.5) * 11 * M.min(1, j / 16); gash(g, m - ox + s * j, fy + 4 + a, w, INK, BONE[5], j); if (j % 23 === 12) for (a += 5, i1 = 0; i1 < 13 * r.u; i1++) dot(g, INK, m - ox + s * (j + i1 * 0.8), fy + a + i1 * 0.7, 2, 1.5 - i1 * 0.08); } });
    for (i = 0; i < 4; i++) { sfx('crack', 0.9 - i * 0.12, 0.7); r.u = [0.2, 0.42, 0.66, 1][i]; k.shake(1 + i); H.stone(S, m + (i & 1 ? 30 : -30) * r.u, -2, 5, i & 1 ? 1 : -1); both(function (a, s) { go(a, a.x + s * d * 1.4, 0.1); }); if (i === 3) { wide(m); hum(0.6); k.hit.slabs(m, 1, 1); } yield 0.24 - i * 0.02; } cut(m - 84, m + 84); sfx('stone', 0.5); both(function (a) { a.y = 4; a.sink = true; k.puff(a.x, 0, true); }); k.kick(0, 6); yield 0.4;      // both stand a hand deeper than before
    both(function (a) { a.sink = false; a.y = 0; play(a, 'stand'); }); yield 0.2; q.step = function (dt) { r.u = M.max(0, r.u - dt * 1.5); }; both(function (a, s) { a.flip = s * d > 0 ? true : false; a.flip = s * d < 0; play(a, 'skid'); k.hop(a, m - s * d * 52, 8, 0.3); }); yield 0.32; both(function (a) { H.ground(a, k); play(a, 'land', 0.2); }); yield 0.22; greet(); yield 0.4;
  });

  // The same lie at the same time, three times over. Then each point stands a finger from the other's face, and neither goes on.
  add('FF', 'afinger', 'x', '', '0123', function* (c, A, L, d0) {
    var P = S.P, V = S.V, d = V.x > P.x ? 1 : -1, m = S.mid, i; yield* stance(P, V, d, 100); near(1.15, m); for (i = 0; i < 3; i++) { play(P, ['tell_S', 'tell_G', 'feint'][i], 0.14, 0, 1); play(V, ['tell_S', 'tell_G', 'feint'][i], 0.14, 0, 1); both(function (a, s) { a.trail = 0.08; go(a, m - s * d * [40, 54, 44][i], 0.13, k.eIO); }); sfx('whoosh_f', 1 + i * 0.12, 0.6); yield 0.2 - i * 0.02; }
    sfx('silence', 1, 1); both(function (a, s) { k.cut(a, 'dh_point', 0.06); a.trail = 0.1; go(a, m - s * d * 24, 0.06, k.eIn); }); yield 0.06; c.fire(); look(1.5, m); k.hold(0.08); sfx('string', 1.4, 0.7); yield 0.34; both(function (a) { a.hurt = 0.03; }); yield 0.46; wide(); sfx('gust', 1.2, 0.4); both(function (a) { play(a, 'du_salute'); }); both(function (a, s) { go(a, m - s * d * 52, 0.5, k.eIO); }); yield 0.7;
  });

  // Both throw the blade up at the same moment. Each catches the other's, looks at it, and throws it back.
  add('FF', 'exchange', 'x', 'h', '0123', function* (c, A, L, d0) {
    var P = S.P, V = S.V, d = V.x > P.x ? 1 : -1, m = S.mid, b, X = [m - d * 34, m + d * 34]; yield* stance(P, V, d, 104); wide(m); both(function (a, s) { play(a, 'walk'); go(a, m - s * d * 34, 0.3, k.eIO); }); yield 0.32; both(function (a) { play(a, 'uppercut', 0.2, 0, 1); }); yield 0.24;
    b = [{ mine: true, l: 24 }, { mine: false, l: 44 }]; b.on = 1; q.front.push(function (g, ox, fy) { if (b.on) b.forEach(function (z) { sword(g, z.x - ox, fy + z.y, z.a, z.l, z.mine, z.lag); }); });
    function toss(i, from, to, sec, up) { var z = b[i]; z.t = 0; z.sec = sec; z.x0 = X[from] + (from ? -d : d) * 6; z.x1 = X[to] + (to ? -d : d) * 6; z.y0 = from ? -66 : -46; z.y1 = to ? -66 : -46; z.up = up; z.a = -PI / 2; z.w = (to ? 1 : -1) * d * PI * 2 * 2; z.x = z.x0; z.y = z.y0; z.lag = [0, 9]; }
    q.step = function (dt) { b.forEach(function (z) { if (z.t === undefined) return; z.t = M.min(z.sec, z.t + dt); var u = z.t / z.sec; z.x = z.x0 + (z.x1 - z.x0) * u; z.y = z.y0 + (z.y1 - z.y0) * u - z.up * 4 * u * (1 - u); z.a = -PI / 2 + z.w * u; z.lag = u < 1 ? [(z.x0 - z.x1) * 0.14, 10 * (1 - 2 * u)] : [0, 9]; }); };
    toss(0, 0, 1, 0.95, 92); toss(1, 1, 0, 0.95, 118); both(function (a) { a.carry = ''; play(a, 'du_high', 0.2, 1, 2); }); sfx('whoosh_f', 0.8); sfx('whoosh_s', 1.1, 0.6); yield 0.48; sfx('clash_f', 1.5, 0.6); k.spark(m, -150, 8, -PI / 2, 5, 120, BONE[5], BONE[4]); yield 0.48; b.on = 0; P.carry = 'rS'; V.carry = 'pS'; both(function (a) { play(a, 'du_salute', 0.3, 1, 1); }); c.fire(); k.hold(0.05); sfx('seal', 1.1); sfx('seal', 0.8); sfx('silence', 1, 0.6); near(1.25, m); yield 0.75;      // his is long for you. Yours is short for him
    wide(m); b.on = 1; both(function (a) { a.carry = ''; play(a, 'du_high', 0.2, 1, 2); }); toss(0, 1, 0, 0.7, 40); toss(1, 0, 1, 0.7, 74); sfx('whoosh_f', 1.1); yield 0.7; sfx('seal', 1.2); k.hold(0.03); b.on = 0; both(function (a, s) { a.carry = undefined; play(a, 'du_salute', 0.6); go(a, m - s * d * 52, 0.5, k.eIO); }); yield 0.6;
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
