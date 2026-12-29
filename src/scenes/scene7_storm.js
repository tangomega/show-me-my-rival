// SHOW ME MY RIVAL - the scene of the Storm (SEVENTH_PACING.md, "Press on, or break off"). Rules: src/game/press7.js. The screen round
// it: src/scenes/_press7.js. Movement only: nothing here knows what is sealed, and nothing is decided here.
//
// The way it goes, if the player never lets go:
//   open    the run along the roof, through the rain that hangs there, to the edge where the sea stands upright. The first cut.
//   POSE 0  your blade at his neck, his back bent over the end of the roof
//   link 0  he is thrown against the sea, and it holds him like a wall
//   POSE 1  he is on the wall of water, you are in the air in front of him
//   link 1  up the sea, both of you, past the windows of the town, and off the top of it
//   POSE 2  the picture has turned over: you hang between the roof and the sea
//   link 2  down. The sea comes with you.
// Every link has its own way to be won with each move, to be lost to each of his, to clash, and to be let go.
//
// d: the side the sea is on (1 right, -1 left). X(n): n units in front of its face. c: { hit(k), fall(), hurt() } what the numbers do.
(function (R) {
  'use strict';
  var PI = Math.PI;
  function create(st) {
    var K = st.kit, P = st.p, V = st.r, cam = K.cam, d = 1, wx = 300, sea = 0, seaT = 0, seaV = 6, drops = [];
    if (!K.hit) { K = Object.create(K); K.hit = {}; ['dust', 'gash', 'hot', 'hush', 'peak', 'slabs', 'speed'].forEach(function (n) { K.hit[n] = function () {}; }); }      // no drawn hits (a page without them): the scene plays all the same
    function X(n) { return wx - d * n; }
    function put(a, x, y) { K.halt(a); a.x = a.px = x; a.y = y || 0; a.airborne = false; a.land = ''; }
    function look(a, s) { a.flip = s < 0; }
    // The eye goes up by n: the roof sinks and the two of them really are that much higher. Everything else stays where it was in the world.
    function raise(to) { var n = to - (st.rise || 0), k, a; st.rise = to; for (k = 0; k < 2; k++) { a = k ? P : V; a.y -= n; a.my0 -= n; a.my1 -= n; } }
    function at(y) { return y - (st.rise || 0); }                    // y as it stands in the picture
    function top(a) { st.top = a === P ? 'p' : 'r'; }
    function cp() { K.col(st.opts.swap ? 19 : 9); }
    function cr() { K.col(31); }

    // ---------------------------------------------------------------- the sea at the end of the roof, seen edge-on
    function touch(y, r) { K.spark(X(2), y, 8, d > 0 ? PI : 0, 1.6, 190, 28, 9); drops.unshift({ x: X(sea), y: y, t: 0 }); drops.length = Math.min(drops.length, 4); st.opts.splash = drops; }
    function tide(n, v) { seaT = n; seaV = v || 6; }                  // the sea comes in over the roof by n units (0: home)
    function tick(dt) { var i; for (i = 0; i < drops.length; i++) drops[i].t += dt; sea += (seaT - sea) * Math.min(1, dt * seaV); if (Math.abs(sea - seaT) < 0.2) sea = seaT; if (st.opts.side) st.opts.side.x = X(sea); }

    // ---------------------------------------------------------------- small things said often
    function meet(k, y, x) { K.tink({ clash: k > 1, W: P, L: V, o: {} }, 6 + k * 5, k, y); if (x !== undefined) K.ring(x, y, 14 + 8 * k, 1, 0.18, 22, 3); K.hit.hot((P.x + V.x) / 2, y === undefined ? (P.y + V.y) / 2 - 28 : y, 0.6 + k * 0.4); }
    // a blow that lands: what he takes now, and how the picture takes it
    function land(L, pw, how, y) {
      var s = L === V ? d : -d, a = L === V ? P : V;
      s = Math.sign(L.x - a.x) || s; top(a); L.white = 30; L.hurt = 0.1; if (y === undefined) y = L.y - 24;
      K.hold(0.05 + 0.07 * pw); K.kick(s * (3 + 4 * pw), 0, s * 2 * pw); K.punch(0.08 + 0.12 * pw); K.shake(1.5 + 1.5 * pw);
      if (pw >= 1) K.hit.peak(how || 'cut');
      K.blood(L.x, y, 5 + Math.round(6 * pw), s > 0 ? -0.35 : PI + 0.35); K.spark(L.x - s * 4, y, 8, s > 0 ? -0.2 : PI + 0.2, 1.1, 300, 23, 28);
      if (R.Art.fx7) R.Art.fx7.hit(L.x, y, s, pw, true, false, L === V, 9, st);
      K.sfx(pw > 1.2 ? 'final_blow' : 'hit', 1, 1);
    }
    function reset() { st.still = false; cam.zf = 0; cam.hold = null; cam.fast = 8; K.ts(1); P.free = V.free = false; P.hidden = V.hidden = false; }
    function begin() { st.scene = true; st.busy = true; K.wheel.mute = true; reset(); }
    function* end(open_) {                          // back to a fight on a roof
      var m;
      st.flipY = false; tide(0); if (!open_) st.opts.fall = 0; st.rise = 0; K.wheel.mute = false; reset(); K.reset();
      m = d > 0 ? Math.min(P.x, V.x) : Math.max(P.x, V.x);
      yield 0.12; st.busy = false; st.scene = false; if (!V.down) K.face(V); if (!P.down) K.face(P); if (P.clip !== 'idle' && !P.down) K.play(P, 'idle');
    }

    // ================================================================ the poses the world stops in
    // the world stops in a pose: its first frames are over, what is left of it breathes
    function held(a, clip) { K.play(a, clip); a.t = 0.3 * 1000; }
    var FREEZE = [
      // three first poses, by the blow that began it: the blade laid on his throat, your hand on it, or him on his knees under it
      function (m) {
        put(P, X(m === 'G' ? 41 : m === 'F' ? 54 : 39)); put(V, X(14)); look(P, d); look(V, -d); top(P); cam.zf = 1.6; cam.hold = X(34);
        if (m === 'G') { held(P, 'catch'); held(V, 'caught'); } else if (m === 'F') { K.pose(P, 'strike', 2); K.pose(V, 'stagger', 4); } else { held(P, 'bladeat'); held(V, 'bentback'); }
      },
      function () { put(V, X(14), -12); put(P, X(50), -18); look(P, d); look(V, -d); K.pose(V, 'slamwall', 1); K.pose(P, 'aerial', 2); cam.zf = 1.35; cam.hold = X(42); },
      function () { st.rise = 34; put(P, X(88), at(-52)); put(V, X(38), at(-57)); look(P, d); look(V, d); held(P, 'airlock'); held(V, 'airlock'); cam.zf = 1.5; cam.hold = X(66); st.flipY = true; }
    ];
    function freeze(i, m, w) { begin(); side(); if (m) first = m; if (w !== undefined) way = w; FREEZE[i](first); st.still = true; if (R.Art.hit7) R.Art.hit7.choose(true); }
    function thaw() { st.still = false; if (R.Art.hit7) R.Art.hit7.choose(false); cam.hold = null; }
    var sided = false, first = 'S', way = 0;
    function side() { if (!sided) d = (P.x + V.x) / 2 < 90 ? 1 : -1; wx = d > 0 ? 300 : -120; sea = seaT = 0; st.opts.side = { x: wx, d: d }; sided = true; }

    // ================================================================ open: to the edge
    // The far side of the roof is always the way to go: if he stands on the other side, he comes over your head first.
    function* open(m, c, w) {
      way = w || 0; sided = false; d = (P.x + V.x) / 2 < 90 ? 1 : -1; begin(); side(); K.face(P); K.face(V); cp();
      if ((V.x - P.x) * d < 0) {
        K.play(V, 'leap', 0.08); V.trail = 0.3; K.hop(V, P.x + d * 52, 50, 0.3); K.sfx('whoosh_f', 0.8); K.play(P, 'land', 0.12); yield 0.14; K.play(V, 'spin', 0.14); yield 0.08; look(P, d); look(V, -d); yield 0.1;
      }
      yield* ROAD[way]();
      // the end of the roof
      K.halt(P); K.halt(V); K.play(V, 'land', 0.12); K.play(P, 'land', 0.12); V.skid = P.skid = 0.4; K.go(V, X(40), 0.16); K.go(P, X(84), 0.16); look(V, -d); K.puff(V.x, d * 60, true); K.shake(1.5); yield 0.18;
      yield* OPEN[m](c); first = m; yield* neck(m); FREEZE[0](m);
    }
    // Three roads to the same edge, so that no two scenes of a run begin alike
    var ROAD = [
      function* () { var x, s;
      // he turns and runs, and you are after him before he has landed
      K.play(V, 'flip', 0.34); K.hop(V, V.x + d * 44, 22, 0.32); V.trail = 0.4; K.play(P, 'tell_F', 0.14, 0, 2); yield 0.14;
      x = Math.abs(X(60) - P.x); s = x / 2.5; cam.fast = 9;                                // units a second: the roof is used up exactly
      run2(1.2); K.puff(P.x, -d * 80, true); K.sfx('dash', 1, 0.9); K.hit.speed(1, d); yield 0.2;
      // two quick ones, high and low, without losing a step
      yield* passing('strike', 'slash2', 0.25, -38, s); yield 0.1; yield* passing('slash2', 'strike', 0.35, -20, s); yield 0.14;
      // he goes over you, you go under him, and now he is the one who runs behind
      K.play(V, 'spincut', 0.34); V.trail = 0.5; K.hop(V, V.x - d * 26, 44, 0.36); K.play(P, 'slide'); P.trail = 0.4; K.go(P, P.x + d * 92, 0.36, K.eLin); K.hit.dust(P.x, d, 0.7); K.sfx('whoosh_f', 1.1); yield 0.17;
      K.spark((P.x + V.x) / 2, -26, 8, d > 0 ? PI : 0, 1, 220); K.sfx('clash_s', 1.3); yield 0.17;
      look(P, -d); look(V, d); K.cut(V, 'thrust', 0.1); K.go(V, P.x - d * 40, 0.1, K.eIn); K.play(P, 'guard', 0.1, 0, 1); yield 0.1; meet(0.7, -28); P.skid = 0.4; K.go(P, P.x + d * 26, 0.2); yield 0.12;
      // round each other on one foot, and he has the lead again
      K.play(V, 'spin', 0.2); K.play(P, 'spin', 0.2); V.trail = P.trail = 0.3; x = P.x; K.go(P, V.x + d * 14, 0.2, K.eIO); K.go(V, x + d * 34, 0.2, K.eIO); st.top = 'r'; yield 0.1; meet(0.3, -34); yield 0.1;
      // both leave the ground. For a moment nothing in the world is in a hurry
      look(P, d); look(V, -d); x = Math.max(60, Math.abs(X(44) - V.x)); K.play(P, 'leap', 0.1); K.play(V, 'leap', 0.1); K.puff(P.x, -d * 80, true); K.puff(V.x, -d * 60, true); P.trail = V.trail = 0.7;
      K.hop(V, V.x + d * x * 0.72, 46, 0.5); K.hop(P, V.x + d * x * 0.72 - d * 46, 50, 0.5); K.sfx('whoosh_f', 0.6); yield 0.14; cam.zf = 1.5; K.cut(V, 'spincut', 0.09); K.cut(P, 'spincut', 0.09); K.ts(0.45); yield 0.09;
      K.ts(1); meet(1.1, (P.y + V.y) / 2 - 22); K.ts(0.22); yield 0.05; K.ts(1); cam.zf = 0; K.play(P, 'fall'); K.play(V, 'fall'); while (P.y < 0 || V.y < 0) yield 0.016;
      },
      // steel against steel: he is driven the length of the roof with his heels in it
      function* () { var x = (P.x + V.x) / 2, k, n;
        K.play(P, 'tell_S', 0.12, 1, 3); K.play(V, 'tell_S', 0.12, 1, 3); yield 0.12; K.cut(P, 'slash2', 0.1); K.cut(V, 'strike', 0.1); P.trail = V.trail = 0.2; K.go(P, x - d * 21, 0.1, K.eIn); K.go(V, x + d * 21, 0.1, K.eIn); K.sfx('dash', 1.1, 0.8); yield 0.1;
        meet(1.2, -34); K.play(P, 'lock', 0.08); K.play(V, 'lock', 0.08); cam.zf = 1.45; yield 0.16;
        n = Math.max(20, (Math.abs(X(120) - V.x))); K.go(P, P.x + d * n, 0.62, K.eIn); K.go(V, V.x + d * n, 0.62, K.eIn); V.skid = 0.62; cam.fast = 12; K.sfx('clash_g', 0.6);
        for (k = 0; k < 7; k++) { yield 0.085; K.spark(V.x + d * 6, -1, 4 + k, d > 0 ? PI * 1.15 : -0.15 * PI, 0.8, 170 + k * 20, 23, 28); K.shake(0.5 + k * 0.2); if (k === 4) { cam.zf = 0; K.hit.speed(0.4, d); } }
        // the hilt, the elbow, the foot: he makes himself room
        K.cut(V, 'kick', 0.08); yield 0.08; meet(0.7, -20); K.play(P, 'flip', 0.3); P.trail = 0.2; K.hop(P, P.x - d * 34, 24, 0.3); K.play(V, 'land', 0.16); yield 0.24; K.puff(P.x, -d * 50, true);
        // and you are back before he has his foot on the ground: seven cuts, and he walks backwards through all of them
        K.play(P, 'dash'); P.trail = 0.2; K.go(P, V.x - d * 42, 0.1, K.eIn); K.sfx('dash', 1.3, 0.8); yield 0.1; K.play(P, 'flurry'); K.play(V, 'flurry'); V.t = 264; K.go(P, P.x + d * 34, 0.46, K.eLin); K.go(V, V.x + d * 34, 0.46, K.eLin);
        for (k = 0; k < 7; k++) { meet(k === 6 ? 0.8 : 0.15, -[38, 14, 30, 22, 40, 12, 34][k]); yield 0.066; }
        // he goes up backwards; you cut the place where he was
        K.play(V, 'flip', 0.36); V.trail = 0.4; K.hop(V, X(56), 46, 0.36); K.sfx('whoosh_f', 0.9); yield 0.05; K.cut(P, 'spin', 0.1); K.go(P, P.x + d * 18, 0.12); yield 0.08; K.ts(0.3); K.line(P.x - d * 20, -30, P.x + d * 50, -40, 3, 0.14); yield 0.05; K.ts(1); K.play(P, 'sprint'); P.trail = 0.2; K.go(P, X(98), 0.2, K.eIn); yield 0.2;
      },
      // he does not let you come near: three cuts through the rain, from the far end
      function* () { var x, k;
        K.play(V, 'flip', 0.34); V.trail = 0.4; x = Math.min(110, Math.abs(X(74) - V.x)); K.hop(V, V.x + d * x, 34, 0.36); K.play(P, 'guard', 0.12, 0, 1); K.sfx('whoosh_f', 0.8); yield 0.36; K.puff(V.x, d * 60, true); look(V, -d); K.play(V, 'tell_S', 0.16, 0, 3); K.hit.hush(0.2, 0.4); yield 0.2;
        K.play(P, 'sprint'); look(P, d); P.trail = 1; K.go(P, V.x - d * 84, 0.98, K.eLin); K.sfx('dash', 1, 0.9); K.hit.speed(0.9, d); yield 0.08;
        // low: over it. high: under it. Straight at you: through it
        K.cut(V, 'slash2', 0.08); yield 0.08; far(-9, -7); K.play(P, 'leap', 0.08); K.lift(P, -34, 0.14); yield 0.14; K.play(P, 'spincut', 0.2); K.lift(P, 0, 0.15, K.eIn); yield 0.15;
        K.cut(V, 'strike', 0.07); K.play(P, 'slide', 0.24); K.hit.dust(P.x, d, 0.7); yield 0.07; far(-30, -26); yield 0.17; K.play(P, 'sprint'); yield 0.05;
        K.cut(V, 'thrust', 0.08); yield 0.08; far(-26, -26); K.cut(P, 'slash2', 0.03); yield 0.03; K.spark(P.x + d * 22, -26, 14, d > 0 ? PI : 0, 2.4, 260, 23, 28); K.hit.hot(P.x + d * 22, -26, 0.9); K.sfx('parry', 1.2); K.hold(0.05); K.ring(P.x + d * 22, -26, 20, 1, 0.18, 22, 3); K.kick(-d * 4, 0); yield 0.12;
        // and down on him out of the rain
        K.halt(P); K.play(P, 'leap', 0.08); K.puff(P.x, -d * 80, true); P.trail = 0.5; K.hop(P, V.x - d * 36, 56, 0.34); K.play(V, 'guard', 0.1, 0, 1); yield 0.12; cam.zf = 1.4; K.play(P, 'aerial', 0.22, 0, 3); K.ts(0.4); yield 0.07; K.ts(1); yield 0.15;
        meet(1.5, -34); K.play(V, 'crouchland', 0.1, 1, 2); K.play(P, 'crouchland', 0.1, 1, 2); K.hit.slabs(V.x, d, 0.8); K.shake(3); K.sfx('land', 0.7, 1); cam.zf = 0; yield 0.14; K.cut(V, 'spin', 0.09); K.cut(P, 'spin', 0.09); yield 0.09; meet(0.6, -30); yield 0.05;
      }
    ];
    function far(y0, y1) { var x = V.x - d * 30; K.line(x, y0, x - d * 230, y1, 4, 0.18, 31); K.sfx('whoosh_s', 0.8); K.shake(0.8); }      // a cut that arrives before he does
    function run2(t) { K.play(P, 'sprint'); look(P, d); P.trail = t; K.go(P, P.x + d * 150 * t, t, K.eLin); K.play(V, 'sprint'); V.t = 80; look(V, d); V.trail = t; K.go(V, P.x + d * 48 + d * 150 * t, t, K.eLin); }
    // one exchange at a run: he looks back over his blade, you answer, and neither foot stops
    function* passing(a, b, k, y) { look(V, -d); K.cut(V, a, 0.07); K.cut(P, b, 0.07); yield 0.07; meet(k, y); yield 0.05; K.play(P, 'sprint'); K.play(V, 'sprint'); look(V, d); }
    // the end of it, however it began: his back over the edge, your blade where his breath is
    function* neck(m) {
      K.go(V, X(14), 0.14); K.go(P, X(m === 'G' ? 41 : m === 'F' ? 54 : 39), 0.14, K.eIn);
      if (m === 'G') { K.cut(P, 'catch', 0.1); K.play(V, 'caught', 0.16, 0, 2); } else if (m === 'F') { K.play(P, 'strike', 0.16, 0, 2); K.play(V, 'stagger', 0.16, 0, 4); } else { K.play(V, 'bentback', 0.16, 0, 1); K.play(P, 'bladeat', 0.16, 0, 1); }
      cam.zf = 1.6; cam.hold = X(34); yield 0.14; touch(-16, 20); K.sfx('guard_up', 1.3, 0.7); K.kick(d * 3, 0); yield 0.05;
    }
    var OPEN = {
      S: function* (c) {                       // he comes in low; the cut is already on its way up
        K.play(V, 'feint', 0.18, 0, 4); K.go(V, X(50), 0.14, K.eIn); K.play(P, 'tell_S', 0.1, 1, 3); yield 0.1; K.hit.hush(0.14, 0.5); K.cut(P, 'iaidraw', 0.1); yield 0.08; K.go(P, X(78), 0.04); yield 0.03;
        K.arc(P, 1, 34, 1); c.hit(1.1); land(V, 1.1, 'cut'); K.play(V, 'hit', 0.1, 1, 2); K.go(V, X(34), 0.16); yield 0.18; K.play(V, 'stagger', 0.12, 0, 1); 
      },
      G: function* (c) {                       // his cut slides down your blade, and the hilt comes after it
        K.cut(V, 'strike', 0.12); K.go(V, X(56), 0.12, K.eIn); yield 0.12; K.play(P, 'deflect'); meet(1, -36); K.go(P, X(94), 0.2); K.spark(P.x - d * 15, -1, 10, -PI / 2, 1.4, 160, 23, 28); yield 0.16;
        K.cut(P, 'pommel', 0.09); K.go(P, V.x - d * 36, 0.09, K.eIn); yield 0.09; c.hit(1); land(V, 1, 'burst'); K.play(V, 'hit', 0.1, 1, 2); K.go(V, X(34), 0.16); yield 0.18; K.play(V, 'stagger', 0.12, 0, 1);
      },
      F: function* (c) {                       // under his guard, round, and up behind the blade
        K.play(V, 'guard', 0.1, 0, 1); K.play(P, 'slide'); yield 0.05; K.go(P, X(16), 0.2, K.eLin); K.hit.dust(P.x, -d, 0.8); K.sfx('whoosh_f', 1.2); yield 0.2; look(P, -d); touch(-6, 20); K.cut(P, 'kick', 0.1); yield 0.06; look(V, d); yield 0.04;
        c.hit(1); land(V, 1, 'lines'); K.play(V, 'hit', 0.1, 1, 2); K.go(V, X(60), 0.14); yield 0.12; K.play(P, 'flip', 0.24); P.trail = 0.3; K.hop(P, X(72), 40, 0.24); K.go(V, X(34), 0.24); yield 0.12; look(P, d); look(V, -d); K.play(V, 'stagger', 0.14, 0, 1); yield 0.12; K.puff(P.x, -d * 40, true);
      }
    };

    // ================================================================ link 0: into the sea
    // hand to hand first: he knocks the point aside, and for a second there is no room for a sword
    function* hands() {
      K.cut(V, 'kick', 0.1); yield 0.1; meet(0.5, -20); K.play(P, 'guard', 0.1, 0, 1); K.go(P, X(78), 0.12); P.skid = 0.2; K.go(V, X(32), 0.12); yield 0.12;      // off the edge again
      K.cut(V, 'slash2', 0.08); yield 0.08; meet(0.4, -34); K.play(P, 'parry', 0.1); K.go(P, X(62), 0.08); yield 0.07;
      K.cut(P, 'pommel', 0.08); K.go(P, V.x - d * 34, 0.08); yield 0.08; V.white = 20; V.hurt = 0.06; K.spark(V.x - d * 6, -28, 6, d > 0 ? 0 : PI, 1.4, 200); K.sfx('hit', 1.3, 0.5); K.hold(0.03); K.play(V, 'hit', 0.1, 1, 2); K.go(V, V.x + d * 6, 0.08); yield 0.1;
      K.cut(V, 'spin', 0.1); yield 0.05; K.play(P, 'crouchland', 0.12, 1, 2); yield 0.05; K.line(V.x - d * 60, -34, V.x + d * 6, -36, 3, 0.12); K.sfx('whoosh_s', 0.9); yield 0.08;       // over your head
      K.cut(P, 'slash2', 0.07); yield 0.07; K.play(V, 'guard', 0.08, 0, 1); meet(0.7, -22); touch(-22, 20); yield 0.09;
    }
    // or he lets himself fall, and the sea throws him back over your head
    function* over2() {
      K.cut(V, 'kick', 0.09); yield 0.09; meet(0.4, -20); K.play(P, 'guard', 0.1, 0, 1); K.go(P, X(70), 0.12); K.play(V, 'flip', 0.2); K.hop(V, X(24), 34, 0.16, -30); yield 0.16; look(V, -d); touch(-34, 34); K.play(V, 'kickoff', 0.14, 0, 3); K.shake(1.5); yield 0.12;
      K.play(V, 'spincut', 0.22); V.trail = 0.4; K.hop(V, X(112), 30, 0.3); K.sfx('whoosh_f', 0.8); yield 0.1; K.play(P, 'spin', 0.14); yield 0.05; meet(0.6, -44); yield 0.12; look(P, -d); look(V, d);
      // now you have the sea at your back
      K.puff(V.x, -d * 60, true); K.cut(V, 'thrust', 0.09); K.go(V, X(100), 0.09); yield 0.09; meet(0.5, -26); K.play(P, 'parry', 0.1); K.go(P, X(56), 0.1); yield 0.1; K.cut(V, 'slash2', 0.09); K.play(P, 'slide', 0.2, 1, 3); K.go(P, X(132), 0.2, K.eLin); K.hit.dust(P.x, -d, 0.7); yield 0.1; K.line(V.x - d * 34, -34, V.x + d * 34, -30, 3, 0.12, 31); yield 0.1;
      look(P, d); look(V, -d); K.cut(P, 'pommel', 0.08); K.go(P, V.x - d * 34, 0.08, K.eIn); yield 0.08; V.white = 20; V.hurt = 0.06; K.hold(0.03); K.sfx('hit', 1.3, 0.5); K.play(V, 'stagger', 0.14, 0, 1); K.go(V, X(40), 0.2); V.trail = 0.2; K.play(P, 'dash'); P.trail = 0.2; K.go(P, X(74), 0.2, K.eIn); yield 0.18; K.play(V, 'guard', 0.08, 0, 1); K.cut(P, 'slash2', 0.07); yield 0.07; meet(0.8, -24); yield 0.09;
    }
    var HANDS = [hands, over2];
    function* thrown() {                       // he flies, the sea takes him, and you are already after him
      K.play(V, 'flung'); V.trail = 0.4; K.hop(V, X(14), 10, 0.22, -14); K.sfx('whoosh_f', 0.7); yield 0.21;
      K.play(V, 'slamwall'); V.airborne = false; touch(-50, 58); touch(-20, 44); K.shake(4); K.kick(d * 7, 0, d * 3); K.sfx('splash', 0.6, 1); K.hold(0.11); K.hit.dust(X(8), -d, 1.3); yield 0.05;
      K.ts(0.35); K.pose(V, 'slamwall', 1); yield 0.09; K.ts(1);
      K.lift(V, -12, 0.7, K.eIO); K.play(P, 'sprint'); P.trail = 0.6; K.go(P, X(92), 0.26, K.eIn); K.sfx('dash', 1, 0.8); yield 0.26; look(P, d);
      // he throws a cut from the wall; you go over it
      K.cut(V, 'slash2', 0.1); K.play(P, 'leap', 0.08); K.puff(P.x, -d * 70, true); K.go(P, X(60), 0.22); K.lift(P, -52, 0.2); yield 0.1; K.line(X(20), -26, X(96), -8, 4, 0.16, 31); K.sfx('whoosh_s', 0.8); yield 0.08; K.play(P, 'aerial', 0.2, 0, 2); K.play(V, 'slamwall', 0.1, 1, 1); K.go(P, X(52), 0.18); K.lift(P, -20, 0.18, K.eIO); yield 0.18;
    }
    var L0 = {
      S: function* (c) {
        yield* HANDS[way % 2](); K.play(V, 'feint', 0.12, 1, 3); K.go(V, X(26), 0.12); K.play(P, 'kick', 0.14, 0, 1); K.go(P, X(68), 0.12); yield 0.16; K.hit.hush(0.1, 0.4); K.cut(P, 'kick', 0.09); K.go(P, V.x - d * 34, 0.09, K.eIn); yield 0.09; c.hit(1.1); land(V, 1.2, 'burst'); yield* thrown();
      },
      G: function* (c) {
        yield* HANDS[way % 2](); K.cut(V, 'strike', 0.14); K.go(V, X(44), 0.12); yield 0.14; K.play(P, 'deflect'); meet(1.1, -34); K.go(P, P.x - d * 14, 0.14); yield 0.16; K.play(V, 'stagger', 0.1, 0, 1); K.cut(P, 'catch', 0.09); K.go(P, V.x - d * 30, 0.08); yield 0.09;
        K.play(V, 'caught'); K.sfx('clash_g', 0.7); K.hold(0.06); yield 0.24; look(P, -d); K.cut(P, 'hurl', 0.18); yield 0.09; look(P, d); yield 0.09; c.hit(1.1); land(V, 1.1, 'lines'); yield* thrown();
      },
      F: function* (c) {
        yield* HANDS[way % 2](); K.play(V, 'guard', 0.1, 0, 1); K.play(P, 'leap', 0.07); P.trail = 0.3; K.hop(P, X(14), 40, 0.22, -30); yield 0.2; look(P, -d); touch(-34, 30); K.play(P, 'kickoff', 0.16, 0, 2); yield 0.16; K.play(P, 'spincut', 0.14); K.go(P, X(80), 0.2, K.eLin); K.lift(P, 0, 0.22, K.eIn); K.sfx('whoosh_f', 0.9); touch(-30, 40); yield 0.09;
        c.hit(1.1); K.slash(V.x, -30, 34, d > 0 ? PI : 0, -d, 8, 1, 1); land(V, 1.1, 'cut'); yield 0.13; look(P, d); K.play(P, 'land', 0.1); K.play(V, 'stagger', 0.1, 0, 1); yield 0.1; K.cut(P, 'kick', 0.08); K.go(P, V.x - d * 34, 0.08); yield 0.08; land(V, 0.8); yield* thrown();
      }
    };

    // ================================================================ link 1: up the sea
    // They climb: it is the roof that sinks, slowly, and the face of the water that rushes by.
    function* climb(s, v) { for (var t = 0; t < s; t += 0.0166) { raise(Math.min(140, (st.rise || 0) + v * 0.48)); if (st.opts.side) st.opts.side.y = (st.opts.side.y || 0) + v * 1.6; yield 0.016; } }
    function* up() {
      K.play(V, 'wallrun'); look(V, d); K.halt(V); K.go(V, X(17), 0.1); K.lift(V, -66, 0.3); V.trail = 3; touch(-34, 26);
      K.play(P, 'leap', 0.08); K.go(P, X(10), 0.12); yield 0.1; touch(P.y - 10, 30); K.play(P, 'wallrun'); look(P, d); P.trail = 3; K.lift(P, -12, 0.2); cam.zf = 1.15; cam.hold = X(56); K.sfx('dash', 1.1, 0.9); K.hit.speed(0.8, d, true);
      yield* climb(0.24, 3.4);
      // he cuts down between his own feet; you take it, and neither of you stops running
      yield* lock7(0.34, 0.5); yield* climb(0.12, 3); yield* rung(V, 'strike', -14, -66, 0.5); yield* climb(0.14, 3);
      // off the wall, over him, and on it again above
      K.play(P, 'kickoff', 0.08, 2, 3); touch(at(-30), 30); K.go(P, X(58), 0.16); K.lift(P, at(-64), 0.16); K.sfx('whoosh_f', 1); yield* climb(0.13, 2.4); K.cut(P, 'spincut', 0.07); yield* climb(0.07, 2.4); K.cut(V, 'spincut', 0.02); meet(0.8, at(-66), X(34)); K.go(P, X(10), 0.15); K.lift(P, at(-88), 0.15); K.lift(V, at(-18), 0.2); yield* climb(0.14, 2.4);
      touch(at(-90), 30); K.play(P, 'wallrun'); K.play(V, 'wallrun'); yield* climb(0.18, 3);
      // now it is he who has to look up. Three, faster and faster
      yield* rung(P, 'slash2', -88, -18, 0.4); yield* climb(0.07, 3); yield* rung(P, 'strike', -84, -20, 0.5); yield* climb(0.04, 3); yield* rung(P, 'slash2', -80, -22, 0.9); yield* climb(0.1, 3);
    }
    function* lock7(s, k) { K.play(P, 'wallclash'); K.play(V, 'wallclash'); K.go(P, X(10), 0.06); K.go(V, X(16), 0.06); K.lift(P, at(-14), 0.06); K.lift(V, at(-63), 0.06); yield 0.06; meet(k, at(-38), X(16)); K.ts(0.5); yield* climb(s, 3); K.ts(1); K.play(P, 'wallrun'); K.play(V, 'wallrun'); }
    function* rung(a, clip, py, vy, k) {      // one crossing on the wall. a: who cuts. py, vy: where in the picture they stand
      K.lift(P, at(py), 0.07, K.eIO); K.lift(V, at(vy), 0.07, K.eIO); K.cut(a, clip, 0.06); K.play(a === P ? V : P, 'guard', 0.06, 0, 1); yield 0.065; meet(k, at((py + vy) / 2 - 10), X(18)); touch(at((py + vy) / 2 - 10), 20 + k * 14); yield 0.04; K.play(P, 'wallrun'); K.play(V, 'wallrun');
    }
    // Off the top of the sea. There is no sound up here, and it lasts too long. Then the picture goes with you.
    function* over() {
      var k; cam.hold = X(66); cam.zf = 1.3; K.sfx('whoosh_f', 0.5);
      K.play(P, 'spin', 0.5); K.play(V, 'flung'); K.go(P, X(88), 0.44); K.go(V, X(38), 0.44); K.lift(P, at(-66), 0.3); K.lift(V, at(-52), 0.3); P.trail = V.trail = 0.3; yield 0.16;
      K.ts(0.3); K.hit.hush(0.5, 0.6); for (k = 0; k < 6; k++) { K.kick(0, 0, d * 1.2); yield 0.022; } K.ts(1);
      for (k = 0; k < 10; k++) { raise(st.rise + (34 - st.rise) * 0.34); K.kick(0, 0, d * 2.4); yield 0.016; }
      K.hit.peak('pane'); st.flipY = true; if (st.opts.side) st.opts.side.y = 0; K.sfx('bell', 0.5, 0.7); K.hold(0.06); raise(34); look(P, d); look(V, d); K.play(P, 'airlock', 0.22, 0, 1); K.play(V, 'airlock', 0.22, 0, 1); K.lift(P, at(-52), 0.2, K.eIO); K.lift(V, at(-57), 0.2, K.eIO); cam.zf = 1.5; yield 0.2; meet(0.9, at(-72)); yield 0.05;
    }
    var L1 = {
      S: function* (c) {
        K.play(V, 'feint', 0.1, 0, 2); yield 0.06; K.cut(P, 'aerial', 0.06); K.go(P, X(40), 0.06); yield 0.06; K.arc(P, 0, 34, 1); touch(-52, 46); meet(0.6, -56); yield 0.06; yield* up();
        K.go(P, X(44), 0.14); K.play(P, 'aerial', 0.14, 0, 2); K.lift(P, at(-76), 0.14); yield 0.16; K.hit.hush(0.1, 0.5); K.cut(P, 'aerial', 0.08); K.go(P, V.x - d * 26, 0.08); K.lift(P, V.y - 14, 0.08); look(P, d); yield 0.08; c.hit(1.2); K.arc(P, 0, 38, 1); land(V, 1.2, 'cut'); yield* over();
      },
      G: function* (c) {
        K.cut(V, 'thrust', 0.1); yield 0.1; K.play(P, 'parry', 0.12); meet(1, -58); K.go(P, X(60), 0.1); yield 0.1; yield* up();
        K.play(V, 'kickoff', 0.1, 1, 3); K.go(V, X(60), 0.14); K.lift(V, at(-84), 0.14); look(V, d); K.lift(P, at(-46), 0.14); yield 0.12; K.cut(V, 'strike', 0.12); K.go(V, X(48), 0.12, K.eIn); K.lift(V, at(-60), 0.12, K.eIn); look(P, -d); yield 0.12; K.play(P, 'deflect'); meet(1.3, at(-70)); touch(at(-60), 50); yield 0.12; K.cut(P, 'catch', 0.08); yield 0.08; K.play(V, 'caught', 0.1); yield 0.1; K.cut(P, 'hurl', 0.14); yield 0.14; look(P, d); look(V, -d); c.hit(1.2); land(V, 1.2, 'burst'); yield* over();
      },
      F: function* (c) {
        K.play(V, 'guard', 0.1, 0, 1); K.cut(P, 'kick', 0.09); K.go(P, X(48), 0.09); yield 0.09; meet(0.7, -50); touch(-50, 40); yield 0.05; yield* up();
        K.vanish(P); touch(at(-50), 50); K.play(V, 'guard', 0.1, 0, 1); yield 0.12; look(V, -d); yield 0.14; P.hidden = false; put(P, X(8), at(-80)); look(P, -d); touch(at(-80), 50); K.cut(P, 'spincut', 0.08); K.go(P, X(40), 0.16); look(V, d); yield 0.08; c.hit(1.2); land(V, 1.2, 'lines'); yield* over();
      }
    };

    // ================================================================ link 2: down
    // round each other in the air, the wrong way up
    function* wheelround() {
      var k; P.trail = V.trail = 0.7;
      for (k = 0; k < 3; k++) { K.cut(k & 1 ? V : P, 'spincut', 0.08); K.cut(k & 1 ? P : V, k === 2 ? 'aerial' : 'slash2', 0.08); K.go(P, X(k & 1 ? 84 : 54), 0.12, K.eIO); K.go(V, X(k & 1 ? 52 : 86), 0.12, K.eIO); K.lift(P, at(-54 - k * 4), 0.12); K.lift(V, at(-48 + k * 3), 0.12); yield 0.08; meet(0.3 + k * 0.2, (P.y + V.y) / 2 - 24); yield 0.05; look(P, k & 1 ? d : -d); look(V, k & 1 ? -d : d); }
      look(P, d); look(V, -d); K.go(P, X(92), 0.12); K.go(V, X(52), 0.12); yield 0.1;
    }
    // All the way down, with the sea behind you. It is a long way, and he does not stop until he has to
    function* down(c) {
      var k, x = X(112), n = 36, s = 1, q;
      cam.hold = x; cam.zf = 1.3; K.play(P, 'aerial', 0.2, 1, 2); look(P, d); look(V, -d); K.play(V, 'undone'); K.go(P, x - d * 8, 0.16); K.go(V, x + d * 4, 0.16); K.lift(P, at(-84), 0.14); K.lift(V, at(-60), 0.14); yield 0.16;
      // the moment before weight comes back
      K.ts(0.25); K.hit.hush(0.4, 0.7); yield 0.07; K.ts(1);
      K.hit.peak('pane'); st.flipY = false; K.sfx('thunder', 0.7, 1); raise(140); K.lift(P, at(-84), 0.1); K.lift(V, at(-46), 0.1); yield 0.03; K.hit.hush(0.6, 0.4); cam.zf = 1.05; cam.fast = 9; P.trail = V.trail = 1; K.sfx('whoosh_f', 0.4);
      // head over heels, and at every turn somebody's sword is in the way
      for (k = 0; k < 6; k++) {
        q = k < 4 ? 0.17 - k * 0.018 : 0.1; if (k % 2 === 0) K.hit.speed(0.42, d, true); st.opts.fall = 0.05 * k; K.play(P, k & 1 ? 'spincut' : 'aerial', q, 0, 2); K.play(V, k & 1 ? 'aerial' : 'spincut', q, 0, 2); P.trail = V.trail = 0.3;
        K.go(P, x + d * s * 27, q, K.eIO); K.go(V, x - d * s * 24, q, K.eIO); K.lift(P, at(-70 - s * 16), q); K.lift(V, at(-58 + s * 16), q); yield q * 0.6; look(P, -d * s); look(V, d * s); meet(0.35 + k * 0.16, (P.y + V.y) / 2 - 24, x); K.line(x - 60, P.y - 20 + s * 8, x + 60, V.y - 28 - s * 8, 1 + k * 0.4, 0.16, k & 1 ? 19 : 1); K.shake(0.8 + k * 0.2); yield q * 0.4; s = -s;
      }
      // he gets hold of you. You let him
      K.play(V, 'catch', 0.1); K.go(V, x + d * 12, 0.08); K.go(P, x - d * 14, 0.08); K.lift(P, at(-72), 0.08); K.lift(V, at(-66), 0.08); look(P, d); look(V, -d); yield 0.12; K.sfx('clash_g', 0.7); K.hit.speed(0.5, d, true); yield 0.16; K.cut(P, 'kick', 0.06); yield 0.06; V.white = 20; V.hurt = 0.1; K.hold(0.05); K.sfx('hit', 0.9, 0.9); K.spark(V.x, at(-88), 10, PI / 2, 1.6, 260); K.kick(0, -5); K.play(V, 'undone'); K.lift(V, at(-34), 0.16); K.lift(P, at(-96), 0.16); K.play(P, 'spin', 0.16); yield 0.16;
      // above him, with nothing between you but the point of it
      K.play(P, 'ride'); K.go(P, x, 0.1); K.go(V, x + d * 4, 0.1); look(P, d); K.ts(0.18); K.hit.hush(0.25, 0.9); cam.zf = 1.5; K.sfx('draw', 0.6, 1); yield 0.1; K.ts(1); cam.zf = 1.15; K.lift(P, at(-74), 0.08); K.hit.speed(0.7, d, true); K.sfx('whoosh_f', 0.3, 1); P.trail = V.trail = 1;
      for (k = 0; k < n; k++) {                // the roof comes up, and the sea after you
        raise(Math.max(0, 140 * (1 - Math.pow((k + 1) / n, 1.7)))); st.opts.fall = 0.25 + 0.05 * k / n; K.shake(0.5 + k * 0.05); if (k % 9 === 8) { K.ring(x, V.y - 20, 20 + k, 0.4, 0.25, k & 1 ? 23 : 19, 3); K.sfx('whoosh_f', 0.4 + k * 0.02, 0.6); }
        yield 0.016;
      }
      K.lift(V, 0, 0.12, K.eIn); K.lift(P, -30, 0.12, K.eIn); yield 0.12; st.rise = 0; put(V, x + d * 4, 0); put(P, x - d * 2, -16); K.play(V, 'slam', 0.5, 1, 4);
      c.hit(1.7); c.fall(); land(V, 1.7, 'burst', -8); K.hold(0.24); K.hit.slabs(V.x, d, 1.6); K.hit.slabs(V.x, -d, 1.4); K.hit.gash(V.x, d, 80); K.shake(6); K.kick(0, 9, d * 4); yield 0.06;
      // the sea is still up there. You have your back to it, and you know
      K.hop(P, x - d * 46, 26, 0.3); K.play(P, 'leap'); yield 0.3; K.play(P, 'crouchland', 0.3, 1, 3); K.sfx('land', 0.8, 0.8); cam.zf = 0; cam.hold = X(80); cam.fast = 2; K.hit.hush(1, 0.9); tide(34, 0.9); K.sfx('silence', 1); yield 0.45; K.play(P, 'sheathe', 0.6); yield 0.55;
      K.sfx('thunder', 0.5, 1); K.play(P, 'sink', 0.5, 0, 3); for (k = 0; k < 26; k++) { st.opts.fall = 0.3 + 0.7 * (k + 1) / 26; K.shake(2 + k * 0.1); if (k === 6 || k === 14) K.sfx('splash', 0.4, 1); if (k === 10) K.hit.speed(0.3, -d, false); yield 0.018; }
      tide(0, 9); K.hit.hush(0.6, 0.8); cam.hold = x; cam.zf = 1.2; yield 0.8; if (c.calm) c.calm(); yield 0.25;
      // nothing. Then you stand up, and so does the sea. If he is beaten it does not: the storm is over, and the night stays
      K.play(P, 'getup7', 1.1); if (c.dead) { K.play(V, 'kneel', 0.6); yield 0.7; return; } yield 0.2; K.play(V, 'getup7', 0.9);
      K.sfx('whoosh_f', 0.3); for (k = 0; k < 30; k++) { st.opts.fall = 1 - (k + 1) / 30; yield 0.016; } yield 0.4;
    }
    var L2 = {
      S: function* (c) { yield* wheelround(); K.play(V, 'feint', 0.1, 0, 2); yield 0.06; K.cut(P, 'spincut', 0.08); K.go(P, V.x - d * 28, 0.08); yield 0.08; K.arc(P, 0, 36, 1); land(V, 0.9, 'cut'); yield 0.08; yield* down(c); },
      G: function* (c) { yield* wheelround(); K.cut(V, 'spincut', 0.12); K.go(V, X(74), 0.12); yield 0.12; K.play(P, 'parry', 0.1); meet(1.3, P.y - 14); K.hold(0.06); yield 0.12; K.cut(P, 'catch', 0.08); K.go(P, V.x - d * 28, 0.08); yield 0.08; K.play(V, 'caught', 0.1); K.sfx('clash_g', 0.7); yield 0.16; yield* down(c); },
      F: function* (c) { yield* wheelround(); K.play(V, 'guard', 0.1, 0, 1); K.vanish(P); yield 0.2; look(V, d); yield 0.12; P.hidden = false; put(P, V.x - d * 34, at(-54)); look(P, d); K.cut(P, 'kick', 0.07); yield 0.07; land(V, 0.9, 'lines'); yield 0.08; yield* down(c); }
    };
    var WIN = [L0, L1, L2];
    function* win(i, m, c) { thaw(); cp(); top(P); yield* WIN[i][m](c); if (i < 2) FREEZE[i + 1](); else yield* end(c.dead); }

    function* clash(i) { thaw(); yield* side2.clash[i](); K.wheel.mute = true; FREEZE[i](first); }

    function* out(i, c) { thaw(); cp(); yield* side2.out[i](c.dead ? { fall: function () {}, dead: true } : c); if (c.dead) yield* doom(c); yield* end(); }

    function* lose(i, rm, c) { thaw(); cr(); c.fall(); top(V); K.wheel.mute = false; yield* side2.lose[i][rm](c, rm); yield* end(); }

    var side2 = R.Storm7b({ st: st, K: K, P: P, V: V, cam: cam, X: X, put: put, look: look, raise: raise, at: at, top: top, cp: cp, cr: cr, touch: touch, meet: meet, land: land, tide: tide, sea: function () { return sea; }, d: function () { return d; } });
    st.tick = tick;
    // ================================================================ lightning
    // A crooked line out of the sky to (x, y), w thick, and what it lights. Drawn in whole pixels (draw), it stands for a moment and goes in two blinks
    var lit = [];
    function flash(x, y, w) {
      var k, p = [], n = 9, s = x > (cam.hold === null ? x : cam.hold) ? -1 : 1, q = { t: st.clock, w: w, p: p, b: [] }; for (k = 0; k <= n; k++) p.push([x + s * (1 - k / n) * 40 + (k === n ? 0 : ((k * 53 + w * 17 + lit.length * 29) % 37) - 18), -190 + (y + 190) * k / n]);
      for (k = 2; k < n - 1; k += 2) q.b.push([p[k], [p[k][0] + (k & 2 ? 13 : -15), p[k][1] + 15], [p[k][0] + (k & 2 ? 19 : -31), p[k][1] + 34]]);
      lit.push(q); if (lit.length > 5) lit.shift(); st.opts.flash = 1; K.sfx('thunder', 0.8, 1); K.spark(x, y, 12, -PI / 2, 3, 200, 23, 28); K.kick(0, 3 * w);
    }
    function path(g, p, w, c, ox, fy) { var k, i, n, a, b; g.fillStyle = R.Pal.hex[c]; for (k = 1; k < p.length; k++) { a = p[k - 1]; b = p[k]; n = Math.max(1, Math.round(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))); for (i = 0; i <= n; i++) g.fillRect(Math.round(a[0] + (b[0] - a[0]) * i / n - ox - w / 2), Math.round(fy + a[1] + (b[1] - a[1]) * i / n), w, 2); } }
    function draw(g, ox, fy) {
      var k, q, t; for (k = 0; k < lit.length; k++) { q = lit[k]; t = st.clock - q.t; if (t < 0 || t > 0.42 || t > 0.2 && t < 0.25 || t > 0.31 && t < 0.35) continue;
        if (t < 0.31) { q.b.forEach(function (b) { path(g, b, 3, 28, ox, fy); path(g, b, 1, 23, ox, fy); }); path(g, q.p, q.w + 4, 28, ox, fy); } path(g, q.p, t < 0.31 ? q.w + 1 : 1, 23, ox, fy); }
    }
    // The second tie in a row: two blades locked over a wet roof, and neither lets go. A scene for R.Stage's exchange
    function* bolt(c) {
      var m = (P.x + V.x) / 2, s = V.x < P.x ? -1 : 1, b = K.bounds, k; m = Math.max(b[0] + 80, Math.min(b[1] - 80, m)); cam.hold = m; cam.fast = 8; K.play(P, 'dash'); K.play(V, 'dash'); P.trail = V.trail = 0.2; K.go(P, m - s * 21, 0.14, K.eIn); K.go(V, m + s * 21, 0.14, K.eIn); yield 0.14;
      P.flip = s < 0; V.flip = s > 0; K.play(P, 'lock', 0.08); K.play(V, 'lock', 0.08); meet(1.2, -36, m); yield 0.12; cam.zf = 1.3; K.hit.hush(0.6, 0.9);
      for (k = 0; k < 7; k++) { K.spark(m, -40 - k * 3, 3, -PI / 2, 1.6, 90 + k * 20, 28, 23); K.go(P, m - s * (21 - (k & 1)), 0.05); K.go(V, m + s * (21 - (k & 1 ^ 1)), 0.05); if (k & 1) K.sfx('tick', 0.8 + k * 0.12, 0.6); yield 0.07; }      // the hair stands up on both of them. They look up
      flash(m, -48, 3); yield 0.03; K.silhouette(7); K.hold(0.14); cam.zf = 0; P.white = V.white = 90; P.hurt = V.hurt = 0.14; K.hit.peak('burst'); K.shake(6); K.kick(0, 8); K.ring(m, -40, 90, 1, 0.34, 23, 5); K.ring(m, 0, 70, 0.24, 0.4, 28, 4); c.done = true; if (c.o.hit) c.o.hit(); yield 0.05;
      K.play(P, 'flung'); K.play(V, 'flung'); P.trail = V.trail = 0.5; K.hop(P, m - s * 70, 34, 0.4, 0); K.hop(V, m + s * 70, 28, 0.36, 0); flash(m, 0, 2); K.hit.slabs(m, 1, 1.2); K.hit.slabs(m, -1, 1.2); K.hit.gash(m, s, 60); yield 0.36;
      V.airborne = false; V.y = 0; K.play(V, 'crouchland', undefined, 1); K.hit.dust(V.x, s, 0.9); yield 0.04; P.airborne = false; P.y = 0; K.play(P, 'crouchland', undefined, 1); K.hit.dust(P.x, -s, 0.7); K.sfx('land', 0.7, 1); for (k = 0; k < 3; k++) { K.puff(m + (k - 1) * 12, (k - 1) * 40, true); yield 0.12; } cam.hold = null;
    }
    // It ends him, and it was held all this time: the sky takes it out of your hands
    function* doom(c) {
      var x = V.x, k; K.play(V, 'kneel', 0.3); cam.hold = (P.x + V.x) / 2; cam.fast = 4; cam.zf = 1.35; K.hit.hush(1.1, 0.95); K.sfx('silence', 1); K.play(P, 'sheathe', 0.7); yield 0.62; K.sfx('tick', 0.6, 1); K.spark(x, -58, 4, -PI / 2, 1.5, 80, 28, 23); yield 0.16;
      for (k = 0; k < 3; k++) { flash(x + [16, -12, 0][k], [-4, -10, -26][k], 1 + k); K.shake(2 + k); if (k < 2) { K.hit.slabs(x + [16, -12][k], k ? -1 : 1, 0.7); yield [0.13, 0.09][k]; } }
      K.silhouette(10); K.hold(0.24); V.white = 120; K.hit.peak('burst'); cam.zf = 0; K.shake(8); K.kick(0, 12, d * 4); K.punch(0.3); K.ring(x, -26, 120, 1, 0.4, 23, 6); K.ring(x, 0, 110, 0.24, 0.5, 28, 6); c.fall(); yield 0.06;
      K.play(V, 'launch', 0.2); K.hop(V, x, 46, 0.5, 0); V.trail = 0.4; K.hit.gash(x, d, 110); touch(-30, 90); tide(26, 5); yield 0.24; flash(x, V.y - 20, 2); V.white = 60; yield 0.26; V.airborne = false; V.y = 0; K.play(V, 'slam', 0.6, 1, 4); K.hit.slabs(x, 1, 1.6); K.hit.slabs(x, -1, 1.6); K.hit.dust(x, undefined, 1.4); K.shake(6); K.kick(0, 9); K.sfx('final_blow', 0.7, 1); K.sfx('splash', 0.5, 1); yield 0.55;
      tide(0, 3); K.play(V, 'kneel', 0.5); yield 0.5; cam.hold = null;
    }
    return { open: open, bolt: bolt, draw: draw, freeze: freeze, stand: function (m) { K.pose(V, 'tell_' + m, 2); }, win: win, clash: clash, out: out, lose: lose, side: function (q) { if (q) { d = q; sided = true; } return d; } };
  }
  R.Storm7 = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
