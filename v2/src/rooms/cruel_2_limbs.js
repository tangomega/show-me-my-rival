// SHOW ME MY RIVAL 2.0 - the Cruel, form 5: THE LIMBS. The pillars were its legs. You are as high as its ankle, and nobody has ever seen all of it. See cruel_FIGHT.md.
// This file draws the whole of form 5 (the place only calls back, floor, front) and holds its blows. S.V is nothing but a mark where it is hit.
//   o.limbs[i]  { x foot (world), up its height, hx hip (world), hy how high the hip is, kn which way the knee goes (-1 | 1, may pass through 0), far 1 black and behind | 0 bone, own 0..1 (1: it does not shift by itself) }
//   o.head      { x, y (up is negative), r degrees, w its turn about its neck (degrees: 0 it looks at you, 90 edge on), v how far it looks straight down (90: a hoop), loop 1: its near half is drawn before you, s size, on, nx ny where the neck comes from, front, bare: no scarf }
//   o.hand      { x, y the palm, r (0: from above, the fingers hang down), s, g grip 0..1, sp spread, on, dark, front, m -1 mirrored }     o.hand2 the same, a second one
//   o.you your size   o.rise how far the eye has climbed (units)   o.tip degrees the horizon lies over, about o.tipx   o.surge what runs through the white ground
//   Everything of it is moved with to(thing, { x: 3 }, seconds, ease, delay): it goes on while the move waits, and also between the moves.
(function (R) {
  'use strict';
  if (!R.Pale || !R.PalePlace) return;
  var M = Math, PI = M.PI, H = R.Fort.H, O = R.Art.pale7, K = R.Grit.kit, DEF = R.PalePlace.sheets, SH = {}, Q = R.Pal.R7, INK = Q.night[0], T = 0, cur = null;
  var X = R.Limbs = {}, S = null, LP = null;

  // ================================================================ its bones: sheets, each in bone and in black (name + 'K')
  function ex(v) { return M.exp(-v * v); }
  // d: how far inside, q: -1 .. 1 across it (light comes from the left)
  function pix(d, q, x, y, v, k) {
    var f = K.fl(x + v * 40, y + v * 11), s = K.st(y + v * 17, x * 2 + v * 29); d += (f - 0.5) * 2.6;
    if (d < -1.5) return -1; if (d < 0.7) return 0;
    if (k) return q < -0.35 && d < 4.4 ? (s > 0.62 ? 4 : s > 0.3 ? 2 : 0) : q > 0.6 && d < 2.4 && s > 0.7 ? 2 : s > 0.965 ? 2 : 0;
    return q > 0.52 ? (s > 0.8 ? 2 : 0) : q > 0.24 ? (s > 0.6 ? 0 : s < 0.2 ? 3 : 4) : s > 0.95 ? 0 : s > 0.9 ? 3 : s < 0.06 ? 4 : 5;
  }
  function both(n, w, h, f) { [0, 1].forEach(function (k) { DEF[n + (k ? 'K' : '')] = function (KK) { return KK.sheets(w, h, function (x, y, v) { var q = f(x + 0.5, y + 0.5); return q ? pix(q[0], q[1], x, y, v, k) : -1; }); }; }); }
  function long(x, y, w, y0, y1) { return [M.min(w - M.abs(x), y - y0, y1 - y), x / w]; }
  both('thigh', 64, 224, function (x, y) { var u = y / 224, w = 12.5 + 8 * ex(u / 0.1) + 13 * ex((1 - u) / 0.085) - 1.4 * M.sin(u * PI), a = x - 32; return long(a, y, w, 2, 222 - 7 * ex(a / 5) - M.pow(M.abs(a) / 26, 4) * 10); });
  both('shin', 60, 172, function (x, y) { var u = y / 172, a = x - 30 - 4 * M.sin(u * 3.1), w = 10.5 + 11 * ex(u / 0.1) - 2.4 * u, z = u > 0.6 ? 1 - M.pow((u - 0.6) / 0.4, 1.5) : 1, q = long(a, y, w * z + 0.8, 2 + M.pow(M.abs(a) / 22, 4) * 6, 172); if (y > 26 && y < 62 && a > 0) q[0] = M.max(q[0], (62 - y) * 0.24 + w * 0.9 - a - 3); return q; });
  both('cap', 40, 40, function (x, y) { x -= 20; y -= 20; var r = M.sqrt(x * x * 1.12 + y * y), c = M.abs(y - x * 0.4 - 3) < 0.9 && x > -4 ? -0.4 : 9; return [M.min(15 - r, c), x / 15]; });
  both('pha', 30, 66, function (x, y) { var u = y / 66, a = x - 15; return long(a, y, 8.6 + 5 * ex(u / 0.16) + 4.4 * ex((1 - u) / 0.15), 1 + a * a * 0.03, 65 - a * a * 0.03); });
  both('nail', 30, 74, function (x, y) { var u = y / 74, a = x - 15 - 5 * u * u * 1.2; return long(a, y, (10.4 + 3 * ex(u / 0.14)) * (1 - M.pow(u, 1.6)) + 0.6, 1 + a * a * 0.03, 74); });
  // the back of a hand: four long bones out of one wrist, and dark between them
  both('palm', 88, 86, function (x, y) { var u = y / 86, i, b = [-99, 0], a, w, d; x -= 44; for (i = 0; i < 4; i++) { a = x - (i - 1.5) * (7 + u * 13.4); w = 7.8 + 4 * ex((1 - u) / 0.14) + 2 * ex(u / 0.2); d = M.min(w - M.abs(a), 85 - a * a * 0.04 - y, y - 1); if (d > b[0]) b = [d, a / w * 0.9]; } if (b[0] < -1 && u < 0.86) return M.abs(x) < 14 + u * 22 ? [0.3, 0] : null; return b; });
  // one stone of its neck: a body, two wings, and the thorn at its back
  both('vert', 60, 30, function (x, y) { x -= 32; y -= 14; var a = M.abs(x), d = M.min(11 - a + M.abs(y) * 0.14, 8.6 - M.abs(y)), w = 5 * (1 - (a - 8) / 20) - M.abs(y - 2 - (a - 8) * 0.32); if (a > 8 && a < 27) d = M.max(d, x < 0 ? w * 1.3 : w * 0.8); return [d, x / 12]; });
  // the rim, exactly the one of the body (cruel_0_body.js: RIM, MASKS), a hole in the shape of the mask he wore
  var RIM = [-9.4, 11, -3, 14.6, 5, 13.4, 10.4, 7.6, 10, -2, 7, -10.4, 1.6, -15, -4, -13.6, -9, -7, -11, 2], MA = [3.2, 4.8, 5.5, 5.8, 5.75, 5.5, 5, 4.3, 3.4, 2.2, 0.6];
  function rimD(x, y) { var i, j, n = RIM.length, d = 99, c = false, ax, ay, bx, by, t, u; for (i = 0, j = n - 2; i < n; j = i, i += 2) { ax = RIM[i]; ay = RIM[i + 1]; bx = RIM[j]; by = RIM[j + 1]; if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) c = !c; t = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) * (bx - ax) + (by - ay) * (by - ay)); t = t < 0 ? 0 : t > 1 ? 1 : t; u = (ax + (bx - ax) * t - x) * (ax + (bx - ax) * t - x) + (ay + (by - ay) * t - y) * (ay + (by - ay) * t - y); if (u < d) d = u; } d = M.sqrt(d); return c ? d : -d; }
  function holeD(x, y) { var v = (8.9 - y) / 18.2 * 10, i, w; if (v < 0) return -M.hypot(v * 1.8, M.max(0, M.abs(x + 0.4) - 3)); if (v >= 10) return -M.hypot((v - 10) * 1.8 + 0.4, x + 0.4); i = v | 0; w = MA[i] + (MA[i + 1] - MA[i]) * (v - i); return M.min(w - M.abs(x + 0.4), v * 1.8 + 0.6); }
  var CK = [[8.8, 6.4], [7.2, 4.6], [7.6, 3.4], [5.4, 2.2]];
  function crack(x, y) { var i, a, b, t, d = 99, u; for (i = 0; i < 3; i++) { a = CK[i]; b = CK[i + 1]; t = ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1])); t = t < 0 ? 0 : t > 1 ? 1 : t; u = M.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - y); if (u < d) d = u; } return d; }
  function ringSheet(sc, w, h, k) {
    return function (KK) { return KK.sheets(w, h, function (x, y, v) {
      var X0 = (x + 0.5 - w / 2) / sc, Y0 = (h / 2 - y - 0.5) / sc, f = K.fl(x + v * 40, y + v * 11), s = K.st(y + v * 17, x * 2 + v * 29), a = rimD(X0, Y0) * sc + (f - 0.5) * 4, b = holeD(X0, Y0) * sc + (f - 0.5) * 3;
      if (a < -1.5 || b > 0.8) return -1; if (a < 1 || b > -1.4) return 0;
      if (k) return a < 5 && X0 < 0 ? (s > 0.5 ? 4 : 1) : b > -4 && X0 > 2 ? (s > 0.6 ? 2 : 0) : s > 0.96 ? 2 : 0;
      if (crack(X0, Y0) * sc < 1.3 + f) return 0; if (b > -5.4 && X0 < -1) return s > 0.5 ? 2 : 0;                    // the inner wall of the hole, on the side the light comes from
      return X0 > 7.2 && Y0 < 8.4 || X0 > 5 && Y0 < -5 && Y0 < 3 - X0 * 1.6 ? (s > 0.78 ? 2 : 0) : X0 > 5.8 && Y0 < 9 && s > 0.6 ? 0 : s > 0.955 ? 0 : s > 0.9 ? 3 : s < 0.06 ? 4 : 5;
    }); }; }
  DEF.rim = ringSheet(5, 128, 164, 0); DEF.rimK = ringSheet(5, 128, 164, 1); DEF.ring = ringSheet(4.9, 120, 170, 0);
  // the white ground, seen from far too low; behind it a second, that is only breath
  DEF.bank = function (KK) { return KK.sheets(260, 120, function (x, y, v) { var a = x / 260 * PI * 2, e = 46 + 11 * M.sin(a * 2 + v * 0.3) + 7 * M.sin(a * 5 - v * 0.6) + 5 * M.sin(a * 12 + v), s = K.st(x + v * 37, y * 2 + v * 7), f = K.fl(x + v * 19, y), u = K.st(y + v * 5, x * 3 + v * 3), d = y - e + (f - 0.5) * 9; return d < -26 ? -1 : d < -8 ? (u > 0.9 + (-8 - d) * 0.004 ? (d > -15 ? 4 : 2) : -1) : d < -3 ? (s > 0.5 ? 3 : u > 0.7 ? 4 : -1) : d < 3 ? (s > 0.6 ? 5 : s > 0.3 ? 3 : 1) : s > 0.93 - (d > 26 ? -0.05 : 0) ? 4 : 5; }); };
  DEF.haze = function (KK) { return KK.sheets(260, 150, function (x, y, v) { var a = x / 260 * PI * 2, e = 52 + 22 * M.sin(a + 1 + v * 0.2) + 12 * M.sin(a * 3 - v * 0.4), u = K.st(y + v * 23, x * 3 + v * 31), s = K.st(x + v * 11, y * 3), d = (y - e) / 98; return d < 0 ? -1 : u > 1.02 - d * 0.62 ? (u > 0.86 && d > 0.3 ? 3 : 2) : s > 0.9 - d * 0.4 && d > 0.12 ? 1 : -1; }); };

  function sheet(n) { return SH[n] || (SH[n] = R.PalePlace.sheets[n](K)); }
  function im(p, n) { return sheet(n)[p.v].get(p.hue); }
  function put(p, n, x, y, ax, ay, a, sx, sy, y0, h0) { var g = p.g, c = im(p, n); g.save(); g.translate(M.round(x * 2) / 2, M.round(y * 2) / 2); g.rotate(a); if (sx !== 1 || sy !== undefined && sy !== 1) g.scale(sx, sy === undefined ? sx : sy); if (h0) g.drawImage(c, 0, y0, c.width, h0, -ax, y0 - ay, c.width, h0); else g.drawImage(c, -ax, -ay); g.restore(); }

  // ================================================================ what moves: tweens on the clock of the stage
  function eIO(p) { return p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p); }
  function eIn(p) { return p * p * p; } function eOut(p) { p = 1 - p; return 1 - p * p * p; } function eLin(p) { return p; }
  function eBell(p) { return p * 0.55 + eIO(p) * 0.45; }
  function eOver(p) { p = 1 - p; return 1 - p * p * p * M.cos(p * 2.4) * 1 + M.sin((1 - p) * PI) * 0.07; }                       // a little too far, and back: weight
  function to(o, q, sec, ease, wait) { var l = o.tw || (o.tw = []), k; for (k in q) { if (!wait) o.tw = l = l.filter(function (z) { return z.k !== k; }); l.push({ k: k, a: null, b: q[k], t: T + (wait || 0), d: M.max(0.001, sec || 0), e: ease || eIO }); } return o; }
  function run(o) { var l = o && o.tw, i, z, p; if (!l || !l.length) return; for (i = 0; i < l.length; i++) { z = l[i]; if (T < z.t) continue; if (z.a === null) z.a = typeof o[z.k] === 'number' ? o[z.k] : z.b; p = (T - z.t) / z.d; if (p >= 1) { o[z.k] = z.b; l.splice(i--, 1); } else o[z.k] = z.a + (z.b - z.a) * z.e(p); } }
  function tick(p) { var o = p.o, i, s; T = p.t; run(o); for (i = 0; i < o.limbs.length; i++) run(o.limbs[i]); run(o.head); run(o.hand); run(o.hand2); s = o.surge; for (i = s.length - 1; i >= 0; i--) if (T - s[i].t > 2.2 || T < s[i].t) s.splice(i, 1); }

  // how it stands when nothing happens. Two of bone before you, three in black behind
  var BASE = [{ x: 138, hx: 172, hy: 318, kn: -1, far: 1 }, { x: 212, hx: 186, hy: 324, kn: 1, far: 1 }, { x: 290, hx: 236, hy: 326, kn: 1, far: 1 }, { x: 112, hx: 148, hy: 338, kn: -1, far: 0 }, { x: 254, hx: 224, hy: 342, kn: 1, far: 0 }];
  var HEAD = { x: 204, y: -122, r: -8, w: 0, s: 0.82, on: 1, nx: 268, ny: -330, front: 0 }, HAND = { x: 300, y: -330, r: 0, s: 1, g: 0.3, sp: 1, on: 0, dark: 0, front: 0, m: 1, pt: 0 };
  function copy(a) { var r = {}, k; for (k in a) r[k] = a[k]; return r; }
  X.limbs = function () { return BASE.map(function (b) { var l = copy(b); l.up = 0; l.own = 0; return l; }); }; X.head = function () { return copy(HEAD); }; X.hand = function () { return copy(HAND); };
  X.BASE = BASE; X.HEAD = HEAD; X.to = to;

  // ================================================================ drawn
  // a limb: from the foot, a bone to the knee, a bone to a hip that nobody sees. In between nothing happens, except that one of them is, now and then, not where it was a moment ago
  function shift(l, i, t) { var u = t / 13 - i * 0.4, n = M.floor(u), f = (u - n) * 13, a = K.h(i, n - 1 & 63, 5) * 14 - 7, b = K.h(i, n & 63, 5) * 14 - 7, e = f < 1.1 ? eIO(f / 1.1) : 1, z = 1 - (l.own || 0); return [(a + (b - a) * e) * z, f < 1.1 ? M.sin(e * PI) * 9 * z : 0]; }
  var A1 = 164, A2 = 206;
  function joint(l, i, p, q) {                                      // -> q: foot, knee, hip on the picture, and the size
    var w = shift(l, i, p.t), s = l.far ? 0.78 : 1, cx = p.cx, fx = l.x + w[0] - cx, fy = p.fy + 2 - l.up - w[1] - (l.far ? 1 : 0), hx = l.hx + w[0] * 0.3 + M.sin(p.t * 0.7 + i * 1.9) * 2 - cx, hy = p.fy - l.hy * s + M.sin(p.t * 0.5 + i) * 1.6, dx, dy, d, a, c, L1 = A1 * s, L2 = A2 * s, h;
    if (l.far) { fx = 90 + (fx - 90) * 0.92; hx = 90 + (hx - 90) * 0.92; }
    hy -= l.up * (l.hi || 0); dx = hx - fx; dy = hy - fy; d = M.sqrt(dx * dx + dy * dy) || 1; if (d > (L1 + L2) * 0.995) L2 = d / 0.995 - L1; if (d < 60) d = 60;
    a = (d * d + L1 * L1 - L2 * L2) / (2 * d); h = M.sqrt(M.max(0, L1 * L1 - a * a)) * l.kn; c = M.sqrt(dx * dx + dy * dy) || 1; dx /= c; dy /= c;
    q.fx = fx; q.fy = fy; q.kx = fx + dx * a - dy * h; q.ky = fy + dy * a + dx * h; q.hx = hx; q.hy = hy; q.s = s; q.k1 = M.hypot(q.kx - fx, q.ky - fy) / (A1 * s); q.k2 = M.hypot(q.kx - hx, q.ky - hy) / (A2 * s); return q;
  }
  var J = {};
  function limb(p, l, i) {
    var q = joint(l, i, p, J), k = l.far ? 'K' : '', s = q.s * (l.k || 1), m = l.kn < 0 ? -1 : 1, a;
    l.jx = q.kx + p.cx; l.jy = q.ky - p.fy; l.jf = q.fx + p.cx; l.jh = q.hx + p.cx; l.ji = q.hy - p.fy; if (q.fx < -110 && q.kx < -40 || q.fx > 290 && q.kx > 220) return;
    a = M.atan2(q.kx - q.hx, q.ky - q.hy); put(p, 'thigh' + k, q.kx, q.ky, 32, 210, -a, s, s * q.k2);
    a = M.atan2(q.fx - q.kx, q.fy - q.ky); if (l.off) { put(p, 'shin' + k, l.off.x - p.cx, p.fy + 2, 30, 171, l.off.a, s * m, s * q.k1 * 1.03, 152, 20); put(p, 'shin' + k, q.fx, q.fy, 30, 171, -a, s * m, s * q.k1 * 1.03, 0, 151); } else put(p, 'shin' + k, q.fx, q.fy, 30, 171, -a, s * m, s * q.k1 * 1.03); l.ja = -a;
    put(p, 'cap' + k, q.kx + m * 4 * s, q.ky + 2 * s, 20, 20, -a, s);
  }
  // the neck: stone upon stone out of the dark, along a bent line. The scarf hangs from it, as long as you are high, six times
  function bez(a, b, c, u) { var v = 1 - u; return v * v * a + 2 * u * v * b + u * u * c; }
  function neck(p, h) {
    var s = h.s, r = h.r * PI / 180, x1 = h.x - p.cx + M.sin(r) * 62 * s, y1 = p.fy + h.y - M.cos(r) * 62 * s, x0 = h.nx - p.cx, y0 = p.fy + h.ny, xm = (x0 + x1) / 2 + (x0 - x1) * 0.55 + M.sin(p.t * 0.6) * 5, ym = y1 - M.max(30, (y1 - y0) * 0.5) - 14 * s, n = M.max(5, M.min(18, M.round(M.hypot(x1 - x0, y1 - y0) / (17 * s)))), i, u, x, y, q, z;
    for (i = 0; i <= n; i++) { u = i / n; x = bez(x0, xm, x1, u); y = bez(y0, ym, y1, u); q = M.atan2(bez(y0, ym, y1, u + 0.02) - y, bez(x0, xm, x1, u + 0.02) - x) - PI / 2; z = s * (1.25 - u * 0.4); if (y > -30) put(p, h.dark ? 'vertK' : 'vert', x, y, 32, 14, q, z); if (i === n - 2) { h.kx = x; h.ky = y - p.fy; } }
  }
  function head(p, h, half) {
    if (!h || !h.on) return; var r = (h.r + M.sin(p.t * 0.43) * 2.4) * PI / 180, w = (h.w + M.sin(p.t * 0.31) * 9) * PI / 180, c = M.cos(w), s = h.s, x = h.x - p.cx, y = p.fy + h.y + M.sin(p.t * 0.5) * 2, i, k = h.dark ? 'rimK' : 'rim', e = M.sin(w) * 15 * s, v = (h.v || 0) * PI / 180, b = M.cos(v), u = M.sin(v) * 13 * s;
    if (!half && !h.alone) neck(p, h); if (M.abs(c) < 0.08) c = 0.08; if (half) { p.g.save(); p.g.beginPath(); if (h.loop === 2) p.g.rect(x, y - 200, 220, 400); else p.g.rect(-20, y, 220, 200); p.g.clip(); }
    for (i = 3; i > 0; i--) put(p, 'rimK', x + e * i / 3, y + u * i / 3, 64, 82, r, s * c, s * b);
    put(p, k, x, y, 64, 82, r, s * c, s * b); if (half) p.g.restore(); else if (!h.alone) red(p, h);
  }
  // cloth that is much too slow for its size: that is how you know the size
  function red(p, h) {
    if (h.kx === undefined) return; var i, j, n = 46, x = h.kx, y = h.ky + p.fy, a, w, t = p.t, c = Q.cloth, b, z = h.s / 0.82;
    for (j = h.bare ? 4 : 0; j < 4; j++) { x = h.kx + (j >> 1) * 3; y = h.ky + p.fy; for (i = 0; i < (j > 1 ? n * 0.66 : n); i++) { a = M.sin(t * 0.9 - i * 0.13 + (j >> 1) * 1.7) * 0.5 + M.sin(t * 0.37 + i * 0.06) * 0.25 + (h.wind || 0) * M.min(1, i / 12); x += M.sin(a) * 2.6 * z; y += M.cos(a) * 2.6 * z; w = (3 + M.min(1, i / 9) * 6 + M.sin(i * 0.5 - t * 1.6) * 1.5) * z * (i > n - 5 ? 0.6 : 1); b = M.sin(i * 0.31 - t * 1.4 + (j >> 1));
      if (!(j & 1)) K.fill(p.g, INK, x - w / 2 - 1, y - 1, w + 2, 5); else { K.fill(p.g, j > 1 ? c[2] : c[b > 0.2 ? 4 : b > -0.7 ? 3 : 2], x - w / 2, y, w, 3.4); if (j < 2 && b > -0.2) K.fill(p.g, c[2], x + w * 0.2, y, 1.4, 3.4); } } }
    x = h.kx; y = h.ky + p.fy; K.fill(p.g, INK, x - 5, y - 5, 10, 13); K.fill(p.g, p.m[5], x - 4, y - 4, 8, 9); K.fill(p.g, p.m[5], x - 3, y + 5, 6, 2); K.fill(p.g, INK, x - 3, y, 2, 1); K.fill(p.g, INK, x + 1, y, 2, 1);      // and the mask he wore, no larger than it ever was
  }
  // a hand, and the arm it hangs on
  var FI = [[-30, 40, -13, 0.94], [-10, 44, -4, 1.06], [11, 43, 5, 1.02], [30, 38, 14, 0.86]];
  function hand(p, h) {
    if (!h || !h.on) return; var g = p.g, k = h.dark ? 'K' : '', i, j, f, b, x, y, c, G = h.g, n = [['pha', 58], ['pha', 48], ['nail', 72]], z, w = M.sin(p.t * 0.8) * 1.5;
    g.save(); g.translate(M.round((h.x - p.cx) * 2) / 2, M.round((p.fy + h.y) * 2) / 2); g.rotate(h.r * PI / 180); g.scale(h.s * (h.m || 1), h.s);
    put(p, 'thigh' + k, 4, -30, 32, 212, 0.06, 1.25, 1.5);
    function finger(f, dir, len) { x = f[0]; y = f[1]; b = f[2] * (h.sp === undefined ? 1 : h.sp) * (1 - G * 0.6) + w; z = f[4] && h.pt ? G * (1 - h.pt) : G; c = [z * 14 - 10, (f[4] && h.pt ? 5 : 16) + z * 62, (f[4] && h.pt ? 6 : 20) + z * 58]; for (j = f.length > 4 ? 0 : 1; j < 3; j++) { b += c[j] * dir; z = b * PI / 180; put(p, n[j][0] + k, x, y, 15, 5, -z, f[3] * dir, f[3] * len); x += M.sin(z) * (n[j][1] - 4) * f[3] * len; y += M.cos(z) * (n[j][1] - 4) * f[3] * len; } }
    finger([-34, -4, -58, 0.95], 1, 0.9);
    for (i = 3; i >= 0; i--) finger([FI[i][0], FI[i][1], FI[i][2] + (h.cup || 0) * [-46, -14, 18, 48][i], FI[i][3], i === 0], h.cup ? (i < 2 ? 1 : -1) : -1, 1);
    put(p, 'palm' + k, 0, 6, 44, 44, 0, 1); g.restore();
  }
  // what runs through the white ground from a step: a wall, and then two waves away from it
  function swell(p, x) { var s = p.o.surge, i, e = 0, t, a; for (i = 0; i < s.length; i++) { t = p.t - s[i].t; a = M.abs(x + p.cx - s[i].x); e += s[i].a * (ex(a / (s[i].w || 24)) * M.min(1, t * 9) * M.max(0, 1 - t * 1.25) + 0.62 * ex((a - t * 150) / 26) * M.min(1, t * 5) * M.max(0, 1 - t * 0.75)); } return e; }
  function bank(p, n, w, h, by, drift, part) { var x, u, e, c = im(p, n), H0 = c.height, off = p.cx * part + p.t * drift, st = 5; for (x = -40; x < 220; x += st) { u = K.md(M.floor(x + off), 260); e = n === 'bank' ? swell(p, x) : 0; if (e + h < 2) continue; u = M.min(u, 255); p.g.drawImage(c, u, 0, st, H0, x, p.fy + by - h - e, st + (p.o.tip ? 0.8 : 0), h + e); } }
  function lean(p) { var o = p.o, g = p.g; g.save(); if (o.tip) { g.translate(M.round((o.tipx || 180) - p.cx), p.fy); g.rotate(o.tip * PI / 180); g.translate(-M.round((o.tipx || 180) - p.cx), -p.fy); } }
  X.back = function (p, L) {
    var g = p.g, o = p.o, i, z = o.limbs; tick(p); cur = o; was = R.Engine.time; if (S && S.o === o) { z = S.kit.cam; if (!z.zf) z.zf = 1; if (z.hold === null) z.hold = S.mid; z = o.limbs; }        // also while they walk back
    p.fy = M.round(p.fy + o.rise); K.fill(g, p.m[0], 0, 0, 180, 400); lean(p);
    if (L) { bank(p, 'haze', 260, 150 + (o.glow || 0), 4, 2, 0.3); bank(p, 'bank', 260, 112 * (o.white === undefined ? 1 : o.white), 12, 4, 0.45); }
    for (i = 0; i < z.length; i++) if (z[i].far) limb(p, z[i], i); LP = p; if (o.head && !o.head.front && !o.head.alone) head(p, o.head);
    for (i = 0; i < z.length; i++) if (!z[i].far && !z[i].front) limb(p, z[i], i); if (o.hand && !o.hand.front) hand(p, o.hand); if (o.hand2 && !o.hand2.front) hand(p, o.hand2);
    g.restore();
  };
  X.floor = function (p) {
    var g = p.g, o = p.o, i, x, q, z = o.limbs; lean(p); K.fill(g, p.m[0], -60, p.fy, 300, 300);
    for (i = 0; i < 9; i++) for (x = 0; x < 9; x++) { q = K.md(K.h(i, x, 3) * 260 - p.cx * (0.9 + i * 0.03), 260) - 30; K.fill(g, i < 2 ? p.m[3] : p.m[1], q, p.fy + 1 + i * i * 1.3, 6 + K.h(x, i, 9) * 26, 1); }
    q = o.scars || []; for (i = 0; i < q.length; i++) { x = q[i][0] - p.cx; if (x > -40 && x < 200) { K.fill(g, p.m[5], x, p.fy + 2, q[i][1], 1); K.fill(g, p.m[4], x + 3, p.fy + 4, q[i][1] * 0.7, 1); } }
    q = o.pits || []; for (i = 0; i < q.length; i++) { x = q[i][0] - p.cx; z = q[i][1]; K.fill(g, INK, x - z, p.fy, z * 2, 2 + z * 0.2); for (x = -5; x < 6; x++) K.fill(g, x & 1 ? p.m[5] : p.m[3], q[i][0] - p.cx + x * z * 0.24, p.fy + 1 + (5 - M.abs(x)) * z * 0.07 + K.h(x + 9, i, 4) * 2, z * 0.2, 1); }
    g.restore();
  };
  // its two hands before the eye: eight fingers from above, as black as the inside of a mouth, and o.slit is how far the light between them still reaches each way from o.slitx. o.reach 0..1 how far they have come down
  function shut(p, o) {
    var g = p.g, x0 = o.slitx - p.cx, sd, i, y, L, w, c, z, q = o.reach === undefined ? 1 : o.reach, b = R.Grit.beat() & 7, n, m = [], t; if (o.slit <= 0) { K.fill(g, INK, 0, 0, 180, 400); return; }
    for (sd = -1; sd < 2; sd += 2) for (i = 3; i >= 0; i--) {
      L = (250 + K.h(i, sd + 2, 6) * 50 + (i === 0 ? 40 : 0)) * (q * 1.25 - i * 0.06) - 20; z = 29 + o.slit * 0.11; c = x0 + sd * (o.slit + 15 + i * z);
      for (y = 0; y < L && y < 330; y += 2) { n = y + K.h(i, sd + 5, 8) * 40; t = (L - y) / 96; w = (13 + 4.5 * ex(((n % 118) - 59) / 13)) * (t < 1 ? M.pow(t, 0.62) : 1) + (K.h(y >> 1, i + b * 4, 7) - 0.5) * 1.6; m = c + sd * (M.sin(n * 0.026) * 3 - (t < 1 ? (1 - t) * 5 : 0)); K.fill(g, INK, m - w, y, w * 2, 2); if (K.h(y >> 2, i + b * 5, 4) > 0.42) K.fill(g, p.m[y % 118 > 50 && y % 118 < 70 ? 4 : 2], m - w + 1, y, 1, 2); if (K.h(y >> 2, i + b * 3, 5) > 0.7) K.fill(g, p.m[1], m + w * 0.5, y, 1, 2); }
    }
  }
  X.front = function (p) {
    var o = p.o, i, z; if (!cur || o.form !== 5) { cur = null; return; } p.fy = M.round(p.fy + o.rise); if (o.slit !== undefined) shut(p, o); lean(p); z = o.limbs; p.g.save(); p.g.beginPath(); p.g.rect(-90, -200, 400, p.fy + 202); p.g.clip(); for (i = 0; i < z.length; i++) if (z[i].front) limb(p, z[i], i); p.g.restore(); if (o.head && (o.head.front || o.head.loop)) head(p, o.head, o.head.loop);
    if (o.hand && o.hand.front) hand(p, o.hand); if (o.hand2 && o.hand2.front) hand(p, o.hand2); p.g.restore(); cur = null;
  };
  // the brush strokes that stand for a place behind a dash (grit7.js) would take all of it away, and leave you alone and large: not here
  var was = -9, lights = R.Art.hit7 && R.Art.hit7.lights; if (lights) R.Art.hit7.lights = function () { var r = lights.apply(this, arguments); if (M.abs(R.Engine.time - was) < 0.2) R.Grit.rush.k = 0; return r; };
  // you, as small as you are: the body is drawn as ever and laid down smaller, on the leaning floor
  var live = R.Art.live7;
  R.Art.live7 = function (g, a, x, y, clock, mode, col) {
    var o = cur, k; if (!o || o.form !== 5 || a.who !== 'ash7') { live(g, a, x, y, clock, mode, col); return; }
    k = o.you === undefined ? 0.62 : o.you; g.save(); if (o.tip) { var px = (o.tipx || 180) - a.x + x, py = y - a.y + o.rise; g.translate(px, py); g.rotate(o.tip * PI / 180); g.translate(-px, -py); }
    g.translate(M.round(x), M.round(y + o.rise)); if (a.roll) g.rotate(a.roll * PI / 180); g.scale(k, k); live(g, a, a.x - M.round(a.x), 0, clock, mode, col); g.restore();
  };

  // ================================================================ the words its blows are made of
  var k, o, P, V, l, h;                                          // what is on: the stage, its kit, the options, you, the mark, its limbs, its head
  function sfx(n, p, v) { H.sfx(n, p, v); }
  function scene(cell, id, who, fl, fn) {
    R.Pale.add('5', cell, id, who, fl, function* (c, A, L, d, s) {
      var i; S = s; k = s.kit; o = s.o; P = s.P; V = s.V; l = o.limbs; h = o.head; k.cam.zf = 1; k.cam.hold = s.mid; k.cam.fast = 5; P.trail = V.trail = 0; V.sink = true;            // sink: the unseen body of the mark throws no shadow
      try { yield* fn(c); } finally { P.roll = 0; delete o.slit; delete o.reach; o.surge = o.surge || []; if (o.form === 5) home(0.7); if (P.y) { P.y = 0; } for (i = 0; i < l.length; i++) l[i].front = 0; }
    });
  }
  function home(sec) {
    var i, q, n; for (i = 0; i < BASE.length; i++) { n = l[i]; n.off = null; q = BASE[i]; to(n, { x: q.x, hx: q.hx, hy: q.hy, kn: q.kn, up: 0, own: 0, hi: 0 }, sec); }
    q = copy(HEAD); delete q.on; delete q.front; to(h, q, sec); to(h, { v: 0 }, sec * 0.6); h.loop = 0; h.wind = 0; h.front = 0; h.dark = 0; h.bare = 0; [o.hand, o.hand2].forEach(function (a) { if (a && a.on) { to(a, { y: a.y > 0 ? 200 : -420 }, sec * 0.8, eIn); to(a, { on: 0 }, 0.01, eLin, sec * 0.8); } }); to(o, { rise: 0, tip: 0, you: 0.62, white: 1, glow: 0 }, sec);
  }
  function* span(sec, f) { var a = S.st.clock, p = 0; while (p < 1) { p = M.min(1, (S.st.clock - a) / sec); f(p); yield 0.012; } }
  function enter(n, q) { var a = o[n] = copy(HAND), b; for (b in q) a[b] = q[b]; a.on = 1; return a; }
  function own(v, sec) { for (var i = 0; i < l.length; i++) to(l[i], { own: v }, sec || 0.2); }
  function run_(x, sec, clip, e) { k.halt(P); P.flip = x < P.x; k.play(P, clip || 'sprint'); k.go(P, x, sec, e || k.eLin); P.trail = 0; }
  function still(clip, f, flip) { k.halt(P); if (flip !== undefined) P.flip = flip; if (f === undefined) k.play(P, clip, 0.18); else k.pose(P, clip, f); }
  // the weight of it comes down at x: the picture shakes, the white ground stands up, the other joints give a little
  function thud(x, v) {
    var i, q; o.surge.push({ x: x, t: T, a: 46 * v, w: 16 + 12 * v }); (o.pits || (o.pits = [])).push([x, 7 + 7 * v]); if (o.pits.length > 6) o.pits.shift(); k.shake(2 + 5 * v); k.kick(0, 7 * v); k.puff(x - 9, -70 * v, true); k.puff(x + 9, 70 * v, true); H.stone(S, x, -2, 4 + 9 * v | 0, 1); H.stone(S, x, -2, 3 + 7 * v | 0, -1); sfx('land', 0.32, 1); sfx('stone', 0.36, 0.7 * v); if (v > 0.8) sfx('door_burst', 0.45, 0.6);
    for (i = 0; i < l.length; i++) { q = l[i]; if (!q.tw || !q.tw.length) { to(q, { hy: q.hy - 9 * v }, 0.09, eOut); to(q, { hy: q.hy }, 0.5, eIO, 0.1); } } if (!h.tw || !h.tw.length) { to(h, { y: h.y + 6 * v }, 0.12, eOut); to(h, { y: h.y }, 0.6, eIO, 0.14); }
  }
  function lift(q, up, x, sec, e) { to(q, x === undefined ? { up: up, own: 1 } : { up: up, x: x, own: 1 }, sec, e || eIO); }
  function plant(q, x, sec) { to(q, { x: x, up: 0, own: 1 }, sec, eIn); }
  // the blow that counts: you are hit
  function hurt(c, dir, v, blood) { c.fire(); k.halt(P); P.white = 0; P.hurt = 0.1; P.flip = dir > 0; k.hold(0.06 + 0.05 * v); k.shake(3 + 4 * v); k.kick(dir * 4 * v, 5 * v); if (blood !== 0) k.blood(P.x, P.y + o.rise - 9, blood || 4, dir > 0 ? -0.5 : PI + 0.5); k.sfx('hit', 0.62, 1, c.dmg, 'p'); }
  // ... it is hit, at x, y: bone, and very little gives
  function wound(c, x, y, a, v) { c.fire(); V.x = V.px = x; y += o.rise; k.spark(x, y, 9 + 9 * v | 0, a, 1.7, 260 + 90 * v, 23, 22); H.stone(S, x, y, 8 + 8 * v | 0, M.cos(a) < 0 ? -1 : 1); k.ring(x, y, 12 + 16 * v, 1, 0.18, 23, 3); k.hold(0.06 + 0.06 * v); k.shake(3 + 3 * v); k.kick(M.cos(a) * 5 * v, 3 * v); k.sfx('hit', 0.5, 1, c.dmg, 'r'); sfx('guard_break', 0.6, 0.8); sfx('cut_big', 0.7, 0.8); }
  function down(x, sec) { k.play(P, 'slam', 0.05, 1, 1); if (x !== undefined) k.go(P, x, sec || 0.3, k.eOut); }
  function up_(clip) { k.play(P, clip || 'rise'); }

  // ================================================================ S: its Strike beats your Feint
  // You are here, and there, and there. It does not aim: it puts its feet down round you, one after another, until there is only one place left, and then it puts one there.
  scene('S', 'pen', 'r', '', function* () {
    var c = arguments[0]; own(1); k.play(P, 'tell_F', 0.16, 0, 2); lift(l[3], 74, 140, 0.26); to(h, { r: 4, y: -128 }, 0.4); yield 0.2;
    run_(190, 0.26); sfx('whoosh_f', 1.2, 0.5); yield 0.1; plant(l[3], 160, 0.12); yield 0.12; thud(160, 0.55); lift(l[1], 90, 226, 0.12); yield 0.06;
    plant(l[1], 212, 0.12); yield 0.12; thud(212, 0.5); run_(172, 0.16); lift(l[0], 80, 178, 0.1); yield 0.13; plant(l[0], 172, 0.1); yield 0.1; thud(172, 0.6); run_(190, 0.14, 'dash'); yield 0.14; still('regard', 0, false);
    l[4].hi = 0.95; lift(l[4], 112, 191, 0.5); to(l[4], { hx: 176 }, 0.5); to(h, { y: -112, x: 214, r: -2, w: 0 }, 0.6); sfx('stone', 0.5, 0.4); yield 0.2; P.flip = true; yield 0.2; still('guard', 1, false); yield 0.34;      // it has time
    plant(l[4], 191, 0.07); sfx('whoosh_h', 0.5); yield 0.07; thud(191, 1.15); P.x = 183; hurt(c, -1, 1); down(181, 0.2); yield 0.75;
    lift(l[4], 66, 236, 0.6); yield 0.22; lift(l[1], 40, 212, 0.4); lift(l[3], 40, 130, 0.5); yield 0.3; up_(); yield 0.35;
  });
  // It is not fighting you at all. It takes a step, it looks somewhere else, and you are standing in the step.
  scene('S', 'step', 'r', '', function* (c) {
    own(1); to(h, { w: 64, r: -14, x: 232 }, 0.7); k.play(P, 'tell_F', 0.2, 0, 2); lift(l[3], 60, 74, 0.62); to(l[3], { hx: 108 }, 0.6); sfx('stone', 0.42, 0.4); yield 0.26; run_(182, 0.2); yield 0.24; run_(146, 0.18, 'dash'); yield 0.22; still('tell_F', 3, false); yield 0.12;
    to(l[3], { x: 312, hx: 250 }, 0.34, eLin); to(l[3], { up: 3 }, 0.13, eOut); to(l[3], { up: 54 }, 0.2, eIO, 0.13); sfx('whoosh_h', 0.42); yield 0.105;
    hurt(c, 1, 1); o.surge.push({ x: P.x, t: T, a: 30, w: 18 }); k.play(P, 'flung'); k.cam.fast = 4; k.cam.hold = 236; k.go(P, 292, 0.62, k.eLin); k.lift(P, -92, 0.34, k.eOut); H.stone(S, P.x, -2, 9, 1); yield 0.34; k.lift(P, 0, 0.27, k.eIn); P.airborne = false; for (var i = 0; i < 5; i++) if (i !== 3) lift(l[i], 16, BASE[i].x + 34, 0.3); yield 0.03; plant(l[3], 318, 0.16); yield 0.17; thud(318, 0.8); yield 0.07;
    down(300, 0.24); k.shake(3); sfx('land', 0.8, 0.7); to(h, { w: 0, x: 262, r: 10, y: -104 }, 0.8); yield 0.5; up_('rise'); yield 0.3; k.cam.hold = S.mid; yield 0.1;      // now it looks: was that something?
  });

  // ================================================================ G: its Guard beats your Strike
  // You strike. The light goes narrow. You see that it is fingers, on both sides, and that there is one slit left in the world, and you are in it.
  scene('G', 'lid', 'r', '', function* (c) {
    own(1); k.play(P, 'tell_S', 0.24, 0, 3); to(o, { white: 2.6 }, 0.9); o.slitx = 188; o.slit = 62; o.reach = 0; yield 0.2; run_(188, 0.2, 'dash'); sfx('dash', 1); yield 0.2; still('strike', 2, false); to(o, { reach: 1 }, 0.62, eOut); sfx('stone', 0.34, 0.6); sfx('whoosh_s', 0.4, 0.6); yield 0.36; still('guard', 0, false); P.x = P.px = 188; P.drift = 0;
    to(o, { slit: 11 }, 0.95, eIO); yield 0.5; P.flip = true; sfx('stone', 0.3, 0.7); yield 0.34; P.flip = false; yield 0.5;                                           // it lets you look at it
    to(o, { slit: 0 }, 0.05, eIn); sfx('door_burst', 0.4, 1); yield 0.055; o.white = 1; hurt(c, 1, 1.1, 0); k.shake(8); yield 0.36; sfx('silence', 1, 0.6); down(); P.x = P.px = 186; P.flip = true; k.blood(P.x, -3, 3, -PI / 2); yield 0.14;
    o.slitx = 186; to(o, { slit: 74 }, 0.62, eIO); to(o, { reach: 0 }, 0.6, eIn, 0.35); yield 0.95; up_(); yield 0.35;
  });
  // The white ground you bring your sword down on is the palm of its hand. It lifts you up to have a look at you; and then it turns the hand over.
  scene('G', 'palm', 'r', '', function* (c) {
    var a = enter('hand', { r: 180, s: 0.92, g: 0.12, sp: 1.1, x: 188, y: 170 }), f = function () { P.y = M.min(0, a.y + 6); P.x = P.px = a.x - 2; }; own(1);
    k.play(P, 'leap', 0.12); k.hop(P, 188, 34, 0.42); sfx('leap', 1.1, 0.6); yield 0.28; k.cut(P, 'axe', 0.13); yield 0.14; P.airborne = false; H.clang(S, 196, -4, 0.7); H.stone(S, 192, -2, 8, 1); sfx('clang', 0.5); yield 0.26;
    to(a, { y: -8 }, 0.42, eOut); o.surge.push({ x: 188, t: T, a: 40, w: 34 }); k.shake(4); sfx('stone', 0.4); yield 0.2; k.halt(P); k.play(P, 'crouchland', 0.2, 1, 2); P.airborne = true; to(a, { y: -104, g: 0.34 }, 0.8, eIO); to(h, { x: 246, y: -132, s: 0.94, r: 10, w: -16 }, 0.9); yield* span(0.8, f); still('regard', 0, false); yield* span(0.42, f);      // its head on one side
    to(a, { r: 296, g: 0.05, x: 212 }, 0.24, eIn); to(h, { r: -14 }, 0.5); k.play(P, 'undone', 0.3, 0, 1); yield 0.12; k.play(P, 'flung'); sfx('whoosh_s', 0.7, 0.6); k.go(P, 158, 0.34, k.eLin); k.lift(P, 0, 0.34, k.eIn); P.airborne = false; yield 0.34;
    P.y = 0; hurt(c, -1, 0.9); o.surge.push({ x: 158, t: T, a: 24, w: 14 }); H.stone(S, 158, -2, 8, 1); down(150, 0.26); yield 0.3; to(a, { x: 360, y: -170, r: 330 }, 0.7, eIn); yield 0.14; to(h, { y: -96, x: 206, r: 6 }, 0.6); yield 0.3; up_(); yield 0.35;
  });

  // ================================================================ F: its Feint beats your Guard
  // You hold your guard up against a foot as big as a gate. It steps over you, very carefully, so as not to touch you. You turn round to see where it has gone, and it is the other one.
  scene('F', 'over', 'r', '', function* (c) {
    own(1); k.play(P, 'tell_G', 0.2); l[3].hi = 0.6; lift(l[3], 92, 150, 0.55); to(l[3], { hx: 180 }, 0.9); lift(l[1], 0, 246, 0.5); to(h, { y: -142, x: 226, r: 6 }, 0.6); sfx('stone', 0.45, 0.4); yield 0.4; still('press', 1, false); yield 0.12; to(l[3], { x: 212 }, 0.8); to(l[3], { up: 66 }, 0.6); yield 0.6; to(l[3], { up: 0 }, 0.5, eOut); yield 0.12; still('guard', 1, false); yield 0.36;
    sfx('step', 0.4, 0.25); o.surge.push({ x: 212, t: T, a: 7, w: 12 }); yield 0.16; k.play(P, 'regard', 0.3, 0, 1); l[0].hi = 0.5; lift(l[0], 44, 122, 0.36); to(h, { w: 26 }, 0.4); yield 0.42;                   // not a sound. And behind you
    to(l[0], { x: 153, up: 10 }, 0.06, eIn); sfx('whoosh_f', 0.6); yield 0.055; hurt(c, 1, 0.8, 5); k.line(140, -11, 176, -9, 2, 0.12, Q.bone[5]); k.play(P, 'flung'); k.hop(P, 202, 16, 0.26); P.airborne = false; yield 0.22; k.shake(4); H.stone(S, 206, -10, 5, -1); sfx('stone', 0.8, 0.8); k.halt(P); P.y = 0; down(192, 0.2); yield 0.5; lift(l[0], 14, 138, 0.4); up_(); yield 0.4;
  });

  // ================================================================ ties
  // The two smallest things in the picture meet: its point, and yours.
  scene('SS', 'points', 'x', '', function* (c) {
    var i; own(1); l[4].hi = 0.9; lift(l[4], 124, 200, 0.44); to(l[4], { hx: 170 }, 0.44); k.play(P, 'tell_S', 0.3, 0, 3); to(h, { y: -136, r: 8 }, 0.5); yield 0.44; run_(172, 0.1, 'dash'); yield 0.1; still('slash2', 2, false); to(l[4], { up: 34, x: 190 }, 0.08, eIn); sfx('whoosh_h', 0.5); yield 0.08;
    k.spark(189, -35, 22, -PI / 2, 5, 300, 23, 22); k.ring(189, -35, 46, 1, 0.3, 23, 4); k.hold(0.14); k.shake(6); sfx('clash_s', 0.5); sfx('clang', 0.6); o.surge.push({ x: 180, t: T, a: 62, w: 20 }); if (!c.won) c.fire(); for (i = 0; i < 6; i++) { yield 0.08; k.spark(189, -35, 4, -PI / 2, 5, 170, 23, 22); k.shake(2); to(l[4], { up: i & 1 ? 34 : 31 }, 0.06); }
    if (c.won === 'r') { hurt(c, -1, 0.9); to(l[4], { up: 0 }, 0.06, eIn); } else if (c.won) wound(c, 189, -35, -PI / 2, 0.8); k.play(P, 'skid'); k.go(P, 126, 0.42, k.eOut); lift(l[4], 90, 262, 0.4, eOut); sfx('whoosh_s', 0.7, 0.6); if (!c.won || c.won === 'p') { k.halt(P); k.go(P, 142, 0.34, k.eOut); } yield 0.42; plant(l[4], 254, 0.14); yield 0.14; thud(254, 0.7); up_('land'); yield 0.4;
  });
  // Neither of you strikes. It lays one finger on your guard, and it pushes you, quite gently, out of its way.
  scene('GG', 'finger', 'x', '', function* (c) {
    var a = enter('hand', { s: 0.66, g: 0.92, pt: 1, sp: 0.7, r: 58, x: 390, y: -170 }), b, x0; own(1); k.play(P, 'tell_G', 0.24); still('guard', 1, false); to(h, { y: -146, x: 236, r: -16 }, 0.8); to(a, { x: 304, y: -67, r: 64 }, 0.7, eOut); yield 0.72; to(a, { x: 292, y: -62 }, 0.3); yield 0.3;
    if (!c.won) c.fire(); k.spark(167, -11, 5, PI, 2, 120, 23, 22); sfx('clang', 1.3, 0.35); yield 0.2; x0 = a.x; to(a, { x: x0 - 56, y: a.y + 3 }, 1.08, eIO); k.play(P, 'lock', 0.2); P.flip = false; for (b = 0; b < 9; b++) { P.x = P.px = P.x; k.go(P, P.x - 4.9, 0.115, k.eLin); k.puff(P.x + 4, 18, false); if (b % 3 === 0) { sfx('stone', 0.7, 0.35); k.shake(1.2); } yield 0.115; }
    if (c.won === 'r') hurt(c, -1, 0.5, 2); else if (c.won) { k.cut(P, 'slash2', 0.07); yield 0.07; wound(c, P.x + 14, -11, 0, 0.5); } to(a, { x: x0 - 20, y: -104, pt: 0.5 }, 0.5, eOut); if (c.won === 'r') { k.play(P, 'hit', 0.3); } yield 0.3; to(h, { r: 6 }, 0.5); yield 0.45;
  });
  // It looks for you with its head along the ground, there and back like a bell. You are never beside it: each time it comes you go through the hole.
  scene('FF', 'hoop', 'x', '', function* (c) {
    var i, sd; own(1); k.play(P, 'tell_F', 0.2, 0, 2); to(h, { nx: 180, x: 292, y: -112, r: -30, w: 48, s: 0.8 }, 0.42, eIO); sfx('stone', 0.4, 0.5); yield 0.2; run_(176, 0.2, 'dash'); yield 0.3;
    for (i = 0; i < 2; i++) {
      sd = i ? 1 : -1; h.loop = 2; to(h, { x: 180 + sd * 112 }, 0.8, eBell); to(h, { r: sd * 30 }, 0.8, eBell); to(h, { y: -50 }, 0.4, eOut); to(h, { y: -98 }, 0.4, eIn, 0.4); sfx('whoosh_h', 0.5 + i * 0.1, 0.9); yield 0.2; P.flip = i === 1; k.play(P, 'flip', 0.42, 1, 5); k.hop(P, 182 - sd * 28, 18, 0.42); P.land = 'land'; yield 0.2; o.surge.push({ x: 180, t: T, a: 26, w: 30 }); k.shake(2); yield 0.3; h.loop = 0; P.flip = i === 0; yield 0.14;
    }
    yield 0.1; to(h, { x: 206, y: -58, r: 0, w: 0 }, 0.3, eIn); yield 0.18; still('guard', 1, false); P.x = P.px = 150; yield 0.13; k.shake(3); sfx('silence', 1, 0.7); yield 0.4;                        // there you are
    if (c.won === 'r') { to(h, { x: 188 }, 0.05, eIn); yield 0.05; hurt(c, -1, 0.8); k.play(P, 'flung'); k.hop(P, 112, 16, 0.3); P.land = 'land'; to(h, { x: 212 }, 0.4); } else if (c.won) { k.cut(P, 'slash2', 0.07); k.go(P, 158, 0.07, k.eIn); yield 0.07; wound(c, 176, -30, 0, 0.8); to(h, { r: 30, x: 226, y: -80 }, 0.16, eOut); } else { c.fire(); sfx('lock', 0.6, 0.7); k.play(P, 'skid'); k.go(P, 126, 0.4, k.eOut); }
    yield 0.6; up_('regard'); yield 0.2;
  });

  // ================================================================ yours
  // S: it moves a foot to where you will look. You go through under it in one line, and nothing happens. Then the leg comes off, and with it the horizon.
  scene('S', 'horizon', 'p', '', function* (c) {
    var q = l[4], w = { k: 0 }; own(1); k.play(P, 'iaidraw', 0.5, 0, 1); lift(q, 34, 232, 0.36); to(q, { hx: 214 }, 0.6); to(h, { x: 214, w: 20 }, 0.5); yield 0.38; plant(q, 224, 0.12); yield 0.12; thud(224, 0.4); yield 0.28; o.tipx = 180;
    k.cut(P, 'iaidraw', 0.04); k.go(P, 262, 0.09, k.eLin); sfx('screen_cut', 1); yield 0.05; k.line(150, -13, 268, -15, 4, 0.4, INK, INK); yield 0.05; k.halt(P); P.x = P.px = 262; S.fx.back.push(function (g, ox, fy) { if (w.k < 1) K.fill(g, INK, 218 - ox, fy - 17, 12, 1 + w.k * 5); }); yield 0.52;                             // nothing
    w.k = 1; q.off = { x: q.jf, a: q.ja }; wound(c, 224, -14, PI, 1); to(q, { up: 26, x: 250, hy: 262, hx: 262 }, 0.34, eIn); to(o, { tip: 13 }, 0.42, eIn); to(h, { x: 244, y: -92, r: 34, w: 0 }, 0.5, eIn); to(l[1], { hy: 280 }, 0.4, eIn); sfx('stone', 0.32, 1); sfx('whoosh_h', 0.4); yield 0.1; still('skid', 0, true); k.go(P, 258, 0.5, k.eOut); yield 0.3; thud(250, 1); yield 0.1;
    lift(l[2], 60, 268, 0.12); yield 0.12; plant(l[2], 252, 0.1); yield 0.1; thud(252, 0.7); to(o, { tip: -4 }, 0.26, eOut); to(o, { tip: 0 }, 0.4, eIO, 0.27); to(h, { x: 214, y: -118, r: -10 }, 0.6, eOver); to(q, { up: 24, hy: 342, x: 236, hx: 220 }, 0.4); yield 0.42; to(q, { up: 0, x: q.off.x }, 0.2, eIO); yield 0.2; sfx('lock', 0.5, 0.6); still('regard', 0, true); yield 0.35;
  });
  // S: you run up its leg with your sword in it, and there is a great deal of leg.
  scene('S', 'runup', 'p', '', function* (c) {
    var q = l[3], n = 0, tr = [], i; own(1); k.play(P, 'tell_S', 0.2, 0, 3); lift(q, 50, 170, 0.32); to(q, { hx: 168 }, 0.45); yield 0.32; plant(q, 200, 0.12); yield 0.12; thud(200, 0.4); run_(192, 0.16, 'dash'); yield 0.16; sfx('cut_big', 0.9, 0.7);
    S.fx.back.push(function (g, ox, fy) { var i, a, b, m; for (i = 0; i < tr.length; i++) { m = 1 + (i * 7 % 3); b = q.jy * tr[i]; a = q.jf + (q.jx - q.jf) * tr[i]; K.fill(g, INK, a - ox + 1 - m / 2, fy + b + o.rise + 2, m + 1, 5); } });
    k.play(P, 'sprint'); P.airborne = true; for (i = 0; i < l.length; i++) to(l[i], { hy: BASE[i].hy + 150 }, 0.9); to(o, { rise: 118, white: 2.1 }, 0.85); to(h, { y: -262, x: 222, r: -20, w: 10 }, 0.8);
    function on(u) { var a = q.jx - q.jf, b = q.jy, z = M.hypot(a, b); P.x = P.px = q.jf + a * u + 9 * -b / z; P.y = b * u + 9 * a / z; P.flip = true; P.roll = M.atan2(-b, -a) * 180 / PI; tr.push(u); if (++n % 3 === 0) { k.spark(P.x - 8, P.y + o.rise + 5, 3, 1.2, 1, 190, 23, 21); } if (n % 9 === 0) sfx('step', 1.3 + n * 0.008, 0.6); if (n % 14 === 0) sfx('clash_s', 1.2, 0.3); }
    yield* span(0.95, function (p) { on(0.08 + 0.86 * p * (0.6 + 0.4 * p)); });
    P.flip = false; to(P, { roll: 0 }, 0.01); P.roll = 0; k.play(P, 'leap', 0.1); sfx('leap', 0.8); k.go(P, 196, 0.34, k.eLin); k.lift(P, -286, 0.3, k.eOut); to(o, { rise: 168 }, 0.35); H.stone(S, q.jx, q.jy + o.rise, 7, -1); yield 0.2; k.cut(P, 'axe', 0.12); yield* k.slowmo(0.4, 0.2); yield 0.05;
    wound(c, 206, -262, 0.6, 1.1); k.line(180, -296 + o.rise, 226, -226 + o.rise, 5, 0.2, Q.bone[5]); to(h, { r: 46, w: 52, x: 246, y: -244 }, 0.16, eOut); yield 0.16;
    k.play(P, 'fall', 0.2); k.go(P, 176, 0.5, k.eLin); k.lift(P, 0, 0.5, k.eIn); P.airborne = true; to(o, { rise: 0, white: 1 }, 0.46, eIn); to(h, { y: -128, x: 226, r: 30, w: 20 }, 0.6, eIn); for (i = 0; i < l.length; i++) to(l[i], { hy: BASE[i].hy }, 0.5); P.land = 'crouchland'; yield 0.52; P.y = 0; k.shake(4); to(q, { x: 128, hx: 148 }, 0.5); yield 0.2; to(h, { r: -8, w: 0 }, 0.8, eOver); yield 0.42;
  });
  // G: it puts a foot down on you, slowly, as one puts out a candle. You hold it up. Then you let it have the ground, but not where you are.
  scene('G', 'holdup', 'p', '', function* (c) {
    var q = l[3], i; own(1); q.hi = 0.9; k.play(P, 'tell_G', 0.25); lift(q, 116, 170, 0.6); to(q, { hx: 158 }, 0.6); to(h, { x: 222, y: -132, r: -4 }, 0.6); yield 0.34; still('press', 1, false); yield 0.24; to(q, { up: 31, x: 169 }, 0.42, eIO); yield 0.4; k.hold(0.05);
    sfx('clang', 0.45); sfx('stone', 0.4); k.spark(169, -30, 10, -PI / 2, 4, 200, 23, 22); k.shake(4); (o.pits || (o.pits = [])).push([158, 6]); o.surge.push({ x: 160, t: T, a: 26, w: 20 }); to(h, { y: -108, s: 0.88 }, 0.9);
    for (i = 0; i < 7; i++) { o.pits[o.pits.length - 1][1] = 6 + i * 2.4; to(q, { up: 31 - i * 0.9 + (i & 1) * 1.5 }, 0.08); k.shake(1.4 + i * 0.35); k.spark(169, -29, 3, -PI / 2, 4, 150, 23, 22); H.stone(S, 158 + (i & 1 ? 12 : -12), -2, 2, i & 1 ? 1 : -1); sfx('stone', 0.42 + i * 0.05, 0.4); if (i === 3) k.pose(P, 'press', 2); yield 0.115; }
    k.play(P, 'heave', 0.2, 1, 3); yield 0.05; wound(c, 171, -30, -0.6, 1); to(q, { x: 214, up: 40 }, 0.16, eOut); to(q, { up: 0, x: 222 }, 0.16, eIn, 0.17); to(h, { x: 240, y: -84, r: 36, w: 24 }, 0.34, eIn); to(o, { tip: 5 }, 0.3, eIn); k.go(P, 148, 0.2, k.eOut); yield 0.33; thud(222, 1.1); to(o, { tip: 0 }, 0.5); yield 0.16; k.play(P, 'guard', 0.3, 1, 3); to(h, { x: 214, y: -122, r: -4, w: 0 }, 0.7, eOver); yield 0.55;
  });
  // F: its hand comes down over you like a glass over a fly. It bends down to see. There is nothing under the hand; you are above it, and coming through the hole in its head.
  scene('F', 'eye', 'p', '', function* (c) {
    var a = enter('hand', { front: 1, s: 0.82, g: 0.2, cup: 1, sp: 1, r: 0, x: 190, y: -380 }), i; own(1); k.play(P, 'tell_F', 0.2, 0, 3); to(h, { x: 230, y: -140 }, 0.4); to(a, { y: -226, x: 170 }, 0.42, eOut); yield 0.44; to(a, { y: -146, x: 164 }, 0.09, eIn); sfx('whoosh_h', 0.5); yield 0.09; thud(158, 0.9); to(a, { g: 0.3 }, 0.12); yield 0.1; P.hidden = true; k.puff(158, 0, true); k.puff(150, -60, true);
    yield 0.22; a.front = 0; to(h, { v: 72, x: 184, y: -148, w: 0, r: 0, s: 0.86, nx: 280 }, 0.6); to(a, { y: -140 }, 0.3); yield 0.45; to(a, { x: 118, y: -206, g: 0 }, 0.5); sfx('stone', 0.5, 0.4); yield 0.46;                                                    // it looks; it lifts the hand; nothing
    to(a, { r: 24 }, 0.3); h.loop = 1; yield 0.3; P.hidden = false; k.halt(P); P.x = P.px = 186; P.y = -262; P.airborne = true; P.flip = false; k.play(P, 'fall', 0.3); k.lift(P, -150, 0.2, k.eLin); sfx('whoosh_f', 0.7); yield 0.13; k.cut(P, 'axe', 0.08); yield 0.08;
    wound(c, 200, -146, -0.4, 1); k.line(186, -176, 206, -118, 5, 0.2, Q.bone[5]); to(h, { r: 26, y: -160, x: 206 }, 0.12, eOut); yield 0.06; k.play(P, 'fall', 0.2); k.lift(P, 0, 0.26, k.eIn); P.land = 'crouchland'; yield 0.18; h.loop = 0; yield 0.1; k.shake(3); o.surge.push({ x: 186, t: T, a: 16, w: 12 }); to(a, { y: -330, r: 40, x: 90 }, 0.5, eIn); to(h, { v: 0, r: -30, w: 40, x: 226, y: -128 }, 0.5); yield 0.4; k.play(P, 'regard', 0.2, 0, 0); P.flip = false; yield 0.3;
  });

  // ================================================================ the last blows of the fight. It comes down from its height, and the white ground it throws up is so high that there is nothing left to measure it by.
  // When the white has sunk it kneels there, as large as it ever was. Or you are as large as it: nobody could say when that happened. q(): what else goes on in the white
  function* arrive(c) {
    var w = { k: 0 }, col = K.HUES[0][5], X0 = S.mid + 40, dn = false, i, q = S.fx.back;
    function white(g, ox, fy) {
      var u = w.k * 300, i, b = R.Grit.beat() % 3, im0 = sheet('bank')[b < 0 ? 0 : b].get(0), a; if (u > 2) { g.save(); g.beginPath(); g.rect(0, 0, 180, fy + 1); g.clip(); for (i = 0; i < 180; i += 5) { a = M.min(255, K.md(M.floor(i + ox * 0.45 + T * 10), 260)); g.drawImage(im0, a, 0, 5, 120, i, fy - u - 40, 5, 120); } if (u > 70) K.fill(g, col, 0, fy - u + 70, 180, u - 70); g.restore(); }
      if (h.alone && o.form === 5) { h.loop = h.v > 36 ? 1 : 0; head(LP, h); }
    }
    q.push(white); to(o, { you: 1, tip: 0, rise: 0 }, 1, eIO, 0.16); for (i = 0; i < l.length; i++) l[i].front = 0; h.tw = []; h.front = 0; h.alone = 1; to(h, { x: X0 - 21, y: -6, s: 0.2, r: -90, v: 0, w: 0 }, 1.1, eIO, 0.12); still('regard', 0, false); P.roll = 0;
    yield* span(0.28, function (p) { w.k = eOut(p); }); q.length = 0; q.push(white); k.halt(P); P.flip = P.x > S.mid - 50; k.play(P, 'walk', 0.2); k.go(P, S.mid - 50, 0.86, k.eIO); yield 0.5;
    O.lone = false; O.dark = 1; V.x = V.px = X0; V.flip = true; V.sink = true; k.pose(V, 'c_fold', 3); yield* span(0.42, function (p) { V.y = 40 * (1 - eOut(p)); V.airborne = false; }); V.y = 0; P.flip = false; k.play(P, 'idle', 0.2); sfx('silence', 1, 0.5); yield 0.06;      // black comes up out of the black floor, under the ring
    R.Pale.form(S, 1); O.dark = 1; V.x = V.px = X0; V.flip = true; k.pose(V, 'c_fold', 3); o.lit = [0, 0, 0, 0, 0, 0]; k.cam.zf = 1; k.cam.hold = S.mid; h.bare = h.alone = h.loop = 0; delete o.white; yield 0.12;
    yield* span(0.95, function (p) { w.k = 1 - eIO(p); for (var j = 0; j < 6; j++) o.lit[j] = H.cl(p * 2.6 - j * 0.24, 0, 1); if (p > 0.4 && !dn) { dn = true; k.play(V, 'kneel', 0.5); } if (p > 0.66) O.dark = 0; }); w.k = 0; yield 0.25;
  }
  function fallen(i, sd, y, sec) { to(l[i], { hx: l[i].x + sd * 128, hy: y, own: 1 }, sec, eIn); }
  // S: one run, a leg, a leg, a leg, a leg. You put the sword away. It has not noticed yet. Then all of it comes down, and the ring of its head falls round you, and you are standing where the hole is.
  scene('S', 'fell', 'p', 'z', function* (c) {
    var i, X0 = [112, 138, 212, 254], I0 = [3, 0, 1, 4], cuts = []; own(1); k.play(P, 'tell_S', 0.2, 0, 3); to(h, { y: -128, x: 196 }, 0.4); yield 0.24; run_(98, 0.16, 'dash'); yield 0.18; P.flip = false; k.play(P, 'iaidraw', 0.2, 0, 1); yield 0.2; S.fx.back.push(function (g, ox, fy) { for (var j = 0; j < cuts.length; j++) if (l[I0[j]].hy > 300) K.fill(g, j === 1 || j === 2 ? K.HUES[0][5] : INK, cuts[j] - ox - 7, fy - 14 - j * 2, 15, 2); });
    for (i = 0; i < 4; i++) { k.cut(P, i & 1 ? 'slash2' : 'strike', 0.05); k.go(P, X0[i] + 13, [0.09, 0.07, 0.13, 0.1][i], k.eLin); yield [0.08, 0.06, 0.12, 0.09][i]; cuts.push(X0[i]); k.line(X0[i] - 22, -12 - i * 2, X0[i] + 24, -16 - i * 2, 4, 0.2, i === 1 || i === 2 ? Q.bone[5] : INK, i === 1 || i === 2 ? Q.bone[5] : INK); k.spark(X0[i], -14, 9, -0.4, 1.4, 240, 23, 21); H.stone(S, X0[i], -14, 4, 1); sfx('cut_big', 1.1 - i * 0.12, 0.8); k.shake(2 + i); yield [0.05, 0.03, 0.05, 0.1][i]; }
    run_(188, 0.32, 'walk'); yield 0.32; still('regard', 0, false); sfx('silence', 1); yield 0.36; to(h, { r: -26, y: -118 }, 0.3); sfx('stone', 0.4, 0.7); yield 0.24;
    fallen(3, -1, 46, 0.5); fallen(0, -1, 38, 0.62); yield 0.12; fallen(4, 1, 50, 0.5); fallen(1, 1, 40, 0.6); fallen(2, 1, 60, 0.6); for (i = 0; i < 4; i++) l[I0[i]].off = { x: l[I0[i]].jf, a: l[I0[i]].ja }; to(h, { v: 70, y: -206, x: 190, r: 0, w: 0, nx: 262 }, 0.36, eOut); sfx('door_burst', 0.5, 0.8); yield 0.3; thud(80, 0.7); yield 0.1; thud(276, 0.7); h.loop = 1; k.play(P, 'regard', 0.4, 1, 1); to(h, { y: -14 }, 0.2, eIn); sfx('whoosh_h', 0.35); yield 0.2;
    c.fire(); wound(c, 190, -8, -PI / 2, 1.3); thud(190, 1.6); k.sfx('final_blow', 0.7, 1); k.shake(9); yield 0.56; yield* arrive(c);
  });
  // G: it puts all of its weight on you, one foot after another off the ground, until the whole of it stands on your sword. And you do not give. So it is the one that comes down.
  scene('G', 'weight', 'p', 'z', function* (c) {
    var q = l[3], i, n = [0, 4, 1, 2]; own(1); q.hi = 0.9; k.play(P, 'tell_G', 0.2); lift(q, 110, 176, 0.45); to(q, { hx: 166 }, 0.5); yield 0.26; still('press', 1, false); yield 0.16; to(q, { up: 31, x: 169 }, 0.16, eIn); yield 0.16; sfx('clang', 0.4); sfx('stone', 0.36); thud(160, 0.5); k.spark(169, -30, 14, -PI / 2, 4, 220, 23, 22); to(h, { y: -100, x: 214, s: 0.95 }, 1.5); yield 0.25;
    for (i = 0; i < 4; i++) { l[n[i]].hi = 0.35; lift(l[n[i]], 46 + i * 9, l[n[i]].x + (n[i] === 0 ? -8 : 12), 0.5, eOut); o.pits[o.pits.length - 1][1] += 3.4; k.shake(2 + i * 0.7); sfx('stone', 0.5 - i * 0.05, 0.7); H.stone(S, 158 + (i & 1 ? 14 : -14), -2, 5, i & 1 ? 1 : -1); k.spark(169, -29, 6, -PI / 2, 4, 170, 23, 22); to(q, { up: 30 - i }, 0.1); if (i === 2) k.pose(P, 'press', 2); yield 0.27; }
    for (i = 0; i < 5; i++) { k.shake(1.6); yield 0.09; } sfx('silence', 1, 0.7); yield 0.2;
    k.play(P, 'heave', 0.24, 1, 3); yield 0.07; wound(c, 171, -30, -0.4, 1.4); k.sfx('final_blow', 0.75, 1); to(q, { x: 236, up: 34 }, 0.2, eOut); to(q, { up: 0, x: 262, hx: 330, hy: 60 }, 0.3, eIn, 0.2); to(o, { tip: 9 }, 0.36, eIn); o.tipx = 158; to(h, { y: -150, x: 238, r: 40, nx: 330 }, 0.26, eOut); yield 0.22;
    fallen(0, -1, 40, 0.3); to(l[0], { up: 0 }, 0.3, eIn); fallen(1, 1, 50, 0.34); to(l[1], { up: 0, x: 250 }, 0.3, eIn); to(l[4], { up: 0, x: 286, hx: 380, hy: 60 }, 0.3, eIn); to(l[2], { up: 0, hy: 60, hx: 390 }, 0.3, eIn); yield 0.26; thud(256, 0.9); to(h, { y: -62, x: 226, r: -6, w: 0, ny: -150, nx: 320 }, 0.22, eIn); h.front = 1; to(o, { tip: 0 }, 0.22, eIn); yield 0.21; thud(216, 1.6); k.shake(9); k.play(P, 'guard', 0.3, 1, 1); yield 0.6;       // eye to eye
    yield* arrive(c);
  });
  // F: it looks for you among its own legs. You have its scarf in your hand, and you have been round every one of them. Then you pull.
  scene('F', 'thread', 'p', 'z', function* (c) {
    var pt = [], i, X0 = [[120, 0.24], [226, 0.38], [150, 0.28], [266, 0.4], [190, 0.26]], q = 0, tight = 0; own(1); l[3].front = l[4].front = 1; k.play(P, 'tell_F', 0.18, 0, 2); to(h, { y: -104, x: 200, r: 10 }, 0.4); yield 0.3; run_(196, 0.18, 'dash'); yield 0.18; h.bare = 1; sfx('whoosh_f', 1.2, 0.5);
    function red_(g, ox, fy) { var a = [h.kx + ox, h.ky - o.rise].concat(pt, [P.x - (P.flip ? -4 : 4), P.y - 15]), j, u, n, x, y, z, m; for (z = 0; z < 2; z++) for (j = 0; j + 3 < a.length; j += 2) { n = M.max(2, M.hypot(a[j + 2] - a[j], a[j + 3] - a[j + 1]) / 1.6 | 0); for (u = 0; u <= n; u++) { m = M.sin(u / n * PI) * (1 - tight); x = a[j] + (a[j + 2] - a[j]) * u / n - ox; y = a[j + 1] + (a[j + 3] - a[j + 1]) * u / n + fy + m * (5 + 3 * M.sin(T * 5 + u * 0.2 + j)); if (z) K.fill(g, Q.cloth[M.sin(u * 0.3 + j - T * 3) > -0.2 ? 4 : 2], x - 1, y - 1.5, 3, 3); else K.fill(g, INK, x - 2, y - 2.5, 5, 5); } } }
    S.fx.back.push(red_); for (i = 0; i < 5; i++) { run_(X0[i][0], X0[i][1], i & 1 ? 'sprint' : 'dash', k.eIO); sfx('whoosh_f', 1 + i * 0.1, 0.5); to(h, { x: X0[i][0] + (i & 1 ? -30 : 34), r: i & 1 ? 16 : -16, w: i & 1 ? -30 : 30 }, 0.42); yield X0[i][1]; if (i < 4) pt.push(X0[i][0] + (i & 1 ? 2 : -2), -14 - i * 5); k.puff(P.x, 0, false); }
    still('regard', 0, false); to(h, { x: 206, y: -92, r: 0, w: 0 }, 0.4, eOut); yield 0.5; k.play(P, 'hurl', 0.3, 0, 1); yield 0.16; k.play(P, 'heave', 0.3, 1, 3); k.go(P, 158, 0.3, k.eOut); sfx('whoosh_s', 0.5); tight = 1;
    for (i = 0; i < 5; i++) { to(l[i], { x: 206 + [-8, 6, 14, -14, 12][i], up: 0 }, 0.24, eIn); to(l[i], { kn: l[i].kn * 0.5 }, 0.24); } yield* span(0.24, function (p) { var j, z = eIn(p); for (j = 0; j < pt.length; j += 2) { q = j % 4 ? 220 : 194; pt[j] += (q - pt[j]) * z; } });
    wound(c, 206, -22, -PI / 2, 1.3); k.sfx('final_blow', 0.8, 1); k.shake(6); yield 0.4; to(h, { r: 22 }, 0.4); o.tipx = 206; to(o, { tip: 7 }, 0.6, eIn); for (i = 0; i < 5; i++) to(l[i], { hx: l[i].hx + 150, hy: 70 + i * 14 }, 0.62, eIn, 0.12); to(h, { x: 262, y: -60, r: 70, ny: -120, nx: 360 }, 0.62, eIn, 0.14); sfx('stone', 0.3, 1); yield 0.76; to(o, { tip: 0 }, 0.12); thud(256, 1.7); k.shake(9); k.play(P, 'regard', 0.3, 0, 0); yield 0.5;
    yield* arrive(c); 
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
