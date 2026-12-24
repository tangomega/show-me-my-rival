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
    var K = st.kit, P = st.p, V = st.r, cam = K.cam, d = 1, wx = 300, wall = 0, wallT = 0, water = [], w = 0;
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
    function touch(y, r) { var q = water[w = (w + 1) % 6] = { y: y, t: 0, r: r || 30 }; K.spark(X(2), y, 10, d > 0 ? PI : 0, 1.6, 190, 28, 9); K.ring(X(1), y, q.r * 0.9, 1.5, 0.4, 28, 3); st.opts.splash = { x: X(0), y: y, t: 0 }; }
    function behind(g, ox, fy, h) {
      var a, b, x, y, i, q, k, u, t = st.clock, C = R.Pal.hex;
      if (R.Art.PLACE7 && R.Art.PLACE7[2] && R.Art.PLACE7[2].side || wall <= 0) return;
      x = wx - ox; if (x < -60 || x > 240) return;
      for (y = 0; y < h; y += 2) {
        u = y - fy; if (u > 0) break; k = Math.sin(u * 0.045 + t * 0.4) * 3 + Math.sin(u * 0.13) * 1.6;
        for (i = 0; i < 6; i++) if (water[i]) { q = water[i]; a = Math.abs(u - q.y) - q.t * 90; if (Math.abs(a) < 9) k += (9 - Math.abs(a)) * 0.5 * Math.max(0, 1 - q.t * 1.3); }
        a = Math.round(x + d * (60 * (1 - wall)) - d * k);
        g.fillStyle = C[27]; if (d > 0) g.fillRect(a, y, 90, 2); else g.fillRect(a - 90, y, 90, 2);
        g.fillStyle = C[28]; b = 2 + ((y * 7 + 0) % 11 > 7 ? 5 : 0); g.fillRect(d > 0 ? a : a - b, y, b, 2);
        g.fillStyle = C[23]; if ((y + Math.floor4000) % 6 < 3) g.fillRect(a - 1, y, 2, 2);
      }
    }
    function tick(dt) { var i; for (i = 0; i < 6; i++) if (water[i]) water[i].t += dt; if (st.opts.splash) st.opts.splash.t += dt; wall += (wallT - wall) * Math.min(1, dt * 9); }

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
    function begin() { st.scene = true; st.busy = true; st.behind = behind; reset(); }
    function* end() {                          // back to a fight on a roof
      var m;
      st.flipY = false; wallT = 0; st.opts.fall = 0; st.rise = 0; reset(); K.reset();
      m = d > 0 ? Math.min(P.x, V.x) : Math.max(P.x, V.x);
      yield 0.12; st.busy = false; st.scene = false; if (!V.down) K.face(V); if (!P.down) K.face(P); if (P.clip !== 'idle' && !P.down) K.play(P, 'idle');
    }

    // ================================================================ the poses the world stops in
    var FREEZE = [
      function () { put(P, X(66)); put(V, X(34)); look(P, d); look(V, -d); K.pose(P, 'strike', 3); K.pose(V, R.Art.anim(V.who, 'bentback') ? 'bentback' : 'stagger', 1); cam.zf = 1.5; cam.hold = X(52); wall = wallT = 1; },
      function () { put(V, X(14), -44); put(P, X(52), -50); look(P, d); look(V, -d); K.pose(V, 'slamwall', 1); K.pose(P, 'aerial', 2); cam.zf = 1.25; cam.hold = X(46); wall = wallT = 1; },
      function () { st.rise = 34; put(P, X(104), at(-92)); put(V, X(66), at(-70)); look(P, d); look(V, -d); K.pose(P, 'spincut', 2); K.pose(V, 'flung', 2); cam.zf = 1.25; cam.hold = X(84); st.flipY = true; wall = wallT = 1; }
    ];
    function freeze(i) { begin(); side(); FREEZE[i](); st.still = true; if (R.Art.hit7) R.Art.hit7.choose(true); }
    function thaw() { st.still = false; if (R.Art.hit7) R.Art.hit7.choose(false); cam.hold = null; }
    var sided = false;
    function side() { if (!sided) d = (P.x + V.x) / 2 < 90 ? 1 : -1; wx = d > 0 ? 300 : -120; st.opts.side = { x: wx, d: d }; sided = true; }

    // ================================================================ open: to the edge
    // The far side of the roof is always the way to go: if he stands on the other side, he comes over your head first.
    function* open(m, c) {
      var k, s, x, t;
      sided = false; d = (P.x + V.x) / 2 < 90 ? 1 : -1; begin(); side(); K.face(P); K.face(V); cp();
      if ((V.x - P.x) * d < 0) {
        K.play(V, 'leap', 0.08); V.trail = 0.3; K.hop(V, P.x + d * 52, 50, 0.3); K.sfx('whoosh_f', 0.8); K.play(P, 'land', 0.12); yield 0.14; K.play(V, 'spin', 0.14); yield 0.08; look(P, d); look(V, -d); yield 0.1;
      }
      // he turns and runs. So do you
      s = Math.abs(X(60) - P.x); t = Math.max(0.9, s / 190);
      K.play(V, 'flip', 0.34); K.hop(V, V.x + d * 40, 20, 0.32); V.trail = 0.4; yield 0.16;
      wallT = 1; K.play(P, 'sprint'); look(P, d); P.trail = 2; K.go(P, X(76), t, K.eLin); K.hit.speed(t, d); K.sfx('dash', 1, 0.8); cam.fast = 9; yield 0.18;
      K.play(V, 'sprint'); look(V, d); V.trail = 2; K.go(V, X(44), t - 0.34, K.eLin); s = t - 0.5;
      // blades cross on the run: high, low, high
      for (k = 0; k < 3; k++) {
        yield Math.max(0.04, s / 3 - 0.1); look(V, -d); K.play(V, k === 1 ? 'slash2' : 'strike', 0.16, 2, 4); K.play(P, k === 1 ? 'strike' : 'slash2', 0.16, 2, 4); yield 0.05;
        meet(k === 2 ? 0.8 : 0.2, -34 + k * 9); yield 0.05; K.play(P, 'sprint'); K.play(V, 'sprint'); look(V, d);
      }
      K.halt(P); K.halt(V); V.skid = P.skid = 0.4; K.go(V, X(40), 0.14); K.go(P, X(84), 0.12); look(V, -d); K.puff(V.x, d * 60, true); K.shake(1.5);
      yield* OPEN[m](c); FREEZE[0](); cam.zf = 1.5;
    }
    var OPEN = {
      S: function* (c) {                       // he comes in low; the cut is already on its way up
        K.play(V, 'feint', 0.18, 0, 4); K.go(V, X(50), 0.14, K.eIn); K.play(P, 'tell_S', 0.1, 1, 3); yield 0.1; K.hit.hush(0.14, 0.5); K.cut(P, 'iaidraw', 0.1); yield 0.08; K.go(P, X(78), 0.04); yield 0.03;
        K.arc(P, 1, 34, 1); c.hit(1.1); land(V, 1.1, 'cut'); K.play(V, 'hit', 0.1, 1, 2); K.go(V, X(34), 0.16); yield 0.18; K.play(V, 'stagger', 0.12, 0, 1); K.play(P, 'dash', 0.08); K.go(P, X(66), 0.09, K.eIn); yield 0.07;
      },
      G: function* (c) {                       // his cut slides down your blade, and the hilt comes after it
        K.cut(V, 'strike', 0.12); K.go(V, X(56), 0.12, K.eIn); yield 0.12; K.play(P, 'deflect'); meet(1, -36); K.go(P, X(94), 0.2); K.spark(P.x - d * 15, -1, 10, -PI / 2, 1.4, 160, 23, 28); yield 0.16;
        K.cut(P, 'pommel', 0.09); K.go(P, V.x - d * 36, 0.09, K.eIn); yield 0.09; c.hit(1); land(V, 1, 'burst'); K.play(V, 'hit', 0.1, 1, 2); K.go(V, X(34), 0.16); yield 0.18; K.play(V, 'stagger', 0.12, 0, 1); K.play(P, 'strike', 0.08, 1, 3); K.go(P, X(66), 0.09); yield 0.07;
      },
      F: function* (c) {                       // under his guard, round, and up behind the blade
        K.play(V, 'guard', 0.1, 0, 1); K.play(P, 'slide'); yield 0.05; K.go(P, X(16), 0.2, K.eLin); K.hit.dust(P.x, -d, 0.8); K.sfx('whoosh_f', 1.2); yield 0.2; look(P, -d); touch(-6, 20); K.cut(P, 'kick', 0.1); yield 0.06; look(V, d); yield 0.04;
        c.hit(1); land(V, 1, 'lines'); K.play(V, 'hit', 0.1, 1, 2); K.go(V, X(60), 0.14); yield 0.12; K.play(P, 'flip', 0.24); P.trail = 0.3; K.hop(P, X(70), 40, 0.24); K.go(V, X(34), 0.24); yield 0.12; look(P, d); look(V, -d); K.play(V, 'stagger', 0.14, 0, 1); yield 0.12; K.puff(P.x, -d * 40, true);
      }
    };

    // ================================================================ link 0: into the sea
    function* thrown() {                       // he flies, the sea takes him, and you are already after him
      K.play(V, 'flung'); V.trail = 0.4; K.hop(V, X(14), 14, 0.2, -44); K.sfx('whoosh_f', 0.7); yield 0.19;
      K.play(V, 'slamwall'); V.airborne = false; touch(-60, 54); touch(-30, 40); K.shake(4); K.kick(d * 7, 0, d * 3); K.sfx('splash', 0.6, 1); K.hold(0.09); K.hit.dust(X(8), -d, 1.3); yield 0.06;
      K.pose(V, 'slamwall', 1); K.play(P, 'sprint'); P.trail = 0.5; K.go(P, X(76), 0.16, K.eIn); yield 0.14; K.play(P, 'leap', 0.1); K.puff(P.x, -d * 70, true); K.go(P, X(52), 0.22); K.lift(P, -50, 0.22); yield 0.12; K.play(P, 'aerial', 0.14, 0, 2); yield 0.12;
    }
    var L0 = {
      S: function* (c) {
        K.play(V, 'feint', 0.1, 1, 3); K.go(V, X(28), 0.12); K.play(P, 'dash', 0.08); yield 0.1; K.cut(P, 'kick', 0.1); K.go(P, X(62), 0.1); yield 0.1; c.hit(1.1); land(V, 1.2, 'burst'); yield* thrown();
      },
      G: function* (c) {
        K.cut(V, 'strike', 0.12); K.go(V, X(42), 0.1); K.play(P, 'guard', 0.1, 0, 1); yield 0.12; K.play(P, 'deflect'); meet(1.1, -34); yield 0.12; K.play(V, 'stagger', 0.1, 0, 1); K.cut(P, 'catch', 0.09); K.go(P, V.x - d * 30, 0.08); yield 0.09;
        K.play(V, 'caught'); K.sfx('clash_g', 0.7); K.hold(0.06); yield 0.18; look(P, -d); K.cut(P, 'hurl', 0.16); yield 0.08; look(P, d); yield 0.08; c.hit(1.1); land(V, 1.1, 'lines'); yield* thrown();
      },
      F: function* (c) {
        K.play(V, 'guard', 0.1, 0, 1); K.play(P, 'leap', 0.07); P.trail = 0.3; K.hop(P, X(12), 40, 0.2, -30); yield 0.18; look(P, -d); touch(-34, 26); K.play(P, 'kickoff', 0.12, 0, 2); yield 0.12; look(P, -d); K.play(P, 'spincut', 0.14); K.go(P, X(74), 0.2, K.eLin); K.lift(P, 0, 0.22, K.eIn); yield 0.07;
        c.hit(1.1); K.slash(V.x, -30, 34, d > 0 ? PI : 0, -d, 8, 1, 1); land(V, 1.1, 'cut'); yield 0.1; look(P, d); yield* thrown();
      }
    };

    // ================================================================ link 1: up the sea
    function* up() {
      var k, t = 0, lead = V;
      K.play(V, 'wallrun'); look(V, d); K.halt(V); K.go(V, X(20), 0.1); K.lift(V, -96, 0.34); V.trail = 2; touch(-44, 26);
      K.play(P, 'leap', 0.08); K.go(P, X(10), 0.12); yield 0.1; touch(P.y, 24); K.play(P, 'wallrun'); look(P, d); P.trail = 2; K.lift(P, -44, 0.2); cam.zf = 1; cam.hold = X(60); K.sfx('dash', 1.1, 0.9);
      for (k = 0; k < 3; k++) {                // they climb: it is the roof that sinks
        for (t = 0; t < 0.26; t += 0.016) { raise(Math.min(150, (st.rise || 0) + 3.4)); yield 0.016; }
        lead = k & 1 ? P : V; K.lift(V, at(k & 1 ? -52 : -96), 0.14, K.eIO); K.lift(P, at(k & 1 ? -96 : -50), 0.14, K.eIO); K.cut(lead, 'slash2', 0.06); for (t = 0; t < 0.06; t += 0.016) { raise(Math.min(150, st.rise + 3)); yield 0.016; }
        meet(0.3 + k * 0.3, at(-88), X(18)); touch(at(-80), 22); K.play(V, 'wallrun'); K.play(P, 'wallrun');
      }
    }
    function* over() {                         // off the top, and the picture goes with you
      var k; K.sfx('whoosh_f', 0.5); cam.hold = X(84);
      K.play(P, 'spin', 0.3); K.play(V, 'flung'); K.go(P, X(104), 0.34); K.go(V, X(66), 0.34); K.lift(P, at(-112), 0.2); K.lift(V, at(-96), 0.2);
      for (k = 0; k < 9; k++) { raise(Math.max(34, st.rise - 13)); K.kick(0, 0, d * 2.4); yield 0.016; }
      K.hit.peak('pane'); st.flipY = true; K.sfx('bell', 0.5, 0.7); K.hold(0.05); raise(34); K.lift(P, at(-92), 0.2); K.lift(V, at(-70), 0.2); yield 0.1; K.play(P, 'spincut', 0.14, 0, 2); yield 0.12;
    }
    var L1 = {
      S: function* (c) {
        K.play(V, 'feint', 0.1, 0, 2); yield 0.06; K.cut(P, 'aerial', 0.06); K.go(P, X(40), 0.06); yield 0.06; K.arc(P, 0, 34, 1); touch(-52, 46); meet(0.6, -56); yield 0.06; yield* up();
        K.cut(P, 'aerial', 0.1); K.go(P, X(36), 0.1); look(P, d); yield 0.1; c.hit(1.2); K.arc(P, 0, 38, 1); land(V, 1.2, 'cut'); yield* over();
      },
      G: function* (c) {
        K.cut(V, 'thrust', 0.1); yield 0.1; K.play(P, 'parry', 0.12); meet(1, -58); K.go(P, X(60), 0.1); yield 0.1; yield* up();
        K.lift(V, at(-112), 0.1); K.cut(V, 'strike', 0.12); yield 0.12; K.play(P, 'guard', 0.1, 0, 1); meet(1.3, at(-92)); yield 0.1; K.cut(P, 'hurl', 0.12); K.play(V, 'caught', 0.1); yield 0.12; c.hit(1.2); land(V, 1.2, 'burst'); yield* over();
      },
      F: function* (c) {
        K.play(V, 'guard', 0.1, 0, 1); K.cut(P, 'kick', 0.09); K.go(P, X(48), 0.09); yield 0.09; meet(0.7, -50); touch(-50, 40); yield 0.05; yield* up();
        K.vanish(P); touch(at(-60), 50); yield 0.2; P.hidden = false; put(P, X(30), at(-120)); look(P, d); K.cut(P, 'spincut', 0.08); touch(at(-110), 40); yield 0.08; c.hit(1.2); land(V, 1.2, 'lines'); yield* over();
      }
    };

    // ================================================================ link 2: down
    function* down(c) {
      var k, x = X(110);
      cam.hold = x; K.play(P, 'aerial', 0.2, 1, 2); K.play(V, 'flung'); K.go(P, x - d * 6, 0.16); K.go(V, x + d * 4, 0.16); K.lift(P, at(-112), 0.14); K.lift(V, at(-92), 0.14); st.opts.fall = 0.01; yield 0.12;
      K.hit.peak('pane'); st.flipY = false; K.sfx('thunder', 0.7, 1); raise(130); yield 0.02; K.hit.speed(0.5, d, true); K.hit.hush(0.5, 0.5); P.trail = V.trail = 1; K.sfx('whoosh_f', 0.4);
      for (k = 0; k < 24; k++) { raise(Math.max(0, 130 * (1 - Math.pow((k + 1) / 24, 2)))); st.opts.fall = k / 24; K.shake(0.6 + k * 0.05);  yield 0.016; }
      K.lift(V, 0, 0.13, K.eIn); K.lift(P, -18, 0.13, K.eIn); yield 0.13; st.rise = 0; put(V, x + d * 4, 0); put(P, x - d * 6, -14); K.play(V, 'slam'); K.pose(P, 'aerial', 3); c.hit(1.7); c.fall(); land(V, 1.7, 'burst', -8); K.hold(0.2);
      K.hit.slabs(V.x, d, 1.6); K.hit.slabs(V.x, -d, 1.4); K.hit.gash(V.x, d, 80); K.ring(V.x, 0, 110, 0.24, 0.7, 28, 7); K.shake(6); K.kick(0, 9, d * 4); st.opts.fall = 1; yield 0.05;
      st.opts.flash = 1; K.hit.dust(x, 1, 1.6); K.hit.dust(x, -1, 1.6); K.sfx('splash', 0.4, 1); K.play(P, 'crouchland', 0.3); K.lift(P, 0, 0.08, K.eIn); K.go(P, x - d * 34, 0.4); yield* K.slowmo(0.25, 0.7);
      wallT = 0; yield 0.8; K.play(P, 'rise', 0.3); K.play(V, 'rise', 0.4); yield 0.35;
    }
    var L2 = {
      S: function* (c) { K.play(V, 'feint', 0.1, 0, 2); yield 0.05; K.cut(P, 'spincut', 0.07); K.go(P, X(94), 0.07); yield 0.07; K.arc(P, 0, 36, 1); meet(1, P.y - 20); yield* down(c); },
      G: function* (c) { K.cut(V, 'spincut', 0.1); yield 0.1; K.play(P, 'parry', 0.1); meet(1.3, P.y - 14); K.hold(0.05); yield 0.1; K.cut(P, 'catch', 0.08); yield 0.08; yield* down(c); },
      F: function* (c) { K.play(V, 'guard', 0.1, 0, 1); K.vanish(P); yield 0.14; P.hidden = false; put(P, X(40), at(-86)); look(P, -d); K.cut(P, 'kick', 0.07); yield 0.07; meet(0.8, P.y - 10); look(P, d); yield* down(c); }
    };
    var WIN = [L0, L1, L2];
    function* win(i, m, c) { thaw(); cp(); top(P); yield* WIN[i][m](c); if (i < 2) FREEZE[i + 1](); else yield* end(); }

    function* clash(i) { thaw(); yield* side2.clash[i](); FREEZE[i](); }

    function* out(i, c) { thaw(); cp(); yield* side2.out[i](c); yield* end(); }

    function* lose(i, rm, c) { thaw(); cr(); c.fall(); top(V); yield* side2.lose[i][rm](c, rm); yield* end(); }

    var side2 = R.Storm7b({ st: st, K: K, P: P, V: V, cam: cam, X: X, put: put, look: look, raise: raise, at: at, top: top, cp: cp, cr: cr, touch: touch, meet: meet, land: land, d: function () { return d; } });
    st.tick = tick;
    return { open: open, freeze: freeze, win: win, clash: clash, out: out, lose: lose, side: function (q) { if (q) { d = q; sided = true; } return d; } };
  }
  R.Storm7 = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
