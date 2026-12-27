// SHOW ME MY RIVAL 2.0 - the Leak: the blows you win, the blows that are the same, and the last ones. See _fort.js (R.Fort.add).
// Everything in here is done with one thing: water you stand on, and what stands under it.
//   R.LeakW   the water of this file and of leak_deeds.js: walls of it, drops, waves on the line, hands that come up, and TWINS: a reflection that moves by itself.
//     A twin replaces what the place mirrors: the body is taken out of the picture before the place copies it (hidden) and drawn again over the finished mirror, the right way up and, below, the twin.
(function (R) {
  'use strict';
  if (!R.Fort || !R.Grit || !R.Grit.kit) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, K = R.Grit.kit, P7 = R.Pal.R7, INK = P7.night[0], B5 = P7.bone[5], B4 = P7.bone[4], B3 = P7.bone[3], ST = R.Grit.stain, G7 = R.Rig7, PY = G7.POSE.player, PV = G7.POSE.rival;
  var W = R.LeakW = {}, s = H.sfx, near = H.near, jump = H.jump, loose = H.loose, land = H.land, rad = H.rad, cl = H.cl, rect = H.rect;
  function tw(o, k, v, t, e) { return R.Engine.tween(o, k, v, t, e); }
  function rnd(a, b) { return a + M.random() * (b - a); }

  // ================================================================ bodies only this room needs (letters as in poses7.js)
  function clip(n, dur, o, his, yours) { o.quiet = true; G7.clip(n, dur, o); PV[n] = his || PV.stand.slice(0, 1); PY[n] = yours || PY.stand.slice(0, 1); }
  // a reflection that takes its own feet, which are the feet of the one above: bent double, and it pulls
  clip('lk_take', [130, 110, 260, 300], { fast: 0.06 }, [
    { h: [-4, 14], n: [4, 20], b: -2.4, f: [4, 0], g: [-4, 0], a: [8, 8], l: 0, o: [6, 7], of: 1, r: -30 }, { h: [-8, 13], n: [3, 11], b: -4, f: [3, 0], g: [-4, 0], a: [5, 0.6], l: 0, o: [-3, 0.6], of: 1, r: -50 },
    { h: [-9, 11], n: [2, 8.6], b: -4.4, f: [3, 0], g: [-4, 0], a: [5, -1], l: 0, o: [-3, -1], of: 1, r: -56 }, { h: [-9, 10], n: [2, 8], b: -4.4, f: [3, 0], g: [-4, 0], a: [5, -1], l: 0, o: [-3, -1], of: 1, r: -56 }]);
  // the blade let go of, point down; then two empty hands
  clip('lk_drop', [160, 90, 260, 900], { contact: 1, fast: 0.1 }, null, [
    { h: [0, 11.2], n: [1.4, 20.2], f: [4, 0], g: [-4, 0], a: [11, 17], s: -88, o: [-4, 9], r: 0 }, { h: [0, 11.2], n: [2, 19.6], b: -0.4, f: [4, 0], g: [-4, 0], a: [12, 14], l: 0, in: 2, s: 205, o: [-4, 9], r: -16 },
    { h: [0, 11.2], n: [1, 20], f: [4, 0], g: [-4, 0], a: [12, 17], l: 0, in: 2, s: 205, o: [-10, 15], of: 1, r: -8 }, { h: [0, 11.4], n: [0.4, 20.6], f: [4, 0], g: [-4, 0], a: [11, 18.6], l: 0, in: 2, s: 205, o: [-11, 17.6], of: 1, r: 8 }]);

  // his blade goes down past his feet, both hands on it; then he folds over where it went in
  clip('lk_stab', [120, 700], { contact: 0, fast: 0.08 }, [{ h: [-1.4, 14], n: [4.4, 24], b: -1.4, f: [5, 0], g: [-6, 0], a: [13, 12], s: -90, l: 20, o: [12.6, 14], of: 1, r: -26 }, { h: [-1.6, 13.4], n: [4.6, 22.6], b: -1.6, f: [5, 0], g: [-6, 0], a: [13, 8.6], s: -90, l: 20, o: [12.6, 10.6], of: 1, r: -36 }]);
  // the head goes down: what is under my feet?
  clip('lk_down', [260, 900], { fast: 0.12 }, [{ h: [-0.4, 16.4], n: [1.4, 27.8], b: -0.4, f: [3, 0], g: [-3, 0], a: [8.6, 21], s: -88, l: 17, o: [-3, 12], r: -22 }, { h: [-0.4, 16.2], n: [3, 26.8], b: -1.2, f: [3, 0], g: [-3, 0], a: [8.8, 20], s: -88, l: 17, o: [-3, 12], r: -46 }], [{ h: [0, 11.2], n: [1, 20.2], f: [3, 0], g: [-3, 0], a: [7, 11], s: -60, o: [-3, 9], r: -16 }, { h: [0, 11.2], n: [2, 19.6], b: -0.6, f: [3, 0], g: [-3, 0], a: [7, 10.6], s: -60, o: [-3, 9], r: -36 }]);

  // ================================================================ the water
  var TEX = null;
  // the white from below, standing up as two wings (the called Strike)
  function tex() { return TEX || (TEX = K.sheets(128, 170, function (x, y, v) { var c = x >> 1, l = 18 + K.h(c, 3, 5) * 46, n = M.floor((y + K.h(c, 4, 5) * 90 + v * 13) / l), q = K.h(c, n, 6 + v % 2), f = K.fl(x + v * 19, y), b = 170 - y; q -= b < 26 ? 0.1 : 0; return f < 0.03 ? -1 : q > 0.93 ? 0 : q > 0.84 ? 2 : q > 0.72 ? 4 : f < 0.14 ? 4 : q > 0.36 ? 5 : 6; })); }
  W.of = function (S) { return S.lw || (S.lw = { walls: [], hands: [], one: null }); };
  W.open = function (S) { var w = W.of(S); w.walls.length = w.hands.length = 0; w.one = null; S.fx.back.push(function (g, ox, fy) { walls(w, g, ox, fy, 'b'); }); S.fx.front.push(function (g, ox, fy) { W.front(w, g, ox, fy); }); return w; };
  W.front = function (w, g, ox, fy) { walls(w, g, ox, fy, 'f'); hands(w, g, ox, fy); if (w.one) rect(g, B5, w.one.x - ox - 1, fy + w.one.y - 6, 2, 7); };
  // the eye goes down (dy rows of the screen), so that what hangs below is in the middle of the picture
  W.look = function (S, dy, t) { var n = R.Scenes.nfight.floors; if (!n) return; if (S.look0 === undefined) S.look0 = n[1]; tw(n, 1, S.look0 - dy, t || 0.3, 'io'); };
  W.shut = function (S) { if (S.look0 !== undefined) { W.look(S, 0, 0.2); S.look0 = undefined; } var w = W.of(S), o = S.o; w.walls.length = w.hands.length = 0; w.one = null; R.Leak.back(S, 'p'); R.Leak.back(S, 'r'); S.P.under = S.V.under = false; tw(o, 'noP', 0, 0); tw(o, 'noR', 0, 0); o.late = o.cutK = o.rough = 0; };
  // a wall of water from x0 to x1: tongues of it that lean and break over to one side (d, from x0 to x1 if not said), with holes between them. h its height, k how much of it stands (tween that:
  // up it shoots, down it goes to pieces where it stands), f(u) its outline, z 'b' behind the bodies, 'f' before them, thin 0..1 how torn it is. wing: the old whole sheet
  W.wall = function (S, x0, x1, h, z, f) { var q = { x0: x0, x1: x1, h: h, k: 0, top: 0, z: z || 'b', f: f || function (u) { return M.pow(M.sin(u * PI), 0.6); }, s: M.random() * 128 | 0, thin: 0 }; W.of(S).walls.push(q); return q; };
  W.wave = function (S, x, w, p) { R.Leak.ring(x, p * 0.42); };
  W.splash = function (S, x, n, up, d) { R.Leak.splash(x, M.ceil(n * 0.7), up / 170, d); };
  // a single drop out of the vault, heard before it falls
  W.drop = function (S, x, sec, y0) { var w = W.of(S), q = w.one = { x: x, y: y0 || -170 }; tw(q, 'y', 0, sec || 0.34, 'in'); return q; };
  function walls(w, g, ox, fy, z) {
    var i, q, x, u, h, T, v = R.Grit.beat() % 3, c, X, hue = ST.k > 0.6 ? ST.hue : 0, m = K.HUES[hue], n;
    for (i = 0; i < w.walls.length; i++) { q = w.walls[i]; if (q.z !== z || q.k <= 0.01) continue; q.top = M.max(q.top, q.k); if (q.hole) { pit(q, g, ox, fy, v, m); continue; } if (q.f !== wing || q.k < q.top - 0.02) { tongues(q, g, ox, fy, v, m); continue; } T = tex(); c = T[v].get(hue);
      for (x = M.ceil(M.max(ox, M.min(q.x0, q.x1))), X = M.min(ox + 180, M.max(q.x0, q.x1)); x < X; x++) { u = (x - q.x0) / (q.x1 - q.x0); h = q.h * q.k * q.f(u); if (h < 1) continue; n = K.big(x * 1.7 + q.s, (M.floor(R.Engine.time * 9) % 97) * 31, 7); h = M.min(168, h * (0.78 + 0.4 * n));
        g.drawImage(c, (x + q.s) & 127, 170 - h, 1, h, M.round(x - ox), fy - h, 1, h); rect(g, INK, x - ox, fy - h - 1, 1, 2); rect(g, m[6], x - ox, fy - h + 1, 1, 3); if (n > 0.76 && x & 1) rect(g, m[6], x - ox, fy - h - 6 - n * 9, 1, 3); } }
  }
  function tongues(q, g, ox, fy, v, m) {
    var L = q.x1 - q.x0, D = q.d || (L < 0 ? -1 : 1), n = M.max(3, M.round(M.abs(L) / 5.5)), fall = q.k < q.top - 0.02 ? 1 - q.k / q.top : 0, live = q.top * (1 - 0.3 * fall), i, j, y, u, h, x, w, b, e, t, k, gap = 0.1 + (q.thin || 0) * 0.5 + fall * 0.8, X, Y, d2, pass, lean;
    for (pass = 0; pass < 2; pass++) for (j = 0; j < n; j++) {
      i = (j * 5 + (n % 5 ? 0 : (j / n * 5 | 0))) % n; e = K.h(i, q.s, 11); t = K.h(i + v * 17, q.s, 12); x = q.x0 + L * (i + 0.5) / n; h = q.h * live * q.f((i + 0.5) / n) * (0.5 + 0.55 * e + 0.12 * t); if (h < 2) continue; w = 6 + 6 * K.h(i, q.s, 13); lean = D * h * (0.16 + 0.26 * K.h(i, q.s, 14));
      for (y = 0; y < h; y += 2) {
        u = y / h; b = K.h(i, y >> 3, 15 + q.s); if (u > 0.12 && b < gap * (0.4 + u)) continue; Y = y; if (fall) { Y = y - fall * fall * 40 * (0.4 + b); if (Y < 0) continue; }
        k = u * u * (1 + 0.5 * u); X = x - ox + lean * k + M.sin(y * 0.16 + i + v * 2) * 1.3 + fall * D * 14 * (b - 0.2) * u; d2 = w * (1 - 0.72 * u * u) * (0.8 + 0.3 * K.h(y >> 1, i + v, 16)); if (u > 0.8) Y -= (u - 0.8) * (u - 0.8) * h * 3;      // the crest bends over and hangs
        if (!pass) rect(g, INK, X - d2 / 2 - 1.4, fy - Y - 3, d2 + 2.8, 4); else { rect(g, m[6], X - d2 / 2, fy - Y - 2, d2, 2); if (K.h(y >> 2, i, 17) < 0.75) rect(g, m[3 + (i & 1)], X - D * d2 * 0.28 - 1, fy - Y - 2, d2 * 0.34, 2); if (K.h(y >> 3, i + v, 18) < 0.3) rect(g, INK, X + D * d2 * 0.2, fy - Y - 2, 1, 2); if (e > 0.6 && b > 0.72) rect(g, m[5], X + d2 * 0.2, fy - Y - 2, d2 * 0.3, 2); }
      }
      if (pass && !fall) for (k = 0; k < 3; k++) { b = K.h(i, k + v * 3, 19); rect(g, m[6], x - ox + lean * (1.4 + b * 0.5) + D * b * 9, fy - h + h * 0.06 * k - b * 9, 1 + (k & 1), 2 + b * 2); }      // torn off at the crest
    }
  }
  // a hole in the water: black, with a white lip that breaks away from it on top. The bodies stand in it
  function pit(q, g, ox, fy, v, m) {
    var a = M.min(q.x0, q.x1), b = M.max(q.x0, q.x1), x, h, u, e, t; for (x = a; x < b; x += 2) { u = (x - q.x0) / (q.x1 - q.x0); e = K.big(x + q.s, v * 40, 9); h = q.h * q.k * q.f(u) * (0.86 + 0.24 * e); if (h < 2) continue; X(INK, 0, h, 2); t = 3 + 9 * e * M.min(1, h / 40); X(m[6], h - t, t, 2); if (e > 0.4) X(m[K.h(x >> 3, v, 22) < 0.5 ? 4 : 2], h - t - 4 - 14 * K.h(x >> 3, v, 23), 2 + 2 * e, 2); if (K.h(x >> 2, v, 20) < 0.3) X(m[5], h + 2 + 7 * e, 2 + 3 * e, 1); if (K.h(x >> 1, 3, 21) < 0.16) X(m[2], h * 0.2, h * 0.4 * e, 1); }
    function X(c, y, n, w) { rect(g, c, x - ox, fy - y - n, w, n); }
  }
  // two hands that come up through the line and close on his ankles. k 0..1 how far, c 0..1 closed
  function hands(w, g, ox, fy) {
    var i, j, q, x, y, e, n; for (i = 0; i < w.hands.length; i++) { q = w.hands[i]; if (q.k <= 0) continue; for (n = -1; n < 2; n += 2) { x = q.x - ox + n * (7 + 5 * (1 - q.c)); y = fy + 3 - q.k * 11; e = -n;
      rect(g, INK, x - 3, y, 6, fy + 2 - y); rect(g, B4, x - 1.5, y + 2, 3, fy + 1 - y - 2); rect(g, INK, x - 3 + (n > 0 ? -3 * q.c : 0), y - 4, 6 + 3 * q.c, 6);
      for (j = 0; j < 4; j++) rect(g, B5, x + e * (j < 1 ? -2 : -0.5), y - 5 * (1 - q.c) + j * 1.6 - 1, 2 + 5 * q.c, 1); } }
  }
  W.hands = function (S, x) { var q = { x: x, k: 0, c: 0 }; W.of(S).hands.push(q); return q; };
  // a reflection with a will of its own (leak_place.js): an actor like any other. gone(): it goes to pieces, row by row
  W.twin = function (S, a) { return R.Leak.own(S, a === S.P ? 'p' : 'r'); };
  W.untwin = function (S, a) { R.Leak.back(S, a === S.P ? 'p' : 'r'); tw(S.o, a === S.P ? 'noP' : 'noR', 0, 0); };
  function gone(S, a, v, t, e) { tw(S.o, a === S.P ? 'noP' : 'noR', v, t, e); }

  function add(cell, id, who, flags, fn) { F.add('leak', cell, id, who, flags, function* (c, A, L, d, S) { var w = W.open(S); S.o.late = cell.length < 2 ? 0.13 : 0; S.o.calm = true; try { yield* fn(c, A, L, d, S, w); } finally { A.under = L.under = false; S.o.bubK = 0; S.o.calm = false; W.shut(S); } }); }
  function on(S, v) { return S.mid + v * ((S.mid - 180) * v > 0 ? M.max(0, 1 - M.abs(S.mid - 180) / 34) : 1); }      // the fight travels, but never into the end of the tunnel
  function boom(p, v) { s('big_bell', p || 0.45, v || 0.7); s('tide', 0.6, 0.6); }
  function wet(a, S, n, up) { s('splash', 0.7 + M.random() * 0.2, 0.8); W.splash(S, a.x, n || 14, up || 130); S.kit.ring(a.x, 1, 34, 0.2, 0.5, B5, 3); }
  // down on the water, and along it on his back or on his heels
  function* plane(S, a, to, t, low) { var k = S.kit, x0 = a.x, n = M.max(3, M.round(t / 0.05)), i, d = H.sgn(to - x0); k.go(a, to, t, k.eOut); for (i = 0; i < n; i++) { W.splash(S, a.x + d * 8, low ? 4 : 2, 90 - i * 6, d); W.wave(S, a.x + d * 6, 4, 1.6); if (i % 2 === 0) s('plash', 0.7 + i * 0.05, 0.4); yield t / n; } }

  // ================================================================ STRIKE against his FEINT

  // You plough the water open; he drops into the furrow to his chest; you cut along it, and the two walls shut and spit him out
  add('S', 'furrow', 'p', 'h', function* (c, A, L, d, S, w) {
    var k = S.kit, x0, e, a, b, i;
    near(S, 1.05); k.play(A, 'tell_S', 0.18, 0, 3); k.play(L, 'tell_F', 0.18, 0, 3); k.go(A, A.x - d * 24, 0.2, k.eOut); s('plash', 0.6, 0.7); yield 0.2;
    k.cut(L, 'thrust', 0.16); k.go(L, L.x - d * 8, 0.16, k.eIn); s('whoosh_f', 0.7, 0.6); x0 = A.x - d * 6; e = L.x;      // his lie goes into spray
    a = W.wall(S, x0, x0, 60, 'b', function (u) { return M.min(1, M.pow(u * 6, 0.5), M.pow((1 - u) * 3, 0.45)); }); a.hole = true; a.k = 1; b = W.wall(S, x0 - d * 6, x0 + d * 10, 26, 'f'); b.d = -d; tw(b, 'k', 1, 0.1, 'out');
    k.play(A, 'sprint'); A.trail = 0.2; k.go(A, e - d * 50, 0.3, k.eIn); tw(a, 'x1', e + d * 46, 0.32, 'in'); s('dash', 0.6); s('tide', 1.5, 0.9); for (i = 0; i < 6; i++) { W.splash(S, a.x1, 5, 150, d); s('splash', 0.9 + i * 0.08, 0.5); yield 0.05; }
    b = W.wall(S, e + d * 34, e + d * 56, 74, 'b'); tw(b, 'k', 1, 0.1, 'out'); k.lift(L, 13, 0.14, k.eIn); k.play(L, 'swept', 0.12); s('water_rise', 1.4, 0.8); k.shake(2); near(S, 1.2, e - d * 14); yield 0.08; k.play(A, 'tell_S', 0.1, 2, 3); k.play(L, 'guard', 0.14, 0, 0); yield 0.16;      // nothing under him: to the chest in a black hole
    k.hold(0.05); k.cut(A, 'slash2', 0.07); k.go(A, e - d * 44, 0.07, k.eIn); yield 0.07; k.line(x0, -17, e + d * 60, -21, 7, 0.3, B5); land(c, S, d); k.play(L, 'hit', 0.2, 1, 1); s('cut_big', 0.7, 0.8); k.hold(0.1); yield 0.16;      // one white line, from end to end of it
    k.play(A, 'flip', 0.3, 1, 5); k.hop(A, A.x - d * 24, 18, 0.3); b.d = -d; tw(b, 'x0', e - d * 6, 0.14, 'in'); tw(b, 'x1', e + d * 18, 0.14, 'in'); i = W.wall(S, e - d * 40, e - d * 58, 70, 'b'); i.d = d; i.k = 1; tw(i, 'x0', e + d * 6, 0.14, 'in'); tw(i, 'x1', e - d * 16, 0.14, 'in'); tw(a, 'k', 0, 0.14, 'in'); yield 0.14;      // the two ends of it come together
    s('resist', 0.6); boom(0.42, 0.8); s('splash', 0.45); W.splash(S, e, 40, 220, d); W.wave(S, e, 9, 5); k.shake(5); k.kick(d * 6, 0); near(S, 1); L.y = -4; k.play(L, 'flung'); tw(b, 'k', 0, 0.36, 'in'); tw(i, 'k', 0, 0.3, 'in');
    for (i = 0; i < 3; i++) { k.hop(L, L.x + d * (20 - i * 5), 11 - i * 4, 0.17 - i * 0.02); yield 0.17 - i * 0.02; W.splash(S, L.x, 9 - i * 2, 90, d); W.wave(S, L.x, 4, 2.4 - i * 0.6); s('plash', 0.9 + i * 0.2, 0.8); if (i === 0) k.play(L, 'crouchland', 0.5, 0, 3); }      // spat out, and he skips over the water like a flat stone
    H.ground(L, k); S.go(on(S, d * 14)); k.play(A, 'land', 0.2); k.go(L, L.x + d * 6, 0.2, k.eOut); yield 0.18;
  });

  // You stand still. Your reflection does not: it draws, goes through his, and only then does the cut open up here
  add('S', 'stillness', 'p', '', function* (c, A, L, d, S, w) {
    var k = S.kit, a, l, x, m; m = (A.x + L.x) / 2;
    near(S, 1.05, m); k.play(A, 'stand'); s('plash', 0.8, 0.5); k.play(L, 'tell_F', 0.14, 0, 3); k.go(L, L.x - d * 20, 0.14, k.eIO); yield 0.16; k.cut(L, 'thrust', 0.1); yield 0.1; k.play(L, 'tell_F', 0.1, 0, 2); k.go(L, L.x + d * 18, 0.12); yield 0.12; k.play(L, 'tell_S', 0.12, 0, 2); k.go(L, L.x - d * 8, 0.14); yield 0.12;      // three lies, for one who does not move
    a = W.twin(S, A); l = W.twin(S, L); k.hit.hush(0.5, 0.4); s('silence', 1, 0.8); s('draw', 0.6, 0.6); k.play(a, 'iaidraw', 0.24, 0, 1); k.play(L, 'guard', 0.3, 0, 0); k.play(l, 'guard', 0.3, 0, 0); yield 0.3;      // his mask goes down: what is that one doing?
    x = L.x; k.cut(a, 'iaidraw', 0.05); a.trail = 0; k.go(a, x + d * 27, 0.06, k.eLin); yield 0.05; k.line(x - d * 80, 22, x + d * 70, 30, 9, 0.4, INK, INK); s('cut_big', 0.5, 0.9); s('screen_cut', 0.6, 0.7); W.wave(S, x, 12, -2.6); k.hold(0.06); k.play(l, 'gutted', 0.2); gone(S, L, 0.5, 0.2); yield 0.2;      // under him
    k.play(L, 'lookhands7', 0.3, 0, 1); s('tick', 0.5); yield 0.2; k.line(x - d * 40, -22, x + d * 40, -30, 6, 0.24, B5); land(c, S, d); s('cut_big', 0.9); k.play(L, 'swept', 0.14); k.play(l, 'swept', 0.14); W.splash(S, x, 16, 170, d * 0.6); near(S, 1); yield 0.14;
    k.play(L, 'lk_drag'); k.play(l, 'lk_drag'); L.flip = d < 0; l.flip = d < 0; gone(S, L, 0, 0.2); k.go(l, x + d * 44, 0.62, k.eOut); s('yank', 0.6, 0.6); k.play(a, 'land', 0.2); k.go(a, A.x, 0.3, k.eIO); a.flip = d < 0; k.play(A, 'sheathe7', 0.4, 1, 3); s('lock', 0.8, 0.7); yield* plane(S, L, x + d * 44, 0.62, true);      // on his back, feet first, behind the one below that still falls
    W.untwin(S, A); k.play(A, 'stand'); k.halt(l); k.play(L, 'kneel', 0.2); L.flip = d > 0; k.play(l, 'kneel', 0.2); l.flip = d > 0; yield 0.2; W.untwin(S, L);
  });

  // ================================================================ GUARD against his STRIKE

  // You stamp the water up between you. It stands like glass, and his sword stays in it. You come through
  add('G', 'pane', 'p', 'h', function* (c, A, L, d, S, w) {
    var k = S.kit, x, q, i;
    near(S, 1.1); k.play(A, 'tell_G', 0.2, 0, 2); k.play(L, 'tell_S', 0.2, 0, 3); k.go(L, A.x + d * 62, 0.2, k.eIO); yield 0.2; k.cut(L, 'strike', 0.2); k.go(L, A.x + d * 45, 0.18, k.eIn); s('swing', 0.6); yield 0.07;
    k.play(A, 'press', 0.08, 0, 1); x = A.x + d * 21; q = W.wall(S, x - 8, x + 9, 96, 'f', function (u) { return M.pow(M.sin(u * PI), 0.25); }); tw(q, 'k', 1, 0.09, 'out'); s('splash', 0.45); s('water_rise', 1.2); W.splash(S, x, 26, 230); W.wave(S, x, 10, 4); k.shake(3); yield 0.12;
    k.play(L, 'lock', 0.1); k.halt(L); L.x = L.px = A.x + d * 54; k.hold(0.08); s('clash_g', 0.4, 0.8); s('silence', 1, 0.9); q.k = 1; near(S, 1.35, x); for (i = 0; i < 3; i++) { L.hurt = 0.05; k.go(L, L.x + d * (i & 1 ? -3 : 3), 0.09, k.eIO); s('yank', 0.7 + i * 0.12, 0.5); s('plash', 0.5, 0.4); W.splash(S, x, 3, 60); yield 0.11; }      // it is in, and the water does not give it back
    k.play(A, 'tell_F', 0.14, 0, 2); k.go(A, A.x - d * 10, 0.14); yield 0.16; k.cut(A, 'thrust', 0.06); k.go(A, L.x - d * 29, 0.07, k.eIn); A.trail = 0.2; yield 0.06;
    q.thin = 0.5; tw(q, 'x1', x + d * 60 + 9, 0.16, 'out'); tw(q, 'x0', x + d * 20 - 8, 0.16, 'out'); tw(q, 'k', 0, 0.24, 'in'); L.haste = 1; land(c, S, d); W.splash(S, x, 46, 300, d * 1.5, -34); s('glass_storm', 0.6, 0.5); s('splash', 0.6); k.kick(d * 6, 0); near(S, 1); L.y = 0; k.play(L, 'lock'); q = { a: L.x, i: 0 }; S.fx.front.push(function (g, ox, fy) { for (var j = 0, X, z, n; j < 2; j++) for (X = M.min(q.a, L.x), z = M.max(q.a, L.x) - 6; X < z; X += 5) { n = K.h(X | 0, R.Grit.beat() % 3, 24 + j); rect(g, INK, X - ox, fy + 2 + j * 5, 6, 3); rect(g, n < 0.7 ? B5 : B3, X - ox, fy + 3 + j * 5, 3 + n * 3, 1); } }); S.go(on(S, d * 18));
    k.go(L, L.x + d * 60, 0.56, k.eOut); L.skid = 0.3; for (q.i = 0; q.i < 9; q.i++) { W.splash(S, L.x - d * 5, 4, 80, -d); W.wave(S, L.x + d * 8, 4, 2.6 - q.i * 0.2); s('plash', 0.6 + q.i * 0.05, 0.5); if (q.i === 5) k.play(L, 'crouchland', 0.3, 1, 3); yield 0.062; }      // he stays on his feet: sixty steps back, two furrows behind his heels
    k.play(A, 'stand'); yield 0.16; k.play(L, 'lk_plumb'); yield 0.12;
  });

  // You take his cut, and stamp. The ring runs out, breaks the legs of his reflection, and he has nothing to stand on
  add('G', 'legs', 'p', '', function* (c, A, L, d, S, w) {
    var k = S.kit, l, x, q;
    near(S, 1.15); k.play(A, 'tell_G', 0.14, 0, 2); k.play(L, 'tell_S', 0.16, 0, 3); yield 0.16; k.cut(L, 'strike', 0.12); k.go(L, A.x + d * 43, 0.12, k.eIn); yield 0.12; k.play(A, 'deflect', 0.3, 0, 2); k.arc(L, 0, 34, 0); H.clang(S, A.x + d * 17, -32, 0.7); s('clash_g', 0.7); k.go(A, A.x - d * 6, 0.12); W.splash(S, A.x - d * 8, 8, 90, -d); yield 0.16;
    k.play(A, 'axe', 0.18, 0, 2); yield 0.12; x = A.x + d * 8; s('stone', 0.4, 0.9); boom(0.5, 0.5); s('splash', 0.5); k.shake(3); k.kick(0, 5); W.splash(S, x, 16, 150); q = { i: 0 }; S.o.rough = 0.9; k.ring(x, 3, 96, 0.24, 0.5, INK, 6); k.ring(x, 5, 60, 0.24, 0.5, INK, 4); l = W.twin(S, L); k.play(L, 'tell_S', 0.24, 0, 2); k.play(l, 'tell_S', 0.24, 0, 2); near(S, 1.05); for (q.i = 0; q.i < 4; q.i++) { W.wave(S, x + d * (8 + q.i * 10), 3, 4.5); W.splash(S, x + d * (8 + q.i * 10), 6, 130); s('splash', 0.7 + q.i * 0.12, 0.6); yield 0.05; } S.o.rough = 0;
    gone(S, L, 1, 0.14, 'out'); s('glass_storm', 1.4, 0.4); s('crack', 0.7, 0.7); k.play(l, 'undone', 0.3, 0, 1); W.splash(S, L.x, 12, 110); yield 0.08;      // below him: first it, then he
    k.play(L, 'sinking', 0.2); s('plash', 0.5, 0.8); k.lift(L, 11, 0.16, k.eIn); yield 0.18; k.cut(A, 'knee', 0.1); k.go(A, L.x - d * 27, 0.1, k.eIn); yield 0.1;
    land(c, S, d); L.y = 0; k.ring(L.x - d * 6, -24, 26, 1, 0.18, 23, 4); s('shove', 0.8); k.play(L, 'bentback', 0.14, 0, 1); near(S, 1.2, L.x + d * 4); yield 0.12; W.untwin(S, L); S.o.noR = 1; L.y = 6; k.lift(L, 34, 0.24, k.eIn); W.wave(S, L.x, 8, -3); s('tide', 0.8, 0.8); s('yank', 0.45, 0.6); yield 0.28;      // the hole he stands in takes him to the hip, to the chest
    q = W.wall(S, L.x - d * 6, L.x + d * 22, 54, 'b'); q.d = d; tw(q, 'k', 1, 0.07, 'out'); s('splash', 0.55); s('water_rise', 1.5, 0.8); W.splash(S, L.x, 26, 150, d * 1.4); k.kick(d * 5, 0); k.shake(3); near(S, 1); k.play(A, 'land', 0.2); k.play(L, 'twisted', 0.24); k.lift(L, -10, 0.1, k.eOut); k.go(L, L.x + d * 46, 0.34, k.eOut); tw(q, 'k', 0, 0.34, 'in'); tw(S.o, 'noR', 0, 0.3); yield 0.16; k.lift(L, 0, 0.16, k.eIn); yield 0.18;      // and spits him out sideways
    H.ground(L, k); wet(L, S, 10); S.go(on(S, d * 14)); k.play(L, 'crouchland', 0.36, 1, 3); L.flip = d < 0; yield* plane(S, L, L.x + d * 12, 0.24); L.flip = d > 0; k.play(L, 'guard', 0.2, 0, 0); yield 0.16;
  });

  // ================================================================ FEINT against his GUARD

  // You let yourself fall through the line. He guards the place where you were. You are his reflection now, and it has him by the feet
  add('F', 'below', 'p', 'h', function* (c, A, L, d, S, w) {
    var k = S.kit, a, x = L.x, h, q;
    near(S, 1.1); k.play(L, 'guard', 0.24, 0, 2); k.play(A, 'leap', 0.1); s('leap', 1.1, 0.7); k.hop(A, x - d * 40, 40, 0.34); k.play(L, 'tell_G', 0.3, 0, 3); yield 0.14; k.pose(A, 'tell_S', 3); yield 0.2;
    k.play(A, 'undone', 0.5, 0, 1); S.o.noP = 1; k.lift(A, 41, 0.34, k.eLin); s('splash', 0.7); s('silence', 1, 0.7); W.splash(S, A.x, 18, 120); W.wave(S, A.x, 7, -3); near(S, 1.35, A.x + d * 18); yield 0.36; H.ground(A, k);      // slowly: it closes over your hood
    a = W.twin(S, A); A.hidden = true; S.o.noP = 1; gone(S, A, 0, 0.3); k.play(a, 'stalk'); a.flip = d < 0; k.go(a, x - d * 13, 0.44, k.eIO); near(S, 1.2, x - d * 10); gone(S, L, 1, 0.4, 'in'); for (q = 0; q < 4; q++) { W.wave(S, a.x, 3, 1); s('plash', 0.5 + q * 0.06, 0.35); yield 0.11; }      // under the water somebody walks to him, on the other side of the floor
    k.play(L, 'guard', 0.2, 2, 3); s('tick', 0.6); yield 0.16; L.flip = d < 0; s('tick', 0.5); yield 0.14; L.flip = d > 0;                // he looks before him, behind him. Not down
    h = W.hands(S, x); k.play(a, 'lk_take', 0.24, 0, 2); tw(h, 'k', 1, 0.1, 'out'); s('splash', 1.2, 0.6); yield 0.12; tw(h, 'c', 1, 0.05); s('yank', 0.5); k.hold(0.08); k.shake(2); near(S, 1.3, x); yield 0.08;
    W.untwin(S, A); A.x = A.px = x - d * 46; A.flip = d < 0; A.y = 40; A.hidden = false; S.st.top = 'p'; k.play(L, 'sinking', 0.3); k.lift(L, 22, 0.34, k.eLin); tw(h, 'k', 0, 0.12); k.play(A, 'tell_S', 0.3, 2, 3); k.lift(A, -4, 0.34, k.eLin); W.splash(S, x - d * 19, 14, 120); s('tide', 1.4, 0.8); s('water_rise', 1.3, 0.7); near(S, 1.4, x - d * 19); yield 0.2;      // he goes down, you come up, and you pass at the line
    k.cut(A, 'slash2', 0.07); yield 0.07; k.halt(L); L.y = 22; k.line(x - d * 40, -20, x + d * 34, -4, 6, 0.24, B4); land(c, S, d); s('cut_big', 0.8); boom(0.5, 0.6); W.splash(S, x, 26, 190, d * 0.5); k.kick(0, 8); yield 0.14; H.ground(A, k); k.play(A, 'land', 0.24);
    k.lift(L, 41, 0.12, k.eIn); near(S, 1); yield 0.13; k.halt(L); L.y = 0; L.under = true; S.o.noR = 1; k.play(L, 'lk_drag'); L.flip = d < 0; k.go(L, x + d * 46, 0.5, k.eIO); A.flip = d < 0; for (q = 0; q < 5; q++) { S.o.bubX = L.x; S.o.bubK = 0.8; W.wave(S, L.x, 4, 1.8); W.splash(S, L.x, 3, 60, d); s('plash', 0.5 + q * 0.05, 0.4); yield 0.1; } S.o.bubK = 0;      // nobody. Something runs away under the floor
    L.under = false; L.x = L.px = x + d * 46; L.flip = d > 0; L.y = 38; k.play(L, 'kneel', 0.2, 1, 3); k.lift(L, 0, 0.36, k.eOut); S.o.noR = 0; W.splash(S, L.x, 20, 130); W.wave(S, L.x, 8, 3.4); s('splash', 0.8); S.go(on(S, d * 14)); yield 0.42;      // there he is
  });

  // Footsteps run at him over the water, and nobody is in them. He guards those. You never went with them
  add('F', 'steps', 'p', '', function* (c, A, L, d, S, w) {
    var k = S.kit, q, x = L.x, x0 = A.x, i, n;
    near(S, 1.1); k.play(L, 'guard', 0.2, 0, 1); k.play(A, 'heave', 0.2, 0, 2); yield 0.1; q = W.wall(S, x0 - 20, x0 + 20, 58, 'f'); tw(q, 'k', 1, 0.12, 'out'); s('splash', 0.7); W.splash(S, x0, 20, 170); yield 0.14; A.hidden = true; tw(q, 'k', 0, 0.2, 'in'); yield 0.16; k.play(L, 'guard', 0.2, 1, 2);      // a sheet of water, and behind it nobody
    s('silence', 1, 0.8); yield 0.16; for (i = 0; i < 6; i++) { n = x0 + d * (8 + i * (M.abs(x - x0) - 26) / 6); k.ring(n, 4 + (i & 1) * 2, 17, 0.26, 0.5, INK, 3); q = W.wall(S, n - 5, n + 5, 22 + i * 5, 'f'); tw(q, 'k', 1, 0.05, 'out'); w.walls.length > 4 && w.walls.shift(); tw(w.walls[w.walls.length - 2] || {}, 'k', 0, 0.16, 'in'); W.splash(S, n, 6 + i, 110 + i * 14, d); W.wave(S, n, 3, 1.6); s('splash', 1 + i * 0.09, 0.5 + i * 0.08); if (i === 2) k.play(L, 'tell_G', 0.2, 0, 3); if (i === 1) { k.go(L, x - d * 24, 0.3, k.eIO); x -= d * 24; x0 -= d * 24; } yield 0.13 - i * 0.012; }
    tw(q, 'x0', q.x0 + d * 20, 0.16); tw(q, 'k', 0, 0.24, 'in'); k.play(L, 'parry', 0.2); W.splash(S, x - d * 20, 22, 200, d); s('clash_g', 1.3, 0.6); s('splash', 0.9); k.shake(1.6); k.hold(0.04); yield 0.2; k.play(L, 'guard', 0.3, 0, 1); s('tick', 0.5); yield 0.1;        // steel on spray
    A.x = A.px = x + d * 38; A.flip = d > 0; A.hidden = false; A.y = 40; k.play(A, 'crouchland', 0.2, 2, 4); k.lift(A, 0, 0.2, k.eOut); W.wave(S, A.x, 5, 1.6); s('plash', 0.4, 0.5); near(S, 1.3, x + d * 18); yield 0.3; L.flip = d < 0; k.play(L, 'guard', 0.1, 0, 0); s('tick', 0.8); yield 0.1;       // you are already behind him
    S.st.top = 'p'; k.cut(A, 'hurl', 0.2); k.play(L, 'caught', 0.1, 1, 2); s('yank', 0.8); k.go(L, A.x - d * 14, 0.1); k.lift(L, -14, 0.1); yield 0.11; near(S, 1); k.lift(L, -44, 0.09); k.go(L, A.x + d * 8, 0.09); s('whoosh_s', 0.7); yield 0.09; A.flip = d < 0; land(c, S, d); k.play(L, 'flung'); L.trail = 0.3; k.hop(L, A.x + d * 48, 16, 0.26); yield 0.26;
    H.ground(L, k); k.play(L, 'slam', 0, 1); wet(L, S, 24, 200); s('resist', 0.7); W.wave(S, L.x, 9, 4); k.shake(3); S.go(on(S, d * 20)); near(S, 1.25, L.x - d * 26); k.go(L, L.x + d * 8, 0.2, k.eOut); s('silence', 1, 0.6); yield 0.26;      // flat on his face
    q = W.hands(S, L.x); q.k = 0.2; tw(q, 'k', 1, 0.1, 'out'); s('plash', 0.7, 0.8); yield 0.1; for (i = 0; i < 2; i++) { k.lift(L, -4 - i * 5, 0.1, k.eOut); s('yank', 0.8 + i * 0.1, 0.4); W.splash(S, L.x, 5, 70); yield 0.12; } k.play(L, 'rise', 0.24); k.lift(L, 0, 0.18); tw(q, 'k', 0, 0.16, 'in'); yield 0.24;      // two hands come up from below and put him back on his feet
  });

  // ================================================================ the same from both
  // S.o.right: you said it. Then nobody is hurt, and his own reflection takes him down a third. Three ways: it takes his ankles (S), it is wiped out under him (G), it runs off with him (F)
  function yes(S, c) { return !!(S.o && S.o.right) && c.won === 'p'; }
  function deeper(S) { var k = S.kit; boom(0.36, 0.9); s('water_rise', 0.6, 0.8); k.shake(3); W.wave(S, S.V.x, 10, 4); k.ring(S.V.x, 1, 60, 0.2, 0.8, B5, 4); k.ring(S.V.x, 1, 34, 0.2, 0.6, B4, 3); }

  // The very same cut, and the water jumps up behind it like two wings: one picture, folded once across and once along
  function* cross(c, A, L, d, S, w, last) {
    var k = S.kit, m = (A.x + L.x) / 2, right = yes(S, c), a, h, l, P = S.P, V = S.V, e = H.sgn(V.x - P.x);
    near(S, 1.05, m); k.play(A, 'tell_S', 0.26, 0, 3); k.play(L, 'tell_S', 0.26, 0, 3); k.go(A, m - d * 54, 0.24, k.eOut); k.go(L, m + d * 54, 0.24, k.eOut); s('plash', 0.7, 0.6); s('draw', 0.8, 0.5); yield 0.28; s('silence', 1, 0.6); yield 0.1;
    k.cut(A, 'strike', 0.13); k.cut(L, 'strike', 0.13); k.go(A, m - d * 32, 0.13, k.eIn); k.go(L, m + d * 32, 0.13, k.eIn); A.trail = L.trail = 0.12; s('dash', 0.7); W.splash(S, A.x, 8, 110, -d); W.splash(S, L.x, 8, 110, d); yield 0.13;
    A.haste = L.haste = 0.02; a = W.wall(S, m, m + 84, 104, 'b', wing); h = W.wall(S, m, m - 84, 104, 'b', wing); a.s = h.s = 40; tw(a, 'k', 1, 0.13, 'out'); tw(h, 'k', 1, 0.13, 'out'); H.clang(S, m, -36, 1.3); s('clash_s', 0.6); s('splash', 0.4); boom(0.5, 0.8); W.wave(S, m, 12, 5); jump(S, 1.12, m); k.hold(0.1); yield 0.14;
    k.hit.hush(0.6, 0.4); s('silence', 1, 1); k.cam.fast = 1.4; k.cam.zf = 1.3; a.k = h.k = 1; yield 0.5;          // the picture
    if (right) {
      l = W.twin(S, V); l.haste = 0; h.x0 === m && tw(e > 0 ? a : h, 'k', 0, 0.3, 'in'); k.play(l, 'lk_take', 0.3, 0, 2); s('tick', 0.5); yield 0.16; a = e > 0 ? h : a; h = W.hands(S, V.x); near(S, 1.35, V.x - e * 14); tw(h, 'k', 1, 0.14, 'out'); s('splash', 1.1, 0.7); W.splash(S, V.x, 8, 90); yield 0.2;      // his half of it falls. And his reflection has let go of its sword
      tw(h, 'c', 1, 0.05); s('lock', 0.6, 0.8); V.haste = 1; k.play(V, 'swept', 0.1, 0, 0); k.hold(0.06); yield 0.16; s('yank', 0.45); c.fire(); deeper(S); k.play(V, last ? 'sinking' : 'sway', 0.4); W.splash(S, V.x, 34, 220); s('splash', 0.45); tw(h, 'k', -0.2, 0.2, 'in'); V.hurt = 0.2; k.kick(0, 8); near(S, 1.1, m); yield 0.2; tw(a, 'k', 0, 0.4, 'io'); A.haste = 1; k.play(P, 'land', 0.4); k.go(P, P.x - e * 8, 0.3, k.eOut); s('bell_far', 0.7, 0.6); yield 0.3; W.untwin(S, V); yield 0.1; return;
    }
    A.haste = L.haste = 1; loose(S, 1.05); if (!c.won) { c.fire(); tw(a, 'k', 0, 0.3, 'in'); tw(h, 'k', 0, 0.3, 'in'); k.apart(c, 30, 0.34); yield 0.4; return; }
    l = d > 0 ? a : h; k.play(L, 'swept', 0.12); s('guard_break', 0.8); yield 0.1; k.cut(A, 'spin', 0.12); k.go(A, L.x - d * (A === P ? 28 : 40), 0.12, k.eIn); yield 0.12; k.line(m - d * 40, -20, m + d * 100, -40, 7, 0.26, B4); land(c, S, d); l.thin = 0.45; tw(l, 'k', 0, 0.36, 'in'); tw(l === a ? h : a, 'k', 0, 0.24, 'in'); W.splash(S, L.x + d * 12, 34, 260, d, -20); s('splash', 0.6); k.play(L, 'lk_drag'); L.flip = d < 0; near(S, 1); yield* plane(S, L, L.x + d * 50, 0.5, true); L.flip = d > 0; k.play(L, 'kneel', 0.2);      // through him, and through his wing
    k.play(A, 'land', 0.2); yield 0.14;
  }
  function wing(u) { return M.pow(1 - u, 0.6) * (0.5 + 0.5 * M.abs(M.cos(u * 8.4))) * (u < 0.06 ? 0.55 + u * 7.5 : 1); }
  add('SS', 'cross', 'x', '', cross);

  // Two guards, blade to blade, and nobody breathes. A drop is heard, and then it falls
  function* one(c, A, L, d, S, w, last) {
    var k = S.kit, m = (A.x + L.x) / 2, right = yes(S, c), l, a, P = S.P, V = S.V, e = H.sgn(V.x - P.x), q, r = A === P ? 30 : 42, w0 = right ? 41 : 31;
    near(S, 1.15, m); k.play(A, 'stalk'); k.play(L, 'stalk'); k.go(A, m - d * 40, 0.4, k.eIO); k.go(L, m + d * 40, 0.4, k.eIO); s('plash', 0.6, 0.5); yield 0.2; s('plash', 0.7, 0.4); yield 0.22; k.play(A, 'guard', 0.3, 0, 2); k.play(L, 'guard', 0.3, 0, 2); k.go(A, m - d * w0, 0.2, k.eIO); k.go(L, m + d * w0, 0.2, k.eIO); yield 0.24;
    s('bell', 1.7, 0.35); s('silence', 1, 1); k.hit.hush(0.9, 0.5); near(S, 1.35, m); k.cam.fast = 2; A.haste = L.haste = 0.02; yield 0.2; s('tick', 1.8, 0.7); yield 0.18;                    // heard. Then
    W.drop(S, m, 0.4, -170); yield 0.4; s('plash', 1.5, 1); s('bell', 0.9, 0.5); W.splash(S, m, 9, 100); W.wave(S, m, 4, 3); k.ring(m, 1, 90, 0.2, 0.8, B5, 3);
    if (right) {
      a = W.twin(S, P); l = W.twin(S, V); a.haste = l.haste = 0; yield 0.14; gone(S, P, 0.45, 0.1); gone(S, V, 0.45, 0.1); S.o.rough = 0.8; s('glass_clink', 0.6, 0.5); yield 0.2; S.o.rough = 0; gone(S, P, 0, 0.3, 'io'); gone(S, V, 1, 0.34, 'in'); near(S, 1.3, m + e * 10); s('crack', 0.5, 0.5); yield 0.36;         // the ring goes over both. Yours comes together again. His does not
      V.haste = 1; s('tick', 0.5); k.play(V, 'guard', 0.2, 0, 0); yield 0.26; c.fire(); deeper(S); s('resist', 0.45, 0.7); s('splash', 0.4); k.play(V, 'swept', 0.12); q = W.wall(S, V.x - 13, V.x + 13, 74, 'b'); tw(q, 'k', 1, 0.08, 'out'); W.splash(S, V.x, 30, 250); V.hurt = 0.1; k.kick(0, 12); near(S, 1.1, m); yield 0.14; tw(q, 'k', 0, 0.3, 'in'); k.play(V, last ? 'sinking' : 'guard', 0.4); yield 0.3;      // and he stands on nothing: straight down
      W.untwin(S, V); S.o.noR = 1; gone(S, V, 0, 0.34); P.haste = 1; k.play(P, 'stand'); k.play(a, 'stand'); s('bell_far', 0.8, 0.5); yield 0.34; W.untwin(S, P); return;
    }
    A.haste = L.haste = 1; k.cut(A, 'slash2', 0.07); k.cut(L, 'strike', 0.11); k.go(A, m - d * 16, 0.07, k.eIn); s('swing', 1.2); q = W.wall(S, m - 11, m + 11, 46, 'b'); tw(q, 'k', 1, 0.07, 'out'); yield 0.07; if (!c.won) { H.clang(S, m, -32, 1); c.fire(); tw(q, 'k', 0, 0.2); loose(S); k.apart(c, 30, 0.34); yield 0.4; return; }
    loose(S, 1.05); k.line(m - d * 60, -14, m + d * 90, -46, 6, 0.28, B4); s('screen_cut', 0.8); k.go(A, L.x - d * r, 0.03); yield 0.03; q.thin = 0.4; tw(q, 'x1', q.x1 + d * 50, 0.24, 'out'); tw(q, 'x0', q.x0 + d * 30, 0.24, 'out'); tw(q, 'k', 0, 0.28, 'in'); land(c, S, d); W.splash(S, m, 26, 230, d, -24); k.play(L, 'twisted', 0.2); k.go(L, L.x + d * 14, 0.16, k.eOut); yield 0.24; k.play(L, 'crouchland', 0.2, 1, 2); L.flip = d > 0; yield* plane(S, L, L.x + d * 30, 0.36); k.play(A, 'land', 0.24); k.play(L, 'kneel', 0.14); yield 0.16;      // cut through the crown of the drop
  }
  add('GG', 'onedrop', 'x', '', one);

  // Both step out of the way, and both into the other's place. The reflections cross as well. But one of them does not
  function* swap(c, A, L, d, S, w, last) {
    var k = S.kit, m = (A.x + L.x) / 2, right = yes(S, c), l, P = S.P, V = S.V, e = H.sgn(V.x - P.x), q, i, x1, x0;
    near(S, 1.05, m); k.play(A, 'tell_F', 0.18, 0, 3); k.play(L, 'tell_F', 0.18, 0, 3); k.go(P, m - e * 46, 0.2, k.eIO); k.go(V, m + e * 52, 0.2, k.eIO); s('plash', 0.7, 0.6); yield 0.22;
    if (right) l = W.twin(S, V);
    k.play(P, 'slide'); k.go(P, m + e * (right ? 24 : 40), 0.4, k.eLin); k.play(V, 'leap', 0.08); k.hop(V, m - e * 46, 60, 0.4); if (l) k.play(l, 'tell_F', 0.3, 2, 3); s('whoosh_f', 0.8); s('leap', 0.7, 0.6); for (i = 0; i < 3; i++) { W.splash(S, P.x + e * 8, 6, 110, e); if (i === 0) { yield 0.1; k.play(V, 'flip', 0.2, 2, 4); } else yield 0.08; } k.slash(m, -30, 28, 0.4, 1, 6, 0.7, 1); s('clash_f', 0.9, 0.7); yield 0.12;
    H.ground(P, k); H.ground(V, k); wet(V, S, 14, 120); P.flip = e > 0; V.flip = e < 0; k.play(P, 'land', 0.14); k.play(V, 'land', 0.14); P.skid = 0.1; yield 0.16;
    if (right) {
      k.play(P, 'stand'); k.play(V, 'guard', 0.3, 0, 0); k.go(l, m + e * 58, 0.2, k.eIO); k.hit.hush(0.6, 0.5); s('silence', 1, 1); near(S, 1.05, m + e * 6); k.play(l, 'stand'); yield 0.22; W.look(S, 62, 0.3); s('tick', 0.6); k.play(V, 'lk_down', 0.4); yield 0.42; l.flip = !l.flip; s('tick', 0.45); yield 0.3;       // look down. Yours has come across with you. Under him there is nothing: his still stands over there, and turns to him
      x1 = l.x; q = { on: 0 }; tw(q, 'on', 1, 0.09, 'out'); s('string', 0.4, 0.9); s('yank', 0.6, 0.6); ribbon.dry = true; S.fx.back.push(ribbon); k.play(V, 'swept', 0.1, 0, 0); k.play(l, 'heave', 0.2, 0, 1); V.hurt = 0.2; k.hold(0.06); k.shake(2); yield 0.34;      // his own scarf, tight from his neck to the other one's, straight through the line
      function ribbon(g, ox, fy) { if (q.on <= 0) return; var X = V.x - ox, Y = fy + V.y - (V.clip === 'lk_drag' ? 14 : 40), dx = (l.x - V.x) * q.on, dy = (fy + 38 - Y) * q.on, n = M.ceil(M.abs(dx) / 2) + 2, j, u, h, t = S.st.clock, b = R.Grit.beat() % 3; for (j = 0; j <= n; j++) { u = j / n; h = 4 + 3 * K.h(j >> 1, b, 27); rect(g, INK, X + dx * u - 1, Y + dy * u - h / 2 - 1 + M.sin(t * 60 + u * 9) * (1 - u) * u * 4, 4, h + 2); } for (j = 0; j <= n; j++) { u = j / n; h = 4 + 3 * K.h(j >> 1, b, 27); if (K.h(j, b, 28) > 0.06) rect(g, K.h(j >> 1, 2, 29) < 0.3 ? P7.cloth[2] : P7.cloth[4], X + dx * u - 1, Y + dy * u - h / 2 + M.sin(t * 60 + u * 9) * (1 - u) * u * 4, 3, h); } }
      W.look(S, 0, 0.3); k.play(l, 'sprint'); l.flip = e < 0; k.go(l, x1 + e * 12, 0.7, k.eOut); s('tide', 1.3, 0.9); k.play(V, 'lk_drag'); V.flip = e < 0; k.go(V, m + e * 50, 0.7, k.eLin); near(S, 1, m + e * 4); yield 0.16; k.play(P, 'leap', 0.08); k.hop(P, m - e * 14, 44, 0.5); P.land = 'land'; for (i = 0; i < 6; i++) { W.splash(S, V.x - e * 6, 7, 110 + i * 10, -e * 0.4); W.wave(S, V.x, 5, 2.4); s('splash', 0.7 + i * 0.07, 0.5); yield 0.09; }      // it walks away, and he comes behind on his back, right through under you
      tw(q, 'on', 0, 0.08); k.halt(V); V.x = m + e * 50; V.flip = e > 0; c.fire(); deeper(S); s('resist', 0.5); s('splash', 0.4); k.play(V, last ? 'sinking' : 'rise', 0.4); q.w = W.wall(S, V.x + e * 20, V.x - e * 16, 60, 'b'); tw(q.w, 'k', 1, 0.08, 'out'); W.splash(S, V.x, 34, 240, -e * 0.4); k.kick(e * 5, 6); yield 0.1; tw(q.w, 'k', 0, 0.34, 'in'); k.play(l, 'lk_take', 0.2, 1, 3); k.go(l, V.x, 0.2, k.eIO); near(S, 1.1, m + e * 10); yield 0.3; W.untwin(S, V); P.flip = e < 0; s('bell_far', 0.7, 0.5); yield 0.16; return;
    }
    if (!c.won) { k.play(P, 'sprint'); k.play(V, 'sprint'); P.flip = e > 0; V.flip = e < 0; k.go(P, m - e * 34, 0.3, k.eIO); k.go(V, m + e * 34, 0.3, k.eIO); yield 0.12; H.clang(S, m, -28, 0.9); c.fire(); yield 0.24; return; }
    // both turn, back again, and the one who loses looks at the water to see where the other is. It shows him: here
    k.play(L, 'guard', 0.2, 0, 0); s('tick', 0.7); near(S, 1.2, m); yield 0.16; k.play(A, 'dash'); A.trail = 0.2; A.flip = d > 0; k.go(A, L.x - d * 26, 0.36, k.eLin); s('dash', 0.8); for (i = 0; i < 4; i++) { W.splash(S, A.x, 6, 120, -d); yield 0.088; } k.play(A, 'low', 0.06, 0, 1); k.go(A, L.x - d * 32, 0.1); L.flip = d < 0; yield 0.05; A.flip = d < 0;
    k.cut(A, 'uppercut', 0.08); yield 0.08; q = W.wall(S, L.x - 14, L.x + 18, 90, 'b'); tw(q, 'k', 1, 0.08, 'out'); near(S, 1); land(c, S, d); W.splash(S, L.x, 30, 260, d * 0.7); s('splash', 0.5); k.play(L, 'twisted', 0.3); k.hop(L, m + d * 40, 18, 0.34); yield 0.12; tw(q, 'k', 0, 0.3, 'in'); k.play(A, 'land', 0.3); yield 0.22;
    H.ground(L, k); k.play(L, 'crouchland', 0.4, 0, 3); L.flip = d < 0; wet(L, S, 14, 120); yield* plane(S, L, L.x + d * 16, 0.3); L.flip = d > 0; k.play(L, 'kneel', 0.16); yield 0.16;
  }
  add('FF', 'swap', 'x', '', swap);

  // ================================================================ THE LAST BLOW: the picture turns over
  // He goes under, whole. Then what was below is above, and he falls out of the water on to his knees, here
  function* turnOver(S, x) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, e = H.sgn(x - P.x) || 1, q, i, z = S.settle;
    k.halt(V); k.lift(V, 66, 0.3, k.eIn); W.look(S, 0, 0.3); W.splash(S, x, 30, 200); s('water_rise', 0.5); s('tide', 0.5, 0.8); k.ring(x, 1, 70, 0.2, 0.8, B5, 4); near(S, 1, (P.x + x) / 2); yield 0.34; V.hidden = true; H.ground(V, k); S.o.bubX = x; S.o.bubK = 0.8;
    k.play(P, 'stand'); s('silence', 1, 1); k.hit.hush(0.9, 0.3); yield 0.45; for (i = 0; i < 3; i++) { W.splash(S, x + i * 2, 2, 30); s('plash', 1.3 - i * 0.2, 0.4); yield 0.12; }      // nothing. Three bubbles
    S.o.bubK = 0; x = P.x + e * M.max(44, M.min(54, M.abs(x - P.x))); near(S, 1, (P.x + x) / 2);      // he may come up somewhere else: never on top of you, never far off
    s('whoosh_s', 0.35, 0.9); s('back', 0.5, 0.9); boom(0.3, 0.9); k.shake(3); tw(o, 'over', 1, 0.9, 'lin'); yield 0.45; o.fill = o.fillT = 0; s('big_bell', 1.6, 0.4); s('gust', 0.4, 0.8); yield 0.5;
    H.ground(V, k); V.x = V.px = x; V.flip = e > 0; V.y = 56; V.hidden = false; k.play(V, 'undone', 0.3); k.lift(V, -46, 0.2, k.eOut); q = W.wall(S, x - 24, x + 24, 104, 'b'); tw(q, 'k', 1, 0.12, 'out'); W.splash(S, x, 40, 260); s('splash', 0.6); s('water_rise', 1.2); yield 0.24; tw(q, 'k', 0, 0.3, 'in'); k.play(V, 'fall'); k.lift(V, 0, 0.2, k.eIn); yield 0.2; H.ground(V, k); k.play(V, 'kneel', 0.2); W.splash(S, x, 34, 200); W.wave(S, x, 12, 5); s('resist', 0.5); s('splash', 0.4); boom(0.4, 0.9); k.shake(6); k.kick(0, 12); k.hold(0.08); yield 0.7;      // out of the water, down on to his knees
    S.settle = function* () { S.settle = z; k.cam.hold = (P.x + V.x) / 2; k.cam.zf = 1.1; }; S.mid = (P.x + V.x) / 2;
  }
  function lastTie(fn) { return function* (c, A, L, d, S, w) { var r = yes(S, c); if (!r) { c.pow = 1.18; } yield* fn(c, A, L, d, S, w, true); if (!c.done) c.fire(); s('final_blow', 0.6, 0.8); yield* turnOver(S, S.V.x); }; }
  add('SS', 'cross_last', 'p', 'hz', lastTie(cross)); add('GG', 'onedrop_last', 'p', 'hz', lastTie(one)); add('FF', 'swap_last', 'p', 'hz', lastTie(swap));

  // You do not cut him. You cut the line he stands on, from one end of the picture to the other
  add('S', 'waterline', 'p', 'hz', function* (c, A, L, d, S, w) {
    var k = S.kit, m, l, q = { a: 0, x: 0 }, i, x;
    near(S, 1.1); k.play(A, 'tell_S', 0.2, 0, 2); k.play(L, 'tell_F', 0.2, 0, 3); yield 0.2; k.cut(L, 'thrust', 0.12); k.go(L, A.x + d * 48, 0.12, k.eIn); s('whoosh_f', 0.8); yield 0.12; k.play(A, 'land', 0.14); k.go(A, L.x - d * 74, 0.24, k.eOut); s('plash', 0.7); yield 0.2; k.play(L, 'lk_plumb');      // room
    x = L.x; m = (A.x + x) / 2; near(S, 1.1, m); k.play(A, 'iaidraw', 0.4, 0, 1); s('lock', 0.7, 0.8); s('silence', 1, 1); k.hit.hush(1, 0.3); W.drop(S, m, 0.34); s('tick', 1.8, 0.6); yield 0.36; s('plash', 1.4, 0.8); yield 0.1;
    S.fx.front.push(cutline); function cutline(g, ox, fy) { var u, h, a = A.x - ox, b = R.Grit.beat() % 3; if (q.a <= 0) return; for (u = 0; u < 180; u += 2) { if ((u - a) * d > q.x || (a - u) * d > q.x) continue; h = q.a * (5 + 5 * K.h(u >> 2, b, 30)); rect(g, B5, u, fy - h / 2 - 3, 2, h + 6); rect(g, INK, u, fy - h / 2, 2, h); } } cutline.dry = true;
    k.cut(A, 'iaidraw', 0.04); yield 0.04; q.a = 1; tw(q, 'x', 260, 0.08, 'lin'); s('cut_big', 0.4); s('screen_cut', 0.5); s('final_blow', 0.6, 0.7); yield 0.09; l = W.twin(S, L); l.haste = 0; k.hold(0.15); yield 0.2;      // black, and as wide as the world. Nothing moves
    W.look(S, 46, 0.4); near(S, 1.2, x); tw(q, 'a', 0.3, 0.5, 'io'); k.go(l, x + d * 26, 0.6, k.eIO); s('stone', 0.4, 0.8); s('tide', 0.5, 0.6); for (i = 0; i < 5; i++) { R.Leak.ring(x + d * i * 7, 0.7); yield 0.12; }      // his lower half slides out from under him
    k.play(L, 'lk_down', 0.3); s('tick', 0.5); yield 0.42; c.pow = 1.18; land(c, S, d); k.play(L, 'sinking', 0.3); gone(S, L, 1, 0.3); W.splash(S, x, 24, 190); boom(0.4); tw(q, 'a', 0, 0.3); yield 0.2; W.untwin(S, L); yield* turnOver(S, x);        // he looks, and there is nothing to stand on
  });

  // He puts everything into it. You turn it down by a hand's width, and it goes into the one below
  add('G', 'ownpoint', 'p', 'hz', function* (c, A, L, d, S, w) {
    var k = S.kit, x, l, q = { on: 0, y: 0 }, i, bx;
    near(S, 1); k.play(A, 'tell_G', 0.3, 0, 2); k.play(L, 'leap', 0.12); s('leap', 0.5); W.splash(S, L.x, 18, 150); L.trail = 0.4; k.hop(L, A.x + d * 46, 84, 0.56); yield 0.2; k.play(L, 'air', 0.2, 0, 1); s('gust', 0.7, 0.7); yield 0.16; k.cut(L, 'strike', 0.2); yield 0.2;
    H.ground(L, k); L.x = L.px = A.x + d * 46; k.play(A, 'deflect', 0.2, 0, 2); k.play(L, 'lock'); H.clang(S, A.x + d * 20, -34, 1.2); s('clang', 0.5); boom(0.5, 0.7); W.splash(S, L.x, 22, 200); W.splash(S, A.x, 16, 160); W.wave(S, L.x, 10, 4); k.shake(5); k.hold(0.1); yield 0.14; x = L.x; bx = x - d * 15; near(S, 1.45, x - d * 14); for (i = 0; i < 3; i++) { k.spark(A.x + d * 20, -32, 5, -PI / 2, 2, 160, 23, 22); s('clash_g', 0.5 + i * 0.05, 0.4); k.go(A, A.x - d * 2, 0.1); yield 0.11; }
    k.play(A, 'parry', 0.14, 1, 2); near(S, 1.15, x - d * 12); W.look(S, 66, 0.3); l = W.twin(S, L); l.haste = 0; k.play(L, 'lk_stab', 0.2, 0, 0); s('swing', 0.8); yield 0.1; k.play(L, 'lk_stab', 0.1, 1, 1); s('splash', 0.9); W.splash(S, bx, 14, 130); W.wave(S, bx, 5, -2); q.on = 1; tw(q, 'y', 1, 0.16, 'out'); yield 0.1;      // down: through the line, to the hilt. The eye goes with it
    S.fx.front.push(blade); function blade(g, ox, fy) { if (!q.on) return; for (var y = 0, n = 36 * q.y; y < n; y++) { rect(g, INK, bx + d * y * 0.36 - ox - 3 - K.h(y >> 1, 1, 31), fy + y, 7, 1); rect(g, B5, bx + d * y * 0.36 - ox - 1, fy + y, n - y < 5 ? 1 : 3, 1); } } blade.dry = true;
    l.haste = 1; k.play(l, 'gutted', 0.24, 0, 2); k.go(l, x + d * 5, 0.16, k.eOut); l.hurt = 0.2; s('hit', 0.6); s('deathblow', 0.6, 0.6); k.hold(0.14); k.shake(3); s('silence', 1, 1); k.hit.hush(0.8, 0.3); yield 0.5; k.play(L, 'lk_down', 0.3); s('tick', 0.5); yield 0.36;      // the one below bends round it. Above, nothing yet. He looks
    c.pow = 1.18; land(c, S, d); k.play(L, 'gutted', 0.24, 0, 2); s('cut_big', 0.5); W.splash(S, x, 16, 160); near(S, 1.1, x - d * 20); W.look(S, 0, 0.4); yield 0.3; gone(S, L, 1, 0.3); tw(q, 'y', 0, 0.2, 'in'); yield 0.24; q.on = 0; W.untwin(S, L); k.play(A, 'land', 0.3); yield* turnOver(S, x);      // and folds at the same spot
  });

  // You let your sword fall into the water. The one below him catches it
  add('F', 'gift', 'p', 'hz', function* (c, A, L, d, S, w) {
    var k = S.kit, x, l, q = { y: -26, x: 0, on: 0 }, b = { y: 0, on: 0 }, i;
    near(S, 1.15); k.play(L, 'guard', 0.3, 0, 2); k.play(A, 'walk'); k.go(A, L.x - d * 52, 0.34, k.eLin); s('plash', 0.7, 0.6); yield 0.36; x = L.x; k.play(A, 'lk_drop', 0.2, 0, 0); k.play(L, 'tell_G', 0.3, 0, 3); near(S, 1.3, x - d * 24); s('silence', 1, 1); yield 0.4;
    S.fx.front.push(function (g, ox, fy) { var y; if (q.on) for (y = 0; y < 26; y++) if (q.y - y < 0) { rect(g, INK, q.x - ox - 1.5, fy + q.y - y, 4, 1); rect(g, y > 20 ? P7.wood[4] : y === 20 ? B4 : B5, q.x - ox - (y === 20 ? 2.5 : 0.5), fy + q.y - y, y === 20 ? 6 : 2, 1); }
      if (b.on) for (y = 0; y < b.y; y++) { rect(g, INK, x - ox + d * 1 - 1.5, fy - y, 4, 1); rect(g, B5, x - ox + d * 1 - 0.5, fy - y, b.y - y < 4 ? 1 : 2, 1); } });
    q.x = A.x + d * 16; q.on = 1; k.play(A, 'lk_drop', 0.9, 1, 3); s('draw', 0.5, 0.5); tw(q, 'y', 30, 0.3, 'in'); yield 0.22; s('plash', 0.8, 1); W.splash(S, q.x, 8, 90); k.ring(q.x, 1, 30, 0.2, 0.6, B5, 2); yield 0.3; q.on = 0;      // open hands. He does not believe them, and guards
    l = W.twin(S, L); k.hit.hush(0.8, 0.3); k.play(l, 'catch', 0.3, 0, 1); s('lock', 1.4, 0.7); s('tick', 0.6); yield 0.3; k.play(l, 'tell_S', 0.24, 0, 3); s('draw', 0.7, 0.8); yield 0.24; k.play(L, 'guard', 0.3, 0, 0); s('tick', 0.45); yield 0.22;       // it is his reflection's now, and it turns to him
    k.cut(l, 'thrust', 0.06); yield 0.06; b.on = 1; tw(b, 'y', 58, 0.05, 'out'); s('cut_big', 0.5); s('splash', 0.7); W.splash(S, x, 26, 240); c.pow = 1.18; land(c, S, d); s('final_blow', 0.7, 0.8); k.play(L, 'bentback', 0.14, 0, 1); k.lift(L, -8, 0.08); k.hold(0.2); k.kick(0, -9); near(S, 1.05, x - d * 20); yield 0.5;      // from under his feet
    tw(b, 'y', 0, 0.2, 'in'); k.lift(L, 0, 0.16, k.eIn); k.play(L, 'gutted', 0.3); s('yank', 0.6, 0.6); yield 0.24; b.on = 0; W.untwin(S, L); k.play(A, 'stand'); yield* turnOver(S, x);
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
