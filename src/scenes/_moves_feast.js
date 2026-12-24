// SHOW ME MY RIVAL — how the Feast moves (ROOMS.md section 5): table manners, turned to violence. They fight on the table,
// with what is on it. Every wound is poured into a cup, every clash moves the cups, and a toast is drunk to the bottom.
// The picture is src/art/room_feast.js; the options it reads are listed there.
(function (R) {
  'use strict';

  var M = R.RoomMoves = R.RoomMoves || {}, PI = Math.PI;
  function rnd(a, b) { return a + Math.random() * (b - a); }

  M.feast = function (C) {
    var st = C.st, k = C.k, P = C.P, V = C.V, o = C.o, want = C.want, S = C.S, E = C.E, sfx = C.sfx, th = [], i;
    for (i = 0; i < 6; i++) th.push({ on: false, k: '', t0: 0, T: 0, x0: 0, y0: 0, x1: 0, y1: 0, h: 0, r: 0, f: 0, a: null, dx: 0, dy: 0, lie: false });
    o.th = th; o.sp = { on: false, x: 0, a: 0, d: 1 }; o.chx = 90; o.ch = 0; o.pair = [P, V]; o.chL = 4;

    // Something from the table: thrown from one place to another, or carried by someone.
    function toss(kind, x0, y0, x1, y1, h, T, r) {
      var q = th[0], j; for (j = 0; j < 6; j++) if (!th[j].on) { q = th[j]; break; }
      q.on = true; q.k = kind; q.t0 = st.clock; q.T = T; q.x0 = x0; q.y0 = y0; q.x1 = x1; q.y1 = y1; q.h = h || 0; q.r = r || 0; q.f = 0; q.a = null; q.lie = false; return q;
    }
    function carry(kind, a, dx, dy, f) { var q = toss(kind, 0, 0, 0, 0, 0, 0, 0); q.a = a; q.dx = dx; q.dy = dy; q.f = f || 0; return q; }
    function wine(x, y, n, dir, spd) { k.spark(x, y, n, dir === undefined ? -PI / 2 : dir, 1.6, spd || 170, 18, 19); }
    function smash(x, y, d) { k.burst('shard', x, y, 9, d > 0 ? -0.4 : PI + 0.4, 2, 1.3); k.spark(x, y, 6, -PI / 2, 5, 170, 10, 9); sfx('guard_break', { pitch: 1.5, vol: 0.5 }); }
    function sideOf(a) { return a === P ? 'p' : 'r'; }
    function cupOf(a) { return a === P ? 'cupP' : 'cupR'; }

    function jolt() { o.jolt = 1; E.tween(o, 'jolt', 0, 0.45); }          // everything on the table jumps
    // The rule, seen: his blood goes into his cup.
    function pour(L) {
      var q = cupOf(L), n = Math.min(7, Math.round(want[q]) + 2);
      o.js = sideOf(L); o.jx = L.x; o.jy = L.y - 24; o.jet = 0.01; E.tween(o, 'jet', 1, 0.5);
      E.after(0.2, function () { want[q] = Math.max(want[q], n); sfx('plash', { pitch: 1.3, vol: 0.5 }); });
    }
    // The cups change places. flat: along the table, with somebody on them.
    function swap(flat, T) {
      var a = o.cupP; o.cupP = o.cupR; o.cupR = a; a = want.cupP; want.cupP = want.cupR; want.cupR = a;
      o.swf = flat; o.sw = 0.001; E.tween(o, 'sw', 1, T); sfx('whoosh_f', { pitch: 0.7 });
      E.after(T, function () { o.sw = 0; sfx('bell', { pitch: 1.7, vol: 0.5 }); k.kick(0, 2); });
    }
    // He drinks all of it. The guests keep him company.
    function drink(L, n, T) {
      var q = cupOf(L);
      o.tips = sideOf(L); o.tipA = L; o.drk = n; o[q] = want[q] = 0; o.tip = 0.001; E.tween(o, 'tip', 1, T); sfx('whoosh_f', { pitch: 0.5 });
      want.toast = 0; E.tween(o, 'drink', 1, T * 0.4);
      E.after(T * 0.32, function () {
        var j; sfx('plash', { pitch: 0.55 }); sfx('water_rise', { pitch: 0.8, vol: 0.6 }); k.shake(1.5 + n * 0.4); k.kick(0, 5); L.white = 20; wine(L.x, -44, 8 + n * 2); o.spx = L.x; o.spill = 0.01; E.tween(o, 'spill', Math.min(1, 0.4 + n * 0.1), 0.4, 'out');
        for (j = 1; j < 5; j++) E.after(j * T * 0.08, function () { wine(L.x + rnd(-8, 8), -2, 5, -PI / 2, 210); L.hurt = 0.05; });
      });
      E.after(T, function () { o.tip = 0; o.drk = 0; E.tween(o, 'drink', 0, 0.3); });
    }
    // Hang by the hands from the chandelier for one swing, from angle a0 to a1.
    function* swing(A, a0, a1, T) {
      var t0 = st.clock, u, x;
      while (st.clock - t0 < T) {
        u = (st.clock - t0) / T; u = u * u * (3 - 2 * u); o.ch = a0 + (a1 - a0) * u;
        x = o.chx + Math.sin(o.ch) * o.chL; A.x = A.px = x; A.y = -196 + Math.cos(o.ch) * o.chL + 70; if (Math.random() < 0.5) k.burst('ember', x + rnd(-26, 26), A.y - 56, 1, PI / 2, 1); yield 0;
      }
    }

    st.anchor = 90;                            // your cup is on the left: you always come back to it
    return {
      // Dinner is served, and the rule with it: a cup is filled, the cups change places, and what is in it goes over the one it stands before.
      enter: function* () {
        function w(sec) { var t = st.clock + sec; return function () { return S.tapped || st.clock >= t; }; }                       // a tap: to the end of it
        S.tapped = false; st.cam.zf = 1; st.cam.hold = 90; o.pair = null; o.stare = 2; o.domeOn = true; o.domeX = V.x; o.dome = 1; o.domeUp = 1; V.hidden = true; P.hidden = true; k.play(P, 'idle'); sfx('big_bell', { pitch: 0.5, vol: 0.6 }); yield w(0.5);       // two lit glasses in the dark
        o.stare = 0; P.hidden = false;
        if (!S.tapped) { k.play(P, 'leap', 0.1); k.hop(P, P.x, 26, 0.3); P.land = 'land'; sfx('clang', { pitch: 1.5, vol: 0.4 }); yield w(0.36); }
        if (!S.tapped) { o.jug = 1; o.reach = 0.01; E.tween(o, 'reach', 1, 0.3, 'out'); yield w(0.3); }
        if (!S.tapped) { want.cupP = 5; sfx('cup_pour'); o.jet2 = 1; yield w(0.55); o.jet2 = 0; E.tween(o, 'reach', 0, 0.24, 'in'); yield w(0.1); }
        if (!S.tapped) { swap(false, 0.55); k.play(P, 'guard', 0.2, 0, 1); yield w(0.62); }
        if (!S.tapped) { want.toast = 1; sfx('toast'); yield w(0.45); }                                                              // the guests rise to it
        if (!S.tapped) { drink(V, 5, 0.95); yield w(0.36); k.shake(3); yield w(0.5); }                                               // and it is drunk
        want.cupP = want.cupR = want.toast = 0; o.jet2 = 0;
        E.tween(o, 'domeUp', 0, 0.2, 'out'); yield w(0.24); sfx('clang', { pitch: 1.3, vol: 0.5 }); k.play(V, 'bow', 0.01, 1, 1); V.hidden = false; E.tween(o, 'dome', 0, 0.4, 'in'); sfx('bell', { pitch: 0.6 }); k.puff(V.x - 18, -70, true); k.puff(V.x + 18, 70, true); yield w(0.34);
        k.play(V, 'bow', 0.6, 1, 3); sfx('bow'); E.tween(o, 'spill', 0, 0.4); yield w(0.5); o.pair = [P, V]; o.domeOn = false; o.jug = 0; st.cam.zf = 0; st.cam.hold = null;
      },

      phrases: function (add) {
        // -- Strike
        add('S', 'platter', 'f', 'x', '', 56, 300, function* (c, A, L, d) {      // down the table on a plate
          var x = L.x - d * 10, q, j;
          k.play(A, 'leap', 0.1); k.hop(A, A.x - d * 12, 14, 0.18); q = toss('plate', A.x - d * 60, -2, A.x - d * 12, -2, 0, 0.18); k.play(L, 'feint', 0.4, 0, 4); k.go(L, x, 0.4, k.eIO); yield 0.18;
          q.on = true; q.a = A; q.dx = 0; q.dy = -1; q.T = 0; A.y = 0; A.airborne = false; k.play(A, 'tell_S', 0.26, 0, 3); A.trail = 0.4; k.go(A, x - d * k.HIT, 0.3, k.eIn); sfx('clash_s', { pitch: 1.5, vol: 0.5 });
          for (j = 0; j < 4; j++) { yield 0.055; k.spark(A.x - d * 14, -1, 4, d > 0 ? PI + 0.5 : -0.5, 0.7, 190, 22, 10); k.puff(A.x - d * 14, -d * 50, false); }
          k.cut(A, 'slash2', 0.08); yield 0.08; q.a = null; q.x0 = A.x; q.y0 = -3; q.x1 = L.x + d * 150; q.y1 = -30; q.h = 8; q.t0 = st.clock; q.T = 0.5; q.r = 3; k.arc(A, 1, 34, 1); k.blow(c, 'launch', 56, 26); k.go(A, A.x + d * 16, 0.3, k.eOut); A.skid = 0.3; yield* k.settle(c, 0.34);
        });
        add('S', 'fruit', 'f', 'x', 'q', 0, 300, function* (c, A, L, d) {        // have some fruit
          var x = L.x - d * 12;
          toss('apple', A.x - d * 14, -5, A.x + d * 9, -5, 0, 0.13, 1); k.play(L, 'feint', 0.3, 0, 3); k.go(L, x, 0.24, k.eIO); k.play(A, 'tell_F', 0.12, 0, 2); yield 0.12;
          k.play(A, 'spin', 0.16); sfx('hit', { pitch: 1.7, vol: 0.5 }); k.puff(A.x + d * 8, d * 60, false); toss('apple', A.x + d * 10, -6, x - d * 4, -36, 6, 0.13, 1.4); yield 0.14;
          toss('half', x, -36, x - d * 34, 0, 16, 0.4, 1.6); toss('half', x, -36, x + d * 26, 0, 22, 0.44, -1.4); k.spark(x - d * 6, -36, 9, d > 0 ? PI : 0, 2.4, 150, 11, 13); k.play(L, 'hit', 0.2, 0, 2); L.white = 25; L.hurt = 0.06; k.go(L, x + d * 6, 0.16); E.hitStop(0.03); A.trail = 0.2; yield 0.05;
          k.cut(A, 'strike', 0.1); k.go(A, x + d * 6 - d * k.HIT, 0.1, k.eIn); yield 0.1; k.arc(A, 0, 32, 1); k.blow(c, 'skid', 46); yield* k.settle(c, 0.3);
        });
        add('S', 'chandelier', 'f', 'x', 'h', 0, 300, function* (c, A, L, d) {   // over the heads of everyone
          var a = 0.62; o.chx = A.x + d * 58; E.tween(o, 'chL', 88, 0.18, 'in'); o.ch = -d * 0.2; E.tween(o, 'ch', -d * a, 0.18); sfx('string', { pitch: 0.5 }); k.play(L, 'feint', 0.4, 0, 4); k.go(L, o.chx + d * 32, 0.5, k.eIO); k.play(A, 'leap', 0.1); A.trail = 0.9; k.puff(A.x, -d * 60, true); k.go(A, o.chx - d * Math.sin(a) * 88, 0.18); k.lift(A, -196 + Math.cos(a) * 88 + 70, 0.18); st.cam.zf = 1; yield 0.18;
          k.halt(A); k.play(A, 'air'); sfx('clang', { pitch: 0.6, vol: 0.6 }); k.spark(A.x, A.y - 50, 8, PI / 2, 2.5, 120, 22, 21); yield* swing(A, -d * a, d * 0.34, 0.34);
          st.cam.zf = 0; E.tween(o, 'ch', d * 0.75, 0.24, 'out'); k.cut(A, 'strike', 0.1); k.go(A, o.chx + d * 32 - d * 24, 0.1, k.eIn); k.lift(A, 0, 0.1, k.eIn); for (var j = 0; j < 4; j++) k.line(A.x + rnd(-20, 20), -90, A.x + d * 14 + rnd(-14, 14), -30, 1, 0.14, 21, 22); yield 0.1;
          A.airborne = false; A.y = 0; k.slash(A.x + d * 6, -30, 38, d > 0 ? 0.5 : PI - 0.5, d, 10, 1, 1); k.burst('ember', A.x, -90, 14, PI / 2, 2.4, 2); k.blow(c, 'slam', 42); E.after(0.16, function () { E.tween(o, 'ch', -d * 0.3, 0.4); E.tween(o, 'chL', 4, 0.6); }); yield* k.settle(c, 0.36); E.tween(o, 'ch', 0, 0.5);
        });

        // -- Guard
        add('G', 'dish', 'f', 'x', '', 0, 200, function* (c, A, L, d) {          // caught on the good china
          var q = carry('plate', A, -d * 6, -10, 3);
          k.cut(L, 'strike', 0.2); L.trail = 0.2; k.go(L, A.x + d * k.CLD, 0.2, k.eIn); k.play(A, 'guard', 0.2, 0, 2); yield 0.07; q.dx = d * 12; q.dy = -22; yield 0.06; q.dx = d * 18; q.dy = -30; yield 0.07;
          k.tink(c, 10, 0.8, -32); sfx('bell', { pitch: 1.9, vol: 0.6 }); k.play(L, 'stagger', 0.2, 0, 1); k.go(L, L.x + d * 6, 0.14); k.go(A, A.x - d * 5, 0.1); yield 0.13;
          q.a = null; q.f = 0; q.x0 = A.x + d * 18; q.y0 = -30; q.x1 = L.x - d * 4; q.y1 = -38; q.t0 = st.clock; q.T = 0.08; q.r = 1; k.play(A, 'parry', 0.1); yield 0.08; q.on = false; smash(L.x - d * 6, -38, d); L.white = 25; k.play(L, 'hit', 0.2, 0, 2); E.hitStop(0.04); yield 0.05;
          k.cut(A, 'thrust', 0.08); A.trail = 0.1; k.go(A, L.x - d * 27, 0.08, k.eIn); yield 0.08; k.line(A.x, k.bl(A), L.x + d * 26, k.bl(A) - 1, 3, 0.14); k.blow(c, 'skid', 50); yield* k.settle(c, 0.32);
        });
        add('G', 'manners', 'f', 'x', 'h', 0, 200, function* (c, A, L, d) {      // one bows before one kills
          yield* k.rush(c, A, L, d, 0.17); k.play(A, 'parry', 0.1); k.tink(c, 10, 0.8); k.go(A, A.x - d * 4, 0.1); yield 0.1;
          k.play(A, 'bow', 0.16, 0, 1); sfx('bow'); k.go(L, A.x + d * 30, 0.16, k.eIn); L.trail = 0.16; k.cut(L, 'slash2', 0.13); yield 0.13; k.slash(L.x - d * 6, -42, 30, d > 0 ? PI : 0, -d, 7, 0.5); sfx('whoosh_s', { pitch: 0.8 }); k.line(L.x + d * 6, -45, A.x - d * 34, -43, 2, 0.12); k.pose(A, 'bow', 2); yield 0.17;
          k.play(L, 'stagger', 0.14, 0, 1); k.cut(A, 'spin', 0.07); k.go(A, L.x - d * (k.HIT - 2), 0.07); yield 0.07; k.slash(A.x + d * 6, -28, 40, d > 0 ? -1 : PI + 1, -d, 11, 1, 1); k.blow(c, 'launch', 44, 46); k.lift(A, -12, 0.12); A.land = 'land'; yield 0.12; k.lift(A, 0, 0.12, k.eIn); yield* k.settle(c, 0.3);
        });
        add('G', 'oncup', 'f', 'x', '', 0, 300, function* (c, A, L, d) {         // a cup caught on the flat of the blade, and returned
          var q, x = A.x;
          k.play(L, 'spin', 0.16); toss('cup1', L.x - d * 10, -6, A.x + d * 22, -36, 12, 0.18, -1); sfx('hit', { pitch: 1.6, vol: 0.4 }); wine(L.x - d * 12, -8, 6); k.play(A, 'guard', 0.18, 0, 1); yield 0.18;
          q = carry('cup1', A, d * 20, -36); sfx('tick', { pitch: 1.4 }); k.play(A, 'guard', 0.1, 1, 1); k.cut(L, 'strike', 0.16); L.trail = 0.2; k.go(L, x + d * k.CLD, 0.16, k.eIn); yield 0.1; q.a = null; q.x0 = x + d * 20; q.y0 = -36; q.x1 = x + d * 14; q.y1 = -34; q.h = 38; q.t0 = st.clock; q.T = 0.32; q.r = 1; yield 0.06;
          k.play(A, 'parry', 0.12); k.tink(c, 12, 1); wine(x + d * 16, -66, 5); k.play(L, 'stagger', 0.2, 0, 2); k.go(L, x + d * 54, 0.16); yield 0.18; q.on = false;
          k.cut(A, 'slash2', 0.05); yield 0.05; toss('cup1', x + d * 16, -34, L.x - d * 2, -38, 0, 0.07, 0.5); sfx('clang', { pitch: 1.7 }); yield 0.07; smash(L.x - d * 6, -38, d); wine(L.x - d * 4, -38, 12, d > 0 ? 0 : PI, 200); L.white = 25; k.play(L, 'hit', 0.2, 0, 2); yield 0.04;
          k.cut(A, 'strike', 0.08); A.trail = 0.14; k.go(A, L.x - d * k.HIT, 0.08, k.eIn); yield 0.08; k.arc(A, 0, 33, 1); k.blow(c, 'launch', 52, 20); yield* k.settle(c, 0.32);
        });

        // -- Feint
        add('F', 'cloth', 'f', 'x', 'h', 0, 220, function* (c, A, L, d) {        // the oldest trick at any table
          k.brace(L, 0.14); k.play(A, 'land', 0.1); k.go(A, A.x + d * 4, 0.1); yield 0.13; k.play(A, 'dash', 0.1); A.flip = d > 0; k.go(A, A.x - d * 20, 0.16, k.eOut); A.skid = 0.3; sfx('whoosh_f', { pitch: 0.6 }); sfx('gust', { pitch: 1.5, vol: 0.5 });
          o.hx = A.x + d * 16; o.hw = 26; o.hump = 6; E.tween(o, 'hump', 20, 0.13); E.tween(o, 'hx', L.x, 0.14, 'in'); yield 0.13;
          k.kick(-d * 5, 3); k.shake(2); E.tween(o, 'hx', L.x + d * 90, 0.3); E.tween(o, 'hump', 0, 0.3); k.play(L, 'launch', 0.14); k.lift(L, -40, 0.18); k.go(L, L.x - d * 14, 0.4, k.eLin); toss('plate', L.x + d * 18, -3, L.x + d * 60, 0, 44, 0.6, 2); toss('cup1', L.x - d * 16, -6, L.x - d * 38, 0, 52, 0.6, 1.3); toss('apple', L.x + d * 6, -6, L.x + d * 30, 0, 66, 0.66, 1); sfx('clang', { pitch: 1.6, vol: 0.6 }); yield 0.15;
          k.face(A); k.play(L, 'tumble', 0.2, 0, 1); k.play(A, 'dash', 0.1); A.trail = 0.3; k.go(A, L.mx1 - d * 28, 0.13, k.eIn); yield 0.07; k.lift(L, -14, 0.15, k.eIn); yield 0.04; k.cut(A, 'slash2', 0.08); yield 0.08; k.arc(A, 1, 38, 1); k.blow(c, 'slam', 46); yield* k.settle(c, 0.36);
        });
        add('F', 'beneath', 'f', 'x', '', 0, 300, function* (c, A, L, d) {         // something goes by under the cloth
          var x = k.edge(L.x + d * 38), j; if ((x - L.x) * d < 34) { k.go(L, x - d * 38, 0.12, k.eIO); }
          k.brace(L, 0.14); k.play(A, 'dash', 0.1); k.go(A, A.x + d * 12, 0.1, k.eIn); yield 0.1; k.play(A, 'tumble', 0.08, 0, 1); o.hx = A.x + d * 4; o.hw = 20; o.hump = 4; E.tween(o, 'hump', 17, 0.08); yield 0.07; A.hidden = true; k.halt(A); sfx('whoosh_f', { pitch: 0.5 }); E.tween(o, 'hx', x, 0.4, 'io');
          for (j = 0; j < 4; j++) { yield 0.09; k.puff(o.hx - d * 16, 0, false); if (j === 1) { k.play(L, 'guard', 0.1, 1, 2); k.hop(L, L.x, 9, 0.2); sfx('step', { pitch: 0.7 }); } if (j === 2) { L.flip = d < 0; k.play(L, 'tell_G', 0.1, 0, 1); } } yield 0.05;
          A.x = A.px = x; A.y = 0; A.flip = d > 0; A.hidden = false; E.tween(o, 'hump', 0, 0.12); k.burst('dust', x, -8, 8, -PI / 2, 2, 1.6); k.cut(A, 'thrust', 0.07); k.go(A, L.x + d * 25, 0.07, k.eIn); yield 0.07; k.line(A.x, k.bl(A), L.x - d * 32, k.bl(A) - 1, 3, 0.14); k.blow(c, 'skid', 50, 0, -d); yield* k.settle(c, 0.34);
        });
        add('F', 'spoon', 'f', 'x', '', 0, 300, function* (c, A, L, d) {         // he was standing on the spoon
          var s = o.sp, x = L.x; s.on = true; s.d = d; s.x = x - d * 27; s.a = 3;
          k.brace(L, 0.16); k.play(A, 'leap', 0.12); A.trail = 0.4; k.go(A, x - d * 58, 0.2, k.eLin); k.lift(A, -44, 0.2); sfx('leap'); yield 0.2; k.pose(A, 'land', 0); k.lift(A, 0, 0.08, k.eIn); yield 0.08;
          A.airborne = false; A.y = 0; E.tween(s, 'a', -4, 0.05); k.puff(A.x, -d * 70, true); k.shake(2); k.kick(0, 4); sfx('clang', { pitch: 0.8 }); k.play(L, 'launch', 0.16); L.trail = 0.4; k.go(L, x - d * 12, 0.36, k.eLin); k.lift(L, -58, 0.18); yield 0.16; k.play(L, 'tumble', 0.3, 0, 2); k.play(A, 'tell_S', 0.12, 1, 3); k.go(A, x - d * 42, 0.16, k.eOut); s.on = false; k.lift(L, -18, 0.16, k.eIn); yield 0.08;
          k.cut(A, 'slash2', 0.08); yield 0.08; k.slash(A.x + d * 6, -32, 36, d > 0 ? -0.6 : PI + 0.6, -d, 10, 1, 1); k.blow(c, 'launch', 66, 18); yield* k.settle(c, 0.36);
        });

        // -- Clashes
        add('SS', 'cups', 'f', 'x', 'h', 0, 300, function* (c, A, L, d) {        // they take the cups' word for it: each rides his own across
          var cup = (R.Art.ROOMS && R.Art.ROOMS.feast) ? R.Art.ROOMS.feast.cup : function () { return { x: 90, y: -30 }; }, a = d > 0 ? 'p' : 'r', b = d > 0 ? 'r' : 'p', q, u, t0, n = 0, T = 0.54;
          st.cam.hold = 90; st.cam.zf = 1.18; st.cam.fast = 12; q = cup(a, st.clock, 0, o); k.play(P, 'leap', 0.12); k.play(V, 'leap', 0.12); P.trail = V.trail = 0.9; k.puff(P.x, 0, true); k.puff(V.x, 0, true); k.go(P, 90 - d * 20, 0.24); k.go(V, 90 + d * 20, 0.24); k.lift(P, q.y, 0.24); k.lift(V, q.y, 0.24); sfx('leap'); yield 0.24;
          k.halt(P); k.halt(V); sfx('bell', { pitch: 1.4, vol: 0.4 }); swap(true, T); c.swept = true; t0 = st.clock; k.play(P, 'tell_S', 0.14, 1, 3); k.play(V, 'tell_S', 0.14, 1, 3);
          while ((u = (st.clock - t0) / T) < 0.98) {                              // whoever stands on the left cup goes over to the right
            q = cup(b, st.clock, 0, o); P.x = P.px = q.x; P.y = q.y - 36 * Math.sin(Math.max(0, Math.min(1, (u - 0.28) / 0.44)) * PI); q = cup(a, st.clock, 0, o); V.x = V.px = q.x; V.y = q.y;
            if (n === 0 && u > 0.2) { n = 1; k.cut(P, 'slash2', 0.07); k.cut(V, 'strike', 0.07); } if (n === 1 && u > 0.3) { n = 2; k.tink(c, 16, 1.2, V.y - 28); k.fire(c); k.play(P, 'spin', 0.2); }
            if (n === 2 && u > 0.56) { n = 3; k.face(P); k.face(V); k.cut(P, 'strike', 0.07); k.cut(V, 'slash2', 0.07); } if (n === 3 && u > 0.7) { n = 4; k.tink(c, 12, 0.7, V.y - 28); wine(90, -60, 10); } yield 0;
          }
          c.d = -d; k.face(P); k.face(V); k.play(P, 'fall'); k.play(V, 'fall'); k.hop(P, 90 + d * 44, 10, 0.26); k.hop(V, 90 - d * 44, 10, 0.26); P.land = V.land = 'land'; st.cam.hold = null; st.cam.zf = 0; st.cam.fast = 6; yield 0.28; if (c.rup) k.apart(c, 14, 0.2); yield 0.12;
        });
        add('GG', 'clink', 'f', 'x', '', 0, 300, function* (c, A, L, d) {        // your health. And yours
          var m = (P.x + V.x) / 2, a, b;
          k.play(P, 'bow', 0.2, 0, 1); k.play(V, 'bow', 0.2, 0, 1); k.go(P, m - d * 36, 0.2, k.eIO); k.go(V, m + d * 36, 0.2, k.eIO); sfx('bow'); yield 0.22; a = carry('cup1', P, d * 12, -28); b = carry('cup1', V, -d * 12, -28); k.play(P, 'guard', 0.14, 0, 1); k.play(V, 'guard', 0.14, 0, 1); k.go(P, m - d * 20, 0.16, k.eIn); k.go(V, m + d * 20, 0.16, k.eIn); yield 0.08; a.dy = b.dy = -38; yield 0.08;
          a.dx = d * 15; b.dx = -d * 15; sfx('bell', { pitch: 2, vol: 0.8 }); wine(m, -42, 14, -PI / 2, 150); k.ring(m, -40, 22, 1, 0.2, 22, 2); E.hitStop(0.05); st.cam.zf = 1.7; yield 0.16;
          a.on = b.on = false; toss('cup1', P.x + d * 15, -38, V.x + d * 60, 0, 22, 0.42, 2); toss('cup1', V.x - d * 15, -38, P.x - d * 60, 0, 22, 0.42, -2); st.cam.zf = 0; k.cut(P, 'slash2', 0.07); k.cut(V, 'slash2', 0.07); yield 0.07; k.arc(P, 1, 27, 0); k.arc(V, 0, 27, 0); k.tink(c, 18, 1.2); k.fire(c); k.apart(c, 36, 0.36); yield 0.32;
        });

        // What every exchange here does, whoever choreographed it.
        ['S', 'G', 'F'].forEach(function (cell) {
          st.variants[cell].forEach(function (v) {
            var fn = v.fn;
            v.fn = function* (c, A, L, d) {
              var hit = c.o.hit, full = c.o.toast && c.o.drank > 0 && S.duel.over !== 'p';
              if (o.spill > 0) E.tween(o, 'spill', 0, 0.3);
              c.o.hit = function () { if (hit) hit(); jolt(); if (full) E.after(0.05, function () { drink(L, c.o.drank, 0.85); }); else if (!c.o.toast) pour(L); else if (S.duel.over !== 'p') want.toast = 0; };
              yield* fn(c, A, L, d);
              if (full && o.tip < 0.74) { k.play(L, 'kneel', 0.16); k.halt(L); k.go(A, A.x - d * 4, 0.3); yield function () { return !(o.tip > 0 && o.tip < 0.74); }; k.face(L); k.play(L, 'rise', 0.2); yield 0.12; }
            };
          });
        });
        ['SS', 'GG', 'FF'].forEach(function (cell) {
          st.variants[cell].forEach(function (v) {
            var fn = v.fn;
            v.fn = function* (c, A, L, d) {
              var hit = c.o.hit;
              c.o.hit = function () { if (hit) hit(); if (c.o.swapped && !c.swept) swap(false, 0.5); };
              yield* fn(c, A, L, d);
            };
          });
        });
      },

      // The turning point: the Rival falls into the china. One plate goes on ringing. Then nothing is left but two lit glasses,
      // and when there is a room again he is leaning over it, the candles are out, and he does not stop pouring.
      turning: function* () {
        var d = V.x < P.x ? -1 : 1, q;
        st.cam.zf = 1; st.cam.hold = 90; k.play(V, 'launch', 0.2); k.hop(V, V.x + d * 14, 18, 0.26); yield 0.26; k.play(V, 'kneel', 0.1); k.play(P, 'guard', 0.2, 0, 1); k.shake(3); jolt(); smash(V.x + d * 6, -6, d); sfx('guard_break', { pitch: 1.2 });
        q = toss('plate', V.x - d * 6, -4, 90, -2, 30, 0.42, 2); yield 0.4; q.on = false; carry('plate', { x: 90, y: 0 }, 0, -2, 0); sfx('bell', { pitch: 1.9, vol: 0.5 }); yield 0.14;
        o.stare = 2; sfx('big_bell', { pitch: 0.5, vol: 0.5 }); yield 0.75;
        th.forEach(function (x) { x.on = false; }); o.stare = 1; E.tween(o, 'turn', 1, 0.3, 'out'); sfx('whoosh_f', { pitch: 0.4 }); sfx('door_burst', { pitch: 0.6 }); k.shake(5); k.kick(0, 9); jolt(); wine(70, -60, 14, -PI / 2, 200); wine(110, -60, 14, -PI / 2, 200);
        k.skidBack(P, -d, 10, 0.3); toss('apple', 60, -6, 24, 0, 40, 0.6, 1); toss('plate', 90, -4, 160, 0, 48, 0.62, 2); toss('cup1', 96, -6, 104, 0, 60, 0.64, 1); yield 0.4;
        sfx('water_rise'); k.face(V); k.play(V, 'rise', 0.2); yield 0.24; k.play(V, 'bow', 0.3, 0, 1); yield 0.26; o.stare = 0; st.cam.zf = 0; st.cam.hold = null;
      },

      // Killed the room's own way: it drinks what is its. It thanks the table, and leaves it.
      sig: function* (d) {
        var n = Math.max(3, o.cupR), x = 90 + d * 27;
        o.toast = want.toast = 1; st.cam.fast = 5; st.cam.hold = 90; k.go(V, x, 0.4, k.eIO); st.cam.zf = 1.26; k.play(P, 'bow', 0.5); k.go(P, x - d * 56, 0.3, k.eIO); k.play(V, 'rise', 0.3); sfx('bow'); yield 0.34; k.face(P); k.face(V); k.play(V, 'idle');
        drink(V, n, 1.1); yield 0.36; k.play(V, 'kneel', 0.1); k.shake(3); yield 0.5; sfx('final_blow', { pitch: 0.6 }); V.white = 40; k.impact(1, 1, 10, 19); E.hitStop(0.12); yield 0.2;
        k.play(V, 'rise', 0.24); yield 0.24; k.play(V, 'bow', 0.4, 0, 2); sfx('bow', { pitch: 0.8 }); yield 0.44; k.play(V, 'tumble', 0.24, 0, 1); k.go(V, x + d * 6, 0.24); yield 0.2; k.pose(V, 'tumble', 2); k.shake(4); k.kick(0, 6); wine(V.x, -3, 16, -PI / 2, 190); k.puff(V.x - 14, -80, true); k.puff(V.x + 14, 80, true); sfx('land', { pitch: 0.6 });
        o.clap = 1; for (var j = 0; j < 5; j++) { sfx('step', { pitch: 1.6 + (j & 1) * 0.3, vol: 0.5 }); yield 0.1; } o.clap = 0; E.tween(o, 'low', 1, 0.4); k.play(V, 'death', 0.34, 4, 6); k.burst('ash', V.x, -10, 8, -PI / 2, 2); yield 0.34;
      },

      // Killed on an empty stomach: the plate is cleared.
      plain: function* () {
        var d = V.x > 90 ? 1 : -1; k.play(V, 'death'); k.play(P, 'leap', 0.1); P.trail = 0.3; k.hop(P, V.x - d * 56, 20, 0.28); P.land = 'land'; want.toast = 0; o.domeX = V.x; o.dome = 0; o.domeUp = 0; o.domeOn = true; E.tween(o, 'dome', 1, 0.34, 'in'); E.tween(o, 'low', 1, 0.6); yield 0.34;
        k.shake(3); k.kick(0, 5); sfx('clang', { pitch: 0.5 }); sfx('bell', { pitch: 0.8, vol: 0.6 }); k.puff(V.x - 26, -90, true); k.puff(V.x + 26, 90, true); yield 0.14; E.tween(o, 'domeUp', 1, 0.4, 'in'); yield 0.28;
      },

      // Lost: there was an empty chair.
      defeat: function* () {
        var d = P.x < V.x ? 1 : -1, j;
        k.reset(); st.top = 'r'; st.cam.fast = 4; st.cam.zf = 1; st.cam.hold = 90; want.toast = 0; k.play(P, 'stagger'); yield* k.slowmo(0.4, 0.4); k.play(P, 'kneel', 0.2); k.puff(P.x, 0, true); k.play(V, 'bow', 0.5); sfx('bow'); E.tween(o, 'low', 1, 0.4); yield 0.4;
        k.black(1); sfx('big_bell', { pitch: 0.5, vol: 0.7 }); P.hidden = true; k.halt(V); V.x = V.px = 90 + d * 46; V.flip = d > 0; k.play(V, 'idle'); st.cam.foc = 90; o.cupP = want.cupP = 0; o.low = 0; o.spill = 0; o.stare = 1; yield 0.2;
        k.black(0); o.seat = 0.01; E.tween(o, 'seat', 1, 0.6, 'out'); sfx('step', { pitch: 0.5 }); yield 0.5; want.cupP = 7; sfx('plash', { pitch: 0.7 }); yield 0.3; k.play(V, 'bow', 0.6); sfx('bow', { pitch: 0.8 }); for (j = 0; j < 4; j++) { o.clap = 1; sfx('step', { pitch: 1.6 + (j & 1) * 0.3, vol: 0.4 }); yield 0.1; } o.clap = 0; yield 0.1;
      }
    };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
