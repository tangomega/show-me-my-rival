// SHOW ME MY RIVAL — how two of the six rooms move: vespers and leak (ROOMS.md §5). Not a scene. _trials.js calls these;
// the shared swordplay is R.Stage (_stage7.js). C is what the scene lends: the stage, its kit, both actors, the arena's options.
(function (R) {
  'use strict';

  var M = R.RoomMoves = R.RoomMoves || {}, PI = Math.PI;

  M.vespers = function (C) {
    var st = C.st, k = C.k, P = C.P, V = C.V, o = C.o, E = C.E, sfx = C.sfx;
    var play = k.play, cut = k.cut, go = k.go, lift = k.lift, hop = k.hop, ring = k.ring, spark = k.spark, blow = k.blow, settle = k.settle,
      arc = k.arc, face = k.face, puff = k.puff, shake = k.shake, line = k.line, fire = k.fire, apart = k.apart, tink = k.tink, kick = k.kick, cam = st.cam;
    function snd(n, p, v) { sfx(n, { pitch: p, vol: v === undefined ? 1 : v }); }
    var B = 90, RIM = -62, ROPE = 52, NOTE = [1, 1.189, 1.498];       // the bell hangs over x 90; its rim; its ropes either side
    st.anchor = B;                            // whatever happens, they come back to stand under it
    // Something strikes the bell: it lights, tolls and swings away in direction d.
    function toll(c, pow, d, y) {
      o.hitAt = st.clock; o.hitP = Math.min(1, pow); o.hitD = d; o.flash = 1; E.tween(o, 'flash', 0, 0.3);
      snd('big_bell', typeof c === 'number' ? c : NOTE[c.o.beat || 0]);
      ring(B, y || RIM, 60 + 60 * pow, 0.8, 0.5, 22, 4); if (pow >= 1) ring(B, y || RIM, 150, 0.8, 0.8, 21, 3);
      shake(1 + 2 * pow); k.burst('ember', B, y || RIM, 4 + Math.round(5 * pow), PI / 2, 3);
    }
    function under(z) { cam.hold = B; cam.zf = z || 1; cam.fast = 9; }
    function up(a, x, y, t) { play(a, 'leap', t * 0.7); a.trail = t + 0.1; puff(a.x, 0, true); go(a, x, t); lift(a, y, t); }
    return {
      enter: function* () {                   // the rule before a word of it: one lamp, two lamps, the bell, and three blows out of it
        var i, X = [B - 32, B - 40, B - 50], C3 = [19, 28, 30], cl = ['strike', 'slash2', 'thrust'];
        under(1); V.x = V.px = B; V.y = -18; V.hidden = true; V.flip = true; o.count = 0; o.hush = true; P.x = P.px = B - 32; yield 0.45;
        o.count = 1; snd('tick_low', 0.8); k.puff(P.x, 0, false); yield 0.55;
        o.count = 2; snd('tick_low', 1); play(P, 'tell_G', 0.24, 0, 2); yield 0.55;
        o.count = 0; snd('tick_low', 0.5); yield 0.22;                    // both go out. It has been inside it the whole time
        o.hush = false; toll(NOTE[0], 1, -1); V.hidden = false; play(V, 'fall'); V.trail = 0.3; lift(V, 0, 0.14, k.eIn); V.land = 'land'; yield 0.15;
        ring(B, 0, 70, 0.22, 0.4, 23, 4); shake(3); kick(0, 5); play(P, 'guard', 0.08, 0, 1); yield 0.12;
        for (i = 0; i < 3; i++) {
          cut(V, cl[i], 0.12); go(V, X[i] + 33, 0.12); yield 0.12;
          play(P, 'parry', 0.1); go(P, i < 2 ? X[i + 1] : B - 54, 0.16); if (i) toll(NOTE[i], 0.8, i & 1 ? 1 : -1); spark(P.x + 12, -30, 10, -PI / 2, 2.4, 220, C3[i], 23); snd('clash_s', 1 + i * 0.12);
          if (i === 0) line(V.x - 4, -62, P.x + 6, -8, 5, 0.2, C3[i]); else if (i === 1) line(V.x + 4, -10, P.x + 4, -48, 5, 0.2, C3[i]); else line(V.x + 8, -30, P.x - 6, -30, 5, 0.22, C3[i]);
          E.hitStop(0.05); yield 0.2;
        }
        P.skid = 0.2; play(V, 'leap', 0.12); hop(V, 124, 12, 0.26); V.land = 'land'; yield 0.36;
      },
      turning: function* () {                 // struck from both sides at once it cannot swing. It cracks; nothing, for a breath; then the wall goes, and the moon has the room
        var d = V.x < P.x ? -1 : 1, a = B - d * 38, b = B + d * 38; under(1);
        go(P, a, 0.16); go(V, b, 0.16); play(P, 'land', 0.1); play(V, 'land', 0.1); face(P, B); face(V, B); yield 0.16;
        up(P, a + d * 4, -44, 0.2); up(V, b - d * 4, -44, 0.2); yield 0.13; cut(P, 'strike', 0.09); cut(V, 'strike', 0.09); yield 0.09;
        o.hush = true; E.tween(o, 'turn', 0.12, 0.08); toll(NOTE[0] / 2, 1, d, -76); snd('clang', 0.6); spark(B - d * 26, -76, 14, d > 0 ? PI : 0, 1.6, 260); spark(B + d * 26, -76, 14, d > 0 ? 0 : PI, 1.6, 260); E.hitStop(0.12); yield 0.04;
        play(P, 'launch', 0.24); play(V, 'launch', 0.24); hop(P, B - d * 46, 6, 0.26); hop(V, B + d * 46, 6, 0.26); yield 0.27; play(P, 'kneel', 0.16); play(V, 'kneel', 0.16); puff(P.x, 0, true); puff(V.x, 0, true); yield 0.72;
        snd('tick_low', 0.6); E.tween(o, 'turn', 1, 0.95, 'lin'); yield 0.26;
        o.hush = false; toll(NOTE[2] / 2, 1, d); snd('door_burst', 0.8); shake(5); k.burst('shard', B, -100, 12, PI / 2, 2.6, 1.3); yield 0.3; play(P, 'rise', 0.4); play(V, 'rise', 0.4); yield 0.55;
      },
      sig: function* (d) {                    // driven under it, and up into it
        var s = V.x < B ? 1 : -1;
        if (Math.abs(V.x - B) < 14) s = d;
        under(1.15); st.top = 'p';
        if (s !== d) { k.dashTo(P, V.x - s * 30, 0.14); yield 0.15; } else { play(P, 'land', 0.1); yield 0.06; }
        play(P, 'dash'); P.flip = s < 0; go(P, V.x - s * 22, 0.06); yield 0.06;
        play(V, 'launch', 0.3); V.flip = s > 0; P.trail = V.trail = 0.3; snd('hit', 0.8); go(V, B, 0.18, k.eLin); go(P, B - s * 25, 0.18, k.eLin); hop(V, B, 5, 0.18); yield 0.18;
        cut(P, 'slash2', 0.07); P.skid = 0.2; cam.zf = 1; yield 0.07; arc(P, 1, 36, 1); puff(B, 0, true); E.hitStop(0.05); V.white = 30; play(V, 'launch', 0.16); V.trail = 0.4; lift(V, -74, 0.16); yield 0.16;
        V.white = 60; V.hurt = 0.3; toll(0.75, 1, s, -96); snd('final_blow', 1); k.silhouette(16); E.tween(o, 'end', 1, 0.6); spark(B, -96, 26, -PI / 2, 6, 300); shake(6); k.punch(0.1); E.hitStop(0.28); yield 0.03;
        k.blood(V.x, -96, 12, PI / 2); V.trail = 0.6; lift(V, -66, 0.3, k.eLin); yield* k.slowmo(0.28, 0.8); play(V, 'fall'); go(V, B + s * 6, 0.24); lift(V, 0, 0.24, k.eIn); V.land = 'tumble'; go(P, B - s * 40, 0.24); play(P, 'land', 0.24); yield 0.25;
        ring(V.x, 0, 90, 0.22, 0.5, 23, 5); shake(4); k.scar(V.x - 16, 32, s); toll(NOTE[1] / 2, 0.8, -s); yield 0.4;
      },
      plain: function* () {                   // the sword goes home; the bell says so
        play(P, 'sheathe', 0.34); yield 0.32; snd('clang', 1.5, 0.5); toll(NOTE[0], 0.5, P.x < B ? 1 : -1); V.hurt = 0.1; yield 0.4;
      },
      defeat: function* () {                  // it takes the rope, and rings you out
        var d = P.x < V.x ? 1 : -1, x = B + d * ROPE, i;
        k.reset(); st.top = 'r'; under(1); play(P, 'stagger', 0.4, 0, 3); go(P, B - d * 14, 0.4, k.eIO); k.dashTo(V, x, 0.24); yield 0.26; up(V, x, -46, 0.16); yield 0.2; play(V, 'air');
        for (i = 0; i < 3; i++) {
          lift(V, -14, 0.2, k.eIn); yield 0.18; toll(1 / NOTE[i], 1 - i * 0.1, i & 1 ? d : -d); kick(0, 5);
          if (i === 0) { play(P, 'kneel', 0.2); puff(P.x, 0, true); k.blood(P.x, -20, 5, PI / 2); }
          if (i === 1) { play(P, 'death'); k.burst('ash', P.x, -20, 16, -PI / 2, 2.2, 1.1); k.dark(0.35); }
          if (i === 2) k.dark(0.7);
          lift(V, -50, 0.44, k.eIO); yield 0.5;
        }
      },
      phrases: function (add) {
        add('S', 'rope', 'v', 'x', 'h', 0, 300, function* (c, A, L, d) {          // up the rope, across under the bell, and down on it
          var x = B - d * ROPE;
          under(1); play(A, 'dash'); face(A, x); A.trail = 0.2; go(A, x, 0.12); play(L, 'feint', 0.4, 0, 4); go(L, B + d * 26, 0.4, k.eIO); yield 0.1;
          up(A, x, -72, 0.15); yield 0.15; play(A, 'air'); A.flip = d < 0; lift(A, -54, 0.08); toll(c, 0.8, -d); yield 0.1;
          play(A, 'fall'); A.trail = 0.4; go(A, B - d * 4, 0.2, k.eIn); lift(A, 0, 0.2, k.eIn); yield 0.12; cut(A, 'strike', 0.08); yield 0.08; A.airborne = false;
          k.slash(A.x + d * 4, -32, 38, d > 0 ? 0.2 : PI - 0.2, d, 9, 1, 1); line(x, -74, L.x, -10, 4, 0.16); blow(c, 'slam', 36); go(A, A.x + d * 8, 0.2); yield* settle(c, 0.34);
        });
        add('S', 'tolled', 'v', 'x', 'h', 0, 300, function* (c, A, L, d) {        // cut upwards, into the bronze
          under(1); play(L, 'dash'); L.trail = 0.16; go(L, B + d * 2, 0.17, k.eIn); play(A, 'land', 0.1); go(A, B - d * 27, 0.17); yield 0.11; cut(A, 'slash2', 0.07); yield 0.07;
          arc(A, 1, 34, 1); snd('hit', 1.2); L.white = 30; E.hitStop(0.05); play(L, 'launch', 0.14); L.trail = 0.3; go(L, B, 0.14); lift(L, -70, 0.14); kick(0, -4); yield 0.14;
          toll(c, 1.1, d, -92); spark(B, -92, 16, PI / 2, 5, 260); blow(c, 'launch', 40, 4, d); if (!c.fatal) play(L, 'fall'); go(A, A.x - d * 8, 0.24); yield 0.12; play(A, 'land', 0.2); yield* settle(c, 0.34);
        });
        add('S', 'pendulum', 'v', 'x', 'q', 0, 300, function* (c, A, L, d) {      // hangs from the clapper and swings through
          under(1); play(L, 'feint', 0.3, 0, 3); go(L, B + d * 18, 0.26, k.eIO); up(A, B - d * 46, -44, 0.12); yield 0.12;
          toll(c, 0.6, d); cut(A, 'spin', 0.13); A.flip = d < 0; A.trail = 0.4; hop(A, B + d * 54, -26, 0.28, -34); yield 0.13;
          k.slash(B, -72, 50, PI / 2, -d, 9, 1, 1); blow(c, 'launch', 40, 18, -d); yield 0.14; play(A, 'fall'); lift(A, 0, 0.14, k.eIn); A.land = 'land'; yield 0.16; yield* settle(c, 0.12);
        });
        add('G', 'rung', 'v', 'x', 'q', 0, 300, function* (c, A, L, d) {          // its blade is sent up into the rim, and sings all the way down its arm
          under(1.12); play(A, 'dash', 0.1); go(A, B - d * 24, 0.1); yield 0.09; yield* k.rush(c, A, L, d, 0.14);
          play(A, 'parry', 0.1); tink(c, 8, 0.5); play(L, 'tell_S', 0.01, 3, 3); hop(L, L.x + d * 2, 8, 0.14); yield 0.06; toll(c, 0.7, d); spark(L.x - d * 6, RIM, 14, PI / 2, 3, 220); L.white = 20;
          yield 0.04; play(L, 'stagger', 0.2, 0, 2); for (var i = 0; i < 2; i++) { go(L, L.x + (i ? -3 : 3), 0.04); yield 0.045; }
          cut(A, 'thrust', 0.06); A.trail = 0.1; go(A, L.x - d * 26, 0.06, k.eIn); yield 0.06; line(A.x, k.bl(A), L.x + d * 24, k.bl(A) - 1, 3, 0.12); blow(c, 'skid', 46); yield* settle(c, 0.3);
        });
        add('G', 'swallowed', 'v', 'x', 'h', 0, 300, function* (c, A, L, d) {     // thrown up inside it. It rings. It falls out
          under(1); play(A, 'dash', 0.1); go(A, B - d * 20, 0.1); yield 0.09; yield* k.rush(c, A, L, d, 0.14);
          play(A, 'parry', 0.1); tink(c, 10, 0.8); play(L, 'launch', 0.12); L.trail = 0.2; go(L, B, 0.13); lift(L, -60, 0.14, k.eIn); yield 0.13;
          L.hidden = true; toll(c, 1.1, d); spark(B, RIM, 16, PI / 2, 4, 220); E.hitStop(0.05); play(A, 'tell_S', 0.16, 0, 3); go(A, B - d * 30, 0.16); yield 0.12; toll(c, 0.9, -d); yield 0.08;
          L.hidden = false; L.x = L.px = B; L.y = -58; play(L, 'fall'); lift(L, 0, 0.12, k.eIn); yield 0.05; cut(A, 'strike', 0.07); yield 0.07; arc(A, 0, 34, 1); blow(c, 'slam', 34, 0, d); yield* settle(c, 0.34);
        });
        add('F', 'underrim', 'v', 'x', '', 0, 300, function* (c, A, L, d) {       // its guard goes up and meets the bell. He goes under
          under(1.12); go(L, B + d * 8, 0.14); play(L, 'tell_S', 0.12, 0, 2); play(A, 'tell_S', 0.1, 1, 3); go(A, B - d * 36, 0.12); yield 0.13;
          toll(c, 0.7, d); spark(L.x, RIM, 14, PI / 2, 3, 230); L.white = 20; play(L, 'stagger', 0.24, 0, 1); play(A, 'dash'); A.trail = 0.3; A.skid = 0.3; go(A, B + d * 40, 0.24, k.eDash); snd('whoosh_f', 1); yield 0.2;
          A.flip = d > 0; cut(A, 'slash2', 0.07); yield 0.07; arc(A, 1, 32, 1); blow(c, 'launch', 40, 24, -d); yield* settle(c, 0.32);
        });
        add('F', 'overbell', 'v', 'x', 'h', 0, 300, function* (c, A, L, d) {      // round behind the bronze, and out of the other side
          under(1); k.brace(L, 0.3); go(L, B, 0.3, k.eIO); up(A, B - d * 40, -72, 0.16); yield 0.15; play(A, 'air'); snd('whoosh_f', 0.7); A.hidden = true; toll(c, 0.7, d); yield 0.07;
          line(B - d * 34, -94, B + d * 40, -94, 2, 0.14, A.tcol); yield 0.1; L.flip = !L.flip; A.hidden = false; A.x = A.px = B + d * 44; A.y = -74; A.flip = d > 0; play(A, 'fall'); A.trail = 0.3; yield 0.05;
          cut(A, 'strike', 0.12); go(A, B + d * 27, 0.12, k.eIn); lift(A, 0, 0.12, k.eIn); yield 0.12; A.airborne = false; k.slash(A.x - d * 6, -30, 36, d > 0 ? PI - 0.3 : 0.3, -d, 9, 1, 1); blow(c, 'launch', 44, 14, -d); yield* settle(c, 0.34);
        });
        add('SS', 'clapper', 'v', 'x', 'h', 0, 300, function* (c, A, L, d) {      // both go up for it, and both blades find the bell
          under(1); play(P, 'land', 0.06); play(V, 'land', 0.06); yield 0.05; up(P, B - d * 23, -44, 0.2); up(V, B + d * 23, -44, 0.2); yield 0.12; cut(P, 'strike', 0.08); cut(V, 'strike', 0.08); yield 0.08;
          tink(c, 18, 1.2, -78); toll(c, 1.1, Math.random() < 0.5 ? 1 : -1, -78); fire(c); yield 0.05; play(P, 'launch', 0.24); play(V, 'launch', 0.24); P.trail = V.trail = 0.3; hop(P, B - d * 56, 8, 0.28); hop(V, B + d * 56, 8, 0.28); P.land = V.land = 'skid'; yield 0.29;
          if (c.rup) apart(c, 10, 0.2); else { P.skid = V.skid = 0.3; go(P, P.x - d * 10, 0.24); go(V, V.x + d * 10, 0.24); } yield 0.24;
        });
        add('GG', 'between', 'v', 'x', '', 0, 300, function* (c, A, L, d) {       // two patient swords, and the bell loses its patience
          under(1.2); play(P, 'guard', 0.16, 0, 1); play(V, 'guard', 0.16, 0, 1); go(P, B - d * 20, 0.18, k.eIO); go(V, B + d * 20, 0.18, k.eIO); yield 0.19;
          tink(c, 5, 0.4, -36); play(P, 'lock'); play(V, 'lock'); go(P, P.x + d * 3, 0.16, k.eIO); go(V, V.x - d * 3, 0.16, k.eIO); yield 0.16; cam.zf = 1;
          toll(c, 1, d); fire(c); line(B, RIM, B, 0, 5, 0.16, 21); ring(B, 0, 80, 0.22, 0.4, 23, 4); puff(B, 0, true); apart(c, 40, 0.36); yield 0.32;
        });
        add('FF', 'tworopes', 'v', 'x', '', 0, 300, function* (c, A, L, d) {      // a rope each, and they change ropes in the air
          var a = B - d * ROPE, b = B + d * ROPE;
          under(1); up(P, a, -58, 0.17); up(V, b, -58, 0.17); face(P, a - d); face(V, b + d); yield 0.16; play(P, 'air'); play(V, 'air'); face(P, b); face(V, a); yield 0.05;
          cut(P, 'spin', 0.12); cut(V, 'thrust', 0.12); P.trail = V.trail = 0.3; hop(P, b, 14, 0.26, -44); hop(V, a, -22, 0.26, -44); yield 0.12;
          spark(B, -56, 16, -PI / 2, 6, 250); line(B - d * 40, -72, B + d * 40, -64, 3, 0.14, c.cp); line(B + d * 40, -36, B - d * 40, -44, 3, 0.14, c.cr); snd('clash_f', 1); toll(c, 0.8, d); E.hitStop(0.06); fire(c); yield 0.14;
          c.d = -d; play(P, 'fall'); play(V, 'fall'); lift(P, 0, 0.15, k.eIn); lift(V, 0, 0.15, k.eIn); P.land = V.land = 'land'; face(P); face(V); yield 0.17; if (c.rup) apart(c, 8, 0.2); yield 0.16;
        });
      }
    };
  };

  M.leak = function (C) {
    var st = C.st, k = C.k, P = C.P, V = C.V, o = C.o, want = C.want, E = C.E, sfx = C.sfx, art = (R.Art.ROOMS && R.Art.ROOMS.leak) || { level: function () { return 0; } }, ex = st.exchange;
    var play = k.play, cut = k.cut, go = k.go, lift = k.lift, hop = k.hop, ring = k.ring, spark = k.spark, blow = k.blow, settle = k.settle,
      arc = k.arc, face = k.face, puff = k.puff, shake = k.shake, line = k.line, fire = k.fire, apart = k.apart, tink = k.tink, kick = k.kick, cam = st.cam;
    function snd(n, p, v) { sfx(n, { pitch: p, vol: v === undefined ? 1 : v }); }
    var WV = [0, 1].map(function () { return { at: -9, x: 0, d: 1, n: 1 }; }), LONE = { who: '', mask: null, clip: 'idle', x: 0, flip: false, at: 0, a: 0.8 };
    st.anchor = 90; o.who = [P, V]; o.seen = C.view; o.hush = 0; o.sunk = [null, null]; o.lone = null; o.waves = WV; o.hand = 0; o.handX = 0;
    function sy() { return 2 - Math.round(art.level(o.water)); }                       // the height of the surface
    function wave(i, x, d, n) { var w = WV[i]; w.at = st.clock; w.x = x; w.d = d; w.n = Math.max(1, Math.min(3, Math.round(n))); }
    function splash(x, n, pow, dir) { spark(x, sy() - 1, n, dir === undefined ? -PI / 2 : dir, 1.1, pow || 200, 28, 10); }
    function ripple(x, r, col) { ring(x, sy(), r, 0.2, 0.6, col || 28, 2); }
    // The reflection of a, on its own from here: its body's is wiped off the water.
    function loose(a, clip, slot) {
      o.sunk[slot] = a; LONE.who = a.who; LONE.mask = a.mask; LONE.clip = clip; LONE.x = a.x; LONE.flip = a.flip; LONE.at = st.clock; LONE.a = 0.85; o.lone = LONE;
    }
    function mimic(clip) { LONE.clip = clip; LONE.at = st.clock; }
    function whole() { o.hush = 0; o.sunk[0] = o.sunk[1] = null; o.lone = null; P.mclip = V.mclip = null; o.hand = 0; }
    function sink(a, slot, y, t) { k.halt(a); o.sunk[slot] = a; play(a, 'kneel', 0.1); lift(a, y, t, k.eIn); a.airborne = false; splash(a.x, 12, 190); ripple(a.x, 44); snd('plash', 0.7); }
    function rise(a, t) { lift(a, 0, t); a.airborne = false; splash(a.x, 22, 270); ripple(a.x, 60, 10); snd('plash', 1.2); }
    // A blow takes the tide with it: the whole level leaves as one wave.
    function spill(t, x, d) {
      want.water = 0; E.tween(o, 'water', 0, 0.22, 'out'); wave(0, x - d * 16, d, t); if (t > 1.5) wave(1, x + d * 6, -d, t - 1);
      shake(1 + t * 1.5); kick(d * t * 2, t * 2); snd('plash', 1.05 - t * 0.17); if (t > 1.5) { snd('water_rise', 1.4); E.hitStop(0.03 * t); }
    }
    st.exchange = function* (res, x) {         // every phrase that is played here, the shared ones too, moves the water
      var hit, t;
      x = x || {}; hit = x.hit; t = x.tide !== undefined ? x.tide : res.winner ? Math.max(res.tensionBefore || 0, Math.round(o.water)) : 0;
      x.hit = function () {
        var L = res.winner === 'p' ? V : P, W = L === P ? V : P, m = (P.x + V.x) / 2;
        if (hit) hit();
        if (res.winner) { if (t > 0) spill(t, L.x, L.x < W.x ? -1 : 1); else { splash(L.x, 8, 170); ripple(L.x, 40); } }
        else { ripple(m, 70, 10); splash(m, 10, 200); }
      };
      yield* ex(res, x); whole();
    };
    return {
      enter: function* () {                   // only the water sees it come, and only the water strikes. Then the body stands up, and shows something else
        var i; V.x = V.px = 94; V.hidden = true; V.flip = true; cam.hold = 90; cam.zf = 1; loose(V, 'idle', 1); LONE.a = 1; LONE.x = 190; yield 0.35;
        for (i = 0; i < 4; i++) { E.tween(LONE, 'x', 166 - i * 24, 0.2, 'io'); ripple(LONE.x - 14, 26); snd('plash', 1 - i * 0.12, 0.6); if (i === 2) play(P, 'tell_G', 0.2, 0, 2); yield 0.24; }
        mimic('tell_S'); yield 0.4; mimic('strike'); yield 0.12;
        line(LONE.x - 4, 34, P.x, 3, 5, 0.22, 19); splash(P.x + 4, 16, 260); ripple(P.x, 50, 10); snd('clash_s', 0.6); snd('plash', 0.8); play(P, 'stagger', 0.3, 0, 2); go(P, 42, 0.3); P.skid = 0.3; shake(2); E.hitStop(0.07); yield 0.4;
        mimic('tell_S'); V.hidden = false; V.y = 56; play(V, 'tell_G', 0.4, 0, 2); ripple(V.x, 60, 10); lift(V, 0, 0.45, k.eIO); V.airborne = false; splash(V.x, 14, 180); snd('water_rise', 1.5); yield 0.45; play(P, 'land', 0.2); yield 0.75;      // guard above, strike below: one of them is true
        play(V, 'leap', 0.1); E.tween(LONE, 'x', 124, 0.26, 'io'); hop(V, 124, 8, 0.26); V.land = 'land'; go(P, 52, 0.26); yield 0.28; whole(); splash(V.x, 8, 150); yield 0.15;
      },
      turning: function* () {                 // both blades go into the light under the water. Every drop stops where it is. Then the picture turns, and they come down on what was the ceiling
        var d = V.x < P.x ? -1 : 1; cam.hold = 90; cam.zf = 1; go(P, 90 - d * 26, 0.18); go(V, 90 + d * 26, 0.18); face(P, 90); face(V, 90); play(P, 'dash'); play(V, 'dash'); yield 0.1; cut(P, 'strike', 0.1); cut(V, 'strike', 0.1); yield 0.1;
        line(90, -34, 90, 46, 5, 0.24, 28); splash(90, 24, 320); snd('plash', 0.5); snd('clang', 0.6); shake(3); E.hitStop(0.12); yield 0.22;
        o.hush = st.clock; play(P, 'launch', 0.7); play(V, 'launch', 0.7); lift(P, -40, 0.7, k.eIO); lift(V, -50, 0.7, k.eIO); yield 1.05;      // no sound, nothing moves but the two of them
        k.black(1); yield 0.07; o.hush = 0; st.flipY = true; o.turn = 1; k.black(0); snd('water_rise', 1); kick(0, 12); shake(4); E.flash(28, 0.12); snd('plash', 0.5);
        play(P, 'fall'); play(V, 'fall'); yield 0.08; lift(P, 0, 0.24, k.eIn); lift(V, 0, 0.28, k.eIn); P.land = V.land = 'land'; yield 0.29;
        splash(P.x, 14, 210); splash(V.x, 14, 210); ring(90, 2, 120, 0.2, 1, 31, 3); yield 0.35;
      },
      sig: function* (d) {                    // he cuts the water. The reflection falls first. Then the rest of it understands
        whole(); cam.hold = 90; cam.zf = 1.1; cam.fast = 8; want.water = 0; play(P, 'dash'); face(P, 90 - d * 24); P.trail = 0.2; go(P, 90 - d * 24, 0.2); play(V, 'rise', 0.24); go(V, 90 + d * 24, 0.24, k.eIO); yield 0.24;
        face(P); face(V); play(V, 'idle'); play(P, 'tell_S', 0.2, 0, 3); E.tween(o, 'end', 1, 0.3); yield 0.28; cut(P, 'strike', 0.06); yield 0.06;
        line(P.x + d * 12, -20, V.x + d * 12, 26, 4, 0.34, 28); snd('whoosh_s', 0.6); snd('plash', 0.6); splash(P.x + d * 22, 16, 240); k.punch(0.1); kick(0, 4); E.hitStop(0.14);
        loose(V, 'death', 0); ripple(V.x, 60, 10); yield 0.42; ripple(V.x, 34); play(P, 'land', 0.3); go(P, 90 - d * 30, 0.4); yield 0.3;
        k.silhouette(12); snd('final_blow', 1); V.white = 40; V.hurt = 0.2; shake(4); E.hitStop(0.16); k.blood(V.x, -24, 14, -PI / 2); play(V, 'death'); ripple(V.x, 110, 10); yield 0.3; ring(V.x, 2, 70, 0.2, 1, 19, 2); yield 0.5; o.lone = null;
      },
      plain: function* (d) {                  // red, spreading, until the water has none of it left to show
        cut(P, 'slash2', 0.07); yield 0.07; spark(P.x + d * 20, -20, 14, d > 0 ? -0.7 : PI + 0.7, 0.7, 260, 28, 19); snd('plash', 1.3);
        ring(V.x, 2, 40, 0.2, 0.7, 19, 3); yield 0.2; loose(V, 'death', 0); ring(V.x, 2, 80, 0.2, 0.9, 18, 3); yield 0.42;
      },
      defeat: function* () {                  // you go under. Your reflection does not. It walks through the light and stands under the Rival
        var d = P.x < V.x ? 1 : -1, i;
        k.reset(); whole(); st.top = 'r'; cam.hold = 90; cam.zf = 1.1; play(P, 'stagger', 0.3, 0, 3); go(P, 90 - d * 24, 0.36); play(V, 'dash', 0.2, 0, 1); go(V, 90 + d * 24, 0.36); yield 0.3; play(V, 'idle');
        loose(P, 'idle', 0); LONE.a = 1; play(P, 'kneel', 0.2); ripple(P.x, 40); snd('step', 0.5); yield 0.3;
        lift(P, 48, 0.7, k.eIn); P.airborne = false; for (i = 0; i < 3; i++) { ripple(P.x, 30 + i * 16, i === 1 ? 19 : 28); snd('plash', 0.8 - i * 0.12, 0.6); splash(P.x, 5, 110); yield 0.24; }
        P.hidden = true; play(V, 'tell_G', 0.5, 0, 2);
        for (i = 0; i < 4; i++) { E.tween(LONE, 'x', LONE.x + d * 12, 0.2, 'io'); snd('plash', 1.3, 0.4); if (i === 2) o.sunk[1] = V; yield 0.23; ripple(LONE.x, 20); }
        LONE.flip = V.flip; mimic('idle'); ripple(V.x, 50, 10); play(V, 'idle');
      },
      phrases: function (add) {
        add('S', 'firstcut', 'l', 'x', '', 0, 300, function* (c, A, L, d) {       // the reflection runs ahead and cuts; the body only signs for it
          play(L, 'feint', 0.4, 0, 3); go(L, L.x - d * 14, 0.36, k.eIO); play(A, 'tell_S', 0.24, 0, 3); L.mclip = null; yield 0.12;
          loose(A, 'dash', 0); E.tween(LONE, 'x', L.mx1 - d * 28, 0.13, 'in'); snd('whoosh_f', 0.6); yield 0.13; mimic('slash2'); yield 0.09;
          line(L.x - d * 34, 24, L.x + d * 26, 10, 3, 0.2, 28); ripple(L.x, 50, 10); snd('plash', 0.8); splash(L.x, 8, 150); L.mclip = 'launch'; play(L, 'stagger', 0.2, 0, 1); E.hitStop(0.05); yield 0.1;
          k.dashTo(A, L.x - d * k.HIT, 0.09, k.eIn); yield 0.05; cut(A, 'slash2', 0.05); yield 0.05; whole(); arc(A, 1, 34, 1); blow(c, 'skid', 44); yield* settle(c, 0.32);
        });
        add('S', 'furrow', 'l', 'x', 'h', 0, 300, function* (c, A, L, d) {        // the blade is dragged through the water until the water comes with it
          var i; play(A, 'dash', 0.3, 0, 0); go(A, A.x + d * 14, 0.3, k.eIO); play(L, 'feint', 0.4, 0, 3); go(L, 90 + d * 20, 0.4, k.eIO);
          for (i = 0; i < 4; i++) { splash(A.x - d * 26, 5 + i * 2, 120 + i * 40, d > 0 ? PI + 0.9 : -0.9); if (i & 1) snd('plash', 0.6 + i * 0.1, 0.5); yield 0.07; }
          play(A, 'dash'); A.trail = 0.2; go(A, L.mx1 - d * 29, 0.12, k.eIn); yield 0.05; cut(A, 'slash2', 0.07); yield 0.07;
          line(A.x - d * 40, sy(), L.x + d * 8, -44, 5, 0.16, 28); arc(A, 1, 38, 1); splash(L.x - d * 8, 26, 330); blow(c, 'launch', 50, 28); if (o.water < 0.6) wave(0, L.x - d * 10, d, 1); yield* settle(c, 0.36);
        });
        add('G', 'hand', 'l', 'x', 'h', 0, 300, function* (c, A, L, d) {          // the water under it stops. Its reflection stays, so it cannot go
          yield* k.rush(c, A, L, d, 0.18); play(A, 'parry', 0.12); tink(c, 10, 0.9); play(L, 'stagger', 0.2, 0, 1); go(L, L.x + d * 10, 0.1); yield 0.09;
          var x = o.handX = L.mx1; o.hand = 0.4; loose(L, 'guard', 1); LONE.x = x; LONE.a = 1; E.tween(o, 'hand', 1, 0.08, 'out'); snd('tick_low', 0.5); play(A, 'tell_S', 0.2, 0, 3); go(A, x - d * 34, 0.22, k.eIO); go(L, x + d * 13, 0.1); yield 0.1;
          line(L.x, -1, x, 8, 2, 0.14, 28); play(L, 'kneel', 0.1); go(L, x - d * 2, 0.07, k.eIn); snd('stone', 1.3, 0.6); E.hitStop(0.04); yield 0.1;
          cut(A, 'strike', 0.07); yield 0.07; o.hand = 0; o.lone = null; o.sunk[1] = null; splash(x, 14, 220); arc(A, 0, 36, 1); blow(c, 'launch', 48, 16); yield* settle(c, 0.34);
        });
        add('F', 'pulled', 'l', 'x', 'h', 0, 300, function* (c, A, L, d) {        // he goes under, and takes the floor from under it. He comes up behind it
          var m = (A.x + L.x) / 2; cam.hold = L.x + d * 8; cam.fast = 9; k.brace(L, 0.2); play(A, 'land', 0.06); yield 0.05; sink(A, 0, 50, 0.13); yield 0.1; ripple(m, 30); yield 0.07; A.hidden = true; ripple(L.x - d * 10, 36, 10); yield 0.07;
          sink(L, 1, 20, 0.13); play(L, 'stagger', 0.2, 0, 1); shake(2); yield 0.12; A.x = A.px = k.edge(L.x + d * 33); A.y = 46; A.hidden = false; A.flip = d > 0; play(A, 'air'); rise(A, 0.1); yield 0.08;
          cut(A, 'slash2', 0.08); yield 0.08; A.y = 0; o.sunk[0] = null; arc(A, 1, 36, 1); L.y = 0; splash(L.x, 18, 260); blow(c, 'launch', 42, 26, -d); o.sunk[1] = null; yield* settle(c, 0.34);
        });
        add('F', 'skim', 'l', 'x', 'q', 0, 300, function* (c, A, L, d) {          // flat along the surface, in under the guard and out of the other side
          k.brace(L); play(A, 'land', 0.08); yield 0.07; play(A, 'dash'); A.trail = 0.3; go(A, L.x + d * 31, 0.2, k.eDash); snd('plash', 1.5); yield 0.07; splash(L.x - d * 12, 16, 260, d > 0 ? -0.5 : PI + 0.5); yield 0.05; play(L, 'stagger', 0.16, 0, 1); splash(L.x + d * 14, 10, 200); yield 0.09;
          A.flip = d > 0; cut(A, 'spin', 0.07); yield 0.07; k.slash(A.x - d * 6, -16, 34, d > 0 ? PI : 0, -d, 8, 0.6, 1); blow(c, 'skid', 46, 0, -d); yield* settle(c, 0.32);
        });
        add('SS', 'wakewave', 'l', 'x', 'h', 0, 300, function* (c, A, L, d) {     // steel meets, and the water leaves in both directions
          play(P, 'tell_S', 0.16, 1, 3); play(V, 'tell_S', 0.16, 1, 3); go(P, P.x - d * 6, 0.16); go(V, V.x + d * 6, 0.16); yield 0.16; yield* k.meet(c, 0.13);
          var m = (P.x + V.x) / 2; tink(c, 18, 1.3); fire(c); wave(0, m + d * 14, d, 1 + o.water * 0.6); wave(1, m - d * 14, -d, 1 + o.water * 0.6); splash(m, 20, 320); ring(m, sy(), 130, 0.2, 0.7, 10, 3); snd('plash', 0.7); yield 0.03;
          apart(c, 52, 0.42); for (var i = 0; i < 4; i++) { splash(P.x + d * 8, 4, 130, d > 0 ? -0.7 : PI + 0.7); splash(V.x - d * 8, 4, 130, d > 0 ? PI + 0.7 : -0.7); yield 0.09; }
        });
        add('GG', 'below', 'l', 'x', '', 0, 300, function* (c, A, L, d) {         // neither of them moves. Their reflections do not wait
          var i, m = (P.x + V.x) / 2; cam.hold = m; go(P, m - d * 23, 0.2, k.eIO); go(V, m + d * 23, 0.2, k.eIO); play(P, 'tell_G', 0.2, 0, 2); play(V, 'tell_G', 0.2, 0, 2); P.mclip = V.mclip = 'tell_S'; k.dark(0.55); yield 0.22;
          for (i = 0; i < 2; i++) {
            play(P, 'guard', 0.2, 0, 1); play(V, 'guard', 0.2, 0, 1); P.mclip = V.mclip = i ? 'slash2' : 'strike'; yield i ? 0.12 : 0.19;
            ring(m, 20, 18 + i * 8, 0.28, 0.24, 10, 2); line(m - 24, 14 + i * 6, m + 24, 26 - i * 6, 3, 0.14, i ? c.cr : c.cp); ripple(m, 40 + i * 40, 10); snd('clash_s', 0.6 + i * 0.1); E.hitStop(0.05); shake(1.5 + i);
          }
          fire(c); k.dark(0); P.mclip = V.mclip = null; splash(m, 22, 300); wave(0, m + d * 8, d, 1); wave(1, m - d * 8, -d, 1); apart(c, 36, 0.36); yield 0.32;
        });
        add('FF', 'trade', 'l', 'x', '', 0, 300, function* (c, A, L, d) {         // both go under; each comes up where the other was
          var a = P.x, b = V.x, m = (a + b) / 2; cam.hold = m; play(P, 'land', 0.06); play(V, 'land', 0.06); yield 0.05; sink(P, 0, 50, 0.14); sink(V, 1, 50, 0.14); yield 0.14;
          P.hidden = V.hidden = true; ring(m - d * 16, sy(), 24, 0.24, 0.3, 28, 2); ring(m + d * 16, sy(), 24, 0.24, 0.3, 28, 2); yield 0.08; ripple(m, 60, 10); splash(m, 16, 260); snd('clash_f', 0.7); shake(2); fire(c); yield 0.09;
          P.x = P.px = b; V.x = V.px = a; c.d = -d; P.y = V.y = 46; P.hidden = V.hidden = false; face(P); face(V); play(P, 'air'); play(V, 'air'); rise(P, 0.12); rise(V, 0.12); yield 0.12; o.sunk[0] = o.sunk[1] = null; P.y = V.y = 0;
          cut(P, 'strike', 0.06); cut(V, 'strike', 0.06); yield 0.1; if (c.rup) apart(c, 12, 0.2); else { play(P, 'land', 0.16); play(V, 'land', 0.16); } yield 0.18;
        });
      }
    };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
