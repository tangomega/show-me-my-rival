// SHOW ME MY RIVAL 2.0 - the Leak: how he comes in, the blows he wins there, and how you lose. See v2/LOOK.md, leak_place.js (the mirror, the light, the reflections).
// A = him, L = you, d the way from him to you. One idea each; the sentence above a move says it. Everything happens twice: above the water and below it.
//   own(a)    the reflection of a goes its own way: an actor (R.Leak.own). bound(a): it is only a reflection again
//   jet, plunge, drops, poke    walls and spouts of water (a height for each unit of the way), drops, waves on the line. All of it is seen above, white, and once more below, black
//   more      lists of f(p) drawn over the finished place while a move runs
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, G = R.Grit, Q = R.Pal.R7, INK = Q.night[0], ID = 'leak', sfx = H.sfx;
  var S, k, st, cam, o, T = 0, more = [], tiltT = 0, tiltV = 4;
  function rnd(a, b) { return a + M.random() * (b - a); }

  // ================================================================ the water: J the spouts
  var X0 = -60, N = 480, J = new Float32Array(N), JV = new Float32Array(N), LEAN = 0.5, LN = 0.5, DN = 120, D = [], di = 0, wt = 0, calm = true;
  while (D.length < DN) D.push({ on: false, x: 0, y: 0, vx: 0, vy: 0, s: 1 });
  function poke(x, v) { R.Leak.ring(x, v / 130); }
  function drops(x, n, v, dir, spread, w) { var q, a; while (n-- > 0) { q = D[di = (di + 1) % DN]; a = (dir === undefined ? -PI / 2 : dir) + (M.random() - 0.5) * (spread || 1.2); q.on = true; q.x = x + rnd(-1, 1) * (w || 3); q.y = -1; q.vx = M.cos(a) * v * rnd(0.4, 1); q.vy = M.sin(a) * v * rnd(0.4, 1); q.s = M.random() < 0.4 ? 2 : 1; } calm = false; }
  function jet(x, w, v) { var i, c = M.round(x) - X0, u, h;      // water that is up already gets no second push: no needles
    for (i = -w; i <= w; i++) { if (c + i < 1 || c + i >= N) continue; u = 1 - M.abs(i) / (w + 1); h = v * M.pow(u, 0.24) * (0.74 + 0.42 * G.kit.big(c + i, M.floor(T * 30) * 5, 4)); JV[c + i] = M.max(JV[c + i], M.sqrt(M.max(0, h * h - 1280 * J[c + i]))); J[c + i] = M.max(J[c + i], 0.1); } calm = false; }
  function plunge(x, big) { jet(x, 6 + big * 12 | 0, 110 + 150 * big); poke(x, -140 - 220 * big); drops(x, 6 + 16 * big | 0, 120 + 130 * big, -PI / 2, 1.7, 8); }
  function flow(dt) {
    var i, q, live = 0;
    for (i = 0; i < N; i++) if (J[i] > 0) { JV[i] += ((J[M.max(0, i - 4)] + J[M.min(N - 1, i + 4)]) / 2 - J[i]) * (JV[i] > 0 ? 45 : 8) * dt - (JV[i] > 0 ? 640 : 380 + 520 * G.h(i / 6 | 0, 5, 48)) * dt; J[i] += JV[i] * dt; if (J[i] <= 0) { J[i] = 0; JV[i] = 0; if (i % 7 === 0) poke(i + X0, -20); } live = 1; }
    for (i = 0; i < DN; i++) { q = D[i]; if (!q.on) continue; live = 1; q.vy += 440 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > 0) { q.on = false; if (q.s > 1) poke(q.x, -14); } }
    if (!live) calm = true;
  }
  function tall(x) { var i = x - X0; return i < 1 || i > N - 2 ? 0 : (J[i - 1] + J[i] * 2 + J[i + 1]) / 4; }
  function apart(x) { var i = x - X0; return i < 0 || i >= N || JV[i] > 40 ? 0 : (40 - JV[i]) / 420; }      // it falls to pieces, it does not shrink
  function water(p) {
    var K = p.K, g = p.g, m = p.m, fy = p.fy, x, i, n, q; if (calm) return; LN += (LEAN - LN) * 0.2;
    R.Leak.sea(p, tall, LN, apart);
    for (i = 0; i < DN; i++) { q = D[i]; if (!q.on) continue; x = q.x - p.cx; n = H.cl(M.abs(q.vy) * 0.02, 1, 5); K.fill(g, m[6], x, fy + q.y, q.s, n); K.fill(g, INK, x, fy - q.y * 0.9, q.s, n); }
  }

  // ================================================================ bodies that the place does not draw: turned, or the right way up under the water
  var O1 = null, UP = 130;
  function show(a, clock) {                                           // a alone on O1, his feet at row UP, his x in the middle of it
    if (!O1) { O1 = document.createElement('canvas'); O1.width = 360; O1.height = UP * 4; O1 = O1.getContext('2d'); O1.imageSmoothingEnabled = false; }
    O1.setTransform(1, 0, 0, 1, 0, 0); O1.clearRect(0, 0, 360, UP * 4); O1.setTransform(2, 0, 0, 2, 0, 0); R.Art.live7(O1, a, 90, UP, clock, 0, 0); return O1.canvas;
  }
  function depth(a) { var T = a === S.P ? [3, 11, 19, 28, 28] : [6, 18, 31, 44, 44], q = a === S.P ? o.sinkP : o.sinkR, i = M.floor(q); return T[i] + (T[i + 1] - T[i]) * (q - i); }      // as leak_place.js has it
  function wob(n, t, amp) { return M.round((M.sin(n * 0.21 - t * 5) + M.sin(n * 0.07 + t * 2.3) * 1.3) * amp * H.cl(n / 26, 0.15, 1)); }
  // rows of a below the waterline. flip: hanging from it by the feet, else upright, feet a.y under it
  function sunk(p, a, flip, amp) { var c = show(a, st.clock), n, r, X = a.x - p.ex - 90; for (n = 2; n < 118; n++) { r = flip ? UP - n - a.y : UP + n - a.y; if (r < 0 || r >= UP * 2) continue; p.g.drawImage(c, 0, M.round(r) * 2, 360, 2, X + wob(n, p.t, amp || 0.8), p.fy + n, 180, 1); } }
  function risen(p, a) { var g = p.g; g.save(); g.beginPath(); g.rect(0, -400, 180, p.fy + 400); g.clip(); g.drawImage(show(a, st.clock), 0, 0, 360, UP * 4, a.x - p.ex - 90, p.fy + a.y - UP, 180, UP * 2); g.restore(); }
  function paint(p) { var i, dt = p.t - wt; if (dt > 0 && dt < 0.2 && !calm) flow(dt); wt = p.t; if (more.length) p.ex = p.ex === undefined ? p.cx : p.ex; for (i = 0; i < more.length; i++) if (more[i].back) more[i](p); water(p); for (i = 0; i < more.length; i++) if (!more[i].back) more[i](p); }
  // the place's front() is followed by paint()
  G.place = (function (P) { return function (q) { if (q.id === ID) { var f = q.front; q.front = function (p) { if (f) f.call(q, p); paint(p); }; } return P(q); }; })(G.place);

  function own(a) { return R.Leak.own(S, a === S.P ? 'p' : 'r'); }
  function bound(a) { R.Leak.back(S, a === S.P ? 'p' : 'r'); }
  function tilt(v, sp) { tiltT = v ? M.max(v, R.Engine.H * 0.46 - S.floor) : 0; tiltV = sp || 4; }      // the eye looks down into the water: v rows
  function hook(dt) { T += dt; st.rise = (st.rise || 0) + (tiltT - (st.rise || 0)) * M.min(1, dt * tiltV); }
  function lend(s) { S = s; k = s.kit; st = s.st; cam = st.cam; o = s.o; T = 0; more.length = 0; tiltT = 0; }
  function eye(z, x, f) { cam.zf = z; cam.hold = x; cam.fast = f || 7; cam.look = 0; }
  function wide(a, b, f) { eye(H.cl(1 + (150 / (M.abs(a - b) + 56) - 1) * 0.66, 1, 1.4), (a + b) / 2, f || 7); }      // both of them in the picture
  function add(cell, id, flags, fn) {
    F.add(ID, cell, id, 'r', flags, function* (c, A, L, d, s) {
      lend(s); s.fx.hook = hook; LEAN = d * 0.8; L.free = A.free = true; wide(A.x, L.x);
      try { yield* fn(c, A, L, d); tilt(0, 9); wide(A.x, L.x, 9); yield 0.14; } finally { more.length = 0; st.rise = 0; o.late = o.thinR = o.noR = 0; o.calm = false; A.under = L.under = false; if (!o.wrong) bound(L); bound(A); [A, L].forEach(function (a) { a.airborne = false; a.land = ''; a.hidden = false; if (a.y > 0) a.y = 0; }); }
    });
  }
  // you, hit: the blow counts now; where you go is the move's own affair
  function strike(c, L, d) { H.land(c, S, d); L.white = 30; drops(L.x, 7, 150, d > 0 ? -0.5 : PI + 0.5, 1.2, 5); }
  function fall(L, v) { L.airborne = false; L.y = 0; plunge(L.x, v); sfx('splash', 0.9 - 0.4 * v, 0.7 + 0.4 * v); sfx('land', 0.6, 0.4); k.shake(1 + 3 * v); }
  // on your feet again out of the water
  function* up(L, x, t) { k.play(L, 'rise', t); k.go(L, x, t, k.eOut); drops(L.x, 5, 60); yield t; k.play(L, 'idle', 0.2); }
  // his reflection goes back under his feet
  function* home(A, b) { k.play(b, 'walk'); b.flip = A.x < b.x; k.go(b, A.x, M.max(0.2, M.abs(A.x - b.x) / 200), k.eIO); yield b.md; b.flip = A.flip; k.play(b, A.clip, 0.1); poke(A.x, -50); sfx('tick', 0.7, 0.5); bound(A); }

  // ================================================================ S: his Strike beats your Feint
  // He does not move. The one below him walks over, under your feet, and cuts the one below you; what is above only finds out.
  add('S', 'belowfirst', '', function* (c, A, L, d) {
    var a, l, x = L.x, i; o.calm = true; k.play(A, 'idle', 0.2); k.play(L, 'tell_F', 0.2); k.go(L, x - d * 8, 0.2); yield 0.2; k.play(L, 'dash', 0.1); k.go(L, x + d * 12, 0.16); sfx('whoosh_f', 1.2, 0.4); yield 0.16;
    a = own(A); tilt(-34, 5); eye(1.22, (A.x + L.x) / 2 + d * 4); k.play(a, 'tell_S', 0.26); sfx('plash', 0.5, 0.7); poke(A.x, 60); k.play(L, 'feint', 0.4); k.go(L, x - d * 2, 0.3, k.eIO); yield 0.26;
    k.play(a, 'dash', 0.12); k.go(a, x - d * 44, 0.2, k.eIn); sfx('water_rise', 0.7, 0.5); for (i = 0; i < 4; i++) { poke(a.x, 50); yield 0.05; }
    l = own(L); k.cut(a, 'strike', 0.08); k.go(a, x - d * 40, 0.08); yield 0.08; sfx('hit', 0.45, 0.9); sfx('thunder', 1.6, 0.25); k.hold(0.08); poke(x, 190); l.white = 60; l.hurt = 0.2; k.play(l, 'gutted', 0.2);
    k.play(L, 'guard', 0.12, 0, 1); yield 0.22; sfx('silence', 1, 0.3); l.flip = d > 0; k.play(l, 'lk_drag'); k.go(l, x + d * 38, 0.5, k.eOut); yield 0.09;      // it is cut, and carried off. You stand there untouched. Then your feet go after it
    strike(c, L, d); sfx('cut_big', 0.8, 0.9); sfx('yank', 0.5, 0.8); wide(A.x, x + d * 58, 11); k.line(x - d * 30, -50, x + d * 24, -4, 4, 0.24, 23, 19); L.white = 60; k.play(L, 'lk_drag'); L.flip = d > 0; L.y = 0; k.go(L, x + d * 38, 0.56, k.eOut);
    for (i = 0; i < 10; i++) { jet(L.x - d * 12, 5, 150 - i * 11); drops(L.x + d * 8, 3, 130, d > 0 ? -0.7 : PI + 0.7, 0.6); if (i % 3 === 0) sfx('splash', 1.2 - i * 0.05, 0.45); yield 0.055; }      // on your back along the line, a wake on either side
    tilt(-20, 5); S.go(S.mid + d * 14); yield* home(A, a); k.play(l, 'rise', 0.26); sfx('plash', 0.5, 0.6); yield 0.14; k.play(L, 'rise', 0.26); drops(L.x, 6, 70); yield 0.24; k.play(l, 'stand'); k.play(L, 'stand'); if (!o.wrong) bound(L); yield 0.1;      // it is up before you are
  });

  // He runs the blade along the waterline like a zipper, and the water stands up behind it, with you in it.
  add('S', 'zipper', 'h', function* (c, A, L, d) {
    var x0 = A.x, x = L.x, x1 = x + d * 10, i, n = 17, at = 0, xa, seam = { k: 1, a: x0, b: x0 };
    function rip(p) { var a = M.min(seam.a, seam.b) - p.cx, b = M.max(seam.a, seam.b) - p.cx, h, i; if (seam.k <= 0) return; for (i = M.max(0, M.round(a)); i < b && i < 180; i++) { h = M.round((2 + 7 * M.sin((i - a) / M.max(1, b - a) * PI)) * seam.k + G.h(i >> 1, M.floor(p.t * 10), 3) * 2); p.K.fill(p.g, INK, i, p.fy - h, 1, h * 2 + 1); p.K.fill(p.g, p.m[6], i, p.fy - h - 1, 1, 2); p.K.fill(p.g, p.m[3], i, p.fy + h, 1, 1); } } rip.back = true;
    k.play(L, 'tell_F', 0.3); k.go(L, x + d * 6, 0.3); k.play(A, 'iaidraw', 0.34, 0, 1); k.go(A, x0 - d * 12, 0.3, k.eIO); eye(1.3, x0 - d * 2 + d * 14, 6); sfx('charge', 0.7, 0.5); yield 0.3; sfx('tick', 1.6, 0.8); sfx('silence', 1, 0.15); drops(A.x + d * 20, 4, 90); yield 0.14;
    k.play(L, 'feint', 0.4); more.push(rip); seam.a = seam.b = A.x + d * 16; k.play(A, 'dash', 0.1); xa = A.x; sfx('dash', 0.7); sfx('curtain', 1.5, 0.9); eye(1, x + d * 2, 12);
    for (i = 1; i <= n; i++) { A.x = xa + (x1 - xa) * M.pow(i / n, 1.6); yield 0.018; seam.b = A.x + d * 24; k.spark(seam.b, -1, 3, d > 0 ? PI + 0.5 : -0.5, 0.8, 200, 23, 22); jet(A.x - d * 14, 6, 230 + i * 9); if (i % 4 === 0) { drops(A.x - d * 6, 5, 170, d > 0 ? PI + 0.9 : -0.9, 0.6); k.shake(2); } if (!at && d * (A.x - L.x) > -18) { at = 1; jet(L.x, 12, 260); strike(c, L, d); sfx('tide', 1.5, 0.8); sfx('cut_big', 0.7); k.play(L, 'flung'); L.flip = d > 0; k.lift(L, -104, 0.38, k.eOut); k.go(L, x + d * 22, 0.38); } }
    k.play(A, 'land', 0.3); k.go(A, x1 + d * 4, 0.2); for (i = 0; i < 9; i++) jet(x0 + (x1 - x0) * i / 8, 9, 330 + 40 * M.random()); sfx('door_burst', 0.6, 0.5); yield 0.14; k.play(L, 'undone', 0.4); yield* k.slowmo(0.2, 0.4);
    k.play(L, 'fall', 0.2); L.sink = true; k.go(L, x + d * 70, 0.3, k.eLin); k.lift(L, 0, 0.3, k.eIn); wide(x1, x + d * 70, 8); for (i = 0; i < 6; i++) { seam.k = 1 - i / 5; yield 0.05; }
    sfx('thunder', 0.7, 0.5); L.sink = false; fall(L, 0.9); k.play(L, 'crouchland', 0.5, 1, 4); L.skid = 0.3; k.go(L, L.x + d * 12, 0.4, k.eOut); k.kick(0, 5); poke((x0 + x1) / 2, 420); poke((x0 + x1) / 2 + 16, 420); S.go(S.mid + d * 18); yield 0.34; k.play(A, 'idle', 0.3); k.play(L, 'land', 0.2); yield 0.16;
  });

  // He closes: he and his reflection sink into each other, and the water is empty. Then it is he who stands under your feet.
  add('S', 'standonhim', 'h', function* (c, A, L, d) {
    var x = L.x, x0 = A.x, i; function him(p) { sunk(p, A, false, 1); if (A.y < 60) risen(p, A); }
    k.play(L, 'tell_F', 0.2); eye(1.15, (x + x0) / 2, 6); yield 0.14; k.play(A, 'idle', 0.1); k.lift(A, 70, 0.42, k.eIn); poke(A.x, -120); sfx('water_rise', 0.5, 0.8); yield 0.42; A.hidden = true; A.y = 0; drops(x0, 5, 70); poke(x0, 260); sfx('tick', 0.8, 0.7);
    k.play(L, 'dash', 0.1); k.go(L, x - d * 14, 0.16); yield 0.18; k.play(L, 'guard', 0.14, 0, 1); yield 0.16; L.flip = !L.flip; k.play(L, 'guard', 0.12, 0, 1); eye(1.4, L.x, 4); tilt(-46, 4); yield 0.22; L.flip = !L.flip; sfx('plash', 0.4, 0.4); yield 0.1;
    sfx('silence', 1, 0.2); o.calm = true; more.push(him); him.back = true; A.x = A.px = L.x - d * 9; A.flip = d < 0; k.play(A, 'lk_hold'); A.y = 178; A.airborne = true; k.lift(A, 88, 0.6, k.eOut); sfx('hunt_heart', 0.7, 0.8); for (i = 1; i <= 8; i++) { o.noP = i / 8; yield 0.05; } sfx('water_rise', 1, 0.8); yield 0.2;      // a long black thing, the right way up, where your reflection was
    k.lift(A, 60, 0.09, k.eIn); poke(L.x, 200); yield 0.09; k.cut(A, 'uppercut', 0.05); k.lift(A, 20, 0.05, k.eOut); yield 0.05; x = L.x; jet(x, 16, 380); poke(x, 460); drops(x, 34, 290, -PI / 2, 1.1, 8); strike(c, L, d); sfx('tide', 1.2); sfx('door_burst', 0.8, 0.8); sfx('cut_big', 1.1, 0.7); k.shake(6); k.kick(0, -7); tilt(8, 12); eye(1, x + d * 12, 12);
    k.play(L, 'flung'); k.go(L, x + d * 26, 0.3); k.lift(L, -122, 0.3, k.eOut); yield 0.06; more.length = 0; A.hidden = false; k.lift(A, -46, 0.26, k.eOut); o.noP = 0; yield 0.26; k.play(L, 'undone', 0.4); yield* k.slowmo(0.16, 0.35);
    k.play(A, 'fall', 0.2); k.go(A, x - d * 6, 0.3); k.lift(A, 0, 0.3, k.eIn); k.lift(L, 0, 0.36, k.eIn); k.go(L, x + d * 56, 0.36, k.eLin); wide(x, x + d * 56, 7); yield 0.3; k.play(A, 'land', 0.2); sfx('plash', 0.8, 0.6); yield 0.06; fall(L, 1); k.play(L, 'slam', 0.12, 1, 1); k.lift(L, 30, 0.22, k.eOut); tilt(0, 5); yield 0.24;      // you go right under, and come up for air
    k.play(A, 'idle', 0.3); k.play(L, 'kneel', 0.1); k.lift(L, 0, 0.24, k.eOut); drops(L.x, 8, 110); sfx('splash', 1.4, 0.5); yield 0.28; yield* up(L, L.x, 0.26);
  });

  // ================================================================ G: his Guard beats your Strike
  // Your sword goes into the water. Down there somebody has it in both hands now, and will not give it back. He only watches.
  add('G', 'keeps', 'h', function* (c, A, L, d) {
    var x0 = A.x, x = x0 + d * 42, a, i, X; k.play(L, 'dash', 0.1); k.go(L, x + d * 6, 0.18, k.eIn); sfx('dash', 1.2, 0.5); yield 0.16; k.cut(L, 'strike', 0.12); k.go(L, x, 0.12); yield 0.05; k.play(A, 'sway', 0.16, 0, 1); k.go(A, x0 - d * 14, 0.14, k.eOut); yield 0.07;
    plunge(x - d * 24, 0.3); sfx('splash', 0.8); sfx('clank', 0.5, 0.6); k.shake(2); a = own(A); yield 0.1; k.play(A, 'lk_fold', 0.3); eye(1.3, x - d * 30, 7); tilt(-52, 5); k.play(a, 'dash', 0.1); k.go(a, x - d * 20, 0.16, k.eIO); yield 0.16; k.cut(a, 'lk_reach', 0.08); yield 0.08; sfx('lock', 0.6); sfx('yank', 0.7, 0.8); k.hold(0.06); poke(x - d * 16, -160); k.play(L, 'lock', 0.2); L.hurt = 0.12; yield 0.18;
    for (i = 0; i < 2; i++) { k.play(L, 'lock', 0.1); k.go(L, L.x + d * 5, 0.1); k.play(a, 'lk_hold'); yield 0.12; k.go(L, L.x - d * 8, 0.07, k.eIn); k.play(a, 'lk_reach', 0.1, 3, 4); k.lift(L, 8 + i * 9, 0.07, k.eIn); L.hurt = 0.08; poke(L.x, -120); drops(L.x, 5, 80); sfx('yank', 0.6 - i * 0.1, 0.9); k.kick(0, 4); yield 0.12; }      // you pull, it pulls
    yield 0.08; X = L.x; k.lift(L, 60, 0.12, k.eIn); yield 0.08; strike(c, L, d); k.lift(L, 60, 0.05, k.eIn); plunge(X, 0.6); sfx('splash', 0.5); sfx('thunder', 0.6, 0.4); yield 0.07; bound(L); L.under = true; L.y = -4; L.flip = d > 0; k.play(L, 'flung'); L.airborne = true; wide(A.x, X + d * 58, 6); sfx('silence', 1, 0.2); a.flip = d < 0; k.play(a, 'sprint'); k.go(a, X + d * 22, 0.5, k.eIO); k.go(L, X + d * 50, 0.5, k.eIO); k.lift(L, -10, 0.4);
    for (i = 0; i < 8; i++) { poke(L.x, 90); if (i & 1) sfx('plash', 0.4 + i * 0.05, 0.5); drops(L.x, 2, 50); yield 0.062; }
    L.under = false; L.airborne = false; L.y = 26; L.flip = d > 0; k.play(L, 'lk_drag'); k.lift(L, 0, 0.3, k.eOut); k.go(L, X + d * 66, 0.44, k.eOut); drops(X + d * 52, 9, 120, d > 0 ? -1.1 : PI + 1.1, 1, 8); poke(X + d * 54, 150); sfx('tide', 1.6, 0.5); sfx('water_rise', 1.3, 0.5); tilt(-14, 6); S.go(S.mid + d * 16);      // washed up, flat, a good way off
    k.play(a, 'walk'); a.flip = d > 0; k.go(a, A.x, 0.5, k.eIO); yield 0.44; k.play(L, 'kneel', 0.2, 0, 1); drops(L.x, 5, 60); sfx('plash', 1.1, 0.5); yield 0.1; a.flip = A.flip; bound(A); k.play(A, 'idle', 0.3); sfx('tick', 0.7, 0.5); k.play(L, 'lookhands7', 0.2, 0, 1); yield 0.26;
  });

  // He is a card. You cut, and there is only his edge; he opens behind you, and closes, and opens where he was.
  add('G', 'edgeon', '', function* (c, A, L, d) {
    var x0 = A.x, x, i; o.calm = true; function* fold(v) { var n, a = o.thinR; for (n = 1; n <= 4; n++) { o.thinR = a + (v - a) * n / 4; yield 0.016; } }
    function edge(p) {                                               // as tall as he is and no wider than a sheet of paper: a sliver of mask, a thread of scarf
      if (o.thinR < 0.9) return; var X = M.round(A.x - p.cx), n, b = p.fy + A.y, dp = depth(A) | 0, h = 47 - dp, y, e, w; for (n = -1; n < 2; n += 2) for (y = 1; y < h; y++) { e = G.h(y >> 1, p.v, 95); w = y > h - 3 || y < 3 ? 1 : 2; p.K.fill(p.g, INK, X - 2 + (e > 0.8), b - n * y, 4, 1); if (e < 0.18 && y < h - 12) continue; p.K.fill(p.g, y > h - 13 ? p.m[6] : y > h - 32 ? Q.cloth[e > 0.5 ? 4 : 3] : p.m[e > 0.55 ? 6 : 3], X - 1 + (e > 0.7), b - n * y, w, 1); } }
    more.push(edge); wide(x0 - d * 6, x0 + d * 66, 7);
    k.play(L, 'dash', 0.1); k.go(L, x0 + d * 44, 0.2, k.eIn); sfx('dash', 1.2, 0.5); k.play(A, 'idle', 0.1); yield 0.18; k.cut(L, 'strike', 0.12); k.go(L, x0 + d * 24, 0.12, k.eIn); yield 0.05; sfx('draw', 2, 0.6); yield* fold(1); poke(x0 + d * 4, -120); sfx('whoosh_s', 1.3, 0.6); yield 0.14;      // your sword goes past him on both sides
    k.go(A, L.x + d * 46, 0.2, k.eIO); for (i = 0; i < 5; i++) { poke(A.x, 40); yield 0.04; } sfx('tick', 1.7, 0.8);      // a line goes through you
    A.flip = d > 0; k.play(A, 'lk_plumb'); sfx('draw', 1.6, 0.6); yield* fold(0); sfx('silence', 1, 0.2); k.play(L, 'guard', 0.2, 0, 1); yield 0.24; k.play(A, 'tell_S', 0.1, 1, 2); yield 0.1; k.cut(A, 'strike', 0.07); k.go(A, L.x + d * 48, 0.07, k.eIn); yield 0.07; L.white = 40; L.hurt = 0.14; k.hold(0.06); sfx('hit', 1.2, 0.6); k.kick(-d * 4, 0); k.play(L, 'stagger', 0.24, 0, 1); k.go(L, L.x - d * 6, 0.14); poke(L.x, -110); yield 0.18;      // behind you he is broad again, and you still look at where he was
    sfx('draw', 2.2, 0.6); yield* fold(1); k.go(A, x0 - d * 30, 0.2, k.eIO); L.flip = d < 0; k.play(L, 'guard', 0.12, 0, 1); for (i = 0; i < 5; i++) { poke(A.x, 40); yield 0.04; } A.flip = d < 0; k.play(A, 'tell_S', 0.1, 1, 3); yield* fold(0); sfx('tick', 1.3, 0.8); yield 0.16;      // you turn round to him, and he is not there either
    k.cut(A, 'slash2', 0.07); k.go(A, L.x - d * 44, 0.07, k.eIn); yield 0.07; strike(c, L, d); sfx('cut_big', 1.1, 0.8); x = L.x; wide(A.x, x + d * 40, 10); H.clang(S, L.x - d * 6, -24, 0.5, H.rad(d, -0.5)); k.play(L, 'skid'); L.flip = d > 0; k.go(L, x + d * 58, 0.5, k.eOut); for (i = 0; i < 8; i++) { jet(L.x + d * 6, 4, 130 - i * 9); drops(L.x + d * 7, 3, 120, d > 0 ? -0.7 : PI + 0.7, 0.6); if (i % 3 === 0) sfx('splash', 1.4 + i * 0.05, 0.4); yield 0.055; } k.play(A, 'idle', 0.3); k.play(L, 'land', 0.2); yield 0.16;
  });

  // He sets his point down on the water. The ring that goes out from it takes you away on its back.
  add('G', 'carried', 'l', function* (c, A, L, d) {
    var x0 = A.x, X, i, n = 30, v, y = 0, on = true; k.play(L, 'sprint'); k.go(L, x0 + d * 46, 0.2, k.eIn); sfx('dash', 1.1, 0.5); k.play(A, 'idle', 0.2); k.lift(A, -5, 0.16, k.eOut); eye(1.3, x0 + d * 24, 7); yield 0.18; k.cut(L, 'strike', 0.14); k.go(L, x0 + d * 40, 0.14); yield 0.05; A.airborne = false; k.lift(A, 0, 0.05, k.eIn); yield 0.05;
    A.y = 0; A.airborne = false; sfx('tick', 0.45, 1.2); sfx('big_bell', 0.7, 0.5); poke(x0 + d * 12, -260); k.hold(0.06); X = x0 + d * 24; k.shake(1.5); yield 0.05; strike(c, L, d); sfx('tide', 0.9, 0.9); k.play(L, 'stagger', 0.4, 0, 1); L.flip = d > 0; wide(x0, x0 + d * 122, 6);
    for (i = 0; i < n; i++) { v = M.sin(i / n * PI); X += d * (1.4 + 2.6 * v); jet(X, 13, 70 + 215 * v); jet(X - d * 14, 9, 50 + 130 * v); L.x = X + d * 2; y += (-46 * v - y) * 0.4; L.y = y; L.airborne = true; if (i === 9) k.play(L, 'undone', 0.5); if (i % 5 === 0) { drops(X + d * 10, 5, 130, d > 0 ? -0.8 : PI + 0.8, 0.8); sfx('splash', 0.6 + i * 0.015, 0.4); } yield 0.024; }
    L.y = 0; L.airborne = false; poke(L.x, -120); drops(L.x, 6, 80); sfx('plash', 0.5, 0.8); k.play(L, 'land', 0.24); L.skid = 0.2; k.go(L, L.x + d * 16, 0.34, k.eOut); yield 0.24; k.play(A, 'idle', 0.2); k.play(L, 'turnaway', 0.14, 0, 1); yield 0.12; k.play(L, 'stand'); L.flip = d > 0; yield 0.12;      // it puts you down on your feet. That is the insult
  });

  // ================================================================ F: his Feint beats your Guard
  // He comes at your guard, and runs apart like a picture in water: that one was the reflection. The real one gets up inside your guard.
  add('F', 'wrongone', '', function* (c, A, L, d) {
    var x = L.x, q = { k: 0 }, b, i, X;
    function apart(p) { var cv = show(A, st.clock), n, w, e, dp = depth(A); for (n = 1; n < 112; n++) { e = G.h(n >> 1, 4, 91); if (e < q.k * 1.25 - 0.2) continue; w = M.round((M.sin(n * 0.34 - p.t * 17) * 9 + (e - 0.5) * 22) * q.k * (1 + n / 60)); p.g.drawImage(cv, 0, M.round(UP - n - dp) * 2, 360, 2, X - p.ex - 90 + w, p.fy - n, 180, 1); } }
    k.play(L, 'guard', 0.2, 0, 2); sfx('guard_up', 0.8, 0.5); k.play(A, 'tell_S', 0.26, 0, 3); eye(1.25, (x + A.x) / 2, 6); yield 0.3; k.play(A, 'dash', 0.1); k.go(A, x - d * 62, 0.2, k.eIn); sfx('dash', 1, 0.6); yield 0.18; k.cut(A, 'strike', 0.1); yield 0.1; X = A.x; b = own(A); k.play(b, 'crouchland', 0.2, 1, 2); A.hidden = true; more.push(apart); q.k = 0.06; sfx('clash_f', 0.5, 0.5); sfx('water_rise', 1.4, 0.6); k.play(L, 'deflect', 0.2, 0, 0); k.hold(0.04);
    k.go(b, x - d * 60, 0.24, k.eIO); tilt(-26, 6); for (i = 1; i <= 13; i++) { q.k = M.min(1, 0.06 + 0.94 * i * i / 49); if (i === 6) sfx('plash', 0.6, 0.8); if (i > 5) { b.climb = (i - 5) / 8; if (i % 2) drops(b.x, 4, 110, -PI / 2, 1.6, 7); } yield 0.03; } more.length = 0;
    A.x = A.px = b.x; A.flip = d < 0; A.y = 0; A.hidden = false; bound(A); k.play(A, 'iaidraw', 0.14, 0, 1); eye(1.35, x - d * 26, 11); sfx('silence', 1, 0.2); k.play(L, 'guard', 0.1, 0, 0); yield 0.26;      // up, at an arm's length, and dry. The point is already level with you
    k.cut(A, 'thrust', 0.07); k.go(A, x - d * 53, 0.07, k.eIn); yield 0.07; strike(c, L, d); L.white = 40; k.hold(0.08); sfx('guard_break', 1, 0.8); sfx('deathblow', 1.2, 0.5); k.shake(4); k.play(L, 'gutted', 0.2); k.go(L, x + d * 6, 0.12); jet(x + d * 12, 7, 190); poke(x, 160); wide(A.x, x + d * 50, 8); yield 0.18;
    k.play(L, 'kneel', 0.16); L.flip = d > 0; k.go(L, x + d * 56, 0.5, k.eOut); for (i = 0; i < 7; i++) { drops(L.x + d * 6, 3, 110 - i * 8, d > 0 ? -0.6 : PI + 0.6, 0.6); jet(L.x + d * 4, 3, 90 - i * 9); if (i % 3 === 0) sfx('splash', 1.3, 0.35); yield 0.06; } tilt(0, 5); k.play(A, 'idle', 0.3); yield 0.16; k.play(L, 'rise', 0.24); yield 0.22;      // on your knees over the water, as far as it goes
  });

  // He walks away, and you watch him go. His reflection has stayed.
  add('F', 'stayed', '', function* (c, A, L, d) {
    var x0 = A.x, x = L.x, a, i, b = { h: 0, x: x };
    function blade(p) { if (b.h < 1) return; var X = M.round(b.x - p.cx), n, w; for (n = 0; n < b.h; n++) { w = n > b.h - 22 ? 1 : 2; X = M.round(b.x - p.cx + n * 0.07); p.K.fill(p.g, INK, X - 2, p.fy - n, 5, 1); p.K.fill(p.g, p.m[6], X - (w > 1), p.fy - n, w, 1); if (w > 1) p.K.fill(p.g, p.m[3], X + 1, p.fy - n, 1, 1); } }
    k.play(L, 'guard', 0.2, 0, 2); sfx('guard_up', 0.8, 0.5); k.play(A, 'tell_S', 0.24, 0, 2); eye(1.2, (x + x0) / 2, 6); yield 0.32; a = own(A); k.play(A, 'walk'); A.flip = d > 0; k.go(A, x0 - d * 24, 0.9, k.eLin); wide(x0 - d * 24, x, 3); sfx('step', 0.7, 0.4); poke(x0, -70); yield 0.26; tilt(-40, 4); sfx('plash', 0.5, 0.5); yield 0.2;      // the back of him
    k.play(a, 'stalk', 0.5); k.go(a, x - d * 6, 0.44, k.eIO); for (i = 0; i < 5; i++) { poke(a.x, 40); if (i % 2 === 0) sfx('tick', 0.6 + i * 0.05, 0.4); yield 0.09; } k.play(a, 'tell_G', 0.16, 0, 1); yield 0.18; sfx('silence', 1, 0.12); k.play(A, 'stand', 0.2);
    k.cut(a, 'uppercut', 0.06); yield 0.05; more.push(blade); b.x = x - d * 7; for (i = 1; i <= 3; i++) { b.h = 20 * i; yield 0.014; } strike(c, L, d); sfx('cut_big', 1.3, 0.8); sfx('guard_break', 0.8, 0.8); jet(x - d * 7, 6, 170); drops(x, 14, 200, -PI / 2, 0.9); k.shake(4); k.kick(0, -6); k.play(L, 'bentback', 0.14, 0, 1); L.flip = d > 0; k.lift(L, -9, 0.1, k.eOut); k.go(L, x + d * 6, 0.12); k.hold(0.08); yield 0.24;      // it stands in the hole where your guard was, and you lean back from it on your heels
    wide(A.x, x + d * 46, 7); S.go(S.mid + d * 12); k.lift(L, 0, 0.12, k.eIn); k.go(L, x + d * 26, 0.42, k.eOut); for (i = 0; i < 6; i++) { b.h = M.max(0, 60 - i * 14); poke(L.x, -40); if (i % 2) { sfx('plash', 0.7 + i * 0.06, 0.5); drops(L.x, 3, 70); } yield 0.05; } b.h = 0; poke(b.x, -90); k.play(L, 'slam', 0.1, 1, 2); tilt(-10, 5); jet(L.x + d * 6, 9, 110); sfx('splash', 0.7, 0.7); k.shake(1.5); yield 0.2;      // three steps backwards, and you sit down in it
    k.play(a, 'walk'); a.flip = d > 0; k.go(a, A.x, 0.4, k.eIO); k.play(L, 'tumble', 0.34, 1, 4); k.go(L, L.x + d * 8, 0.3); yield 0.4; A.flip = a.flip = d < 0; bound(A); k.play(A, 'idle', 0.24); sfx('tick', 0.7, 0.5); k.play(L, 'stand'); yield 0.14;
  });

  // The picture is a playing card, and you are the pin in it. It turns: your guard waits for the one above, and the other comes down behind you.
  add('F', 'cardturn', 'h', function* (c, A, L, d) {
    var x = L.x, q = { a: 0, v: 0, on: false }, i, r = 42, s = -d, n;
    function turn(p) {
      if (!q.on) return; var g = p.g, X = x - p.ex, i, n, a, rr, b, f, cv, w;
      if (M.abs(q.v) > 2) { w = H.cl(M.abs(q.v) / 14, 0.2, 1.1); for (i = 0; i < 26; i++) { rr = 30 + i * 2.7; f = G.h(i, M.floor(p.t * 12), 7); for (n = 0; n < 2; n++) { b = q.a * s + (d > 0 ? PI + 0.7 : -0.7) * 1 + n * PI; for (a = 0.1 + f * 0.3; a < (0.3 + f) * w * 1.4; a += 2.4 / rr) p.K.fill(g, i % 4 ? (f > 0.5 ? p.m[5] : n ? INK : p.m[3]) : p.m[6], X + M.cos(b - s * a) * rr, p.fy + M.sin(b - s * a) * rr, 3, f > 0.6 ? 2 : 1); } } }
      cv = show(A, st.clock); n = UP - M.round(depth(A)); g.save(); g.translate(X, p.fy); g.rotate(q.a * s); g.translate(A.x - x, 0); g.drawImage(cv, 0, 0, 360, n * 2, -90, -n, 180, n); g.scale(1, -1); g.drawImage(cv, 0, 0, 360, n * 2, -90, -n, 180, n); g.restore();
    }
    function* spin(to, t, e) { var a0 = q.a, u = 0, w = 0.0166, v; while (u < t) { yield w; u = M.min(t, u + w); v = a0 + (to - a0) * e(u / t); q.v = (v - q.a) / w; q.a = v; poke(x + M.cos(q.a) * r, -30); } q.v = 0; }
    k.play(L, 'guard', 0.2, 0, 2); sfx('guard_up', 0.8, 0.5); k.play(A, 'lk_card', 0.2); k.go(A, x - d * r, 0.3, k.eIO); eye(1.16, x - d * 16, 6); yield 0.42; sfx('silence', 1, 0.16); yield 0.1; more.push(turn); q.on = true; A.hidden = true; eye(1, x, 8); tilt(-20, 6);
    yield* spin(-0.2, 0.2, k.eOut); sfx('whoosh_s', 0.4); sfx('curtain', 0.6, 0.7); sfx('tide', 2, 0.4); yield* spin(PI, 0.42, k.eIn); L.white = 40; L.hurt = 0.16; k.hold(0.09); sfx('hit', 0.8, 0.8); sfx('guard_break', 1.1, 0.7); k.shake(4); k.kick(-d * 6, 4); plunge(x + d * 14, 0.2); k.play(L, 'stagger', 0.3, 0, 1); k.go(L, x - d * 5, 0.16);
    yield 0.22; L.flip = d > 0; k.play(L, 'guard', 0.12, 0, 1); yield 0.14; sfx('whoosh_s', 0.6); yield* spin(2 * PI, 0.28, k.eIn); q.on = false; q.a = 0; A.hidden = false; k.pose(A, 'strike', 3); strike(c, L, d); sfx('deathblow', 0.8, 0.6); sfx('door_burst', 0.7, 0.7); k.shake(6); k.kick(d * 8, 6); jet(L.x, 16, 260); poke(L.x, -400); drops(L.x, 26, 260, d > 0 ? -0.9 : PI + 0.9, 1.1, 6);
    k.play(L, 'flung'); L.flip = d > 0; tilt(-6, 6); wide(A.x, x + d * 62, 9); for (i = 0; i < 3; i++) { n = [26, 15, 7][i]; k.hop(L, L.x + d * [30, 20, 12][i], n, [0.28, 0.22, 0.16][i]); L.trail = 0.2; yield [0.28, 0.22, 0.16][i]; L.airborne = false; plunge(L.x, [0.45, 0.25, 0.1][i]); sfx('plash', 0.8 + i * 0.25, 0.9); sfx('splash', 1 + i * 0.25, 0.5); if (i === 1) k.play(L, 'tumble', 0.3); }      // like a flat stone
    k.play(A, 'idle', 0.34); S.go(S.mid + d * 12); k.play(L, 'crouchland', 0.3, 2, 4); yield 0.2; drops(L.x + d * 6, 8, 90); sfx('plash', 1.3, 0.6); k.play(L, 'stand'); yield 0.16;
  });

  // ================================================================ he comes in, and you go down
  var BARE = null; function bare() { if (BARE) return BARE; BARE = new Uint8Array(256); var i, w = [INK, INK, INK, INK, Q.bone[1], Q.bone[3]]; for (i = 0; i < 256; i++) BARE[i] = i; for (i = 0; i < 6; i++) BARE[Q.wood[i]] = w[i]; return BARE; }
  F.on(ID, {
    ready: function (s) { J.fill(0); JV.fill(0); D.forEach(function (q) { q.on = false; }); more.length = 0; calm = true; s.st.rise = 0; s.st.empty = false; s.P.map7 = null; s.P.hidden = s.V.hidden = false; if (s.st.each && s.st.each.leak) s.st.each = null; },
    // Black. Drops. Light rises from under the water, and his reflection walks in behind you, upside down, with nobody above it; it goes through under your feet.
    enter: function* (s) {
      lend(s); var P = S.P, V = S.V, e0 = st.each, i, b, m = S.mid, x = V.x, n;
      st.each = function (dt) { if (e0) e0(dt); hook(dt); }; o.lit = 0; V.hidden = true; P.free = V.free = true; k.play(P, 'stand', 0.2); eye(1, m, 9);
      try {
        yield 0.4; sfx('plash', 1.5, 0.5); yield 0.6; sfx('plash', 1.1, 0.7); yield 0.16; poke(m - 8, -90); yield 0.4; sfx('plash', 0.8, 0.9); sfx('big_bell', 0.35, 0.35); tilt(-46, 2); b = own(V); b.hidden = true;
        for (i = 1; i <= 40; i++) { o.lit = 0.8 * i / 40; if (i === 16) { sfx('water_rise', 0.4, 0.5); b.hidden = false; b.x = b.px = m - 104; b.flip = false; k.play(b, 'walk'); k.go(b, x, 2.4, k.eLin); } yield 0.03; }
        for (i = 0; i < 7; i++) { poke(b.x, 60); sfx('step', 0.45, 0.6); sfx('plash', 0.45 + i * 0.03, 0.35); if (i === 1) { P.flip = true; k.play(P, 'guard', 0.3, 0, 1); } if (i === 4) { P.flip = false; k.play(P, 'guard', 0.2, 0, 1); } yield 0.24; } b.flip = true;
        k.play(b, 'idle', 0.3); eye(1.2, m + 8, 3); yield 0.3; sfx('silence', 1, 0.5); yield 0.85; sfx('tick', 0.6, 0.6); yield 0.3;      // it stands there. Nobody stands on it
        sfx('water_rise', 0.7, 1); sfx('thunder', 0.5, 0.5); o.cutX = x; for (i = 0; i < 12; i++) { o.cutK = i / 11; o.lit = 0.8 + 0.2 * o.cutK; k.shake(1.2); if (i % 3 === 0) drops(x + (i & 1 ? 20 : -20), 6, 170); yield 0.035; } tilt(-18, 3);
        sfx('tide', 1, 0.8); k.shake(3); V.hidden = false; bound(V); V.flip = true; k.play(V, 'idle', 0.1); V.y = 70; V.airborne = true; k.lift(V, 0, 1, k.eOut); k.play(P, 'skid', 0.2); k.go(P, P.x - 7, 0.3); yield 0.6;
        for (i = 11; i >= 0; i--) { o.cutK = i / 11; if (i % 3 === 0) drops(x, 3, 70, -PI / 2, 2.6, 9); yield 0.04; } o.cutK = 0; poke(x - 16, 260); poke(x + 16, 260); sfx('splash', 0.6, 0.8); yield 0.2; V.airborne = false; V.y = 0; sfx('tick', 0.5, 0.9); sfx('bell_far', 0.5, 0.6); k.play(P, 'idle', 0.3); eye(1.1, m, 3); tilt(0, 3); yield 0.9;
      } finally { bound(V); o.lit = 1; o.cutK = 0; st.each = e0; st.rise = 0; more.length = 0; V.hidden = false; cam.zf = 0; cam.hold = null; cam.fast = 6; [P, V].forEach(function (a) { a.y = 0; a.airborne = a.free = false; }); }
    },
    // The one below you climbs out over you, dry, takes your hood, and goes away with him, side by side. You stay there, upside down.
    lost: function* (s) {
      lend(s); var P = S.P, V = S.V, e0 = st.each, d, i, x, b, n, hood = { on: false, x: 0, y: 0 }, me = { on: false };
      // your hood on its way from your head to its hand: k 0 on you, 1 on it. Cloth all the time: a mouth of dark, folds that run along the pull, a torn end
      function rag(p) {
        if (!hood.on) return; var u, n = 22, i, y, X, Y, w, e, W0 = Q.wood, ax = hood.ax - p.ex, bx = hood.bx - p.ex, dx = bx - ax, dy = hood.by - hood.ay, l = M.sqrt(dx * dx + dy * dy) + 0.01, nx = -dy / l, ny = dx / l;
        for (y = 0; y < 2; y++) for (i = 0; i <= n; i++) { u = i / n; X = ax + dx * u; Y = p.fy + hood.ay + dy * u + M.sin(u * PI) * hood.sag; w = (6.4 - 3.4 * u) * (0.86 + 0.3 * G.h(i, p.v, 96)) + (u < 0.12 ? -1 : 0);
          for (e = -w; e <= w; e += 0.9) { if (!y) { p.K.fill(p.g, INK, X + nx * e * 1.24 - 1, Y + ny * e * 1.24 - 1, 3, 3); continue; } p.K.fill(p.g, u < 0.2 && M.abs(e) < w * 0.55 ? INK : W0[G.h(M.round(e / 1.8), 2, 97) > 0.66 ? 2 : G.h(M.round(e / 1.8), i >> 3, 98) > 0.4 ? 4 : 5], X + nx * e, Y + ny * e, 2, 2); } }
      }
      function self(p) { if (me.on) sunk(p, P, true, 1); } self.back = true;
      o.fillT = 0; st.each = function (dt) { if (e0) e0(dt); hook(dt); o.fill = M.max(0, o.fill - dt * 1.3); }; st.each.leak = true;      // the tunnel closes its cracks again: it has what it wanted
      k.halt(P); k.halt(V); P.free = V.free = true; P.under = V.under = false; bound(P); bound(V); P.y = V.y = 0; P.airborne = V.airborne = false; P.sink = V.sink = false; o.wrong = o.right = false; o.sinkPT = 0; x = P.x; d = x > V.x ? 1 : -1; more.push(self, rag);
      LEAN = 0.3 * d; if (P.clip !== 'kneel') k.play(P, 'kneel', 0.4); V.flip = x < V.x; k.play(V, 'walk'); k.go(V, x - d * 76, M.max(0.3, M.abs(x - d * 76 - V.x) / 60), k.eLin); eye(1.08, x - d * 34, 3); tilt(-46, 3); sfx('silence', 1, 0.6); yield 0.7; sfx('plash', 0.9, 0.8);
      k.halt(V); k.play(V, 'lk_plumb', 0.3); b = own(P); b.map7 = bare(); k.play(b, 'rise', 0.5); sfx('water_rise', 0.5, 0.6); yield 0.55; k.play(b, 'stand'); poke(x, 60); yield 0.3;      // it gets up. You did not
      k.play(b, 'walk'); b.flip = d > 0; k.go(b, x - d * 30, 0.44, k.eLin); yield 0.4; b.flip = d < 0; k.play(b, 'lk_reach', 0.2, 0, 2); poke(b.x, 120); sfx('splash', 0.7, 0.6); yield 0.16;
      for (i = 0; i < 3; i++) { for (n = 1; n <= 5; n++) { b.climb = (i + n / 5) / 3; yield 0.03; } drops(b.x, 9, 90, -PI / 2, 2, 8); poke(b.x, 90); sfx('splash', 0.7 + i * 0.12, 0.6); k.play(b, ['lk_hold', 'crouchland', 'stand'][i], 0.24, i === 1 ? 2 : undefined, i === 1 ? 4 : undefined); k.shake(1); if (i === 1) { P.flip = b.x < x; } yield 0.12; }      // hand over hand, and it is dry
      b.climb = 1; eye(1.75, x - d * 13, 5); tilt(-14, 4); yield 0.5;                                                                              // it stands over you, as tall as you were
      k.play(b, 'lk_hood', 0.24, 0, 0); sfx('tick', 0.5, 0.6); yield 0.4; hood.on = true; hood.ax = x - d * 1; hood.ay = -19; hood.bx = x - d * 14; hood.by = -22; hood.sag = 0; P.map7 = bare(); k.play(b, 'lk_hood', 0.2, 1, 1); sfx('yank', 0.9, 0.6);
      for (i = 1; i <= 7; i++) { hood.bx = x - d * (14 + 6 * i / 7); hood.by = -22 - 6 * i / 7; hood.sag = -2; k.go(P, x - d * 2, 0.1); yield 0.035; } yield 0.26; sfx('curtain', 1.4, 0.8); k.kick(-d * 4, 0); P.x = x; k.play(P, 'gutted', 0.3, 0, 1); k.play(b, 'lk_hood', 0.2, 2, 2);      // it holds. It holds. It gives
      for (i = 1; i <= 6; i++) { hood.ax = x - d * (1 + 16 * i / 6); hood.ay = -19 + 2 * M.sin(i / 6 * PI); hood.bx = x - d * (20 + 8 * i / 6); hood.by = -28 - 8 * i / 6; hood.sag = 5; yield 0.035; } yield 0.2; k.play(P, 'kneel', 0.3); k.play(b, 'lk_hood', 0.3, 3, 4);
      for (i = 1; i <= 5; i++) { hood.ax += (b.x + d * 2 - hood.ax) * 0.5; hood.ay += (-20 - hood.ay) * 0.5; hood.bx += (b.x - d * 1 - hood.bx) * 0.5; hood.by += (-27 - hood.by) * 0.5; hood.sag *= 0.5; yield 0.035; } hood.on = false; b.map7 = null; b.white = 0; sfx('seal', 0.6, 0.7); yield 0.5;      // and it is somebody
      eye(1.26, x - d * 26, 4); tilt(-34, 3);
      k.play(P, 'sinking', 0.5); k.lift(P, 50, 0.8, k.eIn); poke(x, -120); sfx('water_rise', 0.4, 0.9); o.bubX = x; o.bubK = 1; yield 0.8; P.hidden = true; P.y = 0; P.airborne = false; poke(x, 160); sfx('thunder', 0.4, 0.4); yield 0.2;
      P.x = P.px = b.x; P.flip = b.flip; me.on = true; k.play(P, 'lookhands7', 0.4, 1, 2); P.y = -60; k.lift(P, 0, 0.4, k.eOut); eye(1.2, b.x - d * 14, 4); tilt(-46, 3); yield 0.45; o.bubK = 0; k.play(P, 'lk_hold'); poke(b.x, 90); sfx('hit', 0.35, 0.4); b.flip = V.x < b.x; k.play(V, 'lk_give', 0.3); sfx('bow', 0.6, 0.4); yield 0.8;      // he holds out his hand to it. And where its reflection should be, there is you
      V.flip = d > 0 ? true : false; k.play(V, 'walk'); k.play(b, 'walk'); b.flip = V.flip; k.go(V, V.x - d * 130, 2.9, k.eLin); k.go(b, b.x - d * 130, 2.9, k.eLin); eye(1.02, b.x - d * 24, 2);
      k.play(P, 'walk'); P.flip = b.flip; k.go(P, P.x - d * 16, 0.4, k.eLin); for (i = 0; i < 4; i++) { sfx('step', 0.6 + i * 0.03, 0.5 - i * 0.06); poke(b.x, 40); poke(V.x, 40); if (i === 1) k.play(P, 'lk_hold'); if (i > 1) { sfx('hit', 0.3, 0.3); poke(P.x, 90); } yield 0.36; }      // two steps with it, then not any more
      eye(1.1, (P.x - 39.6) / 0.78, 1.6); for (i = 0; i < 30; i++) { o.lit = 1 - 0.54 * i / 29; if (i === 10) k.play(P, 'lk_give'); if (i % 10 === 0) sfx('step', 0.5, 0.2); yield 0.045; } sfx('plash', 0.6, 0.9); yield 0.9; sfx('big_bell', 0.35, 0.3); yield 0.5;
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
