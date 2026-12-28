// SHOW ME MY RIVAL - what the words on the last buttons say, done (R.RoomEnds, KARMA.md "The choice"): three acts for each of the nine rooms of fights 1 to 6.
// _karma_ways.js decides HOW you do it, by the endings before this one; these are WHAT you do. A kill and a lie begin in that manner and end here, with the Rival
// dead or gone. A mercy begins here and goes on in that manner: it leaves the Rival on its knees, or ready to go back to them.
// C: what the scene lends to a room's own moves (_trials.js), and M: those moves. d: the side the Rival is on. S and G find it on its knees, F on its feet.
(function (R) {
  'use strict';
  var PI = Math.PI, C, k, P, V, o, want, E, cam, d, st;

  function s(n, p, v) { C.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); }
  function near(n, t) { k.go(P, V.x - d * n, t || 0.2, k.eIO); k.face(P, V.x); }
  function look(z, x) { cam.hold = x === undefined ? (P.x + V.x) / 2 : x; cam.zf = z; }
  function place(m, a, b, t) { k.go(P, m - d * a, t, k.eIO); k.go(V, m + d * b, t, k.eIO); k.face(P, V.x + d * 99); k.face(V, P.x - d * 99); }
  function* walk(n, dx, a, b) { for (var i = 0; i < n; i++) { if (a) k.go(a, a.x + dx, 0.24, k.eIO); if (b) k.go(b, b.x + dx, 0.24, k.eIO); s('step', 0.7 + (i & 1) * 0.08, 0.6); yield 0.27; } }
  // The blow that ends it. low: it is on its knees already.
  function* hit(clip, col, low) {
    k.cut(P, clip, 0.05); yield 0.05; k.impact(1, 1, col === 30 ? 30 : 10, col === 30 ? 1 : 19); V.white = 30; V.hurt = 0.2; k.hold(0.24); k.line(V.x - d * 26, -26, V.x + d * 40, -22, 3, 0.4, 23, col); s('hit', 0.5); s('final_blow', 0.75, 0.8); k.shake(4); k.blood(V.x, -22, 9, d > 0 ? 0 : PI);
    if (!low) k.pose(V, 'hit', 1); yield 0.5; k.go(P, P.x - d * 8, 0.2); k.play(V, 'death', 0.8, low ? 2 : 1); yield 0.75;
  }
  function gone() { V.hidden = true; k.halt(V); V.y = 0; V.free = false; }

  var ENDS = {
    nave: {
      S: function* (M) { yield* M.sig(d); },
      // The day outside has it by the cloak. You get there first, and the doors shut behind you both.
      G: function* () {
        var i, D = C.DOOR;
        P.free = V.free = true; look(1.1, D - 62); cam.fast = 8; E.tween(o, 'doors', 1, 0.2); E.tween(o, 'turn', 1, 0.2); s('door_burst', 0.8); s('gust', 0.8); k.play(V, 'stagger', 0.4, 0, 4); k.go(V, D - 16, 0.6, k.eIn); V.skid = 0.6; yield 0.3;
        k.play(P, 'dash'); P.trail = 0.4; k.go(P, D - 34, 0.42, k.eIn); yield 0.44; k.face(P, D); k.play(P, 'guard', 0.1, 0, 2); k.play(V, 'kneel', 0.12); k.shake(2); s('hit', 1.2, 0.5); yield 0.4;
        for (i = 0; i < 3; i++) { k.go(P, P.x - 20, 0.26, k.eIO); k.go(V, V.x - 20, 0.26, k.eIO); k.puff(V.x, 40, true); s('step', 0.55); yield 0.34; }
        shut(); yield 0.3; s('shove', 0.5); s('big_bell', 0.6, 0.7); k.shake(5); yield 0.5; k.play(P, 'idle'); P.free = V.free = false;
      },
      // Hand in hand down the nave. It is the last step that you do not take.
      F: function* () {
        var D = C.DOOR;
        k.black(1); yield 0.12; d = 1; P.free = V.free = true; k.halt(P); k.halt(V); P.x = P.px = D - 104; V.x = V.px = D - 88; P.flip = V.flip = false; k.play(P, 'idle'); k.play(V, 'idle'); look(1.3, D - 60); cam.foc = D - 60; E.tween(o, 'doors', 1, 1.6); E.tween(o, 'turn', 1, 1.2); k.black(0); s('bell', 1.2, 0.5);
        yield* walk(4, 17, P, V); V.flip = true; k.play(V, 'bow', 0.4, 0, 2); s('bow'); yield 0.75;
        k.dark(0.5); k.cut(P, 'thrust', 0.05); yield 0.05; k.impact(1, 1, 30, 1); k.hold(0.24); s('shove', 0.7); s('hit', 0.5); k.play(V, 'launch', 0.4); V.trail = 0.6; k.go(V, D + 80, 0.6, k.eOut); k.lift(V, -16, 0.4); yield 0.5; gone(); k.dark(0); shut(); yield 0.3; s('door_burst', 0.5); s('big_bell', 0.5); k.shake(6); k.play(P, 'idle'); yield 0.6; P.free = false;
      }
    },
    vespers: {
      // One cut, through the rope. The bell has been waiting for it for years.
      S: function* () {
        var B = 90, x = B - d * 52;
        cam.fast = 8; look(1, B); k.go(V, B, 0.3, k.eIO); k.play(V, 'kneel', 0.2); k.go(P, x - d * 16, 0.4, k.eIO); yield 0.45; k.face(P, x); k.play(P, 'tell_S', 0.3, 0, 3); yield 0.45; k.cut(P, 'slash2', 0.05); yield 0.05; k.arc(P, 1, 32, 1); k.line(x, -70, x, -4, 2, 0.2, 21); s('string', 0.5); s('cut_big', 1); o.hush = true; yield 0.5;
        s('tick_low', 0.6); k.face(V, P.x); yield 0.3; E.tween(o, 'drop', 62, 0.2, 'in'); s('whoosh_s', 0.5); yield 0.2;
        gone(); s('big_bell', 0.4); s('final_blow', 0.6); s('door_burst', 0.6, 0.7); k.hold(0.22); k.shake(8); k.kick(0, 12); k.ring(B, 0, 120, 0.22, 0.6, 21, 6); k.puff(B - 30, -90, true); k.puff(B + 30, 90, true); k.burst('dust', B, -2, 16, -PI / 2, 3, 2); yield 1; k.play(P, 'sheathe', 0.5); yield 0.7;
      },
      // It tolls for it. You go up and hold the bronze until it is quiet.
      G: function* () {
        var B = 90, i;
        cam.fast = 8; look(1, B); k.go(V, B + d * 14, 0.3, k.eIO); k.go(P, B - d * 34, 0.3); o.hush = false; o.ring = 1;
        for (i = 0; i < 2; i++) { s('big_bell', 1 - i * 0.1); k.shake(3); k.ring(B, -62, 110, 0.8, 0.5, 22, 4); k.play(V, 'stagger', 0.2, 0, 2); yield 0.4; k.play(V, 'kneel', 0.1); yield 0.1; }
        k.play(P, 'leap', 0.14); k.go(P, B - d * 27, 0.2); k.lift(P, -66, 0.2); yield 0.2; k.pose(P, 'guard', 2); o.ring = 0; o.hush = true; s('clang', 0.4, 0.5); k.shake(2); k.dark(0.4); yield 1; k.lift(P, 0, 0.2, k.eIn); P.land = 'land'; yield 0.24; s('step', 0.7); k.dark(0); yield 0.2;
      },
      // Two on their knees under the bell. Only one of them is praying.
      F: function* () {
        cam.fast = 5; place(90, 13, 13, 0.4); yield 0.42; look(1.6, 90); P.flip = V.flip = d < 0; k.play(P, 'kneel', 0.5); k.play(V, 'kneel', 0.6); yield 0.7; k.dark(0.5); s('bell', 0.9, 0.5); k.ring(90, -14, 50, 1, 1.2, 28, 1); yield 0.9; s('bell', 0.8, 0.4); yield 0.6;
        k.face(P, V.x); s('clank', 1.2, 0.3); yield 0.35; yield* hit('thrust', 30, true); k.dark(0); s('big_bell', 0.5, 0.7); k.play(P, 'kneel', 0.5); yield 0.7; k.play(P, 'rise', 0.4); yield 0.4;
      }
    },
    leak: {
      // It comes up twice.
      S: function* () {
        var i;
        cam.fast = 6; near(14); yield 0.22; look(1.7, V.x); o.sunk[1] = V; k.halt(V); k.play(P, 'land', 0.2); k.pose(P, 'land', 1); s('plash', 0.6); k.lift(V, 34, 0.3, k.eIn); k.shake(2); yield 0.4;
        for (i = 0; i < 3; i++) { k.lift(V, 16 + i * 7, 0.12, k.eOut); k.play(V, 'stagger', 0.14); k.spark(V.x, 0, 12 - i * 4, -PI / 2, 1.6, 240 - i * 60, 28, 10); s('plash', 1.2 - i * 0.2); yield 0.16; k.lift(V, 38 + i * 4, 0.16, k.eIn); k.ring(V.x, 2, 40, 0.2, 0.6, 28, 2); s('plash', 0.6, 0.8); k.shake(2.5 - i * 0.7); yield 0.3 + i * 0.16; }
        k.dark(0.5); yield 0.5; for (i = 0; i < 3; i++) { k.ring(V.x, 2, 8 + i * 5, 0.2, 0.6, 28, 1); s('tick', 1.3 - i * 0.2, 0.4); yield 0.34; } s('final_blow', 0.5, 0.7); k.lift(V, 60, 0.5); yield 0.5; gone(); k.dark(0); k.play(P, 'rise', 0.6); yield 0.7;
      },
      G: function* () {
        var i;
        cam.fast = 6; look(1.5, V.x); o.sunk[1] = V; k.halt(V); for (i = 0; i < 2; i++) { k.lift(V, 16 + i * 18, 0.3); k.ring(V.x, 2, 34, 0.2, 0.6, 28, 2); s('plash', 0.8 - i * 0.1, 0.7); yield 0.34; }
        k.play(P, 'dash'); near(15, 0.14); P.trail = 0.2; yield 0.15; k.play(P, 'land', 0.1); k.spark(V.x, 0, 10, -PI / 2, 1.4, 200, 28, 10); s('plash', 1.1); yield 0.35;
        k.play(P, 'guard', 0.2, 0, 2); k.go(P, P.x - d * 16, 0.4, k.eIO); k.go(V, V.x - d * 14, 0.4, k.eIO); k.lift(V, 0, 0.4, k.eIO); k.spark(V.x, 0, 24, -PI / 2, 1.4, 280, 28, 10); s('water_rise', 1.3); yield 0.42; o.sunk[1] = null; k.play(V, 'kneel', 0.15); s('step', 0.6); k.ring(V.x, 2, 60, 0.2, 0.8, 10, 3); yield 0.8;
      },
      // The one in the water gets up, thanks you and goes home. The one above it goes down.
      F: function* () {
        var l, i;
        cam.fast = 5; near(24); yield 0.22; k.play(V, 'kneel', 0.3); look(1.2); yield 0.4; k.play(P, 'bow', 0.4, 0, 2); yield 0.5; o.sunk[1] = V; l = o.lone = { who: V.who, mask: V.mask, clip: 'rise', x: V.x, flip: V.flip, at: st.clock, a: 1 }; k.ring(V.x, 2, 50, 0.2, 0.8, 28, 2); s('water_rise', 1.5, 0.6); s('bell', 1.2, 0.5); yield 0.6;
        l.clip = 'bow'; l.at = st.clock; yield 0.6; k.lift(V, 44, 2, k.eLin); l.clip = 'idle'; l.flip = !l.flip; k.play(V, 'stagger', 0.8);
        for (i = 0; i < 6; i++) { E.tween(l, 'x', l.x + d * 13, 0.26, 'io'); s('plash', i & 1 ? 1.3 : 0.7, 0.5); k.ring(V.x, 2, 26, 0.2, 0.5, 28, 2); if (i === 1) k.play(P, 'idle'); l.a = 1 - i * 0.16; yield 0.33; }
        gone(); s('final_blow', 0.5, 0.7); o.lone = null; yield 0.6; k.play(P, 'bow', 0.6, 0, 2); s('bow', 0.7); yield 0.8;
      }
    },
    draught: {
      S: function* (M) { yield* M.sig(d); },
      // You go round to the side that it comes from, and it breaks on you.
      G: function* () {
        var i, x;
        cam.fast = 6; look(1.2, V.x); want.wind = -d; o.blow = -d; want.gust = 1; o.gust = 0.6; s('gust', 0.7); k.play(V, 'stagger', 0.3, 0, 3); k.go(V, V.x - d * 14, 0.5); yield 0.3; x = V.x - d * 6; k.play(P, 'dash'); P.trail = 0.3; k.go(P, k.edge(x + d * 30), 0.24, k.eIO); yield 0.26; P.flip = d < 0; k.play(P, 'guard', 0.1, 0, 2); k.play(V, 'kneel', 0.2);
        for (i = 0; i < 9; i++) { k.line(P.x + d * 80, -6 - (i * 17) % 50, P.x + d * 8, -8 - (i * 17) % 50, 1, 0.16, 12, 23); k.spark(P.x + d * 8, -8 - (i * 17) % 50, 3, d > 0 ? 0 : PI, 2, 130, 28, 9); if (i % 3 === 0) { s('gust', 0.9 + i * 0.05, 0.6); k.shake(1.5); k.go(P, P.x - d * 2, 0.1); } yield 0.14; }
        want.gust = 0; want.wind = 0; E.tween(o, 'blow', 0, 0.5); yield 0.5; k.face(P, V.x); k.play(P, 'idle'); k.face(V, P.x); yield 0.4;
      },
      // It holds on. You do not.
      F: function* () {
        var i;
        cam.fast = 6; place(90, 8, 8, 0.3); yield 0.32; look(1.5, 90); k.pose(P, 'guard', 1); k.pose(V, 'guard', 1); want.wind = d; o.blow = d; want.gust = 0.7; s('gust', 0.7);
        for (i = 0; i < 6; i++) { k.line(10, -8 - i * 9, 170, -10 - i * 9, 1, 0.2, 12, 23); k.go(P, P.x + d, 0.1); k.go(V, V.x + d, 0.1); yield 0.18; }
        k.dark(0.6); want.gust = 0; yield 0.6; V.free = true; k.cut(P, 'thrust', 0.05); yield 0.05; k.impact(1, 1, 30, 1); k.hold(0.24); s('shove', 0.7); k.dark(0); want.gust = 1; o.gust = 1; s('door_burst', 0.6); s('gust', 0.5); V.trail = 0.8; k.play(V, 'launch', 0.4); cam.zf = 1; k.go(V, V.x + d * 150, 0.9, k.eIn); k.lift(V, -96, 0.9); k.shake(4); yield 0.4; k.play(V, 'tumble', 0.4); s('final_blow', 0.7); yield 0.5; gone();
        want.gust = want.wind = 0; E.tween(o, 'blow', 0, 0.6); k.play(P, 'idle'); yield 0.7;
      }
    },
    wake: {
      // Dead things get up. So you do it again.
      S: function* () {
        cam.fast = 6; near(30); yield 0.22; look(1.5, V.x); k.play(P, 'tell_S', 0.2, 0, 3); yield 0.28; yield* hit('strike', 19, true); s('ghost_rest', 0.6); k.play(P, 'sheathe', 0.3); yield 0.5; k.dark(0.5);
        k.play(V, 'kneel', 0.6); k.burst('ash', V.x, -6, 8, -PI / 2, 2); s('mind', 0.6); yield 0.75; k.play(P, 'tell_S', 0.4, 0, 3); yield 0.7; k.dark(0); yield* hit('slash2', 19, true); for (var i = 0; i < 5; i++) { V.alpha = 1 - (i + 1) * 0.2; k.burst('ash', V.x, -8, 7, -PI / 2, 2); yield 0.1; } gone(); yield 0.3;
      },
      // Side by side, looking at the bier.
      G: function* () {
        cam.fast = 3; k.play(P, 'sheathe', 0.4); yield 0.45; near(17, 0.5); yield 0.5; P.flip = V.flip = V.x > 90; look(1.6); k.play(P, 'kneel', 0.6); s('step', 0.6, 0.6); yield 0.8; k.dark(0.35); s('ghost_rest', 0.8); yield 1.1; s('bell', 0.7, 0.5); yield 0.9; k.dark(0); k.play(P, 'rise', 0.6); k.go(P, P.x - d * 16, 0.6, k.eIO); yield 0.6; k.face(P, V.x); k.face(V, P.x);
      },
      // An arm round its shoulders, and a few steps together. Nobody has done that since it died.
      F: function* () {
        var i;
        cam.fast = 4; near(12, 0.4); yield 0.42; look(1.6); P.flip = V.flip = d < 0; k.play(P, 'idle'); k.play(V, 'idle'); s('ghost_rest', 1); yield 0.4; cam.hold += d * 20; yield* walk(3, d * 9, P, V); yield 0.4; k.dark(0.6); k.face(V, P.x); k.play(V, 'bow', 0.4, 0, 2); yield 0.7; yield* hit('thrust', 30);
        for (i = 0; i < 5; i++) { V.alpha = 1 - (i + 1) * 0.2; k.burst('ash', V.x, -10, 6, -PI / 2, 2); yield 0.1; } gone(); k.dark(0); k.play(P, 'idle'); yield 0.5;
      }
    },
    moon: {
      // You wait until every eye is open. Then you do it, and you look at them.
      S: function* () {
        var i;
        cam.fast = 5; near(32); look(1, 90); yield 0.24; k.play(P, 'tell_S', 0.6, 0, 3); for (i = 1; i < 4; i++) { want.eyes = i; o.look = (V.x - 90) / 60; s('eye_open', 0.6 + i * 0.15); k.shake(1); yield 0.42; }
        yield 0.35; k.silhouette(30); yield* hit('strike', 19, true); o.look = (P.x - 90) / 60; k.play(P, 'idle'); s('eye_open', 0.5); yield 0.5; P.flip = !P.flip; k.play(P, 'taunt', 0.6, 0, 2); yield 0.9;
      },
      // One after the other, by hand.
      G: function* () {
        var i, x = P.x, X = [90, 58, 122];
        cam.fast = 7; look(1, 90); o.eyes = want.eyes = 3; P.free = true; s('eye_open', 0.7); yield 0.3;
        for (i = 0; i < 3; i++) { k.play(P, 'leap', 0.12); k.go(P, X[i], 0.3, k.eLin); k.lift(P, -84 + i * 14, 0.3); P.trail = 0.2; yield 0.3; k.pose(P, 'guard', 2); want.eyes = 2 - i; s('eye_shut', 0.8 + i * 0.15); s('bell', 0.9 + i * 0.1, 0.35); k.ring(P.x, P.y - 30, 26, 1, 0.5, 28, 2); k.dark(0.15 + i * 0.15); yield 0.34; }
        k.go(P, x, 0.6, k.eLin); k.lift(P, -26, 0.3, k.eLin); yield 0.3; k.lift(P, 0, 0.3, k.eLin); P.land = 'land'; yield 0.32;      // down in two short steps: a longer fall smears the whole room (hit7.js) P.free = false; o.eyes = 0; k.play(P, 'idle'); k.face(P); yield 0.7; k.dark(0);
      },
      // They like you, when you cry. They look away for you. That is what it was for.
      F: function* () {
        var i;
        cam.fast = 4; near(26); look(1, 90); want.eyes = 3; s('eye_open', 0.7); yield 0.25; k.play(V, 'kneel', 0.3); k.play(P, 'kneel', 0.5); for (i = 0; i < 9; i++) { k.burst('ember', 90 + (i % 3 - 1) * 34, -112, 3, PI / 2, 0.4, 1.6); k.spark(P.x + d * 5, -18, 2, PI / 2, 0.6, 50, 28, 10); if (i % 3 === 0) s('plash', 1.5, 0.3); yield 0.16; }
        for (i = 2; i >= 0; i--) { want.eyes = i; s('eye_shut', 1 - i * 0.1); yield 0.24; } k.black(1); yield 0.6; k.play(P, 'idle'); s('clank', 1.2, 0.3); yield 0.3; k.black(0); k.silhouette(18); yield* hit('thrust', 30, true); want.eyes = 1; o.look = 0; s('eye_open', 0.5); k.play(P, 'kneel', 0.3); yield 0.9; k.play(P, 'rise', 0.4); yield 0.3;
      }
    },
    kiln: {
      S: function* () { yield* burn('slash2', 19); },
      // You break the fire itself.
      G: function* () {
        var i, x = P.x, X = 90 - d * 24;
        cam.fast = 6; look(1.2, 90); if (Math.abs(V.x - 90) < 30) k.go(V, 90 + d * 36, 0.4, k.eIO); k.go(P, X, 0.4, k.eIO); k.face(P, 90); yield 0.45;
        for (i = 0; i < 3; i++) { k.cut(P, i & 1 ? 'slash2' : 'strike', 0.07); yield 0.07; k.arc(P, i & 1, 30, 1); k.burst('ember', 90, -34, 10, -PI / 2, 3, 1.6); k.burst('ash', 90, -30, 14, -PI / 2, 2.4, 2.2); s('splash', 1.5 - i * 0.2, 0.7); s('clang', 0.6 + i * 0.1, 0.6); k.shake(3); E.tween(o, 'out', [0.25, 0.4, 1][i], 0.24); yield 0.3; }
        k.dark(0.4); s('ember', 0.4); yield 0.9; k.dark(0); k.go(P, x, 0.4, k.eIO); yield 0.4; k.face(P); k.play(P, 'idle'); yield 0.2;
      },
      F: function* () {
        cam.fast = 4; look(1.3, 90); k.go(P, 90 - d * 40, 0.6, k.eIO); k.face(P, 90); yield 0.6; k.play(P, 'bow', 0.4, 0, 2); s('ember', 0.8); o.flare = 0.5; k.go(V, 90 - d * 16, 0.9, k.eIO); yield 0.95; V.flip = d < 0; k.play(V, 'idle'); yield 0.3; k.play(V, 'kneel', 0.5); k.burst('ember', 90, -30, 6, -PI / 2, 2, 2); yield 1; k.play(P, 'idle'); s('step', 0.6, 0.4); k.dark(0.5); yield 0.4; k.dark(0); yield* burn('thrust', 30);
      }
    },
    feast: {
      // By the chin. All of it.
      S: function* () {
        cam.fast = 6; near(16); yield 0.22; look(1.25, V.x); k.pose(P, 'guard', 1); k.pose(V, 'hit', 1); k.lift(V, -6, 0.2); s('guard_break', 0.5, 0.6); yield 0.4; yield* cup('r', V, 7, 1.7); k.pose(V, 'hit', 1); k.shake(2); s('plash', 0.4); yield 0.2; k.go(P, P.x - d * 14, 0.2); k.lift(V, 0, 0.1, k.eIn); k.play(V, 'kneel', 0.15); yield 0.5;
        V.white = 20; s('final_blow', 0.6); k.spark(V.x, -14, 14, d > 0 ? PI : 0, 1.4, 160, 18, 19); k.play(V, 'death', 0.9, 2); yield 1; k.play(P, 'idle'); yield 0.2;
      },
      G: function* () {
        var x = V.x;
        cam.fast = 5; look(1.15, 90); k.play(P, 'guard', 0.3, 0, 2); s('glass_clink', 0.8); yield 0.3; yield* cup('r', { x: x + (x > 90 ? -32 : 32), y: 0 }, 6, 1.6); k.play(P, 'idle'); s('glass_clink', 1.3); yield 0.5;
      },
      // To its health. Only one of the two cups is safe.
      F: function* () {
        cam.fast = 5; place(90, 30, 30, 0.4); yield 0.42; look(1.15, 90); o.toast = want.toast = 1; k.play(P, 'bow', 0.4, 0, 2); k.play(V, 'bow', 0.5, 0, 2); s('toast'); s('glass_clink', 1); yield 0.8; want.toast = 0; k.play(P, 'idle'); k.play(V, 'idle'); yield* cup('r', V, 5, 1.4); yield 0.4;
        k.play(V, 'stagger', 0.5, 0, 4); s('mind', 0.6); k.dark(0.5); yield 0.7; V.white = 14; k.spark(V.x, -30, 8, -PI / 2, 1.4, 120, 30, 19); k.play(V, 'kneel', 0.4); s('step', 0.5); yield 0.8; s('final_blow', 0.55); k.play(V, 'death', 1, 2); k.dark(0); yield 0.9; k.play(P, 'bow', 0.5, 0, 2); s('bow', 0.7); yield 0.7;
      }
    },
    stage: {
      // Three blows, for three rows of seats, with a pause for each.
      S: function* () {
        var i;
        cam.fast = 6; near(34); yield 0.22; look(1.1, V.x); light(V.x); o.stand = 0; for (i = 0; i < 3; i++) { k.play(P, 'tell_S', 0.24, 0, 3); yield 0.55 - i * 0.1; if (i < 2) { k.cut(P, i ? 'slash2' : 'strike', 0.06); yield 0.06; k.arc(P, i, 34, 1); V.white = 20; k.play(V, 'stagger', 0.2, 0, 2); k.blood(V.x, -24, 8, -PI / 2); s('hit', 0.7); k.shake(3); E.tween(o, 'stand', 0.4 + i * 0.3, 0.3); yield 0.3; k.play(V, 'kneel', 0.2); } }
        yield* hit('strike', 19, true); E.tween(o, 'stand', 1, 0.3); yield* claps(8); o.spot.u = 0; P.flip = !P.flip; k.play(P, 'bow', 0.5, 0, 2); yield* claps(4); o.stand = 0;
      },
      // Lights up, curtain down. When it opens again there is nobody there but you two.
      G: function* () {
        cam.fast = 5; look(1, 90); o.stand = 0.6; k.play(P, 'tell_S', 0.4, 0, 3); s('clank', 0.6); yield 0.6; o.house = 1; s('lamp_on', 0.6); k.shake(2); yield 0.5; s('curtain_fall', 0.7); E.tween(o, 'close', 1, 0.6, 'in'); yield 0.7; o.stand = 0; s('step', 1.2, 0.5); yield 0.2; s('step', 1, 0.4); yield 0.2; s('door_burst', 0.5, 0.4); o.house = 0; o.dusk = 1; k.play(P, 'idle'); yield 0.6;
        s('curtain_fall', 1, 0.6); E.tween(o, 'close', 0, 0.9); light((P.x + V.x) / 2); yield 1.2; o.spot.u = 0;
      },
      // Side by side, to the house. Twice. It is still bowing when you are not.
      F: function* () {
        cam.fast = 5; place(90, 15, 15, 0.4); yield 0.42; look(1.15, 90); light(90); P.flip = true; V.flip = false; if (d < 0) { P.flip = false; V.flip = true; } k.play(P, 'bow', 0.5, 0, 2); k.play(V, 'bow', 0.5, 0, 2); s('bow'); E.tween(o, 'stand', 0.7, 0.4); yield* claps(8); k.play(P, 'idle'); k.play(V, 'idle'); yield 0.3;
        k.play(V, 'bow', 0.5, 0, 2); yield 0.5; k.face(P, V.x); o.stand = 0; k.dark(0.4); yield 0.35; yield* hit('thrust', 30); k.dark(0); o.spot.x = P.x; k.face(P, P.x - d * 9); k.play(P, 'bow', 0.5, 0, 2); E.tween(o, 'stand', 1, 0.3); yield* claps(7); o.spot.u = 0; o.stand = 0;
      }
    }
  };

  function shut() { E.tween(o, 'turn', 0, 0.3, 'in'); E.tween(o, 'doors', 0, 0.3, 'in'); }
  // The first time you spare somebody: it gets up, it bows, and it goes home past you.
  function* leave() {
    k.play(P, 'idle'); k.play(V, 'rise', 0.6); s('step', 0.6); yield 0.7; k.play(V, 'bow', 0.5, 0, 2); k.play(P, 'bow', 0.6, 0, 2); s('bow'); k.ring(V.x, -22, 40, 1, 0.8, 28, 1); yield 0.9; k.play(V, 'idle'); k.play(P, 'idle'); cam.fast = 3; look(1.15, P.x); V.flip = d > 0; yield* walk(8, -d * 22, V); gone(); yield 0.3;
  }
  function* claps(n) { while (n-- > 0) { s('step', 1.6 + (n & 1) * 0.3, 0.4); s('tick', 0.5 + (n % 3) * 0.12, 0.5); yield 0.1; } }
  function light(x) { o.spot.x = x; o.spot.u = 1; s('clank', 0.7, 0.6); }
  // Into the mouth of the kiln, and the fire likes it.
  function* burn(clip, col) {
    var i;
    cam.fast = 7; look(1.25, 90); k.dashTo(P, V.x - d * 26, 0.1); yield 0.12; k.face(P, V.x); k.cut(P, clip, 0.06); yield 0.06; k.impact(1, 1, col === 30 ? 30 : 10, col === 30 ? 1 : 19); k.hold(0.16); V.white = 30; s('hit', 0.6); s('shove', 0.7); k.shake(4); V.free = true; k.play(V, 'launch', 0.3); V.trail = 0.3; k.hop(V, 90, 30, 0.32, -14); yield 0.32;
    gone(); s('final_blow', 0.6); s('door_burst', 0.5, 0.7); for (i = 0; i < 4; i++) { o.flare = 2; E.tween(o, 'flare', 0.6, 0.3); k.burst('ember', 90, -34, 16, -PI / 2, 3, 2.4); s('ember', 0.5 + i * 0.1); k.shake(4 - i); yield 0.32; } k.go(P, 90 - d * 44, 0.4, k.eIO); k.face(P, 90); k.play(P, 'idle'); E.tween(o, 'flare', 0, 1); yield 0.8;
  }
  // A cup is emptied over somebody, or over the cloth.
  function* cup(q, a, n, t) {
    var key = q === 'p' ? 'cupP' : 'cupR', i;
    o[key] = want[key] = n; yield 0.12; o.tips = q; o.tipA = a; o.drk = n; o[key] = want[key] = 0; o.tip = 0.001; E.tween(o, 'tip', 1, t); s('cup_pour', 0.7); yield t * 0.3; o.spx = a.x; o.spill = 0.01; E.tween(o, 'spill', 1, 0.5, 'out');
    for (i = 0; i < 5; i++) { s('plash', 0.6 + i * 0.08, 0.6); k.spark(a.x, a === V ? -40 : -4, 9, -PI / 2, 1.6, 170, 18, 19); if (a === V) V.hurt = 0.05; yield t * 0.09; } yield t * 0.26; o.tip = 0; o.drk = 0;
  }

  // As a generator for st.quick: a tap goes past it. Whatever happens the camera is given back.
  function run(id, blow, c, M, side) { C = c; k = c.k; P = c.P; V = c.V; o = c.o; want = c.want; E = c.E; st = c.st; cam = st.cam; d = side; return blow === 'leave' ? leave() : ENDS[id][blow](M); }
  R.RoomEnds = { has: function (id, blow) { return !!(ENDS[id] && ENDS[id][blow]); }, run: run };
})(globalThis.RIVAL = globalThis.RIVAL || {});
