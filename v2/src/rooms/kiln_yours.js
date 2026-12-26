// SHOW ME MY RIVAL 2.0 - the Kiln: what YOU land on the smith. You are small and quick, he is the weight: every blow turns something of his smithy against him.
//   S pin, nail (h)    G seesaw, shaftrun (h)    F coals, oven (h)    the last ones: S rope (the signature), G own, F flue
//   lent from the older Kiln (src/beats/kiln_yours.js) as they are: felling, driven, saddle
(function (R) {
  'use strict';
  if (!R.Fort || !R.KilnRoom || !R.Kiln7) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, ROOM = R.KilnRoom, SMOKE = R.Kiln7, SM = R.Art.smith7, STEEL = 28, AX = 90, P7 = R.Pal.R7, INK = P7.night[0], E = P7.ember, BN = P7.bone, sfx = H.sfx;
  function tw(o, n, v, t, e) { R.Engine.tween(o, n, v, t, e || 'io'); }
  function rnd(a, b) { return a + M.random() * (b - a); }

  // A runs from the left, L is the smith. S.hook = f(dt): what a move does in every picture
  function add(cell, id, flags, fn) {
    F.add('kiln', cell, id, 'p', flags, function* (c, A, L, d, S) {
      var o = S.o, z = flags.indexOf('z') >= 0, q, dt0 = 0; c.cp = STEEL; S.st.top = 'p'; S.hook = null; A.zip = L.zip = null; SMOKE.clear(); B.on = false; B.wound = null; IRON.on = IRON.hot = false;
      function walk(a) { var w = a.zip; if (a.drift && !(a.mt < a.md)) a.drift *= M.max(0, 1 - 5 * dt0); if (!w) return; if (a.md > 0 && a.mt < a.md) { a.zip = null; return; } w.t = M.min(w.d, w.t + dt0); a.x = w.a + (w.b - w.a) * w.e(w.t / w.d); if (w.t >= w.d) a.zip = null; }
      S.fx.hook = function (dt) { dt0 = dt; walk(A); walk(L); SMOKE.fly(dt); if (S.hook) S.hook(dt); }; S.fx.front.push(drawBlade, drawIron, SMOKE.draw);
      try { yield* fn(c, A, L, d, S, S.kit, o); if (!c.done) c.fire(); if (z) lies(S, c); }
      finally { S.hook = null; A.zip = L.zip = null; SM.heat = 0; R.Art.smithBare7 = false; R.Art.bareYou7 = false; B.on = IRON.on = false; q = o.anvil; q.tip = 0; q.y = 0; if (M.abs(q.x - AX) > 0.5) ROOM.home(S); o.mist = M.min(o.mist, 0.3); if (z) tw(o, 'mist', 0, 1.2); }
    });
  }
  // after a last blow he stays where he is: the stage is asked, once, not to stand them up again
  function lies(S, c) { var s0 = S.settle; c.quick = true; S.over = 'p'; S.settle = function* () { S.settle = s0; }; }

  // ---------------------------------------------------------------- small words
  function head(V) { var h = R.Art.smithHead7(V); return { x: V.x + (V.flip ? -h[0] : h[0]), y: V.y - h[1] }; }      // of his hammer
  function chest(V) { return { x: V.x + (V.flip ? -11 : 11), y: V.y - 32 }; }
  function grip(a) { var h = a.rig7 && a.rig7.hist; return h ? { x: a.x + (a.flip ? -h[0] : h[0]), y: a.y - h[1] } : { x: a.x, y: a.y - 18 }; }
  function zip(S, a, x, t, e) { a.md = a.mt = a.drift = 0; a.zip = { a: a.x, b: x, t: 0, d: t, e: e || S.kit.eOut }; }       // quick, and the room does not turn to lines behind it
  function put(a, x, y) { a.x = a.px = x; a.y = y; a.mt = a.md = a.yt = a.yd = 0; a.airborne = false; a.land = ''; }
  function soft(a, x, y, t, e) { a.md = a.yd = 0; a.airborne = false; tw(a, 'x', x, t, 'lin'); tw(a, 'y', y, t, e || 'in'); }      // the same through the air
  function flat(k, a) { k.halt(a); a.y = 0; a.airborne = false; a.land = ''; }
  function close(S, x, z) { H.jump(S, z || 1.7, x); S.kit.cam.punch = 0.1; }
  function open(S, z, x) { var m = S.kit.cam; m.zf = z || 1; m.zt = 1 + (m.zf - 1) * 1.5; m.hold = x === undefined ? null : x; m.foc = x === undefined ? (S.P.x + S.V.x) / 2 : x; m.look = 0; m.fast = 6; S.P.free = S.V.free = x !== undefined; }
  function embers(S, x, y, n, dir, spread, v) { S.kit.burst('ember', x, y, n, dir === undefined ? -PI / 2 : dir, spread || 1.4, v || 1.6); SMOKE.rise(x, y, n, dir, spread, v); }
  var sp = SMOKE.sp;
  function quake(S, x, v) { var k = S.kit; k.ring(x, 0, 40 + 34 * v, 0.2, 0.34, 21, 4); k.scar(x - 16 - 8 * v, 30 + 18 * v, 1); k.shake(2.5 + 3 * v); k.kick(0, 4 + 5 * v); k.puff(x - 12, -80 - 60 * v, true); k.puff(x + 12, 80 + 60 * v, true); sp(x, -2, 8 + (v * 10 | 0), -PI / 2, 2.2, 190 + 110 * v); S.jolt(v); sfx('slam', 0.7, 0.8); sfx('land', 0.55, 1); }
  function clang(S, x, y, v, up) { var k = S.kit; if (v > 0.3) R.Art.fx7.clash(x, y, M.min(1.3, v * 1.1), 1, false, STEEL, S.st); sp(x, y, 6 + v * 12 | 0, up === undefined ? -PI / 2 : up, up === undefined ? 5.4 : 1.9, 190 + 110 * v); k.ring(x, y, 9 + 20 * v, 1, 0.16, 22, 3); k.hold(0.02 + 0.05 * v); k.shake(1 + 2 * v); k.punch(0.06 * v); sfx(v > 0.6 ? 'clash' : 'parry', 0.75 + (1 - v) * 0.3, 0.6 + 0.4 * v); }
  function ride(S, V, P, up) { S.hook = function () { var h = head(V); P.x = P.px = h.x; P.y = h.y - (up || 11); }; }
  function thud(S, v) { quake(S, S.V.x, v); embers(S, S.V.x, -14, 12, -PI / 2, 2.4, 2.2); S.kit.hold(0.05); sfx('slam', 0.5, 1); }
  // The blow that counts on somebody who weighs six times what you do. how: back | knee | reel | crash (on his back) | fore (on to his hand, from behind)
  function fell(c, S, how, dist, d) {
    var k = S.kit, L = c.L, f = L.flip; d = d || 1; L.zip = null; k.blow(c, 'skid', 4, 0, d); k.halt(L); L.skid = 0.4; L.land = ''; L.getup = false; if (how === 'fore') L.flip = f; embers(S, L.x, L.y - 30, 6 + c.pow * 6 | 0, d > 0 ? -0.5 : PI + 0.5, 1.5, 2);
    if (how === 'crash') { k.play(L, 'launch', 0.34); k.hop(L, L.x + d * dist, 10, 0.34); L.land = 'slam'; } else if (how === 'knee' || how === 'fore') { k.play(L, 'crouchland'); k.go(L, L.x + d * dist, 0.34, k.eOut); }
    else if (how === 'reel') { k.play(L, 'stagger'); k.go(L, L.x + d * dist, 0.55, k.eOut); L.skid = 0.5; } else if (how) { k.play(L, 'hit'); k.go(L, L.x + d * dist, 0.4, k.eOut); }
  }
  // Fire with hard edges out of him: at() where, a the way, n how long, t seconds
  function jet(S, at, a, n, t) {
    var T = 0, was = S.st.clock, X = R.Pal.hex; S.fx.front.push(function (g, ox, fy) {
      var u, i, j, w, q, x, y, c = M.cos(a), s = M.sin(a), len, ph; T += M.max(0, S.st.clock - was); was = S.st.clock; u = T / t; if (u >= 1) return; q = at(); len = n * (u < 0.15 ? u / 0.15 : 1 - (u - 0.15) * 0.75); ph = M.floor(T * 24);
      for (j = 0; j < 3; j++) { g.fillStyle = X[E[2 + j]]; for (i = 0; i < len * (1 - j * 0.24); i += 2) { w = i / len; w = (6 + 22 * M.sin(M.min(1, w * 1.5 + 0.12) * PI * 0.5) * (1 - w * w)) * (1 - j * 0.3) * (1 - u * 0.5) * (0.8 + 0.25 * M.sin(ph * 2.1 + i * 0.35)); if (w < 1) continue;
        x = q.x - ox + c * i - M.sin(ph * 1.7 + i * 0.16) * i * 0.05 * s; y = fy + q.y + s * i + M.sin(ph * 1.7 + i * 0.16) * i * 0.05 * c; if (M.abs(c) > 0.7) g.fillRect(M.round(x), M.round(y - w / 2), 2, M.round(w)); else g.fillRect(M.round(x - w / 2), M.round(y), M.round(w), 2); } }
    });
  }
  function* up(c, S, t) { var k = S.kit, V = S.V, b = S.P.x < V.x; if (V.flip !== b) { k.play(V, 'tell_F', 0.26, 0, 1); yield 0.26; V.flip = b; k.play(V, 'tell_F', 0.24, 1, 0); } else k.play(V, 'rise'); yield t; }      // on his feet again, slowly
  function look(S) { S.P.flip = S.V.x < S.P.x; }

  // ---------------------------------------------------------------- your blade when it is no longer straight (the signature). pts(): from your hand to the point. heat 1 white .. 0 black
  var B = { on: false, pts: null, heat: 1, wound: null, a: 0 };
  function dots(g, L, w, col, ox, fy) { var i, j, n, a, b; g.fillStyle = R.Pal.hex[col]; for (i = 0; i + 1 < L.length; i++) { a = L[i]; b = L[i + 1]; n = M.ceil(M.max(M.abs(b[0] - a[0]), M.abs(b[1] - a[1])) * 2) || 1; for (j = 0; j <= n; j++) g.fillRect(M.round((a[0] + (b[0] - a[0]) * j / n - ox - w / 2) * 2) / 2, M.round((fy + a[1] + (b[1] - a[1]) * j / n - w / 2) * 2) / 2, w, w); } }
  function drawBlade(g, ox, fy) {
    var L; if (!B.on) return; L = B.pts(); if (typeof L[0][0] === 'number') L = [L]; L.forEach(function (q) { iron1(g, q, ox, fy); }); if (B.wound) B.wound().forEach(function (q) { iron1(g, q, ox, fy); });
  }
  function iron1(g, L, ox, fy) {
    var h = B.heat; dots(g, L, 4.5, INK, ox, fy); dots(g, L, 3, h > 0.75 ? E[4] : h > 0.5 ? E[3] : h > 0.25 ? E[2] : h > 0.08 ? E[0] : INK, ox, fy); dots(g, L, 1.5, h > 0.75 ? BN[5] : h > 0.5 ? E[4] : h > 0.25 ? E[3] : h > 0.08 ? E[1] : P7.steel[2], ox, fy);
  }
  var KINK = [0, 0, -0.2, 0.5, 1.2, 1.4, 0.4, -0.7, -1.3, -0.8, 0.3, 1, 0.8];
  function ray(p, a, n, bend) { var L = [], i, u, c = M.cos(a), s = -M.sin(a), w; for (i = 0; i <= 12; i++) { u = i / 12; w = bend ? KINK[i] * bend : 0; if (p.y + s * n * u > -1 && i > 2) break; L.push([p.x + c * n * u - s * w, p.y + s * n * u + c * w]); } return L; }
  // ---------------------------------------------------------------- his hammer by itself. x, y the middle of its head, a the way from the butt to the head
  var IRON = { on: false, hot: false, x: 0, y: 0, a: 0, cv: [] };
  function drawIron(g, ox, fy) {
    var N = 48, i, cv, q, X, Y, u, v, t, c, s, col, w = 184, m, n, f; if (!IRON.on) return; i = ((M.round(IRON.a * N / (2 * PI)) % N) + N) % N; m = IRON.hot; n = i + (m ? N : 0); cv = IRON.cv[n];
    if (!cv) { f = m; cv = IRON.cv[n] = document.createElement('canvas'); cv.width = cv.height = w; q = cv.getContext('2d'); t = i * 2 * PI / N; n = f; c = M.cos(t); s = M.sin(t); m = new Int16Array(w * w);
      for (Y = 1; Y < w - 1; Y++) for (X = 1; X < w - 1; X++) { u = (X + 0.5 - 92) / 2; v = (92 - Y - 0.5) / 2; col = u * c + v * s; v = -u * s + v * c; u = col; f = R.Grit.kit.fl(X, Y); col = 0;
        if (M.abs(u) < 6.6 && v > -11.4 && v < 10.6) col = n && v < -7.4 ? (v < -9.4 ? E[4] : E[3]) : M.abs(v) > 7.4 && M.abs(v) < 9 ? INK : f > 0.93 ? P7.steel[2] : v > 9 || u > 3 ? BN[4] : BN[3]; else if (u > -39 && u <= -6 && M.abs(v) < (u < -36 ? 2.2 : 1.5)) col = v > 0.3 ? BN[3] : P7.steel[1]; m[Y * w + X] = col; }
      for (Y = 1; Y < w - 1; Y++) for (X = 1; X < w - 1; X++) { col = m[Y * w + X] || (m[Y * w + X - 1] || m[Y * w + X + 1] || m[Y * w + X - w] || m[Y * w + X + w] ? INK : 0); if (col) { q.fillStyle = R.Pal.hex[col]; q.fillRect(X, Y, 1, 1); } } }
    g.imageSmoothingEnabled = false; g.drawImage(cv, M.round((IRON.x - ox - 46) * 2) / 2, M.round((fy + IRON.y - 46) * 2) / 2, 92, 92);
  }

  // ================================================================ STRIKE against his FEINT

  // Off his anvil into the air, and you cut a chain, not him. The blade that hung there nails his scarf to the floor, and he is still pulling when you come down
  add('S', 'pin', '', function* (c, A, L, d, S, k, o) {
    var x0 = L.x, q = { on: false }, e;
    H.near(S, 1); k.cut(L, 'feint', 0.44); k.play(A, 'tell_S', 0.1, 0, 2); yield 0.06; k.play(A, 'leap', 0.08); k.hop(A, 80, 10, 0.17, -15); sfx('leap', 1); yield 0.17; A.airborne = false; sfx('step', 1.4); sp(82, -16, 5, -PI / 2, 2, 130);
    A.trail = 0.3; k.play(A, 'air', 0.12, 0, 1); k.go(A, x0 - 22, 0.2, k.eLin); k.lift(A, -66, 0.2, k.eOut); yield 0.14; k.cut(A, 'slash2', 0.06); yield 0.065;      // past him, over his poke
    k.arc(A, 1, 30, 0); k.line(A.x + 6, A.y - 40, A.x + 40, A.y - 52, 3, 0.14); sfx('string', 1.4, 1); sfx('clank', 1.2, 0.8); sp(x0 + 18, A.y - 40, 9, -PI / 2, 3, 180); e = ROOM.drop(S, x0 + 27, { sec: 0.13, kind: 0, lean: -1 }); k.hold(0.03); yield 0.13;
    q.on = true; S.fx.front.push(function (g, ox, fy, t) { var i, a, b, x, y, w; if (!q.on) return; a = { x: L.x + (L.flip ? 5 : -5), y: L.y - 38 }; b = { x: x0 + 29, y: -7 }; for (i = 0; i <= 24; i++) { w = i / 24; x = a.x + (b.x - a.x) * w - ox; y = fy + a.y + (b.y - a.y) * w + M.sin(t * 60 + i) * 0.7; H.rect(g, INK, x - 1, y - 2, 3, 5); H.rect(g, P7.cloth[i % 5 ? 3 : 2], x, y - 1, 2, 3); } });      // his scarf, tight as a rope
    sfx('steal', 0.9, 0.8); L.flip = true; k.play(L, 'lock', 0.3, 0, 1); k.go(L, x0 - 7, 0.09, k.eOut); H.near(S, 1.35); k.play(A, 'fall', 0.16); yield 0.16;
    k.cut(A, 'strike', 0.1); soft(A, L.x - 33, 0, 0.1); A.trail = 0.2; yield 0.1; flat(k, A); k.arc(A, 0, 38, 1); sfx('cut_big', 0.9, 0.7); fell(c, S, 'back', 10); yield 0.13;
    k.play(L, 'stagger', 0.3, 1, 2); k.go(L, x0 - 3, 0.12, k.eIO); sfx('string', 0.7, 0.8); k.play(A, 'crouchland', 0.3, 1, 4); k.go(A, A.x - 10, 0.24, k.eOut); yield 0.18; q.on = false; sfx('curtain', 1.3, 0.8); R.Art.fx7.burst('blood', x0 + 18, -18, 1, 0, 1, 1, S.st); k.play(L, 'crouchland', 0.4, 1, 3); k.go(L, x0 - 9, 0.3, k.eOut); k.shake(2); sfx('step', 0.5); H.loose(S); yield 0.3;      // it tears, and he falls towards you
    k.play(L, 'rise', 0.4); k.play(A, 'land', 0.2); yield 0.26;
  });

  // His hammer comes up from below and there is a foot on it. You stand on your head under the great hammer, and push
  add('S', 'nail', '', function* (c, A, L, d, S, k) {
    var x0 = L.x - 6, t;
    H.near(S, 1.2); k.go(L, x0, 0.4, k.eIO); k.cut(L, 'feint', 0.56); k.play(A, 'tell_S', 0.2, 1, 3); k.go(A, x0 - 62, 0.2, k.eOut); yield 0.2;      // the butt pokes at you; you give it nothing
    k.play(A, 'land', 0.14); k.go(A, x0 - 56, 0.14); yield 0.12; k.play(A, 'leap', 0.1); k.puff(A.x, -40, true); k.go(A, x0 - 47, 0.24, k.eIO); k.lift(A, -45, 0.24, k.eOut); yield 0.24;
    A.airborne = false; k.halt(A); ride(S, L, A, 11); k.play(A, 'crouchland', 0.1, 1, 2); clang(S, A.x, A.y + 2, 0.5, -PI / 2); yield 0.08;      // boots on the iron
    S.hook = null; t = A.y; open(S, 1, AX); k.play(A, 'leap', 0.14); A.trail = 0.5; k.go(A, AX, 0.3, k.eLin); k.lift(A, -100, 0.3, k.eOut); S.flare(0.7, 1); sfx('whoosh_f', 0.6); k.line(A.x, t + 10, A.x, t - 50, 4, 0.16, 20, 22); k.kick(0, -7); embers(S, A.x, t, 10, -PI / 2, 0.8, 3); yield 0.14;
    k.play(A, 'flip', 0.16, 1, 2); yield 0.16; k.halt(A); A.airborne = false; k.pose(A, 'flip', 3); S.jolt(1); k.ring(A.x, -134, 30, 0.3, 0.24, 22, 4); sp(A.x, -134, 14, PI / 2, 2.6, 200); sfx('big_bell', 1.2, 0.7); sfx('step', 0.7); k.shake(3); k.play(L, 'tell_S', 0.5, 0, 2); k.hold(0.05); yield 0.16;      // the ceiling is a floor too. He is only now looking up
    k.cut(A, 'strike', 0.12); A.sink = true; k.lift(A, -8, 0.12, k.eIn); k.go(A, L.x - 38, 0.12, k.eIn); A.trail = 0.3; sfx('whoosh_s', 0.6); k.line(AX, -130, L.x - 24, -30, 7, 0.2); yield 0.11; close(S, A.x + 18); yield 0.01;
    A.sink = false; flat(k, A); k.slash(A.x + 6, -34, 40, 0.2, 1, 11, 1, 1); fell(c, S, 'knee', 7); quake(S, L.x - 12, 0.9); S.flare(0.5, 0.6); k.go(A, A.x - 5, 0.2); yield 0.24;      // your weight, and its length, are in him
    open(S, 1.1); k.play(A, 'flip', 0.36); k.hop(A, A.x - 30, 18, 0.34); A.land = 'land'; yield 0.38; H.loose(S); yield* up(c, S, 0.36);
  });

  // ================================================================ GUARD against his STRIKE

  // You are not where it comes down. It hits the horn of the anvil, and the other end stands up under his chin
  add('G', 'seesaw', '', function* (c, A, L, d, S, k, o) {
    var a = o.anvil, h; H.near(S, 1.15, AX); k.play(A, 'tell_G', 0.16, 0, 2); k.go(A, 62, 0.2, k.eIO); k.cut(L, 'strike', 0.42); k.go(L, AX + 30, 0.4, k.eIO); yield 0.2; k.play(A, 'guard', 0.2, 0, 1); sfx('guard_up', 1, 0.7); yield 0.16;
    k.play(A, 'sway', 0.24, 0, 1); zip(S, A, 45, 0.12); k.puff(A.x + 6, 30, false); yield 0.06; h = head(L); clang(S, h.x, -18, 0.8, -PI / 2); sfx('clang', 0.6, 1); L.haste = 0.05; k.hold(0.05);      // iron on iron, and the wrong end of it
    tw(a, 'tip', -1.35, 0.11, 'out'); tw(a, 'y', -17, 0.11, 'out'); tw(a, 'x', AX + 13, 0.11, 'out'); sfx('shove', 0.7, 1); yield 0.1; L.haste = 1;
    fell(c, S, 'back', 16); k.play(L, 'launch', 0.3, 0, 1); k.hop(L, L.x + 14, 7, 0.26); L.land = 'crouchland'; k.ring(L.x - 8, -40, 28, 1, 0.18, 23, 4); sp(L.x - 6, -40, 16, -PI / 2, 2.2, 260); sfx('stone', 0.8, 1); sfx('big_bell', 1.5, 0.6); k.kick(0, -6); S.jolt(0.6); k.hold(0.06); yield 0.1;
    k.play(A, 'low', 0.3, 1, 2); tw(a, 'tip', 0, 0.16, 'in'); tw(a, 'y', 0, 0.16, 'in'); tw(a, 'x', AX, 0.16, 'in'); yield 0.16; quake(S, AX + 4, 0.7); sfx('clang', 0.45, 1); sfx('step', 0.5); a.y = -3; tw(a, 'y', 0, 0.08, 'in'); H.loose(S); yield 0.22;
    k.play(A, 'stand', 0.2); k.play(L, 'rise', 0.44); yield 0.34;
  });

  // The overhead goes into the floor and stays there. The shaft is a road, and it leads to his face
  add('G', 'shaftrun', '', function* (c, A, L, d, S, k, o) {
    var x1 = A.x + 49, h, i;
    k.cut(L, 'smithHeavy', 0.74); k.go(L, x1, 0.66, k.eIO); k.play(A, 'tell_G', 0.6, 0, 3); H.near(S, 1.1); yield 0.6; k.play(A, 'deflect', 0.2, 0, 1); k.go(A, A.x - 15, 0.15, k.eOut); A.skid = 0.2; yield 0.08; h = head(L); sp(h.x, h.y, 10, 2.4, 1, 240); sfx('clash_s', 0.8); yield 0.06;      // you only show it the way down
    h = head(L); quake(S, h.x, 1); o.scars.push(h.x); S.flare(0.8, 0.9); k.hold(0.07); sfx('clang', 0.5, 1); L.t = 870; yield 0.08; H.near(S, 1.3); k.play(A, 'leap', 0.12); k.hop(A, h.x, 14, 0.15, -23); yield 0.15; A.airborne = false; sfx('step', 1.4); sp(h.x, -23, 5, -PI / 2, 2, 120); k.shake(1.2);
    k.play(A, 'sprint'); A.trail = 0.3; k.go(A, L.x - 22, 0.17, k.eLin); k.lift(A, -34, 0.17, k.eLin); for (i = 0; i < 2; i++) { yield 0.075; sfx('step', 1.5 + i * 0.2); sp(A.x - 6, A.y, 4, 2.6, 0.8, 150); }      // two steps up the shaft
    close(S, L.x - 14); k.cut(A, 'slash2', 0.12); k.go(A, L.x - 13, 0.1, k.eLin); k.lift(A, -31, 0.1); yield* k.slowmo(0.4, 0.3);      // the mask, very large
    open(S, 1.05); A.y = -34; k.arc(A, 1, 34, 1); fell(c, S, 'reel', 6); k.punch(0.15); k.play(A, 'flip', 0.38, 1, 5); A.trail = 0.4; k.hop(A, L.x + 48, 40, 0.42); A.land = 'crouchland'; yield 0.44;      // over his head, and down behind him
    A.skid = 0.2; k.go(A, A.x + 5, 0.24, k.eOut); H.loose(S); yield 0.24; look(S); k.play(A, 'land', 0.2); yield 0.1; yield* up(c, S, 0.4);
  });

  // ================================================================ FEINT against his GUARD

  // Your blade goes through his fire and throws a fan of it at him. He guards the light. You come behind it
  add('F', 'coals', '', function* (c, A, L, d, S, k, o) {
    var x0 = L.x, i, u = { v: 0 }, fan = [];
    H.near(S, 1.1); k.play(L, 'guard', 0.24, 0, 1); k.play(A, 'dash'); A.trail = 0.2; k.go(A, 66, 0.12, k.eIO); yield 0.12; k.cut(A, 'low', 0.1); k.go(A, 76, 0.12); yield 0.08;
    for (i = 0; i < 64; i++) fan.push([-1.3 + 1.42 * R.Grit.h(i, 1, 5), 0.25 + 0.85 * R.Grit.h(i, 2, 5), R.Grit.h(i, 3, 5)]); S.fx.front.push(function (g, ox, fy) {      // the fan: every coal a streak, its head bright
      var q, i, r, n, x, y, c, s; if (u.v <= 0 || u.v >= 1) return; for (i = 0; i < fan.length; i++) { q = fan[i]; r = 6 + q[1] * 118 * (1 - M.pow(1 - u.v, 2.2)); c = M.cos(q[0]); s = M.sin(q[0]); x = 84 + c * r; y = M.min(-1, -8 + s * r + 60 * u.v * u.v); n = (4 + 9 * q[2]) * (1 - u.v); if (q[2] < u.v - 0.3) continue;
        dots(g, [[x - c * n, y - s * n], [x, y]], 1 + q[2], u.v < 0.2 ? E[4] : E[2 + (i % 2)], ox, fy); dots(g, [[x, y], [x + 0.6, y]], 1.5 + q[2] * 1.5, u.v < 0.5 ? P7.gold[5] : E[4], ox, fy); }
    });
    tw(u, 'v', 1, 0.62, 'lin'); S.flare(1, 0.5); sfx('gust', 1.3, 1); sfx('ember', 1.2, 1); sp(90, -8, 22, -0.5, 1.2, 330); k.kick(4, -2); k.slash(78, -10, 36, -0.4, 1, 9, 0.6, 1); k.play(L, 'tell_G', 0.14, 1, 3); yield 0.12; k.play(L, 'guard', 0.3, 1, 2); clang(S, x0 - 24, -32, 0.35, PI); sfx('ember', 0.8, 0.8); tw(o, 'coals', M.max(o.coals, 0.45), 0.4, 'out');      // it breaks on his hammer
    k.play(A, 'slide'); A.trail = 0.4; S.st.top = 'r'; zip(S, A, x0 + 38, 0.27, k.eDash); sfx('dash', 1.2, 0.8); yield 0.2; k.play(L, 'parry', 0.3, 0, 1); yield 0.08; S.st.top = 'p'; A.flip = true; k.cut(A, 'slash2', 0.09); yield 0.09;
    k.arc(A, 1, 38, 1); sfx('cut_big', 1.1, 0.8); fell(c, S, 'fore', 14, -1); k.play(L, 'stagger', 0.4, 2, 3); k.puff(L.x - 6, -40, true); embers(S, L.x - 10, -4, 10, -PI / 2, 2, 2); k.hop(A, A.x + 6, 10, 0.24); A.land = 'crouchland'; yield 0.26; k.play(L, 'crouchland', 0.3, 1, 3); for (i = 0; i < 3; i++) sp(L.x - 14 + i * 6, -2, 5, -PI / 2, 1.4, 160); sfx('ember', 0.6, 0.9); k.shake(2); yield 0.24; H.loose(S); yield* up(c, S, 0.14);      // on his hands, in his own coals
  });

  // The blow he guards against never leaves your shoulder. The door goes up; you go in under it, into the oven
  add('F', 'oven', '', function* (c, A, L, d, S, k) {
    var x0 = L.x, q;
    H.near(S, 1.15); k.play(L, 'tell_G', 0.3, 0, 2); k.play(A, 'land', 0.1); yield 0.08; k.play(A, 'leap', 0.12); k.puff(A.x, -50, true); A.trail = 0.3; k.hop(A, x0 - 62, 46, 0.4); yield 0.12; k.play(A, 'air', 0.3, 1, 1); sfx('whoosh_s', 0.7); yield 0.1; k.play(L, 'parry', 0.2, 0, 1); yield 0.17;                       // it is going to come from above. Everybody can see that
    flat(k, A); k.play(A, 'slide'); k.puff(A.x, 0, true); k.go(A, x0 - 38, 0.2, k.eOut); A.skid = 0.2; sfx('dash', 1.2, 0.8); yield 0.13; close(S, x0 - 16); yield 0.04;
    k.cut(A, 'thrust', 0.08); k.go(A, x0 - 40, 0.08); k.lift(A, -13, 0.08); yield 0.08; q = chest(L); k.play(L, 'hit', 0.1, 0, 0); k.line(A.x, -30, q.x + 8, -31, 3, 0.2); clang(S, q.x, q.y, 0.7, 2.8); sfx('hit', 0.7, 0.8); L.white = 30; SM.heat = 1; A.airborne = false; yield 0.05; k.shake(2); embers(S, q.x, q.y, 6, 2.9, 0.7, 2); L.hurt = 0.2; sfx('gust', 0.5, 0.8); tw(S.o, 'fire', 0.25, 0.2); yield 0.24;      // in to the hilt. All the fire in the room breathes in
    open(S, 1); tw(S.o, 'fire', 1, 0.1); S.flare(1, 1.1); S.jolt(1); jet(S, function () { return { x: L.x + 8, y: L.y - 34 }; }, -0.95, 96, 0.7); sfx('door_burst', 0.6, 1); embers(S, L.x + 8, -36, 16, -0.4, 1, 3.4); k.ring(L.x + 8, -36, 60, 1, 0.26, 21, 4); fell(c, S, 'crash', 26);
    k.play(A, 'flip', 0.4, 1, 5); A.trail = 0.3; k.hop(A, A.x - 30, 26, 0.4); A.land = 'land'; yield 0.35; thud(S, 1.1); A.skid = 0.3; yield 0.3; SM.heat = 0; H.loose(S); yield* up(c, S, 0.5);
  });

  // ================================================================ THE LAST ONES

  // THE SIGNATURE. White hot is too soft. Your sword goes round his shaft like a rope; he swings you round the whole room on it, and then his own hammer has to beat it straight
  add('S', 'rope', 'z', function* (c, A, L, d, S, k, o) {
    var w = { a: PI, r: 40, h: 0, sp: 0, on: false }, r = { u: 0 }, i, n, h, x, p, side, drops = [30, 150, 44, 138, 62];
    // from your hand to the shaft of his hammer, and three turns round it
    function shaft() { var q, z; if (w.on) return { x: w.hx, y: w.hy, c: (w.hx - L.x) / 26, s: (w.hy + 34 - w.h * 0.12) / 26 }; q = head(L); z = { x: L.x - 16, y: -28 }; return { x: (q.x + z.x) / 2, y: (q.y + z.y) / 2, c: (q.x - z.x) / 28, s: (q.y - z.y) / 28 }; }
    function rope() { var a = grip(A), b = shaft(), i, u, s = ray(a, 0.5, 37, 0), v = r.u; return s.map(function (q, i) { u = i / 12; return [q[0] + (a.x + (b.x - a.x) * u - q[0]) * v, q[1] + (a.y + (b.y - a.y) * u + M.sin(u * PI) * 5 - q[1]) * v]; }); }
    function wound() { var b = shaft(), l = [], i, x, y; if (r.u < 0.6) return l; for (i = -1; i < 2; i++) { x = b.x + b.c * i * 5.5; y = b.y + b.s * i * 5.5; l.push([[x - b.s * 4 - 1.5, y + b.c * 4], [x + b.s * 4 + 1.5, y - b.c * 4]]); } return l; }
    // 1. his poke finds nobody: you are at his fire, and your blade is in it
    H.near(S, 1.2); k.cut(L, 'feint', 0.5); k.go(L, 128, 0.4, k.eIO); k.play(A, 'sway', 0.16, 0, 1); k.go(A, 50, 0.16, k.eOut); yield 0.18; k.cut(A, 'thrust', 0.08); k.go(A, 58, 0.08); yield 0.08; R.Art.bareYou7 = true; B.on = true; B.heat = 0.1; B.wound = null; B.pts = function () { var g = A.rig7.hist; return ray(grip(A), A.flip ? PI - g[2] * PI / 180 : g[2] * PI / 180, 37, 0); }; tw(B, 'heat', 1, 0.36, 'lin'); sfx('ember', 0.7, 1); sfx('gust', 1.4, 0.7); S.flare(0.8, 0.8); close(S, 84, 1.5);
    for (n = 0; n < 4; n++) { sp(96, -24, 7, -1.2, 1.6, 200); yield 0.09; } k.play(L, 'tell_G', 0.3, 0, 2);
    // 2. white. You strike
    B.heat = 1; open(S, 1.2); k.play(A, 'dash', 0.06); yield 0.05; k.cut(A, 'strike', 0.1); k.play(L, 'lock', 0.4, 0, 1); k.go(A, L.x - 60, 0.1, k.eIn); A.trail = 0.1; sfx('whoosh_s', 0.8); yield 0.1;
    // 3. and it does not ring. It goes round
    close(S, L.x - 30, 1.7); k.halt(A); A.haste = 0.1; B.pts = rope; B.wound = wound; tw(r, 'u', 1, 0.16, 'out'); L.haste = 0.1; sfx('string', 0.5, 1); sfx('ember', 0.5, 0.8); h = shaft(); sp(h.x, h.y, 10, -PI / 2, 4, 120); yield 0.2; sfx('silence', 1, 0.8); yield 0.2; k.shake(1); sfx('tick', 0.6, 0.8); yield 0.24;      // you both look at it
    // 4. far: he turns, and you are on the end of it
    open(S, 1, AX); A.haste = L.haste = 1; x = 96; k.go(L, x, 0.3, k.eIO); sfx('yank', 0.6, 1); w.on = true; w.hx = L.x - 24; w.hy = -30; w.a = PI; w.r = 42; tw(w, 'r', 74, 0.8, 'out'); tw(w, 'h', -78, 1.9, 'io'); w.sp = 5; tw(w, 'sp', 13, 1.1, 'in'); k.play(A, 'float'); side = -1; n = 0;
    S.hook = function (dt) {
      var c1, s1, f; w.a += w.sp * dt; c1 = M.cos(w.a); s1 = M.sin(w.a); A.x = A.px = x + c1 * w.r - (x - AX) * M.abs(c1); A.y = -6 + w.h + s1 * 9; A.flip = c1 > 0; S.st.top = s1 > 0 ? 'p' : 'r'; w.hx = L.x + c1 * 25; w.hy = -34 + w.h * 0.25 + s1 * 4;
      f = M.floor(w.a / (PI / 4) + 0.5) % 8; k.pose(L, 'whirl', (f + 8) % 8); L.flip = false; f = c1 > 0 ? 1 : -1; if (M.abs(c1) > 0.93 && f !== side) { side = f; k.shake(1.5 + n * 0.5); sfx('swing', 0.7 + n * 0.1, 0.9); if (w.h < -18 && drops.length) { n++; ROOM.drop(S, side < 0 ? [24, 38, 30][n % 3] : [154, 140, 148][n % 3], { sec: 0.4 + 0.12 * n, lean: side }); sp(A.x, A.y - 26, 16, -PI / 2, 4, 260); sfx('clang', 1 + n * 0.1, 0.9); S.jolt(1); k.kick(side * 5, 0); drops.pop(); } }
    };
    R.Art.smithBare7 = true; S.fx.front.unshift(function (g, ox, fy) { if (!w.on) return; IRON.x = w.hx; IRON.y = w.hy; IRON.a = M.atan2(-(w.hy + 32), w.hx - L.x); IRON.on = true; }); L.trail = 0; yield 1.75;
    // 5. it lets go
    S.hook = null; w.on = false; IRON.on = false; B.wound = null; R.Art.smithBare7 = false; L.flip = true; k.play(L, 'stagger', 0.5, 1, 2); k.halt(L); k.go(L, 118, 0.4, k.eOut); S.st.top = 'p'; B.heat = 0.8; B.pts = function () { return ray(grip(A), B.a, 34, 4.4); }; B.a = 2.6; A.flip = false; k.play(A, 'flung'); sfx('whoosh_f', 0.6, 1); sfx('string', 1.6, 0.8); k.lift(A, 0, 0.3, k.eIn); A.airborne = false; zip(S, A, 30, 0.3, k.eLin); yield 0.3;
    flat(k, A); k.play(A, 'crouchland', 0.5, 1, 4); B.a = 0.2; quake(S, 32, 0.5); zip(S, A, 44, 0.25); yield 0.3; ROOM.drop(S, 26, { sec: 0.12, lean: 1 }); yield 0.16; ROOM.drop(S, 58, { sec: 0.12, lean: -1, kind: 1 }); yield 0.2;
    // 6. near: a sword like a root
    close(S, 56, 1.7); k.play(A, 'regard', 0.3, 0, 1); B.a = 1.4; sfx('silence', 1, 0.7); yield 0.42; sfx('hunt_step', 0.6, 0.9); k.shake(1.6); k.play(L, 'smithWalk'); L.x = L.px = 158; k.go(L, 136, 0.9, k.eLin); yield 0.26;
    // 7. you lay it on his anvil, and wait
    open(S, 1.25, 92); k.play(A, 'walk'); k.go(A, 60, 0.3, k.eIO); yield 0.24; sfx('hunt_step', 0.55, 1); k.shake(2); k.play(A, 'thrust', 0.2, 2, 2); B.pts = function () { return ray({ x: grip(A).x, y: -18 }, 0, 40, 3.4); }; sfx('clank', 1.2, 0.6); sp(84, -17, 5, -PI / 2, 2, 90); yield 0.34;
    k.play(L, 'smithHeavy', 0.62, 0, 3); S.flare(0.5, 1); sfx('shove', 0.5, 0.8); yield 0.5; sfx('silence', 1, 1); H.near(S, 1.35, 92); yield 0.34;      // he cannot leave a crooked blade alone
    // 8. his hammer, his anvil, your sword
    k.cut(L, 'smithHeavy', 0.09); sfx('whoosh_s', 0.4, 1); yield 0.09; B.pts = function () { return ray({ x: grip(A).x, y: -17 }, 0, 40, 0); }; B.heat = 1; o.anvil.hot = 1; tw(o.anvil, 'hot', 0, 2.4); clang(S, AX + 2, -18, 1.3, -PI / 2); sp(AX, -18, 34, -PI / 2, 2.8, 380); k.ring(AX, -16, 90, 0.4, 0.4, 22, 5); S.jolt(1); S.flare(1, 0.8); sfx('big_bell', 0.8, 1); sfx('clang', 0.45, 1); k.shake(7); k.kick(0, 9); k.hold(0.16); yield 0.16;
    // 9. straight. Up through him
    k.play(L, 'parry', 0.4, 0, 1); k.go(L, 142, 0.2, k.eOut); B.pts = function () { return ray(grip(A), B.a, 40, 0); }; B.a = 0.1; k.play(A, 'leap', 0.1); k.hop(A, 88, 5, 0.1, -15); yield 0.1; A.airborne = false; sfx('step', 1.3); k.cut(A, 'thrust', 0.09); k.go(A, L.mx1 - 27, 0.1, k.eIn); tw(B, 'a', 1.02, 0.1, 'in'); k.lift(A, -10, 0.1); yield 0.1; close(S, L.x - 8, 1.7); B.pts = function () { var q = ray(grip(A), B.a, 66, 0); return [q.slice(0, 4), q.slice(9)]; };      // in, and out by his shoulder
    A.airborne = false; k.halt(A); p = { x: L.x, y: -34 }; k.line(L.x - 12, -20, L.x + 22, -92, 6, 0.3); H.land(c, S, 1); k.halt(L); k.pose(L, 'launch', 1); L.y = -5; L.airborne = false; sp(L.x + 8, -58, 30, -1.1, 0.9, 380); sfx('final_blow', 1, 1); sfx('cut_big', 0.6, 1); k.punch(0.3); k.hold(0.26); L.hurt = 0.3; yield 0.12; jet(S, function () { return { x: L.x + 10, y: L.y - 48 }; }, -1.15, 110, 1); sfx('door_burst', 0.45, 1); S.flare(1, 1.6); embers(S, L.x + 8, -50, 18, -1.1, 1, 3.4); open(S, 1.1, 112); k.shake(4); yield 0.42;
    // 10. he goes over, and the ceiling comes after him
    A.airborne = false; k.play(L, 'launch', 0.36, 1, 4); k.hop(L, 128, 8, 0.36); k.play(A, 'flip', 0.36, 1, 5); k.hop(A, 68, 16, 0.4); A.land = 'crouchland'; B.pts = function () { return ray(grip(A), B.a, 38, 0); }; tw(B, 'a', -0.3, 0.3); yield 0.36; L.land = ''; flat(k, L); k.play(L, 'slam', 0, 1); L.down = true; thud(S, 1.4); sfx('stone', 0.6, 1); open(S, 1, 96); yield 0.14; for (i = 0; i < 3; i++) { ROOM.drop(S, [164, 46, 33][i], { sec: 0.14, lean: [1, -1, -1][i] }); yield 0.16; }
    // 11. yours goes black
    k.play(A, 'stand', 0.3); B.a = -0.62; S.hook = function () { SM.heat = 0; }; tw(B, 'heat', 0, 1.3, 'lin'); tw(o, 'mist', 0.5, 0.8); H.jump(S, 1.34, 106); for (n = 0; n < 4; n++) { h = B.pts(); h = h[h.length - 3]; SMOKE.rise(h[0], h[1], 3, -PI / 2, 1, 1); sfx('ember', 1.4 - n * 0.2, 0.7 - n * 0.12); yield 0.3; } k.burst('ash', A.x + 22, -14, 8, -PI / 2, 1.2, 1); yield 0.2;
  });

  // Three times you catch it. The third takes it out of his hands: up the chimney it goes. He looks at them. Then it comes back
  add('G', 'own', 'hz', function* (c, A, L, d, S, k, o) {
    var h, x1 = 113, i;
    H.near(S, 1.2); k.play(A, 'tell_G', 0.4, 0, 3); k.go(A, 64, 0.2, k.eIO); k.cut(L, 'strike', 0.46); k.go(L, x1, 0.42, k.eIO); yield 0.46; k.play(A, 'guard', 0.16, 0, 1); clang(S, A.x + 20, -30, 0.7, -2.2); k.go(A, A.x - 8, 0.2, k.eOut); A.skid = 0.2; k.play(L, 'parry', 0.2, 0, 1); yield 0.2;
    k.play(L, 'tell_S', 0.14, 1, 3); k.play(A, 'land', 0.1); yield 0.14; k.cut(L, 'slash2', 0.1); k.go(L, x1 - 8, 0.1); yield 0.1; k.play(A, 'deflect', 0.2, 0, 1); clang(S, A.x + 20, -34, 1, -2); sfx('clash_g', 0.8, 1); k.go(A, A.x - 7, 0.2, k.eOut); A.skid = 0.2; yield 0.18;
    k.play(L, 'smithHeavy', 0.44, 1, 3); SM.heat = 1; S.flare(0.6, 0.6); k.play(A, 'low', 0.4, 0, 0); yield 0.42; k.cut(L, 'smithHeavy', 0.13); k.go(L, A.x + 47, 0.12); yield 0.03; k.cut(A, 'slash2', 0.08); yield 0.085;
    h = head(L); IRON.on = true; IRON.hot = true; IRON.x = h.x; IRON.y = h.y; IRON.a = 2.2; R.Art.smithBare7 = true; k.arc(A, 1, 38, 1); clang(S, h.x, h.y, 1.3, -PI / 2); sfx('guard_break', 0.8, 1); sfx('clash', 0.6, 1); k.kick(0, -8); k.hold(0.12); open(S, 1, AX); k.line(h.x, h.y, 86, -190, 5, 0.2); tw(IRON, 'x', 88, 0.36, 'out'); tw(IRON, 'y', -230, 0.36, 'lin'); tw(IRON, 'a', 2.2 + 11, 0.36, 'lin'); k.play(L, 'parry', 0.3, 0, 1); k.go(L, L.x + 14, 0.34, k.eOut); L.skid = 0.3; sfx('whoosh_f', 0.5, 1); yield 0.24;
    S.jolt(1); sfx('big_bell', 0.9, 0.9); sp(88, -136, 22, PI / 2, 2.8, 240); k.shake(4); yield 0.2; IRON.on = false; SM.heat = 0; k.play(A, 'land', 0.2); sfx('silence', 1, 1);
    // he looks at his hands; you look up, and take one step back
    H.near(S, 1.3, 80); k.play(L, 'lookhands7', 1.1, 1, 3); yield 0.34; k.play(A, 'walk', 0.3); k.go(A, A.x - 9, 0.34, k.eLin); sfx('step', 1.1, 0.6); yield 0.36; k.play(A, 'stand'); H.near(S, 1.05, AX + 6); yield 0.1;
    for (i = 0; i < 4; i++) { k.burst('ash', L.x + rnd(-8, 8), -120, 2, PI / 2, 1, 1); SMOKE.rise(L.x + rnd(-9, 9), -120 + i * 8, 2, PI / 2, 0.5, 0.8); sfx('tick', 0.7 + i * 0.1, 0.5); yield 0.07; } k.play(L, 'bentback', 0.4, 0, 1); yield 0.16;      // soot. He looks up too
    IRON.on = true; IRON.hot = false; IRON.x = L.x - 2; IRON.y = -250; IRON.a = -PI / 2; sfx('whoosh_s', 0.35, 1); tw(IRON, 'y', -44, 0.13, 'in'); k.line(L.x - 2, -240, L.x - 2, -60, 8, 0.24); yield 0.13;
    H.land(c, S, 1); sfx('final_blow', 1, 1); sfx('slam', 0.4, 1); sfx('stone', 0.5, 1); k.halt(L); k.play(L, 'crouchland', 0.2, 1, 2); L.hurt = 0.3; tw(IRON, 'y', -10, 0.07, 'in'); k.hold(0.22); k.punch(0.3); yield 0.07; quake(S, L.x, 1.6); o.scars.push(L.x); S.flare(1, 1.8); S.jolt(1); H.stone(S, L.x, -4, 18, 1); H.stone(S, L.x, -4, 18, -1); k.play(L, 'slam', 0.4, 1, 3); L.flip = true; L.down = true; yield 0.06; IRON.on = false; R.Art.smithBare7 = false; for (i = 0; i < 4; i++) { k.puff(L.x + rnd(-20, 20), rnd(-60, 60), true); embers(S, L.x + rnd(-10, 10), -14, 5, -PI / 2, 1.4, 2.4); yield 0.09; }
    ROOM.drop(S, 32, { sec: 0.2, lean: 1 }); S.hook = function () { SM.heat = 0; }; H.near(S, 1.2); yield 0.5; k.play(A, 'sheathe7'); sfx('sheathe', 0.9, 0.8); yield 0.7;
  });

  // You stop his chimney with your cloak. The fire dies; now he is the only lamp in the room. One line. Then he walks three more steps, because nobody has told him
  add('F', 'flue', 'hz', function* (c, A, L, d, S, k, o) {
    var x0 = L.x, f0 = M.max(0.6, o.fire), cl = { u: 0 }, h, i, q; H.near(S, 1.1); k.play(L, 'guard', 0.3, 0, 2); k.play(A, 'dash'); A.trail = 0.2; k.go(A, x0 - 62, 0.13, k.eIO); yield 0.14; h = head(L); k.play(A, 'leap', 0.1); k.hop(A, h.x, 12, 0.17, h.y - 11); sfx('leap', 1); yield 0.17;
    clang(S, h.x, h.y - 10, 0.35, -PI / 2); open(S, 1, AX); A.airborne = false; k.play(A, 'air', 0.3, 0, 1); A.trail = 0.4; k.go(A, AX, 0.3, k.eOut); k.lift(A, -168, 0.3, k.eOut); sfx('whoosh_f', 0.7, 1); k.play(L, 'tell_G', 0.4, 0, 3); yield 0.3; put(A, AX, -166); k.play(A, 'crouchland', 0.24, 1, 2); S.jolt(0.7); sfx('clank', 0.6, 1);      // on the great hammer, in the throat of it
    S.fx.front.push(function (g, ox, fy, t) { var x, n, y, W = P7.wood; if (cl.u <= 0) return; n = 41 * cl.u; for (x = -n; x <= n; x += 2) { y = fy - 169 + M.abs(x) * 0.1 + M.sin(x * 0.4 + t * 9) * 1.6; H.rect(g, INK, AX + x - ox, y - 1, 2, 13 + (R.Grit.h(x + 90, 3, 7) * 7 | 0)); H.rect(g, W[(x + 90) % 6 ? 2 : 3], AX + x - ox, y, 2, 6 + (R.Grit.h(x + 90, 5, 7) * 5 | 0)); H.rect(g, W[3], AX + x - ox, y, 2, 1); } });      // your cloak from wall to wall
    tw(cl, 'u', 1, 0.14, 'out'); sfx('curtain', 0.8, 1); yield 0.16; sfx('gust', 0.4, 1); tw(o, 'fire', 0, 0.55, 'in'); tw(o, 'mist', 1, 0.6); S.live.flare = 0; yield 0.34; sfx('candle_out', 0.6, 1); sfx('silence', 1, 1);
    // black. He is still guarding
    q = 1; S.hook = function () { SM.heat = q; if (q) S.live.flare = 0; }; S.fx.back.push(function (g, ox, fy, t) {      // the light of his oven, on the wall behind him and on the floor
      var i, n, a, r, b = R.Grit.beat(), h = R.Grit.h, c; if (!q || o.fire > 0.3) return; for (i = 0; i < 150; i++) { a = -h(i, 1, 41) * PI; r = 12 + h(i, 2, 41) * 58 * (0.9 + 0.1 * h(b, 1, 3)); n = 3 + h(i, 3, 41) * 9 * (1 - r / 90); if (h(i, b, 5) < r / 130) continue; c = r < 30 ? E[3] : r < 48 ? E[2] : E[1]; dots(g, [[L.x + M.cos(a) * r, -28 + M.sin(a) * r], [L.x + M.cos(a) * r + n, -28 + M.sin(a) * r - n]], 1.5, c, ox, fy); }
      for (i = 0; i < 24; i++) { r = (h(i, 4, 41) - 0.5) * 110; H.rect(g, E[M.abs(r) < 26 ? 3 : 2], L.x + r - ox, fy + 1 + h(i, 5, 41) * 12, 5 + h(i, b, 6) * 9, 1); }
    }); H.jump(S, 1.4, x0 - 8); k.play(L, 'tell_F', 0.2, 0, 1); yield 0.24; L.flip = false; sfx('step', 0.5, 0.8); k.play(L, 'guard', 0.5, 0, 2); yield 0.34; sfx('tick', 0.5, 0.8); yield 0.1;      // he looks for you on the wrong side
    tw(cl, 'u', 0, 0.1); k.play(A, 'fall'); A.x = A.px = x0 - 44; soft(A, x0 - 44, 0, 0.17); A.trail = 0.3; k.line(x0 - 44, -160, x0 - 44, -40, 2, 0.2); yield 0.17; flat(k, A); sfx('step', 1.3, 0.7); k.play(A, 'crouchland', 0.2, 1, 2); yield 0.12; k.play(A, 'iai'); A.trail = 0.3; open(S, 1, AX); zip(S, A, x0 + 40, 0.12, k.eOut); sfx('whoosh_s', 1.2, 1); yield 0.05; k.line(x0 - 130, -27, x0 + 130, -25, 7, 0.5); H.land(c, S, 1); L.flip = false; k.halt(L); k.play(L, 'guard', 0.3, 2, 3); sfx('final_blow', 1, 1); k.hold(0.2); yield 0.3; k.play(A, 'stand'); A.flip = false; yield 0.3;
    // the draught comes back, and the fire with it
    sfx('gust', 1, 1); tw(o, 'fire', f0, 0.5, 'out'); tw(o, 'mist', 0, 0.9); yield 0.2; H.near(S, 1.2); k.play(L, 'smithWalk'); k.go(L, x0 - 22, 0.6, k.eLin); for (i = 0; i < 3; i++) { h = chest(L); embers(S, h.x - 16, h.y, 3, 2.6, 1, 1.2); if (i & 1) { k.shake(1.6); sfx('step', 0.4, 0.9); } yield 0.2; }
    k.play(A, 'sheathe7'); k.play(L, 'tell_S', 0.5, 0, 3); sfx('ember', 0.5); yield 0.46; k.hold(0.1); S.flare(1, 1.4); S.jolt(1); H.near(S, 1.05); jet(S, function () { return { x: L.x - 6, y: L.y - 32 }; }, -PI / 2 - 0.4, 104, 1.1); sfx('door_burst', 0.45, 1); k.shake(4); embers(S, L.x - 8, -34, 18, -PI / 2, 2, 3); k.play(L, 'stagger', 0.6, 0, 3); yield 0.5; q = 0; k.play(L, 'kneel'); quake(S, L.x, 0.7); k.burst('ash', L.x, -30, 14, -PI / 2, 1.4, 1.1); H.near(S, 1.25); sfx('silence', 1, 0.6); yield 0.45;
  });

  ROOM.lend('felling', 'driven', 'saddle');      // good as they are, and nowhere else but here
})(globalThis.RIVAL = globalThis.RIVAL || {});
