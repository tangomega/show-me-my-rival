// SHOW ME MY RIVAL — how the Rival moves in room kiln: iron from the rack, heavy when it is hot, dull when it is not.
// Both take the iron of their move off its hook, and hang it up cold.
(function (R) {
  'use strict';
  var M = R.RoomMoves = R.RoomMoves || {}, PI = Math.PI, AX = 90;            // where the anvil stands
  function rnd(a, b) { return a + Math.random() * (b - a); }

  M.kiln = function (C) {
    var st = C.st, k = C.k, P = C.P, V = C.V, o = C.o, E = C.E, sfx = C.sfx, ex = st.exchange, gone = false;
    st.anchor = AX; o.you = P; o.it = V; o.hotP = o.hotR = -1; o.tookP = o.tookR = null; o.within = null; o.clay = null; o.steam = { x: 0, k: 0 }; o.flare = o.jolt = o.anv = o.out = 0; o.mine = -1; o.intro = null;

    function heat(a) { return a === P ? o.hotP : o.hotR; }
    function mouthX() { return AX + (o.cx || 0) * 0.2; }                       // the wall stands a little further off than the floor
    function behind(L, d, n) { var x = k.edge(L.x + d * n); if ((x - L.x) * d < n - 2) k.go(L, x - d * n, 0.12, k.eIO); return x; }
    function flare(v, s) { o.flare = v; E.tween(o, 'flare', 0, s || 0.6); }
    function rattle(v) { o.jolt = v; E.tween(o, 'jolt', 0, 0.8); }
    function up(x, y, n, v) { k.spark(x, y, n, -PI / 2, 2, v || 190, 22, 20); }
    function hiss(x, y, n) { k.burst('ash', x, y, n, -PI / 2, 1.8, 2); sfx('splash', { pitch: 1.7, vol: 0.45 }); }
    // The anvil takes it: a ring along the floor, and the top of it glows.
    function anvil(v) { o.ding = 2; E.tween(o, 'ding', 0, 0.14); o.anv = v; E.tween(o, 'anv', 0, 0.9); k.ring(AX, 0, 26 + v * 26, 0.22, 0.3, v > 0.6 ? 21 : 12, 4); sfx('clang', { pitch: 0.55 + v * 0.2, vol: 0.9 }); }
    function reveal(L) { L.hidden = false; o.within = null; }

    // Off the hooks, into the hands; and back.
    st.exchange = function* (res, x) {
      var v = C.view(), pm = x.pm || res.pm, rm = x.rm || res.rm, hit = x.hit;
      o.tookP = pm; o.tookR = rm; o.hotP = v.mine[pm]; o.hotR = v.its[rm]; if (res.winner === 'p') o.hotP = x.heat || 0; else if (res.winner) o.hotR = x.heat || 0; rattle(0.6);
      x.hit = function () { if (hit) hit(); E.tween(o, 'hotP', 0, 0.5, 'in'); E.tween(o, 'hotR', 0, 0.5, 'in'); };
      yield* ex(res, x);
      if (o.hotP > 0 || o.hotR > 0) hiss((P.x + V.x) / 2, -14, 4);
      o.tookP = o.tookR = null; o.hotP = o.hotR = -1; o.heatP[pm] = 0; o.heatR[rm] = 0; o.within = null; rattle(0.8);
    };

    return {
      // The rule, before a word of it: the door is shut and the irons hang cold. What is left alone gets hot: the door and its sword, step by step,
      // to white. Then the hook is empty, and it comes through. One blow with everything in it, and the iron is black again.
      enter: function* () {
        var i, n = o.intro = { door: 0, cut: 0, iron: 3, heat: 0 }, x;
        V.hidden = true; V.x = V.px = mouthX(); k.play(V, 'kneel', 0.01); V.t = 9999; k.play(P, 'idle'); st.cam.hold = AX; st.cam.zf = 1.35; sfx('lock', { pitch: 0.5 }); yield 0.5;
        for (i = 1; i < 4; i++) {
          n.door = i; E.tween(n, 'heat', i, 0.3, 'lin'); rattle(0.25 * i); sfx('ember', { pitch: 0.5 + i * 0.2 }); sfx('tick', { pitch: 0.5 + i * 0.25 }); if (i > 1) k.shake(i * 0.6); if (i === 2) k.play(P, 'tell_G', 0.2, 0, 2);
          yield i < 3 ? 0.52 : 0.4;
        }
        n.heat = 3; o.tookR = 'S'; sfx('clank', { pitch: 0.7 }); yield 0.34;            // an empty hook. Nothing else moves
        V.flip = true; k.play(V, 'tell_S', 0.1, 0, 3); o.within = { a: V }; k.line(AX - 30, -66, AX + 34, -18, 3, 0.2, 23, 21); sfx('cut_big', { pitch: 0.7 }); yield 0.14;
        n.cut = 0.01; E.tween(n, 'cut', 1, 0.5, 'lin'); sfx('door_burst', { pitch: 0.6 }); k.shake(4); k.kick(0, 5); flare(1.6, 1.2); rattle(1.4); k.play(P, 'guard', 0.1, 0, 2); k.skidBack(P, -1, 6, 0.3); yield 0.7;
        st.cam.zf = 1.05; x = P.x + 35; reveal(V); n.door = -1; V.x = V.px = mouthX(); V.y = -11; V.tint = 1; o.hotR = 3; k.play(V, 'leap', 0.1); V.trail = 0.5; V.tcol = 20; k.burst('ember', V.x, -30, 10, -PI / 2, 3, 2.6); k.hop(V, x, 30, 0.26); sfx('whoosh_f', { pitch: 0.5 }); yield 0.08; V.tint = 0; yield 0.1; k.pose(V, 'tell_S', 3); yield 0.06;
        k.cut(V, 'strike', 0.07); yield 0.07; k.arc(V, 0, 34, 1); k.play(P, 'parry', 0.3); sfx('clash_g', { pitch: 0.6 }); E.hitStop(0.1); k.shake(5); k.kick(-6, 3); k.spark(P.x + 16, -26, 26, -PI / 2, 3, 260, 23, 20); k.ring(P.x + 10, 0, 60, 0.22, 0.34, 20, 5); k.skidBack(P, -1, 8, 0.36); yield 0.12;
        E.tween(o, 'hotR', 0, 0.24); hiss(V.x - 14, -14, 9); n.heat = 0; V.tcol = 17; yield 0.36; k.play(P, 'rise', 0.3);
        k.play(V, 'leap', 0.1); k.hop(V, 128, 12, 0.24); V.land = 'land'; yield 0.16; o.tookR = null; o.hotR = -1; rattle(0.4); sfx('clank', { pitch: 0.5 }); yield 0.45;      // hung up again, black among the red ones
        E.tween(n, 'heat', 1, 0.3, 'lin'); yield 0.32; o.intro = null; st.cam.hold = null; st.cam.zf = 0; k.play(P, 'idle'); k.go(P, 58, 0.24, k.eIO); yield 0.24;
      },

      phrases: function (add) {
        // -- Strike
        add('S', 'drag', 'k', 'x', 'h', 0, 300, function* (c, A, L, d) {         // the point is too heavy to carry. It is not too heavy to drop
          var i;
          k.play(L, 'feint', 0.34, 0, 3); k.go(L, A.x + d * 82, 0.3, k.eIO); k.play(A, 'land', 0.12); k.go(A, A.x - d * 10, 0.12); yield 0.1;
          k.play(A, 'dash'); A.skid = 0.4; k.go(A, L.mx1 - d * 44, 0.26, k.eIn); sfx('clash_s', { pitch: 0.5 });
          for (i = 0; i < 5; i++) { k.scar(A.x - d * 26, 14, d); k.line(A.x - d * 34, 1, A.x - d * 10, 1, 2, 0.4, 20, 22); k.spark(A.x - d * 20, -1, 4, d > 0 ? -2.4 : -0.7, 0.8, 190, 22, 20); yield 0.05; }
          k.play(A, 'leap', 0.1); k.go(A, L.x - d * 36, 0.14); k.lift(A, -26, 0.14); k.puff(A.x, -d * 60, true); yield 0.13; k.pose(A, 'tell_S', 3); yield 0.05;
          k.cut(A, 'strike', 0.08); k.lift(A, 0, 0.08, k.eIn); k.go(A, L.x - d * k.HIT, 0.08, k.eIn); yield 0.08;
          k.slash(A.x + d * 4, -30, 38, d > 0 ? -0.2 : PI + 0.2, d, 12, 1, 1); k.blow(c, 'slam', 34); k.scar(L.x - d * 26, 34, d); up(L.x - d * 6, -2, 12, 230); k.go(A, A.x + d * 5, 0.3); yield* k.settle(c, 0.36);
        });
        add('S', 'billet', 'k', 'x', '', 0, 220, function* (c, A, L, d) {        // once to set it, once to shape it
          k.play(L, 'thrust', 0.24); k.go(L, A.x + d * 40, 0.17, k.eIn); L.trail = 0.2; k.play(A, 'land', 0.1); k.go(A, A.x - d * 6, 0.12); yield 0.1; k.cut(A, 'strike', 0.08); yield 0.08;
          k.tink(c, 10, 0.8, -22); sfx('clang', { pitch: 0.7, vol: 0.7 }); k.play(L, 'kneel', 0.14); k.ring(L.x, 0, 30, 0.22, 0.26, 20, 3); k.puff(L.x, 0, true); yield 0.08;
          k.play(A, 'tell_S', 0.18, 0, 3); k.go(A, L.x - d * 36, 0.18, k.eOut); k.spark(A.x - d * 4, -44, 5, -PI / 2, 2, 90, 22, 21); yield 0.2;
          k.cut(A, 'slash2', 0.07); k.go(A, L.x - d * (k.HIT - 1), 0.07, k.eIn); yield 0.07; k.slash(A.x + d * 5, -24, 36, d > 0 ? 0.35 : PI - 0.35, -d, 11, 1, 1); k.blow(c, 'launch', 58, 32); up(L.x - d * 10, -20, 8, 240); yield* k.settle(c, 0.36);
        });

        // -- Guard
        add('G', 'laid', 'k', 'x', 'h', 0, 220, function* (c, A, L, d) {        // caught, laid across the anvil, and struck
          var s = d;
          yield* k.rush(c, A, L, d, 0.17); k.play(A, 'parry', 0.1); k.tink(c, 12, 1); yield 0.05;
          k.play(L, 'launch', 0.24); L.trail = 0.3; k.hop(L, AX, 28, 0.24, -12); k.play(A, 'spin', 0.24); k.go(A, AX - s * 32, 0.24, k.eIO); A.trail = 0.2; sfx('whoosh_f', { pitch: 0.6 }); yield 0.24;
          k.halt(L); L.x = L.px = AX; L.y = -11; k.play(L, 'tumble', 0.2, 0, 2); L.hurt = 0.06; anvil(0.4); k.shake(2); k.kick(0, 4); k.face(A, AX); k.play(A, 'tell_S', 0.15, 0, 3); yield 0.17;
          k.cut(A, 'strike', 0.07); k.go(A, AX - s * (k.HIT - 2), 0.07); yield 0.07; k.slash(A.x + s * 4, -30, 36, s > 0 ? 0 : PI, s, 11, 1, 1); anvil(1); k.blow(c, 'slam', 46, 0, s); up(AX, -13, 14, 260); yield* k.settle(c, 0.36);
        });
        add('G', 'press', 'k', 'x', '', 0, 300, function* (c, A, L, d) {         // the hot side of the blade, and all of his weight behind it
          var i, m;
          yield* k.rush(c, A, L, d, 0.17); k.play(A, 'guard', 0.08, 0, 2); k.tink(c, 10, 0.9); k.play(L, 'lock'); st.cam.zf = 1.55; yield 0.05;
          for (i = 0; i < 3; i++) { m = 8 + i * 4; k.play(A, 'lock'); k.go(A, A.x + d * m, 0.08, k.eOut); k.go(L, L.x + d * m, 0.08, k.eOut); A.skid = L.skid = 0.1; k.spark((A.x + L.x) / 2, -28, 5 + i * 2, d > 0 ? -0.5 : PI + 0.5, 1.6, 200, 23, 20); k.burst('ash', (A.x + L.x) / 2, -30, 2, -PI / 2, 1, 2); sfx('step', { pitch: 0.7 - i * 0.08 }); k.shake(0.8 + i * 0.4); yield 0.1; }
          st.cam.zf = 0; k.play(L, 'stagger', 0.2, 0, 1); k.play(A, 'land', 0.08); yield 0.07; k.cut(A, 'slash2', 0.07); k.go(A, L.x - d * 27, 0.07, k.eIn); yield 0.07; k.arc(A, 1, 33, 1); k.blow(c, 'skid', 62); yield* k.settle(c, 0.34);
        });
        add('G', 'stoke', 'k', 'x', 'h', 0, 240, function* (c, A, L, d) {        // into the fire. The fire does not want it
          var x, i;
          yield* k.rush(c, A, L, d, 0.16); k.play(A, 'parry', 0.1); k.tink(c, 10, 0.9); st.cam.hold = AX; st.cam.zf = 1.2; yield 0.05;
          x = mouthX(); k.play(L, 'launch', 0.22); L.trail = 0.3; k.hop(L, x, 22, 0.2, -16); k.play(A, 'spin', 0.2); k.go(A, AX - d * 44, 0.22, k.eIO); yield 0.15; L.tint = 1; yield 0.05;
          k.halt(L); L.tint = 0; L.hidden = true; k.play(L, 'stagger', 0.2, 0, 1); o.within = { a: L }; flare(1.4, 0.7); rattle(1); sfx('ember', { pitch: 0.6 }); k.burst('ember', x, -30, 14, -PI / 2, 3, 2.4); k.shake(2); k.face(A, AX); k.play(A, 'tell_S', 0.14, 0, 3); yield 0.2;
          reveal(L); L.x = L.px = AX; L.y = -14; L.tint = 20; L.airborne = true; k.play(L, 'launch', 0.2); sfx('door_burst', { pitch: 1.2, vol: 0.6 }); for (i = 0; i < 5; i++) k.line(x + rnd(-14, 14), -20 - i * 9, x - d * rnd(20, 50), -4 - i * 13, 3, 0.16, 20, 22);
          k.go(L, AX - d * 4, 0.1, k.eIn); k.lift(L, -8, 0.1); k.cut(A, 'strike', 0.09); yield 0.06; L.tint = 0; k.go(A, L.x - d * (k.HIT + 2), 0.04); yield 0.04; k.arc(A, 0, 36, 1); k.blow(c, 'launch', 58, 24, d); k.burst('ember', L.x, -20, 14, -PI / 2, 3, 1.6); yield* k.settle(c, 0.36);
        });

        // -- Feint
        add('F', 'quench', 'k', 'x', '', 0, 300, function* (c, A, L, d) {        // one hiss, and nobody is there
          var x = behind(L, d, 40);
          k.brace(L); k.play(A, 'land', 0.1); k.go(A, A.x + d * 6, 0.12); yield 0.1; o.steam.x = A.x + d * 10; o.steam.k = 0.01; E.tween(o.steam, 'k', 1, 0.66); E.tween(o.steam, 'x', L.x - d * 18, 0.5); hiss(A.x + d * 12, -4, 14); k.ring(A.x + d * 10, 0, 34, 0.22, 0.4, 9, 4); yield 0.14;
          A.hidden = true; k.halt(A); o.out = 1; L.flip = !L.flip; k.play(L, 'guard', 0.1, 1, 2); yield 0.12; L.flip = !L.flip; sfx('step', { pitch: 1.4, vol: 0.5 }); k.spark(x, -22, 3, -PI / 2, 2, 60, 22, 21); yield 0.12;
          E.tween(o, 'out', 0, 0.12, 'lin'); flare(1, 0.6); A.x = A.px = x; A.hidden = false; A.flip = d > 0; A.trail = 0.14; k.cut(A, 'thrust', 0.07); k.go(A, L.x + d * 26, 0.07, k.eIn); yield 0.07; k.line(A.x + d * 20, k.bl(A), L.x - d * 40, k.bl(A) - 1, 4, 0.18, heat(A) > 1 ? 20 : undefined); k.blow(c, 'skid', 52, 0, -d); yield* k.settle(c, 0.34);
        });
        add('F', 'slag', 'k', 'x', '', 0, 300, function* (c, A, L, d) {          // coals in its eyes; then the blade, from below
          var i;
          k.play(A, 'spin', 0.2); k.go(A, L.x - d * 70, 0.16, k.eIO); yield 0.12; sfx('cut_big', { pitch: 1.3, vol: 0.5 });
          for (i = 0; i < 4; i++) k.spark(A.x + d * 14, -4, 6, d > 0 ? -0.35 - i * 0.12 : PI + 0.35 + i * 0.12, 0.3, 420, i & 1 ? 22 : 23, 20); k.line(A.x - d * 8, 0, A.x + d * 30, -12, 3, 0.16, 20, 22); k.brace(L, 0.08); yield 0.1;
          k.play(L, 'guard', 0.1, 1, 2); L.hurt = 0.1; k.go(L, L.x + d * 6, 0.12); k.spark(L.x - d * 8, -34, 8, -PI / 2, 3, 170, 22, 19); k.play(A, 'skid'); A.trail = 0.3; A.skid = 0.3; k.go(A, L.mx1 - d * 27, 0.17, k.eIn); yield 0.12;
          k.cut(A, 'slash2', 0.06); yield 0.06; k.slash(A.x + d * 6, -20, 36, d > 0 ? -0.7 : PI + 0.7, -d, 10, 1, 1); k.blow(c, 'launch', 40, 42); up(A.x + d * 20, -2, 8, 260); yield* k.settle(c, 0.38);
        });

        // -- Clashes
        add('SS', 'smiths', 'k', 'x', 'h', 0, 260, function* (c, A, L, d) {      // two hammers, one anvil, and the iron is each other
          var i, a, b;
          k.play(P, 'tell_S', 0.16, 0, 3); k.play(V, 'tell_S', 0.16, 0, 3); k.go(P, AX - d * 24, 0.18, k.eIO); k.go(V, AX + d * 24, 0.18, k.eIO); yield 0.17;
          k.cut(P, 'strike', 0.07); k.cut(V, 'strike', 0.07); yield 0.07; k.tink(c, 10, 0.7, -16); anvil(0.4); k.fire(c); yield 0.06;
          for (i = 0; i < 3; i++) {
            a = i & 1 ? V : P; b = a === P ? V : P; k.play(b, 'lock'); k.play(a, 'tell_S', 0.07, 1, 3); k.hop(a, a.x, 10 + i * 5, 0.13); yield 0.06; k.cut(a, 'strike', 0.07); yield 0.07;
            k.arc(a, 0, 27, 0); k.tink(c, 9 + i * 5, i === 2 ? 1.5 : 0.3, -15); anvil(0.6 + i * 0.2); up(AX, -14, 6 + i * 5, 220 + i * 40); k.kick((a === P ? d : -d) * 3, 3); flare(0.4 + i * 0.4, 0.3); rattle(0.4 + i * 0.4); yield 0.03;
          }
          flare(1, 0.5); rattle(1); k.apart(c, 40, 0.38); yield 0.3;
        });
        add('GG', 'weld', 'k', 'x', '', 0, 300, function* (c, A, L, d) {         // the blades meet, and take to each other
          var m = (P.x + V.x) / 2, i, s = d;
          k.play(P, 'guard', 0.16, 0, 2); k.play(V, 'guard', 0.16, 0, 2); k.go(P, m - d * 19, 0.18, k.eIn); k.go(V, m + d * 19, 0.18, k.eIn); yield 0.18; k.tink(c, 8, 0.7, -32); k.fire(c); k.play(P, 'lock'); k.play(V, 'lock'); st.cam.zf = 1.7; o.hotP = o.hotR = 3; E.tween(o, 'hotP', 3, 0.5); E.tween(o, 'hotR', 3, 0.5); yield 0.08;
          for (i = 0; i < 3; i++) { m += s * (9 + i * 5); s = -s; k.go(P, m - d * 19, 0.1, k.eIO); k.go(V, m + d * 19, 0.1, k.eIO); P.skid = V.skid = 0.12; sfx('clash_g', { pitch: 0.6 + i * 0.1, vol: 0.6 }); k.spark((P.x + V.x) / 2, -30, 5 + i * 2, -PI / 2, 3, 150, 23, 21); yield 0.11; }
          st.cam.zf = 0; k.line(m - 34, -31, m + 34, -31, 4, 0.16, 21, 23); k.tink(c, 20, 1.4, -31); sfx('guard_break', { pitch: 1.3, vol: 0.6 }); E.tween(o, 'hotP', 0, 0.4); E.tween(o, 'hotR', 0, 0.4); k.apart(c, 42, 0.36); hiss(m, -28, 8); yield 0.3;
        });

        // The heat of the iron is the weight of the blow. Cold, it is a bar of metal.
        ['S', 'G', 'F'].forEach(function (cell) {
          st.variants[cell].forEach(function (v) {
            var fn = v.fn;
            v.fn = function* (c, A, L, d) {
              var h = c.o.heat || 0, hit = c.o.hit;
              if (h > 2) c.pow = Math.min(1.7, c.pow + 0.25); else if (!h) c.pow = Math.max(0.3, c.pow * 0.7);
              c.o.hit = function () {
                var w = (c.d || d) > 0 ? 0 : PI, x = L.x;
                if (hit) hit();
                if (!h) { sfx('clang', { pitch: 0.5, vol: 0.6 }); k.burst('dust', x, -22, 5, w, 2); return; }
                k.spark(x, -24, 4 + h * 6, w, 0.9 + h * 0.4, 180 + h * 60, h > 2 ? 23 : 21, h > 1 ? 21 : 19); k.burst('ember', x, -22, h * 5, -PI / 2, 2.6, 1 + h * 0.5);
                if (h > 1) { rattle(1); flare(h * 0.4); sfx('ember', { pitch: 1.4 - h * 0.2 }); }
                if (h > 2) { k.ring(x, -24, 46, 1, 0.3, 21, 5); k.ring(x, 0, 70, 0.22, 0.4, 20, 4); L.trail = 0.7; sfx('door_burst', { pitch: 1.5, vol: 0.5 }); }
              };
              yield* fn(c, A, L, d);
              reveal(L); L.tint = 0; o.out = 0;
            };
          });
        });
      },

      // It comes down on the anvil with everything it has. The blow takes the fire out; then it comes back, and the house is open to the top.
      turning: function* () {
        var i;
        k.play(V, 'leap', 0.12); V.trail = 0.6; o.hotR = 3; k.go(V, AX + 20, 0.26, k.eOut); k.lift(V, -62, 0.24); sfx('whoosh_f', { pitch: 0.5 }); st.cam.zf = 1; k.skidBack(P, -1, 12, 0.3); k.go(P, Math.min(P.x - 8, AX - 34), 0.3); P.flip = false; yield 0.26; k.pose(V, 'tell_S', 3); yield 0.07;
        k.cut(V, 'strike', 0.08); k.lift(V, 0, 0.08, k.eIn); yield 0.08; k.arc(V, 0, 40, 1); anvil(1); k.impact(1, 23, 1, 19); E.hitStop(0.1); k.shake(6); k.kick(0, 8, 4); sfx('door_burst', { pitch: 0.6 }); up(AX, -14, 22, 300); yield 0.1;
        o.out = 1; o.flare = 0; E.tween(o, 'anv', 1, 0.01); yield 0.62;                // the fire is gone. The top of the anvil is all the light there is
        o.out = 0; k.shake(5); k.kick(0, -7); anvil(1); sfx('door_burst', { pitch: 0.45 });
        E.tween(o, 'turn', 1, 0.5, 'out'); flare(2, 1.2); rattle(1.6); sfx('stone', { pitch: 0.7 }); k.skidBack(P, -1, 18, 0.4); P.flip = false; k.burst('ember', AX, -90, 24, PI / 2, 4, 3); k.skidBack(V, 1, 22, 0.36); V.flip = true;
        for (i = 0; i < 3; i++) { yield 0.12; k.shake(3 - i * 0.6); k.burst('shard', AX + rnd(-40, 40), -100, 5, PI / 2, 2, 1.2); }
        k.play(P, 'kneel', 0.1); hiss(V.x - 14, -8, 6); E.tween(o, 'hotR', 0, 0.2); yield 0.14; k.play(P, 'rise', 0.2); yield 0.2; o.hotR = -1; st.cam.zf = 0;
      },

      // Killed with a white-hot move. It goes to glass, it stops, it is a thing on a shelf; and it was made badly.
      sig: function* (d) {
        var i;
        o.hotP = 3; k.play(P, 'dash'); k.go(P, V.x - d * 54, 0.14, k.eOut); k.play(V, 'stagger', 0.3, 0, 3); st.cam.hold = V.x - d * 14; st.cam.zf = 1.5; yield 0.14; k.play(P, 'tell_S', 0.2, 0, 3); k.spark(P.x, -46, 8, -PI / 2, 3, 90, 23, 21); sfx('deathblow'); yield 0.24;
        k.cut(P, 'strike', 0.07); P.trail = 0.2; k.go(P, V.x - d * 34, 0.07, k.eIn); yield 0.07; k.pose(V, 'hit', 1); k.halt(V); V.flip = d > 0; k.slash(P.x + d * 4, -26, 42, d > 0 ? 0 : PI, d, 13, 1, 1); k.impact(1, 1, 23, 21); E.hitStop(0.2); sfx('final_blow'); k.shake(4); k.punch(0.3); flare(2, 1); rattle(1.4); up(V.x, -20, 20, 280);
        yield 0.02; o.clay = { a: V, k: 0, cr: 0, br: 0, d: d }; V.hidden = true; k.pose(V, 'hit', 1); k.burst('ember', V.x, -22, 18, -PI / 2, 3, 1.4); yield 0.2;
        E.tween(o.clay, 'k', 3.2, 0.62); E.tween(o, 'hotP', 0, 0.5); hiss(V.x, -24, 14); k.play(P, 'land', 0.2); k.go(P, P.x - d * 10, 0.3); yield 0.34; P.flip = d > 0; k.play(P, 'sheathe', 0.36); k.go(P, P.x - d * 12, 0.4, k.eIO); yield 0.34;
        E.tween(o.clay, 'cr', 1, 0.5); for (i = 0; i < 4; i++) { sfx('tick', { pitch: 0.7 + i * 0.16 }); if (i === 2) sfx('crack'); yield 0.12; }
        sfx('glass_storm', { vol: 0.9 }); E.tween(o.clay, 'br', 1, 0.8, 'lin'); k.burst('shard', V.x, -24, 16, d > 0 ? -0.6 : PI + 0.6, 3, 1.2); k.ring(V.x, 0, 40, 0.22, 0.3, 11, 4); k.shake(2.5); gone = true; o.hotP = -1; yield 0.75;
        Object.defineProperty(V, 'hidden', { get: function () { return gone; }, set: function () {} });      // there is nothing left to lie down
      },

      // Killed with anything less: the fire loses interest.
      plain: function* () {
        st.cam.hold = (AX + V.x) / 2; st.cam.zf = 1.1;
        E.tween(o, 'low', 0.62, 0.5); rattle(1); sfx('ember', { pitch: 0.5 }); k.burst('ash', AX, -24, 16, -PI / 2, 2, 2.4); yield 0.3; k.burst('ash', AX, -40, 8, -PI / 2, 2, 1.6); hiss(AX, -20, 4); yield 0.3;
      },

      // Lost: in you go. You come out very well.
      defeat: function* () {
        var d = P.x < V.x ? -1 : 1, x;
        k.reset(); st.top = 'r'; st.cam.fast = 7; st.cam.hold = AX; st.cam.zf = 1.25; k.play(P, 'stagger'); yield* k.slowmo(0.4, 0.4); x = mouthX(); k.go(V, P.x - d * 32, 0.14, k.eIn); k.play(V, 'dash'); yield 0.14; k.cut(V, 'slash2', 0.07); yield 0.07; k.arc(V, 1, 30, 1); sfx('hit', { pitch: 0.7 });
        P.free = true; P.white = 40; k.play(P, 'launch', 0.3); P.trail = 0.3; k.hop(P, x, 30, 0.3, -14); k.shake(3); yield 0.22; P.tint = 1; yield 0.08; k.halt(P); P.hidden = true; k.play(P, 'stagger', 0.4, 0, 1); o.within = { a: P }; flare(2, 0.8); k.burst('ember', x, -30, 16, -PI / 2, 3, 2.4); yield 0.24;
        o.door = 0.01; E.tween(o, 'door', 1, 0.14, 'in'); sfx('lock', { pitch: 0.5 }); yield 0.15; k.shake(4); k.kick(0, 5); sfx('door_burst', { pitch: 0.7, vol: 0.8 }); k.puff(x - 18, -60, true); k.puff(x + 18, 60, true); k.face(V, AX); k.play(V, 'idle'); yield 0.26;
        k.black(1); sfx('bell', { pitch: 0.5 }); yield 0.14; o.within = null; o.mine = 0; k.black(0); k.dark(0); st.cam.zf = 1.12; E.tween(o, 'mine', 3.1, 0.95, 'lin'); k.go(V, AX + (V.x < AX ? -30 : 30), 0.4, k.eIO); k.burst('ember', x, -108, 8, -PI / 2, 2, 1); yield 0.5; k.face(V, AX); k.play(V, 'bow', 0.4); yield 0.45;
      }
    };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
