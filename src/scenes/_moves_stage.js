// SHOW ME MY RIVAL — how the Stage moves (ROOMS.md §5): fencing with a stagehand's tricks. Not a scene; _trials.js calls it.
// The set is in on it: flats drop and are cut, sandbags fall, boards open, a light says where to look. What moves is set on
// o (src/art/room_stage.js draws it): fl, bags, traps, ropes, sheet, spot, fall, close.
(function (R) {
  'use strict';
  var M = R.RoomMoves = R.RoomMoves || {}, PI = Math.PI, MOVES = ['S', 'G', 'F'];
  function rnd(a, b) { return a + Math.random() * (b - a); }

  M.stage = function (C) {
    var st = C.st, k = C.k, P = C.P, V = C.V, o = C.o, E = C.E, cam = st.cam, ART = (R.Art.ROOMS && R.Art.ROOMS.stage) || { LX: [46, 90, 134], LY: -103, LF: 0.12 }, had = 0, struck = false;
    function sfx(n, p, v) { C.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); }
    o.you = P; o.who = V; o.gone = {}; o.hot = { S: 0, G: 0, F: 0 }; o.held = { S: 0, G: 0, F: 0 }; o.sway = 0;
    o.fl = { on: 0, k: 0, x: 0, y: 0, cut: 0, tip: 0, d: 1, front: 0 };
    o.bags = [{ on: 0, x: 0, y: 0 }, { on: 0, x: 0, y: 0 }]; o.traps = [{ x: 0, u: 0 }, { x: 0, u: 0 }]; o.ropes = [{ x: 0, a: null }, { x: 0, a: null }];
    o.spot = { x: 90, u: 0 }; o.sheet = o.rip = o.sheetX = o.fall = o.close = o.peek = o.ovation = o.house = o.gaze = 0; o.mn = null; o.dusk = o.dark = o.mute = 0;

    // The rules light a lamp as soon as the moves are open. The picture waits for the blow.
    Object.defineProperty(o, 'wait', { get: function () { var n = C.view().lamps || []; if (C.S.input) { had = n.length; struck = false; } return !struck && n.length > had ? n[n.length - 1] : null; } });

    // Everything the stagehands left standing goes.
    function strike() { o.fl.on = 0; o.fl.tip = o.fl.cut = o.fl.front = 0; o.bags[0].on = o.bags[1].on = 0; o.ropes[0].a = o.ropes[1].a = null; o.traps[0].u = o.traps[1].u = 0; o.spot.u = 0; o.sheet = o.rip = 0; o.gaze = 0; }
    function light(x) { o.spot.x = x; o.spot.u = 1; sfx('clank', 0.7, 0.6); }
    function drop(kind, x, t, front, by) {         // a painted flat comes down out of the flies
      var f = o.fl;
      f.on = 1; f.k = kind; f.by = by; f.of = by === V ? P : V; f.x = x; f.y = -150; f.cut = f.tip = 0; f.front = front ? 1 : 0; E.tween(f, 'y', 0, t, 'in'); sfx('string', 0.6, 0.6);
    }
    function thud(x, s) { k.shake(s); k.kick(0, s * 1.4); k.puff(x - 20, -80, true); k.puff(x + 20, 80, true); sfx('stone', 1.2, 0.7); o.sway = 0.7; E.tween(o, 'sway', 0, 0.7); }
    function bag(i, x, y1, t) { var b = o.bags[i]; b.on = 2; b.x = x; b.y = -185; E.tween(b, 'y', y1, t, 'in'); }
    function land(i, d) { var b = o.bags[i]; E.tween(b, 'y', 0, 0.1, 'in'); E.tween(b, 'x', b.x + d * 12, 0.16); k.burst('dust', b.x, -6, 14, -PI / 2, 2.6, 2.4); }
    function trap(i, x, on) { var q = o.traps[i]; if (on) q.x = x; E.tween(q, 'u', on ? 1 : 0, on ? 0.05 : 0.12); sfx(on ? 'lock' : 'step', on ? 0.6 : 0.5); }
    // Someone is about to stand n behind L: at the edge of the world, L is brought forward first. Returns the place.
    function behind(L, d, n) { var x = k.edge(L.x + d * n); if ((x - L.x) * d < n - 2) k.go(L, x - d * n, 0.12, k.eIO); return x; }
    function lampX(i) { return ART.LX[i] + st._ex()[0] * (1 - ART.LF); }
    function both(n, t, a, b) { k.play(P, n, t, a, b); k.play(V, n, t, a, b); }
    function pair(m, w, t, e) { k.go(P, m - w, t, e); k.go(V, m + w, t, e); }
    function hot(v) { o.hot.S = o.hot.G = o.hot.F = v; }

    // The lamp catches as the blow lands, and not before; and what is lost goes out with a bang.
    function lamps(c, A) {
      var hit = c.o.hit, was = C.view().lamps || [], m = c.o.pm, i;
      o.gone.S = o.gone.G = o.gone.F = 0;
      c.o.hit = function () {
        if (hit) hit();
        struck = true;
        if (c.o.lamp && A === P) { o.held[m] = 1; i = MOVES.indexOf(m); k.spark(lampX(i), ART.LY, 16, PI / 2, 2.4, 190, 23, [19, 28, 30][i]); o.sway = 0.5; E.tween(o, 'sway', 0, 0.6); }
        if (c.o.dark) for (i = 0; i < 3; i++) if (was.indexOf(MOVES[i]) >= was.length - c.o.dark && was.indexOf(MOVES[i]) >= 0) { o.gone[MOVES[i]] = 1; k.burst('shard', lampX(i), ART.LY, 9, PI / 2, 2.6, 1.2); k.burst('ash', lampX(i), ART.LY - 4, 5, -PI / 2, 1, 1.6); sfx('crack', 1.3, 0.6); }
      };
    }

    return {
      phrases: function (add) {
        var drops = { S: ['dive'], F: ['updraft'], SS: ['skyward'], GG: ['gale'], FF: ['spiral'] }, c0;      // there is no wind in here
        for (c0 in drops) st.variants[c0].forEach(function (v) { if (drops[c0].indexOf(v.id) >= 0) v.acts = ''; });

        // -- Strike
        add('S', 'swing', 's', 'x', '', 0, 300, function* (c, A, L, d) {         // off on a rope, and back on it with the blade out
          var q = o.ropes[0], x;
          k.play(A, 'leap', 0.1); k.puff(A.x, d * 60, true); q.x = (A.x + L.x) / 2; q.a = A; sfx('string', 0.9, 0.7); k.go(A, A.x - d * 26, 0.2, k.eOut); k.lift(A, -46, 0.2); k.play(L, 'feint', 0.3, 0, 4); k.go(L, L.x - d * 12, 0.34, k.eIO); x = L.mx1; yield 0.2;
          k.play(A, 'air'); yield 0.05; A.trail = 0.6; k.go(A, x - d * 30, 0.2, k.eIn); k.lift(A, -9, 0.2, k.eIn); sfx('whoosh_f', 0.7); yield 0.1; k.cut(A, 'spin', 0.1); yield 0.1;
          k.arc(A, 0, 36, 1); k.blow(c, 'launch', 66, 34); k.go(A, x - d * 18, 0.16, k.eOut); k.lift(A, -38, 0.16); yield 0.14; k.play(A, 'air'); k.go(A, x - d * 26, 0.2, k.eIO); k.lift(A, -20, 0.2, k.eIn); yield 0.18; q.a = null; k.play(A, 'fall'); A.land = 'land'; k.lift(A, 0, 0.1, k.eIn); yield* k.settle(c, 0.2);
        });
        add('S', 'scenery', 's', 'x', 'h', 0, 300, function* (c, A, L, d) {      // it hides behind a painted moon, and there it is, all of it, in black
          var x = k.edge(A.x + d * 74), f = o.fl;
          k.play(L, 'dash', 0.14); k.go(L, x, 0.16, k.eIO); drop(0, x, 0.17, 1, L); k.play(A, 'land', 0.14); k.go(A, x - d * 58, 0.16); yield 0.17; thud(x, 2); L.x = L.px = x; k.halt(L); L.hidden = true; k.play(L, 'guard', 0.2, 0, 1);
          k.play(A, 'tell_S', 0.14, 0, 3); yield 0.17; k.cut(A, 'slash2', 0.07); A.trail = 0.1; k.go(A, x - d * 38, 0.07, k.eIn); yield 0.07;
          sfx('screen_cut'); f.cut = 0.01; E.tween(f, 'cut', 1, 0.42, 'in'); k.line(x - 44, -18, x + 44, -55, 6, 0.24); k.burst('dust', x, -36, 12, -0.4, 5, 2); E.hitStop(0.05); k.shake(2); k.play(L, 'hit', 0.2, 0, 1); yield 0.13; L.hidden = false; f.front = 2;      // it is out in front of the board, and its shadow stays in the wood
          k.blow(c, 'launch', 48, 24); E.tween(f, 'y', 95, 0.4, 'in'); k.go(A, A.x + d * 8, 0.2); yield* k.settle(c, 0.4);
        });

        // -- Guard
        add('G', 'sandbag', 's', 'x', 'h', 0, 300, function* (c, A, L, d) {      // the blade it should have watched went up, into a rope
          yield* k.rush(c, A, L, d, 0.18); k.play(A, 'parry', 0.1); k.tink(c, 12, 1); k.play(L, 'stagger', 0.26, 0, 2); k.go(L, A.x + d * 52, 0.14); yield 0.1;
          k.cut(A, 'slash2', 0.07); yield 0.07; k.arc(A, 1, 34, 1); k.line(A.x + d * 6, -40, A.x + d * 24, -96, 2, 0.14); sfx('string', 1.5); bag(0, L.mx1, -34, 0.2); k.play(L, 'guard', 0.2, 0, 1); yield 0.19;
          k.blow(c, 'slam', 16); land(0, d); thud(L.x, 2.5); sfx('door_burst', 1.4, 0.5); k.play(A, 'sheathe', 0.3, 0, 3); yield* k.settle(c, 0.4);
        });
        add('G', 'trapdoor', 's', 'x', 'h', 0, 300, function* (c, A, L, d) {     // a stamp, and there is no floor under it. Another, and there it is again
          var x0 = A.x + d * 40, x1;
          k.play(L, 'leap', 0.1); L.trail = 0.3; k.hop(L, x0, 42, 0.27); k.play(A, 'guard', 0.2, 0, 1); yield 0.18; k.pose(L, 'strike', 1); trap(0, x0, 1); k.play(A, 'land', 0.12); k.puff(A.x, 0, true); yield 0.09;
          L.y = 0; L.airborne = false; L.sink = true; k.play(L, 'fall'); k.lift(L, 66, 0.15, k.eIn); k.burst('dust', x0, -2, 7, -PI / 2, 2, 2); sfx('whoosh_f', 0.5); yield 0.15; L.hidden = true; trap(0, x0, 0); yield 0.06;
          x1 = k.edge(A.x - d * 46); if (Math.abs(x1 - A.x) < 40) k.go(A, x1 + d * 44, 0.1); A.flip = d > 0; k.play(A, 'tell_S', 0.12, 1, 3); trap(1, x1, 1); sfx('step', 0.4); k.shake(1.5); yield 0.1;
          L.hidden = false; L.x = L.px = x1; k.halt(L); L.y = 60; L.sink = true; L.flip = d < 0; k.play(L, 'launch', 0.3); k.lift(L, -40, 0.19, k.eOut); k.burst('dust', x1, -2, 10, -PI / 2, 1.4, 3); yield 0.1; k.cut(A, 'slash2', 0.07); k.go(A, x1 + d * k.HIT, 0.07); yield 0.07;
          L.sink = false; k.arc(A, 1, 36, 1); k.blow(c, 'launch', 46, 12, -d); trap(1, x1, 0); yield* k.settle(c, 0.4);
        });
        add('G', 'topple', 's', 'x', '', 0, 300, function* (c, A, L, d) {        // a door where there was none. It comes off the hinges
          var x, f = o.fl;
          k.play(A, 'land', 0.12); if (Math.abs(k.edge(A.x - d * 18) - A.x) > 10) k.go(A, A.x - d * 18, 0.12); x = A.x + d * 12; drop(1, x, 0.14, 0, L); f.d = d; k.play(L, 'dash'); k.go(L, x + d * 44, 0.12, k.eIn); yield 0.13; thud(x, 1.5);
          k.cut(L, 'strike', 0.08); L.trail = 0.1; k.go(L, x + d * 32, 0.08, k.eIn); yield 0.08; k.spark(x + d * 6, -28, 10, d > 0 ? 0 : PI, 2, 190, 12, 13); sfx('clash_g', 0.6); E.hitStop(0.05); k.play(L, 'lock'); k.kick(-d * 2, 0); yield 0.05;
          for (x = 0; x < 2; x++) { k.go(L, L.x + d * (x ? -3 : 3), 0.05); f.x += x ? -1 : 1; yield 0.055; }          // the blade is in the wood
          k.cut(A, 'thrust', 0.07); k.go(A, f.x - d * 16, 0.07, k.eIn); yield 0.07; sfx('clang', 0.5, 0.7); k.kick(d * 4, 0); E.tween(f, 'tip', 1, 0.17, 'in'); yield 0.08; f.front = 1; yield 0.05;
          k.blow(c, 'slam', 12); k.burst('dust', f.x + d * 30, -4, 18, -PI / 2, 3, 2.6); sfx('door_burst', 1.1, 0.7); k.shake(3); yield 0.05; f.front = 0; yield* k.settle(c, 0.38);
        });

        // -- Feint
        add('F', 'spotlight', 's', 'x', '', 0, 300, function* (c, A, L, d) {     // the light says: look here. So it looks
          var x = behind(L, d, 48);
          k.brace(L, 0.12); k.go(A, A.x + d * 4, 0.16); yield 0.08; L.hidden = true; cam.hold = (A.x + x) / 2; cam.zf = 1.2; light(A.x); k.play(A, 'bow', 0.3, 0, 2); yield 0.32;
          A.hidden = true; k.halt(A); L.hidden = false; light(L.x); k.play(L, 'guard', 0.12, 0, 1); yield 0.13; L.flip = !L.flip; sfx('step', 1.4, 0.6); yield 0.1; L.flip = !L.flip; yield 0.05;
          A.x = A.px = x; A.flip = d > 0; A.hidden = false; k.cut(A, 'thrust', 0.07); A.trail = 0.1; k.go(A, L.x + d * 27, 0.07, k.eIn); yield 0.07;
          o.spot.u = 0; cam.zf = 0; cam.hold = null; k.line(A.x, k.bl(A), L.x - d * 40, k.bl(A) - 1, 3, 0.16); k.blow(c, 'skid', 50, 0, -d); yield* k.settle(c, 0.34);
        });
        add('F', 'deathscene', 's', 'x', 'h', 0, 300, function* (c, A, L, d) {   // it dies beautifully. The other one takes the bow for it
          k.dashTo(A, L.x - d * 38, 0.13, k.eIn); yield 0.12; k.play(L, 'parry', 0.14); k.tink(c, 9, 0.6); yield 0.03; k.play(A, 'hit', 0.12, 1, 2); k.go(A, L.x - d * 54, 0.2); k.blood(A.x, -24, 7, d > 0 ? PI : 0); yield 0.1; k.play(A, 'death', 0.3); sfx('land', 0.7); yield 0.17;
          L.flip = d < 0; k.play(L, 'bow', 0.28, 0, 2); sfx('bow'); o.stand = 1; yield 0.24; k.play(A, 'rise', 0.1); sfx('step', 1.5, 0.5); yield 0.08; o.stand = 0; k.cut(A, 'thrust', 0.07); A.trail = 0.12; k.go(A, L.x - d * 27, 0.07, k.eIn); yield 0.07;
          k.line(A.x - d * 20, k.bl(A), L.x + d * 40, k.bl(A) - 1, 4, 0.18); k.blow(c, 'launch', 48, 16); yield* k.settle(c, 0.38);
        });
        add('F', 'curtsy', 's', 'x', 'q', 0, 300, function* (c, A, L, d) {       // one bows; the other must. Only one of them meant it
          k.go(A, L.x - d * 52, 0.18, k.eIO); k.play(A, 'bow', 0.2, 0, 2); sfx('bow', 1.1); k.brace(L); yield 0.16; k.play(L, 'bow', 0.22, 0, 2); yield 0.16;
          k.cut(A, 'thrust', 0.08); A.trail = 0.14; k.go(A, L.x - d * 27, 0.08, k.eIn); yield 0.08; k.line(A.x - d * 30, -10, L.x + d * 26, -26, 4, 0.15); k.blow(c, 'launch', 44, 22); k.go(A, A.x + d * 6, 0.2); yield* k.settle(c, 0.34);
        });

        // -- Clashes
        add('SS', 'shadowplay', 's', 'x', 'h', 0, 300, function* (c, A, L, d) {  // a cloth, a light behind it, and two giants
          var m = (P.x + V.x) / 2, i, K = ['strike', 'slash2', 'spin'];
          cam.hold = m; cam.zf = 1.16; o.sheetX = m; o.sheet = 0.01; E.tween(o, 'sheet', 1, 0.11, 'in'); sfx('curtain_fall', 1.5, 0.7); both('tell_S', 0.14, 0, 3); pair(m, d * 40, 0.13); yield 0.16;
          for (i = 0; i < 3; i++) {
            k.cut(P, K[i], 0.08); k.cut(V, K[(i + 1) % 3], 0.08); pair(m, d * (i === 1 ? 24 : 20), 0.08, k.eIn); if (i === 1) { k.lift(P, -20, 0.08); k.lift(V, -20, 0.08); } yield 0.08;
            sfx('clang', 0.8 + i * 0.15, 0.7); k.shake(1.5 + i * 0.5); E.hitStop(0.05); if (!i) k.fire(c); yield 0.05; if (i === 2) break; if (i) { k.lift(P, 0, 0.09, k.eIn); k.lift(V, 0, 0.09, k.eIn); } pair(m, d * (i ? 40 : 34), 0.09, k.eOut); yield 0.09;
          }
          o.rip = 0.01; E.tween(o, 'rip', 1, 0.34); cam.zf = 0; cam.hold = null; k.tink(c, 18, 1.3); k.line(m - 72, -96, m + 72, -4, 5, 0.22, c.cp); k.line(m - 72, -4, m + 72, -96, 5, 0.22, c.cr); sfx('screen_cut'); k.apart(c, 36, 0.38); yield 0.34;
        });
        add('GG', 'counterweight', 's', 'x', '', 0, 300, function* (c, A, L, d) {  // each cuts the rope over the other's head
          var m = (P.x + V.x) / 2, a, b;
          both('guard', 0.14, 0, 1); pair(m, d * 27, 0.18, k.eIO); yield 0.2; k.cut(P, 'slash2', 0.08); k.cut(V, 'slash2', 0.08); yield 0.08; k.arc(P, 1, 28, 0); k.arc(V, 1, 28, 0); sfx('string', 1.4); sfx('string', 1.1); a = P.x; b = V.x; bag(0, a, 0, 0.24); bag(1, b, 0, 0.24);
          yield 0.08; both('leap', 0.08); k.hop(P, a - d * 30, 12, 0.24); k.hop(V, b + d * 30, 12, 0.24); P.land = V.land = 'land'; P.trail = V.trail = 0.2; yield 0.16;
          k.fire(c); thud(m, 3); land(0, 0); land(1, 0); sfx('door_burst', 1.5, 0.5); E.hitStop(0.07); k.ring(m, 0, 60, 0.22, 0.3, 11, 4); yield 0.2; if (c.rup) k.apart(c, 14, 0.24); yield 0.18;
        });
        add('FF', 'cellar', 's', 'x', 'h', 0, 300, function* (c, A, L, d) {      // the rest of it is played under the boards
          var a = P.x, b = V.x, m = (a + b) / 2, i;
          both('bow', 0.14, 0, 1); yield 0.1; trap(0, a, 1); trap(1, b, 1); yield 0.05; both('fall'); P.sink = V.sink = true; k.lift(P, 66, 0.15, k.eIn); k.lift(V, 66, 0.15, k.eIn); cam.hold = m; yield 0.15; P.hidden = V.hidden = true; trap(0, a, 0); trap(1, b, 0);
          for (i = 0; i < 3; i++) { yield 0.08; k.spark(m + (i - 1) * 16 * d, 0, 10, -PI / 2, 1, 210, 22, 13); k.burst('dust', m + (i - 1) * 16 * d, -1, 5, -PI / 2, 1.4, 2); k.kick(rnd(-2, 2), 3); sfx('clash_s', 0.6 + i * 0.15, 0.6); if (i === 1) k.fire(c); }
          yield 0.05; trap(0, a, 1); trap(1, b, 1); P.x = P.px = b; V.x = V.px = a; P.y = V.y = 50; P.hidden = V.hidden = false; c.d = -d; k.face(P); k.face(V); both('leap', 0.1, 1, 2); k.lift(P, -30, 0.16); k.lift(V, -30, 0.16); sfx('whoosh_f', 1.2); yield 0.13;
          P.sink = V.sink = false; cam.hold = null; both('fall'); k.hop(P, P.x + d * 9, 5, 0.18); k.hop(V, V.x - d * 9, 5, 0.18); P.land = V.land = 'land'; yield 0.1; trap(0, a, 0); trap(1, b, 0); yield 0.12; if (c.rup) k.apart(c, 14, 0.22); yield 0.14;
        });

        ['S', 'G', 'F', 'SS', 'GG', 'FF'].forEach(function (cell) {
          st.variants[cell].forEach(function (v) {
            var fn = v.fn;
            v.fn = function* (c, A, L, d) { strike(); lamps(c, A); yield* fn(c, A, L, d); MOVES.forEach(function (m) { if (o.held[m]) E.tween(o.held, m, 0, 0.2, 'in'); }); o.fl.on = 0; o.sheet = o.rip = 0; o.ropes[0].a = null; o.spot.u = 0; o.stand = 0; };
          });
        });
      },

      // The curtain is down; a face in the gap. It opens on nothing: a black stage. The Rival rehearses. Each of its three moves
      // lights a lamp, and only where a lamp burns there is a world: the lake is there when all three do. Then you spoil it.
      enter: function* () {
        var i;
        function lamp(n) { o.hot[MOVES[n]] = 1; sfx('clank', 0.9 + n * 0.2, 0.8); k.spark(lampX(n), ART.LY, 14, PI / 2, 2.4, 190, 23, [19, 28, 30][n]); k.shake(1.5); o.sway = 0.4; E.tween(o, 'sway', 0, 0.4); }
        o.close = 1; o.dark = 1; o.mute = 1; cam.hold = cam.foc = 92; cam.zf = 1; P.hidden = true; P.x = P.px = -24; V.x = V.px = 30; V.flip = false; k.play(V, 'idle'); o.pe = 0;
        E.tween(o, 'peek', 1, 0.12); yield 0.26; o.pe = -2; yield 0.1; o.pe = 2; yield 0.12; E.tween(o, 'peek', 0, 0.08); yield 0.12;
        sfx('curtain_fall'); E.tween(o, 'close', 0, 0.36, 'in'); yield 0.42;
        k.play(V, 'tell_S', 0.16, 0, 3); yield 0.2; k.cut(V, 'slash2', 0.08); V.trail = 0.1; k.go(V, 46, 0.08, k.eIn); yield 0.08; k.arc(V, 1, 34, 1); sfx('whoosh_s'); lamp(0); yield 0.36;
        k.play(V, 'dash'); V.trail = 0.16; k.go(V, 88, 0.16, k.eIO); yield 0.16; k.play(V, 'guard', 0.12, 0, 1); k.puff(100, 60, true); lamp(1); yield 0.38;
        V.hidden = true; k.play(V, 'feint', 0.3, 0, 4); sfx('whoosh_f', 1.2, 0.7); yield 0.12; V.hidden = false; V.x = V.px = 134; k.halt(V); k.cut(V, 'thrust', 0.08); yield 0.08; lamp(2); yield 0.16;
        k.play(V, 'bow', 0.5, 0, 2); sfx('bow'); yield 0.5;                                                                     // it bows, to the house
        P.hidden = false; P.x = P.px = -8; k.play(P, 'dash'); k.go(P, 42, 0.16); yield 0.16; k.go(P, 90, 0.18, k.eOut); yield 0.08; V.flip = true; k.play(V, 'guard', 0.12, 0, 1); yield 0.03; k.cut(P, 'slash2', 0.07); yield 0.07;
        k.spark(112, -30, 16, -PI / 2, 5, 220, 23, 21); sfx('clang'); k.shake(3); E.hitStop(0.06); k.play(P, 'skid'); P.skid = 0.4; k.go(P, 54, 0.34, k.eOut); k.go(V, 128, 0.3, k.eOut); E.tween(o, 'dark', 0, 0.3, 'in');
        for (i = 2; i >= 0; i--) { o.hot[MOVES[i]] = 0; k.burst('shard', lampX(i), ART.LY, 7, PI / 2, 2.6, 1.2); sfx('candle_out', 0.8 + i * 0.1, 0.7); yield 0.12; }      // last lit, first out
        o.dark = 0; o.mute = 0; k.play(P, 'land', 0.2); k.play(V, 'idle'); yield 0.16; cam.hold = null; cam.zf = 0;
      },

      // End of act one. Two blades meet under the moon and go on upward, through its ropes. It is a plate of wood. It lands between
      // them, and the blow brings down the night: sky, hills, waves. Nothing. Then somebody puts the light on, and the house is full.
      turning: function* () {
        var d = V.x < P.x ? -1 : 1, m = k.edge((P.x + V.x) / 2), q = { on: 1, near: 0, x: 0, y: 0, r: 0, cut: 0 }, rx;
        strike(); struck = true; hot(1); o.mn = q; cam.zf = 1; cam.hold = m; both('tell_S', 0.14, 0, 3); pair(m, d * 38, 0.14, k.eIO); k.face(P); k.face(V); yield 0.2;
        k.cut(P, 'slash2', 0.08); k.cut(V, 'slash2', 0.08); pair(m, d * 21, 0.08, k.eIn); yield 0.08; k.arc(P, 1, 32, 1); k.arc(V, 1, 32, 1); k.spark(m, -36, 18, -PI / 2, 4, 230, 23, 21); sfx('clang', 0.8); E.hitStop(0.06);
        rx = 96 + st._ex()[0] * 0.7; k.line(m - 14, -40, rx - 8, -128, 3, 0.2); k.line(m + 14, -40, rx + 9, -128, 3, 0.2); sfx('string', 0.7); q.near = 1; q.cut = 1; E.tween(q, 'r', -0.6, 0.18); E.tween(q, 'y', 7, 0.18); E.tween(q, 'x', 4, 0.18);
        yield 0.1; both('skid'); P.skid = V.skid = 0.5; pair(m, d * 48, 0.3, k.eOut); yield 0.26; sfx('string', 0.5); q.cut = 2; E.tween(q, 'y', 49, 0.2, 'in'); E.tween(q, 'x', m - 96 - st._ex()[0] * 0.7, 0.2); yield 0.2;
        q.r = 0; thud(m, 6); sfx('door_burst', 0.6); sfx('stone', 0.5); E.hitStop(0.08); hot(0); o.mute = 1; o.dusk = 1; both('land', 0.3); yield 0.14;
        sfx('curtain_fall', 0.6); E.tween(o, 'turn', 1, 0.52, 'lin'); yield 0.44; k.shake(3); k.puff(m - 40, -90, true); k.puff(m + 40, 90, true); yield 0.08; o.turn = 1; o.sway = 0; both('idle'); k.halt(P); k.halt(V);
        yield 0.55;                                                                                                             // not a sound
        o.dusk = 0; o.mute = 0; o.stand = 1; E.tween(o, 'stand', 0, 0.5); sfx('clank', 0.5); sfx('mind', 0.6); k.shake(2); yield 0.4;
        E.tween(q, 'x', q.x + 150, 0.6, 'in'); E.tween(q, 'r', 8, 0.6, 'in'); sfx('step', 0.4); yield 0.6; q.on = 0; cam.zf = 0; cam.hold = null;      // the moon rolls off
      },

      // The curtain, for good. d: the side the Rival stands on.
      sig: function* (d) {
        var i;
        strike(); hot(1); k.go(P, V.x - d * 50, 0.2, k.eIO); k.play(V, 'stagger', 0.3, 0, 3); sfx('clank', 0.6); yield 0.24; hot(0); cam.zf = 1; cam.hold = V.x; P.hidden = true; light(V.x); k.play(V, 'idle'); yield 0.16; o.gaze = 1; yield 0.34; sfx('string', 0.5); o.gaze = 0; V.flip = !V.flip; yield 0.1;
        o.fall = 0.01; E.tween(o, 'fall', 1, 0.15, 'in'); sfx('whoosh_s', 0.5); yield 0.15; o.spot.u = 0; o.fall = 1; sfx('final_blow'); sfx('door_burst', 0.6); E.hitStop(0.24); k.shake(7); k.kick(0, 12); k.punch(0.2); yield 0.02;
        P.hidden = false; P.x = P.px = V.x - d * 46; k.halt(P); P.flip = d < 0; k.play(P, 'idle'); cam.hold = P.x + d * 14; yield 0.6; k.play(P, 'sheathe', 0.3, 0, 1); yield 0.14;
        o.house = 1; o.ovation = 0.01; E.tween(o, 'ovation', 1, 0.6); P.flip = !P.flip; k.play(P, 'bow', 0.5, 0, 2); for (i = 0; i < 6; i++) { sfx('tick', 0.5 + (i % 3) * 0.12, 0.7); sfx('step', 1.6 + (i % 2) * 0.3, 0.4); k.shake(0.8); yield 0.11; }
      },

      // Killed in the middle of a scene: one light finds the body, and half the house gets up to leave.
      plain: function* () { strike(); light(V.x); k.shake(2); o.stand = 0.6; yield 0.5; o.stand = 0; o.spot.u = 0; hot(1); sfx('clank', 0.5); yield 0.08; hot(0); yield 0.1; },

      // It takes the bow. The curtain closes on you; and then it wants to know who was holding the screen.
      defeat: function* () {
        var d = P.x < V.x ? -1 : 1, i;
        k.reset(); strike(); st.top = 'r'; cam.fast = 4; k.play(P, 'stagger'); yield* k.slowmo(0.4, 0.4); k.play(P, 'kneel', 0.2); k.puff(P.x, 0, true); light(V.x); V.flip = d < 0; k.play(V, 'idle'); yield 0.14; o.gaze = 1; yield 0.2; o.gaze = 0; k.play(P, 'death'); k.play(V, 'bow', 0.4, 0, 2); sfx('bow', 0.8); o.stand = 1; yield 0.42;
        o.spot.u = 0; cam.zf = 1; cam.hold = 90; sfx('curtain_fall', 0.8); E.tween(o, 'close', 1, 0.5, 'in'); yield 0.56; k.shake(2); sfx('shove', 0.6); P.hidden = V.hidden = true; yield 0.18;
        o.pe = 0; E.tween(o, 'peek', 1, 0.09); sfx('mind', 0.6); yield 0.24; o.pe = -2; yield 0.12; o.pe = 2; yield 0.12; o.pe = 0; yield 0.2; E.tween(o, 'peek', 0, 0.06); yield 0.1; k.black(1); yield 0.06;
      }
    };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
