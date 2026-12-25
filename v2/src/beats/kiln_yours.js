// SHOW ME MY RIVAL 2.0 - the Kiln: what your sword does to the smith, and the blows that meet. See classic.js.
// You are small, low and fast; he is a chimney with a hammer. Nothing you do lifts him: he is turned, tipped, put on a knee, felled.
(function (R) {
  'use strict';
  var PI = Math.PI, STEEL = 28, RED = 19, AX = 96;                     // AX: the anvil
  // flags as in classic.js. No drawing in black here: a held picture with both of them in it says more (blow() makes one from pow 1.3 on)
  function add(cell, id, who, flags, fn) {
    R.Classic.add('kiln', cell, id, who, flags, function* (c, A, L, d, S) {
      var ok = false; c.cp = STEEL; c.cr = RED; c.pow = Math.min(c.pow, 1.18);
      S.kit.col(c.won === 'r' ? RED : STEEL); S.st.top = c.won === 'r' ? 'r' : 'p';
      run(S); try { yield* fn(c, A, L, d, S); ok = true; } finally { if (!c.fatal || !ok) S.st.front = null; S.P.zip = S.V.zip = null; R.Art.smith7.heat = 0; S.P.free = S.V.free = false; S.kit.ts(1); if (!c.fatal || !ok) S.st.each = null; S.V.trail = S.P.trail = 0; }
    });
  }
  function sgn(v) { return v < 0 ? -1 : 1; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function rad(d, a) { return d > 0 ? a : PI - a; }                    // an angle seen from the one who looks along d
  function head(V) { var h = R.Art.smithHead7(V); return { x: V.x + (V.flip ? -h[0] : h[0]), y: V.y - h[1] }; }      // where the head of his hammer is now, in the world
  function chest(V) { return { x: V.x + (V.flip ? -11 : 11), y: V.y - 32 }; }
  function near(S, z, x) { var k = S.kit; k.cam.zf = z; k.cam.hold = x === undefined ? null : x; k.cam.fast = 9; }
  function wide(S) { var k = S.kit; k.cam.zf = 0; k.cam.hold = null; k.cam.fast = 6; S.P.free = S.V.free = false; }
  // CUT in: the picture is 90 wide about x and the place grows with the bodies. open: cut out again
  function close(S, x) { var m = S.kit.cam; m.zf = 1.7; m.zt = 2; m.punch = 0.1; m.hold = m.foc = x; m.look = 0; m.fast = 9; S.P.free = S.V.free = true; }
  function open(S, z, x) { var m = S.kit.cam; m.zf = z || 1; m.zt = 1 + (m.zf - 1) * 1.5; m.hold = x === undefined ? null : x; m.foc = x === undefined ? (S.P.x + S.V.x) / 2 : x; m.look = 0; m.fast = 6; S.P.free = S.V.free = false; }
  // the last blow of a fight, without the stage's black and white drawing
  function last(c, S, how, d) { var f = c.fatal; c.fatal = false; c.pow = 1.18; S.kit.blow(c, how, 0, 0, d); c.fatal = f; S.kit.sfx('final_blow'); S.kit.punch(0.3); S.kit.hold(0.2); }
  function embers(S, x, y, n, dir, spread, v) { dir = dir === undefined ? -PI / 2 : dir; S.kit.burst('ember', x, y, n, dir, spread || 1.4, v || 1.6); while (n-- > 0) one(x, y, dir, spread || 1.4, (v || 1.6) * 62, 0.45 + 0.6 * Math.random(), -50); }
  // Sparks. The seventh fight's places do not draw the stage's own, and a smithy without sparks is a kitchen: a streak as long as it is quick, white, yellow, orange, gone; they fall and they jump once
  var KS = [], KN = 0, HOT = null;
  function one(x, y, dir, spread, v, life, gr) { var q = KS[KN] || (KS[KN] = {}), a = dir + (Math.random() - 0.5) * spread, w = v * (0.3 + 0.7 * Math.random()); KN = (KN + 1) % 160; q.x = x + Math.cos(a) * w * 0.03; q.y = y + Math.sin(a) * w * 0.03; q.vx = Math.cos(a) * w; q.vy = Math.sin(a) * w; q.t = 0; q.life = life; q.gr = gr; }
  function sp(x, y, n, dir, spread, v) { n = Math.ceil(n * 1.5); while (n-- > 0) one(x, y, dir, spread, v * 1.25, 0.16 + 0.34 * Math.random(), 460); }
  function fly(dt) { var i, q; for (i = 0; i < KS.length; i++) { q = KS[i]; if (q.t >= q.life) continue; q.t += dt; q.vy += q.gr * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - 2 * dt; if (q.y > 0 && q.vy > 0) { q.y = 0; q.vy *= -0.4; q.vx *= 0.6; } } }
  function sparks(g, ox, fy) {
    var i, j, q, u, m, n, H = R.Pal.hex, E = R.Pal.R7.ember; if (!HOT) HOT = [H[R.Pal.R7.bone[R.Pal.R7.bone.length - 1]], H[E[E.length - 1]], H[E[E.length - 2]], H[E[E.length - 3]]];
    for (i = 0; i < KS.length; i++) { q = KS[i]; if (q.t >= q.life) continue; u = q.t / q.life; g.fillStyle = HOT[u < 0.2 ? 0 : u < 0.5 ? 1 : u < 0.8 ? 2 : 3]; m = Math.max(Math.abs(q.vx), Math.abs(q.vy)) || 1; n = Math.min(7, m * 0.032);
      for (j = 0; j <= n; j++) g.fillRect(Math.round(q.x - ox - q.vx / m * j), Math.round(fy + q.y - q.vy / m * j), 1, 1); }
  }
  R.Kiln7 = { fly: fly, draw: sparks, sp: sp, clear: function () { KS.length = KN = 0; }, rise: function (x, y, n, dir, spread, v) { while (n-- > 0) one(x, y, dir === undefined ? -PI / 2 : dir, spread || 1.4, (v || 1.6) * 62, 0.45 + 0.6 * Math.random(), -50); } };      // for his half (kiln_his.js)
  // the whole weight of the hammer goes into the floor at x
  function quake(S, x, v) {
    var k = S.kit; k.ring(x, 0, 40 + 34 * v, 0.2, 0.34, 21, 4); k.scar(x - 16 - 8 * v, 30 + 18 * v, 1); k.shake(2.5 + 3 * v); k.kick(0, 4 + 5 * v); k.puff(x - 12, -80 - 60 * v, true); k.puff(x + 12, 80 + 60 * v, true);
    sp(x, -2, 8 + (v * 10 | 0), -PI / 2, 2.2, 190 + 110 * v, 22, 20); S.jolt(v); k.sfx('slam', 0.7, 0.8); k.sfx('land', 0.55, 1);
  }
  // iron on steel, at the place where they touch
  function clang(S, x, y, v, up) { var k = S.kit; if (v > 0.3) R.Art.fx7.clash(x, y, Math.min(1.3, v * 1.1), S.V.x > S.P.x ? 1 : -1, false, STEEL, S.st); sp(x, y, 6 + v * 12 | 0, up === undefined ? -PI / 2 : up, up === undefined ? 5.4 : 1.9, 190 + 110 * v); k.ring(x, y, 9 + 20 * v, 1, 0.16, 22, 3); k.hold(0.02 + 0.05 * v); k.shake(1 + 2 * v); k.punch(0.06 * v); k.sfx(v > 0.6 ? 'clash' : 'parry', 0.75 + (1 - v) * 0.3, 0.6 + 0.4 * v); }
  function ride(S, V, P, up) { S.hook = function () { var h = head(V); P.x = P.px = h.x; P.y = h.y - (up || 11); }; }
  function off(S) { S.hook = null; }
  // Across the floor faster than legs are, without the room turning to lines behind it: that is kept for the few times it says something
  function zip(S, a, x, t, e) { a.md = a.mt = a.drift = 0; a.zip = { a: a.x, b: x, t: 0, d: t, e: e || S.kit.eOut }; }
  function run(S) {
    function walk(a) { var z = a.zip; if (a.drift && !(a.mt < a.md)) a.drift *= Math.max(0, 1 - 5 * (walk.dt || 0)); if (!z) return;      // the stage lets a body creep on after a step: feet that slide
      if (a.md > 0 && a.mt < a.md) { a.zip = null; return; } z.t = Math.min(z.d, z.t + (walk.dt || 0)); a.x = z.a + (z.b - z.a) * z.e(z.t / z.d); if (z.t >= z.d) a.zip = null; }
    S.P.zip = S.V.zip = S.hook = null; KS.length = KN = 0; S.st.front = sparks; S.st.each = function (dt) { walk.dt = dt; walk(S.P); walk(S.V); fly(dt); if (S.hook) S.hook(dt); };
  }
  // the fire goes out, for good, in t seconds
  function cool(S, t, f) { var lim = 1; R.Art.smith7.heat = 0; S.hook = function (dt) { lim = Math.max(-0.05, lim - dt / t); S.V.rig7.smith.heat = Math.min(S.V.rig7.smith.heat, lim); if (f) f(dt); }; }
  function floorOf(a, k) { k.halt(a); a.y = 0; a.airborne = false; a.land = ''; }
  // Fire out of him: a flame with hard edges, three flat tones. a the way it goes, n how long, t how many seconds
  function jet(S, at, a, n, t) {
    var E = R.Pal.R7.ember, T = 0, old = S.st.front, last = S.st.clock, H = R.Pal.hex;
    S.st.front = function (g, ox, fy) {
      var u, i, j, w, q, x, y, c = Math.cos(a), s = Math.sin(a), len, ph; if (old) old(g, ox, fy); T += Math.max(0, S.st.clock - last); last = S.st.clock; u = T / t; if (u >= 1) return; q = at(); len = n * (u < 0.15 ? u / 0.15 : 1 - (u - 0.15) * 0.75); ph = Math.floor(T * 24);
      for (j = 0; j < 3; j++) { g.fillStyle = H[E[2 + j]]; for (i = 0; i < len * (1 - j * 0.24); i += 2) {
        w = i / len; w = (6 + 22 * Math.sin(Math.min(1, w * 1.5 + 0.12) * PI * 0.5) * (1 - w * w)) * (1 - j * 0.3) * (1 - u * 0.5) * (0.8 + 0.25 * Math.sin(ph * 2.1 + i * 0.35)); if (w < 1) continue;
        x = q.x - ox + c * i + Math.sin(ph * 1.7 + i * 0.16) * i * 0.05 * -s; y = fy + q.y + s * i + Math.sin(ph * 1.7 + i * 0.16) * i * 0.05 * c;
        if (Math.abs(c) > 0.7) g.fillRect(Math.round(x), Math.round(y - w / 2), 2, Math.round(w)); else g.fillRect(Math.round(x - w / 2), Math.round(y), Math.round(w), 2); } }
    };
  }
  // The blow that counts, on somebody who weighs six times what you do. how: back | knee | reel (back, back, and a knee) | crash (flat on his back) | fore (on to his hand, from behind)
  function fell(c, S, how, dist, dir) {
    var k = S.kit, L = c.L, d = dir || sgn(L.x - c.W.x), f = L.flip, z = how === 'fore';
    L.zip = null; k.blow(c, 'skid', 4, 0, d); k.halt(L); L.skid = 0.4; L.land = ''; if (z) L.flip = f;
    if (L !== S.V) return light(c, S, how, dist, d);
    embers(S, L.x, L.y - 30, 6 + c.pow * 6 | 0, d > 0 ? -0.5 : PI + 0.5, 1.5, 2);
    if (how === 'crash') { k.play(L, 'launch', 0.34); k.hop(L, L.x + d * dist, 10, 0.34); L.land = 'slam'; }
    else if (how === 'knee' || z) { k.play(L, 'crouchland'); k.go(L, L.x + d * dist, 0.34, k.eOut); }
    else if (how === 'reel') { k.play(L, 'stagger'); k.go(L, L.x + d * dist, 0.55, k.eOut); L.skid = 0.5; }
    else { k.play(L, 'hit'); k.go(L, L.x + d * dist, 0.4, k.eOut); }
    return d;
  }
  function light(c, S, how, dist, d) {
    var k = S.kit, L = c.L;
    if (how === 'back') { k.play(L, 'hit', 0.34, 1, 2); k.go(L, L.x + d * dist, 0.36, k.eOut); } else { k.play(L, 'launch', 0.3); k.hop(L, L.x + d * dist, 26, 0.38); L.land = 'tumble'; }
    return d;
  }
  function thud(S, v) { var V = S.V; quake(S, V.x, v); embers(S, V.x, -14, 12, -PI / 2, 2.4, 2.2); S.kit.hold(0.05); S.kit.sfx('slam', 0.5, 1); }
  // he gets up, slowly. If it was the last one he does not
  function* rise(c, S, t) {
    var k = S.kit, V = S.V, b = S.P.x < V.x; if (c.fatal) { if (V.clip !== 'slam' && V.clip !== 'death') k.play(V, 'death', 0, 3); V.down = true; R.Art.smith7.heat = 0; yield 0.9; return; }
    if (V.flip !== b) { k.play(V, 'tell_F', 0.26, 0, 1); yield 0.26; V.flip = b; k.play(V, 'tell_F', 0.24, 1, 0); }      // around by way of his back
    else k.play(V, 'rise'); yield t;
  }
  function look(S) { S.P.flip = S.V.x < S.P.x; }

  // ================================================================ STRIKE against his FEINT

  // His hammer comes up from below and there is a foot on it: it throws you into the roof. You come back.
  add('S', 'nail', 'p', 'h', function* (c, A, L, d, S) {
    var k = S.kit, x0 = L.x - d * 6, t;
    near(S, 1.3); k.go(L, x0, 0.4, k.eIO); k.cut(L, 'feint', 0.56); k.play(A, 'tell_S', 0.2, 1, 3); k.go(A, x0 - d * 62, 0.2, k.eOut); yield 0.2;      // the butt pokes at you; you give it nothing
    k.play(A, 'land', 0.14); k.go(A, x0 - d * 56, 0.14); yield 0.12;
    k.play(A, 'leap', 0.1); k.puff(A.x, -d * 40, true); k.go(A, x0 - d * 47, 0.24, k.eIO); k.lift(A, -45, 0.24, k.eOut); yield 0.24;
    A.airborne = false; k.halt(A); ride(S, L, A, 11); k.play(A, 'crouchland', 0.12, 1, 2); clang(S, A.x, A.y + 2, 0.5, -PI / 2); yield 0.1;      // boots on the iron
    off(S); t = A.y; k.cam.zf = 1; k.play(A, 'leap', 0.16); A.trail = 0.5; k.go(A, x0 - d * 30, 0.6, k.eLin); k.lift(A, -112, 0.34, k.eOut); S.flare(0.7, 1); S.jolt(0.5); k.sfx('whoosh_f', 0.6); k.line(A.x, t + 10, A.x, t - 50, 4, 0.16, 20, 22); k.kick(0, -7); embers(S, A.x, t, 10, -PI / 2, 0.8, 3); yield 0.16;
    k.play(A, 'flip', 0.26, 1, 4); yield 0.2; k.play(L, 'tell_S', 0.5, 0, 2); k.play(A, 'air', 0.12, 1, 1); k.lift(A, -115, 0.12); yield 0.12;      // the top of it. He is only now looking up
    k.cut(A, 'strike', 0.13); A.sink = true; k.lift(A, -8, 0.13, k.eIn); k.go(A, L.x - d * 38, 0.13, k.eIn); A.trail = 0.3; k.sfx('whoosh_s', 0.6); yield 0.12; close(S, A.x + d * 18); yield 0.01;
    A.sink = false; floorOf(A, k); k.line(A.x + d * 16, -140, A.x + d * 26, -4, 6, 0.2); k.slash(A.x + d * 6, -34, 40, rad(d, 0.2), d, 11, 1, 1);
    fell(c, S, 'knee', 7); quake(S, L.x - d * 12, 0.9); S.flare(0.5, 0.6); k.go(A, A.x - d * 5, 0.2); yield 0.2;      // your weight, and its length, are in him
    open(S, 1.1);
    k.play(A, 'flip', 0.36); k.hop(A, A.x - d * 34, 18, 0.34); A.land = 'land'; yield 0.4; wide(S); yield* rise(c, S, 0.42);
  });

  // How a chimney is brought down: a cut at the foot on this side, a cut at the foot on that side, and then you push
  add('S', 'felling', 'p', 'h', function* (c, A, L, d, S) {
    var k = S.kit, x0 = L.x - d * 8;
    near(S, 1.35); k.go(L, x0, 0.4, k.eIO); k.cut(L, 'feint', 0.5); k.play(A, 'tell_F', 0.16, 0, 2); k.go(A, x0 - d * 72, 0.2, k.eOut); yield 0.2;
    k.play(A, 'dash'); A.trail = 0.3; k.go(A, x0 - d * 34, 0.12, k.eIn); yield 0.1; k.cut(A, 'low', 0.05); k.play(A, 'low', 0.12, 0, 1); yield 0.03;      // under the hammer while it is still coming
    zip(S, A, x0 + d * 44, 0.18, k.eOut); k.slash(x0 - d * 6, -8, 30, rad(d, 0), d, 7, 0.4, 1); k.line(x0 - d * 44, -7, x0 + d * 36, -5, 4, 0.16); clang(S, x0, -7, 0.4, rad(d, 0.5)); L.white = 25; k.play(L, 'swept', 0.16); k.sfx('hit', 0.9, 0.7); yield 0.17;
    A.flip = d > 0; k.play(A, 'land', 0.12); A.skid = 0.2; k.play(L, 'feint', 0.4, 2, 4); yield 0.13;
    k.play(A, 'low', 0.12, 0, 1); A.trail = 0.24; zip(S, A, x0 - d * 48, 0.2, k.eOut); yield 0.05; k.slash(x0 + d * 6, -8, 30, rad(-d, 0), -d, 7, 0.4, 1); k.line(x0 + d * 40, -5, x0 - d * 44, -8, 4, 0.16); clang(S, x0, -9, 0.6, rad(-d, 0.5)); L.white = 25; k.play(L, 'kneel', 0.2); k.sfx('hit', 0.8, 0.8); k.shake(3); k.scar(x0 - 12, 24, 1); k.puff(x0, 0, true); yield 0.14; close(S, x0 - d * 24); yield 0.06;      // the other foot. He is on his knee
    A.flip = d < 0; k.play(A, 'land', 0.2); A.skid = 0.16; k.go(A, x0 - d * 52, 0.2, k.eOut); yield 0.24; open(S, 1.2);      // now his mask is where your face is
    k.play(A, 'sprint'); A.trail = 0.2; k.go(A, x0 - d * 46, 0.07, k.eIn); yield 0.06; k.cut(A, 'kick', 0.12); k.go(A, x0 - d * 27, 0.12, k.eIn); k.lift(A, -13, 0.1); yield 0.12;
    k.ring(x0 - d * 6, -34, 30, 1, 0.2, 22, 4); fell(c, S, 'crash', 38, d); S.flare(0.6, 0.7); near(S, 1); k.play(A, 'flip', 0.32, 1, 5); k.hop(A, A.x - d * 30, 20, 0.34); A.land = 'land'; yield 0.35;
    thud(S, 1.1); S.flare(1, 0.9); yield 0.4; wide(S); yield* rise(c, S, 0.55);
  });

  // He pokes, and lies, and you have walked through him
  add('S', 'through', 'p', 'l', function* (c, A, L, d, S) {
    var k = S.kit, x0 = L.x - d * 5;
    near(S, 1.35); k.go(L, x0, 0.3, k.eIO); k.cut(L, 'feint', 0.5); k.play(A, 'sway', 0.2, 0, 1); k.go(A, A.x - d * 7, 0.18, k.eOut); yield 0.2;
    k.play(A, 'tell_F', 0.14, 1, 3); yield 0.12; near(S, 1); k.play(A, 'dash', 0.09); A.trail = 0.34; k.go(A, x0 - d * 48, 0.09, k.eIn); yield 0.08;
    k.play(A, 'iai'); zip(S, A, x0 + d * 54, 0.2, k.eOut); yield 0.05; k.line(x0 - d * 52, -24, x0 + d * 50, -21, 5, 0.2); k.slash(x0, -22, 34, rad(d, 0), d, 8, 0.45, 1);
    fell(c, S, 'fore', 10, -d); near(S, 1); A.skid = 0.3; yield 0.34; k.play(A, 'land', 0.24); yield 0.1; look(S); yield* rise(c, S, 0.3);
  });

  // Nothing moves in you while he lies, and lies. Then one line, and his hammer stops where it is
  add('S', 'still', 'p', 'l', function* (c, A, L, d, S) {
    var k = S.kit, x0 = A.x + d * 52, h;
    near(S, 1.45, (A.x + x0) / 2); k.play(A, 'sheathe', 0.3, 0, 2); k.play(L, 'feint', 0.3, 0, 1); k.go(L, x0 + d * 8, 0.3, k.eIO); yield 0.3; k.sfx('tick', 0.6, 0.5); k.play(L, 'feint', 0.24, 1, 0); yield 0.14; close(S, A.x + d * 27); yield 0.06;
    k.cut(L, 'feint', 0.36); k.go(L, x0, 0.33, k.eIn); yield 0.31;                    // now it is not a lie any more
    k.play(A, 'iai'); k.go(A, A.x + d * 5, 0.06); open(S, 1.1); yield 0.02; k.line(A.x - d * 10, -25, x0 + d * 46, -33, 5, 0.26); L.white = 30; h = head(L); sp(h.x, h.y, 6, -PI / 2, 3, 120, 22, 20); k.sfx('whoosh_s', 1.3); k.hold(0.09); yield 0.03;
    fell(c, S, 'reel', 15, d); near(S, 1.1); yield 0.4; k.play(A, 'land', 0.3); wide(S); yield 0.14; yield* rise(c, S, 0.3);
  });

  // The last one. He falls like a chimney, and you ride him down
  add('S', 'chimney', 'p', 'hz', function* (c, A, L, d, S) {
    var k = S.kit, x0 = L.x - d * 6, h, q, n, u, i;
    near(S, 1.35); k.go(L, x0, 0.4, k.eIO); k.cut(L, 'feint', 0.5); k.play(A, 'tell_F', 0.2, 0, 2); k.go(A, x0 - d * 66, 0.2, k.eOut); yield 0.3;
    k.play(A, 'dash'); A.trail = 0.2; k.go(A, x0 - d * 44, 0.13, k.eIn); yield 0.12; k.cut(A, 'slash2', 0.08); yield 0.08; k.arc(A, 1, 36, 1); L.white = 30; q = chest(L); clang(S, q.x, q.y, 0.9, rad(d, -0.7)); embers(S, q.x, q.y, 10, rad(d, -0.6), 1, 2); k.sfx('hit', 0.8, 1); k.play(L, 'stagger', 0.42, 0, 2); k.go(L, L.x + d * 20, 0.42, k.eOut); L.skid = 0.4; k.go(A, A.x - d * 12, 0.3, k.eOut); yield 0.4;
    k.play(A, 'land', 0.3); x0 = L.x; k.cut(L, 'smithHeavy', 0.74); R.Art.smith7.heat = 1; S.flare(0.8, 1.4); S.jolt(0.8); near(S, 1.1); k.sfx('door_burst', 0.5, 0.7); k.go(L, x0 - d * 8, 0.7, k.eIO); x0 -= d * 8; k.go(A, x0 - d * 70, 0.3, k.eIO); yield 0.1; close(S, x0 - d * 14); for (n = 0; n < 5; n++) { q = chest(L); embers(S, q.x, q.y + 2, 5, rad(d, 3.6), 1.4, 2); k.shake(1 + n * 0.3); yield 0.07; } open(S, 1.05); yield 0.05;      // everything he has left
    k.play(A, 'sprint'); A.trail = 0.3; k.go(A, x0 - d * 52, 0.13, k.eIn); yield 0.12; k.play(A, 'leap', 0.1); k.hop(A, x0 - d * 50, 24, 0.17, -23); yield 0.12;
    h = head(L); quake(S, x0 - d * 50, 1.2); k.hold(0.06); yield 0.06; L.t = 870; A.airborne = false;
    k.play(A, 'sprint'); A.trail = 0.5; k.go(A, x0 - d * 14, 0.15, k.eLin); k.lift(A, -50, 0.15, k.eLin); sp(A.x, A.y, 6, rad(d, 2.6), 0.8, 150, 22, 20); yield 0.15;
    k.play(A, 'leap', 0.14); near(S, 1); k.line(A.x, -50, A.x, -100, 4, 0.14, 20, 22); k.lift(A, -114, 0.32, k.eOut); k.go(A, x0 - d * 6, 0.6, k.eLin); k.play(L, 'smithLift', 0.9); k.sfx('whoosh_f', 0.6); yield 0.2;
    k.play(A, 'flip', 0.24, 1, 4); yield 0.14; k.ts(0.45); yield 0.1; k.play(A, 'ride', 0.14, 0, 1); k.lift(A, -117, 0.1); yield 0.08; k.ts(1);
    k.sfx('whoosh_s', 0.5); A.trail = 0.3; A.sink = true; k.lift(A, -38, 0.12, k.eIn); k.go(A, L.x - d * 9, 0.12); yield 0.12;
    k.halt(A); A.sink = false; A.airborne = false; k.line(A.x + d * 4, -150, A.x + d * 4, -20, 7, 0.2); x0 = L.x; last(c, S, 'slam', d); sp(A.x + d * 6, -40, 30, -PI / 2, 2.4, 300); k.halt(L); L.land = ''; L.y = 0; k.play(L, 'launch', 0.42); k.play(A, 'ride'); embers(S, A.x, -34, 16, -PI / 2, 2, 3); k.hop(L, L.x + d * 22, 7, 0.42);      // and over he goes
    u = 0; S.hook = function (dt) { var w; u = Math.min(1, u + dt / 0.42); w = u * u; A.x = A.px = L.x - d * 9 * (1 - w) + d * 6 * w; A.y = L.y - 38 + 18 * w; }; yield 0.42;
    L.land = ''; floorOf(L, k); k.play(L, 'slam', 0, 1); quake(S, L.x, 1.5); thud(S, 1.4); L.down = true; S.flare(1, 2.2); near(S, 1.05); jet(S, function () { return { x: L.x + d * 9, y: -20 }; }, -PI / 2, 112, 1.5); k.sfx('door_burst', 0.4, 1); k.play(A, 'ride', 0, 1); yield 0.4;
    q = S.hook; i = true; cool(S, 1, function (dt) { if (i) q(dt); }); for (n = 0; n < 5; n++) { embers(S, L.x + rnd(-10, 10), -24, 4, -PI / 2, 1.2, 2.4); if (n < 3) k.shake(2 - n * 0.5); if (n === 1) k.play(A, 'crouchland', 0.2, 1, 2); yield 0.12; }
    k.burst('ash', L.x, -26, 14, -PI / 2, 1.4, 1.1); k.sfx('ember', 0.4, 0.8); i = false; k.halt(A); A.airborne = true; k.play(A, 'land', 0.2); k.hop(A, L.x - d * 34, 9, 0.28); A.land = 'land'; near(S, 1.2); yield 0.3; k.play(A, 'stand'); L.down = true; yield 0.24; k.play(A, 'sheathe7'); yield 0.5;      // the fire is out
  });

  // ================================================================ GUARD against his STRIKE

  // The overhead goes into the floor and stays there. The shaft is a road, and it leads to his face
  add('G', 'shaftrun', 'p', 'h', function* (c, A, L, d, S) {
    var k = S.kit, x1 = A.x + d * 49, h, i;
    k.cut(L, 'smithHeavy', 0.88); k.go(L, x1, 0.8, k.eIO); k.play(A, 'tell_G', 0.74, 0, 3); near(S, 1.1); yield 0.74;
    k.play(A, 'deflect', 0.2, 0, 1); k.go(A, A.x - d * 15, 0.15, k.eOut); A.skid = 0.2; yield 0.08; h = head(L); sp(h.x, h.y, 10, rad(d, 2.4), 1, 240, 23, 21); k.sfx('clash_s', 0.8); yield 0.06;      // you only show it the way down
    h = head(L); quake(S, h.x, 1); S.flare(0.8, 0.9); k.hold(0.07); k.sfx('clang', 0.5, 1); L.t = 870; yield 0.08;
    near(S, 1.35); k.play(A, 'leap', 0.12); k.hop(A, h.x, 14, 0.15, -23); yield 0.15; A.airborne = false; k.sfx('step', 1.4); sp(h.x, -23, 5, -PI / 2, 2, 120, 22, 20); k.shake(1.2);
    k.play(A, 'sprint'); A.trail = 0.3; k.go(A, L.x - d * 22, 0.17, k.eLin); k.lift(A, -34, 0.17, k.eLin); for (i = 0; i < 2; i++) { yield 0.075; k.sfx('step', 1.5 + i * 0.2); sp(A.x - d * 6, A.y, 4, rad(d, 2.6), 0.8, 150, 22, 20); }      // two steps up the shaft
    close(S, L.x - d * 14); k.cut(A, 'slash2', 0.12); k.go(A, L.x - d * 13, 0.1, k.eLin); k.lift(A, -31, 0.1); yield* k.slowmo(0.4, 0.3);      // the mask, very large, and in it a crack
    open(S, 1.1); A.y = -34; k.arc(A, 1, 34, 1); fell(c, S, 'reel', 6, d); k.punch(0.15); near(S, 1.1); k.play(A, 'flip', 0.38, 1, 5); A.trail = 0.4; k.hop(A, L.x + d * 62, 40, 0.42); A.land = 'crouchland'; yield 0.44;      // over his head, and down behind him
    A.skid = 0.25; k.go(A, A.x + d * 12, 0.28, k.eOut); wide(S); yield 0.26; look(S); k.play(A, 'land', 0.2); yield 0.12; yield* rise(c, S, 0.46);
  });

  // You turn it into the anvil. The anvil gives it back to him, and you come over the anvil behind it
  add('G', 'anvil', 'p', 'h', function* (c, A, L, d, S) {
    var k = S.kit, x1 = AX + d * 50, h;
    near(S, 1.2, AX); if (Math.abs(A.x - AX + d * 20) > 6) { k.play(A, 'leap', 0.1); k.hop(A, AX - d * 20, 9, 0.24); A.land = 'land'; } else k.play(A, 'tell_G', 0.26, 0, 1); k.go(L, x1, 0.5, k.eIO); k.cut(L, 'strike', 0.62); yield 0.26; A.flip = d < 0; k.play(A, 'guard', 0.3, 0, 1); yield 0.21; close(S, AX + d * 8); yield 0.08;
    k.play(A, 'parry', 0.24); k.go(A, A.x - d * 12, 0.12, k.eOut); yield 0.07; h = head(L); L.t = 268; L.haste = 0.01; k.slash(A.x + d * 8, -30, 30, rad(d, 0.4), d, 7, 1, 0);
    clang(S, AX, -20, 1, -PI / 2); k.ring(AX, -18, 70, 0.4, 0.4, 22, 4); sp(AX, -20, 18, -PI / 2, 2.6, 330, 22, 21); S.jolt(1); S.flare(0.5, 0.7); k.kick(0, 8); k.shake(5); k.sfx('bell', 0.7, 0.9); k.sfx('clang', 0.45, 1); k.hold(0.09); yield 0.13;
    open(S, 1.15); L.haste = 1; k.play(L, 'parry', 0.2, 0, 1); k.go(L, x1 + d * 16, 0.34, k.eOut); L.skid = 0.4; k.kick(d * 3, -5); yield 0.14; k.play(L, 'stagger', 0.3, 0, 1);      // his own blow, given back to him
    k.play(A, 'sprint'); A.trail = 0.2; k.go(A, AX - d * 4, 0.12, k.eLin); k.lift(A, -20, 0.12, k.eOut); yield 0.12; k.play(A, 'kickoff', 0.1, 2, 4); sp(AX, -20, 5, -PI / 2, 2, 120, 22, 20); k.sfx('step', 1.4); A.airborne = false; near(S, 1);
    k.cut(A, 'aerial', 0.2); A.trail = 0.3; k.go(A, L.mx1 - d * 34, 0.2, k.eLin); k.lift(A, -46, 0.12, k.eOut); yield 0.12; k.lift(A, -26, 0.08, k.eIn); yield 0.08;
    k.slash(A.x + d * 8, A.y - 16, 38, rad(d, 0.4), d, 10, 1, 1); fell(c, S, 'crash', 26, d); k.lift(A, 0, 0.12, k.eIn); A.land = 'crouchland'; k.go(A, A.x + d * 10, 0.3, k.eOut); yield 0.35; thud(S, 1); S.flare(0.7, 0.8); yield 0.24; k.play(A, 'leap', 0.1); k.hop(A, A.x - d * 26, 12, 0.26); A.land = 'land'; wide(S); yield 0.2; yield* rise(c, S, 0.6);
  });

  // You lean it past you, and it takes him with it
  add('G', 'past', 'p', 'l', function* (c, A, L, d, S) {
    var k = S.kit, h, x0 = A.x;
    near(S, 1.3); k.cut(L, 'strike', 0.5); k.go(L, A.x + d * 52, 0.48, k.eIn); k.play(A, 'tell_G', 0.36, 0, 2); yield 0.44; k.play(A, 'parry', 0.22); close(S, A.x + d * 28); yield 0.06;
    h = head(L); clang(S, h.x, h.y - 4, 0.7, rad(d, 2.5)); S.st.top = 'p'; k.play(A, 'low', 0.16, 0, 0); k.go(A, x0 + d * 24, 0.24, k.eIO); L.trail = 0.1; k.play(L, 'strike', 0.34, 3, 4); zip(S, L, x0 - d * 30, 0.36, k.eOut); L.skid = 0.4; yield 0.1; open(S, 1.15); yield 0.12;      // under his arm, as he goes by
    quake(S, L.x - d * 40, 0.5); A.flip = d > 0; k.cut(A, 'strike', 0.1); k.go(A, x0 - d * 30 + d * 45, 0.1, k.eIn); yield 0.1; k.arc(A, 0, 36, 1); fell(c, S, 'fore', 9, -d); k.go(A, A.x - d * 4, 0.2); yield 0.36; k.play(A, 'land', 0.24); wide(S); yield 0.08; yield* rise(c, S, 0.3);
  });

  // It pushes you the length of the floor, on one knee and a hand. When it stops, your point is already at the grate
  add('G', 'driven', 'p', 'l', function* (c, A, L, d, S) {
    var k = S.kit, i, x0, q, b = (d > 0 ? A.x : 180 - A.x) > 40 ? 40 : 28;
    near(S, 1.2); x0 = A.x + d * 66; k.cut(L, 'strike', 0.32); k.go(L, x0, 0.32, k.eIn); k.play(A, 'dash', 0.1); A.trail = 0.14; k.go(A, A.x + d * 8, 0.16, k.eIO); yield 0.15; k.play(A, 'guard', 0.16, 0, 1); k.puff(A.x, -d * 40, true); yield 0.17;
    k.play(A, 'deflect', 0.52, 0, 3); clang(S, A.x + d * 14, -26, 1, rad(d, 2.3)); k.play(L, 'lock'); k.go(A, A.x - d * b, 0.46, k.eOut); k.go(L, x0 - d * b, 0.46, k.eOut); A.skid = L.skid = 0.46; close(S, A.x + d * 26);
    for (i = 0; i < 6; i++) { k.cam.hold = k.cam.foc = (A.x + L.x) / 2 - d * 4; sp(A.x - d * 14, -1, 5, rad(d, -0.7), 0.6, 170, 22, 20); sp(A.x + d * 17, -34, 3, rad(d, 2.4), 1, 180, 23, 21); k.sfx('clash_s', 0.5 + i * 0.05, 0.3); k.shake(1.3); yield 0.07; }
    open(S, 1.2); k.play(L, 'parry', 0.3); k.play(A, 'land', 0.08); clang(S, A.x + d * 18, -34, 0.4); yield 0.08; k.cut(A, 'thrust', 0.08); A.trail = 0.14; k.go(A, L.x - d * 47, 0.08, k.eIn); k.lift(A, -9, 0.08); yield 0.08;
    q = chest(L); k.line(A.x, -27, q.x + d * 26, -29, 4, 0.16); A.y = -9; fell(c, S, 'reel', 20, d); embers(S, q.x, q.y, 14, rad(d, 2.7), 0.9, 2.6); S.flare(0.4, 0.5); k.lift(A, 0, 0.14, k.eIn); near(S, 1.1); yield 0.36; k.play(A, 'land', 0.26); wide(S); yield 0.12; yield* rise(c, S, 0.36);
  });

  // ================================================================ FEINT against his GUARD

  // The blow he guards against never leaves your shoulder. The door goes up; you go in under it, into the oven
  add('F', 'oven', 'p', 'h', function* (c, A, L, d, S) {
    var k = S.kit, x0 = L.x, q;
    near(S, 1.2); k.play(L, 'tell_G', 0.3, 0, 2); k.play(A, 'land', 0.12); yield 0.12; k.play(A, 'leap', 0.12); k.puff(A.x, -d * 50, true); A.trail = 0.3; k.hop(A, x0 - d * 62, 46, 0.42); yield 0.12; k.play(A, 'air', 0.3, 1, 1); k.sfx('whoosh_s', 0.7); yield 0.12;
    k.play(L, 'parry', 0.2, 0, 1); k.cam.zf = 1.4; yield 0.18;                       // it is going to come from above. Everybody can see that
    floorOf(A, k); k.play(A, 'slide'); k.puff(A.x, 0, true); k.go(A, x0 - d * 38, 0.2, k.eOut); A.skid = 0.2; k.sfx('dash', 1.2, 0.8); yield 0.13; close(S, x0 - d * 16); yield 0.04;
    k.cut(A, 'thrust', 0.08); k.go(A, x0 - d * 40, 0.08); k.lift(A, -13, 0.08); yield 0.08; q = chest(L); k.play(L, 'hit', 0.1, 0, 0); k.line(A.x, -30, q.x + d * 8, -31, 3, 0.2); clang(S, q.x, q.y, 0.7, rad(d, 2.8)); k.sfx('hit', 0.7, 0.8); L.white = 30; R.Art.smith7.heat = 1; A.airborne = false; yield 0.05;
    k.shake(2); embers(S, q.x, q.y, 6, rad(d, 2.9), 0.7, 2); L.hurt = 0.2; yield 0.2;                    // in to the hilt. It breathes in
    q = { x: L.x + d * 8, y: -36 }; open(S, 1); S.flare(1, 1.1); S.jolt(1); jet(S, function () { return { x: L.x + d * 8, y: L.y - 34 }; }, rad(d, -0.95), 80, 0.6); k.sfx('door_burst', 0.6, 1); embers(S, q.x, q.y, 16, rad(d, -0.4), 1, 3.4); k.ring(q.x, q.y, 60, 1, 0.26, 21, 4); fell(c, S, 'crash', 30, d);
    k.play(A, 'flip', 0.4, 1, 5); A.trail = 0.3; k.hop(A, A.x - d * 30, 26, 0.4); A.land = 'land'; yield 0.35; thud(S, 1.1); A.skid = 0.3; yield 0.32; R.Art.smith7.heat = 0; wide(S); yield* rise(c, S, 0.6);
  });

  // The door turns left. It turns right. It turns left. You are not on any side of it: you are sitting on him
  add('F', 'saddle', 'p', 'h', function* (c, A, L, d, S) {
    var k = S.kit, x0 = L.x, i, s = d;
    near(S, 1.2, x0); k.play(L, 'guard', 0.22, 0, 1); k.play(A, 'tell_F', 0.12, 1, 3); yield 0.12;
    for (i = 0; i < 2; i++) {
      k.play(A, i ? 'dash' : 'slide'); A.flip = s < 0; A.trail = 0.3; zip(S, A, x0 + s * 50, i ? 0.28 : 0.2, i ? k.eLin : k.eDash); k.sfx('whoosh_f', 1 + i * 0.2, 0.8); if (i) { k.play(A, 'flip', 0.26, 1, 5); k.lift(A, -66, 0.14, k.eOut); yield 0.14; k.lift(A, 0, 0.13, k.eIn); yield 0.08; } else yield 0.14; sp(x0, -3, 5, -PI / 2, 2, 130, 22, 20);
      k.play(L, 'tell_F', 0.14, 0, 1); yield 0.13; L.flip = s < 0; L.flip = !(s > 0) ? true : false; k.play(L, 'guard', 0.18, 0, 1); k.puff(x0 + s * 8, s * 30, false); k.sfx('clang', 0.7, 0.5); if (!i) { A.flip = s > 0; k.play(A, 'land', 0.1); } yield 0.1; s = -s;
    }
    A.y = 0; A.airborne = false; k.play(A, 'land', 0.06); A.flip = A.x > x0; yield 0.06; near(S, 1.5, x0); k.play(A, 'leap', 0.1); A.trail = 0.3; s = sgn(x0 - A.x); k.hop(A, x0 - s * 4, 34, 0.3, -47); k.play(L, 'tell_G', 0.5, 0, 2); yield 0.3;
    A.airborne = false; k.play(A, 'crouchland', 0.2, 0, 2); k.puff(A.x, 0, false, -46); k.sfx('step', 0.9); L.t = 0; k.play(L, 'land', 0.24, 0, 2); S.hook = function () { A.y = -47; A.x = A.px = L.x - s * 4; }; yield 0.12; k.play(L, 'tell_G', 0.3, 1, 3); k.cam.zf = 1.5; k.cam.zt = 1.75; yield 0.26;      // he listens. The weight is on his neck
    open(S, 1.2, x0); off(S); k.play(A, 'ride', 0.14, 0, 1); k.lift(A, -58, 0.1, k.eOut); yield 0.09; k.lift(A, -45, 0.05, k.eIn); yield 0.05; k.halt(A); A.airborne = false; k.line(A.x + s * 8, -100, A.x + s * 6, -24, 5, 0.18); jet(S, function () { return { x: L.x - s * 6, y: L.y - 40 }; }, -PI / 2, 70, 0.5); S.flare(0.9, 0.9);
    fell(c, S, 'knee', 3, s); A.y = -34; quake(S, x0 + s * 6, 0.8); k.go(A, A.x + s * 4, 0.1); yield 0.18; near(S, 1); k.play(A, 'flip', 0.4, 1, 5); A.trail = 0.2; k.hop(A, x0 - s * 68, 30, 0.4); A.land = 'land'; yield 0.44; wide(S); look(S); yield* rise(c, S, 0.5);
  });

  // Between his legs, and the cut comes up behind him
  add('F', 'under', 'p', 'l', function* (c, A, L, d, S) {
    var k = S.kit, x0 = L.x;
    near(S, 1.3); k.play(L, 'guard', 0.24, 0, 1); k.cut(A, 'strike', 0.2); k.play(A, 'tell_S', 0.16, 0, 2); k.go(A, x0 - d * 66, 0.16, k.eOut); yield 0.17;
    k.play(A, 'slide'); A.trail = 0.3; A.skid = 0.4; zip(S, A, x0 + d * 42, 0.36, k.eDash); k.sfx('dash', 1.1, 0.8); S.st.top = 'r'; yield 0.16; sp(x0, -2, 8, -PI / 2, 2, 150, 22, 20); k.play(L, 'land', 0.24, 0, 1); S.st.top = 'p'; close(S, x0 + d * 14); yield 0.18; open(S, 1.1);      // he looks down
    S.st.top = 'p'; A.flip = d > 0; k.cut(A, 'slash2', 0.09); k.go(A, x0 + d * 44, 0.09); yield 0.09; k.arc(A, 1, 38, 1); k.line(A.x - d * 20, -4, A.x - d * 32, -62, 4, 0.16); fell(c, S, 'fore', 12, -d); k.hop(A, A.x + d * 8, 12, 0.26); A.land = 'land'; yield 0.4; wide(S); yield* rise(c, S, 0.3);
  });

  // One foot on the top of the door
  add('F', 'over', 'p', 'l', function* (c, A, L, d, S) {
    var k = S.kit, x0 = L.x, h;
    near(S, 1.2); k.play(L, 'guard', 0.26, 0, 2); k.play(A, 'dash'); A.trail = 0.2; k.go(A, x0 - d * 64, 0.16, k.eIO); yield 0.17; h = head(L); k.play(A, 'leap', 0.1); k.hop(A, h.x, 12, 0.18, h.y - 11); yield 0.18;
    A.airborne = false; k.play(A, 'land', 0.08, 0, 1); clang(S, h.x, h.y - 10, 0.35, -PI / 2); k.play(L, 'lock', 0.3, 0, 1); yield 0.06; k.sfx('whoosh_f', 0.9); A.trail = 0.4; k.play(A, 'flip', 0.24, 1, 4); near(S, 1); k.hop(A, x0 + d * 36, 44, 0.42); yield 0.21;
    A.flip = d > 0; k.cut(A, 'aerial', 0.13); yield 0.13; k.slash(A.x - d * 6, A.y - 16, 36, rad(-d, 0.5), -d, 9, 1, 1); fell(c, S, 'fore', 14, -d); A.land = 'crouchland'; yield 0.36; k.play(A, 'land', 0.24); wide(S); yield 0.14; yield* rise(c, S, 0.3);
  });

  // The last one, and a quiet one. He guards a man who is not there; then he takes three more steps, because nobody has told the fire
  add('F', 'lamp', 'p', 'hz', function* (c, A, L, d, S) {
    var k = S.kit, x0 = L.x, n, q, i;
    near(S, 1.15); k.play(L, 'guard', 0.3, 0, 1); k.play(A, 'land', 0.12); yield 0.14; k.play(A, 'leap', 0.12); A.trail = 0.6; k.puff(A.x, -d * 50, true); k.hop(A, x0 + d * 46, 78, 0.52); k.sfx('whoosh_f', 0.8); yield 0.1; k.play(A, 'flip', 0.32, 1, 4); yield 0.34; k.play(L, 'tell_G'); k.play(A, 'fall'); yield 0.1;
    A.y = 0; A.airborne = false; k.play(A, 'land', 0.2, 0, 1); close(S, x0 + d * 24); k.dark(0.6); yield 0.16; A.flip = d > 0; k.play(A, 'sheathe', 0.34, 0, 2); yield 0.36;      // he is still guarding the place where you were
    k.sfx('tick', 0.5, 0.7); yield 0.1; open(S, 1); k.play(A, 'iai'); A.trail = 0.3; zip(S, A, x0 - d * 66, 0.12, k.eOut); yield 0.04; k.dark(0); k.line(x0 + d * 130, -25, x0 - d * 130, -27, 6, 0.5); near(S, 1);
    q = L.flip; last(c, S, 'skid', -d); k.halt(L); L.flip = q; k.play(L, 'tell_G', 0.1, 2, 3); A.skid = 0.2; yield 0.32; k.play(A, 'stand'); yield 0.06;
    k.play(L, 'smithWalk'); k.go(L, x0 - d * 17, 0.62, k.eLin); near(S, 1.35); for (i = 0; i < 4; i++) { q = chest(L); embers(S, q.x, q.y, 3, rad(-d, 0.4), 1, 1.2); if (i & 1) { k.shake(1.4); k.sfx('step', 0.4, 0.9); } yield 0.155; }
    k.play(A, 'sheathe7'); k.play(L, 'tell_S', 0.6, 0, 3); R.Art.smith7.heat = 0.6; S.jolt(0.4); k.sfx('ember', 0.5); yield 0.56;                      // it goes up over your bowed back, all the way
    k.hold(0.1); S.flare(1, 1.6); S.jolt(1); near(S, 1); jet(S, function () { return { x: L.x - d * 9, y: L.y - 32 }; }, -PI / 2 - d * 0.5, 104, 1.1); k.sfx('door_burst', 0.45, 1); k.shake(4); embers(S, L.x - d * 8, -34, 18, -PI / 2, 2, 3); k.play(L, 'stagger', 0.7, 0, 3); yield 0.55;
    cool(S, 0.5); yield 0.15; k.play(L, 'kneel'); quake(S, L.x, 0.7); k.burst('ash', L.x, -30, 14, -PI / 2, 1.4, 1.1); near(S, 1.25); k.sfx('silence', 1, 0.6); yield 0.4; k.play(A, 'turnaway'); yield 0.5;
  });

  // ================================================================ STRIKE and STRIKE

  // Steel under iron. He leans on it with all he has; the floor under your feet goes first
  add('SS', 'bind', 'x', 'h', function* (c, A, L, d, S) {
    var k = S.kit, P = S.P, V = S.V, e = sgn(V.x - P.x), m = (P.x + V.x) / 2, D = 62, i, x, j = 0;
    function sparks(n, up) { var h = head(V); x = (h.x + P.x + e * 24) / 2; sp(x, h.y + 6, n, up, 1.5, 210, 23, 20); }
    k.play(P, 'tell_S', 0.24, 0, 3); k.cut(V, 'strike', 0.46); k.go(P, P.x - e * 8, 0.22, k.eOut); k.go(V, V.x + e * 4, 0.2); yield 0.28;
    k.cut(P, 'strike', 0.18); P.trail = V.trail = 0.2; k.go(P, m - e * D / 2, 0.18, k.eIn); k.go(V, m + e * D / 2, 0.18, k.eIn); yield 0.18;
    k.play(P, 'lock'); k.play(V, 'lock'); k.tink(c, 18, 1.3, -38); if (!c.won) c.fire(); k.ring(m, 0, 60, 0.22, 0.32, 21, 4); S.jolt(0.8); S.flare(0.6, 0.6); close(S, m); yield 0.1;
    S.hook = function () { j = -j || 0.5; P.x += j; V.x -= j * 0.6; };                       // everything in both of them trembles
    k.go(P, P.x - e * 12, 0.3, k.eIO); k.go(V, V.x - e * 12, 0.3, k.eIO); k.cam.hold = m - e * 9; P.skid = 0.3; for (i = 0; i < 4; i++) { sparks(4, rad(e, 2.6)); k.sfx('clash_s', 0.6 + i * 0.06, 0.4); yield 0.075; }      // he pushes
    k.play(P, 'sinking', 0.3); k.play(V, 'sinking', 0.34); k.go(V, V.x - e * 5, 0.3, k.eOut); k.scar(P.x - 16, 32, 1); k.puff(P.x - 8, -50, true); k.puff(P.x + 8, 50, true); k.shake(2.4); k.kick(0, 4); k.sfx('step', 0.4); R.Art.smith7.heat = 0.9; for (i = 0; i < 5; i++) { sparks(3 + i, -PI / 2); k.shake(0.8 + i * 0.25); yield 0.075; }      // and you go down, and the stone cracks
    k.play(P, 'lock'); k.play(V, 'lock'); k.go(P, P.x + e * 9, 0.26, k.eOut); k.go(V, V.x + e * 14, 0.26, k.eOut); V.skid = 0.26; k.sfx('clash_g', 0.8); k.punch(0.12); for (i = 0; i < 3; i++) { sparks(7, rad(e, 0.7)); yield 0.08; }      // and you get up again
    off(S); R.Art.smith7.heat = 0; open(S, 1); x = (P.x + V.x) / 2;
    if (!c.won) { clang(S, x, -38, 1.2); embers(S, x, -34, 14, -PI / 2, 5, 2.4); S.flare(0.5, 0.5); k.skidBack(P, -e, 46, 0.44); k.play(V, 'hit'); k.go(V, V.x + e * 20, 0.5, k.eOut); V.skid = 0.5; yield 0.42; k.play(V, 'land', 0.36); k.play(P, 'land', 0.24); yield 0.16; return; }
    if (c.won === 'p') {
      k.play(P, 'parry', 0.12); k.go(P, P.x + e * 10, 0.12, k.eOut); k.play(V, 'parry', 0.3); clang(S, x, -44, 0.5); yield 0.11;
      k.cut(P, 'strike', 0.1); k.go(P, V.x - e * 42, 0.1, k.eIn); yield 0.1; k.arc(P, 0, 38, 1); fell(c, S, 'reel', 26, e); k.go(P, P.x + e * 6, 0.3); yield 0.35; k.play(P, 'land', 0.2); yield 0.5; yield* rise(c, S, 0.4);
    } else {
      c.W = V; c.L = P; k.play(P, 'swept', 0.12); k.go(P, P.x - e * 8, 0.12); k.play(V, 'tell_S', 0.16, 2, 3); yield 0.16; k.cut(V, 'strike', 0.13); k.go(V, P.mx1 + e * 47, 0.13, k.eIn); yield 0.13;
      x = head(V); quake(S, x.x, 0.8); fell(c, S, 'fly', 56, -e); yield 0.8;
    }
  });

  // One blow of his; it takes him a second to bring it down. In that second you hit it six times
  add('SS', 'hail', 'x', 'h', function* (c, A, L, d, S) {
    var k = S.kit, P = S.P, V = S.V, e = sgn(V.x - P.x), m = (P.x + V.x) / 2, i, h, x1 = m + e * 27, y = [740, 700, 775, 740, 800, 825], T;
    near(S, 1.15); k.cut(V, 'smithHeavy', 0.86); k.go(V, x1, 0.6, k.eIO); k.play(P, 'tell_S', 0.3, 0, 3); k.go(P, m - e * 40, 0.4, k.eIO); yield 0.62;      // it hangs up there
    V.haste = 1; V.pre = 0; T = 665; k.play(P, 'leap', 0.1); P.trail = 0.6; k.go(P, x1 - e * 42, 0.12); k.lift(P, -22, 0.12, k.eOut); near(S, 1.35); yield 0.1; k.sfx('whoosh_s', 0.8);
    S.hook = function () { V.t = T; };
    for (i = 0; i < 6; i++) {                    // from under it, from over it, from under it: he goes round the head of it like a wasp
      V.t = y[i]; h = head(V); V.t = T; k.cut(P, i & 1 ? 'strike' : 'slash2', 0.075); k.go(P, h.x - e * (i & 1 ? 42 : 28), 0.07, k.eLin); k.lift(P, Math.min(0, h.y + (i & 1 ? 14 : 52)), 0.07, k.eLin); yield 0.075; T = V.t = y[i];
      k.arc(P, i & 1 ? 0 : 1, 28, 0); clang(S, h.x - e * 3, h.y, 0.35 + i * 0.12, rad(e, 2.4 - (i & 1))); k.kick(i & 1 ? 2 : -2, i & 1 ? 3 : -3); if (!i && !c.won) c.fire(); if (i > 2) V.hurt = 0.05; yield 0.035;      // it stops; it comes on; it stops
    }
    off(S); floorOf(P, k); x1 = head(V).x; near(S, 1);
    if (c.won === 'r') { c.W = V; c.L = P; V.pre = 0; V.t = 830; yield 0.05; quake(S, x1, 1.1); fell(c, S, 'fly', 62, -e); S.flare(0.8, 0.8); yield 0.85; return; }
    h = head(V); k.cut(P, 'slash2', 0.08); k.go(P, h.x - e * 28, 0.08, k.eOut); yield 0.08; k.arc(P, 1, 38, 1); clang(S, h.x - e * 3, h.y, 1.2); S.flare(0.6, 0.7); S.jolt(0.8); k.play(V, 'parry', 0.3); k.go(V, V.x + e * 14, 0.3, k.eOut); V.skid = 0.3;
    if (!c.won) { k.skidBack(P, -e, 44, 0.44); yield 0.2; k.play(V, 'land', 0.4); yield 0.45; return; }
    yield 0.1; k.cut(P, 'strike', 0.1); k.go(P, V.mx1 - e * 43, 0.1, k.eIn); yield 0.1; k.arc(P, 0, 38, 1); fell(c, S, 'reel', 24, e); yield 0.4; k.play(P, 'land', 0.2); wide(S); yield 0.44; yield* rise(c, S, 0.4);
  });

  // ================================================================ GUARD and GUARD

  // Two doors. Both wait; both get tired of waiting. One weighs six times what the other does, and it does not matter
  add('GG', 'doors', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit, P = S.P, V = S.V, e = sgn(V.x - P.x), m = (P.x + V.x) / 2, i, j = 0;
    near(S, 1.35); k.play(V, 'tell_G', 0.34, 0, 2); k.play(P, 'tell_G', 0.24, 0, 2); k.go(P, m - e * 50, 0.24, k.eIO); k.go(V, m + e * 56, 0.28, k.eIO); yield 0.22; k.sfx('step', 0.5, 0.7); k.shake(1); k.puff(V.x, e * 40, true);
    k.play(P, 'land', 0.1, 0, 1); k.go(P, P.x - e * 6, 0.1); k.go(V, V.x + e * 5, 0.12); yield 0.1; k.play(P, 'guard', 0.12, 0, 1); k.play(V, 'guard', 0.14, 0, 2); P.trail = V.trail = 0.14; k.go(P, m - e * 25, 0.13, k.eIn); k.go(V, m + e * 33, 0.13, k.eIn); yield 0.13;
    clang(S, m - e * 4, -26, 1.1); k.ring(m, -22, 44, 1, 0.24, 22, 5); k.puff(m, -60, true); k.puff(m, 60, true); k.scar(m - 12, 24, 1); S.jolt(0.8); if (!c.won) c.fire(); k.play(P, 'lock'); close(S, m + e * 2); j = 0;
    S.hook = function () { j = -j || 0.45; P.x += j; V.x -= j * 0.6; }; k.go(P, P.x + e * 5, 0.3, k.eIO); k.go(V, V.x + e * 5, 0.3, k.eIO); P.skid = V.skid = 0.3; for (i = 0; i < 4; i++) { sp(m, -24 - i * 3, 4, -PI / 2, 2.4, 160, 23, 20); yield 0.07; }
    off(S); open(S, 1);
    if (c.won === 'p') { k.cut(P, 'pommel', 0.12); yield 0.12; k.ring(V.x - e * 12, -28, 26, 1, 0.2, 22, 4); fell(c, S, 'reel', 24, e); yield 0.5; k.play(P, 'land', 0.2); yield 0.3; yield* rise(c, S, 0.3); return; }
    if (c.won === 'r') { c.W = V; c.L = P; k.go(V, V.x - e * 14, 0.1, k.eIn); yield 0.08; fell(c, S, 'fly', 50, -e); yield 0.75; return; }
    clang(S, m, -28, 0.8); k.skidBack(P, -e, 38, 0.4); k.play(V, 'hit'); k.go(V, V.x + e * 16, 0.44, k.eOut); V.skid = 0.4; yield 0.42;
  });

  // ================================================================ FEINT and FEINT

  // Two liars. The hammer goes by over your hood, the sword goes by under his arm, and both stand where the other stood
  add('FF', 'liars', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit, P = S.P, V = S.V, e = sgn(V.x - P.x), a = P.x, b = V.x, m = (a + b) / 2, h;
    near(S, 1.25, m); k.play(P, 'tell_F', 0.2, 0, 3); k.play(V, 'tell_F', 0.3, 0, 2); yield 0.24; k.cut(V, 'feint', 0.3); k.go(V, m + e * 34, 0.28, k.eIn); yield 0.14; k.play(P, 'slide'); P.trail = 0.4; zip(S, P, m + e * 58, 0.34, k.eDash); P.skid = 0.3; S.st.top = 'p'; k.sfx('dash', 1, 0.8); yield 0.15;
    h = head(V); k.slash(V.x - e * 8, -30, 46, rad(-e, 0), e, 8, 1, 0); k.line(P.x - e * 20, -9, P.x + e * 26, -12, 3, 0.16); k.sfx('whoosh_s', 0.6); if (!c.won) c.fire(); zip(S, V, m - e * 34, 0.4, k.eIO); yield 0.2;      // nothing, and nothing
    k.play(P, 'land', 0.14); k.play(V, 'tell_F', 0.2, 0, 1); yield 0.16; P.flip = e > 0; near(S, 1.5, m); yield 0.06; V.flip = e < 0;
    if (c.won === 'p') { k.play(V, 'feint', 0.4, 0, 3); k.cut(P, 'thrust', 0.1); P.trail = 0.1; k.go(P, V.x + e * 48, 0.1, k.eIn); k.lift(P, -9, 0.1); yield 0.1; k.line(P.x, -26, V.x - e * 20, -28, 4, 0.16); P.y = -9; fell(c, S, 'reel', 20, -e); k.lift(P, 0, 0.12, k.eIn); near(S, 1.1); yield 0.6; k.play(P, 'land', 0.2); yield 0.3; yield* rise(c, S, 0.3); return; }
    if (c.won === 'r') { c.W = V; c.L = P; k.play(P, 'thrust', 0.4, 0, 0); k.cut(V, 'feint', 0.2); k.go(V, P.x - e * 48, 0.2, k.eIn); yield 0.2; fell(c, S, 'fly', 50, e); near(S, 1); yield 0.75; return; }
    k.cut(P, 'thrust', 0.13); k.cut(V, 'strike', 0.16); k.go(P, m + e * 30, 0.13, k.eIn); k.go(V, m - e * 38, 0.15, k.eIn); yield 0.135; close(S, m); yield 0.01; V.haste = P.haste = 0.05; V.pre = P.pre = 0; k.line(m + e * 10, -17, m - e * 16, -17, 2, 0.12); k.punch(0.18); k.sfx('silence', 1, 0.4); k.hold(0.07); yield 0.2;      // each a hair from the other
    V.haste = P.haste = 1; open(S, 1); k.play(P, 'flip', 0.36); k.hop(P, P.x + e * 34, 20, 0.36); P.land = 'land'; k.play(V, 'smithLift', 0.7, 2, 3); k.go(V, V.x - e * 10, 0.4, k.eOut); yield 0.5;
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
