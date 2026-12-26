// SHOW ME MY RIVAL 2.0 - the Weigh House: what YOU land on him. He is heavy and stays where he is; you are light, and the balance is your ladder, your swing and your sling.
//   S beamrun, ownweight (h)    G swing, hooked (h)    F toss, pointer (h)    ties SS level, GG seesaw, FF twoweights    the last ones: S himself, G quiet, F feather
// d: the way from you to him. Your pan hangs at X - d * 56, his at X + d * 56 (R.Scales, scales_place.js). + in B.to and B.swing is always his pan going down.
(function (R) {
  'use strict';
  if (!R.Fort || !R.Scales || !R.Scales.clip) return;      // scales_deeds.js has the small tools
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, B = R.Scales, X = 180, G7 = R.Rig7, V7 = G7.POSE.rival, P7 = G7.POSE.player, INK = R.Pal.R7.night[0], BONE = R.Pal.R7.bone[5], sfx = B.sfx, rad = H.rad;
  var co = B.co, put = B.put, fly = B.fly, clip = B.clip, mix = B.mix, bare = B.bare;
  function flat(k, a) { k.halt(a); R.Engine.tween(a, 'x', a.x, 0); R.Engine.tween(a, 'y', 0, 0); a.y = 0; a.airborne = false; a.land = ''; }
  function thud(S, x, v) { var k = S.kit; k.ring(x, 0, 26 + 26 * v, 0.22, 0.3, 11, 4); k.scar(x - 14, 28, 1); k.puff(x - 12, -80, true); k.puff(x + 12, 80, true); k.shake(2 + 3 * v); k.kick(0, 3 + 4 * v); sfx('land', 0.6, 1); }
  function tilt(S, v, t) { co(B.to(S, v, t)); }
  function load(S, w, x, y, t) { B.send(S, 'p', w, x, y, t); }
  function near(S, z) { H.near(S, z, X); }
  function lies(S, c) { var s0 = S.settle; c.quick = true; S.over = 'p'; S.settle = function* () { S.settle = s0; }; }      // after a last blow he stays where he is
  // the last weight. If it makes seven the pan goes to the floor, the pointer strikes, the bell (B.drop does that). If he only ran out of health, the pan is as full as it is, or tips out, and there is no bell
  function* seven(S, w, x, y, t) { yield* B.drop(S, 'p', w, x, y, t); if (S.o.panP !== 7) { yield 0.25; B.real(S, 0.5); } }
  function add(cell, id, who, flags, fn) {
    F.add('scales', cell, id, who, flags, function* (c, A, L, d, S) {
      var o = S.o, off = [], ok = {}; ok.ride = function (a, s, dx) { var f = B.ride(S, a, s, dx); off.push(f); return f; };
      try { yield* fn(c, A, L, d, S, S.kit, o, ok); if (!c.done) c.fire(); if (flags.indexOf('z') >= 0) lies(S, c); } finally {
        off.forEach(function (f) { f(); }); o.fly = null; S.st.rise = 0; S.V.bare = false; A.over = L.over = false; ['swP', 'swR'].forEach(function (n) { if (o[n]) R.Engine.tween(o, n, 0, 0.5, 'io'); }); if (flags.indexOf('z') < 0) { if (A.y < 0) S.kit.lift(A, 0, 0.12); if (L.y < 0) S.kit.lift(L, 0, 0.12); }
      }
    });
  }

  // he hangs by both hands, and his feet look for the floor
  clip('sy_hang', [110, 110, 110, 110], { loop: true, fast: 0.06, rise: 0.4 }, [[8, 5, -5, 1], [2, 1, 3, 6], [-6, 2, 8, 6], [2, 6, 1, 1]].map(function (q, i) { return { h: [i & 1 ? 1 : -1, 15], n: [0, 27], b: 0.4, f: [q[0], q[1]], g: [q[2], q[3]], k: [1, 1], a: [2, 40], e: 1, l: 0, s: 90, o: [-3, 38], oe: 1, of: 1, r: i & 1 ? 14 : -16 }; }));

  // you on the pointer: hung out behind, pulled up small, out in front
  clip('sy_swing', [120, 120, 120, 120], { fast: 0.06 }, null, [{ h: [-1, 11], n: [-0.6, 20], f: [1, 3], g: [-4, 2], a: [3, 31.6], o: [-2, 31], r: 10 }, { h: [-4, 13], n: [-1, 20], b: -0.6, f: [-9, 5], g: [-12, 7], a: [3, 31.6], o: [-2, 31], r: 4 }, { h: [2, 14], n: [0, 21], b: -1, f: [9, 15], g: [6, 12], a: [3, 31.6], o: [-2, 31], r: -10 }, { h: [4, 14], n: [0, 21], b: 1, f: [14, 17], g: [12, 13], a: [3, 31.6], o: [-2, 31], r: 6 }].map(function (p) { p.oe = p.e = p.of = 1; return bare(p); }));
  var S7 = V7.stand[0], Q7 = P7.stand[0];
  // the head goes back, and back
  clip('sy_up', [160, 500], { fast: 0.1 }, [mix(S7, { r: 26 }), mix(S7, { n: [-3, 27], b: 1.6, r: 50 })], [mix(Q7, { r: 26 }), mix(Q7, { n: [-2.6, 19.6], b: 1.4, r: 50 })]);
  clip('sy_carry', [150, 150, 150, 150], { loop: true, fast: 0.12 }, null, P7.walk.filter(function (p, i) { return i % 3 < 2; }).map(function (p) { return mix(p, bare({ a: [9.6, 11], o: [9, 10], of: 1, b: 0.8, r: -8 })); }));
  clip('sy_set', [260, 500], { fast: 0.2 }, null, [bare({ h: [-3, 7], n: [4, 14.6], b: -1.6, f: [6, 0], g: [-8, 0], a: [10, 5], o: [9, 5], of: 1, r: -26 }), bare({ h: [-3, 7], n: [3.4, 15], b: -1.4, f: [6, 0], g: [-8, 0], a: [8, 8], o: [7, 8], of: 1, r: -18 })]);
  clip('sy_shelf', [160, 500], { fast: 0.14 }, null, [mix(Q7, bare({ h: [0, 11], n: [2, 20], o: [12, 20], of: 1, r: 4 })), mix(Q7, bare({ h: [1, 12.4], n: [2, 22], o: [13, 29], of: 1, r: 18 }))]);
  clip('sy_flick', [260, 100, 60, 400], { fast: 0.06 }, null, [mix(Q7, { o: [9, 16], of: 1, r: -16 }), mix(Q7, { o: [8.4, 14.6], of: 1, r: -18 }), mix(Q7, { o: [7, 24], oe: 1, of: 1, fg: 1, r: 14 }), mix(Q7, { o: [6, 25], oe: 1, of: 1, fg: 1, r: 20 })]);

  // ================================================================ STRIKE against his FEINT

  // Up your own chain, over the whole beam while it sinks to his side, and down on him from its end
  add('S', 'beamrun', 'p', '', function* (c, A, L, d, S, k, o, z) {
    var w = { u: -0.96, on: false }, f, p, n; near(S, 1.1); k.play(L, 'tell_F', 0.14, 0, 3); k.play(A, 'tell_S', 0.12, 0, 2); yield 0.12; k.cut(L, 'thrust', 0.13); k.go(L, X + d * 6, 0.15, k.eIn); yield 0.05;
    p = B.pan(S, 'p'); k.play(A, 'leap', 0.08); A.trail = 0.3; fly(k, A, p.x + d * 4, p.y, 0.15, k.eOut); sfx('leap', 1.1); near(S, 1); yield 0.15; f = z.ride(A, 'p', d * 2); B.swing(S, -0.7); sfx('clank', 1, 0.6); k.play(A, 'crouchland', 0.1, 1, 2); k.line(L.x, -25, p.x + d * 14, -25, 2, 0.12); yield 0.08;
    f(); A.flip = d > 0; tilt(S, 0.85, 0.5); k.play(A, 'wallrun'); p = B.on(S, -d * 0.96); fly(k, A, p.x, p.y + 6, 0.2, k.eLin); for (n = 0; n < 4; n++) { sfx('clank', 1.3 + n * 0.15, 0.4); k.spark(A.x - d * 6, A.y, 3, PI / 2, 1.4, 110, 23, 20); yield 0.05; }
    w.on = true; A.flip = d < 0; k.play(A, 'sprint'); k.play(L, 'tell_G', 0.4, 0, 2); L.flip = d < 0; S.fx.hook = function () { if (w.on) { var q = B.on(S, w.u * d); put(A, q.x, q.y); } };      // he looks into your empty pan
    R.Engine.tween(w, 'u', 0.62, 0.42, 'in'); for (n = 0; n < 5; n++) { yield 0.084; sfx('step', 1.5 + n * 0.1, 0.8); sfx('clank', 0.9 + n * 0.1, 0.35); k.spark(A.x, A.y, 4, rad(d, -2.4), 0.8, 150, 23, 21); }
    w.on = false; S.fx.hook = null; L.flip = d > 0; k.play(L, 'stagger', 0.3, 0, 1); k.play(A, 'aerial', 0.12, 0, 2); A.flip = d > 0; fly(k, A, L.x + d * 44, -122, 0.13, k.eOut); sfx('leap', 0.8); yield 0.13;
    k.ts(0.25); yield 0.03; k.ts(1); k.cut(A, 'aerial', 0.1); fly(k, A, L.x + d * 42, -8, 0.1, k.eIn); yield 0.1; flat(k, A); k.line(A.x + d * 8, -118, L.x - d * 6, -4, 7, 0.2); k.slash(L.x + d * 8, -30, 38, rad(-d, 0.5), -d, 10, 1, 1);
    H.land(c, S, -d); sfx('cut_big', 0.9, 0.8); k.hold(0.06); load(S, 3, L.x, -50, 0.4); thud(S, L.x, 0.6); k.play(A, 'crouchland', 0.36, 1, 4); L.flip = d > 0; k.play(L, 'launch', 0.24, 0, 3); fly(k, L, X - d * 8, -20, 0.14, k.eOut); yield 0.14; k.play(L, 'slam', 0.4, 0, 3); fly(k, L, X - d * 22, 0, 0.13, k.eLin, k.eIn); yield 0.13; thud(S, L.x, 0.5); yield 0.16;
    // back over him: the sides are as they were
    k.play(A, 'leap', 0.08); A.flip = d > 0; yield 0.07; k.play(A, 'flip', 0.4, 1, 5); sfx('leap', 1, 0.7); k.hop(A, X - d * 60, 58, 0.42); yield 0.1; k.play(L, 'rise', 0.3); k.go(L, X + d * 26, 0.4, k.eIO); yield 0.34; flat(k, A); A.flip = d < 0; k.play(A, 'land', 0.12); yield 0.08;
  });

  // He bowls one of his own weights at you. You take it by the ring, once round with it, twice, and give it back. It flies on into your pan
  add('S', 'ownweight', 'p', 'h', function* (c, A, L, d, S, k, o) {
    var q = { x: L.x - d * 12, y: -20, a: 0, mode: 1, ang: PI, r: 24 }, n, t; near(S, 1.1);
    function draw(front) { return function (g, ox, fy) { if (!q.mode || q.mode === 2 && (M.sin(q.ang) > 0) !== front) return; if (q.mode === 1 && front) return; if (q.mode === 2) { var hx = A.x + d * 2 - ox, hy = fy + A.y - 17, i; for (i = 1; i < 7; i++) H.rect(g, 23, hx + (q.x - ox - hx) * i / 7, hy + (q.y - 4 + 17 - A.y - 0 + A.y - 17 + fy - hy) * i / 7, 2, 1); } B.weight(g, q.x - ox, fy + q.y, 3, 1.1, q.a | 0); }; }
    S.fx.back.push(draw(false)); S.fx.front.push(draw(true));
    k.play(L, 'tell_F', 0.16, 0, 3); k.play(A, 'tell_S', 0.16, 0, 2); yield 0.16; k.cut(L, 'sc_bowl', 0.12); q.y = -14; yield 0.12; sfx('whoosh_s', 0.6, 0.9); sfx('clank', 0.6); t = 0;      // on the floor, turning over and over
    k.play(A, 'low', 0.2, 0, 1); while (t < 0.24) { yield 0.02; t += 0.02; q.x = L.x - d * 16 + (A.x + d * 20 - L.x + d * 16) * t / 0.24; q.y = -M.abs(M.cos(t * 20)) * 14 * (1 - t); q.a = t * 34; if (M.abs(t - 0.08) < 0.011 || M.abs(t - 0.2) < 0.011) { sfx('stone', 0.8, 0.8); k.spark(q.x, -1, 6, rad(d, -2.4), 1, 160, 23, 21); k.shake(1.6); } }
    q.mode = 2; q.a = 0; q.ang = 0.3; sfx('yank', 0.9); sfx('clang', 1.2, 0.6); k.hold(0.05); k.play(A, 'whirl'); k.go(A, A.x - d * 8, 0.12, k.eOut); H.near(S, 1.2); k.play(L, 'tell_G', 0.3, 0, 1);      // by the ring; it drags you round
    S.fx.hook = function (dt) { if (q.mode !== 2) return; q.sp = (q.sp || 9) + dt * 26; q.ang += q.sp * dt; q.x = A.x + d * M.cos(q.ang) * q.r; q.y = A.y - 8 + M.sin(q.ang) * 4 - (q.lift || 0); q.a = M.cos(q.ang) < 0 ? 3 : 1; };
    for (n = 0; n < 2; n++) { yield 0.2 - n * 0.04; sfx('swing', 0.6 + n * 0.15, 0.9); k.puff(A.x, d * (n ? 60 : -60), true); k.slash(A.x, -14, 26, n ? 0 : PI, 1, 5, 0.35); k.go(A, L.x - d * (n ? 44 : 60), 0.18, k.eIO); yield 0.12; }
    while (M.cos(q.ang) > -0.7) yield 0.016; q.lift = 6; k.go(A, L.x - d * 30, 0.12, k.eIn); n = 0; while (!(M.cos(q.ang) > 0.55 && M.sin(q.ang) > -0.9) && n++ < 14) yield 0.016;
    q.mode = 0; k.cut(A, 'heave', 0.001); H.land(c, S, d); load(S, 3, L.x - d * 6, -26, 0.62); sfx('clang', 0.5, 1); sfx('guard_break', 0.6, 0.8); k.ring(L.x - d * 8, -24, 34, 1, 0.2, 23, 5); k.hold(0.09); H.stone(S, L.x, -30, 10, d); near(S, 1);
    k.play(L, 'flung'); L.trail = 0.4; k.hop(L, X + d * 68, 44, 0.4); k.play(A, 'stagger', 0.44, 0, 2); k.go(A, A.x + d * 10, 0.3, k.eOut); yield 0.4; flat(k, L); k.play(L, 'slam', 0.5, 1, 4); thud(S, L.x, 1); H.stone(S, L.x + d * 10, -4, 12, d); yield 0.34; k.play(A, 'idle', 0.2); k.play(L, 'kneel', 0.2); yield 0.24;
  });

  // ================================================================ GUARD against his STRIKE

  // His blow goes into the chain of your pan, and you stand in it. He pushes you back like a child on a swing; you come back like one, feet first
  add('G', 'swing', 'p', '', function* (c, A, L, d, S, k, o, z) {
    var p = B.pan(S, 'p'), f; near(S, 1.05); k.play(A, 'leap', 0.09); k.play(L, 'tell_S', 0.2, 0, 3); tilt(S, -0.72, 0.3); fly(k, A, p.x, p.y + 14, 0.18, k.eOut); sfx('leap', 1.2, 0.7); yield 0.18; f = z.ride(A, 'p', 0); k.play(A, 'tell_G', 0.14, 0, 3); sfx('clank', 1, 0.6); k.go(L, X - d * 14, 0.16, k.eIO); yield 0.12;
    k.cut(L, 'strike', 0.13); L.trail = 0.1; k.go(L, X - d * 18, 0.13, k.eIn); sfx('swing', 0.6, 0.9); yield 0.13; k.play(A, 'deflect', 0.4); H.clang(S, A.x + d * 16, A.y - 24, 0.9, rad(d, -2.4)); sfx('clash_g', 0.7); sfx('clank', 0.5, 0.9); H.near(S, 1, X - d * 22);
    R.Engine.tween(o, 'swP', -d * 24, 0.34, 'out'); yield 0.2; k.play(L, 'stagger', 0.3, 0, 1); k.go(L, X + d * 6, 0.2); yield 0.14; sfx('string', 0.5, 0.7); k.play(A, 'low', 0.16, 0, 1); yield 0.1;      // as far back as it goes. It hangs there for a breath
    R.Engine.tween(o, 'swP', d * 34, 0.26, 'in'); sfx('whoosh_s', 0.7, 1); k.play(L, 'tell_G', 0.2, 0, 1); near(S, 1.1); yield 0.13; k.cut(A, 'kick', 0.12); A.trail = 0.2; k.play(L, 'guard', 0.12, 0, 1); k.go(L, X + d * 12, 0.12); yield 0.12;
    H.land(c, S, d); sfx('shove', 0.7); sfx('clang', 0.6, 0.9); k.ring(L.x - d * 8, -26, 32, 1, 0.2, 23, 5); k.hold(0.05); k.play(L, 'launch', 0.3, 0, 3); L.trail = 0.3; fly(k, L, X + d * 60, -26, 0.18, k.eOut); load(S, 2, L.x, -46, 0.5); yield 0.18; k.play(L, 'tumble', 0.5); fly(k, L, X + d * 68, 0, 0.16, k.eLin, k.eIn);
    near(S, 1); R.Engine.tween(o, 'swP', -d * 8, 0.5, 'io'); k.play(A, 'stand'); yield 0.16; flat(k, L); thud(S, L.x, 0.6); yield 0.34; f(); k.play(A, 'flip', 0.32, 1, 5); k.hop(A, X - d * 40, 20, 0.32); A.land = 'land'; sfx('clank', 1.1, 0.5); R.Engine.tween(o, 'swP', 0, 0.5, 'io'); yield 0.34;      // off again at the back of the swing
  });

  // Your guard turns his pole up, and its hook goes round his own chain. The beam lifts him by it. He hangs there, and he will not let go of it
  add('G', 'hooked', 'p', 'h', function* (c, A, L, d, S, k, o, z) {
    var w = { on: false }, p, e, n, x0 = X + d * 36; H.near(S, 1.15); tilt(S, 0.8, 0.4); k.play(A, 'tell_G', 0.14, 0, 2); k.play(L, 'tell_S', 0.18, 0, 3); k.go(A, X - d * 8, 0.18, k.eIO); yield 0.17; k.cut(L, 'strike', 0.13); k.go(L, x0, 0.13, k.eIn); sfx('swing', 0.6); yield 0.13;
    k.play(A, 'parry', 0.2, 0, 1); H.clang(S, A.x + d * 20, -34, 0.8, rad(d, -1)); sfx('clash_s', 0.8); k.go(A, X, 0.1, k.eOut); L.flip = d < 0; k.play(L, 'catch', 0.16, 0, 1); k.go(L, X + d * 46, 0.14, k.eOut); yield 0.14; sfx('clank', 0.8); sfx('string', 1.2, 0.6); k.spark(X + d * 53, -44, 10, -PI / 2, 3, 150, 23, 22); k.hold(0.05); yield 0.08;      // it has caught
    w.on = true; w.sway = 0; L.bare = true; k.play(L, 'sy_hang', 0.2, 0, 0); S.fx.hook = function () { if (!w.on) return; e = B.on(S, d * 0.52); put(L, e.x + w.sway, M.min(0, e.y + 86)); }; near(S, 1);
    S.fx.front.push(function (g, ox, fy) { if (!w.on) return; var h = B.on(S, d * 0.52), x1 = L.x - ox, y1 = fy + L.y - 42, i, q; for (q = 0; q < 2; q++) for (i = 0; i <= 26; i++) H.rect(g, q ? BONE : INK, x1 + (h.x - ox - x1) * i / 26 - (q ? 0 : 1), y1 + (fy + h.y - y1) * i / 26, q ? 1 : 3, 3); H.rect(g, INK, h.x - ox - 5, fy + h.y - 3, 10, 4); H.rect(g, BONE, h.x - ox - 4, fy + h.y - 2, 8, 1); });      // his pole, up to the beam
    k.play(A, 'leap', 0.08); A.flip = d > 0; k.go(A, X - d * 22, 0.18, k.eOut); yield 0.12; p = B.pan(S, 'p'); k.play(A, 'flip', 0.3, 1, 4); fly(k, A, p.x, -92, 0.2, k.eOut); sfx('leap', 0.8); yield 0.2; k.pose(A, 'overback', 1); k.ts(0.3); yield 0.03; k.ts(1);      // up, over your pan, and all of you into it
    k.play(A, 'crouchland', 0.3, 0, 3); A.flip = d < 0; n = z.ride; p = B.pan(S, 'p'); fly(k, A, p.x, p.y, 0.1, k.eIn); yield 0.1; n(A, 'p', 0); tilt(S, -1, 0.12); sfx('stone', 0.7); yield 0.12; k.shake(5); k.kick(0, 7); H.stone(S, A.x, -2, 12, d); thud(S, A.x, 0.7); sfx('yank', 0.5, 1);
    k.play(L, 'sy_hang'); R.Engine.tween(w, 'sway', d * 11, 0.2, 'out'); yield 0.2; R.Engine.tween(w, 'sway', -d * 6, 0.26, 'io'); sfx('string', 0.6, 0.7); for (n = 0; n < 2; n++) { sfx('tick', 0.7 + n * 0.2, 0.7); yield 0.12; }      // his feet look for the floor
    k.play(A, 'leap', 0.06); yield 0.06; (function (f) { f(); }(B.ride(S, A, 'p', 0))); A.trail = 0.6; R.Engine.tween(w, 'sway', d * 6, 0.1, 'out'); k.play(A, 'spincut', 0.2, 0, 2); fly(k, A, B.on(S, d * 0.52).x + d * 6 - d * 43, L.y + 3, 0.2, k.eOut, k.eOut); sfx('dash', 0.8); yield 0.14; k.cut(A, 'spincut', 0.07); yield 0.07;
    w.on = L.bare = false; S.fx.hook = null; H.land(c, S, d); L.y = A.y - 4; k.hold(0.07); k.slash(L.x - d * 6, L.y - 24, 38, rad(d, -0.3), d, 10, 1, 1); sfx('cut_big', 0.8, 0.9); load(S, 2, L.x, L.y - 20, 0.5); k.play(L, 'flung'); L.trail = 0.4; fly(k, L, X + d * 70, -40, 0.2, k.eOut); B.crack(S, 0.4); k.play(A, 'air', 0.2); fly(k, A, X, -30, 0.2, k.eLin); yield 0.2;
    k.play(L, 'slam', 0.1, 0, 0); fly(k, L, X + d * 66, 0, 0.13, k.eLin, k.eIn); fly(k, A, X - d * 14, 0, 0.13, k.eLin, k.eIn); yield 0.13; flat(k, L); flat(k, A); k.play(L, 'slam', 0.4, 1, 4); k.play(A, 'land', 0.24); thud(S, L.x, 0.9); yield 0.3; k.play(L, 'rise', 0.3); yield 0.1;
  });

  // ================================================================ FEINT against his GUARD

  // You let him step back into his own pan. Then you hang on your chain and bounce him like a coin in a hand, until he misses it
  add('F', 'toss', 'p', '', function* (c, A, L, d, S, k, o, z) {
    var f, g, n, p, h; near(S, 1.1); k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'tell_S', 0.12, 0, 3); k.go(A, L.x - d * 48, 0.14); tilt(S, 0.9, 0.3); yield 0.15; k.cut(A, 'feint', 0.1); sfx('swing', 1.3, 0.7); k.play(L, 'skid', 0.2); L.flip = d > 0; p = B.pan(S, 'r'); fly(k, L, X + d * 53, 0, 0.18, k.eOut); L.skid = 0.18; yield 0.18;
    g = z.ride(L, 'r', 0); k.play(L, 'guard', 0.4, 0, 2); sfx('clank', 0.7, 0.7); near(S, 1); k.play(A, 'flip', 0.26, 1, 5); A.flip = d < 0; k.hop(A, X - d * 47, 34, 0.26); sfx('leap', 1.2); yield 0.26;      // he guards very well, in there
    k.play(A, 'climb', 0.2, 0, 1); A.flip = d > 0; f = z.ride(A, 'p', d * 8);
    for (n = 0; n < 3; n++) {
      h = [44, 66, 86][n]; k.play(A, 'climb', 0.14, 1, 3); tilt(S, -0.95, 0.12); yield 0.1; g(); sfx('clank', 0.6 + n * 0.1, 0.9); sfx('yank', 0.7 + n * 0.12, 0.8); k.shake(1.5 + n); k.play(L, ['star', 'launch', 'flung'][n] === 'star' ? 'stagger' : ['', 'launch', 'flung'][n], 0.34); p = B.pan(S, 'r'); fly(k, L, X + d * (n === 2 ? 40 : 54), p.y - h, 0.17, k.eOut); yield 0.18; k.play(A, 'climb', 0.18, 3, 0);
      if (n < 2) { tilt(S, 0.5, 0.18); fly(k, L, X + d * 55, B.pan(S, 'r').y + (n ? 26 : 26), 0.16, k.eIn); yield 0.15; p = B.pan(S, 'r'); L.y = p.y; g = z.ride(L, 'r', 0); k.play(L, 'crouchland', 0.2, 1, 2); sfx('clang', 0.7 + n * 0.15, 0.7); k.spark(L.x, L.y, 6, -PI / 2, 2.6, 130, 23, 22); yield 0.05; }
    }
    p = B.pan(S, 'r'); k.play(L, 'undone', 0.2, 0, 1); fly(k, L, X + d * 36, p.y - 6, 0.17, k.eIn); yield 0.17; H.clang(S, X + d * 42, p.y - 2, 0.6); H.land(c, S, -d); L.y = p.y - 6; load(S, 1, L.x, -110, 0.4); sfx('clang', 0.8, 1); k.play(L, 'flung', 0.2, 2, 4); fly(k, L, X + d * 16, 0, 0.17, k.eLin, k.eIn); yield 0.17; flat(k, L); k.play(L, 'slam', 0.5, 1, 4); thud(S, L.x, 0.8);      // the edge of the pan, then the floor
    f(); k.play(A, 'land', 0.2); if (A.y < 0) k.lift(A, 0, 0.12, k.eIn); A.flip = d < 0; sfx('land', 1.2, 0.5); yield 0.36; k.play(A, 'idle', 0.2); k.play(L, 'rise', 0.3); k.go(L, X + d * 32, 0.3, k.eIO); yield 0.26;
  });

  // He guards to the front. You take the pointer of the dial with a run, it goes under you like a pendulum, over him, and you let go behind his guard
  add('F', 'pointer', 'p', 'h', function* (c, A, L, d, S, k, o) {
    var w = { a: 0, on: false, hold: true }, n, t; w.a = o.point; near(S, 1.05); k.play(L, 'guard', 0.24, 0, 2); k.play(A, 'tell_F', 0.14, 0, 3); yield 0.14; A.flip = d > 0; k.play(A, 'sprint'); k.go(A, X - d * 50, 0.12, k.eLin); yield 0.11;
    // w.a: how far the ring at the pointer's tail is out to his side (+) or yours (-)
    w.a = -d * o.point; S.fx.hook = function () { if (w.hold) { o.point = -d * w.a; o.pv = 0; } if (w.on) { t = B.tail(S); put(A, t.x, t.y + 32); } }; function at(a, s) { return s ? -(104 - M.cos(a) * B.TAIL) + 32 : X + d * M.sin(a) * B.TAIL; }
    R.Engine.tween(w, 'a', -0.8, 0.18, 'io'); A.flip = d < 0; k.play(A, 'leap', 0.08); sfx('leap', 0.9); yield 0.06; fly(k, A, at(-0.8), at(-0.8, 1), 0.14, k.eOut); near(S, 1); yield 0.14;
    w.on = true; k.play(A, 'sy_swing', 0.2, 0, 1); sfx('clank', 0.8); sfx('string', 0.6, 0.6); R.Engine.tween(w, 'a', -1.35, 0.26, 'out'); k.play(L, 'guard', 0.4, 1, 3); yield 0.28; sfx('tick', 0.6); yield 0.07;      // out, and up, as far as it goes
    R.Engine.tween(w, 'a', 1.4, 0.46, 'io'); k.play(A, 'sy_swing', 0.4, 1, 3); sfx('whoosh_s', 0.5, 0.9); A.trail = 0.6; for (n = 0; n < 4; n++) { yield 0.1; sfx('tick', 0.8 + n * 0.16, 0.9); if (n === 0) k.play(L, 'low', 0.16, 0, 1); } yield 0.05;
    w.on = false; sfx('clang', 1.1, 0.6); k.play(A, 'flip', 0.16, 2, 4); fly(k, A, L.x + d * 46, -100, 0.14, k.eOut); w.hold = false; o.pv = -d * 9; yield 0.13; A.flip = d > 0; L.flip = d > 0; k.pose(A, 'aerial', 2); k.ts(0.3); yield 0.03; k.ts(1); k.cut(A, 'aerial', 0.09); fly(k, A, L.x + d * 43, -10, 0.09, k.eIn); yield 0.09;
    H.land(c, S, -d); L.flip = d < 0; k.line(L.x + d * 26, -96, L.x - d * 8, -6, 7, 0.2); k.slash(L.x + d * 4, -26, 36, rad(-d, 0.6), -d, 9, 1, 1); load(S, 1, L.x, -40, 0.44); sfx('cut_big', 1.1, 0.8); k.hold(0.05); k.play(L, 'sinking', 0.16); yield 0.12;
    A.flip = d > 0; k.play(A, 'kickoff', 0.1, 1, 3); fly(k, A, L.x + d * 8, -44, 0.09, k.eOut); yield 0.09; L.white = 20; sfx('shove', 1.1); k.play(L, 'slam', 0.6, 0, 4); fly(k, L, X + d * 60, 0, 0.24, k.eOut); k.shake(2.5); k.play(A, 'flip', 0.36, 1, 5); k.hop(A, X - d * 46, 40, 0.38); yield 0.12; k.puff(L.x, d * 60, true); yield 0.27; flat(k, A); A.flip = d < 0; k.play(A, 'land', 0.2); k.play(L, 'rise', 0.3); yield 0.26;      // off his shoulders, home over his head
  });

  // ================================================================ THE BLOWS THAT MEET. A tie may still have a winner (c.won): A

  // Each up his own chain and along the beam. In the middle the blades meet, and under them the beam cannot make up its mind
  add('SS', 'level', 'x', '', function* (c, A, L, d, S, k, o) {
    var w = { u: 0.94, on: false }, p, n, b = [A, L]; near(S, 1); b.forEach(function (a) { k.play(a, 'tell_S', 0.12, 0, 2); }); yield 0.12; sfx('leap', 0.9); sfx('leap', 0.6, 0.7); tilt(S, 0, 0.2);
    b.forEach(function (a, i) { var s = i ? d : -d; k.play(a, 'climb'); a.flip = s < 0; p = B.on(S, s * 0.94); fly(k, a, p.x, -60, 0.14, k.eOut); }); yield 0.14; b.forEach(function (a) { fly(k, a, a.x, p.y, 0.16, k.eOut); }); for (n = 0; n < 3; n++) { sfx('clank', 0.9 + n * 0.2, 0.5); yield 0.055; }
    w.on = true; S.fx.hook = function () { if (!w.on) return; b.forEach(function (a, i) { var q = B.on(S, (i ? d : -d) * w.u); put(a, q.x, q.y); }); }; A.flip = d < 0; L.flip = d > 0; b.forEach(function (a) { k.play(a, 'sprint'); }); R.Engine.tween(w, 'u', 0.44, 0.2, 'in'); yield 0.12; b.forEach(function (a) { k.cut(a, 'strike', 0.08); }); yield 0.08;
    p = B.on(S, 0); H.clang(S, X, p.y - 26, 1.1); sfx('clash_s', 0.8); sfx('clang', 0.5, 0.8); k.hold(0.08); H.stone(S, X, p.y, 8, 1); k.play(A, 'lock'); k.play(L, 'lock');
    for (n = 0; n < 3; n++) { tilt(S, (n & 1 ? 1 : -1) * d * (0.3 + n * 0.12), 0.22); sfx('stone', 0.7 + n * 0.1, 0.6); sfx('clank', 0.5 + n * 0.1, 0.5); k.spark(X, p.y - 26, 7, -PI / 2, 4, 150, 23, 22); yield 0.23; }      // blade on blade, up and down
    w.on = false; S.fx.hook = null; if (c.won) { H.land(c, S, d); k.play(L, 'flung'); } else { c.fire(); k.play(L, 'stagger', 0.3, 0, 2); } H.clang(S, X, p.y - 24, 0.7); sfx('shove', 0.8); B.swing(S, 1.4 * d);
    k.play(A, 'flip', 0.36, 1, 5); fly(k, A, X - d * 50, -40, 0.2, k.eLin, k.eIn); fly(k, L, X + d * 50, -40, 0.2, k.eLin, k.eIn); yield 0.2; k.play(A, 'crouchland', 0.36); k.play(L, c.won ? 'slam' : 'crouchland', 0.36); fly(k, A, X - d * 54, 0, 0.07); fly(k, L, X + d * 54, 0, 0.07); yield 0.07; thud(S, X - d * 54, 0.4); thud(S, X + d * 54, 0.6); yield 0.32;
  });

  // Nobody strikes. Each steps back into his own pan and waits, and the balance weighs the two of you: you, him, you. It finds nothing
  add('GG', 'seesaw', 'x', '', function* (c, A, L, d, S, k, o, z) {
    var fa, fl, n, a = A === S.P ? 'p' : 'r', l = a === 'p' ? 'r' : 'p', p; near(S, 1.05); k.play(A, 'guard', 0.2, 0, 2); k.play(L, 'guard', 0.2, 0, 2); yield 0.16; k.play(A, 'flip', 0.24, 1, 5); k.play(L, 'leap', 0.24); p = B.pan(S, a); fly(k, A, p.x, p.y - 12, 0.22, k.eOut); p = B.pan(S, l); fly(k, L, p.x, p.y - 12, 0.22, k.eOut); sfx('leap', 1.1, 0.6); sfx('leap', 0.7, 0.6); yield 0.23;
    fa = z.ride(A, a, 0); fl = z.ride(L, l, 0); A.flip = d < 0; L.flip = d > 0; k.play(A, 'guard', 0.4, 1, 3); k.play(L, 'guard', 0.4, 1, 3); sfx('clank', 0.8); sfx('clank', 0.6, 0.8); H.near(S, 1.12);
    for (n = 0; n < 3; n++) { tilt(S, (n & 1 ? -1 : 1) * [0.8, 0.9, 0.5][n], 0.34); yield 0.17; sfx('tick', n & 1 ? 0.7 : 0.9, 0.9); sfx('stone', 0.5, 0.25); yield 0.17; k.play(A, A === S.P ? n & 1 ? 'low' : 'guard' : 'sc_ride', 0.3, 0, 1); k.play(L, L === S.P ? n & 1 ? 'guard' : 'low' : 'sc_ride', 0.3, 0, 1); sfx('clank', 0.55, 0.4); yield 0.08; }
    tilt(S, 0, 0.24); yield 0.24; sfx('bell_far', 0.8, 0.6); sfx('silence', 1, 0.3); k.play(A, 'idle', 0.2); k.play(L, 'idle', 0.2); yield 0.26;      // level. One breath
    fa(); fl(); k.play(A, 'leap', 0.1); k.play(L, 'leap', 0.1); fly(k, A, X - d * 22, 0, 0.18, k.eOut, k.eIn); fly(k, L, X + d * 22, 0, 0.18, k.eOut, k.eIn); H.near(S, 1.2); yield 0.1; k.cut(A, 'pommel', 0.08); k.cut(L, 'parry', 0.08); yield 0.085; flat(k, A); flat(k, L);
    H.clang(S, X, -26, 0.9); sfx('clash_g', 0.7); k.ring(X, -26, 30, 1, 0.2, 23, 4); B.swing(S, 1.2); if (c.won) { H.land(c, S, d); k.play(L, 'stagger', 0.4); } else { c.fire(); k.play(L, 'skid', 0.3); L.skid = 0.3; } k.play(A, 'skid', 0.3); A.skid = 0.3; k.go(A, X - d * 42, 0.3, k.eOut); k.go(L, X + d * 42, 0.3, k.eOut); yield 0.34;
  });

  // Both have the same lie: a weight, thrown at the face. They meet in the middle, and both of you look after them. Whoever is ahead kicks his out of the air as it comes down
  add('FF', 'twoweights', 'x', '', function* (c, A, L, d, S, k, o) {
    var q = [{ x: 0, y: 0, a: 0, on: false }, { x: 0, y: 0, a: 0, on: false }], n; near(S, 1.1); S.fx.back.push(function (g, ox, fy) { q.forEach(function (z) { if (z.on) B.weight(g, z.x - ox, fy + z.y, 3, 1.1, z.a | 0); }); });
    k.play(A, 'tell_F', 0.18, 0, 3); k.play(L, 'tell_F', 0.18, 0, 3); k.go(A, X - d * 46, 0.18, k.eIO); k.go(L, X + d * 46, 0.18, k.eIO); yield 0.18; k.cut(A, 'hurl', 0.1); k.cut(L, 'hurl', 0.1); yield 0.1; sfx('whoosh_f', 0.8); sfx('whoosh_s', 0.7, 0.8);
    q.forEach(function (z, i) { var s = i ? d : -d; z.on = true; z.x = X + s * 26; z.y = -26; R.Engine.tween(z, 'x', X + s * 7, 0.1, 'lin'); R.Engine.tween(z, 'a', s * 3, 0.1, 'lin'); }); yield 0.1;
    H.clang(S, X, -30, 1.1); sfx('clang', 0.6, 1); sfx('clank', 1.2, 0.8); k.ring(X, -30, 40, 1, 0.24, 23, 5); k.hold(0.07); q.forEach(function (z, i) { var s = i ? 1 : -1; R.Engine.tween(z, 'x', X + s * 11, 0.62, 'lin'); R.Engine.tween(z, 'y', -128, 0.32, 'out'); R.Engine.tween(z, 'a', s * 9, 0.62, 'lin'); });      // straight up, both
    k.play(A, 'sy_up', 0.2); k.play(L, 'sy_up', 0.2); near(S, 1); yield 0.34; q.forEach(function (z) { R.Engine.tween(z, 'y', 0, 0.3, 'in'); }); yield 0.1;
    if (c.won) { k.play(A, 'dash', 0.1); k.go(A, X - d * 32, 0.12, k.eIn); near(S, 1.2); k.cut(A, 'kick', 0.17); yield 0.155; n = q[0]; R.Engine.tween(n, 'y', -20, 0); n.x = X - d * 14; n.y = -20; k.play(L, 'sy_up', 0.01, 1, 1); sfx('clang', 0.7, 1); k.shake(2); k.hold(0.05); R.Engine.tween(n, 'x', L.x - d * 13, 0.08, 'lin'); R.Engine.tween(n, 'a', n.a + d * 3, 0.08, 'lin'); k.line(X - d * 6, -26, L.x - d * 18, -26, 3, 0.14); yield 0.085;
      H.land(c, S, d); sfx('guard_break', 0.6, 0.9); sfx('hit', 0.6); k.ring(L.x - d * 8, -24, 32, 1, 0.2, 23, 5); k.hold(0.07); k.play(L, 'gutted', 0.3); k.hop(L, X + d * 64, 10, 0.26); R.Engine.tween(n, 'x', X + d * 26, 0.3, 'out'); R.Engine.tween(n, 'y', 0, 0.26, 'in'); n = q[1]; thud(S, n.x, 0.7); H.stone(S, n.x, -2, 8, 1); near(S, 1); yield 0.26; flat(k, L); q.forEach(function (z) { z.a = 0; }); lay(); k.play(L, 'kneel', 0.2, 0, 2); sfx('stone', 0.6); k.go(A, X - d * 40, 0.24, k.eIO); k.play(A, 'stand'); yield 0.3; return; }
    k.play(A, 'dash'); k.play(L, 'dash'); k.go(A, X - d * 24, 0.16, k.eIn); k.go(L, X + d * 24, 0.16, k.eIn); yield 0.12; k.play(A, 'flip', 0.36, 1, 5); k.play(L, 'skid', 0.4); k.hop(A, X - d * 50, 16, 0.34); k.go(L, X + d * 50, 0.3, k.eOut); L.skid = 0.3; yield 0.08;      // whoever goes for them now gets them on his head
    q.forEach(function (z) { z.a = 0; }); thud(S, X, 0.9); H.stone(S, X - 10, -2, 8, -1); H.stone(S, X + 10, -2, 8, 1); sfx('stone', 0.6); sfx('clank', 0.5); lay(); c.fire(); yield 0.3; k.play(A, 'land', 0.2); yield 0.26;
    function lay() { q.forEach(function (z) { z.on = false; o.heap.push({ x: z.x, w: 3, a: 0 }); }); o.rubble = o.heap.length; }      // there they stay
  });

  // ================================================================ THE LAST ONES. The seventh weight

  // He himself is the seventh: up with him, across, and down into your pan
  add('S', 'himself', 'p', 'z', function* (c, A, L, d, S, k, o, z) {
    var n, p, xs = [X + d * 12, X - d * 14, X - d * 40], ys = [-62, -92, -112]; H.near(S, 1.2); k.play(L, 'tell_F', 0.2, 0, 3); k.play(A, 'tell_S', 0.2, 0, 2); yield 0.2; k.cut(L, 'thrust', 0.12); k.go(L, X + d * 22, 0.12, k.eIn); yield 0.07; k.play(A, 'slide'); k.go(A, X - d * 18, 0.12, k.eLin); A.skid = 0.2; sfx('dash', 1.2); yield 0.1; k.line(L.x - d * 20, -28, L.x - d * 70, -28, 3, 0.14);
    k.cut(A, 'punt', 0.07); yield 0.07; k.hold(0.08); L.white = 30; sfx('hit', 0.7); sfx('shove', 0.7); k.ring(L.x, -22, 34, 1, 0.2, 23, 5); near(S, 1); S.st.rise = 0; R.Engine.tween(S.st, 'rise', 26, 0.4, 'io'); k.play(L, 'launch', 0.24, 0, 3); L.trail = 1; fly(k, L, xs[0], ys[0], 0.16, k.eOut); yield 0.12; k.play(A, 'dash', 0.08); fly(k, A, X + d * 58, 0, 0.1, k.eLin); sfx('dash', 1.1); yield 0.1; k.play(A, 'leap', 0.08); fly(k, A, xs[0] + d * 48, ys[0] + 2, 0.12, k.eOut); sfx('leap', 0.8); yield 0.12;      // under him, and up on the other side
    for (n = 0; n < 3; n++) { A.flip = d > 0; k.cut(A, ['spincut', 'slash2', 'spincut'][n], 0.08); fly(k, A, xs[n] + d * 47, ys[n] + 2, 0.08, k.eIn); yield 0.085; k.halt(L); L.x = L.px = xs[n]; L.y = ys[n]; k.slash(L.x + d * 6, L.y - 20, 30, rad(-d, -0.4 + n * 0.4), n & 1 ? d : -d, 8, 0.9, 1); L.white = 22; k.play(L, n & 1 ? 'hit' : 'flung', 0.24, n, n + 1); k.blood(L.x, L.y - 22, 4, rad(-d, -0.5)); sfx('hit', 1.2 - n * 0.15, 0.8); sfx('swing', 0.9 + n * 0.15, 0.7); k.hold(0.05 + n * 0.02); if (n < 2) { fly(k, L, xs[n + 1], ys[n + 1], 0.13, k.eOut); yield 0.09; } }      // over the whole room with him
    p = B.pan(S, 'p'); fly(k, L, p.x, ys[2] - 8, 0.16, k.eOut); k.play(L, 'undone', 0.3, 0, 1); k.play(A, 'flip', 0.2, 2, 4); fly(k, A, p.x + d * 36, -156, 0.2, k.eOut); sfx('silence', 1, 0.5); yield 0.2; k.pose(A, 'aerial', 2); k.ts(0.2); yield 0.04; k.ts(1);
    k.cut(A, 'axe', 0.1); fly(k, A, p.x + d * 38, L.y - 8, 0.1, k.eIn); yield 0.1; H.land(c, S, -d); L.y = ys[2] - 4; k.line(L.x, L.y - 20, L.x, -10, 9, 0.3); sfx('deathblow', 0.8, 0.8); k.play(L, 'slam', 0.12, 0, 0); p = B.pan(S, 'p'); fly(k, L, p.x, p.y, 0.1, k.eIn); L.trail = 0.3; R.Engine.tween(S.st, 'rise', 0, 0.2, 'in'); yield 0.1;
    n = o.panP + 3 === 7; (function (f) { if (!n) co((function* () { yield 0.42; f(); k.play(L, 'tumble', 0.3); k.hop(L, X - d * 22, 12, 0.3); L.land = ''; yield 0.3; flat(k, L); k.play(L, 'slam', 0.3, 2, 4); thud(S, L.x, 0.5); })()); })(z.ride(L, 'p', d * 4)); k.play(L, 'slam', 0.6, 1, 4);      // not seven: he slides off, and all of it after him
    co(seven(S, 3, L.x, -150, 0.3)); tilt(S, -1, 0.12); k.play(A, 'air', 0.3); p = B.pan(S, 'r'); fly(k, A, X + d * 20, -96, 0.22, k.eOut); yield 0.12; k.shake(7); k.kick(0, 9); sfx('stone', 0.5); thud(S, L.x, 1.3); H.stone(S, L.x, -4, 22, d); H.stone(S, L.x, -4, 14, -d); k.hold(0.1); yield 0.12;
    A.flip = d > 0; p = B.pan(S, 'r'); fly(k, A, p.x - d * 4, p.y, 0.16, k.eIn); yield 0.16; z.ride(A, 'r', -d * 4); k.play(A, 'crouchland', 0.5, 1, 4); sfx('clank', 0.8); B.swing(S, 0.2); yield n ? 0.24 : 0.5;      // he lies on your side, and you look down from his
  });

  // His whole weight behind the last blow. You stop it with your hand. You take the iron off his hook and set it in your pan as one puts away a cup, and his own pan knocks him out
  add('G', 'quiet', 'p', 'z', function* (c, A, L, d, S, k, o) {
    var p, q = { on: false }, hx, n; near(S, 1.05); k.play(A, 'stand'); k.play(L, 'tell_S', 0.2, 0, 3); yield 0.16; k.play(L, 'leap', 0.1); L.trail = 0.5; fly(k, L, X + d * 6, -70, 0.22, k.eOut); sfx('leap', 0.5); yield 0.22; k.cut(L, 'strike', 0.13); fly(k, L, A.x + d * 34, 0, 0.13, k.eIn); sfx('swing', 0.5); k.play(A, 'graspwrist', 0.12, 0, 1); yield 0.13; flat(k, L); L.x = L.px = A.x + d * 32;
    k.play(L, 'wristheld', 0.2, 1, 3); k.play(A, 'graspwrist', 0.2, 1, 3); k.ring(A.x, 0, 66, 0.22, 0.4, 23, 5); k.puff(A.x - 10, -90, true); k.puff(A.x + 10, 90, true); H.stone(S, A.x, -2, 16, -d); sfx('shove', 0.5); sfx('stone', 0.5); k.shake(5); k.kick(0, 8); B.swing(S, 1.6); k.hold(0.14); yield 0.06; H.near(S, 1.6, A.x + d * 14); sfx('silence', 1, 0.8); yield 0.5;      // and that is all of it
    q.on = true; hx = function () { return A.x + (A.flip ? -1 : 1) * 13; }; S.fx.front.push(function (g, ox, fy) { if (q.on) B.weight(g, hx() - ox, fy + A.y - 9 + (q.y || 0), 2, 1, 0); }); sfx('clank', 1.3, 0.6); k.play(A, 'sy_carry', 0.2, 0, 0); k.go(A, A.x - d * 6, 0.2, k.eIO); k.play(L, 'stagger', 0.5, 0, 1); yield 0.3; H.near(S, 1.15);
    // he steps back to his own pan and leans on it with all he has: it shall not go up. You put yours in, over your head, like a cup on a shelf
    A.flip = d > 0; k.play(A, 'sy_carry'); tilt(S, 0.22, 0.5); L.flip = d > 0; k.play(L, 'walk'); k.go(L, X + d * 37, 0.5, k.eLin); p = B.pan(S, 'p'); k.go(A, X - d * 38, 0.4, k.eLin); sfx('step', 0.8, 0.6); yield 0.22; sfx('step', 0.9, 0.6); yield 0.2; k.halt(A); k.play(A, 'sy_shelf', 0.24); H.near(S, 1.2, X); R.Engine.tween(q, 'y', -26, 0.24, 'io'); yield 0.1; k.play(L, 'low', 0.2, 0, 1); L.flip = d < 0; sfx('string', 0.5, 0.6); yield 0.3; q.on = false; sfx('tick', 0.6, 1);
    n = o.panP + 2 === 7; co(seven(S, 2, hx(), -38, 0.05)); yield 0.055; if (!n) tilt(S, -1, 0.16); yield 0.1;      // it tears itself out of his hands, and its edge takes him under the mask
    H.land(c, S, d); L.white = 30; sfx('shove', 0.5); sfx('clang', 0.45, 1); k.spark(L.x + d * 6, -40, 16, -PI / 2, 1.4, 260, 23, 22); k.ring(L.x, -38, 34, 1, 0.22, 23, 5); k.play(L, 'launch', 0.2, 0, 1); k.hold(0.12); k.shake(6); yield 0.05; near(S, 1); k.play(L, 'launch', 0.3, 1, 3); L.trail = 0.3; fly(k, L, X + d * 44, -84, 0.24, k.eOut); H.stone(S, L.x, -40, 14, d); yield 0.26; k.play(A, 'stand'); k.play(L, 'undone', 0.3, 0, 1); yield 0.08; k.play(L, 'slam', 0.1, 0, 0); fly(k, L, X + d * 40, 0, 0.17, k.eLin, k.eIn); yield 0.17; k.play(L, 'slam', 0.4, 1, 4); flat(k, L); thud(S, L.x, 1); yield 0.24; A.flip = d < 0;
  });

  // He guards against everything. You toss the smallest weight there is over your shoulder. He looks after it; behind him his own pan goes up
  add('F', 'feather', 'p', 'z', function* (c, A, L, d, S, k, o, z) {
    var q = { on: true, x: 0, y: 0, a: 0 }, p, n; near(S, 1.1); tilt(S, 0.94, 0.4); k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'tell_S', 0.14, 0, 3); k.go(A, X + d * 4, 0.16); yield 0.16; k.cut(A, 'slash2', 0.09); yield 0.09; k.arc(A, 0, 30, 0); k.play(L, 'skid', 0.24); fly(k, L, X + d * 53, 0, 0.16, k.eOut); L.skid = 0.2; sfx('swing', 1.2); yield 0.17; z.ride(L, 'r', 0); k.play(L, 'guard', 0.4, 1, 3); sfx('clank', 0.6, 0.8);      // back, into his own pan
    H.near(S, 1.45, X + d * 10); k.play(A, 'sy_flick', 0.5); yield 0.36; S.fx.front.push(function (g, ox, fy) { if (!q.on) return; for (var i = 1; i < 5; i++) if (q.y < -40) H.rect(g, 23, q.x + d * i * 5 - ox, fy + q.y - 5 + i, 3, 1); B.weight(g, q.x - ox, fy + q.y, 1, 1.5, q.a | 0); }); q.x = A.x + d * 8; q.y = -26; sfx('tick', 1.5, 1); sfx('clang', 2, 0.4); p = B.pan(S, 'p');      // a thumb is enough
    R.Engine.tween(q, 'x', p.x, 1.1, 'lin'); R.Engine.tween(q, 'y', -150, 0.55, 'out'); R.Engine.tween(q, 'a', 13, 1.1, 'lin'); near(S, 1); k.play(L, 'sy_up', 0.4); A.flip = d > 0; k.play(A, 'walk'); A.haste = 0.9; k.go(A, X - d * 32, 1.05, k.eLin); sfx('silence', 1, 0.7); yield 0.55; p = B.pan(S, 'p'); R.Engine.tween(q, 'y', p.y - 4, 0.5, 'in'); for (n = 0; n < 3; n++) { yield 0.16; sfx('tick', 1.2 - n * 0.2, 0.5); } yield 0.02; q.on = false; k.play(A, 'stand');
    co(seven(S, 1, q.x, q.y, 0.02)); k.hold(0.05); sfx('clang', 1.5, 0.8); yield 0.04; tilt(S, -1, 0.16); yield 0.13; z.ride(L, 'r', 0)(); H.land(c, S, -d); p = B.pan(S, 'r'); L.y = p.y; k.play(L, 'launch', 0.3, 0, 3); L.trail = 0.6; R.Engine.tween(S.st, 'rise', 40, 0.3, 'out'); fly(k, L, X + d * 44, -168, 0.3, k.eOut); k.line(L.x, p.y - 8, L.x, -190, 6, 0.25); k.shake(5); sfx('door_burst', 0.8, 0.8); yield 0.3;
    k.play(L, 'float', 0.3, 0, 1); yield 0.16; R.Engine.tween(S.st, 'rise', 0, 0.3, 'in'); k.play(L, 'flung', 0.3, 2, 4); fly(k, L, X + d * 34, 0, 0.3, k.eLin, k.eIn); sfx('whoosh_s', 0.6); yield 0.3; flat(k, L); k.play(L, 'slam', 0.6, 1, 4); thud(S, L.x, 1.2); H.stone(S, L.x, -3, 20, d); k.hold(0.06); yield 0.24; A.flip = d < 0; yield 0.1;      // now you look round
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
