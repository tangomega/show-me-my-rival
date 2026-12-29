// The great sequence: bare hands, nine blows, close and heavy, and none of it happened. T.great(sc, X) -> 'tear' | 'seen'
// Nothing here breaks the floor and nothing bleeds; what flies off him is linen. Whoever sees that may stop pressing.
(function (R) {
  'use strict';
  var T = R.Trial, W = R.Watch, M = Math, H7 = R.Pal.R7, hex = R.Pal.hex, S7 = R.Soot, sc, X, S, k, P, V, E, d, sfx = T.sfx, buzz = T.buzz, clamp = T.clamp, ease = T.ease, NONE = { S: 0, G: 0, F: 0 }, n, silent, fake;
  // two clips of my own: the fist from the shoulder, seen before it lands, and the man who takes it
  var G = R.Rig7, PR = G.POSE.rival, PP = G.POSE.player;
  function clip(name, dur, o, his, yours) { o.quiet = true; G.clip(name, dur, o); PR[name] = his || PR.stand.slice(0, 1); PP[name] = yours || PP.stand.slice(0, 1); }
  function tall(l) { return l.map(function (p) { var r = {}, q; for (q in p) r[q] = p[q]; ['h', 'n', 'a', 'o'].forEach(function (q) { r[q] = [p[q][0], p[q][1] * 1.14]; }); return r; }); }
  function both(name, dur, o, l, yours) { clip(name, dur, o, tall(l), yours || l); }      // he is a head taller: what you throw at his face goes up
  both('lt_hook', [130, 60, 90, 200], { contact: 2, fast: 0.03 }, [
    { h: [-6, 12], n: [-9, 23], b: 0.6, f: [8, 0], g: [-9, 0], a: [-21, 25], e: 1, s: 0, l: 0, o: [2, 19], of: 1, oe: -1, r: 8 }, { h: [0, 12], n: [2, 24], b: 0, f: [10, 0], g: [-10, 0], a: [-4, 32], e: 1, s: 0, l: 0, o: [0, 17], of: 1, oe: -1, r: -6 },
    { h: [7, 11], n: [13, 21], b: -1, f: [14, 0], g: [-10, 0], a: [25, 21], e: -1, s: 0, l: 0, o: [3, 15], of: 1, oe: -1, r: -18 }, { h: [7, 9.6], n: [14, 18], b: -1.6, f: [14, 0], g: [-10, 0], a: [17, 6], e: -1, s: 0, l: 0, o: [2, 13], of: 1, oe: -1, r: -24 }], [
    { h: [-5, 11], n: [-8, 21], b: 0.8, f: [8, 0], g: [-9, 0], a: [-21, 20], e: 1, s: 0, l: 0, o: [4, 20], of: 1, oe: -1, r: 10 }, { h: [0, 11], n: [0, 21.6], b: 0.2, f: [10, 0], g: [-10, 0], a: [-9, 32], e: 1, s: 0, l: 0, o: [0, 18], of: 1, oe: -1, r: 4 },
    { h: [6, 11.4], n: [12, 21.6], b: -0.6, f: [13, 0], g: [-10, 2], a: [24, 33], e: -1, s: 0, l: 0, o: [2, 14], of: 1, oe: -1, r: 6 }, { h: [7, 10.6], n: [14, 20], b: -1.2, f: [14, 0], g: [-10, 2], a: [23, 24], e: -1, s: 0, l: 0, o: [1, 13], of: 1, oe: -1, r: -10 }]);
  both('lt_body', [90, 70, 150], { contact: 1, fast: 0.02 }, [
    { h: [-2, 9], n: [-1, 19], b: -0.6, f: [9, 0], g: [-10, 0], a: [-14, 12], e: 1, s: 0, l: 0, o: [8, 22], of: 1, oe: -1, r: -8 }, { h: [4, 9], n: [9, 19], b: -1, f: [10, 0], g: [-10, 0], a: [21, 17], e: -1, s: 0, l: 0, o: [2, 15], of: 1, oe: -1, r: -12 }, { h: [3, 9], n: [7, 19.4], b: -0.8, f: [10, 0], g: [-10, 0], a: [13, 14], e: -1, s: 0, l: 0, o: [5, 19], of: 1, oe: -1, r: -10 }]);
  both('lt_cross', [80, 60, 140], { contact: 1, fast: 0.02 }, [
    { h: [-2, 11], n: [-3, 22], b: 0, f: [9, 0], g: [-10, 0], a: [4, 16], e: -1, s: 0, l: 0, o: [-16, 21], of: 1, oe: 1, r: 2 }, { h: [5, 10], n: [11, 20], b: -1, f: [11, 0], g: [-10, 0], a: [1, 14], e: -1, s: 0, l: 0, o: [25, 23], of: 1, oe: -1, r: -14 }, { h: [4, 10], n: [8, 20.4], b: -0.8, f: [11, 0], g: [-10, 0], a: [3, 15], e: -1, s: 0, l: 0, o: [15, 17], of: 1, oe: -1, r: -10 }], [
    { h: [-2, 11], n: [-3, 21], b: 0.4, f: [9, 0], g: [-10, 0], a: [5, 18], e: -1, s: 0, l: 0, o: [-17, 23], of: 1, oe: 1, r: 6 }, { h: [5, 11.4], n: [10, 21.8], b: -0.6, f: [11, 0], g: [-10, 2], a: [0, 14], e: -1, s: 0, l: 0, o: [23, 34], of: 1, oe: -1, r: 6 }, { h: [4, 11], n: [9, 21], b: -0.8, f: [11, 0], g: [-10, 1], a: [2, 15], e: -1, s: 0, l: 0, o: [21, 25], of: 1, oe: -1, r: -6 }]);
  both('lt_both', [240, 90, 90, 260], { contact: 2, fast: 0.03 }, [      // both fists, from as high as they go
    { h: [-3, 14], n: [-6, 26], b: 1.2, f: [8, 0], g: [-8, 0], a: [-9, 42], e: 1, s: 0, l: 0, o: [-6, 43], of: 0, oe: 1, r: 14 }, { h: [-1, 14.6], n: [-2, 27.4], b: 0.6, f: [9, 0], g: [-8, 0], a: [4, 45], e: 1, s: 0, l: 0, o: [6, 44], of: 0, oe: 1, r: 6 },
    { h: [4, 8], n: [12, 15], b: -2, f: [11, 0], g: [-11, 0], a: [21, 7], e: -1, s: 0, l: 0, o: [22, 9], of: 0, oe: -1, r: -30 }, { h: [4, 7.4], n: [12, 14], b: -2.2, f: [11, 0], g: [-11, 0], a: [18, 3], e: -1, s: 0, l: 0, o: [19, 4], of: 0, oe: -1, r: -34 }], [
    { h: [-3, 12], n: [-5, 22.4], b: 1.4, f: [8, 0], g: [-8, 0], a: [-14, 35], e: 1, s: 0, l: 0, o: [-11, 36], of: 0, oe: 1, r: 18 }, { h: [-1, 13], n: [-1, 23.6], b: 0.6, f: [9, 0], g: [-8, 2], a: [0, 39], e: 1, s: 0, l: 0, o: [3, 39], of: 0, oe: 1, r: 10 },
    { h: [4, 10], n: [10, 19], b: -1.4, f: [11, 0], g: [-11, 1], a: [22, 21], e: -1, s: 0, l: 0, o: [23, 23], of: 0, oe: -1, r: -14 }, { h: [4, 9], n: [11, 17], b: -2, f: [11, 0], g: [-11, 0], a: [19, 9], e: -1, s: 0, l: 0, o: [20, 11], of: 0, oe: -1, r: -26 }]);
  both('lt_head', [60, 110, 200], { contact: 0, fast: 0.02 }, [      // the head goes round, then the rest of him after it
    { h: [-2, 13], n: [-7, 24], b: 1.6, f: [7, 0], g: [-6, 0], a: [6, 19], e: -1, s: 0, l: 0, o: [-14, 24], of: 0, oe: 1, r: 52 }, { h: [-3, 12], n: [-9, 21], b: 1, f: [7, 0], g: [-9, 0], a: [2, 14], e: -1, s: 0, l: 0, o: [-16, 15], of: 0, oe: 1, r: 34 }, { h: [-1, 11], n: [-1, 20], b: -1, f: [7, 0], g: [-9, 0], a: [7, 9], e: -1, s: 0, l: 0, o: [2, 9], of: 0, oe: -1, r: -20 }]);
  both('lt_gut', [70, 120, 200], { contact: 0, fast: 0.02 }, [      // folded over the fist
    { h: [-7, 13], n: [3, 20], b: -2.6, f: [6, 0], g: [-8, 1], a: [9, 12], e: -1, s: 0, l: 0, o: [7, 13], of: 0, oe: -1, r: -38 }, { h: [-7, 11], n: [4, 16], b: -2.6, f: [6, 0], g: [-9, 0], a: [6, 9], e: -1, s: 0, l: 0, o: [4, 10], of: 0, oe: -1, r: -46 }, { h: [-4, 10.6], n: [3, 18.6], b: -1.6, f: [6, 0], g: [-9, 0], a: [7, 12], e: -1, s: 0, l: 0, o: [5, 12], of: 0, oe: -1, r: -20 }]);
  both('lt_knees', [300, 300], { loop: true, fast: 0.12 }, [      // on his knees, arms hanging, looking up at you
    { h: [-5, 6.4], n: [-3, 17.4], b: 0.6, f: [-9, 0], g: [-13, 0], a: [1, 5], e: -1, s: 0, l: 0, o: [-6, 5], of: 0, oe: -1, r: 18 }, { h: [-5, 6], n: [-2.4, 16.4], b: 0.2, f: [-9, 0], g: [-13, 0], a: [2, 4.4], e: -1, s: 0, l: 0, o: [-5, 4.4], of: 0, oe: -1, r: 12 }]);
  both('lt_kneeled', [70, 130, 260], { contact: 0, fast: 0.02 }, [      // hit on his knees: the head goes, the knees stay
    { h: [-6, 6.6], n: [-14, 15.4], b: 1.8, f: [-7, 0], g: [-12, 0], a: [-2, 8], e: -1, s: 0, l: 0, o: [-22, 14], of: 0, oe: 1, r: 58 }, { h: [-6, 6.2], n: [-16, 13], b: 1.6, f: [-7, 0], g: [-12, 0], a: [-6, 5], e: -1, s: 0, l: 0, o: [-24, 7], of: 0, oe: 1, r: 64 }, { h: [-6, 6], n: [-16, 12], b: 1.4, f: [-7, 0], g: [-12, 0], a: [-8, 3], e: -1, s: 0, l: 0, o: [-24, 4], of: 0, oe: 1, r: 60 }]);
  clip('lt_down', [200, 80, 80, 260], { contact: 2, fast: 0.03 }, null, [      // both fists into a man on the floor
    { h: [-2, 12], n: [-4, 22], b: 1.4, f: [8, 0], g: [-8, 0], a: [-10, 36], e: 1, s: 0, l: 0, o: [-7, 37], of: 0, oe: 1, r: 16 }, { h: [0, 12.6], n: [1, 23], b: 0.4, f: [9, 0], g: [-8, 2], a: [6, 38], e: 1, s: 0, l: 0, o: [8, 38], of: 0, oe: 1, r: 4 },
    { h: [3, 6.4], n: [10, 13], b: -2, f: [11, 0], g: [-10, 0], a: [19, 4], e: -1, s: 0, l: 0, o: [20, 5], of: 0, oe: -1, r: -32 }, { h: [3, 6], n: [10, 12.4], b: -2.2, f: [11, 0], g: [-10, 0], a: [18, 3], e: -1, s: 0, l: 0, o: [19, 3.6], of: 0, oe: -1, r: -36 }]);
  clip('lt_stomp', [160, 70, 160, 160], { contact: 2, fast: 0.03 }, null, [      // the knee to the chest, then the whole of you through the heel
    { h: [-2, 12], n: [-3, 22], b: 0.4, f: [7, 9], g: [-4, 0], a: [8, 20], e: -1, s: 0, l: 0, o: [-12, 20], of: 0, oe: 1, r: -8 }, { h: [-2, 13.4], n: [-5, 23.6], b: 0.8, f: [9, 17], g: [-4, 0], a: [5, 24], e: -1, s: 0, l: 0, o: [-16, 24], of: 0, oe: 1, r: -14 },
    { h: [5, 9.6], n: [6, 19.6], b: -1, f: [16, 3.6], g: [-7, 0], a: [16, 14], e: -1, s: 0, l: 0, o: [-7, 14], of: 0, oe: 1, r: -26 }, { h: [5, 10], n: [6, 20], b: -0.8, f: [16, 3.4], g: [-6, 0], a: [14, 13], e: -1, s: 0, l: 0, o: [-6, 14], of: 0, oe: 1, r: -22 }]);
  clip('lt_punt', [130, 70, 110, 140], { contact: 2, fast: 0.03 }, null, [      // the boot of a man who kicks what lies there
    { h: [-1, 11.6], n: [2, 21.6], b: -0.4, f: [-14, 4], g: [3, 0], a: [12, 20], e: -1, s: 0, l: 0, o: [-10, 18], of: 0, oe: 1, r: -14 }, { h: [0, 11.6], n: [3, 21.6], b: -0.6, f: [-15, 9], g: [3, 0], a: [14, 21], e: -1, s: 0, l: 0, o: [-13, 20], of: 0, oe: 1, r: -20 },
    { h: [3, 11.6], n: [-2, 21.4], b: 0.8, f: [21, 5], g: [1, 0], a: [-12, 20], e: 1, s: 0, l: 0, o: [10, 23], of: 0, oe: -1, r: -4 }, { h: [3, 12], n: [-1, 22], b: 0.6, f: [18, 11], g: [1, 0], a: [-9, 17], e: 1, s: 0, l: 0, o: [9, 20], of: 0, oe: -1, r: -4 }]);
  both('lt_pin', [200], { fast: 0.05 }, [{ h: [2, 11], n: [8, 21], b: -0.8, f: [10, 0], g: [-10, 0], a: [22, 25], e: -1, s: 0, l: 0, o: [14, 21], of: 0, oe: -1, r: -10 }]);      // forearm across his throat

  // The stage throws dust under some clips by itself. Here nothing may: the same drawings under names it does not know
['slam', 'launch', 'skid', 'tumble', 'flung', 'stagger', 'slamwall', 'rise'].forEach(function (c) {
    var a = R.Art.anim('r1', c), n = 'q_' + c, l = PR[c] || G.posesOf('r1', c), o = { quiet: true, fast: a.fast, loop: !!a.loop, loopFrom: a.loopFrom || 0 }; if (a.snap) o.snap = a.snap; if (a.contact >= 0) o.contact = a.contact; G.clip(n, a.dur || l.map(function () { return 90; }), o); PR[n] = l; PP[n] = PP[c] || l; ['r1', 'r1b'].forEach(function (w) { var O = G.OWN[w]; if (O && O[c]) O[n] = O[c]; });
  });

  // ------------------------------------------------------------------ what a hit is. v 0..1.2, y: where on him
  function hit(L, w, v, y) {      // the sound at once; the frozen picture two frames later, when he already shows what it did to him
    y = y || -34; L.white = 36; var big = v > 0.95 && E.real - sc.flash > 0.55; if (big) sc.flash = E.real; E.co(function* () { yield 0.03; k.hold(0.06 + 0.1 * v * v); if (big) page(); }); k.shake(1.6 + 5 * v); k.kick(w * (3 + 6 * v), y > -16 ? 4 : 1); k.punch(0.06 + 0.17 * v); T.scraps(S, L.x, y, 2 + 6 * v | 0, w); k.spark(L.x - w * 5, y, 3 + 6 * v | 0, X.ang(w, -0.2), 1.5, 210 + 60 * v, 23, 22);
    sfx(v > 0.85 ? 'h_face' : 'h_fist', 1.05 - 0.2 * v, 0.65 + 0.35 * v); if (v > 0.85) sfx('h_slam', 0.9, 0.5); buzz([10 + 26 * v | 0]);
  }
  var PAGES = [[4, 'bone', 0, 'night', 3, 'cloth'], null, [0, 'night', 5, 'wood', 4, 'cloth'], [2, 'steel', 0, 'night', 5, 'bone']], pg = 0;
  function page() { var q = PAGES[pg++ % 4]; if (!q) k.impact(1, 1, 10, 18); else k.impact(1, H7[q[1]][q[0]], H7[q[3]][q[2]], H7[q[5]][q[4]]); }      // every heavy one has a page of its own
  function cam(z, x, f) { X.look(z, x === undefined ? (P.x + V.x) / 2 : x, f || 9); sc.follow = x === undefined; }
  function take(a, c, sec) { k.play(a, c, sec); }
  function fall(L, w, dx, v) { return function* () { k.play(L, 'q_launch', 0.14); cam(1.5); hop(L, L.x + w * dx, 6, 0.22); yield 0.2; X.flat(L); k.play(L, 'q_slam', 0.2, 1); go(L, L.x + w * 10, 0.24, k.eOut); k.shake(3 + 4 * v); k.kick(0, 4 + 4 * v); sfx('h_slam', 1, 0.7 + 0.3 * v); T.scraps(S, L.x, -4, 6, w); buzz([40]); }; }      // a body on the floor. The floor says nothing
  function go(a, x, sec, e) { var o = a === V ? 62 : 34; k.go(a, clamp(x, o, 360 - o), sec, e); }      // nobody leaves the hall
  function hop(a, x, h, sec) { k.hop(a, clamp(x, 62, 298), h, sec); }
  var MOVE = {
    // ---- in the open
    aS: function* () {      // he reaches: a hook that turns his head, the elbow back the other way, the boot
      k.cut(P, 'lt_hook', 0.13); go(P, V.x - d * 36, 0.12, k.eIn); yield 0.13; hit(V, d, 0.75, -40); take(V, 'lt_head', 0.3); go(V, V.x + d * 7, 0.2, k.eOut); yield 0.15; k.cut(P, 'lt_cross', 0.11); go(P, V.x - d * 35, 0.1, k.eIn); yield 0.11; hit(V, d, 0.7, -40); take(V, 'lt_head', 0.3); yield 0.16;
      k.cut(P, 'bigboot', 0.17); yield 0.17; hit(V, d, 1.05, -24); take(V, 'q_skid'); cam(1.5); go(V, V.x + d * 46, 0.42, k.eOut); yield 0.32;
    },
    aG: function* () {      // he strikes: you stop the arm, hold it, and use your head
      k.cut(V, 'straight', 0.1); go(V, P.x + d * 33, 0.1, k.eIn); yield 0.08; k.play(P, 'graspwrist', 0.12); yield 0.04; k.halt(V); sfx('h_grip', 1, 1); k.hold(0.08); k.shake(2); cam(1.95); yield 0.12; k.play(V, 'wristheld', 0.2); yield 0.08;
      k.cut(P, 'm_butt', 0.1); go(P, V.x - d * 26, 0.1, k.eIn); yield 0.1; hit(V, d, 0.6, -42); take(V, 'lt_head', 0.3); yield 0.13; k.cut(P, 'm_butt', 0.11); yield 0.11; hit(V, d, 0.75, -42); take(V, 'lt_head', 0.3); yield 0.3; k.cut(P, 'm_butt', 0.16); go(P, V.x - d * 22, 0.16, k.eIn); yield 0.16; hit(V, d, 1.1, -42); take(V, 'q_stagger', 0.4); go(V, V.x + d * 30, 0.36, k.eOut); yield 0.32;
    },
    aF: function* () {      // he covers: you go in under it. Kidney, kidney, and he folds; the elbow on the back of his neck
      take(V, 'guard', 0.2); go(P, V.x - d * 29, 0.12, k.eOut); k.cut(P, 'lt_body', 0.13); yield 0.13; hit(V, d, 0.55, -22); take(V, 'lt_gut', 0.3); go(V, V.x + d * 3, 0.1); yield 0.1; k.cut(P, 'lt_cross', 0.08); yield 0.09; hit(V, d, 0.6, -40); take(V, 'lt_head', 0.3); yield 0.09; k.cut(P, 'lt_body', 0.13); yield 0.13; hit(V, d, 0.9, -22); take(V, 'lt_gut', 0.4); yield 0.24;
      k.cut(P, 'lt_both', 0.26); yield 0.26; hit(V, d, 1.05, -22); yield* fall(V, d, 5, 0.8)(); yield 0.2;
    },
    // ---- his back at the concrete
    bS: function* () {      // his head and the pier
      k.play(P, 'hw_grab', 0.12); go(P, V.x - d * 28, 0.12, k.eOut); yield 0.13; sfx('h_grip', 1, 1); take(V, 'm_neck', 0.1); yield 0.12; yield* plate(3); web(-34, 1.1); k.play(P, 'hw_shove', 0.2); take(V, 'backwall', 0.3); cam(1.9); yield 0.25;
    },
    bG: function* () {      // his fist goes into the concrete beside your head; you keep the arm and put him where it went
      k.cut(V, 'lt_hook', 0.12); go(P, P.x - d * 7, 0.1, k.eOut); k.play(P, 'pushaside', 0.14); yield 0.12; sfx('h_stone', 1.3, 0.8); k.shake(3); yield 0.06; k.play(P, 'graspwrist', 0.1); sfx('h_grip', 1, 1); take(V, 'wristheld', 0.12); yield 0.16; k.cut(P, 'm_ram', 0.13); go(P, V.x - d * 23, 0.13, k.eIn); yield 0.13; hit(V, d, 0.8, -26); wall(0.8); take(V, 'q_slamwall', 0.4); yield 0.24;
      go(P, V.x - d * 34, 0.14, k.eOut); k.play(P, 'm_ram', 0.2); yield 0.18; k.cut(P, 'm_ram', 0.13); go(P, V.x - d * 21, 0.13, k.eIn); yield 0.13; hit(V, d, 1.1, -26); wall(1.2); take(V, 'q_slamwall', 0.4); yield 0.3;
    },
    bF: function* () {      // a forearm across his throat and the knee, until he hangs there
      var i, l = [0.15, 0.15, 0.12, 0.12, 0.34]; go(P, V.x - d * 25, 0.1, k.eIn); k.play(P, 'lt_pin', 0.1); yield 0.1; take(V, 'backwall', 0.2); wall(0.5); cam(2); yield 0.12;
      for (i = 0; i < 5; i++) { k.cut(P, i % 2 ? 'knee' : 'lt_body', l[i] * 0.75); yield l[i]; hit(V, d, i === 4 ? 1.05 : 0.45 + 0.08 * i, -22); wall(i === 4 ? 1 : 0.3); take(V, 'lt_gut', 0.2); yield i === 4 ? 0.12 : 0.05; if (i < 4) { take(V, 'backwall', 0.1); k.play(P, 'lt_pin', 0.06); } } yield 0.2;
    },
    // ---- down
    cS: function* () {      // the big one from behind the shoulder, and then down after him
      k.cut(P, 'lt_hook', 0.24); go(P, V.x - d * 36, 0.22, k.eIn); yield 0.24; hit(V, d, 1.05, -40); yield* fall(V, d, 16, 1)(); go(P, V.x - d * 25, 0.22, k.eIO); k.play(P, 'walk'); yield 0.18; k.cut(P, 'lt_down', 0.3); yield 0.3; hit(V, d, 0.9, -8); take(V, 'q_slam', 0.12); yield 0.22; go(P, V.x - d * 13, 0.2, k.eIO); k.cut(P, 'lt_stomp', 0.26); yield 0.26; hit(V, d, 1.1, -8); take(V, 'q_slam', 0.12); yield 0.3;
    },
    cG: function* () {      // you have him by the scarf: off his feet, over your hip, onto the stone
      k.cut(V, 'lt_hook', 0.1); yield 0.07; k.play(P, 'catch', 0.12); go(P, V.x - d * 25, 0.1, k.eOut); yield 0.1; sfx('h_grip', 0.9, 1); k.hold(0.06); cam(1.9); take(V, 'caught', 0.14); yield 0.14; k.play(P, 'hurl', 0.36); go(V, V.x + d * 6, 0.1); yield 0.12; P.flip = !P.flip; k.play(V, 'q_flung', 0.26); hop(V, P.x - d * 30, 18, 0.28); cam(1.6); sfx('whoosh_s', 0.7, 0.8); yield 0.26; X.flat(V); k.pose(V, 'q_slam', 1); hit(V, -d, 1.05, -6); k.play(V, 'q_slam', 0.2, 1); sfx('h_slam', 1, 1); d = -d; X.face(); yield 0.2;
      k.play(P, 'hw_grab', 0.14); go(P, V.x - d * 26, 0.14, k.eIO); yield 0.18; sfx('h_drag', 1, 0.9); go(V, V.x + d * 34, 0.32, k.eIO); go(P, P.x + d * 34, 0.32, k.eIO); yield 0.34; go(P, V.x - d * 28, 0.14, k.eIO); k.cut(P, 'lt_punt', 0.2); yield 0.2; hit(V, d, 0.95, -8); k.play(V, 'q_tumble'); go(V, V.x + d * 24, 0.3, k.eOut); yield 0.32;
    },
    cF: function* () {      // his legs go, and you are on him
      var i, l = [0.24, 0.17, 0.15, 0.13, 0.13, 0.4]; k.cut(P, 'hw_sweep', 0.14); go(P, V.x - d * 32, 0.12, k.eOut); yield 0.14; hit(V, d, 0.6, -6); yield* fall(V, d, 4, 0.7)(); k.play(P, 'br_beat', 0.1); go(P, V.x - d * 7, 0.1, k.eIO); yield 0.1; V.flip = d < 0 ? true : false; V.x = V.px = V.x + d * 2; k.pose(P, 'br_beat', 0); k.pose(V, 'br_under', 0); cam(2); yield 0.12;
      for (i = 0; i < 6; i++) { yield l[i] * 0.7; k.pose(P, 'br_beat', 1); k.pose(V, 'br_under', 1); hit(V, d, i === 5 ? 1.1 : 0.45 + 0.07 * i, -5); yield l[i] * 0.3 + 0.03; k.pose(P, 'br_beat', 0); if (i < 5) k.pose(V, 'br_under', 0); } yield 0.24; V.flip = d > 0;
    }
  };
  function web(y, v) { S.o.web.push({ x: fake.pier, y: y, s: S.o.web.length * 7 + 3, v: v }); if (S.o.web.length > 3) S.o.web.shift(); }
  function wall(v) { cam(1.8); sfx('h_stone', 1, 0.5 + 0.4 * v); web(-30 + M.random() * 8, 0.5 + 0.5 * v); T.scraps(S, V.x, -30, 4, -d); }

  // ------------------------------------------------------------------ the one near picture: a hand, a head, the edge of the concrete
  function* plate(times) {
    var q = { u: 0, n: 0, fl: 0, sh: 0 }, st = S.st, i, t, INK = H7.night[0], v = 0; st.wild = function (g, h) { near(g, h, q); return true; };
    try { for (i = 0; i < times; i++) { for (t = 0; t < (i === times - 1 ? 0.34 : 0.17); t += 1 / 60) { q.u = ease(t / (i === times - 1 ? 0.3 : 0.15)); yield 1 / 60; } q.n++; q.fl = 1; q.sh = 6; v = i === times - 1 ? 1.1 : 0.7; sfx('h_face', 1.05 - 0.12 * i, 1); sfx('h_stone', 1, 0.6); k.hold(0.05 + 0.05 * i); buzz([24 + 14 * i]); q.u = 0; yield 0.05; q.fl = 0; yield i === times - 1 ? 0.16 : 0.05; } } finally { st.wild = null; } V.white = 40;
  }
  function headArt(br, v) {      // his mask from the side, looking right, crown up; about 90 high
    return S7.keep('lth' + br + v, function () {
      var p = S7.plate(120, 120), i; p.poly([22, 58, 26, 30, 46, 12, 72, 12, 90, 28, 94, 52, 90, 80, 76, 102, 56, 104, 34, 88], 6); p.poly([25, 58, 29, 32, 48, 16, 71, 16, 86, 30, 90, 52, 86, 78, 74, 98, 57, 100, 37, 85], 0); for (i = 0; i < 6; i++) p.line(34 + i * 5, 28 + i * 2, 40 + i * 5, 80 + i * 2, i % 2 ? 1 : 2, 2, 1);
      p.poly([64, 17, 84, 28, 90, 50, 86, 78, 74, 98, 62, 92, 58, 56], 6); p.poly([64, 17, 70, 40, 66, 80, 62, 92, 58, 56], 4); p.poly([72, 46, 86, 42, 87, 49, 74, 55], 0); p.poly([72, 80, 84, 76, 82, 82, 72, 86], 0); if (br > 0) { p.line(76, 24, 72, 44, 0, 2.4); p.line(72, 44, 80, 62, 0, 2); } if (br > 1) { p.line(80, 62, 66, 74, 0, 2.4); p.line(80, 62, 88, 70, 0, 2); } return p.ink(v, { warp: 1.2, seed: 4 });
    });
  }
  function fistArt(v) { return S7.keep('ltf' + v, function () { var p = S7.plate(110, 70), i, q; for (q = 0; q < 2; q++) { p.poly(q ? [0, 22, 40, 14, 62, 16, 64, 50, 40, 54, 0, 48] : [0, 18, 40, 10, 66, 12, 68, 54, 40, 58, 0, 52], q ? 3 : 6); for (i = 0; i < 4; i++) { p.line(60, 17 + i * 10, 88 - i * 3, 12 + i * 12, q ? 1 : 6, q ? 9 : 13, q ? 8 : 12); p.line(88 - i * 3, 12 + i * 12, 98 - i * 4, 24 + i * 12, q ? 1 : 6, q ? 8 : 12, q ? 5 : 9); } } for (i = 0; i < 5; i++) p.line(6 + i * 8, 20 + i, 10 + i * 9, 50 - i, i % 2 ? 5 : 1, 2, 1); return p.ink(v, { warp: 1, seed: 9 }); }); }
  function put(g, a, x, y, z) { var c; if (!a.own) a.own = [H7.night[0], H7.night[0], H7.steel[0], H7.steel[1], H7.stone[4], H7.bone[3], H7.bone[5]]; c = a.get(0); g.drawImage(c, M.round(x - c.width * z / 2), M.round(y - c.height * z / 2), M.round(c.width * z), M.round(c.height * z)); }
  function rect(g, c, x, y, w, hh) { g.fillStyle = hex[c]; g.fillRect(M.round(x), M.round(y), M.max(1, M.round(w)), M.max(1, M.round(hh))); }
  function near(g, h, q) {
    var N = H7.night, ST = H7.steel, v = S7.beat(), y = h * 0.42, x, s = q.sh, i, j, a, Xx, Yy, nx, ny; q.sh *= 0.82; g.save(); if (d < 0) { g.translate(180, 0); g.scale(-1, 1); } g.translate(M.round(M.sin(E.real * 90) * s), M.round(M.cos(E.real * 70) * s * 0.5)); rect(g, q.fl ? H7.bone[4] : ST[0], -10, -10, 200, h + 20);
    for (i = 0; i < 13; i++) rect(g, q.fl ? H7.bone[3] : ST[1], -10 + (i * 47) % 90, 14 + i * h / 13, 30 + (i * 31) % 50, 2); rect(g, ST[1], 132, -10, 60, h + 20); rect(g, ST[2], 132, -10, 5, h + 20); for (i = 0; i < 6; i++) rect(g, ST[0], 140, i * 70 + 20, 50, 2); rect(g, N[0], 130, -10, 2, h + 20);
    for (i = 0; i < 9 && q.n; i++) { a = i * 0.7 + 0.3; Xx = 136; Yy = y - 6; for (j = 0; j < 2 + q.n * 1.5; j++) { a += (R.Grit.h(i, j, 7) - 0.5) * 1.3; nx = Xx + M.cos(a) * 15; ny = Yy + M.sin(a) * 22; if (nx > 133) line(g, N[0], Xx, Yy, nx, ny, 4 - j * 0.6); Xx = M.max(134, nx); Yy = ny; } }
    x = 102 - q.u * 56; put(g, headArt(M.min(2, q.n), v), x - 2, y, 1.25); put(g, fistArt(v), x - 62, y - 16, 1.2);
    for (i = 0; i < 9; i++) if (q.n) rect(g, H7.bone[i % 2 ? 3 : 4], 128 - (i * 23) % 80, y + 30 + (E.real * 60 + i * 41) % (h * 0.4), 4, 2); g.restore();
  }
  function line(g, c, x0, y0, x1, y1, w) { var m = M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0), 1)), i; for (i = 0; i <= m; i++) rect(g, c, x0 + (x1 - x0) * i / m, y0 + (y1 - y0) * i / m, w, w); }

  // ------------------------------------------------------------------ the sequence
  function shuffle(l) { return l.map(function (q) { return [M.random(), q]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (q) { return q[1]; }); }
  function* read(real, pace, gap) {      // his body, fast. -> your blow, or null
    var b = W.blow({ pace: pace, amp: 1.25 }, M.random, { real: real }), t0, t, foot = false; d = X.dir(); X.face(); X.flat(P); X.flat(V); X.still(); if (/slam$|under|tumble/.test(V.clip)) { cam(1.6); k.play(P, 'walk'); k.go(P, V.x - d * gap, 0.4, k.eIO); k.play(V, 'lt_knees', 0.4); sfx('kneel', 1.1, 0.4); yield 0.42; k.play(P, 'idle', 0); k.play(V, 'q_rise', 0.36); yield 0.32; } if (P.clip !== 'idle') k.play(P, 'idle', 0); k.play(V, 'rk_watch'); if (M.abs(M.abs(V.x - P.x) - gap) > 4) { k.play(P, 'walk'); k.go(P, V.x - d * gap, 0.16, k.eIO); }
    sc.press = sc.pressed = null; sc.b = b; sc.open = true; t0 = E.time + 0.1; while (!sc.press) { t = E.time - t0; sc.t = t; if (t >= b.hit) break; if (t > 0) X.show(V, b, t); if (!foot && t >= b.plant) { foot = true; sfx('cloth', 0.9, 0.35); } yield 0; } sc.open = false; if (P.clip === 'walk') k.play(P, 'idle', 0); return sc.press ? sc.press.k : null;
  }
  function* miss(real) {      // his fist goes by your cheek; it moves nothing
    k.cut(V, real === 'G' ? 'm_butt' : 'lt_hook', 0.12); k.go(V, P.x + d * 22, 0.12, k.eIn); yield 0.1; k.play(P, 'pushaside', 0.2); k.go(P, P.x - d * 13, 0.16, k.eOut); sfx('whoosh_f', 0.8, 0.6); yield 0.24; X.flat(V); k.go(V, P.x + d * 40, 0.2, k.eOut); yield 0.12;
  }
  function* through(real) { k.cut(V, real === 'G' ? 'm_butt' : 'lt_hook', 0.12); k.go(V, P.x + d * 8, 0.16, k.eIn); yield 0.13; T.scraps(S, P.x, -34, 9, -d); T.waves.push({ x: P.x, t: 0 }); sfx('cloth', 1, 0.9); P.hurt = 0; yield 0.2; k.go(V, P.x + d * 40, 0.24, k.eOut); yield 0.24; }      // it went through you. You felt nothing

  T.great = function* (sc0, X0) {
    var order, g, i, a, res, D = 0; sc = sc0; X = X0; S = X.S; k = X.k; P = X.P; V = X.V; E = R.Engine; d = X.dir(); n = 0; silent = 0; fake = { p: sc.view.p, r: sc.F.r, pier: 0 }; sc.pressed = null; sc.great = true; pg = 0; S.st.top = 'p'; X.face();
    // steel locks, turns, and both swords are gone
    X.flat(P); X.flat(V); k.play(P, 'walk'); k.go(P, V.x - d * 38, 0.22, k.eIO); yield 0.2; k.cut(V, 'strike', 0.12); k.cut(P, 'strike', 0.12); yield 0.12; k.play(P, 'lock'); k.play(V, 'lock'); k.spark((P.x + V.x) / 2, -36, 12, -M.PI / 2, 3, 240, 23, 22); sfx('clash', 0.8); k.hold(0.09); k.shake(4); cam(2); yield 0.34;
    sfx('lock_grind', 1, 0.6); k.go(P, P.x + d * 5, 0.3); k.go(V, V.x + d * 5, 0.3); yield 0.3; sfx('clang', 0.7, 1); sfx('clash_g', 0.6, 0.9); V.who = 'r1b'; R.Art.bareYou7 = true; S.o.flown = E.time; swords(); k.play(P, 'hw_shove', 0.18); k.play(V, 'rk_watch'); X.still(); k.shake(5); k.hold(0.08); X.music('cruel', 0.8); yield 0.34;
    order = [shuffle(['S', 'G', 'F']), shuffle(['S', 'G', 'F']), shuffle(['S', 'G', 'F'])];
    for (g = 0; g < 3; g++) {
      if (g === 1) yield* drive(); if (g === 2) yield* throwOut();
      for (i = 0; i < 3; i++) {
        cam(1.75); a = yield* read(order[g][i], [1.08, 0.94, 0.86][g], g === 1 ? 34 : 40);
        if (a === null) { silent++; if (silent > 1) return yield* seen(); yield* through(order[g][i]); }
        else if (a === W.ANSWER[order[g][i]]) { silent = 0; D++; yield* MOVE['abc'[g] + a](); fake.r = M.max(1, fake.r - (fake.r - 1) * 0.26); sc.view = { p: sc.F.p, r: fake.r }; }
        else { silent = 0; yield* miss(order[g][i]); }
        sc.pressed = null; if (g === 1) k.go(V, fake.pier - (fake.pier > 180 ? 1 : -1) * 16, 0.12, k.eIO);
      }
    }
    if (!D) return yield* seen();      // you never touched him: the picture has nothing to show you
    // he is on his knees, and there is one more in you
    d = X.dir(); X.face(); X.flat(V); k.play(V, 'lt_knees', 0.3); sfx('kneel', 0.8, 0.7); k.play(P, 'walk'); k.go(P, V.x - d * 34, 0.6, k.eIO); X.music(null); cam(2, V.x - d * 10, 3); sc.view = { p: sc.F.p, r: 1 }; yield 0.6; k.play(P, 'idle', 0); sc.press = sc.pressed = null; sc.open = true; sc.t = 0; sc.b = null;
    res = E.time; while (!sc.press && E.time - res < 3.6) { if ((E.time - res) % 0.8 < 0.02) sfx('hunt_heart', 0.9, 0.8); yield 0; } sc.open = false; if (!sc.press) return yield* seen();
    k.play(P, 'lt_both', 0.1); k.pose(P, 'lt_both', 0); k.ts(0.5); sfx('h_grip', 0.7, 1); yield 0.3; k.ts(1); k.cut(P, 'lt_both', 0.12); yield 0.12; return yield* T.tear(sc, X);
  };
  function swords() {      // they come down in the floor, behind and before
    var o = S.o, x0 = P.x - d * 46, x1 = V.x + d * 46; o.blades = [[(P.x + V.x) / 2, x0, 0.62, H7.bone[4]], [(P.x + V.x) / 2, x1, 0.74, H7.bone[5]]]; var f = S.st.behind; T.blades = { t0: E.time, l: o.blades, f: f };
    S.st.behind = function (g, ox, fy) { f(g, ox, fy); if (!T.blades) return; T.blades.l.forEach(function (b, i) { var u = (E.time - T.blades.t0) / b[2], x, y, a, j; if (u >= 1 && !b[4]) { b[4] = 1; sfx('blade_in', 1 - i * 0.1, 0.8); } if (u < 1) { x = b[0] + (b[1] - b[0]) * u; y = -40 - 74 * u * (1 - u) * 2 + 40 * u; a = u * 15 + i; } else { x = b[1]; y = 1; a = -1.45 - i * 0.2; } for (j = 0; j < 26; j++) rect(g, j < 6 ? H7.wood[3] : b[3], x - ox + M.cos(a) * (u < 1 ? j - 13 : 26 - j), fy - 2 + y + M.sin(a) * (u < 1 ? j - 13 : 26 - j), 2, j === 6 ? 3 : 2); }); };
  }
  T.noBlades = function () { T.blades = null; if (S && S.o) S.o.blades = null; R.Art.bareYou7 = false; };
  function* drive() {      // you take him by the coat and run him through the hall into the concrete
    var x, t; d = X.dir(); X.flat(P); X.flat(V); if (((d > 0 ? T.PIER[1] : T.PIER[0]) - V.x) * d < 90) { k.play(P, 'hw_grab', 0.12); k.go(P, V.x - d * 24, 0.1, k.eIn); yield 0.12; k.play(P, 'hurl', 0.24); k.play(V, 'q_stagger', 0.24); k.go(P, V.x + d * 24, 0.2, k.eIO); sfx('whoosh_s', 0.8, 0.6); yield 0.2; d = -d; X.face(); }      // too near: you swing him round and take the far one
    fake.pier = d > 0 ? T.PIER[1] : T.PIER[0]; S.o.lit = fake.pier; x = fake.pier - d * 16; k.play(P, 'hw_grab', 0.12); k.go(P, V.x - d * 26, 0.12, k.eIn); yield 0.14; sfx('h_grip', 1, 1); k.play(V, 'caught', 0.14); t = clamp(M.abs(x - V.x) / 210, 0.2, 0.6); k.play(P, 'm_ram', 0.3); k.go(V, x, t, k.eIn); k.go(P, x - d * 15, t, k.eIn); cam(1.6); for (; t > 0; t -= 0.12) { sfx('step', 0.8, 0.8); yield M.min(0.12, t); }
    hit(V, d, 1.1, -30); wall(1.3); web(-46, 1.3); take(V, 'q_slamwall', 0.4); yield 0.4;
  }
  function* throwOut() {      // off the wall, past you, onto the stone
    d = X.dir(); k.play(P, 'hw_grab', 0.12); k.go(P, V.x - d * 25, 0.1, k.eIn); yield 0.12; sfx('h_grip', 1, 1); k.play(P, 'hurl', 0.4); yield 0.14; k.play(V, 'q_flung', 0.34); hop(V, P.x - d * 66, 13, 0.38); sfx('whoosh_s', 0.7, 0.9); cam(1.4); yield 0.36; X.flat(V); k.pose(V, 'q_slam', 1); k.play(V, 'q_slam', 0.2, 1); k.go(V, V.x - d * 22, 0.4, k.eOut); k.shake(6); k.kick(0, 7); sfx('h_slam', 0.95, 1); T.scraps(S, V.x, -5, 10, -d); d = -d; X.face(); yield 0.42; S.o.lit = 0;
  }

  // ------------------------------------------------------------------ you have seen it. You turn your back on the picture, and he is there with his sword up
  function* seen() {
    var c = sc.C, F = sc.F; d = X.dir(); X.flat(P); X.flat(V); sc.open = false; X.music(null); sfx('h_hush', 1, 1); k.play(V, 'rk_watch'); X.still(); k.play(P, 'idle', 0); cam(1.7); yield 0.5; X.say('YOU FEEL NOTHING', 1.3); yield 0.7;
    P.flip = d > 0; T.drop(S, V, 0.9); T.fall(); S.o.web.length = 0; S.o.lit = 0; V.hidden = true; yield 0.4; V.who = 'r1'; V.x = V.px = P.x - d * 34; V.y = 0; V.flip = d < 0; V.hidden = false; k.play(V, 'heave', 9); k.pose(V, 'heave', 0); cam(1.9); T.foot(S, V.x + d * 6, 1.2, true); k.hold(0.1); yield 0.16;
    d = -d; k.cut(V, 'strike', 0.2); yield 0.12; k.play(P, 'graspwrist', 0.06); k.go(P, V.x - d * 29, 0.08, k.eOut); yield 0.08; k.halt(V); k.play(V, 'wristheld', 0.1); sfx('h_grip', 1, 1); sfx('clang', 0.6, 0.4); k.hold(0.14); k.shake(3); X.music('cruel', 0.85); sc.view = { p: F.p, r: F.r }; yield 0.34;
    k.cut(P, 'knee', 0.13); yield 0.13; X.contact(V, d, 0.7, 2, -22); T.foot(S, P.x, 0.5, true); k.play(V, 'lt_gut', 0.3); V.who = 'r1b'; sfx('blade_in', 0.8, 0.7); yield 0.2; k.cut(P, 'm_butt', 0.13); yield 0.13; X.contact(V, d, 0.9, 2, -40); k.play(V, 'lt_head', 0.3); yield 0.24; k.cut(P, 'lt_hook', 0.2); yield 0.2; X.contact(V, d, 1, 2, -38); k.play(V, 'launch', 0.14); k.hop(V, V.x + d * 14, 5, 0.18); yield 0.18; X.flat(V); k.play(V, 'slam', 0.2); T.foot(S, V.x, 1.2, true); sfx('h_slam', 1, 1); yield 0.3;
    try { yield* R.Brutal.run(S.st, { n: 9, by: 'p', end: false }); } finally { S.st.wild = null; } F.r = M.max(0, F.r - 9); R.Trial.rule.end(F); X.health(); V.who = 'r1'; T.noBlades(); sc.great = false; X.face(); k.play(P, 'idle', 0); k.play(V, F.over ? 'lt_knees' : 'slam', 0.1); cam(1.6); X.music('liar'); yield 0.4; X.say('YOU STOPPED HITTING AIR', 1.8); yield 0.6; return 'seen';
  }
  T.seen = function* (a, b) { sc = a; X = b; S = X.S; k = X.k; P = X.P; V = X.V; E = R.Engine; fake = { pier: 292 }; V.who = 'r1b'; R.Art.bareYou7 = true; return yield* seen(); };
  T.set = function (a, b) { sc = a; X = b; S = X.S; k = X.k; P = X.P; V = X.V; E = R.Engine; d = X.dir(); fake = { pier: 292, r: 8 }; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
