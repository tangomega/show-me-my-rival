// SHOW ME MY RIVAL - how a stage of the seventh fight opens, turns and ends (R.Present7). Not a scene: _altar.js asks it.
//   open(act)   the interface goes, the place shows its one impossible fact (ART7.md), and the name stands in the picture its own way
//   turn(act)   once, when he has lost half his health: the fact comes true a good step further
//   close(act)  after the finishing blow: what the place does with the dead man
// All three are generators in seconds for st.quick, so a tap cuts them short. They only move bodies, camera and st.opts:
// nothing here reads or changes a rule, and a page closed inside one loses nothing.
(function (R) {
  'use strict';

  var C1 = { align: 'center', shadow: 1 }, C2 = { align: 'center', scale: 2, shadow: 1 }, STEEL = 28, VIOLET = 30, BONE = 10;
  function hex(i) { return R.Pal.hex[i]; }

  // o: { S, L, st, sfx } as _altar.js has them
  function create(o) {
    var E = R.Engine, S = o.S, L = o.L, st = o.st, k = st.kit, P = st.p, V = st.r, sfx = o.sfx, api = {};
    var veil = 0, veilT = 0, title = null, flashT = 0, half = S.duel.r.hp * 2 <= S.duel.r.maxHp ? S.duel.phase : 0;

    function side() { return V.x < P.x ? -1 : 1; }            // where he stands, seen from you
    function stand() { k.face(P); k.face(V); k.play(P, 'idle'); k.play(V, 'idle'); }
    // They do not wait: a step, the other's step, the blades up, and never out of each other's eyes.
    function* prowl(sec) {
      var d = side(), i = 0, t = 0, a, b;
      while (t < sec - 0.05) {
        a = i & 1 ? V : P; b = a === P ? -d : d; k.play(a, i % 4 < 2 ? 'guard' : 'idle', 0.3, 0, i % 4 < 2 ? 1 : undefined); k.go(a, a.x + b * (i % 4 < 2 ? 6 : -6), 0.34, k.eIO); sfx('step', { pitch: 0.7 + (i & 1) * 0.12, vol: 0.4 }); k.puff(a.x, 0, false);
        i++; t += 0.42; yield 0.42;
      }
      stand();
    }
    // The place takes a step, and the drawing of a blow is in front of it: nobody sees it move.
    function jump(x, col) { st.opts.k = x; st.opts.flash = 1; flashT = 0.05; k.impact(2, 1, 1, col || 1); }
    function show(act, text, why, col) { title = { act: act, text: text, why: why, col: col, t: 0, out: 0 }; }
    function gone() { if (title) title.out = 0.001; }
    function music(x) { if (R.Audio && R.Audio.intensity) R.Audio.intensity(x); }
    function settle() { k.reset(); V.hidden = P.hidden = false; P.str = V.str = 0; k.black(0); k.dark(0); k.cam.hold = null; k.cam.zf = 0; k.cam.fast = 6; stand(); }

    // ---------------------------------------------------------------- how it opens
    // Where the first ending was a lie it is in your body from the first stage on, and you are in its. They come in as themselves,
    // it takes your looks, and for a moment there are two of you. Then you are left with its own.
    // wear(false) before they enter, wear(true, one) for one of them, wear(true) for both, whatever happened in between.
    var LOOK = ['who', 'mask', 'tcol'], worn = null;
    function dress(q, l) { for (var i = 0; i < 3; i++) q[LOOK[i]] = l[i]; k.play(q, 'idle'); }
    function look(q) { return LOOK.map(function (n) { return q[n]; }); }
    api.wear = function (on, one) {
      if (!on) { if (!worn) { worn = { p: look(P), r: look(V) }; dress(P, worn.r); dress(V, worn.p); } return; }
      if (!worn) return;
      if (one !== P) dress(V, worn.r); if (one !== V) dress(P, worn.p); if (one !== V) worn = null;
    };
    function* skins() {
      k.cam.fast = 3; k.cam.zf = 1.3; stand(); k.cam.hold = V.x; yield 0.7;
      k.play(V, 'bow', 0.6, 0, 2); sfx('bow'); yield 0.55; jump(1, BONE); sfx('mind', { pitch: 0.6 }); api.wear(true, V); V.white = 200; k.shake(2); yield 0.4; jump(0);      // it bows in red, and gets up as you
      k.cam.zf = 1; k.cam.hold = (P.x + V.x) / 2; k.play(P, 'guard', 0.3); k.play(V, 'guard', 0.3); yield 1;                    // two of you
      k.cam.zf = 1.3; k.cam.hold = P.x; yield 0.45; jump(1, BONE); sfx('bell_far'); api.wear(true, P); P.white = 200; k.pose(P, 'kneel', 1); k.shake(3); yield 0.5; jump(0); k.play(P, 'rise', 0.4); yield 0.7;      // and you are what is left
      k.cam.zf = 1; k.cam.hold = 90; stand(); yield 0.3;
    }
    var OPEN = {
      1: function* () {                        // you have come late: they all look round, once. Then they never did
        if (worn) { yield* skins(); return; }
        k.cam.fast = 2; k.cam.zf = 1; k.cam.hold = 90; yield* prowl(1.2);
        jump(1); music(0); k.pose(P, 'guard', 1); k.cam.zf = 1.3; yield 0.9;
        jump(0); sfx('tick', { pitch: 0.5 }); k.cam.zf = 1; yield* prowl(0.8);
      },
      2: function* () {                        // the end comes first, and then it all goes back to where it starts
        var d = side(), a = P.x, b = V.x, m = (a + b) / 2;
        jump(1, STEEL); P.x = P.px = m - d * 14; V.x = V.px = m + d * 14; k.pose(P, 'thrust', 1); k.pose(V, 'hit', 1); k.cam.hold = m; k.cam.zf = 1.3; k.cam.fast = 3; sfx('thunder'); k.go(P, P.x + d * 4, 1, k.eOut); k.go(V, V.x + d * 6, 1, k.eOut); yield 1;
        var L3 = [['strike', 'stagger', 26, 0.66], ['tell_S', 'guard', 44, 0.4], ['dash', 'dash', 58, 0.15]], i;
        for (i = 0; i < 3; i++) { jump(L3[i][3], STEEL); sfx('whoosh_f', { pitch: 1.5 - i * 0.3 }); k.pose(P, L3[i][0], 1); k.pose(V, L3[i][1], 1); P.x = P.px = m - d * L3[i][2] / 2; V.x = V.px = m + d * L3[i][2] / 2; yield 0.34 - i * 0.06; }
        jump(0, STEEL); P.x = P.px = a; V.x = V.px = b; stand(); k.cam.zf = 0.9; yield 0.8;
      },
      3: function* () {                        // three stances, alone in the dark; the hole is always one behind, and nearer
        var M = ['S', 'G', 'F'], i;
        V.hidden = true; k.cam.hold = P.x + side() * 20; k.cam.zf = 1; k.cam.fast = 2; k.play(P, 'idle'); yield 0.45;
        for (i = 0; i < 3; i++) { k.play(P, 'tell_' + M[i], 0.24); sfx('step', { pitch: 1.1 - i * 0.12 }); k.go(P, P.x - side() * 5, 0.3, k.eIO); yield 0.46; jump([0.18, 0.36, 0.52][i], VIOLET); st.opts.last = M[i]; sfx('mind', { pitch: 0.9 - i * 0.12, vol: 0.5 }); yield 0.32; }
        k.play(P, 'idle'); yield 0.2; jump(0, VIOLET); st.opts.last = null; V.hidden = false; k.play(V, 'idle'); yield 0.5;
      },
      4: function* () {                        // nobody moves; both draw, and it is one movement
        k.cam.hold = 90; k.cam.zf = 0.9; k.cam.fast = 1.6; stand(); yield* prowl(1.3);
        k.play(P, 'bow', 1); k.play(V, 'bow', 1); k.ring(P.x, 3, 40, 0.2, 1.2, STEEL, 2); k.ring(V.x, 3, 40, 0.2, 1.2, STEEL, 2); sfx('bow'); yield 1.1; k.play(P, 'tell_S', 0.3, 0, 3); k.play(V, 'tell_S', 0.3, 0, 3); k.cam.zf = 1.25; yield 0.45; stand(); yield 0.2;
      },
      5: function* () {                        // the first swing makes no sound; the second presses both of you down
        k.cam.hold = 90; k.cam.zf = 0.9; k.cam.fast = 2; stand(); music(0); yield* prowl(1.2);
        jump(0.2); sfx('toll'); k.shake(4); k.pose(P, 'kneel', 1); k.pose(V, 'kneel', 1); k.puff(P.x, 0, true); k.puff(V.x, 0, true); yield 0.6; k.play(P, 'rise', 0.4); k.play(V, 'rise', 0.4); yield 0.45; jump(0); yield* prowl(0.8);
      },
      6: function* () {                        // he bows, and something has you bow as well
        k.cam.hold = 90; k.cam.zf = 1; k.cam.fast = 2; stand(); yield 0.7; k.play(V, 'bow', 0.5, 0, 2); sfx('bow'); yield 0.7;
        P.str = 1.5; sfx('yank'); k.play(P, 'launch', 0.3, 0, 0); k.lift(P, -7, 0.12); yield 0.4; k.lift(P, 0, 0.2); k.play(P, 'bow', 0.5, 0, 2); yield 0.9; sfx('yank', { pitch: 1.3 }); P.str = 0; k.play(P, 'land', 0.2); k.play(V, 'idle'); yield 0.6;
      },
      7: function* () {                        // everything in the hall is calm but the two of you
        k.cam.hold = 90; k.cam.zf = 0.9; k.cam.fast = 1.5; stand(); music(0); yield* prowl(1.2); k.face(P); P.flip = !P.flip; sfx('step', { vol: 0.5 }); yield 0.6; jump(0.6); sfx('tick', { pitch: 0.6 }); yield 0.7; k.face(P); jump(0); yield 0.4;
      }
    };

    // ---------------------------------------------------------------- how it turns, at half of his health
    var TURN = {
      1: function* () {                        // he turns his back on you and walks off. You run at it. He does not even look
        var d = side(); k.face(P); k.cam.hold = (P.x + V.x) / 2; k.cam.zf = 1.1; k.cam.fast = 3; V.flip = !V.flip; yield 0.16; k.walk(V, V.x + d * 22); yield 0.42;
        k.play(P, 'dash', 0.16); P.trail = 0.2; k.go(P, V.x - d * 8, 0.2, k.eIn); sfx('whoosh_s'); yield 0.14; k.cut(P, 'strike', 0.08); k.play(V, 'parry', 0.12); yield 0.06; V.flip = d > 0; k.spark((P.x + V.x) / 2, -30, 14, d > 0 ? Math.PI : 0, 1.4, 240); sfx('clash_s', { pitch: 0.7 }); jump(1); k.shake(4); yield 0.12;
        k.play(P, 'launch', 0.3); k.go(P, P.x - d * 44, 0.36, k.eOut); k.lift(P, -20, 0.16); yield 0.18; k.lift(P, 0, 0.16, k.eIn); yield 0.16; k.play(P, 'land', 0.2); P.skid = 0.2; k.puff(P.x, 0, true); sfx('bell_far'); yield 0.3;
        k.face(V); k.play(V, 'bow', 0.4, 0, 1); sfx('bow'); k.dark(0.4); yield 0.45; k.dark(0); k.ring(V.x, 0, 90, 0.22, 0.7, 11, 5); k.shake(2);
      },
      2: function* () { k.ts(0.2); sfx('thunder'); k.pose(P, 'guard', 1); yield 0.16; k.ts(1); jump(0.75, STEEL); k.shake(5); k.cam.zf = 0.9; k.cam.hold = 90; k.burst('shard', 90, -110, 16, Math.PI / 2, 5, 1); k.lift(P, -34, 0.24); k.lift(V, -34, 0.24); k.play(P, 'launch', 0.3); k.play(V, 'launch', 0.3); yield 0.26; k.cut(V, 'spin', 0.1); k.cut(P, 'spin', 0.1); yield 0.08; k.arc(V, 0, 28, 0); k.arc(P, 1, 26, 0); sfx('clash_s', { pitch: 1.2 }); k.lift(P, 0, 0.18, k.eIn); k.lift(V, 0, 0.18, k.eIn); yield 0.18; k.play(P, 'land', 0.2); k.play(V, 'land', 0.2); k.puff(P.x, 0, true); k.puff(V.x, 0, true); k.shake(3); yield 0.3; },
      3: function* () {                        // for a moment it is you who has been cut out
        var i, C = ['tell_S', 'tell_G', 'tell_F'];
        k.cam.hold = (P.x + V.x) / 2; k.cam.zf = 1.2; P.white = 1500; sfx('mind', { pitch: 0.4 }); k.shake(2); yield 0.4;
        for (i = 0; i < 3; i++) { k.play(V, C[i], 0.18); st.opts.last = 'SGF'.charAt(i); sfx('whoosh_f', { pitch: 1.4 - i * 0.2, vol: 0.5 }); yield 0.34; }
        jump(0.7, VIOLET); P.white = 0; yield 0.4;
      },
      4: function* () {                        // they walk past each other, as people do who have nothing left to settle, and stop
        var a = P.x, b = V.x, d = side(), t; k.cam.hold = 90; k.cam.zf = 0.95; k.cam.fast = 2; k.face(P); k.face(V); k.dark(0.3); sfx('tick', { pitch: 0.4 });
        k.play(P, 'walk'); k.play(V, 'walk'); t = Math.max(0.7, Math.min(1.8, Math.abs(b - a) / 46)); k.go(P, b, t, k.eLin); k.go(V, a, t, k.eLin); k.ring(a, 3, 34, 0.2, 1, BONE, 2); k.ring(b, 3, 34, 0.2, 1, BONE, 2); yield t / 2; jump(0.8, STEEL); k.silhouette(40); sfx('bell_far'); yield t / 2;
        k.play(P, 'idle', 0.1); k.play(V, 'idle', 0.1); yield 0.3; k.cut(P, 'spin', 0.1); k.cut(V, 'spin', 0.1); P.flip = d > 0; V.flip = d < 0; yield 0.1; k.dark(0); k.ring(90, 3, 130, 0.2, 1.4, BONE, 3); yield 0.2;
      },
      5: function* () { music(0); stand(); k.cam.hold = 90; k.cam.zf = 0.9; k.cam.fast = 2; yield 0.5; jump(0.75, 22); sfx('toll'); k.shake(6); k.kick(0, 8); k.play(P, 'launch', 0.3); k.play(V, 'launch', 0.3); k.lift(P, -30, 0.2); k.lift(V, -30, 0.2); yield 0.4; k.lift(P, 0, 0.18, k.eIn); k.lift(V, 0, 0.18, k.eIn); yield 0.2; k.play(P, 'land', 0.3); k.play(V, 'land', 0.3); k.shake(2); yield 0.4; },
      6: function* () {                        // his hand goes up, and yours does
        var i, C = ['tell_S', 'tell_G', 'tell_F'];
        k.cam.hold = 90; k.cam.zf = 1; stand(); P.str = 1.6; for (i = 0; i < 3; i++) { sfx('yank', { pitch: 0.9 + i * 0.15 }); k.play(V, C[i], 0.16); k.play(P, C[i], 0.16); yield 0.42; } jump(0.72); P.str = 0; k.play(P, 'land', 0.2); k.shake(3); yield 0.5;
      },
      7: function* () {                        // he does as you do, late; then with you; then before you
        var C = ['strike', 'parry', 'spin'], W = [0.3, 0.12, -0.2], i, a, b; k.cam.hold = 90; k.cam.zf = 1; stand();
        for (i = 0; i < 3; i++) { a = W[i] < 0 ? V : P; b = a === P ? V : P; k.cut(a, C[i], 0.14); sfx('whoosh_f', { pitch: 1.1 - i * 0.1, vol: 0.5 }); yield Math.abs(W[i]); k.cut(b, C[i], 0.14); sfx('whoosh_f', { pitch: 0.8 - i * 0.1, vol: 0.4 }); if (i === 2) { jump(0.7); sfx('crack'); } yield 0.36; }
        k.play(P, 'land', 0.2); yield 0.12;
      }
    };

    // ---------------------------------------------------------------- how it ends, after the finishing blow
    var CLOSE = {
      1: function* () {                        // he gets up for one more blow, and it goes past you. They all look
        var d = side(); k.cam.hold = (P.x + V.x) / 2; k.cam.zf = 1.2; k.cam.fast = 3; k.face(P); k.face(V); k.play(V, 'rise', 0.4); yield 0.42; k.play(V, 'strike', 0.34); k.go(V, P.x + d * 26, 0.3, k.eIn); yield 0.24;
        k.play(P, 'dash', 0.14); k.go(P, V.x + d * 22, 0.18, k.eIO); sfx('whoosh_s'); yield 0.2; k.face(P); k.play(V, 'stagger', 0.4); k.go(V, V.x - d * 10, 0.4, k.eOut); yield 0.36;
        jump(1); sfx('bell_far'); k.play(V, 'death', 0.8); k.cam.zf = 1; yield 0.7; k.puff(V.x, 0, true); k.play(P, 'bow', 0.5, 0, 2); yield 0.7;
      },
      2: function* () {                        // the picture it opened with
        var d = side(), m = (P.x + V.x) / 2;
        jump(1, STEEL); P.x = P.px = m - d * 14; V.x = V.px = m + d * 14; k.face(P); k.face(V); k.pose(P, 'thrust', 1); k.pose(V, 'hit', 1); k.cam.hold = m; k.cam.zf = 1.3; k.cam.fast = 3; sfx('thunder'); k.go(P, P.x + d * 5, 0.6, k.eOut); k.go(V, V.x + d * 8, 0.6, k.eOut); yield 0.6;
        k.cut(P, 'slash2', 0.09); k.go(P, P.x - d * 16, 0.2, k.eOut); yield 0.09; k.arc(P, 1, 30, 1); k.spark(V.x, -26, 12, d > 0 ? 0 : Math.PI, 1.4, 240); sfx('hit', { pitch: 0.7 }); k.play(V, 'stagger', 0.4); k.go(V, V.x + d * 12, 0.36, k.eOut); yield 0.3;
        jump(0.6, STEEL); sfx('whoosh_f', { pitch: 0.5 }); k.shake(4); k.cam.zf = 1; k.play(V, 'launch', 0.4); V.trail = 0.4; k.go(V, V.x + d * 26, 0.4, k.eOut); k.lift(V, -58, 0.22); yield 0.24; k.lift(V, 0, 0.2, k.eIn); yield 0.2; k.play(V, 'tumble', 0.3); k.ring(V.x, 0, 80, 0.22, 0.5, 28, 5); k.puff(V.x, 0, true); k.shake(3); yield 0.3;      // the wave takes him along
      },
      3: function* () { k.cam.hold = V.x; k.cam.zf = 1.2; k.cam.fast = 2; V.white = 1600; sfx('mind', { pitch: 0.5 }); k.play(V, 'stagger', 0.8); k.go(V, V.x + side() * 16, 0.7, k.eIO); yield 0.7; jump(1, VIOLET); V.hidden = true; sfx('tick', { pitch: 0.5 }); k.cut(P, 'slash2', 0.12); k.go(P, P.x + side() * 14, 0.24, k.eOut); yield 0.12; k.arc(P, 1, 28, 0); yield 0.2; P.flip = !P.flip; k.play(P, 'guard', 0.2); yield 0.4; },
      5: function* () { var i; k.cam.hold = 90; k.cam.zf = 0.9; k.cam.fast = 2; for (i = 0; i < 3; i++) { if (i < 2) sfx('toll', { pitch: 1 - i * 0.2, vol: 1 - i * 0.4 }); jump(1, 22); k.shake(4 - i * 2); if (i < 2) { k.play(V, 'stagger', 0.5); k.go(V, V.x + side() * 9, 0.4, k.eOut); k.play(P, 'guard', 0.4); } else k.play(V, 'death', 0.6); yield 0.62; } },
      6: function* () {                        // his strings are cut. So are yours; and yet you get up
        k.cam.hold = 90; k.cam.zf = 1; k.cam.fast = 2; V.str = 0.8; sfx('yank'); yield 0.3; V.str = 0; k.play(V, 'death', 0.5); sfx('clank', { pitch: 0.7 }); yield 0.42; jump(1); k.pose(P, 'kneel', 1); k.puff(P.x, 0, true); sfx('step', { pitch: 0.5 }); yield 0.45; P.str = 1.2; sfx('yank', { pitch: 1.3 }); k.play(P, 'launch', 0.3); k.lift(P, -16, 0.16); yield 0.26; P.str = 0; k.lift(P, 0, 0.14, k.eIn); yield 0.14; k.play(P, 'land', 0.24); k.shake(2); k.go(P, V.x - side() * 34, 0.5, k.eIO); yield 0.45;
      },
      7: function* () { k.cam.hold = 90; k.cam.zf = 0.9; k.cam.fast = 1.6; V.white = 60; k.burst('shard', V.x, -26, 26, -Math.PI / 2, 4, 1.4); sfx('glass_storm'); V.hidden = true; yield 0.3; jump(1);
        for (var i = 0, d = side(); i < 4; i++) {          // he comes out of one mirror after another, and goes to pieces each time. Not the fourth
          d = -d; k.pane(P.x + d * 44, 0.4); k.halt(V); V.x = V.px = P.x + d * 44; V.y = 0; V.hidden = false; V.white = 40; k.face(V); k.cut(V, i & 1 ? 'slash2' : 'strike', 0.12); k.go(V, P.x + d * 30, 0.12, k.eIn); yield 0.08; k.face(P); k.cut(P, i & 1 ? 'strike' : 'slash2', 0.08); k.go(P, P.x + d * 5, 0.1); yield 0.07; k.arc(P, i & 1, 28, i === 3); sfx('glass_storm', { pitch: 1 + i * 0.12, vol: 0.6 }); k.shake(2 + i);
          if (i < 3) { k.burst('shard', V.x, -26, 14, d > 0 ? 0 : Math.PI, 2, 1.2); V.hidden = true; yield 0.17 - i * 0.03; }
        }
        k.play(V, 'stagger', 0.4); k.go(V, V.x + d * 16, 0.4, k.eOut); yield 0.42; k.play(V, 'kneel', 0.3); k.play(P, 'land', 0.2); yield 0.4;
      }
    };

    function* run(f) { S.bub = null; k.reset(); st.busy = true; yield* f(); st.busy = false; settle(); }
    api.open = function* (act, text, why, col) {
      if (!OPEN[act]) return;
      veilT = 1; show(act, text, why, col); yield* run(OPEN[act]); gone(); veilT = 0; st.opts.k = 0; st.opts.last = null; music(0.3);
    };
    api.turn = function* (act) { if (TURN[act]) yield* run(TURN[act]); };
    api.close = function* (act) { if (!CLOSE[act]) return; veilT = 1; S.bub = null; k.cam.fast = 3; yield* CLOSE[act](); V.white = 0;
      if (V.hidden) { k.blink(V, V.x); k.play(V, 'kneel', 0.2); sfx('mind', { pitch: 0.7 }); yield 0.35; }      // he is not gone. He is never gone
      else if (act === 6) { V.str = 0.8; sfx('yank'); k.play(V, 'rise', 0.5); yield 0.5; V.str = 0; }
      veilT = 0; };
    // Has he just gone below half? Once a stage, and never between the blows of a string.
    api.due = function (duel, inString) { if (inString || duel.over || half === duel.phase || duel.r.hp * 2 > duel.r.maxHp) return false; half = duel.phase; return true; };

    api.update = function (dt) {
      veil += Math.max(-dt * 5, Math.min(dt * 5, veilT - veil));
      if (flashT > 0) { flashT -= dt; if (flashT <= 0) st.opts.flash = 0; }
      if (!title) return;
      title.t += dt; if (title.out) { title.out += dt; if (title.out > 0.4) title = null; }
    };

    // ---------------------------------------------------------------- the name, in the picture
    function put(g, s, x, y, col) { R.Font.draw(g, s, Math.round(x), Math.round(y), col, C2); }
    function flip(g, y, sx, sy) { g.save(); g.translate(90, Math.round(y)); g.scale(sx, sy); }
    function letters(g, s, y, col, f) {
      var w = R.Font.width(s, 2), x = 90 - w / 2, i, c, a;
      for (i = 0; i < s.length; i++) { c = s.charAt(i); a = R.Font.width(s.slice(0, i + 1), 2); f(c, i, x + a - R.Font.width(c, 2) / 2); }
    }
    var NAME = {
      1: function (g, s, y, t) { if (t > 0.6) put(g, s, 90, y, BONE); },
      2: function (g, s, y, t) { var n = Math.max(0, s.length - Math.max(0, Math.floor((t - 1.7) * 11))); letters(g, s, y, STEEL, function (c, i, x) { if (i < n) put(g, c, x, y, BONE); }); },      // written, and then not yet
      3: function (g, s, y, t) { letters(g, s, y, BONE, function (c, i, x) { if (c !== ' ' && (i % 3 !== 1 || t < 1.3 + i * 0.12)) put(g, c, x, y, BONE); }); },      // some of it is missing
      4: function (g, s, y, t) { if (t < 0.4) return; flip(g, (o.floor ? o.floor() : L.floorY) + 26, 1, -1); s = s.split(' MY '); for (var i = 0; i < s.length; i++) R.Font.draw(g, (i ? 'MY ' : '') + s[i], 0, -i * 18, STEEL, { align: 'center', scale: 2 }); g.restore(); },      // only in the water
      5: function (g, s, y, t) { flip(g, y + 14, -1, -1); R.Font.draw(g, s, Math.round(Math.sin(t * 2.2) * 5), 0, 21, C2); g.restore(); },      // upside down, by its foundations
      6: function (g, s, y, t) { letters(g, s, y, BONE, function (c, i, x) { var h = y - Math.max(0, 1 - Math.max(0, t - i * 0.09) * 3) * 60 + (i % 2 ? 2 : 0); if (c === ' ' || h < L.arenaY) return; g.fillStyle = hex(8); g.fillRect(Math.round(x), L.arenaY, 1, Math.round(h) - L.arenaY); put(g, c, x, h, BONE); }); },
      7: function (g, s, y, t) { flip(g, y, t < 1.4 || t > 2.5 ? -1 : 1, 1); R.Font.draw(g, s, 0, 0, BONE, C2); g.restore(); }
    };
    api.over = function (g) {
      var h;
      if (veil > 0.01 && !(o.wide && o.wide())) { g.fillStyle = hex(1); h = Math.ceil(L.arenaY * veil); g.fillRect(0, 0, 180, h); h = Math.ceil((E.H - L.bandY) * veil); g.fillRect(0, E.H - h, 180, h); }
      if (title && title.act !== 4 && o.wide && o.wide() && !(title.out > 0.2)) {      // the picture stops for a name: a band of nothing across it
        h = Math.round(Math.min(1, title.t * 5) * (title.why && title.t > 0.8 ? 30 : 17) * (title.out ? 1 - title.out * 5 : 1)); g.fillStyle = hex(1); g.fillRect(0, L.arenaY + 74 - 17, 180, 17 + h); g.fillStyle = hex(3); g.fillRect(0, L.arenaY + 74 + h, 180, 1);
      }
      if (title && NAME[title.act] && !(title.out && Math.floor(title.out * 20) & 1)) { NAME[title.act](g, title.text, L.arenaY + 26 + Math.round(40 * (o.wide ? o.wide() : 0)), title.t); if (title.act === 4 && title.why && title.t > 0.8 && veil > 0.9 && o.wide && o.wide()) { g.fillStyle = hex(1); g.fillRect(0, L.arenaY + 87, 180, 15); } if (title.why && title.t > 0.8 && veil > 0.9) R.Font.draw(g, title.why, 90, o.wide && o.wide() ? L.arenaY + 92 : L.bandY + 12, title.col, C1); }
    };
    return api;
  }

  R.Present7 = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
