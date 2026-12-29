// SHOW ME MY RIVAL 2.0 - the Liar read from his body: a body that tells three stories at once, and the red thread that knows which is true.
//   His hips and his sword are what they are everywhere (src/watch/watch_body.js). Here his front foot has a story of its own, in three shapes that differ in kind and not in length:
//     STRIKE  drawn back, the heel up, only the toes touch     GUARD  stamped flat under him, a ring of dust stays round it     FEINT  slid far out, the leg lies on the ground, the toes point up
//   So has his sword:   STRIKE  high up and back over his head     GUARD  upright before his face     FEINT  its point on the ground before him, with a scratch where it stands
//   What is tied to his foot never rises above his ankle: it lies on the ground behind it
//   B.drive(body)  B.show(V, b, t)  how far each story has gone      B.at(S, part) -> [x, y] in the world, where the red is tied
//   B.draw(g, S, ox, fy, q)   his front leg and the red. q: { part: where it is, from, u: 0..1 on its way there, k: 0..1 how plain it is, taut: 0..1 pulled tight, down: 0..1 fallen to the ground, line: he is only the thread (room VII) }
(function (R) {
  'use strict';
  var G = R.Rig7, W = R.Watch, X = R.LiarWatch, M = Math, B = X.body = {}, KS = W.KS, RED = R.Pal.R7.cloth, INK = R.Soot.INK, BONE = R.Soot.WHITE, NONE = { S: 0, G: 0, F: 0 };
  // from between his feet; the third: how much of his hips' way it goes with them
  var FOOT = { S: [-1, 6.4, 0.8], G: [8.4, 0, 0.5], F: [28, 0, 0.2] };
  // his hands from the base of his neck, and the blade: what takes the place of src/watch/watch_body.js here
  var ARMS = { S: { a: [-1.4, 13], s: 118, o: [1.4, 11.4] }, G: { a: [10.6, -1.4], s: 90, o: [9, -4.4] }, F: { a: [11, -1], s: -63.4, o: [9.6, 1.4] } };
  B.drive = function (body) {
    var D = G.BODY[body], old; W.drive(body); if (D.lied) return; D.lied = true; old = D.live;
    D.live = function (P, s, a) {
      var q = a.lie, i, j, v, k, c, L, w, u, x, y, z; old.call(this, P, s, a); if (!q || a.clip !== 'rk_watch') return; c = a.watch && a.watch.c !== undefined ? a.watch.c : 1;
      if (a.cock) P[20] += a.cock * c;      // his head on one side
      x = D.scale ? D.scale[0] : 1; y = D.scale ? D.scale[1] : 1; L = G.posesOf(a.who, 'rk_watch'); w = a.watch.sword;
      for (j = 0; j < 3; j++) { k = KS[j]; v = FOOT[k]; u = q[k] * c; if (u) { P[5] += (v[0] * x + (P[0] - L[0][0]) * v[2] - P[5]) * u; P[6] += (v[1] * y - P[6]) * u; } }
      for (j = 0; j < 3; j++) { k = KS[j]; u = w[k] * c; if (!u) continue; v = ARMS[k]; z = L[5 + j]; P[11] += (L[0][2] + v.a[0] * x - z[11]) * u; P[12] += (L[0][3] + v.a[1] * y - z[12]) * u; P[16] += (L[0][2] + v.o[0] * x - z[16]) * u; P[17] += (L[0][3] + v.o[1] * y - z[17]) * u; P[14] += (v.s - (z[14] - (k === 'F' ? 360 : 0))) * u; }
    };
  };
  // A piece of the red that has been cut off him flies away and falls. mark = B.piece(x, y, d); mark(g, ox, fy) draws it, true while it is there
  B.piece = function (x, y, d) {
    var t0 = R.Engine.time; return function (g, ox, fy) {
      var t = R.Engine.time - t0, i, l = [], X0 = x + d * (70 * t - 26 * t * t), Y0 = y - 62 * t + 110 * t * t, a = t * 7; if (t > 0.9 || t < 0) return false; open(x); for (i = -5; i <= 5; i++) l.push([X0 + M.cos(a) * i * 1.6, M.min(-1, Y0 + M.sin(a) * i * 1.1 + M.sin(i * 0.8 + t * 20) * 1.6)]);
      brush(l, function (u) { return 4.4 - M.abs(u - 0.5) * 3; }, { t: t, f: 14, dry: 0.1 }); lay(g, ox, fy); return true;
    };
  };
  // The part he lied with: struck out, bone on ink, two strokes. u: 0..1 how far
  B.liar = function (g, S, ox, fy, part, u) {
    var p = B.at(S, part), s = part === 'sword' ? 11 : 10, i, v; if (part === 'foot') p = [p[0], p[1] - 1]; if (part === 'sword') p = blade(pose(S), 15); open(p[0]); for (i = 0; i < 2; i++) { v = M.min(1, M.max(0, u * 2 - i)); if (v > 0.05) brush([[p[0] - s * (i ? -1 : 1), p[1] - s * 0.9], [p[0] + s * (i ? -1 : 1) * (2 * v - 1), p[1] + s * 0.9 * (2 * v - 1)]], function (z) { return 4.6 - z * 1.8; }, { c: BONE, c2: R.Soot.BONE, dry: 0.12, edge: 1.4 }); } lay(g, ox, fy);
  };
  function one(k, u) { var r = { S: 0, G: 0, F: 0 }; r[k] = u; return r; }
  B.still = function (V) { if (V.watch) { V.watch.hip = NONE; V.watch.sword = NONE; } V.lie = NONE; if (V.watch) V.watch.way = 2; };      // 2: at rest he holds the blade level and high, clear of the foot
  B.show = function (V, b, t) { var u = X.at(b, t); V.watch.hip = one(b.say.hip, u.hip * (b.say.hip === 'G' ? 1.42 : 1.15)); V.watch.sword = one(b.say.sword, u.sword); V.lie = one(b.say.foot, u.foot); V.watch.amp = 1; };
  // his own points: the pose the rig stands in now
  function pose(S) { var a = S.V, P = G.stateOf(a).P, d = a.flip ? -1 : 1, K = G.solve(P, G.BODY[a.who]); return { P: P, d: d, a: a, s: K.s, L: K.L, kn: [K.kn[0], K.kn[1]], at: function (i) { return [a.x + d * P[i], a.y - P[i + 1]]; } }; }
  function blade(q, l) { var a = q.s * M.PI / 180, p = q.at(11); return [p[0] + M.cos(a) * q.d * l, p[1] - M.sin(a) * l]; }
  B.at = function (S, part) { var q = pose(S), p; if (part === 'sword') return blade(q, 13); if (part === 'foot') { p = q.at(5); return [p[0] + q.d * 1.5, p[1] - 2.6]; } p = q.at(0); return [p[0] - q.d, p[1] - 1]; };
  function RC(g, c, x, y, w, h) { R.D.rect(g, M.round(x), M.round(y), w, h, c); }
  function seg(g, c, x0, y0, x1, y1, w) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i; for (i = 0; i <= n; i++) RC(g, c, x0 + (x1 - x0) * i / n - w / 2, y0 + (y1 - y0) * i / n - w / 2, w, w); }
  B.seg = seg;

  // ------------------------------------------------------------------ the sheet all of this is painted on: two pixels a unit, as fine as the bodies, then laid over the picture row by row
  var BW = 480, BH = 330, buf = new Uint8Array(BW * BH), bx0, by0, bx1, by1, ox0 = 0, oy0 = -125;
  function open(x) { ox0 = M.floor(x) - 120; bx0 = by0 = 9999; bx1 = by1 = -1; }
  function dot(x, y, c) { x = M.round((x - ox0) * 2); y = M.round((y - oy0) * 2); if (x < 0 || y < 0 || x >= BW || y >= BH) return; buf[y * BW + x] = c; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  function lay(g, ox, fy) {
    var x, y, o, c, e, l = M.round((ox0 - ox) * 2) / 2, t = fy + oy0, was = -1; if (bx1 < 0) return;
    for (y = by0; y <= by1; y++) for (x = bx0, o = y * BW + x; x <= bx1; x++, o++) { c = buf[o]; if (!c) continue; e = x; do { buf[o++] = 0; e++; } while (e <= bx1 && buf[o] === c); o--; if (c !== was) { g.fillStyle = R.Pal.hex[c]; was = c; } g.fillRect(l + x / 2, t + y / 2, (e - x) / 2, 0.5); x = e - 1; }
  }
  function hash(a, b) { var h = M.imul(a * 374761393 + b * 668265263 | 0, 1274126177); h ^= h >>> 15; return ((M.imul(h, 2246822519) >>> 8) & 255) / 255; }
  // One stroke of a brush along the points l ([x, y] ..), w(u) wide. o: { c: its tone, or null for the red cloth that turns over as it runs; f: how fast; dry: how much hair is missing; torn: its end is in two pieces; edge: how thick the ink round it }
  function brush(l, w, o) {
    var i, j, n = l.length, len = 0, d = [0], z, u, s, x, y, nx, ny, a, b, q, k, W2, tw, c, step, t = o.t || 0, edge = o.edge === undefined ? 1 : o.edge; for (i = 1; i < n; i++) { x = l[i][0] - l[i - 1][0]; y = l[i][1] - l[i - 1][1]; len += M.sqrt(x * x + y * y); d.push(len); } if (len < 0.3) return; step = 0.42;
    for (z = o.halo ? -1 : 0; z < 2; z++) for (s = 0, i = 1; s <= len; s += step) {
      while (i < n - 1 && d[i] < s) i++; a = l[i - 1]; b = l[i]; q = (s - d[i - 1]) / M.max(0.01, d[i] - d[i - 1]); x = a[0] + (b[0] - a[0]) * q; y = a[1] + (b[1] - a[1]) * q; nx = b[1] - a[1]; ny = a[0] - b[0]; k = M.sqrt(nx * nx + ny * ny) || 1; nx /= k; ny /= k; u = s / len; tw = o.c ? 1 : M.sin(s * 0.19 - t * (o.f || 6) + (o.p || 0));
      W2 = w(u) * (o.c ? 1 : 0.62 + 0.38 * M.abs(tw)) / 2; k = z < 0 ? W2 + edge + 1.2 : z ? W2 : W2 + edge;
      for (j = -k; j <= k; j += 0.45) {
        q = j / (W2 + 0.01); if (o.torn && u > 0.8 && M.abs(q + 0.1) < (u - 0.8) * 2.2) continue;
        if (z < 0) c = BONE; else if (!z) c = INK; else { c = hash(M.round(q * 5) + 9, M.floor(s / 2.6) + (o.p || 0) * 7 | 0); if (c < (o.dry || 0) * (0.35 + u * u * 1.6)) continue; if (o.c) c = c > 0.86 && o.c2 ? o.c2 : o.c; else c = tw > -0.45 ? c > 0.92 ? RED[3] : q < -0.7 && c < 0.5 ? RED[5] : RED[4] : c > 0.85 ? RED[2] : RED[3]; }
        dot(x + nx * j, y + ny * j, c);
      }
    }
  }
  function flat(w) { return function () { return w; }; }
  function curve(a, b, m, n) { var l = [], i, v, u; for (i = 0; i <= n; i++) { u = i / n; v = 1 - u; l.push([v * v * a[0] + 2 * v * u * m[0] + u * u * b[0], v * v * a[1] + 2 * v * u * m[1] + u * u * b[1]]); } return l; }

  // ------------------------------------------------------------------ the leg stands out from his black coat: bandaged from the knee down
  function leg(S, red) {
    var q = pose(S), d = q.d, l = S.V.lie || NONE, c = red ? RED[4] : BONE, c2 = red ? RED[3] : R.Soot.BONE, up = M.min(1, l.S * 1.1), out = l.F, f = q.at(5), k = [q.a.x + d * q.kn[0], q.a.y - q.kn[1]], a = [f[0] - d * 0.4, f[1] - 3.2], h, i, n, u, x, y, nx, ny;
    function mix(p, z, v) { return [p[0] + (z[0] - p[0]) * v, p[1] + (z[1] - p[1]) * v]; }
    if (l.G > 0.3) { n = 9 + 6 * M.min(1, l.G); for (i = 0; i < 20; i++) { u = i / 20 * 6.283; x = f[0] + d * 2 + M.cos(u) * n; y = 1.4 + M.sin(u) * 3.6; if (i % 5 === 4) continue; brush([[x, y], [x - M.sin(u) * 4.4, y + M.cos(u) * 1.2]], flat(1.6), { c: BONE, edge: 0.8 }); } for (i = -1; i < 2; i += 2) for (u = 0; u < 2; u++) brush([[f[0] + d * 2 + i * (n - 1), -u * 2], [f[0] + d * 2 + i * (n + 4 - u * 2), -3 - u * 3.4]], function (v) { return 2.4 * (1 - v * 0.7); }, { c: BONE, edge: 0.8 }); }      // the dust it threw up stands round it
    if (out > 0.15) { h = q.at(0); x = q.a.x + d * 4; for (i = 0; i < 2; i++) brush([[f[0] - d * 2, 3 + i * 2.2], [f[0] + (x - f[0]) * out * (1 - i * 0.25), 3.2 + i * 2.2]], function (v) { return 1.8 * (1 - v * 0.7); }, { c: i ? BONE : INK, edge: i ? 0.6 : 0, dry: 0.2 }); k = mix(k, [f[0] - d * 14, -4.4], M.min(1, out)); if (out > 0.5) brush([[h[0], h[1] + 1], k], flat(6), { c: INK, edge: 0 }); }      // the furrow; and the thigh goes down to the ground
    if (red && out < 0.5) { u = M.max(0.42, M.min(0.85, (-6.6 - k[1]) / M.max(0.1, a[1] - k[1]))); h = mix(k, a, u); brush([k, h], function (v) { return 5.4 - v * 0.4; }, { c: BONE, c2: R.Soot.BONE }); brush([h, a], function (v) { return 5.4 - v * 0.8; }, { c: c, c2: c2 }); } else brush([k, a], function (v) { return 5.4 - v * 1.2; }, { c: c, c2: c2 });      // the red never climbs to his knee: there it would be taken for the sash
    // the foot itself: hanging from the ankle on its toes, flat and broad, or on its heel with the toes up
    h = mix(mix([f[0] - d * 3.4, f[1] - 1.4], [f[0] - d * 2.6, f[1] - 3.4], up), [f[0] - d * 0.6, f[1] - 1.6], out); x = mix(mix([f[0] + d * (7.4 + 2 * l.G), f[1] - 1], [f[0] + d * 1.6, -0.6], up), [f[0] + d * 3.6, f[1] - 9.4], out); brush([h, mix(h, x, 0.5), x], function (v) { return 4.6 - v * 1.7; }, { c: c, c2: c2 }); if (up > 0.5) brush([x, [x[0] + d * 3.4, -0.4]], flat(2.4), { c: c, c2: c2 });
    nx = a[0] - k[0]; ny = a[1] - k[1]; n = M.sqrt(nx * nx + ny * ny) || 1; nx /= n; ny /= n; h = red && out < 0.5 ? u : 0; for (i = 0; i < 4; i++) { u = (i + 0.6) / 4.2; x = k[0] + (a[0] - k[0]) * u; y = k[1] + (a[1] - k[1]) * u; brush([[x - ny * 2.6 - nx, y + nx * 2.6 - ny], [x + ny * 2.6 + nx, y - nx * 2.6 + ny]], flat(0.7), { c: red && u > h ? RED[1] : INK, edge: 0 }); }
  }
  // his sword, as pale as the leg: whatever the room is, there are three things to look at
  function steel(S) { var q = pose(S); if (q.L < 6) return; brush([blade(q, 3), blade(q, q.L - 3), blade(q, q.L)], function (u) { return u > 0.86 ? 1.6 : 2.6; }, { c: BONE, c2: R.Soot.BONE, edge: 1.2 }); }
  // where the point of his sword has been put down: a scratch, and three crumbs
  function point(S) { var u = S.V.watch ? S.V.watch.sword.F : 0, q, p, i; if (u < 0.85) return; q = pose(S); p = q.at(11); p = p[0] + q.d * M.max(0, -p[1]) / M.tan(M.min(1.5, M.max(0.3, -q.s * M.PI / 180))); brush([[p - 6, 2], [p + 6, 2]], function (v) { return 2.6 * M.sin(v * 3.1); }, { c: BONE, edge: 0.8 }); for (i = -1; i < 2; i++) brush([[p + i * 4, -1.6 - (i ? 0 : 2)], [p + i * 5, -2.6 - (i ? 0 : 2)]], flat(1.4), { c: BONE, edge: 0.7 }); }

  // ------------------------------------------------------------------ the loose end of the red: a real piece of cloth, hung on him by one end, in a wind that comes from you
  var N = 14, C = { S: null, l: [], at: 0 };
  function hang(S, p, dir, up, taut, t, len, top) {      // top: it never rises above this
    var dt = t - C.at, i, j, n, a, b, x, y, d, e, kick, seg = len / (N - 1), l = C.l; C.at = t; if (C.S !== S || dt > 0.25 || dt < 0) { C.S = S; l.length = 0; for (i = 0; i < N; i++) l.push([p[0] + dir * i * seg, p[1] - i * seg * up, 0, 0]); for (i = 0; i < N; i++) { l[i][2] = l[i][0]; l[i][3] = l[i][1]; } n = 24; } else n = M.min(5, M.round(dt * 90));
    for (j = 0; j < n; j++) {
      for (i = 1; i < N; i++) { a = l[i]; kick = (1 - 0.75 * taut) * (0.2 + i * 0.03); x = (a[0] - a[2]) * 0.86; y = (a[1] - a[3]) * 0.86; a[2] = a[0]; a[3] = a[1]; a[0] += x + dir * (0.2 + 0.25 * taut); a[1] += y - 0.2 * up + 0.02 + M.sin((t + j / 90) * 11 - i * 0.75) * kick; }
      l[0][0] = p[0]; l[0][1] = p[1]; for (e = 0; e < 4; e++) for (i = 1; i < N; i++) { a = l[i - 1]; b = l[i]; x = b[0] - a[0]; y = b[1] - a[1]; d = M.sqrt(x * x + y * y) || 1; d = (d - seg) / d; if (i === 1) { b[0] -= x * d; b[1] -= y * d; } else { a[0] += x * d * 0.4; a[1] += y * d * 0.4; b[0] -= x * d * 0.6; b[1] -= y * d * 0.6; } if (b[1] > -2) b[1] = -2; if (b[1] < top) b[1] = top; }
    }
    l[0][0] = p[0]; l[0][1] = p[1]; return l;
  }
  function tail(S, p, dir, up, t, taut, len, halo, top) {
    var l = hang(S, p, dir, up, taut, t, len, top === undefined ? -999 : top), s = l.slice(0, 9).map(function (a, i) { return [a[0] - dir * i * 0.3, M.min(-0.6, a[1] + i * 0.62 + M.sin(t * 9 - i) * i * 0.12)]; });
    brush(s, function (u) { return 3.4 - u * 1.2; }, { t: t, p: 2, f: 7, dry: 0.12, torn: 1 }); brush(l, function (u) { return 4 + M.sin(u * 3) * 1.6 - u * 1.2; }, { t: t, f: 6, dry: 0.14, torn: 1, halo: halo });
  }
  // tied to one of the three. k: how much of it is wound on already
  function knot(S, part, t, taut, k, halo, loose) {
    var q = pose(S), d = q.d, h, n, x, y, a, p, i, u, on; k = k === undefined ? 1 : k;
    if (part === 'hip') {
      h = q.at(0); n = q.at(2); x = n[0] - h[0]; y = n[1] - h[1]; a = M.sqrt(x * x + y * y) || 1; x /= a; y /= a; h = [h[0] - d * 0.6, h[1] - 1]; on = function (u, v) { return [h[0] - d * y * u + x * v, h[1] + d * x * u + y * v]; };      // u forward, v up along his back: the sash leans as his hips lean
      if (!loose) tail(S, on(-7, 0.5), -d, 0.32, t, taut, 34, halo); brush([on(-8, 0.4), on(-3, -1), on(3, -1), on(8 - 16 * (1 - k), 0.6)], function () { return 6.4; }, { t: 0.24, f: 0, dry: 0.05, halo: halo }); brush([on(-7, 1), on(0, -0.7), on(7 - 14 * (1 - k), 1.4)], flat(0.8), { c: RED[1], edge: 0 });
      if (k > 0.9) { brush([on(3.4, 2.4), on(6.4, -2.6)], flat(3.6), { c: RED[4], c2: RED[3] }); brush([on(5.4, -2), on(7.4, -6.2 - M.sin(t * 7) * 0.7)], function (u) { return 3 - u; }, { c: RED[3], c2: RED[2] }); } return;
    }
    if (part === 'sword') {
      if (!loose) tail(S, blade(q, 3), -d, q.P[14] < 60 && q.P[14] > -60 ? -0.25 : 0.1, t, taut, 17, halo); a = q.s * M.PI / 180; x = M.cos(a) * d; y = -M.sin(a); n = M.round(6 * k); if (halo) brush([blade(q, 4), blade(q, 4 + 21 * k)], flat(5), { c: BONE, edge: 0.6 });
      for (i = 0; i < n; i++) { p = blade(q, 5.4 + i * 3.7); u = 2.9; brush([[p[0] - y * u - x * 1.6, p[1] + x * u - y * 1.6], [p[0] + x * 0.3, p[1] + y * 0.3], [p[0] + y * u + x * 1.6, p[1] - x * u + y * 1.6]], flat(2.5), { c: i % 3 === 1 ? RED[3] : RED[4], c2: RED[3] }); } return;
    }
    p = q.at(5); if (!loose) tail(S, [p[0] - d * 2.4, M.min(-2.6, M.max(-5, p[1] - 1.4))], -d, -1.1, t, taut, 25, halo, -6);      // on the ground, or it would be taken for the sash
  }
  // Nothing but the thread: he himself, one red line
  function line(g, S, ox, fy, t) {
    var q = pose(S), h = q.at(0), n = q.at(2), f = q.at(5), r = q.at(7), a = q.at(11), o = q.at(16), z, c, w, s = [n[0], n[1] + 3], wob = M.sin(t * 9) * 0.5; open(S.V.x);
    function bend(p, k) { return [(h[0] + p[0]) / 2 + q.d * k, (h[1] + p[1]) / 2]; } function th(u) { return 3 - 0.8 * M.sin(u * 3.1); }
    brush(curve(h, r, bend(r, 2), 8), th, { t: t, p: 4, f: 3 }); brush(curve([h[0] + wob, h[1]], n, [h[0] - q.d * 1.5, (h[1] + n[1]) / 2], 6), flat(3.4), { t: t, f: 4 }); brush(curve(h, f, bend(f, 7), 8), th, { t: t, p: 1, f: 3 }); brush([s, o], th, { t: t, p: 5, f: 3 }); brush([s, a], th, { t: t, p: 3, f: 3 }); brush([a, blade(q, 30)], function (u) { return 3.2 - u * 1.4; }, { c: RED[4], c2: RED[3] }); lay(g, ox, fy);
    z = [n[0] + q.d * 2 - ox, fy + n[1] - 9]; for (c = -7; c < 8; c++) { w = M.sqrt(49 - c * c) * 0.8; RC(g, INK, z[0] - w - 1, z[1] + c, M.round(w * 2) + 2, 1); } for (c = -6; c < 7; c++) { w = M.sqrt(36 - c * c) * 0.8; RC(g, BONE, z[0] - w, z[1] + c, M.round(w * 2), 1); } RC(g, INK, z[0] - 3, z[1] - 1, 2, 1); RC(g, INK, z[0] + 1, z[1] - 1, 2, 1); RC(g, INK, z[0] - 1, z[1] + 3, 3, 1);
  }
  // On its way from one place to the other it is a snake, not a jump: thick at the head, it winds, and what it has passed over stays marked for a moment
  function way(S, a, b, u, t, taut) {
    var p = B.at(S, a), q = B.at(S, b), d = S.V.flip ? -1 : 1, far = a !== 'hip' && b !== 'hip', m = [(p[0] + q[0]) / 2 + d * (far ? 24 : 17), (p[1] + q[1]) / 2 - (far ? 2 : 5)], l = curve(p, q, m, 40), s = [], v = 0.06 + 0.94 * u, w = M.max(0, v - 0.7), i, k, e; if (u < 0.35) knot(S, a, t, taut, 1 - u / 0.35, 0, 1);
    e = curve(p, q, m, 14).slice(0, M.max(2, M.ceil(v * 14))); brush(e, flat(1.2), { c: RED[2], edge: 0.7, dry: 0.3 });
    for (i = 0; i <= 26; i++) { k = v + (w - v) * i / 26; e = l[M.round(k * 40)]; s.push([e[0] + M.sin(i * 0.62 - t * 26) * 2.6 * M.min(1, i / 5) * (1 - 0.7 * taut), e[1] + M.cos(i * 0.62 - t * 26) * 1.6 * M.min(1, i / 5)]); }
    if (u > 0.72) knot(S, b, t, taut, (u - 0.72) / 0.28, 0, 1); brush(s, function (z) { return 6.4 - z * 3.6; }, { t: t, f: 12, halo: u < 0.9 }); e = s[0]; brush([[e[0] - 1.6, e[1]], [e[0] + 1.6, e[1]]], flat(4), { c: RED[5] || RED[4], edge: 0 });
  }
  // The tail of his coat goes over it: black, with a pale hem, from behind to the front and back again
  function coat(S, part, u) {
    var p = B.at(S, part), d = S.V.flip ? -1 : 1, h = pose(S).at(2), v = M.sin(u * M.PI), w = part === 'hip' ? 15 : 12, a = [h[0] - d * 5, h[1] + 7], e = [p[0] + d * (w * v - 5), p[1] + 5], l = curve(a, e, [p[0] - d * 11, p[1] - 5], 8); if (v < 0.05) return;
    brush(l, function (z) { return 3 + (w - 1) * v * M.pow(z, 0.8); }, { c: INK, edge: 0 }); brush([[e[0] - d * 5, e[1] - 6 - 4 * v], e, [e[0] - d * 6, e[1] + 4 * v]], flat(1.1), { c: BONE, edge: 0.6 });
  }
  // It lies on the ground, behind him, and means nothing any more
  function down(S, u, t) { var p = B.at(S, D0.part || 'hip'), d = S.V.flip ? -1 : 1, l = [], i, y = p[1] + (1 - p[1]) * u * u, x = p[0] + (S.V.x - d * 14 - p[0]) * u; for (i = 0; i <= 22; i++) l.push([x - d * (i - 11) * (0.9 + 0.7 * u), y + M.sin(i * 0.75 + t * 8 * (1 - u)) * (5 - 2.6 * u)]); brush(l, function (z) { return 4.4 + M.sin(z * 9) * 0.8; }, { t: 0.4 + t * (1 - u), f: 3, dry: 0.1, torn: 1, halo: u > 0.9 && t - D0.at < 1.2 }); }

  // Himself, small, as a drawing: say { hip, foot, sword } as in a blow, null for what is at rest, bare: without his sword; red: the part that is red, or null. dim: grey on a dark ground. -> { cv: two pixels a unit, his feet at 88, 200; at: { hip, foot, sword } in units from there }
  B.doll = function (say, red, dim) {
    return R.Soot.keep('lwdoll' + (say ? say.hip + say.foot + say.sword + say.bare : '') + red + (dim ? 1 : 0), function () {
      var who = 'r1', D, L, a, F, q, cv = document.createElement('canvas'), g, was = C, r, d, i, j, m, x; B.drive(who); D = G.BODY[who]; L = G.posesOf(who, 'rk_watch'); cv.width = 152; cv.height = 216; g = cv.getContext('2d'); say = say || {};
      a = { who: who, def: {}, x: 0, y: 0, flip: true, clip: 'rk_watch', lie: one(say.foot, 1), watch: { hip: one(say.hip, say.hip === 'G' ? 1.42 : 1.15), sword: one(say.sword, 1), amp: 1, stir: 0, t: 0, way: 2 } }; a.rig7 = { who: who, P: Float32Array.from(L[0]) }; D.live(a.rig7.P, { bt: 1, Q: L[0], cloth: [] }, a); F = { V: a, st: { clock: 0 } };
      C = { S: null, l: [], at: 0 }; q = pose(F); m = G.solve(q.P, D); function p(o) { return [-o[0], -o[1]]; } function RCB(h) { for (var e = -3; e < 2; e += 2.5) brush([[h[0] + e - 0.6, h[1] - 0.6], [h[0] + e + 0.9, h[1] - 0.6]], flat(0.8), { c: INK, edge: 0 }); } function bone(l, w) { brush(l.map(p), flat(w), { c: INK, edge: 0 }); } m = { h: p(m.hip), n: p(m.neck), H: p(m.head), g: [m.hip.slice(), m.knF.slice(), m.ftF.slice()], k: [m.hip.slice(), m.kn.slice()], a: [m.sh.slice(), m.el.slice(), m.hand.slice()], o: [m.shF.slice(), m.elF.slice(), m.handF.slice()] }; open(0);
      bone(m.g, 6); bone([m.g[2], [m.g[2][0] + 5, 1]], 3); bone(m.k, 7); brush([m.h, m.n], function (u) { return 11 - u * 2; }, { c: INK, edge: 0 }); if (!say.bare) brush([[m.h[0] + 2, m.h[1] - 2], [m.h[0] + 4, M.min(-3, m.h[1] + 8)]], flat(9), { c: INK, edge: 0 });
      for (i = 0; i < 2; i++) brush([[m.H[0], m.H[1] - (i ? 3 : 4.6)], [m.H[0] - 0.3, m.H[1] - 1], [m.H[0] - 0.6, m.H[1] + (i ? 3 : 4.4)]], i ? flat(6.4) : function (u) { return 5.4 + 4.8 * M.sin(u * 3.1); }, { c: i ? BONE : INK, edge: 0 }); RCB(m.H);
      if (say.bare) bone([m.a[0], m.k[1]], 3.4); else { bone(m.o, 3.6); bone(m.a, 3.6); steel(F); bone([m.a[1], m.a[2]], 4); }
      point(F); leg(F, red === 'foot'); if (red) knot(F, red, 0.35, 0.4, 1, 0, say.bare); g.setTransform(2, 0, 0, 2, 0, 0); lay(g, -44, 100); C = was;
      if (dim) { r = R.Pal.rgb; d = g.getImageData(0, 0, 152, 216); for (i = 0; i < d.data.length; i += 4) if (d.data[i + 3]) { x = d.data[i] - d.data[i + 2] > 60 ? RED[3] : d.data[i] > 150 ? R.Soot.ASH : R.Soot.DUST; for (j = 0; j < 3; j++) d.data[i + j] = r[x][j]; } g.putImageData(d, 0, 0); }
      q = {}; X.PARTS.forEach(function (z) { q[z] = B.at(F, z); }); return { cv: cv, at: q };
    });
  };
  // what was there in the picture before: a thing that appears flies open, a thing that goes is covered. born: since when it is seen; n: how many slides without a break
  var D0 = { S: null, part: null, born: 0, gone: null, hid: 0, way: '', n: 0, at: 0, down: 0 };
  function note(n, p, v) { try { R.Audio.sfx(n, { pitch: p, vol: v }); } catch (e) { /* silent */ } }
  B.draw = function (g, S, ox, fy, q) {
    var t = S.st.clock, k = q.k === undefined ? 1 : q.k, slide = q.from && q.u < 1, here = q.part && k > 0.02 && !slide && !q.down, w, D = D0; if (q.line) { line(g, S, ox, fy, t); return; }
    if (D.S !== S || t < D.last || t - D.last > 0.3) { D.S = S; D.part = null; D.gone = null; D.way = ''; D.n = 0; } D.last = t; open(S.V.x);
    if (slide) { w = q.from + q.part; if (w !== D.way) { if (t - D.at > 0.7) D.n = 0; note('string', 0.85 + 0.22 * D.n, 0.75); note('whoosh_f', 1.1 + 0.25 * D.n, 0.6); D.n++; D.way = w; } D.at = t; } else if (D.way) { D.way = ''; note('lock', 1.2 + 0.2 * D.n, 0.35); }
    if (q.down) { if (!D.down) { D.down = 1; D.at = t; } } else D.down = 0;
    if (here && k > 0.99) { if (D.part !== q.part && !D.moved) D.born = t; D.part = q.part; D.gone = null; } else if (slide) { D.part = q.part; D.gone = null; } else if (D.part && !q.down && !D.gone) { D.gone = D.part; D.hid = t; note('curtain', 1.7, 0.4); if (!here) D.part = null; } D.moved = slide; if (!here && !slide && !q.down) D.part = null;
    w = D.gone && t - D.hid < 0.24 ? (t - D.hid) / 0.24 : 0;
    if (S.V.clip === 'rk_watch') { point(S); steel(S); leg(S, (here && q.part === 'foot' && k > 0.99) || (w && w < 0.5 && D.gone === 'foot')); }
    if (q.down) down(S, q.down, t); else if (slide) way(S, q.from, q.part, q.u, t, q.taut || 0); else if (here && k > 0.99) knot(S, q.part, t, q.taut || 0, 1, t - D.born < 0.4 && M.floor((t - D.born) * 14) % 2 === 0); else if (w) { if (w < 0.5) knot(S, D.gone, t, 0, 1); coat(S, D.gone, w); }
    lay(g, ox, fy);
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
