// SHOW ME MY RIVAL 2.0 - the Ossuary: the blows YOU land, the blows that are the same, and the three that finish a line. See _fort.js (R.Fort.add).
// You carry no bones. Each one is taken from him, and each blow ends with it in the wall.
//   S robbed (heavy), returned.  G prop (heavy), bolt.  F swing (heavy), drum.  SS tug, GG fences, FF higher.  Last: S lance, G nail, F emptyhands.
// R.BonesB: the bones that fly, for this file and for bones_deeds.js.
//   B.bone(S, x, y, { l, a, side, f })   one more, drawn as long as the move runs (S.bn, a list). f: true before the bodies
//     b.hold(actor, 'a' | 'o', grip, turn)  in a hand: grip 0..1 from its lower end; its angle is the pose's s    b.arc(x, y, t, h, turns)  there in t seconds, h high    b.toss(vx, vy, va)  falls and rolls out    b.still()
//   B.put(S, i, b, t, h, turns)            into niche i: true when it is in
(function (R) {
  'use strict';
  if (!R.Fort || !R.Grit || !R.Grit.kit || !R.Rig7) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, K = R.Grit.kit, G7 = R.Rig7, V7 = G7.POSE.rival, P7 = G7.POSE.player, PR = R.Pal.R7, INK = K.INK, ST = R.Grit.stain, B = R.BonesB = {};
  var s = H.sfx, near = H.near, land = H.land, rad = H.rad, cl = H.cl, rect = H.rect, G = 620;
  function tw(o, k, v, t, e) { return R.Engine.tween(o, k, v, t, e); }
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function rnd(a, b) { return a + M.random() * (b - a); }
  function tones() { return K.HUES[ST.k > 0.6 ? ST.hue : 0]; }
  B.tones = tones; B.mix = mix; B.tw = tw;
  // there fast, without the page turning to speed lines (the lens looks at k.go and k.lift only)
  function shoot(S, a, x, t, e) { a.md = 0; tw(a, 'x', x, t, e || 'lin'); }
  function soar(S, a, y, t, e) { S.kit.halt(a); a.airborne = true; tw(a, 'y', y, t, e || 'out'); }

  // ================================================================ a long bone, in any angle
  // the same bone as in the wall (bones_place.js). a: its angle, l: how long
  B.draw = function (g, x, y, a, l, side, hue) { if (W().bone) W().bone(g, x, y, a * 180 / PI, l || 38, side || 'p', hue === undefined ? (ST.k > 0.6 ? ST.hue : 0) : hue); };
  function list(S) {
    var q = S.fx; if (q.bones) return q.bones; q = q.bones = []; S.fx.back.push(function (g, ox, fy) { show(q, g, ox, fy, false); }); S.fx.front.push(function (g, ox, fy) { show(q, g, ox, fy, true); });
    var h = S.fx.hook; S.fx.hook = function (dt) { if (h) h(dt); B.step(q, dt); }; return q;
  }
  function show(q, g, ox, fy, front) { for (var i = 0, b; i < q.length; i++) { b = q[i]; if (b.on && b.f === front) { follow(b); if (b.x > ox - 30 && b.x < ox + 210) B.draw(g, b.x - ox, fy + b.y, b.a, b.l, b.side, b.hue); } } }
  B.show = show;
  function follow(b) { var a = b.who, v, d, i; if (!a) return; v = G7.stateOf(a).P; if (!v) return; d = a.flip ? -1 : 1; i = b.at === 'o' ? 16 : 11; b.a = v[14] * PI / 180 + b.turn; if (d < 0) b.a = PI - b.a; b.x = a.x + d * v[i] + M.cos(b.a) * b.l * (0.5 - b.grip); b.y = a.y - v[i + 1] - M.sin(b.a) * b.l * (0.5 - b.grip); }
  B.step = function (q, dt) {
    for (var i = 0, b, u; i < q.length; i++) { b = q[i]; if (!b.on) continue;
      if (b.T) { b.t += dt; u = M.min(1, b.t / b.T); b.x = b.x0 + (b.x1 - b.x0) * u; b.y = b.y0 + (b.y1 - b.y0) * u - b.h * 4 * u * (1 - u); b.a = b.a0 + (b.a1 - b.a0) * u; if (u >= 1) { b.T = 0; b.there = true; } }
      else if (b.free) { b.vy += G * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; if (b.y > -2 && b.vy > 0) { b.y = -2; b.n++; if (b.n < 3) s('clank', 1.3 + (i % 5) * 0.13, 0.22); if (b.vy < 70) { b.free = false; b.a = M.round(b.a / PI) * PI + 0.08; } b.vy *= -0.38; b.vx *= 0.6; b.va *= -0.55; } } }
  };
  B.bone = function (S, x, y, o, q) {
    var b = { x: x, y: y, vx: 0, vy: 0, a: 0, va: 0, l: 38, side: 'p', on: true, f: true, free: false, T: 0, t: 0, n: 0, who: null, grip: 0.2, turn: 0, there: false }, k; for (k in o) b[k] = o[k]; if (q && S.heap) { q.push.apply(q, S.heap); S.heap = null; } (q || list(S)).push(b);      // what buried him still lies there when the end begins
   
    b.hold = function (a, at, grip, turn) { b.free = false; b.T = 0; b.who = a; b.at = at || 'a'; b.grip = grip === undefined ? 0.15 : grip; b.turn = turn || 0; return b; };
    b.arc = function (x1, y1, t, h, n, end) { follow(b); b.who = null; b.free = false; b.there = false; b.x0 = b.x; b.y0 = b.y; b.x1 = x1; b.y1 = y1; b.a0 = b.a; b.a1 = (end === undefined ? M.round(b.a / PI) * PI : end) + (n || 0) * PI; b.h = h || 0; b.t = 0; b.T = t; return b; };
    b.toss = function (vx, vy, va) { follow(b); b.who = null; b.T = 0; b.free = true; b.vx = vx; b.vy = vy; b.va = va || 0; b.n = 0; return b; };
    b.still = function () { follow(b); b.who = null; b.T = 0; b.free = false; return b; }; return b;
  };
  // a handful of them out of a point: his basket has been hit
  B.spill = function (S, x, y, n, d, v, q) { for (var i = 0, b; i < n; i++) { b = B.bone(S, x + rnd(-5, 5), y + rnd(-6, 6), { l: 22 + (i * 7 % 3) * 5, side: 'r', a: rnd(0, 3), f: i % 3 > 0 }, q); b.toss((d || 0) * rnd(20, 110) + rnd(-70, 70), -rnd(0.5, 1) * (v || 230), rnd(-13, 13)); } s('clank', 0.8, 0.8); s('clank', 1.2, 0.6); };

  // ================================================================ the wall
  function W() { return R.BonesRoom; }
  B.at = function (i) { var w = W(); return { x: w.NX(i), y: w.NY(i) }; };
  // the niche this blow will fill: the lowest free one of its column. A full column: over the wall, and it only knocks there
  B.niche = function (S, kind) { var i = W().free(S, kind), full = i < 0, q; if (full) i = 6 + 'SGF'.indexOf(kind); q = B.at(i); q.i = i; q.full = full; return q; };
  // it goes in, end first, and the wall says so
  B.put = function* (S, n, b, t, h, turns) { b.arc(n.x, n.y, t, h || 0, turns || 0); s('whoosh_f', 1.2, 0.5); yield t; B.seat(S, n, b); };
  B.seat = function (S, n, b) {
    var k = S.kit; if (b) { b.still(); b.x = n.x; b.y = n.y; }
    if (n.full) { s('nope', 0.8, 0.5); s('clank', 0.7, 0.8); if (b) { b.f = true; b.toss(rnd(-40, 40), -90, 9); } k.spark(n.x, n.y, 6, PI / 2, 2, 130, 23, 21); return; }
    if (b) b.on = false; if (!S.o.wall[n.i]) W().lay(S, n.i, n.side || 'p', n.x, n.y, 0.01); s('lock', 0.62, 1); s('clank', 0.5, 0.6); k.shake(2.4); k.ring(n.x, n.y, 26, 1, 0.2, 23, 3); k.spark(n.x, n.y, 12, PI / 2, 5, 170, 23, 21); k.puff(n.x - 8, -30, true, n.y + 10); k.puff(n.x + 8, 30, true, n.y + 10);
  };

  // the blow lands now; its bone comes when seat() says so
  function hits(c, S, d, n) { var w = S.o.wall, i = n.i, e = n.full ? 1 : w[i]; n.side = c.won || 'p'; if (!e) w[i] = n.side; land(c, S, d); if (!e) S.o.wall[i] = null; }
  B.take = function (S) { S.o.stock = M.max(1, S.o.stock - 1); };                // one less in his basket

  // ================================================================ bodies. in: 2: the sword is in its scabbard, s is the angle of the bone
  function clip(n, dur, o, his, yours) { o.quiet = true; G7.clip(n, dur, o); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  B.clip = clip;
  var E = { in: 2, l: 0, of: 1 }, HE = { l: 0, of: 1 }; function all(q, L) { return L.map(function (p) { return mix(q, p); }); } B.E = E; B.HE = HE; B.all = all;
  clip('bn_club', [150, 90, 50, 130, 260], { contact: 2, fast: 0.05, snap: [0.4, 0.3, 0, 0.5, 0] }, null, all(E, [
    { h: [-2, 10], n: [-3.4, 18.4], b: 0.8, f: [5, 0], g: [-7, 0], a: [-9, 25], e: 1, s: 168, o: [-7, 23], oe: 1, r: 10 }, { h: [0, 11], n: [0, 20.4], b: 1, f: [6, 0], g: [-7, 0], a: [-2, 32], e: 1, s: 118, o: [-1, 29], oe: 1, r: 4 },
    { h: [4, 8.4], n: [8.6, 15.4], b: -0.8, f: [10, 0], g: [-9, 0], a: [18, 17], s: 4, o: [15, 16], r: -14 }, { h: [4, 7.6], n: [9, 13.4], b: -1.2, f: [10, 0], g: [-9, 0], a: [16, 7], s: -38, o: [13, 8], r: -22 }, { h: [2, 9], n: [5, 17], b: -0.4, f: [9, 0], g: [-8, 0], a: [13, 10], s: -20, o: [9, 10], r: -4 }]));
  clip('bn_haul', [90, 130, 110, 200], { contact: 2, fast: 0.05, snap: [0.3, 0.6, 0, 0] }, null, all(E, [      // one foot against him, both hands on it, and out
    { h: [0, 11], n: [3, 19.4], f: [12, 10], g: [-5, 0], a: [12, 27], e: 1, s: 80, o: [9, 24], r: 14 }, { h: [-3, 10], n: [-2, 18], b: 1, f: [12, 11], g: [-6, 0], a: [10, 25], e: 1, s: 84, o: [8, 22], r: 18 },
    { h: [-6, 9], n: [-9, 16], b: 1.4, f: [10, 13], g: [-7, 0], a: [-3, 27], e: 1, s: 118, o: [-3, 23], r: 22 }, { h: [-3, 9.4], n: [-6, 17.4], b: 1, f: [5, 0], g: [-9, 0], a: [-9, 25], e: 1, s: 160, o: [-7, 22], r: 14 }]));
  clip('bn_hurl', [70, 190, 50, 120, 260], { contact: 2, fast: 0.04, snap: [0.3, 0.7, 0, 0.4, 0] }, null, all(E, [
    { h: [0, 9], n: [-1, 17.6], f: [6, 0], g: [-8, 0], a: [-2, 24], e: 1, s: 60, o: [9, 17], y: 60, t: -30, r: 4 }, { h: [-4, 8.6], n: [-6, 17], b: 1.2, f: [8, 0], g: [-10, 0], a: [-15, 24], e: 1, s: 8, o: [11, 23], fg: 1, y: 30, r: 8 },
    { h: [4, 9], n: [9, 16.6], b: -0.6, f: [12, 0], g: [-11, 1], a: [20, 21], e: 1, s: 0, o: [-5, 13], r: -8 }, { h: [5, 8], n: [11, 13.6], b: -1.4, f: [12, 0], g: [-12, 3], a: [18, 6], s: 0, o: [-7, 17], r: -20 }, { h: [3, 9], n: [6, 17], b: -0.4, f: [10, 0], g: [-9, 0], a: [9, 9], s: 0, o: [-3, 10], r: 0 }]));
  clip('bn_plant', [130, 80, 500], { contact: 1, fast: 0.05, snap: [0.5, 0, 0] }, null, all(E, [
    { h: [-1, 9], n: [2, 16.6], b: -0.6, f: [6, 0], g: [-7, 0], a: [9, 13], s: 40, o: [6, 11], r: -10 }, { h: [0, 6], n: [3, 14], b: -1, f: [8, 0], g: [-8, 0], a: [13, 13], s: 90, o: [12, 7], r: 12 }, { h: [-1, 5.6], n: [1, 13], b: -1, f: [8, 0], g: [-9, 0], a: [12.4, 12], s: 90, o: [12, 6], r: 20 }]));
  clip('bn_drum', [80, 70, 80, 70], { loop: true, fast: 0.03 }, null, all(E, [{ h: [0, 10], n: [3, 18.4], f: [6, 0], g: [-6, 0], a: [16, 24], e: 1, s: 20, o: [5, 14], r: 0 }, { h: [0, 10.4], n: [2, 19], f: [6, 0], g: [-6, 0], a: [6, 26], e: 1, s: 96, o: [12, 14], r: 4 }, { h: [0, 10], n: [3, 18.2], f: [6, 0], g: [-6, 0], a: [16, 11], s: -10, o: [5, 22], r: -6 }, { h: [0, 10.4], n: [2, 19], f: [6, 0], g: [-6, 0], a: [4, 16], s: 60, o: [12, 24], r: 0 }]));
  clip('bn_wait', [120, 700, 700], { loop: true, loopFrom: 1, fast: 0.05 }, null, all(E, [{ h: [0, 10.6], n: [1, 19.4], f: [5, 0], g: [-6, 0], a: [7, 28], e: 1, s: 104, o: [-2, 26], oe: 1, r: 4 }, { h: [-0.4, 10.8], n: [0, 19.8], f: [5, 0], g: [-6, 0], a: [6, 30], e: 1, s: 112, o: [-4, 28], oe: 1, r: 8 }, { h: [-0.4, 10.8], n: [0, 20], f: [5, 0], g: [-6, 0], a: [6, 30.4], e: 1, s: 114, o: [-4, 28.4], oe: 1, r: 8 }]));      // the beat that does not come
  clip('bn_hook', [90, 70, 110, 240], { contact: 1, fast: 0.04, snap: [0.4, 0, 0.5, 0] }, null, all(E, [{ h: [-1, 6], n: [3, 12.6], b: -1, f: [10, 0], g: [-7, 0], k: [1, 1], a: [4, 9], s: 40, o: [-6, 8], r: 6 }, { h: [2, 5], n: [8, 10.6], b: -1, f: [14, 0], g: [-8, 0], a: [20, 4], s: -4, o: [-5, 6], r: 10 }, { h: [-5, 5.6], n: [-5, 13.6], b: 0.6, f: [8, 0], g: [-10, 0], a: [2, 8], s: 14, o: [-8, 3], r: 14 }, { h: [-2, 9], n: [-2, 18], f: [6, 0], g: [-7, 0], a: [-6, 12], s: 100, o: [4, 9], r: 4 }]));
  clip('bn_open', [140, 320, 320], { loop: true, loopFrom: 1, fast: 0.12 }, null, all(E, [{ h: [0, 11], n: [0.6, 20], f: [4, 0], g: [-4, 0], a: [9, 13], o: [-7, 12], fg: 1, r: 0 }, { h: [0, 11.2], n: [0, 20.4], b: 0.3, f: [4, 0], g: [-4, 0], a: [15.4, 23], o: [-15, 23], oe: 1, fg: 1, r: 8 }, { h: [0, 10.8], n: [0, 20], b: 0.3, f: [5, 0], g: [-5, 0], a: [16, 19], o: [-15.6, 19], oe: 1, fg: 1, r: 12 }]));      // two empty hands
  clip('bn_up', [120, 700], { fast: 0.06 }, null, all(E, [{ h: [0, 10], n: [0.4, 19], f: [5, 0], g: [-5, 0], a: [8, 22], e: 1, s: 90, o: [5, 21], oe: 1, r: 14 }, { h: [0, 11.6], n: [0.4, 20.6], b: 0.6, f: [4, 0], g: [-4, 0], a: [6, 33], e: 1, s: 90, o: [2, 32], oe: 1, r: 24 }]));
  clip('bn_hang', [150, 170], { loop: true, fast: 0.06 }, [{ h: [1.4, 15], n: [0, 27], b: 0.4, f: [4, 2], g: [-2, 0], a: [2, 41], e: 1, s: 90, l: 0, o: [-6, 17], fg: 1, r: 14 }, { h: [-1.4, 15], n: [0.4, 27], b: -0.4, f: [0, 0], g: [-6, 2], a: [2, 41], e: 1, s: 90, l: 0, o: [-9, 20], fg: 1, r: -6 }],
    all(E, [{ h: [1, 11], n: [0.4, 20.6], b: 0.4, f: [3, 1.6], g: [-1, 0], a: [2, 33], e: 1, s: 0, o: [-2, 33], oe: 1, r: 12 }, { h: [-1, 11], n: [0.4, 20.6], b: -0.2, f: [0, 0], g: [-4, 1.6], a: [2, 33], e: 1, s: 0, o: [-2, 33], oe: 1, r: 0 }]));
  clip('bn_tug', [220, 160], { loop: true, fast: 0.07 }, [{ h: [-6, 12], n: [-5, 23], b: 0.8, f: [9, 0], g: [-7, 0], a: [12, 24], s: 0, l: 0, o: [10, 22], of: 1, r: 6 }, { h: [-3, 12.6], n: [0, 23.6], f: [9, 0], g: [-7, 0], a: [14, 24], s: 0, l: 0, o: [11, 22], of: 1, r: -8 }],
    all(E, [{ h: [-6, 7.6], n: [-6, 16], b: 0.8, f: [8, 0], g: [-6, 0], a: [9, 22.6], s: 0, o: [6, 21.4], r: 10 }, { h: [-3, 8.4], n: [-1, 17], f: [8, 0], g: [-6, 0], a: [11, 22.6], s: 0, o: [8, 21.4], r: -4 }]));
  clip('bn_build', [70, 80], { loop: true, fast: 0.03 }, [{ h: [0, 14], n: [4, 24], b: -0.6, f: [7, 0], g: [-8, 0], a: [10, 38], e: 1, s: 90, l: 0, o: [8, 34], of: 1, r: 0 }, { h: [1, 10], n: [7, 18], b: -1.4, f: [8, 0], g: [-8, 0], a: [14, 13], s: 90, l: 0, o: [13, 10], of: 1, r: -14 }],
    all(E, [{ h: [0, 10.6], n: [2, 19.4], f: [6, 0], g: [-6, 0], a: [8, 30], e: 1, s: 90, o: [6, 27], oe: 1, r: 6 }, { h: [1, 7.4], n: [6, 14], b: -1, f: [7, 0], g: [-7, 0], a: [13, 12], s: 90, o: [12, 8], r: -8 }]));
  clip('bn_face', [70, 90, 110, 400], { contact: 1, fast: 0.04, snap: [0.4, 0, 0, 0] }, [{ h: [2, 14], n: [10, 21], b: -0.6, f: [-2, 0], g: [-12, 0], a: [19, 18], s: 0, l: 0, o: [17, 24], of: 1, fg: 1, r: 4 }, { h: [4, 6], n: [15, 7], b: -0.4, f: [-10, 0], g: [-13, 2], a: [24, 1], s: 0, l: 0, o: [20, 12], of: 1, fg: 1, r: 10 }, { h: [3, 3.4], n: [14, 4.4], b: 0.4, f: [-14, 1], g: [-12, 8], a: [24, 1], s: 0, l: 0, o: [21, 1], of: 1, fg: 1, r: 14 }, { h: [2, 3], n: [12.6, 7.6], b: 0.8, f: [-15, 0], g: [-14, 1], a: [21, 1], s: 0, l: 0, o: [16, 1], of: 1, fg: 1, r: 30 }]);      // forward on to the mask
  clip('bn_look', [220, 900], { fast: 0.12 }, [{ h: [0, 16], n: [0.6, 27.4], f: [4, 0], g: [-4, 0], a: [6, 15], s: 250, o: [-4, 15], r: 10 }, { h: [0, 16], n: [-0.4, 27.4], b: 0.4, f: [4, 0], g: [-4, 0], a: [6, 14], s: 250, o: [-4, 14], r: 26 }], all(E, [{ h: [0, 11], n: [0.2, 20], f: [4, 0], g: [-4, 0], a: [6, 11], o: [-3, 10], r: 14 }, { h: [0, 11], n: [-0.4, 20], b: 0.4, f: [4, 0], g: [-4, 0], a: [6, 10], o: [-4, 10], r: 26 }]));

  // once round a bar and on, till the feet point ahead: the hanging body, turned about its hands
  (function () { var p = P7.bn_hang[1], L = [], i; for (i = 0; i < 10; i++) L.push(G7.turned(p, i * 45 - (i ? 0 : 20), [1.32, 1.42], 0, 32)); clip('bn_giant', [70, 60, 50, 45, 45, 45, 45, 45, 45, 40], { fast: 0.04 }, null, L); }());

  // ================================================================ small things
  function add(cell, id, who, flags, fn) { F.add('bones', cell, id, who, flags, function* (c, A, L, d, S) { list(S); var z = flags.indexOf('z') >= 0, old = S.settle; S.o.hush = z; if (z) S.settle = function* () { S.settle = old; S.over = 'p'; if (S.heap) { var f = S.st.front; S.st.front = function (g, ox, fy) { if (f) f.apply(this, arguments); if (S.heap) show(S.heap, g, ox, fy, true), show(S.heap, g, ox, fy, false); }; } }; try { yield* fn(c, A, L, d, S, S.kit); } finally { S.fx.bones = null; S.st.empty = false; S.o.hush = false; } }); }
  // after the last blow nobody goes back to his place: he is on his knees where he fell, and the end begins there
  function basket(a) { return { x: a.x + (a.flip ? 9 : -9), y: a.y - 46 }; }
  B.basket = basket;
  function crack(S, x, y, v) { var k = S.kit; s('crack', 0.7, v); s('clank', 0.6, v); s('clash_g', 0.5, v * 0.7); k.spark(x, y, 6 + v * 10 | 0, -PI / 2, 3, 220, 23, 21); S.kit.burst('shard', x, y, 4 + v * 6 | 0, -PI / 2, 3, 1.2); }
  function thud(S, x, v) { var k = S.kit; k.ring(x, 0, 30 + 28 * v, 0.22, 0.3, 11, 4); k.puff(x - 12, -80, true); k.puff(x + 12, 80, true); k.shake(2 + 3 * v); k.kick(0, 3 + 4 * v); s('land', 0.6, 1); s('stone', 0.5, 0.5 * v); }
  // hush: the wall may not call out the line before the stroke does
  // through his legs, to the other side of him. Comes back with the new direction
  function* through(S, A, L, d, dist) { var k = S.kit; k.play(A, 'slide', 0.3, 1, 4); A.trail = 0.12; shoot(S, A, L.x + d * (dist || 34), 0.24); s('whoosh_f', 0.8, 0.7); s('dash', 1.2, 0.5); for (var i = 0; i < 4; i++) { k.puff(A.x, -d * 40, false); yield 0.06; } A.flip = d > 0; return -d; }

  // you ended on his side: over him with you, while he gets up, and each is where he belongs
  function* home(S, clipL) {
    var k = S.kit, P = S.P, V = S.V; if (V.x > P.x + 20) return; H.ground(P, k); near(S, 1, 180); P.flip = true; k.play(P, 'leap', 0.1); s('leap', 1.1, 0.7); k.puff(P.x, 30, false); k.go(P, 152, 0.44, k.eLin); k.hop(P, 152, 62, 0.44); yield 0.1; k.play(P, 'flip', 0.32, 2, 5); k.play(V, clipL || 'rise', 0.24); yield 0.12; V.flip = false; k.play(V, 'walk'); k.go(V, 208, 0.42, k.eIO); yield 0.24; H.ground(P, k); P.flip = false; k.play(P, 'crouchland', 0.24, 2, 4); yield 0.18; V.flip = true; k.play(V, 'idle', 0.16); k.play(P, 'idle', 0.16);
  }

  // or he walks past, too proud to look, and you go under his arm the other way
  function* pass(S) {
    var k = S.kit, P = S.P, V = S.V; if (V.x > P.x + 20) return; H.ground(P, k); near(S, 1.05, 180); S.st.top = 'r'; k.play(V, 'rise', 0.2); yield 0.16; V.flip = false; k.play(V, 'walk'); k.go(V, 208, 0.52, k.eIO); P.flip = true; k.play(P, 'slide', 0.4, 1, 3); k.go(P, 152, 0.46, k.eIO); s('step', 0.7, 0.6); s('whoosh_f', 0.7, 0.4); k.puff(P.x, 40, false); yield 0.24; s('step', 0.6, 0.6); yield 0.22; P.flip = false; k.play(P, 'land', 0.2); yield 0.08; V.flip = true; k.play(V, 'idle', 0.16); k.play(P, 'idle', 0.2);
  }

  // ================================================================ STRIKE against his FEINT

  // His point goes past you. You go round him, set a foot in his back, pull the longest bone out of his basket, and hit him over the head with it
  add('S', 'robbed', 'p', 'h', function* (c, A, L, d, S, k) {
    var n = B.niche(S, 'S'), b, q;
    near(S, 1.1); k.play(L, 'tell_F', 0.16, 0, 3); k.play(A, 'tell_S', 0.14, 0, 1); yield 0.14; k.cut(L, 'thrust', 0.12); k.go(L, A.x + d * 36, 0.14, k.eIn); yield 0.05; yield* through(S, A, L, d, 26); d = -d; near(S, 1.1, (A.x + L.x) / 2); yield 0.03;
    q = basket(L); B.take(S); b = B.bone(S, q.x, q.y, { side: 'r', l: 42 }); k.play(A, 'bn_haul', 0.4); b.hold(A, 'a', 0.3); s('yank', 0.7, 0.8); s('clank', 0.9, 0.6); L.hurt = 0.2; yield 0.17; s('yank', 0.9, 0.9); L.hurt = 0.1; yield 0.1;      // it does not want to come
    k.play(L, 'stagger', 0.4, 0, 1); k.go(L, L.x + d * 14, 0.3, k.eOut); B.spill(S, q.x, q.y, 1, d, 170); s('clank', 0.6); k.shake(2); k.go(A, A.x - d * 4, 0.12); yield 0.18; near(S, 1.1, (A.x + L.x) / 2);
    k.play(A, 'bn_club', 0.2, 0, 1); A.trail = 0.2; k.hop(A, L.x - d * 30, 32, 0.32); s('leap', 0.9); yield 0.2; k.ts(0.4); yield 0.03; k.ts(1); k.cut(A, 'bn_club', 0.05); yield 0.08; H.ground(A, k); k.play(A, 'bn_club', 0.3, 2, 4);
    k.slash(A.x + d * 4, -28, 36, rad(d, 0.1), d, 9, 1, 1); hits(c, S, d, n); crack(S, L.x - d * 4, -48, 1); k.hold(0.09); b.side = 'p'; k.play(L, 'bn_face', 0.36); L.flip = d < 0; k.go(L, L.x - d * 4, 0.2, k.eOut); yield 0.05;      // it jumps out of your hands, off his skull of a mask, and up
    near(S, 1); b.arc(n.x, n.y, 0.36, 44, 4); s('whoosh_f', 1.3, 0.6); yield 0.1; thud(S, L.x + d * 12, 0.45); k.play(A, 'land', 0.2); yield 0.26; B.seat(S, n, b); k.play(A, 'stand', 0.2); A.flip = n.x < A.x; yield 0.08; yield* home(S);
  });

  // His lie is a bone, thrown at your face. You take it out of the air, turn once with it, and send it back. It goes through his scarf and into the wall, and he hangs there by it
  add('S', 'returned', 'p', '', function* (c, A, L, d, S, k) {
    var n = B.niche(S, 'S'), q = basket(L), b, e, y, i;
    near(S, 1.05); k.play(L, 'tell_F', 0.16, 0, 2); b = B.bone(S, q.x, q.y, { side: 'r' }); s('clank', 1.1, 0.5); yield 0.12; k.cut(L, 'thrust', 0.08); yield 0.07; b.arc(A.x + d * 15, -30, 0.2, 5, 3); s('whoosh_f', 0.9, 0.8);
    if (d * (n.x - L.x) < 0) { yield 0.05; b.arc(L.x + d * 38, -24, 0.24, 0, 3); d = yield* through(S, A, L, d, 52); k.play(A, 'catch', 0.1, 0, 1); } else { k.play(A, 'catch', 0.2, 0, 1); yield 0.2; }
    b.hold(A, 'o', 0.5); b.side = 'p'; s('clash_g', 1.3, 0.6); s('land', 1.4, 0.6); k.spark(b.x, b.y, 6, -PI / 2, 4, 140, 23, 21); k.hold(0.05); k.go(A, A.x - d * 8, 0.12, k.eOut); k.play(L, 'tell_G', 0.2, 0, 1); L.flip = d > 0; yield 0.1; near(S, 1.05, (A.x + L.x) / 2); if (M.abs(n.x - A.x) > 104) k.go(A, n.x - d * 104, 0.3, k.eIO);
    k.play(A, 'spin', 0.16); s('whoosh_s', 1.1, 0.7); b.hold(A, 'a', 0.5); yield 0.14; k.play(A, 'bn_hurl', 0.14, 1, 1); k.ts(0.5); yield 0.06; k.ts(1); k.cut(A, 'bn_hurl', 0.05); yield 0.05; k.play(A, 'bn_hurl', 0.4, 2, 4);
    e = n.x; y = M.min(0, n.y + 40); b.arc(L.x, -38, 0.05, 0, 0, 0); k.line(A.x + d * 16, -28, L.x, -38, 5, 0.2, 23); yield 0.05; hits(c, S, d, n); k.play(L, 'flung', 0.2, 0, 1); L.trail = 0.3; near(S, 1, (n.x + A.x) / 2); b.arc(n.x, n.y, 0.16, 0, 0, 0); s('final_blow', 1.3, 0.5); shoot(S, L, e, 0.16); soar(S, L, y, 0.16, 'lin'); yield 0.16;
    B.seat(S, n, null); b.x = n.x; b.y = n.y; s('crack', 0.6); k.halt(L); L.x = e; L.y = y; k.play(L, 'bn_hang'); L.flip = d > 0; k.play(A, 'stand', 0.2); for (i = 0; i < 3; i++) { yield 0.13; s('string', 0.7 + i * 0.2, 0.4); L.hurt = 0.04; }      // the cloth holds. Then it does not
    s('curtain', 1.6, 0.8); s('yank', 1.4, 0.5); k.play(L, 'fall', 0.2); k.lift(L, 0, 0.08 + M.sqrt(-y) * 0.022, k.eIn); yield 0.09 + M.sqrt(-y) * 0.022; b.on = false; H.ground(L, k); k.play(L, 'crouchland', 0.4, 1, 4); thud(S, L.x, 0.5); yield 0.2; yield* pass(S);
  });

  // ================================================================ GUARD against his STRIKE

  // You set a bone upright under his blow. It carries him. You step out from under it, look at it, and kick it away
  add('G', 'prop', 'p', 'h', function* (c, A, L, d, S, k) {
    var n = B.niche(S, 'G'), b, x, i;
    near(S, 1.1); b = B.bone(S, A.x + d * 13, -2, { l: 38 }); k.play(A, 'land', 0.12); k.play(L, 'tell_S', 0.24, 0, 3); s('clank', 1.2, 0.5); b.arc(A.x + d * 15, -20, 0.16, 12, 0, PI / 2 + PI); k.go(L, A.x + d * 58, 0.2, k.eIO); yield 0.16;      // off the floor, up from your foot
    k.play(A, 'bn_plant', 0.22); x = A.x + d * 17; k.play(L, 'leap', 0.1); s('leap', 0.6); k.hop(L, A.x + d * 41, 26, 0.24); yield 0.1; b.arc(x, -19, 0.06, 0, 0, PI / 2); k.cut(L, 'strike', 0.12); yield 0.14; H.ground(L, k); k.play(L, 'lock');
    crack(S, x, -40, 1); s('clang', 0.45); k.hold(0.09); k.shake(4); k.kick(0, 6); thud(S, x, 0.4); near(S, 1.4, x); for (i = 0; i < 3; i++) { L.hurt = 0.06; b.x = x + (i & 1 ? 1 : -1); s('crack', 1.1 + i * 0.16, 0.4); k.puff(x, d * (i & 1 ? 30 : -30), false); if (i === 0) { k.play(A, 'bn_open', 0.2, 0, 1); k.go(A, A.x - d * 7, 0.24, k.eIO); } yield 0.13; }      // it stands by itself
    k.play(A, 'bn_look', 0.24); s('tick', 0.7); yield 0.2; s('tick', 0.55); near(S, 1.15); k.cut(A, 'punt', 0.12); k.go(A, x - d * 17, 0.12, k.eIn); yield 0.12; b.x = x; b.arc(n.x, n.y, 0.3, 26, 5); s('whoosh_f', 0.9); crack(S, x, -6, 0.6);
    hits(c, S, -d, n); L.flip = d > 0; k.halt(L); k.play(L, 'bn_face', 0.3); k.go(L, L.x + d * 4, 0.1); k.go(A, A.x - d * 14, 0.2, k.eOut); near(S, 1.1, (A.x + L.x) / 2); yield 0.1; thud(S, L.x - d * 18, 0.5); k.hold(0.05); yield 0.2; B.seat(S, n, b); yield 0.06;      // nothing under it any more
    k.play(A, 'leap', 0.1); k.hop(A, L.x - d * 12, 16, 0.2, -8); yield 0.2; k.play(A, 'land', 0.1); L.hurt = 0.1; s('land', 0.8); s('hit', 0.8, 0.4); k.shake(2); yield 0.07; k.hop(A, L.x - d * 58, 26, 0.32); k.play(A, 'flip', 0.32, 1, 5); yield 0.32; k.play(L, 'kneel', 0.2, 0, 1); yield 0.16;
  });

  // Your back is at a niche. His blow goes in past you. You bolt it, and pull him down by the feet
  add('G', 'bolt', 'p', '', function* (c, A, L, d, S, k) {
    var n = B.niche(S, 'G'), y = n.i > 2 ? -W().SILL[M.floor(n.i / 3)] : 0, ly = M.min(0, n.y + 40), b, i, q;
    near(S, 1.05); k.play(A, 'dash', 0.1); A.flip = n.x < A.x; shoot(S, A, n.x - d * 6, 0.16, 'out'); yield 0.17; A.flip = d < 0; if (y < -8) { k.play(A, 'climb'); k.lift(A, y, 0.12 - y * 0.0014, k.eOut); s('step', 1.2); s('step', 1.5); yield 0.1 - y * 0.0014; }
    k.play(A, 'bn_wait', 0.1, 0, 0); k.play(L, 'leap', 0.12); s('leap', 0.7); shoot(S, L, n.x + d * 24, 0.27, 'in'); soar(S, L, ly, 0.24); L.trail = 0.3; yield 0.14; k.cut(L, 'strike', 0.12); yield 0.08; k.play(A, 'sway', 0.1, 0, 1); k.go(A, n.x - d * 25, 0.06); yield 0.05;
    crack(S, n.x, n.y, 1); s('stone', 0.4); k.hold(0.08); k.shake(4); k.halt(L); L.x = n.x + d * 11; L.y = ly; k.play(L, 'bn_hang'); near(S, 1.3, n.x); q = basket(L); b = B.bone(S, q.x, q.y, { side: 'r', a: PI / 2, l: 40 }); s('clank', 1.2, 0.6); b.arc(n.x, n.y + 5, 0.16, 8, 0, 0); k.play(A, 'bn_club', 0.16, 1, 3); yield 0.17;      // one out of his own basket, across it
    b.side = 'p'; s('lock', 0.8, 1); k.shake(1.5); k.spark(n.x, n.y + 5, 8, -PI / 2, 5, 130, 23, 21); for (i = 0; i < 3; i++) { yield 0.11; L.hurt = 0.05; k.go(L, n.x + d * (i & 1 ? 10 : 16), 0.08); b.a = i & 1 ? 0 : 0.13; s('yank', 0.7 + i * 0.12, 0.6); s('clank', 0.8 + i * 0.1, 0.4); }      // he pulls. It is shut
    if (y < -8) { k.play(A, 'fall', 0.1); soar(S, A, 0, 0.18, 'in'); yield 0.19; H.ground(A, k); } k.play(A, 'catch', 0.12, 0, 1); A.flip = d < 0; k.go(A, L.x - d * 20, 0.1); yield 0.12; s('tick', 0.6); k.play(A, 'bn_haul', 0.16, 1, 2); near(S, 1.05); yield 0.1;
    s('yank', 0.5); b.a = 0; hits(c, S, d, n); L.y = ly; k.play(L, 'slam', 0.16, 0, 0); k.lift(L, 0, 0.1 - ly * 0.0008, k.eIn); yield 0.1 - ly * 0.0008; H.ground(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 0.5); k.hold(0.04); b.y = n.y; B.seat(S, n, b); k.go(A, A.x - d * 20, 0.24, k.eOut); k.play(A, 'stand', 0.2); yield 0.42;
  });

  // ================================================================ FEINT against his GUARD

  // A bone thrown at his guard flies up from it. You run up over his shoulder after it, ram it into the wall, swing round it once, and come down on him with both heels
  add('F', 'swing', 'p', 'h', function* (c, A, L, d, S, k) {
    var n = B.niche(S, 'F'), b, q, i, u, e, w, up;
    near(S, 1.05); k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'bn_hurl', 0.18, 0, 1); b = B.bone(S, 0, 0, {}).hold(A, 'a', 0.5); s('clank', 1.3, 0.4); yield 0.18; k.cut(A, 'bn_hurl', 0.04); yield 0.04; b.arc(L.x - d * 14, -30, 0.09, 0, 1); s('whoosh_f', 1.1, 0.7); yield 0.09;
    crack(S, b.x, b.y, 0.5); s('clash_g', 1.1); up = n.y - 26; b.arc(n.x, up, 0.46, 14, 6); k.play(L, 'guard', 0.2, 1, 2); e = n.x > 190 ? -1 : n.x < 170 ? 1 : d; k.go(L, n.x + e * 66, 0.46, k.eIO); k.play(A, 'sprint'); k.go(A, L.x - d * 16, 0.14, k.eLin); yield 0.13;
    k.play(A, 'kickoff', 0.12, 0, 2); k.lift(A, -44, 0.1, k.eOut); s('step', 1.2); L.hurt = 0.08; k.play(L, 'sinking', 0.2); near(S, 1); yield 0.1; k.play(A, 'leap', 0.1); A.trail = 0.2; shoot(S, A, n.x, 0.24); soar(S, A, n.y + 40, 0.24); s('leap', 1.2); yield 0.25; k.halt(A);      // over him
    b.hold(A, 'a', 0.5); k.play(A, 'bn_up', 0.08, 1, 1); yield 0.05; b.still(); b.x = n.x; b.y = n.y; b.a = 0; w = n.full; B.seat(S, n, null); k.play(A, 'bn_hang'); e = H.sgn(L.x - n.x || -d); near(S, 1.05, (n.x + L.x) / 2); k.play(L, 'guard', 0.2, 1, 2); L.flip = e > 0; yield 0.1;
    A.x = A.px = n.x; A.y = n.y + 45; A.flip = e < 0; k.play(A, 'bn_giant'); A.trail = 0.5; s('whoosh_s', 0.8, 0.9); for (i = 0; i < 7; i++) { if (i === 3) { s('clank', 1.3, 0.5); k.pose(A, 'bn_giant', 5); yield 0.07; k.play(A, 'bn_giant', 0.3, 5, 9); } yield 0.06; } s('whoosh_s', 1.1, 0.8);      // once round it, as round a bar
    k.play(A, 'kickoff', 0.1, 2, 3); k.play(L, 'guard', 0.1, 2, 2); shoot(S, A, L.x - e * 24, 0.13, 'in'); soar(S, A, -34, 0.13, 'in'); s('whoosh_f', 0.6); yield 0.14; k.halt(A); b.on = false; e = H.sgn(L.x - A.x); d = e; hits(c, S, d, n); q = basket(L); B.spill(S, q.x, q.y, 5, d, 260); k.hold(0.09); k.play(L, 'slam', 0, 1); thud(S, L.x, 0.6);
    near(S, 1, 180); if (d > 0) { k.play(A, 'flip', 0.34, 1, 5); k.hop(A, M.max(110, L.x - 62), 12, 0.34); k.go(L, M.min(244, L.x + 14), 0.34, k.eOut); } else { e = M.max(168, L.x); k.play(A, 'flip', 0.4, 1, 5); k.go(L, e, 0.3, k.eOut); k.hop(A, e - 58, 20, 0.4); yield 0.06; }      // off him, and on the way you were going
    yield 0.36; H.ground(A, k); A.flip = L.x < A.x; k.play(A, 'crouchland', 0.24, 1, 3); if (w) s('nope', 0.6, 0.3); yield 0.2;
  });

  // Two bones on his guard, like on a drum. High, low, high, low. Where the last beat should come there is none, and he waits for it. You hook his heel
  add('F', 'drum', 'p', '', function* (c, A, L, d, S, k) {
    var n = B.niche(S, 'F'), a, b, i, q = basket(L), T = [0.17, 0.17, 0.11, 0.11, 0.17], hi;
    near(S, 1.15); a = B.bone(S, q.x, q.y, { side: 'r', l: 26 }); b = B.bone(S, q.x, q.y, { side: 'r', l: 26, f: false }); k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'dash', 0.1); k.go(A, L.x - d * 26, 0.12, k.eOut); s('clank', 1.4, 0.4); yield 0.12; a.hold(A, 'a', 0.12); b.hold(A, 'o', 0.12, 0.5); a.side = b.side = 'p'; k.play(A, 'land', 0.1); k.go(A, L.x - d * 37, 0.12); yield 0.12; near(S, 1.35);
    for (i = 0; i < 5; i++) { hi = i % 2 === 0; k.play(A, 'bn_drum', 0.08, hi ? 0 : 2, hi ? 0 : 2); yield 0.03; k.play(L, hi ? 'parry' : 'guard', 0.1, hi ? 1 : 0, hi ? 2 : 1); L.hurt = 0.03; k.spark(L.x - d * 17, hi ? -36 : -16, 5, d > 0 ? PI : 0, 2, 130, 23, 21); s('clash_g', hi ? 1.5 : 1.15, 0.7); s('clank', hi ? 1.7 : 1.2, 0.5); k.shake(0.8); yield T[i] - 0.03; k.play(A, 'bn_drum', 0.06, hi ? 1 : 3, hi ? 1 : 3); yield 0.03; }
    k.play(A, 'bn_wait'); s('silence', 1, 0.8); k.play(L, 'parry', 0.14, 1, 2); yield 0.26; L.hurt = 0.04; k.play(L, 'guard', 0.08, 0, 1); s('step', 1.7, 0.3); yield 0.16; L.hurt = 0.04; k.play(L, 'parry', 0.1, 1, 2); yield 0.22;      // now? now?
    k.play(A, 'bn_hook', 0.12, 0, 1); k.go(A, L.x - d * 32, 0.1); s('whoosh_s', 1, 0.7); yield 0.12; s('clank', 0.6); k.play(A, 'bn_hook', 0.3, 2, 3); k.go(A, A.x - d * 12, 0.16); hits(c, S, d, n); L.y = -4; k.play(L, 'swept', 0.12); k.hop(L, L.x - d * 6, 9, 0.2); near(S, 1); yield 0.08; b.arc(n.x, n.y, 0.4, 30, 6); yield 0.12;      // and over your shoulder with it
    H.ground(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 0.4); A.flip = d > 0; k.play(A, 'bn_look', 0.2, 0, 0); a.toss(-d * 40, -120, 9); yield 0.2; B.seat(S, n, b); s('tick', 1.4, 0.5); yield 0.2; A.flip = d < 0;      // you did not look
  });

  // ================================================================ THE SAME FROM BOTH. A wins

  // One bone, four hands. It goes to and fro. A foot in the belly ends it
  function* tug(c, A, L, d, S, k) {
    var n = B.niche(S, 'S'), b, m = (A.x + L.x) / 2, i, x, big = A === S.V, me = big ? S.P : S.V;
    near(S, 1.1, m); b = B.bone(S, S.V.x + (S.V.x > m ? 8 : -8), -56, { l: 44, side: 'r' }); b.arc(m, -96, 0.13, 10, 1); k.play(A, 'tell_S', 0.16, 0, 3); k.play(L, 'tell_S', 0.16, 0, 3); s('clank', 1.1, 0.6); yield 0.14; b.side = 'p'; b.arc(m, -34, 0.12, 0, 1.5, 0); k.cut(A, 'strike', 0.12); k.cut(L, 'strike', 0.12); k.go(A, m - d * 23, 0.12, k.eIn); k.go(L, m + d * 23, 0.12, k.eIn); yield 0.12;
    crack(S, m, -34, 1); H.clang(S, m, -34, 0.8); k.hold(0.06); s('silence', 1, 0.5); k.play(A, 'bn_tug'); k.play(L, 'bn_tug'); L.t = 200; b.l = 44; b.y = -31; near(S, 1.4, m); yield 0.12; x = [9, -13, 8, -10, 5];      // nobody lets go
    for (i = 0; i < 5; i++) { k.go(A, m - d * 23 + d * x[i], 0.12, k.eIO); k.go(L, m + d * 23 + d * x[i], 0.12, k.eIO); tw(b, 'x', m + d * x[i], 0.12, 'io'); tw(b, 'a', (i & 1 ? 0.16 : -0.16), 0.12); s('yank', 0.7 + i * 0.12, 0.6); s('crack', 1.4 + i * 0.1, 0.25); k.puff(L.x, d * 30, false); k.puff(A.x, -d * 30, false); yield 0.125 - i * 0.008; }
    k.play(A, 'kick', 0.2, 1, 2); yield 0.1; k.halt(L); L.x = L.px = A.x + d * (big ? 42 : 36); if (c.won) hits(c, S, d, n); else c.fire(); s('shove', 0.6); near(S, 1); k.play(L, 'launch', 0.3); k.hop(L, L.x + d * 34, 14, 0.32); L.land = 'tumble'; b.side = A === S.P ? 'p' : 'r'; b.hold(A, 'a', 0.5); k.play(A, 'stagger', 0.3, 0, 1); k.go(A, A.x - d * 14, 0.24, k.eOut); yield 0.18;
    if (!c.won) { b.toss(0, -160, 9); yield 0.3; return; } k.play(A, big ? 'spin' : 'bn_club', 0.16, 0, 2); yield 0.08; b.l = 40; yield* B.put(S, n, b, 0.24, 22, 3); k.play(A, 'stand', 0.2); yield 0.24; me.y = 0;
  }
  // Two who shut themselves in. Bone after bone goes up between them, faster and faster, till each has a fence. One of the fences falls on the other
  function* fences(c, A, L, d, S, k) {
    var n = B.niche(S, 'G'), m = (A.x + L.x) / 2, i, j, one = [], two = [], b, u, fa, x0;
    near(S, 1.1, m); k.play(A, 'guard', 0.12, 0, 1); k.play(L, 'guard', 0.12, 0, 1); k.go(A, m - d * 40, 0.2); k.go(L, m + d * 40, 0.2); yield 0.16; k.play(A, 'bn_build'); k.play(L, 'bn_build'); L.t = 70;
    for (i = 0; i < 10; i++) { j = i >> 1; u = i & 1 ? 1 : -1; b = B.bone(S, (u < 0 ? A : L).x, -46, { l: 34 + (j % 2) * 4, a: PI / 2 + 0.1 * u, side: (u < 0 ? A : L) === S.P ? 'p' : 'r', f: j < 3 }); b.arc(m + d * u * (5 + j * 5), -17 - (j % 2) * 2, 0.05, 0, 0, PI / 2 + (j % 3 - 1) * 0.07); (u < 0 ? one : two).push(b); s('clank', 0.7 + i * 0.09, 0.7); s('stone', 0.9 + i * 0.06, 0.4); k.puff(b.x1, 20 * u, false); k.shake(0.5 + i * 0.1); yield M.max(0.05, 0.15 - i * 0.011); }      // hammering
    s('silence', 1, 0.7); k.play(A, 'guard', 0.14, 0, 1); k.play(L, 'guard', 0.14, 0, 1); yield 0.22; k.play(A, 'press', 0.14, 0, 0); k.go(A, m - d * 26, 0.14, k.eIn); s('shove', 0.5); yield 0.14; near(S, 1.05);
    fa = { u: 0 }; tw(fa, 'u', 1, 0.24, 'in'); s('stone', 0.4); s('wheel_arm', 0.6, 0.7); one.concat(two).forEach(function (q) { q.x0 = q.x; q.h0 = q.l / 2; }); while (fa.u < 1) { one.concat(two).forEach(function (q) { var t = PI / 2 - d * fa.u * PI * 0.42; q.a = t; q.x = q.x0 + M.cos(t) * q.h0; q.y = -M.sin(t) * q.h0 - 1; }); yield 0.016; }      // his own fence, and yours behind it
    if (c.won) hits(c, S, d, n); else c.fire(); crack(S, L.x - d * 8, -26, 1); s('crack', 0.5); s('clank', 0.5); k.hold(0.08); one.concat(two).forEach(function (q, z) { if (z) q.toss(d * rnd(10, 90), -rnd(60, 210), rnd(-10, 10)); }); k.play(L, 'slam', 0, 1); k.go(L, L.x + d * 16, 0.3, k.eOut); thud(S, L.x, 0.8); k.play(A, 'bn_build', 0.1, 1, 1); yield 0.12;
    if (c.won) { b = one[0]; b.side = A === S.P ? 'p' : 'r'; k.play(A, 'uppercut', 0.2); yield* B.put(S, n, b, 0.28, 26, 4); } k.play(A, 'stand', 0.2); yield 0.26;
  }
  // Both throw up a bone, and both only pretend to look at the other. Up, for the only one that counts. The higher one stands on the head of the lower
  function* higher(c, A, L, d, S, k) {
    var n = B.niche(S, 'F'), m = (A.x + L.x) / 2, a, b, big = A === S.V, top = big ? 62 : 58, e;
    near(S, 1.1, m); k.play(A, 'tell_F', 0.18, 0, 3); k.play(L, 'tell_F', 0.18, 0, 3); a = B.bone(S, A.x, -30, { side: 'p' }); b = B.bone(S, L.x, -30, { side: 'r' }); a.hold(S.P, 'o', 0.5); b.hold(S.V, 'o', 0.5); yield 0.22; k.play(A, 'uppercut', 0.18, 0, 2); k.play(L, 'uppercut', 0.18, 0, 2); yield 0.07; s('whoosh_s', 1.1, 0.8);
    near(S, 1, m); a.arc(m - 4, -66, 0.2, 10, 2); b.arc(m + 4, -66, 0.2, 10, 2); yield 0.2; crack(S, m, -66, 0.7); s('clash', 1.3, 0.6); (big ? a : b).toss(d * 60, -60, 12); a = big ? b : a; a.arc(m + d * 6, -112, 0.26, 0, 3); k.play(A, 'bn_look', 0.12, 0, 1); k.play(L, 'bn_look', 0.12, 0, 1); s('tick', 0.8); yield 0.16;      // they meet, and one goes on up
    s('leap', 0.9); s('leap', 1.1); k.play(L, 'leap', 0.1); k.play(A, 'leap', 0.1); k.puff(A.x, 0, true); k.puff(L.x, 0, true); k.go(L, m + d * 12, 0.24, k.eLin); k.lift(L, -30, 0.24, k.eOut); k.go(A, m - d * 12, 0.2, k.eLin); k.lift(A, -34, 0.2, k.eOut); yield 0.14; k.play(L, 'bn_up', 0.1, 0, 1); yield 0.09; k.play(A, 'kickoff', 0.1, 1, 3); shoot(S, A, L.x, 0.1); soar(S, A, L.y - top, 0.1); yield 0.11;
    if (c.won) hits(c, S, d, n); else c.fire(); L.y = -30; k.halt(L); s('step', 0.7); s('land', 1.2); k.hold(0.06); k.play(L, 'undone', 0.2, 0, 1); k.lift(L, 0, 0.22, k.eIn); a.still(); k.play(A, 'bn_up', 0.1, 0, 1); k.lift(A, A.y - 12, 0.14); yield 0.12; a.hold(A, 'a', 0.5); a.side = big ? 'r' : 'p'; yield 0.1; H.ground(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 0.4);      // on his head, and up from it
    if (!c.won) { a.toss(0, -40, 5); k.lift(A, 0, 0.24, k.eIn); yield 0.26; return; } k.play(A, 'spin', 0.16); yield* B.put(S, n, a, 0.2, 6, 2); k.play(A, 'fall', 0.2); e = L.x - d * 58; e = e < 84 ? 84 : e > 276 ? 276 : e; shoot(S, A, e, 0.28); soar(S, A, 0, 0.28, 'in'); yield 0.29; H.ground(A, k); k.play(A, 'crouchland', 0.3, 1, 3); k.puff(A.x, 0, true); yield 0.26;
  }

  // ================================================================ THE THIRD. The line answers

  function wouldBe(S, n) {      // before it has landed: the line that will stand
    var w = (S.o.wall || []).slice(), A = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], i; if (!n.full) w[n.i] = 'p'; for (i = 0; i < 8; i++) if (A[i].indexOf(n.i) >= 0 && A[i].every(function (j) { return w[j] === 'p'; })) { w = A[i].filter(function (j) { return j !== n.i; }); w.push(n.i); return w; } w = [0, 3, 6].map(function (j) { return j + n.i % 3; }).filter(function (j) { return j !== n.i; }); w.push(n.i); w.none = true; return w;      // his health ends it, not a line: through the column
  }
  function shout(S, q, sec) { if (S.o.wall[q] === 'p') B.flash(S, q, sec); }
  // a torn white square: a niche that shouts
  B.flash = function (S, i, sec) { var p = B.at(i), q = { k: 1 }, w = 18, h = 16; tw(q, 'k', 0, sec || 0.5, 'in'); S.fx.back.push(function (g, ox, fy) { if (q.k <= 0) return; var v = R.Grit.beat() % 3, m = tones(), y, l, r; for (y = -h; y < h; y += 2) { l = K.h(y >> 1, v, 71) * 5; r = K.h(y >> 1, v, 72) * 5; if (K.h(y >> 1, v, 73) > q.k * 1.6) continue; rect(g, m[6], p.x - ox - w - l, fy + p.y + y, w * 2 + l + r, 2); } B.draw(g, p.x - ox, fy + p.y, 0.84, 41, 'p'); }); return q; };
  // the stroke of the brush through all three, from beyond the wall to beyond it
  function stroke(S, q) {
    var Z = { u: 0, w: 1 }, x0, y0, x1, y1, L, p = q.slice().sort(function (m, n) { return m % 3 - n % 3 || m - n; }); Z.i = p; p = p.map(B.at); L = M.hypot(p[2].x - p[0].x, p[2].y - p[0].y) || 1; x0 = p[0].x - (p[2].x - p[0].x) / L * 90; y0 = p[0].y - (p[2].y - p[0].y) / L * 90; x1 = p[2].x + (p[2].x - p[0].x) / L * 90; y1 = p[2].y + (p[2].y - p[0].y) / L * 90; Z.a = p;
    S.fx.front.push(function (g, ox, fy) {      // six strands of one brush; each runs dry where it likes
      var i, t, n = 110, v = R.Grit.beat() % 3, m = tones(), h, X, Y, j, q, o, flat = M.abs(x1 - x0) > M.abs(y1 - y0); if (Z.w <= 0) return;
      for (j = -1; j < 6; j++) for (i = 0; i < n * Z.u; i++) { t = i / n; q = Z.w * (0.5 + 0.5 * M.sin(PI * t)); X = x0 + (x1 - x0) * t - ox; Y = y0 + (y1 - y0) * t + fy; if (j < 0) { h = q * (25 + 6 * K.h(i >> 1, v, 81)) + 3; o = -h / 2; } else { if (K.h(i >> 3, j + v * 9, 82) < (j === 0 || j === 5 ? 0.45 : 0.1)) continue; h = q * 5; o = (j - 3) * q * 4.4 + (K.h(i >> 2, j, 84) - 0.5) * 2; } rect(g, j < 0 ? INK : m[K.h(i >> 4, j, 83) < 0.2 ? 5 : 6], flat ? X : X + o, flat ? Y + o : Y, flat ? 4 : h, flat ? h : 4); }
    }); return Z;
  }
  // his bones come out of the wall, and what stands behind them
  function empties(S) { for (var p = 0; p < 9; p++) if (S.o.wall[p] === 'r') W().loose(S, p, (p % 3 - 1) * 60); S.o.stock = 0; S.o.dust = 0.7; tw(S.o, 'crack', 1, 0.4, 'out'); }
  // one, two, three; the stroke; and the wall lets go of what it holds. how: 'pin' he hangs in the niche and slides down, 'stand' he sinks where he stands, 'bury' it comes down on him
  // Only a line may flash. When his health ends it, the crack runs up from the one bone, and that is all
  function* answer(c, S, A, L, d, n, how) {
    var k = S.kit, q = wouldBe(S, n), i, Z, p, x, pin = how === 'pin', b; S.o.line = null; s('silence', 1, 0.6); near(S, 1, 180);
    if (M.abs(A.x - L.x) < 60) k.go(A, L.x + (A.x < L.x ? -64 : 64), 0.3, k.eIO);
    if (q.none) { for (i = 0; i < 3; i++) { s('crack', 0.5 + i * 0.14, 0.7 + i * 0.15); H.stone(S, n.x, n.y - i * 30, 6, i & 1 ? 1 : -1); k.shake(1 + i); yield 0.14; } }
    else { for (i = 0; i < 3; i++) { shout(S, q[i], 1.1 - i * 0.15); s('bell', 0.7 + i * 0.2, 0.7); s('stone', 0.6 + i * 0.1, 0.7); k.shake(1 + i); yield 0.17; } Z = stroke(S, q); S.o.line = Z.i; s('screen_cut', 0.5, 0.9); s('cut_big', 0.4); tw(Z, 'u', 1, 0.07, 'lin'); yield 0.07; }
    c.pow = 1.18; x = L.y; hits(c, S, d, n); if (S.o.line) S.o.hush = false; if (pin) { L.y = x; L.airborne = true; } s('final_blow', 0.6, 0.8); s('door_burst', 0.6); k.hold(0.16); k.shake(6); if (Z) tw(Z, 'w', 0, 0.34, 'in'); empties(S); L.white = 40;
    if (pin) k.play(L, 'gutted', 0.3, 1, 2); else if (how === 'bury') { k.play(L, 'crouchland', 0.3, 0, 1); } else k.play(L, 'stagger', 0.7);
    for (p = 0; p < 9; p++) {
      i = q[p % 3]; x = B.at(q.none ? n.i : i); s('stone', 0.4 + p * 0.07, 0.8); s('clank', 0.7 + p * 0.08, 0.5); H.stone(S, x.x, x.y, 5, p & 1 ? 1 : -1); k.shake(3);
      if (how === 'bury') { for (i = 0; i < 2; i++) { b = B.bone(S, L.x + rnd(-14, 14), -140 - i * 22, { l: 30 + p % 3 * 4, side: 'r', a: rnd(0, 3), f: p % 3 > 0 }); S.heap = S.heap || []; S.heap.push(b); b.arc(L.x + (K.h(p, i, 9) - 0.5) * 52, -3 - p * 1.5, 0.16, 0, 1, rnd(-0.5, 0.5)); } L.hurt = 0.06; }      // to the waist
      yield 0.055;
    }
    if (pin) { L.airborne = true; tw(L, 'y', 0, 0.7, 'in'); for (i = 0; i < 5; i++) { yield 0.14; k.puff(L.x, i & 1 ? 30 : -30, false); s('stone', 0.9 - i * 0.08, 0.4); } H.ground(L, k); k.play(L, 'kneel', 0.24); s('land', 0.7, 0.6); k.play(A, 'stand', 0.3); yield 0.3; }      // down the wall, as slow as dust
    else { k.play(L, 'kneel', how === 'bury' ? 0.3 : 0.5); s('land', 0.7, 0.7); k.play(A, 'stand', 0.3); yield 0.5; }
  }

  // The bone is a lance. He is on the end of it, over the floor, up the wall, and into the third niche with him
  add('S', 'lance', 'p', 'hz', function* (c, A, L, d, S, k) {
    var n = B.niche(S, 'S'), b, y = M.min(0, n.y + 32), q = basket(L);
    near(S, 1.05); k.play(L, 'tell_F', 0.14, 0, 3); yield 0.1; k.cut(L, 'thrust', 0.1); k.go(L, L.x - d * 12, 0.12, k.eIn); yield 0.08; if (d * (n.x - L.x) < 14) d = yield* through(S, A, L, d, 40); else { k.play(A, 'sway', 0.14, 0, 1); k.go(A, A.x - d * 16, 0.16); yield 0.14; }
    q = basket(L); b = B.bone(S, q.x, q.y, { side: 'r', l: 44 }); b.arc(A.x, -24, 0.16, 16, 2, 0); s('clank', 0.8); k.play(A, 'catch', 0.16, 0, 1); k.play(L, 'tell_G', 0.2, 0, 1); L.flip = d > 0; yield 0.17; b.side = 'p'; b.hold(A, 'a', 0.3); s('lock', 1.2, 0.6); k.play(A, 'bn_hurl', 0.2, 1, 1); k.go(A, A.x - d * 16, 0.2, k.eOut); yield 0.22;
    k.play(A, 'bn_hurl', 0.1, 2, 2); s('dash', 0.6); shoot(S, A, L.x - d * 34, 0.12, 'in'); yield 0.13; s('hit', 0.6); s('deathblow', 0.7, 0.6); k.hold(0.12); L.white = 30; k.spark(L.x, -30, 14, d > 0 ? PI : 0, 1.4, 240, 23, 21); k.play(L, 'gutted', 0.14, 0, 1);      // he folds over the end of it
    shoot(S, L, n.x - d * 2, 0.36, 'io'); shoot(S, A, n.x - d * 36, 0.36, 'io'); soar(S, L, y, 0.36, 'io'); soar(S, A, y - 4, 0.36, 'io'); L.trail = 0.2; s('whoosh_s', 0.5); near(S, 1); yield 0.36; k.halt(L); k.halt(A);
    B.seat(S, n, b); s('stone', 0.35); s('slam', 0.6, 0.8); k.kick(d * 7, 0); k.shake(6); k.hold(0.12); k.play(L, 'slamwall', 0.1, 0, 1); k.play(A, 'flip', 0.36, 1, 5); shoot(S, A, n.x - d * 76, 0.36); soar(S, A, 0, 0.36, 'in'); yield 0.37; H.ground(A, k); k.play(A, 'land', 0.2); k.play(L, 'bn_hang'); yield* answer(c, S, A, L, d, n, 'pin');
  });

  // You hold it at the niche like a nail. He swings with all he has, you are gone, and he has laid your third bone himself
  add('G', 'nail', 'p', 'hz', function* (c, A, L, d, S, k) {
    var n = B.niche(S, 'G'), b = B.bone(S, A.x + d * 10, -3, { l: 40 }), y = M.min(0, n.y + 30), i;
    near(S, 1.05); k.play(A, 'land', 0.1); b.arc(A.x + d * 8, -22, 0.12, 6, 1); s('clank', 1.2, 0.6); k.play(L, 'tell_S', 0.3, 0, 2); k.go(L, n.x + d * 62, 0.3, k.eOut); yield 0.12; b.hold(A, 'o', 0.7, 0); k.play(A, 'leap', 0.1); A.flip = d < 0; k.go(A, n.x - d * 14, 0.26, k.eOut); k.lift(A, y, 0.26, k.eOut); s('leap', 1); yield 0.26; k.halt(A); k.play(A, 'bn_plant', 0.16); b.still(); b.x = n.x + d * 6; b.y = n.y - 2; b.a = d > 0 ? 0.32 : PI - 0.32;      // here. Hit it
    near(S, 1.25, n.x + d * 14); s('tick', 0.7); yield 0.3; s('tick', 0.55); k.play(L, 'leap', 0.12); s('leap', 0.5); L.trail = 0.5; k.go(L, n.x + d * 34, 0.34, k.eIn); k.lift(L, M.min(-14, n.y + 38), 0.34, k.eOut); near(S, 1.1, n.x); yield 0.2; k.pose(L, 'tell_S', 3); k.ts(0.35); yield 0.05; k.ts(1); k.cut(L, 'strike', 0.08); k.play(A, 'fall', 0.1); k.go(A, A.x - d * 14, 0.1); k.lift(A, 0, 0.26, k.eIn); yield 0.08;
    H.clang(S, n.x + d * 6, n.y, 1.3); B.seat(S, n, b); s('big_bell', 0.7, 0.9); s('stone', 0.3); k.shake(7); k.hold(0.18); k.halt(L); yield 0.16; H.ground(A, k); k.play(A, 'crouchland', 0.4, 1, 3); k.play(L, 'fall', 0.2); k.lift(L, 0, 0.24, k.eIn); yield 0.25; H.ground(L, k); k.play(L, 'bn_look'); L.flip = d > 0; k.play(A, 'bn_open', 0.3); k.go(A, A.x - d * 14, 0.3); s('silence', 1, 1); s('tick', 0.5); yield 0.55;      // he looks at what he has done
    yield* answer(c, S, A, L, d, n, 'stand');
  });

  // You show him two empty hands. He guards them. The bone went up long ago, and now it comes down, behind him
  add('F', 'emptyhands', 'p', 'hz', function* (c, A, L, d, S, k) {
    var n = B.niche(S, 'F'), b = B.bone(S, 0, 0, { f: false }).hold(A, 'a', 0.5), i;
    near(S, 1.1); k.play(A, 'bn_hurl', 0.2, 0, 1); k.play(L, 'guard', 0.2, 0, 1); yield 0.2; k.play(L, 'guard', 0.2, 1, 2); k.play(A, 'bn_up', 0.1, 0, 1); yield 0.05; b.arc(n.x - d * 20, -330, 0.4, 0, 5); s('whoosh_f', 0.8, 0.5); yield 0.1; k.play(A, 'bn_open'); s('silence', 1, 1); near(S, 1.35, (A.x + L.x) / 2); k.go(A, A.x + d * 6, 0.4, k.eIO); yield 0.36;      // nothing. Look
    k.play(L, 'parry', 0.2, 0, 1); k.go(L, L.x + d * 5, 0.2); s('tick', 0.6); yield 0.24; L.flip = d < 0; s('step', 1.4, 0.3); k.play(L, 'guard', 0.2, 0, 1); yield 0.22; L.flip = d > 0; s('step', 1.5, 0.3); k.play(L, 'stand', 0.24); s('tick', 0.5); yield 0.34;      // not there. Not there
    near(S, 1, 180); b.x = n.x; b.y = -300; b.arc(n.x, n.y, 0.42, 0, 5); s('whoosh_s', 1.3, 0.4); yield 0.42; B.seat(S, n, b); s('lock', 0.5); yield 0.3; k.play(L, 'bn_look'); L.flip = n.x < L.x; s('tick', 0.45); yield 0.3; yield* answer(c, S, A, L, d, n, 'bury');
  });

  // the same from both may end it too
  function ends(fn, kind) { return function* (c, A, L, d, S, k) {
    var n = B.niche(S, kind), q = wouldBe(S, n), i, Z; yield* fn(c, A, L, d, S, k); near(S, 1, 180); if (L.x > 232 || L.x < 128) k.go(L, L.x > 232 ? 232 : 128, 0.3, k.eOut);
    if (!q.none) { for (i = 0; i < 3; i++) { shout(S, q[i], 0.9); s('bell', 0.7 + i * 0.2, 0.7); k.shake(1 + i); yield 0.15; } Z = stroke(S, q); S.o.line = Z.i; S.o.hush = false; tw(Z, 'u', 1, 0.07, 'lin'); s('screen_cut', 0.5, 0.9); }
    s('door_burst', 0.6); k.shake(6); yield 0.1; L.white = 40; k.hold(0.12); k.play(L, 'slam', 0, 1); if (Z) tw(Z, 'w', 0, 0.3, 'in'); empties(S); for (i = 0; i < 9; i++) { H.stone(S, B.at(i).x, B.at(i).y, 4, i & 1 ? 1 : -1); s('stone', 0.4 + i * 0.05, 0.6); yield 0.04; } yield 0.4;
  }; }
  // what the end of the last fight took from him, he has again
  (function () { var q = F.rooms.bones, old = q && q.start; F.on('bones', { start: function (S, FT) { S.V.bare = S.V.nofan = false; S.bd = S.heap = null; if (old) old(S, FT); } }); }());
  [['SS', 'tug', tug], ['GG', 'fences', fences], ['FF', 'higher', higher]].forEach(function (q) { add(q[0], q[1], 'x', '', q[2]); add(q[0], q[1] + '_last', 'p', 'hz', ends(q[2], q[0][0])); });
})(globalThis.RIVAL = globalThis.RIVAL || {});
