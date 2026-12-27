// SHOW ME MY RIVAL - the house: the scene of the Toll's held moment (SEVENTH_PACING.md). Rules: src/game/heave7.js. The screen round it: src/scenes/_heave7.js.
// Movement only: nothing here knows what is sealed, and nothing is decided here.
//
// The clapper of the bell comes down between the two of them, and it is somebody's house. They put their shoulders to it, one at each wall. How much breath a
// push takes is how far each goes back for it: a hand on the wall, a shoulder, or a run from outside the picture. So one sees it before it is there.
//   open    the bell has fallen; the house comes down after it
//   pass    they go back, they come, the house stands between them and shakes, and then it goes one way, and takes one of them with it as far as the bronze
//   rise    it has been by for the last time. It goes up, and whoever is in it goes on laying the table
//   crush   it comes down on the one who cannot get up any more
//
// c: { count(p, r), hit(k, of), fall(), dead } what the numbers do.
(function (R) {
  'use strict';
  var PI = Math.PI, M = 90, DOWN = 62, WALL = 27, REST = 41, ARM = { pommel: 34, kick: 38, guard: 42 }, AMT = { S: 1, G: 2, F: 3 };      // WALL: half of the house at the height of a chest; REST: where they stand at it
  function create(st) {
    var K = st.kit, P = st.p, V = st.r, cam = K.cam, bell = K.bell, on = false, k0 = 0, h = { a: 0, d: 0, fa: 0, ta: 0, u: 0, U: 0, ea: null, fd: 0, td: 0, w: 0, WW: 0, ed: null, shake: 0, t: 0 };
    if (!K.hit) { K = Object.create(K); K.hit = {}; ['dust', 'gash', 'hot', 'hush', 'peak', 'slabs', 'speed'].forEach(function (n) { K.hit[n] = function () {}; }); }
    function side(a) { return a === P ? -1 : 1; }
    function put(a, x, y) { K.halt(a); a.x = a.px = x; a.y = y || 0; a.airborne = false; a.land = ''; a.hidden = false; }
    function look(a, x) { a.flip = x < a.x; }
    function top(a) { st.top = a === V ? 'r' : 'p'; K.col(a === V ? 19 : 9); }
    function reset() { st.still = false; cam.zf = 0; cam.hold = null; cam.fast = 8; K.ts(1); P.free = V.free = false; P.hidden = V.hidden = false; }
    function begin() { if (!on) k0 = st.opts.k || 0; st.scene = true; st.busy = true; reset(); on = true; bell.loud = 0; cam.hold = M; P.free = V.free = true; if (K.wheel) K.wheel.mute = true; }
    function* end(gone) {                                   // gone: you, and you do not get up
      on = false; bell.loud = 1; bell.v = 0; st.opts.k = k0; K.tiltTo(0); if (K.wheel) K.wheel.mute = false; reset(); K.reset(); if (gone) { K.pose(gone, 'slam', 4); gone.down = true; } yield 0.1; st.busy = false; st.scene = false;
      [P, V].forEach(function (a) { if (a.down) return; K.face(a); if (a.clip !== 'idle') K.play(a, 'idle'); });
    }

    // ================================================================ the house. a: how far over it has swung (1: to the right as far as the bronze), d: how far it has come down
    function swing(a, sec, ease) { h.fa = h.a; h.ta = a; h.u = 0; h.U = Math.max(0.01, sec); h.ea = ease || K.eIO; }
    function drop(d, sec, ease) { h.fd = h.d; h.td = d; h.w = 0; h.WW = Math.max(0.01, sec); h.ed = ease || K.eIO; }
    function hx(a) { return M + Math.sin(0.25 * (a === undefined ? h.a : a)) * 142; }
    function update(dt) {
      var u; if (!on) { if (bell.drop) bell.drop = h.d = Math.max(0, bell.drop - dt * 160); return; } h.t += dt;
      if (h.U) { h.u += dt; u = Math.min(1, h.u / h.U); h.a = h.fa + (h.ta - h.fa) * h.ea(u); if (u === 1) h.U = 0; }
      if (h.WW) { h.w += dt; u = Math.min(1, h.w / h.WW); h.d = h.fd + (h.td - h.fd) * h.ed(u); if (u === 1) h.WW = 0; }
      bell.T = 0; bell.v = 0; bell.a = h.a + (h.shake ? Math.sin(h.t * 61) * h.shake : 0); bell.drop = h.d;
    }
    function lamp(n) { st.opts.k = Math.max(st.opts.k || 0, Math.min(1, n)); }
    function ring(d, p) { bell.fl = 1; st.opts.flash = 1; K.toneRing(0.6 + p * 0.4); K.shake(2 + p * 3); K.kick(d * 4 * p, 3 * p); K.tiltTo(d * (3 + p * 3)); K.sfx('toll', 1, 0.5 + p * 0.4); }
    function eaves(n) { var i; for (i = 0; i < 3; i++) K.burst('dust', hx() + (i - 1) * 18, -40 + h.d - DOWN, n, PI / 2, 1.4, 1.6); }      // what comes off it
    function crockery(k) { K.sfx('glass_storm', 1.3 + k * 0.1, 0.45); K.burst('shard', hx(), -46, 6 + k * 3, PI / 2, 2.4, 1.2); }

    // ================================================================ at the wall
    function lean(a, sec) { var s = side(a); K.play(a, 'lock', sec || 0.12); a.flip = s > 0; K.go(a, hx() + s * REST, sec || 0.12); }
    function stand() { P.y = V.y = 0; [P, V].forEach(function (a) { put(a, M + side(a) * REST); K.pose(a, 'lock', 0); a.flip = side(a) > 0; }); }
    function freeze(k) { begin(); h.a = h.ta = 0; h.U = h.WW = h.shake = 0; h.d = h.td = DOWN; lamp(k0 + 0.2 * (k.n + 1)); update(0); stand(); top(P); cam.zf = 1; cam.fast = 3; st.still = true; if (R.Art.hit7) R.Art.hit7.choose(true); }
    // what he shows: how far from the wall he stands already
    function show(m) { var n = AMT[m]; put(V, M + [0, REST, REST + 10, REST + 24][n]); V.flip = true; K.pose(V, n === 1 ? 'lock' : n === 2 ? 'guard' : 'tell_S', n === 1 ? 0 : n === 2 ? 1 : 3); }
    function thaw() { st.still = false; if (R.Art.hit7) R.Art.hit7.choose(false); }

    function* par(list) {
      var l = list.map(function (q) { return { g: q, t: 0 }; }), n, i, r;
      while (l.length) {
        for (n = 9, i = 0; i < l.length; i++) n = Math.min(n, l[i].t); if (n > 0.001) yield n;
        for (i = l.length - 1; i >= 0; i--) { l[i].t -= n; while (l[i].t <= 0.001) { r = l[i].g.next(); if (r.done) { l.splice(i, 1); break; } l[i].t += r.value; } }
      }
    }
    // back as far as the push will be long
    function* back(a, n) {
      var s = side(a), i;
      if (n === 1) { K.play(a, 'idle'); K.go(a, M + s * (REST - 4), 0.2); yield 0.42; }                // he does not even step back
      else if (n === 2) { K.play(a, 'dash', 0.2); K.hop(a, M + s * (REST + 27), 9, 0.24); yield 0.24; a.flip = s > 0; K.play(a, 'tell_G', 0.3, 0, 3); K.puff(a.x, -s * 40, true); }
      else { a.flip = s < 0; K.play(a, 'sprint'); K.go(a, M + s * 112, 0.42, K.eIn); K.sfx('step', 0.8); for (i = 0; i < 3; i++) { K.puff(a.x, -s * 50, false); yield 0.13; } K.play(a, 'leap', 0.1); K.lift(a, -44, 0.16, K.eOut); K.go(a, M + s * 74, 0.16); yield 0.16; a.flip = s > 0; K.halt(a); a.airborne = true; K.play(a, 'crouchland', 0.1, 0, 1); K.puff(a.x + s * 6, -s * 60, true); K.sfx('step', 1.2, 1); bell.fl = Math.max(bell.fl, 0.5); K.shake(1); }      // up the bronze, and there he is
      yield 0.16;
      for (i = 0; i < Math.min(n, 4); i++) { K.burst('ash', Math.max(8, Math.min(172, a.x)) - s * 8, a.y - 34, 3, PI / 2 + s * 1.2, 0.5, 0.8); K.sfx('step', 1.5 - i * 0.2, 0.35); yield 0.07; }      // so many breaths
    }
    // and in, against the wall. Whoever has further to come is there later, and harder
    function* into(a, n, j) {
      var s = side(a), y = -26;
      if (n === 1) { K.cut(a, 'pommel', 0.1); K.go(a, hx() + s * (WALL + ARM.pommel - 26), 0.1, K.eIn); yield 0.1; K.sfx('step', 0.7); }
      else if (n === 2) { K.play(a, 'dash'); a.trail = 0.2; K.sfx('dash', 1, 0.8); K.go(a, hx() + s * (REST - 1), 0.18, K.eIn); yield 0.13; K.play(a, 'guard', 0.05, 0, 1); yield 0.05; }
      else if (j) { K.play(a, 'leap', 0.1); a.trail = 0.6; bell.fl = 0.8; K.sfx('dash', 0.8, 1); K.lift(a, -58, 0.12, K.eOut); K.go(a, M + s * 60, 0.16); yield 0.14; K.cut(a, 'kick', 0.08); K.lift(a, -40, 0.08); K.go(a, hx() + s * (WALL + 15), 0.08, K.eIn); yield 0.08; y = -50; }
      else { K.play(a, 'flip', 0.2); a.trail = 0.5; bell.fl = 0.8; K.sfx('dash', 0.8, 1); K.go(a, M + s * 62, 0.18, K.eLin); K.lift(a, 0, 0.18, K.eIn); yield 0.18; a.y = 0; a.airborne = false; K.shake(1.5); K.play(a, 'slide', 0.1); K.go(a, hx() + s * (REST - 2), 0.12, K.eIn); yield 0.1; K.play(a, 'lock', 0.05); }
      knock(a, n, y);
    }
    function knock(a, n, y) {
      var s = side(a); n = Math.min(4, n); h.shake = 0.02 * n; swing(h.a - s * 0.07 * n, 0.08, K.eOut); K.spark(hx() + s * WALL, y, 3 + n * 4, s > 0 ? 0.4 : PI - 0.4, 2, 140, 22, 11); K.shake(0.8 + n); K.kick(-s * n * 1.6, 0); K.sfx(n > 2 ? 'land' : 'clash_g', 1.1 - n * 0.15, 0.4 + n * 0.2); eaves(n * 2); if (n > 1) crockery(n - 1); if (n > 2) { K.hold(0.05); bell.fl = Math.max(bell.fl, 0.5); K.puff(a.x, s * 60, true); }
      K.lift(a, 0, 0.14, K.eIn); a.airborne = false; K.go(a, hx() + s * REST, 0.12); K.play(a, 'lock', 0.12);
    }
    // it is between them and does not go anywhere yet
    function* strain(i, q) {
      var j, n = i > 1 ? 4 : 3, w = q.winner === 'p' ? 1 : q.winner ? -1 : 0; K.play(P, 'lock'); K.play(V, 'lock');
      for (j = 0; j < n; j++) { h.shake = 0.03 + j * 0.012; swing((j & 1 ? -1 : 1) * 0.12 + w * 0.05 * j, 0.13); K.go(P, hx() - REST, 0.13); K.go(V, hx() + REST, 0.13); K.sfx('step', 0.5 + j * 0.08, 0.6); K.puff(P.x - 8, -30, false); K.puff(V.x + 8, 30, false); K.shake(0.8 + j * 0.4); yield 0.14; }
      h.shake = 0;
    }

    // ================================================================ and then it goes. A sends it, L goes with it, dir: which way
    // The house, with L in front of it, against the bronze: the sound of it. j: which time
    function* bronze(A, L, dir, j, of, c, how) {
      var p = 0.8 + 0.3 * j; ring(dir, p); K.hold(0.05 + 0.03 * j); L.white = 30; L.hurt = 0.1; K.blood(L.x, L.y - 26, 5 + j * 3, dir > 0 ? PI : 0); if (R.Art.fx7) R.Art.fx7.hit(L.x, L.y - 24, dir, p, true, false, L === V, 9, st); K.hit.peak(j ? 'burst' : how || 'cut'); K.sfx('hit', 1 - j * 0.1, 1); eaves(5); crockery(1 + j); lamp((st.opts.k || 0) + 0.04); c.hit(j, of); yield 0.07;
    }
    var GOES = [
      // on his heels, all the way, with both hands on somebody's wall
      function* (A, L, dir, of, c) {
        var j; K.play(L, 'skid'); L.skid = 0.3; L.trail = 0.2; K.play(A, 'dash'); A.trail = 0.2; swing(dir * 1.1, 0.3, K.eIn); K.go(L, hx(1.1 * dir) + dir * 30, 0.3, K.eIn); K.go(A, hx(1.1 * dir) - dir * REST, 0.3, K.eIn); K.sfx('whoosh_s', 0.6, 1); yield 0.3;
        yield* bronze(A, L, dir, 0, of, c); K.play(L, 'bentback', 0.2, 0, 2);
        for (j = 1; j < of; j++) { swing(dir * 0.35, 0.16, K.eOut); yield 0.17; swing(dir * 1.12, 0.12, K.eIn); yield 0.12; yield* bronze(A, L, dir, j, of, c); }
        swing(-dir * 0.15, 0.6); K.go(A, M - dir * REST, 0.5, K.eIO); K.play(A, 'land', 0.4); yield 0.16; K.play(L, 'slam', 0.4, 1, 4); yield 0.4;
      },
      // over it: the roof takes him under the feet, and the bell has him before the floor does
      function* (A, L, dir, of, c) {
        var j; K.play(A, 'kick', 0.1); swing(dir * 0.9, 0.22, K.eIn); yield 0.05; K.play(L, 'launch', 0.2); L.trail = 0.6; K.go(L, hx(dir) + dir * 14, 0.2); K.lift(L, -104, 0.24, K.eOut); K.sfx('whoosh_f', 0.7, 1); yield 0.14; K.play(L, 'tumble', 0.2); K.ts(0.4); K.hit.hush(0.16, 0.7); yield 0.05; K.ts(1); swing(dir * 1.15, 0.1); yield 0.05;
        yield* bronze(A, L, dir, 0, of, c, 'lines');
        for (j = 1; j < of; j++) { swing(dir * 0.3, 0.14, K.eOut); K.lift(L, -70, 0.14); yield 0.14; swing(dir * 1.15, 0.11, K.eIn); K.lift(L, -100, 0.11); yield 0.11; yield* bronze(A, L, dir, j, of, c); }
        K.play(L, 'flung'); K.go(L, M + dir * 58, 0.3); K.lift(L, 0, 0.26, K.eIn); swing(-dir * 0.4, 0.5); K.go(A, M - dir * (REST + 8), 0.3); K.play(A, 'land', 0.3); yield 0.25; L.y = 0; L.airborne = false; K.play(L, 'slam', 0.5, 1, 4); K.shake(4); K.kick(0, 6); K.hit.dust(L.x, dir, 1); K.sfx('land', 0.6); yield 0.36;
      },
      // in at the window. The light goes on behind him, and out, and the door lets him out again
      function* (A, L, dir, of, c) {
        var j, x; K.go(L, hx(), 0.1, K.eIn); K.play(L, 'flung', 0.1); K.lift(L, -14, 0.1); yield 0.09; L.hidden = true; crockery(3); K.burst('shard', hx() + dir * WALL, -44, 18, dir > 0 ? 0 : PI, 2.6, 1.4); K.sfx('crack', 0.7, 1); K.hold(0.08); K.shake(3); swing(dir * 0.7, 0.34); K.play(A, 'land', 0.2); A.skid = 0.2; yield 0.34;
        for (j = 0; j < 3; j++) { x = hx(); K.sfx('step', 0.5 + j * 0.1, 1); K.sfx('hit', 0.6 + j * 0.1, 0.4); swing(dir * (j & 1 ? 0.75 : 0.45), 0.13); h.shake = 0.03; bell.fl = 0.4; K.burst('shard', x - dir * WALL * (j & 1 ? 1 : -1), -50 + j * 6, 5, j & 1 ? PI : 0, 1.6, 1); K.shake(1.6); yield 0.15; } h.shake = 0;      // somebody is being thrown about in there
        for (j = 0; j < of; j++) { swing(dir * 0.3, 0.14, K.eOut); yield 0.13; swing(dir * 1.15, 0.12, K.eIn); L.x = L.px = hx(dir * 1.15); L.y = -30; yield 0.12; if (j === of - 1) { L.hidden = false; K.play(L, 'flung'); L.x = L.px = hx() - dir * 6; } yield* bronze(A, L, dir, j, of, c, 'burst'); }
        swing(dir * 0.1, 0.6); L.trail = 0.4; K.play(L, 'tumble', 0.3); K.go(L, M + dir * 34, 0.34); K.hop(L, M + dir * 34, 20, 0.34, 0); yield 0.33; L.y = 0; K.halt(L); K.play(L, 'slam', 0.5, 1, 4); K.shake(3); K.hit.dust(L.x, -dir, 0.9); K.sfx('land', 0.7); K.go(A, M - dir * (REST + 10), 0.3); yield 0.3;
      },
      // the last: up on the garden, and down with all of it, both ways
      function* (A, L, dir, of, c) {
        var j; swing(dir * 0.6, 0.2, K.eIn); K.play(L, 'stagger', 0.3, 0, 3); K.go(L, M + dir * 66, 0.24); K.play(A, 'leap', 0.12); A.trail = 0.5; K.lift(A, -66, 0.22, K.eOut); K.go(A, hx(dir * 0.6), 0.22); yield 0.23; K.halt(A); K.play(A, 'crouchland', 0.2, 0, 2); A.airborne = false; K.sfx('land', 0.9, 0.7); eaves(3);
        st.each = function () { A.x = A.px = M + Math.sin(0.25 * h.a) * (56 + h.d) ; A.y = -176 + Math.cos(0.25 * h.a) * (56 + h.d) - 4; };
        swing(-dir * 1.1, 0.44); K.play(L, 'guard', 0.3, 0, 1); K.go(L, M + dir * 46, 0.4); K.hit.hush(0.4, 0.7); K.sfx('draw', 0.5, 0.8); yield 0.42; ring(-dir, 0.5); K.play(A, 'tell_S', 0.3, 0, 3); A.flip = dir < 0; yield 0.2;
        for (j = 0; j < of; j++) { swing(dir * 1.15, j ? 0.16 : 0.26, K.eIn); yield j ? 0.08 : 0.14; K.play(L, 'flung'); K.go(L, hx(dir * 1.15) + dir * 30, j ? 0.08 : 0.12, K.eIn); yield j ? 0.08 : 0.12; yield* bronze(A, L, dir, j + 1, of, c, 'burst'); if (j < of - 1) { swing(-dir * 0.1, 0.2, K.eOut); K.play(L, 'bentback', 0.2, 0, 2); yield 0.2; } }
        K.hold(0.08); swing(-dir * 0.5, 0.6); yield 0.14; st.each = null; K.play(A, 'flip', 0.24); K.go(A, M - dir * 56, 0.4); K.lift(A, 0, 0.4, K.eIn); K.play(L, 'slam', 0.6, 1, 4); K.shake(3); yield 0.4; A.y = 0; K.halt(A); K.play(A, 'crouchland', 0.3, 1, 3); yield 0.2;
      }
    ];
    // down on him, and up, and down
    function* pestle(A, L, dir, of, c) {
      var j; drop(12, 0.24, K.eOut); ring(0, 0.4); K.play(L, 'stagger', 0.24, 0, 2); K.go(L, M + dir * 6, 0.2); K.play(A, 'slide', 0.3); A.trail = 0.3; K.go(A, M + dir * 6, 0.18, K.eIn); K.sfx('whoosh_s', 0.7, 1); yield 0.18; K.cut(A, 'kick', 0.08); K.play(L, 'launch', 0.2); K.lift(L, -40, 0.16, K.eOut); K.sfx('hit', 1.2, 0.6); L.white = 20; yield 0.08; K.play(A, 'slide', 0.2); K.go(A, M - dir * 62, 0.24, K.eOut); yield 0.1;
      for (j = 0; j < of; j++) {
        K.hit.hush(0.12, 0.6); drop(DOWN + 26, 0.13, K.eIn); yield 0.08; K.lift(L, 0, 0.05, K.eIn); yield 0.05; L.y = 0; L.x = L.px = M; K.play(L, 'slam', 0.1, 0, 0); K.kick(0, 8 + j * 3); K.hit.slabs(M, j & 1 ? 1 : -1, 0.8 + j * 0.3); K.puff(M - 20, -60, true); K.puff(M + 20, 60, true); yield* bronze(A, L, dir, j, of, c, 'burst');
        drop(18, 0.2, K.eOut); K.play(L, 'launch', 0.2); K.lift(L, -26, 0.16, K.eOut); yield 0.2;      // it takes him up with it a little
      }
      K.lift(L, 0, 0.16, K.eIn); K.play(L, 'slam', 0.4, 1, 4); K.go(L, M + dir * 30, 0.2); yield 0.18; K.sfx('land', 0.7); L.y = 0; L.airborne = false; drop(DOWN, 0.4); K.play(A, 'land', 0.3); yield 0.3;
    }
    // he does not let go of it. So it takes him along, over the other one's head and all the way back
    function* clings(A, L, dir, of, c) {
      var j, hang = function () { L.x = L.px = hx() + dir * (WALL + 4); L.y = -44; };
      K.play(L, 'leap', 0.1); K.go(L, hx() + dir * (WALL + 4), 0.1); K.lift(L, -44, 0.12); yield 0.12; K.halt(L); L.airborne = true; K.play(L, 'air'); st.each = hang; swing(dir * 0.8, 0.3, K.eOut); K.sfx('whoosh_f', 0.6, 1); K.play(A, 'land', 0.2); yield 0.32;
      swing(-dir * 1.05, 0.4, K.eIO); K.go(A, M - dir * 30, 0.2); yield 0.12; K.play(A, 'slide', 0.3); A.trail = 0.3; K.go(A, M + dir * 40, 0.3, K.eOut); K.ts(0.45); yield 0.1; K.ts(1); yield 0.18; ring(-dir, 0.7); A.flip = dir > 0; crockery(2); yield 0.12;
      for (j = 0; j < of; j++) {
        swing(dir * 1.12, j ? 0.16 : 0.3, K.eIn); if (!j) { yield 0.12; K.play(A, 'flip', 0.24); K.hop(A, M - dir * 46, 30, 0.28); yield 0.18; } else yield 0.16;
        yield* bronze(A, L, dir, j, of, c, j ? 'burst' : 'lines'); if (j < of - 1) { swing(dir * 0.2, 0.16, K.eOut); yield 0.16; }
      }
      st.each = null; K.halt(A); A.y = 0; A.airborne = false; A.flip = dir < 0; swing(-dir * 0.3, 0.5); K.play(L, 'flung'); K.go(L, M + dir * 54, 0.24); K.lift(L, 0, 0.24, K.eIn); yield 0.23; L.y = 0; L.airborne = false; K.play(L, 'slam', 0.5, 1, 4); K.shake(4); K.hit.dust(L.x, dir, 1); K.sfx('land', 0.6); yield 0.36;
    }
    // Which way it goes: by how hard it was pushed, by whom, and at which pass, so that the same pass is not the same picture again
    function way(i, q, auto) {
      var hard = q.winner === 'p' ? q.a : q.b, n = i * 2 + api.vary + (q.winner === 'r' ? 1 : 0);
      return auto ? GOES[3] : hard > 2 ? [GOES[1], clings, GOES[2]][n % 3] : [GOES[0], pestle][n & 1];
    }
    // as hard as each other: it can only go up. Under it there is nothing between them any more
    var STAYS = [
      function* () {
        drop(-6, 0.3, K.eOut); ring(0, 0.6); K.hit.peak('lock'); K.sfx('clash_g', 0.6, 1); K.play(P, 'stagger', 0.2, 0, 1); K.play(V, 'stagger', 0.2, 0, 1); yield 0.16; P.trail = V.trail = 0.14; K.cut(P, 'strike', 0.1); K.cut(V, 'strike', 0.1); K.go(P, M - 21, 0.1, K.eIn); K.go(V, M + 21, 0.1, K.eIn); yield 0.1; K.tink({ clash: true, W: P, L: V, o: {} }, 14, 1.2, -34);
        yield 0.08; K.cut(P, 'slash2', 0.09); K.cut(V, 'spin', 0.09); yield 0.1; K.tink({ clash: true, W: P, L: V, o: {} }, 10, 0.8, -16); K.play(P, 'lock', 0.1); K.play(V, 'lock', 0.1); K.dark(0.4); yield 0.4;      // face to face. And it gets darker above them
        K.dark(0); drop(DOWN, 0.24, K.eIn); K.play(P, 'skid'); K.play(V, 'skid'); P.skid = V.skid = 0.2; K.go(P, M - 58, 0.2, K.eOut); K.go(V, M + 58, 0.2, K.eOut); yield 0.24;
      },
      function* () {
        K.play(P, 'leap', 0.1); K.play(V, 'leap', 0.1); drop(10, 0.34, K.eOut); K.lift(P, -56, 0.34, K.eOut); K.lift(V, -56, 0.34, K.eOut); ring(0, 0.6); K.sfx('whoosh_f', 0.7, 1); yield 0.3; P.airborne = V.airborne = true; K.play(P, 'air'); K.play(V, 'air');
        K.go(P, M + 38, 0.22); K.go(V, M - 38, 0.22); K.cut(P, 'spin', 0.1); K.cut(V, 'spin', 0.1); P.trail = V.trail = 0.3; yield 0.11; K.tink({ clash: true, W: P, L: V, o: {} }, 16, 1.3, -80); K.hold(0.05); yield 0.11; P.flip = true; V.flip = false; K.ts(0.4); yield 0.05; K.ts(1);      // over the roof, past each other
        K.go(P, M - 52, 0.26); K.go(V, M + 52, 0.26); K.play(P, 'flip', 0.24); K.play(V, 'flip', 0.24); K.lift(P, 0, 0.26, K.eIn); K.lift(V, 0, 0.26, K.eIn); drop(DOWN, 0.28, K.eIn); yield 0.27; P.y = V.y = 0; K.halt(P); K.halt(V); P.flip = false; V.flip = true;
      }
    ];
    // i: which pass (0..3), q: { a, b, winner, n }, c: the numbers, auto: nobody chose it
    function* pass(i, q, c, auto) {
      var A = q.winner === 'r' ? V : P, L = A === P ? V : P, dir = -side(A), far = Math.max(q.a, q.b); thaw(); top(A); cam.zf = 1; cam.fast = 6; if (V.x > M + REST + 2) K.go(V, M + REST + 4, 0.1); K.hit.hush(0.3, 0.6);
      yield* par([back(P, q.a), back(V, q.b)]); c.count(q.a, q.b); K.sfx('draw', 0.7 + i * 0.1, 0.8); yield auto ? 0.3 : 0.2;
      yield* par([into(P, q.a, i & 1), (function* () { yield 0.012; yield* into(V, q.b, !(i & 1)); })()]); yield 0.06 + far * 0.01;
      yield* strain(i, q);
      if (q.winner) yield* way(i, q, auto)(A, L, dir, Math.max(1, Math.round(q.n / R.Heave7.TUNE.HIT)), c);
      else { yield* STAYS[(i + api.vary) & 1](); K.shake(5); K.kick(0, 7); ring(0, 0.8); eaves(6); crockery(2); K.sfx('land', 0.5, 1); if (c.stays) c.stays(); }
      if (c.dead) yield* ((i + api.vary) & 1 ? taken : crush)(L, A, c);
    }
    // it is coming back, and both of them are there again
    function* again(n) {
      lamp(k0 + 0.2 * (n + 1)); K.tiltTo(0); [P, V].forEach(function (a) { K.halt(a); a.y = 0; a.airborne = false; a.hidden = false; if (a.clip === 'slam') K.play(a, 'getup7', 0.34, 2, 6); else K.play(a, 'land', 0.2); }); swing(side(P) * 0.12, 0.34); yield 0.36;
      swing(0, 0.24); lean(P, 0.24); lean(V, 0.24); yield 0.24; K.shake(1.4); K.sfx('step', 0.6, 1); K.puff(P.x, -40, true); K.puff(V.x, 40, true); yield 0.08;
    }

    // ================================================================ open. by: who struck when the bell fell
    function* open(by) {
      var A = by === 'p' ? P : V, L = A === P ? V : P, s = -side(A), j; begin(); h.a = h.ta = bell.a; h.d = bell.drop = 0; h.U = h.WW = 0; top(L); K.go(A, M - s * 34, 0.3); K.go(L, M + s * 16, 0.3); K.play(A, 'land', 0.3); K.play(L, 'kneel', 0.4); look(A, M); look(L, A.x); swing(0, 0.5); yield 0.5;
      // above them something gives. A little of it at a time
      for (j = 0; j < 3; j++) { K.sfx('step', 0.45 - j * 0.06, 1); K.sfx('crack', 0.5, 0.5); drop(4 + j * 5, 0.06); K.shake(1 + j * 0.7); K.burst('dust', M + (j - 1) * 14, -84 + j * 5, 6, PI / 2, 1, 2); if (j === 1) { K.play(A, 'idle'); K.play(L, 'rise', 0.3); } yield 0.24 - j * 0.03; }
      K.dark(0.5); K.sfx('silence', 1); K.hit.hush(0.3, 0.9); yield 0.3; K.dark(0); drop(DOWN + 16, 0.2, K.eIn); yield 0.05; K.play(A, 'tumble', 0.24); K.play(L, 'tumble', 0.24); K.go(P, M - 60, 0.24, K.eOut); K.go(V, M + 60, 0.24, K.eOut); P.trail = V.trail = 0.2; yield 0.15;
      K.shake(7); K.kick(0, 12); K.hold(0.12); ring(0, 1.1); K.sfx('land', 0.35, 1); K.hit.slabs(M, 1, 1.4); K.hit.slabs(M, -1, 1.4); for (j = -2; j < 3; j++) K.burst('dust', M + j * 14, -2, 6, -PI / 2, 1.6, 2.6); crockery(3); lamp(k0 + 0.2); cam.zf = 1; yield 0.14; drop(DOWN, 0.4, K.eOut); P.flip = false; V.flip = true; K.play(P, 'land', 0.3); K.play(V, 'land', 0.3); yield 0.62;
      // it hangs there. It is about to swing. They look at each other through somebody's two windows
      K.play(P, 'idle'); K.play(V, 'idle'); swing(0.16, 0.5); yield 0.45; K.play(P, 'dash'); K.play(V, 'dash'); lean(P, 0.2); lean(V, 0.2); swing(0, 0.2); yield 0.2; K.shake(2); K.sfx('step', 0.6, 1); eaves(3); yield 0.2;
    }

    // ================================================================ and the end of it
    function* rise() {
      var j; top(P); K.tiltTo(0); [P, V].forEach(function (a) { a.y = 0; a.hidden = false; if (a.clip === 'slam') K.play(a, 'getup7', 0.6, 1, 6); }); swing(0, 0.5); yield 0.4; lamp(1); drop(22, 0.7, K.eIO); K.sfx('draw', 0.6, 0.8); yield 0.3;
      // the moment there is room under it, they are both there
      K.play(P, 'dash'); K.play(V, 'dash'); P.trail = V.trail = 0.2; K.go(P, M - 21, 0.16, K.eIn); K.go(V, M + 21, 0.16, K.eIn); P.flip = false; V.flip = true; yield 0.09; K.cut(P, 'strike', 0.07); K.cut(V, 'slash2', 0.07); yield 0.07; K.tink({ clash: true, W: P, L: V, o: {} }, 14, 1.2, -30); yield 0.1;
      K.go(P, M + 30, 0.14); K.go(V, M - 30, 0.14); K.cut(P, 'spin', 0.08); K.cut(V, 'thrust', 0.08); yield 0.08; K.tink({ clash: true, W: P, L: V, o: {} }, 10, 0.9, -16); yield 0.08; P.flip = true; V.flip = false; K.play(P, 'crouchland', 0.2, 1, 3); K.play(V, 'crouchland', 0.2, 1, 3); P.skid = V.skid = 0.2; K.go(P, M + 48, 0.24, K.eOut); K.go(V, M - 48, 0.24, K.eOut); yield 0.3;
      K.hop(P, M - 42, 34, 0.34); K.play(P, 'flip', 0.3); K.play(V, 'slide', 0.3); K.go(V, M + 42, 0.32, K.eOut); yield 0.35; P.y = V.y = 0; P.flip = false; V.flip = true; K.play(P, 'land', 0.2); K.play(V, 'land', 0.2);
      K.sfx('draw', 0.4, 0.8); drop(0, 1.1); cam.fast = 2; cam.zf = 1; for (j = 0; j < 5; j++) { K.burst('dust', M + (j - 2) * 12, -84 + h.d, 3, PI / 2, 1, 1.4); yield 0.22; }
      K.sfx('bell_far', 1.4, 0.8); bell.fl = 0.6; K.play(P, 'idle'); K.play(V, 'idle'); yield 0.5; yield* end();      // the door has been opened. Nobody comes out
    }
    function* crush(L, A, c) {
      var s = side(A), j; top(A); K.halt(L); L.hidden = false; L.y = 0; L.airborne = false; K.go(L, M, 0.1); K.play(L, 'kneel', 0.3); look(L, A.x); swing(0, 0.4); drop(18, 0.5, K.eOut); K.play(A, 'dash'); K.go(A, M + s * 50, 0.3); yield 0.34; look(A, M); K.hit.hush(0.7, 0.6); K.dark(0.2); cam.fast = 2;
      K.play(A, 'leap', 0.16); A.trail = 0.5; K.go(A, M, 0.4, K.eOut); K.lift(A, -120, 0.4, K.eOut); K.sfx('whoosh_f', 0.6, 1); yield 0.4; K.halt(A); A.airborne = false; K.play(A, 'crouchland', 0.2, 1, 2); st.each = function () { A.x = A.px = M; A.y = Math.max(-116, -176 + 56 + h.d - 4); }; eaves(4); K.sfx('step', 0.6, 1); yield 0.3;
      // the shadow of it over him. He looks up. The lights are on
      K.play(L, 'bentback', 0.3, 0, 2); lamp(1); K.sfx('tick', 0.6, 1); yield 0.44; K.sfx('tick', 0.5, 1); yield 0.34; K.dark(0); K.sfx('silence', 1); yield 0.1; drop(DOWN + 30, 0.13, K.eIn); yield 0.12;
      c.fall(); K.play(L, 'slam', 0.6, 1, 4); L.white = 40; ring(0, 1.6); K.hold(0.2); K.shake(10); K.kick(0, 16); K.punch(0.3); K.hit.peak('burst'); K.hit.slabs(M, 1, 2); K.hit.slabs(M, -1, 2); K.sfx('final_blow'); K.sfx('land', 0.3, 1); K.sfx('glass_storm', 0.6, 1); for (j = -3; j < 4; j++) K.burst('dust', M + j * 14, -2, 8, -PI / 2, 1.6, 3); K.blood(M, -6, 16, -PI / 2); L.hidden = true; yield 0.3;
      cam.zf = 0; K.play(A, 'rise', 0.5); yield 0.75; K.sfx('step', 0.9, 0.5); yield 0.3;                // it stands on the floor, the wrong way up. Inside, somebody pulls a chair back
      L.hidden = false; K.play(L, 'slam', 0.1, 4, 4); drop(0, 1, K.eIO); yield 0.2; st.each = null; K.play(A, 'flip', 0.3); K.go(A, M + s * 52, 0.4); K.lift(A, 0, 0.4, K.eIn); yield 0.4; A.y = 0; K.halt(A); K.play(A, 'crouchland', 0.3, 1, 3); yield 0.4; look(A, M); K.play(A, 'idle'); if (c.kneel && L === V) K.play(V, 'kneel', 0.4); yield 0.4; yield* end(L === P ? P : null);
    }

    // or it takes him in, and goes up with him, and the light goes out
    function* taken(L, A, c) {
      var s = side(A), j; top(A); K.halt(L); L.hidden = false; L.y = 0; L.airborne = false; K.go(A, M + s * 62, 0.4); K.play(A, 'idle'); K.play(L, 'kneel', 0.3); K.go(L, M, 0.2); swing(0, 0.4); drop(26, 0.4, K.eOut); lamp(1); yield 0.42; look(A, M); K.halt(A); cam.fast = 2;
      K.hit.hush(0.9, 0.6); K.sfx('tick', 0.5, 1); yield 0.3; K.play(L, 'bentback', 0.3, 0, 2); drop(DOWN, 0.5, K.eIO); yield 0.44; L.hidden = true; crockery(1); K.shake(1.5); K.sfx('step', 0.5, 1); yield 0.24;      // the door was open
      drop(-14, 0.7, K.eIO); K.play(A, 'bentback', 0.5, 0, 1); yield 0.3; for (j = 0; j < 4; j++) { K.sfx('step', 0.9 - j * 0.12, 0.7); h.shake = 0.01 * j; yield 0.12; } h.shake = 0; K.sfx('silence', 1); K.dark(0.45); lamp(0); st.opts.k = 0; yield 0.42;
      K.dark(0); K.play(A, 'dash', 0.1); K.go(A, M + s * 66, 0.16, K.eOut); A.flip = s > 0; drop(DOWN + 34, 0.12, K.eIn); yield 0.11;
      c.fall(); L.x = L.px = M; ring(0, 1.6); K.hold(0.2); K.shake(10); K.kick(0, 16); K.punch(0.3); K.hit.peak('burst'); K.hit.slabs(M, 1, 2); K.hit.slabs(M, -1, 2); K.sfx('final_blow'); K.sfx('land', 0.3, 1); crockery(4); for (j = -3; j < 4; j++) K.burst('shard', M + j * 12, -10, 5, -PI / 2, 1.8, 3); K.blood(M, -6, 16, -PI / 2); yield 0.34;
      cam.zf = 0; K.play(A, 'land', 0.4); yield 0.7; K.sfx('step', 0.8, 0.6); L.hidden = false; K.play(L, 'slam', 0.1, 4, 4); L.x = L.px = M; K.go(L, M - s * 16, 0.5, K.eOut); drop(0, 1.1, K.eIO); lamp(1); yield 0.6; K.play(A, 'idle'); look(A, M); if (c.kneel && L === V) K.play(V, 'kneel', 0.4); yield 0.5; yield* end(L === P ? P : null);
    }

    var api = { open: open, freeze: freeze, show: show, pass: pass, again: again, rise: rise, update: update, on: function () { return on; }, vary: 0 };
    return api;
  }
  R.Heave7Moves = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
