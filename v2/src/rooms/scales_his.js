// SHOW ME MY RIVAL 2.0 - the Weigh House: how he comes in, the blows he wins there, and how you lose. See v2/LOOK.md, scales_place.js (the balance: R.Scales = B).
// A = him, L = you, d the way from him to you. One idea each; the sentence above a move says it. px, rx: where your pan and his pan hang.
// The balance obeys whoever stands in it. A weight he has won goes into his pan at the end (mine() says that the move does it itself, put() lets it fall).
(function (R) {
  'use strict';
  if (!R.Fort || !R.Rig7 || !R.Scales) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, B = R.Scales, G = R.Rig7, V7 = G.POSE.rival, P7 = G.POSE.player, Q = R.Pal.R7, INK = Q.night[0], RED = Q.cloth, ID = 'scales', sfx = function (n, p, v) { B.sfx(n, p, v); }, rect = H.rect;
  var S, k, st, cam, o, riseT = 0, riseV = 5;

  // ================================================================ his own movements. Letters as in v2/show/art/poses7.js
  function mix(a, b) { var r = {}, i; for (i in a) r[i] = a[i]; for (i in b) r[i] = b[i]; return r; }
  function clip(n, dur, q, his, yours) { q.quiet = true; G.clip(n, dur, q); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  // on the beam by the hook: far back, back, under it, forward, far forward
  clip('sh_swing', [100, 100, 100, 100, 100], { fast: 0.04 }, [[-9, -17, -20, 8], [-5, -10, -12, 4], [0, 2, -5, 2], [5, 12, 5, 6], [9, 22, 17, 11]].map(function (q) { return { h: [q[0], 15 + M.abs(q[0]) * 0.3], n: [q[0] * 0.3, 27.4], b: -q[0] * 0.12, f: [q[1], q[3]], g: [q[2], q[3] * 0.8], a: [2, 41], s: 92, l: 0, o: [0, 39], of: 1, r: 8 }; }));
  // the pole over the shoulder, one hand on its tail: he weighs what hangs in front
  clip('sh_weigh', [120, 260, 260, 900], { loop: true, loopFrom: 3, fast: 0.08 }, [
    { h: [-3, 13], n: [-1, 24], b: -0.4, f: [9, 0], g: [-10, 0], a: [11, 24], s: 6, o: [2, 24], of: 1, r: 4 },
    { h: [-3, 14], n: [-3, 25.4], b: 0.4, f: [9, 0], g: [-10, 0], a: [10, 27], s: 14, o: [-10, 24], r: 12 },
    { h: [-3, 14.4], n: [-3, 26], b: 0.4, f: [9, 0], g: [-10, 0], a: [10, 28], s: 16, o: [-15, 24], r: 22 },
    { h: [-3, 14.2], n: [-3, 25.8], b: 0.4, f: [9, 0], g: [-10, 0], a: [10, 27.6], s: 15, o: [-16, 24], r: 26 }]);
  // he sits down over you like a bell, hits himself, hums, gets up
  clip('sh_bell', [80, 260, 60, 200, 200], { contact: 2, fast: 0.03 }, [
    { h: [0, 10], n: [0, 21], f: [13, 0], g: [-13, 0], a: [8, 26], s: 80, o: [-10, 14], r: 0 },
    { h: [0, 11], n: [-1, 22.4], b: 0.4, f: [13, 0], g: [-13, 0], a: [17, 30], s: 40, o: [-11, 14], r: 10 },
    { h: [0, 10], n: [1, 21], b: -0.4, f: [13, 0], g: [-13, 0], a: [11, 12], s: 186, o: [-11, 14], r: -6 },
    { h: [0, 10.4], n: [0, 21.4], f: [13, 0], g: [-13, 0], a: [14, 15], s: 150, o: [-11, 14], r: 4 },
    { h: [0, 11], n: [0, 22], f: [12, 0], g: [-12, 0], a: [13, 17], s: 60, o: [-11, 14], r: 2 }]);
  // the pole level with your belly, both hands; it does not move
  clip('sh_bar', [160, 400, 400], { loop: true, loopFrom: 1, fast: 0.05 }, [0, 1, 1.1].map(function (i) { return { h: [-3, 12], n: [-2, 23], f: [10, 0], g: [-12, 0], a: [i ? 14 : 4, 14.4], s: 2, o: [0, 13], of: 1, r: i ? 0 : -8 }; }));
  // the scarf: a hand at the neck; it gives; held up
  clip('sh_tear', [420, 90, 500, 700], { loop: true, loopFrom: 3, snap: [0.4, 0, 0, 0], fast: 0.08 }, [
    { h: [0, 15.6], n: [1, 27], f: [6, 0], g: [-6, 0], a: [-8, 13], s: 214, o: [5, 26], of: 1, r: -16 },
    { h: [0, 16], n: [-1, 28], b: 0.4, f: [6, 0], g: [-6, 0], a: [-8, 13], s: 214, o: [16, 25], of: 1, r: 12 },
    { h: [0, 16], n: [0, 28], f: [6, 0], g: [-6, 0], a: [-8, 13], s: 214, o: [16, 30], of: 1, r: 10 },
    { h: [0, 16], n: [0, 28], f: [6, 0], g: [-6, 0], a: [-8, 13], s: 214, o: [17, 31], of: 1, r: 14 }]);
  // folded over something at the belly; and in a pan, small
  clip('sh_fold', [200, 200], { loop: true, fast: 0.08 }, null, [{ h: [0, 12], n: [7, 5], b: 4, f: [-5, 1], g: [-7, 3], a: [9, -5], s: -80, e: 1, o: [6, -5], oe: 1, r: -50 }, { h: [0, 12], n: [7, 4], b: 4, f: [-6, 0], g: [-8, 2], a: [8, -6], s: -90, e: 1, o: [5, -6], oe: 1, r: -56 }]);
  clip('sh_sit', [500, 500], { loop: true, fast: 0.12 }, null, [{ h: [-3, 3.4], n: [1, 11.6], b: -1.6, f: [8, 0], g: [5, 0], a: [7, 5], s: 176, o: [8, 7], r: -14 }, { h: [-3, 3.4], n: [1, 11.8], b: -1.4, f: [8, 0], g: [5, 0], a: [7, 5], s: 176, o: [8, 7], r: 24 }]);

  // ================================================================ words that all of them use
  var seats = [], calm = -9;
  function seat(a, s) { var f = B.ride(S, a, s, 0); seats.push(f); return f; }
  function leave() { seats.forEach(function (f) { f(); }); seats = []; }
  if (R.Art.hit7 && R.Art.hit7.lights) R.Art.hit7.lights = (function (f) { return function () { var r = f.apply(this, arguments); if (M.abs(R.Engine.time - calm) < 0.2) R.Grit.rush.k = 0; return r; }; })(R.Art.hit7.lights);      // the balance is never smeared away: it is what happens
  function hook(dt) { calm = R.Engine.time; st.rise = (st.rise || 0) + (riseT - (st.rise || 0)) * M.min(1, dt * riseV); }
  function up(v, sp) { riseT = v; riseV = sp || 5; }                  // the eye looks up by v rows
  function eye(z, x, f) { cam.zf = z; cam.hold = x === undefined ? 180 : x; cam.fast = f || 7; cam.look = 0; }
  function lend(s) { S = s; k = s.kit; st = s.st; cam = st.cam; o = s.o; riseT = 0; riseV = 5; seats = []; }
  function mine() { o.mine = true; o.due = null; }
  function put(w, x, y, t) { mine(); B.send(S, 'r', w, x, y, t); }
  function tilt(v, t, e) { var z = H.cl(o.tilt + (o.sw || 0), -1, 1); o.tilt = z; o.sw = o.sv = 0; R.Engine.tween(o, 'tilt', v, t, e || 'io'); }
  function* over(t, f) { var n = 0; while (n < t) { yield 0.0166; n += 0.0166; f(M.min(1, n / t)); } }
  function strike(c, L, d) { mine(); H.land(c, S, d); L.white = 30; }
  function tap(L, y, d, v) { L.white = 30; L.hurt = 0.12; k.hold(0.03 + 0.04 * v); k.shake(1 + 3 * v); k.kick(d * 5 * v, 2); k.spark(L.x, y, 6 + 8 * v, d > 0 ? -0.4 : PI + 0.4, 1.6, 230, 23, 21); k.sfx('hit', 1.1 - 0.4 * v, 0.6 + 0.3 * v, undefined, 'p'); }
  function thud(a, v) { a.airborne = false; a.y = 0; k.shake(1 + 4 * v); k.kick(0, 4 * v); k.puff(a.x - 7, -60, true); k.puff(a.x + 7, 60, true); k.hit.dust(a.x, 0, 0.4 + 0.7 * v); sfx('land', 0.95 - 0.4 * v, 0.6 + 0.4 * v); }
  function tread(p) { sfx('step', p || 0.45, 0.9); sfx('clank', 1.5, 0.14); k.shake(1); }      // he is all iron
  function chain(x, y, x1, y1) { S.fx.back.push(chainf(function () { return [x, y, x1, y1]; })); }
  function chainf(f) { return function (g, ox, fy) { var q = f(), i, n, u; if (!q) return; n = M.max(2, M.round(M.sqrt((q[2] - q[0]) * (q[2] - q[0]) + (q[3] - q[1]) * (q[3] - q[1])) / 3)); for (i = 0; i <= n; i++) { u = i / n; rect(g, i & 1 ? Q.bone[4] : INK, q[0] + (q[2] - q[0]) * u - ox - (i & 1 ? 0 : 1), fy + q[1] + (q[3] - q[1]) * u - 1, i & 1 ? 1 : 3, 3); } }; }
  // the note of iron: a black ring, torn by the brush, that goes out over the dial. r0 to r1 in t seconds
  function gong(x, y, r0, r1, t, w) { var a = st.clock; S.fx.back.push(function (g, ox, fy) { var u = (st.clock - a) / t, r, i, n, h, v = M.floor(st.clock * 12); if (u < 0 || u >= 1) return; r = r0 + (r1 - r0) * (1 - (1 - u) * (1 - u)); n = M.round(r * 2.4); for (i = 0; i < n; i++) { h = R.Grit.h(i >> 2, v, 61); if (h < u * 0.8) continue; rect(g, INK, x + M.cos(i / n * PI * 2) * r - ox, fy + y + M.sin(i / n * PI * 2) * r, w * (1.2 - u) + h, w * (1.2 - u) + h); } }); }
  function add(cell, id, flags, fn) {
    F.add(ID, cell, id, 'r', flags, function* (c, A, L, d, s) {
      lend(s); s.fx.hook = hook; A.free = L.free = true; var px = B.pan(s, 'p').x, rx = B.pan(s, 'r').x; eye(1.2);
      try { yield* fn(c, A, L, d, px, rx); up(0, 9); } finally { st.rise = 0; o.fly = null; leave(); [A, L].forEach(function (a) { a.airborne = false; a.land = ''; a.hidden = false; a.y = 0; }); }
    });
  }

  // ================================================================ S: his Strike beats your Feint. Three strokes on the weight
  // He kicks you into your own pan and drops into his: the balance throws you off the top, and the beam is where you come down.
  add('S', 'offthetop', 'h', function* (c, A, L, d, px, rx) {
    var off, p, b, i;
    k.play(L, 'dash', 0.1); L.trail = 0.2; k.go(L, A.x + d * 48, 0.2, k.eIn); sfx('dash', 1.2, 0.5); k.play(A, 'bigboot', 0.2, 0, 0); eye(1.35, 188); yield 0.18; k.play(L, 'thrust', 0.2, 0, 2); k.cut(A, 'bigboot', 0.1); yield 0.1;
    tap(L, -20, d, 0.8); sfx('shove', 0.6); eye(1.16); k.play(L, 'flung'); L.flip = d > 0; L.trail = 0.3; p = B.pan(S, 'p'); k.hop(L, px, 30, 0.34, p.y); k.play(A, 'land', 0.2); yield 0.34;
    off = seat(L, 'p'); k.play(L, 'sh_sit'); L.flip = d < 0; B.swing(S, -1.4); sfx('clang', 0.7, 0.7); k.shake(2); yield 0.08;
    k.play(A, 'leap', 0.12); tread(0.4); yield 0.07; A.trail = 0.6; k.hop(A, rx, 78, 0.5, 0); A.flip = d < 0; sfx('leap', 0.5, 0.9); yield 0.2; k.play(L, 'guard', 0.2, 0, 1); k.play(A, 'sc_drop'); eye(1, 180, 5); yield 0.17; sfx('silence', 1, 0.2); yield 0.06;
    k.play(A, 'sc_sit', 0.1, 0, 0); tilt(1, 0.09, 'in'); yield 0.05; off(); L.y = -60; seat(A, 'r'); sfx('clank', 0.4, 1); sfx('door_burst', 0.6, 0.8); strike(c, L, d); k.shake(6); k.kick(0, 8); k.hit.dust(rx, 0, 1.2); k.spark(px, -66, 14, -PI / 2, 1.2, 320, 23, 22);
    up(46, 9); k.play(L, 'flung'); L.trail = 0.5; k.halt(L); L.airborne = true; b = B.on(S, d < 0 ? -0.42 : 0.42); k.go(L, b.x, 0.62, k.eLin); k.lift(L, -196, 0.32, k.eOut); sfx('whoosh_s', 1.4, 0.7); yield 0.3; k.play(L, 'undone', 0.3); yield 0.06;
    L.trail = 0; k.lift(L, b.y + 9, 0.24, k.eIn); yield 0.23; k.play(L, 'sh_fold'); k.halt(L); L.x = L.px = b.x; L.y = b.y + 12; L.hurt = 0.16; k.hold(0.05); sfx('big_bell', 0.9, 0.7); sfx('clank', 0.35, 0.9); k.shake(4); up(20, 4);      // over it like washing
    for (i = 0; i < 7; i++) { yield 0.05; b = B.on(S, d < 0 ? -0.42 : 0.42); L.y = b.y + 12 + (i & 1); if (i === 2) { k.play(A, 'sc_pluck', 0.3); } }
    k.play(L, 'fall', 0.2); k.go(L, b.x + d * 5, 0.24); k.lift(L, 0, 0.27, k.eIn); up(0, 7); eye(1.2, 184, 4); yield 0.26; k.play(L, 'slam', 0.24, 1, 3); thud(L, 0.8); put(3, rx + d * 14, -30, 0.22); yield 0.22;
    leave(); A.airborne = true; k.play(A, 'land', 0.2); k.go(A, rx + d * 16, 0.2); k.lift(A, 0, 0.18, k.eIn); yield 0.18; A.airborne = false; tread(); k.play(A, 'idle', 0.2); k.play(L, 'rise', 0.3); yield 0.28;
  });

  // One throw, three uses: you jump his weight, it hits your pan, the pan comes back and hits you, he hits you, and the weight falls into his.
  add('S', 'bowled', '', function* (c, A, L, d, px, rx) {
    var w = o.fly = { x: A.x, y: -14, w: 3, a: 0 }, x = L.x, sw = d < 0 ? -1 : 1, hx; o.fly = null;
    k.play(A, 'sc_pluck', 0.3, 0, 2); sfx('clank', 1.3, 0.5); k.play(L, 'tell_F', 0.3); k.go(L, px + d * 2, 0.3, k.eIO); eye(1.2, 178); yield 0.28; o.fly = w; w.x = A.x + d * 16; w.y = -20; yield 0.1; k.cut(A, 'sc_bowl', 0.2); k.go(A, A.x + d * 8, 0.2); w.x = A.x - d * 18; yield 0.12; w.y = -8; yield 0.08;
    x = A.x + d * 20; sfx('whoosh_s', 0.6, 0.8); w.y = 0; k.shake(2); hx = px - d * 6; eye(1.1, 176, 9);
    k.play(L, 'dash', 0.1); tilt(-0.2, 0.3); yield* over(0.2, function (u) { w.x = x + (px - d * 30 - x) * u; w.a = u * 8; if (u > 0.4 && L.clip === 'dash') { k.play(L, 'flip', 0.36); L.flip = d > 0; k.hop(L, A.x + d * 48, 40, 0.42); sfx('leap', 1.2, 0.6); } k.spark(w.x, -1, 2, d > 0 ? PI + 0.5 : -0.5, 0.8, 150, 22, 20); }); x = w.x;
    yield* over(0.1, function (u) { w.x = x + (hx - x) * u; w.y = -40 * u * u; w.a = 5 + u * 5; });      // it leaps up at the last moment
    sfx('clang', 0.45, 1); sfx('clank', 0.6, 0.8); k.shake(3); k.spark(hx, -40, 12, -PI / 2, 4, 220, 23, 22); R.Engine.tween(o, 'swP', sw * 40, 0.22, 'out'); x = w.x; up(24, 6);
    yield* over(0.22, function (u) { w.x = x - d * 30 * u; w.y = -40 - 110 * (1 - (1 - u) * (1 - u)); w.a = 10 + u * 4; }); x = w.x; k.play(L, 'land', 0.12); L.flip = d > 0; R.Engine.tween(o, 'swP', -sw * (M.abs(L.x - px) - 8), 0.2, 'in'); sfx('whoosh_s', 0.5, 0.8);
    yield* over(0.19, function (u) { w.x = x - d * 24 * u; w.y = -150 - 8 * u; });
    tap(L, -26, -d, 0.6); sfx('clang', 0.6, 0.9); k.play(L, 'gutted', 0.2); L.flip = d > 0; k.hop(L, A.x + d * 42, 10, 0.22); R.Engine.tween(o, 'swP', sw * 14, 0.4, 'io'); k.play(A, 'tell_S', 0.12, 1, 3); yield 0.13; k.cut(A, 'strike', 0.08); yield 0.08;
    L.flip = d > 0; strike(c, L, d); sfx('cut_big', 0.6, 0.8); up(0, 6); k.ring(L.x, -24, 34, 1, 0.2, 23, 4); k.play(L, 'flung'); L.trail = 0.3; k.hop(L, px + d * 2, 20, 0.34); x = w.x; o.fly = null; put(3, x, -158, 0.5); yield 0.33;
    R.Engine.tween(o, 'swP', 0, 0.4); thud(L, 0.5); k.play(L, 'tumble', 0.3); k.go(L, px - d * 12, 0.34); eye(1.2, 180, 4); yield 0.18; k.play(A, 'overback', 0.3); yield 0.2; k.play(L, 'crouchland', 0.3, 2, 4); yield 0.3;
  });

  // He hangs himself on the beam by his hook, like the clapper in a bell. The first swing falls short, you step in after him, and the clapper comes back.
  add('S', 'clapper', 'h', function* (c, A, L, d, px, rx) {
    var hx = 180, len = 58, a = 0, q = { on: false }, x1; function at(v, f) { a = v; A.x = A.px = hx + M.sin(a) * len; A.y = -(104 - M.cos(a) * len) + 43; if (A.y > 0) A.y = 0; A.airborne = true; k.pose(A, 'sh_swing', f !== undefined ? f : H.cl(2 + M.round(a * (A.flip ? -1 : 1) * 2.4), 0, 4)); }
    S.fx.back.push(function (g, ox, fy) { if (!q.on) return; var x0 = hx - ox, y0 = fy + B.on(S, 0).y + 6, x1 = A.x + (A.flip ? -3 : 3) - ox, y1 = fy + A.y - 48, i, n = 40, u; for (i = 0; i <= n; i++) { u = i / n; rect(g, INK, x0 + (x1 - x0) * u - 2, y0 + (y1 - y0) * u - 1, 5, 3); } for (i = 0; i <= n; i++) { u = i / n; rect(g, Q.steel[i % 4 ? 3 : 5], x0 + (x1 - x0) * u - 1, y0 + (y1 - y0) * u, i % 4 ? 2 : 3, 1); } rect(g, INK, x0 - 5, y0 - 4, 11, 4); rect(g, Q.bone[4], x0 - 4, y0 - 3, 9, 1); });
    k.play(L, 'tell_F', 0.3); k.go(L, 180 + d * 30, 0.3); k.play(A, 'sprint'); tread(0.5); k.go(A, 180 - d * 34, 0.16, k.eIn); eye(1.05, 180); yield 0.16; tread(0.55); k.play(A, 'leap', 0.1); k.lift(A, -16, 0.14, k.eOut); yield 0.12; sfx('lock', 0.6, 0.9); sfx('string', 0.7, 0.9); k.shake(2); B.swing(S, 0.6);
    k.halt(A); q.on = true; A.trail = 0.3; sfx('whoosh_s', 0.45, 0.9); k.play(L, 'skid', 0.3); L.skid = 0.2; k.go(L, 180 + d * 62, 0.18, k.eOut); yield* over(0.24, function (u) { at(-d * (0.8 - 1.0 * M.sin(u * PI / 2))); });      // short by an arm
    k.play(L, 'stand'); yield* over(0.34, function (u) { at(-d * (-0.2 + 1.3 * (u * u * (3 - 2 * u)))); }); sfx('string', 0.5, 0.7); k.play(L, 'dash', 0.1); k.go(L, 180 + d * 53, 0.18, k.eIO); eye(1.15, 180 + d * 14, 8); yield 0.08; k.play(L, 'tell_S', 0.24, 0, 3); sfx('whoosh_s', 0.35, 1); A.trail = 0.3;
    yield* over(0.2, function (u) { at(-d * (1.1 - 1.12 * u * u), u > 0.55 ? 4 : undefined); }); k.halt(L); L.x = L.px = A.x + d * 53;      // the whole of him, feet first
    strike(c, L, d); sfx('big_bell', 0.8, 0.8); sfx('hit', 0.5, 1); k.play(L, 'hit', 0.2, 0, 1); gong(L.x - d * 10, -26, 34, 74, 0.36, 3); k.hold(0.1); yield 0.05; x1 = px + d * 6;
    k.play(L, 'flung'); L.trail = 0.3; L.airborne = true; k.go(L, x1, 0.2, k.eOut); k.lift(L, -26, 0.18, k.eOut); eye(1, 180, 8); yield* over(0.2, function (u) { at(d * (0.02 + 0.2 * M.sin(u * PI / 2)), 4); }); R.Engine.tween(o, 'swP', (d < 0 ? -1 : 1) * 14, 0.12, 'out'); sfx('clang', 0.7, 0.8); k.shake(3); k.play(L, 'star'); k.lift(L, 0, 0.24, k.eIn);      // your own pan rings with it
    yield* over(0.24, function (u) { at(d * (0.22 - 0.6 * u * u)); }); thud(L, 0.6); R.Engine.tween(o, 'swP', 0, 0.6, 'io'); k.play(L, 'kneel', 0.2, 0, 2); q.on = false; sfx('lock', 1.2, 0.6); k.play(A, 'sc_drop'); k.halt(A); k.hop(A, 180 - d * 34, 8, 0.24); put(3); yield 0.24; A.y = 0; A.airborne = false; tread(0.35); k.shake(3); k.play(A, 'crouchland', 0.3, 1, 3); yield 0.2; k.play(L, 'rise', 0.3); k.play(A, 'idle', 0.3); yield 0.26;
  });

  // ================================================================ G: his Guard beats your Strike. Two strokes
  // He takes your blow on the pole, hooks you by the hood, hangs you out in front of him and weighs you. You are not enough.
  add('G', 'weighed', 'h', function* (c, A, L, d, px, rx) {
    var q = { on: false, u: 0, h: 0 }, i, ax, hold = true;
    k.play(L, 'dash', 0.1); L.trail = 0.2; k.go(L, A.x + d * 50, 0.2, k.eIn); eye(1.3, 190); k.play(A, 'guard', 0.2, 0, 2); yield 0.1; k.cut(L, 'strike', 0.12); yield 0.12; H.clang(S, A.x + d * 24, -26, 0.6); sfx('clang', 0.7, 0.9); k.play(L, 'stagger', 0.2, 0, 1); k.go(L, A.x + d * 46, 0.14); yield 0.13;
    k.play(A, 'uppercut', 0.18, 0, 2); yield 0.1; sfx('yank', 0.8, 0.9); sfx('lock', 0.8, 0.8); L.hurt = 0.12; k.shake(2); eye(1.28, A.x + d * 15, 6); k.play(L, 'caught', 0.3); ax = A.x; k.play(A, 'sh_weigh'); st.each = (function (e) { return function (dt) { if (e) e(dt); if (hold) { L.x = L.px = ax + d * (47 + M.sin(st.clock * 5) * 1.5); L.y = -q.h + M.sin(st.clock * 9); L.airborne = true; } }; })(st.each);
    k.halt(L); yield* over(0.16, function (u) { q.h = 15 * u; });
    S.fx.front.push(function (g, ox, fy) { if (!q.on) return; var i, x, u; for (i = 8; i < 44; i++) { x = ax - d * i - ox; u = fy - 29 + i * 0.1; rect(g, INK, x, u - 1, 1, 4); rect(g, i % 5 ? Q.bone[4] : Q.steel[3], x, u, 1, 2); } x = ax - d * q.u - ox; u = fy - 29 + q.u * 0.1; rect(g, INK, x - 1, u, 3, 5); B.weight(g, x, u + 16, 2); }); q.on = true;      // the weight walks along the tail of the pole, notch by notch
    for (i = 0; i < 6; i++) { q.u = 14 + i * 5; q.h = 11 + i * 2.2; L.hurt = 0.03; sfx('tick', 1.3 - i * 0.12, 0.8); sfx('clank', 1.9 - i * 0.1, 0.12); if (i === 3) k.play(L, 'caught', 0.3, 3, 4); yield 0.085 + i * 0.012; }
    eye(1.62, ax + d * 22, 9); sfx('silence', 1, 0.3); for (i = 0; i < 5; i++) { k.pose(A, 'sh_weigh', [2, 3, 2, 1, 1][i]); q.u = 39 - (i > 2 ? (i - 2) * 9 : 0); q.h = 22 + (i > 2 ? (i - 2) * 4 : 0); if (i > 2) sfx('tick', 0.7, 0.7); yield 0.075; } q.on = false; hold = false; sfx('string', 0.6, 0.7); k.play(A, 'hurl', 0.2, 1, 2); eye(1.04, 178, 11); k.lift(L, -44, 0.11, k.eOut); k.go(L, ax + d * 30, 0.11); yield 0.12;      // no
    k.play(L, 'slam', 0.1, 0, 0); k.play(A, 'heave', 0.12, 0, 1); k.go(L, ax + d * 50, 0.09); k.lift(L, 0, 0.09, k.eIn); sfx('whoosh_s', 0.7, 0.8); yield 0.09; strike(c, L, d); thud(L, 1); k.scar(L.x - 12, 24, d); k.play(L, 'slam', 0.05, 1, 1); yield 0.06; k.play(L, 'slam', 0.24, 2, 2); k.hop(L, L.x + d * 14, 12, 0.24);
    k.play(A, 'sc_pluck', 0.24, 1, 3); yield 0.24; thud(L, 0.2); k.play(L, 'sh_sit'); L.flip = d < 0; put(2, A.x + d * 14, -26, 0.36); A.flip = d > 0; k.play(A, 'walk'); k.go(A, A.x - d * 8, 0.2); tread(); yield 0.5; A.flip = d < 0; k.play(L, 'rise', 0.26); yield 0.24;      // he has turned his back on you before you sit up
  });

  // He jumps, comes down over you like a bell over a candle, and strikes himself.
  add('G', 'underbell', 'h', function* (c, A, L, d) {
    var x, i;
    k.play(L, 'sprint'); L.trail = 0.3; k.go(L, 180 + d * 18, 0.22, k.eIn); sfx('dash', 1, 0.6); k.play(A, 'land', 0.2, 0, 0); eye(1.15, 180); yield 0.2; k.cut(L, 'strike', 0.12); x = L.x; yield 0.04; k.play(A, 'leap', 0.1); tread(0.4); sfx('leap', 0.45); k.go(A, x, 0.4, k.eOut); k.lift(A, -84, 0.3, k.eOut); up(24, 7); A.trail = 0.3; yield 0.09;
    k.spark(x - d * 22, -2, 10, -PI / 2, 2, 200); sfx('clank', 0.8, 0.6); sfx('whoosh_f', 0.9, 0.5); yield 0.2; k.play(L, 'guard', 0.14, 0, 1); k.play(A, 'sh_bell', 0.1, 0, 0); sfx('silence', 1, 0.2); yield 0.16;
    up(0, 12); k.lift(A, 0, 0.12, k.eIn); A.x = A.px = x; yield 0.12; A.airborne = false; A.y = 0; L.hidden = true; k.halt(L); L.x = x; sfx('stone', 0.6); sfx('land', 0.4); k.shake(5); k.kick(0, 7); k.hit.dust(x, 0, 1.2); k.hit.slabs(x, 1, 0.8); eye(1.55, x, 9); k.play(A, 'sh_bell', 0.3, 0, 1); yield 0.24;
    S.fx.front.push(function (g, ox, fy) { if (!L.hidden) return; var j = M.floor(st.clock * 7) & 1 ? 1 : -1, i, n = 13 + M.round(M.sin(st.clock * 31) * 3), y; for (i = 0; i < n; i++) { y = fy - 3 - i * 0.35; rect(g, INK, x + j * (15 + i) - ox, y - 2, 2, 5); rect(g, i < 4 ? Q.wood[4] : Q.bone[5], x + j * (15 + i) - ox, y - 1, 1, i < 4 ? 3 : 2); } });      // your sword, out under the hem, now here, now there
    for (i = 0; i < 2; i++) { A.hurt = 0.08; sfx('step', 1.6, 0.5); sfx('hit', 1.5, 0.2); k.shake(0.8); yield 0.13 - i * 0.03; }      // you, in there
    k.play(A, 'sh_bell', 0.06, 2, 2); yield 0.04; strike(c, L, d); L.hidden = true; A.hurt = 0.5; sfx('big_bell', 0.72, 1.1); sfx('toll', 1, 0.7); eye(1.2, x, 12);
    for (i = 0; i < 4; i++) { gong(x, -20, 14, 64 + i * 14, 0.5, 5 - i); k.shake(4 - i * 0.7); if (i === 1) k.play(A, 'sh_bell', 0.3, 3, 3); yield 0.09; }
    k.play(A, 'leap', 0.1); k.hop(A, 180 - d * 36, 34, 0.36); sfx('leap', 0.6, 0.7); A.trail = 0.2; yield 0.1; L.hidden = false; L.x = L.px = x; L.y = 0; L.flip = d < 0; k.play(L, 'star'); eye(1.05, 180, 5); L.hurt = 0.6;      // and you still ring
    for (i = 0; i < 9; i++) { L.x = L.px = x + d * i * 2.6 + (i & 1 ? 2 : -2); L.hurt = 0.1; if (i % 2 === 0) gong(L.x, -14, 10, 28, 0.24, 2); if (i === 4) { A.y = 0; A.airborne = false; k.play(A, 'land', 0.24); tread(0.4); put(2, A.x, -30, 0.3); } if (i === 5) k.play(L, 'stagger', 0.4, 0, 3); yield 0.062; }
    L.flip = d > 0; k.play(A, 'idle', 0.2); k.play(L, 'kneel', 0.2, 0, 2); sfx('land', 1.2, 0.4); yield 0.24; k.play(L, 'rise', 0.24); yield 0.2;
  });

  // His belly sends you into the chains of your own pan; they send you back; he holds the pole out and waits.
  add('G', 'ropes', '', function* (c, A, L, d, px, rx) {
    var sw = d < 0 ? -1 : 1, i, x = px + d * 2;
    eye(1.42, 188); k.play(A, 'press', 0.2, 0, 0); for (i = 0; i < 3; i++) { k.cut(L, ['strike', 'slash2', 'strike'][i], 0.11); k.go(L, A.x + d * (50 - i * 2), 0.11, k.eIn); L.trail = 0.1; yield 0.11; sfx('clang', 0.6 + i * 0.08, 0.7); sfx('bell', 0.35 + i * 0.03, 0.4); k.spark(A.x + d * 17, -20 - i * 5, 7, d > 0 ? -0.5 : PI + 0.5, 1.4, 170, 23, 22); A.hurt = 0.05; yield 0.05; }      // iron, iron, iron
    k.play(A, 'low', 0.1); k.go(A, A.x - d * 5, 0.1); yield 0.11; k.play(A, 'squeeze', 0.2, 0, 1); k.go(A, L.x - d * 27, 0.07, k.eIn); yield 0.07; tap(L, -20, d, 0.7); sfx('shove', 0.5); sfx('bell', 0.3, 0.7); eye(1, 180 + d * 8, 13); k.play(L, 'gutted'); L.airborne = true; L.trail = 0.3; k.go(L, x, 0.24, k.eOut); k.lift(L, -30, 0.24, k.eOut); yield 0.13;
    R.Engine.tween(o, 'swP', sw * 13, 0.16, 'out'); sfx('string', 0.5, 0.9); sfx('clank', 1, 0.8); k.shake(2); k.play(L, 'star'); k.go(L, px + d * 8, 0.15, k.eOut); k.play(A, 'sh_bar'); k.go(A, 180 - d * 26, 0.3, k.eIO); yield 0.17;
    R.Engine.tween(o, 'swP', -sw * 12, 0.18, 'in'); L.flip = d > 0 ? true : false; k.play(L, 'flung'); sfx('yank', 0.6, 0.9); L.trail = 0.3; k.go(L, A.x + d * 42, 0.2, k.eIn); k.lift(L, -8, 0.2, k.eIn); eye(1.34, 178, 9); yield 0.2;
    strike(c, L, d); R.Engine.tween(o, 'swP', 0, 0.5); sfx('clank', 0.5, 1); L.airborne = true; L.y = -7; k.play(L, 'gutted'); k.go(A, A.x - d * 4, 0.2); k.hold(0.05); yield 0.3;      // folded over the end of it
    k.play(A, 'heave', 0.3, 0, 2); k.play(L, 'fall', 0.2); k.go(L, L.x + d * 12, 0.2); k.lift(L, 0, 0.16, k.eIn); yield 0.16; thud(L, 0.4); k.play(L, 'kneel', 0.1); put(2); yield 0.26; k.play(A, 'idle', 0.3); k.play(L, 'kneel', 0.3, 1, 2); k.go(L, L.x + d * 8, 0.24); yield 0.26; k.play(L, 'rise', 0.3); k.go(L, L.x + d * 6, 0.24); yield 0.26;
  });

  // ================================================================ F: his Feint beats your Guard. One stroke
  // You take the high ground: your own pan. He steps into his, and you go up. Then he only steps out.
  add('F', 'stepsoff', '', function* (c, A, L, d, px, rx) {
    var p = B.pan(S, 'p'), offA, x;
    k.play(A, 'tell_S', 0.3, 0, 3); k.go(A, A.x + d * 10, 0.2, k.eIO); tread(); eye(1.1); k.play(L, 'flip', 0.36); k.hop(L, px, 26, 0.38, p.y); sfx('leap', 1.2, 0.6); yield 0.37; seat(L, 'p'); L.flip = d > 0; k.play(L, 'guard', 0.2, 0, 2); sfx('guard_up', 0.9, 0.7); B.swing(S, -0.8); yield 0.16;
    k.play(A, 'walk'); A.flip = d > 0; k.go(A, rx + d * 14, 0.22, k.eLin); yield 0.16; tread(); k.play(A, 'leap', 0.12); k.hop(A, rx, 12, 0.22, B.pan(S, 'r').y); yield 0.22; offA = seat(A, 'r'); A.flip = d < 0; k.play(A, 'stand'); sfx('clank', 0.6, 0.9); tilt(1, 0.4, 'io'); up(14, 4); yield 0.24; sfx('string', 0.6, 0.5); yield 0.16; sfx('land', 0.6, 0.6); sfx('tick', 0.6, 0.6); k.shake(1.5);
    eye(1.6, rx + d * 6, 12); up(0, 9); k.play(A, 'sy_up', 0.2); yield 0.24; sfx('silence', 1, 0.3); k.play(A, 'sc_count'); A.haste = 2.4; sfx('tick', 0.7, 0.8); yield 0.14; sfx('tick', 0.8, 0.8); yield 0.16; eye(1, 180, 14);      // up there you hold your guard against nobody
    offA(); k.play(A, 'walk'); k.go(A, rx + d * 26, 0.2, k.eLin); x = L.x; sfx('step', 0.7, 0.8); yield 0.1; tilt(-1, 0.17, 'in'); up(-4, 12); sfx('clank', 0.8, 0.8); leave(); L.airborne = true; L.y = -68; k.play(L, 'star'); k.lift(L, -76, 0.1, k.eOut); yield 0.1; sfx('whoosh_s', 0.5, 0.8); k.lift(L, 0, 0.13, k.eIn); yield 0.12;
    strike(c, L, d); thud(L, 1); sfx('stone', 0.7, 0.9); sfx('clang', 0.4, 0.8); L.y = -3; k.play(L, 'slam', 0.05, 1, 1); k.go(A, 180 - d * 34, 0.4, k.eLin); yield 0.1;
    tilt(0.3, 0.3, 'out'); k.play(L, 'slam', 0.2, 2, 3); k.halt(L); k.hop(L, px - d * 22, 26, 0.32); sfx('string', 0.9, 0.5); yield 0.3; put(1, A.x + d * 12, -26, 0.3); thud(L, 0.3); k.play(A, 'idle', 0.3); k.play(L, 'tumble', 0.3); k.go(L, L.x - d * 6, 0.2); yield 0.3; k.play(L, 'land', 0.24); yield 0.2;      // and the pan tips you out behind it
  });

  // He tosses a small weight like a coin. You look up; he takes your foot. Then the coin comes down.
  add('F', 'coin', 'l', function* (c, A, L, d, px, rx) {
    var w = { x: A.x + d * 16, y: -28, w: 1, a: 0, k: 2.3 }, x0, x;
    k.play(A, 'sc_pluck', 0.26, 0, 2); k.play(L, 'guard', 0.3, 0, 2); sfx('guard_up', 1, 0.6); eye(1.35, 182); yield 0.24; o.fly = w; sfx('tick', 1.6, 0.9); yield 0.12; sfx('glass_clink', 0.7, 0.6); sfx('whoosh_f', 1.5, 0.5); k.play(A, 'uppercut', 0.12, 1, 2); x0 = w.x; x = L.x; eye(1.05, 180, 6); up(12, 5);
    yield* over(0.42, function (u) { w.x = x0 + (x - x0) * u * 0.6; w.y = -28 - 88 * (1 - (1 - u) * (1 - u)); w.a = u * 14; if (u > 0.4 && L.clip === 'guard') k.play(L, 'lookhands7', 0.2, 1, 1); });
    k.play(A, 'low', 0.1); k.go(A, L.x - d * 46, 0.16, k.eIO); up(0, 9); R.Engine.tween(w, 'y', -230, 0.4, 'out'); yield 0.16; k.cut(A, 'slash2', 0.08); yield 0.08; tap(L, -4, -d, 0.4); sfx('yank', 0.9, 0.9); sfx('lock', 1.1, 0.7); k.play(L, 'slam', 0.12, 0, 0); L.airborne = true; k.lift(L, -12, 0.1, k.eOut); k.go(L, L.x - d * 10, 0.2); yield 0.12; k.lift(L, 0, 0.1, k.eIn); yield 0.1; thud(L, 0.5); k.play(L, 'slam', 0.2, 1, 3); x = L.x + d * 13;
    k.play(A, 'stand'); k.go(A, A.x - d * 6, 0.2); eye(1.5, L.x - d * 14, 9); sfx('silence', 1, 0.2); w.y = -190; yield 0.2; yield* over(0.24, function (u) { w.x = x; w.y = -150 + 144 * u * u; w.a = u * 6; });      // he does not even look
    strike(c, L, d); sfx('tick', 0.8, 1); sfx('glass_clink', 0.5, 0.8); sfx('clang', 1.4, 0.7); gong(x, -8, 5, 40, 0.3, 4); k.shake(4); H.stone(S, x, -4, 12, d); k.hold(0.06); L.airborne = false; L.y = 0; k.play(L, 'slam', 0.16, 2, 4); yield 0.06; o.fly = null; mine(); B.send(S, 'r', 1, x, -8, 0.4, 2.3); eye(1.05, 180, 6); yield 0.22; A.flip = d > 0; k.play(A, 'stand'); yield 0.06; k.play(L, 'kickoff', 0.12, 0, 1); k.hop(L, px - d * 4, 14, 0.24); sfx('leap', 1.2, 0.5); yield 0.24; A.flip = d < 0; k.play(L, 'land', 0.2); yield 0.14;
  });

  // ================================================================ he comes in, and you go down
  function rag(g, x, y, t, l) { var i, w, z; for (i = 0; i < l; i++) { z = M.sin(t * 7 + i * 0.7) * (i / l) * 3; w = i > l - 4 ? 3 : 6; rect(g, INK, x + z - w / 2 - 1, y + i - 1, w + 2, 3); } for (i = 0; i < l; i++) { z = M.sin(t * 7 + i * 0.7) * (i / l) * 3; w = i > l - 4 ? 3 : 6; rect(g, RED[M.sin(i * 0.9 - t * 5) > 0 ? 4 : 3], x + z - w / 2, y + i, w, 1); } }
  function tidy(P, V, e0, f0) { st.each = e0; st.front = f0; st.rise = 0; cam.zf = 0; cam.hold = null; cam.fast = 6; leave(); [P, V].forEach(function (a) { a.y = 0; a.airborne = a.free = a.hidden = false; a.land = ''; }); }
  F.on(ID, {
    // The whole balance is let down out of the dark, notch by notch, and he stands in the lower pan. He steps out of it, and yours comes down where you stand.
    enter: function* (s) {
      lend(s); var P = s.P, V = s.V, e0 = st.each, f0 = st.front, d = P.x < V.x ? -1 : 1, px, i, off, x1 = V.x, x0 = P.x;
      st.each = function (dt) { if (e0) e0(dt); hook(dt); }; P.free = V.free = true; o.lit = 0; o.beamY = 480; o.tilt = 1; o.sw = 0; px = B.pan(s, 'p').x; off = seat(V, 'r'); k.play(V, 'stand'); V.flip = d < 0; P.flip = d > 0;
      try {
        P.x = P.px = px + d * 66; k.play(P, 'walk'); k.go(P, px, 1.5, k.eLin); eye(1.15, 150, 9); for (i = 0; i < 3; i++) { sfx('step', 0.7, 0.6); yield 0.42; } sfx('clank', 0.35, 0.5); R.Engine.tween(o, 'lit', 1, 1.6, 'io'); eye(1, 180, 3); up(34, 3); yield 0.3; k.play(P, 'stand'); yield 0.35;
        for (i = 0; i < 4; i++) { R.Engine.tween(o, 'beamY', [290, 214, 152, 104][i], i < 3 ? 0.3 : 0.2, 'in'); sfx('string', 0.4 + i * 0.06, 0.5); if (i === 2) up(10, 3); yield i < 3 ? 0.3 : 0.2; sfx('clank', 0.8 - i * 0.12, 0.6 + i * 0.13); k.shake(1.5 + i); if (i < 3) yield 0.36 - i * 0.07; }      // chain, stop, chain, stop
        sfx('stone', 0.5, 1); sfx('land', 0.4, 1); k.kick(0, 8); k.shake(6); k.hit.dust(V.x, 0, 1.3); up(0, 4); k.play(V, 'land', 0.3); k.play(P, 'guard', 0.2, 0, 1); yield 0.9;
        eye(1.16, 184, 4); k.play(V, 'stand'); yield 0.6; off(); V.airborne = false; V.y = 0; k.play(V, 'walk'); k.go(V, x1, 0.5, k.eLin); yield 0.2; tread(0.35);
        eye(1, 180, 11); tilt(-1, 0.3, 'in'); sfx('clank', 0.6, 1); sfx('whoosh_s', 0.4, 0.9); yield 0.12; k.play(P, 'flip', 0.36); P.trail = 0.3; k.hop(P, x0 + 4 * -d, 22, 0.36); sfx('leap', 1.1, 0.8); yield 0.18; sfx('stone', 0.6, 1); k.shake(6); k.kick(0, 6); k.hit.dust(px, 0, 1.2); k.hit.slabs(px, 1, 0.7); k.play(V, 'stand'); yield 0.2; k.play(P, 'crouchland', 0.4, 1, 4);      // where you stood
        o.tilt = 0; o.sw = -1; o.sv = 4; for (i = 0; i < 4; i++) { sfx('string', 0.7 - i * 0.05, 0.45 - i * 0.08); yield 0.26; }
        k.play(V, 'heave', 0.3, 0, 1); yield 0.2; o.sw = o.sv = 0; sfx('clang', 0.5, 0.9); sfx('bell_far', 0.7, 0.8); k.shake(2); k.play(P, 'idle', 0.3); yield 0.7; k.play(V, 'idle', 0.3); k.go(P, x0, 0.3); yield 0.4;      // one touch, and it hangs level
      } finally { o.lit = 1; o.beamY = 104; if (V.x !== x1) V.x = x1; P.x = x0; o.tilt = o.sw = o.sv = 0; tidy(P, V, e0, f0); V.flip = d < 0; P.flip = d > 0; k.halt(P); k.halt(V); }
    },
    // He pours his whole pan out for you, and you sink: you weigh something. Then he tears a scrap off his scarf and lays that in it.
    lost: function* (s) {
      if (R.Scenes.nfight) R.Scenes.nfight.line = null; lend(s); var P = s.P, V = s.V, e0 = st.each, f0 = st.front, d = P.x < V.x ? -1 : 1, i, p, r = { on: false, x: 0, y: 0, l: 15 }, px = B.pan(s, 'p').x, rx = B.pan(s, 'r').x, t;
      // the last picture stays until the next fight has fresh options; then all of this takes itself away
      function each(dt) { if (!o.scrap) { if (st.front === front) st.front = f0; if (st.each === each) st.each = e0; st.rise = 0; cam.zf = 0; cam.hold = null; cam.fast = 6; P.free = V.free = false; if (e0) e0(dt); return; } if (e0) e0(dt); hook(dt); if (r.pan) { var q = B.pan(S, 'r'); r.x = q.x; r.y = q.y - r.l; } }
      function front(g, ox, fy, z) { if (f0) f0(g, ox, fy, z); if (r.on && o.scrap) rag(g, r.x - ox, fy + r.y, r.pan ? 0 : st.clock, r.l); }
      o.scrap = true; st.each = each; st.front = front;
      mine(); k.halt(P); k.halt(V); P.free = V.free = true; P.y = V.y = 0; P.airborne = V.airborne = false; P.flip = d > 0; if (P.clip !== 'kneel') k.play(P, 'kneel', 0.4); eye(1.1, 180, 3);
      // he hooks your pan down to the floor and drags you in by the hood
      V.flip = d < 0; k.play(V, 'walk'); t = M.abs(P.x - d * 42 - V.x) / 60; k.go(V, P.x - d * 42, t, k.eLin); for (i = 0; i < 2; i++) { tread(); yield M.max(0.15, t / 2); } k.play(V, 'heave', 0.3, 0, 1); sfx('yank', 0.5, 0.9); tilt(-1, 0.4, 'io'); yield 0.36; sfx('stone', 0.7, 0.8); k.shake(3); yield 0.14;
      k.play(P, 'caught', 0.3, 1, 2); k.play(V, 'hurl', 0.5, 0, 2); sfx('yank', 0.8, 0.8); k.hop(P, px, 16, 0.4); yield 0.4; thud(P, 0.4); seat(P, 'p'); k.play(P, 'sh_sit'); P.flip = d > 0; yield 0.3;
      // he lets go, and you are up under the beam at once
      k.play(V, 'stand'); tilt(o.panR ? 1 : 0.6, 0.26, 'in'); up(14, 4); yield 0.24; sfx('clank', 0.5, 1); sfx('stone', 0.6, 0.7); k.shake(4); yield 0.42;
      V.flip = d > 0; k.play(V, 'walk'); k.go(V, rx + d * 34, 0.7, k.eLin); tread(); yield 0.36; tread(); yield 0.34; V.flip = d > 0; k.cut(V, 'uppercut', 0.14); yield 0.14;
      if (o.listR.length) yield* B.tip(S, 'r'); else yield 0.3;      // all of it, out
      o.sw = o.sv = 0; o.tilt = o.panR ? 1 : H.cl(o.tilt, -1, 1); k.play(V, 'stand'); tilt(-0.9, 1.1, 'io'); up(0, 2); eye(1.06, 176, 2); for (i = 0; i < 4; i++) { sfx('string', 0.8 - i * 0.08, 0.35); yield 0.27; } sfx('bell_far', 0.9, 0.6); k.play(P, 'kneel', 0.5, 1, 2); yield 0.36;
      // so little: a hand's length of red
      eye(1.5, V.x + d * 2, 4); k.play(V, 'sh_tear'); yield 0.42; sfx('curtain', 1.8, 0.7); sfx('yank', 1.4, 0.4); r.on = true; r.x = V.x - d * 18; r.y = -30; p = V.flip ? -1 : 1; r.x = V.x + p * 20; yield 0.5; eye(1.04, 180, 3);
      p = B.pan(S, 'r'); t = [r.x, r.y]; yield* over(0.4, function (u) { r.x = t[0] + (p.x + d * 14 - t[0]) * u; r.y = t[1] + (p.y - 26 - t[1]) * u; }); sfx('silence', 1, 1.4); t = r.x; i = r.y; yield* over(0.8, function (u) { p = B.pan(S, 'r'); r.x = t + (p.x - t) * u + M.sin(u * 9) * 5; r.y = i + (p.y - 9 - i) * u; r.l = 15 - 6 * u; });
      r.pan = true; yield 0.42;      // nothing. Then the beam begins to move
      sfx('tick', 0.5, 0.9); tilt(1, 1.6, 'io'); eye(1, 180, 2); up(10, 2); R.Engine.tween(o, 'lit', 0.35, 2.4, 'io'); V.flip = d > 0; for (i = 0; i < 6; i++) { sfx('string', 0.5 + i * 0.05, 0.4); if (i === 1) k.play(P, 'sh_sit'); if (i === 3) { k.play(V, 'walk'); V.flip = d > 0; k.go(V, 180 - d * 14, 1.2, k.eLin); } yield 0.27; }
      B.strike(S); k.shake(3); k.play(V, 'stand'); yield 0.36; V.flip = d < 0; k.play(V, 'walk'); k.go(V, V.x + d * 104, 1.7, k.eLin); for (i = 0; i < 4; i++) { sfx('step', 0.45, 0.6 - i * 0.12); yield 0.36; }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
