// SHOW ME MY RIVAL — how two of the six rooms move: draught and wake (ROOMS.md §5). Not a scene. _trials.js calls these;
// the shared swordplay is R.Stage (_stage7.js). C is what the scene lends: the stage, its kit, both actors, the arena's options.
(function (R) {
  'use strict';

  var M = R.RoomMoves = R.RoomMoves || {}, PI = Math.PI;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function sgn(v) { return v < 0 ? -1 : 1; }
  // Someone is about to stand n behind L: at the edge of the world, L is brought forward first. Returns the place.
  function behind(k, L, d, n) { var x = k.edge(L.x + d * n); if ((x - L.x) * d < n - 2) k.go(L, x - d * n, 0.12, k.eIO); return x; }

  // ==============================================================================================
  // DRAUGHT: nobody here jumps. The wind picks them up, holds them, and puts them down somewhere else.
  // ==============================================================================================
  M.draught = function (C) {
    var st = C.st, k = C.k, P = C.P, V = C.V, o = C.o, want = C.want, E = C.E, sfx = C.sfx, side = 1;
    // The wind blows from whoever holds it at the other. They change sides within a phrase; it turns only between them.
    Object.defineProperty(o, 'side', { get: function () { if (!st.busy) side = V.x < P.x ? -1 : 1; return side; } });
    o.you = P; o.flier = V;

    function gust(d, g, pitch) { o.blow = d; o.gust = Math.max(o.gust, g * 0.6); want.gust = g; sfx('gust', { pitch: pitch || 1, vol: 0.7 }); }
    function lull() { want.gust = 0; E.tween(o, 'blow', 0, 0.5); }
    function colOf(a) { return a === P ? 9 : 18; }
    function streaks(x, d, n, lo, hi, a) { while (n-- > 0) { var y = -rnd(lo, hi), x0 = x + rnd(-30, 30); k.line(x0 - d * 60, y, x0 + d * 60, y - 2, 1, 0.16, colOf(a), a === P ? 28 : 17); } }
    // The blow drags long bars of its colour through the whole sky.
    function rush(d, A, sec) { o.rd = d; o.rc = A === P ? 0 : 1; o.rush = 0.01; E.tween(o, 'rush', 1, sec); }
    // All of the wind that was held, in one blow.
    function storm(A, L, d, pot) {
      var i;
      gust(d, 1, 0.6); o.gust = 1; rush(d, A, 0.55 + pot * 0.05); sfx('door_burst', { pitch: 0.7, vol: 0.7 });
      for (i = 0; i < 3 + pot; i++) { var y = -rnd(2, 104), x = A.x + d * rnd(-80, 50); k.line(x, y, x + d * rnd(90, 190), y - 3, i % 3 ? 1 : 2, rnd(0.16, 0.34), colOf(A), A === P ? 23 : 19); }
      k.ring(L.x, -24, 40 + pot * 8, 1, 0.34, A === P ? 28 : 18, 5); k.burst('ash', L.x, -20, 10 + pot * 2, d > 0 ? 0 : PI, 1, 2.6); k.burst('shard', L.x, -6, pot * 2, d > 0 ? -0.5 : PI + 0.5, 1.2, 1.6);
      k.kick(d * (5 + pot), 0, d * pot * 0.8); k.shake(2 + pot * 0.5); L.trail = 0.6;
    }

    return {
      // It crouches in the window with the sun behind it. The air stands still. It breathes in, and one after the other your candles go out:
      // six breaths. Then it lets go of all of them in one Strike.
      enter: function* () {
        var i, x = P.x;
        o.still = 1; o.out = 0; st.cam.hold = 90; st.cam.zf = 1; V.free = true; V.x = V.px = 101; V.y = -23; V.flip = true; k.play(V, 'kneel', 0.01); V.t = 9999; k.play(P, 'idle'); yield 0.55;
        o.still = 0; want.wind = -1; k.play(V, 'rise', 0.5); k.play(P, 'guard', 0.3, 0, 1); sfx('gust', { pitch: 1.5, vol: 0.4 });
        for (i = 1; i < 7; i++) { o.out = i; want.gust = 0.04 * i; sfx('tick', { pitch: 0.7 + i * 0.12 }); if (i === 3 || i === 5) { sfx('gust', { pitch: 1.4 - i * 0.1, vol: 0.5 }); k.skidBack(P, -1, 5, 0.16); } yield 0.2; }
        k.play(V, 'leap', 0.12); V.trail = 0.9; k.go(V, 104, 0.34, k.eOut); k.lift(V, -66, 0.34); want.gust = 0; yield 0.3; k.play(V, 'air'); o.still = 1; yield 0.24;      // it hangs there, and nothing moves
        o.still = 0; k.cut(V, 'strike', 0.1); k.go(V, P.x + 38, 0.1, k.eIn); k.lift(V, 0, 0.1, k.eIn); yield 0.1;
        k.slash(V.x - 6, -26, 40, PI - 0.2, -1, 10, 1, 1); k.play(P, 'parry', 0.12); k.spark((P.x + V.x) / 2, -28, 14, PI, 3, 220, 28, 9); sfx('clang', { pitch: 0.8 }); o.out = 0; rush(-1, V, 0.7); gust(-1, 1, 0.6); o.gust = 1; k.shake(4); k.kick(-7, 0, -3); k.skidBack(P, -1, Math.max(4, P.x - 44), 0.4); k.puff(V.x, -120, true); yield 0.42;
        V.free = false; want.wind = 0; lull(); k.play(V, 'leap', 0.08); k.hop(V, 128, 10, 0.26); V.land = 'land'; k.go(P, x, 0.4, k.eIO); yield 0.36; delete o.out; st.cam.hold = null; st.cam.zf = 0; k.play(P, 'idle'); yield 0.12;
      },

      phrases: function (add) {
        var S = st.variants.S, G = st.variants.GG;
        G.forEach(function (v) { if (v.id === 'gale') v.acts = ''; });

        // -- Strike
        add('S', 'ride', 'd', 'x', '', 0, 300, function* (c, A, L, d) {          // carried up and back, then all the way in
          k.play(A, 'leap', 0.12); A.trail = 0.8; k.puff(A.x, d * 60, true); k.go(A, A.x - d * 24, 0.2, k.eOut); k.lift(A, -64, 0.2); sfx('whoosh_f', { pitch: 0.7 }); k.play(L, 'dash'); k.go(L, L.x - d * 20, 0.36, k.eIO);
          yield 0.16; k.play(A, 'air'); gust(d, 0.7); streaks(A.x, d, 3, 50, 100, A); yield 0.11;
          k.cut(A, 'slash2', 0.13); k.go(A, L.mx1 - d * (k.HIT + 2), 0.14, k.eIn); k.lift(A, -5, 0.14, k.eIn); streaks(A.x + d * 20, d, 4, 14, 70, A); yield 0.14;
          k.slash(A.x + d * 6, -24, 34, d > 0 ? 0.2 : PI - 0.2, d, 9, 1, 1); k.blow(c, 'launch', 62, 28); lull(); k.play(A, 'land', 0.2); k.lift(A, 0, 0.08, k.eIn); k.go(A, A.x + d * 5, 0.26, k.eOut); A.skid = 0.3; yield* k.settle(c, 0.36);
        });
        add('S', 'release', 'd', 'x', 'h', 0, 300, function* (c, A, L, d) {      // it breathes in. Then it does not
          var i;
          k.play(L, 'feint', 0.3, 0, 4); k.go(L, A.x + d * 62, 0.26, k.eIO); k.play(A, 'tell_S', 0.2, 0, 3); k.go(A, A.x - d * 8, 0.24, k.eOut); gust(-d, 0.5, 0.6);
          for (i = 0; i < 5; i++) { k.line(A.x + d * rnd(70, 120), -10 - i * 18, A.x - d * 8, -44, 1, 0.12, colOf(A), 28); k.spark(A.x - d * 8, -46, 2, -PI / 2, 3, 90, 28, 9); yield 0.05; }
          k.cut(A, 'strike', 0.07); A.trail = 0.16; k.go(A, L.mx1 - d * k.HIT, 0.08, k.eIn); yield 0.08;
          k.slash(A.x + d * 4, -28, 44, d > 0 ? -0.1 : PI + 0.1, d, 12, 1, 1); gust(d, 0.8); rush(d, A, 0.5); k.blow(c, 'launch', 84, 36); lull(); yield* k.settle(c, 0.4);
        });
        add('S', 'plucked', 'd', 'x', '', 0, 200, function* (c, A, L, d) {       // its own lunge is lifted off the floor
          k.play(L, 'thrust', 0.2); k.go(L, A.x + d * 40, 0.16, k.eIn); L.trail = 0.2; k.play(A, 'land', 0.12); k.go(A, A.x - d * 8, 0.14); yield 0.13;
          gust(d, 0.7, 1.2); k.play(L, 'launch', 0.2); k.go(L, A.x + d * 54, 0.26, k.eOut); k.lift(L, -46, 0.22); streaks(L.x, d, 4, 4, 50, A); k.puff(L.x, d * 90, true); yield 0.15;
          k.play(A, 'leap', 0.08); A.trail = 0.3; k.go(A, L.mx1 - d * (k.HIT - 2), 0.13, k.eOut); k.lift(A, -40, 0.13); yield 0.06; k.cut(A, 'spin', 0.08); yield 0.08;
          k.arc(A, 0, 33, 1); k.blow(c, 'launch', 58, 12); lull(); k.play(A, 'fall'); k.hop(A, A.x + d * 4, 6, 0.26); A.land = 'land'; yield* k.settle(c, 0.38);
        });

        // -- Guard
        add('G', 'into', 'd', 'x', 'h', 0, 300, function* (c, A, L, d) {         // its leap stops in the air, and goes home
          k.play(A, 'tell_G', 0.2, 0, 2); k.play(L, 'leap', 0.1); L.trail = 0.3; k.puff(L.x, d * 60, true); k.go(L, A.x + d * 40, 0.22, k.eOut); k.lift(L, -50, 0.22); sfx('whoosh_f', { pitch: 0.8 }); yield 0.13; k.pose(L, 'strike', 1); yield 0.09;
          gust(d, 1, 0.8); rush(d, A, 0.6); k.play(A, 'guard', 0.12, 0, 2); k.go(L, A.x + d * 46, 0.24, k.eLin); k.lift(L, -53, 0.24, k.eLin); k.ring(A.x + d * 14, -34, 26, 1, 0.24, colOf(A), 3);
          streaks(A.x + d * 30, d, 4, 24, 100, A); yield 0.12; streaks(L.x, d, 4, 24, 100, A); L.hurt = 0.1; yield 0.12;
          k.play(L, 'launch', 0.16); k.go(L, A.x + d * 80, 0.18, k.eIn); k.lift(L, -14, 0.18, k.eIn); L.trail = 0.3; k.cut(A, 'slash2', 0.17); A.trail = 0.2; k.go(A, L.mx1 - d * 32, 0.17, k.eIn); yield 0.18;
          k.arc(A, 1, 34, 1); k.blow(c, 'slam', 44); lull(); yield* k.settle(c, 0.38);
        });
        add('G', 'headwind', 'd', 'x', '', 0, 300, function* (c, A, L, d) {      // it runs, and does not arrive
          var i;
          gust(d, 0.8, 1.1); k.play(A, 'guard', 0.2, 0, 1); k.play(L, 'dash'); if (Math.abs(L.x - A.x) < 70) k.go(L, A.x + d * 76, 0.1); yield 0.1;
          for (i = 0; i < 3; i++) { L.trail = 0.14; k.go(L, A.x + d * (70 - i * 5), 0.1, k.eLin); k.puff(L.x - d * 8, d * 160, i === 1); streaks(A.x + d * 50, d, 2, 6, 52, A); sfx('step', { pitch: 1.2 + i * 0.1 }); yield 0.1; }
          want.gust = 0; o.gust = 0.2; k.cut(L, 'strike', 0.1); L.trail = 0.2; k.go(L, A.x + d * k.CLD, 0.1, k.eIn); yield 0.1;      // the wind lets go of it all at once
          k.play(A, 'parry', 0.1); k.tink(c, 12, 1); k.play(L, 'stagger', 0.2, 0, 2); k.go(L, L.x - d * 6, 0.12); k.go(A, A.x - d * 6, 0.1); yield 0.12;
          gust(d, 0.6); k.cut(A, 'thrust', 0.07); k.go(A, L.mx1 - d * 28, 0.07); yield 0.07; k.line(A.x, k.bl(A), L.x + d * 30, k.bl(A) - 1, 3, 0.14); k.blow(c, 'launch', 62, 20); lull(); yield* k.settle(c, 0.34);
        });

        // -- Feint
        add('F', 'banner', 'd', 'x', '', 0, 300, function* (c, A, L, d) {        // a banner goes by, and he with it
          var x = behind(k, L, d, 44);
          k.brace(L); k.play(A, 'tell_F', 0.12, 1, 3); k.go(A, A.x + d * 4, 0.2); gust(d, 0.7); o.sc = A === P ? 0 : 1; o.sd = d; o.sweep = 0.01; E.tween(o, 'sweep', 1, 0.52); sfx('whoosh_f', { pitch: 0.5 }); yield 0.26;
          A.hidden = true; k.halt(A); L.flip = d < 0; k.play(L, 'guard', 0.1, 1, 2); yield 0.1;
          A.x = A.px = x; A.hidden = false; A.flip = d > 0; k.play(A, 'tell_F', 0.1, 2, 3); yield 0.11;
          k.cut(A, 'thrust', 0.07); A.trail = 0.1; k.go(A, L.x + d * 26, 0.07, k.eIn); yield 0.07; k.line(A.x, k.bl(A), L.x - d * 34, k.bl(A) - 1, 3, 0.14); k.blow(c, 'skid', 50, 0, -d); lull(); yield* k.settle(c, 0.32);
        });
        add('F', 'kite', 'd', 'x', '', 0, 200, function* (c, A, L, d) {          // blown off, it seems; and back in under the blade
          k.brace(L, 0.12); k.dashTo(A, L.x - d * 42, 0.13, k.eIn); yield 0.13; gust(-d, 0.8, 1.2); k.play(A, 'launch', 0.16); A.trail = 0.7; k.go(A, L.x - d * 84, 0.24, k.eOut); k.lift(A, -34, 0.22); streaks(A.x, -d, 4, 10, 80, A); k.play(L, 'land', 0.2); yield 0.24;
          gust(d, 0.9, 1.3); k.play(A, 'air', 0.05); yield 0.05; k.cut(A, 'thrust', 0.12); k.go(A, L.x - d * 27, 0.12, k.eIn); k.lift(A, 0, 0.12, k.eIn); streaks(A.x + d * 30, d, 4, 6, 50, A); yield 0.12;
          k.line(A.x - d * 50, -30, L.x + d * 20, -14, 4, 0.16); k.blow(c, 'launch', 56, 22); lull(); yield* k.settle(c, 0.36);
        });

        // -- Clashes
        add('SS', 'thermal', 'd', 'x', 'h', 0, 300, function* (c, A, L, d) {     // the wind comes up through the floor, and will not put them down
          var m = (P.x + V.x) / 2, i, j, s = d;
          k.play(P, 'leap', 0.12); k.play(V, 'leap', 0.12); P.trail = V.trail = 1; k.go(P, m - d * 20, 0.2); k.go(V, m + d * 20, 0.2); k.lift(P, -44, 0.2); k.lift(V, -44, 0.2); sfx('gust', { pitch: 1.4 }); yield 0.12; k.cut(P, 'strike', 0.08); k.cut(V, 'strike', 0.08); yield 0.08;
          k.tink(c, 14, 1.1); k.fire(c); st.cam.zf = 1.1;
          for (i = 0; i < 3; i++) {
            s = -s; for (j = 0; j < 4; j++) k.line(m + rnd(-60, 60), -2 - rnd(0, 20), m + rnd(-60, 60), -120, 1, 0.16, 28, 8); k.burst('ash', m, -4, 5, -PI / 2, 1, 2.4);
            k.cut(P, i & 1 ? 'spin' : 'slash2', 0.12); k.cut(V, i & 1 ? 'slash2' : 'spin', 0.12); k.go(P, m - s * 20, 0.14, k.eIO); k.go(V, m + s * 20, 0.14, k.eIO); k.lift(P, -50 - i * 5 - s * 7, 0.14, k.eIO); k.lift(V, -50 - i * 5 + s * 7, 0.14, k.eIO); yield 0.07; k.face(P, m); k.face(V, m); P.flip = s < 0; V.flip = s > 0; yield 0.07;
            k.tink(c, 5 + i * 2, i === 2 ? 1.2 : 0);
          }
          st.cam.zf = 0; c.d = s; k.play(P, 'fall'); k.play(V, 'fall'); k.hop(P, P.x - s * 28, 5, 0.24); k.hop(V, V.x + s * 28, 5, 0.24); P.land = V.land = 'land'; yield 0.26; if (c.rup) k.apart(c, 14, 0.2); yield 0.12;
        });
        add('GG', 'vane', 'd', 'x', '', 0, 300, function* (c, A, L, d) {         // blades hooked, and the gust turns them like a weathervane
          var m = (P.x + V.x) / 2, w = o.wind ? sgn(o.wind) * d : d, i, s = d, up, lo;
          k.play(P, 'guard', 0.16, 0, 2); k.play(V, 'guard', 0.16, 0, 2); k.go(P, m - d * 19, 0.18, k.eIn); k.go(V, m + d * 19, 0.18, k.eIn); yield 0.18; k.tink(c, 8, 0.7, -32); k.fire(c); k.play(P, 'lock'); k.play(V, 'lock'); gust(w, 1, 0.9);
          for (i = 0; i < 2; i++) {
            up = s * w > 0 ? P : V; lo = up === P ? V : P; s = -s; m += w * 13; up.trail = 0.3; k.play(up, 'launch', 0.2); k.hop(up, m - (up === P ? s : -s) * 19, 30 + i * 8, 0.22); k.go(lo, m - (lo === P ? s : -s) * 19, 0.22, k.eIO); lo.skid = 0.3; streaks(m, w, 4, 6, 90, w * d > 0 ? P : V); yield 0.11;
            k.spark(m, -30, 6, -PI / 2, 3, 200); k.face(lo, up.mx1); yield 0.11; k.face(up, lo.x); k.play(up, 'lock'); k.play(lo, 'lock'); k.tink(c, 7, i ? 1 : 0.4, -30); yield 0.03;
          }
          c.d = s; lull(); k.apart(c, 32, 0.34); yield 0.28;
        });

        // Any Strike lets go of the wind that is held. From three breaths on it is a storm.
        S.forEach(function (v) {
          var fn = v.fn;
          v.fn = function* (c, A, L, d) {
            var pot = c.o.pot || 0, hit = c.o.hit;
            if (pot >= 3) { c.pow = Math.min(1.7, c.pow + pot * 0.08); c.o.hit = function () { if (hit) hit(); storm(A, L, c.d || d, pot); }; }
            yield* fn(c, A, L, d);
            if (pot >= 3) lull();
          };
        });
      },

      // The turning point: you throw it against the top of the arch. The wall cracks, everything hangs still, and then the wall is gone:
      // the sun it held back fills the sky.
      turning: function* () {
        var d = V.x < P.x ? -1 : 1;
        E.flash(23, 0);                         // no wash of colour over the whole screen: the wall itself is the event
        E.tween(o, 'gust', 0, 0.01); st.cam.hold = 90; st.cam.zf = 1; st.cam.fast = 9; k.play(P, 'tell_S', 0.12, 1, 3); k.go(P, V.x - d * k.HIT, 0.14, k.eIO); yield 0.14; k.cut(P, 'slash2', 0.09); yield 0.08;
        k.arc(P, 1, 36, 1); gust(d, 1, 0.8); sfx('hit', { pitch: 0.7 }); V.free = true; k.play(V, 'launch', 0.3); V.trail = 0.7; k.go(V, 88, 0.3, k.eOut); k.lift(V, -112, 0.3, k.eOut); yield 0.29;
        k.halt(V); o.crack = 0.2; E.tween(o, 'crack', 1, 0.14); sfx('door_burst', { pitch: 0.8 }); sfx('crack', { pitch: 0.6 }); k.shake(5); k.burst('shard', 88, -128, 14, PI / 2, 2.4, 1.4); yield 0.1;
        want.gust = 0; o.gust = 0; o.still = 1; k.play(P, 'guard', 0.2, 0, 1); yield 0.62;                       // not a breath
        o.still = 0; sfx('door_burst', { pitch: 0.45 }); gust(d, 1, 0.6); E.tween(o, 'turn', 1, 0.95); k.shake(5); k.play(P, 'kneel', 0.16); k.burst('shard', 90, -100, 18, 0, 3, 1.6); yield 0.5;      // the wall falls first. For half a second it hangs on nothing
        k.play(V, 'fall'); k.go(V, k.edge(P.x + d * 72), 0.5, k.eLin); k.lift(V, -76, 0.2, k.eIn); yield 0.2; k.lift(V, -38, 0.15, k.eLin); yield 0.15; V.land = 'land'; k.lift(V, 0, 0.13, k.eLin); yield 0.14;
        V.free = false; k.shake(3); k.ring(V.x, 0, 60, 0.22, 0.4, 28, 4); yield 0.36; lull(); o.crack = 0; k.play(P, 'rise', 0.24); yield 0.4; st.cam.hold = null; st.cam.zf = 0; st.cam.fast = 6;
      },

      // Killed the room's own way. d: the side the Rival stands on. The wind has it, and we go along to see.
      sig: function* (d) {
        k.cut(P, 'strike', 0.1); k.go(P, V.x - d * k.HIT, 0.1, k.eIn); yield 0.1; k.arc(P, 0, 40, 1); sfx('final_blow'); storm(P, V, d, 6); V.white = 30; E.hitStop(0.2); k.impact(1, 1, 10, 19); o.torn = 0.01; E.tween(o, 'torn', 1, 0.8, 'out');
        V.free = true; k.play(V, 'launch', 0.4); V.trail = 0.5; k.go(V, V.x + d * 34, 0.3, k.eOut); k.lift(V, -58, 0.3); yield 0.24; k.play(V, 'air'); yield* k.slowmo(0.2, 0.4);
        o.sx = V.x; V.hidden = true; P.hidden = true; P.free = true; st.cam.zf = 1; st.cam.hold = 90; st.cam.fast = 8; k.go(V, 90 + d * 14, 0.8, k.eIO); k.lift(V, -78, 0.8, k.eIO); E.tween(o, 'fly', 1, 0.75, 'in'); yield 0.42; k.play(V, 'tumble', 0.5); sfx('gust', { pitch: 0.6 }); yield 0.42;
        o.sc = 1; o.sx = V.x; o.sy = V.y - 22; o.tx = 90 + d * 36; o.scrap = 0.01; E.tween(o, 'scrap', 1, 0.7, 'out'); yield 0.66;
        o.fly = 0; o.scrap = 0; V.y = 0; k.halt(V); P.hidden = false; P.free = false; k.play(P, 'land', 0.2); st.cam.hold = P.x; st.cam.foc = P.x; o.out = 0; want.wind = 0; lull(); yield 0.3;
      },

      // Killed in the calm: the wind drops dead, and the candles come back one at a time.
      plain: function* () {
        var i;
        want.wind = 0; o.wind = 0; lull(); E.tween(o, 'out', 0, 0.01); sfx('gust', { pitch: 1.6, vol: 0.3 });
        for (i = 0; i < 5; i++) { o.out = 5 - i; k.burst('ash', V.x + rnd(-40, 40), -70, 2, PI / 2, 1, 0.3); sfx('tick', { pitch: 1 + i * 0.1 }); yield 0.1; } o.out = 0; yield 0.14;
      },

      // Lost: it puts out what light is left, and takes your colours off the wall.
      defeat: function* () {
        var d = V.x < P.x ? 1 : -1;
        k.reset(); st.top = 'r'; st.cam.fast = 4; st.cam.zf = 1; want.wind = -1; o.blow = 1; o.out = 5; k.play(P, 'stagger'); k.play(V, 'tell_S', 0.5, 0, 3); yield* k.slowmo(0.4, 0.5); k.play(P, 'kneel', 0.2); k.puff(P.x, 0, true); yield 0.34;
        k.cut(V, 'slash2', 0.08); yield 0.08; k.arc(V, 0, 34, 1); gust(1, 1, 0.6); o.gust = 1; o.out = 6; sfx('door_burst', { pitch: 0.6 }); k.kick(d * 8, 0, d * 3); k.shake(3); streaks(90, 1, 8, 4, 110, V);
        o.torn = -0.01; E.tween(o, 'torn', -1, 1.1); o.sc = 0; o.sx = P.x; o.sy = -34; o.tx = 170; o.scrap = 0.01; E.tween(o, 'scrap', 1, 1.6); k.play(P, 'death'); k.go(P, P.x + d * 12, 0.5, k.eOut); yield 0.7;
        want.gust = 0.25; k.play(V, 'idle'); V.flip = !V.flip; yield 0.3; k.go(V, V.x - d * 14, 0.8, k.eIO); yield 0.5;
      }
    };
  };

  // ==============================================================================================
  // THE WAKE: the dead do what you did. Slow, close, in step; and the others in the room take part.
  // ==============================================================================================
  M.wake = function (C) {
    var st = C.st, k = C.k, P = C.P, V = C.V, o = C.o, want = C.want, S = C.S, E = C.E, sfx = C.sfx;
    var WHO = R.Rig7 && R.Rig7.BODY.w_ash ? ['w_ash', 'w_drowned', 'w_mirror'] : ['ash', 'drowned', 'mirror'], COL = [6, 27, 16];
    o.you = P; o.who = V;

    function dress(n) { if (n === undefined) n = C.view().ghost || 0; V.who = WHO[n] || WHO[2]; V.tcol = COL[n] || 16; V.mask = null; V.alpha = 1; k.play(V, 'idle'); }
    function drip(x, big) { k.ring(x, 1, big ? 40 : 20, 0.2, 0.5, 28, 2); k.spark(x, -2, big ? 14 : 5, -PI / 2, 1.6, big ? 210 : 120, 28, 27); }
    function mourner(x, f, n) { o.mx = x; o.mf = f; o.mk = n; }
    // off the bier, in two short falls: a single long one would make the whole room run past, and the room is what one should see
    function* down(x) { k.go(V, x, 0.42, k.eLin); k.lift(V, -20, 0.22, k.eIn); yield 0.22; V.land = 'land'; k.lift(V, 0, 0.18, k.eLin); yield 0.2; }
    function snuff(on) { o.snuff = on ? 1 : 0; k.dark(on ? 0.75 : 0); }

    return {
      dress: dress,

      // Dark. Three tapers are lit, and the one under the shroud has a shadow, and the shadow stands up. It does its habit. You do the same,
      // and its flame stops moving: it trusts you. Then it comes down off the wall.
      enter: function* () {
        var i, H = ['F', 'S', 'G'], h = H[Math.floor(Math.random() * 3)];
        dress(C.view().ghost || 0); V.hidden = true; st.cam.hold = 90; st.cam.zf = 1; k.dark(0); o.snuff = 1; o.lit = 0; o.shade = 0; k.play(P, 'idle'); yield 0.45; o.snuff = 0;
        for (i = 1; i < 4; i++) { o.lit = i; sfx('tick', { pitch: 0.6 + i * 0.12 }); yield i < 3 ? 0.24 : 0.4; }
        o.pose = 'idle'; E.tween(o, 'shade', 1, 0.55, 'out'); sfx('ghost_rest', { pitch: 0.6 }); yield 0.7;
        o.pose = h; sfx('guard_up', { pitch: 0.6 }); k.shake(1.5); yield 0.5; k.play(P, 'tell_' + h, 0.14, 0, 3); sfx('step', { pitch: 0.8 }); yield 0.2; want.trust = 1; o.trust = 1; sfx('bell', { pitch: 0.5 }); yield 0.55;
        want.trust = 0; o.trust = 0; o.pose = 'idle'; E.tween(o, 'shade', 0, 0.2); V.free = true; V.x = V.px = 104; V.y = -57; V.flip = true; V.hidden = false; V.trail = 0.6; k.play(V, 'leap', 0.12); yield* down(128);
        V.free = false; k.burst('ash', V.x, -10, 14, -PI / 2, 2); k.shake(2.5); sfx('step', { pitch: 0.5 }); k.ring(V.x, 0, 40, 0.22, 0.3, 28, 3); yield 0.2; k.play(P, 'idle'); k.play(V, 'idle'); E.tween(o, 'shade', 1, 0.4, 'out'); delete o.lit; o.pose = ''; st.cam.hold = null; st.cam.zf = 0; yield 0.3;
      },

      // Ghost n (1 or 2) takes the place of the one before it.
      handover: function* (n) {
        var i, d, x;
        sfx('ghost_rest'); if (n === 1) { k.play(V, 'bow', 0.3); yield 0.22; }
        for (i = 0; i < 4 && n === 1; i++) { V.alpha = 1 - (i + 1) * 0.25; k.burst('ash', V.x, -20, 5, -PI / 2, 2); yield 0.06; }
        V.free = true; d = P.x > 90 ? -1 : 1; x = P.x + d * 74; if (n === 1) { V.hidden = true; o.laid = n; }
        if (n === 1) {                       // out of the rafters, still wet
          k.dark(0.4); st.cam.hold = P.x + d * 40; st.cam.zf = 1; drip(x, false); sfx('plash', { pitch: 1.4 }); yield 0.16; drip(x, false); yield 0.12;
          dress(1); V.x = V.px = x; V.y = -170; V.hidden = false; V.flip = d > 0; k.play(V, 'fall'); V.trail = 0.4; V.land = 'land'; k.lift(V, 0, 0.24, k.eIn); yield 0.25;
          drip(x, true); k.shake(3); k.kick(0, 6); sfx('plash', { pitch: 0.7 }); k.skidBack(P, -d, 6, 0.2); k.dark(0); yield 0.2; k.play(V, 'rise', 0.24); yield 0.24;
        } else {                             // the one on the bier sits up, and everybody stands
          // its last act: it goes to the bier and takes the light. In the dark nobody breathes; then the shroud is empty, everybody stands, and it is the moon that shines
          V.flip = V.x > 90; k.play(V, 'leap', 0.1); V.trail = 0.8; st.cam.hold = 90; st.cam.zf = 1; st.cam.fast = 9; k.go(V, 90, 0.26, k.eIO); k.lift(V, -58, 0.26); yield 0.27; k.cut(V, 'slash2', 0.09); yield 0.08; k.arc(V, 1, 40, 1); sfx('lamp_off'); k.kick(d * 4, 0); o.laid = n; yield 0.05;
          snuff(1); k.dark(0); V.hidden = true; if (k.hit && k.hit.hush) k.hit.hush(0.1, 1); yield 0.66;
          if (R.Audio) R.Audio.sfx('big_bell', { pitch: 0.7, vol: 0.6 }); dress(2); V.x = V.px = d > 0 ? 82 : 98; V.y = -57; V.flip = d > 0; k.play(V, 'kneel', 0.01); V.hidden = false; o.pose = 'idle'; o.shade = 0; o.turn = 1; o.snuff = 0; k.shake(3); sfx('ghost_rest', { pitch: 0.6 }); yield 0.34; E.tween(o, 'shade', 1, 0.3, 'out'); k.play(V, 'rise', 0.22); yield 0.34; o.pose = '';
          k.play(V, 'leap', 0.08); V.trail = 0.5; yield* down(x); k.shake(2.5); k.ring(V.x, 0, 46, 0.22, 0.3, 19, 4); yield 0.12;
        }
        V.free = false; st.cam.hold = null; st.cam.zf = 0; st.cam.fast = 6; k.face(V); k.face(P);
      },

      phrases: function (add) {
        // -- Strike
        add('S', 'bearers', 'w', 'x', 'h', 0, 300, function* (c, A, L, d) {      // two of the dead take its arms. There is no hurry
          k.play(L, 'feint', 0.2, 0, 3); k.go(L, A.x + d * 56, 0.2, k.eIO); yield 0.14; o.hw = L.who === WHO[0] || A.who === WHO[0] ? WHO[1] : WHO[0]; o.hx = k.edge(A.x + d * 56); o.hold = 0.01; E.tween(o, 'hold', 1, 0.16, 'out'); sfx('ghost_rest', { pitch: 1.3 }); k.play(A, 'tell_S', 0.34, 0, 3); k.go(A, o.hx - d * 38, 0.3, k.eIO); yield 0.16;
          L.x = L.px = o.hx; k.halt(L); k.play(L, 'kneel', 0.2); k.puff(L.x, 0, true); st.cam.zf = 1.36; k.dark(0.25); yield 0.3;
          k.cut(A, 'strike', 0.16); k.go(A, o.hx - d * k.HIT, 0.16, k.eIn); yield 0.16; k.dark(0); st.cam.zf = 0; k.slash(A.x + d * 5, -26, 38, d > 0 ? 0.2 : PI - 0.2, d, 10, 1, 1); E.tween(o, 'hold', 0, 0.14); k.blow(c, 'skid', 40); yield* k.settle(c, 0.34);
        });
        add('S', 'outofstep', 'w', 'x', '', 0, 300, function* (c, A, L, d) {     // the same step, the same step, and then not
          var i, s = 1;
          for (i = 0; i < 2; i++) { k.play(A, 'feint', 0.16, 0, 3); k.play(L, 'feint', 0.16, 0, 3); k.go(A, A.x + d * s * 12, 0.13, k.eOut); k.go(L, L.x + d * s * 12, 0.13, k.eOut); sfx('step', { pitch: 1 + i * 0.1 }); k.puff(A.x, 0); k.puff(L.x, 0); s = -s; yield 0.15; }
          k.play(L, 'feint', 0.2, 1, 5); k.go(L, L.x - d * 14, 0.14); A.trail = 0.2; k.cut(A, 'slash2', 0.1); k.go(A, L.mx1 - d * k.HIT, 0.1, k.eIn); yield 0.1; k.arc(A, 1, 33, 1); k.blow(c, 'launch', 48, 26); yield* k.settle(c, 0.34);
        });

        // -- Guard
        add('G', 'kneel', 'w', 'x', '', 0, 220, function* (c, A, L, d) {         // the blade is pressed down until the knee is
          yield* k.rush(c, A, L, d, 0.18); k.play(A, 'parry', 0.1); k.tink(c, 10, 0.9); k.play(L, 'lock'); k.play(A, 'lock'); yield 0.08; st.cam.zf = 1.36;
          k.go(A, L.x - d * 32, 0.2, k.eIO); k.play(L, 'kneel', 0.16); k.spark((A.x + L.x) / 2, -26, 5, PI / 2, 1, 150); k.puff(L.x, 0, true); sfx('step', { pitch: 0.6 }); yield 0.2;
          st.cam.zf = 0; k.play(A, 'tell_S', 0.12, 1, 3); yield 0.13; k.cut(A, 'strike', 0.08); yield 0.08; k.arc(A, 0, 32, 1); k.blow(c, 'slam', 36); yield* k.settle(c, 0.34);
        });
        add('G', 'candleout', 'w', 'x', 'h', 0, 300, function* (c, A, L, d) {    // the lights go. Steel, steel; and they come back on the answer
          yield* k.rush(c, A, L, d, 0.18); k.play(A, 'parry', 0.1); k.tink(c, 12, 1); snuff(1); st.cam.hold = (A.x + L.x) / 2; A.hidden = L.hidden = true; yield 0.1;
          var i, x = st.cam.hold; for (i = 0; i < 2; i++) { k.spark(x + rnd(-14, 14), -24 - i * 14, 14, -PI / 2, 5, 230); k.line(x - 20, -34 + i * 16, x + 20, -20 - i * 14, 3, 0.1); sfx('clang', { pitch: 1 + i * 0.2, vol: 0.6 }); E.hitStop(0.02); yield 0.11; }
          A.hidden = L.hidden = false; k.halt(A); k.halt(L); A.x = A.px = k.edge(L.x + d * 36); L.x = L.px = A.x - d * 36; A.flip = d > 0; k.play(L, 'stagger', 0.2, 0, 1); k.play(A, 'tell_S', 0.08, 2, 3); st.cam.hold = null; snuff(0); yield 0.12;
          k.cut(A, 'slash2', 0.07); k.go(A, L.x + d * k.HIT, 0.07); yield 0.07; k.arc(A, 0, 33, 1); k.blow(c, 'launch', 50, 18, -d); yield* k.settle(c, 0.34);
        });

        // -- Feint
        add('F', 'mourner', 'w', 'x', '', 0, 300, function* (c, A, L, d) {       // one of the mourners stands up. It is not a mourner
          var x = behind(k, L, d, 47);
          k.brace(L); k.play(A, 'tell_F', 0.1, 1, 3); mourner(x, -d, 1); k.burst('ash', x, -10, 4, -PI / 2, 2); yield 0.1; k.vanish(A); yield 0.1; mourner(x, -d, 4); yield 0.1;
          mourner(x, -d, 2); sfx('step', { pitch: 0.8 }); yield 0.07; o.mk = 3; yield 0.08; o.mk = 0; A.hidden = false; A.x = A.px = x; A.flip = d > 0; k.burst('ash', x, -26, 10, -PI / 2, 4, 1.4); k.cut(A, 'thrust', 0.07); k.go(A, L.x + d * 26, 0.07); yield 0.07;
          k.line(A.x, k.bl(A), L.x - d * 30, k.bl(A) - 1, 3, 0.14); k.blow(c, 'skid', 50, 0, -d); yield* k.settle(c, 0.34);
        });

        // -- Clashes
        add('SS', 'samestep', 'w', 'x', 'h', 0, 300, function* (c, A, L, d) {    // move for move for move
          var m = (P.x + V.x) / 2, K = ['tell_S', 'spin', 'slash2'], D = [38, 48, 30], i;
          for (i = 0; i < 3; i++) { if (i) { k.cut(P, K[i], 0.09); k.cut(V, K[i], 0.09); } else { k.play(P, K[0], 0.12, 1, 3); k.play(V, K[0], 0.12, 1, 3); } P.trail = V.trail = 0.12; k.go(P, m - d * D[i], 0.12, k.eIO); k.go(V, m + d * D[i], 0.12, k.eIO); if (i === 1) { k.lift(P, -14, 0.07); k.lift(V, -14, 0.07); } else if (i) { k.lift(P, 0, 0.07, k.eIn); k.lift(V, 0, 0.07, k.eIn); } sfx('step', { pitch: 0.9 + i * 0.15 }); yield 0.09; if (i) { k.arc(P, i & 1, 25, 0); k.arc(V, i & 1, 25, 0); } o.pose = ['S', 'F', 'G'][i]; yield 0.05; }
          k.cut(P, 'strike', 0.08); k.cut(V, 'strike', 0.08); k.go(P, m - d * k.CLD / 2, 0.08, k.eIn); k.go(V, m + d * k.CLD / 2, 0.08, k.eIn); yield 0.08;
          k.tink(c, 20, 1.4); k.silhouette(5); k.fire(c); snuff(1); yield 0.1; snuff(0); o.pose = ''; k.apart(c, 38, 0.38); yield 0.32;
        });
        add('GG', 'bothbow', 'w', 'x', '', 0, 300, function* (c, A, L, d) {      // one bow, two liars
          var m = (P.x + V.x) / 2;
          k.go(P, m - d * 30, 0.2, k.eIO); k.go(V, m + d * 30, 0.2, k.eIO); k.play(P, 'bow', 0.3, 0, 2); k.play(V, 'bow', 0.3, 0, 2); sfx('bow'); want.habit = 1; o.pose = 'bow'; yield 0.36;
          k.cut(P, 'slash2', 0.07); k.cut(V, 'slash2', 0.07); k.go(P, m - d * 20, 0.07, k.eIn); k.go(V, m + d * 20, 0.07, k.eIn); yield 0.07; k.arc(P, 1, 26, 0); k.arc(V, 1, 26, 0); k.tink(c, 16, 1.1, -34); k.fire(c); k.play(P, 'lock'); k.play(V, 'lock'); yield 0.1;
          want.habit = 0; o.pose = ''; k.play(P, 'parry', 0.1); k.play(V, 'parry', 0.1); k.tink(c, 8, 0.4, -20); k.apart(c, 32, 0.34); yield 0.28;
        });
        add('FF', 'bodies', 'w', 'x', '', 0, 300, function* (c, A, L, d) {       // each runs the other through. Neither was in there
          var a = P.x, b = V.x, m = (a + b) / 2;
          k.play(P, 'dash'); k.play(V, 'dash'); k.go(P, m - d * 17, 0.12, k.eIn); k.go(V, m + d * 17, 0.12, k.eIn); k.cut(P, 'thrust', 0.12); k.cut(V, 'thrust', 0.12); yield 0.13; k.line(m - d * 40, -14, m + d * 40, -14, 2, 0.16); E.hitStop(0.08); sfx('hit', { pitch: 1.3 }); k.punch(0.12); k.fire(c);
          st.cam.hold = m; k.ghost(P, 8, 0.4, 0); k.ghost(V, V.tcol, 0.4, 0); P.hidden = V.hidden = true; k.burst('ash', P.x, -22, 10, -PI / 2, 5); k.burst('ash', V.x, -22, 10, -PI / 2, 5); yield 0.22;
          st.cam.hold = null; k.blink(P, m + d * 38); k.blink(V, m - d * 38); c.d = -d; P.flip = d < 0; V.flip = d > 0; k.play(P, 'rise', 0.16); k.play(V, 'rise', 0.16); yield 0.18; k.face(P); k.face(V); if (c.rup) k.apart(c, 14, 0.2); yield 0.16;
        });

        // Each of the three has its own weight: ash falls off the oldest, the drowned one leaves water, the last leaves itself behind.
        ['S', 'G', 'F'].forEach(function (cell) {
          st.variants[cell].forEach(function (v) {
            var fn = v.fn;
            v.fn = function* (c, A, L, d) {
              var hit = c.o.hit; o.pose = A === V ? cell : 'idle';      // what it does, its shadow does; when it is struck, the shadow lowers its arms
              if (V.who === WHO[0]) k.burst('ash', V.x, -24, 7, -PI / 2, 3, 0.8); else if (V.who === WHO[1]) drip(V.x, false); else if (A === V) V.trail = 0.9;
              c.o.hit = function () { if (hit) hit(); if (V.who === WHO[1]) drip(L.x, true); else if (V.who === WHO[0]) k.burst('ash', V.x, -24, 14, (L === V ? c.d : -c.d) > 0 ? 0 : PI, 1.6, 1.6); };
              yield* fn(c, A, L, d);
              o.mk = 0; o.hold = 0; o.pose = '';
            };
          });
        });
      },

      // Killed the room's own way. It does its habit one last time, slowly, and you let it.
      sig: function* (d) {
        var m = S.shownR || 'S', i; k.go(P, V.x - d * 46, 0.2); k.dark(0.6); k.play(V, 'tell_' + m, 0.5); yield 0.5; k.play(P, 'bow', 0.5); sfx('ghost_rest'); yield 0.45; k.play(V, 'bow', 0.4); yield 0.35; k.play(V, 'kneel', 0.3); o.laid = 3; E.tween(o, 'end', 1, 0.6);
        for (i = 0; i < 5; i++) { V.alpha = 1 - (i + 1) * 0.2; k.burst('ash', V.x, -18, 5, -PI / 2, 1.6); yield 0.09; } V.hidden = true; k.dark(0); yield 0.3;
      },

      // Killed by force: the crows go up, and every face in the room turns to you.
      plain: function* () {
        o.flash = 1; want.habit = 1; o.habit = 0.6; sfx('big_bell', { pitch: 0.6, vol: 0.5 }); k.shake(1.5); yield 0.12; snuff(1); yield 0.14; snuff(0); o.flash = 0; yield 0.4; want.habit = 0;
      },

      // Lost: the bier is not empty any more, and the row of mourners has one more.
      defeat: function* () {
        var d = P.x < V.x ? -1 : 1, i, x;
        k.reset(); st.top = 'r'; st.cam.fast = 4; st.cam.zf = 1; want.habit = 0; k.play(P, 'stagger'); yield* k.slowmo(0.4, 0.5); k.play(P, 'kneel', 0.24); k.puff(P.x, 0, true); yield 0.3; k.play(V, 'bow', 0.5); sfx('ghost_rest'); yield 0.3;
        x = P.x; k.play(P, 'death'); for (i = 0; i < 3; i++) { k.burst('ash', P.x, -14, 7, -PI / 2, 2); yield 0.12; }
        o.snuff = 1; k.black(1); st.cam.hold = st.cam.foc = 90; st.cam.zf = 1.2; sfx('big_bell', { pitch: 0.5, vol: 0.7 }); P.hidden = true; k.vanish(V); yield 0.3;
        o.laid = 0; o.grave = 1; V.hidden = false; V.x = V.px = 90 - d * 34; k.play(V, 'kneel', 0.01); V.t = 9999; V.flip = d < 0; mourner(90 + d * 26, d > 0 ? -1 : 1, 1); o.snuff = 0; k.black(0); k.dark(0.3); yield 0.45; o.mk = 4; k.dark(0); yield 0.35;
      }
    };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
