// SHOW ME MY RIVAL - the row: the scene of the ruthless (KARMA.md). Rules: src/game/red7.js. The screen round it: src/scenes/_red7.js.
// Movement only: nothing here knows what is sealed, and nothing is decided here.
//
// Two bodies, one white page, a black sun. Whoever is ahead does to the other what was done to him: every piece here is written for A, who
// does it, and L, who takes it, and either of them can be either. Four exchanges, and each takes something away:
// What you pressed is what you see: every exchange has three ways to go, one for each of your moves (MID), and the hit that decides it is the
// winner's move (BLOW). The world stops in one of two pictures each time (look).
//   open    the hit before (one of three, in turn), and the one that stays in the air
//   POSE 0  blade, hand or hilt: he could end it here
//   link 0  along the horizon, both at a run             POSE 1  one in the air with the bow drawn, one on the ground
//   link 1  off the ground and up in front of the sun    POSE 2  falling, one kneeling on the other
//   link 2  down. Then nothing. One step, one cut        POSE 3  back to back: it has happened, and nobody knows to whom
//   link 3  what is left: lines, and then all of it at once
//   fall    every hit of the row comes back, one after the other, faster and faster. They are drawn where they were made
//
// link(i, side, m, was, c, pm): side wins with m; null: a clash, and was, who had it, keeps it. pm: what you pressed. c: { hit(k), fall(), hurt(), mark(n, of), dead } what the numbers do.
(function (R) {
  'use strict';
  var PI = Math.PI, SUN = -62;
  // how far apart the feet stand when it lands: yours on him, his on you (src/art/poses7.js)
  var D = { strike: [30, 42], slash2: [31, 43], kick: [34, 44], pommel: [36, 39], spincut: [32, 44], aerial: [32, 42], iaidraw: [34, 44], thrust: [38, 50], hurl: [27, 32] };
  function create(st) {
    var K = st.kit, P = st.p, V = st.r, cam = K.cam, row = [], u = 0;          // row: where each hit of it was made. u: which way there is room to run
    if (!K.hit) { K = Object.create(K); K.hit = {}; ['dust', 'gash', 'hot', 'hush', 'peak', 'slabs', 'speed'].forEach(function (n) { K.hit[n] = function () {}; }); }      // no drawn hits (a page without them): the scene plays all the same
    function g(a, you, he) { return a === P ? you : he; }
    function sg(a, b) { return b.x < a.x ? -1 : 1; }
    function face2(a, b) { a.flip = b.x < a.x; b.flip = a.x < b.x; }
    function put(a, x, y) { K.halt(a); a.x = a.px = x; a.y = y || 0; a.airborne = false; a.land = ''; }
    function top(a) { st.top = a === P ? 'p' : 'r'; K.col(a === P ? 9 : 19); }
    function room() { u = (P.x + V.x) / 2 > 90 ? -1 : 1; return u; }
    function near(a, b, clip, t, e) { K.go(a, b.x - sg(a, b) * D[clip][g(a, 0, 1)], t, e || K.eIn); }
    function reset() { st.still = false; cam.zf = 0; cam.hold = null; cam.fast = 8; K.ts(1); P.free = V.free = false; P.hidden = V.hidden = false; }
    function begin() { st.scene = true; st.busy = true; reset(); if (K.wheel) K.wheel.mute = true; }
    function* end() {
      if (K.wheel) K.wheel.mute = false; reset(); K.reset(); yield 0.1; st.busy = false; st.scene = false;
      if (!V.down) K.face(V); if (!P.down) K.face(P); if (P.clip !== 'idle' && !P.down) K.play(P, 'idle'); if (V.clip !== 'idle' && !V.down) K.play(V, 'idle');
    }
    function meet(k, y, x) { K.tink({ clash: k > 1, W: P, L: V, o: {} }, 5 + k * 5, k, y); if (x !== undefined) K.ring(x, y, 14 + 8 * k, 1, 0.18, 22, 3); }
    // A hit that lands. It is kept: where, and at what angle, for the end
    function land(A, L, pw, how, y) {
      var s = sg(A, L); top(A); L.white = 30; L.hurt = 0.1; if (y === undefined) y = L.y - 24;
      K.hold(0.05 + 0.07 * pw); K.kick(s * (3 + 4 * pw), 0, s * 2 * pw); K.punch(0.08 + 0.12 * pw); K.shake(1.5 + 1.5 * pw);
      if (pw >= 1) K.hit.peak(how || 'cut');
      K.blood(L.x, y, 5 + Math.round(6 * pw), s > 0 ? -0.35 : PI + 0.35);
      if (R.Art.fx7) R.Art.fx7.hit(L.x, y, s, pw, true, false, L === V, 9, st);
      K.sfx(pw > 1.2 ? 'final_blow' : 'hit', 1, 1);
    }
    function nick(A, L, y) { L.white = 16; L.hurt = 0.05; K.hold(0.03); K.sfx('hit', 1.35, 0.5); K.spark(L.x, y, 5, sg(A, L) > 0 ? 0 : PI, 1.4, 190, 23, 19); }

    // ================================================================ the poses the world stops in. A: who holds the row
    function held(a, clip) { K.play(a, clip); a.t = 300; }
    var began = 'S', look = [0, 0, 0, 0];         // look: which of its two pictures each stop shows
    // the second picture of each, after the first
    var ALSO = [null,
      function (A, L) { var s = sg(A, L), x = (A.x + L.x) / 2; put(L, x + s * g(A, 17, 22)); put(A, x - s * g(A, 17, 22)); K.pose(L, 'kneel', 9); K.pose(A, 'strike', 1); cam.zf = 1.6; cam.hold = x; },      // on his knees, and the sword is up
      function (A, L) { var s = sg(A, L), x = sunX(); put(A, x - s * g(A, 13, 15), -44); put(L, x + s * g(A, 13, 15), A === V ? -61 : -44); held(A, 'catch'); held(L, 'caught'); cam.zf = 1.5; cam.hold = x; },      // held out by the throat, in front of the sun
      function (A, L) { var s = sg(A, L), x = (A.x + L.x) / 2; put(A, x - s * 36); put(L, x + s * 36); K.pose(A, 'thrust', 2); K.pose(L, 'slash2', 1); cam.zf = 1.5; cam.hold = x; }      // face to face, and both of them stopped halfway
    ];
    // the first stop has three: under the blade or by the coat (POSE), off the ground on the end of a kick, or on his knees with the other one already past him
    var FIRST = [
      function (A, L) { var s = sg(A, L), x = (A.x + L.x) / 2; put(A, x - s * 17); put(L, x + s * 19, -36); K.pose(A, 'kick', 2); held(L, 'undone'); cam.zf = 1.45; cam.hold = x; },
      function (A, L) { var s = sg(A, L), x = (A.x + L.x) / 2; put(A, x - s * 24); put(L, x + s * 24); K.pose(A, 'spincut', 3); K.pose(L, 'crouchland', 3); cam.zf = 1.5; cam.hold = x; }
    ];
    var POSE = [
      function (A, L) {
        var s = sg(A, L), x = (A.x + L.x) / 2, w = began === 'G' ? g(A, 27, 30) : began === 'F' ? g(A, 40, 48) : g(A, 25, 41);
        put(A, x - s * w / 2); put(L, x + s * w / 2, began === 'G' && A === V ? -17 : 0);
        if (began === 'G') { held(A, 'catch'); held(L, 'caught'); } else if (began === 'F') { K.pose(A, 'pommel', 3); K.pose(L, 'stagger', 4); } else { held(A, 'bladeat'); held(L, 'bentback'); }
        cam.zf = 1.6; cam.hold = x;
      },
      function (A, L) { var s = sg(A, L), x = (A.x + L.x) / 2; put(L, x + s * 20); put(A, x - s * 24, -46); K.pose(A, 'aerial', 2); K.pose(L, 'crouchland', 3); cam.zf = 1.3; cam.hold = x; },
      function (A, L) { var s = sg(A, L), x = sunX(); put(L, x + s * 3, g(A, -44, -50)); put(A, x - s * g(A, 1, 0), g(A, -84, -74)); held(L, 'undone'); held(A, 'ride'); cam.zf = 1.4; cam.hold = x; },
      function (A, L) { var x = (A.x + L.x) / 2, s = sg(A, L); put(A, x - s * 36); put(L, x + s * 36); K.pose(A, 'iaidraw', 4); K.pose(L, 'stagger', 1); cam.zf = 1.35; cam.hold = x; }
    ];
    // the middle of the sun, in the world: it is painted far away and hardly moves with the eye
    function sunX() { var q = R.Art.sun8, x = q && st.act === 8 ? q.x : 90; return Math.max(-60, Math.min(240, x)); }
    function pose(i, A, L) { (!look[i] ? POSE[i] : i ? ALSO[i] : FIRST[look[0] - 1])(A, L); A.flip = L.x < A.x; L.flip = A.x < L.x; if (i === 3 && !look[3]) A.flip = L.flip = !(L.x < A.x); }
    function freeze(i, side, m, path) {
      var A = side === 'p' ? P : V, L = A === P ? V : P, k; begin(); if (m) began = m; if (path !== undefined && !row.length) for (k = 0; k <= path.length; k++) row.push([-30 - k * 7, k]);
      pose(i, A, L); top(A); st.still = true; if (R.Art.hit7) R.Art.hit7.choose(true);
    }
    function thaw() { st.still = false; if (R.Art.hit7) R.Art.hit7.choose(false); cam.hold = null; cam.zf = 0; }

    // ================================================================ open
    function* open(side, m, c) {
      var A = side === 'p' ? P : V, L = A === P ? V : P, s; row = []; look = [0, 0, 0, 0]; began = m; begin(); face2(A, L); top(A); s = sg(A, L);
      yield* BEFORE[opens++ % 3](A, L, s); face2(A, L); s = sg(A, L);
      yield* OPEN[m](A, L, c, s); look[0] = opens % 3;
      if (look[0] === 1) { K.cut(A, 'kick', 0.07); L.y = 0; near(A, L, 'kick', 0.07); yield 0.07; nick(A, L, -20); K.play(L, 'undone'); K.lift(L, -36, 0.12); K.go(L, L.x + s * 8, 0.12); yield 0.1; }
      else if (look[0] === 2) { L.y = 0; K.play(A, 'slide'); K.go(A, L.x + sg(A, L) * 46, 0.16, K.eLin); K.sfx('whoosh_f', 1.3); yield 0.15; face2(A, L); K.cut(A, 'spincut', 0.08); K.play(L, 'crouchland', 0.1, 1, 3); yield 0.07; nick(A, L, -16); yield 0.03; }
      row.push([-34, 0]); K.hit.hush(0.2, 0.4); yield 0.03;
    }
    // the one before it, once more: too fast, and from too near
    var opens = 0, BEFORE = [
      function* (A, L, s) {                     // straight through his guard
        K.play(A, 'dash'); A.trail = 0.3; near(A, L, 'slash2', 0.12); K.sfx('dash', 1.1, 0.9); K.puff(A.x, -s * 80, true); yield 0.09; K.cut(L, 'strike', 0.07); K.cut(A, 'slash2', 0.07); yield 0.07; meet(0.8, -32);
        K.play(L, 'guard', 0.08, 0, 1); L.skid = 0.5; K.go(L, L.x + s * 44, 0.46, K.eLin); K.play(A, 'flurry'); K.go(A, A.x + s * 44, 0.46, K.eLin); A.trail = 0.4; cam.fast = 11;
        for (var k = 0; k < 6; k++) { yield 0.066; meet(k === 5 ? 0.7 : 0.15, -[40, 14, 30, 22, 38, 16][k]); }
      },
      function* (A, L) {                        // from every side: he turns to where it was, and it is behind him again
        var x = L.x, k, q; cam.hold = x; cam.fast = 11; cam.zf = 1.3; K.play(L, 'guard', 0.08, 0, 1);
        for (k = 0; k < 4; k++) {
          q = sg(A, L); K.cut(A, k & 1 ? 'spincut' : 'slash2', 0.06); A.trail = 0.16; K.go(A, x + q * (46 - k * 2), 0.13 - k * 0.014, K.eIO); K.sfx('dash', 1.1 + k * 0.1, 0.8); yield 0.055; meet(0.2 + k * 0.16, -[36, 14, 44, 24][k], x);
          K.line(x - q * 70, -[44, 8, 54, 20][k], x + q * 70, -[26, 20, 34, 30][k], 2, 0.2, k & 1 ? 19 : 1); yield 0.07 - k * 0.012; A.flip = q > 0; L.flip = !A.flip; K.play(L, k & 1 ? 'parry' : 'guard', 0.06, 0, 1);
        }
        near(A, L, 'strike', 0.06); yield 0.07;
      },
      function* (A, L, s) {                     // off the ground with him, and down again, before he knows it
        K.play(A, 'slide'); A.trail = 0.3; K.go(A, L.x - s * 30, 0.16, K.eLin); K.hit.dust(A.x, s, 0.8); K.sfx('dash', 0.9, 1); K.cut(L, 'slash2', 0.12); yield 0.14; K.cut(A, 'kick', 0.06); yield 0.06; meet(0.9, -18); K.play(L, 'undone'); K.lift(L, -58, 0.2); K.go(L, L.x + s * 20, 0.2);
        K.play(A, 'leap', 0.06); K.puff(A.x, -s * 60, true); K.lift(A, -52, 0.18); K.go(A, L.x - s * 10, 0.18); cam.fast = 11; yield 0.17; K.play(L, 'guard', 0.06, 0, 1); K.cut(A, 'spincut', 0.06); yield 0.06; meet(0.6, -74); yield 0.06; K.cut(A, 'aerial', 0.07); yield 0.07; meet(1, -78);
        K.lift(L, 0, 0.12, K.eIn); K.lift(A, 0, 0.16, K.eIn); K.go(A, L.x - s * 40, 0.16); K.hit.speed(0.15, s, true); yield 0.12; K.play(L, 'crouchland', 0.16, 1, 2); K.hit.slabs(L.x, s, 1); K.shake(4); K.sfx('land', 0.6, 1); K.play(A, 'land', 0.1); yield 0.1;
      }
    ];
    var OPEN = {
      S: function* (A, L, c, s) {               // under his swing, and the blade is already lying there when he comes up
        K.cut(L, 'slash2', 0.1); K.play(A, 'crouchland', 0.12, 1, 2); yield 0.1; K.line(L.x + s * 6, -36, L.x - s * 60, -32, 3, 0.12); K.sfx('whoosh_s', 0.9); K.hit.hush(0.14, 0.5); K.cut(A, 'iaidraw', 0.1); near(A, L, 'iaidraw', 0.09); yield 0.1;
        c.hit(1.1); K.arc(A, 1, 34, 1); land(A, L, 1.2, 'cut'); K.play(L, 'hit', 0.12, 1, 2); K.go(L, L.x + s * 22, 0.16); yield 0.14; K.play(A, 'dash'); near(A, L, 'strike', 0.1); yield 0.08;
        K.play(L, 'bentback', 0.16, 0, 1); K.play(A, 'bladeat', 0.16, 0, 1); K.go(A, L.x - s * g(A, 25, 41), 0.12); cam.zf = 1.6; yield 0.13; K.sfx('guard_up', 1.3, 0.7);
      },
      G: function* (A, L, c, s) {               // let him cut. It slides down the blade, and the hand is free
        K.cut(L, 'strike', 0.11); yield 0.11; K.play(A, 'deflect'); meet(1.1, -36); K.go(A, A.x - s * 18, 0.14); yield 0.12; K.cut(A, 'pommel', 0.08); near(A, L, 'pommel', 0.08); yield 0.08; c.hit(1); land(A, L, 1.1, 'burst'); K.play(L, 'stagger', 0.12, 0, 1); yield 0.1;
        K.cut(A, 'catch', 0.09); K.go(A, L.x - s * g(A, 30, 43), 0.09); yield 0.09; K.play(L, 'caught', 0.16, 0, 2); if (A === V) K.lift(L, -17, 0.16); K.go(A, L.x - s * g(A, 27, 30), 0.16); K.sfx('clash_g', 0.7); cam.zf = 1.6; yield 0.16;
      },
      F: function* (A, L, c, s) {               // through his legs, and he is still looking at where that was
        K.play(L, 'guard', 0.1, 0, 1); K.play(A, 'slide'); K.go(A, L.x + s * 34, 0.22, K.eLin); K.hit.dust(A.x, s, 0.7); K.sfx('whoosh_f', 1.2); yield 0.2; A.flip = s > 0; K.cut(A, 'kick', 0.08); yield 0.05; nick(A, L, -10); K.play(L, 'stagger', 0.1, 0, 2); yield 0.09; L.flip = s < 0;
        K.cut(A, 'pommel', 0.09); near(A, L, 'pommel', 0.08); yield 0.09; c.hit(1); land(A, L, 1.1, 'lines'); K.play(L, 'stagger', 0.14, 1, 4); K.go(L, L.x - s * 8, 0.12); cam.zf = 1.6; yield 0.12;
      }
    };

    // ================================================================ out of a pose. TURN: the one under it gets up and it is his. HOLD: he tries
    // A had it, W is who the next hit belongs to
    var TURN = [
      function* (A, L, s) {                     // a knee, an elbow, and room for a sword
        K.cut(L, 'kick', 0.09); L.y = 0; yield 0.09; nick(L, A, -20); K.play(A, 'stagger', 0.12, 0, 1); K.go(A, A.x - s * 26, 0.16); A.skid = 0.2; yield 0.1; K.cut(L, 'pommel', 0.08); near(L, A, 'pommel', 0.08); yield 0.08; nick(L, A, -30); K.play(A, 'hit', 0.1, 1, 2); K.go(A, A.x - s * 14, 0.12); yield 0.1;
      },
      function* (A, L, s) {                     // the ground is empty when the bow comes down
        K.play(L, 'flip', 0.3); L.trail = 0.3; K.hop(L, L.x + s * 40, 26, 0.3); K.cut(A, 'aerial', 0.1); K.lift(A, 0, 0.12, K.eIn); K.go(A, A.x + s * 34, 0.12); yield 0.12; K.play(A, 'crouchland', 0.14, 1, 2); K.hit.slabs(A.x, s, 1); K.shake(4); K.sfx('land', 0.6, 1); yield 0.16;
        K.play(L, 'dash'); near(L, A, 'kick', 0.1); yield 0.07; K.cut(L, 'kick', 0.06); yield 0.06; nick(L, A, -24); K.play(A, 'stagger', 0.12, 0, 1); yield 0.08;
      },
      function* (A, L, s) {                     // round each other in the air. Now the other one is on top
        K.play(L, 'spin', 0.16); K.play(A, 'spin', 0.16); K.go(L, A.x - s * 4, 0.16, K.eIO); K.go(A, L.x + s * 4, 0.16, K.eIO); K.lift(L, -80, 0.16, K.eIO); K.lift(A, -48, 0.16, K.eIO); yield 0.08; meet(0.8, SUN - 6); yield 0.1;
      },
      function* () { }
    ];
    var HOLD = [
      function* (A, L, s) {                     // he strikes from where he hangs. It is read before it starts
        K.lift(L, 0, 0.08); K.cut(L, 'slash2', 0.09); K.go(A, L.x - s * 46, 0.09); yield 0.09; K.play(A, 'parry', 0.1); meet(0.8, -32); yield 0.08; K.cut(A, 'pommel', 0.08); near(A, L, 'pommel', 0.08); yield 0.08; nick(A, L, -26); K.play(L, 'stagger', 0.12, 0, 1); K.go(L, L.x + s * 24, 0.16); L.skid = 0.2; yield 0.12;
      },
      function* (A, L, s) {                     // the bow comes down on his guard and drives it into the ground
        K.play(L, 'guard', 0.08, 0, 1); K.cut(A, 'aerial', 0.1); K.lift(A, 0, 0.12, K.eIn); K.go(A, L.x - s * g(A, 32, 42), 0.1); yield 0.1; meet(1.4, -30); K.play(L, 'crouchland', 0.14, 1, 2); K.hit.slabs(L.x, s, 1.1); K.shake(4); K.sfx('land', 0.6, 1); K.play(A, 'crouchland', 0.12, 1, 2); yield 0.16;
      },
      function* (A, L, s) {                     // he twists; the knee goes with him
        K.cut(L, 'spincut', 0.1); K.go(L, L.x + s * 22, 0.12); yield 0.1; K.play(A, 'parry', 0.1); meet(0.9, SUN - 8); yield 0.08;
      },
      function* () { }
    ];

    // ================================================================ link 0: along the horizon
    // Both run, shoulder to shoulder, and nobody has said where to
    function* race(W, L) {
      var s = room(), k, C = [['strike', 'slash2', -36], ['slash2', 'strike', -18], ['spin', 'slash2', -32]], v = 172;
      K.play(W, 'sprint'); K.play(L, 'sprint'); L.t = 80; W.flip = L.flip = s < 0; W.trail = L.trail = 1.1; cam.fast = 12; K.sfx('dash', 1, 1); K.hit.speed(1, s); K.puff(W.x, -s * 90, true); K.puff(L.x, -s * 60, true);
      // the one who will lose it is ahead
      var x0 = s > 0 ? Math.max(W.x, L.x) : Math.min(W.x, L.x); K.go(L, x0 + s * 24, 0.16, K.eIO); K.go(W, x0 - s * 24, 0.16, K.eIO); yield 0.16; K.go(L, L.x + s * v, 1, K.eLin); K.go(W, W.x + s * v, 1, K.eLin); yield 0.08;
      for (k = 0; k < 3; k++) { L.flip = s > 0; K.cut(L, C[k][0], 0.06); K.cut(W, C[k][1], 0.06); yield 0.06; meet(0.25 + k * 0.15, C[k][2]); yield 0.06; K.play(W, 'sprint'); K.play(L, 'sprint'); L.flip = s < 0; yield k === 1 ? 0.05 : 0.09; }
      // one leaves the ground over the other's blade; they come down on the far side of each other
      L.flip = s > 0; K.cut(L, 'slash2', 0.07); K.play(W, 'flip', 0.36); K.hop(W, L.x + s * 78, 40, 0.36); yield 0.08; K.line(L.x + s * 6, -12, L.x - s * 60, -10, 3, 0.14); K.sfx('whoosh_f', 0.9); yield 0.26; K.halt(L); K.play(L, 'skid', 0.2); L.flip = s < 0; L.skid = 0.4; K.go(L, L.x + s * 18, 0.2); K.puff(L.x, s * 70, true); W.flip = s > 0; yield 0.06;
    }
    // or steel stays on steel, and one of them ploughs the page with his heels
    function* plough(W, L) {
      var s = sg(W, L), k, n; K.cut(W, 'strike', 0.09); K.cut(L, 'slash2', 0.09); K.go(W, (W.x + L.x) / 2 - s * 21, 0.09, K.eIn); K.go(L, (W.x + L.x) / 2 + s * 21, 0.09, K.eIn); yield 0.09; meet(1.3, -34); K.play(W, 'lock', 0.08); K.play(L, 'lock', 0.08); cam.zf = 1.5; yield 0.2;
      // the first one gives; then he does not
      if ((s > 0 ? 250 - L.x : L.x + 70) < 110) { K.play(W, 'spin', 0.18); K.play(L, 'spin', 0.18); k = W.x; K.go(W, L.x, 0.18, K.eIO); K.go(L, k, 0.18, K.eIO); yield 0.18; s = -s; face2(W, L); K.play(W, 'lock', 0.06); K.play(L, 'lock', 0.06); meet(0.5, -34); }
      n = 120; cam.fast = 12; K.go(W, W.x + s * n, 0.6, K.eIn); K.go(L, L.x + s * n, 0.6, K.eIn); L.skid = 0.6; K.sfx('clash_g', 0.6);
      for (k = 0; k < 7; k++) { yield 0.082; K.spark(L.x + s * 6, -1, 5 + k, s > 0 ? PI * 1.15 : -0.15 * PI, 0.8, 170 + k * 20, 23, 19); K.shake(0.5 + k * 0.25); if (k === 3) { cam.zf = 0; K.hit.speed(0.4, s); } }
      K.cut(L, 'kick', 0.07); yield 0.07; meet(0.6, -20); K.play(W, 'flip', 0.28); K.hop(W, W.x - s * 26, 22, 0.28); K.play(L, 'land', 0.14); yield 0.26;
    }
    // or nobody is there. Only what they cut, along the page, and each time a little nearer to where they will be
    function* absent(W, L) {
      var s = room(), x = (W.x + L.x) / 2, k, a, b, y; cam.fast = 10; cam.hold = x; K.sfx('dash', 1.5, 0.8); K.vanish(W); yield 0.05; K.vanish(L); yield 0.14;
      for (k = 0; k < 5; k++) {
        x += s * 30; cam.hold = x; a = k & 1 ? W : L; b = a === W ? L : W; y = -[34, 16, 42, 12, 30][k]; a.hidden = b.hidden = false;
        put(a, x - s * 22, k === 2 ? -26 : 0); put(b, x + s * 22, k === 2 ? -30 : 0); face2(a, b); K.pose(a, ['slash2', 'thrust', 'spincut', 'slash2', 'strike'][k], [2, 2, 3, 2, 2][k]); K.pose(b, ['slash2', 'slash2', 'aerial', 'spincut', 'slash2'][k], [2, 2, 3, 3, 2][k]);
        meet(0.3 + k * 0.15, y + (k === 2 ? -20 : 0), x); K.line(x - 80, y - 10, x + 80, y + 10, 2, 0.24, k & 1 ? 19 : 1); yield 0.075; if (k < 4) { K.vanish(a); K.vanish(b); yield 0.1 - k * 0.012; }
      }
      K.play(W, 'land', 0.12); K.play(L, 'skid', 0.14); K.go(W, W.x - sg(W, L) * 14, 0.12); K.go(L, L.x + sg(W, L) * 14, 0.12); L.skid = 0.14; yield 0.12;
    }
    // link 1: they take each other off the ground, and the sun is behind both of them
    function* rise(W, L) {
      var s = sg(W, L), x, k, a, b;
      face2(W, L); K.play(W, 'flurry'); K.play(L, 'flurry'); L.t = 264; near(W, L, 'spincut', 0.1); K.go(W, L.x - s * 42, 0.08); yield 0.08; for (k = 0; k < 5; k++) { meet(k === 4 ? 0.7 : 0.15, -[38, 14, 30, 20, 36][k]); yield 0.066; }
      K.play(W, 'leap', 0.08); K.play(L, 'leap', 0.08); K.puff(W.x, -s * 80, true); K.puff(L.x, s * 80, true); K.hit.slabs((W.x + L.x) / 2, s, 0.8); K.shake(2.5); K.sfx('whoosh_f', 0.6); P.trail = V.trail = 1.6; x = sunX(); cam.hold = x; cam.fast = 7;
      K.go(W, x - s * 30, 0.28); K.go(L, x + s * 30, 0.28); K.lift(W, -52, 0.28); K.lift(L, -46, 0.28); yield 0.28; cam.zf = 1.5;
      // four crossings. Each time they pass, the light is behind the other
      for (k = 0; k < 4; k++) {
        a = k & 1 ? L : W; b = a === W ? L : W; K.cut(a, 'spincut', 0.07); K.cut(b, k & 1 ? 'aerial' : 'slash2', 0.07); s = sg(W, L); K.go(W, x + s * (34 - k * 3), 0.15, K.eIO); K.go(L, x - s * (34 - k * 3), 0.15, K.eIO); K.lift(W, SUN + 14 + (k & 1 ? -14 : 6), 0.15, K.eIO); K.lift(L, SUN + 14 + (k & 1 ? 8 : -12), 0.15, K.eIO);
        yield 0.075; meet(0.3 + k * 0.2, (W.y + L.y) / 2 - 24); if (k === 3) { K.ts(0.35); yield 0.04; K.ts(1); } yield 0.075; face2(W, L);
      }
    }
    // or one takes the other by the coat and throws him at the sky, and goes after him. The one who throws has won nothing by it
    function* throwOff(W, L) {
      var s = sg(L, W), x = sunX(), k; face2(W, L); K.cut(W, 'thrust', 0.1); K.go(L, W.x - s * 32, 0.1); yield 0.09; K.play(L, 'deflect'); meet(0.6, -28); yield 0.07; K.play(L, 'hurl', 0.3); K.play(W, 'caught', 0.1, 1, 2); K.go(W, L.x - s * 21, 0.1); yield 0.12; K.go(W, L.x + s * 25, 0.1); K.lift(W, -20, 0.1); yield 0.1;
      K.sfx('whoosh_f', 0.5, 1); K.shake(3); K.puff(L.x, -s * 70, true); K.play(W, 'flung'); W.trail = 0.7; cam.hold = x; cam.fast = 9; K.go(W, x + s * 46, 0.34); K.lift(W, -92, 0.34); yield 0.1; K.play(L, 'wallrun'); L.trail = 0.9; L.flip = false; K.go(L, x - s * 20, 0.3); K.lift(L, -70, 0.3); K.hit.speed(0.3, s, true); yield 0.24;
      // he comes to rest on nothing, and pushes off it
      face2(W, L); K.play(W, 'kickoff', 0.3); yield 0.16; K.ring(W.x + s * 12, W.y - 14, 26, 0.5, 0.25, 22, 3); K.sfx('land', 1.3, 0.8); K.cut(W, 'spincut', 0.1); K.cut(L, 'spincut', 0.1); K.go(W, x + s * 21, 0.1, K.eIn); K.go(L, x - s * 21, 0.1, K.eIn); K.lift(W, SUN + 12, 0.1); K.lift(L, SUN + 14, 0.1); yield 0.1; meet(1.1, SUN - 10); cam.zf = 1.5;
      K.play(W, 'flurry'); K.play(L, 'flurry'); L.t = 264; for (k = 0; k < 5; k++) { yield 0.066; meet(k === 4 ? 0.8 : 0.15, SUN + 12 - [38, 14, 30, 20, 36][k]); } K.go(W, x + s * 36, 0.1); K.go(L, x - s * 36, 0.1); yield 0.08;
    }
    // or they go up without a sound, one head down, one head up, and turn round each other. It is almost slow
    function* wheel(W, L) {
      var x = sunX(), k, q, s = sg(W, L); face2(W, L); K.play(W, 'crouchland', 0.14, 1, 2); K.play(L, 'crouchland', 0.14, 1, 2); yield 0.1; K.hit.hush(1, 0.5); K.sfx('whoosh_f', 0.4, 0.7); cam.hold = x; cam.fast = 6; cam.zf = 1.35;
      K.play(W, 'flip', 0.4); K.play(L, 'spin', 0.3); W.trail = L.trail = 1.6; K.go(W, x - s * 25, 0.34); K.go(L, x + s * 25, 0.34); K.lift(W, SUN + 10, 0.34); K.lift(L, SUN + 16, 0.34); yield 0.34; W.flip = L.flip = V.x < P.x; held(P, 'airlock'); held(V, 'airlock'); meet(0.9, SUN - 8, x); yield 0.12;
      for (k = 1; k <= 14; k++) { q = k / 14 * PI * (1 + 0); W.x = x - s * 25 * Math.cos(q); L.x = x + s * 25 * Math.cos(q); W.y = SUN + 12 + 15 * Math.sin(q); L.y = SUN + 12 - 15 * Math.sin(q); if (k === 7) { W.flip = L.flip = !W.flip; } if (k % 4 === 0) K.spark((W.x + L.x) / 2, SUN - 10, 5, k, 6, 120, 23, 19); yield 0.034; }
      meet(1, SUN - 8, x); face2(W, L); K.play(W, 'spin', 0.14); K.play(L, 'spin', 0.14); s = sg(W, L); K.go(W, x - s * 38, 0.12); K.go(L, x + s * 38, 0.12); yield 0.1;
    }
    // link 2: the ground, and nobody on it moves
    function* drop(W, L) {
      var s = sg(W, L), x = sunX(); cam.hold = x; K.play(W, 'fall'); K.play(L, 'undone'); K.hit.speed(0.2, s, true); K.sfx('whoosh_f', 0.4); K.go(W, x - s * 50, 0.24); K.go(L, x + s * 50, 0.24); K.lift(W, 0, 0.24, K.eIn); K.lift(L, 0, 0.24, K.eIn); cam.zf = 1; yield 0.24;
      face2(W, L); K.play(W, 'crouchland', 0.4, 1, 4); K.play(L, 'crouchland', 0.4, 1, 4); K.hit.slabs(W.x, -s, 1.1); K.hit.slabs(L.x, s, 1.1); K.shake(5); K.kick(0, 7); K.sfx('land', 0.5, 1); yield 0.4;
      K.hit.hush(0.9, 0.7); yield 0.35;                                         // nothing
      K.play(W, 'tell_S', 0.3, 0, 1); K.play(L, 'tell_S', 0.3, 0, 1); K.sfx('draw', 0.6, 0.8); yield 0.42;
    }
    // or locked together all the way down, and through the page, until it stops them
    function* grind(W, L) {
      var s = sg(W, L), x = sunX(), k; cam.hold = null; face2(W, L); K.play(W, 'lock', 0.08); K.play(L, 'lock', 0.08); K.go(W, x - s * 21, 0.1); K.go(L, x + s * 21, 0.1); K.lift(W, -62, 0.1); K.lift(L, -62, 0.1); yield 0.1; meet(1, -90); K.hit.speed(0.24, s, true); K.lift(W, 0, 0.24, K.eIn); K.lift(L, 0, 0.24, K.eIn); K.go(W, W.x + s * 20, 0.24); K.go(L, L.x + s * 20, 0.24); yield 0.24;
      K.hit.slabs(L.x, s, 1.4); K.shake(6); K.kick(s * 6, 6); K.sfx('land', 0.5, 1); cam.fast = 11; K.go(W, W.x + s * 70, 0.5); K.go(L, L.x + s * 70, 0.5); L.skid = 0.5; W.skid = 0.5; for (k = 0; k < 5; k++) { yield 0.09; K.spark(L.x + s * 8, -1, 9 - k, s > 0 ? PI * 1.15 : -0.15 * PI, 0.8, 220 - k * 30, 23, 19); K.shake(1.6 - k * 0.3); }
      yield 0.1; meet(1.2, -32); K.play(W, 'skid', 0.2); K.play(L, 'skid', 0.2); K.go(W, W.x - s * 30, 0.2); K.go(L, L.x + s * 30, 0.2); yield 0.24; cam.zf = 1; K.hit.hush(0.8, 0.7); yield 0.3; K.play(W, 'tell_S', 0.3, 0, 1); K.play(L, 'tell_S', 0.3, 0, 1); K.sfx('draw', 0.6, 0.8); yield 0.4;
    }
    // or like something let go of. It takes as long as it takes
    function* leaf(W, L) {
      var s = sg(W, L), x = sunX(), k; cam.hold = x; cam.fast = 4; K.hit.hush(1.5, 0.7); K.play(W, 'undone'); K.play(L, 'fall'); W.trail = L.trail = 1; K.lift(W, 0, 1.0, K.eLin); K.lift(L, 0, 1.0, K.eLin);
      for (k = 0; k < 2; k++) { K.go(W, x + s * 34, 0.46, K.eIO); K.go(L, x - s * 34, 0.46, K.eIO); yield 0.23; K.play(k ? L : W, 'spincut', 0.2, 0, 4); K.play(k ? W : L, 'aerial', 0.2, 0, 4); K.line(x - 50, (W.y + L.y) / 2 - 30, x + 50, (W.y + L.y) / 2 - 18, 1, 0.3, 19); K.sfx('whoosh_s', 1.3, 0.5); yield 0.23; s = -s; }
      K.go(W, x - s * 50, 0.14); K.go(L, x + s * 50, 0.14); yield 0.1; face2(W, L); K.play(W, 'land', 0.2); K.play(L, 'land', 0.2); W.y = L.y = 0; cam.zf = 1; yield 0.24; K.play(W, 'tell_S', 0.3, 0, 1); K.play(L, 'tell_S', 0.3, 0, 1); K.sfx('draw', 0.6, 0.8); yield 0.42;
    }
    function* through(W, L) {                      // one step, one cut, and they are past each other
      var a = W.x, b = L.x, s = sg(W, L), m = (a + b) / 2; K.pose(W, 'iaidraw', 2); K.pose(L, 'iaidraw', 2); K.sfx('dash', 1.4, 1); yield 0.1;
      K.pose(W, 'iaidraw', 3); K.pose(L, 'iaidraw', 3); W.trail = L.trail = 0.1; K.go(W, m + s * 36, 0.05, K.eLin); K.go(L, m - s * 36, 0.05, K.eLin); yield 0.03; K.line(m - s * 260, -26, m + s * 260, -26, 4, 0.5, 19); K.line(m + s * 260, -31, m - s * 260, -20, 2, 0.4, 1); yield 0.03;
      K.halt(W); K.halt(L); W.flip = s < 0; L.flip = s > 0; K.sfx('cut_big', 0.7, 1); K.sfx('clash_s', 1.5, 0.6);
    }
    // one goes over the other's blade, and for a moment there are two suns
    function* across(W, L) {
      var m = (W.x + L.x) / 2, s = sg(W, L); cam.hold = m; K.play(L, 'sprint'); K.play(W, 'sprint'); K.sfx('dash', 1.3, 1); K.go(L, m + s * 12, 0.12, K.eIn); K.go(W, m - s * 26, 0.12, K.eIn); yield 0.1; K.cut(L, 'slash2', 0.07); K.play(W, 'flip', 0.5); K.hop(W, m + s * 44, 50, 0.44); yield 0.07; K.line(m + s * 20, -10, m - s * 90, -12, 3, 0.25, 1); K.sfx('whoosh_f', 0.8);
      yield 0.12; K.ts(0.22); K.cut(W, 'spincut', 0.03); yield 0.04; K.line(m - s * 20, -92, m + s * 36, -14, 4, 0.6, 19); K.sfx('cut_big', 0.7, 1); yield 0.035; K.ts(1); K.go(L, m - s * 40, 0.16); yield 0.18; W.y = 0; K.play(W, 'crouchland', 0.3, 1, 3); K.hit.dust(W.x, s, 0.8); K.sfx('land', 0.7, 0.8); W.flip = s < 0; L.flip = s > 0; yield 0.12;
    }
    // or both of them walk. That is worse
    function* walk(W, L) {
      var m = (W.x + L.x) / 2, s = sg(W, L), k; cam.hold = m; cam.zf = 1.35; cam.fast = 3; K.play(W, 'iaidraw', 0.9, 0, 1); K.play(L, 'iaidraw', 0.9, 0, 1); K.go(W, m - s * 13, 0.8, K.eLin); K.go(L, m + s * 13, 0.8, K.eLin); for (k = 0; k < 4; k++) { yield 0.2; K.sfx('land', 1.5, 0.35 + k * 0.1); K.hit.dust((k & 1 ? W : L).x, s, 0.3); }
      K.go(W, m + s * 8, 0.24, K.eLin); K.go(L, m - s * 8, 0.24, K.eLin); yield 0.2; K.hit.hush(0.2, 0.9); yield 0.12; for (k = 0; k < 3; k++) K.line(m - s * 130, -40 + k * 13, m + s * 130, -14 - k * 9, 2 + k, 0.5, k & 1 ? 1 : 19); K.pose(W, 'iaidraw', 3); K.pose(L, 'iaidraw', 3); W.flip = s < 0; L.flip = s > 0; K.sfx('cut_big', 0.6, 1); K.sfx('clash_s', 1.4, 0.7); K.go(W, m + s * 36, 0.07, K.eLin); K.go(L, m - s * 36, 0.07, K.eLin); yield 0.08;
    }
    var passes = 0, PASS = [through, across, walk];
    function* pass(W, L) { yield* PASS[passes++ % 3](W, L); }
    // link 3: turned round, and again, and again
    function* last(W, L) {
      var k, s, m, x = (W.x + L.x) / 2; cam.hold = x; cam.zf = 1.25; yield look[3] ? 0.1 : 0.5; K.sfx('bell', 0.4, 0.6); face2(W, L); K.play(W, 'dash'); K.play(L, 'dash'); yield 0.05;
      for (k = 0; k < 6; k++) {
        s = sg(W, L); m = 46 - k * 4; W.trail = L.trail = 0.14; K.go(W, x + s * m, 0.09 - k * 0.006, K.eIO); K.go(L, x - s * m, 0.09 - k * 0.006, K.eIO); K.cut(k & 1 ? W : L, 'slash2', 0.04); K.cut(k & 1 ? L : W, 'spincut', 0.04); yield 0.045;
        meet(0.4 + k * 0.12, -[36, 16, 44, 24, 34, 28][k]); K.line(x - s * 110, -[50, 6, 20, 58, 30, 26][k], x + s * 110, -[8, 40, 46, 4, 34, 26][k], 2 + (k >> 1), 0.3, k & 1 ? 19 : 1); yield 0.05; face2(W, L);
      }
      K.halt(W); K.halt(L);
    }
    // or neither of them gives a foot of ground. The eye comes closer until there is nothing but the steel
    function* stand(W, L) {
      var s, m, k, y, x = (W.x + L.x) / 2; cam.hold = x; cam.zf = 1.3; yield look[3] ? 0.1 : 0.5; K.sfx('bell', 0.4, 0.6); face2(W, L); s = sg(W, L); m = 21; K.play(W, 'dash'); K.play(L, 'dash'); K.go(W, x - s * m, 0.1, K.eIn); K.go(L, x + s * m, 0.1, K.eIn); yield 0.1; meet(1, -30);
      K.play(W, 'flurry'); K.play(L, 'flurry'); L.t = 264; cam.fast = 2.4; cam.zf = 2;
      for (k = 0; k < 15; k++) { y = -[40, 14, 30, 22, 38, 16, 33, 26][k & 7]; meet(0.1 + (k > 10 ? 0.3 : 0), y); if (k > 3) K.line(x - 30 - k * 5, y - (k & 1 ? 12 : -12), x + 30 + k * 5, y + (k & 1 ? 12 : -12), 1 + (k >> 2) / 2, 0.16, k & 1 ? 19 : 1); if (k & 1) { K.blood(k & 2 ? W.x : L.x, -20 - k, 2, -PI / 2); } yield 0.066 - k * 0.001; }
      K.ts(0.25); K.cut(W, 'slash2', 0.07); K.cut(L, 'slash2', 0.07); yield 0.05; K.ts(1); meet(1.6, -30); cam.fast = 9; cam.zf = 1.3; K.play(W, 'skid', 0.14); K.play(L, 'skid', 0.14); K.go(W, x - s * 40, 0.14); K.go(L, x + s * 40, 0.14); yield 0.16;
    }
    // or both are gone, and the page is cut from every side, and nobody can say by whom
    function* star(W, L) {
      var x = (W.x + L.x) / 2, k, a, s = sg(W, L); cam.hold = x; cam.zf = 1.15; yield look[3] ? 0.1 : 0.5; K.sfx('bell', 0.4, 0.6); K.vanish(W); K.vanish(L); K.hit.hush(1.1, 0.6); yield 0.24;
      for (k = 0; k < 9; k++) { a = k * 2.4; K.line(x - 120 * Math.cos(a), -34 - 90 * Math.sin(a), x + 120 * Math.cos(a), -34 + 90 * Math.sin(a), 1 + k * 0.4, 0.95 - k * 0.07, k & 1 ? 19 : 1); K.sfx('cut_big', 1.3 + k * 0.05, 0.5); K.shake(0.6 + k * 0.2); yield Math.max(0.045, 0.16 - k * 0.018); }
      yield 0.16; W.hidden = L.hidden = false; put(W, x - s * 36); put(L, x + s * 36); face2(W, L); K.pose(W, 'slash2', 2); K.pose(L, 'spincut', 3); meet(1.4, -30, x); yield 0.12;
    }
    var COL = { S: 19, G: 28, F: 30 }, MID = [[race, plough, absent], [rise, throwOff, wheel], [drop, grind, leaf], [last, stand, star]], WAY = { S: 0, G: 1, F: 2 }, ways = 0, seen = {};      // by what you pressed

    // ================================================================ the hit that decides an exchange, by the move that wins it, into the next pose
    function* down(A, L, s, h) { K.play(L, 'flung'); L.trail = 0.3; K.hop(L, L.x + s * 44, h, 0.26); yield 0.26; K.play(L, 'crouchland', 0.2, 1, 3); K.hit.dust(L.x, s, 1); K.shake(3); K.sfx('land', 0.8, 1); L.skid = 0.3; K.go(L, L.x + s * 12, 0.2); L.flip = s > 0; }
    function* above(A, L) {
      var s = sg(A, L); if (look[1]) { K.play(L, 'kneel', 0.24); K.play(A, 'dash'); K.go(A, L.x - s * g(A, 34, 44), 0.12); yield 0.12; K.play(A, 'strike', 0.16, 0, 1); L.flip = s > 0; cam.zf = 1.6; K.sfx('guard_up', 1.2, 0.7); yield 0.16; return; }
      K.play(A, 'leap', 0.08); K.puff(A.x, -s * 80, true); A.trail = 0.3; K.go(A, L.x - s * 44, 0.2); K.lift(A, -46, 0.2); yield 0.12; K.play(A, 'aerial', 0.16, 0, 2); cam.zf = 1.3; yield 0.14;
    }
    var BLOW = [
      {
        S: function* (A, L, c) { var s = sg(A, L); K.play(L, 'guard', 0.08, 0, 1); K.play(A, 'sprint'); near(A, L, 'strike', 0.14); yield 0.1; K.cut(A, 'strike', 0.07); yield 0.07; c.hit(1.1); K.arc(A, 0, 36, 1); land(A, L, 1.2, 'cut'); yield* down(A, L, s, 14); yield* above(A, L); },
        G: function* (A, L, c) { var s = sg(A, L); K.cut(L, 'thrust', 0.12); K.go(L, A.x + s * 44, 0.12, K.eIn); yield 0.12; K.play(A, 'deflect'); meet(1.1, -28); yield 0.1; K.cut(A, 'kick', 0.08); near(A, L, 'kick', 0.08); yield 0.08; c.hit(1.1); land(A, L, 1.2, 'burst'); yield* down(A, L, s, 26); yield* above(A, L); },
        F: function* (A, L, c) { var s = sg(A, L); K.play(L, 'guard', 0.08, 0, 1); K.play(A, 'dash'); near(A, L, 'kick', 0.1); yield 0.1; K.vanish(A); yield 0.14; A.hidden = false; put(A, L.x + s * D.slash2[g(A, 0, 1)]); face2(A, L); L.flip = s < 0; K.cut(A, 'slash2', 0.05); yield 0.05; c.hit(1.1); land(A, L, 1.2, 'lines'); yield* down(A, L, -s, 14); yield* above(A, L); }
      },
      {
        S: function* (A, L, c) { K.cut(A, 'aerial', 0.09); near(A, L, 'aerial', 0.08); K.lift(A, L.y - 14, 0.08); yield 0.09; c.hit(1.2); K.arc(A, 0, 38, 1); land(A, L, 1.3, 'cut'); yield* onto(A, L); },
        G: function* (A, L, c) { K.cut(L, 'spincut', 0.1); K.go(L, A.x + sg(A, L) * 44, 0.1); yield 0.1; K.play(A, 'parry', 0.1); meet(1.2, A.y - 26); yield 0.1; K.cut(A, 'kick', 0.07); near(A, L, 'kick', 0.07); yield 0.07; c.hit(1.2); land(A, L, 1.3, 'burst'); yield* onto(A, L); },
        F: function* (A, L, c) { var s = sg(A, L); K.vanish(A); K.play(L, 'guard', 0.1, 0, 1); yield 0.16; A.hidden = false; put(A, L.x + s * D.spincut[g(A, 0, 1)], L.y - 8); face2(A, L); L.flip = s < 0; K.cut(A, 'spincut', 0.06); yield 0.06; c.hit(1.2); land(A, L, 1.3, 'lines'); yield* onto(A, L); }
      },
      {
        S: function* (A, L, c) { yield* pass(A, L); c.hit(1); yield 0.35; },
        G: function* (A, L, c) { K.cut(L, 'thrust', 0.08); near(L, A, 'thrust', 0.08); yield 0.08; K.play(A, 'parry', 0.1); meet(1.3, -28); K.go(L, L.x - sg(A, L) * -40, 0.16); yield 0.2; yield* pass(A, L); c.hit(1); yield 0.35; },
        F: function* (A, L, c) { K.play(A, 'feint', 0.16, 0, 3); K.play(L, 'guard', 0.1, 0, 1); yield 0.22; yield* pass(A, L); c.hit(1); yield 0.35; }
      },
      {
        S: function* (A, L, c) { near(A, L, 'strike', 0.07); K.cut(A, 'strike', 0.07); yield 0.07; c.hit(1.4); land(A, L, 1.4, 'cut'); K.play(L, 'stagger', 0.2, 0, 1); yield 0.1; },
        G: function* (A, L, c) { K.cut(L, 'strike', 0.08); near(L, A, 'strike', 0.08); yield 0.08; K.play(A, 'deflect'); meet(1.3, -34); yield 0.12; K.cut(A, 'pommel', 0.07); near(A, L, 'pommel', 0.07); yield 0.07; c.hit(1.4); land(A, L, 1.4, 'burst'); K.play(L, 'stagger', 0.2, 0, 1); yield 0.1; },
        F: function* (A, L, c) { var s = sg(A, L); K.vanish(A); K.play(L, 'guard', 0.08, 0, 1); yield 0.16; A.hidden = false; put(A, L.x + s * D.thrust[g(A, 0, 1)]); face2(A, L); L.flip = s < 0; K.cut(A, 'thrust', 0.05); yield 0.05; c.hit(1.4); land(A, L, 1.4, 'lines'); K.play(L, 'stagger', 0.2, 0, 1); yield 0.1; }
      }
    ];
    function* onto(A, L) {
      var s = sg(A, L), x = sunX(); if (look[2]) { K.play(L, 'stagger', 0.1, 0, 1); K.cut(A, 'catch', 0.1); K.go(L, x + s * g(A, 13, 15), 0.14); K.lift(L, A === V ? -61 : -44, 0.18); K.go(A, x - s * g(A, 13, 15), 0.14); K.lift(A, -44, 0.16); yield 0.1; K.play(L, 'caught', 0.12, 1, 2); cam.hold = x; cam.zf = 1.5; K.sfx('clash_g', 0.7); yield 0.14; return; }
      K.play(L, 'undone'); K.go(L, x + s * 3, 0.2); K.lift(L, g(A, -44, -50), 0.2); yield 0.06; K.play(A, 'ride', 0.18, 0, 1); K.go(A, x - s * g(A, 1, 0), 0.16); K.lift(A, g(A, -84, -74), 0.16); cam.hold = x; cam.zf = 1.4; yield 0.18; nick(A, L, L.y - 26);
    }

    // ---------------------------------------------------------------- a clash: neither. H keeps it, a little heavier
    var TIE = [
      function* (H, L, c) { var s = sg(H, L); K.cut(H, 'strike', 0.08); K.cut(L, 'strike', 0.08); K.go(H, (H.x + L.x) / 2 - s * 21, 0.08); K.go(L, (H.x + L.x) / 2 + s * 21, 0.08); yield 0.08; meet(1.6, -34); c.hit(0.5); K.play(H, 'lock', 0.08); K.play(L, 'lock', 0.08); cam.zf = 1.6; yield 0.3; K.cut(H, 'kick', 0.07); yield 0.07; nick(H, L, -20); yield* down(H, L, s, 8); yield* above(H, L); },
      function* (H, L, c) { K.cut(H, 'spincut', 0.08); K.cut(L, 'spincut', 0.08); K.go(H, (H.x + L.x) / 2 - sg(H, L) * 21, 0.08); K.go(L, (H.x + L.x) / 2 + sg(H, L) * 21, 0.08); yield 0.08; meet(1.6, SUN - 8); c.hit(0.5); K.ts(0.3); yield 0.09; K.ts(1); yield* onto(H, L); },
      function* (H, L, c) { yield* pass(H, L); meet(1.4, -26); c.hit(0.5); yield 0.35; },
      function* (H, L, c) { var s = sg(H, L); K.cut(H, 'thrust', 0.07); K.cut(L, 'thrust', 0.07); K.go(L, H.x + s * 60, 0.07); yield 0.07; meet(1.8, -26); c.hit(0.5); K.play(H, 'lock', 0.08); K.play(L, 'lock', 0.08); K.go(L, H.x + s * 42, 0.1); cam.zf = 1.6; yield 0.4; }
    ];

    function* link(i, side, m, was, c, pm) {    // side: who holds it now; m null: a clash
      var A = side === 'p' ? P : V, L = A === P ? V : P, H = was === 'p' ? P : V, U = H === P ? V : P, w = WAY[pm || (side === 'p' && m) || 'SGF'[ways++ % 3]], j = i === 1 && look[1] ? 0 : i;
      thaw(); if (R.Art.hit7) R.Art.hit7.begin && R.Art.hit7.begin(); top(A);
      if (pm) { K.ring(P.x, P.y - 22, 30, 1, 0.24, COL[pm], 4); K.ring(P.x, P.y - 22, 16, 1, 0.16, 23, 2); }      // the first thing that moves is what you pressed
      if (i < 3) yield* (A === H ? HOLD : TURN)[j](H, U, sg(H, U));
      if (i < 3) look[i + 1] = (w + (m ? 0 : 1) + (A === P ? 0 : 1)) & 1;      // the next stop: never told by one thing alone
      if (seen[i + ':' + w]) for (j = 0; j < 3; j++) if (!seen[i + ':' + j]) { w = j; break; }      // nothing twice in a fight while there is something else
      seen[i + ':' + w] = 1; yield* MID[i][w](A, L);
      if (m) yield* BLOW[i][m](A, L, c); else yield* TIE[i](H, U, c);
      row.push([-20 - (i * 13) % 34, i + 1]);
    }

    // ================================================================ it falls
    // Every hit there was comes back to where it was made. The one who takes it has not moved yet
    var ANG = [0.5, -0.6, 0.12, -1.1, 0.9];
    function* down2(A, L, s, h, far, c, n) {        // the last of them takes him off his feet
      c.fall(); if (c.hurt) c.hurt(); land(A, L, 1.3 + n * 0.1, 'cut'); K.hold(0.2); K.hit.gash(L.x, s, 80); K.shake(6); K.play(L, 'flung'); L.flip = s < 0; L.trail = 0.4; K.hop(L, L.x - s * far, h, 0.42); cam.zf = 1.25; cam.hold = (A.x + L.x - s * (far + 8)) / 2; yield 0.42;
      K.play(L, 'slam', 0.4, 1, 4); K.hit.slabs(L.x, -s, 1.4); K.hit.dust(L.x, undefined, 1.2); K.shake(4); K.sfx('land', 0.6, 1); K.go(L, L.x - s * 12, 0.24); L.skid = 0.24; yield 0.26;
    }
    function scar(x, y, a, th, life, col) { K.line(x - 84 * Math.cos(a), y - 84 * Math.sin(a), x + 84 * Math.cos(a), y + 84 * Math.sin(a), th, life, col === undefined ? 19 : col, 1); }
    var falls = 0, FALL = [
      function* (A, L, s, n, c) {               // one after the other, faster and faster
        var k, t = 0.26; for (k = 0; k < n; k++) {
          scar(L.x, row[k][0], ANG[k % 5], 3 + k, 0.5); L.white = 14; L.hurt = 0.08; K.sfx('cut_big', 0.9 + k * 0.1, 0.9); K.shake(1.5 + k); K.blood(L.x, row[k][0], 6, ANG[k % 5]); K.pose(L, k & 1 ? 'hit' : 'stagger', 1); K.go(L, L.x - s * 2, 0.06); K.hold(0.04); if (c.mark) c.mark(k + 1, n); yield t; t = Math.max(0.07, t * 0.72);
        }
        yield* down2(A, L, s, 30, 34, c, n);
      },
      function* (A, L, s, n, c) {               // each of them lifts him a little, until he hangs in the middle of the sun. The other has not looked up
        var k, h = 0, x = L.x; for (k = 0; k < n; k++) {
          h -= 74 / n; scar(x, L.y - 24, PI / 2 + (k & 1 ? 0.35 : -0.35), 3 + k, 0.4, k & 1 ? 1 : 19); L.white = 12; L.hurt = 0.06; K.play(L, 'undone'); L.t = k * 90; L.flip = k & 1 ? s > 0 : s < 0; K.lift(L, h, 0.12); K.sfx('cut_big', 0.8 + k * 0.14, 0.9); K.shake(1 + k); K.blood(x, L.y - 20, 6, PI / 2); if (c.mark) c.mark(k + 1, n); cam.zf = 1.35 - k * 0.06; yield Math.max(0.1, 0.24 - k * 0.04);
        }
        K.ts(0.25); K.hit.hush(0.2, 0.8); yield 0.07; K.ts(1); K.line(x, -190, x, 0, 5 + n, 0.5, 19, 1); K.sfx('final_blow', 0.7, 1); K.lift(L, 0, 0.1, K.eIn); yield 0.1; c.fall(); if (c.hurt) c.hurt(); land(A, L, 1.4 + n * 0.1, 'burst', -4); K.play(L, 'slam', 0.45, 1, 4); K.hit.slabs(x, 1, 1.6); K.hit.slabs(x, -1, 1.6); K.kick(0, 10); K.shake(7); K.hold(0.16); K.sfx('land', 0.45, 1); cam.hold = (A.x + x) / 2; yield 0.5;
      },
      function* (A, L, s, n, c) {               // nothing. He takes a step. Then it has all been there for a while
        var k, x; L.flip = A.x < L.x; K.play(L, 'getup7', 0.5, 3, 6); K.go(L, L.x + s * 7, 0.4, K.eLin); yield 0.42; x = L.x; K.pose(L, 'stagger', 0); K.hit.hush(0.5, 0.8); for (k = 0; k < n; k++) scar(x, row[k][0], ANG[k % 5], 1, 1.1, k & 1 ? 1 : 19); K.sfx('draw', 1.6, 0.6); yield 0.5;
        for (k = 0; k < n; k++) { scar(x, row[k][0], ANG[k % 5], 4 + k, 0.5); K.blood(x, row[k][0], 9, ANG[k % 5]); if (c.mark) c.mark(k + 1, n); } K.sfx('cut_big', 0.5, 1); L.white = 30; K.hold(0.14); yield 0.03; yield* down2(A, L, s, 18, 48, c, n);
      }
    ];
    function* fall(i, side, c) {                // side: who takes it. i: the pose it falls from, or -1 out of a link
      var L = side === 'p' ? P : V, A = L === P ? V : P, s, n = row.length; thaw(); top(A); s = sg(A, L); cam.fast = 7;
      if (i === 0 || i === 1 && look[1]) { K.play(A, 'land', 0.12); K.lift(L, 0, 0.1); K.go(A, A.x - s * 14, 0.12); yield 0.1; K.cut(A, 'iaidraw', 0.1); yield 0.08; K.go(A, L.x + s * 40, 0.05, K.eLin); A.trail = 0.1; yield 0.05; }
      else if (i === 1 && !look[1]) { K.cut(A, 'aerial', 0.1); K.lift(A, 0, 0.12, K.eIn); K.go(A, L.x + s * 44, 0.12, K.eIn); A.trail = 0.2; yield 0.12; K.play(A, 'crouchland', 0.2, 1, 3); K.shake(3); K.sfx('land', 0.7, 1); }
      else if (i === 2) { K.lift(L, 0, 0.2, K.eIn); K.lift(A, -20, 0.2, K.eIn); K.hit.speed(0.2, s, true); yield 0.2; K.play(L, 'slam', 0.4, 1, 4); K.hit.slabs(L.x, 1, 1.3); K.hit.slabs(L.x, -1, 1.3); K.shake(6); K.kick(0, 9); K.sfx('land', 0.5, 1); K.play(A, 'flip', 0.3); K.hop(A, L.x + s * 54, 24, 0.3); yield 0.34; K.play(L, 'getup7', 0.4, 0, 3); yield 0.3; }
      else if (i < 0) { K.play(A, 'dash'); A.trail = 0.2; K.go(A, L.x + s * 40, 0.1); yield 0.1; }
      // he puts his sword away. That is all
      A.flip = s < 0; K.lift(A, 0, 0.05); if (i !== 3) K.play(L, 'stagger', 0.3, 0, 1); K.play(A, 'sheathe', 0.7); cam.zf = 1.35; cam.hold = (L.x + A.x) / 2; K.hit.hush(0.8, 0.7); yield i === 3 ? 0.6 : 0.45; K.sfx('clank', 0.8, 1); yield 0.14;
      yield* FALL[falls++ % 3](A, L, s, n, c);
      if (c.dead) { row = []; if (L === V && c.kneel) K.play(L, 'kneel', 0.5); yield 0.5; if (L === V && !c.kneel) { api.killed = true; yield 0.4; reset(); st.busy = false; st.scene = false; } else yield* end(); return; }
      L.flip = A.x < L.x; K.play(L, 'getup7', 0.6, 1, 6); yield 0.42; K.face(A); K.play(A, 'land', 0.16); yield 0.12; row = []; yield* end();
    }
    // The one under it gives way: half of it, and the ground he stood on
    function* give(i, c) {
      var A = V, L = P, s, x; thaw(); top(A); s = sg(A, L); x = L.x;
      if (i === 2) { K.lift(L, 0, 0.2, K.eIn); K.lift(A, 0, 0.24, K.eIn); K.play(A, 'aerial', 0.24, 1, 3); yield 0.2; }
      K.lift(L, 0, 0.08); L.flip = s > 0; if (i === 1 && !look[1]) { K.cut(A, 'aerial', 0.1); K.lift(A, 0, 0.12, K.eIn); } else K.cut(A, i === 3 ? 'spincut' : 'strike', 0.1);
      if (i === 3) face2(A, L); K.play(L, 'flip', 0.36); L.trail = 0.3; K.go(A, x - s * 34, 0.1); K.hop(L, x + s * (s > 0 && x > 210 || s < 0 && x < -30 ? 30 : 74), 26, 0.36); yield 0.1;
      c.fall(); if (c.hurt) c.hurt(); K.arc(A, 0, 40, 1); land(A, L, 0.8, 'cut'); yield 0.26; K.play(L, 'crouchland', 0.36, 1, 3); K.hit.dust(L.x, s, 1); K.shake(2); K.play(A, 'land', 0.2); K.hit.gash(A.x + s * 30, s, 60); yield 0.4;
      // he looks at what you left there. He does not follow
      if (c.dead) { yield 0.2; row = []; yield* end(); return; }
      K.play(L, 'getup7', 0.6, 2, 6); yield 0.4; row = []; yield* end();
    }
    var api = { open: open, freeze: freeze, stand: function (m) { K.pose(V, 'tell_' + m, 2); }, link: link, fall: fall, give: give, pose: pose, _row: function () { return row; }, show: null, killed: false };      // show: what the place shows of it (_red7.js); killed: he is lying there already, nobody has to end it (_altar.js)
    return api;
  }
  R.Red7Moves = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
