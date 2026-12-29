// SHOW ME MY RIVAL 2.0 - the Icehouse: its name, words and options, and its place. A black hall full of water, sawn blocks of ice stacked along its far wall, and one broken white floe with sharp corners at a slant.
// The two of them stay in the row of the floor; it is the floe that slides away under them, along (X) and in depth (Y). What is black beside them is water.
//
// Options (S.o)
//   at      [x, y] where the middle between them lies on the floe, in steps of STEP units: R.IceRoom.spot(o, F.x) says it for a state of the rule. A move sets it (or calls R.IceRoom.slide) in the moment of the slide, turn puts it right. The floe follows by itself in about 0.4 s
//   next    [x, y] or null: where the blow that runs slides them, set before each move       kind   'S' 'G' 'F' of that blow
//   tilt    -1..1 which side is down, eased by the place from at (read it, do not set it)     tip   0  added to it by a move (a stamp, a fall), falls back to 0 by itself
//   cracks  [] world x of each landing. Push one: a crack runs from there to the rim in a third of a second and stays
//   broken  0..4 corners gone. Each new one breaks off, tips up and drifts away
//   edge    null or a number: whose edge is near. -1 your heels are over yours (left), 1 his over his (right), about half: one hit away from there. The water rises there, the ice under it goes dark and cracks
//   splash  0..1 set it to 1: a great fan of water at splashX (world x; null: the rim that is nearer), falls by itself in 1.3 s       splashY 0  rows further down (minus: up) than where they stand
//   calm    0..1 the water lies still (kneeling, deeds)       spin 0..  the hall turns faster behind the floe (a pirouette, a throw), falls back by itself
//   dx, dy  0  the whole floe is shoved by so many units and rows (a move bends it and puts it back)
// R.IceRoom  STEP, X(at), Y(at), spot(o, x), HALF: how far each stands from the middle, OUT(k, who) = [dx, dy]: how far the one who is hit goes, who: the one who hits       slide(S)   the floe slides under them now: o.at = o.next, and S.go there
//            rim(o, d)  world x of the rim on the side d (-1 1) in the row they stand in       over(o)  true if o.next is in the water        drops(x, y, n, d)  n drops of water thrown up from there
//            back(o), front(o, x)  rows from the floor's row to the far rim (minus) and the near rim (plus) at world x
//            chip(x, y, d)  splinters of ice from a blade
// What the skates of both of them carve stays on the floe for a while.
(function (R) {
  'use strict';
  var F = R.Fort; if (!F || !R.Grit || !R.Grit.place) return;
  var M = Math, H = F.H, G = R.Grit, K0 = G.kit, h = G.h, P7 = R.Pal.R7, fill = K0.fill, STEP = 24, DEEP = 15, SLOPE = 0.2, C0 = 180, ST = null, LP = null, RAW = 0, A = null;
  var RIM = 4, HALF = 29, HEEL = 5, TW = 340, TH = 170, BW = 360, SW = 256;

  // an ink like ash, but whoever stands before black water has a thin edge of bone on what looks up
  G.INKS.rime = function (c, l, f, s, e, w, him) { if (e && (w === 'night' || w === 'stone' || !him && w === 'wood') && f > (him ? 12 : 34)) { var m = G.stain.hue && G.stain.ramp(); return m ? m[4] : f > (him ? 60 : 120) ? P7.bone[him ? 5 : 4] : P7.bone[3]; } return G.INKS.ash(c, l, f, s, e, w, him); };
  G.TEAR.rime = [44, 26]; G.PLAIN.rime = 1;

  // ================================================================ the shape of the floe: its far and its near rim, in units from its middle
  var TOP = [-120, 6, -72, -37, -20, -33, 38, -54, 82, -37, 128, -5];
  var LOW = [-120, 6, -86, 27, -64, 36, -14, 55, 38, 34, 70, 38, 98, 22, 128, -5];
  // what breaks off: everything beyond a line  a u + b v > c
  // The near and the far corner go first, the two ends on which somebody may be standing last, and together (turn, below)
  var CUT = [[0.05, 1, 42], [0.05, -1, 40], [1, 0.35, 100], [-1, 0.4, 97]], X0 = -120, X1 = 128;
  function line(q, u) { var i = 0; while (i + 4 < q.length && q[i + 2] < u) i += 2; return q[i + 1] + (q[i + 3] - q[i + 1]) * (u - q[i]) / (q[i + 2] - q[i]); }
  var TT = [], LL = []; (function () { for (var u = X0; u <= X1; u++) { TT.push(line(TOP, u) + (h(u >> 3, 1, 201) - 0.5) * 1.6); LL.push(line(LOW, u) + (h(u >> 3, 2, 201) - 0.5) * 1.6); } })();
  var SPAN = [0, 0], CB = 0.42;
  function big(x, s) { var i = M.floor(x), f = x - i; return h(i, s, 230) * (1 - f) + h(i + 1, s, 230) * f; }
  // the floe's column at u -> SPAN, false if there is none. n corners are gone; piece >= 0: only that corner
  function span(u, n, piece) {
    if (u < X0 || u > X1) return false; var i = M.min(TT.length - 1, M.round(u - X0)), t = TT[i], b = LL[i], j, c, e, r = (h(M.round(u) >> 2, 7, 202) - 0.5) * 4;
    for (j = 0; j < (piece >= 0 ? piece + 1 : n); j++) { c = CUT[j]; e = (c[2] + r * M.abs(c[1]) - c[0] * u) / c[1]; if (j === piece) { if (c[1] > 0) t = M.max(t, e); else b = M.min(b, e); } else if (c[1] > 0) b = M.min(b, e); else t = M.max(t, e); }
    if (A && piece < 0) for (j = 0; j < A.cut.length; j++) { c = A.cut[j]; b = M.min(b, (c[1] - c[0] * u + (big(u / 7 + 40, c[1] | 0) - 0.5) * 12 + (h(M.round(u) >> 1, 3, 230) - 0.5) * 3) / CB); }      // sawn or broken off by a last blow: a slanting line, its thick side towards us
    if (b - t < (piece >= 0 ? 5 : A && A.cut.length ? 7 : 1)) return false; SPAN[0] = t; SPAN[1] = b; return true;
  }
  function X(a) { return C0 + STEP * (a[0] + a[1] / 2); } function Y(a) { return DEEP * a[1] + SLOPE * STEP * (a[0] + a[1] / 2); }
  function sh() { return SLOPE + (A ? A.tilt : 0) * 0.17; }
  // row of a point of the floe, counted from the floor's row, in units. The floe tips about the place where they stand
  function row(o, u, v) { return v - A.v + sh() * (u - A.u) + (o.dy || 0) + A.bob; }
  function vOf(o) { return DEEP * o.at[1]; }
  function rimAt(o, d) { var v = vOf(o), u, n = M.floor(o.broken || 0); for (u = d > 0 ? X1 : X0; u * d > 0; u -= d) if (span(u, n, -1) && SPAN[0] - 1 <= v && SPAN[1] + 1 >= v) return C0 + u; return C0; }
  var I = R.IceRoom = {
    cuts: true, STEP: STEP, snap: function (o) { A.u = X(o.at) - C0; A.v = vOf(o); }, X: X, Y: Y, OUT: function (k, who) { var o = ST && ST.o; return [o && o.next && X(o.next) !== X(o.at) ? X(o.next) - X(o.at) : who === 'r' ? -20 : 20, 0]; }, HALF: HALF,
    // where they stand for the state x of the rule: at either end the one with the water behind him has his heels over the rim of the ice as it is now
    spot: function (o, x) { var q = { at: [0, 0], broken: o.broken }, e = x < 0 ? -1 : 1; return [M.abs(x) / RIM * e * (M.abs(rimAt(q, e) - C0) - HEEL - HALF) / STEP, 0]; },
    slide: function (S) { if (S.o.next) S.o.at = S.o.next.slice(); S.go(X(S.o.at)); }, rim: rimAt,
    
    back: function (o, x) { var u = (x === undefined ? A.u : x - C0); return span(u, o.broken | 0, -1) ? row(o, u, SPAN[0]) : 0; }, front: function (o, x) { var u = (x === undefined ? A.u : x - C0); return span(u, o.broken | 0, -1) ? row(o, u, SPAN[1]) : 0; },
    drops: drops, chip: function (x, y, d) { if (ST && ST.st) ST.st.fx.burst('shard', x, y, 7, { dir: d > 0 ? -0.6 : M.PI + 0.6, spread: 1, speed: 1.3, colors: [23, 22, 0, 19] }); }, state: function () { return A; }
  };

  // ================================================================ what moves by itself
  function fresh() { A = { t: -1, u: 0, v: 0, tilt: 0, bob: 0, turn: 0, crk: [], n: 0, brk: [], S: 0, L: 0, drop: [], skate: [], si: 0, sp: 0, was: 0, lap: 1, cut: [] }; }
  fresh();
  function drops(x, y, n, d) { while (n-- > 0 && A.drop.length < 60) A.drop.push({ x: x + (M.random() - 0.5) * 14, y: y, vx: (M.random() - 0.5) * 120 + (d || 0) * 70, vy: -60 - 170 * M.random(), w: M.random() < 0.35 ? 3 : 2, f: y + 6 }); }
  // a crack: from the landing to the rim, in two or three arms that turn sharply
  function crack(o, x) {
    var u = K0.cl(x - C0, X0 + 20, X1 - 20), v = A.v - SLOPE * (u - A.u), n = A.crk.length, arms = [], i, j, a, l, q, p, a0 = h(n, 3, 203) * 6.28; if (span(u, 0, -1)) v = K0.cl(v, SPAN[0] + 3, SPAN[1] - 3);
    for (i = 0; i < 2; i++) { p = [u, v]; a = a0 + i * 2.8 + h(n, i, 204); q = [u, v]; for (j = 0; j < 9; j++) { l = 9 + 13 * h(n * 9 + j, i, 205); a += (h(n * 9 + j, i, 206) - 0.5) * 1.7; q = [q[0] + M.cos(a) * l * 1.5, q[1] + M.sin(a) * l * 0.62]; p.push(q[0], q[1]); if (!span(q[0], 0, -1) || q[1] < SPAN[0] || q[1] > SPAN[1] || i === 1 && j > 4) break; } arms.push(p); }
    A.crk.push({ a: arms, t: 0 }); if (A.crk.length > 4) A.crk.shift();
  }
  function step(o, t) {
    var dt = t - A.t, k, i, q, g, D = 0; if (dt === 0) return; if (dt < 0 || dt > 0.3) dt = A.t < 0 ? 0 : 0.016; A.t = t; k = 1 - M.exp(-dt * 8);
    A.u += (X(o.at) - C0 - A.u) * k; A.v += (vOf(o) - A.v) * k; g = K0.cl((X(o.at) - C0) / 48, -1, 1) + (o.tip || 0); A.tilt += (g - A.tilt) * (1 - M.exp(-dt * 4)); o.tilt = K0.cl(A.tilt, -1, 1); if (o.tip) o.tip *= M.exp(-dt * 2.6);
    q = ST && ST.ic && ST.ic.o === o ? ST.ic.open.filter(function (n) { return !n.r; }) : []; if (q.length < A.cut.length) A.cut.length = 0; while (A.cut.length < q.length) { i = q[A.cut.length]; A.cut.push([i.e, i.e * (i.x - C0) + CB * A.v]); }
    A.bob = M.sin(t * 1.3) * 1.2 * (1 - (o.calm || 0) * 0.7); A.turn += dt * (5 + 260 * (o.spin || 0)); if (o.spin) { o.spin *= M.exp(-dt * 2.2); if (o.spin < 0.01) o.spin = 0; }
    ['L', 'S'].forEach(function (n, j) { var w = o.edge ? M.max(0, (j ? 1 : -1) * o.edge) * (1 - (o.calm || 0) * 0.8) : 0; A[n] += (w - A[n]) * (1 - M.exp(-dt * 4)); D = M.max(D, A[n]); });
    while (A.n < o.cracks.length) crack(o, o.cracks[A.n++]); if (o.cracks.length < A.n) { A.n = o.cracks.length; A.crk.length = 0; }
    for (i = 0; i < A.crk.length; i++) A.crk[i].t += dt;
    while (A.brk.length < M.floor(o.broken || 0)) { q = A.brk.length; A.brk.push({ t: 0, i: q }); H.sfx('crack', 0.45, 0.9); H.sfx('water_rise', 0.8, 0.4); } if (A.brk.length > M.floor(o.broken || 0)) A.brk.length = M.floor(o.broken || 0); for (i = 0; i < A.brk.length; i++) A.brk[i].t += dt;
    if (o.splash > 0) { if (o.splash > A.sp + 0.3) { q = o.splashX === null || o.splashX === undefined ? rimAt(o, o.at[0] + o.at[1] / 2 < 0 ? -1 : 1) : o.splashX; A.spx = q; A.spn = (A.spn || 0) + 1; drops(q, o.splashY || 0, 26, 0); H.sfx('splash', 0.55, 1); } A.sp = o.splash; o.splash = M.max(0, o.splash - dt / 1.3); } else A.sp = 0;
    for (i = A.drop.length - 1; i >= 0; i--) { q = A.drop[i]; q.vy += 420 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > q.f && q.vy > 0) A.drop.splice(i, 1); }
    if (D > 0.3 && (A.lap -= dt) < 0) { A.lap = 1.5 + M.random(); H.sfx('splash', 1.5 + M.random() * 0.4, 0.14 * D); }
    if (ST && dt) for (i = 0; i < 2; i++) { q = i ? ST.V : ST.P; if (q.hidden || q.sink || q.y < -2) { A['l' + i] = null; continue; } g = A['l' + i]; if (g !== null && g !== undefined && M.abs(q.x - g) < 2.5) continue; if (g !== null && g !== undefined && M.abs(q.x - g) < 40) skate(g - C0, q.x - C0, i); A['l' + i] = q.x; }
  }
  function skate(a, b, who) { var v = A.v; A.skate[A.si++ % 90] = [a, v - SLOPE * (a - A.u), b, v - SLOPE * (b - A.u), who, A.t]; }

  // ================================================================ sheets
  function build(K) {
    return {
      // the top of the ice: white, dry strokes in one direction, frost at its rims, old curves of skates
      ice: K.sheets(TW, TH, function (x, y, v) {
        var u = x - 170, w = y - 85, s = K.st(x * 0.7 + y * 0.9 + v * 31, y * 2 - x * 0.35 + v * 13), f = K.fl(x + v * 17, y), i, d, r, c;
        for (i = 0; i < 5; i++) { r = 30 + 17 * i; d = M.sqrt(M.pow(u - 70 + i * 36, 2) + M.pow((w + 34 - i * 15) * 2.4, 2)); if (M.abs(d - r) < 0.8 && f > 0.35 && M.atan2(w + 34 - i * 15, u - 70 + i * 36) * (i & 1 ? 1 : -1) > -0.6) return 4; }
        // two old breaks that froze together again: a straight seam, and one side of it is duller than the other
        c = u * 0.8 + w * 2.1 + 22; d = u * 1.1 - w * 1.5 - 46; if (M.abs(c) < 1 && s > 0.3 || M.abs(d) < 1.1 && c > 0 && s > 0.3) return 3; r = c < 0 && d < 0 ? 5 : d > 0 && c > 0 ? 5 : 6; if (w < -4 + u * 0.05) return s < 0.2 ? 3 : s > 0.62 ? 5 : 4; if (w < 0 && f > 0.4) return 4; if (M.abs(w - 30 + u * 0.22) < 1 && s > 0.35) return 3; return s < (r === 5 ? 0.16 : 0.05) ? 4 : s > 0.86 && r === 5 ? 6 : r;
      }),
      // the broken side of it: upright facets, darker the deeper
      side: K.sheets(128, 48, function (x, y, v) { var k = x + y * 0.35, c = M.floor(k / 12.8) % 10, i = k - M.floor(k / 12.8) * 12.8, s = K.st(y * 2 + v * 11, x * 2 + v * 23), n = h(c, 1, 207), l = 4 - M.floor(n * 3); if (y < 1.5 || i < 1.1) return 0; if (y > 30 + 10 * h(c, 2, 207)) return s > 0.7 ? 1 : 0; return s < 0.12 ? l - 2 : s > 0.88 ? l + 1 : y > 16 + 8 * h(c, 3, 207) ? M.max(1, l - 1) : l; }),
      // black water: long torn strokes, few
      sea: K.sheets(SW, 220, function (x, y, v) { if (y < 86) { var z = 1 - M.abs(y - 44) / 46, n = K.st((x >> 1) + v * 5, y * 3 + v * 3), l = 0.55 * n + 0.45 * K.big(M.abs(x - 128) * 0.6 + 50, y * 2.4, 13); if (z > 0 && l < 0.2 + z * 0.62) return l < z * 0.45 ? 4 : l < z * 0.68 ? 3 : 2; } var q = 1 + y / 90, a = K.st(x * 0.5 / q + v * 5, y * 3 / q + v * 3), b = K.big(K.md(x + 128, SW) * 0.45, y * 2, 17), e = M.min(1, M.min(x, SW - 1 - x) / 14); if (b * e < 0.6) return 0; return a > 0.72 ? (y < 20 || y > 60 && a > 0.86 ? 3 : 2) : a > 0.45 ? 1 : 0; }),
      // the far wall: sawn blocks in stacks, no two as high, some slipped
      wall: K.sheets(BW, 120, function (x, y, v) {
        var c = M.floor(x / 45), hh = 40 + M.floor(3.9 * h(c, 1, 208)) * 20, Y = 119 - y, r = M.floor(Y / 20), dx = x - c * 45 - (h(c, r, 209) - 0.5) * 12, yy = Y - r * 20 + dx * 0.05 * (h(c, r, 212) - 0.5) * 3, s = K.st(x * 1.3 + v * 19, y * 2 + v * 7), k = h(c, r, 210); if (Y > hh || dx < 3 || dx > 40 || k < 0.1) return 0;
        if (yy < 2 || yy > 19) return 0; if (yy > 17) return s > 0.3 ? 3 : 1; if (dx < 5.5) return s > 0.4 ? 2 : 1; if (dx > 37) return 0; c = dx - yy * 1.2 - 24 * k; return c > 0 && c < 5 ? s > 0.35 ? 2 : 1 : s > 0.72 ? 1 : 0;
      })
    };
  }

  // ================================================================ paint
  function scale(p) { var q = R.Lens7.state(), z = p.Z = q.gl && !q.dead && q.sw > 90 && q.sw < 180 ? 180 / q.sw : 1; p.X = function (x) { return M.round(90 + (x - RAW - 90) * z); }; p.U = function (c) { return (c - 90) / z + RAW + 90 - C0; }; return p; }
  function back(p) {
    LP = scale(p); var g = p.g, o = p.o, m = p.m, q = p.q, v = p.v, fy = p.fy, x, i, hz; step(o, p.t); fill(g, m[0], 0, 0, 180, 700);
    hz = M.round(fy - 74 - A.v * 0.35 - p.cy * 0.1); x = -K0.md(p.cx * 0.3 + A.turn, BW); for (i = 0; i < 2; i++) g.drawImage(q.wall[v].get(p.hue), M.round(x) + i * BW, hz - 120);
    tongs(p, hz); for (i = 0; i < 3; i++) g.drawImage(q.sea[v].get(p.hue), M.round(-K0.md(p.cx * 0.55 + A.turn * 1.6 + M.sin(p.t * 0.7) * 5, SW)) + i * SW - 0, hz); fill(g, m[3], 0, hz, 180, 1); for (i = 0; i < 9; i++) fill(g, m[0], h(i, v, 211) * 180, hz, 8 + 14 * h(i, v, 212), 1);
    floats(p, hz);
  }
  // the iron that lifted the blocks once: two great pairs of tongs on chains, each still holding one
  function tongs(p, hz) {
    var i, j, x, y, a, l, s, c, w, g = p.g, m = p.m; for (i = 0; i < 2; i++) {
      x = K0.md(60 + i * 170 - p.cx * 0.42 - A.turn * 1.2, 300) - 60; a = M.sin(p.t * 0.8 + i * 2) * 0.05 + A.tilt * 0.06; l = M.max(20, hz - 44 - i * 16); for (j = 0; j < l; j += 5) { y = j; fill(g, m[2], x + a * j - (j % 10 ? 0 : 1), y, j % 10 ? 1 : 3, 4); }
      // two bent arms crossed at a bolt, the points turned in, and a sawn block between them
      x += a * l; y = l; w = 13; for (j = 0; j < 17; j++) { fill(g, m[j < 2 ? 3 : 1], x - w + j * 0.1 - 1, y + 17 + j, w * 2 + 2, 1); if (j > 1 && j < 16) { fill(g, m[2], x - w, y + 17 + j, 2, 1); fill(g, m[3], x - w + 5 + j * 0.8, y + 17 + j, 3, 1); } }
      for (j = -7; j < 23; j++) { s = j < 5 ? (5 - j) * 0.9 : M.sin(M.min(1, (j - 5) / 15) * M.PI * 0.62) * 17; if (j > 18) s -= (j - 18) * 2.2; c = m[(j & 7) < 2 ? 3 : 4]; fill(g, c, x - s - 1, y + j, 3, 1); fill(g, c, x + s - 1, y + j, 3, 1); } fill(g, m[5], x - 1, y + 4, 3, 3); fill(g, m[3], x - 7, y - 8, 15, 2);
    }
  }
  // splinters of other floes, sharp, a long way off
  function floats(p, hz) {
    var i, j, x, y, w, k, g = p.g, m = p.m; for (i = 0; i < 6; i++) { k = 0.15 + 0.75 * h(i, 1, 213); y = hz + 5 + k * 48; w = 7 + 24 * k * h(i, 2, 213); x = K0.md(h(i, 3, 213) * 300 - p.cx * (0.55 + k * 0.4) - A.turn * (1.6 + k), 300) - 60; y += M.sin(p.t * 1.1 + i * 2) * 1.4; for (j = 0; j < 3 + 4 * k; j++) { fill(g, m[j ? 4 : 5], x + j * 2.2, y - j, w - j * (3 + 2 * h(i, j, 214)), 1); } fill(g, m[2], x + 1, y + 1, w - 2, 1); }
  }

  // many small marks of few tones: they are gathered by layer and tone and painted in one go each, or the colour would be set anew for every column
  var LAY = []; (function () { for (var i = 0; i < 48; i++) LAY.push([]); })();
  function put(l, tone, x, y, w, hh) { LAY[l * 8 + tone].push(M.round(x), M.round(y), M.max(1, M.round(w)), M.max(1, M.round(hh))); }
  function flush(p) { var i, j, q, g = p.g; for (i = 0; i < 48; i++) { q = LAY[i]; if (!q.length) continue; g.fillStyle = R.Pal.hex[p.m[i & 7]]; for (j = 0; j < q.length; j += 4) g.fillRect(q[j], q[j + 1], q[j + 2], q[j + 3]); q.length = 0; } }

  // the floe or one piece of it, column by column. dx, dy: how far it has drifted; tip: how far it leans
  function slab(p, n, piece, dx, dy, tip) {
    var g = p.g, o = p.o, q = p.q, m = p.m, Z = p.Z, v = p.v, c, u, t, b, y0, y1, ice = q.ice[v].get(p.hue), side = q.side[v].get(p.hue), th, us, s, mid = piece >= 0 ? [-14, 38, 110, -108][piece] : 0;
    for (c = 0; c < 180; c++) {
      u = p.U(c) - dx - (o.dx || 0); if (!span(u, n, piece)) continue; t = SPAN[0]; b = SPAN[1]; s = tip * (u - mid) + dy; y0 = M.round(p.fy + (row(o, u, t) + s) * Z); y1 = M.round(p.fy + (row(o, u, b) + s) * Z); if (y1 <= y0) y1 = y0 + 1; us = M.floor(u) + 170; if (us < 0 || us >= TW) continue;
      th = K0.cl(23 - A.tilt * u * 0.1 + (h(M.floor(u / 9), 5, 215) - 0.5) * 6, 6, 38); g.drawImage(side, M.floor(u + 256) & 127, 0, 1, th, c, y1, 1, M.round(th * Z)); put(0, h(c >> 1, v, 216) > 0.45 ? 4 : 1, c, y1 + th * Z + (h(c >> 2, v, 217) > 0.6 ? 1 : 0), 1, 1);      // where it meets the water
      if (h(c >> 1, v, 218) > 0.55) put(0, 1, c, y1 + (th + 4 + 9 * h(c >> 2, 1, 218)) * Z, 1, 2 + 5 * h(c >> 2, 3, 218));
      g.drawImage(ice, us, M.max(0, 85 + t), 1, M.max(1, b - t), c, y0, 1, y1 - y0); put(1, 3, c, y0, 1, 1); put(1, 6, c, y1 - 2, 1, 2);
    }
    flush(p);
  }
  function stroke(p, a, b, c, d, l, tone, w) { var x0 = p.X(C0 + a + (p.o.dx || 0)), x1 = p.X(C0 + c + (p.o.dx || 0)), y0 = p.fy + row(p.o, a, b) * p.Z, y1 = p.fy + row(p.o, c, d) * p.Z, n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i; if (x0 < -4 && x1 < -4 || x0 > 184 && x1 > 184) return; for (i = 0; i <= n; i++) put(l, tone, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, 1); }
  function feet(u, v) { return M.abs(v - A.v + SLOPE * (u - A.u)) < 11 && M.abs(u - A.u) < 62; }      // where they stand the ice stays clean
  function marks(p) {
    var i, j, k, q, a, n, w, bn = p.o.broken | 0; function on(u, v) { return span(u, bn, -1) && v > SPAN[0] && v < SPAN[1]; }
    for (i = 0; i < A.skate.length; i++) { q = A.skate[i]; w = A.t - q[5]; if (w > 2.6 || !on(q[0], q[1]) || !on(q[2], q[3])) continue; if (w > 1.6 && (i & 1)) continue; stroke(p, q[0], q[1] + 1, q[2], q[3] + 1, 0, w < 0.7 ? 1 : w < 1.5 ? 3 : 4, 1); }
    for (i = 0; i < A.crk.length; i++) { q = A.crk[i]; for (j = 0; j < q.a.length; j++) { a = q.a[j]; n = M.min(a.length / 2 - 1, q.t * 30); for (k = 0; k < n; k++) { if (!on(a[k * 2], a[k * 2 + 1]) || !on(a[k * 2 + 2], a[k * 2 + 3])) break; if (k + 1 > n) break; if (q.t > 0.9 && (feet(a[k * 2], a[k * 2 + 1]) || feet(a[k * 2 + 2], a[k * 2 + 3]) || feet((a[k * 2] + a[k * 2 + 2]) / 2, (a[k * 2 + 1] + a[k * 2 + 3]) / 2))) { stroke(p, a[k * 2], a[k * 2 + 1], a[k * 2 + 2], a[k * 2 + 3], 0, 4, 1); continue; } stroke(p, a[k * 2], a[k * 2 + 1], a[k * 2 + 2], a[k * 2 + 3], 1, 0, k < 4 ? 3 : 2); if (k < 4) stroke(p, a[k * 2], a[k * 2 + 1] + 1.4, a[k * 2 + 2], a[k * 2 + 3] + 1.4, 2, 3, 1); } } }
    flush(p); signs(p);
  }
  // thin ice: at the rim that is near somebody's heels the floe goes dark in torn patches, short cracks run in from the water, and crumbs of it break away. d: the side, k: how near
  function signs(p) { thin(p, -1, A.L); thin(p, 1, A.S); }
  function thin(p, d, k) {
    if (k < 0.08 || p.o.over) return; var n = p.o.broken | 0, R1 = rimAt({ at: [0, 0], broken: n }, d) - C0, w = 12 + 26 * k, i, j, u, v, a, b, q, bl = k > 0.8 && M.floor(A.t * 3) % 2;
    for (i = 0; i < w; i += 1) { u = R1 - d * i + d * 12; if (!span(u, n, -1)) continue; for (v = SPAN[0] + 1; v < SPAN[1] - 1; v += 3) { q = h(M.round(u + 400) >> 1, M.round(v + 90) >> 1, 231); if (q > k * 0.75 * (1.15 - i / w)) continue; stroke(p, u, v, u + 2, v, 0, q < 0.2 ? 1 : q < 0.4 ? 2 : 3, 2); } }
    for (j = 0; j < 7; j++) { b = -21 + j * 7; u = R1 + d * 14; for (i = 0; i < 24 && !(span(u, n, -1) && SPAN[0] < b && SPAN[1] > b); i++) u -= d * 2; v = b; a = 0; for (i = 0; i < 2 + 3 * k; i++) { q = [u - d * (4 + 5 * h(j, i, 232)), v + (h(j, i, 233) - 0.5) * 8]; if (!span(q[0], n, -1) || q[1] < SPAN[0] || q[1] > SPAN[1]) break; stroke(p, u, v, q[0], q[1], 1, bl && i < 2 ? 3 : 0, i < 2 ? 2 : 1); u = q[0]; v = q[1]; } }
    flush(p);
  }
  // the water rises where the next blow would throw somebody in. A torn wall of it: black, a white lip, strokes that run up
  function swell(p, k, x0, x1, base, high, lean, seed, body) {
    if (k < 0.04) return; var g = p.g, m = p.m, Z = p.Z, c, x, y, e, s, H1, n, j, t = p.t, a = M.max(0, p.X(x0)), b = M.min(180, p.X(x1)), w = p.X(x1) - p.X(x0);
    for (c = a; c < b; c++) {
      x = (c - 90) / Z + RAW; e = (c - p.X(x0)) / w; e = M.min(1, M.min(e, 1 - e) * 4); s = (body ? 0.4 : 0.24) + (body ? 0.6 : 0.76) * M.max(roll(x / 74 * lean + t * 0.55 + seed), 0.6 * roll(x / 43 * lean + t * 0.8 + seed * 1.7)); s *= 0.86 + 0.14 * M.sin(t * 2.1 + seed); H1 = high * k * e * s * Z; if (H1 < 2) continue; y = p.fy + base(x + 90) * Z;
      n = h(c >> 1, p.v, 219 + seed); j = 2 + H1 * 0.13 * (0.5 + n); put(0, body || 0, c, y - H1, 1, H1 + 2); if (body) { e = 2 + 9 * h(c >> 1, p.v, 227) * h(c >> 3, 4, 227); put(1, 1, c, y + 1, 1, e); if (n > 0.6) put(1, 4, c, y + e, 1, 1); } if (body && n < 0.35) put(2, n < 0.12 ? 0 : 1, c, y - H1 * (0.75 - n), 1, H1 * 0.4); put(3, 6, c, y - H1, 1, j); if (n > 0.3) put(4, 3, c, y - H1 + j, 1, 1 + 3 * n);
      e = h(c >> 2, p.v, 220); if (e > 0.4) put(4, e > 0.8 ? 4 : body ? 3 : 2, c, y - H1 * (0.72 - 0.4 * h(c >> 3, 2, 220)), 1, 1 + H1 * 0.2 * e); if (n > 0.9) put(5, 6, c - lean * 4, y - H1 - (3 + 20 * h(c, p.v, 221)) * k * Z, 2, 2 + (c & 1));
    }
    flush(p);
  }
  function roll(q) { q -= M.floor(q); return q < 0.72 ? 0.5 - 0.5 * M.cos(q / 0.72 * M.PI) : 0.5 + 0.5 * M.cos((q - 0.72) / 0.28 * M.PI); }      // it swells slowly and falls over quickly
  function tooth(q) { q -= M.floor(q); return q < 0.8 ? M.pow(q / 0.8, 1.7) : 1 - (q - 0.8) / 0.2; }
  function floor(p) {
    var o = p.o, i, q, w, g = p.g, m = p.m; if (LP !== p) scale(p);
    swell(p, A.S, C0 + 84, C0 + 230, function (x) { return row(o, 100, 6) + 10; }, 40, -1, 4, 2);
    swell(p, A.L, C0 - 230, C0 - 84, function (x) { return row(o, -100, 6) + 10; }, 40, 1, 7, 2);
    for (i = 0; i < A.brk.length; i++) { q = A.brk[i]; w = M.min(1, q.t * 1.4); slab(p, i, i, CUT[i][0] * (11 * w + 16 * (1 - M.exp(-q.t * 0.35))), CUT[i][1] * (10 * w + 14 * (1 - M.exp(-q.t * 0.35))) * (CUT[i][1] > 0.9 ? 1.8 : 1) + M.sin(p.t * 1.4 + i) * 1.3, (i & 1 ? 1 : -1) * (0.1 + 0.4 * M.sin(M.min(1, q.t * 1.2) * M.PI))); }
    slab(p, o.broken | 0, -1, 0, 0, 0); marks(p); wash(p);
  }
  // water that has come up on the ice, along the rim that is down
  function wash(p) {
    var o = p.o, k = M.max(A.S, A.L), c, u, d, w, y, n = o.broken | 0, s; if (k < 0.05) return;
    for (c = 0; c < 180; c++) {
      u = p.U(c) - (o.dx || 0); if (!span(u, n, -1)) continue; s = 0.35 + 0.65 * tooth(u / 31 + 0.12 * M.sin(p.t * 1.3)) * (0.7 + 0.3 * M.sin(p.t * 1.7 + (u / 31 | 0)));
      d = M.max(K0.cl((u - 66) / 26) * A.S, K0.cl((-u - 66) / 26) * A.L); w = d * 13 * M.max(0, s); if (w > 1) { y = p.fy + (row(o, u, SPAN[1]) - w) * p.Z; put(0, 0, c, y, 1, w * p.Z); put(1, 3, c, y - 1, 1, 1); put(2, 6, c, y + 1, 1, 1 + 3 * h(c >> 1, p.v, 222)); }
    } flush(p);
  }
  function front(p) {
    scale(p); var o = p.o, i, j, q, x, y, a, n, l, k, w, g = p.g, m = p.m, Z = p.Z;
    // the great splash: blades of water in a fan, thrown up and falling back
    if (o.splash > 0) { k = 1 - o.splash; a = M.sin(M.min(1, k * 1.15 + 0.12) * M.PI); x = p.X(A.spx); y = p.fy + ((o.splashY || 0) + 5) * Z; for (i = 0; i < 13; i++) { n = (i - 6) / 6; l = a * (100 - 52 * M.abs(n)) * (0.55 + 0.6 * h(i, A.spn, 223)) * Z; w = (6 + 5 * h(i, A.spn, 224)) * Z; for (j = 0; j < l; j += 1) { q = j / l; if (h(j >> 1, i * 3 + p.v, 225) < k * 0.55 + q * 0.3) continue; fill(g, m[h(j >> 2, i, 226 + p.v) > 0.86 ? 3 : i % 4 === 1 ? 5 : 6], x + n * (8 + 44 * k + q * (20 + 26 * k)) * Z - w * (1 - q) / 2 + q * q * n * 16, y - j + k * k * q * 24, w * (1 - q) + 1, 1); } } fill(g, m[6], x - (16 + 40 * k) * Z, y + 2, (32 + 80 * k) * Z, 2); }
    for (i = 0; i < A.drop.length; i++) { q = A.drop[i]; fill(g, m[i % 5 ? 6 : 4], p.X(q.x), p.fy + q.y * Z, q.w, q.vy < -60 || q.vy > 90 ? q.w + 2 : q.w); }
  }

  var place = G.place({ id: 'ice', bounds: [-80, 440], flakes: 0, wind: 0, rush: function (p) { var m = p.m; return [m[0], m[1], m[6], m[0], m[5], m[4]]; }, build: build, back: back, floor: floor, front: front });
  function arena(o) { var a = place(o), b = a.back, f = a.front; a.back = function (g, t, cam, op) { RAW = cam && cam.x || 0; b.call(a, g, t, cam, op); }; a.front = function (g, t, cam, op) { RAW = cam && cam.x || 0; f.call(a, g, t, cam, op); }; return a; }

  F.room('ice', {
    phrases: false, name: 'THE ICEHOUSE', arena: arena, ink: 'rime', who: R.Rig7.BODY.ice ? 'ice' : 'r1', walk: R.Rig7.BODY.ice ? 'ic_glide' : 'walk', walkSpeed: 34, span: [60, 300], mid: 180, music: 'ice',
    options: function () { return { at: [0, 0], next: null, kind: null, tilt: 0, tip: 0, cracks: [], broken: 0, edge: null, splash: 0, splashX: null, splashY: 0, calm: 0, spin: 0, dx: 0, dy: 0 }; },
    text: {
      says: '"IT NEVER HELD ANYONE."',
      break: { act: 'STAMP ON THE ICE HE LIES UNDER.', after: ['HIS PIECE FLOATS OFF WITH HIM.', 'THE WATER CLOSES.'] },
      letup: { act: 'YOU LIE FLAT. HILT FIRST.', after: ['ONE SKATE FOR YOU, ONE FOR HIM.', 'THE ICE HOLDS YOU BOTH.'] },
      betray: { act: 'YOU PULL HIM OUT. YOU CALL HIM.', after: ['THE LID LIES AS IT LAY BEFORE.', 'THE END OF HIS SCARF IS CAUGHT IN IT.'] }
    }
  });
  function rule(F0) { return R.NightRooms.of(F0); }
  function edges(F0) { if (F0.over) return null; var x = rule(F0).at(F0), a = M.abs(x); return a >= RIM ? x / RIM : a >= RIM / 2 ? 0.45 * (x < 0 ? -1 : 1) : null; }
  F.on('ice', {
    floors: function (L, HH) { return [M.min(L.y - 50, 142), M.min(HH - 62, M.round(HH * 0.66))]; },
    start: function (S, F0) { var x = rule(F0).at(F0); fresh(); ST = S; S.o.at = I.spot(S.o, x); S.o.edge = edges(F0); S.go(X(S.o.at)); A.u = X(S.o.at) - C0; A.v = vOf(S.o); if (S.st) R.NightSets.place(S, S.mid, HALF); },
    before: function (S, F0, r) { var o = S.o; o.next = r.slid ? I.spot(o, r.slid.to) : null; o.kind = r.slid ? r.won === 'r' ? r.r : r.p : null; A.had = o.cracks.length; },
    turn: function (S, F0) { var o = S.o, x = rule(F0).at(F0), n = o.cracks.length; o.next = null; o.kind = null; o.edge = edges(F0); o.dx = o.dy = 0; if (n === A.had) o.cracks.push(S.V.x); if (M.abs(x) <= 2) o.broken = M.max(o.broken, n > 7 ? 4 : n > 4 ? 2 : n > 2 ? 1 : 0); o.at = I.spot(o, x); S.go(X(o.at)); }
  });

  // the upper row: the floe from the side of the water, you in brown and he in red upon it, and whose edge it is that counts
  if (R.NightRooms) R.NightRooms.add('ice', { top: function (g, F0, y, sc, U) {
    var S = R.Soot, D = R.D, i, X9 = 91, Y9 = y + 7, x = rule(F0).at(F0), on = M.floor((R.Engine.time || 0) * 4) % 2, W9 = [17, 21, 23, 24, 23, 20, 14], c = X9 + x * 4; R.NightRooms.row(g, F0, y, sc, U);
    D.rect(g, X9 - 29, Y9 - 5, 59, 12, S.INK); for (i = 0; i < 7; i++) D.rect(g, X9 - W9[i], Y9 - 3 + i, W9[i] * 2 + 1, 1, S.WHITE);
    if (x <= -RIM / 2 && !F0.over) D.rect(g, X9 - 29, Y9 - 1, x <= -RIM ? on ? 6 : 3 : 2, 4, S.ASH); if (x >= RIM / 2 && !F0.over) D.rect(g, X9 + (x >= RIM && on ? 24 : 26), Y9 - 1, x >= RIM ? on ? 6 : 4 : 3, 4, S.ASH);
    if (!(F0.over && F0.over.winner === 'r')) { D.rect(g, c - 8, Y9 - 6, 5, 8, S.INK); D.rect(g, c - 7, Y9 - 5, 3, 6, P7.wood[4]); }
    if (!(F0.over && F0.over.winner === 'p')) { D.rect(g, c + 4, Y9 - 6, 5, 8, S.INK); D.rect(g, c + 5, Y9 - 5, 3, 2, S.WHITE); D.rect(g, c + 5, Y9 - 3, 3, 2, S.HIS); }
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
