// SHOW ME MY RIVAL 2.0 - the end of the Ossuary: his basket is empty, and what you do with the wall. Coroutines on the stage S (_fort.js, F.on). Needs R.BonesB (bones_yours.js) and R.BonesRoom (bones_place.js).
//   kneel    he feels behind him, and there is nothing. He puts the basket down and kneels with his back to you, before the wall
//   break    red.    you pull out the lowest bone. He gets up and holds the wall, with his hands, with his back, on his knees. You go. Then you let the bone fall
//   letup    gold.   you give him one of yours, and the two of you fill the wall. The last niche is too high for him. He stands on your shoulders
//   betray   violet. you clear a niche for him to rest in. He lies down in it. Then the bars
// Q = S.bd: what is drawn besides the two bodies, for as long as this fight is on the stage
(function (R) {
  'use strict';
  if (!R.Fort || !R.Grit || !R.Grit.kit || !R.Rig7) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, K = R.Grit.kit, G7 = R.Rig7, V7 = G7.POSE.rival, P7 = G7.POSE.player, ST = R.Grit.stain, s = H.sfx, B = null, W = null;
  function tw(o, k, v, t, e) { return R.Engine.tween(o, k, v, t, e); }
  function clip(n, dur, o, his, yours) { o.quiet = true; G7.clip(n, dur, o); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  function all(q, L) { return L.map(function (p) { var r = {}, k; for (k in q) r[k] = q[k]; for (k in p) r[k] = p[k]; return r; }); }
  var HE = { l: 0, of: 1 }, ME = { l: 0, in: 2, of: 1 };

  // ================================================================ poses
  // he: before the wall, his back to us; a hand asks; he holds the wall up, three times lower; he lies curled in a niche, and has a hand on a bar; he lays the last one
  clip('bd_pray', [500, 1500, 1500], { loop: true, loopFrom: 1, fast: 0.3 }, all(HE, [{ h: [-2, 8], n: [0.6, 19], f: [5, 0], g: [-8, 0], a: [7, 12], o: [-6, 12], y: 130, r: -14 }, { h: [-2, 7.4], n: [0.6, 18], b: -0.8, f: [5, 0], g: [-8, 0], a: [7, 10], o: [-6, 10], y: 152, r: 14 }, { h: [-2, 7.4], n: [0.6, 17.6], b: -0.8, f: [5, 0], g: [-8, 0], a: [7, 9.6], o: [-6, 9.6], y: 152, r: 10 }]));
  clip('bd_take', [340, 900, 900], { loop: true, loopFrom: 1, fast: 0.2 }, all(HE, [{ h: [-3, 8], n: [1, 19], f: [6, 0], g: [-10, 0], a: [8, 12], o: [6, 13], r: 4 }, { h: [-3, 8], n: [2.4, 18.8], f: [6, 0], g: [-10, 0], a: [15, 17], o: [14, 15], fg: 1, r: 0 }, { h: [-3, 8.2], n: [2.2, 19.2], f: [6, 0], g: [-10, 0], a: [15, 17.4], o: [14, 15.4], fg: 1, r: 2 }]));
  clip('bd_atlas1', [160, 300, 300], { loop: true, loopFrom: 1, fast: 0.1 }, all(HE, [{ h: [0, 12], n: [0.4, 22], f: [7, 0], g: [-7, 0], a: [11, 32], e: 1, o: [-10, 32], oe: 1, r: 0 }, { h: [0, 14.6], n: [0, 25.4], b: 0.6, f: [7, 0], g: [-7, 0], a: [12, 38], e: 1, o: [-11, 38], oe: 1, fg: 1, r: 16 }, { h: [0, 14.2], n: [0.4, 25], b: 0.4, f: [7, 0], g: [-7, 0], a: [12, 37.4], e: 1, o: [-11, 37.4], oe: 1, fg: 1, r: 10 }]));
  clip('bd_atlas3', [160, 400, 400], { loop: true, loopFrom: 1, fast: 0.08 }, all(HE, [{ h: [-1, 6], n: [1, 15], b: -1, f: [7, 0], g: [-10, 0], a: [11, 25], e: 1, o: [-10, 25], oe: 1, fg: 1, r: -20 }, { h: [-1, 5.4], n: [1, 14.4], b: -1, f: [7, 0], g: [-10, 0], a: [11, 26], e: 1, o: [-10, 26], oe: 1, fg: 1, r: 6 }, { h: [-1, 5.2], n: [1, 14.2], b: -1, f: [7, 0], g: [-10, 0], a: [11, 25.6], e: 1, o: [-10, 25.6], oe: 1, fg: 1, r: 12 }]));
  clip('bd_hands', [300, 700, 700], { loop: true, loopFrom: 1, fast: 0.1 }, all(HE, [{ h: [-2, 4], n: [0, 10], b: -1, f: [8, 0], g: [-10, 0], a: [10, 26], e: 1, o: [-9, 26], oe: 1, fg: 1, r: -50 }, { h: [-2, 3], n: [0, 7.4], b: -1, f: [8, 0], g: [-10, 0], a: [9, 25], e: 1, o: [-8, 26], oe: 1, fg: 1, r: -60 }, { h: [-2, 3], n: [0, 7.4], b: -1, f: [8, 0], g: [-10, 0], a: [9.4, 24], e: 1, o: [-8.6, 25], oe: 1, fg: 1, r: -60 }]));
  clip('bd_curl', [420, 420, 1300, 1300], { loop: true, loopFrom: 2, fast: 0.3 }, all(HE, [{ h: [-2, 4], n: [0, 14], b: -1, f: [8, 0], g: [5, 0], k: [1, 1], a: [9, 9], o: [8, 11], r: 0 }, { h: [-3, 2.6], n: [-1, 12], b: -1.4, f: [7, 0], g: [4, 0], k: [1, 1], a: [7, 6], o: [6, 8], r: -10 }, { h: [-3, 2.6], n: [0, 11.4], b: -2, f: [6, 0], g: [3, 0], k: [1, 1], a: [7, 5], o: [5, 7], r: -22 }, { h: [-3, 2.6], n: [0, 11.7], b: -2, f: [6, 0], g: [3, 0], k: [1, 1], a: [7, 5], o: [5, 7], r: -19 }]));
  clip('bd_barred', [160, 260, 900, 900], { loop: true, loopFrom: 2, fast: 0.1 }, all(HE, [{ h: [-3, 2.6], n: [-2, 12], b: -1, f: [6, 0], g: [3, 0], k: [1, 1], a: [7, 5], o: [6, 8], r: 6 }, { h: [-3, 3], n: [0.6, 12.6], b: -1, f: [6, 0], g: [2, 0], k: [1, 1], a: [9, 12], o: [12, 8], fg: 1, r: 8 }, { h: [-3, 3], n: [1, 12.4], b: -1, f: [6, 0], g: [2, 0], k: [1, 1], a: [10, 12.6], o: [13, 8], fg: 1, r: 4 }, { h: [-3, 3], n: [1.2, 12.2], b: -1, f: [6, 0], g: [2, 0], k: [1, 1], a: [10, 12.2], o: [13, 7.6], fg: 1, r: 0 }]));
  // you: one hand in a niche; the bone held out on two hands; under his weight, down and up; there is room here; the bone let go of
  clip('bd_give', [260, 900, 900], { loop: true, loopFrom: 1, fast: 0.2 }, null, all(ME, [{ h: [0, 10], n: [2, 18.4], f: [6, 0], g: [-5, 0], a: [9, 13], s: 0, o: [6, 13], r: -6 }, { h: [0, 9.8], n: [3, 17.8], b: -0.6, f: [7, 0], g: [-6, 0], a: [16, 15.6], s: 0, o: [12, 15], r: -4 }, { h: [0, 9.9], n: [3, 18], b: -0.6, f: [7, 0], g: [-6, 0], a: [16, 16], s: 0, o: [12, 15.4], r: -2 }]));
  clip('bd_under', [260, 900], { loop: true, loopFrom: 1, fast: 0.2 }, null, all(ME, [{ h: [0, 7], n: [1, 14], b: -1, f: [7, 0], g: [-7, 0], a: [7, 21], e: 1, o: [-6, 21], oe: 1, r: -14 }, { h: [0, 6], n: [0.4, 13], b: -1, f: [7, 0], g: [-7, 0], a: [7, 20], e: 1, o: [-6, 20], oe: 1, r: -10 }]));
  clip('bd_lift', [240, 300, 160, 260, 140, 160], { loop: true, loopFrom: 4, fast: 0.12 }, null, all(ME, [{ h: [0, 6.6], n: [0.4, 14], b: -1, f: [7, 0], g: [-7, 0], a: [7, 21], e: 1, o: [-6, 21], oe: 1, r: -14 }, { h: [0.6, 8.6], n: [0, 16.6], b: -0.6, f: [7, 0], g: [-7, 0], a: [7, 24], e: 1, o: [-6, 24], oe: 1, r: -4 }, { h: [-0.6, 8.2], n: [0.4, 16], b: -0.6, f: [7, 0], g: [-7, 0], a: [7, 23.4], e: 1, o: [-6, 23.4], oe: 1, r: -10 }, { h: [0, 10.6], n: [0, 19.4], b: 0.4, f: [6, 0], g: [-6, 0], a: [7, 27], e: 1, o: [-6, 27], oe: 1, r: 8 }, { h: [0.2, 10.5], n: [0.2, 19.3], b: 0.4, f: [6, 0], g: [-6, 0], a: [7, 27], e: 1, o: [-6, 27], oe: 1, r: 6 }, { h: [-0.2, 10.6], n: [-0.2, 19.4], b: 0.4, f: [6, 0], g: [-6, 0], a: [7, 27], e: 1, o: [-6, 27], oe: 1, r: 10 }]));
  clip('bd_room', [300, 900, 900], { loop: true, loopFrom: 1, fast: 0.2 }, null, all(ME, [{ h: [0, 10.4], n: [1.6, 19], f: [5, 0], g: [-5, 0], a: [-4, 10], o: [8, 14], r: -4 }, { h: [0, 10], n: [2.6, 18.2], b: -0.6, f: [6, 0], g: [-5, 0], a: [-5, 10], o: [16, 15], fg: 1, r: -4 }, { h: [0, 10], n: [2.4, 18.4], b: -0.6, f: [6, 0], g: [-5, 0], a: [-5, 10], o: [16, 14.4], fg: 1, r: 2 }]));
  clip('bd_let', [500, 200, 900], { fast: 0.14 }, null, all(ME, [{ h: [0, 11], n: [0.4, 20], f: [4, 0], g: [-4, 0], a: [12, 16], s: 0, o: [-3, 10], r: -2 }, { h: [0, 11], n: [0.4, 20], f: [4, 0], g: [-4, 0], a: [12, 16.6], s: 0, o: [-3, 10], fg: 1, r: 0 }, { h: [0, 11], n: [0.6, 19.8], f: [4, 0], g: [-4, 0], a: [9, 13], s: 0, o: [-3, 10], fg: 1, r: -14 }]));

  // ================================================================ what lies and hangs here now
  function cam(S, z, x, f) { var c = S.st.cam; S.P.free = S.V.free = true; c.zf = z; c.hold = x; c.fast = f || 4; }
  function cut(S, z, x) { var c = S.st.cam; cam(S, z, x); c.zt = H.cl(1 + (z - 1) * 1.5, 1, 2); c.foc = x; c.look = 0; c.punch = 0; }
  function buzz(a) { try { if (R.Engine.buzz) R.Engine.buzz(a); } catch (e) { /* no motor */ } }
  function dye(deed, x, y, k, sec, e) { ST.hue = ST.DEED[deed]; ST.x = x; ST.y = y; if (!(ST.k > 0)) ST.k = 0.001; tw(ST, 'k', k, sec, e || 'out'); }
  // from here on the wall is only a wall: it counts no lines any more
  function quiet(o) { var no = { p: [], r: [] }; Object.defineProperty(o, 'line', { get: function () { return null; }, set: function () { }, configurable: true, enumerable: true }); Object.defineProperty(o, 'two', { get: function () { return no; }, set: function () { }, configurable: true, enumerable: true }); }
  function begin(S) {
    var k = S.kit, st = S.st, Q = S.bd; B = R.BonesB; W = R.BonesRoom; R.Scenes.nfight.line = null; S.busy = true; S.pace = null; st.breathe(false); st.anchor = null; R.Engine.timeScale = 1; S.over = 'p'; k.halt(S.P); k.halt(S.V); S.P.free = S.V.free = true;
    if (!Q) {
      quiet(S.o); Q = S.bd = { bones: [], basket: null, bars: [], lamps: [], top: [] }; function mine() { return S.bd === Q && R.Scenes.nfight.stage === S; }
      st.behind = function (g, ox, fy) { if (!mine()) return; Q.lamps.forEach(function (f) { f(g, ox, fy); }); if (Q.basket !== null && R.MasonBasket) R.MasonBasket(g, Q.basket - ox, fy + 1, 0, ST.k > 0.6 ? ST.hue : 0, 0); B.show(Q.bones, g, ox, fy, false); };
      st.front = function (g, ox, fy) { if (!mine()) return; B.show(Q.bones, g, ox, fy, true); Q.top.forEach(function (f) { f(g, ox, fy); }); };
      st.each = function (dt) { if (mine()) B.step(Q.bones, dt); };
    }
    Q.d = S.V.x >= S.P.x ? 1 : -1; return Q;
  }
  function bone(S, x, y, o) { return B.bone(S, x, y, o, S.bd.bones); }
  function* walk(S, a, x, sp, p, name) { var t = M.abs(x - a.x) / sp, n = M.max(1, M.round(t / 0.32)), i; if (t < 0.05) return; a.flip = x < a.x; S.kit.play(a, name || 'walk'); a.haste = sp / (a === S.P ? 40 : 50); S.kit.go(a, x, t, S.kit.eLin); for (i = 0; i < n; i++) { s('step', (p || 0.62) + (i & 1) * 0.07, 0.6); yield t / n; } a.haste = 1; }
  // the bone nearest to the ground on your side, and where it is
  function lowest(S) { var w = S.o.wall, i; for (i = 0; i < 3; i++) if (w[i] === 'p') return i; for (i = 0; i < 3; i++) if (w[i]) return i; W.lay(S, 0, 'p', W.NX(0), W.NY(0), 0.01); return 0; }

  F.on('bones', {
    kneel: function* (S) {
      var k = S.kit, P = S.P, V = S.V, Q, d, b; Q = begin(S); d = Q.d; P.y = V.y = 0; V.flip = d > 0; P.flip = d < 0; S.o.stock = 0; S.o.crack = M.max(S.o.crack, 0.5);
      cam(S, 1.2, (V.x + 180) / 2, 3); k.play(V, 'rise', 0.5); V.bare = true; b = bone(S, V.x + d * 12, -20, { l: 52 }); b.toss(d * 20, -40, 3); b.f = false; k.play(P, 'sheathe7', 0.7); yield 0.5; k.play(V, 'ms_empty'); s('clank', 0.5, 0.4); yield 0.45; s('tick', 0.6); yield 0.5;      // nothing in it
      V.nofan = true; Q.basket = V.x + d * 10; s('land', 1.2, 0.6); s('clank', 0.8, 0.4); k.puff(Q.basket, d * 20, false); k.play(P, 'stand', 0.3); cam(S, 1.1, 180, 2); yield* walk(S, V, 180 + d * 4, 50, 0.5); V.flip = d > 0; k.play(V, 'bd_pray'); s('step', 0.4, 0.8); yield 0.2; yield* walk(S, P, 180 - d * 48, 60); P.flip = d < 0; k.play(P, 'stand', 0.3); yield 0.3;
    },
    wait: function (S, dt) { var Q = S.bd; if (!Q) return; Q.w = (Q.w || 0) + dt; if (Q.w > 2.2) { Q.w = 0; Q.n = (Q.n || 0) + 1; S.o.dust = 0.25; s('stone', 0.35, 0.16); H.stone(S, W.NX(Q.n * 5 % 9), W.NY(Q.n * 5 % 9) + 14, 2, 1); } },      // it trickles

    // ================================================================ BREAK
    break: function* (S) {
      var k = S.kit, P = S.P, V = S.V, Q = begin(S), d = Q.d, o = S.o, i = lowest(S), x = W.NX(i), b, n, q, w, far, j;
      w = x <= 180 ? 1 : -1; if (i === 1) w = d; cut(S, 1.25, (x + 180) / 2); yield* walk(S, P, x - w * 20, 70); P.flip = w < 0; k.play(P, 'bn_haul', 0.4, 0, 1); s('stone', 0.7, 0.4); yield 0.4; for (n = 0; n < 2; n++) { s('yank', 0.5 + n * 0.12, 0.7); s('stone', 0.5, 0.6); k.shake(1.5); P.hurt = 0.1; H.stone(S, x, -14, 4, w); yield 0.3; }
      o.wall[i] = null; b = bone(S, x, W.NY(i), { a: 0.84, l: 41 }); k.play(P, 'bn_haul', 0.3, 2, 3); b.hold(P, 'a', 0.3); s('crack', 0.5); s('lock', 0.5, 0.9); o.crack = 1; k.go(P, P.x - w * 8, 0.2, k.eOut); yield 0.34;                              // the lowest one
      s('silence', 1, 0.8); k.play(P, 'bd_let', 0.3, 0, 0); cam(S, 1, 180, 3); yield 0.3; s('stone', 0.32, 1); s('wheel_arm', 0.4, 0.8); o.dust = 1; k.shake(3); for (n = 0; n < 9; n++) H.stone(S, W.NX(n), W.NY(n) + 16, 3, n & 1 ? 1 : -1); k.play(V, 'rise', 0.24); V.flip = d > 0; yield 0.26;
      k.play(V, 'bd_atlas1'); s('land', 0.5, 0.9); s('hunt_breath', 0.7, 0.6); k.go(V, 180, 0.2); yield 0.5; far = P.x + (P.x <= 180 ? -1 : 1) * 40; far = H.cl(far, 106, 254); P.flip = far < P.x; k.play(P, 'walk'); P.haste = 0.6; k.go(P, far, 1.7, k.eLin); b.hold(P, 'a', 0.5);      // he has built it. He holds it. You go
      for (n = 0; n < 3; n++) { q = [6, 8, 3, 7, 5, 0, 2, 4, 1].filter(function (z) { return o.wall[z]; })[0]; if (q !== undefined && n) W.loose(S, q, (q % 3 - 1) * 50); s('stone', 0.42 - n * 0.05, 1); s('crack', 0.6 - n * 0.06, 0.7); k.shake(3 + n); o.dust = 1; k.play(V, 'bd_atlas' + (n < 1 ? 1 : 2)); V.hurt = 0.3; if (n === 1) dye('break', 180, -44, 0.1, 0.8); for (j = 0; j < 3; j++) { s('step', 0.6 + (j & 1) * 0.07, 0.5); H.stone(S, 130 + 50 * j, -150, 3, 1); yield 0.19; } }
      k.play(P, 'bd_let', 0.4, 0, 0); P.haste = 1; b.hold(P, 'a', 0.5); k.play(V, 'bd_atlas3'); s('slam', 0.6, 0.7); k.shake(4); cam(S, 1, 180); yield 0.6; s('silence', 1, 1); k.play(P, 'bd_let', 0.3, 1, 2); b.toss(0, 0, 0.6); yield 0.27;                     // and it falls out of your hand
      s('clank', 1.1, 1); yield 0.2; W.fall(S); s('big_bell', 0.35, 1); s('final_blow', 0.5, 0.8); s('thunder', 0.5, 0.7); buzz([80]); k.kick(0, 9); k.shake(9); k.hold(0.1); ST.y = -60; tw(ST, 'k', 1, 1.6, 'out');
      k.play(V, 'bd_hands'); for (n = 0; n < 34; n++) { q = bone(S, 180 + (K.h(n, 1, 61) - 0.5) * 80, -150 - 60 * K.h(n, 2, 61), { a: K.h(n, 3, 61) * 3, l: 34 + n % 3 * 4, side: n % 3 ? 'r' : 'p', f: n > 4 }); w = 1 - M.abs(q.x - 180) / 42; q.arc(q.x + (180 - q.x) * 0.2, -3 - 27 * M.max(0, w) * (0.35 + 0.65 * n / 33), 0.3 + n * 0.014, 0, 2, (K.h(n, 4, 61) - 0.5) * 1.3); if (n % 4 === 0) { s('stone', 0.4 + n * 0.02, 0.8); s('clank', 0.6 + n * 0.03, 0.5); k.shake(5); } if (n % 6 === 5) { k.puff(150 + n * 3, n & 1 ? 60 : -60, true); yield 0.06; } }
      yield 0.9; for (n = 0; n < 2; n++) { s('clank', 1 + n * 0.3, 0.25); yield 0.3; } cam(S, 1.35, 180, 1.4); s('hunt_breath', 0.5, 0.4); yield 0.9; ST.set('break', 1);      // a heap, and out of it two hands that still hold it up
    },

    // ================================================================ LETUP
    letup: function* (S) {
      var k = S.kit, P = S.P, V = S.V, Q = begin(S), d = Q.d, o = S.o, b, n, e, top, i, y, side; cut(S, 1.4, 180 - d * 20); P.x = P.px = M.abs(P.x - 180) > 70 ? 180 - d * 60 : P.x; b = bone(S, P.x + d * 12, -4, { l: 40 });
      P.flip = d < 0; k.play(P, 'crouchland', 0.3, 1, 2); s('clank', 1.2, 0.4); yield 0.3; k.play(P, 'bd_give'); b.hold(P, 'a', 0.5); yield* walk2(S, P, 180 - d * 38, 0.5); k.play(P, 'bd_give'); b.hold(P, 'a', 0.5); s('bell', 0.8, 0.3); yield 0.35;
      V.flip = d > 0; k.play(V, 'bd_take'); yield 0.55; s('land', 1.4, 0.4); s('lock', 1.2, 0.4); b.hold(V, 'a', 0.5); b.turn = 0; k.play(P, 'stand', 0.4); yield 0.3; k.play(V, 'rise', 0.3); yield 0.3;                              // one of yours
      top = [7, 6, 8].filter(function (z) { return !o.wall[z]; })[0]; if (top === undefined) { top = 7; W.loose(S, 7, d * 70); s('clank', 0.8, 0.5); } e = []; for (n = 0; n < 9; n++) if (!o.wall[n] && n !== top) e.push(n);
      cam(S, 1, 180, 4); k.play(V, 'ms_throw'); b.on = false; if (!e.length) b.on = true; for (n = 0; n < e.length; n++) { side = n & 1; k.play(side ? P : V, side ? 'uppercut' : 'ms_throw', side ? 0.24 : 0); W.lay(S, e[n], side ? 'p' : 'r', undefined, undefined, 0.24); o.stock = 0; s('bell', 0.6 + n * 0.09, 0.4); yield M.max(0.16, 0.32 - n * 0.03); }      // and then they build
      yield 0.2; i = W.NX(top); b.on = true; b.hold(V, 'a', 0.5); k.play(V, 'bn_look', 0.2); V.flip = i < V.x; yield* walk2(S, V, i, 0.3); k.play(V, 'ms_set', 0.4, 0, 1); b.hold(V, 'a', 0.6); s('step', 0.7, 0.5); yield 0.45; k.play(V, 'bn_look', 0.3, 0, 0); s('tick', 0.6); yield 0.3;      // he cannot reach it
      k.play(V, 'walk'); k.go(V, i + d * 14, 0.3); yield* walk2(S, P, i, 0.35); k.play(P, 'bd_under'); s('step', 0.8, 0.6); yield 0.4; y = -21; S.st.top = 'p'; k.play(V, 'leap', 0.14); k.go(V, i, 0.26, k.eIO); k.lift(V, y, 0.26, k.eOut); yield 0.27; k.halt(V); V.y = y; k.play(V, 'stand'); s('land', 0.8, 0.8); P.hurt = 0.2; k.shake(1.5); yield 0.24;
      k.play(P, 'bd_lift'); s('hunt_breath', 1.2, 0.5); k.play(V, 'ms_set', 0.7, 0, 1); b.hold(V, 'a', 0.6); k.lift(V, -26, 0.3, k.eIO); yield 0.5; k.lift(V, -31, 0.36, k.eIO); s('step', 0.7, 0.5); yield 0.4;      // up. Both of them
      b.arc(i, W.NY(top), 0.22, 0, 0); yield 0.22; b.on = false; W.lay(S, top, 'p', i, W.NY(top), 0.01); s('lock', 0.6, 1); s('bell', 1.2, 0.9); s('big_bell', 0.8, 0.7); k.ring(i, W.NY(top), 40, 1, 0.4, 23, 3); ST.k = 0.001; dye('letup', i, W.NY(top), 1, 2.4); yield 0.4; k.play(V, 'bn_look', 0.4); for (n = 0; n < 9; n++) if (o.wall[n] === 'r') { lamp(S, n); s('bell', 0.8 + n * 0.09, 0.5); yield 0.24; } yield 1; ST.set('letup', 1);      // nine windows, and the light is on in all of them
    },

    // ================================================================ BETRAY
    betray: function* (S) {
      var k = S.kit, P = S.P, V = S.V, Q = begin(S), d = Q.d, o = S.o, x = 180, b, n, bars = [], y = W.NY(1); cut(S, 1.3, 180 - d * 12); k.play(V, 'bd_take', 0.4, 0, 0); k.go(V, 180 + d * 40, 0.5, k.eIO); V.flip = d > 0; yield 0.2;
      yield* walk2(S, P, x - d * 27, 0.35); if (o.wall[1]) { k.play(P, 'bn_haul', 0.5); s('yank', 0.8, 0.5); yield 0.24; o.wall[1] = null; b = bone(S, x, y, { a: 0.84, l: 41 }).hold(P, 'a', 0.3); s('lock', 0.8, 0.6); yield 0.26; b.toss(-d * 50, -40, 3); yield 0.2; }
      k.play(P, 'bd_room'); P.flip = d < 0; s('bell', 0.8, 0.4); yield 0.5; k.play(V, 'bn_look', 0.3, 0, 0); s('tick', 0.6); yield 0.4; k.play(P, 'bd_room'); dye('letup', x, y, 0.045, 1); yield 0.35;                      // there is room in it. For you
      k.play(V, 'rise', 0.3); yield 0.15; yield* walk2(S, V, x + d * 12, 0.45); k.go(P, x - d * 42, 0.3, k.eIO); k.play(V, 'leap', 0.12, 0, 1); k.go(V, x + d * 2, 0.24, k.eIO); k.lift(V, -12, 0.24, k.eOut); s('step', 0.6, 0.7); yield 0.24; k.halt(V); V.y = -12; k.play(V, 'bd_curl'); cam(S, 1.7, x - d * 6, 2.4); s('curtain', 0.7, 0.4); yield 1.5;      // he folds himself up, and is quiet
      s('silence', 1, 1); s('bell', 0.6, 0.3); yield 0.4; ST.k = 0; ST.hue = 0; k.play(P, 'bn_club', 0.4, 0, 1); b = bone(S, 0, 0, { l: 42 }).hold(P, 'a', 0.3); s('lie', 0.7, 0.5); yield 0.45;
      for (n = 0; n < 3; n++) { if (n) { b = bone(S, 0, 0, { l: 42 }).hold(P, 'a', 0.3); k.play(P, 'bn_club', 0.16, 0, 1); yield 0.17; } k.play(P, 'bn_club', 0.2, 2, 3); b.arc(x + [-15, 15, 0][n], y + [0, 1, -1][n], 0.06, 0, 0, PI / 2 + [0.05, -0.06, 0.03][n]); yield 0.07; s('lock', 0.7 - n * 0.06, 1); s('stone', 0.6, 0.8); s('clank', 0.7, 0.5); k.shake(3); k.spark(b.x, y - 14, 6, -PI / 2, 3, 130, 23, 21); if (n === 0) { k.play(V, 'bd_barred'); dye('betray', x, y, 0.05, 0.3); } else tw(ST, 'k', 0.05 + n * 0.02, 0.2); bars.push(b); yield [0.42, 0.26, 0.5][n]; }      // one. Two. Three
      s('big_bell', 0.4, 0.9); s('deathblow', 0.5, 0.5); cam(S, 1.35, x - d * 14, 1.6); tw(ST, 'k', 1, 1.8, 'out'); k.play(P, 'stand', 0.3); yield 0.7; for (n = 0; n < 2; n++) { V.hurt = 0.1; if (!n) Q.top.push(function (g, ox, fy) { for (var j = 0; j < 4; j++) { H.rect(g, K.INK, x - ox - 4, fy + y - 2 + j * 3, 9, 3); H.rect(g, B.tones()[j ? 3 : 4], x - ox - 3, fy + y - 1 + j * 3, 7 - (j === 3 ? 2 : 0), 2); } }); bars[2].x += n ? 1 : -1; s('clank', 0.9, 0.4); yield 0.3; }      // he tries one of them
      yield* walk(S, P, x - d * 78, 34, 0.55); P.flip = d < 0; k.play(P, 'bd_let', 0.4, 0, 0); s('string', 0.4, 0.3); yield 0.5; ST.set('betray', 1);
    }
  });
  // a light behind one of his bones too: a square of dry strokes, and the bone before it
  function lamp(S, i) { var q = { k: 0 }, x = W.NX(i), y = W.NY(i); tw(q, 'k', 1, 0.5, 'out'); S.bd.lamps.push(function (g, ox, fy) { var v = R.Grit.beat() % 3, m = B.tones(), j, u, w; for (j = 0; j < 17; j++) { w = q.k * 18; u = K.h(j, v, 91); H.rect(g, m[j > 15 ? 6 : u < 0.2 ? 4 : 5], x - ox - w + u * 2, fy + y - 17 + j * 2, w * 2 - 3 * K.h(j, v, 92), 2); if (K.h(j, v, 93) < 0.4) H.rect(g, m[3], x - ox - w + 30 * K.h(j, v, 94) * q.k, fy + y - 17 + j * 2, 7 * q.k, 1); } B.draw(g, x - ox, fy + y, 2.3, 41, 'r'); }); }
  // there in t seconds, at a walk, whatever the way
  function* walk2(S, a, x, t) { var n = M.abs(x - a.x); if (n < 3) return; yield* walk(S, a, x, M.max(40, n / t), 0.6); }
})(globalThis.RIVAL = globalThis.RIVAL || {});
