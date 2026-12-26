// SHOW ME MY RIVAL 2.0 - the Bell Tower: the blows HE lands, the three ties, and how you lose. The stage's words: v2/show/scenes/_stage7.js; the bell and the ropes: bell_place.js.
// You stand on the left, he hangs on the right, and every move ends so. He is never on his feet: he swings (pend), climbs, drops and turns; slow at the ends, one frame at the bottom.
// At the contact he hangs before the light and not under the bell. The sentence above a move says what it is.
(function (R) {
  'use strict';
  if (!R.Fort || !R.Ringer) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, B = R.BellKit = R.BellKit || {}, G = R.Rig7, Q = R.Pal.R7, X = 180;
  var S, k, P, V, o, acts = [];                                      // the move that is on: stage, kit, you, him, the tower's options, and what runs beside it
  function sfx(n, p, v) { H.sfx(n, p, v); }
  function lend(s) { S = s; k = s.kit; P = s.P; V = s.V; o = s.o; acts = []; }
  function run(dt) { for (var i = acts.length - 1; i >= 0; i--) if (acts[i] && acts[i](dt) === false) acts.splice(i, 1); }

  // ---------------------------------------------------------------- bodies of this file
  (function () {
    // you, head down on a rope, as he hangs: leaning back, straight, leaning ahead, struck
    var N = { f: [0, 30], g: [-4.4, 24], k: [1, -1], r: 180 }, L = [
      { h: [0.4, 19], n: [-2.4, 10.4], a: [-4, 1.6], s: -112, o: [-7, 3], r: 166 }, { h: [0, 19], n: [0.4, 10], a: [4, 1], s: -80, o: [-3, 1.4], r: 180 },
      { h: [-0.4, 19], n: [3, 10.4], a: [8, 2.4], s: -52, o: [3, 1.6], r: 194 }, { h: [-2, 20], n: [-6, 13], b: 2, a: [-1, 5], s: -30, o: [-8, 6], r: 140 }];
    L.forEach(function (p) { for (var j in N) if (p[j] === undefined) p[j] = N[j]; });
    G.clip('bl_hung', [400, 400, 400, 400], { loop: true, fast: 0.1, quiet: true, go: [0, 40] }); G.POSE.player.bl_hung = L; G.POSE.rival.bl_hung = [G.POSE.rival.stand[0]]; R.Ringer.set('bl_hung', [{}, {}, {}, {}]);
    // his own: both blades shut on yours like shears; one blade high and the other hand down at your foot; hands that hold somebody below him
    G.clip('bl_shears', [90, 70, 400], { contact: 1, snap: [0.3, 0, 0], fast: 0.04 });
    R.Ringer.set('bl_shears', [{ h: [-1, 57], n: [-3, 40], a: [12, 34], s: 50, o: [10, 12], u: [-40], r: 172 }, { h: [1, 57], n: [4, 40], b: 1, a: [23, 24], s: 28, o: [22, 27], u: [-26], of: 1, r: 190 }, { h: [1, 57], n: [4.4, 40], b: 1, a: [24, 25], s: 34, o: [23, 28], u: [-32], of: 1, r: 192 }]);
    G.clip('bl_foot', [90, 90, 300], { contact: 1, fast: 0.05 });
    R.Ringer.set('bl_foot', [{ n: [2, 38], a: [16, 46], s: 60, o: [6, 10], u: [-120], r: 186 }, { h: [2, 56], n: [6, 37.4], b: 1.4, a: [27, 41], s: 30, o: [31, 5], u: [150], r: 196 }, { h: [1, 56], n: [3, 37.6], a: [20, 36], s: 40, o: [18, 6], u: [160], r: 190 }]);
    G.clip('bl_carry', [300, 300], { loop: true, fast: 0.08, quiet: true });
    R.Ringer.set('bl_carry', [{ n: [1, 37], a: [5, 8.4], s: -60, o: [-2, 8.4], u: [-120], r: 184 }, { n: [0.6, 37], a: [4.6, 8], s: -64, o: [-2.4, 8], u: [-116], r: 180 }]);
  })();

  // ---------------------------------------------------------------- shared words
  // a swings to x on a rope: h0, h1 = how high he is at the two ends (null: as he is), low: how high in the middle
  function pend(a, x, sec, h0, h1, low, ease) {
    var x0 = a.x, t = 0, p, e, l = low || 0; k.halt(a); h0 = h0 === null || h0 === undefined ? -a.y : h0; ease = ease || B.eSwing;
    acts.push(function (dt) { t += dt; p = t >= sec ? 1 : t / sec; e = ease(p); a.x = x0 + (x - x0) * e; a.y = -(e < 0.5 ? l + (h0 - l) * M.pow(1 - 2 * e, 2) : l + (h1 - l) * M.pow(2 * e - 1, 2)); a.airborne = false; return p < 1; });
  }
  function stop() { acts.length = 0; }
  function home(sec) { V.flip = true; o.rope.x = B.home(S); pend(V, B.home(S), sec, null, 0, 0, k.eIO); }
  // the bell under a hand, not free: angle and height in sec.   free: it swings by itself again
  function bell(a, high, sec, e) { o.bell.still = 1; o.bell.v = 0; R.Engine.tween(o.bell, 'a', a, sec, e || 'io'); if (high !== null) R.Engine.tween(o, 'high', high, sec, e || 'io'); }
  function free(v) { o.bell.still = 0; o.bell.v = v || 0; }
  function crash(a, v) { a.airborne = false; a.y = 0; k.shake(2 + 4 * v); k.kick(0, 5 * v); k.puff(a.x - 7, -70, true); k.puff(a.x + 7, 70, true); k.hit.dust(a.x, 0, 0.5 + 0.7 * v); if (v > 0.6) { o.tilt = 3; R.Engine.tween(o, 'tilt', 0, 0.5, 'out'); k.burst('ash', a.x, -3, 8, -PI / 2, 2, 1.4); } sfx('land', 0.95 - 0.35 * v); sfx('step', 0.5, 0.6 * v); }
  function tap(y, dir, big) { P.white = 30; P.hurt = 0.1; k.hold(big ? 0.07 : 0.04); k.kick(dir * (big ? 6 : 3), 1); k.shake(big ? 3.4 : 1.8); k.spark(P.x - dir * 5, y, big ? 15 : 9, dir > 0 ? -0.4 : PI + 0.4, 1.5, 260, 23, 21); k.blood(P.x, y, big ? 7 : 4, dir > 0 ? -0.5 : PI + 0.5); k.sfx('hit', big ? 0.75 : 1.05, 0.8, undefined, 'p'); }
  function up(sec) { P.airborne = false; P.y = 0; k.play(P, 'rise', sec); P.flip = false; }
  function R1(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(x, y, w, h); }
  // a rope of this move's own, drawn as the others are: from (x0, high up) to end() = [x, y (minus = up), 1 = with a noose]
  function cord(x0, end, bow) {
    return function (g, ox, fy) {
      var q = end(), z = B.k || 1, e = 1 / z, n, i, u, x, y, top = fy - 300, b = bow ? bow() : 0; if (!q) return; n = M.round((fy + q[1] - top) * z);
      for (i = M.max(0, M.round(-top * z)); i < n; i++) { u = i / n; x = M.round((x0 + (q[0] - x0) * u + M.sin(u * PI) * b - ox) * z) * e; y = top + i * e; R1(g, Q.night[0], x - 2 * e, y, 5 * e, e); if (i % 5 < 3) R1(g, i % 5 === 1 ? Q.bone[5] : Q.bone[3], x + (i % 5 - 1) * e, y, 2 * e, e); }
      if (q[2]) for (i = 0; i < 3; i++) { R1(g, Q.night[0], q[0] - ox - 3, fy + q[1] + i * 2 - 1, 6, 2); R1(g, Q.bone[4], q[0] - ox - 2, fy + q[1] + i * 2 - 1, 4, 1); }
    };
  }
  function foot() { return [P.x, P.y - 48, 1]; }                     // your ankle while you hang

  function add(cell, id, who, flags, fn) {
    F.add('bell', cell, id, who, flags, function* (c, A, L, d, s) {
      lend(s); var h = o.high, w = o.yours.x; s.fx.hook = run; s.fx.back.push(function (g, ox, fy) { B.ropes(s, g, ox, fy); }); P.drift = V.drift = 0; V.trail = 0;
      try { yield* fn(c, L); } finally {
        stop(); o.over = 0; if (M.abs(o.high - h) > 1) R.Engine.tween(o, 'high', h, 0.5, 'io'); o.bell.still = 0; o.yours.on = 0; o.yours.gone = 0; o.yours.x = w; o.rope.x = B.home(s); o.rope.slack = 0; if (M.abs(o.tilt) > 0.1) R.Engine.tween(o, 'tilt', 0, 0.3); V.flip = true; P.drift = V.drift = 0;
      }
    });
  }

  // ================================================================ S: his Strike beats your Feint
  // He lets himself back, comes through the lowest point in one frame and cuts you off the floor; and on his way home he cuts you again, because you are still in the air.
  add('S', 'comb', 'r', '', function* (c) {
    var x = P.x, a; k.play(P, 'tell_F', 0.2, 0, 3); k.go(P, x + 16, 0.26, k.eIO); k.play(V, 'tell_S', 0.24, 0, 2); pend(V, V.x + 14, 0.26, 0, 26, 0, k.eOut); bell(0.36, null, 0.36, 'out'); H.near(S, 1.15, X - 6); sfx('string', 0.6, 0.6); yield 0.2;
    k.cut(P, 'feint', 0.16); yield 0.08; stop(); k.cut(V, 'strike', 0.13); pend(V, x - 42, 0.36, 26, 40); V.trail = 0.3; sfx('whoosh_s', 0.8, 0.9); yield 0.15;
    H.land(c, S, -1); sfx('cut_big', 1.05, 0.8); k.line(V.x + 34, -4, V.x - 44, -30, 4, 0.16, 23, 19); P.flip = true; k.play(P, 'flung'); k.hop(P, x + 4, 52, 0.66); P.airborne = true; free(0.2); H.near(S, 1, X - 30); yield 0.24;      // up, and he is already behind you
    V.flip = false; k.play(V, 'tell_S', 0.12, 1, 3); yield 0.08; stop(); k.cut(V, 'slash2', 0.12); pend(V, B.home(S) + 9, 0.4, 40, 24); V.trail = 0.34; sfx('whoosh_f', 0.7, 0.9); yield 0.12;
    a = P.y; k.halt(P); P.y = a; tap(P.y - 16, 1, true); sfx('screen_cut', 1.2, 0.7); k.line(P.x - 40, P.y - 34, P.x + 44, P.y - 4, 4, 0.16, 23, 19); k.play(P, 'launch', 0.24, 1, 3); P.flip = true; k.go(P, x - 24, 0.26, k.eLin); k.lift(P, 0, 0.26, k.eIn); P.land = ''; yield 0.27;
    crash(P, 0.7); k.play(P, 'tumble', 0.34); k.go(P, x - 40, 0.3, k.eOut); P.skid = 0.2; stop(); home(0.5); k.play(V, 'spin', 0.44); yield 0.34; if (c.fatal) return; up(0.3); yield 0.2;
  });

  // He climbs out of the picture; you cut at an empty rope. Then he falls on you like a plumb line, the rope springs back, and your head rings the bell.
  add('S', 'plumb', 'r', 'h', function* (c) {
    var x = X - 54; H.near(S, 1, X - 10); k.play(V, 'leap', 0.12); sfx('string', 0.9, 0.7); yield 0.1; k.play(V, 'bl_climb'); k.lift(V, -230, 0.3, k.eIn); V.airborne = false; V.trail = 0.3; sfx('whoosh_f', 0.6, 0.7); o.rope.hum = 1; k.play(P, 'dash', 0.1); P.trail = 0.2; k.go(P, V.x - 34, 0.2, k.eIn); yield 0.2;
    k.cut(P, 'feint', 0.08); yield 0.08; k.arc(P, 0, 26, 0); sfx('whoosh_s', 1.4, 0.6); yield 0.18; k.play(P, 'leap', 0.1); k.hop(P, x, 9, 0.24); P.land = 'land'; sfx('leap', 1.1, 0.5); k.burst('ash', x + 6, -120, 6, PI / 2, 1, 0.6); B.kick(S, 0.8, true); sfx('silence', 1, 0.3); yield 0.25; k.play(P, 'guard', 0.12, 0, 1); yield 0.08;      // nothing, and a little dust from above
    V.x = V.px = x + 9; o.rope.x = x + 9; k.halt(V); V.y = -210; k.play(V, 'fall'); k.lift(V, -20, 0.13, k.eIn); V.airborne = false; V.trail = 0.2; sfx('whoosh_s', 0.45, 1); k.line(x + 9, -170, x + 9, -30, 5, 0.18, 23, 19); yield 0.12;
    H.land(c, S, -1); P.flip = false; sfx('deathblow', 1.2, 0.8); sfx('yank', 0.5, 0.8); k.play(P, 'slam', 0.05, 1, 1); crash(P, 1); o.rope.hum = 1; k.ring(x + 4, 0, 50, 0.22, 0.24, 23, 4); yield 0.14;
    // and back up, with you on the points
    k.play(P, 'dangle'); k.play(V, 'bl_carry'); k.lift(V, -66, 0.2, k.eOut); V.airborne = false; k.lift(P, -44, 0.2, k.eOut); k.go(P, x + 9, 0.12); o.rope.x = x + 12; P.trail = 0.2; sfx('whoosh_s', 1.1, 0.7); bell(-0.02, 82, 0.18, 'io'); yield 0.17;
    bell(0.26, 84, 0.2, 'out'); B.toll(S, 1.25); k.spark(x + 9, -84, 20, PI / 2, 2.6, 300, 23, 22); tap(P.y - 34, -1, true); k.play(P, 'undone', 0.4, 0, 2); k.halt(P); k.halt(V); k.shake(6); k.hold(0.1); yield 0.16;
    free(0.6); k.play(V, 'hit', 0.2, 0, 1); k.go(P, x - 14, 0.3, k.eLin); k.lift(P, 0, 0.3, k.eIn); P.land = ''; k.play(P, 'flung'); yield 0.3; crash(P, 0.8); k.play(P, 'slam', 0.3, 2, 4); k.go(P, x - 24, 0.2); sfx('bell_far', 0.8, 0.5); home(0.55); k.play(V, 'fall'); yield 0.5; if (c.fatal) return; up(0.34); k.play(V, 'land', 0.2); yield 0.3;
  });

  // ================================================================ G: his Guard beats your Strike
  // One rope, two weights: he goes up and the bell comes down where he was. You strike bronze. Its note blows you back over the boards.
  add('G', 'bronze', 'r', '', function* (c) {
    var x = P.x, i; H.near(S, 1, X); k.play(P, 'tell_S', 0.16, 0, 3); k.play(V, 'tell_G', 0.16, 0, 2); yield 0.12; k.play(P, 'dash', 0.08); k.go(P, X - 34, 0.16, k.eIn); P.trail = 0.2;
    k.play(V, 'leap', 0.16); k.lift(V, -92, 0.2, k.eOut); V.airborne = false; k.go(V, X + 62, 0.2, k.eOut); o.rope.x = X + 60; o.over = 1; bell(0.36, 10, 0.2, 'in'); sfx('clank', 0.6, 0.9); sfx('string', 0.5, 0.6); yield 0.08; k.cut(P, 'strike', 0.13); yield 0.13;
    i = X - 14; H.land(c, S, -1); P.flip = false; k.play(P, 'lock'); B.toll(S, 1.3); sfx('clang', 0.6, 0.9); k.spark(i, -30, 24, PI, 2, 320, 23, 22); k.ring(i, -30, 60, 1, 0.3, 23, 4); bell(0.42, null, 0.08, 'out'); k.play(V, 'bl_curl', 0.9, 1, 2);
    for (i = 0; i < 6; i++) { P.x += i & 1 ? 2.4 : -2.4; k.spark(P.x + 20, -26, 2, -PI / 2, 3, 120, 23, 22); yield 0.025; }      // the sword will not stop ringing, and you hold it
    k.play(P, 'skid'); P.flip = false; P.skid = 0.5; P.trail = 0.3; k.go(P, x - 46, 0.42, k.eOut); sfx('gust', 1.2, 0.7); for (i = 0; i < 5; i++) { k.puff(P.x - 8, -80, i & 1); k.line(P.x + 30, -8 - i * 9, P.x + 6, -8 - i * 9, 1, 0.12, 23, 21); yield 0.05; }
    bell(0, 84, 0.5, 'io'); home(0.5); k.play(V, 'fall'); sfx('clank', 0.9, 0.5); yield 0.16; k.play(P, 'tumble', 0.3); crash(P, 0.3); yield 0.3; o.over = 0; sfx('bell_far', 1.1, 0.4); k.play(V, 'land', 0.2); if (c.fatal) return; up(0.3); yield 0.24;
  });

  // He shuts his two blades on yours like shears, takes you off the floor by your own sword, out to the right, through the bottom, and lets go. You hit the wall beside the stair.
  add('G', 'trapeze', 'r', 'h', function* (c) {
    var j, on = true, w = 86; H.near(S, 1.2, X + 8); k.play(P, 'dash', 0.1); P.trail = 0.2; k.go(P, V.x - 44, 0.2, k.eIn); k.play(V, 'guard', 0.18, 0, 1); yield 0.12; k.cut(P, 'strike', 0.12); k.cut(V, 'bl_shears', 0.12); yield 0.12;
    H.clang(S, P.x + 22, -28, 0.9); sfx('lock', 0.7, 0.9); H.jump(S, 1.6, (P.x + V.x) / 2); k.play(P, 'lock'); for (j = 0; j < 2; j++) { yield 0.07; k.go(P, P.x + (j ? 3 : -4), 0.06); k.spark(P.x + 22, -30, 4, -PI / 2, 2, 130, 23, 22); sfx('clash_s', 1.2 + j * 0.2, 0.5); }
    H.loose(S, 1); k.play(V, 'bl_carry'); k.play(P, 'dangle'); sfx('yank', 0.6, 0.8);
    S.fx.hook = function (dt) { run(dt); if (on) { P.x = V.x + 1; P.y = M.min(0, V.y + 34); P.airborne = false; } };
    pend(V, X + 62, 0.26, 40, 66, 40, k.eOut); V.trail = 0.3; sfx('whoosh_f', 0.6, 0.8); yield 0.3; stop(); P.trail = 0.4; pend(V, X - 42, 0.42, 66, 78, 36); sfx('whoosh_s', 0.55, 1); H.near(S, 1, X - 24); yield 0.19; k.kick(-6, 4); B.kick(S, 1.2); yield 0.2;      // through the bottom in a breath
    on = false; P.flip = true; k.play(V, 'launch', 0.4, 0, 3); k.play(P, 'flung'); k.go(P, w - 4, 0.12, k.eLin); k.lift(P, -70, 0.12, k.eLin); P.trail = 0.2; sfx('shove', 0.7, 0.8); yield 0.12;
    H.land(c, S, -1); P.flip = false; k.play(P, 'slamwall', 0.2, 0, 1); H.stone(S, w - 12, -84, 18, 1); H.stone(S, w - 14, -60, 14, 1); k.shake(7); sfx('door_burst', 1.1, 0.8); sfx('stone', 0.6, 0.9); k.hold(0.06); stop(); home(0.8); k.play(V, 'tumble', 0.8); yield 0.24;
    k.play(P, 'undone', 0.2, 1, 2); k.lift(P, 0, 0.24, k.eIn); k.go(P, w + 8, 0.24, k.eLin); P.land = ''; for (j = 0; j < 3; j++) { H.stone(S, w - 10, -40 - j * 18, 4, 1); yield 0.08; } crash(P, 0.9); k.play(P, 'slam', 0.36, 2, 4); yield 0.4; if (c.fatal) return; up(0.32); yield 0.3;
  });

  // ================================================================ F: his Feint beats your Guard
  // He shows you a cut up high; his low hand has laid your own rope round your foot. You hang head down as he does, face to face. He cuts you down.
  add('F', 'noose', 'r', '', function* (c) {
    var x = P.x, on = true, r = { x: x + 4, cut: 0 }, e; H.near(S, 1.2, X - 8); k.play(P, 'guard', 0.18, 0, 2); k.play(V, 'tell_F', 0.14, 0, 1); pend(V, x + 40, 0.26, 0, 0, -3); sfx('string', 0.8, 0.5); yield 0.18; k.cut(V, 'bl_foot', 0.08); yield 0.08;
    H.clang(S, x + 20, -38, 0.35); sfx('parry', 1.4, 0.6); o.yours.gone = 1; S.fx.back.push(cord(r.x, function () { return r.cut ? [r.x - 2 + M.sin(S.st.clock * 9) * 5, -96] : on ? foot() : [P.x, -4, 1]; }, function () { return on || r.cut ? 0 : 26; })); on = false; yield 0.1;
    k.play(V, 'leap', 0.14); pend(V, x + 46, 0.2, 0, 14, 0, k.eOut); bell(0.44, null, 0.42, 'out'); sfx('yank', 0.9, 1); P.hurt = 0.05; k.play(P, 'swept', 0.05); yield 0.05; on = true; k.play(P, 'bl_hung', 0.01, 1, 1); P.y = -2; k.lift(P, -22, 0.13, k.eOut); P.airborne = false; k.puff(x, 40, true); k.shake(2.4); yield 0.14;
    P.airborne = false; stop(); k.play(V, 'fall', 0.3); pend(V, x + 33, 0.18, 14, 4, 4, k.eIO); H.jump(S, 1.75, x + 17); k.pose(P, 'bl_hung', 2); sfx('hunt_breath', 0.8, 0.5); yield 0.36;      // so this is how he sees you
    H.loose(S, 1.1); k.cut(V, 'slash2', 0.07); pend(V, x + 38, 0.07, 4, 4, 4); yield 0.07; H.land(c, S, -1); sfx('cut_big', 1.3, 0.7); sfx('string', 1.6, 0.9); k.line(x + 34, -62, x - 34, -30, 4, 0.16, 23, 19); r.cut = 1; e = P.y; k.play(P, 'flung'); P.y = e - 10; P.flip = false; k.go(P, x - 34, 0.26, k.eLin); k.lift(P, 0, 0.26, k.eIn); P.airborne = true; P.land = ''; yield 0.1; home(0.6); free(0); k.play(V, 'bl_swing'); yield 0.17;
    crash(P, 0.6); k.play(P, 'slam', 0.34, 2, 4); k.go(P, x - 40, 0.2); yield 0.36; if (c.fatal) return; up(0.3); yield 0.24;
  });

  // He swings past you and touches nothing but the bell. You turn your Guard after him, and the bell comes back into your back.
  add('F', 'behind', 'r', 'h', function* (c) {
    var x = P.x, l = x - 30; H.near(S, 1, X); k.play(P, 'guard', 0.2, 0, 2); k.play(V, 'tell_F', 0.2, 0, 3); pend(V, V.x + 16, 0.2, 0, 16, 0, k.eOut); yield 0.2; stop(); k.play(V, 'leap', 0.3); pend(V, l, 0.44, 16, 34, 20); V.trail = 0.4; sfx('whoosh_s', 0.7, 0.9); S.st.top = 'p'; yield 0.16;
    B.toll(S, 0.6); bell(0.46, 78, 0.34, 'out'); k.spark(V.x, -84, 12, 0, 2, 220, 23, 22); P.hurt = 0.03; yield 0.1; P.flip = true; k.play(P, 'guard', 0.16, 0, 2); yield 0.16; V.flip = false; stop(); k.play(V, 'idle', 0); pend(V, l + 2, 0.3, null, 0, 0, k.eIO); H.near(S, 1, X - 26);
    k.play(P, 'guard', 0.3, 1, 2); k.go(P, x + 12, 0.34, k.eLin); sfx('step', 0.8, 0.7); o.over = 1; bell(0.48, 30, 0.22, 'io'); yield 0.16; k.play(V, 'bl_whet', 0.3, 0, 1); sfx('clang', 1.9, 0.35); yield 0.1;      // look here, he says
    bell(0.24, 16, 0.15, 'in'); sfx('gust', 0.6, 0.9); yield 0.14; bell(0.1, 22, 0.3, 'out'); H.land(c, S, -1); P.flip = false; B.toll(S, 1.3); sfx('slam', 0.7, 0.9); k.shake(7); k.spark(P.x + 6, -26, 20, PI, 1.6, 320, 23, 22); k.play(P, 'gutted', 0.1); k.go(P, P.x - 10, 0.06); k.play(V, 'leap', 0.12); k.lift(V, -78, 0.16, k.eOut); V.airborne = false; yield 0.05;
    k.play(P, 'flung'); P.trail = 0.3; k.hop(P, x - 44, 20, 0.34); P.land = ''; sfx('whoosh_f', 0.8, 0.6); yield 0.34; crash(P, 0.7); k.play(P, 'tumble', 0.36); k.go(P, x - 56, 0.3, k.eOut); P.skid = 0.3;      // under him, head over heels
    bell(0.1, 84, 0.5, 'io'); stop(); V.y = -78; V.flip = true; k.play(V, 'spin', 0.6); home(0.66); yield 0.3; o.over = 0; free(0.3); if (c.fatal) return; up(0.32); yield 0.34;
  });

  // ================================================================ THE SAME FROM BOTH. If one of you has the tie, the end of it is his
  // the one who loses it is hit; both come back to their places by a way of their own
  function* part(c, L) {
    H.near(S, 1, X + (L === V ? 20 : -14)); var a = L === P || !c.won, b = L === V || !c.won; if (c.won) H.land(c, S, L === P ? -1 : 1);
    if (a) { P.flip = false; k.play(P, c.won ? 'launch' : 'skid', c.won ? 0.3 : 0); if (c.won) { k.hop(P, S.mid - 74, 14, 0.3); P.land = ''; } else { P.y = 0; k.go(P, S.mid - 60, 0.34, k.eOut); P.skid = 0.3; } } else { k.play(P, 'land', 0.24); P.y = 0; P.airborne = false; k.go(P, S.mid - 48, 0.24, k.eOut); }
    stop(); if (b) { k.play(V, c.won ? 'launch' : 'tumble', 0.5); pend(V, B.home(S) + (c.won ? -8 : 8), 0.34, null, c.won ? 26 : 14, 0, k.eOut); } else { k.play(V, 'spin', 0.4); pend(V, B.home(S) + 6, 0.4, null, 0, 0, k.eOut); }
    yield 0.32; if (a && c.won) { crash(P, 0.4); k.play(P, 'tumble', 0.3); k.go(P, S.mid - 82, 0.24, k.eOut); } yield 0.1; stop(); home(0.4); if (b) k.play(V, 'bl_swing'); yield 0.24; if (a && c.won && !c.fatal) up(0.28); yield 0.2;
  }

  // Blades locked, both go round and round under his rope until it is wound up to the end, and it throws you apart.
  add('SS', 'whirl', 'x', '', function* (c, L) {
    var x = X - 16, q = { a: PI, r: 26, w: 0, on: true, n: 0 }, t; H.near(S, 1.15, X); k.play(P, 'tell_S', 0.14, 0, 3); k.play(V, 'tell_S', 0.16, 0, 3); pend(V, V.x + 10, 0.14, 0, 10, 0, k.eOut); bell(0.42, null, 0.4, 'out'); yield 0.14; stop(); k.cut(P, 'strike', 0.12); k.cut(V, 'strike', 0.12); P.trail = V.trail = 0.2; k.go(P, x - 25, 0.12, k.eIn); pend(V, x + 25, 0.12, 10, 6, 0, k.eIn); yield 0.12;
    H.clang(S, x, -28, 0.9); sfx('clash', 0.9, 1); k.play(P, 'lock'); k.play(V, 'clash', 0.2, 0, 2); yield 0.1; stop(); k.halt(P); sfx('string', 0.5, 0.8); o.rope.x = x;
    S.fx.hook = function (dt) {
      run(dt); if (!q.on) return; var a0 = q.a, s; q.w = M.min(21, q.w + dt * 30); q.a += q.w * dt; P.x = x + M.cos(q.a) * q.r; V.x = x - M.cos(q.a) * (q.r - 4); s = M.sin(q.a); S.st.top = s > 0 ? 'p' : 'r'; P.flip = P.x > x; V.flip = V.x > x; P.y = -M.min(14, q.w * 0.7) - s * 3; V.y = -6 - q.w * 0.6 + s * 2; P.airborne = V.airborne = false;
      if (M.floor(q.a / PI) !== M.floor(a0 / PI)) { q.n++; k.spark(x, P.y - 28, 7, -PI / 2, 5, 220, 23, 22); sfx(q.n & 1 ? 'clash_s' : 'whoosh_f', 0.8 + q.n * 0.09, 0.7); o.rope.hum = 1; k.shake(1 + q.n * 0.3); k.burst('ash', x, -2, 4, -PI / 2, 4, 1.2); }
    };
    t = 0; while ((q.n < 5 || M.cos(q.a) > -0.8) && t++ < 90) yield 0.016; q.on = false; P.x = x - q.r; V.x = x + q.r - 4; P.flip = false; V.flip = true; sfx('yank', 0.7, 1); k.play(P, 'lock'); k.play(V, 'lock'); k.hold(0.08); k.ring(x, P.y - 28, 40, 1, 0.2, 23, 3); yield 0.05;      // wound up: it stands still
    sfx('whoosh_s', 0.7, 0.9); H.clang(S, x, -40, 1); if (!c.won) c.fire(); free(0.2); yield* part(c, L);
  });

  // Nobody strikes, so the bell does. It comes down between you and leans on you, then on him, then on the one who gives way.
  add('GG', 'between', 'x', '', function* (c, L) {
    var a = X - 62, b = X + 58, s = L === P || !c.won ? 1 : -1, i; H.near(S, 1, X); k.play(P, 'guard', 0.2, 0, 2); k.play(V, 'guard', 0.2, 0, 2); k.go(P, a, 0.24, k.eOut); pend(V, b, 0.26, 0, 4, 0, k.eOut); o.rope.x = b - 2; bell(0.02, 16, 0.3, 'in'); sfx('clank', 0.55, 0.9); yield 0.3;
    B.toll(S, 0.7); k.shake(3); yield 0.05;
    for (i = 0; i < 3; i++) {                                         // it goes to and fro between two who only stand there
      bell(-s * 0.13 * (i === 1 ? -1 : 1), null, 0.2, 'in'); sfx('gust', 0.8 + i * 0.1, 0.5); yield 0.19; if (i === 2) break;
      if ((i === 1 ? -s : s) > 0) { k.play(P, 'deflect', 0.2, 0, 1); k.go(P, a - 7, 0.1); P.skid = 0.1; k.spark(a + 12, -26, 9, PI, 2, 200, 23, 22); } else { k.play(V, 'bl_shears', 0.2, 1, 2); stop(); pend(V, b + 9, 0.12, null, 8, 4, k.eOut); k.spark(b - 14, -30, 9, 0, 2, 200, 23, 22); }
      B.toll(S, 0.55 + i * 0.2); sfx('clang', 0.7 + i * 0.15, 0.6); k.shake(2); yield 0.07; k.go(P, a, 0.12); stop(); pend(V, b, 0.12, null, 4, 4, k.eIO);
    }
    if (!c.won) { c.fire(); B.toll(S, 1); bell(0, 84, 0.5); k.play(P, 'skid', 0.3); k.go(P, a - 14, 0.3); k.shake(3); yield 0.1; stop(); home(0.5); k.play(V, 'land', 0.3); yield 0.4; free(0.3); k.play(P, 'land', 0.2); yield 0.1; return; }
    B.toll(S, 1.2); bell(-s * 0.15, 20, 0.16, 'out'); k.spark(L === P ? a + 10 : b - 12, -28, 18, L === P ? PI : 0, 1.8, 300, 23, 22); H.land(c, S, L === P ? -1 : 1); k.shake(5);
    if (L === P) { P.flip = false; k.play(P, 'launch', 0.26); k.hop(P, a - 34, 12, 0.24); P.land = ''; k.play(V, 'land', 0.3); yield 0.26; crash(P, 0.5); k.play(P, 'tumble', 0.34); } else { k.play(V, 'launch', 0.4); stop(); pend(V, b - 16, 0.26, null, 34, 6, k.eOut); H.near(S, 1, X + 18); k.play(P, 'land', 0.3); yield 0.26; }
    bell(0, 84, 0.5); stop(); home(0.5); if (L === V) k.play(V, 'tumble', 0.5); yield 0.36; free(0.4); if (L === P && !c.fatal) up(0.28); yield 0.26;
  });

  // You take your rope, he has his. Both swing through the middle, past each other, and there was nobody where you cut; and once more, back.
  add('FF', 'cross', 'x', '', function* (c, L) {
    var a = S.mid - 44, b = B.home(S), i; H.near(S, 1, X); o.yours.x = X - 22; k.play(P, 'leap', 0.16); k.play(V, 'tell_F', 0.18, 0, 3); pend(V, b + 14, 0.2, 0, 14, 0, k.eOut); k.go(P, a - 12, 0.2, k.eOut); k.lift(P, -16, 0.2, k.eOut); P.airborne = false; sfx('string', 0.9, 0.6); yield 0.19; stop(); o.yours.on = 1;
    for (i = 0; i < 2; i++) {
      S.st.top = i ? 'r' : 'p'; P.trail = V.trail = 0.4; P.flip = !!i; V.flip = !i; k.play(P, i ? 'climb' : 'dangle'); k.play(V, 'feint', 0.4, 1, 5); pend(P, i ? a : b + 10, 0.44, i ? 50 : 16, i ? 6 : 50, 12); pend(V, i ? b + 8 : a - 6, 0.44, i ? 40 : 14, i ? 10 : 40, 4); sfx('whoosh_s', 0.8 + i * 0.2, 0.8); sfx('whoosh_f', 0.6 + i * 0.2, 0.7); yield 0.2;
      if (i) break; k.line(X - 30, -44, X + 30, -30, 2, 0.12, 23, 21); k.burst('ash', X, -34, 10, -PI / 2, 5, 1.4); sfx('swing', 1.4, 0.7); B.kick(S, 0.4); yield 0.25; stop(); P.flip = true; V.flip = false; bell(0.42, null, 0.42, 'io'); yield 0.12;      // each hangs where the other was, and looks round
    }
    k.cut(P, 'slash2', 0.03); k.cut(V, 'slash2', 0.03); yield 0.03; S.st.top = c.won === 'p' ? 'p' : 'r'; if (!c.won) { H.clang(S, X, -40, 1); c.fire(); yield 0.2; stop(); o.yours.on = 0; k.play(P, 'fall'); k.lift(P, 0, 0.12, k.eIn); P.land = 'land'; P.flip = false; V.flip = true; k.go(P, a, 0.2); home(0.4); k.play(V, 'spin', 0.4); yield 0.4; return; }
    P.flip = false; V.flip = true; sfx('cut_big', 1.1, 0.8); k.line(X - 36, -52, X + 36, -24, 4, 0.18, 23, 19); o.yours.on = 0; free(0.2); yield* part(c, L);
  });

  // ================================================================ HOW YOU LOSE (7 s)
  // You try to get up. He takes you by the ankle in one swing and hangs you in the bell, where the clapper was. Then he rings it, and with every stroke the shaft of light gets narrower, until it is gone.
  F.on('bell', { lost: function* (s) {
    lend(s); var st = S.st, x, u = { h: 0, on: false, lag: 0, v: 0, in: false }, i, q, each = st.each, front = st.front, rope;
    S.busy = true; S.pace = null; st.breathe(false); k.halt(P); k.halt(V); P.free = V.free = true; B.free(S); o.over = 0; if (o.rope.cut) B.hang(S, 0.2); st.top = 'r'; x = P.x = H.cl(P.x, 112, 170); P.px = x; P.flip = false; P.y = 0; P.airborne = false; o.yours.gone = 1;
    st.each = function (dt) {                                         // once you hang in it, you go where it goes, and a little late
      var i; run(dt); if (!u.in) return; u.v += ((-o.bell.a * 1.6 - u.lag) * 60 - u.v * 5) * dt; u.lag += u.v * dt; q = B.at(S, 0, -2); P.x = q[0] + u.lag * 16; P.y = q[1] + u.h; P.airborne = false; i = u.lag * (P.flip ? -1 : 1); if (P.clip === 'bl_hung') P.f0 = P.f1 = i < -0.14 ? 0 : i > 0.14 ? 2 : 1;
    };
    try {
      if (S.tolled) { q = S.tolled; S.tolled = null; k.play(V, 'idle'); yield 0.3; yield* B.knell(S, q.k, 'r', 3, function () { k.play(P, 'launch', 0.4); k.hop(P, 118, 18, 0.4); P.land = ''; }); k.play(P, 'tumble', 0.4); P.flip = false; yield 0.3; x = P.x; }      // his third toll: that is how it was lost
      H.near(S, 1.3, x + 26); k.play(P, 'rise', 1.1, 0, 1); k.play(V, 'idle'); pend(V, x + 78, 0.9, null, 0, 0, k.eIO); o.rope.x = B.home(S); sfx('hunt_breath', 0.6, 0.5); R.Engine.tween(o, 'dim', 0.12, 1); yield 0.95;
      stop(); k.play(V, 'tell_S', 0.24, 0, 2); pend(V, x + 98, 0.26, 0, 26, 0, k.eOut); sfx('string', 0.5, 0.6); H.near(S, 1.1, x + 24); yield 0.27; stop(); k.cut(V, 'bl_foot', 0.12); pend(V, x - 34, 0.42, 26, 60); V.trail = 0.3; sfx('whoosh_s', 0.6, 1); yield 0.17;
      // one frame at the bottom, and your foot is in his hand
      sfx('yank', 0.5, 1); k.sfx('hit', 0.7, 0.9, undefined, 'p'); P.white = 30; k.hold(0.08); k.shake(4); k.play(P, 'bl_hung', 0.01, 3, 3); P.flip = true; k.puff(x, 60, true); rope = cord(X, function () { return u.on ? foot() : null; }); st.front = function (g, ox, fy) { if (front) front(g, ox, fy); if (!u.in) rope(g, ox, fy); }; u.on = true; P.y = -4; k.lift(P, -52, 0.3, k.eOut); P.airborne = false; k.go(P, x - 16, 0.24, k.eOut); H.near(S, 1, X); B.kick(S, -0.3, true); yield 0.3;
      V.flip = false; k.play(P, 'bl_hung', 0.4, 0, 2); k.go(P, X, 0.7, k.eIO); stop(); k.play(V, 'idle'); pend(V, x - 30, 0.4, null, 40, 40, k.eIO); B.still(S, 0.6); for (i = 0; i < 2; i++) { k.lift(P, i ? -22 : -34, 0.34, k.eIO); P.airborne = false; yield 0.36; }
      // hauled up, hand over hand, into the dark of it
      P.flip = false; o.rope.x = X + 58; V.flip = true; k.play(V, 'spin', 0.5); stop(); pend(V, X + 58, 0.6, null, 30, 20); sfx('whoosh_f', 0.5, 0.5); for (i = 0; i < 3; i++) { sfx('clank', 0.6 + i * 0.08, 0.6); sfx('string', 0.5 + i * 0.1, 0.4); k.lift(P, -22 - (i + 1) * 5.4 - (o.high - 84) * (i + 1) / 3, 0.18, k.eOut); P.airborne = false; yield 0.24; }
      o.over = 1; q = B.at(S, 0, -2); u.h = P.y - q[1]; u.in = true; sfx('lock', 0.6, 0.9); yield 0.4;
      // three strokes. You are what rings it
      for (i = 0; i < 3; i++) {
        stop(); k.cut(V, i === 1 ? 'thrust' : 'slash2', 0.1); pend(V, X + 50 - i * 2, 0.1, null, 30, 30, k.eIn); yield 0.1; B.toll(S, 1.3); sfx('big_bell', 0.7 - i * 0.1, 0.9); o.bell.still = 0; o.bell.v = [-0.75, -0.8, -0.7][i]; P.hurt = 0.06; P.white = 20; k.shake(5 - i); k.hold(0.05); R.Engine.tween(o, 'dim', [0.42, 0.72, 1][i], 0.5, 'out'); pend(V, X + 56, 0.4, null, 24, 24, k.eOut); yield [0.62, 0.7, 0.5][i];
      }
      // no light but his mask. He comes down to see
      stop(); k.play(V, 'idle'); pend(V, X + 48, 1.1, null, 14, 14, k.eIO); H.near(S, 1.35, X + 18); sfx('hunt_silence', 1, 0.6); yield 1.2; sfx('bell_far', 0.6, 0.8); yield 0.5;
    } finally { stop(); st.each = each || null; st.front = front || null; }
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
