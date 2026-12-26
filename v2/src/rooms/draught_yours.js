// SHOW ME MY RIVAL 2.0 - the Draught: what you win there, the blows that meet, and the three that put him over the edge. Flags and tools as in _fort.js.
// Everything in here is footing: a heel over nothing, a stone that tips, a wind that is on somebody's side.
//   e   whose heels are over the drop before the blow (S.o.edge). A Strike or a Feint on him who stands there takes his stone: back() gives each fall its own way in again.
//   A Guard turns the wind: both are carried the length of the wall, s = 1 to his end, -1 to yours. home(): where one stands when it is over.
// Shared with the deeds (draught_deeds.js): R.Draught = D: the drop, how he hangs, brush tools.
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, G = R.Rig7, V7 = G.POSE.rival, P7 = G.POSE.player, PR = R.Pal.R7, INK = PR.night[0], ID = 'draught', sfx = H.sfx, rad = H.rad, cl = H.cl;
  function near(S, z, x) { H.near(S, z > 1 ? 1 + (z - 1) * 1.8 : 1, x); }
  var CLOTH = [PR.wood[4], PR.wood[3], PR.wood[2]], VS = [1.42, 1.58], PS = [1.32, 1.42];

  // ================================================================ poses. Same units and letters as poses7.js
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function small(p) { var r = mix(p, {}), k, q = 'hnfgao'; for (k = 0; k < 6; k++) if (p[q[k]]) r[q[k]] = [p[q[k]][0] * 0.74, p[q[k]][1] * 0.67]; return r; }
  function clip(n, dur, o, his, yours) { o.quiet = true; G.clip(n, dur, o); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || (his ? his.map(small) : P7.stand.slice(0, 1)); }
  // arms like the sails of a mill: the heels are over nothing
  clip('dy_teeter', [90, 90, 90, 90], { loop: true, fast: 0.05 }, [
    { h: [1, 15], n: [-4, 26], b: 1.8, f: [6, 3], g: [-3, 0], a: [6, 35], s: 70, e: 1, o: [-12, 34], oe: 1, fg: 1, r: 16 }, { h: [0, 15], n: [-2, 26.4], b: 0.6, f: [8, 7], g: [-2, 0], a: [13, 24], s: 24, o: [-14, 22], fg: 1, r: -8 },
    { h: [-1, 14.6], n: [2, 25], b: -1.8, f: [4, 0], g: [-6, 4], a: [9, 12], s: -30, o: [-11, 12], fg: 1, r: -26 }, { h: [0, 15], n: [-1, 26], f: [7, 4], g: [-3, 0], a: [13, 31], s: 46, e: 1, o: [-13, 31], oe: 1, fg: 1, r: 4 }]);
  // blade on blade, and the wind has both of them: one lies on it with his chest, the other with his back
  function leaning(p, sk, d) { return [0, 5, -12, -16].map(function (q, i) { return G.turned(mix(p[i & 1], { r: d < 0 ? -4 : 8 }), d < 0 ? d + q : d - q, sk, 0, 0); }); }
  clip('dy_leanf', [160, 160, 160, 160], { loop: true, loopFrom: 2, fast: 0.12 }, leaning(V7_('lock'), VS, -30), leaning(P7_('lock'), PS, -30));
  clip('dy_leanb', [160, 160, 160, 160], { loop: true, loopFrom: 2, fast: 0.12 }, leaning(V7_('lock'), VS, 30), leaning(P7_('lock'), PS, 30));
  clip('dy_leanw', [160, 160], { loop: true, fast: 0.12 }, [-15, -19].map(function (q, i) { return G.turned(mix(V7.guard ? V7.guard[i % V7.guard.length] : V7.lock[i], { r: 6 }), q, VS, 0, 0); }));
  function V7_(n) { return V7[n]; } function P7_(n) { return P7[n]; }
  // you, straight out from a pole like a flag; and under your own cloak like a kite
  clip('dy_flag', [80, 80], { loop: true, fast: 0.05, rise: 1 }, null, [{ h: [-9, 14.4], n: [-0.6, 16], b: -1, f: [-19, 17], g: [-18, 11], a: [7, 18.6], o: [7, 13], of: 1, l: 0, in: 2, s: 205, r: 14 }, { h: [-9, 15], n: [-0.6, 16.4], b: -0.4, f: [-19, 13], g: [-18, 17], a: [7, 18.6], o: [7, 13], of: 1, l: 0, in: 2, s: 205, r: 10 }]);
  clip('dy_kite', [110, 110], { loop: true, fast: 0.06, rise: 1 }, null, [{ h: [-1, 9.6], n: [0, 18.6], b: 0.8, f: [-5, 3], g: [-8, 1], a: [8.6, 28], e: 1, o: [-7.6, 28.4], oe: 1, fg: 1, l: 0, in: 2, s: 205, r: 10 }, { h: [-2, 9.8], n: [0, 18.8], b: 1, f: [-7, 4.6], g: [-9, 1.6], a: [8.6, 28.6], e: 1, o: [-7.6, 27.6], oe: 1, fg: 1, l: 0, in: 2, s: 205, r: 14 }]);
  clip('dy_grab', [140, 140], { loop: true, fast: 0.04, rise: 1 }, null, [{ h: [-2, 9.6], n: [0, 18.6], b: 0.6, f: [-3, 1], g: [-7, 0], a: [5, 32.6], e: 1, o: [-6, 13], fg: 1, l: 0, in: 2, s: 205, r: 26 }, { h: [-2.6, 9.6], n: [0, 18.8], b: 0.8, f: [-5, 1.6], g: [-9, 1], a: [5, 32.6], e: 1, o: [-7, 14], fg: 1, l: 0, in: 2, s: 205, r: 30 }]);
  // he pushed against something that is not there: like a gate that falls shut
  clip('dy_topple', [120, 90, 70, 400], { contact: 3, snap: [0.2, 0, 0, 0], fast: 0.05 }, [{ h: [0, 14], n: [7, 23], b: -1, f: [6, 0], g: [-10, 2], a: [16, 23], s: 20, o: [15, 17], of: 1, fg: 1, r: 10 }, { h: [2, 12], n: [12, 17], b: -0.6, f: [2, 1], g: [-13, 5], a: [21, 15], s: -10, o: [20, 9], of: 1, fg: 1, r: 14 }, { h: [3, 7], n: [15, 9], f: [-6, 1], g: [-13, 8], a: [22, 4], s: 0, o: [21, 2], of: 1, r: 10 }, { h: [3, 4], n: [14, 4.4], b: 0.4, f: [-11, 0], g: [-12, 4], a: [22, 2], s: 0, o: [16, 1], of: 1, r: -14 }]);
  // over the edge with the neck, not with the feet
  clip('dy_look', [160, 700], { fast: 0.1 }, [{ h: [-1, 15.4], n: [4, 25.4], b: -1, f: [6, 0], g: [-7, 0], a: [-7, 15], s: 200, o: [4, 15], of: 1, r: -24 }, { h: [-3, 14.6], n: [6.4, 23], b: -1.8, f: [6, 0], g: [-8, 0], a: [-8, 14.6], s: 198, o: [8, 11.6], of: 1, fg: 1, r: -42 }]);
  // on the last stone: straight. He looks down. Then at you
  clip('dy_straight', [300, 300], { fast: 0.16 }, [mix(V7.stand[0], { h: [0, 16], n: [1.4, 27], a: [8, 13], s: -70, o: [-6, 15], fg: 1, r: -44 }), mix(V7.stand[0], { h: [0, 16.2], n: [0, 27.8], a: [8, 13], s: -70, o: [-6, 15], fg: 1, r: 2 })]);
  // both hands low: you have put it away and wait
  clip('dy_wait', [600, 600], { loop: true, fast: 0.2 }, null, [mix(P7.stand[0], { a: [-3, 9.4], l: 0, in: 2, s: 205, r: -4 }), mix(P7.stand[1], { a: [-3, 9.2], l: 0, in: 2, s: 205, r: -4 })]);
  // your sword goes down between two stones, with everything on it
  clip('dy_wedge', [110, 60, 420], { contact: 1, snap: [0.5, 0, 0], fast: 0.04 }, null, [{ h: [-1, 11], n: [-1, 20], b: 1.4, f: [6, 0], g: [-6, 0], a: [4, 30], e: 1, s: -86, o: [3, 28], oe: 1, of: 1, r: 8 }, { h: [0, 5.6], n: [5, 12.4], b: -1.6, f: [7, 0], g: [-9, 0], a: [10.4, 12], s: -88, l: 12, o: [9.6, 14], of: 1, r: -26 }, { h: [0, 6], n: [4, 13], b: -1, f: [7, 0], g: [-9, 0], a: [10.4, 11], s: -76, l: 11, o: [9.6, 13], of: 1, r: 14 }]);

  // ================================================================ brush tools
  function fill(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, M.max(0.5, M.round(w * 2) / 2), M.max(0.5, M.round(h * 2) / 2)); }
  function seg(g, c, x0, y0, x1, y1, w, w1) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i, u, q; for (i = 0; i <= n; i++) { u = i / n; q = w1 === undefined ? w : w + (w1 - w) * u; fill(g, c, x0 + (x1 - x0) * u - q / 2, y0 + (y1 - y0) * u - q / 2, q, q); } }
  // a filled shape with a torn edge, row by row. rag: how torn
  function shape(g, c, p, rag, seed) {
    var n = p.length, i, j, y, x, lo = 1e9, hi = -1e9, xs, b = R.Grit.beat(), a, z; for (i = 1; i < n; i += 2) { lo = M.min(lo, p[i]); hi = M.max(hi, p[i]); } lo = M.floor(M.max(-20, lo)); hi = M.min(560, hi); g.fillStyle = R.Pal.hex[c]; rag = rag || 0;
    for (y = lo; y < hi; y++) { xs = []; for (i = 0, j = n - 2; i < n; j = i, i += 2) if ((p[i + 1] > y + 0.5) !== (p[j + 1] > y + 0.5)) xs.push(p[i] + (y + 0.5 - p[i + 1]) / (p[j + 1] - p[i + 1]) * (p[j] - p[i])); xs.sort(function (u, v) { return u - v; });
      for (i = 0; i + 1 < xs.length; i += 2) { a = xs[i] - rag * R.Grit.h(y >> 1, b, (seed || 0) + i); z = xs[i + 1] + rag * R.Grit.h(y >> 1, b + 5, (seed || 0) + i); x = M.round(a); if (z > a) g.fillRect(x, y, M.max(1, M.round(z) - x), 1); } }
  }
  function turnPts(p, x, y, a) { var r = [], i, c = M.cos(a), s = M.sin(a); for (i = 0; i < p.length; i += 2) r.push(x + p[i] * c - p[i + 1] * s, y + p[i] * s + p[i + 1] * c); return r; }
  function rig(a) { return G.stateOf(a); }
  function pt(a, i) { var s = rig(a); return { x: a.x + (a.flip ? -1 : 1) * s.P[i], y: a.y - s.P[i + 1] }; }      // 11 the sword hand, 16 the other, 2 the neck, 0 the hip, 5 7 the feet
  function tip(a) { var s = rig(a), c = s.hist, u = c[2] * PI / 180; return { x: a.x + (a.flip ? -1 : 1) * (c[0] + M.cos(u) * c[3]), y: a.y - (c[1] + M.sin(u) * c[3]) }; }
  // a stone out of the wall: black, with a light upper edge
  var BLOCK = [-11, -1, -4, -2, 3, 0, 11, -1, 10, 13, 12, 22, 7, 31, -3, 34, -9, 26, -12, 12];
  function block(g, x, y, a, k) { var p = BLOCK.map(function (v) { return v * (k || 1); }), q = turnPts(p, x, y, a), i; shape(g, INK, q, 1.4, 3); for (i = 0; i < 6; i += 2) seg(g, PR.bone[4], q[i], q[i + 1], q[i + 2], q[i + 3], 1.6); seg(g, PR.steel[2], q[6], q[7], q[8], q[9], 1); q = turnPts([-6, 9, 4, 7, -3, 17, 6, 20].map(function (v) { return v * (k || 1); }), x, y, a); seg(g, PR.steel[2], q[0], q[1], q[2], q[3], 1); seg(g, PR.steel[1], q[4], q[5], q[6], q[7], 1); }

  // ================================================================ words of this room
  function home(S, a) { return S.mid + (a === S.P ? -33 : 33); }
  function wind(S) { return S.o.edge === 'p' ? -1 : 1; }                // where it blows
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e); }
  function rim(S, e) { return e > 0 ? S.o.rightT : S.o.leftT; }
  function thud(S, x, v) { var k = S.kit; k.ring(x, 0, 30 + 26 * v, 0.22, 0.3, 11, 4); k.puff(x - 10, -80, true); k.puff(x + 10, 80, true); k.shake(2 + 3 * v); k.kick(0, 4 + 4 * v); sfx('land', 0.6, 1); sfx('stone', 0.7, 0.5 * v); }
  function snow(S, x, y, n, dir, v) { S.kit.burst('ash', x, y, n, dir, 0.9, v || 2); }
  function crumbs(S, x, e, n) { S.st.fx.burst('shard', x, 2, n || 6, { dir: e > 0 ? 0.6 : PI - 0.6, spread: 1.6, speed: 0.9, colors: [5, 6, 7, 8] }); }
  // The stone under him goes: the place lets it tip and fall by itself (draught_place.js); this is what is seen and felt of it up here
  function crumble(S, at, e) { S.kit.shake(4); sfx('guard_break', 0.45, 0.7); crumbs(S, at - e * 20, e, 10); }
  // He was hit. If the stone under him went, he gets off it in one of four ways; if not, he goes along the wall and the wind brings him back
  function* back(c, S, L, n0, at, how) {
    var k = S.kit, e = L === S.V ? 1 : -1, x = home(S, L), t; L.trail = 0; L.flip = e > 0;
    if (S.o.stones >= n0) {
      t = L.x + e * 40; t = cl(e > 0 ? M.max(L.x + 6, M.min(t, x + 12)) : M.min(L.x - 6, M.max(t, x - 12)), S.o.leftT + 10, S.o.rightT - 8);
      if (how === 'leap') { k.play(L, 'launch', 0.3); k.hop(L, t, 18, 0.32); yield 0.32; k.play(L, 'crouchland', 0.26, 1, 3); L.skid = 0.2; yield 0.2; }
      else if (how === 'belly') { k.play(L, 'tumble', 0.44); k.go(L, t, 0.42, k.eOut); L.skid = 0.4; yield 0.46; k.play(L, 'kneel', 0.1); yield 0.08; }
      else { k.play(L, how === 'run' ? 'stagger' : 'skid', 0.4); k.go(L, t, 0.38, k.eOut); L.skid = 0.4; for (t = 0; t < 6; t++) { k.spark(L.x + e * 6, -1, 3, rad(-e, 0.5), 0.8, 150, 23, 21); yield 0.06; } }
      return;
    }
    if (how === 'leap') {                        // on one heel, both arms round, and off it as it goes
      k.play(L, 'dy_teeter'); k.go(L, at - e * 4, 0.14, k.eOut); yield 0.12; crumble(S, at, e); L.t = 0; yield 0.3; k.lift(L, 9, 0.14, k.eIn); yield 0.12; k.play(L, 'leap', 0.1); sfx('leap', 0.6); k.hop(L, x, 20, 0.34); yield 0.33; H.ground(L, k); k.play(L, 'crouchland', 0.3, 1, 3); thud(S, L.x, 0.4); yield 0.14;
    } else if (how === 'belly') {                // his legs are over it already; his hands are not
      k.play(L, 'dy_look', 0.12, 0, 1); k.go(L, at - e * 12, 0.14, k.eOut); yield 0.12; crumble(S, at, e); L.flip = e > 0; k.play(L, 'nd_crawl'); k.lift(L, 7, 0.2, k.eIn); yield 0.26; sfx('step', 0.5, 0.8); k.lift(L, 0, 0.2); for (t = 0; t < 2; t++) { k.go(L, L.x + (x - L.x) * (t ? 1 : 0.55), 0.22, k.eIO); k.spark(L.x, -1, 3, -PI / 2, 1.4, 90, 23, 21); sfx('stone', 0.8, 0.4); yield 0.24; }
    } else if (how === 'run') {                  // up the falling stone as if it were a stair
      k.go(L, at - e * 3, 0.12, k.eOut); k.play(L, 'stagger', 0.2, 0, 1); yield 0.12; crumble(S, at, e); k.lift(L, 16, 0.2, k.eIn); yield 0.16; L.flip = e > 0; k.play(L, 'sprint'); k.go(L, at - e * 24, 0.24, k.eLin); for (t = 0; t < 3; t++) { sfx('step', 0.7 + t * 0.14); yield 0.07; } k.lift(L, 0, 0.1); k.go(L, x, 0.36, k.eOut); yield 0.18; k.play(L, 'skid', 0.24); L.skid = 0.2; yield 0.18;
    } else {                                     // the point of the sword goes in, and he comes round it
      k.play(L, 'skid', 0.2); k.go(L, at - e * 5, 0.13, k.eOut); L.skid = 0.2; yield 0.13; crumble(S, at, e); k.play(L, 'dy_teeter'); yield 0.18; k.play(L, 'low', 0.1, 0, 0); L.flip = e > 0; sfx('clang', 0.7); k.spark(at - e * 26, -2, 9, -PI / 2, 1.4, 170, 23, 22); k.lift(L, 6, 0.08); yield 0.1; k.play(L, 'slide', 0.24, 0, 3); k.lift(L, 0, 0.16); k.go(L, x, 0.28, k.eOut); L.skid = 0.26; yield 0.28;
    }
    H.ground(L, k);
  }
  function step(S, A, how) { var k = S.kit, x = home(S, A); if (M.abs(A.x - x) < 7) return; k.play(A, how || 'dash', how ? undefined : 0.2); A.flip = A === S.V; k.go(A, x, M.max(0.24, M.abs(A.x - x) / 270), k.eOut); }
  var OLD = R.Draught || {}; R.Draught = { drop: OLD.drop, fill: fill, seg: seg, shape: shape, turn: turnPts, pt: pt, tip: tip, rig: rig, tw: tw, block: block, mix: mix, clip: clip, thud: thud, snow: snow, crumbs: crumbs, CLOTH: CLOTH };
  function add(cell, id, who, flags, fn) { F.add(ID, cell, id, who, flags, function* (c, A, L, d, S) { d = A === S.P ? 1 : -1; c.d = d; yield* fn(c, A, L, d, S, S.kit, S.o.stones, rim(S, L === S.V ? 1 : -1)); }); }

  // ================================================================ STRIKE against his FEINT

  // He holds the longest sword in the world out over the drop, to where you were. You run home along it
  add('S', 'tightrope', 'p', 'h', function* (c, A, L, d, S, k, n0, at) {
    var x = A.x, n, q, u;
    near(S, 1.05); k.play(L, 'tell_F', 0.16, 0, 3); k.play(A, 'tell_G', 0.14, 0, 2); yield 0.15; k.cut(L, 'thrust', 0.13); k.go(L, x + d * 72, 0.15, k.eIn); L.trail = 0.1; sfx('whoosh_f', 0.6); yield 0.06;
    k.play(A, 'leap', 0.07); A.trail = 0.3; sfx('leap', 1.2); k.hop(A, x + d * 2, 34, 0.24, -26); yield 0.08; L.haste = 0; sfx('string', 0.5, 0.7); snow(S, x, -26, 10, rad(d, PI), 2); near(S, 1.25, x + d * 34); yield 0.16;
    A.airborne = false; k.halt(A); q = tip(L); k.play(A, 'crouchland', 0.1, 1, 2); sfx('clang', 1.7, 0.5); tw(L, 'y', 3, 0.08); yield 0.13; tw(L, 'y', 0, 0.1);      // it gives, and it bears you
    k.play(A, 'sprint'); u = A.x; for (n = 0; n < 5; n++) { k.go(A, u + (L.x - d * 24 - u) * (n + 1) / 5, 0.068, k.eLin); A.y = -24 - n; sfx('step', 1.5 + n * 0.12); sfx('clang', 1.5 + n * 0.16, 0.2); k.spark(A.x, A.y, 3, -PI / 2, 2, 90, 23, 22); S.st.cam.hold = A.x + d * 14; yield 0.068; }
    k.play(A, 'leap', 0.05); k.lift(A, -52, 0.12, k.eOut); k.go(A, L.x - d * 26, 0.12); yield 0.1; k.pose(A, 'overback', 1); k.ts(0.35); yield 0.03; k.ts(1); k.cut(A, 'axe', 0.07); k.lift(A, -24, 0.07, k.eIn); yield 0.07;
    k.line(A.x + d * 8, -92, L.x - d * 4, -30, 6, 0.2); H.land(c, S, d); near(S, 1.05); k.play(A, 'flip', 0.36, 1, 5); k.hop(A, home(S, A), 26, 0.4); A.land = 'crouchland'; k.play(L, 'hit', 0.1, 0, 1); yield 0.06; yield* back(c, S, L, n0, at, 'plant'); yield 0.06;
  });

  // Your sword goes under the slab he stands on. His end is down, yours is up, and you jump
  add('S', 'seesaw', 'p', '', function* (c, A, L, d, S, k, n0, at) {
    var m = (A.x + L.x) / 2, w = { a: 0, on: 0, y: 0 }, x;
    near(S, 1.15); k.play(L, 'tell_F', 0.18, 0, 3); k.go(L, m + d * 27, 0.16); yield 0.14; k.cut(L, 'feint', 0.16); yield 0.06; k.play(A, 'low', 0.1, 0, 0); k.go(A, m - d * 38, 0.12); A.skid = 0.1; yield 0.12;
    S.fx.back.push(function (g, ox, fy) { if (!w.on) return; var X = m - ox, Y = fy - 8 * w.on + w.y, q = turnPts([-31, -4, 31, -4, 32, 3, -30, 3], X, Y, w.a); shape(g, PR.bone[4], turnPts([-31, -5, 31, -5, 31, -3, -31, -3], X, Y, w.a), 0, 1); shape(g, INK, q, 1, 7); seg(g, PR.steel[2], q[6], q[7] - 3, q[4], q[5] - 3, 1); shape(g, INK, [X - 8, fy + 1, X - 3, Y + 1, X + 3, Y + 1, X + 8, fy + 1], 1, 9); });
    k.play(A, 'dy_wedge', 0.3, 1, 2); H.clang(S, A.x + d * 14, -2, 0.4); H.stone(S, A.x + d * 14, -3, 12, d); sfx('stone', 0.8); yield 0.1; w.on = 1; tw(w, 'a', d * 0.27, 0.14, 'out'); sfx('stone', 0.45); sfx('yank', 0.6); k.shake(2.4); k.play(L, 'stagger', 0.3, 0, 1); k.go(L, m + d * 26, 0.1); yield 0.2;      // up comes your end
    k.play(A, 'leap', 0.08); A.trail = 0.3; sfx('leap', 1); k.hop(A, m - d * 24, 44, 0.36, -2); yield 0.12; k.play(A, 'tell_S', 0.1, 1, 3); near(S, 1, m + d * 8); yield 0.13; k.play(A, 'crouchland', 0.2, 0, 2); yield 0.11; H.ground(A, k); A.y = -2;
    tw(w, 'a', -d * 0.27, 0.06, 'in'); sfx('slam', 0.7); sfx('stone', 0.5); thud(S, A.x, 0.7); k.hold(0.05); k.play(L, 'undone', 0.3); L.trail = 0.3; k.hop(L, m + d * 28, 74, 0.7); sfx('whoosh_s', 0.7); yield 0.16;                                             // and up goes he
    k.play(A, 'leap', 0.08); k.lift(A, -60, 0.2, k.eOut); k.go(A, m, 0.2); A.trail = 0.3; yield 0.2; k.cut(A, 'spin', 0.08); k.go(A, L.x - d * 34, 0.08); k.halt(L); tw(L, 'y', -56, 0.08); yield 0.08; k.slash(A.x + d * 8, A.y - 18, 32, rad(d, 0), d, 9, 0.7, 1); H.land(c, S, d); k.play(L, 'flung', 0.24, 2, 5); k.go(L, cl(L.x + d * 22, S.o.leftT + 8, n0 > S.o.stones ? at - 4 : S.o.rightT - 8), 0.2); tw(L, 'y', 0, 0.28, 'in'); k.play(A, 'flip', 0.3, 1, 5); k.hop(A, home(S, A), 6, 0.32); A.land = 'land'; near(S, 1.05); tw(w, 'a', 0, 0.2); tw(w, 'y', 9, 0.28); yield 0.3;
    w.on = 0; H.ground(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 0.8); yield 0.1; yield* back(c, S, L, n0, at, 'belly');
  });

  // You kick a stone into the wind. It misses him. He has time to be pleased. The wind has it, and gives it back
  add('S', 'comeback', 'p', '', function* (c, A, L, d, S, k, n0, at) {
    var v = -wind(S), b = { x: A.x + d * 13, y: -6, a: 0, on: true }, up = v * d > 0, far;
    S.fx.front.push(function (g, ox, fy) { if (b.on) block(g, b.x - ox, fy + b.y - 6, b.a, 0.66); });
    near(S, 1.15); k.play(L, 'tell_F', 0.2, 0, 3); k.cut(A, 'low', 0.08); sfx('stone', 1.2); H.stone(S, b.x, -3, 6, d); yield 0.12; tw(b, 'y', -20, 0.1, 'out'); k.cut(A, 'punt', 0.12); if (!up) A.flip = d > 0; yield 0.12;
    sfx('shove', 1.3); sfx('hit', 1.6, 0.6); k.ring(b.x, b.y, 16, 1, 0.14, 23, 3); k.hold(0.05); k.shake(2); far = up ? L.x + d * 46 : A.x - d * 58; tw(b, 'x', far, 0.4, 'out'); tw(b, 'y', -44, 0.3, 'out'); tw(b, 'a', v * 7, 0.42, 'lin'); near(S, 1, up ? S.mid + d * 8 : S.mid - d * 22); sfx('whoosh_f', 0.9); yield 0.12;
    if (up) k.play(L, 'sway', 0.2, 0, 1); else k.play(L, 'tell_G', 0.2, 0, 1); yield 0.24; if (!up) A.flip = d < 0; k.play(L, 'stand', 0.2); k.play(A, 'low', 0.2, 0, 0); sfx('tick', 0.7); yield 0.18;      // it stands still in the air, out there
    sfx('gust', 1); snow(S, far, -40, 12, v > 0 ? PI : 0, 3); tw(b, 'x', L.x - d * (up ? -5 : 5), 0.22, 'in'); tw(b, 'y', up ? -36 : -32, 0.22, 'in'); tw(b, 'a', 0, 0.22); if (!up) { k.play(A, 'slide'); yield 0.08; k.play(A, 'sprint'); k.go(A, L.x - d * 40, 0.14, k.eIn); yield 0.14; } else yield 0.22;
    L.white = 30; b.on = false; sfx('hit', 0.6); sfx('stone', 1.3); S.st.fx.burst('shard', L.x, -34, 24, { dir: -v, spread: 4, speed: 1.8, colors: [5, 6, 7, 8] }); k.hold(0.07); k.shake(3); if (up) { k.play(L, 'stagger', 0.2, 0, 1); k.go(L, L.x - d * 16, 0.14); } else k.play(L, 'hit', 0.2, 0, 1); near(S, 1.2); k.play(A, 'tell_S', 0.08, 2, 3); yield 0.09;
    k.cut(A, 'slash2', 0.08); k.go(A, L.mx1 - d * 27, 0.08, k.eIn); A.trail = 0.15; yield 0.08; k.arc(A, 1, 38, 1); H.land(c, S, d); near(S, 1.05); k.play(L, 'launch', 0.16, 0, 1); yield 0.08; step(S, A, 'skid'); yield* back(c, S, L, n0, at, 'run'); yield 0.06;
  });

  // ================================================================ GUARD against his STRIKE: the two of you change your places, and the wind changes with you

  // His sword is in the stone. So it is a pole. You go round it twice, and the second time he is in the way
  add('G', 'maypole', 'p', 'h', function* (c, A, L, d, S, k) {
    var s = -wind(S), x, u, a, n, r, last, T = 0.8, t = 0, w = { y: 0 }, hx;
    near(S, 1.1); k.play(A, 'tell_G', 0.14, 0, 2); k.play(L, 'leap', 0.12); L.trail = 0.4; sfx('leap', 0.6); k.hop(L, A.x + d * 38, 34, 0.36); yield 0.17; k.cut(L, 'strike', 0.18); sfx('swing', 0.6); yield 0.12; k.play(A, 'dash', 0.1); k.go(A, A.x - d * (s > 0 ? 3 : 16), 0.1); yield 0.08;
    H.ground(L, k); k.play(L, 'idle', 0.05); x = L.x - d * 13; L.y = 3; thud(S, x, 0.9); sfx('clang', 0.5); H.stone(S, x, -3, 16, -d); k.hold(0.08); k.play(L, 'dy_planted'); sfx('string', 0.4, 0.8); yield 0.16;      // it stays in
    k.play(A, 'leap', 0.08); k.go(A, x - d * 14, 0.13, k.eOut); k.lift(A, -26, 0.13, k.eOut); sfx('leap', 1.1); yield 0.13; n = ''; A.trail = 0.9; near(S, 1.15, x);
    last = s * d > 0 ? 2.02 : 2.5;                                        // in turns: it ends on your side of the pole, or on his
    while (t < T) { yield 0.016; t += 0.016; u = M.min(1, t / T); u = last * u * (0.6 + 0.4 * u); a = PI + u * 2 * PI; hx = M.cos(a); k.halt(A); A.x = A.px = x + d * hx * 11; A.y = -27 - 3 * M.sin(a) - 2 * u; A.flip = d * hx > 0; S.st.top = M.sin(a) > 0 ? 'p' : 'r'; r = M.abs(hx) > 0.5 ? 'dy_flag' : 'dy_ball'; if (r !== n) { n = r; k.play(A, r); if (r === 'dy_ball') { sfx('whoosh_f', 1 + u * 0.25, 0.8); sfx('string', 0.6 + u * 0.1, 0.4); snow(S, x, -44, 6, M.sin(a) > 0 ? 0 : PI, 2.4); } } }
    S.st.top = 'p'; A.x = A.px = L.x - s * 27; A.flip = s < 0; k.cut(A, 'kick', 0.05); A.y = -14; yield 0.05; H.land(c, S, s); L.y = 0; H.stone(S, x, -4, 14, s); sfx('door_burst', 1.3, 0.5); wheel(S, s); near(S, 1);
    L.flip = s > 0; k.play(L, 'flung', 0.3); L.trail = 0.3; k.hop(L, home(S, L) - s * 26, 22, 0.32); if (s > 0) { k.play(A, 'flip', 0.3, 1, 5); k.hop(A, A.x + 14, 20, 0.3); } else { k.play(A, 'dy_flag'); k.hop(A, home(S, A) + 8, 44, 0.5); } yield 0.32;
    H.ground(L, k); k.play(L, 'skid', 0.3); L.flip = s > 0; k.go(L, home(S, L), 0.36, k.eOut); L.skid = 0.36; S.st.top = 'p'; if (s > 0) { k.play(A, 'sprint'); k.go(A, home(S, A), 0.34, k.eLin); } for (n = 0; n < 5; n++) { k.spark(L.x + s * 7, -1, 4, rad(-s, 0.5), 0.8, 190, 23, 21); sfx('step', 0.6 + n * 0.05, 0.4); yield 0.06; } H.ground(A, k); k.play(A, 'crouchland', 0.24, 1, 3); A.flip = false; L.flip = true; if (s > 0) { crumbs(S, S.o.rightT, 1, 9); k.play(L, 'dy_teeter', 0.3); } else crumbs(S, S.o.leftT, -1, 9); yield 0.26;
  });
  clip('dy_planted', [260, 260], { loop: true, fast: 0.05 }, [{ h: [-9, 9], n: [-3.4, 18.6], b: -1.4, f: [3, 0], g: [-15, 0], a: [7.6, 27], s: -90, w: [8.8, 34.6], o: [7, 20], of: 1, r: -20 }, { h: [-9.6, 8.6], n: [-4.4, 18], b: -1, f: [3, 0], g: [-15, 0], a: [7.6, 27], s: -90, w: [8.8, 34.6], o: [7, 20], of: 1, r: 10 }]);
  clip('dy_ball', [80, 80], { loop: true, fast: 0.03, rise: 1 }, null, [{ h: [0, 12], n: [2, 20], b: -1.6, f: [5, 11], g: [2, 9], a: [4, 21], o: [5, 18], of: 1, l: 0, in: 2, s: 205, r: -10 }, { h: [0, 12.4], n: [2, 20.4], b: -1.6, f: [5, 12], g: [2, 9], a: [4, 21], o: [5, 18], of: 1, l: 0, in: 2, s: 205, r: -4 }]);
  function wheel(S, s) { sfx('wind_turn', s > 0 ? 1.1 : 0.85, 0.8); S.o.gust = 1.2; S.kit.hit.gust && S.kit.hit.gust(s, 1); for (var i = 0; i < 4; i++) snow(S, S.mid - s * 70, -14 - i * 22, 7, s > 0 ? 0 : PI, 4); }      // the seen and heard turn, over what the place does

  // You open your cloak and are gone upwards. He cuts the place where you were. Then you are back, on him, and ride him down the wall
  add('G', 'sail', 'p', '', function* (c, A, L, d, S, k) {
    var s = -wind(S), x0 = A.x, w = { k: 0 }, n, x;
    S.fx.back.push(function (g, ox, fy, t) {     // the cloak between your two hands
      if (w.k <= 0) return; var a = pt(A, 11), b = pt(A, 16), l = a.x < b.x ? a : b, r = l === a ? b : a, i, p = [l.x - ox, fy + l.y], m = (l.x + r.x) / 2 - ox - s * -4, y = fy + M.min(l.y, r.y), q = []; for (i = 0; i <= 10; i++) { a = PI - i / 10 * PI; p.push(m + M.cos(a) * (15 + 13 * w.k) + M.sin(t * 21 + i) * 1.2, y - 3 - M.sin(a) * 21 * w.k + M.sin(t * 17 + i * 1.7) * 1.4); } p.push(r.x - ox, fy + r.y); for (i = 9; i > 0; i--) { a = PI - i / 10 * PI; q.push(m + M.cos(a) * 11, y - M.sin(a) * 8 * w.k); } p = p.concat(q);
      shape(g, INK, p.map(function (v, i) { return i & 1 ? v - 1.4 : v; }), 2, 3); shape(g, CLOTH[1], p, 0.6, 5); for (i = 2; i < 9; i += 2) seg(g, CLOTH[2], p[2 + i * 2], p[3 + i * 2] + 2, m + M.cos(PI - i / 10 * PI) * 12, y - M.sin(i / 10 * PI) * 9 * w.k, 1); });
    near(S, 1.1); k.play(L, 'tell_S', 0.16, 0, 3); k.play(A, 'tell_G', 0.14, 0, 2); k.go(L, x0 + d * 58, 0.16); yield 0.16; k.cut(L, 'slash2', 0.17); k.go(L, x0 + d * 38, 0.17, k.eIn); L.trail = 0.1; sfx('swing', 0.6); yield 0.07;
    k.play(A, 'dy_kite'); w.k = 0.3; tw(w, 'k', 1, 0.12, 'out'); sfx('late', 0.8, 0.5); sfx('gust', 1.2); sfx('whoosh_s', 1.4); k.lift(A, -84, 0.36, k.eOut); k.go(A, x0 + d * 4, 0.36); near(S, 1, x0 + d * 26); k.puff(x0, 0, true); yield 0.1; k.arc(L, 1, 44, 1); snow(S, x0, -20, 14, rad(d, PI), 3); yield 0.24;      // the blade has the wall to itself
    k.play(L, 'stand', 0.2); sfx('tick', 0.7); yield 0.16; wheel(S, s); k.go(A, L.x - s * 6, 0.22, k.eIO); k.play(L, 'tell_G', 0.24, 0, 1); yield 0.16; tw(w, 'k', 0, 0.08); k.play(A, 'aerial', 0.1, 0, 1); yield 0.06;
    k.play(A, 'crouchland', 0.1, 0, 0); k.lift(A, -30, 0.09, k.eIn); k.go(A, L.x - s * 4, 0.09); sfx('whoosh_f', 0.5); yield 0.09; H.land(c, S, s); S.st.top = 'p'; L.y = 0; L.flip = s > 0; k.play(L, 'slam', 0.1, 0, 2); thud(S, L.x, 1); k.hold(0.05); k.lift(A, -12, 0.05); yield 0.05;
    x = s > 0 ? home(S, L) : home(S, L) - 4; k.play(L, 'slam', 0, 2); k.go(L, x, 0.5, k.eIO); L.skid = 0.5; k.play(A, 'low', 0.1, 0, 0); A.flip = s < 0; near(S, 1.1); for (n = 0; n < 10; n++) { k.halt(A); A.x = L.x - s * 2; A.y = -13 - (n & 1); k.spark(L.x - s * 14, -1, 6, rad(-s, 0.5), 0.8, 240, 23, 21); if (n % 2 === 0) { k.puff(L.x, -s * 40, true); sfx('stone', 0.9 + n * 0.05, 0.5); } yield 0.05; }
    if (s > 0) { k.play(A, 'flip', 0.34, 1, 5); k.hop(A, home(S, A), 26, 0.36); } else { k.play(A, 'dy_kite'); w.k = 0.4; tw(w, 'k', 0.9, 0.1); k.hop(A, home(S, A), 40, 0.42); } A.flip = false; A.land = 'land'; sfx('leap', 1.1); k.play(L, 'tumble', 0.36, 1, 4); L.flip = true; yield 0.38; w.k = 0; if (s > 0) crumbs(S, S.o.rightT, 1, 10); yield 0.06;
  });

  // He leans on your sword with all he has. You let him have it: he runs the whole way to the other end, and stops with his toes over nothing. You have the end of his scarf
  add('G', 'stepaside', 'p', '', function* (c, A, L, d, S, k) {
    var s = -wind(S), m, x, n, r = { on: false, sl: 10 }, y0;
    near(S, 1.2); k.play(A, 'tell_G', 0.1, 0, 2); k.play(L, 'dash', 0.12); L.trail = 0.15; k.go(L, A.x + d * 40, 0.16, k.eIn); yield 0.15; k.play(A, 'lock', 0.1); k.play(L, 'lock', 0.1); H.clang(S, A.x + d * 20, -28, 0.6); sfx('clash_g', 0.7); near(S, 1.45); for (n = 0; n < 3; n++) { k.go(A, M.max(S.o.leftT + 4, A.x - d * 3), 0.1); k.go(L, A.mx1 + d * 38, 0.1); A.skid = 0.1; k.spark(A.x + d * 20, -30, 5, -PI / 2, 2.4, 160, 23, 22); sfx('clash_s', 0.5 + n * 0.05, 0.4); yield 0.09; }
    x = S.o.leftT + 7; k.play(A, 'pushaside', 0.2, 0, 2); S.st.top = 'r'; k.go(A, x + 38, 0.26, k.eIO); k.play(L, 'sprint'); L.flip = true; L.trail = 0.3; near(S, 1.1, x + 26); sfx('whoosh_s', 0.7); k.go(L, x, M.max(0.2, (L.x - x) / 400), k.eOut); yield 0.12; A.flip = true; k.play(A, 'land', 0.2); while (L.mt < L.md) yield 0.016;      // past you
    k.play(L, 'dy_teeter'); L.skid = 0.1; crumbs(S, S.o.leftT, -1, 12); sfx('stone', 1.2, 0.7); sfx('silence', 1, 0.5); S.st.top = 'p'; k.play(A, 'catch', 0.12, 0, 1); yield 0.36;
    S.fx.front.push(function (g, ox, fy, t) { if (!r.on) return; var a = pt(A, 16), b = pt(L, 2), i, u, q = 12; for (i = 0; i < q; i++) { u = i / q; seg(g, PR.cloth[(i + (t * 12 | 0)) % 4 ? 4 : 3], a.x + (b.x - a.x) * u - ox, fy + a.y + (b.y - a.y) * u + M.sin(u * PI) * r.sl, a.x + (b.x - a.x) * (u + 1 / q) - ox, fy + a.y + (b.y - a.y) * (u + 1 / q) + M.sin((u + 1 / q) * PI) * r.sl, 2.6); } });
    r.on = true; sfx('string', 1.2); sfx('steal', 1); yield 0.08; tw(r, 'sl', 0, 0.1); k.play(A, 'heave', 0.2, 0, 1); k.go(A, x + 44, 0.12); sfx('yank', 0.7); k.punch(0.15); k.play(L, 'bentback', 0.1, 0, 1); L.flip = true; k.hold(0.06); yield 0.14;      // tight: he hangs over it by his neck
    k.cut(A, 'hurl', 0.2); k.play(L, 'undone'); L.trail = 0.4; k.go(L, A.x + 2, 0.13, k.eIn); k.lift(L, -40, 0.13, k.eOut); sfx('whoosh_s', 0.9); yield 0.12; A.flip = false; k.go(L, A.x + 26, 0.08, k.eLin); yield 0.08; H.land(c, S, 1); r.on = false; wheel(S, s); near(S, 1); m = home(S, L);
    k.play(L, 'flung'); k.hop(L, m - (s > 0 ? 30 : 12), s > 0 ? 40 : 16, s > 0 ? 0.42 : 0.24); k.play(A, s > 0 ? 'sprint' : 'skid'); A.flip = false; if (s < 0) A.skid = 0.4; k.go(A, home(S, A), s > 0 ? 0.6 : 0.4, s > 0 ? k.eLin : k.eOut); yield s > 0 ? 0.42 : 0.24;
    H.ground(L, k); L.flip = true; k.play(L, 'tumble', 0.4); k.go(L, m, 0.36, k.eOut); L.skid = 0.3; thud(S, L.x, 0.6); yield 0.3; crumbs(S, s > 0 ? S.o.rightT : S.o.leftT, s, 9); if (s < 0) k.play(A, 'dy_teeter'); else k.play(A, 'land', 0.2); yield 0.24;
  });

  // ================================================================ FEINT against his GUARD

  // He braces himself against your whole weight. You take it away
  add('F', 'nothing', 'p', '', function* (c, A, L, d, S, k, n0, at) {
    var n, x;
    near(S, 1.2); k.play(L, 'guard', 0.18, 0, 2); k.cut(A, 'strike', 0.18); k.go(A, L.x - d * 78, 0.18, k.eIn); yield 0.18; k.play(A, 'dy_leanf'); k.play(L, 'dy_leanf'); H.clang(S, L.x - d * 18, -28, 0.6); sfx('clash_g', 0.8); near(S, 1.5); 
    for (n = 0; n < 5; n++) { k.spark((A.x + L.x) / 2, -30, 5, -PI / 2, 2.6, 170, 23, 22); sfx('clash_s', 0.5 + n * 0.06, 0.35); L.skid = A.skid = 0.1; k.go(L, L.x + d * (n < 3 ? 2 : -3), 0.08); k.go(A, A.x + d * (n < 3 ? 3 : -3), 0.08); k.shake(0.8 + n * 0.3); yield 0.09; }      // he has you. He gives it everything
    sfx('silence', 1, 0.7); k.play(A, 'sway', 0.24, 0, 1); k.go(A, A.x + d * 4, 0.16, k.eOut); near(S, 1.15); k.play(L, 'dy_topple'); x = L.x; k.go(L, x - d * 5, 0.26, k.eIn); yield 0.2; k.play(A, 'land', 0.1); yield 0.07; thud(S, L.x - d * 22, 0.8); sfx('hit', 0.5, 0.7); sfx('clang', 0.8, 0.5); k.puff(L.x - d * 24, -d * 50, true); yield 0.3;       // on his face, all his length
    sfx('tick', 0.9); k.play(A, 'tell_S', 0.14, 0, 1); yield 0.16; k.cut(A, 'punt', 0.12); k.go(A, L.x - d * 38, 0.12, k.eIn); yield 0.12; H.land(c, S, d); k.ring(L.x - d * 18, -10, 26, 1, 0.18, 23, 4); sfx('shove', 1); k.play(L, 'flung', 0.32, 0, 5); L.trail = 0.3; near(S, 1); k.hop(L, S.o.stones < n0 ? at - d * 10 : L.x + d * 24, 34, 0.36); yield 0.36; H.ground(L, k); k.play(L, 'land', 0.1); yield 0.04; step(S, A); yield* back(c, S, L, n0, at, 'leap'); yield 0.04;
  });

  // A cloak over the head: he guards against all sides at once. You walk up to him and push with one finger
  add('F', 'hood', 'p', '', function* (c, A, L, d, S, k, n0, at) {
    var w = { x: A.x, y: -34, k: 0, on: 1, v: 0 }, n, x = L.x;
    S.fx.front.push(function (g, ox, fy, t) {
      if (!w.on) return; var i, a, p = [], X, Y, r, h; if (w.on > 1 && w.on < 3) { h = pt(L, 2); X = h.x - ox; Y = fy + h.y - 6; p = [X - 7, Y - 8, X, Y - 12, X + 6, Y - 8, X + 9, Y + 4, X + 12 + M.sin(t * 9) * 2, Y + 20, X + 6, Y + 15, X + 2, Y + 22 + M.sin(t * 11), X - 4, Y + 15, X - 9, Y + 21, X - 9, Y + 4]; }
      else { X = w.x - ox; Y = fy + w.y; for (i = 0; i < 12; i++) { a = i / 12 * 2 * PI; r = (7 + 11 * w.k) * (i & 1 ? 1 : 0.7 + 0.3 * M.sin(t * 14 + i)); p.push(X + M.cos(a) * r * 1.35, Y + M.sin(a + 0.5 * M.sin(t * 8)) * r * 0.72); } }
      shape(g, INK, p.map(function (v, i) { return i & 1 ? v + 1 : v; }), 2, 1); shape(g, CLOTH[1], p, 0.4, 2); seg(g, CLOTH[2], X - 4, Y - 3, X - 7, Y + 9, 1); seg(g, CLOTH[0], X + 3, Y - 4, X + 5, Y + 8, 1);
    });
    w.on = 0; near(S, 1.15); k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'tell_F', 0.16, 0, 2); yield 0.16; w.on = 1; k.play(A, 'hurl', 0.24, 1, 4); sfx('whoosh_f', 0.9); sfx('late', 0.7, 0.4); tw(w, 'k', 1, 0.16, 'out'); tw(w, 'x', L.x, 0.4, 'out'); tw(w, 'y', -86, 0.22, 'out'); yield 0.24; k.play(L, 'tell_G', 0.2, 1, 3); tw(w, 'y', -52, 0.16, 'in'); yield 0.16;      // the wind drops it on him
    w.on = 2; sfx('bow', 0.6, 0.7); k.play(L, 'stagger', 0.2, 0, 1); L.hurt = 0.1; near(S, 1.35); yield 0.18; k.play(L, 'guard', 0.16, 1, 3); L.flip = d < 0; sfx('guard_up', 1.1, 0.6); k.play(A, 'stalk'); k.go(A, x - d * 42, 0.62, k.eLin); yield 0.24; L.flip = d > 0; k.play(L, 'tell_G', 0.14, 1, 3); sfx('guard_up', 0.9, 0.6); yield 0.2; L.flip = d < 0; k.play(L, 'guard', 0.14, 0, 2); sfx('step', 1.4, 0.4); yield 0.2;      // there! No. There!
    k.play(A, 'offhand', 0.3, 0, 2); k.go(A, x - d * 27, 0.24, k.eOut); L.flip = d > 0; k.play(L, 'stand', 0.2); sfx('tick', 0.8); near(S, 1.6, x - d * 6); yield 0.36; sfx('silence', 1, 0.6); yield 0.12;
    k.go(A, x - d * 23, 0.06); H.land(c, S, d); sfx('tick', 0.5); w.on = 3; w.x = L.x; w.y = -54; tw(w, 'x', L.x + wind(S) * 160, 0.7, 'in'); tw(w, 'y', -90, 0.6, 'lin'); near(S, 1.1); k.play(L, 'bentback', 0.16, 0, 1); yield 0.12; step(S, A, 'walk'); yield* back(c, S, L, n0, at, 'plant'); w.on = 0; yield 0.05;
  });

  // You step off the wall. He guards; nobody comes. He goes and looks. There is a hand round his ankle
  add('F', 'ankle', 'p', 'h', function* (c, A, L, d, S, k, n0, at) {
    var e = wind(S), x, n, out = e * d > 0, hx;
    x = rim(S, e); near(S, 1.1); k.play(L, 'guard', 0.18, 0, 2); k.play(A, 'tell_S', 0.14, 0, 3); yield 0.14;
    if (out) { k.play(A, 'sprint'); k.go(A, L.x - d * 38, 0.12, k.eLin); yield 0.12; k.play(A, 'leap', 0.08); A.trail = 0.4; sfx('leap', 1.1); S.st.top = 'p'; k.hop(A, x + e * 14, 46, 0.42, 8); yield 0.14; k.play(A, 'flip', 0.24, 1, 5); L.flip = d < 0; yield 0.28; A.airborne = false; k.play(A, 'undone'); }      // over him and out
    else { k.cut(A, 'feint', 0.1); yield 0.1; k.play(A, 'dy_wait', 0.1, 0, 0); yield 0.1; k.play(A, 'undone'); A.flip = false; k.go(A, x + e * 13, 0.2, k.eIn); k.lift(A, 6, 0.2, k.eIn); yield 0.2; }      // backwards, with open arms
    sfx('whoosh_f', 0.5); k.go(A, x + e * 17, 0.24); k.halt(A); A.x = A.px = A.x + e * 2; tw(A, 'y', 150, 0.36, 'in'); near(S, 1.15, x - e * 34); yield 0.34; A.hidden = true; k.halt(A); sfx('silence', 1, 0.6); k.play(L, 'guard', 0.2, 2, 3); yield 0.2; k.play(L, 'stand', 0.2); L.flip = e < 0; sfx('tick', 0.7); yield 0.16;
    k.play(L, 'walk'); n = M.abs(L.x - (x - e * 13)); k.go(L, x - e * 13, M.min(0.5, n / 90 + 0.05), k.eLin); for (n = 0; n < 3; n++) { sfx('step', 0.6 + n * 0.05, 0.6); yield M.min(0.5, L.md) / 3; } k.play(L, 'dy_look', 0.24); near(S, 1.4, x - e * 14); yield 0.36;
    hx = pt(L, 5).x; A.hidden = false; A.trail = 0.1; A.flip = e > 0; k.play(A, 'dy_grab'); S.st.top = 'p'; A.x = A.px = hx + e * 7; A.y = 96; k.lift(A, 43, 0.08, k.eOut); yield 0.09; sfx('lock', 0.8); sfx('hit', 1.5, 0.5); k.hold(0.09); k.play(L, 'caught', 0.1, 0, 0); k.shake(2); yield 0.12;
    if (out) { H.land(c, S, d); sfx('yank', 0.6); k.lift(A, 60, 0.08); L.flip = d < 0; L.flip = e > 0; k.play(L, 'slam', 0.16, 0, 2); thud(S, L.x, 0.8); vault(S, A, x, e); yield 0.1; near(S, 1); yield* back(c, S, L, n0, at, 'belly'); H.ground(A, k); }
    else { sfx('yank', 0.6); k.play(L, 'slam', 0.16, 0, 2); L.flip = false; thud(S, L.x, 0.8); k.lift(A, 58, 0.1); yield 0.14; k.halt(A); A.flip = false; k.play(A, 'leap'); A.trail = 0.4; k.lift(A, -34, 0.2, k.eOut); k.go(A, x - e * 2, 0.2); sfx('leap', 1.2); near(S, 1.1); L.flip = true; k.play(L, 'rise', 0.3, 0, 1); yield 0.2; k.cut(A, 'kick', 0.1); k.lift(A, -8, 0.1, k.eIn); k.go(A, L.x - d * 30, 0.1, k.eIn); yield 0.1; H.land(c, S, d); H.ground(A, k); step(S, A, 'skid'); yield* back(c, S, L, n0, at, 'belly'); }      // and it pulls
  });
  function vault(S, A, x, e) { var k = S.kit; k.halt(A); A.hidden = false; A.flip = false; k.play(A, 'flip', 0.44, 1, 5); A.trail = 0.4; k.hop(A, home(S, A), 74, 0.5); A.land = 'crouchland'; sfx('leap', 1.2); S.st.top = 'p'; }

  // ================================================================ the same from both. c.won says who lands it; a tie that nobody wins is let go of (c.fire)
  function side(a, S) { return a === S.P ? 1 : -1; }

  // Two blades crossed, and the gale has them both: they lie on it like ladders on a wall. Then it takes a breath
  add('SS', 'gale', 'x', '', function* (c, A, L, d, S, k, n0, at) {
    var v = wind(S), m = cl((A.x + L.x) / 2, S.o.leftT + 40, S.o.rightT - 40), n;
    near(S, 1.15); k.play(A, 'tell_S', 0.16, 0, 3); k.play(L, 'tell_S', 0.16, 0, 3); yield 0.16; k.cut(A, 'strike', 0.1); k.cut(L, 'strike', 0.1); k.go(A, m - d * 26, 0.1, k.eIn); k.go(L, m + d * 26, 0.1, k.eIn); yield 0.1; H.clang(S, m, -32, 1); sfx('clash_s', 0.8); yield 0.06;
    k.play(A, d * v > 0 ? 'dy_leanb' : 'dy_leanf'); k.play(L, d * v > 0 ? 'dy_leanf' : 'dy_leanb'); near(S, 1.3); sfx('gust', 0.5); sfx('wind_turn', 0.6, 0.6);
    for (n = 0; n < 11; n++) { m += v * 1.6; k.go(A, m - d * 26, 0.08); k.go(L, m + d * 26, 0.08); A.skid = L.skid = 0.1; snow(S, m - v * 80, -10 - (n * 23 % 70), 5, v > 0 ? 0 : PI, 4.5); k.spark(m, -30 - n, 4, v > 0 ? 0 : PI, 0.8, 220, 23, 22); if (n % 3 === 0) sfx('clash_g', 0.5 + n * 0.03, 0.4); if (n === 6) sfx('gust', 0.9); k.shake(0.6 + n * 0.16); yield 0.08; }
    sfx('silence', 1, 0.8); if (!c.won) { k.play(A, 'dy_topple', 0.3); k.play(L, 'stagger', 0.3); k.go(A, A.x - d * 14, 0.2); k.go(L, L.x + d * 14, 0.2); c.fire(); yield 0.3; k.play(A, 'rise', 0.3); k.play(L, 'land', 0.3); yield 0.2; return; }
    k.play(A, 'low', 0.12, 0, 0); k.play(L, 'dy_topple', 0.3, 0, 2); near(S, 1.15); k.go(L, L.x + d * 12, 0.2); k.go(A, A.x - d * 10, 0.12); yield 0.15; k.cut(A, 'slash2', 0.08); k.go(A, L.x - d * (A === S.P ? 32 : 42), 0.08, k.eIn); yield 0.08; k.arc(A, 1, 40, 1); H.land(c, S, d); near(S, 1.02); k.play(L, 'hit', 0.1, 0, 1); yield 0.07; step(S, A, 'skid'); yield* back(c, S, L, n0, at, 'plant'); yield 0.06;
  });

  // Two who will not move, and a gust that makes the picture white. When it tears open one of them is no longer where he was
  add('GG', 'whiteout', 'x', '', function* (c, A, L, d, S, k) {
    var w = { k: 0, x: 0 }, v = wind(S), n, s = -v, x; near(S, 1.1); k.play(A, 'guard', 0.2, 0, 1); k.play(L, 'guard', 0.2, 0, 1); yield 0.24; k.play(A, 'tell_G', 0.4, 0, 3); k.play(L, 'tell_G', 0.4, 0, 3); sfx('tick', 0.7, 0.6); near(S, 1.25); yield 0.3;
    S.fx.front.push(function (g, ox, fy, t) { if (w.k <= 0) return; var i, y, l, X, b = R.Grit.beat(), e = R.Engine.H; for (i = 0; i < e; i += 3) { l = 260 * w.k * (0.6 + 0.8 * R.Grit.h(i, 1, 7)); X = v > 0 ? -10 + w.x : 190 - l + w.x; fill(g, R.Grit.h(i, b, 8) > 0.86 ? PR.bone[3] : PR.bone[5], X + (R.Grit.h(i, b, 9) - 0.5) * 24, i, l, 4); } });
    sfx('gust', 0.5); sfx('gust', 0.8, 0.7); tw(w, 'k', 1, 0.42, 'in'); for (n = 0; n < 5; n++) { snow(S, S.mid - v * 90, -20 - n * 14, 8, v > 0 ? 0 : PI, 5); A.skid = L.skid = 0.1; k.go(A, A.x + v * 1.2, 0.08); k.go(L, L.x + v * 1.2, 0.08); yield 0.085; }
    sfx('silence', 1, 0.8); yield 0.2; if (!c.won) { tw(w, 'x', v * 230, 0.3, 'io'); k.play(A, 'stand', 0.2); k.play(L, 'stand', 0.2); c.fire(); yield 0.4; w.k = 0; return; }
    sfx('clang', 0.8); yield 0.1; sfx('clash_g', 1.1); yield 0.08; n = d * (A === S.P ? 27 : 38); k.halt(A); k.halt(L); A.x = A.px = cl(L.x + n, S.o.leftT + 9, S.o.rightT - 9); x = L.x = L.px = A.x - n; A.flip = d > 0; k.play(L, 'guard', 0.1, 2, 3); k.play(A, 'offhand', 0.1, 1, 2); near(S, 1.45, x); tw(w, 'x', v * 230, 0.28, 'io'); yield 0.3; w.k = 0; L.hurt = 0.05; sfx('tick', 0.6); yield 0.2;       // behind him, a hand at his collar
    A.flip = d > 0; k.play(L, 'bentback', 0.1, 0, 1); yield 0.06; k.cut(A, 'hurl', 0.13); k.go(L, A.x, 0.12, k.eIn); k.lift(L, -30, 0.12); S.st.top = A === S.P ? 'p' : 'r'; yield 0.13; H.land(c, S, s); wheel(S, s); near(S, 1);      // round him, and the wind goes round with them
    k.play(L, 'flung'); L.trail = 0.3; k.hop(L, home(S, L) - s * 24, 44, 0.56); k.play(A, 'sprint'); A.trail = 0.2; k.go(A, home(S, A), 0.66, k.eLin); A.flip = s < 0; yield 0.56; H.ground(L, k); k.play(L, 'crouchland', 0.3, 1, 3); k.go(L, home(S, L), 0.24, k.eOut); L.skid = 0.24; thud(S, L.x, 0.5); yield 0.1; k.play(A, 'land', 0.2); A.flip = A === S.V; L.flip = L === S.V; crumbs(S, rim(S, s), s, 10); yield 0.3;
  });

  // Both pretend to lose their footing. Arms, one leg, all of it. Each waits for the other to believe it
  add('FF', 'wobble', 'x', '', function* (c, A, L, d, S, k, n0, at) {
    var m = (A.x + L.x) / 2, n; near(S, 1.15); k.play(A, 'tell_F', 0.14, 0, 2); k.play(L, 'tell_F', 0.14, 0, 2); k.go(A, m - d * 26, 0.16); k.go(L, m + d * 26, 0.16); yield 0.16; k.play(A, 'dy_teeter'); k.play(L, 'dy_teeter'); L.t = 180; near(S, 1.35); sfx('stone', 1.3, 0.6);
    for (n = 0; n < 6; n++) { sfx(n & 1 ? 'whoosh_f' : 'step', 1.2 + n * 0.08, 0.4); k.go(A, A.x + (n & 1 ? -3 : 3), 0.1, k.eIO); k.go(L, L.x + (n & 1 ? -3 : 3), 0.1, k.eIO); yield 0.11; }
    k.halt(A); k.halt(L); A.haste = L.haste = 0; sfx('silence', 1, 0.6); near(S, 1.5); yield 0.34; sfx('tick', 0.8);                                          // two on one leg each, who look at one another
    if (!c.won) { A.haste = L.haste = 1; c.fire(); yield 0.16; k.play(A, 'skid', 0.3); k.play(L, 'skid', 0.3); k.go(A, A.x - d * 14, 0.26); k.go(L, L.x + d * 14, 0.26); yield 0.3; return; }
    L.haste = 1; k.play(A, 'slide', 0.16, 0, 2); k.go(A, L.x - d * 22, 0.12, k.eIn); sfx('dash', 1.1); near(S, 1.2); yield 0.12; H.land(c, S, d); sfx('yank', 1.2); k.play(L, 'undone', 0.2); k.hop(L, L.x + d * 6, 22, 0.3); k.puff(L.x, d * 60, true); yield 0.14; k.cut(A, 'kick', 0.1); yield 0.1; k.play(L, 'flung', 0.2, 2, 5); sfx('shove', 0.9); k.shake(3); k.go(L, L.x + d * 14, 0.12); k.lift(L, 0, 0.12, k.eIn); yield 0.12; H.ground(L, k); near(S, 1.02); step(S, A, 'skid'); yield* back(c, S, L, n0, at, 'run'); yield 0.06;      // the leg he stood on
  });

  // ================================================================ THE LAST BLOW. Three ways to the last stone; the drop is one and the same (draught_deeds.js)
  function last(cell, id, fn) { [cell, cell + cell].forEach(function (q) { add(q, id, 'p', 'hz', function* (c, A, L, d, S, k) { S.st.top = 'p'; yield* fn(c, A, L, d, S, k, q.length > 1); yield* R.Draught.drop(c, S); }); }); }
  function meet(S, A, L, d, a, b) { var k = S.kit, m = (A.x + L.x) / 2; k.cut(A, a, 0.12); k.cut(L, b, 0.12); k.go(A, m - d * 21, 0.12, k.eIn); k.go(L, m + d * 21, 0.12, k.eIn); return m; }

  // You do not cut him. You cut the wall
  last('S', 'thewall', function* (c, A, L, d, S, k, tie) {
    var n, end = S.o.rightT, x, w = { k: 0 }, m, j = end - 22;
    near(S, 1.1); if (tie) { m = meet(S, A, L, d, 'strike', 'strike'); yield 0.12; H.clang(S, m, -32, 1); sfx('clash_s', 0.7); yield 0.1; } else { k.cut(L, 'thrust', 0.16); k.go(L, A.x + 48, 0.16, k.eIn); k.play(A, 'low', 0.14, 0, 1); yield 0.17; k.line(L.x - 20, -26, A.x - 30, -26, 3, 0.16); }
    x = (end - 9 - L.x) / 3; for (n = 0; n < 3; n++) { k.cut(A, ['slash2', 'strike', 'spin'][n], 0.11 - n * 0.015); A.trail = 0.15; k.go(L, L.x + x, 0.14, k.eOut); L.skid = 0.16; k.go(A, L.mx1 - 36, 0.11, k.eIn); yield 0.11 - n * 0.015; k.play(L, ['parry', 'deflect', 'stagger'][n], 0.14, 0, 1); k.arc(A, n !== 1, 32 + 2 * n, 1); H.clang(S, L.x - 14, -24 - n * 9, 0.5 + n * 0.15); sfx(['clash_s', 'clang', 'guard_break'][n], 0.9 + n * 0.1); yield 0.07; }
    k.play(L, 'dy_teeter'); crumbs(S, end, 1, 10); k.play(A, 'leap', 0.1); k.sfx('leap', 0.7); A.trail = 0.3; k.hop(A, j - 14, 58, 0.42); near(S, 1, j - 20); yield 0.16; k.play(A, 'dy_wedge', 0.1, 0, 0); k.play(L, 'guard', 0.12, 0, 2); yield 0.12; k.silhouette(9); k.hold(0.1); yield 0.13;      // he lifts his guard. It does not come to him
    H.ground(A, k); k.play(A, 'dy_wedge', 0.2, 1, 2); k.line(j - 3, -90, j - 1, 4, 7, 0.24); sfx('final_blow'); sfx('stone', 0.4); sfx('clang', 0.5); H.stone(S, j, -2, 26, -1); k.ring(j, 0, 60, 0.24, 0.4, 23, 5); k.shake(6); k.kick(0, 9); k.hold(0.16); yield 0.3;
  });

  // Everything he has, at a run, against the one who stands with his back to the drop. And you are not there
  last('G', 'letpass', function* (c, A, L, d, S, k, tie) {
    var end = S.o.rightT, n, m, x;
    near(S, 1.1); if (tie) { k.play(A, 'guard', 0.16, 0, 2); k.play(L, 'guard', 0.16, 0, 2); yield 0.3; } k.play(L, 'dash', 0.1); k.go(L, A.x + 38, 0.14, k.eIn); yield 0.13; k.play(A, 'parry', 0.1); H.clang(S, A.x + 18, -30, 0.7); sfx('clash_g', 0.9); yield 0.08;
    S.st.top = 'r'; k.play(A, 'slide'); k.go(A, end - 7, M.max(0.2, (end - A.x) / 480), k.eOut); A.trail = 0.2; sfx('dash', 1.2); k.play(L, 'dash', 0.3); k.go(L, M.max(S.o.leftT + 14, end - 128), 0.36, k.eOut); L.flip = true; yield 0.2; near(S, 1, (end + S.o.leftT) / 2 + 10); yield 0.18; A.flip = true; L.flip = false; k.play(A, 'dy_teeter'); crumbs(S, end, 1, 12); sfx('stone', 1.2); yield 0.22;      // under his arm; now it is your back that has nothing behind it
    k.play(A, 'tell_G', 0.3, 0, 2); k.play(L, 'tell_S', 0.24, 0, 3); sfx('gust', 0.8); yield 0.3; k.play(L, 'sprint'); L.trail = 0.6; sfx('dash', 0.5); x = L.x; k.go(L, end - 42, 0.44, k.eIn); for (n = 0; n < 6; n++) { k.spark(L.x - 22, -1, 6, PI + 0.4, 0.8, 230, 23, 21); snow(S, L.x - 20, -4, 5, PI + 0.5, 2.4); sfx('step', 0.5 + n * 0.06); k.shake(0.8 + n * 0.3); yield 0.07; }
    k.cut(L, 'strike', 0.1); sfx('swing', 0.5); yield 0.04; k.play(A, 'pushaside', 0.2, 0, 2); k.silhouette(6); k.hold(0.1); yield 0.03; k.go(A, end - 52, 0.16, k.eIO); k.go(L, end - 7, 0.14, k.eOut); L.skid = 0.2; sfx('whoosh_s', 0.6); yield 0.14; H.clang(S, end - 24, -34, 0.6); A.flip = false; k.play(A, 'land', 0.2); near(S, 1.15, end - 30); k.play(L, 'dy_teeter'); crumbs(S, end, 1, 16); sfx('stone', 0.9); yield 0.36; L.haste = 0; k.play(L, 'dy_look', 0.2); yield 0.26; L.flip = true; k.play(L, 'stand', 0.2); yield 0.16;      // his toes. He turns round, very slowly
  });

  // He is ready for anything. You put your sword away
  last('F', 'nohand', function* (c, A, L, d, S, k, tie) {
    var end = S.o.rightT, n, x;
    near(S, 1.15); if (tie) { k.play(A, 'dy_teeter', 0.2); k.play(L, 'dy_teeter', 0.2); yield 0.2; } k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'tell_S', 0.16, 0, 3); k.go(A, L.x - 60, 0.18); yield 0.2; k.cut(A, 'feint', 0.12); k.go(A, L.x - 46, 0.12, k.eIn); yield 0.12; k.play(L, 'tell_G', 0.2, 1, 3); k.spark(L.x - 16, -28, 4, -PI / 2, 2, 90, 23, 22); sfx('guard_up', 0.8); yield 0.16;
    n = L.x; k.play(A, 'sheathe7', 0.6); k.go(A, n - 104, 0.55, k.eIO); k.play(L, 'stalk'); k.go(L, n - 26, 0.75, k.eLin); sfx('step', 0.7, 0.5); near(S, 1.35); yield 0.34; sfx('sheathe', 0.9, 0.8); yield 0.2; k.play(A, 'dy_wait'); k.play(L, 'guard', 0.2, 0, 2); sfx('tick', 0.6); yield 0.28;       // that is all
    if (S.o.edge === 'p') { S.o.windT = 1; sfx('wind_turn', 0.8); } near(S, 1, (A.x + end) / 2); sfx('gust', 0.45); x = L.x; k.play(L, 'dy_leanw'); k.go(L, end - 8, M.max(1, (end - x) / 60), k.eIn); L.skid = 1.2;      // his cloak has filled. It goes slowly, and he does everything right
    for (n = 0; n < 20 && L.mt < L.md; n++) { snow(S, L.x - 100, -10 - (n * 31 % 80), 6, 0, 5); k.spark(L.x + 4, -1, 4, PI + 0.4, 0.8, 130, 23, 21); if (n % 3 === 0) { sfx('stone', 1 + n * 0.03, 0.4); k.puff(L.x, 40, false); } if (n === 8) sfx('gust', 0.7); L.skid = 0.2; k.shake(0.5 + n * 0.08); yield 0.09; }
    while (L.mt < L.md) yield 0.02; k.play(L, 'dy_teeter'); crumbs(S, end, 1, 16); sfx('stone', 0.8); yield 0.3;
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
