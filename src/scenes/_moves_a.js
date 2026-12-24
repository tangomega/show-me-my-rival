// SHOW ME MY RIVAL — how two of the six rooms move: nave and moon (ROOMS.md §5). Not a scene. _trials.js calls these;
// the shared swordplay is R.Stage (_stage7.js). C is what the scene lends: the stage, its kit, both actors, the arena's options.
(function (R) {
  'use strict';

  var M = R.RoomMoves = R.RoomMoves || {};

  // One fight is on at a time: what the scene lends, by its short names.
  var st, cam, P, V, o, want, E, sfx, PI = Math.PI, CLD, HIT, apart, arc, bl, black, blood, blow, brace, burst, cut, dark, dashTo, eIO, eIn, eLin, eOut, edge, face, fire, ghost, go, halt, hop, impact, kick, lift, line, play, pose, puff, reset, ring, rush, settle, shake, silhouette, skidBack, slash, slowmo, spark, tink, vanish;
  function lend(C) {
    var k = C.k; st = C.st; cam = st.cam; P = C.P; V = C.V; o = C.o; want = C.want; E = C.E;
    sfx = function (n, p, v) { C.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); };
    CLD = k.CLD + 4; HIT = k.HIT + 6;                   // these two are taller and their blades longer than those the kit was measured for
    apart = k.apart; arc = k.arc; bl = k.bl; black = k.black; blood = k.blood; blow = k.blow; brace = k.brace; burst = k.burst; cut = k.cut; dark = k.dark; dashTo = k.dashTo; eIO = k.eIO; eIn = k.eIn; eLin = k.eLin; eOut = k.eOut; edge = k.edge; face = k.face; fire = k.fire; ghost = k.ghost; go = k.go; halt = k.halt; hop = k.hop; impact = k.impact; kick = k.kick; lift = k.lift; line = k.line; play = k.play; pose = k.pose; puff = k.puff; reset = k.reset; ring = k.ring; rush = k.rush; settle = k.settle; shake = k.shake; silhouette = k.silhouette; skidBack = k.skidBack; slash = k.slash; slowmo = k.slowmo; spark = k.spark; tink = k.tink; vanish = k.vanish;
  }
  function both(n, t, a, b) { play(P, n, t, a, b); play(V, n, t, a, b); }
  function pair(m, w, t, e) { go(P, m - w, t, e); go(V, m + w, t, e); }
  function facing() { face(P); face(V); }
  // Take the shared phrases that do not belong in a room out of its hands. drop: ids by cell, or '*'.
  function only(st, drop) {
    var q, c;
    for (c in drop) for (q = st.variants[c].length; q--;) if (drop[c] === '*' || drop[c].indexOf(st.variants[c][q].id) >= 0) st.variants[c].splice(q, 1);
  }

  // THE NAVE: weight and ground. A blow here is a distance, and the stone in its way remembers it.
  M.nave = function (C) {
    lend(C);
    var PACE = 34, GREY = { dir: 0, spread: 1.5, speed: 1.5, colors: [5, 6, 7, 8] }, tornI = 0;
    o.broken = [0, 0, 0, 0, 0]; o.torn = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; o.smashD = 1;       // piers stand at 30 + 72 i
    function pier(x) { return Math.max(0, Math.min(4, Math.round((x - 30) / 72))); }
    function px(i) { return 30 + i * 72; }
    function stone(x, y, n, d) { GREY.dir = d > 0 ? -0.5 : PI + 0.5; st.fx.burst('shard', x, y, n, GREY); }
    function smash(i, lv, d) {
      o.smashD = d; o.broken[i] = Math.min(2, Math.max(lv, o.broken[i])); stone(px(i) + d * 6, -28, lv > 1 ? 26 : 12, d);
      sfx('guard_break', 0.55); sfx('shove', lv > 1 ? 0.6 : 0.8); if (lv > 1) sfx('door_burst', 1.5, 0.5);
      shake(lv > 1 ? 5 : 3); kick(d * 5, 2, d * 2);
    }
    function rip(a, b) { o.torn[tornI] = a; o.torn[tornI + 1] = b; tornI = (tornI + 2) % o.torn.length; }
    // Where the loser ends: the pair settles around the new anchor, so the blow has to carry him that far.
    function ground(c, A, L, d) {
      var n = typeof c.o.push === 'number' ? c.o.push : A === P ? 1 : -1, a = Math.max(50, Math.min(330, (st.anchor === null ? (P.x + V.x) / 2 : st.anchor) + n * PACE)), x = a + d * 34;
      if ((d > 0) !== (A === P) || d * (x - L.x) < 30) x = L.x + d * Math.max(38, Math.abs(n) * PACE);
      return edge(x);
    }
    // Both of them down the aisle, steel and heels tearing at it.
    function* carry(A, L, d, to, t, gap, low) {
      var x0 = L.x, n = Math.max(2, Math.round(t / 0.045)), i;
      cam.fast = 13; go(L, to, t, eLin); go(A, to - d * gap, t, eLin); A.trail = L.trail = t; L.skid = A.skid = t + 0.2;
      for (i = 0; i < n; i++) {
        spark(L.x + d * 7, -1, 5, d > 0 ? PI + 0.5 : -0.5, 0.7, 260, 22, 20); if (low) spark(A.x + d * 17, -1, 3, d > 0 ? PI + 0.7 : -0.7, 0.6, 200, 23, 21); if (i % 3 === 0) sfx('step', 0.7, 0.6);
        yield t / n;
      }
      rip(x0, L.x); cam.fast = 6;
    }
    return {
      phrases: function (add) {
        only(st, { S: '*', G: ['pivot', 'past'], F: ['stutter'], SS: ['cross'], GG: ['circle'] });       // a Strike in here always moves the fight
        // Off its feet, into the pier, and if there is ground left, through it.
        add('S', 'pillar', 'n', 'x', 'h', 0, 400, function* (c, A, L, d) {
          var to = ground(c, A, L, d), lx = A.x + d * 50, i = pier(to - d * 8), x, t, thru, wall = true;
          if (d * (px(i) - lx) < 26) i = Math.max(0, Math.min(4, i + d)); x = px(i); if (d * (x - lx) < 26 || d * (x - to) > 40) { x = to; wall = false; }                       // no stone that way: the air has to do
          thru = wall && (d * (to - x) > 12 || o.broken[i] > 0);
          play(L, 'feint', 0.2, 0, 4); go(L, lx, 0.13, eIn); play(A, 'tell_F', 0.1, 1, 3); go(A, A.x - d * 6, 0.1); yield 0.1;
          cut(A, 'slash2', 0.07); go(A, lx - d * (HIT - 2), 0.07, eIn); yield 0.07;
          arc(A, 1, 30, 1); spark(L.x, -24, 12, d > 0 ? -0.3 : PI + 0.3, 0.9, 280); L.white = 40; L.hurt = 0.1; sfx('hit', 1.2); E.hitStop(0.07); L.flip = d > 0; play(L, 'launch', 0.3);
          t = Math.max(0.12, Math.min(0.3, Math.abs(x - d * 9 - lx) / 430)); cam.fast = 13; go(L, x - d * 9, t, eLin); lift(L, -12, t); L.trail = t; yield 0.03;
          dashTo(A, x - d * (thru ? 54 : 40), t + 0.02, eIO); yield t - 0.03;
          if (thru && !c.fatal) {
            if (o.broken[i] < 2) { smash(i, 1, d); play(L, 'hit', 0.2, 1, 1); L.hurt = 0.08; E.hitStop(0.06); yield 0.09; }
            cut(A, 'strike', 0.07); go(A, x - d * (HIT + 6), 0.07, eIn); yield 0.07; arc(A, 0, 34, 1); blow(c, 'launch', 30, 10); smash(i, 2, d);
            hop(L, to > x === d > 0 ? to : x + d * 26, 16, 0.3); L.land = 'tumble'; yield 0.16; play(A, 'dash', 0.16); go(A, to - d * 62, 0.2, eIO); yield* settle(c, 0.24);
          } else { blow(c, 'skid', 0); if (wall) smash(i, c.fatal ? 2 : 1, d); play(L, 'hit', 0.2, 1, 1); yield 0.12; play(L, c.fatal ? 'kneel' : 'tumble', 0.2); lift(L, 0, 0.14, eIn); L.airborne = true; play(A, 'land', 0.3); go(A, A.x - d * 14, 0.3); yield* settle(c, 0.26); }
          cam.fast = 6;
        });
        // Three cuts at a run. He catches them, and every one costs him ground.
        add('S', 'run', 'n', 'x', '', 0, 400, function* (c, A, L, d) {
          var to = ground(c, A, L, d), q, x = A.x + d * 44, s;
          play(L, 'feint', 0.14, 0, 3); go(L, x, 0.12, eIn); play(A, 'tell_S', 0.1, 1, 3); yield 0.09; cam.fast = 13;
          s = (to - x) / 3;
          for (q = 0; q < 3; q++) {
            cut(A, q === 1 ? 'strike' : 'slash2', 0.07); A.trail = 0.16; go(A, L.x + (q ? s * 0.4 : 0) - d * (HIT + 2), 0.07, eIn); yield 0.07; arc(A, q !== 1, 27 + q * 3, q === 2);
            if (q === 2) break;
            tink(c, 9, 0, -22 - q * 8); play(L, q ? 'stagger' : 'parry', 0.14, 0, 2); L.skid = 0.3; L.trail = 0.12; go(L, L.x + s, 0.14, eOut); go(A, A.x + s * 0.8, 0.12, eLin); puff(L.x + d * 8, -d * 60, true); yield 0.07;
          }
          blow(c, 'launch', 40, 18); if (!c.fatal) { hop(L, to, 18, 0.32); L.land = 'tumble'; } rip(x, L.x); go(A, A.x + d * 20, 0.26); A.skid = 0.3; yield* settle(c, 0.32); cam.fast = 6;
        });
        // The Rival's own: a boot, and you on your back down the whole aisle; it walks after you.
        add('S', 'trample', 'n', 'r', 'h', 0, 400, function* (c, A, L, d) {
          var to = ground(c, A, L, d), t = Math.max(0.24, Math.min(0.4, Math.abs(to - L.x) / 280)), i = pier(to), q;
          play(A, 'leap', 0.1); A.trail = 0.3; play(L, 'feint', 0.2, 0, 3); go(L, L.x - d * 10, 0.16); hop(A, L.x - d * 32, 30, 0.22); yield 0.13; cut(A, 'strike', 0.09); yield 0.09;
          arc(A, 0, 32, 1); ring(L.x, 0, 50, 0.22, 0.3, 11, 4); blow(c, 'skid', 0); if (c.fatal) { yield* settle(c, 0.3); return; }
          play(L, 'tumble', 0.12); cam.fast = 12; q = L.x; go(L, to, t, eOut); L.skid = t; A.airborne = false; play(A, 'land', 0.12);
          for (var n = 0; n < 5; n++) { spark(L.x + d * 6, -1, 6, d > 0 ? PI + 0.4 : -0.4, 0.7, 260, 22, 20); yield t / 5; if (n === 1) { play(A, 'dash', 0.3, 0, 2); go(A, to - d * 70, t + 0.1, eIO); } }
          rip(q, L.x); if (C.view().stone) { smash(i, Math.min(2, o.broken[i] + 1), d); L.white = 30; E.hitStop(0.05); }
          sfx('step', 0.6); cam.fast = 6; yield* settle(c, 0.24);
        });
        // Shoved the length of a bay; then the heels hold, and all of it goes back the other way.
        add('G', 'heels', 'n', 'x', 'h', 0, 220, function* (c, A, L, d) {
          var n = typeof c.o.push === 'number' ? Math.abs(c.o.push) : 0;
          yield* rush(c, A, L, d, 0.15); play(A, 'guard', 0.1, 1, 2); play(L, 'lock'); tink(c, 10, 0.8); yield* carry(L, A, -d, A.x - d * 40, 0.18, CLD, true);
          ring(A.x, 0, 36, 0.24, 0.26, 11, 4); puff(A.x - d * 8, -d * 80, true); sfx('shove', 1.3); play(L, 'stagger', 0.2, 0, 1); cut(A, 'thrust', 0.07); go(A, L.x - d * HIT, 0.07, eIn); yield 0.07; ring(L.x - d * 8, -22, 30, 1, 0.2, 23, 4); blow(c, 'skid', 0); if (c.fatal) { yield* settle(c, 0.3); return; }
          play(L, 'skid'); yield* carry(A, L, d, L.x + d * (44 + n * PACE), 0.18 + n * 0.05, HIT + 8); play(L, 'launch', 0.2); hop(L, L.x + d * 26, 14, 0.24); L.land = 'tumble'; play(A, 'land', 0.2); yield* settle(c, 0.26);
        });
        // Along the backs of the pews, while the guard waits for him on the floor.
        add('F', 'pews', 'n', 'x', '', 0, 400, function* (c, A, L, d) {
          var x = L.x, q;
          brace(L, 0.16); play(A, 'leap', 0.08); A.trail = 0.6; puff(A.x, -d * 60, true); go(A, x - d * 34, 0.15, eLin); lift(A, -34, 0.09); yield 0.09; lift(A, -20, 0.06, eIn); yield 0.06;
          play(A, 'dash', 0.22); go(A, x + d * 30, 0.2, eLin);
          for (q = 0; q < 4; q++) { sfx('step', 1.4 + q * 0.12); spark(A.x, -20, 3, d > 0 ? PI + 0.6 : -0.6, 0.8, 120, 13, 12); if (q === 2) play(L, 'guard', 0.1, 1, 2); yield 0.05; }
          cut(A, 'spin', 0.08); A.flip = d > 0; hop(A, x + d * 33, 5, 0.09); yield 0.08; A.y = 0; A.airborne = false; arc(A, 0, 32, 1); blow(c, 'launch', 50, 15, -d); yield* settle(c, 0.32);
        });
        // Up the pier behind him, and down again off the stone.
        add('F', 'pierkick', 'n', 'x', 'h', 0, 400, function* (c, A, L, d) {
          var i = pier(L.x + d * 26), x, h = -58;
          if (o.broken[i] > 1) h = -40; x = px(i); brace(L, 0.2); if (d * (x - L.x) < 20 || d * (x - L.x) > 46) { x = L.x + d * 40; if (Math.abs(x - px(pier(x))) < 40) { x = px(pier(x)); go(L, x - d * 34, 0.2, eOut); L.skid = 0.2; } }
          play(A, 'leap', 0.1); A.trail = 0.7; puff(A.x, -d * 60, true); sfx('leap'); go(A, x - d * 8, 0.24, eLin); lift(A, h, 0.24); yield 0.24;
          play(A, 'land', 0.1); A.flip = d > 0; stone(x, h, 7, -d); if (Math.abs(x - px(pier(x))) < 2 && !o.broken[pier(x)]) smash(pier(x), 1, d); sfx('step', 0.6); kick(d * 3, 0); E.hitStop(0.05); yield 0.05;
          cut(A, 'strike', 0.1); go(A, L.mx1 && L.mt < L.md ? L.mx1 + d * 6 : L.x + d * 26, 0.1, eIn); lift(A, 0, 0.1, eIn); yield 0.1; A.airborne = false; A.y = 0;
          slash(A.x - d * 6, -28, 32, d > 0 ? PI - 0.5 : 0.5, -d, 8, 1, 1); blow(c, 'slam', 44, 0, -d); yield* settle(c, 0.34);
        });
        // Both swing at the man. Both hit the church.
        add('SS', 'between', 'n', 'x', '', 0, 300, function* (c, A, L, d) {
          var i = pier((P.x + V.x) / 2), x = px(i);
          both('tell_S', 0.12, 1, 3); go(P, x - d * 42, 0.14, eIO); go(V, x + d * 42, 0.14, eIO); yield 0.14;
          cut(P, 'strike', 0.09); cut(V, 'slash2', 0.09); P.trail = V.trail = 0.1; go(P, x - d * 23, 0.09, eIn); go(V, x + d * 23, 0.09, eIn); yield 0.09;
          arc(P, 0, 28, 1); arc(V, 1, 28, 1); tink(c, 16, 1.2); fire(c); smash(i, Math.min(2, o.broken[i] + 1), 1); stone(x, -30, 12, -1); puff(x - 8, -50, true); puff(x + 8, 50, true); yield 0.1;
          both('dash', 0.1, 2, 3); go(P, x - d * 15, 0.07, eIn); go(V, x + d * 15, 0.07, eIn); yield 0.07; ring(x, -22, 34, 1, 0.22, 23, 4); tink(c, 8, 0.7, -22); apart(c, 36, 0.32); yield 0.28;
        });
        // Two shoulders in the middle of a bay, and a pier for each of them.
        add('GG', 'bay', 'n', 'x', '', 0, 300, function* (c, A, L, d) {
          var m = (P.x + V.x) / 2, i = Math.max(0, Math.min(3, Math.floor((m - 30) / 72))), a = d > 0 ? i : i + 1, b = d > 0 ? i + 1 : i;
          m = px(i) + 36; both('guard', 0.14, 0, 1); pair(m, d * 34, 0.14); yield 0.15;
          both('dash', 0.1, 1, 3); P.trail = V.trail = 0.1; pair(m, d * 13, 0.08, eIn); yield 0.08;
          ring(m, -22, 44, 1, 0.26, 23, 5); ring(m, 0, 50, 0.22, 0.3, 11, 4); tink(c, 12, 1.1, -24); fire(c); yield 0.03; skidBack(P, -d, 21, 0.13); skidBack(V, d, 21, 0.13); yield 0.12;
          smash(a, 1, -d); smash(b, 1, d); both('hit', 0.2, 1, 2); P.hurt = V.hurt = 0.05; E.hitStop(0.05); yield 0.14; if (c.rup) { apart(c, 6, 0.2); yield 0.1; }
          both('land', 0.12); go(P, P.x + d * 10, 0.2); go(V, V.x - d * 10, 0.2); yield 0.14;
        });
      },
      // The entrance: he shuts the doors, and comes down the whole length of the church. Every crown of candles he passes goes
      // out: that is the ground between you and the way out. Then the first blow, and it costs you a stretch of floor.
      enter: function* () {
        var had = o.passed, x, n, q = 0;
        P.free = V.free = true; P.x = P.px = 80; V.x = V.px = C.DOOR - 4; V.flip = false; play(P, 'idle'); play(V, 'idle'); o.passed = 4; o.doors = 1; cam.zf = 1; cam.zt = 1; cam.hold = cam.foc = C.DOOR - 22; yield 0.5;
        E.tween(o, 'doors', 0, 0.4, 'in'); sfx('door_burst', 0.6); yield 0.4; shake(6); sfx('shove', 0.5); sfx('big_bell', 0.6); for (n = 0; n < 4; n++) puff(C.DOOR - 24 + n * 16, -30, true); yield 0.24;
        V.flip = true; yield 0.3; play(V, 'tell_S', 0.16, 1, 3); yield 0.2;
        cam.fast = 12; dashTo(V, 134, 1.15, eIn); V.trail = 1.1;
        while (V.x > 142) { x = V.x; n = Math.max(0, Math.min(4, Math.ceil((x - 100) / 72))); if (n < o.passed) { o.passed = n; sfx('gust', 1.3, 0.6); } if (++q % 6 === 0) sfx('step', 0.8 + q * 0.006); cam.hold = Math.max(90, x - 34); yield 0.02; }
        o.passed = had; brace(P, 0.1); P.flip = false; cut(V, 'strike', 0.08); go(V, 80 + HIT, 0.08, eLin); yield 0.08; cam.hold = null; cam.zf = 0; cam.fast = 8;
        arc(V, 0, 32, 1); spark(100, -24, 18, -PI / 2, 1.6, 260); ring(98, -22, 46, 1, 0.26, 23, 4); sfx('clang', 0.8); sfx('guard_break', 0.6); shake(6); kick(-8, 0, -3); E.hitStop(0.12); play(P, 'lock'); play(V, 'lock'); yield 0.03;
        go(P, 42, 0.42, eOut); go(V, 42 + CLD, 0.42, eOut); P.skid = V.skid = 0.42; for (n = 0; n < 6; n++) { spark(P.x - 7, -1, 5, -PI / 2 - 0.6, 0.7, 220, 22, 20); yield 0.06; } rip(80, 42);
        play(P, 'land', 0.24); hop(V, 114, 12, 0.26); V.land = 'land'; yield 0.4; P.free = V.free = false; play(V, 'bow', 0.4); yield 0.4;
      },
      // The turning point. They meet with everything they have: it blows out every candle in the church. Nothing. Then the
      // doors, which had only been waiting for a push, and the day comes down the nave as far as the two of them.
      turning: function* () {
        var d = V.x < P.x ? -1 : 1, m = (P.x + V.x) / 2, i;
        facing(); both('tell_S', 0.14, 1, 3); pair(m, d * 46, 0.16, eIO); yield 0.2; cut(P, 'strike', 0.08); cut(V, 'strike', 0.08); P.trail = V.trail = 0.1; pair(m, d * 21, 0.08, eIn); yield 0.08;
        both('lock'); ring(m, -24, 150, 1, 0.5, 23, 6); ring(m, 0, 130, 0.22, 0.5, 11, 5); spark(m, -26, 22, -PI / 2, 6, 300); sfx('clang', 0.6); sfx('shove', 0.6); shake(6); o.snuffed = true; E.hitStop(0.12); yield 0.1; dark(0.6); yield 0.5;       // and it is quiet
        P.free = V.free = true; cam.hold = C.DOOR - 34; cam.zf = 1; cam.fast = 16; E.tween(o, 'doors', 0.14, 0.2); sfx('step', 0.5); yield 0.42;
        dark(0); sfx('door_burst'); shake(7); kick(-10, 0, 3); E.flash(23, 0.1); stone(C.DOOR - 26, -60, 16, -1); stone(C.DOOR + 26, -40, 16, -1); ring(C.DOOR, -40, 130, 1, 0.6, 23, 6); E.tween(o, 'turn', 1, 0.6, 'io'); E.tween(o, 'doors', 1, 0.3, 'out'); yield 0.34;
        if (V.x < P.x && P.x < C.DOOR - 150) { var x = P.x; halt(P); halt(V); P.x = P.px = V.x; V.x = V.px = x; }                // nobody was looking: the light must find it between you and the doors
        P.flip = false; V.flip = false; cam.hold = (P.x + V.x) / 2; cam.fast = 15; both('skid'); yield 0.2; sfx('gust'); P.free = V.free = false; cam.hold = null; skidBack(P, -1, 22, 0.34); V.flip = false; go(V, V.x - 12, 0.34);
        for (i = 0; i < 5; i++) { line(P.x - 60, -12 - i * 13, P.x + 130, -12 - i * 13, 2, 0.16, 21, 22); yield 0.04; }
        o.snuffed = false; play(V, 'rise', 0.16); V.flip = true; play(P, 'rise', 0.16); yield 0.2; cam.fast = 6; cam.zf = 0;
      },
      // Killed the room's own way. d: the side the Rival stands on.
      sig: function* (d) {                    // thrown out through the doors
        go(P, V.x - 26, 0.16, eIn); play(P, 'dash', 0.1); play(V, 'stagger', 0.2); yield 0.17; cut(P, 'thrust', 0.07); yield 0.07; sfx('shove'); sfx('hit', 0.7); E.hitStop(0.16); impact(1, 1, 10, 19); ring(V.x, -22, 40, 1, 0.3, 23, 5);
        V.free = true; V.airborne = true; play(V, 'launch', 0.4); V.trail = 1; cam.hold = C.DOOR - 76; cam.fast = 9; E.tween(V, 'y', -34, 0.24, 'out'); E.tween(V, 'x', C.DOOR + 6, 0.36, 'lin'); yield 0.36;
        sfx('door_burst'); sfx('ring_out'); E.flash(23, 0.2); shake(6); burst('shard', C.DOOR, -30, 20, 0, 2.4, 1.6); E.tween(o, 'end', 1, 0.9); E.tween(V, 'y', -6, 0.5, 'in'); E.tween(V, 'x', C.DOOR + 70, 0.5, 'out'); yield* slowmo(0.4, 0.5); yield 0.1; V.hidden = true;
        P.free = false; play(P, 'dash', 0.2); go(P, C.DOOR - 60, 0.5, eIO); yield 0.5;
      },
      // The blow went on into the stone behind it.
      plain: function* (d) {
        var i = pier(V.x + d * 14), x;
        if (o.broken[i] > 1 && i < 4 && i > 0) i += d;            // that one is down already: the next
        x = px(i);
        cam.hold = (V.x + x) / 2; line(x - d * 40, -60, x + d * 26, -14, 3, 0.2); sfx('whoosh_s', 0.7); yield 0.2; smash(i, 2, d); puff(x - 8, -40, true); puff(x + 8, 40, true); yield 0.4;
      },
      // It has no more use for you. It walks out into the day, and the doors close on the rest.
      defeat: function* () {
        var i;
        reset(); dark(0); st.top = 'r'; cam.zf = 1.3; play(P, 'stagger'); yield* slowmo(0.4, 0.4); play(P, 'kneel', 0.2); sfx('step', 0.5); yield 0.14; black(1); sfx('big_bell', 0.6); yield 0.1;
        P.x = P.px = 284; V.x = V.px = 320; V.flip = false; V.free = P.free = true; cam.zf = 1; cam.zt = 1; cam.hold = cam.foc = 322; st.anchor = null; o.turn = o.doors = 1; o.passed = 0; o.snuffed = true; play(P, 'death'); play(V, 'idle'); V.tint = 1; black(0); yield 0.05;
        for (i = 0; i < 3; i++) { play(V, 'dash', 0.34, 0, 1); go(V, V.x + 13, 0.24, eIO); sfx('step', 0.7 - i * 0.05); yield 0.24; }
        play(V, 'idle'); V.flip = true; yield 0.24; V.flip = false; E.tween(o, 'turn', 0, 0.5, 'in'); E.tween(o, 'doors', 0, 0.5, 'in'); sfx('door_burst', 0.6); dark(0.6); yield 0.4; V.hidden = true; yield 0.1;
        shake(5); sfx('shove', 0.5); sfx('big_bell', 0.45); for (i = 0; i < 4; i++) puff(C.DOOR - 24 + i * 16, -30, true); dark(1); yield 0.3;
      }
    };
  };

  // BLOOD MOON: nothing moves, and then it is over. The eyes see it before you do.
  M.moon = function (C) {
    lend(C);
    o.cut = 0; o.cutD = 1;
    function look(x) { o.look = Math.max(-1, Math.min(1, (x - 90) / 60)); }
    function wide(n) { o.eyes = Math.max(o.eyes, n); want.eyes = Math.max(want.eyes, n); }
    function calm() { want.eyes = C.view().eyes; }                // and back to what it really sees
    // Every eye shuts at once, and there is no light without them.
    function shut(on) { black(on ? 1 : 0); if (on) { o.eyes = 0; sfx('eye_shut', 1.5, 0.5); } }
    function still(a, name, f) { pose(a, name, f); a.trail = 0; halt(a); a.vx = 0; }
    return {
      phrases: function (add) {
        only(st, { S: ['juggle', 'three', 'dive', 'air', 'bait'], G: ['flurry', 'pivot', 'driven', 'boot'], F: ['zigzag', 'under', 'turnabout'], SS: ['storm', 'lock'], GG: ['taps', 'gale', 'shoulder'], FF: ['spiral', 'overunder'] });     // no brawling up here
        // The eyes close. When they open he is behind him, and the cut has already been.
        add('S', 'blink', 'm', 'x', '', 0, 300, function* (c, A, L, d) {
          var x;
          play(L, 'feint', 0.3, 0, 3); go(L, L.x - d * 12, 0.2); play(A, 'sheathe', 0.12, 2, 3); yield 0.13; x = L.x; still(L, 'feint', 3); shut(1); yield 0.12;
          halt(A); A.x = A.px = edge(x + d * 50); A.flip = d < 0; pose(A, 'slash2', 3); shut(0); wide(2); look(A.x);
          line(x - d * 110, -34, x + d * 110, -18, 5, 0.34); sfx('screen_cut'); E.hitStop(0.05); silhouette(13); yield 0.22;
          play(A, 'sheathe', 0.12, 2, 3); sfx('guard_up', 1.5, 0.5); yield 0.05; blow(c, 'drop', 10, 0, -d); L.flip = d > 0; blood(x, -26, 9, -PI / 2); yield 0.12; face(A); calm(); yield* settle(c, 0.2);
        });
        // Over its face, slowly, with the pupils following; and straight down.
        add('S', 'overface', 'm', 'x', 'h', 0, 300, function* (c, A, L, d) {
          var x, q;
          play(A, 'leap', 0.1); A.trail = 0.8; cam.zf = 1; cam.hold = (A.x + L.x) / 2; puff(A.x, -d * 60, true); play(L, 'dash', 0.2, 0, 1); go(L, L.x - d * 12, 0.3, eOut); x = L.x - d * 12; sfx('whoosh_f', 0.6);
          go(A, x + d * 8, 0.3, eOut); lift(A, -96, 0.26); wide(2); yield 0.12; play(A, 'air'); silhouette(26);
          for (q = 0; q < 6; q++) { look(90 + (A.x - 90) * 1.6); yield 0.035; }
          pose(A, 'tell_S', 3); L.flip = !L.flip; E.timeScale = 0.2; yield 0.03; E.timeScale = 1; A.flip = d > 0;
          cut(A, 'strike', 0.07); go(A, x + d * 33, 0.08, eIn); lift(A, 0, 0.08, eIn); yield 0.08; A.y = 0; A.airborne = false; line(x + d * 14, -170, x, 2, 7, 0.24); ring(x, 0, 80, 0.2, 0.4, 19, 4); blow(c, 'slam', 26, 0, -d);
          cam.hold = null; play(A, 'land', 0.24); calm(); yield* settle(c, 0.34);
        });
        // The Rival's own: it stands with its back to you. It heard you decide.
        add('S', 'knew', 'm', 'r', '', 0, 300, function* (c, A, L, d) {
          var n = C.view().eyes;
          play(A, 'idle'); A.flip = d > 0; play(L, 'dash'); L.trail = 0.2; go(L, A.x + d * 58, 0.2, eIn); puff(L.x, d * 60, true); yield 0.16; look(L.x); if (n > 1) { wide(3); sfx('eye_open', 1.3); } cut(L, 'thrust', 0.1); go(L, A.x + d * HIT, 0.1, eLin); yield 0.07;
          cut(A, 'slash2', 0.02); A.flip = d < 0; A.y = 0; yield 0.02; silhouette(7); line(A.x - d * 30, -20, A.x + d * 76, -30, 5, 0.22); blow(c, 'launch', 44, 14); play(A, 'iai', 0.3, 1, 2); A.flip = d < 0; yield 0.2; play(A, 'idle'); A.flip = d > 0; yield 0.12; calm(); yield* settle(c, 0.06);
        });
        // One small spark. They stand with their masks a hand apart, and only one can move.
        add('G', 'onehand', 'm', 'x', '', 0, 300, function* (c, A, L, d) {
          play(A, 'idle'); play(L, 'tell_S', 0.12, 1, 3); yield 0.12; cut(L, 'strike', 0.08); L.trail = 0.1; go(L, A.x + d * 43, 0.08, eIn); yield 0.08;
          play(A, 'parry', 0.2, 0, 1); spark((A.x + L.x) / 2, -30, 5, -PI / 2, 2, 130); sfx('bell', 1.7, 0.6); silhouette(17); wide(1); look(L.x); E.hitStop(0.06); play(L, 'lock'); go(L, L.x - d * 3, 0.26, eLin); go(A, A.x - d * 2, 0.26, eLin); yield 0.27;
          cut(A, 'slash2', 0.03); yield 0.03; A.trail = 0.05; o.cutD = -d; o.cut = 0.7; E.tween(o, 'cut', 0, 0.7); line(L.x - d * 56, -8, L.x + d * 46, -46, 5, 0.22); blow(c, 'launch', 48, 20); go(A, A.x + d * 10, 0.12); calm(); yield* settle(c, 0.34);
        });
        // Every time the moon blinks he is nearer.
        add('F', 'nearer', 'm', 'x', '', 0, 300, function* (c, A, L, d) {
          var q, x;
          brace(L, 0.1); play(A, 'idle'); yield 0.1; x = L.x; q = A.x;
          halt(A); shut(1); yield 0.07; A.x = A.px = x - d * 54; pose(A, 'tell_F', 2); shut(0); wide(2); look(A.x); sfx('eye_open', 1.2); yield 0.11;
          shut(1); yield 0.07; A.x = A.px = x - d * 38; pose(A, 'tell_F', 3); shut(0); wide(2); look(A.x); go(L, x + d * 5, 0.08); yield 0.09;
          shut(1); yield 0.09; A.x = A.px = edge(x + d * (HIT + 5)); A.flip = d > 0; pose(A, 'thrust', 1); shut(0); wide(3); line(A.x, bl(A), x - d * 40, bl(A) - 1, 3, 0.16); silhouette(6); blow(c, 'skid', 46, 0, -d); calm(); yield* settle(c, 0.34);
        });
        // He begins the thing he always does. The eye goes with it, and so does the guard.
        add('F', 'betrayed', 'm', 'x', 'h', 0, 300, function* (c, A, L, d) {
          var q, x = L.x, a = A.x, m = (A === P && C.view().bet) || 'S', who = m === 'S' ? 'strike' : m === 'G' ? 'guard' : 'feint';
          play(A, 'tell_' + m, 0.12, 1, 3); brace(L, 0.12); wide(1); yield 0.11; vanish(A); pose(A, who, 2); A.flip = d < 0; look(a);
          for (q = 0; q < 5; q++) { A.x = A.px = a + (x - d * 14 - a) * (q + 1) / 5; pose(A, who, Math.min(4, q)); ghost(A, q & 1 ? 13 : 12, 0.2); look(A.x); if (q === 2) play(L, 'parry', 0.16); yield 0.035; }
          burst('ash', x - d * 18, -26, 14, -PI / 2, 5, 1.3); sfx('clash_f', 0.8); L.flip = d > 0; play(L, 'guard', 0.1, 2, 3); yield 0.1; look(x + d * 60); wide(3); sfx('eye_open', 1.4);
          A.x = A.px = edge(x + d * 74); A.hidden = false; A.flip = d > 0; play(A, 'iai'); A.trail = 0.1; go(A, x - d * 48, 0.09, eLin); yield 0.09; line(x + d * 90, -30, x - d * 90, -18, 5, 0.26); blow(c, 'launch', 30, 18, d);
          yield 0.14; face(A); calm(); yield* settle(c, 0.24);
        });
        // Nobody moves but the pupils. Then each of them is where the other was.
        add('SS', 'stare', 'm', 'x', '', 0, 300, function* (c, A, L, d) {
          var m = (P.x + V.x) / 2, q, s = -1;
          cam.hold = m; cam.zf = 1; both('sheathe', 0.12, 2, 3); pair(m, d * 52, 0.14); wide(1); yield 0.14; silhouette(34);
          for (q = 0; q < 4; q++) { s = -s; for (L = 0; L < 4; L++) { o.look = s * (0.3 + L * 0.23); yield 0.016; } sfx('tick', 0.5 + q * 0.2); }
          both('iai'); P.trail = V.trail = 0.1; go(P, m + d * 50, 0.09, eLin); go(V, m - d * 50, 0.09, eLin); yield 0.09;
          line(m - 120, -40, m + 120, -14, 5, 0.26, c.cp); line(m - 120, -14, m + 120, -40, 5, 0.26, c.cr); spark(m, -27, 22, -PI / 2, 6, 300); ring(m, -27, 60, 1, 0.3, 23, 4); sfx('clang'); sfx('screen_cut'); fire(c); E.hitStop(0.12); shake(3); o.eyes = 0; calm(); yield 0.3;
          c.d = -d; cam.hold = null; if (c.rup) apart(c, 10, 0.2); else { facing(); both('land', 0.14); } yield 0.14;
        });
        // Met in front of its face. The cut that hit neither of them hits it.
        add('SS', 'wound', 'm', 'x', 'h', 0, 300, function* (c, A, L, d) {
          var m = (P.x + V.x) / 2;
          cam.hold = m; cam.zf = 1; both('land', 0.1); yield 0.09; both('leap', 0.14); P.trail = V.trail = 0.5; puff(P.x, 0, true); puff(V.x, 0, true); pair(m, d * 20, 0.24); lift(P, -74, 0.24); lift(V, -74, 0.24); look(m); wide(2); yield 0.14; cut(P, 'strike', 0.1); cut(V, 'strike', 0.1); yield 0.1;
          silhouette(18); tink(c, 18, 1.3); fire(c); o.cutD = d; o.cut = 1; E.tween(o, 'cut', 0, 1.5); o.eyes = 0; calm(); sfx('eye_shut', 0.6); E.timeScale = 0.4; yield 0.07; E.timeScale = 1;
          both('launch', 0.24); pair(m, d * 56, 0.26, eOut); lift(P, -40, 0.13, eLin); lift(V, -40, 0.13, eLin); yield 0.13; lift(P, 0, 0.13, eIn); lift(V, 0, 0.13, eIn); P.land = V.land = 'land'; yield 0.15; shake(2); if (c.rup) apart(c, 10, 0.2); else { P.skid = V.skid = 0.2; go(P, P.x - d * 8, 0.2); go(V, V.x + d * 8, 0.2); } yield 0.18;
        });
        // It blinks, and there is always something it did not see.
        add('GG', 'unseen', 'm', 'x', '', 0, 300, function* (c, A, L, d) {
          var m = (P.x + V.x) / 2, q, f = [-20, 17, 46], up = ['parry', 'thrust', 'land'], s = d;
          cam.hold = m; both('tell_G', 0.14, 0, 3); yield 0.17;
          for (q = 0; q < 3; q++) {
            halt(P); halt(V); shut(1); if (q) { shake(2); sfx('clang', 0.8 + q * 0.2); } else sfx('clash_g', 1.2); yield 0.08; if (q === 1) s = -s;
            P.x = P.px = m - s * (q === 2 ? 34 : 19); V.x = V.px = m + s * (q === 2 ? 34 : 19); P.y = V.y = 0; facing();
            if (q === 1) { P.flip = !P.flip; V.flip = !V.flip; } both(up[q], 0.24, 0, q ? 1 : 2); shut(0); wide(q + 1); look(m + (q - 1) * 50);
            if (q === 0) { fire(c); tink(c, 9, 0.7, -34); } else if (q === 1) spark(m, -20, 9, -PI / 2, 5, 170); else { ring(m, -26, 56, 1, 0.3, 23, 4); puff(P.x, -s * 40, true); puff(V.x, s * 40, true); }
            go(P, P.x - s * (q === 2 ? 14 : 3), 0.16); go(V, V.x + s * (q === 2 ? 14 : 3), 0.16); yield q === 2 ? 0.2 : 0.13;
          }
          calm(); c.d = s; if (c.rup) apart(c, 14, 0.24); yield 0.1;
        });
      },
      // The entrance: you, alone, and the cut you always begin with. Twice, and an eye opens. The third time, the blade is caught
      // by someone who was not there: it knew. What you repeat is seen, and what is seen is waited for.
      enter: function* () {
        var i, was = C.view().eyes;
        P.x = P.px = 62; V.x = V.px = 126; V.hidden = true; P.flip = false; play(P, 'idle'); o.eyes = want.eyes = 0; look(P.x); cam.zf = 1; yield 0.5;
        for (i = 0; i < 2; i++) {
          play(P, 'tell_S', 0.18, 0, 3); yield 0.26; cut(P, 'strike', 0.08); yield 0.08; arc(P, 0, 34, 1); sfx('whoosh_s', 0.8); puff(P.x + 24, 40, true); if (i) { wide(1); sfx('eye_open'); look(P.x); } yield i ? 0.5 : 0.34;
        }
        play(P, 'tell_S', 0.18, 0, 3); yield 0.28; shut(1); yield 0.12;
        V.hidden = false; V.x = V.px = P.x + CLD + 2; V.y = 0; V.flip = true; pose(V, 'parry', 1); pose(P, 'lock', 0); o.eyes = want.eyes = 3; black(0); look(V.x); silhouette(46); sfx('eye_open', 0.7); sfx('bell', 0.7); sfx('clang', 1.3); spark(P.x + 20, -28, 14, -PI / 2, 5, 230); E.hitStop(0.1); shake(3); yield 0.62;
        play(V, 'thrust', 0.1); ring(P.x + 18, -22, 40, 1, 0.24, 23, 4); sfx('shove'); go(P, 54, 0.3, eOut); play(P, 'skid'); P.skid = 0.3; hop(V, 126, 22, 0.34); V.land = 'land'; yield 0.38; want.eyes = was; sfx('eye_shut'); play(P, 'idle'); cam.zf = 0; yield 0.3;
      },
      // The turning point. Both of them go up in front of it, and the cut that was meant for the other goes across its face.
      // It shuts its eyes. Then the shadow comes, and the one that opens again is not the same eye.
      turning: function* () {
        var d = V.x < P.x ? -1 : 1, m = 90, i;
        facing(); both('land', 0.12); cam.zf = 1; cam.hold = m; yield 0.12; both('leap', 0.14); P.trail = V.trail = 0.5; puff(P.x, 0, true); puff(V.x, 0, true); pair(m, d * 21, 0.24); lift(P, -70, 0.24); lift(V, -70, 0.24); look(m); wide(2); yield 0.15; cut(P, 'strike', 0.1); cut(V, 'strike', 0.1); yield 0.1;
        silhouette(40); o.cutD = d; o.cut = 1; sfx('clang', 0.7); sfx('screen_cut', 0.6); spark(m, -94, 24, -PI / 2, 6, 300); ring(m, -92, 70, 1, 0.3, 23, 5); shake(6); E.hitStop(0.14); yield 0.04;
        both('launch', 0.3); pair(m, d * 50, 0.46, eOut); lift(P, -36, 0.24, eLin); lift(V, -36, 0.24, eLin); P.trail = V.trail = 0; o.eyes = want.eyes = 0; sfx('eye_shut', 0.5); E.tween(o, 'cut', 0.3, 0.7); yield 0.24; lift(P, 0, 0.18, eIn); lift(V, 0, 0.18, eIn); P.land = V.land = 'kneel'; yield 0.24;      // in two halves: a fall in one piece would hide the wound behind speed bars
         dark(0.6); yield 0.5;                  // it has closed its eyes, and it is quiet
        dark(0); sfx('eclipse'); E.tween(o, 'cut', 0, 0.5); E.tween(o, 'turn', 1, 0.9); yield 0.8; shake(4); ring(m, 0, 130, 0.22, 0.6, 19, 5); for (i = 0; i < 4; i++) burst('ember', m + (i - 1.5) * 36, -4, 4, -PI / 2, 1.4, 2);
        want.eyes = Math.max(1, C.view().eyes); wide(1); look(P.x); sfx('eye_open', 0.7); yield 0.24; play(V, 'rise', 0.3); play(P, 'rise', 0.3); facing(); yield 0.34; cam.hold = null; cam.zf = 0;
      },
      // Killed the room's own way. d: the side the Rival stands on.
      sig: function* (d) {                    // one cut, through it and through what is watching
        play(P, 'land', 0.12); yield 0.12; play(P, 'leap', 0.12); P.trail = 0.6; go(P, V.x - d * 30, 0.26); lift(P, -64, 0.26); cam.zf = 1; yield 0.24; silhouette(70); want.eyes = 3; o.eyes = 3; E.timeScale = 0.25; yield 0.12; E.timeScale = 1;
        cut(P, 'strike', 0.06); go(P, V.x + d * 40, 0.12, eIn); lift(P, 0, 0.12, eIn); yield 0.06; line(V.x - d * 90, -150, V.x + d * 50, 6, 8, 0.6, 19); o.cutD = d; o.cut = 1; E.tween(o, 'cut', 0.3, 1.6); sfx('final_blow'); E.hitStop(0.26); shake(6); V.white = 40; V.hurt = 0.3; yield 0.05;
        sfx('eye_shut'); sfx('eclipse', 1.3); E.flash(19, 0.2); want.eyes = 0; E.tween(o, 'end', 1, 0.5); blood(V.x, -26, 18, -Math.PI / 2); yield* slowmo(0.3, 0.5); play(P, 'land', 0.2); yield 0.2;
      },
      // Whatever kills it here is seen on the moon as well.
      plain: function* (d) {
        cam.zf = 1; wide(1); yield 0.08; o.cutD = d; o.cut = 1; E.tween(o, 'cut', 0.35, 0.8); E.flash(19, 0.1); sfx('screen_cut', 0.6); sfx('eye_shut', 0.7); shake(4); want.eyes = 0; silhouette(34); yield 0.6;
      },
      // It is done with you. The eye takes one more look, and closes.
      defeat: function* () {
        var d = P.x < V.x ? -1 : 1, i;
        reset(); st.top = 'r'; cam.zf = 1; cam.hold = 90; cam.fast = 4; want.eyes = 3; wide(3); look(P.x); play(P, 'stagger'); yield* slowmo(0.4, 0.4); play(P, 'kneel', 0.24); yield 0.24;
        shut(1); yield 0.14; halt(V); V.x = V.px = edge(P.x + d * 40); V.flip = d < 0; pose(V, 'iai', 1); shut(0); o.eyes = 3; silhouette(200); line(P.x - d * 120, -16, P.x + d * 120, -30, 6, 0.3); sfx('screen_cut', 0.7); shake(4); E.hitStop(0.12); yield 0.2; play(P, 'death');
        for (i = 0; i < 5; i++) { burst('ember', P.x + (i - 2) * 5, -8, 3, -PI / 2, 1, 1.4); if (i === 1) play(V, 'rise', 0.3); look(P.x); yield 0.09; }
        want.eyes = 1; play(V, 'idle'); for (i = 0; i < 30; i++) { look(P.x); if (i === 8) E.tween(want, 'eyes', 0, 0.4); if (i === 6) sfx('eye_shut', 0.4); yield 0.02; } o.eyes = want.eyes = 0; black(0.4); yield 0.08; black(0.8); yield 0.08;
      }
    };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
