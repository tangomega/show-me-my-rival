// SHOW ME MY RIVAL 2.0 - the Hunt, stage 3, BARE HANDS: the drawings this stage has for itself. Three ways to hold him down (see SET.ground in hunt_hands.js), his heads that frighten, the blows of the ties.
// Poses as in poses7.js: x forward, y up. Clips of six are holds: two drawings held fast, two while he bucks, two when he is nearly out. y + t near -27: the mask looks at us.
(function (R) {
  'use strict';
  var G = R.Rig7, V = G.POSE.rival, P = G.POSE.player;
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function clip(name, dur, o, v, p) { o.quiet = true; if (o.fast === undefined) o.fast = 0.06; G.clip(name, dur, o); if (v) V[name] = v; if (p) P[name] = p; if (!v) V[name] = p; if (!p) P[name] = v; }

  // ---- S: he lies on his own hilts, they do not let him down flat; you sit on his belly with one fist up. Flips opposite, P.x = V.x
  var a = { h: [3, 3.4], n: [-8, 9.6], b: 0.6, f: [18, 0], g: [10, 0], k: [1, 1], a: [2, 17], e: 1, o: [-15, 1.4], oe: 1, fg: 1, r: 18, t: -30 };
  clip('m_astrideV', [300, 300, 200, 200, 200, 200], { loop: true }, [a, mix(a, { a: [1, 16], r: 14 }), mix(a, { h: [3, 7], b: 2, a: [5, 21], r: 4 }), mix(a, { h: [3, 4], a: [7, 23], f: [13, 5], r: 26 }), mix(a, { h: [1, 5], n: [-4, 14], a: [9, 25], r: 0 }), mix(a, { h: [1, 6], n: [-2, 15], a: [10, 26], g: [8, 6], r: 8 })], null);
  a = { h: [-1.4, 8.6], n: [0, 17], b: -0.4, f: [4, 0], g: [-7, 0], a: [-6, 31], e: 1, s: 0, o: [8.6, 13.6], of: 1, r: -12 };
  clip('m_astride', [300, 300, 200, 200, 200, 200], { loop: true }, null, [a, mix(a, { a: [-8, 30], n: [0.4, 16.8] }), mix(a, { h: [-1, 11], n: [-3, 19], a: [-13, 22], o: [6, 17], r: 6 }), mix(a, { h: [-2, 9.6], n: [3, 17.6], a: [-8, 24], r: -20 }), mix(a, { h: [-4, 9], n: [-7, 17], a: [-15, 19], o: [2, 17], r: 14 }), mix(a, { h: [-4, 10], n: [-5, 18.6], a: [-14, 21], o: [4, 18], r: 4 })]);
  // ---- G: his arm, straight, the way it does not go. He is on his knees and one hand, you behind him with a foot in his ribs. Flips the same, P.x = V.x + 23 (he looks to the left)
  a = { h: [-7, 9], n: [5, 12], b: 1, f: [-17, 0], g: [-12, 0], k: [1, 1], a: [-10, 21], e: 1, o: [11, 1], oe: -1, fg: 1, r: -14, t: -30 };
  clip('m_barV', [300, 300, 200, 200, 200, 200], { loop: true }, [a, mix(a, { n: [5, 11.4], r: -20 }), mix(a, { n: [4, 14], a: [-9, 24], r: 6 }), mix(a, { h: [-6, 10], n: [6, 13], r: -30 }), mix(a, { h: [-5, 12], n: [3, 19], a: [-10, 24], o: [12, 8], r: 4 }), mix(a, { h: [-5, 12.6], n: [2, 20], a: [-9, 23], o: [13, 10], r: 14 })], null);
  a = { h: [-5, 9.6], n: [-9, 17.6], b: -0.6, f: [8, 9], g: [-7, 0], a: [5, 21], s: 0, o: [5.4, 22.4], of: 1, r: 4 };
  clip('m_bar', [300, 300, 200, 200, 200, 200], { loop: true }, null, [a, mix(a, { n: [-10, 17], r: 10 }), mix(a, { h: [-4, 10], n: [-6, 18.6], r: -8 }), mix(a, { h: [-6, 9], n: [-11, 16], r: 14 }), mix(a, { h: [-3, 10.6], n: [-3, 19.6], f: [6, 5], r: -16 }), mix(a, { h: [-4, 10], n: [-5, 19], f: [7, 7], r: 0 })]);
  // ---- F: he is on hands and knees and you stand on him, one of the six in both hands. Flips the same, P.x = V.x + 9, P.y = -17
  a = { h: [-8, 9.4], n: [5.4, 11], b: 1.4, f: [-19, 0], g: [-14, 0], k: [1, 1], a: [11, 0.6], e: -1, o: [5, 0.6], oe: -1, fg: 1, r: -16, t: -30 };
  clip('m_standV', [300, 300, 200, 200, 200, 200], { loop: true }, [a, mix(a, { n: [6, 10.4], r: -22 }), mix(a, { h: [-6, 11.4], n: [6, 14], b: 2.4, r: 6 }), mix(a, { h: [-6, 9.4], n: [6, 9.6], r: -30 }), mix(a, { h: [-5, 13], n: [5, 18], a: [12, 7], r: 4 }), mix(a, { h: [-5, 12.6], n: [6, 17], a: [13, 5], o: [4, 3], r: 16 })], null);
  a = { h: [-2, 10.6], n: [-4, 20], b: -0.6, f: [3, 0], g: [-5, 0], a: [8, 21], s: 0, o: [8, 18.6], of: 1, r: 0 };
  clip('m_stand', [300, 300, 200, 200, 200, 200], { loop: true }, null, [a, mix(a, { n: [-5, 19.6], r: 6 }), mix(a, { h: [-3, 10], n: [-7, 18.6], r: 14 }), mix(a, { h: [0, 10], n: [2, 19], r: -14 }), mix(a, { h: [-5, 9], n: [-10, 17], f: [5, 4], r: 24 }), mix(a, { h: [-4, 9.6], n: [-8, 18], r: 10 })]);

  // ================================================================ what he shows you when your blow counted for nothing: { id, knee: it has put him on one knee, fn* (T, S, d, k, P, V) }.
  // d: the way from you to him. You end on your feet, he ends nearer than he was (the stage keeps the distance: SET.near)
  var H = R.HuntHands, C = G.C, INK = R.Pal.R7.night[0], WHITE = R.Pal.R7.bone[5], PI = Math.PI;
  clip('m_laugh', [90, 90, 90, 90, 90, 90], { loop: true, fast: 0.03 }, [0, 1, 2, 3, 4, 5].map(function (i) { return { h: [0, 14.6 + (i & 1) * 0.8], n: [i & 1 ? 1.6 : 0.4, 26 + (i & 1)], b: i & 1 ? 1 : 0.2, f: [7, 0], g: [-7, 0], a: [8, 9 + (i & 1) * 2], o: [-7, 10], r: [-26, -20, -30, 24, 30, 22][i], q: [[-2, 0], [-1.6, 0], [-2, 0], [1.8, 0], [2, 0], [1.6, 0]][i], t: -27 }; }), null);
  clip('m_crawl', [90, 90, 90, 90], { loop: true, fast: 0.04 }, [{ a: [15, 0.6], o: [7, 0.6], f: [-19, 0], g: [-10, 0] }, { a: [13, 3], o: [10, 0.6], f: [-16, 1], g: [-12, 0] }, { a: [8, 0.6], o: [15, 0.6], f: [-11, 0], g: [-18, 0] }, { a: [10, 0.6], o: [13, 3], f: [-13, 0], g: [-16, 1] }].map(function (q, i) { return mix({ h: [-7, 8.6 + (i & 1)], n: [6, 9.6 - (i & 1)], b: 2, k: [1, 1], fg: 1, of: 0, r: i & 1 ? -30 : 34, t: -27 }, q); }), null);
  clip('m_neck', [500, 500], { loop: true, fast: 0.03 }, [{ h: [0, 16], n: [0, 27.8], f: [5, 0], g: [-5, 0], a: [5, 13], o: [-5, 13], r: 96, q: [-3.4, -3], t: -27 }, { h: [0, 16], n: [0.4, 27.6], f: [-3, 0], g: [5, 0], a: [6, 13], o: [-5, 13], r: 104, q: [-3.6, -3.4], t: -27 }], null);
  // in the laugh there are no eyes in the mask, only a tear across it that opens and shuts
  (function () {
    var B = G.BODY.k8b, draw = B.draw, tear = 0;
    B.draw = function (c, K) {
      if (K.clip !== 'm_laugh') return draw.call(this, c, K); var stamp = C.stamp; tear = Math.floor(K.t * 11) & 1;
      C.stamp = function (b, w, h) { var x, y, q; for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (b[y * w + x]) { q = Math.abs(x - w / 2 + 0.5) / w; b[y * w + x] = q < 0.4 && Math.abs(y - h * 0.62 + q * q * h * 1.1) < (tear ? h * 0.16 : 1) * (1 - q) + 0.2 ? INK : WHITE; } return stamp.apply(C, arguments); };
      try { return draw.call(this, c, K); } finally { C.stamp = stamp; }
    };
  })();
  // the forehead (at D 25) and the shoulder: leaning back for it, IN, and what is left of the lean
  clip('m_butt', [120, 200, 300], { fast: 0.03 }, [{ h: [-3, 13], n: [-9, 23], b: 2, f: [8, 0], g: [-10, 0], a: [10, 32], o: [9, 34], of: 1, r: 26 }, { h: [4, 12], n: [12, 20], b: -1.4, f: [12, 0], g: [-13, 0], a: [15, 34], e: 1, o: [-6, 26], oe: 1, of: 1, r: -34, q: [1.4, -1.4] }, { h: [2, 13], n: [7, 23], f: [10, 0], g: [-11, 0], a: [12, 14], o: [-8, 16], r: -20 }], null);
  clip('m_ram', [120, 200, 300], { fast: 0.03 }, [{ h: [-6, 10], n: [-5, 20], b: 1, f: [6, 0], g: [-13, 0], a: [4, 12], o: [-14, 16], y: 20, r: -8 }, { h: [5, 11], n: [14, 18], b: 0.6, f: [16, 0], g: [-15, 1], a: [8, 8], o: [-8, 18], y: 52, r: -20 }, { h: [3, 12], n: [8, 22], f: [13, 0], g: [-12, 0], a: [8, 12], o: [-7, 18], y: 20, r: -8 }], null);
  function skidBack(k, P, d, dist, sec) { k.play(P, 'skid', sec); P.flip = d < 0; k.go(P, P.x - d * dist, sec, k.eOut); P.skid = sec; }
  H.shrug = [
    { id: 'squeeze', fn: function* (T, S, d, k, P, V) {                          // another one, while he is there. It stops in his hand. The hand closes
      var i; T.cam(1.5, V.x - d * 14); T.top(P); k.cut(P, 'straight', 0.1); k.go(P, V.x - d * 27, 0.1, k.eIn); yield 0.06; V.flip = d > 0; k.play(V, 'catch', 0.08, 1, 1); yield 0.04; T.top(V); k.hold(0.09); k.ring(V.x - d * 18, -28, 26, 1, 0.2, WHITE, 4); k.sfx('clash_g', 0.7, 1); k.shake(2); T.cam(2, V.x - d * 18); k.play(V, 'graspwrist', 0.2, 1, 2); k.play(P, 'wristheld', 0.2, 1, 2); yield 0.2;
      k.sfx('hunt_silence', 1, 0.8); for (i = 0; i < 3; i++) { k.sfx('stone', 1.8 - i * 0.35, 0.9); P.hurt = 0.09; k.shake(1.5 + i); k.pose(P, 'stagger', 2 + i); k.go(V, V.x - d * 3, 0.1); T.k.spark(V.x - d * 16, -26, 5, -PI / 2, 2, 110, 23, 19); yield 0.15; }
      k.sfx('whoosh_f', 1.3, 0.8); T.cam(1.5, V.x - d * 34); skidBack(k, P, d, 36, 0.26); k.play(V, 'claim', 0.2); yield 0.16; k.play(V, 'stalk'); k.go(V, V.x - d * 14, 0.3, k.eLin); T.step(V, 3); yield 0.3;
    } },
    { id: 'through', fn: function* (T, S, d, k, P, V) {                          // you kick him in the belly. He was going to walk there, and he walks there
      var i, x; T.cam(1.5, V.x - d * 14); k.play(V, 'stand', 0.1); T.top(P); k.play(P, 'kick', 0.14, 0, 1); yield 0.1; k.go(P, V.x - d * 29, 0.06); k.play(P, 'kick', 1, 2, 2); yield 0.05; k.hold(0.07); k.sfx('hit', 0.9, 1, undefined, 'r'); k.shake(2); k.ring(V.x - d * 6, -26, 22, 1, 0.18, WHITE, 3); yield 0.12;
      k.play(V, 'stalk'); x = V.x; T.cam(1.5, x - d * 40, 4); k.go(V, x - d * 44, 0.66, k.eLin); T.hook = function () { P.x = P.px = V.x - d * 29; }; P.skid = 0.66; for (i = 0; i < 3; i++) { T.step(V, 2.6); k.sfx('stone', 0.8, 0.4); k.puff(P.x + d * 4, -d * 60, true); yield 0.22; }      // on one leg, backwards
      T.hook = null; k.sfx('whoosh_f', 1.2, 0.7); k.play(P, 'flip', 0.26); k.hop(P, P.x - d * 26, 14, 0.26); k.play(V, 'stand', 0.1); yield 0.27;
    } },
    { id: 'laugh', knee: true, fn: function* (T, S, d, k, P, V) {                // on one knee, his head down. His shoulders shake
      var i; T.cam(2, V.x - d * 16, 6); k.play(V, 'crouchland', 0.2, 2, 2); k.play(P, 'stalk'); k.sfx('hunt_silence', 1, 1); for (i = 0; i < 4; i++) { V.x += i & 1 ? 1 : -1; k.shake(1); k.sfx('hunt_breath', 1.5 - i * 0.12, 0.5, { left: 0.07 }); yield 0.1; }
      T.cam(1.5, V.x - d * 26, 8); k.play(V, 'm_laugh'); k.sfx('stone', 0.6, 0.8); T.tap(P, -d, 0, 20); P.white = 0; k.play(P, 'stagger', 0.2, 0, 1); for (i = 0; i < 6; i++) { k.sfx('hunt_breath', 1.9 - (i % 3) * 0.3, 0.8, { left: 0.05 }); k.shake(1.6); if (i === 2) { k.go(V, V.x - d * 16, 0.3, k.eLin); T.step(V, 2); } yield 0.11; }
      k.play(V, 'stand', 0.03); k.sfx('hunt_silence', 1, 1); yield 0.16;
    } },
    { id: 'neck', fn: function* (T, S, d, k, P, V) {                             // you have broken it. He comes on, and puts it right on the way
      var i; k.play(V, 'm_neck'); k.sfx('guard_break', 1.2, 0.8); k.hold(0.05); T.cam(1.5, V.x - d * 28, 6); k.play(P, 'stand', 0.1); yield 0.26; k.go(V, V.x - d * 22, 0.52, k.eLin); for (i = 0; i < 2; i++) { T.step(V, 2); yield 0.26; }
      skidBack(k, P, d, 12, 0.2); k.play(V, 'crack', 0.12, 1, 1); yield 0.1; k.sfx('stone', 0.7, 1); k.sfx('land', 1.4, 0.8); k.hold(0.06); k.shake(3); k.play(V, 'crack', 0.4, 4, 5); yield 0.26;
    } },
    { id: 'crawl', knee: true, fn: function* (T, S, d, k, P, V) {                // he goes down on his hands. He does not get up for it
      var i; T.cam(1.5, V.x - d * 18, 8); k.play(V, 'm_crawl', 0.1, 0, 0); k.sfx('hunt_silence', 1, 1); yield 0.3; k.play(V, 'm_crawl'); k.sfx('dash', 0.7, 0.8); T.cam(1.25, V.x - d * 46, 8); skidBack(k, P, d, 58, 0.44); k.go(V, V.x - d * 40, 0.44, k.eLin); for (i = 0; i < 6; i++) { k.sfx('step', 0.8 + (i & 1) * 0.3, 0.8); k.puff(V.x, d * 30, false); k.shake(1); yield 0.074; }
      k.play(V, 'm_crawl', 0.1, 1, 1); k.sfx('hunt_breath', 0.7, 1, { left: 0.2 }); T.cam(1.5, V.x - d * 20, 8); k.play(P, 'stagger', 0.2, 0, 1); yield 0.3; k.play(V, 'm_barV', 0.2, 4, 4); yield 0.12; k.play(V, 'stand', 0.2); T.step(V, 3); yield 0.16;
    } },
    { id: 'open', fn: function* (T, S, d, k, P, V) {                             // again? Here
      k.play(V, 'stand', 0.1); T.cam(1.5, V.x - d * 24, 6); yield 0.18; k.play(V, 'w2_open', 0.3, 0, 2); k.sfx('hunt_breath', 0.8, 1, { left: 0.2 }); k.sfx('stone', 0.7, 0.5); skidBack(k, P, d, 10, 0.2); yield 0.3; k.go(V, V.x - d * 24, 0.5, k.eLin); T.step(V, 3); yield 0.25; T.step(V, 3); yield 0.25; k.play(V, 'claim', 0.12); yield 0.1;
    } }
  ];

  // ================================================================ a second throw for each kind. They end where the hold of that kind begins (HOLD in hunt_hands.js)
  // S: up the front of him, a foot on his thigh, a foot on his chest, both on his face; and he goes over like a tree
  H.down.S.push({ id: 'tree', fn: function* (S, T, k, P, V, d) {
    var x = V.x, i, Y = [-15, -31, -40]; k.play(V, 'stagger', 0.3, 0, 1); T.dash(P, x - d * 30, 0.16, 'sprint'); T.cam(1.5, x - d * 6); yield 0.16; V.flip = d > 0; T.top(P); k.sfx('leap', 1.1, 1);
    for (i = 0; i < 2; i++) { k.play(P, i ? 'dash' : 'leap', 0.1, 0, 2); k.lift(P, Y[i], 0.1); k.go(P, x - d * (17 - i * 2), 0.1); yield 0.1; T.tap(V, d, 0.3 + i * 0.2, 14 + i * 16); k.go(V, V.x + d * 2, 0.05); yield 0.03; }
    k.play(P, 'bigboot', 0.1, 1, 2); k.lift(P, Y[2], 0.08); yield 0.07; P.turn = d * 0.3; k.play(V, 'bentback', 0.1, 0, 1); T.tap(V, d, 1.3, 46); yield* T.big('fist', d); P.turn = 0; k.play(P, 'flip', 0.5); k.hop(P, x - d * 40, 46, 0.5); P.trail = 0.4; k.play(V, 'stand', 0.05); x = V.x; k.sfx('string', 0.5, 0.7); T.cam(1.25, x + d * 14);
    yield* T.over(0.5, function (u) { u = u * u * u; var a = PI / 2 * u; V.turn = d * a; V.x = V.px = x + d * 24 * Math.sin(a) * 1.2; V.y = 24 - 24 * Math.cos(a) - 15 * Math.sin(a); if (P.yt >= P.yd && P.clip === 'flip') k.play(P, 'crouchland', 0.2, 2, 3); });
    V.turn = 0; V.y = 0; V.flip = d > 0; k.play(V, 'slam', 0.5, 1, 4); T.floor(V.x, 1.4); T.floor(V.x + d * 24, 0.8); k.sfx('final_blow', 0.7, 0.7); k.hold(0.1); k.hop(V, V.x, 8, 0.24); T.still(P); P.y = 0; yield 0.12;
    k.play(P, 'leap', 0.1); k.sfx('leap'); P.trail = 0.4; k.hop(P, V.x - 7, 52, 0.4); yield 0.22; P.flip = false; k.play(P, 'm_astride', 0.1, 0, 0); V.flip = true; k.play(V, 'm_astrideV', 0.1, 0, 1); yield 0.18; T.still(P); P.y = 0; T.tap(V, 1, 1, 8); T.floor(V.x, 0.9); k.play(V, 'm_astrideV', 0.2, 2, 3); yield 0.16;
  } });
  // G: his own arm over your shoulder, and all that hangs on it after it. You do not let go of the arm
  H.down.G.push({ id: 'shoulder', fn: function* (S, T, k, P, V, d) {
    var x; k.play(V, 'stagger', 0.2, 0, 1); T.dash(P, V.x - d * 20, 0.16, 'slide'); T.cam(1.5, V.x - d * 10); yield 0.16; P.flip = d > 0; k.play(P, 'hurl', 0.2, 0, 0); V.flip = d > 0; k.play(V, 'lariat', 0.1, 1, 1); T.top(P); k.hold(0.06); k.sfx('clash_g', 0.8, 1); k.shake(3); yield 0.1; k.go(P, P.x + d * 4, 0.1); yield 0.08;
    x = P.x; k.play(P, 'crouchland', 0.2, 2, 2); k.play(V, 'launch', 0.4, 1, 3); k.sfx('whoosh_s', 0.45, 1); T.cam(1.1, x - d * 8, 10); V.trail = 0.6; P.str = 0.3;
    yield* T.over(0.44, function (u) { var a, w = u < 0.42 ? u * 1.15 : u < 0.58 ? 0.483 + (u - 0.42) * 0.3 : 0.531 + 0.469 * Math.pow((u - 0.58) / 0.42, 1.5); a = PI * w; if (u > 0.5 && P.clip !== 'hurl') k.play(P, 'hurl', 0.2, 1, 3); V.x = V.px = x + d * Math.cos(a) * 30; V.y = -4 - 58 * Math.sin(a) + 4 * w; V.turn = -d * PI * 0.62 * w; });
    V.turn = 0; V.y = 0; T.still(V); V.flip = d < 0; k.play(V, 'slam', 0.6, 1, 4); T.tap(V, -d, 1.4, 8); T.floor(V.x, 1.5); yield* T.big('floor', -d); k.sfx('final_blow', 0.75, 0.7); k.hop(V, V.x - d * 6, 12, 0.24); yield 0.26; yield* H.arm(S, T, k, P, V);
  } });
  // F: between his legs, up his back, and he looks for you. When his knees go you ride him to where he stops
  H.down.F.push({ id: 'ride', fn: function* (S, T, k, P, V, d) {
    var i, x, q; k.play(V, 'axe', 0.3, 0, 1); T.dash(P, V.x + d * 26, 0.24, 'slide'); T.cam(1.5, V.x); T.top(V); k.sfx('whoosh_f', 1, 1); yield 0.2; k.play(V, 'axe', 0.2, 2, 3); T.floor(V.x - d * 26, 0.6); yield 0.1; T.top(P); P.flip = d > 0; k.play(P, 'leap', 0.1); k.sfx('leap', 1.2, 1); k.hop(P, V.x + d * 11, 18, 0.18, -20); yield 0.18; T.still(P); P.y = -20; k.play(P, 'm_stand', 0.3, 0, 1); k.sfx('clang', 0.6, 0.9); k.hold(0.05); V.flip = d > 0;
    T.hook = function () { P.x = P.px = V.x - (V.flip ? -1 : 1) * 12; P.flip = V.flip; };
    for (i = 0; i < 4; i++) { q = i & 1 ? 1 : -1; V.flip = d * q < 0; k.play(V, i === 2 ? 'axe' : 'lariat', 0.2, 0, 1); k.play(P, 'm_stand', 0.2, i & 1 ? 2 : 4, i & 1 ? 3 : 5); k.go(V, V.x + d * q * (16 + i * 3), 0.2, k.eIO); T.step(V, 3 + i * 0.5); k.sfx(i & 1 ? 'whoosh_s' : 'whoosh_f', 0.7, 0.9); T.cam(1.5, V.x + d * q * 12); yield 0.2; }      // round, and round, and he does not get hold of you
    V.flip = true; k.play(V, 'crouchland', 0.1, 1, 2); T.tap(V, -1, 1, 8); k.sfx('guard_break', 0.7, 1); k.hold(0.06); yield 0.1; k.play(V, 'm_standV', 0.1, 3, 3); T.floor(V.x - 12, 1.2); x = V.x; k.sfx('dash', 0.5, 1); T.cam(1.25, x - 40, 8); k.play(P, 'm_stand', 0.3, 2, 3); T.hook = function () { P.x = P.px = V.x + 14; P.y = -20 - Math.abs(Math.sin((V.x - x) * 0.13)) * 5; P.flip = true; }; V.trail = P.trail = 0.3; k.go(V, x - 78, 0.5, k.eOut);
    for (i = 0; i < 7; i++) { k.puff(V.x - 16, 60 - i * 6, true); k.spark(V.x - 14, -2, 5, -0.6, 1, 200, 23, 19); if (i % 2 === 0) k.scar(V.x - 10, 26, -1); k.shake(3 - i * 0.3); k.sfx('stone', 1.2 - i * 0.08, 0.5); yield 0.07; } T.hook = null; P.y = -20;
  } });

  // ================================================================ the plates: close, flat, hard, and nobody holds anything. fist: into the mask. butt: the mask into your hood. floor: his head, and the ground. elbow
  var U = null;
  function poly(g, col, p) { var y, i, q, w, x, a = 999, b = -999; for (i = 0; i < p.length; i += 2) { a = Math.min(a, p[i + 1]); b = Math.max(b, p[i + 1]); } for (y = Math.floor(a / 2) * 2; y < b; y += 2) { x = []; for (i = 0; i < p.length; i += 2) { q = i; w = (i + 2) % p.length; if (p[q + 1] <= y !== p[w + 1] <= y) x.push(p[q] + (y - p[q + 1]) / (p[w + 1] - p[q + 1]) * (p[w] - p[q])); } x.sort(function (m, n) { return m - n; }); for (i = 0; i + 1 < x.length; i += 2) U.box(g, col, Math.round(x[i] / 2) * 2, y, Math.round((x[i + 1] - x[i]) / 2) * 2, 2); } }
  function at(l, x, y, z, a) { var o = [], c = Math.cos(a), s = Math.sin(a), i; for (i = 0; i < l.length; i += 2) o.push(x + (l[i] * c - l[i + 1] * s) * z, y + (l[i] * s + l[i + 1] * c) * z); return o; }
  var FACE = [-20, -34, -10, -42, 12, -42, 22, -32, 24, -6, 16, 24, 4, 40, -8, 38, -20, 20, -25, -8], EYE1 = [-20, -4, -4, 0, -4, 5, -20, 2], EYE2 = [6, 0, 20, -4, 20, 1, 6, 5], CRACK = [2, -42, 6, -42, 0, -26, 8, -14, 4, 0, 1, 0, 4, -13, -4, -26], MOUTH = [-7, 22, 7, 22, 7, 25, -7, 25];
  var HOOD = [-34, 44, -38, 0, -28, -34, -6, -50, 18, -40, 34, -14, 38, 16, 36, 44], HOLE = [2, 36, -8, 6, -2, -20, 14, -26, 28, -6, 32, 18, 28, 36], LOOK = [8, -4, 26, 0, 26, 5, 8, 3], WRAP = [2, 14, 30, 12, 31, 20, 4, 22];
  var FIST = [-30, -20, -22, -27, 22, -27, 30, -19, 32, 16, 22, 26, -24, 26, -32, 16];
  function mask(g, x, y, z, a) { poly(g, INK, at(FACE, x, y, z * 1.12, a)); poly(g, WHITE, at(FACE, x, y, z, a)); poly(g, INK, at(EYE1, x, y, z, a)); poly(g, INK, at(EYE2, x, y, z, a)); poly(g, INK, at(CRACK, x, y, z, a)); poly(g, INK, at(MOUTH, x, y, z, a)); }
  function hood(g, x, y, z, a) { var Q = R.Pal.R7; poly(g, WHITE, at(HOOD, x, y, z * 1.07, a)); poly(g, Q.steel[0], at(HOOD, x, y, z, a)); poly(g, INK, at(HOLE, x, y, z, a)); poly(g, WHITE, at(LOOK, x, y, z, a)); poly(g, Q.bone[3], at(WRAP, x, y, z, a)); }
  function fist(g, x, y, z, a, rag) { var i, Q = R.Pal.R7, c = Math.cos(a), s = Math.sin(a); U.bar(g, WHITE, x, y, x - c * 170, y - s * 170, 46 * z); U.bar(g, INK, x, y, x - c * 170, y - s * 170, 40 * z); poly(g, WHITE, at(FIST, x, y, z * 1.1, a)); poly(g, INK, at(FIST, x, y, z, a)); for (i = 0; i < 4; i++) poly(g, i & 1 ? Q.steel[0] : Q.stone[4], at([10, -23 + i * 12, 27, -23 + i * 12, 28, -14 + i * 12, 10, -14 + i * 12], x, y, z, a)); for (i = 0; i < 3; i++) poly(g, rag, at([-34 - i * 15, -20, -28 - i * 15, -20, -24 - i * 15, 20, -31 - i * 15, 20], x, y, z, a)); }
  function burst(g, x, y, r, col) { for (var i = 0; i < 14; i++) { var a = i * PI / 7 + 0.2, q = r * (i & 1 ? 1 : 0.55); poly(g, i % 3 ? WHITE : col, [x + Math.cos(a - 0.14) * r * 0.16, y + Math.sin(a - 0.14) * r * 0.16, x + Math.cos(a) * q, y + Math.sin(a) * q, x + Math.cos(a + 0.14) * r * 0.16, y + Math.sin(a + 0.14) * r * 0.16]); } }
  H.plate = function (g, h, kind, d) {
    var Q = R.Pal.R7, RED = Q.cloth[4], DARK = Q.cloth[2], BONE = Q.bone[4], i, a, c = h * 0.46, n; U = R.HuntEnd7.pen; n = U.noise; g.save(); if (d < 0) { g.translate(180, 0); g.scale(-1, 1); }
    if (kind === 'floor') R.HuntSheets.page(g, 'high'); else if (kind === 'butt') { R.HuntSheets.page(g, 'pit'); R.HuntSheets.spark(g, 104, c + 14, 130, 1); } else R.HuntSheets.burst(g, 98, c + 6, 1, kind === 'elbow' ? 1 : 2);
    if (kind === 'floor') {                       // upside down
      for (i = 0; i < 12; i++) U.box(g, i % 4 ? Q.bone[3] : INK, 60 + i * 9 - n(i) * 50, n(i + 4) * h * 0.6, 2, 60 + n(i + 9) * 90); U.box(g, INK, 0, c + 62, 180, h); for (i = 0; i < 11; i++) { a = PI * (i + 0.5) / 11; U.bar(g, i % 3 ? WHITE : RED, 92 + Math.cos(a) * 26, c + 62 + Math.sin(a) * 6, 92 + Math.cos(a) * (70 + n(i) * 70), c + 66 + Math.sin(a) * (50 + n(i + 3) * 90), 2 + i % 3); }
      poly(g, WHITE, [40, -4, 146, -4, 132, c - 40, 62, c - 40]); poly(g, INK, [44, -4, 142, -4, 126, c - 34, 68, c - 34]); U.box(g, RED, 48, 20, 90, 22); mask(g, 92, c + 14, 1.35, PI + 0.22); burst(g, 98, c + 62, 44, RED); for (i = 0; i < 9; i++) poly(g, INK, at([-7, -5, 6, -8, 8, 5, -4, 7], 14 + i * 19, c + 40 - n(i + 2) * 90, 0.5 + n(i) * 1.1, i));
    } else if (kind === 'butt') { for (i = 0; i < 16; i++) { a = i * 0.41; U.bar(g, i % 3 ? BONE : RED, 96 + Math.cos(a) * 70, c + Math.sin(a) * 90, 96 + Math.cos(a) * 240, c + Math.sin(a) * 260, 3 + i % 4); } hood(g, 128, c + 62, 1.5, -0.5 + PI); mask(g, 66, c - 34, 1.9, -0.62); burst(g, 104, c + 14, 52, RED); }
    else { for (i = 0; i < 18; i++) { a = i * 0.36; U.bar(g, i & 1 ? INK : DARK, 118 + Math.cos(a) * 88, c + Math.sin(a) * 96, 118 + Math.cos(a) * 280, c + Math.sin(a) * 280, 4 + i % 4); } mask(g, 122, c - 18, 1.8, 0.5); fist(g, 62, c + 24, 1.25, -0.42, kind === 'elbow' ? DARK : Q.bone[3]); burst(g, 98, c + 6, 46, BONE); for (i = 0; i < 8; i++) poly(g, i % 3 ? WHITE : INK, at([-6, -4, 5, -7, 7, 5, -3, 6], 100 + n(i) * 90, c - 120 + n(i + 7) * 110, 0.5 + n(i + 1), i * 2)); }
    g.restore(); return true;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
