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

  // ================================================================ the water
  var TEX = null, OC = null, OG = null;
  // the white from below, standing up: long wet strokes that run down in it
  function tex() { return TEX || (TEX = K.sheets(128, 170, function (x, y, v) { var c = x >> 1, l = 18 + K.h(c, 3, 5) * 46, n = M.floor((y + K.h(c, 4, 5) * 90 + v * 13) / l), q = K.h(c, n, 6 + v % 2), f = K.fl(x + v * 19, y), b = 170 - y; q -= b < 26 ? 0.1 : 0; return f < 0.03 ? -1 : q > 0.93 ? 0 : q > 0.84 ? 2 : q > 0.72 ? 4 : f < 0.14 ? 4 : q > 0.36 ? 5 : 6; })); }
  W.of = function (S) { return S.lw || (S.lw = { walls: [], hands: [], one: null }); };
  W.open = function (S) { var w = W.of(S); w.walls.length = w.hands.length = 0; w.one = null; S.fx.back.push(function (g, ox, fy) { walls(w, g, ox, fy, 'b'); }); S.fx.front.push(function (g, ox, fy) { W.front(w, g, ox, fy); }); return w; };
  W.front = function (w, g, ox, fy) { walls(w, g, ox, fy, 'f'); hands(w, g, ox, fy); if (w.one) rect(g, B5, w.one.x - ox - 1, fy + w.one.y - 6, 2, 7); };
  W.shut = function (S) { var w = W.of(S), o = S.o; w.walls.length = w.hands.length = 0; w.one = null; R.Leak.back(S, 'p'); R.Leak.back(S, 'r'); S.P.under = S.V.under = false; tw(o, 'noP', 0, 0); tw(o, 'noR', 0, 0); o.late = o.cutK = o.rough = 0; };
  // a wall of water from x0 to x1. h its height, k how much of it stands (tween that), f(u) its outline, z 'b' behind the bodies, 'f' before them
  W.wall = function (S, x0, x1, h, z, f) { var q = { x0: x0, x1: x1, h: h, k: 0, z: z || 'b', f: f || function (u) { return M.pow(M.sin(u * PI), 0.6); }, s: M.random() * 128 | 0, thin: 0 }; W.of(S).walls.push(q); return q; };
  W.wave = function (S, x, w, p) { R.Leak.ring(x, p * 0.42); };
  W.splash = function (S, x, n, up, d) { R.Leak.splash(x, M.ceil(n * 0.7), up / 170, d); };
  // a single drop out of the vault, heard before it falls
  W.drop = function (S, x, sec, y0) { var w = W.of(S), q = w.one = { x: x, y: y0 || -170 }; tw(q, 'y', 0, sec || 0.34, 'in'); return q; };
  function S0() { return M.floor(R.Engine.time * 9) % 97; }
  function walls(w, g, ox, fy, z) {
    var i, q, x, u, h, T = tex(), v = R.Grit.beat() % 3, c, X, m = K.HUES[ST.k > 0.6 ? ST.hue : 0], n;
    for (i = 0; i < w.walls.length; i++) { q = w.walls[i]; if (q.z !== z || q.k <= 0.01) continue; c = T[v].get(ST.k > 0.6 ? ST.hue : 0);
      for (x = M.ceil(M.max(ox, M.min(q.x0, q.x1))), X = M.min(ox + 180, M.max(q.x0, q.x1)); x < X; x++) { u = (x - q.x0) / (q.x1 - q.x0); h = q.h * q.k * q.f(u); if (h < 1) continue; n = K.big(x * 1.7 + q.s, S0() * 31, 7); h = M.min(168, h * (0.78 + 0.4 * n)); if (q.thin && K.fl(x * 5 + q.s, 7 + v) < q.thin) continue;
        g.drawImage(c, (x + q.s) & 127, 170 - h, 1, h, M.round(x - ox), fy - h, 1, h); rect(g, INK, x - ox, fy - h - 1, 1, 2); rect(g, m[6], x - ox, fy - h + 1, 1, 3); if (n > 0.76 && x & 1) rect(g, m[6], x - ox, fy - h - 6 - n * 9, 1, 3); } }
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

  function add(cell, id, who, flags, fn) { F.add('leak', cell, id, who, flags, function* (c, A, L, d, S) { var w = W.open(S); S.o.late = cell.length < 2 ? 0.13 : 0; try { yield* fn(c, A, L, d, S, w); } finally { W.shut(S); } }); }
  function boom(p, v) { s('big_bell', p || 0.45, v || 0.7); s('tide', 0.6, 0.6); }
  function wet(a, S, n, up) { s('splash', 0.7 + M.random() * 0.2, 0.8); W.splash(S, a.x, n || 14, up || 130); S.kit.ring(a.x, 1, 34, 0.2, 0.5, B5, 3); }
  // down on the water, and along it on his back or on his heels
  function* plane(S, a, to, t, low) { var k = S.kit, x0 = a.x, n = M.max(3, M.round(t / 0.05)), i, d = H.sgn(to - x0); k.go(a, to, t, k.eOut); for (i = 0; i < n; i++) { W.splash(S, a.x + d * 8, low ? 4 : 2, 90 - i * 6, d); W.wave(S, a.x + d * 6, 4, 1.6); if (i % 2 === 0) s('plash', 0.7 + i * 0.05, 0.4); yield t / n; } }

  // ================================================================ STRIKE against his FEINT

  // You plough the water open; he drops into the furrow to his chest; you cut along it, and the two walls shut and spit him out
  add('S', 'furrow', 'p', 'h', function* (c, A, L, d, S, w) {
    var k = S.kit, x0, e, f, a, b, i;
    near(S, 1.05); k.play(A, 'tell_S', 0.18, 0, 3); k.play(L, 'tell_F', 0.18, 0, 3); k.go(A, A.x - d * 24, 0.2, k.eOut); s('plash', 0.6, 0.7); yield 0.2;
    k.cut(L, 'thrust', 0.16); k.go(L, L.x - d * 8, 0.16, k.eIn); s('whoosh_f', 0.7, 0.6); x0 = A.x - d * 6; e = L.x; f = { x: x0 };      // his lie goes into spray
    function edge(u, q) { var y = (f.x - (x0 + (q.x1 - q.x0) * u)) * d; return y < 0 ? 0 : y < 7 ? y / 11 : M.min(1, 0.62 + y / 90); }
    a = W.wall(S, x0, e + d * 60, 64, 'b', function (u) { return edge(u, a); }); b = W.wall(S, x0, e + d * 60, 9, 'f', function (u) { return edge(u, b); }); a.k = b.k = 1; b.thin = 0.25;
    k.play(A, 'sprint'); A.trail = 0.2; k.go(A, e - d * 50, 0.3, k.eIn); tw(f, 'x', e + d * 58, 0.36, 'in'); s('dash', 0.6); s('tide', 1.5, 0.9); for (i = 0; i < 6; i++) { W.splash(S, f.x, 5, 150, d); s('splash', 0.9 + i * 0.08, 0.5); yield 0.05; }
    k.lift(L, 25, 0.12, k.eIn); k.play(L, 'swept', 0.12); s('water_rise', 1.4, 0.8); W.splash(S, e, 10, 120); k.shake(2); yield 0.06; near(S, 1.2); k.play(A, 'tell_S', 0.08, 2, 3); k.play(L, 'tell_G', 0.12, 0, 1); yield 0.1;      // nothing under him
    k.hold(0.05); k.cut(A, 'slash2', 0.07); k.go(A, e - d * 27, 0.07, k.eIn); yield 0.07; k.line(x0, -12, e + d * 74, -16, 6, 0.24, B4); land(c, S, d); k.play(L, 'hit', 0.2, 1, 1); s('cut_big', 0.7, 0.8); yield 0.1;
    tw(a, 'h', 92, 0.1, 'out'); yield 0.1; k.play(A, 'flip', 0.34, 1, 5); k.hop(A, A.x - d * 26, 20, 0.34); tw(a, 'k', 0, 0.14, 'in'); tw(b, 'k', 0, 0.12, 'in'); yield 0.1;      // shut
    s('slam', 0.6); boom(0.42, 0.8); s('splash', 0.45); i = W.wall(S, e - 17, e + 17, 128, 'b'); i.k = 0.2; tw(i, 'k', 1, 0.1, 'out'); W.splash(S, e, 40, 260, d * 0.4); W.wave(S, e, 9, 5); k.shake(5); k.kick(0, -8); near(S, 1); k.play(L, 'launch', 0.4, 0, 4); k.hop(L, e + d * 40, 70, 0.5); L.trail = 0.3; yield 0.1; tw(i, 'k', 0, 0.34, 'in'); yield 0.36;
    H.ground(L, k); k.play(L, 'slam', 0, 1); wet(L, S, 18, 150); k.shake(2); S.go(S.mid + d * 16); yield* plane(S, L, L.x + d * 22, 0.3, true); k.play(A, 'land', 0.2); k.play(L, 'tumble', 0.3, 2, 4); yield 0.14;
  });

  // You stand still. Your reflection does not: it draws, goes through his, and only then does the cut open up here
  add('S', 'stillness', 'p', '', function* (c, A, L, d, S, w) {
    var k = S.kit, a, l, x, m; m = (A.x + L.x) / 2;
    near(S, 1.05, m); k.play(A, 'stand'); s('plash', 0.8, 0.5); k.play(L, 'tell_F', 0.14, 0, 3); k.go(L, L.x - d * 20, 0.14, k.eIO); yield 0.16; k.cut(L, 'thrust', 0.1); yield 0.1; k.play(L, 'tell_F', 0.1, 0, 2); k.go(L, L.x + d * 18, 0.12); yield 0.12; k.play(L, 'tell_S', 0.12, 0, 2); k.go(L, L.x - d * 8, 0.14); yield 0.12;      // three lies, for one who does not move
    a = W.twin(S, A); l = W.twin(S, L); k.hit.hush(0.5, 0.4); s('silence', 1, 0.8); s('draw', 0.6, 0.6); k.play(a, 'iaidraw', 0.24, 0, 1); k.play(L, 'guard', 0.3, 0, 0); k.play(l, 'guard', 0.3, 0, 0); yield 0.3;      // his mask goes down: what is that one doing?
    x = L.x; k.cut(a, 'iaidraw', 0.05); a.trail = 0; k.go(a, x + d * 27, 0.06, k.eLin); yield 0.05; k.line(x - d * 80, 22, x + d * 70, 30, 9, 0.4, INK, INK); s('cut_big', 0.5, 0.9); s('screen_cut', 0.6, 0.7); W.wave(S, x, 12, -2.6); k.hold(0.06); k.play(l, 'gutted', 0.2); gone(S, L, 0.5, 0.2); yield 0.2;      // under him
    k.play(L, 'lookhands7', 0.3, 0, 1); s('tick', 0.5); yield 0.2; k.line(x - d * 40, -22, x + d * 40, -30, 6, 0.24, B5); land(c, S, d); s('cut_big', 0.9); k.play(L, 'launch', 0.4, 0, 3); k.hop(L, x + d * 34, 22, 0.36); k.play(l, 'launch', 0.4, 0, 3); k.hop(l, x + d * 34, 22, 0.36); W.splash(S, x, 16, 170, d * 0.6); near(S, 1); yield 0.2;
    k.play(a, 'land', 0.2); k.go(a, A.x, 0.3, k.eIO); a.flip = d < 0; k.play(A, 'sheathe7', 0.4, 1, 3); s('sheathe', 0.8, 0.7); yield 0.18; H.ground(L, k); H.ground(l, k); k.play(L, 'tumble', 0.4, 1, 4); k.play(l, 'tumble', 0.4, 1, 4); wet(L, S, 12); yield 0.14; W.untwin(S, L); k.play(a, 'sheathe7', 0.2, 3, 4); yield 0.2; W.untwin(S, A); k.play(A, 'stand'); yield 0.16;
  });

  // ================================================================ GUARD against his STRIKE

  // You stamp the water up between you. It stands like glass, and his sword stays in it. You come through
  add('G', 'pane', 'p', 'h', function* (c, A, L, d, S, w) {
    var k = S.kit, x, q, i;
    near(S, 1.1); k.play(A, 'tell_G', 0.2, 0, 2); k.play(L, 'tell_S', 0.2, 0, 3); k.go(L, A.x + d * 62, 0.2, k.eIO); yield 0.2; k.cut(L, 'strike', 0.2); k.go(L, A.x + d * 45, 0.18, k.eIn); s('swing', 0.6); yield 0.07;
    k.play(A, 'press', 0.08, 0, 1); x = A.x + d * 21; q = W.wall(S, x - 8, x + 9, 96, 'f', function (u) { return M.pow(M.sin(u * PI), 0.25); }); tw(q, 'k', 1, 0.09, 'out'); s('splash', 0.45); s('water_rise', 1.2); W.splash(S, x, 26, 230); W.wave(S, x, 10, 4); k.shake(3); yield 0.12;
    k.play(L, 'lock', 0.1); k.halt(L); L.x = L.px = A.x + d * 54; k.hold(0.08); s('clash_g', 0.4, 0.8); s('silence', 1, 0.9); q.k = 1; near(S, 1.35, x); for (i = 0; i < 3; i++) { L.hurt = 0.05; k.go(L, L.x + d * (i & 1 ? -3 : 3), 0.09, k.eIO); s('yank', 0.7 + i * 0.12, 0.5); s('plash', 0.5, 0.4); W.splash(S, x, 3, 60); yield 0.11; }      // it is in, and the water does not give it back
    k.play(A, 'tell_F', 0.14, 0, 2); k.go(A, A.x - d * 10, 0.14); yield 0.16; k.cut(A, 'thrust', 0.06); k.go(A, L.x - d * 29, 0.07, k.eIn); A.trail = 0.2; yield 0.06;
    q.thin = 0.5; tw(q, 'x1', x + d * 60 + 9, 0.16, 'out'); tw(q, 'x0', x + d * 20 - 8, 0.16, 'out'); tw(q, 'k', 0, 0.24, 'in'); L.haste = 1; land(c, S, d); W.splash(S, x, 46, 300, d * 1.5, -34); s('glass_storm', 0.6, 0.5); s('splash', 0.6); k.kick(d * 6, 0); near(S, 1); k.play(L, 'launch', 0.36, 0, 4); L.trail = 0.3; k.hop(L, L.x + d * 46, 18, 0.34); yield 0.34;      // and you with it
    H.ground(L, k); k.play(L, 'skid', 0.3); wet(L, S, 10); S.go(S.mid + d * 14); yield* plane(S, L, L.x + d * 22, 0.3); k.play(L, 'kneel', 0.14); k.play(A, 'land', 0.24); yield 0.2;
  });

  // You take his cut, and stamp. The ring runs out, breaks the legs of his reflection, and he has nothing to stand on
  add('G', 'legs', 'p', '', function* (c, A, L, d, S, w) {
    var k = S.kit, l, x, q;
    near(S, 1.15); k.play(A, 'tell_G', 0.14, 0, 2); k.play(L, 'tell_S', 0.16, 0, 3); yield 0.16; k.cut(L, 'strike', 0.12); k.go(L, A.x + d * 43, 0.12, k.eIn); yield 0.12; k.play(A, 'deflect', 0.3, 0, 2); k.arc(L, 0, 34, 0); H.clang(S, A.x + d * 17, -32, 0.7); s('clash_g', 0.7); k.go(A, A.x - d * 6, 0.12); W.splash(S, A.x - d * 8, 8, 90, -d); yield 0.16;
    k.play(A, 'axe', 0.18, 0, 2); yield 0.12; x = A.x + d * 8; s('stone', 0.4, 0.9); boom(0.5, 0.5); s('splash', 0.5); k.shake(3); k.kick(0, 5); W.splash(S, x, 16, 150); q = { i: 0 }; S.o.rough = 0.9; k.ring(x, 3, 96, 0.24, 0.5, INK, 6); k.ring(x, 5, 60, 0.24, 0.5, INK, 4); l = W.twin(S, L); k.play(L, 'tell_S', 0.24, 0, 2); k.play(l, 'tell_S', 0.24, 0, 2); near(S, 1.05); for (q.i = 0; q.i < 4; q.i++) { W.wave(S, x + d * (8 + q.i * 10), 3, 4.5); W.splash(S, x + d * (8 + q.i * 10), 6, 130); s('splash', 0.7 + q.i * 0.12, 0.6); yield 0.05; } S.o.rough = 0;
    gone(S, L, 1, 0.14, 'out'); s('glass_storm', 1.4, 0.4); s('crack', 0.7, 0.7); k.play(l, 'undone', 0.3, 0, 1); W.splash(S, L.x, 12, 110); yield 0.08;      // below him: first it, then he
    k.play(L, 'sinking', 0.2); s('plash', 0.5, 0.8); k.lift(L, 11, 0.16, k.eIn); yield 0.18; k.cut(A, 'knee', 0.1); k.go(A, L.x - d * 27, 0.1, k.eIn); yield 0.1;
    land(c, S, d); L.y = 0; k.ring(L.x - d * 6, -24, 26, 1, 0.18, 23, 4); s('shove', 0.8); k.play(L, 'bentback', 0.14, 0, 1); k.hop(L, L.x + d * 16, 10, 0.2); yield 0.2; H.ground(L, k); k.play(L, 'slam', 0, 1); wet(L, S, 16, 150); W.untwin(S, L); k.play(A, 'land', 0.2); yield* plane(S, L, L.x + d * 26, 0.3, true); k.play(L, 'tumble', 0.3, 2, 4); yield 0.2;
  });

  // ================================================================ FEINT against his GUARD

  // You let yourself fall through the line. He guards the place where you were. You are his reflection now, and it has him by the feet
  add('F', 'below', 'p', 'h', function* (c, A, L, d, S, w) {
    var k = S.kit, a, x = L.x, h, q;
    near(S, 1.1); k.play(L, 'guard', 0.24, 0, 2); k.play(A, 'leap', 0.1); s('leap', 1.1, 0.7); k.hop(A, x - d * 40, 40, 0.34); k.play(L, 'tell_G', 0.3, 0, 3); yield 0.14; k.pose(A, 'tell_S', 3); yield 0.2;
    k.play(A, 'undone', 0.2, 0, 1); k.lift(A, 50, 0.2, k.eIn); s('splash', 0.7); W.splash(S, A.x, 24, 190); k.ring(A.x, 1, 40, 0.2, 0.5, B5, 3); yield 0.2; H.ground(A, k); s('silence', 1, 0.7);      // it closes over your hood
    a = W.twin(S, A); A.hidden = true; S.o.noP = 1; gone(S, A, 0, 0.3); k.play(a, 'stalk'); a.flip = d < 0; k.go(a, x - d * 13, 0.44, k.eIO); near(S, 1.2, x - d * 10); gone(S, L, 1, 0.4, 'in'); for (q = 0; q < 4; q++) { W.wave(S, a.x, 3, 1); s('plash', 0.5 + q * 0.06, 0.35); yield 0.11; }      // under the water somebody walks to him, on the other side of the floor
    k.play(L, 'guard', 0.2, 2, 3); s('tick', 0.6); yield 0.16; L.flip = d < 0; s('tick', 0.5); yield 0.14; L.flip = d > 0;                // he looks before him, behind him. Not down
    h = W.hands(S, x); k.play(a, 'lk_take', 0.24, 0, 2); tw(h, 'k', 1, 0.1, 'out'); s('splash', 1.2, 0.6); yield 0.12; tw(h, 'c', 1, 0.05); s('yank', 0.5); k.hold(0.08); k.shake(2); near(S, 1.3, x); yield 0.08;
    k.play(L, 'sinking', 0.14); k.lift(L, 34, 0.14, k.eIn); tw(h, 'k', 0, 0.1); W.splash(S, x, 26, 190); s('tide', 1.4, 0.8); boom(0.5, 0.6); yield 0.2;
    W.untwin(S, A); A.x = A.px = x - d * 13; A.flip = d < 0; A.y = 40; A.hidden = false; k.cut(A, 'uppercut', 0.1); k.lift(A, -26, 0.13, k.eOut); s('water_rise', 1.6); yield 0.09; q = W.wall(S, x - 24, x + 20, 130, 'b'); tw(q, 'k', 1, 0.09, 'out');      // and up again, both, you first
    S.st.top = 'p'; land(c, S, d); gone(S, L, 0, 0.2); L.y = -14; W.splash(S, x, 44, 300, d * 0.4); s('splash', 0.45); k.kick(0, -10); near(S, 1); k.play(L, 'launch', 0.5, 0, 4); L.trail = 0.4; k.hop(L, x + d * 40, 74, 0.5); yield 0.16; k.lift(A, 0, 0.26, k.eIn); A.land = 'land'; tw(q, 'k', 0, 0.3, 'in'); yield 0.34;
    H.ground(L, k); k.play(L, 'slam', 0, 1); wet(L, S, 20, 170); k.shake(3); S.go(S.mid + d * 14); yield* plane(S, L, L.x + d * 16, 0.24, true); k.play(L, 'tumble', 0.3, 2, 4); yield 0.2;
  });

  // Footsteps run at him over the water, and nobody is in them. He guards those. You never went with them
  add('F', 'steps', 'p', '', function* (c, A, L, d, S, w) {
    var k = S.kit, q, x = L.x, x0 = A.x, i, n;
    near(S, 1.1); k.play(L, 'guard', 0.2, 0, 1); k.play(A, 'heave', 0.2, 0, 2); yield 0.1; q = W.wall(S, x0 - 20, x0 + 20, 58, 'f'); tw(q, 'k', 1, 0.12, 'out'); s('splash', 0.7); W.splash(S, x0, 20, 170); yield 0.14; A.hidden = true; tw(q, 'k', 0, 0.2, 'in'); yield 0.16; k.play(L, 'guard', 0.2, 1, 2);      // a sheet of water, and behind it nobody
    s('silence', 1, 0.8); yield 0.16; for (i = 0; i < 6; i++) { n = x0 + d * (8 + i * (M.abs(x - x0) - 26) / 6); k.ring(n, 4 + (i & 1) * 2, 17, 0.26, 0.5, INK, 3); q = W.wall(S, n - 5, n + 5, 22 + i * 5, 'f'); tw(q, 'k', 1, 0.05, 'out'); w.walls.length > 4 && w.walls.shift(); tw(w.walls[w.walls.length - 2] || {}, 'k', 0, 0.16, 'in'); W.splash(S, n, 6 + i, 110 + i * 14, d); W.wave(S, n, 3, 1.6); s('splash', 1 + i * 0.09, 0.5 + i * 0.08); if (i === 2) k.play(L, 'tell_G', 0.2, 0, 3); if (i === 3) k.go(L, L.x + d * 4, 0.1); yield 0.13 - i * 0.012; }
    tw(q, 'x0', q.x0 + d * 20, 0.16); tw(q, 'k', 0, 0.24, 'in'); k.play(L, 'parry', 0.2); W.splash(S, x - d * 20, 22, 200, d); s('clash_g', 1.3, 0.6); s('splash', 0.9); k.shake(1.6); k.hold(0.04); yield 0.2; k.play(L, 'guard', 0.3, 0, 1); s('tick', 0.5); yield 0.1;        // steel on spray
    A.x = A.px = x + d * 27; A.flip = d > 0; A.hidden = false; A.y = 40; k.play(A, 'crouchland', 0.2, 2, 4); k.lift(A, 0, 0.2, k.eOut); W.wave(S, A.x, 5, 1.6); s('plash', 0.4, 0.5); near(S, 1.35, x + d * 8); yield 0.3; L.flip = d < 0; k.play(L, 'guard', 0.1, 0, 0); s('tick', 0.8); yield 0.1;       // you are already behind him
    S.st.top = 'p'; k.cut(A, 'hurl', 0.2); k.play(L, 'caught', 0.1, 1, 2); s('yank', 0.8); k.go(L, A.x - d * 14, 0.1); k.lift(L, -14, 0.1); yield 0.11; near(S, 1); k.lift(L, -44, 0.09); k.go(L, A.x + d * 8, 0.09); s('whoosh_s', 0.7); yield 0.09; A.flip = d < 0; land(c, S, d); k.play(L, 'flung'); L.trail = 0.3; k.hop(L, A.x + d * 50, 16, 0.26); yield 0.26;
    H.ground(L, k); k.play(L, 'slam', 0, 1); wet(L, S, 24, 200); s('slam', 0.7); W.wave(S, L.x, 9, 4); k.shake(3); S.go(S.mid + d * 20); yield* plane(S, L, L.x + d * 18, 0.26, true); k.play(L, 'tumble', 0.3, 2, 4); yield 0.2;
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
    l = d > 0 ? a : h; k.play(L, 'swept', 0.12); s('guard_break', 0.8); yield 0.1; k.cut(A, 'spin', 0.12); k.go(A, L.x - d * (A === P ? 28 : 40), 0.12, k.eIn); yield 0.12; k.line(m - d * 40, -20, m + d * 100, -40, 7, 0.26, B4); land(c, S, d); l.thin = 0.45; tw(l, 'k', 0, 0.36, 'in'); tw(l === a ? h : a, 'k', 0, 0.24, 'in'); W.splash(S, L.x + d * 12, 34, 260, d, -20); s('splash', 0.6); k.play(L, 'launch', 0.36, 0, 4); L.trail = 0.3; k.hop(L, L.x + d * 44, 24, 0.36); near(S, 1); yield 0.36;      // through him, and through his wing
    H.ground(L, k); wet(L, S); k.play(L, 'tumble', 0.34); yield* plane(S, L, L.x + d * 20, 0.28, true); k.play(A, 'land', 0.2); yield 0.14;
  }
  function wing(u) { return M.pow(1 - u, 0.6) * (0.5 + 0.5 * M.abs(M.cos(u * 8.4))) * (u < 0.06 ? 0.55 + u * 7.5 : 1); }
  add('SS', 'cross', 'x', '', cross);

  // Two guards, blade to blade, and nobody breathes. A drop is heard, and then it falls
  function* one(c, A, L, d, S, w, last) {
    var k = S.kit, m = (A.x + L.x) / 2, right = yes(S, c), l, a, P = S.P, V = S.V, e = H.sgn(V.x - P.x), q, r = A === P ? 30 : 42;
    near(S, 1.15, m); k.play(A, 'stalk'); k.play(L, 'stalk'); k.go(A, m - d * 40, 0.4, k.eIO); k.go(L, m + d * 40, 0.4, k.eIO); s('plash', 0.6, 0.5); yield 0.2; s('plash', 0.7, 0.4); yield 0.22; k.play(A, 'guard', 0.3, 0, 2); k.play(L, 'guard', 0.3, 0, 2); k.go(A, m - d * 31, 0.2, k.eIO); k.go(L, m + d * 31, 0.2, k.eIO); yield 0.24;
    s('bell', 1.7, 0.35); s('silence', 1, 1); k.hit.hush(0.9, 0.5); near(S, 1.35, m); k.cam.fast = 2; A.haste = L.haste = 0.02; yield 0.2; s('tick', 1.8, 0.7); yield 0.18;                    // heard. Then
    W.drop(S, m, 0.4, -170); yield 0.4; s('plash', 1.5, 1); s('bell', 0.9, 0.5); W.splash(S, m, 9, 100); W.wave(S, m, 4, 3); k.ring(m, 1, 90, 0.2, 0.8, B5, 3);
    if (right) {
      a = W.twin(S, P); l = W.twin(S, V); a.haste = l.haste = 0; yield 0.14; gone(S, P, 0.45, 0.1); gone(S, V, 0.45, 0.1); S.o.rough = 0.8; s('glass_clink', 0.6, 0.5); yield 0.2; S.o.rough = 0; gone(S, P, 0, 0.3, 'io'); gone(S, V, 1, 0.34, 'in'); near(S, 1.3, m + e * 10); s('crack', 0.5, 0.5); yield 0.36;         // the ring goes over both. Yours comes together again. His does not
      V.haste = 1; s('tick', 0.5); k.play(V, 'guard', 0.2, 0, 0); yield 0.26; c.fire(); deeper(S); s('slam', 0.45, 0.7); s('splash', 0.4); k.play(V, 'swept', 0.12); q = W.wall(S, V.x - 13, V.x + 13, 74, 'b'); tw(q, 'k', 1, 0.08, 'out'); W.splash(S, V.x, 30, 250); V.hurt = 0.1; k.kick(0, 12); near(S, 1.1, m); yield 0.14; tw(q, 'k', 0, 0.3, 'in'); k.play(V, last ? 'sinking' : 'guard', 0.4); yield 0.3;      // and he stands on nothing: straight down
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
    k.play(P, 'slide'); k.go(P, m + e * (right ? 12 : 40), 0.34, k.eLin); k.play(V, 'leap', 0.08); k.hop(V, m - e * 46, 46, 0.34); if (l) k.play(l, 'tell_F', 0.3, 2, 3); s('whoosh_f', 0.8); s('leap', 0.7, 0.6); for (i = 0; i < 3; i++) { W.splash(S, P.x + e * 8, 6, 110, e); if (i === 0) { yield 0.1; k.play(V, 'flip', 0.16, 2, 4); } else yield 0.05; } k.slash(m, -30, 28, 0.4, 1, 6, 0.7, 1); s('clash_f', 0.9, 0.7); yield 0.12;
    H.ground(P, k); H.ground(V, k); wet(V, S, 14, 120); P.flip = e > 0; V.flip = e < 0; k.play(P, 'land', 0.14); k.play(V, 'land', 0.14); P.skid = 0.1; yield 0.16;
    if (right) {
      k.play(P, 'stand'); k.play(V, 'guard', 0.3, 0, 0); k.hit.hush(0.6, 0.5); s('silence', 1, 1); near(S, 1.1, m); k.play(l, 'stand'); yield 0.34; s('tick', 0.6); l.flip = !l.flip; yield 0.2;       // under him there is nothing. It is still over there, and it looks at him
      x1 = l.x; x0 = V.x; k.play(V, 'swept', 0.1, 0, 0); s('string', 0.4, 0.9); q = { on: 1 }; S.fx.front.push(function (g, ox, fy) { if (!q.on) return; var X = M.min(V.x, l.x), Y = M.max(V.x, l.x); for (; X < Y; X += 2) { rect(g, INK, X - ox, fy - 3 + M.sin(X * 0.4 + S.st.clock * 30) * 1.2, 2, 4); rect(g, (X | 0) % 7 ? P7.cloth[4] : P7.cloth[3], X - ox, fy - 2 + M.sin(X * 0.4 + S.st.clock * 30) * 1.2, 2, 2); } });      // his scarf is tight between them, in the water
      k.play(l, 'heave', 0.16, 0, 1); V.hurt = 0.2; k.hold(0.05); yield 0.16; k.play(l, 'sprint'); l.flip = e < 0; k.go(l, x1 + e * 16, 0.5, k.eOut); s('yank', 0.5); s('tide', 1.3, 0.9); k.play(V, 'undone', 0.2); k.go(V, x1, 0.52, k.eLin); V.flip = e > 0; k.play(P, 'leap', 0.08); k.hop(P, m - e * 14, 46, 0.5); P.land = 'land'; near(S, 1, m); for (i = 0; i < 6; i++) { W.splash(S, V.x - e * 6, 7, 120 + i * 14, -e * 0.4); W.wave(S, V.x, 5, 2.4); s('splash', 0.7 + i * 0.07, 0.6); yield 0.088; }      // it runs, and he comes behind on his back, right through under you
      q.on = 0; k.halt(V); V.x = x1; c.fire(); deeper(S); s('slam', 0.5); s('splash', 0.4); k.play(V, last ? 'sinking' : 'rise', 0.4); q.w = W.wall(S, x1 - 22, x1 + 22, 60, 'b'); tw(q.w, 'k', 1, 0.08, 'out'); W.splash(S, x1, 34, 240, e * 0.4); k.kick(e * 5, 6); yield 0.1; tw(q.w, 'k', 0, 0.34, 'in'); k.play(l, 'lk_take', 0.2, 1, 3); k.go(l, x1, 0.2, k.eIO); near(S, 1.1, m); yield 0.3; W.untwin(S, V); V.flip = e > 0; P.flip = e < 0; s('bell_far', 0.7, 0.5); yield 0.16; return;
    }
    if (!c.won) { k.play(P, 'sprint'); k.play(V, 'sprint'); P.flip = e > 0; V.flip = e < 0; k.go(P, m - e * 34, 0.3, k.eIO); k.go(V, m + e * 34, 0.3, k.eIO); yield 0.12; H.clang(S, m, -28, 0.9); c.fire(); yield 0.24; return; }
    // both turn, back again, and the one who loses looks at the water to see where the other is. It shows him: here
    k.play(L, 'guard', 0.2, 0, 0); s('tick', 0.7); near(S, 1.2, m); yield 0.16; k.play(A, 'dash'); A.trail = 0.2; A.flip = d > 0; k.go(A, L.x - d * 26, 0.36, k.eLin); s('dash', 0.8); for (i = 0; i < 4; i++) { W.splash(S, A.x, 6, 120, -d); yield 0.088; } k.play(A, 'low', 0.06, 0, 1); k.go(A, L.x - d * 32, 0.1); L.flip = d < 0; yield 0.05; A.flip = d < 0;
    k.cut(A, 'uppercut', 0.08); yield 0.08; q = W.wall(S, L.x - 14, L.x + 18, 90, 'b'); tw(q, 'k', 1, 0.08, 'out'); near(S, 1); land(c, S, d); W.splash(S, L.x, 30, 260, d * 0.7); s('splash', 0.5); k.play(L, 'launch', 0.5, 0, 4); L.trail = 0.3; k.hop(L, m + d * 40, 56, 0.5); yield 0.12; tw(q, 'k', 0, 0.3, 'in'); k.play(A, 'land', 0.3); yield 0.38;
    H.ground(L, k); k.play(L, 'slam', 0, 1); wet(L, S, 20, 160); k.shake(2); yield* plane(S, L, L.x + d * 14, 0.24, true); k.play(L, 'tumble', 0.3, 2, 4); yield 0.2;
  }
  add('FF', 'swap', 'x', '', swap);

  // ================================================================ THE LAST BLOW: the picture turns over
  // He goes under, whole. Then what was below is above, and he falls out of the water on to his knees, here
  function* turnOver(S, x) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, e = H.sgn(x - P.x) || 1, q, i, z = S.settle;
    k.halt(V); k.lift(V, 66, 0.3, k.eIn); W.splash(S, x, 30, 200); s('water_rise', 0.5); s('tide', 0.5, 0.8); k.ring(x, 1, 70, 0.2, 0.8, B5, 4); near(S, 1, (P.x + x) / 2); yield 0.34; V.hidden = true; H.ground(V, k); S.o.bubX = x; S.o.bubK = 0.8;
    k.play(P, 'stand'); s('silence', 1, 1); k.hit.hush(0.9, 0.3); yield 0.45; for (i = 0; i < 3; i++) { W.splash(S, x + i * 2, 2, 30); s('plash', 1.3 - i * 0.2, 0.4); yield 0.12; }      // nothing. Three bubbles
    S.o.bubK = 0; x = P.x + e * M.max(44, M.min(54, M.abs(x - P.x))); near(S, 1, (P.x + x) / 2);      // he may come up somewhere else: never on top of you, never far off
    s('whoosh_s', 0.35, 0.9); s('back', 0.5, 0.9); boom(0.3, 0.9); k.shake(3); tw(o, 'over', 1, 0.9, 'lin'); yield 0.45; s('big_bell', 1.6, 0.4); s('gust', 0.4, 0.8); yield 0.5;
    H.ground(V, k); V.x = V.px = x; V.flip = e > 0; V.y = 56; V.hidden = false; k.play(V, 'undone', 0.3); k.lift(V, -46, 0.2, k.eOut); q = W.wall(S, x - 24, x + 24, 104, 'b'); tw(q, 'k', 1, 0.12, 'out'); W.splash(S, x, 40, 260); s('splash', 0.6); s('water_rise', 1.2); yield 0.24; tw(q, 'k', 0, 0.3, 'in'); k.play(V, 'fall'); k.lift(V, 0, 0.2, k.eIn); yield 0.2; H.ground(V, k); k.play(V, 'kneel', 0.2); W.splash(S, x, 34, 200); W.wave(S, x, 12, 5); s('slam', 0.5); s('splash', 0.4); boom(0.4, 0.9); k.shake(6); k.kick(0, 12); k.hold(0.08); yield 0.7;      // out of the water, down on to his knees
    S.settle = function* () { S.settle = z; k.cam.hold = (P.x + V.x) / 2; k.cam.zf = 1.1; }; S.mid = (P.x + V.x) / 2;
  }
  function lastTie(fn) { return function* (c, A, L, d, S, w) { var r = yes(S, c); if (!r) { c.pow = 1.18; } yield* fn(c, A, L, d, S, w, true); if (!c.done) c.fire(); s('final_blow', 0.6, 0.8); yield* turnOver(S, S.V.x); }; }
  add('SS', 'cross_last', 'p', 'hz', lastTie(cross)); add('GG', 'onedrop_last', 'p', 'hz', lastTie(one)); add('FF', 'swap_last', 'p', 'hz', lastTie(swap));

  // You do not cut him. You cut the line he stands on, from one end of the picture to the other
  add('S', 'waterline', 'p', 'hz', function* (c, A, L, d, S, w) {
    var k = S.kit, m, l, q = { a: 0, x: 0 }, i, x;
    near(S, 1.1); k.play(A, 'tell_S', 0.2, 0, 2); k.play(L, 'tell_F', 0.2, 0, 3); yield 0.2; k.cut(L, 'thrust', 0.12); k.go(L, A.x + d * 48, 0.12, k.eIn); s('whoosh_f', 0.8); yield 0.1; k.play(A, 'low', 0.1, 0, 1); yield 0.1; k.cut(A, 'kick', 0.09); k.go(A, L.x - d * 30, 0.09); yield 0.09; s('shove', 0.8); k.ring(L.x - d * 6, -24, 24, 1, 0.16, 23, 3); k.play(L, 'skid', 0.3); k.go(L, L.x + d * 34, 0.3); W.splash(S, L.x, 10, 100, d); yield 0.3;      // room
    x = L.x; m = (A.x + x) / 2; k.play(L, 'guard', 0.3, 0, 0); near(S, 1.25, m); k.cam.fast = 3; k.play(A, 'iaidraw', 0.4, 0, 1); s('sheathe', 0.7, 0.8); s('silence', 1, 1); k.hit.hush(1, 0.3); yield 0.5; W.drop(S, m, 0.34); s('tick', 1.8, 0.6); yield 0.36; s('plash', 1.4, 0.8);
    k.cut(A, 'iaidraw', 0.04); k.go(A, A.x + d * 20, 0.05, k.eLin); A.trail = 0.1; near(S, 1, m); yield 0.04; S.fx.front.push(function (g, ox, fy) { var u, y, h; if (q.a <= 0) return; for (u = 0; u < 180; u++) { h = 5 * q.a * (0.6 + 0.8 * K.fl(u * 3, R.Grit.beat() * 7)); if ((u - (A.x - ox)) * d > q.x) continue; rect(g, B5, u, fy - h / 2, 1, h); } });
    q.a = 1; tw(q, 'x', 400, 0.1, 'lin'); s('cut_big', 0.4); s('screen_cut', 0.5); s('final_blow', 0.6, 0.7); k.hold(0.16); l = W.twin(S, L); l.haste = 0; yield 0.12;      // white, and as wide as the world
    k.go(l, x + d * 26, 0.5, k.eIO); s('stone', 0.4, 0.7); s('tick', 0.5); yield 0.3; k.play(L, 'lookhands7', 0.3, 0, 1); yield 0.24; c.pow = 1.18; land(c, S, d); k.play(L, 'sinking', 0.3); gone(S, L, 1, 0.3); W.splash(S, x, 24, 190); boom(0.4); tw(q, 'a', 0, 0.4); yield 0.24; W.untwin(S, L); yield* turnOver(S, x);        // his other half slides off from under him
  });

  // He puts everything into it. You turn it down by a hand's width, and it goes into the one below
  add('G', 'ownpoint', 'p', 'hz', function* (c, A, L, d, S, w) {
    var k = S.kit, x, l, q = { on: 0, y: 0 }, i, bx;
    near(S, 1); k.play(A, 'tell_G', 0.3, 0, 2); k.play(L, 'leap', 0.12); s('leap', 0.5); W.splash(S, L.x, 18, 150); L.trail = 0.4; k.hop(L, A.x + d * 46, 84, 0.56); yield 0.2; k.play(L, 'air', 0.2, 0, 1); s('gust', 0.7, 0.7); yield 0.16; k.cut(L, 'strike', 0.2); yield 0.2;
    H.ground(L, k); L.x = L.px = A.x + d * 46; k.play(A, 'deflect', 0.2, 0, 2); k.play(L, 'lock'); H.clang(S, A.x + d * 20, -34, 1.2); s('clang', 0.5); boom(0.5, 0.7); W.splash(S, L.x, 22, 200); W.splash(S, A.x, 16, 160); W.wave(S, L.x, 10, 4); k.shake(5); k.hold(0.1); yield 0.14; x = L.x; bx = x - d * 15; near(S, 1.45, x - d * 14); for (i = 0; i < 3; i++) { k.spark(A.x + d * 20, -32, 5, -PI / 2, 2, 160, 23, 22); s('clash_g', 0.5 + i * 0.05, 0.4); k.go(A, A.x - d * 2, 0.1); yield 0.11; }
    l = W.twin(S, L); l.haste = 0.02; k.play(A, 'parry', 0.14, 1, 2); k.play(L, 'low', 0.12, 1, 1); s('swing', 0.8); yield 0.08; k.play(L, 'sinking', 0.2, 0, 1); s('splash', 0.9); W.splash(S, bx, 14, 130); q.on = 1; tw(q, 'y', 1, 0.05); yield 0.05;      // down: through the line, to the hilt
    S.fx.front.push(function (g, ox, fy) { if (!q.on) return; for (var y = -14; y < 0; y++) { rect(g, INK, bx - ox - 1.5, fy + y, 3, 1); rect(g, B5, bx - ox - 0.5, fy + y, 1.5, 1); } });
    l.haste = 1; k.play(l, 'gutted', 0.2); l.hurt = 0.2; s('hit', 0.6); s('deathblow', 0.6, 0.6); k.hold(0.14); k.shake(3); s('silence', 1, 1); k.hit.hush(0.8, 0.3); yield 0.34; gone(S, L, 0.4, 0.5); s('tick', 0.5); k.play(L, 'gutted', 0.5, 0, 1); yield 0.3;      // it folds. He looks at it. He understands
    near(S, 1.1); c.pow = 1.18; land(c, S, d); k.play(L, 'gutted', 0.2); s('cut_big', 0.5); W.splash(S, x, 26, 220); gone(S, L, 1, 0.3); q.on = 0; yield 0.36; W.untwin(S, L); k.play(A, 'land', 0.3); yield* turnOver(S, x);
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
