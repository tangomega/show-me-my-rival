// SHOW ME MY RIVAL 2.0 - the Hunt, stage 3, BARE HANDS, what came last:
//   H.stop     your white blow has STOPPED him (res.back > 0): what he had been winding up falls off him (H.lose), his step is broken off, and he is angrier for it. No pain
//   three more phrases for the ground, and a second way to sit in each hold
//   LOST       four ways to lose here; the one seen least comes next: the count (R.HuntShow.fall), the hook, the stool, the arm
(function (R) {
  'use strict';
  var G = R.Rig7, VP = G.POSE.rival, PP = G.POSE.player, H = R.HuntHands, M = R.HuntMoves, Q = R.Pal.R7, INK = Q.night[0], WHITE = Q.bone[5], RED = Q.cloth[4], U = R.HuntEnd7.pen, PI = Math.PI;
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function clip(name, dur, o, v, p) { o.quiet = true; if (o.fast === undefined) o.fast = 0.06; G.clip(name, dur, o); VP[name] = v || p; PP[name] = p || v; }

  // ================================================================ drawings
  // the second seats. choke: low over him, both hands on his neck. row: sat down behind him, both feet in his side, and pulling. heel: a foot on his neck, arms wide
  var six = [300, 300, 200, 200, 200, 200], a = { h: [-3, 8], n: [6, 13], b: 1.4, f: [5, 0], g: [-8, 0], a: [15, 6], e: 1, o: [14, 7.4], oe: 1, of: 1, r: -20 };
  clip('m_choke', six, { loop: true }, null, [a, mix(a, { n: [6.6, 12.2], r: -26 }), mix(a, { h: [-2, 10.6], n: [3, 17], a: [13, 10], o: [12, 11], r: 8 }), mix(a, { h: [-4, 9], n: [7, 14], r: -34 }), mix(a, { h: [-5, 10], n: [-3, 18.6], a: [9, 14], o: [6, 18], r: 14 }), mix(a, { h: [-5, 9], n: [-2, 18], a: [10, 13], o: [2, 21], r: 2 })]);
  a = { h: [-8, 4], n: [-13, 12], b: -1, f: [7, 8], g: [6, 4.6], k: [1, 1], a: [3, 17], o: [4, 18.4], of: 1, r: 14 };
  clip('m_row', six, { loop: true }, null, [a, mix(a, { n: [-14, 11], r: 22 }), mix(a, { h: [-5, 4.6], n: [-7, 13.6], r: -10 }), mix(a, { h: [-9, 3.6], n: [-16, 9.6], r: 30 }), mix(a, { h: [-4, 6], n: [-3, 15], f: [6, 5], g: [5, 2], r: -18 }), mix(a, { h: [-4, 6.4], n: [-4, 15.6], f: [7, 6], r: -6 })]);
  a = { h: [0, 11], n: [-1, 20.4], b: 0.4, f: [10, 1.6], g: [-5, 0], a: [9, 23], e: 1, o: [-11, 21], oe: 1, r: -14 };
  clip('m_heel', six, { loop: true }, null, [a, mix(a, { n: [-0.4, 20], a: [10, 21], r: -20 }), mix(a, { h: [-2, 11], n: [-6, 19.6], a: [5, 27], o: [-14, 15], r: 10 }), mix(a, { h: [1, 10], n: [4, 18], a: [13, 15], o: [-8, 26], r: -24 }), mix(a, { h: [-3, 10], n: [-9, 17.6], f: [8, 6], a: [1, 27], o: [-17, 13], r: 20 }), mix(a, { h: [-3, 10], n: [-6, 18.6], f: [9, 5], a: [4, 26], o: [-15, 18], r: 6 })]);
  // you by the hood: limp, and running where there is no ground. 0 1 limp, 2 3 4 5 run
  a = { h: [0, 11], n: [0.4, 20], b: 0.6, f: [1.4, 0], g: [-1.4, 0.6], a: [4.6, 8.6], o: [-4, 8.6], fg: 1, r: -26 };
  clip('m_hang', [500, 500, 90, 90, 90, 90], { loop: true, fast: 0.03 }, null, [a, mix(a, { f: [2.4, 0.4], g: [-0.4, 0], n: [0, 20], r: -30 }), mix(a, { f: [9, 5], g: [-8, 4], a: [9, 25], e: 1, o: [-9, 20], oe: 1, r: 8 }), mix(a, { f: [2, 1], g: [4, 6], a: [6, 30], e: 1, o: [-10, 26], oe: 1, r: 14 }), mix(a, { f: [-8, 5], g: [9, 4], a: [-8, 26], o: [10, 22], oe: 1, r: -8 }), mix(a, { f: [4, 6], g: [1, 1], a: [-6, 29], o: [9, 27], r: 4 })]);
  // you, folded like a shirt; 1: one hand comes out of it; 2: and lies flat
  a = { h: [-9, 7], n: [6, 6.4], b: 3, f: [3, 0], g: [-1, 0], k: [1, 1], a: [1, 1], o: [-3, 1], fg: 1, r: -40 };
  clip('m_lump', [500, 500, 500], { loop: true, fast: 0.04 }, null, [a, mix(a, { o: [16, 4], of: 1, r: -20 }), mix(a, { o: [18, 0.4], of: 1, r: -34 })]);
  // he, sitting: chin in his hand. 1 breathes, 2 the foot up, 3 he looks at us, 4 pressed down
  a = { h: [-2, 10.4], n: [2, 20.6], b: 0.8, f: [12, 0], g: [7, 0], k: [1, 1], a: [8, 21], e: -1, o: [7, 11], fg: 1, r: -8 };
  clip('m_sit', [700, 700, 160, 900, 200], { loop: true, fast: 0.08 }, [a, mix(a, { n: [2, 21.2], a: [8, 21.6] }), mix(a, { f: [15, 6] }), mix(a, { r: 24, t: -27 }), mix(a, { h: [-2, 7.6], n: [4, 16], a: [12, 9], o: [10, 9], r: -20 })], null);
  // he, one arm straight up with somebody on it: 0 at him, 1 his head to one side, 2 at us, 3 the hand opens
  a = { h: [0, 16], n: [-1, 27.6], b: 0.8, f: [8, 0], g: [-7, 0], a: [-6, 13], o: [15, 38], of: 1, r: 22 };
  clip('m_up', [900, 900, 900, 300], { loop: true, fast: 0.06 }, [a, mix(a, { r: 48, q: [1, 0] }), mix(a, { r: 6, t: -27 }), mix(a, { o: [18, 34], r: 10 })], null);

  // ================================================================ what he loses: one mark (red, or white where the sky is red) for every step he had wound up. They stand round his fist, break and fall
  // H.lose(S, n, x, y, d): used by the sword stages too (hunt_sword3.js), which draw it through their own marks
  H.marks = function (g, X, Y, n, x, y, d, t) {
    var i, a0, a, px, py, l, c, s, lie, q, step = M.opts.karma.step, col = step === 2 || step === 3 ? WHITE : RED; for (i = 0; i < n + 1; i++) {
      a0 = -PI / 2 + (i - n / 2) * 0.62; l = 7; px = x + Math.cos(a0) * 13; py = y + Math.sin(a0) * 13; a = a0; lie = false;
      if (t > 0.09) { q = t - 0.09; px += (d * (40 + i * 23) + Math.cos(a0) * 60) * Math.min(q, 0.5); py += (-70 - (i * 37 % 50)) * q + 420 * q * q; a += q * (12 + i * 4) * (i & 1 ? 1 : -1); if (py > -1) { py = -1; lie = true; } }
      c = Math.cos(a) * l; s = lie ? 0 : Math.sin(a) * l; if (lie) c = l; if (t > 0.8 && Math.floor(t * 24) & 1) continue; U.bar(g, INK, X(px - c), Y(py - s), X(px + c), Y(py + s), 6); U.bar(g, col, X(px - c * 0.85), Y(py - s * 0.85), X(px + c * 0.85), Y(py + s * 0.85), 3);
    }
  };
  H.lose = function (S, n, x, y, d) { var st = S.st, at = st.clock; H.front = st.front = function (g, ox, fy) { var t = st.clock - at; if (t < 0 || t > 1.05) return; H.marks(g, function (v) { return v - ox; }, function (v) { return fy + v; }, n, x, y, d, t); }; S.kit.sfx('guard_break', 1.3, 0.8); };

  // d: the way from you to him. He is caught in the middle of his next blow
  function* caught(T, S, d, k, P, V, clip, f) { k.halt(V); V.y = 0; V.airborne = false; V.flip = d > 0; k.pose(V, clip, f); T.cam(1.5, V.x - d * 12); k.halt(P); if (P.y < 0) { k.lift(P, 0, 0.1, k.eIn); } yield 0.02; k.hold(0.1); k.shake(3); }
  function angry(k, V, v) { k.sfx('hunt_breath', 0.6, 1, { left: 0.2 }); k.sfx('stone', 0.6, v || 0.8); }
  H.stop = [
    { id: 'armdown', fn: function* (T, S, d, k, P, V) {                          // the fist that was over you goes into the ground instead. He looks at it. It had been a good one
      yield* caught(T, S, d, k, P, V, 'axe', 1); yield 0.08; k.go(V, V.x + d * 12, 0.12, k.eOut); k.play(V, 'axe', 0.12, 2, 3); yield 0.1; T.floor(V.x - d * 26, 0.7); T.back(P, d, 26, 0.24); yield 0.3;
      k.play(V, 'crouchland', 0.14, 4, 4); T.cam(2, V.x - d * 10); yield 0.24; k.play(V, 'squeeze', 0.12, 0, 1); yield 0.12; k.play(V, 'squeeze', 0.1, 2, 3); k.sfx('land', 0.5, 1); k.hold(0.05); k.ring(V.x - d * 16, -40, 20, 1, 0.16, 19, 3); angry(k, V); k.shake(4); yield 0.24; k.play(V, 'stalk'); k.go(V, V.x - d * 22, 0.3, k.eLin); T.step(V, 4); T.cam(1.5, V.x - d * 26); yield 0.3;
    } },
    { id: 'stepback', fn: function* (T, S, d, k, P, V) {                         // a foot in the air, and it has to go back to where it came from. He stamps it into the ground, twice
      yield* caught(T, S, d, k, P, V, 'bigboot', 0); yield 0.07; k.play(V, 'stagger', 0.2, 0, 2); k.go(V, V.x + d * 30, 0.26, k.eOut); V.skid = 0.26; k.puff(V.x, d * 70, true); k.sfx('stone', 0.9, 1); T.back(P, d, 18, 0.2); yield 0.28;
      for (var i = 0; i < 2; i++) { k.play(V, 'knee', 0.12, 0, 1); yield 0.13; k.play(V, 'land', 0.12, 0, 1); T.floor(V.x - d * 8, 0.6 + i * 0.4); T.cam(1.5 + i * 0.5, V.x - d * 12); if (i) angry(k, V); yield 0.13; } k.play(V, 'sprint'); k.go(V, V.x - d * 34, 0.2, k.eIn); k.sfx('dash', 0.6, 1); yield 0.2; k.play(V, 'skid', 0.14); V.flip = d > 0; T.step(V, 4); T.back(P, d, 24, 0.2); T.cam(1.5, V.x - d * 20); yield 0.18;
    } },
    { id: 'turned', fn: function* (T, S, d, k, P, V) {                           // it turns him round, and his own arm takes him along. You see his back. Then, over his shoulder, not his back
      var i; yield* caught(T, S, d, k, P, V, 'lariat', 0); yield 0.07; k.sfx('whoosh_s', 0.6, 1); T.back(P, d, 14, 0.2); for (i = 0; i < 6; i++) { k.pose(V, 'whirl', i); V.flip = d > 0; k.go(V, V.x + d * 4, 0.05); yield 0.045; } k.play(V, 'turnaway', 0.1, 3, 4); V.flip = d < 0; T.step(V, 3); k.sfx('hunt_silence', 1, 1); T.cam(2, V.x - d * 8); yield 0.36;
      k.play(V, 'm_neck'); k.sfx('stone', 0.8, 1); V.flip = d > 0; yield 0.2; angry(k, V, 1); k.play(V, 'm_ram', 0.1, 0, 0); T.cam(1.5, V.x - d * 26); k.go(V, V.x - d * 26, 0.24, k.eIn); yield 0.2; k.play(V, 'stand', 0.1); T.step(V, 4); T.back(P, d, 20, 0.2); yield 0.16;
    } },
    { id: 'kneefist', fn: function* (T, S, d, k, P, V) {                         // on one knee, and nothing to hit but the ground
      var i; yield* caught(T, S, d, k, P, V, 'uppercut', 1); yield 0.06; k.play(V, 'crouchland', 0.14, 0, 2); k.go(V, V.x + d * 14, 0.14, k.eOut); T.step(V, 4); T.back(P, d, 22, 0.24); yield 0.24; T.cam(2, V.x - d * 6);
      for (i = 0; i < 3; i++) { k.play(V, i & 1 ? 'crouchland' : 'm_crawl', 0.05, i & 1 ? 1 : 1, i & 1 ? 1 : 1); yield 0.07; k.play(V, 'crouchland', 0.05, 2, 2); T.floor(V.x - d * 16, 0.4 + i * 0.35); k.shake(2 + i * 2); yield 0.08 - i * 0.015; } angry(k, V, 1); T.cam(1.5, V.x - d * 24); k.play(V, 'rise', 0.24, 1, 3); k.go(V, V.x - d * 20, 0.26, k.eIO); yield 0.26; k.play(V, 'stand', 0.1); T.step(V, 3); yield 0.1;
    } },
    { id: 'roar', fn: function* (T, S, d, k, P, V) {                             // his head flies back and stays there. It comes forward again very slowly, and it is open
      var i; yield* caught(T, S, d, k, P, V, 'tell_S', 2); yield 0.06; k.play(V, 'bentback', 0.1, 0, 1); k.go(V, V.x + d * 16, 0.16, k.eOut); T.step(V, 3); T.back(P, d, 10, 0.16); yield 0.18; k.sfx('hunt_silence', 1, 1); T.cam(2, V.x - d * 6); yield 0.24; k.play(V, 'm_ram', 0.12, 0, 0); yield 0.12;
      k.play(V, 'm_laugh'); k.sfx('hunt_breath', 0.45, 1, { near: 3 }); k.sfx('door_burst', 0.5, 0.6); T.cam(1.5, V.x - d * 30, 12); T.back(P, d, 42, 0.44); for (i = 0; i < 6; i++) { k.shake(4); k.ring(V.x - d * 6, -42, 20 + i * 14, 1, 0.16, i & 1 ? 19 : 23, 3); k.line(V.x - d * 20, -46 + i * 7, V.x - d * (70 + i * 8), -50 + i * 9, 2, 0.1, 23); yield 0.07; } k.play(V, 'stand', 0.05); k.go(V, V.x - d * 16, 0.2, k.eIO); yield 0.2;
    } }
  ];

  // ================================================================ three more on the ground (gadd, hunt_hands.js: yours end with you at his left and him on his back)
  H.gadd('S', 'legdrop', 'p', function* (c, S, T, k, P, V) {                     // off him, a run, and all of you, sitting, across his throat. He was just coming up
    k.play(P, 'flip', 0.24, 1, 5); k.hop(P, V.x - 66, 18, 0.24); T.cam(1.25, V.x - 24); k.sfx('whoosh_f', 1.2, 0.7); yield 0.25; P.flip = false; k.play(V, 'm_astrideV', 0.4, 4, 5); k.play(P, 'sprint'); P.trail = 0.5; k.go(P, V.x - 34, 0.16, k.eIn); k.sfx('dash', 1.2, 1); yield 0.16; k.play(P, 'leap', 0.08); k.sfx('leap'); k.hop(P, V.x + 6, 58, 0.42); yield 0.16; k.play(P, 'm_drop', 0.1, 0, 0); yield 0.12; k.play(V, 'getup7', 0.14, 0, 1); T.cam(1.5, V.x, 12); yield 0.13; k.play(P, 'm_drop', 0.3, 1, 1); T.still(P); P.y = -3; k.play(V, 'slam', 0.1, 1, 1); yield* T.land(c, 1, 10); T.floor(V.x + 6, 1.2);
    P.y = 0; k.play(V, 'slam', 0.4, 2, 4); k.hop(V, V.x + 6, 8, 0.2); yield 0.22; V.y = 0; k.play(P, 'crouchland', 0.2, 2, 3); k.go(P, V.x - 18, 0.16, k.eOut); yield 0.18;
  });
  clip('m_drop', [120, 400], { fast: 0.03 }, null, [{ h: [-2, 10], n: [-7, 17.6], b: 1, f: [14, 13], g: [13, 11], a: [-14, 21], o: [6, 27], oe: 1, fg: 1, r: 16 }, { h: [-3, 4], n: [-8, 12], b: 0.6, f: [15, 5], g: [14, 3.4], a: [-15, 4], o: [-1, 20], fg: 1, r: 8 }]);
  H.gadd('G', 'plough', 'p', function* (c, S, T, k, P, V) {                      // he kicks. You have the foot, and run, and his face is behind you on the ground all the way
    var x, i, x0 = V.x; k.play(P, 'crouchland', 0.14, 2, 4); k.go(P, V.x - 22, 0.1); yield 0.09; k.play(V, 'w2_kick', 0.14, 0, 1); k.sfx('whoosh_s', 0.7, 0.9); yield 0.12; k.play(P, 'catch', 0.12, 1, 2); k.hold(0.08); k.sfx('clash_g', 0.8, 1); k.ring(V.x - 12, -20, 22, 1, 0.18, 23, 3); T.cam(1.5, V.x - 10); yield 0.12;
    V.flip = false; k.hop(V, V.x, 10, 0.14); k.play(V, 'm_standV', 0.1, 3, 3); k.play(P, 'hurl', 0.14, 0, 1); yield 0.14; T.floor(V.x + 10, 0.4); P.flip = true; k.play(P, 'sprint'); P.trail = 0.3; x = P.x; T.cam(1.25, V.x - 40, 6); T.hook = function () { V.x = V.px = P.x + 30; }; k.go(P, P.x - 92, 0.56, k.eIn); k.sfx('dash', 0.8, 1);
    for (i = 0; i < 8; i++) { k.pose(V, 'm_standV', i & 1 ? 3 : 1); k.puff(V.x + 14, 50 + i * 6, true); k.spark(V.x + 16, -2, 5, -0.5, 1.1, 170, 23, 19); if (i & 1) k.scar(V.x + 8, 24, 1); k.shake(1.5 + i * 0.3); k.sfx('stone', 1.3 - i * 0.07, 0.6); yield 0.07; }
    T.hook = null; T.still(P); x = P.x; P.flip = false; k.play(P, 'heave', 0.2, 0, 1); k.sfx('whoosh_s', 0.5, 1); V.trail = 0.4; k.play(V, 'launch', 0.3, 1, 3); T.top(V); yield* T.over(0.3, function (u) { var b = PI * u; V.x = V.px = x + 30 - 60 * (1 - Math.cos(b)) / 2 * 0; V.y = -62 * Math.sin(b); V.turn = -PI * u; });      // up by it, over, and down on the hilts
    V.turn = 0; V.y = 0; V.flip = true; k.play(V, 'slam', 0.1, 1, 1); yield* T.land(c, 1, 8); T.floor(V.x + 4, 1.3); k.play(V, 'slam', 0.4, 2, 4); k.play(P, 'crouchland', 0.2, 2, 3); P.x = P.px = V.x - 22; T.cam(1.5, V.x); yield 0.28;
  });
  H.gadd('G', 'carry', 'r', function* (c, S, T, k, P, V) {                       // you have him round the neck, and he stands up all the same. You are something he wears. He looks for a place, and falls on you
    var x, i; P.x = V.x - 4; k.play(P, 'w2_hold', 0.2, 0, 1); k.sfx('clash_g', 0.8, 0.8); T.cam(1.5, V.x); yield 0.14; k.play(V, 'crouchland', 0.1, 2, 3); V.flip = true; T.top(P); k.sfx('stone', 0.7, 0.8); T.hook = function () { P.x = P.px = V.x - 13; P.flip = false; }; k.lift(P, -10, 0.1); yield 0.14; k.play(V, 'rise', 0.26, 1, 3); k.lift(P, -26, 0.26, k.eIO); k.play(P, 'm_hang', 0.4, 2, 3); yield 0.27;
    k.play(V, 'stalk'); for (i = 0; i < 2; i++) { k.go(V, V.x - 12, 0.2, k.eIO); k.play(P, 'm_hang', 0.18, 2 + i * 2, 3 + i * 2); yield 0.2; T.step(V, 4); k.shake(3); } k.play(V, 'm_neck'); k.sfx('hunt_silence', 1, 1); T.cam(2, V.x - 6); yield 0.28; T.hook = null; x = V.x; k.play(V, 'star', 0.1); k.play(V, 'stand'); k.sfx('whoosh_s', 0.5, 1); T.cam(1.25, x - 16, 12);
    yield* T.over(0.24, function (u) { u = u * u; var b = PI / 2 * u; V.turn = -b; V.x = V.px = x - 24 * Math.sin(b); V.y = 24 - 24 * Math.cos(b) - 11 * Math.sin(b); P.turn = -b; P.x = P.px = x - 13 - 20 * u; P.y = -26 + 26 * u * u; });
    P.turn = 0; P.y = 0; T.hurt(c, 'slam', 0, 0, -1); k.play(P, 'slam', 0.4, 1, 4); P.flip = false; T.floor(P.x, 1.5); k.hold(0.08); yield 0.14; V.turn = 0; V.y = 0; k.play(V, 'crouchland', 0.24, 2, 3); k.go(V, x + 6, 0.24, k.eOut); T.step(V, 3); yield 0.24; k.play(V, 'rise', 0.16, 2, 3); yield 0.1; S.up = true;
  });

  // ================================================================ LOST. He is done with you. Each of them is one idea, and then nothing moves any more
  // you on a hook: the hood is at hx, hy and stays there, the rest of you swings
  function hang(P, hx, hy, th) { P.turn = th; P.x = P.px = hx - Math.sin(th) * 24; P.y = hy + Math.cos(th) * 24 + 15; }
  function* fetch(T, S, k, P, V) {                                               // to where you lie; and down for you. Returns the side
    var d = P.x >= V.x ? 1 : -1, w = Math.abs(P.x - V.x) - 26; T.top(V); k.halt(P); k.halt(V); P.y = V.y = 0; V.flip = d < 0; T.cam(1, (P.x + V.x) / 2, 9); k.sfx('hunt_silence', 1, 1); yield 0.14;
    if (w > 6 || w < -6) { k.play(V, 'stalk'); k.go(V, P.x - d * 26, Math.min(0.7, Math.abs(w) / 50), k.eLin); w = Math.min(0.7, Math.abs(w) / 50); yield w / 2; T.step(V, 3); T.cam(1.5, P.x - d * 10, 5); yield w / 2; T.step(V, 3); }
    k.play(V, 'm_barV', 0.16, 4, 4); T.cam(2, V.x + d * 14, 5); yield 0.2; k.sfx('clash_g', 0.8, 0.9); k.hold(0.05); P.flip = d > 0; return d;
  }
  var LOST = {
    // One hand holds you by the hood. He stamps: a sword stands up out of the ground. He hangs you on it, as one does with a coat, and goes
    hook: function* (S, T, k, P, V) {
      var st = S.st, d = yield* fetch(T, S, k, P, V), hx = V.x + d * 24, hy = -30, th = 0, w = 0, sx = V.x + d * 52, up = -1, on = 'hand', t = 0, i, lean = 0;
      H.behind = st.behind = function (g, ox, fy) { if (up < 0) return; var y0 = fy + 4, y1 = lerp(y0 + 8, y0 - 76, up), x = sx - ox, a = lean, X = function (q, h) { return x + q * Math.cos(a) + h * Math.sin(a); }, Y = function (q, h) { return y0 + q * Math.sin(a) - h * Math.cos(a); }, h1 = y0 - y1, j; if (h1 < 2) return;
        for (j = 0; j < 2; j++) { U.bar(g, j ? INK : WHITE, X(0, 0), Y(0, 0), X(0, h1), Y(0, h1), j ? 5 : 8); if (h1 > 30) { U.bar(g, j ? INK : WHITE, X(-9, h1 - 15), Y(-9, h1 - 15), X(9, h1 - 15), Y(9, h1 - 15), j ? 4 : 7); } } U.bar(g, WHITE, X(0, 2), Y(0, 2), X(0, h1 - 19), Y(0, h1 - 19), 1.4); };
      T.hook = function (dt) { t += dt; w += (-th * 60 - w * 1.7) * dt; th += w * dt; if (on === 'sword') { hx = sx - d * 1 + Math.sin(lean) * 58; hy = -57 * Math.cos(lean); } hang(P, hx, hy, th); };
      k.play(P, 'm_hang', 0.4, 0, 1); k.play(V, 'm_up', 0.2, 0, 0); yield* T.over(0.3, function (u) { u = k.eIO(u); hy = lerp(-26, -56, u); hx = V.x + d * lerp(22, 24, u); }); w = 3 * d; k.sfx('hunt_breath', 0.8, 0.8, { near: 2 }); yield 0.24; k.play(P, 'm_hang', 0.2, 2, 5); for (i = 0; i < 4; i++) { k.play(P, 'm_hang', 0.16, 2 + (i & 1) * 2, 3 + (i & 1) * 2); w += (i & 1 ? -1 : 1) * 2.4; k.sfx('whoosh_f', 1.5, 0.4); yield 0.15; }
      k.play(V, 'm_up', 0.2, 1, 1); yield 0.3; T.cam(1.5, V.x + d * 24, 7); k.play(V, 'claim', 0.2, 0, 1); k.pose(V, 'm_up', 0); V.y = -4; yield 0.09; V.y = 0; T.floor(V.x, 0.8); k.sfx('draw', 0.7, 1); yield* T.over(0.13, function (u) { up = u; }); up = 1; k.puff(sx, -60, true); k.puff(sx, 60, true); k.shake(4); k.sfx('clang', 0.6, 1); w += 2 * d; yield 0.34;
      k.play(P, 'm_hang', 0.5, 0, 1); T.top(P); k.go(V, V.x + d * 10, 0.3, k.eIO); on = 'way'; i = hx; yield* T.over(0.34, function (u) { u = k.eIO(u); hx = lerp(i, sx - d, u); hy = -56 - 12 * Math.sin(u * PI) - u; }); on = 'sword'; k.sfx('clang', 1.1, 0.7); k.play(V, 'pushaside', 0.14, 0, 1); w = 7 * d; yield 0.16; k.play(V, 'stand', 0.2);
      for (i = 0; i < 6; i++) { k.play(P, 'm_hang', 0.12, 2 + (i & 1) * 2, 3 + (i & 1) * 2); k.sfx('whoosh_f', 1.6, 0.35); lean = (i & 1 ? 0.03 : -0.02); yield 0.11; } k.play(P, 'm_hang', 0.5, 0, 1);      // you run. It does not take you anywhere
      k.play(V, 'straight', 0.14, 0, 1); yield 0.14; w = -8 * d; k.sfx('tick', 0.7, 0.8); k.play(V, 'claim', 0.2); yield 0.36; V.flip = d > 0; k.play(V, 'walk'); k.go(V, V.x - d * 150, 3, k.eLin); T.cam(1, sx - d * 34, 3); for (i = 0; i < 5; i++) { yield 0.35; T.step(V, 2); k.sfx('stone', 1.6, 0.25); if (i === 2) { w += 1.6 * d; } } lean = 0.05 * d; k.sfx('stone', 1.2, 0.6); yield 0.5;
    },
    // He puts you on your feet, presses, and presses, and presses, until you have the height of a chair. And then he waits for the next one
    stool: function* (S, T, k, P, V) {
      var d = yield* fetch(T, S, k, P, V), i, x, s = [0.74, 0.52, 0.34]; k.play(P, 'm_hang', 0.3, 0, 1); T.top(V); k.play(V, 'heave', 0.2, 3, 3); x = V.x + d * 22; yield* T.over(0.24, function (u) { P.x = P.px = lerp(P.x, x, u); P.y = -10 * Math.sin(u * PI); }); P.y = 0; k.play(P, 'sway', 0.2, 1, 2); k.play(V, 'press', 0.16, 0, 1); T.step(P, 2); yield 0.34;
      for (i = 0; i < 3; i++) { k.play(V, 'axe', 0.12, 0, 0); k.lift(V, -6 - i * 3, 0.1); yield 0.16 - i * 0.02; k.lift(V, 0, 0.05, k.eIn); k.play(V, i === 2 ? 'axe' : 'squeeze', 0.07, i === 2 ? 2 : 1, i === 2 ? 2 : 3); yield 0.05; P.wide = s[i]; P.y = 15 * (1 - s[i]); k.play(P, 'gutted', 0.2, 1, 1); T.floor(P.x, 0.5 + i * 0.3); k.hold(0.07); k.sfx('stone', 0.9 - i * 0.2, 1); k.sfx('hit', 0.7 - i * 0.1, 0.8, undefined, 'p'); k.shake(3 + i * 2); yield 0.14; }
      P.wide = 0; P.y = 0; P.rim = true; k.play(P, 'm_lump', 0.3, 0, 0); yield 0.2; k.play(V, 'stand', 0.2); T.cam(1.5, x, 6); yield 0.36; V.flip = d > 0; k.play(V, 'turnaway', 0.1, 0, 1); V.flip = true; P.flip = true; k.go(V, x + 7, 0.2, k.eIO); yield 0.2; T.top(P); V.y = -7; k.play(V, 'm_sit', 0.1, 4, 4); T.floor(x, 0.9); k.sfx('stone', 0.5, 1); k.hold(0.06); yield 0.3; T.cam(2, x - 6, 4); k.play(V, 'm_sit', 1.4, 0, 1); k.sfx('hunt_breath', 0.6, 1, { near: 2 }); yield 0.5;
      for (i = 0; i < 3; i++) { k.pose(V, 'm_sit', 2); yield 0.12; k.pose(V, 'm_sit', 0); k.sfx('hunt_step', 1.5, 0.5); k.shake(0.8); yield 0.2; if (i === 1) { k.play(P, 'm_lump', 0.16, 1, 2); k.sfx('step', 1.6, 0.6); } } yield 0.16;      // a hand comes out from under him
      k.pose(V, 'm_sit', 2); yield 0.24; k.pose(V, 'm_sit', 0); k.sfx('stone', 1.4, 1); k.sfx('land', 1.2, 0.8); k.shake(3); P.hurt = 0.1; P.white = 40; k.spark(x - 20, -2, 6, -PI / 2, 2, 120, 23, 19); yield 0.34; k.play(P, 'm_lump', 0.2, 0, 0); yield 0.2; k.play(V, 'm_sit', 0.3, 3, 3); k.sfx('hunt_silence', 1, 1); yield 0.7;
    },
    // By the throat, one hand, as high as the arm goes. He has time. Your feet have less and less
    arm: function* (S, T, k, P, V) {
      var d = yield* fetch(T, S, k, P, V), hx, hy = -26, th = 0, w = 0, i, n = [0.07, 0.07, 0.08, 0.08, 0.1, 0.12, 0.15, 0.19, 0.25, 0.34], on = true; hx = V.x + d * 22; T.top(P); T.hook = function (dt) { if (!on) return; w += (-th * 70 - w * 2.4) * dt; th += w * dt; hang(P, hx, hy, th); };
      k.play(V, 'm_up', 0.14, 0, 0); k.play(P, 'm_hang', 0.1, 2, 3); k.sfx('whoosh_s', 0.6, 0.8); yield* T.over(0.22, function (u) { hy = lerp(-26, -62, k.eOut(u)); hx = V.x + d * lerp(22, 25, u); }); w = 6 * d; k.shake(3); T.cam(1.5, V.x + d * 12, 6); yield 0.12;
      for (i = 0; i < n.length; i++) { k.play(P, 'm_hang', n[i], 2 + (i & 1) * 2, 3 + (i & 1) * 2); w += (i & 1 ? -1 : 1) * (4 - i * 0.3); k.sfx('whoosh_f', 1.7 - i * 0.09, 0.5 - i * 0.03); if (i < 5) { k.sfx('hit', 1.6, 0.3, undefined, 'r'); k.shake(0.8); } if (i === 4) { k.play(V, 'm_up', 0.3, 1, 1); T.cam(2, V.x + d * 14, 3); } if (i > 4) k.sfx('hunt_heart', 1, 0.8); yield n[i] + (i > 6 ? 0.08 : 0); }
      k.play(P, 'm_hang', 0.5, 0, 1); k.sfx('hunt_silence', 1, 1); yield 0.55; k.play(P, 'm_hang', 0.08, 2, 2); w += 3; k.sfx('whoosh_f', 1.2, 0.6); yield 0.14; k.play(P, 'm_hang', 0.6, 0, 1); yield 0.5; k.play(V, 'm_up', 0.2, 2, 2); yield 0.6;      // once more. No
      i = hx; k.play(V, 'm_up', 0.2, 0, 0); yield* T.over(0.4, function (u) { hx = i + Math.sin(u * PI * 6) * 6; }); k.sfx('clank', 0.6, 0.6); yield 0.24;                                         // he shakes it. Nothing falls out
      on = false; P.turn = 0; k.play(V, 'm_up', 0.1, 3, 3); k.play(P, 'undone', 0.2, 1, 2); T.cam(1.5, V.x + d * 10, 8); k.lift(P, 0, 0.2, k.eIn); yield 0.2; P.y = 0; k.play(P, 'slam', 0.3, 1, 4); T.floor(P.x, 0.7); yield 0.3; k.play(V, 'stand', 0.24); yield 0.36; V.flip = d > 0; k.play(V, 'stalk'); k.go(V, V.x - d * 60, 1.4, k.eLin); T.cam(1, P.x - d * 24, 3); yield 0.5; T.step(V, 2); yield 0.5;
    }
  };
  H.LOST = LOST;
  var lost0 = M.lost, KEYS = ['h:pin', 'h:hook', 'h:stool', 'h:arm'];
  var inner = false;
  function own(f) { return function* (S, sc, b) {
    var q, g, r, t = R.Engine.time; if (inner || !sc.def || sc.def.id !== 'hands') { yield* f(S, sc, b); return; } inner = true;
    try {
      q = H.wantLost ? 'h:' + H.wantLost : R.HuntGame.film(KEYS); if (q === 'h:pin') { yield* f(S, sc, b); return; }
      g = H.scene(S, function* (T) { S.held = S.lay = false; S.over = 'r'; yield* LOST[q.slice(2)](S, T, T.k, S.P, S.V); }); sc.taps = 0;
      try { while (!(r = g.next()).done) { yield r.value; if (R.Engine.time - t > 0.8 && sc.tapped()) break; } } finally { g.return(); }      // a tap ends it
    } finally { inner = false; S.st.behind = null; }
  }; }
  // hunt_turn2.js has its own way to lose, and may be read before or after this file: both are kept
  var cur = own(lost0); Object.defineProperty(M, 'lost', { configurable: true, enumerable: true, get: function () { return cur; }, set: function (f) { cur = own(f); } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
