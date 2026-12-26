// SHOW ME MY RIVAL 2.0 - the Cloister: what you win there, the blows that meet, and the three that light the seventh candle. Flags and tools as in _fort.js.
// The way a blow goes is the rule: a Strike runs to the LEFT end of the row, a Feint to the RIGHT end, a Guard stays at the last candle. n = plan(S): n.x is the stand where the blow must end.
// The blade (or the cloth, the hand, the breath) lights the candle itself: light() is always in the same moment as the blow.
// Shared with the deeds (cloister_deeds.js): R.CloisterYours = Y: brush tools, fire, the ends of the row.
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, G = R.Rig7, V7 = G.POSE.rival, P7 = G.POSE.player, PR = R.Pal.R7, INK = PR.night[0], ID = 'cloister', sfx = H.sfx, near = H.near, cl = H.cl, rad = H.rad, h = R.Grit.h;
  var BONE = PR.bone, WO = PR.wood, FIRE = [PR.ember[2], PR.ember[3], PR.gold[4], PR.gold[5]], WHITE = [BONE[2], BONE[4], BONE[5], BONE[5]];
  function B() { return R.CloisterKit || (R.CloisterKit = {}); }
  function X(i) { var q = B().X; return q ? q[cl(i, 0, 6)] : 90 + 30 * i; }
  function HI() { return B().H || 26; }
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e || 'io'); }
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function small(p) { var r = mix(p, {}), k, q = 'hnfgao'; for (k = 0; k < 6; k++) if (p[q[k]]) r[q[k]] = [p[q[k]][0] * 0.74, p[q[k]][1] * 0.67]; return r; }
  function clip(n, dur, o, his, yours) { o.quiet = true; G.clip(n, dur, o); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || (his ? his.map(small) : P7.stand.slice(0, 1)); }

  // ================================================================ poses. Units and letters as in poses7.js
  // you run, and the blade behind you lies level with the wicks
  clip('cy_draw', [55, 45, 55, 55, 45, 55], { loop: true, fast: 0.05, go: [360, 0] }, null, P7.sprint.map(function (p, i) { return mix(p, { n: [p.n[0] - 1, p.n[1] + 2], a: [-9, 17 + (i % 3 === 1 ? -0.6 : 0)], s: 176, o: [11, 14 + i % 3], of: 1, r: 4 }); }));
  // both hands round something that must not go out, your back to the rest of the world, the sword down your spine
  clip('cy_lee', [160, 160], { loop: true, fast: 0.08 }, null, [{ h: [-4, 9], n: [2, 16.6], b: -2.4, f: [6, 0], g: [-8, 0], a: [9, 17], l: 0, in: 2, s: 248, o: [11.4, 16], of: 1, fg: 1, r: -26 }, { h: [-4, 8.6], n: [2.4, 16], b: -2.7, f: [6, 0], g: [-8, 0], a: [9.4, 16.6], l: 0, in: 2, s: 248, o: [11.8, 15.6], of: 1, fg: 1, r: -30 }]);
  clip('cy_struck', [60, 160], { fast: 0.03 }, null, [{ h: [-2, 7.6], n: [4.6, 14], b: -3, f: [6, 0], g: [-9, 0], a: [10, 16], l: 0, in: 2, s: 240, o: [12, 15], of: 1, fg: 1, r: -36 }, { h: [-4, 8.6], n: [2.4, 16], b: -2.7, f: [6, 0], g: [-8, 0], a: [9.4, 16.6], l: 0, in: 2, s: 248, o: [11.8, 15.6], of: 1, fg: 1, r: -30 }]);
  // over a flame, face to face: in, and out
  clip('cy_blow', [330, 330], { loop: true, fast: 0.22 }, [{ h: [-6, 14], n: [2, 24], b: -0.6, f: [7, 0], g: [-9, 0], a: [-8, 13], s: 232, o: [2, 15], of: 1, r: 10 }, { h: [-3, 12.4], n: [9, 21], b: -1.8, f: [7, 0], g: [-10, 0], a: [-7, 11], s: 226, o: [6, 12], of: 1, r: -4 }], [{ h: [-4, 10], n: [0, 18.6], b: 0.8, f: [5, 0], g: [-7, 0], a: [-7, 9], s: 224, o: [2, 10], of: 1, r: 14 }, { h: [-1, 9], n: [7, 16.4], b: -1.6, f: [5, 0], g: [-8, 0], a: [-6, 8], s: 220, o: [5, 8.6], of: 1, r: 4 }]);
  // a wrist, and drops off the blade
  clip('cy_flick', [150, 60, 260], { contact: 1, snap: [0.6, 0, 0], fast: 0.03 }, null, [{ h: [-2, 6.6], n: [2, 14.6], b: -1.6, f: [8, 0], g: [-8, 0], a: [4, 3.6], s: 4, o: [-7, 13], r: -20 }, { h: [0, 9.6], n: [3, 18], b: 0.6, f: [8, 0], g: [-7, 0], a: [14, 21], e: 1, s: 38, o: [-9, 15], fg: 1, r: 6 }, { h: [0, 10], n: [2.4, 18.6], b: 0.8, f: [8, 0], g: [-7, 0], a: [13, 24], e: 1, s: 62, o: [-9, 15], fg: 1, r: 8 }]);
  // you haul on a cord with your whole back
  clip('cy_haul', [90, 130, 300], { contact: 1, snap: [0.3, 0, 0], fast: 0.04 }, null, [{ h: [-3, 7], n: [2, 15], b: -1.4, f: [7, 0], g: [-7, 0], a: [12, 15], l: 0, in: 2, s: 205, o: [13, 17], of: 1, r: -6 }, { h: [-2, 9], n: [-6, 16.6], b: 2.2, f: [9, 0], g: [-5, 0], a: [2, 30], e: 1, l: 0, in: 2, s: 205, o: [0, 31], oe: 1, of: 1, r: 26 }, { h: [0, 7], n: [-6, 13], b: 0, f: [8, 0], g: [-7, 0], a: [-13, 8], l: 0, in: 2, s: 205, o: [-12, 10], of: 1, r: 4 }]);
  // you hang from your hands on the capital of a column, or fly in out of the rain feet first
  clip('cy_in', [100, 100], { loop: true, fast: 0.05, rise: 1 }, null, [{ h: [-3, 13], n: [-10, 20], b: 0.6, f: [12, 15], g: [10, 10], a: [-8, 30], e: 1, s: 128, o: [-15, 25], fg: 1, r: 4 }, { h: [-3, 13], n: [-10, 20], b: 0.8, f: [13, 14], g: [10, 11], a: [-8, 31], e: 1, s: 132, o: [-15, 24], fg: 1, r: 0 }]);
  // the sword goes, the arm stays out
  clip('cy_throw', [160, 50, 320], { contact: 1, snap: [0.6, 0, 0], fast: 0.03 }, null, [{ h: [-4, 9.6], n: [-7, 18], b: 2, f: [9, 4], g: [-6, 0], a: [-13, 21], e: 1, s: 10, o: [11, 19], fg: 1, r: 4 }, { h: [3, 8], n: [9, 15.4], b: -1.6, f: [11, 0], g: [-9, 0], a: [18, 17], e: 1, l: 0, s: 0, o: [-6, 12], r: -4 }, { h: [3, 7.6], n: [10, 14], b: -1.8, f: [11, 0], g: [-9, 0], a: [16, 11], l: 0, s: 0, o: [-6, 11], r: 2 }]);
  // a spark between two stones, your face over it
  clip('cy_flint', [150, 90], { loop: true, fast: 0.05 }, null, [{ h: [-3, 7], n: [2, 15], b: -1.8, f: [6, 0], g: [-7, 0], a: [12, 20], e: 1, l: 0, in: 2, s: 205, o: [7, 13], of: 1, r: -20 }, { h: [-3, 6.8], n: [2.4, 14.6], b: -2, f: [6, 0], g: [-7, 0], a: [9, 12.6], l: 0, in: 2, s: 205, o: [8, 13], of: 1, r: -24 }]);

  // ================================================================ brush tools
  function fill(g, c, x, y, w, q) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, M.max(0.5, M.round(w * 2) / 2), M.max(0.5, M.round(q * 2) / 2)); }
  function seg(g, c, x0, y0, x1, y1, w, w1) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i, u, q; for (i = 0; i <= n; i++) { u = i / n; q = w1 === undefined ? w : w + (w1 - w) * u; fill(g, c, x0 + (x1 - x0) * u - q / 2, y0 + (y1 - y0) * u - q / 2, q, q); } }
  function rig(a) { return G.stateOf(a); }
  function pt(a, i) { var s = rig(a); return { x: a.x + (a.flip ? -1 : 1) * s.P[i], y: a.y - s.P[i + 1] }; }      // 11 the sword hand, 16 the other, 2 the neck, 0 the hip
  function tip(a) { var s = rig(a), c = s.hist, u = c[2] * PI / 180; return { x: a.x + (a.flip ? -1 : 1) * (c[0] + M.cos(u) * c[3]), y: a.y - (c[1] + M.sin(u) * c[3]) }; }
  // a torn tongue of fire, s high; lean: how far the top is blown. white: his kind, thin and straight, with a thread of soot
  function fire(g, x, y, s, lean, i, t, white) {
    var n = M.floor(t * 14 + i * 5), q, w, u, H0 = s * (0.75 + 0.5 * h(n, i, 3)), c = white ? WHITE : FIRE, W = white ? s * 0.2 : s * 0.42; if (H0 < 1) return;
    for (q = 0; q < H0; q++) { u = q / H0; w = W * (u < 0.25 ? 0.7 + u * 1.2 : 1.25 * (1 - u)) * (0.75 + 0.5 * h(q >> 1, n, i + 7)); fill(g, u > 0.72 ? c[0] : c[1], x + lean * u * s - w / 2, y - q, w, 1); if (u < 0.6) fill(g, u < 0.34 ? c[3] : c[2], x + lean * u * s - w * 0.28, y - q, w * 0.56, 1); }
    if (white) for (q = 0; q < 9; q++) fill(g, INK, x + lean * s + M.sin(q * 0.8 + t * 6) * 1.6, y - H0 - 2 - q * 2, 1, 1); else if (h(n, i, 9) > 0.55) fill(g, c[2], x + lean * s * 1.5 + 5 * (h(n, i, 4) - 0.5), y - H0 * (1.2 + 0.5 * h(n, i, 5)), 1, 1);
  }
  // cloth: at(U, V) -> [x, y]; wet brown wool of your hood
  function cloth(g, at, nu, nv) { var q = R.Draught && R.Draught.brush, i, j, U, V, s, p, c; if (!q) return; q.wet(R.Engine.H); for (i = 0; i <= nv; i++) for (j = 0; j <= nu; j++) { U = j / nu; V = i / nv; if (V > 0.96 - 0.2 * M.abs(M.sin(U * 11 + 1)) || V > 0.5 && V < 0.62 && U > 0.62 && U < 0.7) continue; s = q.along(M.round(V * 34), M.round(U * 40)); c = U < 0.05 || U > 0.95 || V < 0.05 ? INK : s > 0.84 ? WO[4] : s > 0.45 ? WO[3] : s > 0.18 ? WO[2] : WO[1]; p = at(U, V); q.dot(p[0], p[1], c); } q.lay(g); }

  // ================================================================ words of this room
  // what this blow will do to the row; never empty, so that a move can always run
  function plan(S, s, cell) {
    var n = B().next ? B().next(S) : null, o = S.o, q = o.row || '', f = o.first === undefined ? 3 : o.first, i;
    if (!n || n.stand === undefined) { i = cell[0] === 'S' ? f - (q ? 1 : 0) : cell[0] === 'F' ? f + q.length : M.floor((S.mid - X(0)) / (X(1) - X(0)) + 0.5); n = { stand: cl(i, 0, 6), side: s, turned: [], none: true }; }
    return { stand: n.stand, side: n.side || s, turned: n.turned || [], shift: n.shift || 0, none: n.none, x: X(n.stand) };
  }
  function light(S, n) { if (n.none || n.lit) return; n.lit = 1; if (B().light) B().light(S, n.stand, n.side); }
  function sweep(S, n, dir, sec) { if (n.none || !n.turned.length || n.swept) return; n.swept = 1; if (B().sweep) B().sweep(S, dir, sec); }
  // a flame that a move draws itself for a while: the place's own waits. give() brings it back
  function take(S, i) { var o = S.o, v = o.lit[i]; o.lit[i] = 0; return function () { if (v !== null) { o.lit[i] = v; v = null; } }; }
  function gust(S, v, sec) { if (B().gust) B().gust(S, v, sec || 0.6); }
  function lean(S, v, sec) { S.o.lean = v; tw(S.o, 'lean', 0, sec || 0.5, 'out'); }
  function wet(S, x, n, dir, v) { S.kit.spark(x, -2, n, dir, 1.1, v || 190, BONE[5], BONE[4]); }      // water off the floor
  function splash(S, x, v) { var k = S.kit; k.ring(x, 0, 24 + 30 * v, 0.2, 0.3, BONE[4], 3); wet(S, x, 8 + 10 * v | 0, -PI / 2, 150 + 110 * v); k.shake(1 + 3 * v); sfx('splash', 0.8 + 0.2 * h(x, 1, 1), 0.7 * v + 0.2); }
  function steps(S, a, t, p) { return R.Engine.co(function* () { var n = M.max(2, M.round(t / 0.1)), i; for (i = 0; i < n; i++) { sfx('step', p + (i & 1) * 0.08, 0.5); sfx('plash', 1.3 + 0.2 * (i & 1), 0.25); if (a.y > -3) wet(S, a.x, 3, -PI / 2, 110); yield t / n; } }); }
  // a run to the left needs its length: first he is shoved along the row
  function* room(S, A, L, x, min) { var k = S.kit, q = min - (A.x - x); if (q < 8) return; k.cut(A, 'lariat', 0.1); k.go(A, A.x + q, M.max(0.2, q / 200), k.eIO); A.trail = 0.15; yield 0.06; L.white = 14; H.clang(S, L.x - 8, -26, 0.4); sfx('shove', 1.1); k.play(L, 'skid', 0.24); k.go(L, M.max(L.x, A.mx1 + 38), M.max(0.2, q / 200), k.eIO); L.skid = 0.2; wet(S, L.x, 6, -0.5, 170); yield M.max(0.16, q / 200 - 0.06); }
  // the blade burns. w.on 0..1; w.line: what it leaves in the air behind it
  function burning(S, A) {
    var w = { on: 0, line: [], tall: 0, x: 0, y: 0 };
    S.fx.front.push(function (g, ox, fy, t) {
      var a, b, i, q, u; for (i = w.line.length - 1; i >= 0; i--) { q = w.line[i]; u = (t - q.t) / 0.42; if (u >= 1) { w.line.splice(i, 1); continue; } fire(g, q.x - ox, fy + q.y, (1 - u) * 11, w.lean || 0.4, i, t); }
      if (w.tall > 0) for (i = 0; i < 5; i++) fire(g, w.x - ox + (i - 2) * 5, fy + w.y + M.abs(i - 2) * 3, (44 - 12 * M.abs(i - 2)) * w.tall, 0.1 * (i - 2), i, t);
      if (!(w.on > 0) || A.hidden) return; a = pt(A, 11); b = tip(A); for (i = 0; i < 6; i++) { u = 0.24 + i * 0.15; fire(g, a.x + (b.x - a.x) * u - ox, fy + a.y + (b.y - a.y) * u, (7 + 5 * h(i, 1, 2)) * w.on, w.lean || 0, i, t); }
    });
    w.mark = function () { var a = tip(A); w.line.push({ x: a.x, y: a.y, t: S.st.clock }); if (w.line.length > 40) w.line.shift(); }; w.pillar = function (x, y) { w.x = x; w.y = y; w.tall = 1; tw(w, 'tall', 0, 0.5, 'in'); }; return w;
  }
  function add(cell, id, who, flags, fn) {
    F.add(ID, cell, id, who, flags, function* (c, A, L, d, S) {
      var k = S.kit, P = S.P, V = S.V, m, n;
      if (P.x > V.x) { m = (P.x + V.x) / 2; k.play(P, 'slide', 0.24); k.play(V, 'dash', 0.2); P.flip = true; V.flip = false; k.go(P, m - 33, 0.2, k.eIO); k.go(V, m + 33, 0.2, k.eIO); yield 0.2; P.flip = false; V.flip = true; }      // the last blow left them the other way round
      d = A === P ? 1 : -1; c.d = d; n = plan(S, A === P ? 'p' : 'r', cell); try {
        yield* fn(c, A, L, d, S, k, n); if (!S.finish) { m = M.max(M.abs(P.x - S.mid + 33), M.abs(V.x - S.mid - 33)) - 52; if (m > 4) { [P, V].forEach(function (a) { var z = S.mid + (a === P ? -33 : 33), q = z - a.x; if (M.abs(q) < 52 || a.y) return; if (a.clip !== 'tumble' && a.clip !== 'slam') { k.play(a, a === P ? 'sprint' : 'walk'); a.flip = q < 0; } k.go(a, a.x + H.sgn(q) * (M.abs(q) - 50), m / 250, k.eLin); }); yield m / 250; } }      // home on his own feet, not as a streak
      } finally { S.o.lean = 0; S.o.over = 1; if (B().behind) B().behind(S, P, 0); }
    });
  }
  var OUT = R.CloisterYours = { fill: fill, seg: seg, pt: pt, tip: tip, fire: fire, cloth: cloth, tw: tw, mix: mix, clip: clip, X: X, HI: HI, splash: splash, wet: wet, gust: gust };

  // ================================================================ STRIKE against his FEINT: to the left end of the row

  // You go in under his pole, your blade comes out of the wick burning, and you draw one line of fire through the whole row
  add('S', 'drawnfire', 'p', 'h', function* (c, A, L, d, S, k, n) {
    var x = n.x, w = burning(S, A), t, u = 0;
    near(S, 1.15); k.play(A, 'tell_F', 0.12, 0, 2); k.play(L, 'tell_F', 0.16, 0, 3); yield 0.14; k.cut(L, 'thrust', 0.13); k.go(L, A.x + 42, 0.14, k.eIn); yield 0.06; k.play(A, 'low', 0.12, 0, 1); k.go(A, A.x - 6, 0.12); yield 0.08; k.line(L.x - 20, -34, A.x - 26, -34, 3, 0.14); sfx('whoosh_f', 0.8);
    yield* room(S, A, L, x - 18, 74); w.on = 0.2; tw(w, 'on', 1, 0.16, 'out'); sfx('ember', 1); sfx('gust', 1.5, 0.5); k.burst('ember', A.x + 8, -HI(), 10, PI, 1.6, 1.6);
    A.flip = true; k.play(A, 'cy_draw'); A.trail = 0.5; w.lean = 0.7; near(S, 1); t = M.max(0.3, (A.x - x + 18) / 330); k.go(A, x - 18, t, k.eIO); steps(S, A, t, 1.1); sweep(S, n, -1, t); gust(S, 0.6, t); S.o.lean = 0.9;
    k.play(L, 'sprint'); k.go(L, x + 52, t + 0.1, k.eIO); L.trail = 0.2; while (u < t) { yield 0.02; u += 0.02; w.mark(); w.mark(); k.spark(A.x + 26, -HI(), 1, 0.3, 1, 120, FIRE[2], FIRE[1]); }
    k.halt(A); A.flip = false; k.play(A, 'crouchland', 0.1, 1, 2); A.skid = 0.2; wet(S, A.x, 8, PI + 0.5, 210); sfx('plash', 0.7); k.play(L, 'tell_S', 0.1, 1, 3); near(S, 1.2); yield 0.09;      // you stop, he does not
    k.cut(A, 'iaidraw', 0.08); w.lean = -0.4; yield 0.08; light(S, n); w.pillar(x, -HI()); k.arc(A, 1, 42, 1); L.x = M.max(L.x, x + 20); H.land(c, S, 1); sfx('gust', 1.2, 0.8); k.burst('ember', x, -HI(), 22, -1, 1.4, 2.4); S.o.lean = 1; near(S, 1); k.hold(0.05);
    k.play(L, 'flung'); L.trail = 0.3; k.hop(L, L.x + 46, 40, 0.42); yield 0.1; tw(w, 'on', 0, 0.5); yield 0.3; lean(S, 0.5); H.ground(L, k); k.play(L, 'crouchland', 0.34, 1, 3); k.go(L, L.x + 16, 0.3, k.eOut); L.skid = 0.3; splash(S, L.x, 0.6); yield 0.16; k.play(A, 'stand', 0.2); sfx('quench', 1.2, 0.5); yield 0.16;
  });

  // From stand to stand on the iron, and his pole mows under your boots. At the end of the row there is no stand left, only him
  add('S', 'ironrun', 'p', '', function* (c, A, L, d, S, k, n) {
    var y = -HI() - 3, i, i0, x = n.x, s = 0;
    near(S, 1.05); k.play(L, 'tell_F', 0.14, 0, 3); k.play(A, 'tell_G', 0.12, 0, 2); yield 0.13; yield* room(S, A, L, x - 16, 84); i0 = n.stand; for (i = 0; i < 7; i++) if (X(i) < A.x + 2) i0 = i; i0 = M.max(i0, M.min(6, n.stand + 2));
    k.cut(L, 'slash2', 0.16); k.go(L, X(i0) + 30, 0.16); k.play(A, 'leap', 0.07); A.trail = 0.8; sfx('leap', 1.2); k.hop(A, X(i0), 14, 0.18, y); yield 0.17; sweep(S, n, -1, (i0 - n.stand) * 0.15);
    for (i = i0; i > n.stand; i--) {      // the iron bends and sings, one note higher each time
      A.airborne = false; k.halt(A); A.x = A.px = X(i); A.y = y; A.flip = true; k.play(A, s & 1 ? 'land' : 'crouchland', 0.08, 0, 1); sfx('clang', 1.3 + s * 0.14, 0.45); k.spark(X(i), y, 6, -PI / 2, 2.4, 140, FIRE[2], 23); S.o.lean = 0.7; k.shake(0.8);
      k.cut(L, s & 1 ? 'strike' : 'slash2', 0.12); L.flip = true; k.go(L, X(i) + 25, 0.14, k.eLin); yield 0.045; k.play(A, s & 1 ? 'air' : 'leap', 0.12); k.hop(A, X(i - 1) - (i - 1 === n.stand ? 5 : 0), i - 1 === n.stand ? 40 : 13, i - 1 === n.stand ? 0.26 : 0.12, y - (i - 1 === n.stand ? 22 : 0)); yield 0.04; k.slash(X(i) + 6, -11, 26, PI, 1, 5, 0.3, 0); sfx('swing', 0.9 + s * 0.12, 0.7); wet(S, X(i), 5, PI, 170); yield i - 1 === n.stand ? 0.1 : 0.035; s++;
    }
    near(S, 1); k.play(A, 'flip', 0.16, 1, 4); k.play(L, 'stagger', 0.2, 0, 1); L.flip = true; k.go(L, x + 25, 0.16, k.eOut); yield 0.13; A.flip = false; k.halt(A); A.x = A.px = x - 9; k.pose(A, 'overback', 1); k.ts(0.35); yield 0.03; k.ts(1);
    k.cut(A, 'axe', 0.08); k.lift(A, 0, 0.09, k.eIn); k.go(A, x - 14, 0.08); yield 0.08; H.ground(A, k); light(S, n); k.line(x - 6, -96, x + 12, -8, 7, 0.2); H.land(c, S, 1); splash(S, L.x, 1); k.play(L, 'slam', 0, 1); k.burst('ember', x, -HI(), 14, -PI / 2, 2, 2); sfx('clang', 0.55); yield 0.12;      // through the seventh spike, down, and he lies in the water
    near(S, 1.1); k.play(A, 'crouchland', 0.3, 2, 4); k.play(L, 'slam', 0.3, 2, 4); k.go(L, x + 60, 0.4, k.eOut); L.skid = 0.36; for (i = 0; i < 4; i++) { wet(S, L.x - 8, 4, PI + 0.5, 150); yield 0.07; } k.play(L, 'tumble', 0.3, 2, 4); yield 0.24;
  });

  // Out over the sill into the rain. You run past behind the columns, arch after arch, he goes along inside and does not see you; and with a sheet of water you are back
  add('S', 'sill', 'p', 'h', function* (c, A, L, d, S, k, n) {
    var x = n.x, w = { on: false }, t, u = 0, i, q;
    near(S, 1.1); k.play(L, 'tell_F', 0.14, 0, 3); k.play(A, 'sway', 0.14, 0, 1); yield 0.12; yield* room(S, A, L, x - 20, 90); k.cut(L, 'thrust', 0.14); k.go(L, A.x + 40, 0.14, k.eIn); yield 0.05; k.play(A, 'leap', 0.07); A.trail = 0.3; sfx('leap', 1); k.hop(A, A.x - 12, 20, 0.2, -13); S.st.top = 'r'; yield 0.18; A.airborne = false; k.halt(A);
    // outside, in the garden: the columns pass between you and him
    w.on = true; if (B().behind) B().behind(S, A, 1);
    splash(S, A.x, 0.4); sfx('gust', 0.8, 0.7); gust(S, 1, 0.8); A.flip = true; k.play(A, 'sprint'); t = M.max(0.42, (A.x - x + 34) / 270); k.go(A, x - 34, t, k.eLin); steps(S, A, t, 1.4); sweep(S, n, -1, t); near(S, 1, x - 8); S.o.lean = -0.6;
    k.play(L, 'guard', 0.2, 0, 2); k.go(L, x + 26, t + 0.06, k.eIO); L.flip = true; while (u < t) { yield 0.05; u += 0.05; wet(S, A.x + 8, 3, -0.6, 170); if (!i && u > t * 0.5) { i = 1; L.flip = false; k.play(L, 'tell_G', 0.2, 0, 2); sfx('tick', 0.7); } }      // he looks for you where you are not
    k.play(A, 'cy_in'); A.flip = false; sfx('silence', 1, 0.5); k.lift(A, -30, 0.1, k.eOut); yield 0.1; w.on = false; if (B().behind) B().behind(S, A, 0); S.st.top = 'p'; k.go(A, x - 12, 0.1, k.eIn); k.lift(A, -9, 0.1, k.eIn); A.trail = 0.2; sfx('splash', 0.6); for (q = 0; q < 5; q++) k.spark(x - 26, -14 - q * 9, 7, -0.2, 0.7, 330, BONE[5], BONE[4]); yield 0.08;
    L.flip = true; k.cut(A, 'slash2', 0.04); yield 0.04; light(S, n); k.arc(A, 1, 40, 1); H.land(c, S, 1); k.kick(6, 0); for (q = 0; q < 3; q++) k.line(x - 40, -20 - q * 12, x + 54, -14 - q * 12, 3, 0.16, BONE[5], BONE[4]); sfx('door_burst', 1.3, 0.4); H.ground(A, k); near(S, 1.1);
    k.play(L, 'skid', 0.4); L.flip = true; k.go(L, x + 66, 0.44, k.eOut); L.skid = 0.44; k.play(A, 'crouchland', 0.3, 1, 3); for (i = 0; i < 6; i++) { wet(S, L.x + 6, 5, -0.5, 170); yield 0.06; } k.play(L, 'kneel', 0.14); yield 0.12; k.play(A, 'cy_flick', 0.24); wet(S, x, 9, -0.7, 170); yield 0.16;      // you shake the rain off your blade
  });

  // ================================================================ GUARD against his STRIKE: at the last candle, on the spot

  // The cone comes down on the flame. Your hand is already round it
  add('G', 'palm', 'p', 'h', function* (c, A, L, d, S, k, n) {
    var x = n.x, E = { on: 0, cone: 0, grip: 0, up: 0 }, u;
    near(S, 1.15); k.play(A, 'tell_G', 0.14, 0, 2); u = slow(0.2, A.x - x + 17, 0); k.go(A, x - 17, u, k.eIO); k.play(L, 'leap', 0.12); L.trail = 0.3; sfx('leap', 0.6); k.hop(L, x + 34, 38, u + 0.16); yield u; k.cut(L, 'strike', 0.17); sfx('swing', 0.5); yield 0.1; k.play(A, 'offhand', 0.1, 1, 2); yield 0.06; H.ground(L, k); k.halt(A);
    S.fx.front.push(function (g) { if (E.on) hands(g, E, S.st.clock); }); E.on = 1; S.o.over = 0; tw(E, 'cone', 1, 0.16, 'in'); sfx('silence', 1, 0.5); yield 0.16; sfx('hit', 1.5, 0.6); sfx('clang', 0.5, 0.7); k.shake(3); k.hold(0.05); yield 0.18; tw(E, 'grip', 1, 0.3, 'io'); sfx('resist', 0.7, 0.5); yield 0.32; tw(E, 'up', 1, 0.14, 'in'); sfx('yank', 0.9); sfx('gust', 1.4, 0.5); yield 0.13; E.on = 0; S.o.over = 1;      // seen from near: it does not go out, and you close your fingers on the iron
    A.x = A.px = x - 17; L.x = L.px = x + 27; k.play(L, 'stagger', 0.2, 0, 1); light(S, n); k.burst('ember', x, -HI() - 6, 12, -PI / 2, 1.8, 2); near(S, 1.35, x + 4); k.cut(A, 'pommel', 0.09); yield 0.09; H.land(c, S, 1); k.ring(L.x - 5, -34, 20, 1, 0.16, 23, 3); sfx('hit', 0.8); S.o.lean = 0.8;
    k.play(L, 'bentback', 0.14, 0, 1); k.go(L, x + 40, 0.24, k.eOut); L.skid = 0.2; yield 0.2; lean(S, 0.7); near(S, 1.1); k.play(L, 'stagger', 0.4); k.go(L, x + 56, 0.4, k.eOut); k.play(A, 'offhand', 0.3, 1, 2); yield 0.36;      // and the hand is round it again
  });
  // torn ink over the whole page: the arch and the rain, his black cone, your hand, the flame between them
  function capsule(a, o) { R.Draught.brush.limb(a, o.m, o); }
  var TAN = [INK, WO[2], WO[4], WO[5], BONE[4]], IRON = [INK, INK, INK, BONE[0], BONE[2]], SLEEVE = [INK, WO[1], WO[2], WO[3], WO[4]];
  function hand(x, y, a, s, d, curl, m, seed) {      // the wrist, its way, size, side of the thumb, how far the fingers are bent 0..1
    var ca = M.cos(a), sa = M.sin(a), i, j, kx, ky, b, l, q, r, X1, Y1, w; m = m || TAN; seed = seed || 5;
    b = a - d * (0.95 - curl * 0.35); X1 = x + ca * 7 * s - sa * -6 * s * d; Y1 = y + sa * 7 * s + ca * -6 * s * d; capsule([X1, Y1, 5 * s, X1 + M.cos(b) * 13 * s, Y1 + M.sin(b) * 13 * s, 4.2 * s, X1 + M.cos(b) * 13 * s, Y1 + M.sin(b) * 13 * s, 4.2 * s, X1 + M.cos(b) * 13 * s + M.cos(b + d * (0.4 + curl)) * 11 * s, Y1 + M.sin(b) * 13 * s + M.sin(b + d * (0.4 + curl)) * 11 * s, 3 * s], { m: m, seed: seed + 30, k: 2 * s, dry: 0.8 });
    capsule([x, y, 6.4 * s, x + ca * 15 * s - sa * -5 * s, y + sa * 15 * s + ca * -5 * s, 6 * s, x, y, 6.4 * s, x + ca * 14 * s - sa * 6 * s, y + sa * 14 * s + ca * 6 * s, 6 * s, x + ca * 7 * s, y + sa * 7 * s, 8 * s, x + ca * 13 * s, y + sa * 13 * s, 8 * s], { m: m, seed: seed + 40, k: 4 * s, dry: 0.8 });
    for (i = 3; i >= 0; i--) { w = (i - 1.5) * 5.4 * s * d; l = [20, 24, 22.6, 17][i] * s; r = [3.8, 4, 3.8, 3.2][i] * s; kx = x + ca * 18 * s - sa * w; ky = y + sa * 18 * s + ca * w; b = a + d * (i - 1.5) * 0.13 * (1 - curl); q = []; for (j = 0; j < 3; j++) { X1 = kx + M.cos(b) * l * [0.42, 0.33, 0.25][j]; Y1 = ky + M.sin(b) * l * [0.42, 0.33, 0.25][j]; q.push(kx, ky, r * (1.05 - j * 0.07), X1, Y1, r * (1 - j * 0.1)); kx = X1; ky = Y1; b -= d * curl * [0.95, 0.85, 0.5][j]; } capsule(q, { m: m, seed: seed + i * 5, dry: 0.8 }); }
    capsule([x - ca * 3 * s, y - sa * 3 * s, 7 * s, x - ca * 60 * s, y - sa * 60 * s, 15 * s], { m: m === TAN ? SLEEVE : IRON, seed: seed + 60, dry: 0.95, lit: -0.1 });
  }
  function page(g, t, w) {      // night, a round arch, the rain in it
    var HH = R.Engine.H, m = R.Grit.stain.ramp(), y, x, i, u, b = R.Grit.beat() % 3; fill(g, m[0], 0, 0, 180, HH); g.fillStyle = R.Pal.hex[m[w ? 4 : 2]]; for (y = 14; y < HH; y++) { u = y < 104 ? M.sqrt(M.max(0, 1 - (104 - y) * (104 - y) / 8100)) * 80 : 80; u -= 3 * h(y >> 1, b, 60); g.fillRect(90 - u | 0, y, 2 * u | 0, 1); }
    for (i = 0; i < 80; i++) { u = (h(i, 1, 61) + t * (1.6 + 0.8 * h(i, 2, 61))) % 1; x = 10 + 172 * h(i, 3, 61) - u * 30; y = u * HH; if (x > 14 && x < 166 && y > 30) seg(g, m[i % 4 ? w ? 5 : 3 : w ? 6 : 5], x, y, x - 4, y + 12 + 10 * h(i, 4, 61), 1); }
  }
  function cone(x0, cy, s, px) { var q = R.Draught.brush, i, w, x, n; for (i = 0; i < 58 * s; i++) { w = (13 + 26 * M.pow(i / 58 / s, 1.6)) * s; for (x = -w; x <= w; x++) { n = q.along(i * 2, M.round(x * 2) + 40); q.dot(x0 + x, cy - 26 * s + i, M.abs(x) > w - 2 || i > 58 * s - 4 ? (x < 0 && n > 0.35 ? BONE[4] : INK) : x < -w * 0.55 && n > 0.5 ? BONE[2] : n > 0.88 ? BONE[1] : INK); } } capsule([x0, cy - 26 * s, 6 * s, px, -20, 7 * s], { m: IRON, seed: 12, dry: 0.95, lit: 0.1 }); }
  function hands(g, E, t) {
    var HH = R.Engine.H, q = R.Draught && R.Draught.brush, Y = HH * 0.56, cy = Y - 128 + 74 * E.cone - 70 * E.up, i; page(g, t); if (!q) return; q.wet(HH);
    capsule([90, Y + 30, 5, 90, HH + 20, 7], { m: IRON, seed: 3, dry: 0.9 }); capsule([84, Y + 24, 5, 96, Y + 24, 5], { m: [INK, BONE[1], BONE[2], BONE[3], BONE[4]], seed: 8 }); q.lay(g);
    for (i = -1; i < 2; i++) fire(g, 90 + i * 7, Y + 20 + M.abs(i) * 2, (i ? 26 : 44) * (0.7 + 0.5 * E.grip + E.up), (1 - E.grip) * 0.12 * M.sin(t * 20) + i * 0.1, i + 3, t); q.wet(HH);
    // the bell of iron and the pole it hangs on
    cone(90, cy, 1, 128);
    hand(38, Y + 24 - 6 * E.cone - 60 * E.up, -0.72 + 0.1 * E.grip, 1.7, 1, 0.12 + 0.6 * E.grip, TAN, 5); q.lay(g);      // it lies between
  }

  // You stand round the flame with your back to him, and he beats on your back. It bends, it does not go out. Then you breathe on it
  add('G', 'lee', 'p', '', function* (c, A, L, d, S, k, n) {
    var x = n.x, w = { s: 0.85, ln: 0 }, i, give = take(S, n.stand);
    near(S, 1.15); k.play(L, 'tell_S', 0.16, 0, 3); k.play(A, 'slide', 0.24, 0, 3); k.go(A, x + 19, 0.2, k.eIO); k.go(L, x + 66, 0.2, k.eIO); yield 0.2; k.halt(A); A.flip = true; k.play(A, 'cy_lee'); S.fx.front.push(function (g, ox, fy, t) { if (w.s > 0) for (var j = -1; j < 2; j++) fire(g, x - ox + j * 2.5, fy - HI(), (j ? 10 : 19) * w.s, w.ln, j + 2, t); }); near(S, 1.4, x + 14); yield 0.12;
    for (i = 0; i < 3; i++) { k.cut(L, ['strike', 'slash2', 'strike'][i], 0.12); k.go(L, x + 57, 0.12, k.eIn); yield 0.12; k.play(A, 'cy_struck', 0.2); H.clang(S, A.x + 9, -27 + i * 3, 0.4 + i * 0.12, -0.4); sfx(['parry', 'clash_g', 'clang'][i], 0.9 - i * 0.15); w.ln = -0.9; tw(w, 'ln', 0, 0.2); w.s = 0.62 - i * 0.12; S.o.lean = -0.6; wet(S, A.x, 4, PI + 0.4, 130); k.go(A, x + 18 - i, 0.05); yield 0.08; k.play(L, 'tell_S', 0.12, 1, 3); k.go(L, x + 60, 0.1); yield 0.08 - i * 0.02; }      // on the sword down your spine, three times
    sfx('silence', 1, 0.7); near(S, 1.6, x + 8); k.play(L, 'tell_S', 0.4, 0, 3); k.play(A, 'cy_lee'); yield 0.22; sfx('hunt_breath', 1.2, 0.5); tw(w, 's', 2, 0.16, 'in'); yield 0.15; give(); w.s = 0; light(S, n); k.burst('ember', x, -HI(), 14, -PI / 2, 2, 1.8); sfx('ember', 0.9); near(S, 1.15);      // one breath
    k.cut(L, 'strike', 0.14); k.go(L, x + 46, 0.12, k.eIn); yield 0.04; k.play(A, 'low', 0.08, 0, 0); A.flip = false; k.cut(A, 'spin', 0.09); k.go(A, x + 12, 0.09); yield 0.09; w.s = 0; k.arc(A, 1, 38, 1); H.land(c, S, 1); S.o.lean = 1; k.play(L, 'launch', 0.26, 0, 3); k.hop(L, x + 72, 15, 0.26); yield 0.25; lean(S, 0.6); H.ground(L, k); k.play(L, 'crouchland', 0.3, 1, 4); splash(S, L.x, 0.4); k.go(A, x - 15, 0.36, k.eIO); k.play(A, 'land', 0.3); yield 0.3;
  });

  // ================================================================ FEINT against his GUARD: to the right end of the row

  // Your wet hood flies over the last stand. He bends to see what is under it. You pull it off, and there is fire
  add('F', 'wethood', 'p', '', function* (c, A, L, d, S, k, n) {
    var x = n.x, y = -HI(), w = { on: 1, x: A.x, y: -34, k: 0.2, r: 0, on2: 0 }, t;
    S.fx.front.push(function (g, ox, fy, tt) {
      if (!w.on) return; cloth(g, w.on2 ? function (U, V) { var u = U * 2 - 1, q = M.min(1, V * 4), z = M.sqrt(M.max(0, 1 - (1 - q) * (1 - q))); return [w.x - ox + u * (1 + 8 * z + 5 * V) + M.sin(tt * 9 + U * 4) * V, fy + w.y - 8 + 3 * u * u + V * 30]; } : function (U, V) { var a = w.r, u = (U - 0.5) * (8 + 26 * w.k), q = (V - 0.5) * (10 + 26 * w.k), z = M.sin(tt * 17 - V * 5 + U * 3) * 3 * w.k; return [w.x - ox + u * M.cos(a) - q * M.sin(a) * 0.6 + z, fy + w.y + u * M.sin(a) * 0.5 + q * (0.6 + 0.3 * M.cos(a)) + z * 0.6]; }, 38, 46);
    });
    near(S, 1.05); w.on = 0; k.play(L, 'guard', 0.18, 0, 2); k.play(A, 'tell_S', 0.14, 0, 2); yield 0.13; w.on = 1; k.play(A, 'hurl', 0.24, 1, 4); sfx('curtain', 1.4, 0.6); sfx('whoosh_f', 0.7); t = 0.34; tw(w, 'k', 1, 0.14, 'out'); tw(w, 'r', 7, t, 'lin'); tw(w, 'x', x, t, 'out'); tw(w, 'y', -78, t * 0.55, 'out'); yield t * 0.56; tw(w, 'y', y - 4, t * 0.44, 'in'); L.flip = false; k.play(L, 'tell_G', 0.16, 0, 3); yield t * 0.44;
    w.on2 = 1; w.y = y; w.x = x; sfx('late', 0.6, 0.5); wet(S, x, 9, -PI / 2, 120); k.play(L, 'walk'); k.go(L, x + 21, M.min(0.4, 0.14 + M.abs(x + 21 - L.x) / 200), k.eIO); L.flip = x + 21 < L.x; near(S, 1.2, x - 6); yield M.min(0.4, L.md); L.flip = true; k.play(L, 'low', 0.3, 0, 0); sfx('tick', 0.8); yield 0.2;      // he bends down to it, very correct
    k.play(A, 'sprint'); t = M.max(0.16, (x - 20 - A.x) / 380); k.go(A, x - 20, t, k.eIn); A.trail = 0.2; steps(S, A, t, 1.2); sweep(S, n, 1, t); S.o.lean = -0.8; yield t; k.play(A, 'cy_haul', 0.3, 0, 2); yield 0.07; w.on2 = 0; w.k = 1; tw(w, 'x', x - 58, 0.36, 'out'); tw(w, 'y', -50, 0.3, 'out'); tw(w, 'r', 12, 0.4, 'lin'); sfx('yank', 0.9); sfx('gust', 1.1, 0.8); var f = burning(S, A); f.pillar(x, y); light(S, n); k.burst('ember', x, y, 26, -0.6, 2, 2.2); L.white = 20; k.shake(3); k.play(L, 'bentback', 0.14, 0, 1); k.hold(0.05); yield 0.1;
    k.cut(A, 'kick', 0.09); k.go(A, x - 12, 0.08); yield 0.09; H.land(c, S, 1); near(S, 1.05); k.play(L, 'undone', 0.2); k.hop(L, L.x + 34, 14, 0.26); yield 0.24; H.ground(L, k); k.play(L, 'slam', 0, 1); splash(S, L.x, 0.7); tw(w, 'y', -4, 0.3, 'in'); k.go(L, L.x + 14, 0.3, k.eOut); lean(S, 0.5); yield 0.24; w.on = 0; k.play(L, 'tumble', 0.28, 2, 4); k.play(A, 'land', 0.2); yield 0.2;
  });

  // On your knees under his pole through the water, the whole row. The wake makes the flames lean and catch. And you have the end of his cord in your hand
  add('F', 'wake', 'p', 'h', function* (c, A, L, d, S, k, n) {
    var x = n.x, w = { on: 0 }, r = { on: 0, sl: 8 }, t, u = 0, x1;
    S.fx.front.push(function (g, ox, fy, tt) {
      var i, j, a, b, q, e; if (w.on > 0) for (i = 0; i < 26; i++) { q = h(i, 1, 71); j = (q + tt * 3.4) % 1; e = A.flip ? -1 : 1; seg(g, BONE[i % 3 ? 5 : 3], A.x - ox - e * (4 + j * 44), fy - (3 + 22 * h(i, 2, 71)) * M.sin(j * PI) * w.on, A.x - ox - e * (8 + j * 50), fy - (3 + 22 * h(i, 2, 71)) * M.sin(M.min(1, j + 0.08) * PI) * w.on, 2.4 * (1 - j) + 0.5); }      // two wings of water
      if (r.on) { a = pt(A, 16); b = pt(L, 0); for (i = 0; i < 14; i++) { u = i / 14; seg(g, PR.cloth[i % 4 ? 4 : 3], a.x + (b.x - a.x) * u - ox, fy + a.y + (b.y - a.y) * u + M.sin(u * PI) * r.sl, a.x + (b.x - a.x) * (u + 0.075) - ox, fy + a.y + (b.y - a.y) * (u + 0.075) + M.sin((u + 0.075) * PI) * r.sl, 2.4); } u = 0; }
    });
    near(S, 1.1); k.play(L, 'guard', 0.18, 0, 2); k.play(A, 'tell_S', 0.12, 0, 3); k.go(A, M.min(A.x, L.x - 72), 0.14); yield 0.14; k.play(A, 'sprint'); k.go(A, L.x - 46, 0.12, k.eIn); yield 0.1; k.play(L, 'parry', 0.2, 0, 1); k.play(A, 'slide', 0.7, 0, 2); w.on = 1; sfx('splash', 1.2); sfx('dash', 1.1); near(S, 1);
    x1 = M.max(x - 10, L.x + 34); t = M.max(0.34, (x1 - A.x) / 290); k.go(A, x1, t, k.eOut); A.trail = 0.2; sweep(S, n, 1, t); S.o.lean = -1; gust(S, 0.5, t); yield M.min(0.14, t * 0.4); r.on = 1; sfx('string', 1.2); L.flip = false; k.play(L, 'stagger', 0.2, 0, 1); yield t * 0.6 - 0.04;
    A.flip = true; k.play(A, 'cy_haul', 0.4, 0, 0); tw(w, 'on', 0, 0.2); tw(r, 'sl', 0, 0.08); L.flip = true; k.play(L, 'bentback', 0.12, 0, 1); sfx('string', 0.6); sfx('yank', 0.7); k.hold(0.05); k.punch(0.1); yield 0.12;      // tight. The cord is round his waist, and the rest of him comes after it
    k.play(A, 'cy_haul', 0.3, 1, 2); k.play(L, 'undone'); L.trail = 0.4; k.go(L, A.x + 6, 0.17, k.eIn); k.lift(L, -44, 0.17, k.eOut); S.st.top = 'r'; sfx('whoosh_s', 0.7); yield 0.17; S.st.top = 'p'; A.flip = false; k.go(A, x - 19, 0.1); k.go(L, x + 24, 0.1, k.eLin); k.lift(L, 0, 0.11, k.eIn); yield 0.1; r.on = 0;
    H.ground(L, k); light(S, n); H.land(c, S, 1); k.play(L, 'slam', 0, 1); splash(S, L.x, 1.1); k.burst('ember', x, -HI(), 20, -0.8, 1.8, 2.2); sfx('clang', 0.7, 0.6); S.o.lean = 1; yield 0.1; near(S, 1.05); k.play(A, 'land', 0.24); k.play(L, 'slam', 0.3, 2, 4); k.go(L, x + 50, 0.4, k.eOut); L.skid = 0.4; yield 0.24; lean(S, 0.5); k.play(L, 'rise', 0.3); yield 0.26;      // over your head into the last stand
  });

  // One flick of the wrist, and the rain off your blade goes for his flame. He throws his sleeve round it. Nobody guards him
  add('F', 'flick', 'p', '', function* (c, A, L, d, S, k, n) {
    var x = n.x, w = { u: -1, x0: 0 }, t, i;
    S.fx.front.push(function (g, ox, fy) { if (w.u < 0 || w.u >= 1) return; for (var i = 0; i < 15; i++) { var a = -0.5 + 0.075 * i, q = w.u * (48 + 26 * h(i, 1, 81)), X1 = w.x0 + M.cos(a) * q, Y1 = -24 + M.sin(a) * q + 16 * w.u * w.u; seg(g, BONE[i % 4 ? 5 : 3], X1 - ox, fy + Y1, X1 - ox - 6 * (1 - w.u) - 2, fy + Y1 - M.sin(a) * 5, 2, 1); } });      // each drop a stroke
    near(S, 1.2); k.play(L, 'guard', 0.2, 0, 2); k.go(A, L.x - 60, 0.14); k.cut(A, 'cy_flick', 0.18); sfx('plash', 1.2); yield 0.18; w.x0 = A.x + 20; w.u = 0; tw(w, 'u', 1, 0.24, 'out'); sfx('whoosh_f', 1.6); sfx('splash', 1.7, 0.4); yield 0.1; L.flip = false; k.play(L, 'cy_blow', 0.3, 1, 1); k.go(L, L.x + 5, 0.1); yield 0.1; for (i = 0; i < 3; i++) sfx('quench', 1.6 + i * 0.2, 0.3); S.o.lean = 0.5; near(S, 1.35); yield 0.16; sfx('tick', 0.9);      // his back, broad as a door
    k.play(A, 'dash', 0.1); k.go(A, L.x - 19, 0.1, k.eIn); A.trail = 0.15; yield 0.1; k.play(A, 'lariat', 0.14, 1, 2); sfx('shove', 0.8); L.white = 16; k.play(L, 'hit', 0.12, 0, 1); k.hold(0.05); near(S, 1); t = M.max(0.22, (x + 22 - L.x) / 330); sweep(S, n, 1, t); S.o.lean = -1; gust(S, 0.4, t);      // and you push him down the row like a door
    k.play(A, 'sprint'); k.play(L, 'stagger', t); k.go(A, x - 20, t, k.eIO); k.go(L, x + 22, t, k.eIO); L.skid = t; steps(S, A, t, 1); for (i = 0; i < 4; i++) { wet(S, L.x + 8, 6, -0.6, 200); yield t / 4; }
    k.cut(A, 'thrust', 0.08); k.go(A, x - 25, 0.07); yield 0.08; light(S, n); k.line(x - 30, -26, x + 44, -26, 4, 0.18, FIRE[3], FIRE[1]); H.land(c, S, 1); k.burst('ember', x, -HI(), 16, -0.1, 0.8, 2.6); near(S, 1.1); L.flip = false; k.play(L, 'nd_fall' in V7 ? 'nd_fall' : 'kneel', 0.3); k.go(L, x + 48, 0.3, k.eOut); yield 0.26; lean(S, 0.5); splash(S, L.x, 0.4); yield 0.12; k.play(L, 'rise', 0.3); k.play(A, 'land', 0.24); yield 0.26; L.flip = true;      // the thrust goes through the wick
  });

  // ================================================================ the same from both. c.won says who lands it; a tie that nobody wins is let go of (c.fire)
  function far(A, S) { return A === S.P ? 17 : 26; }
  function free(c, S, A, L, d, s) { var k = S.kit; c.fire(); k.play(A, 'skid', 0.3); k.play(L, 'skid', 0.3); k.go(A, A.x - d * s, 0.28, k.eOut); k.go(L, L.x + d * s, 0.28, k.eOut); A.skid = L.skid = 0.28; wet(S, A.x, 4, PI, 130); wet(S, L.x, 4, 0, 130); }

  function slow(t, a, b) { return M.min(0.42, M.max(t, M.abs(a) / 180, M.abs(b) / 180)); }      // slow enough that nobody is a streak
  // Two blades come down on one wick, and the flame is split: one half gold, one half white
  add('SS', 'split', 'x', '', function* (c, A, L, d, S, k, n) {
    var x = c.won ? n.x : cl((A.x + L.x) / 2, X(0), X(6)), w = { on: 0, g: 1, r: 1, o: 2 }, i, me = A === S.P, j = 0, give;
    if (!c.won) { for (i = 0; i < 7; i++) if (M.abs(X(i) - x) < M.abs(X(j) - x)) j = i; x = X(j); } else j = n.stand;
    S.fx.front.push(function (g, ox, fy, t) { if (!w.on) return; var j; for (j = 0; j < 3; j++) { fire(g, x - ox - w.o - j * 3, fy - HI(), (24 - j * 7) * w.g, -0.3 - 0.1 * j, j, t); fire(g, x - ox + w.o + j * 3, fy - HI(), (28 - j * 8) * w.r, 0.24 + 0.1 * j, j + 4, t, 1); } });
    near(S, 1.05); k.play(A, 'sprint'); k.play(L, 'sprint'); var z = slow(0.22, A.x - x + d * 46, L.x - x - d * 46); k.go(A, x - d * 46, z, k.eIO); k.go(L, x + d * 46, z, k.eIO); A.flip = A.mx1 < A.x && M.abs(A.mx1 - A.x) > 20; yield z; A.flip = d < 0; L.flip = d > 0; k.cut(A, 'strike', 0.12); k.cut(L, 'strike', 0.12); k.go(A, x - d * 21, 0.12, k.eIn); k.go(L, x + d * 21, 0.12, k.eIn); yield 0.12;
    H.clang(S, x, -HI() - 10, 1); sfx('clash_s', 0.7); give = take(S, j); w.on = 1; near(S, 1.5, x); k.play(A, 'lock'); k.play(L, 'lock'); sfx('ember', 1.3); yield 0.1; for (i = 0; i < 6; i++) { k.go(A, x - d * (21 - (i & 1 ? 2 : 0)), 0.08); k.go(L, x + d * (21 - (i & 1 ? 0 : 2)), 0.08); tw(w, 'g', i & 1 ? 1.3 : 0.8, 0.08); tw(w, 'r', i & 1 ? 0.8 : 1.3, 0.08); w.o = 2 + i * 0.6; k.spark(x, -HI() - 8, 3, -PI / 2, 2.4, 150, i & 1 ? FIRE[2] : 23, 23); sfx('clash_g', 0.6 + i * 0.06, 0.35); k.shake(0.7 + i * 0.2); yield 0.085; }      // it leans to whoever pushes harder
    give(); if (!c.won) { w.on = 0; free(c, S, A, L, d, 18); H.clang(S, x, -30, 0.6); sfx('candle_out', 1); yield 0.4; return; }
    tw(w, me ? 'g' : 'r', 2, 0.1, 'in'); tw(w, me ? 'r' : 'g', 0, 0.1); k.play(L, 'stagger', 0.2, 0, 1); k.go(A, x - d * far(A, S), 0.1); yield 0.1; w.on = 0; k.cut(A, 'slash2', 0.07); k.go(L, x + d * 24, 0.07); yield 0.07; light(S, n); sweep(S, n, -1, 0.3); k.arc(A, 1, 38, 1); H.land(c, S, d); near(S, 1.05); k.play(L, 'launch', 0.26, 0, 3); k.hop(L, L.x + d * 32, 16, 0.28); S.o.lean = 0.8; yield 0.26; lean(S, 0.5); H.ground(L, k); k.play(L, 'crouchland', 0.26, 1, 3); splash(S, L.x, 0.4); yield 0.24;
  });

  // Nobody lifts a hand. One candle between two mouths, and it goes to and fro
  add('GG', 'breath', 'x', '', function* (c, A, L, d, S, k, n) {
    var x = n.x, w = { on: 1, ln: 0, s: 1 }, i, me = A === S.P, first = d, give;
    near(S, 1.1); k.play(A, 'walk'); k.play(L, 'walk'); i = slow(0.3, A.x - x + d * 21, L.x - x - d * 28); k.go(A, x - d * (me ? 21 : 28), i, k.eIO); k.go(L, x + d * (me ? 28 : 21), i, k.eIO); yield i; give = take(S, n.stand); S.fx.front.push(function (g, ox, fy, t) { if (w.on) for (var j = -1; j < 2; j++) fire(g, x - ox + j * 3, fy - HI(), (j ? 9 : 17) * w.s, w.ln, j + 2, t, w.ln * (c.d || 1) * (me ? 1 : -1) < -0.15 ? 1 : 0); });
    k.pose(A, 'cy_blow', 0); k.pose(L, 'cy_blow', 0); near(S, 1.6, x); sfx('silence', 1, 0.6); yield 0.16;
    for (i = 0; i < 4; i++) { var a = i & 1 ? L : A, b = i & 1 ? A : L, s = i & 1 ? -first : first; k.pose(a, 'cy_blow', 1); k.pose(b, 'cy_blow', 0); sfx('hunt_breath', a === S.P ? 1.4 : 0.8, 0.5); sfx('gust', 1.7, 0.25); tw(w, 'ln', s * (0.6 + i * 0.22), 0.14, 'out'); S.o.lean = s * 0.3; w.s = 1.05 + i * 0.12; k.go(a, a.x + (a === A ? d : -d) * 1.5, 0.2); yield 0.24 - i * 0.02; }
    if (!c.won) { k.pose(A, 'cy_blow', 1); k.pose(L, 'cy_blow', 1); tw(w, 'ln', 0, 0.06); w.s = 1.9; yield 0.1; w.on = 0; give(); sfx('candle_out', 0.9); k.burst('ash', x, -HI() - 4, 12, -PI / 2, 1, 1.2); near(S, 1.1); free(c, S, A, L, d, 16); yield 0.4; return; }      // both at once: it stands straight up
    k.pose(A, 'cy_blow', 0); k.pose(L, 'cy_blow', 0); yield 0.12; k.pose(A, 'cy_blow', 1); sfx('gust', 0.9); tw(w, 'ln', d * 1.5, 0.08, 'out'); w.s = 2.2; for (i = 0; i < 12; i++) k.spark(x + d * 6, -HI() - 8, 2, rad(d, -0.3), 0.7, 260, me ? FIRE[2] : 23, me ? FIRE[1] : BONE[4]); yield 0.07; give(); light(S, n); H.land(c, S, d); near(S, 1.1); w.on = 0; S.o.lean = d; k.play(L, 'bentback', 0.1, 0, 1); yield 0.08; k.play(L, 'stagger', 0.44); k.go(L, x + d * 58, 0.44, k.eOut); L.skid = 0.4; yield 0.24; lean(S, 0.5); k.play(A, 'land', 0.3); yield 0.26;      // the fire goes into his face
  });

  // Both after the same flame. It hops from wick to wick before them, and they arrive together
  add('FF', 'race', 'x', '', function* (c, A, L, d, S, k, n) {
    var P = S.P, V = S.V, w = { x: 0, y: 0, on: 1, ln: -0.8 }, i, i0, x = n.x, me = A === P, last, t = 0.13;
    last = c.won ? n.stand : cl(M.round((S.mid - X(0)) / (X(1) - X(0))) + 1, 2, 6); x = X(last); i0 = M.max(0, last - 4); w.x = X(i0); w.y = -HI() - 3; S.fx.front.push(function (g, ox, fy, tt) { if (w.on) for (var j = -1; j < 2; j++) fire(g, w.x - ox + j * 3, fy + w.y, j ? 9 : 17, w.ln, j + 2, tt, h(M.floor(tt * 10), 3, 91) > 0.5); });
    near(S, 1); i = slow(0.2, P.x - X(i0) + 24, V.x - X(i0) - 6); k.play(P, 'slide', i); k.go(P, X(i0) - 24, i, k.eIO); k.play(V, 'dash', i); V.flip = true; k.go(V, X(i0) + 6, i, k.eIO); sfx('ember', 1.4); yield i; P.flip = V.flip = false; k.play(P, 'sprint'); k.play(V, 'sprint'); P.trail = V.trail = 0.6; S.st.top = 'p'; steps(S, P, (last - i0) * t, 1.2); k.go(P, x - 34, (last - i0) * t, k.eLin); k.go(V, x - 6, (last - i0) * t, k.eLin);
    for (i = i0; i < last; i++) { tw(w, 'x', X(i + 1), t, 'lin'); tw(w, 'y', -HI() - 18, t * 0.5, 'out'); yield t * 0.5; tw(w, 'y', -HI() - 3, t * 0.5, 'in'); if (i % 2) { k.play(P, 'lariat', 0.12, 1, 2); P.white = 8; H.clang(S, (P.x + V.x) / 2, -24, 0.3); sfx('shove', 1.3, 0.6); } else k.play(P, 'sprint'); yield t * 0.5; sfx('clang', 1.4 + (i - i0) * 0.12, 0.3); k.burst('ember', X(i + 1), -HI(), 4, PI, 1, 1.4); }      // shoulder against shoulder
    w.ln = 0; k.play(V, 'slide', 0.2); V.trail = P.trail = 0; k.go(V, x + 25, 0.16, k.eOut); k.go(P, x - 18, 0.14, k.eOut); k.play(P, 'offhand', 0.14, 0, 2); wet(S, x, 12, -0.4, 200); yield 0.14; V.flip = true; k.play(V, 'offhand', 0.1, 1, 2); near(S, 1.55, x + 3); sfx('hit', 1.5, 0.5); k.hold(0.05); sfx('silence', 1, 0.6); yield 0.3;      // two hands round one wick. You look at each other
    if (!c.won) { w.on = 0; k.burst('ash', x, -HI(), 14, -PI / 2, 1.6, 1.4); sfx('candle_out', 1.1); near(S, 1.1); free(c, S, P, V, 1, 16); yield 0.4; return; }
    k.cut(A, 'kick', 0.09); yield 0.09; w.on = 0; light(S, n); sweep(S, n, 1, 0.3); H.land(c, S, d); near(S, 1.05); k.play(L, 'gutted', 0.2); k.go(L, L.x + d * 38, 0.36, k.eOut); L.skid = 0.36; S.o.lean = d * 0.7; yield 0.2; wet(S, L.x, 8, rad(d, -0.4), 180); k.play(L, 'kneel', 0.2); lean(S, 0.4); yield 0.24;
  });

  // ================================================================ THE LAST BLOW. The seventh candle, and then the fire runs through all of yours and the walk is lit for the first time
  function last(cell, id, fn) { [cell, cell + cell].forEach(function (q) { add(q, id, 'p', 'hz', function* (c, A, L, d, S, k, n) { var hold = S.settle; yield* fn(c, A, L, d, S, k, n, q.length > 1); yield* lit(c, S, n); S.settle = function* () { S.settle = hold; S.over = 'p'; }; }); }); }
  function* lit(c, S, n) {
    var k = S.kit, o = S.o, i, a = [], from = n.stand, q = o.lit; k.ts(1); k.cam.hold = null; if (B().show) B().show(S); else near(S, 1, X(3)); tw(o, 'dim', 0, 0.3); sfx('silence', 1, 0.6); yield 0.3; for (i = 0; i < 7; i++) if ((o.who || [])[i] === 'p' || i === n.stand && !n.none) a.push(i); a.sort(function (u, v) { return M.abs(u - from) - M.abs(v - from); });
    for (i = 0; i < a.length; i++) { (function (j) { var f = burning(S, S.P); f.pillar(X(j), -HI()); if (q && q.length) R.Engine.co(function* () { var u = 0; while (u < 0.3) { u += 0.02; q[j] = 1 + 0.5 * M.sin(u / 0.3 * PI); yield 0.02; } q[j] = 1; }); })(a[i]); sfx('ember', 0.8 + i * 0.1); sfx('gust', 1 + i * 0.12, 0.5); k.burst('ember', X(a[i]), -HI(), 12, -PI / 2, 1.6, 2.2); k.shake(1.4); yield 0.1; }
    if (B().blaze) B().blaze(S, 1, 0.9, n.x); tw(o, 'rain', 0.35, 0.8); sfx('bell_far', 0.7, 0.6); yield 0.5;
  }

  // He has overtaken you and stands before the last spike. You throw your sword, burning, down the whole row
  last('S', 'z_thrown', function* (c, A, L, d, S, k, n, tie) {
    var x = n.x, w = { on: 0, x: 0, y: -HI() - 2 }, i, x0 = M.min(X(6) + 16, x + 112), line = [];
    S.fx.front.push(function (g, ox, fy, t) { var i, q, u; for (i = 0; i < line.length; i++) { q = line[i]; u = (t - q[1]) / 0.55; if (u < 1) fire(g, q[0] - ox, fy + w.y + 2, 17 * (1 - u), 0.6, i, t); } if (!w.on) return; seg(g, INK, w.x - ox - 20, fy + w.y, w.x - ox + 14, fy + w.y, 4); seg(g, BONE[5], w.x - ox - 20, fy + w.y - 0.5, w.x - ox + 6, fy + w.y - 0.5, 1.5); seg(g, INK, w.x - ox + 7, fy + w.y - 5, w.x - ox + 7, fy + w.y + 5, 2); if (w.on > 1) for (i = 0; i < 4; i++) fire(g, w.x - ox - 16 + i * 6, fy + w.y, 10, 0.8, i, t); });
    near(S, 1.05); if (tie) { k.cut(A, 'strike', 0.12); k.cut(L, 'strike', 0.12); yield 0.12; H.clang(S, (A.x + L.x) / 2, -32, 0.9); yield 0.08; } k.play(L, 'dash', 0.2); L.flip = true; L.trail = 0.3; k.go(L, x - 21, M.max(0.3, (L.x - x + 21) / 420), k.eIO); k.play(A, 'slide', 0.3); k.go(A, x0, 0.34, k.eIO); A.flip = true; sfx('dash', 0.8); S.o.lean = 0.8; near(S, 1, (x + x0) / 2); yield 0.36; L.flip = false; k.play(L, 'guard', 0.2, 0, 2); A.flip = true; sfx('guard_up', 0.8); lean(S, 0.3);      // the length of the row between you
    var f = burning(S, A); f.on = 0.2; k.play(A, 'cy_throw', 0.3, 0, 0); tw(f, 'on', 1, 0.2); sfx('ember', 0.8); near(S, 1.3, x0 - 26); yield 0.28; k.cut(A, 'cy_throw', 0.05); yield 0.05; f.on = 0; w.on = 2; w.x = A.x - 18; near(S, 1, (x + x0) / 2); sfx('whoosh_s', 0.6); sfx('gust', 0.8); k.kick(-6, 0);
    var t = 0, T = 0.3, a = w.x, z = x - 8; sweep(S, n, -1, T); while (t < T) { yield 0.016; t += 0.016; w.x = a + (z - a) * M.min(1, t / T); line.push([w.x + 8, S.st.clock]); k.spark(w.x + 12, w.y, 1, 0.2, 1, 120, FIRE[2], FIRE[1]); S.st.cam.hold = (x + x0) / 2 + (z - a) * 0.12 * t / T; }      // through every flame there is
    w.x = z; light(S, n); H.land(c, S, -1); k.hold(0.1); sfx('clang', 0.45); k.shake(5); k.burst('ember', x, -HI(), 26, PI, 1.6, 2.6); L.flip = false; k.play(L, 'bentback', 0.12, 0, 1); k.go(L, x - 25, 0.1); near(S, 1.25, x + 10); yield 0.34; k.play(L, 'kneel', 0.4); w.on = 1; yield 0.3;      // it stands in the hood and in the stone behind it
  });

  // The cone comes down over the last flame, quietly, and it is dark. Then the iron begins to glow
  last('G', 'z_cone', function* (c, A, L, d, S, k, n) {
    var x = n.x, y = -HI(), w = { on: 0, hot: 0, up: 0 };
    S.fx.front.push(function (g, ox, fy, t) {
      if (!w.on) return; var i, X0 = x - ox, Y0 = fy + y + 4 - w.up, q, c1, a = pt(L, 11); seg(g, INK, X0, Y0 - 15, a.x - ox, fy + a.y, 3); for (i = 0; i < 16; i++) { q = 2 + 9 * M.pow(i / 16, 1.5); c1 = w.hot > 0.2 && i > 16 - 16 * w.hot ? (h(i, M.floor(t * 12), 95) > 0.4 ? FIRE[i > 16 - 9 * w.hot ? 2 : 1] : FIRE[0]) : INK; fill(g, c1, X0 - q, Y0 - 16 + i, q * 2, 1); fill(g, w.hot > 0.7 ? FIRE[3] : BONE[3], X0 - q, Y0 - 16 + i, 1, 1); }
      if (w.hot > 0) for (i = 0; i < 9 * w.hot; i++) { q = PI * (0.08 + 0.84 * h(i, 1, 96)); c1 = 12 + 40 * h(i, 2, 96) * w.hot; seg(g, FIRE[1 + (i + M.floor(t * 8)) % 3], X0 + M.cos(q) * 10, Y0 + 1, X0 + M.cos(q) * c1, Y0 + M.sin(q) * c1 * 0.55, 1.5, 0.5); }      // light comes out under it
    });
    near(S, 1.15); k.play(A, 'guard', 0.2, 0, 2); k.go(A, x - 20, 0.26, k.eIO); k.play(L, 'tell_S', 0.24, 0, 3); k.go(L, x + 32, 0.26, k.eIO); yield 0.28; near(S, 1.5, x + 4); k.play(L, 'low', 0.3, 0, 0); w.on = 1; w.up = 22; tw(w, 'up', 0, 0.34, 'io'); yield 0.34; sfx('candle_out', 0.8); sfx('tick', 0.5); tw(S.o, 'dim', 0.9, 0.12); try { R.Audio.sfx('silence', { sec: 0.8 }); } catch (e) { /* no sound */ } yield 0.42;      // knock. So quiet
    tw(w, 'hot', 1, 0.55, 'in'); sfx('iron_glow', 0.8); sfx('ember', 0.6, 0.6); k.play(A, 'offhand', 0.5, 0, 2); yield 0.3; k.play(L, 'stand', 0.2); L.hurt = 0.2; k.shake(1.2); yield 0.24; k.shake(2.6); sfx('resist', 0.6); yield 0.1;
    w.on = 0; light(S, n); burning(S, A).pillar(x, y); S.o.dim = 0; H.land(c, S, 1); sfx('door_burst', 0.8, 0.8); sfx('gust', 0.7); k.burst('ember', x, y, 40, -PI / 2, 3, 3.2); S.st.fx.burst('shard', x, y - 8, 14, { dir: -PI / 2, spread: 2.4, speed: 2, colors: [5, 6, 7, 8] }); k.hold(0.12); k.shake(7); near(S, 1, x + 20); k.play(A, 'skid', 0.3); k.go(A, x - 30, 0.3, k.eOut); k.play(L, 'flung'); L.trail = 0.4; k.hop(L, x + 74, 44, 0.5); yield 0.5; H.ground(L, k); k.play(L, 'slam', 0, 1); splash(S, L.x, 1); yield 0.2;
  });

  // You pinch out the light yourself. Rain, and nobody. Then, at the far end behind him, a spark. And another
  last('F', 'z_dark', function* (c, A, L, d, S, k, n) {
    var x = n.x, y = -HI(), i, old = (S.o.lit || []).slice(), f;
    near(S, 1.2); k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'offhand', 0.24, 0, 2); yield 0.24; sfx('candle_out', 1.2); k.burst('ash', A.x + 14, y, 8, -PI / 2, 1, 1); tw(S.o, 'dim', 1, 0.12); gust(S, 1, 0.5); for (i = 0; i < old.length; i++) S.o.lit[i] = old[i] * 0.25; near(S, 1, M.min(x - 30, (A.x + L.x) / 2 + 20)); yield 0.14; A.hidden = true; k.halt(A);
    k.play(L, 'tell_G', 0.2, 0, 2); yield 0.2; L.flip = false; k.play(L, 'guard', 0.16, 0, 2); sfx('plash', 1.2, 0.5); yield 0.22; L.flip = true; sfx('plash', 0.9, 0.4); k.go(L, M.min(L.x, x - 34), 0.24, k.eIO); yield 0.24;      // you hear feet in water
    A.x = A.px = x + 17; A.flip = true; A.y = 0; S.st.top = 'p'; k.play(A, 'cy_flint'); A.hidden = false; for (i = 0; i < 3; i++) { yield 0.12; k.spark(x + 4, y - 1, 7 + i * 5, -PI / 2, 4, 120 + i * 40, FIRE[3], FIRE[1]); sfx('clang', 2 + i * 0.1, 0.35); sfx('tick', 1.6); if (i === 0) { near(S, 1.35, x - 4); L.flip = false; k.play(L, 'stand', 0.2); } yield 0.12; }      // he turns round. It is behind him
    light(S, n); f = burning(S, A); f.pillar(x, y); for (i = 0; i < old.length; i++) S.o.lit[i] = M.max(S.o.lit[i], old[i]); tw(S.o, 'dim', 0, 0.1); sweep(S, n, 1, 0.24); near(S, 1, x - 26); k.play(L, 'dash', 0.1); k.go(L, x - 22, 0.18, k.eIn); f.on = 1; k.cut(A, 'iaidraw', 0.18); yield 0.18; k.arc(A, 1, 44, 1); H.land(c, S, -1); k.hold(0.1); k.burst('ember', x, y, 24, PI, 1.4, 2.6); S.o.lean = -1;
    k.play(L, 'flung'); L.trail = 0.3; k.hop(L, L.x - 54, 34, 0.42); yield 0.42; H.ground(L, k); k.play(L, 'slam', 0, 1); splash(S, L.x, 1); tw(f, 'on', 0, 0.3); lean(S, 0.6); yield 0.24;
  });
  OUT.hand = hand; OUT.cone = cone; OUT.capsule = capsule; OUT.page = page; OUT.burning = burning; OUT.FIRE = FIRE; OUT.WHITE = WHITE; OUT.IRON = IRON; OUT.TAN = TAN;
})(globalThis.RIVAL = globalThis.RIVAL || {});
