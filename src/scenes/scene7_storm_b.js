// SHOW ME MY RIVAL - the other ways out of the three frozen poses of the Storm (scene7_storm.js holds the way through, and says what
// X, put, look, raise, at, touch, meet and land do): steel on steel, letting go, and him turning it round.
//
// How he turns it round. Never the way a man would:
//             his Strike cuts your Feint               his Guard takes your Strike              his Feint goes round your Guard
//   POSE 0    his six blades stand end to end:         the halo is a mill, your sword is in     he falls into the sea. His shadow climbs
//             one sword as high as the sky             it, and it turns                         it, you look up, he comes out at your feet
//   POSE 1    one line through you. Nothing            into the sea with you, down inside it,   the six hang in the air round you, and
//             happens. Then it does                    and out at the bottom                    he walks on them
//   POSE 2    down with you, the halo a drill          he sets you down by the throat, quietly. his blades fall with you, one after the
//             under him                                Then not                                 other. He is not behind them
(function (R) {
  'use strict';
  var PI = Math.PI;
  // B: the hands of scene7_storm.js. B.d() is the side the sea is on: read it when a movement starts, never before.
  R.Storm7b = function (B) {
    var st = B.st, K = B.K, P = B.P, V = B.V, cam = B.cam, X = B.X, put = B.put, look = B.look, raise = B.raise, at = B.at, cr = B.cr, touch = B.touch, meet = B.meet, land = B.land, d = 1, W = K.wheel;
    var home = { P: {}, V: {} };

    // ---------------------------------------------------------------- small hands
    function n_(x) { return d > 0 ? X(0) - x : x - X(0); }                                     // how far x is from the sea: X(n_(x)) === x
    function run(a, x, t, e) { K.go(a, x, t, e); if (t > 0) a.mx1 = x; else a.x = a.px = x; }   // go(), also into the last units before the sea
    function side(t) { return -PI / 2 - d * t; }                                               // an angle: 0 up, PI / 2 away from the sea, -PI / 2 into it
    // his six blades: thrown to a place in the air (they stay there), set, dropped, called home
    function toss(k, x, y, T, delay, a) { var b = W.bl[k]; if (!W.on) return; b.x0 = b.x; b.y0 = b.y; b.x1 = x; b.y1 = y; b.a0 = b.a; b.a1 = a === undefined ? Math.atan2(y - b.y, x - b.x) : a; b.t = -(delay || 0); b.T = T; b.m = 4; b.snd = false; }
    function set(k, x, y, a) { var b = W.bl[k]; if (!W.on) return; b.x = x; b.y = y; b.a = a; b.m = 6; }
    function loosen(k, vx, vy, sp, wait) { var b = W.bl[k]; if (!W.on) return; b.vx = vx; b.vy = vy; b.sp = sp; b.t = -(wait || 0); b.m = 5; }
    function recall(T, gap) { var k, b; for (k = 0; k < 6; k++) { b = W.bl[k]; if (b.m > 3) { b.x0 = b.x; b.y0 = b.y; b.a0 = b.a; b.t = 0; b.T = T + k * (gap || 0); b.m = 3; } } }
    function rise(to) { var n = to - (st.rise || 0), k, b; raise(to); for (k = 0; k < 6; k++) { b = W.bl[k]; b.y -= n; b.y0 -= n; b.y1 -= n; } W.y -= n; }
    // the sea comes in over the roof by n units, and goes out again. ebb() when it is back where it belongs
    var sea = 0, seaT = 0, seaV = 6, seaAt = 0, own = null;
    function tide(n, v) { seaT = n; seaV = v || 6; if (own) return; own = st.behind; sea = 0; seaAt = st.clock; st.behind = function (g, ox, fy, h) { sea += (seaT - sea) * Math.min(1, Math.max(0, st.clock - seaAt) * seaV); seaAt = st.clock; if (sea > 6) own(g, ox + d * (sea - 76), fy, h); own(g, ox + d * sea, fy, h); }; }
    function ebb() { if (own) { st.behind = own; own = null; } sea = seaT = 0; }
    // into the sea and out of it: in there a body is only its shape
    function under(a, col) { if (col && !a.tint) a.tc0 = a.tcol; a.tint = col; a.tcol = col || a.tc0 || a.tcol; a.trail = 0; if (a === V) W.mute = !!col; }
    function halo() { var k, b, a; W.x = V.x; W.y = V.y - 31; W.vx = W.vy = 0; for (k = 0; k < 6; k++) { b = W.bl[k]; a = -PI / 2 + (k - W.rot) * PI / 3; if (b.m) continue; b.x = W.x + Math.cos(a) * 11; b.y = W.y + Math.sin(a) * 11; b.a = a; b.vx = b.vy = 0; b.home = 1; } }      // it is where he is, at once
    function* getUp(t) { yield t; look(P, (V.x - P.x) >= 0 ? 1 : -1); K.play(P, 'rise', 0.36); yield 0.34; }
    // he hits the floor on his back: the one big thing, or what is left of it
    function floor(pw, s) { K.halt(P); P.airborne = false; P.y = 0; K.play(P, 'slam', 0.62, 1, 4); K.hit.dust(P.x, undefined, pw); K.shake(2 + 2 * pw); K.sfx('land', 0.7, 1); if (pw >= 1) { K.hit.slabs(P.x, -1, pw); K.hit.slabs(P.x, 1, pw); K.ring(P.x, 0, 50 + 30 * pw, 0.24, 0.5, 28, 5); } else K.puff(P.x, s * 70, true); }
    function* thrown(x, h, t) { K.play(P, 'flung'); P.trail = t; K.hop(P, x, h, t); P.mx1 = x; yield t; floor(0.8, P.x > V.x ? 1 : -1); K.go(P, P.x + (P.x > V.x ? 9 : -9), 0.3); P.skid = 0.3; }
    function keep() { [[P, home.P], [V, home.V]].forEach(function (q) { var a = q[0], h = q[1]; h.x = a.x; h.y = a.y; h.c = a.anim; h.f = st._frame(a); h.flip = a.flip; }); }
    // back into the pose it began in, so that the freeze that follows is no jump
    function* back(t, vf, pf) {
      var hp = home.P, hv = home.V; K.halt(P); K.halt(V); run(P, hp.x, t, K.eIO); run(V, hv.x, t, K.eIO); P.trail = V.trail = t;
      if (P.y || hp.y) K.lift(P, hp.y, t, K.eIO); if (V.y || hv.y) K.lift(V, hv.y, t, K.eIO);
      P.flip = hp.flip; V.flip = hv.flip; K.play(P, hp.c, t, pf === undefined ? Math.max(0, hp.f - 1) : pf, hp.f); K.play(V, hv.c, t, vf === undefined ? Math.max(0, hv.f - 1) : vf, hv.f); yield t;
    }
    // one contact of a quick exchange
    function hitS(k, y, a, ca, b, cb) { K.play(a, ca, 0.09, 2, 4); K.play(b, cb, 0.09, 2, 4); meet(k, y); }

    // ================================================================ steel on steel: the same pose again, and it cost nothing
    var turn = [0, 0, 0];
    var CLASH = [
      [function* () {                          // he gets his blade between, and for a second it is all hands
        var k; keep(); K.play(V, 'lock', 0.1); K.play(P, 'lock', 0.1); run(P, X(74), 0.06); meet(1.1, -34); yield 0.14;
        K.play(P, 'flurry'); K.play(V, 'flurry'); V.t = 264; run(V, X(46), 0.3); run(P, X(88), 0.3); for (k = 0; k < 4; k++) { yield 0.066; meet(k === 3 ? 0.5 : 0.12, -[40, 14, 30, 20][k]); }
        // round each other: his back is to the roof, yours to the sea
        yield 0.05; K.play(P, 'spin', 0.16); K.play(V, 'spin', 0.16); P.trail = V.trail = 0.2; run(P, X(40), 0.15, K.eIO); run(V, X(82), 0.15, K.eIO); yield 0.08; meet(0.6, -44); yield 0.08; look(P, -d); look(V, d); hitS(0.3, -14, P, 'strike', V, 'slash2'); yield 0.11;
        // and round again, and the hilt into his teeth
        K.play(P, 'slide', 0.16, 1, 3); run(P, X(82), 0.16, K.eIO); K.hit.dust(P.x, -d, 0.5); K.play(V, 'aerial', 0.16, 0, 4); K.hop(V, X(44), 20, 0.17); yield 0.18; look(P, d); look(V, -d); K.cut(P, 'pommel', 0.07); run(P, X(78), 0.07); yield 0.07; meet(1.1, -36);
        yield 0.05; yield* back(0.13, 0, 1);
      }, function* () {                        // you go to the sea for it
        keep(); K.cut(V, 'slash2', 0.07); yield 0.07; meet(0.9, -30); K.play(P, 'leap', 0.08); P.trail = 0.6; K.hop(P, X(20), 34, 0.2, -40); P.mx1 = X(16); run(V, X(60), 0.2, K.eIO); yield 0.1; look(V, d); yield 0.09;
        look(P, -d); touch(-42, 40); K.play(P, 'kickoff', 0.13, 0, 2); yield 0.13; K.cut(P, 'spincut', 0.1); run(P, X(88), 0.22, K.eLin); K.lift(P, 0, 0.22, K.eIn); P.land = 'crouchland'; K.play(V, 'guard', 0.08, 0, 1); yield 0.09; meet(0.8, -46); yield 0.05;
        K.play(V, 'spin', 0.12); run(V, X(50), 0.12); yield 0.09; look(P, d); look(V, -d); K.play(P, 'flurry'); K.play(V, 'flurry'); V.t = 264; run(P, X(84), 0.1); meet(0.2, -16); yield 0.066; meet(0.2, -38); yield 0.066; meet(0.2, -22); yield 0.12;
        K.cut(V, 'thrust', 0.06); yield 0.06; K.play(P, 'parry', 0.1); meet(1.1, -28); yield 0.06; yield* back(0.13, 0, 1);
      }],
      [function* () {                          // off the sea and back against it: once round you
        keep(); K.play(V, 'kickoff', 0.1, 1, 3); touch(-40, 30); yield 0.08; K.cut(V, 'spincut', 0.07); run(V, X(38), 0.07); K.cut(P, 'aerial', 0.07); yield 0.07; meet(0.8, -62); yield 0.04;
        run(V, X(92), 0.2, K.eIO); cam.zf = 1; K.lift(V, -62, 0.1); K.lift(P, -32, 0.12); run(P, X(50), 0.12); P.trail = V.trail = 0.6; K.play(V, 'spin', 0.12); yield 0.09; meet(0.2, -76); look(P, -d); yield 0.07; look(V, d); K.lift(V, -46, 0.12); hitS(0.3, -52, V, 'strike', P, 'slash2'); yield 0.09;
        hitS(0.2, -78, P, 'strike', V, 'slash2'); yield 0.08; K.play(P, 'spin', 0.14); K.play(V, 'spin', 0.14); run(P, X(76), 0.16, K.eIO); K.lift(P, -80, 0.09); run(V, X(30), 0.16, K.eIO); K.lift(V, -40, 0.12); yield 0.08; meet(0.3, -70); yield 0.09; look(P, d); look(V, -d);
        K.cut(P, 'kick', 0.08); run(P, X(50), 0.08, K.eIn); K.lift(P, -50, 0.08); K.play(V, 'guard', 0.08, 0, 1); yield 0.08; meet(1.2, -58); run(V, home.V.x, 0.07, K.eIn); yield 0.07; touch(-58, 54); touch(-36, 34); K.shake(2); yield* back(0.1, 0, 0);
      }, function* () {                        // he does not even take his back off the water. The six come one after the other
        var k, y = [-66, -34, -78, -46, -60, -56], T = [0.07, 0.07, 0.07, 0.05, 0.05, 0.09], s;
        keep(); K.play(V, 'guard', 0.12, 0, 1); run(P, X(80), 0.12); K.play(P, 'guard', 0.1, 0, 0); P.trail = 0.2; for (k = 0; k < 6; k++) toss(k, V.x - d * 2, -110 + k * 16, 0.08, k * 0.01, side(PI / 2)); yield 0.2;
        for (k = 0; k < 6; k++) {
          if (k === 5) yield 0.13; toss(k, P.x + d * 17, y[k], T[k], 0, side(PI / 2 + (P.y - 24 - y[k]) * 0.004)); if (k === 5) K.cut(P, 'spincut', T[k]); yield T[k]; if (k < 5) K.play(P, k & 1 ? 'slash2' : 'strike', 0.09, 2, 4);
          s = P.x + d * 17; K.spark(s, y[k], k === 5 ? 14 : 7, k & 1 ? -PI / 2 : PI / 2, 2.2, 230, 23, 21); K.arc(P, k & 1, 26, k === 5 ? 1 : 0); K.sfx('parry', 0.9 + k * 0.08, 0.8); K.hit.hot(s, y[k], 0.7); K.hold(k === 5 ? 0.06 : 0.02); K.kick(-d * 2, k & 1 ? -2 : 2);
          if (k === 5) { K.punch(0.12); K.shake(2); K.ring(s, y[k], 26, 1, 0.2, 22, 3); }
          loosen(k, d * (40 + k * 22), (k & 1 ? 60 : -170) - k * 10, (k & 1 ? 1 : -1) * 13); run(P, P.x + (k < 5 ? -d * 1.5 : 0), 0.04);
        }
        yield 0.05; recall(0.15, 0.01); yield* back(0.23, undefined, 0);
      }],
      [function* () {                          // two wheels in the air, one in the other
        var k; keep(); cam.hold = X(n_((P.x + V.x) / 2));
        for (k = 0; k < 4; k++) {
          K.play(P, 'spin', 0.15 - k * 0.015); K.play(V, 'spin', 0.15 - k * 0.015); P.trail = V.trail = 0.2; run(P, k & 1 ? home.P.x : home.V.x, 0.14 - k * 0.015, K.eIO); run(V, k & 1 ? home.V.x : home.P.x, 0.14 - k * 0.015, K.eIO); K.lift(P, home.P.y - (k & 1 ? 0 : 14), 0.12, K.eIO); K.lift(V, home.V.y - (k & 1 ? 0 : -10), 0.12, K.eIO);
          yield 0.075 - k * 0.008; meet(0.2 + k * 0.15, (P.y + V.y) / 2 - [40, 10, 30, 20][k]); K.kick(0, 0, k & 1 ? 3 : -3); yield 0.07 - k * 0.007; look(P, k & 1 ? d : -d); look(V, k & 1 ? -d : d);
        }
        K.play(P, 'flurry'); K.play(V, 'flurry'); V.t = 264; for (k = 0; k < 3; k++) { yield 0.066; meet(0.15, P.y - [34, 8, 22][k]); } yield 0.05; K.cut(P, 'kick', 0.07); K.play(V, 'guard', 0.07, 0, 1); yield 0.07; meet(1.2, P.y - 18); run(P, home.P.x - d * 16, 0.09); run(V, home.V.x + d * 14, 0.09); yield 0.1; yield* back(0.2, 0, 0); cam.hold = null;
      }, function* () {                        // apart, together. Apart, together. Each time from further, and sooner
        var k, r = [26, 34, 42], T = [0.12, 0.1, 0.085], m; keep(); m = (P.x + V.x) / 2; cam.hold = m; cam.zf = 1;
        K.cut(V, 'aerial', 0.07); K.cut(P, 'spincut', 0.07); yield 0.07; meet(0.6, P.y - 20);
        for (k = 0; k < 3; k++) {
          K.play(P, 'flip', T[k] * 1.6, 1, 4); K.play(V, 'flip', T[k] * 1.6, 1, 4); P.trail = V.trail = 0.4; run(P, m - d * (19 + r[k]), T[k]); run(V, m + d * (21 + r[k] * 0.8), T[k]); K.lift(P, home.P.y + [-16, 12, -10][k], T[k]); K.lift(V, home.V.y + [14, -20, 10][k], T[k]); yield T[k] + (k === 2 ? 0.12 : 0.02);
          K.cut(P, ['aerial', 'spincut', 'aerial'][k], T[k] * 0.8); K.cut(V, ['spincut', 'aerial', 'spincut'][k], T[k] * 0.8); run(P, m - d * 18, T[k] * 0.8, K.eIn); run(V, m + d * 20, T[k] * 0.8, K.eIn); K.lift(P, home.P.y, T[k] * 0.8, K.eIn); K.lift(V, home.V.y, T[k] * 0.8, K.eIn); yield T[k] * 0.8;
          meet([0.5, 0.8, 1.15][k], (P.y + V.y) / 2 - 22); K.kick(0, 0, k & 1 ? 4 : -4); if (k === 2) K.ring(m, (P.y + V.y) / 2 - 22, 60, 1, 0.3, 28, 4); yield 0.035;
        }
        yield 0.06; yield* back(0.16, 0, 0); cam.hold = null;
      }]
    ];
    function clash(i) { return function* () { d = B.d(); yield* CLASH[i][turn[i]++ & 1](); }; }

    // ================================================================ let go: what was held falls
    function* rest(c, t) { if (c.dead) { K.play(V, 'kneel', 0.3); yield t + 0.2; } else { yield t; K.play(V, 'rise', 0.4); yield 0.35; } }
    var OUT = [
      function* (c) {                          // through him, to the very face of the sea. The hilt clicks. Then he knows
        K.play(P, 'iaidraw', 0.26, 0, 1); run(P, X(80), 0.26); K.play(V, 'stagger', 0.26, 0, 1); run(V, X(46), 0.26); K.hit.hush(0.5, 0.7); yield 0.34;
        K.cut(P, 'iaidraw', 0.05); P.trail = 0.3; run(P, X(20), 0.09, K.eLin); yield 0.05; c.fall(); K.line(X(110), -25, X(4), -29, 4, 0.3); K.sfx('cut_big', 1.1, 0.8); K.hold(0.05); yield 0.05; touch(-28, 26); yield 0.42;
        K.play(P, 'sheathe', 0.4); yield 0.34; K.sfx('tick', 0.8, 1); K.spark(P.x - d * 6, -16, 3, PI / 2, 1, 60, 23, 22); yield 0.1;
        land(V, 0.9, 'ink'); K.slash(V.x, -28, 30, d > 0 ? PI : 0, -d, 6, 0.5, 1); K.play(V, 'kneel', 0.26); K.go(V, V.x - d * 7, 0.3); touch(-28, 70); yield 0.3; K.puff(V.x, -d * 40, true);
        yield* rest(c, 0.55); look(P, -d);
      },
      function* (c) {                          // it is the sea you cut. It lets go of him
        var k, y;
        cam.hold = X(60); K.play(P, 'aerial', 0.24, 1, 2); K.lift(P, P.y - 10, 0.24); K.hit.hush(0.4, 0.5); yield 0.28;
        K.cut(P, 'aerial', 0.05); run(P, X(44), 0.05); yield 0.05; c.fall(); land(V, 0.9, 'cut'); K.pose(V, 'slamwall', 1); K.line(X(3), -112, X(3), -6, 5, 0.4); K.lift(P, 0, 0.3, K.eIn); P.land = 'crouchland'; P.trail = 0.3; y = P.y;
        for (k = 0; k < 5; k++) { touch(-70 + k * 16, 26 + k * 6); K.spark(X(4), -70 + k * 16, 5, side(PI / 2), 0.8, 190, 28, 9); yield 0.055; }
        // you are down, and your back is to him. He hangs there one breath longer
        yield 0.05; K.play(P, 'flip', 0.36); P.trail = 0.3; K.hop(P, X(104), 16, 0.36); P.land = 'land'; yield 0.2; K.play(V, 'slamwall', 0.42, 2, 4); K.lift(V, 0, 0.3, K.eIn); run(V, X(34), 0.32); yield 0.3; K.hit.dust(V.x, -d, 0.9); K.shake(2.5); K.kick(0, 4); touch(-6, 60); K.sfx('splash', 0.7, 0.9); K.play(V, 'kneel', 0.24); yield 0.2;
        yield* rest(c, 0.6); cam.hold = null;
      },
      function* (c) {                          // one turn of the wrist, the picture comes right, and all of it comes down round you. You are standing
        var k, x = X(84), a;
        K.hit.hush(0.3, 0.6); yield 0.16; K.cut(P, 'spincut', 0.07); yield 0.07; K.arc(P, 0, 34, 1); c.fall(); land(V, 1, 'pane'); K.play(V, 'flung'); K.go(P, X(116), 0.6); K.go(V, X(62), 0.6);
        st.flipY = false; K.lift(P, at(-86), 0.1); K.lift(V, at(-72), 0.1); yield 0.08; rise(70); cam.hold = x; K.play(P, 'aerial', 0.4, 0, 2); P.trail = V.trail = 0.6;
        for (k = 0; k < 6; k++) loosen(k, d * [-60, 70, -20, 110, 10, 40][k], -90 - k * 22, (k & 1 ? 1 : -1) * 8);
        for (k = 0; k < 14; k++) { rise(70 * (1 - Math.pow((k + 1) / 14, 2))); yield 0.016; } st.rise = 0;
        K.lift(V, 0, 0.15, K.eIn); K.lift(P, 0, 0.22, K.eIn); P.land = 'crouchland'; yield 0.15; K.halt(V); V.airborne = false; V.y = 0; K.play(V, 'slam', 0.7, 1, 4); K.hit.dust(V.x, undefined, 1.2); K.hit.slabs(V.x, d, 1); K.ring(V.x, 0, 70, 0.24, 0.5, 28, 5); K.shake(4); K.kick(0, 6); K.sfx('splash', 0.5, 1); yield 0.5;
        look(P, -d); K.play(P, 'rise', 0.4); yield 0.35; cam.hold = null; yield* rest(c, 0.3); recall(0.3, 0.04);
      }
    ];

    // ================================================================ he turns it round
    // the six in one line from his hand, a: where it points
    function rod(a) { var k, x = V.x - d * 12, y = V.y - 36, r; for (k = 0; k < 6; k++) { r = 10 + k * 17; set(k, x + Math.cos(a) * r, y + Math.sin(a) * r, a); } }
    var LOSE = [
      {
        S: function* (c) {                     // one sword as high as the sky
          var k, a, r;
          K.play(P, 'feint', 0.3, 0, 4); run(P, X(94), 0.3, K.eIO); K.play(V, 'tell_S', 0.3, 0, 3); run(V, X(40), 0.2); cam.zf = 1; cam.hold = X(82); K.hit.hush(0.75, 0.42); a = side(-0.16);
          for (k = 0; k < 6; k++) { r = 10 + k * 17; toss(k, X(40) - d * 12 + Math.cos(a) * r, -36 + Math.sin(a) * r, 0.1, k * 0.055, a); } for (k = 0; k < 6; k++) { yield 0.055; K.sfx('tick_low', 0.7 + k * 0.1, 0.8); }
          yield 0.1; K.play(P, 'guard', 0.12, 0, 1); look(P, d); r = X(40) - d * 12; for (k = 0; k < 4; k++) { K.line(r + Math.cos(a) * (8 + k * 26), -36 + Math.sin(a) * (8 + k * 26), r + Math.cos(a) * (38 + k * 26), -36 + Math.sin(a) * (38 + k * 26), 3, 0.12, 22); yield 0.035; } K.spark(r + Math.cos(a) * 112, -36 + Math.sin(a) * 112, 8, a, 3, 120, 23, 22); K.sfx('bell', 1.4, 0.5); yield 0.26;
          K.cut(V, 'strike', 0.11); for (k = 0; k < 7; k++) { r = (k + 1) / 7; rod(side(-0.16 + (PI / 2 + 0.3) * r * r * r)); if (k === 4) K.slash(V.x - d * 12, -34, 116, d > 0 ? PI + 0.5 : -0.5, -d, 22, 1, 1); yield 0.016; }
          cr(); K.sfx('cut_big', 0.7, 1); c.hurt(); land(P, 1.5, 'cut', -16); floor(1.4, -d); K.hit.gash(V.x - d * 20, -d, 120); K.kick(0, 10, -d * 5); K.shake(6); for (k = 0; k < 4; k++) K.puff(V.x - d * (30 + k * 26), k & 1 ? 60 : -60, true);
          yield 0.16; K.play(P, 'flung'); P.trail = 0.3; K.hop(P, X(142), 22, 0.32); for (k = 0; k < 6; k++) loosen(k, d * (k * 9 - 20), -150 - k * 26, (k & 1 ? 1 : -1) * 9); yield 0.32; floor(0.7, -d); cam.hold = X(94); yield 0.36; K.play(V, 'land', 0.3); recall(0.24, 0.05); yield* getUp(0.36);
        },
        G: function* (c) {                     // the mill
          var k, u, a, hx, hy, r = 32, x;
          K.play(P, 'tell_S', 0.1, 1, 3); run(P, X(92), 0.12); K.play(V, 'guard', 0.12, 0, 1); yield 0.13; K.cut(P, 'thrust', 0.09); run(P, X(86), 0.09, K.eIn); hx = V.x - d * 21; hy = -22; for (k = 0; k < 6; k++) toss(k, hx + Math.cos(k * PI / 3) * 9, hy + Math.sin(k * PI / 3) * 9, 0.08, 0, k * PI / 3); yield 0.09;
          meet(1.3, hy, hx - d * 10); K.sfx('clash_g', 0.6); K.play(V, 'catch', 0.2, 1, 3); for (k = 0; k < 6; k++) { a = W.on ? W.bl[k].a : 0; set(k, hx + Math.cos(a) * 7, hy + Math.sin(a) * 7, a); } K.ring(hx, hy, 30, 1, 0.24, 28, 4); yield 0.3;      // it holds you there, and you have time to see it
          // a tooth. A tooth. And round
          P.airborne = true; P.trail = 0.7; cam.hold = X(50); cam.zf = 1.25; x = 0;
          for (k = 0; k < 28; k++) {
            u = k < 6 ? 0.06 * Math.min(1, (k + 1) / 3) : k < 12 ? 0.06 + 0.07 * Math.min(1, (k - 5) / 3) : 0.13 + 0.87 * Math.pow((k - 11) / 16, 1.7); if (k === 0 || k === 6) { K.sfx('clank', 0.8, 0.8); K.kick(0, 2, d * 2); K.spark(hx, hy, 6, -PI / 2, 5, 170, 23, 22); }
            if (k === 12) { K.play(P, 'flung'); K.play(V, 'hurl', 0.3, 0, 3); K.sfx('whoosh_f', 0.6); run(V, X(62), 0.26, K.eIO); } if (k === 20) look(V, d);
            hx = V.x + (k < 20 ? -d * 21 * (20 - k) / 20 : d * 2 * (k - 20)); a = side(PI / 2 - u * (PI + 0.1)); P.x = P.px = hx + Math.cos(a) * (r + 6 * u); P.y = Math.min(0, hy + Math.sin(a) * r + 21 + 5 * u); K.halt(P);
            for (x = 0; x < 6; x++) set(x, hx + Math.cos(a + x * PI / 3) * 8, hy + Math.sin(a + x * PI / 3) * 8, a + x * PI / 3); if (k > 14 && (k & 1)) K.ghost(P, 0, 0.16); yield 0.016;
          }
          look(P, -d); run(P, X(12), 0.05, K.eLin); yield 0.05; put(P, X(12), -22); K.play(P, 'slamwall', 0.9, 1, 1); c.hurt(); land(P, 1.4, 'burst'); touch(-60, 60); touch(-34, 80); touch(-10, 40); K.sfx('splash', 0.5, 1); K.hit.dust(X(8), -d, 1.2); K.shake(5); recall(0.3, 0.03); yield 0.42;
          K.play(P, 'slamwall', 0.5, 2, 4); run(P, X(24), 0.3); K.lift(P, 0, 0.24, K.eIn); yield 0.24; K.puff(P.x, -d * 40, true); K.shake(1.5); K.play(V, 'land', 0.3); K.go(V, X(84), 0.4); cam.hold = null; yield* getUp(0.5);
        },
        F: function* (c) {                     // the shadow goes up. He does not
          K.play(P, 'guard', 0.12, 0, 1); K.play(V, 'launch', 0.24); run(V, X(-24), 0.24, K.eIn); cam.hold = X(42); cam.zf = 1.25; tide(20, 9); yield 0.15; touch(-30, 70); touch(-12, 40); K.sfx('splash', 0.8, 0.8); yield 0.05; under(V, 26); K.hit.hush(0.8, 0.5); yield 0.08;
          K.play(V, 'wallrun'); look(V, d); run(V, X(-26), 0.1); K.lift(V, -92, 0.42, K.eIO); yield 0.14; touch(-46, 24); K.play(P, 'parry', 0.16); run(P, X(74), 0.16); yield 0.14; touch(-78, 26); yield 0.12; V.hidden = true; touch(-104, 44); K.play(P, 'tell_G', 0.14, 1, 3); yield 0.26;      // you wait for him up there
          tide(0, 9); V.hidden = false; under(V, 0); put(V, X(4), 0); halo(); look(V, -d); K.play(V, 'slide', 0.24, 1, 3); V.trail = 0.3; run(V, X(122), 0.26, K.eLin); touch(-6, 70); K.hit.dust(X(6), -d, 1); K.sfx('splash', 1.1, 0.9); K.sfx('whoosh_f', 0.9); yield 0.13;
          K.slash(P.x, -8, 30, d > 0 ? PI : 0, -d, 6, 0.4, 1); K.spark(P.x, -5, 10, side(PI / 2), 1, 220, 23, 28); K.sfx('hit', 1.3, 0.6); K.hold(0.05); P.hurt = 0.1; K.play(P, 'flung'); K.lift(P, -38, 0.2); run(P, X(80), 0.4, K.eLin); yield 0.13; K.play(V, 'leap', 0.06); K.puff(V.x, -d * 60, true); look(V, d); yield 0.05;
          K.hop(V, X(92), 26, 0.24, -34); V.trail = 0.3; K.play(V, 'aerial', 0.17, 0, 2); yield 0.17; K.cut(V, 'aerial', 0.06); yield 0.06; cr(); K.arc(V, 0, 42, 1); c.hurt(); land(P, 1.4, 'lines'); K.lift(P, 0, 0.06, K.eIn); yield 0.05; floor(1.2, d); K.lift(V, 0, 0.16, K.eIn); V.land = 'crouchland'; run(V, X(116), 0.18); yield 0.5; cam.hold = null; ebb(); yield* getUp(0.4);
        }
      },
      {
        S: function* (c) {                     // one line
          var y = P.y - 20, x;
          cam.hold = X(66); K.play(P, 'spin', 0.24); run(P, X(62), 0.24); look(V, -d); K.play(V, 'kickoff', 0.3, 0, 2); touch(-44, 40); K.hit.hush(0.6, 0.8); yield 0.2; K.play(P, 'feint', 0.2, 2, 4); K.spark(V.x, V.y - 20, 5, side(PI / 2), 0.4, 60, 23, 23); yield 0.2;
          K.cut(V, 'iaidraw', 0.04); run(V, X(126), 0.08, K.eLin); K.lift(V, -34, 0.08, K.eLin); V.trail = 0.1; touch(-44, 80); K.sfx('cut_big', 1.2, 0.9); yield 0.04; K.line(X(0), y + 2, X(150), y - 2, 2, 0.22, 28); yield 0.04;
          K.pose(P, 'aerial', 1); K.halt(P); x = P.x; K.lift(V, 0, 0.14, K.eIn); V.land = 'crouchland'; yield 0.16; K.ts(0.35); yield 0.13; K.ts(1); yield 0.06;                                  // he is down there with his back to you. Nothing has happened
          cr(); K.line(X(-10), y + 5, X(170), y - 7, 7, 0.3); c.hurt(); land(P, 1.5, 'cut'); K.blood(x, y, 12, side(0.3)); K.sfx('final_blow', 1, 1); touch(y, 60); K.play(P, 'flung'); K.hop(P, X(48), 9, 0.34); P.mx1 = X(48); P.trail = 0.3; yield 0.34; floor(1.1, d); yield 0.3; look(V, d); K.play(V, 'land', 0.3); cam.hold = null; yield* getUp(0.5);
        },
        G: function* (c) {                     // through the looking-glass, down, and out at the bottom
          var k;
          K.play(V, 'catch', 0.1, 0, 0); K.cut(P, 'aerial', 0.11); run(P, X(50), 0.11, K.eIn); yield 0.03; K.cut(V, 'catch', 0.08); yield 0.08; meet(0.9, -64); K.play(P, 'caught'); K.sfx('clash_g', 0.6); K.hold(0.07); run(P, X(42), 0.16); K.lift(P, V.y - 15, 0.16); cam.hold = X(40); cam.zf = 1.25; yield 0.3;
          tide(92, 7); K.sfx('whoosh_f', 0.4); cam.zf = 1.25; cam.hold = X(62); run(V, X(28), 0.3, K.eIO); run(P, X(54), 0.3, K.eIO); touch(-70, 60);      // the sea comes and gets them both
          for (k = 0; k < 40 && sea < 66; k++) { if (sea > 22 && !V.tint) { under(V, 1); K.sfx('splash', 0.5, 1); K.shake(3); K.kick(-d * 6, 0, -d * 3); } yield 0.016; if (k % 5 === 0) K.spark(X(sea), -20 - (k * 13) % 80, 6, side(PI / 2), 1.4, 200, 28, 9); }
          under(P, 2); K.sfx('splash', 0.7, 0.8); touch(-40, 50); K.play(P, 'flung'); P.airborne = V.airborne = true; K.sfx('whoosh_f', 0.35, 0.6);
          for (k = 0; k < 4; k++) { K.play(V, k & 1 ? 'spin' : 'flip', 0.15); look(V, k & 1 ? -d : d); run(P, X([36, 64, 34, 58][k]), 0.15, K.eIO); run(V, X([62, 32, 60, 26][k]), 0.15, K.eIO); K.lift(P, [-52, -26, -34, -12][k], 0.15, K.eIO); K.lift(V, [-34, -42, -16, 0][k], 0.15, K.eIO); yield 0.075; K.spark((P.x + V.x) / 2, P.y - 20, 6, -PI / 2, 2, 90, 28, 23); K.ring((P.x + V.x) / 2, P.y - 18, 18 + k * 5, 1, 0.3, 28, 2); yield 0.075; }      // two shapes in there, turning, going down
          look(V, -d); K.cut(V, 'hurl', 0.12); cam.zf = 1; cam.hold = X(98); yield 0.12; put(P, X(92), -10); under(P, 0); look(P, d); c.hurt(); land(P, 1.4, 'burst'); K.hit.dust(X(88), -d, 1.6); K.sfx('splash', 0.45, 1); K.shake(5); K.line(X(84), -20, X(160), -16, 5, 0.2, 28); for (k = 0; k < 5; k++) K.spark(X(88), -6 - k * 12, 9, side(PI / 2 - 0.2 * k), 0.8, 280, 28, 23);
          V.mx1 = V.x; K.play(P, 'flung'); P.trail = 0.4; K.hop(P, X(152), 18, 0.36); K.play(V, 'land', 0.3); yield 0.2; tide(0, 5); yield 0.16; floor(0.8, -d); K.go(P, P.x - d * 9, 0.3); P.skid = 0.3;
          for (k = 0; k < 40 && sea > 22; k++) yield 0.016; under(V, 0); K.sfx('splash', 1.2, 0.6); K.hit.dust(X(26), -d, 0.6); cam.hold = null; yield 0.3; run(V, X(44), 0.4, K.eIO); K.play(V, 'rise', 0.4); yield* getUp(0.24); ebb();      // it goes out, and he is standing where it was
        },
        F: function* (c) {                     // there is no floor up here, so he brings his own
          var k, x = P.x, S = [[34, -34], [-28, -70], [30, -78], [-30, -36], [2, -86]], T = [0.1, 0.085, 0.075, 0.07, 0.12], sd = [1, -1, 1, -1, 1];
          K.play(P, 'guard', 0.1, 0, 1); K.lift(P, -34, 1.1, K.eIO); cam.zf = 1; cam.hold = x; for (k = 0; k < 5; k++) toss(k, x - d * (S[k][0] + 9 * (k === 4 ? 1 : sd[k])), S[k][1], 0.12, k * 0.03, side((k === 4 ? -1 : -sd[k]) * PI / 2)); toss(5, x - d * 62, -60, 0.12, 0.15, side(PI / 2)); yield 0.24;
          for (k = 0; k < 5; k++) {
            K.play(V, k === 4 ? 'flip' : 'dash', T[k], k === 4 ? 1 : 0, k === 4 ? 4 : 2); V.trail = 0.4; look(V, V.x < x - d * S[k][0] ? 1 : -1); run(V, x - d * S[k][0], T[k], K.eLin); K.lift(V, S[k][1], T[k], K.eIO); yield T[k] * 0.5; if (k > 0 && k < 4) { K.spark(x, P.y - 22, 6, k, 6, 210, 23, 28); K.sfx('parry', 1 + k * 0.1, 0.8); K.play(P, k & 1 ? 'slash2' : 'strike', 0.09, 2, 3); K.kick(k & 1 ? 3 : -3, 0); K.hit.hot(x, P.y - 22, 0.7); } yield T[k] * 0.5;
            look(V, V.x < x ? 1 : -1); if (k < 4) { K.play(V, 'kickoff', 0.05, 1, 2); look(P, sd[k] > 0 ? -d : d); } K.sfx('tick_low', 0.9 + k * 0.12, 0.9); K.spark(V.x, V.y + 1, 4, PI / 2, 1.6, 90, 23, 22); if (W.on) W.bl[k].y += 2; yield 0.045;
          }
          look(V, d); K.play(V, 'crouchland', 0.2, 2, 4); K.play(P, 'guard', 0.1, 0, 1); K.hit.hush(0.3, 0.7); yield 0.34;                          // over your head. You are looking the other way
          K.cut(V, 'aerial', 0.09); K.lift(V, P.y - 26, 0.09, K.eIn); run(V, x - d * 14, 0.09); V.trail = 0.3; yield 0.09; cr(); K.arc(V, 0, 42, 1); c.hurt(); land(P, 1.5, 'lines'); K.play(P, 'flung'); K.lift(P, 0, 0.08, K.eIn); yield 0.08; floor(1.3, -d); for (k = 0; k < 6; k++) loosen(k, 0, 0, k & 1 ? 5 : -5, k * 0.05);
          K.play(V, 'flip', 0.36); K.hop(V, X(118), 14, 0.36); V.land = 'crouchland'; yield 0.6; cam.hold = null; recall(0.24, 0.04); yield* getUp(0.3);
        }
      },
      {
        S: function* (c) {                     // the drill
          var k, x = X(108), a;
          K.play(P, 'feint', 0.14, 1, 4); run(P, X(98), 0.14); K.play(V, 'spincut', 0.14, 0, 1); yield 0.14; K.cut(V, 'spincut', 0.06); run(V, X(74), 0.06); yield 0.06; cr(); K.arc(V, 0, 40, 1); meet(1, P.y - 18); K.play(P, 'flung'); cam.hold = x; cam.zf = 1; run(P, x, 0.14); run(V, x, 0.14); K.lift(V, at(-78), 0.14); K.lift(P, at(-34), 0.14); yield 0.12;
          K.hit.peak('pane'); st.flipY = false; rise(130); K.play(V, 'aerial', 0.24, 1, 2); K.hit.speed(0.5, d, true); K.sfx('whoosh_f', 0.4); P.trail = V.trail = 0.8; W.gx = 0; W.gy = 42; W.spin = 26;      // the halo comes round under him and goes to work
          for (k = 0; k < 24; k++) { rise(130 * (1 - Math.pow((k + 1) / 24, 2))); if (k % 5 === 4) { K.spark(x, V.y + 6, 7, -PI / 2, 1.2, 240, 23, 21); K.sfx('tick', 0.8 + k * 0.04, 0.6); P.hurt = 0.05; } K.shake(0.5 + k * 0.05); yield 0.016; }
          st.rise = 0; K.lift(P, 0, 0.1, K.eIn); K.lift(V, -40, 0.1, K.eIn); yield 0.1; K.pose(V, 'aerial', 3); c.hurt(); land(P, 1.6, 'burst', -8); floor(1.5, d); K.kick(0, 9, d * 4); K.shake(6); W.spin = 0; W.gy = 0; for (k = 0; k < 6; k++) { a = (k - 2.5) * 27; toss(k, x + a, -13, 0.07 + Math.abs(k - 2.5) * 0.02, 0, PI / 2 + (k - 2.5) * 0.16); } yield 0.14;
          K.play(V, 'flip', 0.4); K.hop(V, X(46), 22, 0.4); V.land = 'crouchland'; yield 0.62; cam.hold = null; recall(0.24, 0.05); yield* getUp(0.4);
        },
        G: function* (c) {                     // gently
          var k, x = X(84);
          K.play(V, 'catch', 0.1, 0, 0); K.cut(P, 'spincut', 0.09); run(P, X(100), 0.09); yield 0.02; K.cut(V, 'catch', 0.07); yield 0.07; meet(1, P.y - 18); K.sfx('clash_g', 0.6); K.play(P, 'caught'); cam.hold = x; run(V, x + d * 16, 0.16); run(P, x - d * 15, 0.16); K.lift(V, at(-70), 0.2); K.lift(P, at(-87), 0.2); yield 0.34;      // by the throat, and upside down
          K.hit.peak('pane'); st.flipY = false; rise(90); P.trail = V.trail = 0.5; K.sfx('whoosh_f', 0.4); K.hit.speed(0.24, d, true); for (k = 0; k < 16; k++) { rise(90 * (1 - Math.pow((k + 1) / 16, 2))); yield 0.016; }
          st.rise = 0; K.lift(V, 0, 0.16, K.eIn); K.lift(P, -17, 0.16, K.eIn); yield 0.16; K.halt(P); P.airborne = false; K.ring(V.x, 0, 46, 0.24, 0.6, 28, 3); K.puff(V.x - 10, -40, true); K.puff(V.x + 10, 40, true); cam.zf = 1.5; K.hit.hush(0.6, 0.6); yield 0.5;                                               // he has set you down like something that could break. The rain goes on
          cam.zf = 1.25; K.cut(V, 'hurl', 0.2); yield 0.08; K.play(P, 'flung'); K.hop(P, x + d * 4, 30, 0.12, -44); yield 0.12; look(P, d); run(P, x - d * 26, 0.07, K.eIn); K.lift(P, 0, 0.07, K.eIn); P.trail = 0.1; yield 0.07;
          c.hurt(); land(P, 1.6, 'burst', -8); floor(1.5, -d); K.hit.gash(P.x, -d, 70); K.kick(0, 9, -d * 4); K.shake(6); yield 0.2; K.play(P, 'flung', 0.3, 0, 5); K.hop(P, X(142), 14, 0.3); yield 0.3; floor(0.6, -d); cam.hold = null; cam.zf = 0; yield 0.3; K.play(V, 'land', 0.3); yield* getUp(0.34);
        },
        F: function* (c) {                     // six blades, and none of them is him
          var k, x = X(96), s;
          K.play(P, 'guard', 0.1, 0, 1); cam.hold = x; cam.zf = 1; K.vanish(V); for (k = 0; k < 6; k++) { s = k * PI / 3; toss(k, x + Math.cos(s) * 40, at(-92) + Math.sin(s) * 34, 0.14, k * 0.01, s + PI); } run(P, x, 0.2); K.lift(P, at(-72), 0.2); yield 0.34;
          K.hit.peak('pane'); st.flipY = false; rise(140); K.sfx('whoosh_f', 0.4); P.trail = 0.9; K.hit.speed(0.6, d, true); K.play(P, 'aerial', 0.1, 0, 1);
          for (k = 0; k < 30; k++) {           // they close on you while you fall, and you are good: you stop them all
            rise(140 * (1 - Math.pow((k + 1) / 30, 1.8))); if (k % 5 === 1 && k < 27) toss([0, 3, 1, 4, 2, 5][k / 5 | 0], x + (k & 1 ? 8 : -8), P.y - 24, 0.05, 0);
            if (k % 5 === 4) { s = [0, 3, 1, 4, 2, 5][k / 5 | 0]; look(P, Math.cos(s * PI / 3) >= 0 ? 1 : -1); K.play(P, k & 1 ? 'strike' : 'slash2', 0.08, 2, 4); K.arc(P, k & 1, 26, 0); K.spark(x, P.y - 24, 9, s, 2, 240, 23, 21); K.sfx('parry', 0.9 + k * 0.02, 0.9); K.hit.hot(x, P.y - 24, 0.8); K.hold(0.02); K.kick(k & 1 ? 3 : -3, 0); loosen(s, Math.cos(s * PI / 3) * 150, -120, k & 1 ? 12 : -12); } yield 0.016;
          }
          st.rise = 0; V.hidden = false; put(V, x + d * 46, 0); look(V, -d); K.pose(V, 'iaidraw', 1); W.mute = false; look(P, d); K.play(P, 'guard', 0.12, 0, 1); K.lift(P, -44, 0.24, K.eLin); K.hit.hush(0.2, 0.8); yield 0.2;                          // he has been standing there all the time
          K.cut(V, 'iaidraw', 0.05); run(V, x + d * 40, 0.05); yield 0.05; cr(); K.arc(V, 1, 46, 1); K.line(V.x - d * 10, -6, V.x - d * 74, -84, 6, 0.26); c.hurt(); land(P, 1.6, 'cut'); K.play(P, 'flung'); P.trail = 0.6; K.hop(P, X(146), 74, 0.62); yield 0.62; floor(1.1, -d); yield 0.3; cam.hold = null; recall(0.24, 0.04); K.play(V, 'sheathe', 0.4); yield* getUp(0.42);
        }
      }
    ];
    function sided(f) { return function* (c, rm) { d = B.d(); own = null; sea = seaT = 0; yield* f(c, rm); }; }
    OUT = OUT.map(sided); LOSE.forEach(function (l) { for (var k in l) l[k] = sided(l[k]); });
    return { clash: [clash(0), clash(1), clash(2)], out: OUT, lose: LOSE };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
