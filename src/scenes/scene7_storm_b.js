// SHOW ME MY RIVAL - the other ways out of the three frozen poses of the Storm (scene7_storm.js holds the way through, and says what
// X, put, look, raise, at, touch, meet and land do): steel on steel, letting go, and him turning it round.
(function (R) {
  'use strict';
  var PI = Math.PI;
  // B: the hands of scene7_storm.js. B.d() is the side the sea is on: read it when a movement starts, never before.
  R.Storm7b = function (B) {
    var st = B.st, K = B.K, P = B.P, V = B.V, cam = B.cam, X = B.X, put = B.put, look = B.look, raise = B.raise, at = B.at, cp = B.cp, cr = B.cr, touch = B.touch, meet = B.meet, land = B.land, d = 1;
    function sided(f) { return function* (c, rm) { d = B.d(); yield* f(c, rm); }; }
    // ================================================================ steel on steel: the same pose again, and it cost nothing
    var CLASH = [
      function* () { var k; K.play(P, 'clash'); K.play(V, 'clash'); K.go(P, X(74), 0.06); meet(1.2, -32); yield 0.12; K.play(P, 'flurry'); K.play(V, 'flurry'); V.t = 264; for (k = 0; k < 5; k++) { yield 0.066; meet(0.15, -26 - (k * 7) % 18); } meet(1, -30); K.go(V, X(34), 0.12); K.go(P, X(66), 0.12); K.play(V, 'stagger', 0.12, 0, 1); K.play(P, 'strike', 0.12, 1, 3); yield 0.12; },
      function* () { var k; K.cut(P, 'aerial', 0.06); K.play(V, 'strike', 0.12, 1, 3); K.go(P, X(48), 0.06); yield 0.06; for (k = 0; k < 4; k++) { meet(0.3, -58 + (k * 11) % 20); touch(-50 - k * 6, 24); K.play(k & 1 ? P : V, 'slash2', 0.08, 2, 4); K.play(k & 1 ? V : P, 'strike', 0.08, 2, 4); yield 0.085; } meet(1.1, -56); K.go(P, X(52), 0.1); K.play(P, 'aerial', 0.12, 0, 2); yield 0.12; },
      function* () { var k; for (k = 0; k < 3; k++) { K.play(P, 'spin', 0.14); K.play(V, 'spin', 0.14); K.go(P, X(k & 1 ? 104 : 62), 0.13, K.eIO); K.go(V, X(k & 1 ? 66 : 108), 0.13, K.eIO); yield 0.07; meet(0.6 + k * 0.3, P.y - 22); yield 0.07; look(P, k & 1 ? d : -d); look(V, k & 1 ? -d : d); } K.go(P, X(104), 0.1); K.go(V, X(66), 0.1); look(P, d); look(V, -d); yield 0.1; }
    ];
    // ================================================================ let go: what was held falls
    var OUT = [
      function* (c) {                          // through him, and out the other side of the breath
        K.pose(P, 'iaidraw', 1); K.go(P, X(78), 0.2); yield 0.24; K.hit.hush(0.2, 0.7); K.cut(P, 'iaidraw', 0.05); K.play(V, 'stagger', 0.2, 0, 2); K.go(V, X(46), 0.1); P.trail = 0.3; K.go(P, X(112), 0.4); yield 0.05; K.line(X(150), -26, X(0), -30, 5, 0.3); yield 0.3;
        c.fall(); land(V, 1.2, 'ink'); K.play(V, 'kneel', 0.3); touch(-20, 30); yield 0.6;
      },
      function* (c) {                          // one kick off his chest. He comes down with what you left in him
        K.cut(P, 'kick', 0.08); K.go(P, X(44), 0.08); yield 0.08; c.fall(); land(V, 1.2, 'burst'); touch(-50, 60); K.play(P, 'flip', 0.42); P.trail = 0.4; K.hop(P, X(124), 26, 0.42); P.land = 'crouchland'; yield 0.16; K.play(V, 'slamwall', 0.6, 2, 4); K.lift(V, 0, 0.3, K.eIn); K.go(V, X(24), 0.3); yield 0.3; K.hit.dust(V.x, -d, 0.9); yield 0.45;
      },
      function* (c) {
        K.cut(P, 'spincut', 0.08); yield 0.08; K.arc(P, 0, 34, 1); c.fall(); land(V, 1.3, 'cut'); K.go(P, X(126), 0.5); K.go(V, X(52), 0.5); K.play(V, 'flung'); K.lift(P, at(-110), 0.12); yield 0.1; K.hit.peak('pane'); st.flipY = false; raise(0); K.lift(P, 0, 0.36, K.eIn); K.lift(V, 0, 0.3, K.eIn); P.trail = V.trail = 0.4; yield 0.3; K.play(V, 'slam'); K.hit.dust(V.x, d, 1); K.shake(3); yield 0.06; K.play(P, 'crouchland', 0.3); yield 0.7; K.play(V, 'rise', 0.3); yield 0.2;
      }
    ];
    // ================================================================ he turns it round
    function* thrownP(x, how) { K.play(P, 'flung'); P.trail = 0.4; K.hop(P, x, 26, 0.34); yield 0.32; K.play(P, how || 'slam'); K.hit.dust(P.x, -d, 1); K.shake(3); K.sfx('land', 0.7, 1); yield 0.5; K.play(P, 'rise', 0.3); yield 0.25; }
    var LOSE = [
      {
        S: function* (c) { K.go(V, X(20), 0.12); K.play(V, 'dash', 0.1); yield 0.12; touch(-30, 40); K.cut(V, 'spincut', 0.12); V.trail = 0.3; K.go(V, X(48), 0.12, K.eIn); yield 0.12; cr(); K.arc(V, 0, 40, 1); c.hurt(); land(P, 1.3, 'cut'); yield* thrownP(X(150)); },
        G: function* (c) { K.cut(V, 'catch', 0.09); yield 0.09; K.play(P, 'caught'); K.sfx('clash_g', 0.6); K.go(V, X(46), 0.1); K.go(P, X(76), 0.1); K.lift(P, -17, 0.16); K.hold(0.08); yield 0.34; K.cut(V, 'hurl', 0.2); yield 0.2; c.hurt(); land(P, 1.3, 'burst'); yield* thrownP(X(156)); },
        F: function* (c) { K.vanish(V); touch(-26, 50); yield 0.3; V.hidden = false; put(V, X(112), 0); look(V, d); look(P, d); K.cut(V, 'kick', 0.1); yield 0.1; c.hurt(); land(P, 1.2, 'lines'); K.play(P, 'flung'); K.hop(P, X(12), 8, 0.18, -30); yield 0.17; K.play(P, 'slamwall'); touch(-40, 50); K.shake(3); yield 0.2; K.lift(P, 0, 0.22, K.eIn); yield 0.5; look(P, -d); K.play(P, 'rise', 0.3); yield 0.25; }
      },
      {
        S: function* (c) { K.play(V, 'kickoff', 0.16, 0, 3); touch(-44, 40); yield 0.12; K.cut(V, 'aerial', 0.1); V.trail = 0.3; K.go(V, X(34), 0.1, K.eIn); yield 0.1; cr(); K.arc(V, 0, 42, 1); c.hurt(); land(P, 1.4, 'cut'); K.lift(V, 0, 0.3, K.eIn); V.land = 'crouchland'; yield* thrownP(X(140)); },
        G: function* (c) { K.cut(V, 'catch', 0.08); K.go(P, X(44), 0.08); yield 0.08; K.play(P, 'caught'); K.sfx('clash_g', 0.6); K.hold(0.08); yield 0.22; K.cut(V, 'hurl', 0.16); yield 0.16; c.hurt(); land(P, 1.4, 'burst'); K.play(P, 'flung'); K.go(P, X(110), 0.2, K.eIn); K.lift(P, 0, 0.2, K.eIn); yield 0.2; K.play(P, 'slam'); K.hit.slabs(P.x, -d, 1.2); K.shake(4); K.lift(V, 0, 0.3, K.eIn); V.land = 'crouchland'; yield 0.7; K.play(P, 'rise', 0.3); yield 0.2; },
        F: function* (c) { K.vanish(V); touch(-50, 60); yield 0.24; V.hidden = false; put(V, X(70), -104); look(V, d); K.cut(V, 'aerial', 0.1); yield 0.1; c.hurt(); land(P, 1.4, 'lines'); K.play(P, 'flung'); K.lift(P, 0, 0.18, K.eIn); K.go(P, X(40), 0.18); yield 0.17; K.play(P, 'slam'); K.hit.slabs(P.x, d, 1.1); K.shake(4); K.lift(V, 0, 0.3, K.eIn); V.land = 'crouchland'; K.go(V, X(120), 0.3); yield 0.7; K.play(P, 'rise', 0.3); yield 0.2; }
      },
      { S: turned, G: turned, F: turned }
    ];
    function* turned(c, rm) {                  // in the air he is suddenly the one above, and it is you the roof comes up to
      var k, x = X(112);
      if (rm === 'S') { K.cut(V, 'spincut', 0.1); yield 0.1; cr(); K.arc(V, 0, 40, 1); }
      else if (rm === 'G') { K.cut(V, 'catch', 0.1); yield 0.1; K.play(P, 'caught'); K.sfx('clash_g', 0.6); yield 0.14; }
      else { K.vanish(V); yield 0.2; V.hidden = false; put(V, X(100), at(-118)); K.cut(V, 'aerial', 0.08); yield 0.08; }
      meet(1, P.y - 20); K.play(P, 'flung'); K.play(V, 'aerial', 0.2, 1, 2); cam.hold = x; K.go(V, x + d * 6, 0.14); K.go(P, x - d * 4, 0.14); K.lift(V, at(-112), 0.14); K.lift(P, at(-90), 0.14); yield 0.12;
      K.hit.peak('pane'); st.flipY = false; raise(100); K.hit.speed(0.4, d, true); K.sfx('whoosh_f', 0.4); P.trail = V.trail = 0.6;
      for (k = 0; k < 18; k++) { raise(100 * (1 - Math.pow((k + 1) / 18, 2))); yield 0.016; }
      K.lift(V, -36, 0.13, K.eIn); K.lift(P, 0, 0.13, K.eIn); yield 0.13;
      st.rise = 0; put(P, x - d * 4, 0); K.play(P, 'slam'); K.pose(V, 'aerial', 3); c.hurt(); land(P, 1.6, 'burst', -8); K.hit.slabs(P.x, d, 1.4); K.hit.slabs(P.x, -d, 1.3); K.ring(P.x, 0, 90, 0.24, 0.6, 28, 6); K.shake(5); yield 0.1; K.play(V, 'flip', 0.36); K.hop(V, X(44), 24, 0.36); V.land = 'land'; yield 0.8; K.play(P, 'rise', 0.3); yield 0.3;
    }
    [CLASH, OUT].forEach(function (l) { for (var i = 0; i < 3; i++) l[i] = sided(l[i]); });
    LOSE.forEach(function (l) { for (var k in l) l[k] = sided(l[k]); });
    return { clash: CLASH, out: OUT, lose: LOSE };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
