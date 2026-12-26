// SHOW ME MY RIVAL 2.0 - the Hoist: what you win there, the blows that meet, and the three that let him fall. Flags and tools as in _fort.js, decks and ropes in hoist_place.js.
// In every one of them a plank is pulled away from somebody. The blow is for the rope; the man has to live with it.
//   HEIGHTS u here are heights of the ROOM (0 = decks at rest, minus = up). drive() turns them into the actors' y, for every picture, whatever the decks and the eye do.
//   on(a, side, x)   he stands on that deck and goes where it goes (x given: he is fixed to it, also while the decks change sides)     fly(a, x, to, h, sec)   an arc of height h to height `to` (null: on to the wood there)     stay(a, u)  he hangs at u
//   deck(v, sec, e)  your deck goes to v, his to -v, exactly in that time
// Shared with the deeds (hoist_deeds.js): R.HoistY = Y. Y.gone(c, S): the end of every last blow.
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, G = R.Rig7, V7 = G.POSE.rival, P7 = G.POSE.player, PR = R.Pal.R7, INK = PR.night[0], BO = PR.bone, ID = 'hoist', sfx = H.sfx, cl = H.cl, near = H.near, Y = R.HoistY = R.HoistY || {};
  var PX = 147, VX = 213, RP = 143, RR = 217, S, k, o, B, D, ACT;

  // ================================================================ poses. Same units and letters as poses7.js
  function mix(a, b) { var r = {}, q; for (q in a) r[q] = a[q]; for (q in b) r[q] = b[q]; return r; }
  function clip(n, dur, q, his, yours) { q.quiet = q.quiet !== false; G.clip(n, dur, q); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  // he hangs by one hook: the other arm has nothing to do, the legs look for a floor
  function hang(x, r, l) { return { h: [-1 + x, 15], n: [-0.6 + x * 0.4, 27], b: 0.5, f: [2 + x * 2.4, 1 + l], g: [-3 + x * 2, -1], a: [3, 52], s: 90, e: 1, o: [-8 + x * 1.6, 13], fg: 1, r: r }; }
  clip('hy_hang', [420, 380, 420, 380], { loop: true, fast: 0.16 }, [hang(0, 16, 0), hang(1.6, 20, 2), hang(0, 16, 3), hang(-1.6, 12, 1)]);
  clip('hy_hangd', [300, 700], { loop: true, loopFrom: 1, fast: 0.14 }, [hang(0, -10, 0), hang(1, -44, 2)]);
  clip('hy_kick', [110, 110, 110, 110], { loop: true, fast: 0.06 }, [hang(-3, 6, 8), hang(3, 16, 0), hang(-2, 10, 9), hang(3, 20, 2)]);
  clip('hy_two', [200, 260], { fast: 0.1 }, [{ h: [-1, 14], n: [0, 25], b: 0.4, f: [2, 2], g: [-3, -1], a: [4, 48], s: 90, e: 1, o: [11, 49], oe: 1, r: 20 }, { h: [-2, 21], n: [2, 32], b: -0.8, f: [5, 9], g: [-3, 6], a: [5, 47], s: 90, o: [13, 46], r: 14 }]);
  // both hooks on something that is not his, and nothing under his feet
  clip('hy_swing', [120, 120], { loop: true, fast: 0.05 }, [{ h: [-8, 14], n: [-1, 25], b: 1, f: [-17, 6], g: [-20, 11], a: [15, 43], s: 60, o: [11, 45], oe: 1, r: 14 }, { h: [-7, 13], n: [-1, 24.6], b: 0.6, f: [-14, 3], g: [-19, 7], a: [15, 43], s: 60, o: [11, 45], oe: 1, r: 4 }]);
  clip('hy_line', [150, 150], { loop: true, fast: 0.06 }, [{ h: [2, 14], n: [-2, 25.6], b: 1.4, f: [15, 12], g: [11, 5], a: [1, 50], s: 90, e: 1, o: [-1, 43], oe: 1, r: 8 }, { h: [2, 14], n: [-2, 25.6], b: 1.2, f: [17, 8], g: [9, 8], a: [1, 50], s: 90, e: 1, o: [-1, 43], oe: 1, r: 12 }]);
  // along under a plank, hook over hook
  clip('hy_ape', [110, 90, 110, 90], { loop: true, fast: 0.05 }, [{ h: [-5, 16], n: [0, 27], b: 0.6, f: [-6, 5], g: [-12, 9], a: [14, 49], s: 90, e: 1, o: [-8, 49], oe: 1, r: 6 }, { h: [0, 14], n: [1, 25], f: [4, 3], g: [-4, 6], a: [4, 50], s: 90, e: 1, o: [6, 38], oe: 1, r: 0 }, { h: [5, 16], n: [0, 27], b: -0.4, f: [12, 9], g: [4, 4], a: [-8, 49], s: 90, e: 1, o: [14, 49], oe: 1, r: 6 }, { h: [0, 14], n: [1, 25], f: [4, 6], g: [-4, 3], a: [6, 38], s: 90, o: [4, 50], oe: 1, r: 0 }],
    [{ h: [-4, 10], n: [0, 19], b: 0.6, f: [-4, 3], g: [-8, 6], a: [9, 33], l: 0, in: 2, s: 205, e: 1, o: [-6, 33], oe: 1, fg: 1, r: 6 }, { h: [0, 9], n: [1, 17.8], f: [3, 1], g: [-3, 4], a: [3, 33.6], l: 0, in: 2, s: 205, e: 1, o: [5, 25], oe: 1, fg: 1, r: 0 }, { h: [4, 10], n: [0, 19], b: -0.4, f: [8, 6], g: [2, 3], a: [-6, 33], l: 0, in: 2, s: 205, e: 1, o: [9, 33], oe: 1, fg: 1, r: 6 }, { h: [0, 9], n: [1, 17.8], f: [3, 4], g: [-3, 1], a: [5, 25], l: 0, in: 2, s: 205, o: [3, 33.6], oe: 1, fg: 1, r: 0 }]);
  // astride the iron bar of his own plank: that is not what it is for
  clip('hy_ride', [90, 160, 400], { snap: [0.3, 0, 0], fast: 0.05 }, [{ h: [0, 3], n: [6, 11], b: -2.4, f: [6, -13], g: [-5, -14], k: [1, -1], a: [15, 6], s: -40, o: [-15, 14], oe: 1, u: [150], r: -40 }, { h: [0, 4], n: [2, 15.4], b: -0.6, f: [7, -10], g: [-7, -11], k: [1, -1], a: [7, 3], s: -80, o: [-6, 3], u: [250], r: 26 }, { h: [0, 3.4], n: [5, 12.6], b: -1.8, f: [5, -13], g: [-5, -14], k: [1, -1], a: [8, 2], s: -80, o: [-6, 2], u: [250], r: -20 }]);
  // knees up, small, held by one arm and one hook: he has made himself light
  clip('hy_fold', [420, 420], { loop: true, fast: 0.2 }, [{ h: [-3, 27], n: [0.6, 37], b: -1.6, f: [5, 23], g: [-5, 24.6], k: [1, 1], a: [3, 52], s: 90, e: 1, o: [7, 29], oe: -1, fg: 1, r: 20 }, { h: [-3, 26.4], n: [0, 36.4], b: -1.8, f: [5.6, 22], g: [-4.4, 23.6], k: [1, 1], a: [3, 52], s: 90, e: 1, o: [7.4, 28], oe: -1, fg: 1, r: 26 }]);
  // he bends over the rail and looks where you went
  clip('hy_peer', [200, 700], { fast: 0.12 }, [{ h: [-2, 15], n: [4, 25], b: -1, f: [6, 0], g: [-7, 0], a: [8, 12], s: -40, o: [12, 14], of: 1, r: -30 }, { h: [-4, 14], n: [9, 21], b: -1.8, f: [6, 0], g: [-9, 0], a: [3, 8], s: -60, o: [15, 9], of: 1, r: -50 }]);
  // on his face, all his length
  clip('hy_face', [70, 90, 400], { contact: 1, snap: [0.3, 0, 0], fast: 0.04 }, [{ h: [3, 9], n: [13, 10], f: [-7, 6], g: [-12, 9], a: [23, 7], s: 0, o: [20, 3], of: 1, r: 10 }, { h: [2, 3.4], n: [13, 3.6], b: 0.6, f: [-12, 2], g: [-13, 7], a: [23, 1], s: 0, o: [17, 1], of: 1, r: -8 }, { h: [1, 5], n: [10, 8], b: -1.4, f: [-8, 0], g: [-14, 0], a: [18, 1], s: 0, o: [13, 1], of: 1, r: 12 }]);
  // over the edge on his chest; and at the end of a plank with nothing under his heels
  clip('hy_over', [200, 260, 300], { fast: 0.12 }, [{ h: [-6, 6], n: [3, 14], b: -1, f: [-10, -12], g: [-13, -8], a: [14, 9], s: 0, o: [16, 10], of: 1, r: 14 }, { h: [-4, 6], n: [8, 10], b: -1.2, f: [-12, -2], g: [-15, -6], a: [17, 1], s: 0, o: [19, 2], of: 1, r: 8 }, { h: [-4, 6], n: [5, 14], b: -1.8, f: [4, 0], g: [-13, 0], a: [12, 1], s: 0, o: [14, 1], of: 1, r: -24 }]);
  clip('hy_gone', [260, 260], { loop: true, fast: 0.12 }, [{ h: [0, 13], n: [-4, 23.6], b: 1.6, f: [11, 7], g: [3, 2], a: [-13, 31], s: 120, e: 1, o: [6, 46], oe: 1, r: 26 }, { h: [0, 13], n: [-4.6, 23.2], b: 1.8, f: [13, 9], g: [1, 1], a: [-14, 34], s: 130, e: 1, o: [5, 46], oe: 1, r: 30 }]);
  // straight on a deck that is about to go: up at the rope; and at you
  clip('hy_up', [320, 300], { fast: 0.14 }, [mix(V7.stand[0], { h: [0, 16], n: [-0.6, 27], a: [9, 12], s: -70, o: [-7, 13], fg: 1, r: 40 }), mix(V7.stand[0], { h: [0, 16], n: [0, 27.8], a: [8, 12], s: -70, o: [-6, 13], fg: 1, r: 2 })]);
  // you, down a rope with the sword in it: x 8 is the rope
  clip('hy_slide', [80, 80], { loop: true, fast: 0.05, rise: 1 }, null, [{ h: [-2.6, 10], n: [-0.6, 19.4], b: 0.8, f: [6.4, 4], g: [5, 0], a: [2.6, 9], s: 12, o: [6.6, 30], of: 1, fg: 1, r: -20 }, { h: [-3, 10.4], n: [-0.8, 19.6], b: 1, f: [6.4, 5], g: [5, 1], a: [2.6, 8.4], s: 6, o: [6.6, 30.6], of: 1, fg: 1, r: -26 }]);
  // one hand on the bar, the other makes the knot over it
  clip('hy_tie', [130, 90, 130, 90], { loop: true, fast: 0.05, rise: 1 }, null, [{ h: [-1, 9.6], n: [1, 18.6], b: 0.4, f: [2, 2], g: [-4, 0], a: [9, 31], l: 0, in: 2, s: 205, o: [5, 33.6], of: 1, fg: 1, r: 26 }, { h: [-1, 9.6], n: [1, 18.6], b: 0.4, f: [4, 3], g: [-3, 0], a: [4, 35], l: 0, in: 2, s: 205, o: [8, 31], of: 1, fg: 1, r: 30 }, { h: [-1, 9.8], n: [1, 18.8], b: 0.4, f: [1, 0], g: [-5, 3], a: [10, 34], l: 0, in: 2, s: 205, o: [4, 32], of: 1, fg: 1, r: 26 }, { h: [-1, 9.8], n: [1, 18.8], b: 0.4, f: [3, 1], g: [-5, 1], a: [6, 31], l: 0, in: 2, s: 205, o: [9, 35], of: 1, fg: 1, r: 30 }]);
  // you stand still, on purpose, and lift one foot
  clip('hy_foot', [220, 900], { fast: 0.12 }, [{ h: [-1, 15.6], n: [0, 27], b: 0.6, f: [7, 9], g: [-1, 0], a: [9, 14], s: -50, o: [-8, 17], fg: 1, r: 6 }], [{ h: [-1, 11], n: [0, 19.6], b: 0.6, f: [6, 6], g: [-1, 0], a: [8, 12], s: -50, o: [-8, 14], fg: 1, r: 4 }, { h: [-1, 11], n: [0, 19.8], b: 0.8, f: [7, 8], g: [-1, 0], a: [8, 12], s: -50, o: [-9, 16], oe: 1, fg: 1, r: 6 }]);
  clip('hy_throw', [160, 70, 400], { contact: 1, snap: [0.6, 0, 0], fast: 0.05 }, null, [{ h: [-3, 9.6], n: [-5, 18], b: 1.6, f: [7, 0], g: [-7, 0], a: [-10, 24], e: 1, s: 150, o: [8, 27], fg: 1, r: 26 }, { h: [2, 11], n: [3, 20], b: -0.4, f: [8, 0], g: [-8, 1], a: [9, 31], e: 1, l: 0, in: 1, s: 205, o: [-7, 17], fg: 1, r: 22 }, { h: [1, 11], n: [1.4, 20], b: 0.2, f: [7, 0], g: [-7, 0], a: [8, 14], l: 0, in: 1, s: 205, o: [-7, 13], fg: 1, r: 34 }]);

  // ================================================================ brush tools
  function fill(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, M.max(0.5, M.round(w * 2) / 2), M.max(0.5, M.round(h * 2) / 2)); }
  function seg(g, c, x0, y0, x1, y1, w, w1) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i, u, q; for (i = 0; i <= n; i++) { u = i / n; q = w1 === undefined ? w : w + (w1 - w) * u; fill(g, c, x0 + (x1 - x0) * u - q / 2, y0 + (y1 - y0) * u - q / 2, q, q); } }
  // a rope through points [x, y, ...]: black round it, bone in it, twisted: a dark notch every few units. m: seven tones
  function cord(g, p, m, w) { var i, n = 0, j, l, u, x, y; m = m || R.Grit.kit.HUES[0]; w = w || 2.4; for (i = 0; i + 3 < p.length; i += 2) seg(g, m[0], p[i], p[i + 1], p[i + 2], p[i + 3], w + 1.6); for (i = 0; i + 3 < p.length; i += 2) { l = M.max(1, M.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1])); for (j = 0; j < l; j++, n++) { u = j / l; x = p[i] + (p[i + 2] - p[i]) * u; y = p[i + 1] + (p[i + 3] - p[i + 1]) * u; if (n % 5 > 0) fill(g, n % 5 === 1 ? m[4] : m[5], x - w / 2, y - w / 2, w, w); } } }
  function sag(x0, y0, x1, y1, s, n) { var r = [], i, u; n = n || 9; for (i = 0; i <= n; i++) { u = i / n; r.push(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + s * 4 * u * (1 - u)); } return r; }
  function rig(a) { return G.stateOf(a); }
  function pt(a, i) { var s = rig(a); return s && s.P ? { x: a.x + (a.flip ? -1 : 1) * s.P[i], y: a.y - s.P[i + 1] } : { x: a.x, y: a.y - 60 }; }      // 11 the sword hand, 16 the other, 2 the neck, 0 the hip, 5 7 the feet
  function tw(q, n, v, s, e) { return R.Engine.tween(q, n, v, s, e); }

  // ================================================================ bodies, decks
  function lend(s) { S = s; k = s.kit; o = s.o; B = F.hoist; D = { p: { s: 'p' }, r: { s: 'r' } }; ACT = []; return s; }
  function of(a) { return D[a === S.P ? 'p' : 'r']; }
  function eye() { return o.eye || 0; }
  function wood(s, x) { return B.top(S, s) + cl(x - B.at(S, s), -31, 31) * (o[s === 'p' ? 'tiltP' : 'tiltR'] || 0) / 31 + eye(); }      // as a height of the room
  function here(x) { return x < 180 ? 'p' : 'r'; }
  function on(a, s, x) { var q = of(a); k.halt(a); a.airborne = false; a.land = ''; q.s = s; q.f = null; q.dx = x === undefined ? null : x - B.at(S, s); }
  function stay(a, u) { var q = of(a); q.s = null; q.f = null; q.u = u === undefined ? a.y + eye() : u; }
  function fly(a, x, to, h, sec, ex, ey) { var q = of(a); q.u = a.y + eye(); q.s = null; k.halt(a); a.land = ''; a.airborne = false; q.f = { u: q.u, to: to === undefined ? null : to, h: h || 0, t: 0, d: sec, e: ey || k.eLin, x: x }; if (x !== null) k.go(a, x, sec, ex || k.eLin); }
  function drive(dt) {
    var i, a, q, f, p, u; for (i = ACT.length - 1; i >= 0; i--) if (ACT[i] && ACT[i](dt) === false) ACT.splice(i, 1);
    for (i = 0; i < 2; i++) { a = i ? S.V : S.P; q = of(a); if ((f = q.f)) { f.t += dt; p = M.min(1, f.t / f.d); u = f.to === null ? wood(here(f.x === null ? a.x : f.x), f.x === null ? a.x : f.x) : f.to; q.u = f.u + (u - f.u) * f.e(p) - f.h * 4 * p * (1 - p); if (p >= 1) { q.f = null; if (f.to === null) { q.s = here(a.x); q.dx = null; } } }
      if (q.s) { if (q.dx !== null && q.dx !== undefined) a.x = a.px = B.at(S, q.s) + q.dx; q.u = wood(q.s, a.x); }
      a.y = q.u - eye(); if (a.y === 0) a.y = -0.001; }
    if (S.ho && S.ho.o === o && S.ho.grip) Y.hook(S, S.ho);
  }
  function act(sec, f) { var t = 0; ACT.push(function (dt) { t += dt; f(M.min(1, t / sec), dt); return t < sec; }); }
  function deck(v, sec, e, other) { var a = o.dropP || 0, b = o.dropR || 0, w = other === undefined ? -v : other; e = e || k.eIO; o.pull = 0; act(sec, function (u) { u = e(u); o.dropP = o.dropPT = a + (v - a) * u; if (!o.goneR) o.dropR = o.dropRT = b + (w - b) * u; }); o.spin = (a - v) / M.max(0.1, sec) / 40; }
  function easy() { o.pull = 1; var q = cl((o.ropeR - o.ropeP) * 1.2, -5, 5); o.dropPT = q; o.dropRT = -q; }
  function at(sec, f) { var t = 0; ACT.push(function (dt) { t += dt; if (t < sec) return true; f(); return false; }); }
  function thud(a, v) { var s = here(a.x); B.jolt(S, s, 1 + 2.4 * v); k.shake(1.6 + 3 * v); k.kick(0, 3 + 4 * v); sfx('stg_board', 0.8 - 0.3 * v, 0.6 + 0.4 * v); sfx('land', 0.8 - 0.2 * v, 0.7); if (v > 0.6) sfx('clank', 0.6, 0.6); }
  function ratchet(n, gap, p) { for (var i = 0; i < n; i++) (function (i) { at(i * gap, function () { sfx('tick', (p || 0.7) + (i & 1) * 0.08, 0.8); sfx('clank', 1.1, 0.16); }); })(i); }
  function fray(x, u, n, c) { var y = u - eye(); S.st.fx.burst('shard', x, y, n || 8, { dir: -PI / 2, spread: 5, speed: 1.2, colors: [BO[5], BO[4], BO[3]] }); if (c !== 0) k.spark(x, y, 8, -PI / 2, 5, 170, 23, 21); }
  function face(a) { a.flip = a === S.V; }
  function home(a, how, sec) { var x = a === S.P ? PX : VX, t = sec || M.max(0.2, M.abs(x - a.x) / 130); face(a); if (M.abs(x - a.x) < 5) return 0; k.play(a, a === S.V ? 'ho_sidle' : how || 'walk'); k.go(a, x, t, k.eIO); return t; }
  // the end of a rope of his that has come loose, whips over to you and is caught; you hang yourself on your bar and make a knot of it
  function* knot(A, from, mine, t0) {
    var s = A === S.P ? 'p' : 'r', R0 = B.rope(S, s).x, dd = s === 'p' ? 1 : -1, w = { x: from[0], y: from[1], k: 0, on: 1 }, x = R0 - dd * 9, hu = A === S.P ? 47 : 72;
    S.fx.front.push(function (g, ox, fy, t) { if (!w.on) return; var h = w.k ? pt(A, 16) : { x: w.x, y: w.y - eye() }, i, p = [], v; for (i = 0; i <= 7; i++) { v = i / 7; p.push(h.x - ox + dd * v * (w.k ? 9 : 24) + M.sin(t * 19 + v * 6) * 3 * v, fy + h.y + (w.k ? 20 : 3) * v + M.cos(t * 23 + v * 7) * 4 * v); } cord(g, p, null, 2); });
    tw(w, 'x', x + dd * 8, t0 || 0.2, 'io'); tw(w, 'y', B.rope(S, s).bar + eye() - 4, t0 || 0.2, 'out'); k.play(A, 'leap', 0.1); fly(A, x, B.rope(S, s).bar + eye() + hu, 8, t0 || 0.2, k.eOut); A.flip = dd < 0; yield t0 || 0.2;
    w.k = 1; k.play(A, 'hy_tie'); sfx('stg_rope', 0.8, 0.7); B.jolt(S, s, 0.8); yield 0.16; if (mine) mine(); else B.bind(S, s, 1); sfx('lock', 1.2, 0.5); sfx('string', 0.8, 0.6); w.on = 0; k.shake(1); yield 0.14; k.play(A, 'land', 0.2); fly(A, s === 'p' ? PX : VX, null, 3, 0.16); face(A); yield 0.16; sfx('step', 0.8, 0.6); B.jolt(S, s, 1);
  }
  function add(cell, id, who, flags, fn) {
    F.add(ID, cell, id, who, flags, function* (c, A, L, d, s) {
      lend(s); d = A === s.P ? 1 : -1; c.d = d; o.off = 'both'; S.fx.hook = drive; drive(0); near(S, 1.05, 180);
      try { yield* fn(c, A, L, d); if (!o.goneR) { [A, L].forEach(function (a) { if (a.clip === 'crouchland' || a.clip === 'slam' || a.clip === 'sink') k.play(a, 'land', 0.22); }); if (/^(ho_sidle|walk|stalk|land)$/.test(s.V.clip) && s.V.y > -12) k.play(s.V, 'idle', 0.3); yield 0.1; } } finally { if (!o.goneR) o.off = null; o.pull = 1; o.stop = 0; o.tiltPT = o.tiltRT = 0; if (!o.goneR) { easy(); o.eyeT = null; } }
    });
  }

  // ================================================================ STRIKE against his FEINT: two strands

  // Up your rope, over to his, and down it with the sword in it
  add('S', 'downline', 'p', 'h', function* (c, A, L) {
    var n, t = 0;
    k.play(L, 'tell_F', 0.16, 0, 3); k.play(A, 'low', 0.1, 0, 0); yield 0.09; k.play(A, 'leap', 0.1); A.trail = 0.3; sfx('leap', 1.1); fly(A, RP - 9, -56, 6, 0.16, k.eOut); B.jolt(S, 'p', 1.6); k.cut(L, 'feint', 0.16); k.go(L, 197, 0.16); yield 0.16;      // his hook takes the place where you stood
    k.play(A, 'climb'); A.trail = 0.3; fly(A, RP - 9, -142, 0, 0.42); o.eyeT = -34; near(S, 1, 180); for (n = 0; n < 3; n++) { sfx('stg_rope', 1 + n * 0.14, 0.6); sfx('step', 1.2 + n * 0.1, 0.4); B.jolt(S, 'p', 0.6); if (n === 1) k.play(L, 'hy_up', 0.3, 0, 0); yield 0.14; }
    k.play(A, 'leap', 0.1); o.spin = -4; sfx('wheel_arm', 0.9, 0.6); sfx('whoosh_f', 0.7); fly(A, RR - 11, -150, 20, 0.3); A.trail = 0.5; yield 0.12; k.play(A, 'air', 0.18); yield 0.18;
    k.play(A, 'hy_slide'); sfx('resist', 1.3, 0.7); fly(A, RR - 11, -57, 0, 0.44, null, k.eIn); L.flip = false; k.go(L, VX, 0.3); o.eyeT = 0; near(S, 1.15, 196);
    for (n = 0; t < 0.4; n++) { k.spark(RR, A.y - 12, 5, -PI / 2, 1.8, 190, 23, 22); if (n % 3 === 0) sfx('clash_s', 1.3 + n * 0.06, 0.3); if (n === 6) { B.cut(S, 'r', M.min(1, o.ropeR - 1)); fray(RR + 6, -86, 10); near(S, 1.45, 206); } t += 0.034; yield 0.034; }      // it sings
    A.flip = false; L.x = L.px = VX; fray(RR - 6, -62, 12); H.land(c, S, 1); L.flip = false; k.play(L, 'hy_face'); o.eyeT = 14; deck(-22, 0.16, k.eIn); k.hold(0.06); yield 0.15; near(S, 1.05, 190); thud(L, 1); H.stone(S, L.x + 14, L.y - 2, 6, 1); yield 0.04;      // both feet, on his head
    k.play(A, 'flip', 0.44, 1, 5); A.trail = 0.3; fly(A, PX, null, 26, 0.44); o.eyeT = 0; near(S, 1.05, 180); easy(); k.go(L, 234, 0.34, k.eOut); yield 0.44; k.play(A, 'crouchland', 0.24, 1, 3); thud(A, 0.3); L.flip = false; k.play(L, 'crouchland', 0.3, 2, 4); yield 0.16; home(L); yield 0.1;
  });

  // Through the strands with all your weight, on to his plank. It goes without him
  add('S', 'through', 'p', '', function* (c, A, L) {
    var n;
    k.play(L, 'tell_F', 0.2, 0, 3); k.go(L, 236, 0.22, k.eOut); k.play(A, 'dash', 0.1); k.go(A, 164, 0.14, k.eIn); yield 0.14; k.play(A, 'leap', 0.1); A.trail = 0.4; sfx('leap', 0.9); B.jolt(S, 'p', 2.4); fly(A, 192, -96, 26, 0.3, k.eOut, k.eOut); near(S, 1, 188); yield 0.2; k.pose(A, 'overback', 1); L.flip = true; k.play(L, 'hy_up', 0.2, 0, 0); yield 0.1; k.hold(0.06); yield 0.03;
    k.cut(A, 'axe', 0.1); sfx('swing', 0.7); near(S, 1.35, 208); fly(A, 197, null, 0, 0.17, null, k.eIn); yield 0.08; k.slash(206, A.y - 26, 34, 0.2, 1, 9, 1, 1); B.cut(S, 'r', M.min(2, o.ropeR - 1)); fray(RR - 4, -80, 18); yield 0.09;      // knot, strands, bar, wood
    k.play(A, 'crouchland', 0.5, 1, 3); on(A, 'r'); k.shake(3); sfx('stg_board', 0.5); stay(L, -4); k.play(L, 'undone', 0.3); fly(L, 230, -58, 0, 0.2, null, k.eOut); o.eyeT = 40; deck(-66, 0.24, k.eIn); sfx('whoosh_s', 0.6); ratchet(5, 0.05, 0.9); near(S, 1, 190); yield 0.24;      // the wood is gone from under him
    B.jolt(S, 'r', 4); k.shake(5); k.kick(0, 8); sfx('resist', 0.5); sfx('clank', 0.4); k.ring(RR, A.y, 40, 0.24, 0.26, 23, 4); yield 0.06; n = B.rope(S, 'r').bar + eye() - 3; fly(L, 226, n, 0, 0.18, null, k.eIn); yield 0.18; H.land(c, S, 1); L.flip = true; k.play(L, 'hy_ride'); stay(L, n); act(0.7, function () { if (!of(L).f && !of(L).s) of(L).u = B.rope(S, 'r').bar + eye() - 3; }); B.jolt(S, 'r', 4); k.shake(4); k.hold(0.08); sfx('clank', 0.5); sfx('stg_rope', 0.6, 0.9); k.ring(L.x, L.y, 40, 0.3, 0.26, 23, 4); yield 0.22;      // there it is again: the iron first
    deck(0, 0.5, k.eIO); o.eyeT = 0; ratchet(6, 0.08, 0.6); k.play(A, 'low', 0.14, 0, 0); yield 0.12; k.play(A, 'aerial', 0.3, 0, 1); A.flip = true; A.trail = 0.3; sfx('leap', 1.1); fly(A, PX, null, 30, 0.36); yield 0.36; k.play(A, 'land', 0.2); A.flip = false; thud(A, 0.3); near(S, 1.05, 180); yield 0.1; k.play(L, 'crouchland', 0.3, 0, 4); fly(L, 222, null, 4, 0.2, null, k.eIn); yield 0.2; thud(L, 0.4); yield 0.1; home(L); yield 0.14;
  });

  // ================================================================ GUARD against his STRIKE: one strand, and one for you

  // Both his hooks are on your sword and his feet over nothing. You decide where he lands
  add('G', 'pendulum', 'p', 'h', function* (c, A, L) {
    var t = 0, w = { x: 0, y: 0 }, T, a;
    k.play(A, 'tell_G', 0.14, 0, 2); k.play(L, 'leap', 0.12); L.trail = 0.4; sfx('leap', 0.7); fly(L, 196, -30, 16, 0.24); yield 0.13; k.play(A, 'parry', 0.12, 0, 0); yield 0.11;
    k.play(L, 'hy_swing'); fly(L, 192, 32, 0, 0.08, null, k.eIn); yield 0.07; H.clang(S, 172, A.y - 40, 0.8); sfx('lock', 0.6); k.halt(A); k.go(A, 153, 0.08); B.jolt(S, 'p', 3); o.tiltPT = 3; near(S, 1.35, 172); k.play(A, 'lock', 0.1, 0, 0); yield 0.12;
    k.play(L, 'hy_swing'); sfx('stg_rope', 0.5, 0.7); for (t = 0; t < 4; t++) { k.spark(173, A.y - 38, 3, -PI / 2, 2, 90, 23, 22); sfx('clash_s', 0.6 + t * 0.08, 0.2); k.halt(L); L.x += t & 1 ? 2 : -2; yield 0.07; }      // he looks: there is no plank here
    near(S, 1.05, 180); k.play(A, 'heave', 0.3, 0, 2); sfx('yank', 0.7); sfx('whoosh_s', 0.7); L.trail = 0.3; T = 0.3; w = of(L); w.f = null; w.s = null; a = L.x; for (t = 0; t < T; t += 0.016) { T = 0.3; w.u = 32 + 12 * M.sin(t / T * PI); k.halt(L); L.x = L.px = a - 34 * M.sin(t / T * PI * 0.5); yield 0.016; }      // back, and under the edge
    k.cut(A, 'hurl', 0.08); yield 0.05; L.flip = true; k.play(L, 'flung'); L.trail = 0.4; fly(L, RR - 13, -52, 18, 0.22); S.st.top = 'p'; yield 0.21;
    k.play(L, 'slamwall', 0.3, 1, 2); H.land(c, S, 1); L.flip = true; k.play(L, 'slamwall', 0.3, 1, 2); fray(RR, -76, 16); B.jolt(S, 'r', 3); sfx('stg_rope', 0.7); sfx('string', 0.5); yield 0.1; fly(L, 207, null, 0, 0.22, null, k.eIn); k.play(L, 'crouchland', 0.5, 0, 3); at(0.22, function () { thud(L, 0.6); }); yield* knot(A, [RR, -80]); k.play(L, 'land', 0.2); home(L); yield 0.1;
  });

  // He comes over on a strand of his own rope. You let him go by, and cut it
  add('G', 'leash', 'p', '', function* (c, A, L) {
    var w = { on: 1, n: 0 }, x;
    S.fx.back.push(function (g, ox, fy) { var h, e; if (!w.on) return; h = w.on === 1 ? pt(L, 11) : { x: w.x, y: w.y - eye() }; e = -168 - eye(); if (w.on === 1) cord(g, [RR - ox, fy + e, h.x - ox, fy + h.y], null, 2); else cord(g, sag(RR - ox, fy + e, h.x - ox, fy + h.y, w.n, 10), null, 2); });
    k.play(A, 'tell_G', 0.16, 0, 2); k.play(L, 'leap', 0.12); fly(L, 224, -22, 6, 0.16); w.on = 0; yield 0.16; w.on = 1; k.play(L, 'hy_line'); sfx('stg_rope', 0.9); sfx('string', 0.6); o.spin = 2; L.trail = 0; near(S, 1, 144); act(0.7, function () { R.Grit.rush.k = 0; }); fly(L, 112, -22, -10, 0.46, k.eIO); yield 0.13; sfx('whoosh_s', 0.7);
    k.play(A, 'slide', 0.26, 0, 3); k.go(A, 161, 0.2); yield 0.16; B.jolt(S, 'p', 1.6); sfx('step', 1.3); k.play(A, 'low', 0.08, 0, 0); A.flip = true; yield 0.08;      // under his heels
    k.play(A, 'spincut', 0.2, 0, 2); A.trail = 0.3; sfx('leap', 1.2); fly(A, 160, -72, 6, 0.14, null, k.eOut); yield 0.1; k.cut(A, 'spincut', 0.04); yield 0.04; x = 152; k.slash(152, A.y - 40, 30, PI + 0.5, -1, 8, 0.8, 1);
    k.hold(0.12); w.on = 2; w.x = 162; w.y = -122; w.n = 0; tw(w, 'x', 230, 0.5, 'out'); tw(w, 'y', -70, 0.5, 'io'); tw(w, 'n', 16, 0.4, 'out'); fray(x, -112, 14); c.pow = M.min(c.pow, 1); H.land(c, S, -1); k.play(L, 'undone', 0.2); L.flip = true; sfx('stg_rope', 1.6); yield 0.16;      // and then he holds a piece of string
    fly(A, 150, null, 0, 0.2, null, k.eIn); k.play(A, 'land', 0.2); fly(L, 103, 78, 0, 0.26, null, k.eIn); L.trail = 0.3; yield 0.22; L.flip = false; k.play(L, 'hy_kick'); B.jolt(S, 'p', 3.4); sfx('clank', 0.7); sfx('stg_board', 0.6); k.shake(2.4); near(S, 1, 180); yield 0.16;
    w.on = 0; k.play(L, 'hy_ape'); L.trail = 0; fly(L, 184, 78, 0, 0.62); for (x = 0; x < 5; x++) at(x * 0.12, function () { sfx('clank', 1.2, 0.3); sfx('stg_board', 1.3, 0.3); }); yield* knot(A, [206, -96]);      // home, on the wrong side of your floor
    k.play(L, 'hy_two', 0.1); fly(L, 208, null, 26, 0.24); L.flip = true; yield 0.24; k.play(L, 'land', 0.2); thud(L, 0.4); yield 0.12;
  });

  // ================================================================ FEINT against his GUARD: whoever is on the other's plank when the wheel turns, keeps it
  // You stand on his, he lies on yours. The wheel brings you both back to your own side
  function* turnabout(A, L, sec, way) { var x = A.x, y = L.x; o.pull = 1; k.play(A, 'stand'); A.flip = A === S.P; B.swap(S, sec || 0.7, way || 1); on(A, 'p', x); on(L, 'r', y); of(A).dx = x - B.at(S, 'p'); of(L).dx = y - B.at(S, 'r'); near(S, 1, 180); o.eyeT = 26; ratchet(8, 0.075, 0.7); sfx('wheel_arm', 0.5, 0.8); yield (sec || 0.7) * 0.5; k.play(L, 'crouchland', 0.4, 2, 4); L.flip = true; A.flip = false; yield (sec || 0.7) * 0.5; o.eyeT = 0; thud(A, 0.4); on(A, 'p'); on(L, 'r'); near(S, 1.05, 180); if (M.abs(A.x - PX) > 8) home(A); home(L); }

  // The two planks go past each other. You cross as if there were a doorstep, and take him by the scarf the other way
  add('F', 'doorstep', 'p', '', function* (c, A, L) {
    var r = { on: 0, s: 8 };
    S.fx.front.push(function (g, ox, fy, t) { if (!r.on) return; var a = pt(A, 16), b = pt(L, 2), i, q = sag(a.x - ox, fy + a.y, b.x - ox, fy + b.y + 2, r.s, 9); for (i = 0; i + 3 < q.length; i += 2) seg(g, PR.cloth[(i + (t * 12 | 0)) % 5 ? 4 : 3], q[i], q[i + 1], q[i + 2], q[i + 3], 3); });
    o.later = 1; k.play(L, 'guard', 0.18, 0, 2); k.play(A, 'low', 0.12, 0, 0); yield 0.12; k.play(A, 'leap', 0.12); fly(A, PX + 6, -30, 0, 0.16, null, k.eOut); yield 0.15; k.play(A, 'crouchland', 0.2, 0, 2); fly(A, PX + 6, 0, 0, 0.09, null, k.eIn); yield 0.08; on(A, 'p'); thud(A, 0.9); deck(54, 0.3, k.eOut); ratchet(5, 0.05, 0.8); k.play(L, 'tell_G', 0.2, 1, 3); near(S, 1, 180); yield 0.36;      // yours goes down, his goes up. He guards his rope against nobody
    k.play(A, 'tell_F', 0.2, 0, 1); sfx('tick', 0.8); yield 0.14; deck(-12, 0.42, k.eIO); o.spin = 4; sfx('whoosh_f', 0.7); k.play(A, 'sprint'); k.go(A, 172, 0.2, k.eIn); yield 0.2; S.st.top = 'p'; near(S, 1.2, 180);
    k.play(A, 'slide', 0.3, 0, 3); fly(A, 196, null, 2, 0.12); r.on = 1; sfx('steal', 1); yield 0.08; k.play(L, 'bentback', 0.1, 0, 1); fly(L, 176, -16, 10, 0.14, k.eIn); tw(r, 's', 0, 0.08); sfx('yank', 0.8); yield 0.06; k.cut(A, 'hurl', 0.12); A.flip = true; k.go(A, 212, 0.16, k.eOut); yield 0.08; L.flip = true; L.trail = 0.4; k.play(L, 'flung'); fly(L, 142, null, 20, 0.22); sfx('whoosh_s', 0.9); yield 0.12; r.on = 0; yield 0.1;
    H.land(c, S, -1); L.flip = true; k.play(L, 'hy_face'); thud(L, 0.9); k.ring(L.x, L.y, 40, 0.22, 0.3, 23, 4); near(S, 1.05, 180); yield 0.24; k.play(A, 'bow', 0.4, 0, 2); yield 0.22; yield* turnabout(A, L, 0.72, 1); yield 0.12;
  });

  // You step off your plank. He looks down for you. You are under both of them, and then behind him
  add('F', 'underneath', 'p', 'h', function* (c, A, L) {
    var n;
    o.later = 1; k.play(L, 'guard', 0.18, 0, 2); k.play(A, 'stand', 0.1); A.flip = true; k.go(A, 118, 0.24, k.eIn); k.play(A, 'sprint'); yield 0.2; k.play(A, 'undone'); fly(A, 101, 60, 10, 0.3, null, k.eIn); sfx('whoosh_f', 0.5); B.jolt(S, 'p', 2); near(S, 1, 178); yield 0.28;
    A.flip = false; k.play(A, 'hy_ape'); fly(A, 114, 54, 0, 0.1); sfx('stg_board', 1.2, 0.5); B.jolt(S, 'p', 1.6); sfx('silence', 1, 0.5); k.play(L, 'stand', 0.2); yield 0.12; k.play(L, 'hy_peer', 0.3); k.go(L, 196, 0.2); fly(A, 250, 54, 0, 0.9); for (n = 0; n < 8; n++) { sfx('step', 1.5 + (n & 1) * 0.1, 0.4); if (n === 4) { sfx('stg_board', 1.4, 0.4); L.hurt = 0.05; k.play(L, 'stand', 0.16); } if (n === 6) k.play(L, 'hy_peer', 0.2); yield 0.112; }      // hand over hand. A board creaks. No. There is nothing
    k.play(A, 'leap', 0.12); A.trail = 0.3; fly(A, 240, null, 34, 0.24); A.flip = true; yield 0.24; k.play(A, 'crouchland', 0.16, 1, 3); B.jolt(S, 'r', 1.4); sfx('step', 0.8, 0.6); near(S, 1.35, 212); yield 0.16; k.play(A, 'offhand', 0.3, 0, 2); k.go(A, 233, 0.16); yield 0.24; sfx('tick', 0.7); k.play(L, 'stand', 0.1); L.flip = false; yield 0.13;      // a hand on his shoulder
    k.cut(A, 'kick', 0.09); k.go(A, 229, 0.08); k.go(L, 193, 0.08); yield 0.09; H.land(c, S, -1); sfx('shove', 0.8); L.flip = false; k.play(L, 'flung'); L.trail = 0.4; near(S, 1.02, 180); fly(L, 141, null, 26, 0.3); B.jolt(S, 'r', 2); yield 0.3; k.play(L, 'slam', 0.3, 1, 3); thud(L, 1); k.ring(L.x, L.y, 40, 0.22, 0.3, 23, 4); k.go(A, 216, 0.2); k.play(A, 'land', 0.2); yield 0.2; yield* turnabout(A, L, 0.64, -1); yield 0.08;
  });

  // ================================================================ the same from both. A is who wins it; a tie that nobody wins is let go of (c.fire)

  // The wheel runs wild with the two of you: up, down, and a cut each time you pass
  add('SS', 'lifts', 'x', '', function* (c, A, L, d) {
    var P = S.P, V = S.V, n, v, T = [0.3, 0.34, 0.28, 0.24], K0 = [['strike', 'slash2'], ['slash2', 'strike'], ['spin', 'strike']];
    k.play(P, 'sprint'); k.play(V, 'sprint'); k.go(P, 153, 0.16, k.eOut); k.go(V, 209, 0.16, k.eOut); yield 0.14; H.clang(S, 180, P.y - 34, 0.5); k.play(P, 'lock', 0.1); k.play(V, 'lock', 0.1); near(S, 1.02, 180); yield 0.1; sfx('wheel_arm', 0.8); sfx('resist', 0.6); v = 46; deck(v, T[0], k.eOut); o.spin = -5; k.play(P, 'tell_S', 0.2, 0, 3); k.play(V, 'tell_S', 0.2, 0, 3); yield T[0];
    for (n = 0; n < 3; n++) {      // they meet in the middle, at full speed
      v = -v; deck(v, T[n + 1], k.eIO); o.spin = v / 7; o.speed = 0.5; sfx('whoosh_f', 0.7 + n * 0.12); sfx('wheel_arm', 0.9 + n * 0.15, 0.5); k.cut(P, K0[n][0], T[n + 1] * 0.5); k.cut(V, K0[n][1], T[n + 1] * 0.5); yield T[n + 1] * 0.5;
      if (n < 2) { H.clang(S, 180, -30 - eye(), 0.6 + n * 0.25); sfx(['clash_s', 'clang'][n], 1 + n * 0.1); yield T[n + 1] * 0.5; }
    }
    o.speed = 0; k.halt(P); k.halt(V); if (!c.won) { c.fire(); H.clang(S, 180, -30 - eye(), 1); B.crash(S, 1); k.shake(4); k.play(P, 'skid', 0.3); k.play(V, 'skid', 0.3); k.go(P, 138, 0.3, k.eOut); k.go(V, 222, 0.3, k.eOut); yield 0.14; deck(0, 0.24); yield 0.3; return; }
    k.arc(A, 1, 38, 1); H.land(c, S, d); fray(L.x + d * 4, -78, 14); k.play(L, 'stagger', 0.4, 0, 2); k.go(L, L.x + d * 22, 0.3, k.eOut); n = A === P ? -1 : 1; deck(n * 34, 0.14, k.eOut); yield 0.16; B.jolt(S, L === P ? 'p' : 'r', 4); k.shake(4); sfx('clank', 0.5); sfx('resist', 0.5); k.play(L, 'tumble', 0.3, 0, 3); yield 0.14; easy(); k.play(A, 'land', 0.2); yield 0.22; k.play(L, 'crouchland', 0.24, 2, 4); home(A); home(L); yield 0.16;
  });

  // Nobody moves. The wheel weighs you. Then one of you lifts a foot
  add('GG', 'scale', 'x', '', function* (c, A, L, d) {
    var P = S.P, V = S.V, s = A === P ? 'p' : 'r', g = A === P ? 1 : -1, n;
    k.play(P, 'guard', 0.2, 0, 1); k.play(V, 'guard', 0.2, 0, 1); yield 0.24; k.play(P, 'tell_G', 0.4, 0, 3); k.play(V, 'tell_G', 0.4, 0, 3); near(S, 1.12, 180); sfx('silence', 1, 0.6); deck(9, 0.3); sfx('stg_rope', 0.5, 0.5); yield 0.32; deck(-9, 0.4); sfx('stg_rope', 0.6, 0.5); yield 0.4; deck(0, 0.24); sfx('tick', 0.6); yield 0.2;
    if (!c.won) { c.fire(); k.play(P, 'land', 0.3); k.play(V, 'land', 0.3); yield 0.2; return; }
    k.play(A, 'hy_foot', 0.3); sfx('tick', 0.8); near(S, 1.02, 180); yield 0.34; k.play(A, 'land', 0.2); on(A, s); thud(A, 1); deck(g * 46, 0.16, k.eOut); sfx('whoosh_s', 0.8); yield 0.13;      // and puts it down
    k.play(L, 'undone', 0.3); L.trail = 0.3; fly(L, L.x + d * 4, -92, 0, 0.26, null, k.eOut); B.jolt(S, L === P ? 'p' : 'r', 3); sfx('clank', 0.6); k.shake(3); yield 0.2; deck(g * -20, 0.16, k.eIn); yield 0.1; fly(L, L.x, null, 0, 0.18, null, k.eIn); yield 0.18;
    H.land(c, S, d); k.play(L, 'crouchland', 0.1, 0, 1); thud(L, 1); k.ring(L.x, L.y, 50, 0.22, 0.3, 23, 4); o[L === P ? 'tiltPT' : 'tiltRT'] = d * 9; at(0.08, function () { k.play(L, 'skid', 0.5); k.go(L, (A === P ? RR : RP) + d * 21, 0.26, k.eOut); sfx('stone', 1.4, 0.5); at(0.26, function () { sfx('clank', 0.8, 0.8); sfx('stg_board', 0.9, 0.7); B.jolt(S, L === P ? 'p' : 'r', 1.6); k.shake(2.4); H.stone(S, L.x + d * 8, L.y - 8, 6, -d); }); }); fray(A === P ? RR : RP, -78, 16); sfx('stg_rope', 1.5); deck(0, 0.3); n = A === P ? RR : RP; yield* knot(A, [n, -90]); k.play(L, 'land', 0.24); home(L); yield 0.1;
  });

  // Both had the same idea and are over there. Both jump back. One of you only pretends
  add('FF', 'crossing', 'x', '', function* (c, A, L, d) {
    var a = A.x, l = L.x, s = A === S.P ? 'p' : 'r'; function go2(x, y, h) { k.play(x, 'leap', 0.12); x.trail = 0.4; fly(x, y, null, h, 0.34); }
    k.play(A, 'low', 0.12, 0, 0); k.play(L, 'low', 0.12, 0, 0); yield 0.12; sfx('leap', 1); sfx('leap', 0.8); near(S, 1, 180); go2(A, l, 52); go2(L, a, 14); yield 0.14; k.play(A, 'flip', 0.2, 1, 5); A.flip = !A.flip; sfx('whoosh_f', 1); yield 0.2; k.play(A, 'crouchland', 0.2, 1, 3); k.play(L, 'crouchland', 0.2, 1, 3); A.flip = d > 0; L.flip = d < 0; thud(A, 0.3); thud(L, 0.3); yield 0.2;
    k.play(A, 'stand', 0.16); k.play(L, 'stand', 0.16); sfx('tick', 0.8); yield 0.16; A.flip = d > 0; L.flip = d < 0; near(S, 1.1, 180); yield 0.2;      // back to back, and a look over the shoulder
    if (!c.won) { c.fire(); go2(A, a, 14); go2(L, l, 52); yield 0.36; face(A); face(L); k.play(A, 'land', 0.2); k.play(L, 'land', 0.2); yield 0.2; return; }
    o.later = 1; k.play(A, 'low', 0.14, 0, 0); k.play(L, 'low', 0.14, 0, 0); yield 0.14; near(S, 1, 180); go2(L, l - d * 24, 30); k.play(A, 'hy_foot', 0.2, 0, 0); k.go(A, A.x + d * 15, 0.3, k.eIO); sfx('leap', 0.8); yield 0.34; k.play(L, 'crouchland', 0.2, 1, 3); L.flip = d < 0; k.play(A, 'stand', 0.1); yield 0.08; sfx('tick', 0.6); L.flip = d > 0 ? false : true; k.play(L, 'stand', 0.16); near(S, 1.25, l); yield 0.2;      // he is on one plank with you
    k.cut(A, 'punt', 0.1); k.go(A, L.x + d * (A === S.P ? 26 : 38), 0.09); yield 0.1; H.land(c, S, -d); sfx('shove', 0.8); L.flip = -d > 0; k.play(L, 'flung'); L.trail = 0.4; near(S, 1, 180); fly(L, a, null, 28, 0.3); yield 0.3; k.play(L, 'slam', 0.3, 1, 3); thud(L, 1); yield 0.12;
    a = A.x; l = L.x; o.eyeT = 26; o.pull = 1; B.swap(S, 0.64, 1); on(A, s, a); on(L, s === 'p' ? 'r' : 'p', l); of(A).dx = a - B.at(S, s); of(L).dx = l - B.at(S, s === 'p' ? 'r' : 'p'); ratchet(7, 0.08, 0.7); k.play(A, 'stand'); yield 0.34; face(L); k.play(L, 'crouchland', 0.3, 2, 4); face(A); yield 0.32; o.eyeT = 0; on(A, s); on(L, s === 'p' ? 'r' : 'p'); thud(A, 0.3); home(A); home(L); yield 0.12;
  });

  // ================================================================ THE LAST BLOW. Three ways to the last strand; then his plank falls, and he does not
  function last(cell, id, fn) { [cell, cell + cell].forEach(function (q) { add(q, id, 'p', 'hz', function* (c, A, L, d) { S.st.top = 'p'; o.later = 1; if (q.length > 1) { k.cut(A, 'strike', 0.13); k.cut(L, 'strike', 0.13); k.go(A, 160, 0.12, k.eIn); k.go(L, 201, 0.12, k.eIn); yield 0.13; H.clang(S, 180, A.y - 32, 0.9); k.play(A, 'skid', 0.2); k.play(L, 'skid', 0.2); k.go(A, PX, 0.18, k.eOut); k.go(L, VX, 0.18, k.eOut); yield 0.2; } yield* fn(c, A, L, d); yield* Y.gone(c, S, cell); }); }); }
  function snapto(z, x, e) { H.jump(S, z, x); o.eye = o.eyeT = e; }      // the picture is there at once
  function hush() { try { if (R.Audio.duck) R.Audio.duck(0, 2); } catch (e) { /* no music to hold */ } sfx('silence', 1, 1); }
  // one strand is left. It comes apart thread by thread: w.n of them have sprung away
  function thread(w) { S.fx.front.push(function (g, ox, fy, t) { if (!w.n) return; var i, x = RR - ox, y, u, e, a, m = R.Grit.kit.HUES[0], j, X, Y0, X1, Y1; for (i = 0; i < w.n; i++) { y = fy - 82 + wood('r', RR) - eye() + (i % 2 ? -1 : 1) * i * 2.4; a = (i & 1 ? 0 : PI) + (i % 3 - 1) * 0.6; X = x + (i & 1 ? 1 : -1); Y0 = y; u = 4.4 * M.min(1, w.n - i); for (j = 1; j < 8; j++) { e = a + j * 0.36 * (i & 1 ? 1 : -1) + M.sin(t * 21 + i) * 0.14; X1 = X + M.cos(e) * u; Y1 = Y0 + M.sin(e) * u; seg(g, m[0], X, Y0, X1, Y1, 2.6 - j * 0.2); X = X1; Y0 = Y1; } } }); }

  // One cut on the way past. Then it is quiet, and you both listen to it
  last('S', 'thread', function* (c, A, L) {
    var w = { n: 0 }, n;
    k.play(L, 'tell_F', 0.2, 0, 3); k.play(A, 'dash', 0.12); k.go(A, 166, 0.14, k.eIn); yield 0.13; k.play(A, 'leap', 0.1); A.trail = 0.4; sfx('leap', 1); fly(A, 184, -58, 14, 0.24, k.eOut, k.eOut); near(S, 1, 186); yield 0.17; k.cut(A, 'spincut', 0.08); yield 0.08;
    k.line(170, A.y - 20, 246, A.y - 34, 6, 0.24); k.slash(196, A.y - 24, 40, 0, 1, 10, 0.7, 1); sfx('cut_big', 0.8); n = o.ropeR - 1; if (n > 0) B.cut(S, 'r', n); fray(RR, -78, 22); k.hold(0.1); k.shake(3); yield 0.05; A.flip = false; fly(A, PX, null, 6, 0.34); k.play(A, 'flip', 0.32, 1, 5); yield 0.34; k.play(A, 'crouchland', 0.6, 1, 4); thud(A, 0.3); hush(); thread(w);
    on(L, 'r', RR + 4); L.flip = true; k.play(L, 'hy_up', 0.3, 0, 0); yield 0.12; snapto(1.5, RR - 1, -34); for (n = 0; n < 5; n++) { tw(w, 'n', n + 1, 0.1, 'out'); sfx('tick', 0.8 + n * 0.16, 0.8); sfx('string', 1 + n * 0.2, 0.35); o.tiltRT = n & 1 ? 1.6 : -1.6; B.jolt(S, 'r', 0.3); if (n === 3) { k.play(L, 'hy_up', 0.2, 1, 1); k.play(A, 'stand', 0.3); } yield 0.26 - n * 0.02; }      // up at it. At you
    yield 0.34; w.n = 0; fray(RR, -78, 12); sfx('stg_rope', 1.9); snapto(1, 184, 0);
  });

  // You stand on his bar with your back to his rope. He strikes at your neck with both hooks. You let yourself fall
  last('G', 'ownhooks', function* (c, A, L) {
    var n;
    k.play(L, 'tell_S', 0.2, 0, 2); k.play(A, 'dash', 0.1); k.go(A, 168, 0.12, k.eIn); yield 0.12; k.play(A, 'leap', 0.1); A.trail = 0.4; sfx('leap', 1.1); fly(A, 199, -58, 34, 0.32); near(S, 1, 192); yield 0.3; A.flip = false; k.play(A, 'tell_G', 0.2, 0, 2); stay(A, -58); B.jolt(S, 'r', 2); sfx('clank', 0.9); k.go(L, 241, 0.2); L.flip = true; k.play(L, 'hy_up', 0.2, 0, 0); yield 0.24;
    A.flip = false; k.play(L, 'low', 0.12, 0, 0); yield 0.12; k.play(L, 'leap', 0.1); L.trail = 0.4; sfx('leap', 0.6); fly(L, 243, -44, 14, 0.24, null, k.eOut); yield 0.1; k.pose(L, 'hh_lunge', 0); snapto(1.4, 218, -44); fly(L, 244, -40, 0, 0.12); k.ts(0.4); yield 0.09; k.ts(1); k.cut(L, 'hh_lunge', 0.09); yield 0.03;
    k.play(A, 'undone'); fly(A, 192, null, 0, 0.2, null, k.eIn); yield 0.06; stay(L, -40); n = o.ropeR - 1; if (n > 0) B.cut(S, 'r', n); fray(RR, -78, 24); H.clang(S, RR, -78 - eye(), 0.8); sfx('cut_big', 0.7); hush(); k.hold(0.16); k.pose(L, 'hh_lunge', 1); yield 0.2; snapto(1, 194, 0); k.play(L, 'hy_swing'); yield 0.1;      // both hooks closed. Between them: his own rope
    k.play(A, 'crouchland', 0.2, 1, 3); thud(A, 0.4); k.play(L, 'hy_line'); fly(L, 232, null, 0, 0.3, null, k.eIn); yield 0.3; k.play(L, 'hy_up', 0.4, 0, 0); B.jolt(S, 'r', 2); fray(RR, -78, 8, 0); A.flip = true; k.play(A, 'low', 0.1, 0, 0); yield 0.24; k.play(L, 'hy_up', 0.2, 1, 1); k.play(A, 'leap', 0.12); A.trail = 0.3; sfx('leap', 1.1); fly(A, PX, null, 26, 0.34); yield 0.34; A.flip = false; k.play(A, 'land', 0.3); thud(A, 0.3); yield 0.16;
  });

  // He guards himself and his rope. So you do not touch either: your sword goes into the wheel, and everything stops at once
  last('F', 'jam', function* (c, A, L) {
    var q = { x: 0, y: 0, a: 0, on: 0, s: 1 }, n, w, a, m = 0;
    S.fx.back.push(function (g, ox, fy) { if (!q.on) return; var x = q.x - ox, y = fy + q.y - eye(), z = q.s, c0 = M.cos(q.a) * z, e = M.sin(q.a) * z; seg(g, BO[5], x - c0 * 18, y - e * 18, x + c0 * 20, y + e * 20, 6.6); seg(g, INK, x - c0 * 17, y - e * 17, x + c0 * 20, y + e * 20, 5); seg(g, BO[5], x - c0 * 8, y - e * 8, x + c0 * 19, y + e * 19, 2.8, 1); seg(g, INK, x - c0 * 9 - e * 6, y - e * 9 + c0 * 6, x - c0 * 9 + e * 6, y - e * 9 - c0 * 6, 4.4); seg(g, BO[4], x - c0 * 9 - e * 5, y - e * 9 + c0 * 5, x - c0 * 9 + e * 5, y - e * 9 - c0 * 5, 2.2); if (q.in) { a = fy - 128 - eye(); seg(g, INK, x - 6, a, x + 9, a, 5.4); seg(g, BO[3], x - 5, a - 2, x + 8, a - 2, 1); } });
    k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'leap', 0.12); fly(A, PX, -26, 0, 0.16, null, k.eOut); yield 0.15; fly(A, PX, 0, 0, 0.08, null, k.eIn); k.play(A, 'crouchland', 0.2, 1, 3); yield 0.08; on(A, 'p'); thud(A, 0.9); near(S, 1, 180); o.spin = -4; deck(48, 0.34, k.eOut); ratchet(6, 0.05, 0.7); k.play(L, 'tell_G', 0.2, 1, 3); yield 0.36;      // you make it run
    deck(-40, 0.6, k.eIn); o.spin = 7; sfx('wheel_arm', 0.7); sfx('whoosh_s', 0.5); k.play(A, 'hy_throw', 0.24, 0, 0); near(S, 1, 180); yield 0.24; k.play(A, 'hy_throw', 0.4, 1, 2); w = pt(A, 11); q.on = 1; q.x = w.x; q.y = w.y + eye(); q.a = -1; tw(q, 'x', 172, 0.28, 'lin'); tw(q, 'y', -127, 0.28, 'out'); tw(q, 'a', 11.87, 0.28, 'lin'); sfx('whoosh_f', 1.2);
    // where the wheel will stand: a spoke over the cross iron, and the blade in the corner between the two
    a = 1.76; n = o.wheel + 1.7; n += (a - n) - M.round((a - n) / (2 * PI / 9)) * (2 * PI / 9); o.stop = 1; w = o.wheel; act(0.28, function (u) { o.wheel = w + (n - w) * u; }); yield 0.28;
    ACT.length = 0; o.spin = 0; o.wheel = n; q.a = -0.7; q.in = 1; snapto(1.4, 184, -52); sfx('clang', 0.4); sfx('resist', 0.4); sfx('door_burst', 0.8, 0.7); k.spark(170, -128 - eye(), 26, -PI / 2, 6, 260, 23, 22); k.shake(7); k.hold(0.1); hush();
    act(0.4, function (u) { o.wheel = n + M.sin(u * 40) * 0.035 * (1 - u); q.a = -0.7 + M.sin(u * 40) * 0.05 * (1 - u); }); yield 0.2; k.spark(174, -130 - eye(), 9, -PI / 2, 3, 150, 23, 22); sfx('resist', 0.7, 0.5); yield 0.2;      // it bites. Everything stands still
    snapto(1, 184, 0); k.kick(0, 7); B.jolt(S, 'p', 2); B.jolt(S, 'r', 5); k.play(L, 'undone', 0.2, 0, 0); fly(L, 215, null, 14, 0.26); yield 0.24; k.play(L, 'crouchland', 0.3, 0, 2); thud(L, 0.8);      // only his weight does not
    for (m = o.ropeR - 1; m > 0; m--) { B.cut(S, 'r', 1); fray(RR + (m & 1 ? 5 : -5), -84 + (o.dropR || 0), 9); k.shake(2.4); if (m === 2) { k.play(L, 'hy_up', 0.24, 0, 0); L.flip = true; } yield 0.12; }      // one, two, three, four
    sfx('string', 1.9, 0.5); yield 0.4; k.play(L, 'hy_up', 0.2, 1, 1); o.stop = 0; q.in = 0; o.spin = 0.4; sfx('clank', 0.8, 0.7); tw(q, 'y', wood('p', 150) - 34, 0.34, 'in'); tw(q, 'x', 156, 0.34); tw(q, 'a', PI * 2 - 1.1, 0.34); yield 0.33; q.on = 0; k.play(A, 'land', 0.3); sfx('lock', 1.3); B.jolt(S, 'p', 0.8); yield 0.1;      // and yours comes back to you
  });

  // the runner takes the driver away and puts him at the height of the floor when a move is over (nave_yours.js, add). Until he is settled his hook has to hold all the same
  function keep(s) {
    var f = s.st.each, V = s.V, y = V.y; function free() { Object.defineProperty(V, 'y', { value: y, writable: true, enumerable: true, configurable: true }); }
    Object.defineProperty(V, 'y', { configurable: true, enumerable: true, get: function () { return y; }, set: function (v) { if (v !== 0) y = v; } });      // its zero would be one picture of him in the air
    R.Engine.co(function* () { yield function () { if (s.over || R.Scenes.nfight.stage !== s) { free(); return true; } if (s.st.each !== f) { free(); Y.hold(s); f = s.st.each; s.P.free = s.V.free = true; } drive(0); return false; }; });
  }

  // His plank goes, and he does not. Three ways to your edge. S: over it, on his belly, and back down.  G: gone with the plank, out of the picture; then a hook comes up.  F: at the end of the rope that whips away, under you, and up from the other side
  Y.gone = function* (c, s, way) {
    var P = S.P, V = S.V, set = S.settle, Q, w = { on: 0 }, u; P.flip = false; V.flip = true; k.cam.fast = 9; c.pow = 1; c.fire(); o.pull = 1; o.link = 0; o.dropPT = 0; k.shake(4); near(S, 1, 176);
    S.fx.back.push(function (g, ox, fy) { if (!w.on) return; var h = pt(V, 11); cord(g, [RR - 8 - ox, fy - 190 - eye(), h.x - ox, fy + h.y], null, 2.4); });
    if (P.x > 140) { k.play(P, 'land', 0.2); k.go(P, 132, 0.26, k.eOut); }
    if (way === 'S') {
      k.play(V, 'low', 0.1, 0, 0); yield 0.08; B.fall(S, 'r'); o.eyeT = 16; k.play(V, 'leap', 0.12); V.trail = 0.4; sfx('leap', 0.6); fly(V, 171, -2, 34, 0.32); yield 0.31; k.play(V, 'hy_over', 0.5, 0, 1); stay(V, wood('p', 171)); B.jolt(S, 'p', 4); k.shake(4); sfx('stg_board', 0.5); sfx('clank', 0.6); k.play(P, 'stagger', 0.3, 0, 1); yield 0.16;
      k.play(V, 'hy_two', 0.3, 0, 0); V.x = V.px = 172; stay(V, wood('p', 171) + 70); for (way = 0; way < 3; way++) { u = wood('p', 171); k.spark(166 + way * 4, u - eye() - 2, 5, PI, 1.4, 120, 23, 21); sfx('resist', 0.8 - way * 0.1, 0.4); fly(V, 174 + way * 2, u + 74 + way * 6, 0, 0.1); yield 0.1; }      // his nails do not hold. One does
    } else if (way === 'G') {
      B.fall(S, 'r'); o.eyeT = 10; k.play(V, 'hy_gone', 0.2); V.trail = 0.4; stay(V); fly(V, 214, 250, 0, 0.6, null, k.eIn); yield 0.42; k.play(P, 'hy_look', 0.3, 0, 0); P.flip = false; k.go(P, 146, 0.3); yield 0.36; sfx('silence', 1, 0.6);      // that was that
      yield 0.22; V.x = V.px = 186; stay(V, 190); k.play(V, 'hh_pull', 0.2, 0, 0); V.trail = 0.4; fly(V, 180, 82, 0, 0.16, null, k.eOut); sfx('whoosh_s', 1.2, 0.7); yield 0.15; k.play(P, 'stagger', 0.3, 0, 1); k.go(P, 134, 0.2, k.eOut);
    } else {
      B.fall(S, 'r'); w.on = 1; o.eyeT = 30; k.play(V, 'hy_line'); sfx('stg_rope', 1.4); u = V.y + eye(); w.x = V.x; act(0.62, function (q) { var e = q * q * (3 - 2 * q); of(V).s = of(V).f = null; k.halt(V); V.x = V.px = w.x + (128 - w.x) * e; of(V).u = u + (96 - u) * M.sin(M.min(1, q * 1.5) * PI / 2) - 10 * e; }); yield 0.3; sfx('whoosh_s', 0.6); yield 0.32;      // under your boards
      w.x = V.x; u = of(V).u; act(0.3, function (q) { V.x = V.px = w.x + (180 - w.x) * q; of(V).u = u + (84 - u) * q + 12 * M.sin(q * PI); }); yield 0.28; w.on = 0; sfx('stg_rope', 1.8, 0.6);
    }
    Q = Y.hold(S, true); fly(V, Q.x, Q.u - 2, 0, 0.05); yield 0.05; Q.grip = 1; Q.slip = 7; tw(Q, 'slip', 0, 0.5, 'io'); k.play(V, 'hy_kick'); o.eyeT = 20; sfx('clank', 0.6); sfx('hit', 0.6, 0.8); sfx('stg_board', 0.5); k.spark(176, wood('p', 174) - eye(), 10, -PI / 2, 2.4, 190, 23, 22); B.jolt(S, 'p', 4); o.tiltPT = 6; o.dropPT = 9; k.shake(5); k.kick(3, 5); yield 0.24;
    if (P.clip === 'stagger') k.play(P, 'land', 0.2); sfx('stg_rope', 0.5, 0.9); k.play(V, 'hy_hang'); yield 0.04; Y.hold(S); keep(S);
    S.settle = function* () { S.settle = set; S.over = 'p'; Y.hold(S); };
  };

  Y.lend = lend; Y.drive = drive; Y.on = on; Y.stay = stay; Y.fly = fly; Y.of = of; Y.wood = wood; Y.act = act; Y.deck = deck; Y.at = at; Y.clip = clip; Y.mix = mix; Y.fill = fill; Y.seg = seg; Y.cord = cord; Y.sag = sag; Y.pt = pt; Y.tw = tw; Y.ratchet = ratchet; Y.fray = fray; Y.thud = thud; Y.eye = eye; Y.ropeX = RP;
})(globalThis.RIVAL = globalThis.RIVAL || {});
