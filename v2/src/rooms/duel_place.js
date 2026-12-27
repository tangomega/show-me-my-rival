// SHOW ME MY RIVAL 2.0 - THE DUEL in soot and bone: the place. One day in four pictures (plan: v2/DUEL-SOOT.md). S.o is explained in duel_a_set.js; here is what it does to the picture.
//   hour 0 before day: a crack of light behind a field of swords    1 sunrise: a causeway, half a sun, the great sword before it    2 noon: on its guard, white    3 last light: its shadow cuts the world in two
//   dawn    0 the crack is a hand high .. a whole torn sky       1 the sun climbs out of the fog       2 the clouds sink, the height opens       3 the shadow turns from his side over to yours
//   turn    0 the light runs up the edge, the picture draws back, the sun is there   1 to 0.3 the causeway breaks, then the view climbs the blade   2 the view falls down the blade   3 the great sword falls (to the right)
//   part    { x, y, a, k }  x in the world, y from the floor (up is minus), a in radians (0 level), k 0..1 how far open     len: how long (default 200), wide: half its breadth in the middle (24)
//   cuts    [x0, x1, x0, x1, ...] in the world     stands [x, 'p' | 'r', 'S' | 'G' | 'F', ...]     ring 0..1 falls back by itself in about 1.5 seconds (o.hold true: it stays)
//   MORE than the plan has:  night 0..1  the same hour goes dark    day  0..1 (null: off) a whole day and night go by over the same place: the sun in an arc (0 .. 0.55; the shadows go round with it), night with a moon (0.6 .. 0.92), the hour as it was at 1
//                            neg false: in hour 3 the two of them have no torn light edge                       shade false: no long shadows of the bodies
// The bodies' shadows are read off the drawn body itself (R.Rig7.stateOf(a).raw), row by row, so a shadow is one pixel fine however long it is.
(function (R) {
  'use strict';
  var D = R.DuelRoom, G = R.Grit; if (!D || !G || !G.place) return;
  var M = Math, sin = M.sin, cos = M.cos, abs = M.abs, rnd = M.round, K = G.kit, h = K.h, st = K.st, fl = K.fl, big = K.big, cl = K.cl, md = K.md, num = K.num, P7 = R.Pal.R7, INK = K.INK, Q = {}, hour0 = D.hour;
  D.hour = function (S, n) { D.stage = S; hour0(S, n); };
  function hex(c) { return R.Pal.hex[c]; }
  function sm(v) { v = cl(v); return v * v * (3 - 2 * v); }
  function mix(a, b, u) { return a + (b - a) * u; }
  function box(g, x, y, w, hh) { g.fillRect(rnd(x), rnd(y), M.max(1, rnd(w)), M.max(1, rnd(hh))); }
  function lev(x, y) { return st(rnd(x * 0.32 - y * 1.1), rnd(x * 0.32 + y * 1.1)); }        // the long level stroke this fight is painted with
  function tall(x, y) { return st(rnd(y * 0.32 - x * 1.1), rnd(y * 0.32 + x * 1.1)); }       // upright: steel
  // ---- sheets are made when they are first shown, three drawings of each
  function made(name, w, hh, f) { return function (v) { var q = Q[name] || (Q[name] = []); return q[v] || (q[v] = K.sheet(w, hh, function (x, y) { return f(x, y, v); })); }; }
  // a brush: tone t, a: how much of the page it covers (0..1), d: 0 level 1 upright 2 slanted. A tile of 192 x 96
  var BR = {};
  function brush(t, a, d, v) { var n = t + '_' + a + '_' + d, q = BR[n] || (BR[n] = []); return q[v] || (q[v] = K.sheet(192, 128, function (x, y) { var X = x + v * 41, Y = y + v * 23, s = d === 1 ? tall(X, Y) : d === 2 ? st(X, Y) : lev(X, Y); return s * 0.86 + fl(X, Y) * 0.14 < a ? t : -1; })); }
  function lay(p, t, a, d, x0, y0, x1, y1, ox, oy) { var c = brush(t, a, d, p.v).get(p.hue), g = p.g, x, y, X = -md(rnd(ox || 0), 192), Y; x0 = M.max(0, x0); x1 = M.min(180, x1); y0 = M.max(0, y0); y1 = M.min(p.H, y1); for (x = X + M.floor((x0 - X) / 192) * 192; x < x1; x += 192) for (Y = -md(rnd(oy || 0), 128), y = Y + M.floor((y0 - Y) / 128) * 128; y < y1; y += 128) { var a0 = M.max(x, rnd(x0)), b0 = M.max(y, rnd(y0)), a1 = M.min(x + 192, rnd(x1)), b1 = M.min(y + 128, rnd(y1)); if (a1 > a0 && b1 > b0) g.drawImage(c, a0 - x, b0 - y, a1 - a0, b1 - b0, a0, b0, a1 - a0, b1 - b0); } }
  // a shape given by rows: e(y) -> [x0, x1] or null; filled flat, or as a clip for brushes
  function rows(p, y0, y1, e, t) { var g = p.g, y, q; y0 = M.max(0, rnd(y0)); y1 = M.min(p.H, rnd(y1)); g.fillStyle = hex(p.m[t]); for (y = y0; y < y1; y++) if ((q = e(y)) && q[1] > q[0] && q[1] > 0 && q[0] < 180) g.fillRect(rnd(q[0]), y, rnd(q[1]) - rnd(q[0]), 1); }
  function within(p, y0, y1, e, f) { var g = p.g, y, q; y0 = M.max(0, rnd(y0)); y1 = M.min(p.H, rnd(y1)); g.save(); g.beginPath(); for (y = y0; y < y1; y++) if ((q = e(y)) && q[1] > q[0]) g.rect(rnd(q[0]), y, rnd(q[1]) - rnd(q[0]), 1); g.clip(); f(); g.restore(); }
  // a leaning four-cornered piece, row by row with torn edges. pts: [x, y, ...] around it
  function quad(p, pts, t, rag) {
    var i, n = pts.length, y0 = 1e9, y1 = -1e9, r = rag || 0; for (i = 1; i < n; i += 2) { y0 = M.min(y0, pts[i]); y1 = M.max(y1, pts[i]); }
    rows(p, y0, y1 + 1, function (y) { var a = 1e9, b = -1e9, i, j, x, Y = y + 0.5; for (i = 0; i < n; i += 2) { j = (i + 2) % n; if (pts[i + 1] <= Y !== pts[j + 1] <= Y) { x = pts[i] + (Y - pts[i + 1]) / (pts[j + 1] - pts[i + 1]) * (pts[j] - pts[i]); a = M.min(a, x); b = M.max(b, x); } } return b < a ? null : [a - (h(y >> 1, p.v, 71) < 0.3 ? r : 0), b + (h(y >> 1, p.v, 72) < 0.3 ? r : 0) + 1]; }, t);
  }

  // =============================================================== THE GREAT SWORD, planted. One drawing for all hours: x its foot, y the floor's row there, w its breadth, H the height of its guard, lean in degrees
  function great(p, x, y, w, H, lean, q) {
    var a = lean * M.PI / 180, c = cos(a), s = sin(a), v = p.v, g = p.g, ring = num(p.o.ring, 0), i, j, k, m, u, len, gw = w * (q.guard || 2.3), gh = w * 0.42, grip = H * 0.3, pw = w * 0.62;
    function at(u, e) { return [x + e * c + u * s, y - u * c + e * s]; }
    function pc(u0, u1, e0, e1, e2, e3, t, r) { var A = at(u0, e0), B = at(u0, e1), C = at(u1, e2), E = at(u1, e3); quad(p, A.concat(B, C, E), t, r); }
    if (ring > 0.02) for (i = 3; i > 0; i--) { k = ring * (3 + i * i * 2.4) * (sin(p.t * 46 + i) > 0 ? 1 : 0.55); g.fillStyle = hex(p.m[q.hum[i - 1]]); for (j = 0; j < H; j += 2) { u = h(j >> 2, i + v * 7, 77); if (u > ring * 1.1) continue; m = k * (0.7 + 0.3 * sin(j * 0.09 - p.t * 20)); var A = at(j, -w * 0.5 - m), B = at(j, w * 0.5 + m); box(g, A[0], A[1], i === 1 ? 2 : 1, 2); box(g, B[0], B[1], i === 1 ? 2 : 1, 2); } }
    k = ring > 0.05 ? (sin(p.t * 60) > 0 ? 1 : -1) * M.ceil(ring * 1.4) : 0; x += k;
    pc(-8, H, -w * 0.4, w * 0.4, w * 0.5, -w * 0.5, 0, 1);                                    // the blade: narrower to the point, which is in the ground
    if (q.guard !== 0) { pc(H, H + gh, -gw, gw, gw * 0.96, -gw * 0.96, 0, 1); pc(H - gh * 0.7, H, -gw, -gw + w * 0.5, -gw + w * 0.6, -gw, 0, 1); pc(H - gh * 0.7, H, gw - w * 0.5, gw, gw, gw - w * 0.6, 0, 1); pc(H + gh, H + gh + grip, -w * 0.24, w * 0.24, w * 0.2, -w * 0.2, 0, 1); pc(H + gh + grip, H + gh + grip + pw, -w * 0.4, w * 0.4, w * 0.3, -w * 0.3, 0, 1); }
    // light on its edges and in its groove: broken lines, never whole
    function line(e, t, from, to, a, z) { var j, A; g.fillStyle = hex(p.m[t]); for (j = from; j < to; j += 3) if (h(j / 3 | 0, v + z * 5, 73) < a) { u = e * w * mix(0.4, 0.5, j / H); A = at(j, u); box(g, A[0], A[1] - 2, 1 + 2 * abs(s), 1 + 2 * abs(c)); } }
    if (q.rim) { line(-0.93, q.rim[0], 0, H * num(q.up, 1), q.rim[2], 1); line(0.88, q.rim[1], 0, H * num(q.up, 1), q.rim[2], 2); }
    if (w > 11) { line(-0.3, q.in, 6, H * 0.8, 0.5, 3); if (w > 24) { line(0.26, q.in, 6, H * 0.84, 0.42, 4); line(-0.24, q.in, 12, H * 0.6, 0.3, 5); } }
    if (q.guard !== 0 && w > 9) { g.fillStyle = hex(p.m[q.in]); for (j = 2; j < grip; j += M.max(4, w * 0.3)) { var E = at(H + gh + j, -w * 0.2); box(g, E[0], E[1], w * 0.34, 1); } }
    if (q.dress && w > 30) q.dress(at);
  }

  // =============================================================== small planted blades. x, y the foot on the screen, H its height, k 0 long 1 broad 2 short, l its lean in pixels, rim: the tone of its lit edge or -1
  // From 13 pixels up it is a sword and not a cross: a blade that narrows to the ground, a guard square to it, a thin grip, a pommel, all of it leaning together. bow: a guard that is bent (1 to the point, -1 to the hand), gone: no guard left
  function sword(p, x, y, H, k, l, rim, tone, bow) {
    var a = l / H, n = M.sqrt(1 + a * a), c = 1 / n, s = a / n, b = H * (k === 2 ? 0.64 : 0.74), w = M.max(1.9, H * (k === 1 ? 0.13 : 0.075)), gw = M.max(2, H * (k === 1 ? 0.14 : 0.15)), gh = H > 60 ? 3 : H > 26 ? 2 : 1, g = p.g, i, j, X, Y, q, t = H - b;
    function at(u, e) { return [x + e * c + u * s, y - u * c + e * s]; }
    if (H < 22) bow = 0;
    function bar(u0, u1, w0, w1, e) { w0 = M.max(0.1, w0 - 0.9); w1 = M.max(0.1, w1 - 0.9); quad(p, at(u0, -w0 / 2 + (e || 0)).concat(at(u0, w0 / 2 + (e || 0)), at(u1, w1 / 2 + (e || 0)), at(u1, -w1 / 2 + (e || 0))), tone, 0); }
    bar(-2, b, w * 0.62, w * 1.08); bar(b, H - t * 0.2, M.max(1, w * 0.45), M.max(1, w * 0.4)); q = M.max(2, w * 0.95); bar(H - t * 0.22, H, q, q * 0.8);
    g.fillStyle = hex(p.m[tone]); for (i = -gw; i <= gw; i++) { q = bow ? bow * i * i / gw * 0.34 : 0; X = at(b + q, i); box(g, X[0], X[1] - gh / 2, 1, gh + (H > 26 && i === 0 ? 1 : 0)); }
    if (rim >= 0) { g.fillStyle = hex(p.m[rim]); for (j = H > 40 ? 3 : 1; j < b - 1; j++) if (h(j >> 2, rnd(x + p.cx), 74) < 0.8) { X = at(j, -mix(w * 0.62, w * 1.08, j / b) / 2); if (X[1] < p.fy - 2 || y < p.fy + 14) box(g, X[0], X[1], 1, 1); } if (H > 20) for (i = -gw; i < gw * 0.5; i++) { q = bow ? bow * i * i / gw * 0.34 : 0; X = at(b + q, i); box(g, X[0], X[1] - gh / 2, 1, 1); } }
  }
  function blade(p, x, y, H, k, l, rim, tone, strip, bow) {
    var g = p.g, w = M.max(1, rnd(H * (k === 1 ? 0.13 : 0.075))), b = H * (k === 2 ? 0.62 : 0.72), n = M.max(1, M.ceil(abs(l))), i, X, Y, gw = M.max(1, rnd(H * 0.17)); x = rnd(x);
    if (H >= 13) { sword(p, x, y, H, k, l, rim, tone, bow); b = H * (k === 2 ? 0.64 : 0.74); }
    else { for (i = 0; i < n; i++) { X = x + rnd(l * (i + 0.5) / n); Y = rnd(y - H * (i + 1) / n); g.fillStyle = hex(p.m[tone]); box(g, X - (w >> 1), Y, w, M.max(1, rnd(y - H * i / n) - Y)); } if (H > 8) { X = x + rnd(l * b / H); box(g, X - gw, y - b - 1 + (l > 2 ? 1 : 0), gw, 1); box(g, X, y - b - 1 - (l < -2 ? -1 : 0), gw + 1, 1); } }
    if (strip) { X = x + rnd(l * (b + 3) / H); for (i = 0; i < H * 0.42; i++) { g.fillStyle = hex(strip[i % 7 === 3 ? 0 : 1]); box(g, X + 1 + sin(p.t * 1.6 + i * 0.3 + x) * i * 0.12 + num(p.o.wind, 0) * i * 0.6, y - b - 3 + i, i < 4 ? 3 : 2, 1); } }
  }
  function stands(p) { var a = p.o.stands, i, k, H; if (!a) return; for (i = 0; i + 2 < a.length; i += 3) { k = a[i + 2] === 'G' ? 1 : a[i + 2] === 'F' ? 2 : 0; H = k ? k === 1 ? 38 : 27 : 50; blade(p, a[i] - p.cx + shake(p, i), p.fy + 2, H, k, (h(i, rnd(a[i]), 5) - 0.5) * 9, p.o.hour === 2 ? 3 : 5, 0, a[i + 1] === 'p' ? [P7.wood[3], P7.wood[4]] : [P7.cloth[2], P7.cloth[4]]); } }
  function shake(p, i) { var r = num(p.o.ring, 0); return r > 0.03 ? rnd(sin(p.t * 50 + i * 2.1) * r * 1.8) : 0; }
  // long cuts in the ground: a dark furrow and the light on its lip
  function cuts(p, dark, lit) { var c = p.o.cuts, g = p.g, i, x, y, a, b, k, u, w; if (!c) return; for (i = 0; i + 1 < c.length && i < 16; i += 2) { y = 5 + i * 5 % 14; k = 1 + y / 60; a = (M.min(c[i], c[i + 1]) - p.cx - 90) * k + 90; b = (M.max(c[i], c[i + 1]) - p.cx - 90) * k + 90; if (b - a < 2) continue; for (x = M.max(-2, a); x < M.min(182, b); x += 2) { u = (x - a) / (b - a); w = 0.6 + 2.6 * sin(u * M.PI) * (0.4 + 0.9 * big(x + p.cx, i, 7)); var Y = p.fy + y + (big(x + p.cx + 60, i + 9, 23) - 0.5) * 7; g.fillStyle = hex(p.m[dark]); box(g, x, Y, 2, w + 0.5); if (h(rnd(x + p.cx) >> 1, i + p.v, 8) < 0.72) { g.fillStyle = hex(p.m[lit]); box(g, x, Y + (dark < lit ? -1 : rnd(w) + 1), 2, 1); } } } }
  // the slash that opens something: calls f inside a long torn eye along a line
  function parted(p, f, lip) {
    var q = p.o.part, k, c, s, L, W, x, y, X; if (!q || !(q.k > 0.01)) return false; k = sm(q.k); L = num(q.len, 200) * 0.5 * (0.45 + 0.55 * k); W = num(q.wide, 24) * k + 1; x = num(q.x, 180) - p.cx; y = p.fy + num(q.y, -60); c = cos(num(q.a, 0)); s = sin(num(q.a, 0)); if (abs(num(q.a, 0)) > 6.4) { c = cos(q.a * M.PI / 180); s = sin(q.a * M.PI / 180); }
    X = abs(s) * L + W + 4; function e(r) { return function (Y) { var i, a = null, b = 0, d = Y - y, u, w; for (i = -12; i < 192; i += 2) { u = (i - x) * c + d * s; w = -(i - x) * s + d * c; if (abs(u) < L && abs(w) < (W + r) * M.pow(1 - abs(u) / L, 0.85) * (0.75 + 0.55 * big(u + 300, 3, 9)) + (h(rnd(u) >> 1, p.v, 82) - 0.5) * 3) { if (a === null) a = i; b = i + 2; } } return a === null ? null : [a, b]; }; }
    if (lip !== undefined) within(p, y - X, y + X, e(5), function () { lay(p, lip, 0.72, 0, 0, y - X, 180, y + X, p.cx, 0); }); within(p, y - X, y + X, e(0), f); return true;
  }
  // =============================================================== the long shadow of a body: read off its own picture, row by row. sx: where the sun stands on the screen, len: rows it takes to lay down one pixel of his height, wide: how much broader it gets
  function shadow(p, a, sx, len, wide, tone, lean) {
    var g = p.g, W = R.Rig7, s, d, j, r, y, hh, x, w, o, X, f, n = p.H - p.fy, i0, on, bx, dir, ft, k; if (!a || a.hidden || a.off || !a.def || !a.def.hd) return; W.advance(a, p.t); s = W.stateOf(a); if (!(s.rx1 >= s.rx0) || !s.raw) return;
    d = s.d; w = s.rx1 - s.rx0 + 1; bx = a.x - p.cx; dir = s.dir < 0 ? -1 : 1; g.fillStyle = hex(p.m[tone]); ft = p.fy + 1; var L = R.Lens7.state(), zo = 1, no = D.edgeInk || 0; if (L.gl && !L.dead && L.sw > 90 && L.sw < 180) { zo = 180 / L.sw; bx = (bx - L.sx) * zo; }      // the lens brings the bodies nearer and leaves the place as it was painted: the shadow goes with the feet it belongs to
    for (r = 0; r < n; r++) {
      hh = r / len / zo; y = rnd(W.Y0 - (hh + num(a.y, 0)) * d); j = y - s.ry0; if (j < 0) break; if (j >= s.ry1 - s.ry0 + 1) { if (num(a.y, 0) > -2 && r < 3) j = s.ry1 - s.ry0; else continue; }
      f = (1 + r / 70 * wide) / d * zo; X = bx + (bx - sx) * r / 70 * lean; o = j * w; i0 = -1; k = 0; on = r > 8 && h(r >> 1, p.v, 91) < 0.10 + r / 700;
      for (x = 0; x <= w; x++) { if (x < w && s.raw[o + x] && s.raw[o + x] !== no) { if (i0 < 0) i0 = x; k = 0; } else if (i0 >= 0 && (++k > 2 * d || x === w)) { var A = X + (i0 + s.rx0 - W.X0) * dir * f, B = X + (x - k + 1 + s.rx0 - W.X0) * dir * f, q; if (A > B) { q = A; A = B; B = q; } A += (h(r >> 1, p.v + 3, 92) - 0.5) * 2.4 * r / 40; B += (h(r >> 1, p.v + 6, 93) - 0.5) * 2.4 * r / 40; if (on) B = mix(A, B, 0.3 + h(r, 4, 94) * 0.5); if (B > A) g.fillRect(rnd(A), ft + r, M.max(1, rnd(B) - rnd(A)), 1); i0 = -1; k = 0; } }
    }
  }
  function both(p, sx, len, wide, lean) { var S = D.stage; if (p.o.shade === false || !S || !S.P) return; shadow(p, S.V, sx, len, wide, 0, lean); shadow(p, S.P, sx, len, wide, 0, lean); }

  // =============================================================== HOUR 0
  var sky0 = made('sky0', 240, 340, function (X, Y, v) { var y = 340 - Y, s = lev(X + v * 47, Y + v * 31), b = big(X + 30, Y * 3.2, 46), t = 0.25 + b * 1.15 + (s - 0.5) * 1.5 + M.max(0, 1 - y / 120) * 0.7; return t > 1.72 ? 2 : t > 0.86 ? 1 : 0; });
  // the wet plain gives the light back; every blade that stands before it draws a black line through it, towards you
  var wet = made('wet', 300, 190, function (X, Y, v) { var z = 1 + Y / 38, u = (X - 150) / z, s = lev(X * 0.9 + v * 43, Y * 1.5 + v * 17), a = big(u + 200, 3, 5) + (h(M.floor(u / 2.6), 1, 67) < 0.24 ? -0.6 : 0), t = 5.6 - M.pow(Y, 0.72) * 0.3 - M.max(0, abs(u) - 40) * 0.02 + (big(X, Y * 5, 26) - 0.5) * 1.6; if (s + a * 0.34 < 0.62 + Y / 420) return -1; return M.max(1, M.min(5, rnd(t))); });
  var field = null;
  // three depths: strokes on the edge of the world; blades that are read one by one before the light, each leaning its own way; a few near ones
  function plant() {
    var i, z, v, H, x; field = []; function put(x, z, H, i, l) { field.push({ x: x, z: z, H: H, k: i % 6 === 3 ? 1 : i % 5 === 2 ? 2 : 0, l: l, rim: h(i, 4, 61) < 0.5 ? 4 : -1, bow: i % 7 === 5 ? -1 : i % 2 }); }
    for (i = 0; i < 70; i++) put((h(i, 2, 61) - 0.5) * 320 + 90, 0.01, 3 + h(i, 1, 61) * 4.5, i, (h(i, 3, 61) - 0.5) * 5);
    for (i = 0; i < 32; i++) { v = h(i, 7, 61) - 0.5; z = 0.12 + 0.3 * h(i, 5, 61); H = 17 + 16 * h(i, 6, 61); x = -84 + i * 11 + (h(i, 8, 61) - 0.5) * 5; put(x, z, H, i, H * (v < 0 ? -1 : 1) * (0.1 + v * v * 2.6)); }
    for (i = 0; i < 9; i++) { v = h(i, 9, 61) - 0.5; put(-120 + i * 52 + (h(i, 10, 61) - 0.5) * 20, 0.62 + 0.3 * h(i, 11, 61), 34 + 12 * h(i, 12, 61), i + 2, v * 26); }
    field.sort(function (a, b) { return a.z - b.z; });
  }
  function crack(p, hy, H, sw) { return function (r) { return function (y) { var u = (hy - y) / (H * r); if (u < 0 || u > 1) return null; var q = (150 + 40 * r) * M.sqrt(1 - M.pow(u, 1.5)) * (0.8 + 0.4 * h(y >> 2, 3, 62)) + (h(y >> 1, p.v, 63) - 0.5) * 16; return [sw - q * 0.96, sw + q * 1.05]; }; }; }
  function hour0_(p) {
    var g = p.g, o = p.o, tu = cl(num(o.turn, 0)), da = cl(num(o.dawn, 0)), fy = p.fy, hy = fy - 13, dx = p.cx - 90, sx = num(o.swordX, 180) - p.cx, H = mix(30, 104, da) + tu * 40, i, q, y, x, c, z, up = sm(tu * 3), back = sm((tu - 0.25) / 0.75), e;
    if (!field) plant(); g.fillStyle = hex(p.m[0]); g.fillRect(0, 0, 180, p.H); g.drawImage(sky0(p.v).get(p.hue), -30 - rnd(dx * 0.12), hy - 340);
    c = crack(p, hy, H, mix(sx, 90, 0.5));
    within(p, hy - H * 1.8, hy, c(1.75), function () { lay(p, 2, 0.6, 0, 0, hy - H * 1.8, 180, hy, dx * 0.12, 0); }); within(p, hy - H * 1.4, hy, c(1.34), function () { lay(p, 3, 0.7, 0, 0, hy - H * 1.4, 180, hy, dx * 0.12, 9); });
    rows(p, hy - H, hy, c(1), 4); within(p, hy - H, hy, c(1), function () { lay(p, 3, 0.16, 0, 0, hy - H, 180, hy, dx * 0.12, 40); }); rows(p, hy - H * 0.72, hy, c(0.72), 5); within(p, hy - H * 0.72, hy, c(0.72), function () { lay(p, 4, 0.2, 0, 0, hy - H, 180, hy, dx * 0.12, 70); }); rows(p, hy - H * 0.4, hy, c(0.4), 6);
    if (parted(p, function () { g.fillStyle = hex(p.m[5]); g.fillRect(0, 0, 180, hy); lay(p, 4, 0.25, 0, 0, 0, 180, hy, 0, 0); }, 2)) { /* the night sky cut open */ }
    if (tu > 0.12) { z = 84 * sm((tu - 0.12) / 0.6); e = function (y) { var u = hy + 26 - y, r = z * z - u * u; if (y > hy || r <= 0) return null; r = M.sqrt(r) + (h(y >> 1, p.v, 64) - 0.5) * 5; return [sx - r, sx + r]; }; rows(p, hy - 90, hy + 1, e, 6); }
    // the plain: black, uneven against the light
    g.fillStyle = hex(p.m[0]); for (x = 0; x < 180; x += 3) { y = hy + 1 - big(x + dx * 0.25, 5, 21) * 6; box(g, x, y, 3, fy - y + 1); } g.fillRect(0, fy, 180, p.H - fy);
    // light that lies on the ground in level strokes, more with the dawn, none where the great sword stands before it
    q = wet(p.v).get(p.hue); z = mix(0.34, 1, da) + tu; for (y = 0; y < 190 && fy + y < p.H; y++) { x = 150 * M.min(1, z * (1.15 - y / 330) * (0.75 + 0.5 * h(y >> 1, p.v, 65))); if (h(y, p.v, 68) > 0.35 + z * 0.8) continue; g.drawImage(q, 150 - x, y, x * 2, 1, rnd(mix(sx, 90, 0.6) - x), fy + y, x * 2, 1); }
    if (back < 0.6) rows(p, fy, p.H, function (y) { var r = y - fy, w = 21 + r * 0.32 + (h(y >> 1, p.v, 69) - 0.5) * 3; return [sx + (sx - 90) * r * 0.006 - w, sx + (sx - 90) * r * 0.006 + w]; }, 0);
    // the field behind them
    for (i = 0; i < field.length; i++) { q = field[i]; z = 0.16 + q.z * 0.72; x = q.x - dx * z; if (x < -20 || x > 200) continue; y = hy + q.z * 14; if (abs(q.x - sx) < 26 && q.z > 0.1) continue; blade(p, x + (q.z > 0.02 ? shake(p, i) : 0), y, q.H, q.k, q.l, num(o.ring, 0) > 0.25 && h(i, p.v, 66) < o.ring ? 5 : q.H > 12 ? q.rim : -1, 0, null, q.bow); }
    great(p, mix(sx, 90 + (sx - 90) * 0.4, back), fy + mix(3, -6, back), mix(44, 8 + fy * 0.042, back), mix(fy > 230 ? fy * 0.86 : fy * 1.7, fy * (fy < 200 ? 0.6 : 0.7), back), num(o.swordA, 0), { rim: [tu > 0 ? 6 : 3, tu > 0 ? 5 : 2, tu > 0 ? 1 : 0.62 + da * 0.3], up: tu > 0 ? mix(0.1, 1, up) : 1, in: 1, hum: [5, 4, 3], guard: 2.3 });
    cuts(p, 1, 4); stands(p);
  }
  // blades nearer than the two of them, black, at the edges of the picture and under their feet
  function front0(p) { var i, dx = p.cx - 90, L = [[-9, 40, 128, 0, 17], [9, 34, 66, 1, -5], [188, 44, 150, 0, -19], [174, 30, 58, 0, 6], [38, 84, 62, 0, 7], [137, 92, 66, 1, -8]], q, x; for (i = 0; i < L.length; i++) { q = L[i]; x = q[0] - cl(dx * 0.5, -26, 26) * (i < 4 ? 0.4 : 1.7) + (q[0] < 90 ? -1 : 1) * 130 * num(p.o.turn, 0); blade(p, x + shake(p, i * 3), p.fy + q[1], q[2], q[3], q[4], i < 4 ? 4 : -1, 0, null, i === 0 ? 1 : i === 3 ? -1 : 0); } }

  // =============================================================== HOUR 1
  var sky1 = made('sky1', 250, 360, function (X, Y, v) { var y = 360 - Y, s = lev(X + v * 37, Y + v * 19), b = big(X, Y * 3, 40), t = 2.9 - y / 105 + (b - 0.5) * 1.3 + (s - 0.5) * 1.3; return t < 0.7 ? 1 : t > 3.1 ? 3 : M.max(1, rnd(t)); });
  var pave = made('pave', 420, 190, function (X, Y, v) { var y = Y, z = 1 + y / 45, u = (X - 210) / z, r = M.floor(M.log(1 + y / 9) * 3.4), k = 1 + y / 9, w = 27, i = M.floor((u + (r & 1) * 13 + h(r, 3, 31) * 8) / w), ex = u + (r & 1) * 13 + h(r, 3, 31) * 8 - i * w, s = lev(X + v * 29, Y + v * 7), f = fl(X + v * 11, Y), e = M.exp(r / 3.4) * 9 - 9, t; if (Y < 2) return 0; if (y - e < 1 + y / 60) return f < 0.82 ? 0 : 3; if (ex * z < 1.4 + y / 40) return f < 0.8 ? 0 : 3; t = 4.55 - M.min(y, 100) / 85 - M.max(0, y - 100) / 130 + (h(i, r, 32) - 0.5) * 1.1 + (s - 0.5) * 1.1; if (h(i, r, 33) > 0.93) t -= 1.6; return M.max(1, M.min(5, rnd(t))); });
  function dayOf(p) { var d = p.o.day; return typeof d === 'number' && d > 0 && d < 1 ? d : -1; }
  // half a disc, always: its middle never gets more than a hand above the edge of the world (fy - 20), not even when a whole day goes by
  function sun1(p) { var da = cl(num(p.o.dawn, 0)), x = 90 - (p.cx - 90) * 0.1, y = p.fy - 20 + mix(28, -12, sm(da)), d = dayOf(p), u; if (d >= 0) { if (d < 0.56) { u = d / 0.56; x += u * u * 190; y = mix(y, p.fy - 20 - sin(u * M.PI) * 14 + u * u * u * 110, sm(u * 5)); } else if (d < 0.88) y += 200; else y += 120 * M.pow((1 - d) / 0.12, 2); } return { x: x, y: y, r: 82 }; }
  function hour1_(p) {
    var g = p.g, o = p.o, tu = cl(num(o.turn, 0)), fy = p.fy, hy = fy - 20, dx = p.cx - 90, S = sun1(p), i, x, y, z, q, w, sx = 90 + (num(o.swordX, 180) - p.cx - 90) * 0.4, sl = cl(M.max(num(o.slab, 0), tu * 3.4)), wf = p.t * (4 + num(o.wind, 0) * 30);
    g.drawImage(sky1(p.v).get(p.hue), -35 - rnd(dx * 0.1), hy - 360); if (hy > 360) { g.fillStyle = hex(p.m[1]); g.fillRect(0, 0, 180, hy - 359); }
    function disc(r) { return function (y) { var u = S.y - y, k = r * r - u * u; if (k <= 0) return null; k = M.sqrt(k) + (h(y >> 1, p.v, 34) - 0.5) * (r > S.r ? 26 : 3.5); return [S.x - k, S.x + k]; }; }
    within(p, S.y - 112, fy, disc(108), function () { lay(p, 3, 0.62, 0, 0, S.y - 112, 180, fy, 0, 0); }); within(p, S.y - 97, fy, disc(94), function () { lay(p, 4, 0.55, 0, 0, S.y - 97, 180, fy, 0, 30); }); rows(p, S.y - S.r, fy, disc(S.r), 6);
    parted(p, function () { g.fillStyle = hex(p.m[0]); g.fillRect(0, 0, 180, fy); lay(p, 1, 0.3, 0, 0, 0, 180, fy, 0, 0); }, 5);
    // far away the causeway goes on, on tall arches, round to the foot of the sword
    for (x = M.floor(M.min(sx, 60)); x < 180; x++) { z = (x - sx) / (250 - dx * 0.6 - sx); if (z < 0) continue; z = M.pow(z, 0.8); y = hy - 5 - 9 * sin(z * 2.2) - z * z * 4; q = 5 + z * 34; i = md(M.pow(z, 0.62) * 26, 1) - 0.5; i = i * i * 4; w = 1.5 + z * 5; g.fillStyle = hex(p.m[1]); box(g, x, y, 1, i > 0.62 ? 60 : w + q * (0.1 + 0.42 * i)); if (h(x, p.v, 30) < 0.6) { g.fillStyle = hex(p.m[4]); box(g, x, y, 1, 1); } }
    great(p, sx, hy + 14, 8 + fy * 0.042, fy * (fy < 200 ? 0.6 : 0.7), num(o.swordA, 0), { rim: [5, 3, 0.35], in: 1, hum: [0, 0, 1], guard: 2.5 });
    // fog, in long dry strokes, drifting
    for (i = 0; i < 4; i++) { y = hy - 2 + i * 5; within(p, y, y + 13, (function (i, y) { return function (Y) { return Y - y > 1 + big(0, i * 9, 5) * 3 || h(Y, p.v + i, 35) > 0.5 ? [0, 180] : null; }; })(i, y), function () { lay(p, 3 + (i > 0) + (i > 2), 0.5 + i * 0.09, 0, 0, y, 180, y + 13, dx * (0.3 + i * 0.14) + wf * (1 + i * 0.5), i * 31); }); }
    // what is left of the parapet
    g.fillStyle = hex(p.m[0]); for (i = -3; i < 13; i++) { q = h(i, 1, 36); x = i * 34 - dx + 6; if (q < 0.3 || x < -20 || x > 190) continue; z = 5 + q * 8; box(g, x, fy - z, 8, z + 1); box(g, x - 1, fy - z, 10, 2); if (q > 0.55) box(g, x + 8, fy - 4, 26, 2); }
    // the paving, and what stands on it draws a line on it towards you
    g.fillStyle = hex(p.m[0]); g.fillRect(0, fy, 180, p.H - fy); x = rnd(md(dx, 54)); g.drawImage(pave(p.v).get(p.hue), -120 - x, fy);
    rows(p, fy, p.H, function (y) { var r = y - fy, c = mix(sx, sx + (sx - S.x) * 0.5, r / 60), w = 7 + r * 0.17 + (h(y >> 1, p.v, 37) - 0.5) * 2; return [c - w, c + w]; }, 0);
    both(p, S.x, 1.45, 1.25, 0.55); cuts(p, 0, 6); breaks(p, sl); stands(p);
  }
  // the causeway gives way: cracks that run to you, then a hole with nothing under it
  function breaks(p, k) {
    var g = p.g, i, j, x, y, n, w, c = 180 - p.cx, z; if (!(k > 0.02)) return; g.fillStyle = hex(p.m[0]);
    for (i = 0; i < 6; i++) { x = c + (i - 2.5) * 32; n = (p.H - p.fy) * cl(k * 2.2 - h(i, 1, 38) * 0.7); for (j = 0; j < n; j++) { z = 1 + j / 45; if (j % 5 === 0) x += (h(i, j, 38) - 0.5) * 9 * z; w = (0.6 + k * 2.4) * z * (0.5 + h(i, j >> 2, 39)); box(g, x + (x - c) * j / 60 - w / 2, p.fy + j, w, 1); } }
    if (k > 0.55) { z = sm((k - 0.55) / 0.45); rows(p, p.fy, p.H, function (y) { var r = y - p.fy, q = (h(r >> 2, 1, 40) - 0.5) * 16, w = 62 * z * (1 + r / 70); return [c - w + q - 3, c + w + (h(r >> 2, 2, 40) - 0.5) * 16 + 3]; }, 6); rows(p, p.fy + 1, p.H, function (y) { var r = y - p.fy, q = (h(r >> 2, 1, 40) - 0.5) * 16, w = 62 * z * (1 + r / 70); return [c - w + q, c + w + (h(r >> 2, 2, 40) - 0.5) * 16]; }, 0); lay(p, 1, 0.3, 0, c - 50 * z, p.fy + 14, c + 50 * z, p.H, 0, 0); lay(p, 2, 0.16, 0, c - 44 * z, p.fy + 34, c + 44 * z, p.H, 0, 0); for (i = 0; i < 16; i++) { x = c + (h(i, 1, 41) - 0.5) * 110 * (0.6 + z * 0.4); y = p.fy + 4 + h(i, 2, 41) * 20 + z * z * (30 + h(i, 3, 41) * 60); w = 4 + h(i, 4, 41) * 12; g.fillStyle = hex(p.m[4]); box(g, x, y, w, 2); g.fillStyle = hex(p.m[2]); box(g, x + 1, y + 2, w - 2, 1 + w * 0.3); } }
  }

  // =============================================================== HOUR 2
  function waist(k) { return 14.5 - k * 2.5 + sin(k * M.PI) * 1.6; }                             // half its breadth: k 0 at the guard, 1 under the pommel. Much narrower than the blade under the guard: that is what makes a sword of it
  // cord wound over leather from both sides: it crosses and leaves lozenges
  var hilt = made('hilt', 56, 256, function (X, Y, v) {
    var x = X - 28, f = fl(X + v * 13, Y), s = st(X * 2 + v * 9, Y + v * 5), b = M.asin(cl(x / 16, -1, 1)) * 9, w = 25.6, i = md(Y + b, w), j = md(Y - b, w), n = M.floor((Y + b) / w) + M.floor((Y - b) / w), lit = x < -5 ? 4 : x < 4 ? 3 : 2, m;
    m = i < 7 && !(j < 7 && n & 1) ? i : j < 7 ? j : -1; if (m >= 0) return m < 1 || m >= 6 ? 0 : m < 3 && f < 0.9 ? lit : s < 0.55 ? lit - 1 : 1; return s < 0.16 && x < 0 ? 1 : 0; });
  var guard = made('guard', 344, 44, function (X, Y, v) { var x = X - 172, a = abs(x), f = fl(X + v * 9, Y), s = lev(X + v * 15, Y * 2 + v * 5), k = a > 128 ? (a - 128) / 38 : 0, bot = 18 + k * k * 17 + (a < 40 ? (40 - a) * 0.4 : 0) + (f - 0.5) * 2, c = M.sqrt(x * x + (Y - 17) * (Y - 17)); if (a > 166 + f * 4 || Y > bot) return -1; if (Y < 1) return 0; if (Y < 3) return s > 0.28 ? 5 : 1; if (Y > bot - 2) return 0; if (c < 13) return abs(c - 11) < 1.1 ? 5 : c < 5 ? (x + Y < 15 ? 4 : 1) : 0; if (Y > 7 && Y < 9 && a > 30 && a < 134) return s > 0.3 ? 4 : 0; if (Y > 12 && Y < 13.2 && a > 34 && a < 130) return s > 0.5 ? 2 : 0; if (k > 0 && abs(M.sqrt((a - 146) * (a - 146) + (Y - 16) * (Y - 16)) - 7) < 1) return s > 0.2 ? 4 : 0; return s > 0.93 ? 2 : s < 0.2 ? 1 : 0; });
  var heap = null, sea = made('sea', 384, 90, function (X, Y, v) {      // round heaps before round heaps, each light above and dry shade below
    var i, q, u, w, d, t = -1, s = lev(X + v * 31, Y + v * 11), f = fl(X + v * 7, Y + v * 9) - 0.5; if (!heap) { heap = []; for (i = 0; i < 46; i++) { u = i / 46; heap.push([h(i, 1, 51) * 384, 26 + u * 58 + h(i, 2, 51) * 8, (10 + h(i, 3, 51) * 22) * (0.8 + u * 0.4), 1.3 + h(i, 4, 51) * 1]); } }
    for (i = 45; i >= 0; i--) { q = heap[i]; u = (md(X - q[0] + 192, 384) - 192) / q[3]; w = Y - q[1]; d = M.sqrt(u * u + w * w) + f * 3.5; if (d < q[2]) { t = 6.7 - (w / q[2] + 1 + u / q[2] * 0.4) * 4 + (s - 0.5) * 1.7; break; } }
    if (i < 0) return Y > 66 ? 3 : -1; return M.max(2, M.min(6, rnd(t))); });
  // a mountain of cloud far behind, on either side
  var mount = made('mount', 384, 170, function (X, Y, v) { var i, u, w, d, t, s = lev(X + v * 31, Y + v * 11), f = fl(X + v * 7, Y + v * 9) - 0.5, r, cx, cy, a; for (i = 33; i >= 0; i--) { a = i / 33; cx = (i & 1 ? 300 : 84) + (h(i, 1, 24) - 0.5) * (40 + a * 190); cy = 24 + a * 140 + h(i, 2, 24) * 10; r = 14 + h(i, 3, 24) * 14 + a * 8; u = (md(X - cx + 192, 384) - 192) / 1.15; w = Y - cy; d = M.sqrt(u * u + w * w) + f * 4; if (d < r) { t = 6.5 - (w / r + 1 + u / r * 0.5) * 1.9 + (s - 0.5) * 1.2; return M.max(4, M.min(6, rnd(t))); } } return -1; });
  function plain2(p, y0) { var g = p.g, i, x, y; g.fillStyle = hex(p.m[0]); g.fillRect(0, 0, 180, p.H); lay(p, 1, 0.55, 0, 0, 0, 180, p.H, p.cx * 0.1, 0); lay(p, 2, 0.2, 0, 0, 0, 180, p.H, p.cx * 0.1, 60); g.fillStyle = hex(p.m[5]); for (i = 0; i < 130; i++) { x = h(i, 1, 52) * 200 - 10 - (p.cx - 90) * 0.06; y = y0 - 70 + h(i, 2, 52) * 190; box(g, x, y, 1, 1 + (i % 4 === 0 ? 1 : 0)); } for (i = 0; i < 60; i++) { g.fillStyle = hex(p.m[6]); box(g, i * 3.2, y0 - 14 + 22 * sin(i * 0.07), 3, 1); if (i % 2) { g.fillStyle = hex(p.m[0]); box(g, i * 3.2, y0 - 13 + 22 * sin(i * 0.07), 1, 3); } } }
  function hour2_(p) {
    var g = p.g, o = p.o, da = cl(num(o.dawn, 0)), fy = p.fy, dx = p.cx - 90, sx = num(o.swordX, 180) - p.cx + shake(p, 1), i, y, x, c, w = p.t * (3 + num(o.wind, 0) * 26), low = mix(0, 26, da), top = fy - 14, H = p.H, z;
    g.fillStyle = hex(p.m[6]); g.fillRect(0, 0, 180, H);
    within(p, 0, fy * 0.6, function (y) { return h(y >> 2, 1, 53) > y / (fy * 0.6) + da * 0.5 ? [0, 180] : null; }, function () { lay(p, 5, 0.42, 0, 0, 0, 180, fy * 0.6, dx * 0.05 + w * 0.2, 0); });
    lay(p, 5, 0.12, 0, 0, 0, 180, fy, dx * 0.05 + w * 0.2, 50);
    x = -md(dx * 0.07 + w * 0.12 + 98, 384); z = mount(p.v).get(p.hue); y = rnd(fy - 124 + low * 1.6); g.drawImage(z, rnd(x), y); if (x < -204) g.drawImage(z, rnd(x) + 384, y);
    c = [[-62, 0.12, 0.3], [-46, 0.24, 0.5], [-6, 0.42, 0.8], [34, 0.66, 1.3], [98, 0.9, 1.8]]; for (i = 0; i < 5; i++) { if (fy + c[i][0] > H) break; if (i === 3) under(p, sx, fy, M.min(H, fy + 104 + low)); y = fy + c[i][0] + low * (0.5 + i * 0.3); x = -md(dx * c[i][1] + w * c[i][2] + i * 130, 384); z = sea((p.v + i) % 3).get(p.hue); g.drawImage(z, rnd(x), rnd(y)); if (x < -204) g.drawImage(z, rnd(x) + 384, rnd(y)); if (i > 1 || y + 90 < H) { g.fillStyle = hex(p.m[4]); if (i < 2) g.fillRect(0, rnd(y) + 89, 180, H); } }
    parted(p, function () { plain2(p, fy); }, 3); if (o.part && o.part.k > 0.01) under(p, sx, fy, M.min(H, fy + 60 + low));
    // the grip behind them, as high as a tower, wound with leather, and its pommel
    x = rnd(sx); z = hilt(p.v).get(p.hue); rows(p, fy - top, fy + 1, function (y) { var k = waist((fy - y) / top); return [x - k, x + k]; }, 0); within(p, fy - top, fy + 1, function (y) { var k = waist((fy - y) / top) - 1; return [x - k + (h(y >> 1, p.v, 54) < 0.2 ? 1 : 0), x + k]; }, function () { for (y = fy; y > fy - top; y -= 256) g.drawImage(z, x - 28, y - 256); });
    // the pommel: a wheel of iron, so high that as a rule only its lower rim comes into the picture
    y = fy - top - 21; function wheel(r) { return function (Y) { var k = r * r - (Y - y) * (Y - y); return k <= 0 ? null : [x - M.sqrt(k), x + M.sqrt(k)]; }; } rows(p, y - 25, y + 26, wheel(25), 0); rows(p, y - 22, y + 23, function (Y) { var q = wheel(22)(Y); return q && h(Y >> 1, p.v, 55) > 0.2 ? [q[0], q[0] + 2 + (Y > y ? 1 : 0)] : null; }, 5); within(p, y - 22, y + 23, wheel(20), function () { lay(p, 1, 0.5, 0, x - 24, y - 24, x + 24, y + 24, 0, 0); }); rows(p, y - 13, y + 14, wheel(13), 4); rows(p, y - 11, y + 12, wheel(11.5), 0); g.fillStyle = hex(p.m[3]); box(g, x - 1, y - 8, 3, 17); box(g, x - 8, y - 1, 17, 3);
    g.fillStyle = hex(p.m[0]); box(g, x - 15, fy - 5, 31, 5); g.fillStyle = hex(p.m[4]); for (i = -14; i < 10; i += 3) if (h(i, p.v, 56) < 0.75) box(g, x + i, fy - 5, 3, 1);
    ringing(p, x, fy - 6, top); g.drawImage(guard(p.v).get(p.hue), x - 172, fy); g.fillStyle = hex(p.m[0]);
    cuts(p, 0, 6); stands(p);
  }
  function under(p, sx, fy, H) { rows(p, fy + 8, H, function (y) { var u = (y - fy) / 120, w = mix(27, 17, cl(u)) + (h(y >> 1, p.v, 56) - 0.5) * 1.4; return [sx - w, sx + w]; }, 0); var g = p.g, y; g.fillStyle = hex(p.m[4]); for (y = fy + 16; y < H; y += 3) if (h(y, p.v, 57) < 0.6) box(g, sx - mix(27, 17, cl((y - fy) / 120)) * 0.86, y, 1, 3); g.fillStyle = hex(p.m[2]); for (y = fy + 16; y < H; y += 3) if (h(y, p.v, 60) < 0.7) box(g, sx - 4, y, 1, 3); for (y = fy + 16; y < H; y += 3) if (h(y, p.v, 61) < 0.5) box(g, sx + 4, y, 1, 3); }
  function ringing(p, x, y, H) { var r = num(p.o.ring, 0), g = p.g, i, j, k; if (r < 0.03) return; g.fillStyle = hex(p.m[1]); for (i = 1; i < 4; i++) for (j = 0; j < H; j += 3) if (h(j, i + p.v * 5, 58) < r) { k = 20 + r * i * i * 2.6 * (sin(p.t * 46 + j * 0.07) > 0 ? 1 : 0.6); box(g, x - k, y - j, 1, 3); box(g, x + k, y - j, 1, 3); } }

  // =============================================================== HOUR 3
  var sky3 = made('sky3', 250, 340, function (X, Y, v) { var s = lev(X + v * 37, Y + v * 19), b = big(X, Y * 3, 44), t = 0.5 + (b - 0.4) * 1.4 + (s - 0.5) * 1.3; return t > 1.75 ? 2 : t > 0.75 ? 1 : 0; });
  var white3 = made('white3', 250, 260, function (X, Y, v) { var s = lev(X + v * 31, Y * (1 + 30 / (Y + 30)) + v * 9), f = fl(X, Y + v * 5), t = 5.2 + (s - 0.5) * 1.7 - (Y < 4 ? 1 : 0) - M.min(Y, 120) / 200 - M.max(0, Y - 120) / 110; return f < 0.012 && Y > 8 ? 3 : M.max(2, M.min(6, rnd(t))); });
  function late(p) { var da = cl(num(p.o.dawn, 0)), d = dayOf(p); return d < 0 ? da : d < 0.72 ? mix(da, 1, cl(d / 0.56)) : mix(0, da, cl((d - 0.8) / 0.2)); }      // what the hour is by the great sword's shadow
  function hand(p) {      // where the shadow of the great sword lies on the plain: per row under its foot
    var da = late(p), hy = p.fy - 46, sx = foot3(p), k = mix(1.32, -1.32, sm(da)), fall = sm((num(p.o.turn, 0) - 0.15) / 0.5), W = 1 - fall;
    return { hy: hy, sx: sx, k: k, at: function (y) { var r = y - hy; if (r < 0) return null; var c = sx + k * r, w = (7 + r * 0.92) * W; return w < 1 ? null : [c - w, c + w]; } };
  }
  function foot3(p) { return num(p.o.swordX, 180) - p.cx; }
  function hour3_(p) {
    var g = p.g, o = p.o, tu = cl(num(o.turn, 0)), da = sm(late(p)), fy = p.fy, dx = p.cx - 90, A = hand(p), hy = A.hy, sx = A.sx, L, Rr, i, x, y, q, u = tu < 0.7 ? M.pow(tu / 0.7, 3) : 1 - 0.03 * sin((tu - 0.7) * 20) * (1 - tu), sunx = sx - A.k * 26;
    g.fillStyle = hex(p.m[0]); g.fillRect(0, 0, 180, p.H); g.drawImage(sky3(p.v).get(p.hue), -35 - rnd(dx * 0.08), hy - 340);
    // the light stands on the one side of the sword, and goes over to the other
    L = da < 0.5 ? mix(300, 78, da * 2) : mix(78, 0, da * 2 - 1); Rr = da < 0.5 ? mix(0, 78, da * 2) : mix(78, 300, da * 2 - 1); if (tu > 0) { L = mix(L, 260, sm(tu * 1.6)); Rr = mix(Rr, 260, sm(tu * 1.6)); }
    function side(k, n) { return function (y) { var v = (hy - y) / (fy * n), a = M.sqrt(M.max(0, 1 - v * v)), z = (big(3, y, 41) - 0.5) * 34 + (big(9, y, 13) - 0.5) * 22 + (h(y >> 1, p.v, 43) - 0.5) * 13; if (a <= 0) return null; return [sx - (L > 4 ? L * k * a + z * M.min(1, L / 60) : 0), sx + (Rr > 4 ? Rr * k * a - z * M.min(1, Rr / 60) : 0)]; }; }
    within(p, 0, hy, side(1.35, 1.5), function () { lay(p, 2, 0.7, 0, 0, 0, 180, hy, dx * 0.08, 0); }); within(p, 0, hy, side(1.16, 1.2), function () { lay(p, 3, 0.8, 0, 0, 0, 180, hy, dx * 0.08, 20); });
    rows(p, 0, hy, side(1, 0.96), 4); rows(p, hy - fy * 0.5, hy, side(0.9, 0.5), 5); within(p, 0, hy, side(1, 0.96), function () { lay(p, 5, 0.32, 0, 0, 0, 180, hy, dx * 0.08, 50); });
    rows(p, hy - 60, hy, function (y) { var r = 54, d = hy + 8 - y, k = r * r - d * d; if (k <= 0) return null; k = M.sqrt(k) + (h(y >> 1, p.v, 44) - 0.5) * 4; q = side(1, 1.4)(y); return [M.max(sunx - k, q ? q[0] : 0), M.min(sunx + k, q ? q[1] : 0)]; }, 6);
    // the plain
    g.drawImage(white3(p.v).get(p.hue), -35 - rnd(dx * 0.2), hy);
    var E = function (y) { var q = A.at(y), z; if (!q) return null; z = 1 + (y - hy) / 40; return [q[0] + (h(y >> 1, p.v, 45) - 0.5) * 3 * z, q[1] + (h(y >> 1, p.v, 46) - 0.5) * 3 * z]; };
    rows(p, hy, p.H, E, 0); within(p, hy, p.H, E, function () { lay(p, 1, 0.24, 0, 0, hy, 180, p.H, dx * 0.7, 0); });
    parted(p, function () { g.fillStyle = hex(p.m[6]); g.fillRect(0, 0, 180, p.H); }, 4);
    // old blades far off, small
    for (i = 0; i < 46; i++) { q = h(i, 1, 47); x = h(i, 2, 47) * 330 - 75 - dx * (0.4 + q * 0.4); y = hy + 1 + q * q * 26; if (abs(x - sx) < 20) continue; u = u; var S = A.at(y), dk = S && x > S[0] && x < S[1]; blade(p, x + shake(p, i), y, 4 + q * 15, i % 5 === 2 ? 2 : 0, (h(i, 3, 47) - 0.5) * 5, -1, dk ? 4 : 0); if (!dk) { g.fillStyle = hex(p.m[1]); box(g, x + A.k * 3, y, 1 + A.k * 5, 1); } }
    great(p, sx, hy + 7, 24, fy * 0.95, num(o.swordA, 0) + u * 87, { rim: [da < 0.6 ? 5 : 2, da > 0.4 ? 5 : 2, 0.8], in: 1, hum: [4, 3, 2], guard: 2.2 });
    if (tu > 0.6 && tu < 1) for (i = 0; i < 40; i++) { q = (tu - 0.6) / 0.4; x = sx + h(i, 1, 48) * 130; y = hy + 6 - q * (10 + h(i, 2, 48) * 46) * (1 - q * 0.6); g.fillStyle = hex(p.m[3 + i % 3]); box(g, x + (h(i, 3, 48) - 0.5) * 60 * q, y, (4 + h(i, 4, 48) * 18) * (1 - q * 0.6), 1 + i % 3); }
    both(p, sunx, 1.3, 0.9, 0.55); cuts(p, 0, 3); stands(p);
  }
  // Both stay as they are, black and brown, wherever they stand: what parts them from the shadow is a torn edge of bone round the whole outline (duel_body.js, rim)

  // =============================================================== the whole picture: an hour, or two while one becomes the other
  var HOURS = [hour0_, hour1_, hour2_, hour3_].map(function (f, n) { return function (p) { if (G.lay) G.lay('duel', 'back', { hour: n }); f(p); }; }), lt = 0;      // each hour in its own inks, also where two of them are seen at once
  function moved(p, dy, o) { var q = {}, k; for (k in p) q[k] = p[k]; q.fy = p.fy + rnd(dy); if (o) { q.o = {}; for (k in p.o) q.o[k] = p.o[k]; for (k in o) q.o[k] = o[k]; } return q; }
  function shut(g, x, y, w, hh, f) { if (hh < 1) return; g.save(); g.beginPath(); g.rect(x, rnd(y), w, rnd(hh)); g.clip(); f(); g.restore(); }
  function travel(p, n, e, dir) {                                    // dir 1: up the blade, -1: down it. The blade is always there; the air goes by
    var L = 620, g = p.g, d = L * e * dir, a = moved(p, d, { turn: 0, shade: false, neg: false, slab: n === 1 ? 1 : 0, dawn: 1 }), b = moved(p, d - L * dir, { turn: 0, hour: n + 1, slab: 0, dawn: 0, shade: false, neg: e > 0.95, cuts: [], stands: [], part: null }), x = rnd(num(p.o.swordX, 180) - p.cx), y, i, w = 30, v;
    v = cl(4 * e * (1 - e)); g.fillStyle = hex(p.m[n === 1 ? 4 : 5]); g.fillRect(0, 0, 180, p.H); lay(p, 3, 0.3, 0, 0, 0, 180, p.H, 0, -d); lay(p, 5, 0.4, 0, 0, 0, 180, p.H, 60, -d * 1.3 + 40);
    if (dir > 0) { if (d < p.H) shut(g, 0, d - 20, 180, p.H - d + 20, function () { HOURS[n](a); }); if (b.fy + 60 > 0) shut(g, 0, 0, 180, b.fy + 90, function () { HOURS[n + 1](b); }); bank(p, d - 20, 1); bank(p, b.fy + 86, 2); }
    else { if (a.fy + 70 > 0) shut(g, 0, 0, 180, a.fy + 80, function () { HOURS[n](a); }); if (b.fy - p.fy < p.H) shut(g, 0, b.fy - p.fy, 180, p.H, function () { HOURS[n + 1](b); }); bank(p, a.fy + 80, 1); bank(p, b.fy - p.fy - 120 * sm((e - 0.93) / 0.07), 2); y = b.fy - p.fy + 62; if (y > 62 && y < p.H) { rows(p, 0, y, function (r) { var q = (h(r >> 1, p.v, 94) - 0.5) * 1.6; return [x - 11 + q, x + 12 + q]; }, 0); g.fillStyle = hex(p.m[5]); for (i = 0; i < y; i += 4) if (h(i >> 2, p.v, 96) < 0.7) box(g, x + 11, i, 1, 4); } }
    y = v * 1.3; if (y > 0.06) { w = mix(12, 32, cl(y)); rows(p, 0, p.H, function (r) { var q = (h(r + rnd(d) >> 1, 3, 95) - 0.5) * 2; return [x - w + q, x + w + q]; }, 0); lay2(p, 1, x - w + 3, x + w - 3, -d * 1.6); g.fillStyle = hex(p.m[5]); for (i = 0; i < p.H; i += 4) if (h(i - rnd(d) >> 2, p.v, 96) < 0.75) box(g, x - w, i, 1, 4); for (i = 0; i < 26 * v; i++) { r_(p, i, d); } }
  }
  function bank(p, y, k) { var z = sea(p.v).get(p.hue), x = -md(p.cx * 0.7 + k * 170, 384), g = p.g, i; y = rnd(y); if (y > p.H + 60 || y < -150) return; g.drawImage(z, x, y - 50); if (x < -204) g.drawImage(z, x + 384, y - 50); for (i = 0; i < 4; i++) lay(p, i < 1 ? 3 : 4, 0.7 - i * 0.18, 0, 0, y + 38 + i * 9, 180, y + 49 + i * 9, k * 50, -y); }
  function r_(p, i, d) { var g = p.g, l = 20 + h(i, 1, 97) * 90, x = h(i, 2, 97) * 180, y = md(h(i, 3, 97) * 700 + d * (1.4 + h(i, 4, 97)), p.H + 200) - 100; g.fillStyle = hex(p.m[i % 3 ? 6 : 1]); box(g, x, y, i % 4 ? 1 : 2, l); }
  function lay2(p, t, x0, x1, oy) { p.g.save(); p.g.beginPath(); p.g.rect(x0, 0, x1 - x0, p.H); p.g.clip(); lay(p, t, 0.4, 1, x0, 0, x1, p.H, 0, oy); p.g.restore(); }

  // night over the same place: the seven tones two steps down. Extra rows of the kit's own table, so every sheet has them too
  var DARK = [K.HUES.length, K.HUES.length + 1, K.HUES.length + 2]; (function () { var m = K.HUES[0]; [[0, 1, 2, 3, 3, 4, 5], [0, 0, 1, 2, 2, 3, 4], [0, 0, 1, 1, 2, 2, 3]].forEach(function (l) { K.HUES.push(l.map(function (j) { return m[j]; })); if (G.derive) G.derive(K.HUES.length - 1, l); }); })();
  function hueOf(p) { var o = p.o, n = num(o.night, 0), d = o.day; if (typeof d === 'number') n = M.max(n, d < 0.42 ? 0 : d < 0.6 ? (d - 0.42) / 0.18 : d < 0.88 ? 1 : (1 - d) / 0.12); return p.hue || n < 0.2 ? p.hue : DARK[n < 0.45 ? 0 : n < 0.75 ? 1 : 2]; }
  function heaven(p) {                                               // o.day: what goes over the sky while somebody watches over you
    var d = p.o.day, moon, u, x, y, r, m = p.m; if (typeof d !== 'number' || d <= 0 || d >= 1) return; moon = d > 0.58; if (!moon && (p.o.hour === 1 || p.o.hour === 3)) return; u = moon ? (d - 0.58) / 0.36 : d / 0.56; if (u > 1) return; x = mix(-30, 210, u); y = p.fy - 40 - sin(u * M.PI) * M.min(90, p.fy * 0.55); r = moon ? 15 : 25;
    p.m = p.hue ? m : K.HUES[0]; if (p.hue >= 4) p.m = K.HUES[0]; rows(p, y - r - 3, y + r + 4, function (Y) { var k = (r + 3) * (r + 3) - (Y - y) * (Y - y); return k <= 0 ? null : [x - M.sqrt(k), x + M.sqrt(k)]; }, moon ? 0 : 1); rows(p, y - r, y + r + 1, function (Y) { var k = r * r - (Y - y) * (Y - y); if (k <= 0) return null; k = M.sqrt(k) + h(Y >> 1, p.v, 98) * 1.6; return [x - k, x + k]; }, 6); p.m = m;
  }
  D.place = G.place({
    id: 'duel', bounds: [-20, 380], wind: 0.1, build: function () { var v; [sky0, wet, sky1, pave, sea, mount, hilt, guard, sky3, white3].forEach(function (f) { for (v = 0; v < 3; v++) f(v).get(0); }); return Q; },
    rush: function (p) { var m = p.m, n = p.o.hour; return n === 2 ? [m[5], m[4], m[6], m[6], m[3], m[1]] : n === 0 ? [m[0], m[0], m[1], m[2], m[4]] : [m[0], m[2], m[3], m[4], m[5]]; },
    floor: function () { /* the hours draw it with the rest */ },
    back: function (p) {
      var o = p.o, n = cl(num(o.hour, 0) | 0, 0, 3), tu = cl(num(o.turn, 0)), S = D.stage, dt = p.t - lt, g = p.g, z; lt = p.t; p.H = 440;
      if (dt > 0 && dt < 0.2 && o.ring > 0 && !o.hold) { o.ring = M.max(0, o.ring - dt * (0.18 + o.ring * 0.9)); }
      z = hueOf(p); if (z !== p.hue) { p.hue = z; p.m = K.HUES[z]; }
      if (n === 1 && tu > 0.3) travel(p, 1, sm((tu - 0.3) / 0.7), 1); else if (n === 2 && tu > 0.02) travel(p, 2, sm(tu), -1);
      else { HOURS[n](p); if (n === 0 && tu > 0.6) { z = 430 * sm((tu - 0.6) / 0.4); within(p, 0, p.H, function (y) { var u = y - p.fy + 20, k = z * z - u * u; if (k <= 0) return null; k = M.sqrt(k) + (h(y >> 1, p.v, 25) - 0.5) * 30 + (h(y >> 3, 1, 25) - 0.5) * 30; return [90 - k, 90 + k]; }, function () { HOURS[1](moved(p, 0, { hour: 1, turn: 0, dawn: 0, slab: 0, cuts: [], stands: [], part: null })); }); } }
      heaven(p);
    },
    front: function (p) { p.H = 440; var o = p.o, z = hueOf(p); if (z !== p.hue) { p.hue = z; p.m = K.HUES[z]; } if (o.hour === 0 && !(o.turn > 0.5)) front0(p); }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
