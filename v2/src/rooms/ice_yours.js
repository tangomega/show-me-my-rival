// SHOW ME MY RIVAL 2.0 - the Icehouse: the blows you win, the blows that are the same, and the three that put him into the water. See _fort.js (R.Fort.add).
// He has blades under his feet. You have none: so you never beat him by speed, the ice does it for you. Nobody takes a step in here, and every blow that lands ends in one slide of both.
//   R.IceY    what this file and ice_deeds.js share: the bodies ic_*, things drawn on the ice (cracks, furrows, open water, a plate that turns over, a sword, his scarf as a rope), going into the water
//   S.ic      what stays when a move is over: { e the side of him the water is on, x where the ice ends there, open: [...] open water }
(function (R) {
  'use strict';
  if (!R.Fort || !R.Grit || !R.Grit.kit) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, K = R.Grit.kit, P7 = R.Pal.R7, INK = P7.night[0], ST = R.Grit.stain, G7 = R.Rig7, PY = G7.POSE.player, PV = G7.POSE.rival, s = H.sfx, near = H.near, rad = H.rad, Y = R.IceY = {};
  var RED = [P7.cloth[4], P7.cloth[3], P7.cloth[4], P7.cloth[2]], LAST = { S: [2.7, 0], G: [-1.6, -1.2], F: [-2.5, 0.9] };      // where they stand at the end: near the rim of that kind, but still on the ice
  function tw(o, k, v, t, e) { return R.Engine.tween(o, k, v, t, e); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone() { return K.HUES[ST.k > 0.6 ? ST.hue : 0]; }

  // ================================================================ bodies (letters as in poses7.js)
  function clip(n, dur, o, his, yours) { o.quiet = true; G7.clip(n, dur, o); PV[n] = his || PV.stand.slice(0, 1); PY[n] = yours || PY.stand.slice(0, 1); }
  Y.clip = clip;
  // you on the ice without blades: low, feet apart, both arms out for balance. He: one leg straight out behind, almost lying on the air
  clip('ic_ride', [260, 220, 260, 220], { loop: true, fast: 0.12 }, [
    { h: [0, 12.6], n: [9.6, 20], b: -0.6, f: [3, 0], g: [-17, 6], a: [-7, 14], s: 192, o: [17, 16], oe: 1, fg: 1, r: 6 }, { h: [0, 12.2], n: [10, 19.2], b: -0.8, f: [3, 0], g: [-17.6, 7.4], a: [-7.6, 13.6], s: 190, o: [17.4, 15], oe: 1, fg: 1, r: 8 },
    { h: [0, 12.6], n: [9.6, 20], b: -0.6, f: [3, 0], g: [-17, 6], a: [-7, 14], s: 194, o: [17, 16.6], oe: 1, fg: 1, r: 6 }, { h: [0, 12.2], n: [9.8, 19.4], b: -0.8, f: [3, 0], g: [-17, 5], a: [-7.4, 13.8], s: 190, o: [17, 15.4], oe: 1, fg: 1, r: 8 }], [
    { h: [-2, 7.6], n: [1.6, 16], b: -0.8, f: [8, 0], g: [-7, 0], a: [-9, 15], s: 196, o: [11, 17.4], oe: 1, fg: 1, r: -4 }, { h: [-1, 7], n: [-1, 15.4], b: 0.4, f: [8.6, 0], g: [-6.6, 0], a: [-10, 18], s: 186, o: [10, 13.6], oe: 1, fg: 1, r: 6 },
    { h: [-2.4, 7.4], n: [2.4, 15.4], b: -1.2, f: [8, 0], g: [-7.4, 0], a: [-8, 13], s: 204, o: [12, 20], oe: 1, fg: 1, r: -8 }, { h: [-1.4, 7.4], n: [0, 15.8], b: 0, f: [8.4, 0], g: [-7, 0], a: [-10, 16.6], s: 190, o: [10.6, 15], oe: 1, fg: 1, r: 2 }]);
  // the blade goes into the ice, both hands on it, one knee down: you are the anchor
  clip('ic_plant', [90, 130, 600], { contact: 1, snap: [0.4, 0, 0], fast: 0.05 }, null, [
    { h: [-2, 11], n: [0, 20.4], b: 0.6, f: [6, 0], g: [-6, 0], a: [8, 24], s: -90, o: [8, 26], of: 1, r: 4 }, { h: [-4, 5.4], n: [3.4, 14], b: -1.8, f: [4, 0], g: [-10, 0], a: [9, 9.4], s: -92, l: 9, o: [9, 11.4], of: 1, r: -22 }, { h: [-4, 5.8], n: [3, 14.8], b: -1.4, f: [4, 0], g: [-10, 0], a: [9, 9.8], s: -92, l: 9, o: [9, 11.8], of: 1, r: -8 }]);
  // driven backwards, all your weight on it
  clip('ic_brace', [110, 110], { loop: true, fast: 0.04 }, null, [
    { h: [-6, 6.4], n: [3, 13.6], b: -1.2, f: [5, 0], g: [-13, 0], a: [10, 10], s: -72, l: 10, o: [9.4, 12.4], of: 1, r: -4 }, { h: [-6.6, 6], n: [2.6, 13], b: -1.4, f: [5, 0], g: [-13.6, 0], a: [10, 9.6], s: -74, l: 10, o: [9.4, 12], of: 1, r: -8 }]);
  // hands on a sword that stands in the ice, the rest of you flies out from it, boots first; and the same seen from its end
  clip('ic_pole', [80, 80], { loop: true, fast: 0.03 }, null, [
    { h: [3, 13], n: [-6, 14.6], b: 0.8, f: [15, 14], g: [13.4, 10.4], a: [-11, 11], l: 0, in: 1, s: 205, o: [-11, 13.4], of: 1, r: 20 }, { h: [3, 12.6], n: [-6, 14.4], b: 0.4, f: [15.4, 13], g: [13, 11.6], a: [-11, 11], l: 0, in: 1, s: 205, o: [-11, 13.4], of: 1, r: 16 }]);
  clip('ic_poleb', [90], { fast: 0.03 }, null, [{ h: [0, 11], n: [-2, 18], b: -1.6, f: [4, 8], g: [-1, 6], a: [-5, 11], l: 0, in: 1, s: 205, o: [-5, 13], of: 1, r: -10, y: 90 }]);
  // flat: on your back; on your belly with a hand out; and the same, pulling back
  clip('ic_back', [700, 700], { loop: true, fast: 0.08 }, null, [
    { h: [-2, 2.4], n: [-11, 3.4], b: -0.4, f: [8, 0], g: [6, 5], k: [1, 1], a: [-14, 1.4], s: 178, o: [-4, 1.4], oe: 1, fg: 1, r: 70 }, { h: [-2, 2.6], n: [-11, 3.8], b: -0.7, f: [8, 0], g: [6, 5], k: [1, 1], a: [-14, 1.4], s: 178, o: [-4, 1.4], oe: 1, fg: 1, r: 66 }]);
  clip('ic_belly', [260, 260, 260, 260], { loop: true, fast: 0.12 }, [
    { h: [-6, 4], n: [6, 7.6], b: -1.6, f: [-17, 0], g: [-14, 1], a: [13, 1.4], l: 0, o: [15, 1.4], of: 1, oe: 1, fg: 1, r: 4 }, { h: [-6, 4.2], n: [5.4, 7], b: -2, f: [-15, 0], g: [-17, 0], a: [12, 1.4], l: 0, o: [13, 1.4], of: 1, oe: 1, fg: 1, r: -20 }, { h: [-6, 4], n: [6, 7.4], b: -1.6, f: [-17, 0], g: [-14, 1], a: [14, 1.4], l: 0, o: [12, 1.4], of: 1, oe: 1, fg: 1, r: -8 }, { h: [-6, 4.2], n: [5.4, 7], b: -2, f: [-15, 0], g: [-17, 0], a: [12, 1.4], l: 0, o: [14, 1.4], of: 1, oe: 1, fg: 1, r: -20 }], [
    { h: [-6, 3], n: [5, 5.4], b: -1, f: [-16, 0], g: [-13, 1], a: [11, 1.6], l: 0, in: 1, s: 200, o: [14, 1.6], of: 1, oe: 1, r: 12 }, { h: [-6, 3.4], n: [4.4, 5.8], b: -1.4, f: [-13, 0], g: [-16, 0], a: [13, 1.6], l: 0, in: 1, s: 200, o: [11, 1.6], of: 1, oe: 1, r: 8 }, { h: [-6, 3], n: [5, 5.4], b: -1, f: [-16, 0], g: [-13, 1], a: [13, 1.6], l: 0, in: 1, s: 200, o: [12, 1.6], of: 1, oe: 1, r: 12 }, { h: [-6, 3.4], n: [4.4, 5.8], b: -1.4, f: [-13, 0], g: [-16, 0], a: [11, 1.6], l: 0, in: 1, s: 200, o: [14, 1.6], of: 1, oe: 1, r: 8 }]);
  clip('ic_knock', [160, 160], { fast: 0.06 }, null, [
    { h: [-2, 2.4], n: [-11, 3.8], b: -0.7, f: [8, 0], g: [6, 5], k: [1, 1], a: [-14, 1.4], s: 178, o: [-2, 13], oe: 1, r: 60 }, { h: [-2, 2.4], n: [-11, 3.8], b: -0.7, f: [8, 0], g: [6, 5], k: [1, 1], a: [-14, 1.4], s: 178, o: [2, 0.6], oe: 1, r: 60 }]);
  // he goes through the ice: the arms fly up, then only they hold him; then nothing
  clip('ic_through', [90, 200, 260], { fast: 0.05 }, [
    { h: [0, 14], n: [1, 25.6], b: 1, f: [4, 0], g: [-4, 0], a: [13, 30], e: 1, l: 0, o: [-12, 31], oe: 1, fg: 1, r: -30 }, { h: [0, 14], n: [0, 25], b: 0.8, f: [2, 0], g: [-2, 0], a: [16, 21], e: 1, l: 0, o: [-15, 21.6], oe: 1, fg: 1, r: 10 }, { h: [0, 14], n: [0, 25], b: 0.4, f: [2, 0], g: [-2, 0], a: [9, 37], e: 1, l: 0, o: [-6, 39], oe: 1, fg: 1, r: 34 }]);
  // he spins on the points of his blades, arms bound to him by his own scarf
  clip('ic_top', [36, 36, 36, 36, 36, 36, 36, 36], { loop: true, fast: 0.02 }, [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { var c = M.cos(i * PI / 4), n = M.sin(i * PI / 4); return { h: [0.6 * c, 16.4], n: [-1.4 * c, 28], b: 0.3 * c, f: [1.4 * c, 0], g: [-1.4 * c, 0], a: [4 * c, 17], l: 0, o: [-4 * c + n, 20], of: n >= 0 ? 1 : 0, y: i * 45, r: 6 * c }; }));
  // his blades are in the ice to the boot: he pulls one leg, then the other
  clip('ic_stuck', [130, 130], { loop: true, fast: 0.05 }, [
    { h: [-1, 11.4], n: [5, 20.4], b: -2, f: [6, 0], g: [-6, 0], a: [9, 8], s: -30, o: [6, 7], of: 1, fg: 1, r: -40 }, { h: [1, 12], n: [2, 22], b: -1.4, f: [6, 0], g: [-6, 0], a: [-7, 14], s: 200, o: [-8, 13], fg: 1, r: -26 }]);
  // your open hand on his mask, no hurry
  clip('ic_palm', [220, 160, 400], { contact: 1, snap: [0.2, 0, 0], fast: 0.08 }, null, [
    { h: [-1, 11], n: [1, 20], f: [5, 0], g: [-5, 0], a: [-6, 9], s: 206, o: [8, 21], of: 1, fg: 1, r: 8 }, { h: [1, 10.8], n: [4, 19.6], b: -0.3, f: [7, 0], g: [-7, 0], a: [-6, 9], s: 206, o: [16, 25], of: 1, fg: 1, r: 14 }, { h: [2, 10.6], n: [6, 19], b: -0.6, f: [8, 0], g: [-8, 0], a: [-6, 9], s: 206, o: [18, 23], of: 1, fg: 1, r: 8 }]);

  // ================================================================ what is drawn on the ice. x world, y rows under the floor's row
  var fill = K.fill;
  function seg(g, c, x0, y0, x1, y1, w, w1) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i, q; if (w1 === undefined) w1 = w; for (i = 0; i <= n; i++) { q = w + (w1 - w) * i / n; fill(g, c, x0 + (x1 - x0) * i / n - q / 2, y0 + (y1 - y0) * i / n - q / 2, q, q); } }
  Y.seg = seg;
  // a flat shape with torn edges, row by row
  function shape(g, c, pts, sd) {
    var a = 1e9, b = -1e9, i, y, x0, x1, p, q, u, n = pts.length, v = R.Grit.beat() % 3; for (i = 0; i < n; i++) { a = M.min(a, pts[i][1]); b = M.max(b, pts[i][1]); }
    for (y = M.floor(a); y < b; y++) { x0 = 1e9; x1 = -1e9; for (i = 0; i < n; i++) { p = pts[i]; q = pts[(i + 1) % n]; if (p[1] <= y + 0.5 === q[1] <= y + 0.5) continue; u = p[0] + (q[0] - p[0]) * (y + 0.5 - p[1]) / (q[1] - p[1]); x0 = M.min(x0, u); x1 = M.max(x1, u); } if (x1 > x0) { x0 -= K.h(y >> 1, v, sd || 1) * 2; x1 += K.h(y >> 1, v + 5, sd || 1) * 2; fill(g, c, x0, y, x1 - x0, 1); } }
  }
  Y.shape = shape;
  // a crack: from x0 to x1, k 0..1 how far it has come, w how wide it gapes in its middle. dy: how it runs over the depth of the floe
  Y.crack = function (S, x0, x1, dy, w) { var q = { x0: x0, x1: x1, dy: dy || 0, w: w || 2, k: 0, s: M.random() * 90 | 0 }; S.fx.back.push(function (g, ox, fy) { crack(g, ox, fy, q); }); return q; };
  function crack(g, ox, fy, q) {
    if (q.k <= 0) return; var L = q.x1 - q.x0, n = M.max(4, M.round(M.sqrt(L * L + q.dy * q.dy) / 7)), i, u, x, y, X, Z, w, m = tone(); x = q.x0; y = 0;
    for (i = 1; i <= n * q.k; i++) { u = i / n; X = q.x0 + L * u + (K.h(i, q.s, 41) - 0.5) * 6; Z = q.dy * u + (K.h(i, q.s, 42) - 0.5) * 11 * M.sin(u * PI); w = 1.4 + q.w * M.sin(M.min(1, u * 0.9 + 0.1) * PI); if (w > 3) seg(g, m[3], x - ox, fy + y + 1.6, X - ox, fy + Z + 1.6, w); seg(g, INK, x - ox, fy + y, X - ox, fy + Z, w);
      if (K.h(i, q.s, 43) > 0.55) seg(g, INK, X - ox, fy + Z, X - ox + (K.h(i, q.s, 44) - 0.4) * 22, fy + Z + (K.h(i, q.s, 45) - 0.5) * 24, 1.6, 0.8); x = X; y = Z; }
  }
  // open water. { x, e }: the ice ends at x and everything on the side e of it is black; { x, r }: a hole
  function water(g, ox, fy, q, S) {
    var r, y, w, v = R.Grit.beat() % 3, m = tone(), t = R.Engine.time, k = q.k === undefined ? 1 : q.k, i, x; if (k <= 0) return; if (!q.r) { S.o.edge = null; if (R.IceRoom && R.IceRoom.cuts) return; }      // the place cuts the floe there by itself;      // no swell where the rim is gone, no old cracks over the water
    if (q.r) { for (y = -q.r * 0.34; y < q.r * 0.34; y++) { w = M.sqrt(M.max(0, 1 - M.pow(y / (q.r * 0.34), 2))) * q.r * k; w += (K.h((y + 40) >> 1, 3, 51) - 0.5) * 7; if (w > 2) { fill(g, INK, q.x - ox - w, fy + y, w * 2, 1); if (y < 0) fill(g, m[3], q.x - ox - w, fy + y - 2, 3 + 4 * K.h(y + 40 >> 1, v, 52), 1); } } }
    else for (y = -70, i = R.IceRoom && R.IceRoom.back ? R.IceRoom.back(S.o, q.x - q.e * 4) - 3 : -50, r = R.IceRoom && R.IceRoom.front ? R.IceRoom.front(S.o, q.x - q.e * 4) + 24 : 50; y < 180; y += 2) { x = q.x + (K.h((y + 70) >> 3, 5, 53) - 0.5) * 12 + (K.h((y + 70) >> 1, 6, 53) - 0.5) * 3 - y * 0.12 * q.e; x -= ox; if (y < i) continue; fill(g, INK, q.e > 0 ? x : x - 260, fy + y, 260, 2); if (y > r) continue; w = 2 + 2 * K.h(y >> 1, v, 54); fill(g, m[3], q.e > 0 ? x : x - w, fy + y, w, 2); }
    if (!q.r) for (i = 0; i < 7; i++) { x = q.x + q.e * (12 + K.h(i, 1, 55) * 80 + M.sin(t * 0.9 + i) * 5); fill(g, m[i % 3 ? 2 : 4], x - ox, fy - 30 + i * 14, 6 + 10 * K.h(i, v, 56), 1); }
  }
  // a plate of ice, r wide, turned by a, u up. It is as thick as a hand
  Y.corner = function (i) { var a = (i + (K.h(i % 6, 4, 57) - 0.5) * 0.6) / 6 * 2 * PI, r = 0.84 + 0.3 * K.h(i % 6, 1, 57); return [M.cos(a) * r, M.sin(a) * r]; };      // six sharp corners, never a round one
  Y.plate = function (g, X, Z, r, a, flat) { var p = [], q = [], i, c = M.cos(a), n = M.sin(a), x, y, m = tone(); flat = flat === undefined ? 0.34 : flat; for (i = 0; i < 6; i++) { x = Y.corner(i); y = x[1] * r * flat; x = x[0] * r; p.push([X + x * c - y * n, Z + x * n + y * c]); q.push([X + x * c - y * n - n * 1.5, Z + x * n + y * c + 5]); } shape(g, INK, q.map(function (e) { return [e[0], e[1] + 1.5]; }), 3); shape(g, m[3], q, 4); shape(g, INK, p.map(function (e) { return [e[0], e[1] + 1]; }), 3); shape(g, m[6], p, 5); for (i = 0; i < 5; i++) { x = (K.h(i, 2, 58) - 0.5) * r * 1.3; y = (K.h(i, 3, 58) - 0.5) * r * flat; seg(g, i & 1 ? m[4] : m[2], X + x * c - y * n, Z + x * n + y * c, X + (x + 9) * c - y * n, Z + (x + 9) * n + y * c, 1); } };
  // a sword as a thing: its hilt at x y, the blade goes out along a
  Y.sword = function (g, x, y, a, l) { var u = M.cos(a), w = M.sin(a); l = l || 25; seg(g, INK, x - u * 8, y - w * 8, x + u * (l + 1), y + w * (l + 1), 3.4); seg(g, P7.bone[5], x, y, x + u * l, y + w * l, 1.4); seg(g, P7.wood[4], x - u * 7, y - w * 7, x - u, y - w, 1.8); seg(g, P7.bone[4], x + w * 2.6, y - u * 2.6, x - w * 2.6, y + u * 2.6, 1.6); };
  // his scarf, pulled tight or not
  Y.scarf = function (g, x0, y0, x1, y1, sag, t) { var n = M.max(6, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)) / 2)), i, u, z, j; for (j = 0; j < 2; j++) for (i = 0; i <= n; i++) { u = i / n; z = M.sin(u * PI); fill(g, j ? RED[(i >> 2) % 4] : INK, x0 + (x1 - x0) * u - 1 - !j, y0 + (y1 - y0) * u + z * sag + M.sin(u * 9 - t * 26) * z * 1.6 - 1 - !j, j ? 3 : 5, j ? 3 : 5); } };
  function star(g, x, y, d, t, sd) { var rnd = function (i, j) { return K.h(i, j, 71); }, dash = seg, BONE = P7.bone[5]; var i, a, l, r, w, u = t / 0.2, q; for (i = 0; i < 9; i++) { q = rnd(i, sd); a = (i - 4) * (0.16 + 0.09 * q) + (i & 1 ? 0.12 : -0.1); r = 3 + (10 + 34 * q) * u; l = (i & 1 ? 12 : 22 + 26 * q) * M.min(1, t / 0.035) * (1 - u) * (1 - 0.13 * M.abs(i - 4)); if (l < 3) continue; for (w = 0; w < l; w += 2) { q = 4.5 * (1 - w / l) * (1 - u * 0.7) + 0.6; dash(g, INK, x + d * M.cos(a) * (r + w), y + M.sin(a) * (r + w), x + d * M.cos(a) * (r + w + 1), y + M.sin(a) * (r + w + 1), q); if (q > 2.6) dash(g, BONE, x + d * M.cos(a) * (r + w), y + M.sin(a) * (r + w), x + d * M.cos(a) * (r + w + 1), y + M.sin(a) * (r + w + 1), q - 2.2); } } }
  // every blow that lands: a black mark thrown out of the point of it, a held breath, a jolt
  function land(c, S, d) { var L = c.L, t0 = S.st.clock, x = L.x - d * 5, y = L.y - 20, k = S.kit; H.land(c, S, d); if (S.finish) return; S.fx.front.push(function (g, ox, fy, t) { var u = t - t0; if (u >= 0 && u < 0.2) star(g, x - ox, fy + y, d, u, 5); }); k.hold(0.09); k.punch(0.12); k.shake(4.5); s('hit', 0.6, 0.9); }
  function warp(a) { return a - 0.34 * M.sin(2 * a); }      // on a circle: slow at its sides, fast where one is before the other
  Y.hand = function (a, i) { var q = G7.stateOf(a); return q && q.P ? { x: a.x + (a.flip ? -1 : 1) * q.P[i], y: a.y - q.P[i + 1] } : { x: a.x, y: a.y - 20 }; };      // 11 the sword hand, 16 the other, 2 the neck

  // ================================================================ sliding
  Y.chips = chips; Y.song = song;
  function chips(S, x, n, d, y) { var k = S.kit; S.st.fx.burst('shard', x, y || -2, n, { dir: d ? (d > 0 ? -0.7 : PI + 0.7) : -PI / 2, spread: d ? 1.1 : 2.6, speed: 1.5, colors: [21, 22, 23, 23] }); k.spark(x, -2, n >> 1, d ? (d > 0 ? -0.5 : PI + 0.5) : -PI / 2, 1.4, 190, 23, 21); }
  function song(p, v) { s('string', (p || 1) * 0.35, (v || 1) * 0.6); s('crack', p || 1, v || 1); s('big_bell', (p || 1) * 0.55, (v || 1) * 0.35); }      // a sheet of ice that cracks sings
  function out(k) { var I = R.IceRoom; return I && I.OUT ? I.OUT(k) : [{ S: 36, G: -18, F: -18 }[k], { S: 5, G: -21, F: 16 }[k]]; }
  // two scratches that every pair of feet leaves behind while the floe goes away under it: this is where it is seen which way a kind slides
  function trail(S, a, w, x0) { var q = { a: a, x: x0 === undefined ? a.x : x0, y: 0, k: 1 }; S.fx.back.push(function (g, ox, fy) { if (q.k <= 0) return; var i, x1 = a.x - ox, X = x1 + (q.x - ox - x1) * q.k, Z = q.y * q.k; for (i = -1; i < 2; i += 2) seg(g, INK, X + i * w, fy + Z + 2 + i, x1 + i * w, fy + 2 + i, 0.8, 2.2); }); return q; }
  // the slide that ends every blow. kk: the kind that landed; dl: how much further the one who was hit goes
  function* slide(S, kk, t, A, L, dl, still) {
    var k = S.kit, o = S.o, w = out(kk), T = [trail(S, A, 4), trail(S, L, 5)], i, n = M.max(4, M.round(t / 0.06)); if (R.IceRoom && R.IceRoom.slide) R.IceRoom.slide(S);
    if (!still) near(S, 1.25, (A.x + L.x) / 2 + w[0]); if (o.cracks && !still) o.cracks.push(L.x); s('dash', 0.55, 0.7); s('draw', 0.7, 0.6); k.go(A, A.x + w[0], t, k.eOut); k.go(L, L.x + w[0] + (dl || 0), t, k.eOut); T.forEach(function (q) { tw(q, 'y', -w[1], t, 'out'); });
    for (i = 0; i < n; i++) { if (i < n * 0.7) { chips(S, A.x, 3, w[0]); chips(S, L.x, 4, w[0]); } if (i % 2 === 0) s('whoosh_f', 1.7 - i * 0.05, 0.22); yield t / n; } T.forEach(function (q) { tw(q, 'k', 0, 0.3, 'in'); });
  }
  // how far apart they are to end; the floe takes both with it
  function gap(A, L, d, w) { return d * (w || 64) - (L.x - A.x); }
  function thud(S, x, v) { var k = S.kit; k.ring(x, 1, 34 + 30 * v, 0.24, 0.34, INK, 4); k.shake(2 + 3 * v); k.kick(0, 4 + 4 * v); s('land', 0.6, 1); song(0.8, 0.8 * v); chips(S, x, 8 + 10 * v | 0, 0); }

  // ================================================================ into the water
  Y.state = function (S) { if (!S.ic || S.ic.o !== S.o || S.ic.S !== S) S.ic = { S: S, o: S.o, open: [], e: 0, x: 0, wet: false }; return S.ic; };
  Y.back = function (S, g, ox, fy) { var q = S.ic, i; if (q) for (i = 0; i < q.open.length; i++) water(g, ox, fy, q.open[i], S); };
  Y.splash = function (S, x, v) { var k = S.kit; if (v > 0.6) { S.o.splashX = x; S.o.splash = 1; } k.ring(x, 2, 30 + 30 * v, 0.26, 0.6, P7.bone[5], 3); k.ring(x, 3, 16 + 16 * v, 0.26, 0.45, P7.bone[4], 2); S.st.fx.burst('shard', x, -2, 14 + 22 * v | 0, { dir: -PI / 2, spread: 1.1, speed: 2 + v, colors: [22, 23, 23, 21] }); s('splash', 0.75 - v * 0.25, 1); s('water_rise', 0.6, 0.6 * v); };
  // the pair goes out to the rim in the way of kind kk, wherever they are now. Returns the world x where the ice ends there; e: the side it is on
  function rim(S, kk) {
    var o = S.o, a = LAST[kk].slice(), e = kk === 'S' ? 1 : -1, I = R.IceRoom;
    o.next = a; if (I && I.slide) I.slide(S); else o.at = a; return I && I.rim ? I.rim(o, e) : 180 + e * 116;
  }
  // he sinks out of the picture; black water, and it closes. The body stays hidden after the move: the settling that the stage does next is taken over
  function* under(S, x, e, v) {
    var k = S.kit, P = S.P, V = S.V, q = Y.state(S), z = S.settle; q.e = e; q.x = q.x || x; q.wet = true; k.halt(V); V.airborne = false; V.land = ''; V.trail = 0; V.sink = true; V.y = M.max(V.y, 2); k.lift(V, 62, 0.34, k.eIn); Y.splash(S, V.x, v || 1); k.shake(5); k.kick(0, 8); yield 0.32; V.hidden = true; k.hit.hush(0.8, 0.3); s('silence', 1, 1); yield 0.3;
    S.settle = function* () { S.settle = z; V.hidden = true; V.y = 0; P.free = V.free = true; k.cam.zf = 1.05; k.cam.hold = (P.x + V.x) / 2; var st = S.st, b = st.behind; if (!q.keep) { q.keep = true; st.behind = function (g, ox, fy) { if (b) b(g, ox, fy); if (S.ic === q && !q.own) Y.back(S, g, ox, fy); }; } };
  }
  // any blow that ends the fight without a last blow of its own (the ties): the slide simply does not stop
  function* over(S, kk) { var k = S.kit, P = S.P, V = S.V, e = kk === 'S' ? 1 : -1, x = rim(S, kk), t; P.free = V.free = true; near(S, 1, x - e * 40); t = trail(S, V, 5); s('dash', 0.5); if (e < 0) S.st.top = 'r'; k.play(V, 'skid'); V.flip = e > 0; k.go(P, x - e * 46, 0.7, k.eOut); k.play(P, 'ic_ride'); P.flip = e < 0; k.go(V, x + e * 16, 0.55, k.eLin); for (var i = 0; i < 9; i++) { chips(S, V.x, 4, e); yield 0.06; } t.k = 0; yield* under(S, x, e, 0.8); }

  function add(cell, id, who, flags, fn) {
    F.add('ice', cell, id, who, flags, function* (c, A, L, d, S) { S.fx.back.push(function (g, ox, fy) { Y.back(S, g, ox, fy); }); Y.state(S); yield* fn(c, A, L, d, S, cell[0]); if (!c.done) land(c, S, d); if (S.finish && c.won !== 'r' && !S.ic.wet) yield* over(S, cell[0]); });
  }

  // ================================================================ STRIKE against his FEINT

  // Your sword stands in the ice. You go round it twice: the first time you take his point with you, the second time he gets both boots
  add('S', 'pole', 'p', 'h', function* (c, A, L, d, S, kk) {
    var k = S.kit, x, q = { a: PI, on: false }, i, n, u;
    near(S, 1.15); k.play(A, 'tell_S', 0.16, 0, 2); k.play(L, 'ic_ride'); k.go(L, L.x + d * 16, 0.18, k.eOut); s('draw', 1.4, 0.5); yield 0.18; k.cut(L, 'thrust', 0.24); k.go(L, A.x + d * 56, 0.24, k.eIn); s('dash', 1.2); k.cut(A, 'ic_plant', 0.12); yield 0.13;
    x = A.x + d * 12; chips(S, x, 16, 0); song(1.2, 0.8); k.shake(3); k.hold(0.05); yield 0.06;
    q.on = true; S.fx.back.push(function (g, ox, fy) { if (q.on) { Y.sword(g, x - ox, fy - 17, PI / 2, 17); for (var j = 0; j < 40; j++) { u = q.a - j * 0.11; if (u < PI) break; fill(g, INK, x - ox + M.cos(u) * 33 * d, fy + 1 + M.sin(u) * 8, 3 - j * 0.05, 1.4); } } });
    function put(a) { var co = M.cos(a), si = M.sin(a); q.a = a; A.x = A.px = x + d * co * 14.5; A.y = -5 + si * 5; A.flip = co * d < 0; S.st.top = si > -0.2 ? 'p' : 'r'; n = M.abs(co) < 0.45 ? 'ic_poleb' : 'ic_pole'; if (A.anim !== n) k.play(A, n); }
    k.halt(A); for (i = 0; i <= 13; i++) { put(PI + 2 * PI * i / 13); if (i === 6) { H.clang(S, L.x - d * 24, -20, 0.8, rad(d, -0.8)); s('clash_f', 0.9); k.play(L, 'sway', 0.4, 0, 1); k.go(L, L.x + d * 4, 0.2); } if (i % 4 === 0) { s('whoosh_s', 0.8 + i * 0.05, 0.6); chips(S, x, 3, 0); } yield 0.028; }
    k.play(L, 'tell_G', 0.2, 0, 1); for (i = 0; i <= 8; i++) { put(PI + PI * i / 8); if (i === 4) k.go(L, x + d * 50, 0.08); yield 0.022; } put(2 * PI);
    land(c, S, d); k.ring(L.x - d * 8, -22, 30, 1, 0.2, 23, 4); s('shove', 0.7); s('hit', 0.7); k.play(L, 'flung', 0.34); k.hop(L, L.x + d * 24, 16, 0.24); near(S, 1); yield 0.1; k.play(A, 'land', 0.2); k.lift(A, 0, 0.12, k.eIn); A.flip = d < 0; yield 0.14; H.ground(L, k); H.ground(A, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 0.7); q.on = false; k.play(A, 'ic_ride'); k.go(A, x, 0.1); yield 0.02;
    k.play(L, 'slam', 0.5, 2, 4); yield* slide(S, kk, 0.6, A, L, gap(A, L, d, 70)); k.play(L, 'rise', 0.2); yield 0.16;
  });

  // You do not hit him. You hit the ice, and it runs to him, opens under one skate, and lets the other cut finish it
  add('S', 'lightning', 'p', '', function* (c, A, L, d, S, kk) {
    var k = S.kit, q, x, r;
    near(S, 1.05); k.play(L, 'ic_ride'); L.flip = d > 0; k.go(L, L.x - d * 10, 0.3, k.eIO); k.play(A, 'press', 0.2, 0, 1); s('draw', 0.6, 0.5); yield 0.26; k.cut(A, 'strike', 0.1); k.play(L, 'tell_F', 0.16, 0, 3); yield 0.1;
    x = A.x + d * 26; q = Y.crack(S, x, L.x + d * 130, 4, 2); r = Y.crack(S, x, x - d * 60, -30, 1); k.hold(0.08); k.kick(0, 7); k.shake(4); chips(S, x, 18, d); song(0.7, 1); tw(q, 'k', (L.x - x) * d / ((L.x - x) * d + 130), 0.12, 'lin'); tw(r, 'k', 1, 0.2); yield 0.14;
    k.halt(L); tw(q, 'w', 11, 0.12, 'out'); L.sink = true; k.play(L, 'ic_stuck'); k.lift(L, 9, 0.1, k.eIn); s('crack', 0.6, 1); s('plash', 0.6, 0.9); chips(S, L.x, 8, 0); near(S, 1.25, L.x - d * 18); yield 0.3; tw(q, 'k', 1, 0.24, 'lin'); s('crack', 0.45, 0.8);      // one leg is gone to the knee
    k.play(A, 'slide', 0.3, 0, 2); k.go(A, L.x - d * 37, 0.24, k.eLin); A.skid = 0.2; s('dash', 0.8); yield 0.2; k.cut(A, 'slash2', 0.07); yield 0.07; k.slash(L.x - d * 8, -26, 34, rad(d, -1), d, 9, 1, 1); land(c, S, d); L.sink = false; s('cut_big', 1); near(S, 1);
    k.play(L, 'launch', 0.4, 0, 4); k.hop(L, L.x + d * 36, 34, 0.4); Y.splash(S, L.x, 0.2); yield 0.4; H.ground(L, k); k.play(L, 'crouchland', 0.7, 1, 4); thud(S, L.x, 0.5); k.play(A, 'ic_ride'); tw(q, 'w', 1, 0.5); yield* slide(S, kk, 0.55, A, L, gap(A, L, d, 68)); q.k = 1; yield 0.06;
  });

  // ================================================================ GUARD against his STRIKE

  // He comes with everything he has. Your blade ploughs a furrow, and holds. Now he is a gate on a hinge: once round, and let go
  add('G', 'hinge', 'p', 'h', function* (c, A, L, d, S, kk) {
    var k = S.kit, x0, q = { on: true, a: 0 }, i, a, co, si, y, x;
    near(S, 1); k.play(A, 'tell_G', 0.2, 0, 2); k.play(L, 'ic_ride'); k.go(L, L.x + d * 34, 0.3, k.eOut); s('draw', 0.7, 0.7); yield 0.3; k.go(L, A.x + d * 42, 0.26, k.eIn); L.trail = 0.3; s('dash', 0.6); s('whoosh_f', 0.6); k.play(A, 'ic_plant', 0.1, 0, 1); yield 0.06; k.cut(L, 'strike', 0.2); yield 0.2;
    x0 = A.x + d * 12; k.play(A, 'ic_brace'); H.clang(S, A.x + d * 20, -26, 1.2); s('clash_g', 0.55); s('clang', 0.6); k.play(L, 'lock'); S.fx.back.push(function (g, ox, fy) { if (q.on) { seg(g, INK, x0 - ox, fy + 2, A.x + d * 12 - ox, fy + 2, 1, 5); seg(g, tone()[3], x0 - ox, fy + 5, A.x + d * 12 - ox, fy + 5, 1); } }); near(S, 1.3);
    k.go(A, A.x - d * 30, 0.34, k.eOut); k.go(L, L.x - d * 30, 0.34, k.eOut); for (i = 0; i < 7; i++) { chips(S, A.x + d * 12, 6, d); s('crack', 1.5 - i * 0.08, 0.4); yield 0.05; }      // the furrow
    k.halt(A); k.halt(L); s('lock', 0.5, 1); k.hold(0.08); k.shake(3); near(S, 1.1); x = A.x + d * 6; S.st.top = 'r'; k.play(L, 'ic_ride');
    for (i = 0; i <= 18; i++) { a = warp(2 * PI * M.pow(i / 18, 0.85)); co = M.cos(a); si = M.sin(a); L.x = L.px = x + d * co * (38 + 14 * M.sin(i / 18 * PI)); L.y = si * 17; L.flip = si * d > 0 ? false : true; if (d < 0) L.flip = !L.flip; L.flip = (si > 0 ? -1 : 1) * d < 0; S.st.top = si > 0 ? 'r' : 'p'; if (i === 9) A.flip = !A.flip; if (i % 3 === 0) { chips(S, L.x, 4, 0); s('whoosh_s', 0.7 + i * 0.04, 0.6); k.ring(x, 1, 38, 0.18, 0.4, INK, 2); } yield 0.026; }      // round
    A.flip = d < 0; S.st.top = 'p'; L.y = 0; L.flip = d > 0; k.cut(A, 'bigboot', 0.05); yield 0.05; land(c, S, d); k.ring(L.x - d * 6, -24, 28, 1, 0.2, 23, 4); s('shove', 0.6); s('door_burst', 1.3, 0.4); near(S, 1); k.play(L, 'ic_top'); q.on = false; yield 0.12; k.play(A, 'ic_ride');
    yield* slide(S, kk, 0.6, A, L, gap(A, L, d, 82)); k.play(A, 'stand'); k.play(L, 'crouchland', 0.24, 1, 3); k.shake(1); yield 0.2;
  });

  // He jumps at you with both blades. You are not there, and they go in to the boot. Then you take your time: one open hand on the mask
  add('G', 'nailed', 'p', '', function* (c, A, L, d, S, kk) {
    var k = S.kit, x = L.x, i, q, r;
    near(S, 1.05); k.play(A, 'tell_G', 0.2, 0, 2); k.play(L, 'leap', 0.12); L.trail = 0.4; s('leap', 0.6); k.hop(L, A.x + d * 8, 62, 0.46); yield 0.16; k.play(L, 'air', 0.2, 0, 1); yield 0.14; k.play(A, 'ic_back'); A.skid = 0.2; k.go(A, A.x - d * 34, 0.3, k.eOut); s('dash', 1.4, 0.6); chips(S, A.x, 6, -d); yield 0.16;
    H.ground(L, k); k.play(L, 'ic_stuck'); L.sink = true; L.y = 4; x = L.x; q = Y.crack(S, x, x + d * 66, 14, 1); r = Y.crack(S, x, x - d * 40, -20, 1); q.k = r.k = 1; k.hold(0.1); thud(S, x, 1); s('guard_break', 0.5); chips(S, x - 8, 10, 0); chips(S, x + 8, 10, 0); near(S, 1.4, x - d * 14); yield 0.16;
    for (i = 0; i < 3; i++) { s('yank', 0.7 + i * 0.12, 0.6); s('crack', 1.6, 0.3); L.hurt = 0.08; k.go(L, x + (i & 1 ? 2 : -2), 0.08); chips(S, x, 3, 0); if (i === 0) k.play(A, 'rise', 0.3); if (i === 1) { k.play(A, 'stand'); k.go(A, x - d * 37, 0.34, k.eIO); } yield 0.16; } k.go(L, x, 0.05); L.flip = d > 0;      // it does not give them back
    s('silence', 1, 0.7); k.play(L, 'lookhands7', 0.2, 0, 0); k.play(A, 'ic_palm', 0.34, 0, 1); yield 0.36; s('tick', 0.6, 0.9); yield 0.14; k.play(A, 'ic_palm', 0.1, 1, 2); land(c, S, d); k.play(L, 'bentback', 0.18, 0, 1); near(S, 1.05); yield 0.18; L.sink = false; L.y = 0; song(1.1, 0.9); chips(S, x, 14, d); k.play(L, 'slam', 0.3, 0, 2); k.go(L, x + d * 18, 0.2); yield 0.16; thud(S, L.x, 0.8); k.play(L, 'slam', 0.5, 2, 4); k.play(A, 'ic_ride');
    yield* slide(S, kk, 0.55, A, L, gap(A, L, d, 66)); k.play(L, 'kneel', 0.16); yield 0.12;
  });

  // ================================================================ FEINT against his GUARD

  // Under his guard and past him, with the end of his scarf in your hand. One pull, and he is a top
  add('F', 'top', 'p', 'h', function* (c, A, L, d, S, kk) {
    var k = S.kit, x, q = { on: false, sag: 8, w: 0 }, i, p, w;
    near(S, 1.1); k.play(A, 'tell_S', 0.2, 0, 3); k.play(L, 'guard', 0.3, 0, 2); s('draw', 0.8, 0.5); yield 0.2; x = L.x; k.play(A, 'slide', 0.46, 0, 3); k.go(A, x + d * 48, 0.4, k.eLin); A.skid = 0.36; s('dash', 1.2); S.st.top = 'p'; k.lift(A, 15, 0.14, k.eOut); A.airborne = false; for (i = 0; i < 6; i++) { if (i === 4) k.lift(A, 0, 0.14, k.eIn); chips(S, A.x, 4, -d); if (i === 3) { q.on = true; s('bow', 1.2, 0.5); s('yank', 1.4, 0.5); } yield 0.06; }
    S.fx.front.push(function (g, ox, fy, t) { if (!q.on) return; p = Y.hand(A, 16); w = Y.hand(L, 2); Y.scarf(g, p.x - ox, fy + p.y, w.x - ox, fy + w.y + 2, q.sag, t); });
    A.flip = d > 0; k.play(A, 'catch', 0.14, 0, 1); tw(q, 'sag', 0, 0.14); k.play(L, 'guard', 0.1, 2, 3); yield 0.14; k.hold(0.06); s('string', 0.7, 0.9); near(S, 1.35, x + d * 12); k.play(L, 'caught', 0.12, 0, 1); yield 0.12;      // tight
    k.play(A, 'sprint'); S.st.top = 'p'; k.go(A, x - d * 44, 0.3, k.eIn); k.lift(A, 13, 0.14, k.eOut); A.skid = 0.3; s('whoosh_s', 1.2); near(S, 1); yield 0.15; k.lift(A, 0, 0.14, k.eIn); land(c, S, d); S.o.spin = 0.8; L.flip = d > 0; k.play(L, 'ic_top'); s('yank', 0.7); chips(S, x, 12, 0); yield 0.18; q.sag = 14; q.on = false; A.flip = d < 0;
    S.fx.back.push(function (g, ox, fy, t) { var j, a, r; if (q.w > 0) for (j = 0; j < 46; j++) { a = j * 0.42 - t * 16; r = 6 + j * 0.62 * q.w; fill(g, INK, L.x - ox + M.cos(a) * r, fy + 2 + M.sin(a) * r * 0.26, 2, 1); } });      // his points write it into the ice
    S.fx.front.push(function (g, ox, fy, t) { if (q.w > 0) for (var j = 0; j < 30; j++) { var a = j * 0.3 - t * 22; fill(g, RED[j & 3], L.x - ox + M.cos(a) * (8 + j * 0.8) - 1, fy - 40 + j * 0.3 + M.sin(a) * 4, 3, 3 - j * 0.05); } });
    tw(q, 'w', 1, 0.3); k.play(A, 'ic_ride'); for (i = 0; i < 4; i++) { s('whoosh_f', 1.4 - i * 0.1, 0.5); s('draw', 1.8 - i * 0.15, 0.3); chips(S, L.x, 5, 0); yield 0.09; } yield* slide(S, kk, 0.55, A, L, gap(A, L, d, 66)); q.w = 0; k.play(L, 'stagger', 0.34); L.flip = d > 0; k.shake(1); yield 0.3;
  });

  // Once round him with your point in the ice. He guards every side but the one below. You knock, and the lid turns over
  add('F', 'lid', 'p', '', function* (c, A, L, d, S, kk) {
    var k = S.kit, x, q = { a: PI, on: 1, t: 0, y: 0, hole: 0 }, i, a, co, si, r = 31, rx = 44;
    near(S, 1.05); k.play(L, 'guard', 0.3, 0, 2); x = L.x; k.play(A, 'ic_ride'); k.go(A, x - d * rx, 0.18, k.eLin); yield 0.18; chips(S, A.x, 6, 0);
    S.fx.back.push(function (g, ox, fy) { var j, n, u, w, m = tone(); if (!q.on) return; if (q.hole > 0) { u = [0, 1, 2, 3, 4, 5].map(function (i) { var z = Y.corner(i); return [x - ox + z[0] * 36, fy + 1 + z[1] * 13]; }); shape(g, m[3], u.map(function (z) { return [z[0], z[1] - 2]; }), 7); shape(g, INK, u, 7); } else for (j = 0; j < 6; j++) { n = cl((q.a - PI) / (2 * PI) * 6 - j, 0, 1); if (n <= 0) break; u = Y.corner(j + 3); w = Y.corner(j + 4); if (d < 0) { u = Y.corner(j); w = Y.corner(j + 1); } seg(g, m[3], x - ox + u[0] * 33, fy + 3 + u[1] * 12, x - ox + (u[0] + (w[0] - u[0]) * n) * 33, fy + 3 + (u[1] + (w[1] - u[1]) * n) * 12, 2); seg(g, INK, x - ox + u[0] * 33, fy + 1 + u[1] * 12, x - ox + (u[0] + (w[0] - u[0]) * n) * 33, fy + 1 + (u[1] + (w[1] - u[1]) * n) * 12, 2.4); } if (q.hole > 0 && q.t !== 9) Y.plate(g, x - ox + d * M.sin(q.t) * 9, fy + 1 - M.abs(M.sin(q.t)) * 20 + q.y, 31, d * q.t); });
    for (i = 0; i <= 26; i++) { a = PI + 2 * PI * i / 26; co = M.cos(a); si = M.sin(a); q.a = a; A.x = A.px = x + d * co * rx; A.y = si * 13; A.flip = si * d < 0 ? d < 0 : d > 0; S.st.top = si > 0 ? 'p' : 'r'; if (i === 9 || i === 22) { L.flip = !L.flip; k.play(L, 'guard', 0.1, 0, 1); s('tick', 0.8, 0.6); } if (i % 3 === 0) { s('draw', 1.2 + i * 0.03, 0.4); chips(S, A.x, 3, 0); } yield 0.03; }
    A.y = 0; A.flip = d < 0; L.flip = d > 0; k.play(A, 'stand'); k.go(A, x - d * 58, 0.24); k.play(L, 'guard', 0.2, 0, 0); s('silence', 1, 0.8); near(S, 1.2, x - d * 22); yield 0.26; k.play(A, 'axe', 0.12, 1, 2); yield 0.12; s('tick', 0.5, 1); s('crack', 1.3, 0.7); yield 0.12;
    q.hole = 1; L.sink = true; k.play(L, 'ic_through', 0.24, 0, 1); k.lift(L, 26, 0.18, k.eIn); tw(q, 't', 1.45, 0.2, 'in'); Y.splash(S, x, 0.5); s('water_rise', 1.2, 0.7); near(S, 1); yield 0.2; k.halt(L); tw(q, 't', PI, 0.16, 'in'); yield 0.1; land(c, S, d); L.y = 26; k.play(L, 'ic_through', 0.2, 1, 1); s('stone', 0.6); song(0.7, 1); k.shake(4); k.kick(0, 8); chips(S, x, 18, 0); yield 0.16;      // it comes over and lies on his head
    k.play(L, 'launch', 0.36, 0, 4); L.sink = false; k.hop(L, x + d * 20, 30, 0.34); q.y = 0; Y.splash(S, x, 0.5); yield 0.34; H.ground(L, k); k.play(L, 'crouchland', 0.6, 1, 3); thud(S, L.x, 0.4); q.hole = 0; q.a = 3 * PI; k.play(A, 'ic_ride'); yield* slide(S, kk, 0.5, A, L, gap(A, L, d, 66)); yield 0.05;
  });

  // ================================================================ the same from both (either may win it)

  // Two blades lock at full speed, and neither can stop: they turn round each other, faster, until one lets go
  add('SS', 'waltz', 'x', '', function* (c, A, L, d, S, kk) {
    var k = S.kit, m = (A.x + L.x) / 2, i, a, n = 34, u, r, q = { r: 0 };
    near(S, 1); [A, L].forEach(function (z, j) { k.play(z, 'tell_S', 0.24, 0, 3); k.go(z, m + (j ? 1 : -1) * d * 62, 0.24, k.eOut); }); s('draw', 0.8, 0.5); yield 0.26; k.cut(A, 'strike', 0.16); k.cut(L, 'strike', 0.16); k.go(A, m - d * 25, 0.16, k.eIn); k.go(L, m + d * 25, 0.16, k.eIn); s('dash', 0.8); A.trail = L.trail = 0.14; yield 0.16;
    H.clang(S, m, -30, 1.2); s('clash_s', 0.7); k.play(A, 'lock'); k.play(L, 'lock'); k.halt(A); k.halt(L); S.fx.back.push(function (g, ox, fy, t) { for (var j = 0; j < 70 && q.r; j++) { var w = j / 70 * 2 * PI; if (K.h(j, R.Grit.beat() % 3, 61) < 0.8) { fill(g, INK, m - ox + M.cos(w) * 24, fy + 2 + M.sin(w) * 8, 3, 1); if (q.r > 1) fill(g, INK, m - ox + M.cos(w) * 31, fy + 2 + M.sin(w) * 11, 2, 1); } } }); near(S, 1.25, m); S.o.spin = 0.9; A.free = L.free = true;
    for (i = 0; i <= n; i++) { u = i / n; a = warp(6 * PI * u * u); r = 25 + 7 * u; A.x = A.px = m - d * M.cos(a) * r; L.x = L.px = m + d * M.cos(a) * r; A.y = M.sin(a) * 13; L.y = -A.y; A.flip = A.x > L.x; L.flip = !A.flip; S.st.top = (A.y > 0) === (A === S.P) ? 'p' : 'r'; q.r = a > 2 * PI ? 2 : 1; if (i % 4 === 0) { k.spark(m, -30, 5, -PI / 2, 5, 170, 23, 22); s('clash_g', 0.7 + u * 0.8, 0.4); chips(S, A.x, 3, 0); chips(S, L.x, 3, 0); s('whoosh_s', 0.7 + u * 0.7, 0.5); } yield 0.034; }
    A.y = L.y = 0; A.free = L.free = false; A.flip = d < 0; L.flip = d > 0; S.st.top = A === S.P ? 'p' : 'r'; k.cut(A, 'slash2', 0.05); near(S, 1); yield 0.05; k.arc(A, 1, 36, 1); land(c, S, d); s('cut_big', 0.9); k.play(L, 'ic_top'); if (L === S.P) k.play(L, 'whirl');
    yield* slide(S, kk, 0.6, A, L, gap(A, L, d, 74)); k.play(L, 'crouchland', 0.24, 1, 3); k.play(A, A === S.P ? 'ic_ride' : 'land', 0.2); yield 0.2;
  });

  // Nobody moves. The floe leans, and brings the two of them together, standing. One finger is enough
  add('GG', 'drift', 'x', '', function* (c, A, L, d, S, kk) {
    var k = S.kit, m = (A.x + L.x) / 2, i, t;
    near(S, 1.05, m); k.play(A, 'guard', 0.3, 0, 1); k.play(L, 'guard', 0.3, 0, 1); yield 0.3; s('silence', 1, 1); yield 0.16; song(0.45, 0.6); k.shake(1); t = [trail(S, A, 4), trail(S, L, 4)]; k.go(A, m - d * 17, 1.05, k.eIn); k.go(L, m + d * 17, 1.05, k.eIn); near(S, 1.6, m); k.cam.fast = 1.6; for (i = 0; i < 7; i++) { s('draw', 0.4 + i * 0.03, 0.22); if (i === 3) s('crack', 0.4, 0.5); yield 0.15; }
    s('clang', 1.4, 0.4); k.hold(0.05); k.shake(1); k.spark(m, -24, 4, -PI / 2, 2, 90, 23, 22); s('silence', 1, 1); yield 0.3;      // tick. Two masks, a hand apart
    k.play(A, A === S.P ? 'ic_palm' : 'pushaside', 0.12, 0, 1); yield 0.12; land(c, S, d); s('shove', 0.8); k.play(L, 'guard', 0.1, 1, 1); near(S, 1); k.cam.fast = 8; k.go(L, L.x + d * 30, 0.2, k.eLin); t[0].k = t[1].k = 0; yield 0.18; k.play(L, 'swept', 0.12); L.y = -5; yield 0.1; k.lift(L, 0, 0.06, k.eIn); k.play(L, 'slam', 0.4, 1, 4); thud(S, L.x, 0.7); k.play(A, 'stand');
    yield* slide(S, kk, 0.55, A, L, gap(A, L, d, 76)); k.play(L, 'rise', 0.2); yield 0.18;
  });

  // Both of you had the same idea: down, and under the other. Sole against sole, turning like the needle of a compass, and one of you stretches his legs
  add('FF', 'needle', 'x', '', function* (c, A, L, d, S, kk) {
    var k = S.kit, m = (A.x + L.x) / 2, i, a, u, n = 20, D = 32;
    near(S, 1.05, m); k.play(A, 'tell_F', 0.18, 0, 3); k.play(L, 'tell_F', 0.18, 0, 3); yield 0.18; k.play(A, 'slide', 0.22, 0, 2); k.play(L, 'slide', 0.22, 0, 2); k.go(A, m - d * D, 0.22, k.eLin); k.go(L, m + d * D, 0.22, k.eLin); s('dash', 1.2); s('draw', 1.2, 0.5); for (i = 0; i < 4; i++) { chips(S, A.x, 3, -d); chips(S, L.x, 3, d); yield 0.055; }
    k.halt(A); k.halt(L); k.hold(0.07); s('hit', 1.4, 0.7); s('stone', 1.2, 0.7); k.ring(m, -6, 24, 1, 0.16, 23, 3); k.shake(2.6); chips(S, m, 12, 0); near(S, 1.1, m); S.o.spin = 0.7; k.play(A, 'slide', 0.1, 2, 2); k.play(L, 'slide', 0.1, 2, 2); yield 0.12; A.free = L.free = true;
    S.fx.back.push(function (g, ox, fy) { for (var j = 0; j < 80; j++) { u = j / 80 * 2 * PI; if (K.h(j, R.Grit.beat() % 3, 62) < 0.75) fill(g, INK, m - ox + M.cos(u) * 44, fy + 3 + M.sin(u) * 13, 3, 1); } });
    for (i = 0; i <= n; i++) { a = warp(4 * PI * i / n); A.x = A.px = m - d * M.cos(a) * D; L.x = L.px = m + d * M.cos(a) * D; A.y = M.sin(a) * 16; L.y = -A.y; A.flip = A.x > L.x; L.flip = !A.flip; S.st.top = (A.y > 0) === (A === S.P) ? 'p' : 'r'; if (i % 3 === 0) { s('whoosh_f', 0.9 + i * 0.03, 0.5); chips(S, L.x, 3, 0); } yield 0.03; }
    A.y = L.y = 0; A.flip = d < 0; L.flip = d > 0; A.free = L.free = false; S.st.top = A === S.P ? 'p' : 'r'; near(S, 1); k.cut(A, 'kickoff', 0.001); k.cut(A, 'kick', 0.06); yield 0.06; land(c, S, d); s('door_burst', 1.5, 0.4); k.play(L, 'tumble', 0.5, 0, 3); k.play(A, 'land', 0.3);
    yield* slide(S, kk, 0.6, A, L, gap(A, L, d, 72)); k.play(L, 'crouchland', 0.2, 2, 4); yield 0.16;
  });

  // ================================================================ THE LAST BLOW

  // Strike: you cut off the end of the floe, and he is on it. It stands up like a ship, and he goes down along it
  add('S', 'slab', 'p', 'hz', function* (c, A, L, d, S, kk) {
    var k = S.kit, x, e = 1, X, q = { a: 0, on: false, k: 1, s: 0, down: 0 }, i, n = 70, st = Y.state(S), r;
    near(S, 1.1); k.play(A, 'tell_S', 0.18, 0, 2); k.play(L, 'ic_ride'); yield 0.18; k.cut(L, 'thrust', 0.12); k.go(L, A.x + d * 46, 0.12, k.eIn); yield 0.1; k.cut(A, 'slash2', 0.06); yield 0.06; H.clang(S, A.x + d * 24, -28, 1); s('clash_s', 0.8); X = rim(S, kk); P(S); near(S, 1, X - 58); k.play(L, 'skid'); k.play(A, 'ic_ride'); r = trail(S, L, 5); k.go(L, X - 22, 0.5, k.eOut); k.go(A, X - 118, 0.5, k.eOut); s('dash', 0.6); for (i = 0; i < 8; i++) { chips(S, L.x, 5, 1); yield 0.06; } r.k = 0; k.play(L, 'sway', 0.3, 0, 3); s('plash', 1.2, 0.6); yield 0.16;      // his heels are over the water. He does not fall
    x = X - n; k.play(A, 'leap', 0.1); s('leap', 0.7); k.hop(A, x - 20, 50, 0.44); yield 0.2; k.pose(A, 'tell_S', 3); k.play(L, 'guard', 0.12, 0, 1); k.ts(0.35); yield 0.05; k.ts(1); k.cut(A, 'strike', 0.12); yield 0.13; H.ground(A, k); k.play(A, 'ic_plant', 0.2, 1, 2); k.hold(0.14); k.shake(6); k.kick(0, 12); song(0.5, 1); s('final_blow', 0.6, 0.7); chips(S, x, 34, 0);
    st.x = x; st.open.push({ x: x, e: e }); q.on = true;
    S.fx.back.push(function (g, ox, fy) {                               // the end of the floe, on its own: it leans out about its far third, and the broken side of it comes up out of the water
      if (!q.on) return; var co = M.cos(q.a), si = M.sin(q.a), px = x + 6 + n * 0.66, m = tone(), v = R.Grit.beat() % 3, j, a, b, top, w, z = 15;
      function T(u, h) { return [px + u * co - ox + q.s, fy + q.down + u * si * 0.8 + h * (1 - 0.45 * si)]; } function low(r) { return [r[0] - si * 7, r[1] + z]; }
      top = [T(-n * 0.66, -36), T(-n * 0.2, -40), T(n * 0.16, -30), T(n * 0.3, -6), T(n * 0.34, 4), T(n * 0.2, 24), T(-n * 0.2, 38), T(-n * 0.7, 42), T(-n * 0.6, 16), T(-n * 0.7, -8)];
      shape(g, INK, top.map(function (r) { r = low(r); return [r[0], r[1] + 2]; }), 3); shape(g, m[2], top.map(low), 4);
      for (j = 0; j < 17; j++) { a = T(-n * 0.7 + j * 4.6, 42 - 4 * M.max(0, j - 8)); fill(g, m[1 + (K.h(j, 1, 64) * 3 | 0)], a[0] - 2, a[1], 4, z); fill(g, INK, a[0] + 2, a[1], 1, z); }
      for (j = 0; j < 15; j++) { a = T(-n * 0.68, -36 + j * 5.4); w = z + si * 34 * (0.6 + 0.4 * K.h(j, 2, 64)); b = 5 + 3 * K.h(j, 3, 64); fill(g, INK, a[0] - 4, a[1], b + 1, w); fill(g, m[K.h(j, v, 65) > 0.8 ? 1 : 2 + (j % 3)], a[0] - 3, a[1] + 1, b - 1, w - 3); }      // the broken side, towards you
      shape(g, INK, top.map(function (r) { return [r[0], r[1] + 1]; }), 5); shape(g, m[6], top, 5); for (j = 0; j < 12; j++) { w = -30 + K.h(j, 4, 64) * 62; a = T(-n * 0.6 + K.h(j, 5, 64) * n * 0.6, w); b = T(-n * 0.6 + K.h(j, 5, 64) * n * 0.6 + 13, w + 2); seg(g, m[j & 1 ? 4 : 2], a[0], a[1], b[0], b[1], 1); }
    });
    yield 0.2; k.play(L, 'lookhands7', 0.3, 0, 0); s('silence', 1, 1); q.s = 0; tw(q, 's', 6, 0.5); yield 0.34; L.flip = false; land(c, S, d); L.flip = true; k.play(L, 'ic_belly'); s('stone', 0.35, 1); s('tide', 0.6, 0.8); s('water_rise', 0.5, 0.8); tw(q, 'a', 0.95, 0.75, 'in'); r = 0; L.sink = false;      // up it goes
    for (i = 0; i < 15; i++) { r = i / 15; L.x = L.px = x + 6 + n * (0.66 + (0.06 + 0.26 * r * r) * M.cos(q.a)) + q.s; L.y = n * (0.06 + 0.26 * r * r) * M.sin(q.a) * 0.8; if (i % 3 === 0) { s('draw', 0.6 + r * 0.4, 0.5); chips(S, L.x - 14, 4, 1); k.shake(1.4); } yield 0.05; }
    tw(q, 'down', 74, 0.5, 'in'); yield* under(S, x, e, 1.3); q.on = false; k.play(A, 'stand'); yield 0.1;
  });
  function P(S) { S.P.free = S.V.free = true; }

  // Guard: he pushes you over the whole floe. At the rim you stop. He does not
  add('G', 'brink', 'p', 'hz', function* (c, A, L, d, S, kk) {
    var k = S.kit, e = -1, X, x0, q = { on: true }, i, T = 0.95;
    near(S, 1); k.play(A, 'tell_G', 0.24, 0, 2); k.play(L, 'ic_ride'); k.go(L, L.x + d * 40, 0.3, k.eOut); s('draw', 0.6, 0.7); yield 0.32; k.go(L, A.x + d * 42, 0.24, k.eIn); L.trail = 0.3; s('dash', 0.5); yield 0.04; k.cut(L, 'strike', 0.2); k.play(A, 'ic_plant', 0.14, 0, 1); yield 0.2;
    k.play(A, 'ic_brace'); k.play(L, 'lock'); H.clang(S, A.x + d * 20, -28, 1.3); s('clash_g', 0.45); s('clang', 0.5); x0 = A.x + d * 13; S.fx.back.push(function (g, ox, fy) { if (q.on) { seg(g, INK, x0 - ox, fy + 2, A.x + d * 13 - ox, fy + 2, 1, 6); seg(g, tone()[3], x0 - ox, fy + 6, A.x + d * 13 - ox, fy + 6, 1); } }); X = rim(S, kk); P(S);
    if (X - A.x > -30) X = A.x - 60; near(S, 1.3, A.x + 14); k.cam.fast = 12; k.go(A, X + 9, T, k.eLin); k.go(L, X + 47, T, k.eLin); for (i = 0; i < 16; i++) { k.cam.hold = A.x + 10; if (i === 9) k.cam.zf = 1.05; chips(S, A.x + 12, 7, 1); if (i % 2 === 0) { s('crack', 1.6 - i * 0.05, 0.5); s('draw', 0.5 + i * 0.03, 0.4); k.shake(1.5); } yield T / 16; }
    k.halt(A); A.x = X + 9; k.play(A, 'ic_plant', 0.2, 1, 1); s('lock', 0.4, 1); song(0.8, 1); k.hold(0.16); s('silence', 1, 0.8); near(S, 1.05, X); chips(S, X, 14, -1); s('plash', 1.3, 0.6);      // one heel over the water
    S.st.top = 'r'; k.play(L, 'air', 0.2, 0, 1); k.hop(L, X - 40, 44, 0.62); L.flip = true; yield 0.18; k.play(L, 'flung'); yield 0.14; k.cut(A, 'uppercut', 0.05); yield 0.05; land(c, S, -d); L.flip = true; k.play(L, 'flung'); k.hop(L, X - 48, 30, 0.44); s('whoosh_s', 0.5); s('final_blow', 0.7, 0.7); near(S, 1, X - 16); yield 0.44;
    Y.state(S).x = X; yield* under(S, X, e, 1.2); q.on = false; A.flip = true; k.play(A, 'stand'); yield 0.1;
  });

  // Feint: under him, and then you only lie there. He does not know why. The ice tells him
  add('F', 'lie', 'p', 'hz', function* (c, A, L, d, S, kk) {
    var k = S.kit, X, x, i, q = [], st = Y.state(S), h;
    near(S, 1.05); k.play(A, 'tell_S', 0.2, 0, 3); k.play(L, 'guard', 0.24, 0, 2); yield 0.22; X = rim(S, kk); P(S); x = X + 36; near(S, 1, X + 66); k.play(A, 'slide', 0.5, 0, 2); A.skid = 0.4; A.flip = false; S.st.top = 'r'; k.go(L, x, 0.62, k.eIO); k.go(A, X + 96, 0.56, k.eOut); s('dash', 1.1); s('draw', 0.8, 0.5); for (i = 0; i < 9; i++) { chips(S, A.x, 4, -1); if (i === 4) { L.flip = false; k.play(L, 'ic_ride'); } yield 0.06; }
    A.flip = true; k.play(A, 'ic_back'); yield 0.1; k.halt(L); L.x = x; L.flip = false; k.play(L, 'press', 0.3, 0, 2); near(S, 1.2, X + 64); s('swing', 0.5, 0.5); yield 0.32;      // the saw goes up, over you, in both his hands
    [[62, 18, 2], [-40, -26, 2], [30, 34, 2], [26, -34, 2]].forEach(function (w) { h = Y.crack(S, x, x + w[0], w[1], w[2]); q.push(h); });
    s('crack', 1.4, 0.6); q[0].k = 0.4; yield 0.2; s('crack', 1.1, 0.7); tw(q[1], 'k', 1, 0.2); yield 0.12; k.play(L, 'ic_seesit', 0.5, 0, 1); s('silence', 1, 1); yield 0.36; tw(q[2], 'k', 1, 0.14); tw(q[3], 'k', 1, 0.14); song(0.9, 0.7); yield 0.24; k.play(A, 'ic_knock', 0.3, 0, 1); yield 0.2; s('tick', 0.6, 1); yield 0.16;      // you knock, once
    st.x = X + 60; st.open.push({ x: st.x, e: -1 }); q.forEach(function (z) { z.k = 0; }); song(0.5, 1); land(c, S, -1); L.flip = false; L.sink = true; k.play(L, 'ic_through', 0.5, 0, 2); k.halt(L); k.shake(6); k.kick(0, 12); chips(S, x, 30, 0); s('final_blow', 0.6, 0.7); near(S, 1, X + 60);
    S.fx.back.push(function (g, ox, fy, t) { var u = t - q.t0, j; for (j = 0; j < 4; j++) Y.plate(g, x - 26 + j * 19 - ox + (j - 1.5) * u * 26, fy - 14 + K.h(j, 1, 66) * 34 + u * u * 30, 12 + 6 * K.h(j, 2, 66), (j & 1 ? 1 : -1) * M.min(1.2, u * 2.4)); }); q.t0 = S.st.clock;
    k.lift(L, 24, 0.14, k.eIn); yield 0.26; yield* under(S, st.x, -1, 1.1); k.play(A, 'rise', 0.4); yield 0.3; k.play(A, 'stand');
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
