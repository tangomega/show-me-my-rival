// SHOW ME MY RIVAL 2.0 - the Cruel, form 5: THE LIMBS. The pillars were its legs. You are as high as its ankle, and nobody has ever seen all of it. See cruel_FIGHT.md.
// This file draws the whole of form 5 (the place only calls back, floor, front) and holds its blows. S.V is nothing but a mark where it is hit.
//   o.limbs[i]  { x foot (world), up its height, hx hip (world), hy how high the hip is, kn which way the knee goes (-1 | 1, may pass through 0), far 1 black and behind | 0 bone, own 0..1 (1: it does not shift by itself) }
//   o.head      { x, y (up is negative), r degrees, w its turn about its neck (degrees: 0 it looks at you, 90 edge on), v how far it looks straight down (90: a hoop), loop 1: its near half is drawn before you, s size, on, nx ny where the neck comes from, front, bare: no scarf }
//   o.hand      { x, y where the arm splits, r (0: from above, it hangs down; 90 it lies, pointing left), s, g grip 0..1, sp spread, pt 1: one splinter stays out straight, cup, on, dark, front, m -1 mirrored; it tells sx, sy: where one can stand on it }     o.hand2 the same, a second one
//   o.you your size   o.rise how far the eye has climbed (units)   o.tip degrees the horizon lies over, about o.tipx   o.surge what runs through the white ground
//   Everything of it is moved with to(thing, { x: 3 }, seconds, ease, delay): it goes on while the move waits, and also between the moves.
(function (R) {
  'use strict';
  if (!R.Pale || !R.PalePlace) return;
  var rnd = R.Grit.h, M = Math, PI = M.PI, H = R.Fort.H, O = R.Art.pale7, K = R.Grit.kit, DEF = R.PalePlace.sheets, SH = {}, Q = R.Pal.R7, INK = Q.night[0], T = 0, cur = null, fill = K.fill, beat = R.Grit.beat, BONE = K.HUES[0][5], sin = M.sin, cos = M.cos, min = M.min, max = M.max, abs = M.abs, round = M.round, pow = M.pow;
  var X = R.Limbs = {}, S = null, LP = null;

  // ==== its bones: sheets, each in bone and in black (name + 'K')
  function ex(v) { return M.exp(-v * v); }
  // d: how far inside, q: -1 .. 1 across it (light comes from the left)
  function pix(d, q, x, y, v, k) {
    var f = K.fl(x + v * 40, y + v * 11), s = K.st(y + v * 17, x * 2 + v * 29); d += (f - 0.5) * 2.6;
    if (d < -1.5) return -1; if (d < 0.7) return 0;
    if (k) return q < -0.35 && d < 4.4 ? (s > 0.62 ? 4 : s > 0.3 ? 2 : 0) : q > 0.6 && d < 2.4 && s > 0.7 ? 2 : s > 0.965 ? 2 : 0;
    return q > 0.52 ? (s > 0.8 ? 2 : 0) : q > 0.24 ? (s > 0.6 ? 0 : s < 0.2 ? 3 : 4) : s > 0.95 ? 0 : s > 0.9 ? 3 : s < 0.06 ? 4 : 5;
  }
  function both(n, w, h, f) { [0, 1].forEach(function (k) { DEF[n + (k ? 'K' : '')] = function (KK) { return KK.sheets(w, h, function (x, y, v) { var q = f(x + 0.5, y + 0.5); return q ? pix(q[0], q[1], x, y, v, k) : -1; }); }; }); }
  function long(x, y, w, y0, y1) { return [min(w - abs(x), y - y0, y1 - y), x / w]; }
  both('thigh', 64, 224, function (x, y) { var u = y / 224, w = 12.5 + 8 * ex(u / 0.1) + 13 * ex((1 - u) / 0.085) - 1.4 * sin(u * PI), a = x - 32; return long(a, y, w, 2, 222 - 7 * ex(a / 5) - pow(abs(a) / 26, 4) * 10); });
  both('shin', 60, 172, function (x, y) { var u = y / 172, a = x - 30 - 4 * sin(u * 3.1), w = 10.5 + 11 * ex(u / 0.1) - 2.4 * u, z = u > 0.6 ? 1 - pow((u - 0.6) / 0.4, 1.5) : 1, q = long(a, y, w * z + 0.8, 2 + pow(abs(a) / 22, 4) * 6, 172); if (y > 26 && y < 62 && a > 0) q[0] = max(q[0], (62 - y) * 0.24 + w * 0.9 - a - 3); return q; });
  both('cap', 40, 40, function (x, y) { x -= 20; y -= 20; var r = M.sqrt(x * x * 1.12 + y * y), c = abs(y - x * 0.4 - 3) < 0.9 && x > -4 ? -0.4 : 9; return [min(15 - r, c), x / 15]; });
  // its hand is the end of its arm, torn lengthwise like wood: no palm, no knuckle. One side of a splinter breaks off at a, the other at b, where a sliver stands away
  function shard(n, a, b, k) { both(n, 40, 260, function (x, y) { var u = y / 260, z = pow(1 - u, 0.72) * min(1, 0.25 + y / 44), j = (K.big(k, y, 17) - 0.5) * 3.4, c = x - 20 - 2.4 * sin(u * 9 + k), l = 10.5 * z * (u > a ? 0.62 : 1) + j, r = 10.5 * z * (u > b ? 0.58 : 1) - j * 0.7, d = min(l + c, r - c, 259 - y), e; e = u > b - 0.02 && u < b + 0.16 ? 2.6 * (1 - (u - b) / 0.16) - abs(c - r - 1.6 - (u - b) * 26) : -9; if (u < 0.3 && abs(c - 2.5 - k % 3) < 0.9) d = -0.3; return e > d ? [e, 0.1] : [d, c / 10]; }); }
  shard('splA', 0.5, 0.3, 11); shard('splB', 0.28, 0.56, 29);
  both('fore', 60, 230, function (x, y) { var u = y / 230, c = x - 30, w = 16 - 3 * sin(u * PI) + (K.big(3, y, 23) - 0.5) * 3; return [min(w - abs(c), y + 1, 226 - y - K.big(x, 7, 5) * 26 - pow(abs(c) / 16, 2) * 26), c / w]; });
  // the mask he wore: the piece that is missing in the ring
  DEF.worn = function (KK) { return KK.sheets(34, 44, function (x, y, v) { var X0 = (x - 17) / 1.75, Y0 = (22 - y) / 1.75, d = holeD(X0 - 0.4, Y0) * 1.75, f = K.fl(x + v * 40, y + v * 11), e = abs(Y0 - 1.6 - abs(X0) * 0.16) < 0.75 && abs(abs(X0) - 2.5) < 1.5; d += (f - 0.5) * 1.6; return d < -1.2 ? -1 : d < 0.5 || e ? 0 : abs(X0 - 1.4 - (Y0 - 3) * 0.35) < 0.4 && Y0 > 2.6 ? 0 : X0 > 3.1 ? (f > 0.6 ? 3 : 2) : f > 0.86 ? 4 : 5; }); };
  // one stone of its neck: a body, two wings, and the thorn at its back
  both('vert', 60, 30, function (x, y) { x -= 32; y -= 14; var a = abs(x), d = min(11 - a + abs(y) * 0.14, 8.6 - abs(y)), w = 5 * (1 - (a - 8) / 20) - abs(y - 2 - (a - 8) * 0.32); if (a > 8 && a < 27) d = max(d, x < 0 ? w * 1.3 : w * 0.8); return [d, x / 12]; });
  // the rim: the one of the body (cruel_0_body.js: RIM, MASKS)
  var RIM = [-9.4, 11, -3, 14.6, 5, 13.4, 10.4, 7.6, 10, -2, 7, -10.4, 1.6, -15, -4, -13.6, -9, -7, -11, 2], MA = [3.2, 4.8, 5.5, 5.8, 5.75, 5.5, 5, 4.3, 3.4, 2.2, 0.6];
  function rimD(x, y) { var i, j, n = RIM.length, d = 99, c = false, ax, ay, bx, by, t, u; for (i = 0, j = n - 2; i < n; j = i, i += 2) { ax = RIM[i]; ay = RIM[i + 1]; bx = RIM[j]; by = RIM[j + 1]; if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) c = !c; t = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) * (bx - ax) + (by - ay) * (by - ay)); t = t < 0 ? 0 : t > 1 ? 1 : t; u = (ax + (bx - ax) * t - x) * (ax + (bx - ax) * t - x) + (ay + (by - ay) * t - y) * (ay + (by - ay) * t - y); if (u < d) d = u; } d = M.sqrt(d); return c ? d : -d; }
  function holeD(x, y) { var v = (8.9 - y) / 18.2 * 10, i, w; if (v < 0) return -M.hypot(v * 1.8, max(0, abs(x + 0.4) - 3)); if (v >= 10) return -M.hypot((v - 10) * 1.8 + 0.4, x + 0.4); i = v | 0; w = MA[i] + (MA[i + 1] - MA[i]) * (v - i); return min(w - abs(x + 0.4), v * 1.8 + 0.6); }
  var CK = [[8.8, 6.4], [7.2, 4.6], [7.6, 3.4], [5.4, 2.2]];
  function crack(x, y) { var i, a, b, t, d = 99, u; for (i = 0; i < 3; i++) { a = CK[i]; b = CK[i + 1]; t = ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1])); t = t < 0 ? 0 : t > 1 ? 1 : t; u = M.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - y); if (u < d) d = u; } return d; }
  function ringSheet(sc, w, h, k) {
    return function (KK) { return KK.sheets(w, h, function (x, y, v) {
      var X0 = (x + 0.5 - w / 2) / sc, Y0 = (h / 2 - y - 0.5) / sc, f = K.fl(x + v * 40, y + v * 11), s = K.st(y + v * 17, x * 2 + v * 29), a = rimD(X0, Y0) * sc + (f - 0.5) * 4, b = holeD(X0, Y0) * sc + (f - 0.5) * 3, n;
      n = crack(X0, Y0) * sc + (f - 0.5) * 5; if (n < 6.5 + max(0, X0 - 6) * 1.6) return -1; n = min(n - 6.5, M.hypot((X0 + 9.6) * sc, (Y0 + 8.2) * sc * 0.6) - 15 + (f - 0.5) * 6, M.hypot((X0 - 1.5) * sc * 0.6, (Y0 + 16) * sc) - 9 + (s - 0.5) * 5); if (n < 0) return -1;      // broken through at one side, and bitten twice
      if (a < -1.5 || b > 0.8) return -1; if (a < 1 || n < 1.3 || b > -1.4) return 0;
      if (k) return a < 5 && X0 < 0 ? (s > 0.5 ? 4 : 1) : b > -4 && X0 > 2 ? (s > 0.6 ? 2 : 0) : s > 0.96 ? 2 : 0;
      if (b > -5.4 && X0 < -1) return s > 0.5 ? 2 : 0;      // the inner wall of the hole
      return X0 > 7.2 && Y0 < 8.4 || X0 > 5 && Y0 < -5 && Y0 < 3 - X0 * 1.6 ? (s > 0.78 ? 2 : 0) : X0 > 5.8 && Y0 < 9 && s > 0.6 ? 0 : s > 0.955 ? 0 : s > 0.9 ? 3 : s < 0.06 ? 4 : 5;
    }); }; }
  DEF.rim = ringSheet(5, 128, 164, 0); DEF.rimK = ringSheet(5, 128, 164, 1);
  // the white ground, and behind it a second, only breath
  DEF.bank = function (KK) { return KK.sheets(260, 120, function (x, y, v) { var a = x / 260 * PI * 2, e = 46 + 11 * sin(a * 2 + v * 0.3) + 7 * sin(a * 5 - v * 0.6) + 5 * sin(a * 12 + v), s = K.st(x + v * 37, y * 2 + v * 7), f = K.fl(x + v * 19, y), u = K.st(y + v * 5, x * 3 + v * 3), d = y - e + (f - 0.5) * 9; return d < -26 ? -1 : d < -8 ? (u > 0.9 + (-8 - d) * 0.004 ? (d > -15 ? 4 : 2) : -1) : d < -3 ? (s > 0.5 ? 3 : u > 0.7 ? 4 : -1) : d < 3 ? (s > 0.6 ? 5 : s > 0.3 ? 3 : 1) : s > 0.93 - (d > 26 ? -0.05 : 0) ? 4 : 5; }); };
  DEF.haze = function (KK) { return KK.sheets(260, 150, function (x, y, v) { var a = x / 260 * PI * 2, e = 52 + 22 * sin(a + 1 + v * 0.2) + 12 * sin(a * 3 - v * 0.4), u = K.st(y + v * 23, x * 3 + v * 31), s = K.st(x + v * 11, y * 3), d = (y - e) / 98; return d < 0 ? -1 : u > 1.02 - d * 0.62 ? (u > 0.86 && d > 0.3 ? 3 : 2) : s > 0.9 - d * 0.4 && d > 0.12 ? 1 : -1; }); };

  function sheet(n) { return SH[n] || (SH[n] = R.PalePlace.sheets[n](K)); }
  function im(p, n) { return sheet(n)[p.v].get(p.hue); }
  function put(p, n, x, y, ax, ay, a, sx, sy, y0, h0) { var g = p.g, c = im(p, n); g.save(); g.translate(round(x * 2) / 2, round(y * 2) / 2); g.rotate(a); if (sx !== 1 || sy !== undefined && sy !== 1) g.scale(sx, sy === undefined ? sx : sy); if (h0) g.drawImage(c, 0, y0, c.width, h0, -ax, y0 - ay, c.width, h0); else g.drawImage(c, -ax, -ay); g.restore(); }

  // ==== what moves: tweens on the clock of the stage
  function eIO(p) { return p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p); }
  function eIn(p) { return p * p * p; } function eOut(p) { p = 1 - p; return 1 - p * p * p; } function eLin(p) { return p; }
  function eBell(p) { return p * 0.55 + eIO(p) * 0.45; }
  function eOver(p) { p = p - 1; return 1 + 2.3 * p * p * p + 1.3 * p * p; }      // a little too far, and back
  function to(o, q, sec, ease, wait) { var l = o.tw || (o.tw = []), k; for (k in q) { if (!wait) o.tw = l = l.filter(function (z) { return z.k !== k; }); l.push({ k: k, a: null, b: q[k], t: T + (wait || 0), d: max(0.001, sec || 0), e: ease || eIO }); } return o; }
  function run(o) { var l = o && o.tw, i, z, p; if (!l || !l.length) return; for (i = 0; i < l.length; i++) { z = l[i]; if (T < z.t) continue; if (z.a === null) z.a = typeof o[z.k] === 'number' ? o[z.k] : z.b; p = (T - z.t) / z.d; if (p >= 1) { o[z.k] = z.b; l.splice(i--, 1); } else o[z.k] = z.a + (z.b - z.a) * z.e(p); } }
  function tick(p) { var o = p.o, i, s; T = p.t; run(o); for (i = 0; i < o.limbs.length; i++) run(o.limbs[i]); run(o.head); run(o.hand); run(o.hand2); s = o.surge; for (i = s.length - 1; i >= 0; i--) if (T - s[i].t > 2.2 || T < s[i].t) s.splice(i, 1); }

  // how it stands when nothing happens. Two of bone before you, three in black behind
  var BASE = [{ x: 138, hx: 172, hy: 318, kn: -1, far: 1 }, { x: 212, hx: 186, hy: 324, kn: 1, far: 1 }, { x: 290, hx: 236, hy: 326, kn: 1, far: 1 }, { x: 112, hx: 148, hy: 338, kn: -1, far: 0 }, { x: 254, hx: 224, hy: 342, kn: 1, far: 0 }];
  var HEAD = { x: 204, y: -122, r: -21, w: 26, s: 0.82, on: 1, nx: 268, ny: -330, front: 0 }, HAND = { x: 300, y: -330, r: 0, s: 1, g: 0.3, sp: 1, on: 0, dark: 0, front: 0, m: 1, pt: 0 };
  function copy(a) { var r = {}, k; for (k in a) r[k] = a[k]; return r; }
  X.limbs = function () { return BASE.map(function (b) { var l = copy(b); l.up = 0; l.own = 0; return l; }); }; X.head = function () { return copy(HEAD); }; X.hand = function () { return copy(HAND); };
  X.BASE = BASE; X.HEAD = HEAD; X.to = to;

  // ==== drawn
  // a limb: from the foot, a bone to the knee, a bone to a hip that nobody sees. Now and then one of them is not where it was a moment ago
  function shift(l, i, t) { var u = t / 13 - i * 0.4, n = M.floor(u), f = (u - n) * 13, a = rnd(i, n - 1 & 63, 5) * 14 - 7, b = rnd(i, n & 63, 5) * 14 - 7, e = f < 1.1 ? eIO(f / 1.1) : 1, z = 1 - (l.own || 0); return [(a + (b - a) * e) * z, f < 1.1 ? sin(e * PI) * 9 * z : 0]; }
  var A1 = 164, A2 = 206;
  function joint(l, i, p, q) {      // -> q: foot, knee, hip on the picture, and the size
    var w = shift(l, i, p.t), s = l.far ? 0.78 : 1, cx = p.cx, fx = l.x + w[0] - cx, fy = p.fy + 2 - l.up - w[1] - (l.far ? 1 : 0), hx = l.hx + w[0] * 0.3 + sin(p.t * 0.7 + i * 1.9) * 2 - cx, hy = p.fy - l.hy * s + sin(p.t * 0.5 + i) * 1.6, dx, dy, d, a, c, L1 = A1 * s, L2 = A2 * s, h;
    if (l.far) { fx = 90 + (fx - 90) * 0.92; hx = 90 + (hx - 90) * 0.92; }
    hy -= l.up * (l.hi || 0); dx = hx - fx; dy = hy - fy; d = M.sqrt(dx * dx + dy * dy) || 1; if (d > (L1 + L2) * 0.995) L2 = d / 0.995 - L1; if (d < 60) d = 60;
    a = (d * d + L1 * L1 - L2 * L2) / (2 * d); h = M.sqrt(max(0, L1 * L1 - a * a)) * l.kn; c = M.sqrt(dx * dx + dy * dy) || 1; dx /= c; dy /= c;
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
  // the neck: stone upon stone out of the dark, along a bent line. The scarf hangs from it
  function bez(a, b, c, u) { var v = 1 - u; return v * v * a + 2 * u * v * b + u * u * c; }
  function neck(p, h) {
    var s = h.s, r = h.r * PI / 180, x1 = h.x - p.cx + sin(r) * 62 * s, y1 = p.fy + h.y - cos(r) * 62 * s, x0 = h.nx - p.cx, y0 = p.fy + h.ny, xm = (x0 + x1) / 2 + (x0 - x1) * 0.55 + sin(p.t * 0.6) * 5, ym = y1 - max(30, (y1 - y0) * 0.5) - 14 * s, n = max(5, min(18, round(M.hypot(x1 - x0, y1 - y0) / (17 * s)))), i, u, x, y, q, z;
    for (i = 0; i <= n; i++) { u = i / n; x = bez(x0, xm, x1, u); y = bez(y0, ym, y1, u); q = M.atan2(bez(y0, ym, y1, u + 0.02) - y, bez(x0, xm, x1, u + 0.02) - x) - PI / 2; z = s * (1.25 - u * 0.4); if (y > -30) put(p, h.dark ? 'vertK' : 'vert', x, y, 32, 14, q, z); if (i === n - 2) { h.kx = x; h.ky = y - p.fy; } }
  }
  function head(p, h, half) {
    if (!h || !h.on) return; var r = (h.r + sin(p.t * 0.43) * 2.4) * PI / 180, w = (h.w + sin(p.t * 0.31) * 9) * PI / 180, c = cos(w), s = h.s, x = h.x - p.cx, y = p.fy + h.y + sin(p.t * 0.5) * 2, i, k = h.dark ? 'rimK' : 'rim', e = sin(w) * 15 * s, v = (h.v || 0) * PI / 180, b = cos(v), u = sin(v) * 13 * s;
    if (!half && !h.alone) neck(p, h); if (abs(c) < 0.08) c = 0.08; if (half) { p.g.save(); p.g.beginPath(); if (h.loop === 2) p.g.rect(x, y - 200, 220, 400); else p.g.rect(-20, y, 220, 200); p.g.clip(); }
    for (i = 3; i > 0; i--) put(p, 'rimK', x + e * i / 3, y + u * i / 3, 64, 82, r, s * c, s * b);
    put(p, k, x, y, 64, 82, r, s * c, s * b); if (half) p.g.restore(); else if (!h.alone) mask(p, h);
  }
  // cloth, much too slow: that is how you know its size. Dry strokes along its length, each of its own red, torn where the brush ran out
  function cloth(g, x, y, w, i, n, b, q, bt, ink) {
    var c = Q.cloth, u, m = M.ceil(w / 2), z, l, t, s0 = 99, s1 = -99, on = []; for (u = -m; u <= m; u++) { z = rnd(u + 20, q, 7); l = i + z * 9 | 0; t = rnd(u + 20, l >> 3, q * 8 + bt); if (abs(u) > w / 2 - 2.2 * rnd(u + 20, i >> 1, q * 8 + bt + 3) || i > n * (0.7 + 0.3 * rnd(u + 20, 5, q * 8 + bt))) continue; on.push(u, t); s0 = min(s0, u); s1 = max(s1, u); }
    if (s1 < s0) return; if (ink) { fill(g, INK, x + s0 - 1, y - 1, s1 - s0 + 3, 5); return; } for (u = 0; u < on.length; u += 2) { t = on[u + 1]; z = b * 0.34 + 0.46 - on[u] / w * 0.6 + (t - 0.5) * 0.8 - q * 0.36; if (t < 0.93) fill(g, c[z > 0.62 ? 4 : z > 0.3 ? 3 : z > 0 ? 2 : 1], x + on[u], y, 1, 4); }
  }
  // His scarf is tied around one limb, well away from the ring. Two ends hang from the knot; wind (h.wind) takes them
  function red(p, h) {
    var l = p.o.limbs[3], i, j, k, n, x, y, a, t = p.t, z = 0.8, bt = beat() % 3, u = 0.6, X0, Y0; if (h.bare || !l || l.jx === undefined || l.off) return;
    X0 = l.jx + (l.jf - l.jx) * u - p.cx; Y0 = p.fy + l.jy * (1 - u); if (X0 < -60 || X0 > 240) return;
    for (i = -2; i < 3; i++) cloth(p.g, X0 - 1 + i * 0.6, Y0 + i * 3, 22, i + 6, 40, 0.4 - i * 0.2, 1, bt, 0);
    for (k = 4; k-- > 0;) { j = k >> 1; n = j ? 13 : 20; x = X0 + 5 + j * 4; y = Y0 + 3; for (i = 0; i < n; i++) { a = sin(t * 0.9 - i * 0.2 + j * 1.7) * 0.5 + sin(t * 0.37 + i * 0.06) * 0.25 + (h.wind || 0) * min(1, i / 8); x += sin(a) * 2.6 * z; y += cos(a) * 2.6 * z; if (y < p.fy - 3) cloth(p.g, x, y, (4 + min(1, i / 7) * 6 + sin(i * 0.5 - t * 1.6) * 1.5) * z, i, n, sin(i * 0.31 - t * 1.4 + j), j, bt, k & 1); } }
  }
  function mask(p, h) { if (h.kx !== undefined && !h.bare) put(p, 'worn', h.kx - 1, h.ky + p.fy - 5, 11, 7, 0.44 + sin(p.t * 0.7) * 0.07, h.s / 0.82); }      // the mask he wore, by one corner, high on the neck
  // the arm, and what it splits into: three long splinters and a short black one against them. [root x, angle, length, sheet, black]
  var FI = [[13, 17, 0.86, 'splB', 0], [3, 5, 0.98, 'splA', 1], [-9, -4, 1.03, 'splB', 0]], NS = 13;
  function hand(p, h) {
    if (!h || !h.on) return; var g = p.g, k = h.dark ? 'K' : '', i, G = h.g, w = sin(p.t * 0.8) * 1.2, sp = h.sp === undefined ? 1 : h.sp, e;
    // one splinter: twenty rows at a time, each a little further round; it bends more towards its end
    function spl(x, y, b, B, len, n, m) { var j, z, c = im(p, n), u, L = 20 * len, N = h.brk && n === 'splB' + k && x < 0 ? h.brk : NS; for (j = 0; j < N; j++) { u = (j + 0.5) / NS; b += B * (0.5 + u) / NS; z = b * PI / 180; g.save(); g.translate(x, y); g.rotate(-z); g.scale(m, len); g.drawImage(c, 0, j * 20, 40, 24, -20, 0, 40, 24); g.restore(); x += sin(z) * L; y += cos(z) * L; if (m > 0 && j === 5 && n.charAt(3) === 'B') { h.lx = x; h.ly = y; } } h.tx = x; h.ty = y; }
    g.save(); g.translate(round((h.x - p.cx) * 2) / 2, round((p.fy + h.y) * 2) / 2); g.rotate(h.r * PI / 180); g.scale(h.s * (h.m || 1), h.s);
    if (h.cup) spl(8, -52, 26, -84 - G * 60, 0.9, 'splAK', 1); else spl(-9, -46, -44 * sp * (1 - G * 0.4) + w, 30 + G * 60, 0.56, 'splAK', 1);
    put(p, 'fore' + k, 1, -26, 30, 222, 0.03, 1.12, 1.5);
    for (i = 0; i < 3; i++) { e = FI[i]; if (h.cup) spl(e[0], -52, [46, -12, -46][i], [-1, 1, 1][i] * (40 + G * 60), e[2] * 0.96, e[3] + (e[4] ? 'K' : k), 1); else spl(e[0], -52, e[1] * sp * (1 - G * 0.5) + w * (1 - i * 0.6), i === 2 && h.pt ? -(8 + 134 * G * (1 - h.pt)) : -(16 + 134 * G) * (1 + i * 0.05), e[2], e[3] + (e[4] ? 'K' : k), 1); }
    g.restore(); e = h.r * PI / 180; i = h.lx * h.s * (h.m || 1); w = (h.ly) * h.s; h.sx = h.x + i * cos(e) - w * sin(e); h.sy = h.y + i * sin(e) + w * cos(e); i = h.tx * h.s * (h.m || 1); w = h.ty * h.s; h.ex = h.x + i * cos(e) - w * sin(e); h.ey = h.y + i * sin(e) + w * cos(e);
  }
  // what runs through the white ground from a step
  function swell(p, x) { var s = p.o.surge, i, e = 0, t, a; for (i = 0; i < s.length; i++) { t = p.t - s[i].t; a = abs(x + p.cx - s[i].x); e += s[i].a * (ex(a / (s[i].w || 24)) * min(1, t * 9) * max(0, 1 - t * 1.25) + 0.62 * ex((a - t * 150) / 26) * min(1, t * 5) * max(0, 1 - t * 0.75)); } return e; }
  function bank(p, n, w, h, by, drift, part) { var z, q, x, u, e, c = im(p, n), H0 = c.height, off = p.cx * part + p.t * drift, st = 5; for (x = -40; x < 220; x += st) { u = K.md(M.floor(x + off), 260); e = n === 'bank' ? swell(p, x) : 0; if (e + h < 2) continue; u = min(u, 255); z = min(H0, h + e) | 0; q = st + (p.o.tip ? 0.8 : 0); p.g.drawImage(c, u, 0, st, z, x, round(p.fy + by - h - e), q, z); if (h + e > z && n === 'bank') { p.g.fillStyle = R.Pal.hex[p.m[5]]; p.g.fillRect(x, round(p.fy + by - h - e) + z, q, h + e - z + 1); } } }
  function lean(p) { var o = p.o, g = p.g; g.save(); if (o.tip) { g.translate(round((o.tipx || 180) - p.cx), p.fy); g.rotate(o.tip * PI / 180); g.translate(-round((o.tipx || 180) - p.cx), -p.fy); } }
  X.back = function (p, L) {
    var g = p.g, o = p.o, i, x, q, z = o.limbs; tick(p); cur = o; was = R.Engine.time; if (S && S.o === o) { z = S.kit.cam; if (!z.zf) z.zf = 1; if (z.hold === null) z.hold = S.mid; z = o.limbs; }      // also while they walk back
    p.fy = round(p.fy + o.rise); fill(g, p.m[0], 0, 0, 180, 400); lean(p);
    if (L) { bank(p, 'haze', 260, 150 + (o.glow || 0), 4, 2, 0.3); bank(p, 'bank', 260, 112 * (o.white === undefined ? 1 : o.white), 12, 4, 0.45); }
    if (L && S && S.o === o && S.P.y > -40 && (o.white === undefined || o.white > 0.4)) { x = S.P.x - p.cx; for (i = 0; i < 21; i++) { q = 25 - i * 0.7 + rnd(i, beat() % 3, 6) * 5; fill(g, p.m[5], x - q, p.fy - i * 2 - 2, q * 2, 2); } }      // behind you the light has no strokes
    for (i = 0; i < z.length; i++) if (z[i].far) limb(p, z[i], i); LP = p; if (o.head && !o.head.front && !o.head.alone) head(p, o.head);
    for (i = 0; i < z.length; i++) if (!z[i].far && !z[i].front) limb(p, z[i], i); if (o.head && o.head.on && !o.head.alone && z[3] && !z[3].front) red(p, o.head); if (o.hand && !o.hand.front) hand(p, o.hand); if (o.hand2 && !o.hand2.front) hand(p, o.hand2);
    g.restore();
  };
  X.floor = function (p) {
    var g = p.g, o = p.o, i, x, q, z = o.limbs; lean(p); fill(g, p.m[0], -60, p.fy, 300, 300);
    for (i = 0; i < 9; i++) for (x = 0; x < 9; x++) { q = K.md(rnd(i, x, 3) * 260 - p.cx * (0.9 + i * 0.03), 260) - 30; fill(g, i < 2 ? p.m[3] : p.m[1], q, p.fy + 1 + i * i * 1.3, 6 + rnd(x, i, 9) * 26, 1); }
    q = o.scars || []; for (i = 0; i < q.length; i++) { x = q[i][0] - p.cx; if (x > -40 && x < 200) { fill(g, p.m[5], x, p.fy + 2, q[i][1], 1); fill(g, p.m[4], x + 3, p.fy + 4, q[i][1] * 0.7, 1); } }
    q = o.pits || []; for (i = 0; i < q.length; i++) { x = q[i][0] - p.cx; z = q[i][1]; fill(g, INK, x - z, p.fy, z * 2, 2 + z * 0.2); for (x = -5; x < 6; x++) fill(g, x & 1 ? p.m[5] : p.m[3], q[i][0] - p.cx + x * z * 0.24, p.fy + 1 + (5 - abs(x)) * z * 0.07 + rnd(x + 9, i, 4) * 2, z * 0.2, 1); }
    g.restore();
  };
  // its two hands before the eye: six splinters from above, black, and o.slit is how far the light between them still reaches each way from o.slitx. o.reach 0..1 how far they have come down
  // o.crack: they have met, and where they met on you there is a crooked white line, as wide as that
  function shut(p, o) {
    var g = p.g, x0 = o.slitx - p.cx, sd, i, y, L, w, c, z, q = o.reach === undefined ? 1 : o.reach, b = beat() % 3, m, t, e; if (o.slit <= 0) {
      if (!o.crack) { fill(g, INK, 0, 0, 180, 400); return; }
      for (y = 0; y < 330; y += 2) { t = y / 19; i = t | 0; t -= i; m = x0 + (rnd(i, 3, 5) - 0.5) * 17 * (1 - t) + (rnd(i + 1, 3, 5) - 0.5) * 17 * t; e = (y - p.fy + 12) / 34; w = y > p.fy + 26 || y < 44 ? 0 : o.crack * (0.12 + ex(e)) * (0.75 + rnd(y >> 1, b, 4) * 0.5); fill(g, INK, 0, y, max(1, m - w), 2); fill(g, INK, m + w, y, 200, 2); }
      for (i = 0; i < 5; i++) { sd = i & 1 ? 1 : -1; c = x0; y = p.fy - 16 - i * 13; for (t = 0; t < 4; t++) { z = c + sd * (5 + rnd(i, t, 8) * 9); e = y - 3 - rnd(t, i, 6) * 12; for (w = 0; w < 9; w++) fill(g, p.m[5], c + (z - c) * w / 9, y + (e - y) * w / 9, 2, t < 2 ? 2 : 1); c = z; y = e; } } return; }
    for (sd = -1; sd < 2; sd += 2) {
      for (i = 2; i >= 0; i--) {
        L = (262 + rnd(i, sd + 2, 6) * 46 + (i === 0 ? 50 : 0)) * (q * 1.25 - i * 0.07) - 20; z = 27 + o.slit * 0.2; c = x0 + sd * (o.slit + 14 + i * z);
        for (y = 0; y < L && y < 330; y += 2) { t = (L - y) / 300; m = K.big(i * 9 + sd, y, 21); w = 17 * pow(t > 1 ? 1 : t, 0.5) * (m > 0.62 ? 0.8 : 1) + (rnd(y >> 1, i + b * 4, 7) - 0.5) * 2; m = c + sd * (sin(y * 0.017 + i) * 4 - (1 - t) * 3); fill(g, INK, m - w, y, w * 2, 2); if (rnd(y >> 3, i + b * 5, 4) > 0.5) fill(g, p.m[rnd(y >> 4, i, 5) > 0.7 ? 4 : 2], m - sd * (w - 1), y, 1, 2); if (rnd(y >> 3, i + b * 3, 5) > 0.72) fill(g, p.m[1], m + w * 0.4, y, 1, 2); }
      }
      z = K.cl((44 - o.slit) / 26); if (z > 0) for (y = 0; y < 330; y += 2) { w = o.slit + 13 + (1 - z) * 96 + (rnd(y >> 2, b, 9) - 0.5) * 3; fill(g, INK, sd < 0 ? 0 : x0 + w, y, sd < 0 ? max(1, x0 - w) : 200, 2); }      // nearer still, there is nothing beside the one slit
    }
  }
  X.front = function (p) {
    var o = p.o, i, z; if (!cur || o.form !== 5) { cur = null; return; } p.fy = round(p.fy + o.rise); if (o.slit !== undefined) shut(p, o); lean(p); z = o.limbs; p.g.save(); p.g.beginPath(); p.g.rect(-90, -200, 400, p.fy + 202); p.g.clip(); for (i = 0; i < z.length; i++) if (z[i].front) limb(p, z[i], i); if (z[3] && z[3].front && o.head && o.head.on && !o.head.alone) red(p, o.head); p.g.restore(); if (o.head && (o.head.front || o.head.loop)) head(p, o.head, o.head.loop);
    if (o.hand && o.hand.front) hand(p, o.hand); if (o.hand2 && o.hand2.front) hand(p, o.hand2); p.g.restore(); cur = null;
  };
  // no brush strokes instead of the place behind a dash (grit7.js) here: they would take all of it away
  var was = -9, lights = R.Art.hit7 && R.Art.hit7.lights; if (lights) R.Art.hit7.lights = function () { var r = lights.apply(this, arguments); if (abs(R.Engine.time - was) < 0.2) R.Grit.rush.k = 0; return r; };
  // you, as small as you are, on the leaning floor
  var live = R.Art.live7;
  R.Art.live7 = function (g, a, x, y, clock, mode, col) {
    var o = cur, k, px; if (!o || o.form !== 5 || a.who !== 'ash7') { live(g, a, x, y, clock, mode, col); return; }
    k = o.you === undefined ? 0.62 : o.you; g.save(); if (o.tip) { px = (o.tipx || 180) - a.x + x; var py = y - a.y + o.rise; g.translate(px, py); g.rotate(o.tip * PI / 180); g.translate(-px, -py); }
    g.translate(round(x), round(y + o.rise)); if (a.roll) g.rotate(a.roll * PI / 180); g.scale(k, k); if (!mode && !a.hidden && !o.norim) for (px = 0; px < 4; px++) live(g, a, a.x - round(a.x) + [-1.05, 1.05, 0, 0][px] / k, [0, 0, -1.05, 0.6][px] / k, clock, 1, Q.bone[5]);      // a line of light round you: before black you are found at once
    live(g, a, a.x - round(a.x), 0, clock, mode, col); g.restore();
  };

  // ==== the words its blows are made of
  var k, o, P, V, l, h;      // what is on: the stage, its kit, the options, you, the mark, its limbs, its head
  function at(x) { P.x = P.px = x; } function floor() { P.airborne = false; P.y = 0; }
  function hop(x, y, sec) { k.hop(P, x, y, sec); } function rise(y, sec, e) { k.lift(P, y, sec, e); } function wsh(n, p, v) { sfx('whoosh_' + n, p, v); } function back(f) { S.fx.back.push(f); }
  function line(a, b, c, d, e, f, g, h) { k.line(a, b, c, d, e, f, g, h); } function puff(x, v, b) { k.puff(x, v, b); } function pose(n, f) { k.pose(P, n, f); } function brace() { still('guard', 1, false); }
  function halt() { k.halt(P); } function look() { still('regard', 0, false); }
  function surge(x, a, w) { o.surge.push({ x: x, t: T, a: a, w: w }); } function chip(x, y, n, d) { H.stone(S, x, y, n, d); } function shake(v) { k.shake(v); } function cut(n, s) { k.cut(P, n, s); } function spark(a, b, c, d, e, f, g, h) { k.spark(a, b, c, d, e, f, g, h); }
  function sfx(n, p, v) { H.sfx(n, p, v); } function stn(p, v) { H.sfx('stone', p, v); }
  function play(n, m, a, b) { k.play(P, n, m, a, b); } function go(x, sec, e) { k.go(P, x, sec, e); } function hd(q, sec, e, w) { return to(h, q, sec, e, w); }
  function aside(d) { d = d || 0; to(l[0], { x: 96 + d, hx: 128 + d }, 0.5); to(l[3], { x: 80 + d, hx: 112 + d }, 0.5); }      // the two at the left stand back: you have the light to yourself
  function scene(cell, id, who, fl, fn) {
    R.Pale.add('5', cell, id, who, fl, function* (c, A, L, d, s) {
      var i; S = s; k = s.kit; o = s.o; P = s.P; V = s.V; l = o.limbs; h = o.head; k.cam.zf = 1; k.cam.hold = s.mid; k.cam.fast = 5; P.trail = V.trail = 0; V.sink = true;      // sink: the unseen body of the mark throws no shadow
      own(1); try { yield* fn(c); } finally { P.roll = 0; delete o.slit; delete o.reach; delete o.crack; delete o.norim; o.surge = o.surge || []; if (o.form === 5) home(0.7); if (P.y) { P.y = 0; } for (i = 0; i < l.length; i++) l[i].front = 0; }
    });
  }
  function home(sec) {
    var i, q, n; for (i = 0; i < BASE.length; i++) { n = l[i]; n.off = null; q = BASE[i]; to(n, { x: q.x, hx: q.hx, hy: q.hy, kn: q.kn, up: 0, own: 0, hi: 0 }, sec); }
    q = copy(HEAD); delete q.on; delete q.front; to(h, q, sec); hd({ v: 0 }, sec * 0.6); h.loop = 0; h.wind = 0; h.front = 0; h.dark = 0; h.bare = 0; [o.hand, o.hand2].forEach(function (a) { if (a && a.on) { to(a, { y: a.y > 0 ? 200 : -420 }, sec * 0.8, eIn); to(a, { on: 0 }, 0.01, eLin, sec * 0.8); } }); to(o, { rise: 0, tip: 0, you: 0.62, white: 1, glow: 0 }, sec);
  }
  function* span(sec, f) { var a = S.st.clock, p = 0; while (p < 1) { p = min(1, (S.st.clock - a) / sec); f(p); yield 0.012; } }
  function enter(n, q) { var a = o[n] = copy(HAND), b; for (b in q) a[b] = q[b]; a.on = 1; return a; }
  function own(v, sec) { for (var i = 0; i < l.length; i++) to(l[i], { own: v }, sec || 0.2); }
  function run_(x, sec, clip, e) { k.halt(P); P.flip = x < P.x; play(clip || 'sprint'); go(x, sec, e || k.eLin); P.trail = 0; }
  function still(clip, f, flip) { k.halt(P); if (flip !== undefined) P.flip = flip; if (f === undefined) play(clip, 0.18); else k.pose(P, clip, f); }
  // the weight of it comes down at x
  function thud(x, v) {
    var i, q; surge(x, 46 * v, 16 + 12 * v); (o.pits || (o.pits = [])).push([x, 7 + 7 * v]); if (o.pits.length > 6) o.pits.shift(); shake(2 + 5 * v); k.kick(0, 7 * v); k.puff(x - 9, -70 * v, true); k.puff(x + 9, 70 * v, true); chip(x, -2, 4 + 9 * v | 0, 1); chip(x, -2, 3 + 7 * v | 0, -1); sfx('land', 0.32, 1); stn(0.36, 0.7 * v); if (v > 0.8) sfx('door_burst', 0.45, 0.6);
    for (i = 0; i < l.length; i++) { q = l[i]; if (!q.tw || !q.tw.length) { to(q, { hy: q.hy - 9 * v }, 0.09, eOut); to(q, { hy: q.hy }, 0.5, eIO, 0.1); } } if (!h.tw || !h.tw.length) { hd({ y: h.y + 6 * v }, 0.12, eOut); hd({ y: h.y }, 0.6, eIO, 0.14); }
  }
  function lift(q, up, x, sec, e) { to(q, x === undefined ? { up: up, own: 1 } : { up: up, x: x, own: 1 }, sec, e || eIO); }
  function plant(q, x, sec) { to(q, { x: x, up: 0, own: 1 }, sec, eIn); }
  // the blow that counts: you are hit
  function hurt(c, dir, v, blood) { c.fire(); k.halt(P); P.white = 0; P.hurt = 0.1; P.flip = dir > 0; k.hold(0.06 + 0.05 * v); shake(3 + 4 * v); k.kick(dir * 4 * v, 5 * v); if (blood !== 0) k.blood(P.x, P.y + o.rise - 9, blood || 4, dir > 0 ? -0.5 : PI + 0.5); k.sfx('hit', 0.62, 1, c.dmg, 'p'); }
  // ... it is hit, at x, y: bone, and very little gives
  function wound(c, x, y, a, v) { c.fire(); V.x = V.px = x; y += o.rise; spark(x, y, 9 + 9 * v | 0, a, 1.7, 260 + 90 * v, 23, 22); chip(x, y, 8 + 8 * v | 0, cos(a) < 0 ? -1 : 1); k.ring(x, y, 12 + 16 * v, 1, 0.18, 23, 3); k.hold(0.06 + 0.06 * v); shake(3 + 3 * v); k.kick(cos(a) * 5 * v, 3 * v); k.sfx('hit', 0.5, 1, c.dmg, 'r'); sfx('guard_break', 0.6, 0.8); sfx('cut_big', 0.7, 0.8); }
  function down(x, sec) { play('slam', 0.05, 1, 1); if (x !== undefined) go(x, sec || 0.3, k.eOut); }
  function up_(clip) { play(clip || 'rise'); }

  // ==== S: its Strike beats your Feint
  // You are here, and there, and there. It puts its feet down round you until there is only one place left, and then it puts one there.
  scene('S', 'pen', 'r', '', function* (c) {
    play('tell_F', 0.16, 0, 2); lift(l[3], 74, 140, 0.26); hd({ r: 4, y: -128 }, 0.4); yield 0.2;
    run_(190, 0.26); wsh('f', 1.2, 0.5); yield 0.1; plant(l[3], 160, 0.12); yield 0.12; thud(160, 0.55); lift(l[1], 90, 226, 0.12); yield 0.06;
    plant(l[1], 212, 0.12); yield 0.12; thud(212, 0.5); run_(172, 0.16); lift(l[0], 80, 178, 0.1); yield 0.13; plant(l[0], 172, 0.1); yield 0.1; thud(172, 0.6); run_(190, 0.14, 'dash'); yield 0.14; look();
    l[4].hi = 0.95; lift(l[4], 112, 191, 0.5); to(l[4], { hx: 176 }, 0.5); hd({ y: -112, x: 214, r: -2, w: 0 }, 0.6); stn(0.5, 0.4); yield 0.2; P.flip = true; yield 0.2; brace(); yield 0.34;      // it has time
    plant(l[4], 191, 0.07); wsh('h', 0.5); yield 0.07; thud(191, 1.15); P.x = 183; hurt(c, -1, 1); down(181, 0.2); yield 0.75;
    lift(l[4], 66, 236, 0.6); yield 0.22; lift(l[1], 40, 212, 0.4); lift(l[3], 40, 130, 0.5); yield 0.3; up_(); yield 0.35;
  });
  // It takes a step, it looks somewhere else, and you are standing in the step.
  scene('S', 'step', 'r', '', function* (c) {
    hd({ w: 64, r: -14, x: 232 }, 0.7); play('tell_F', 0.2, 0, 2); lift(l[3], 60, 74, 0.62); to(l[3], { hx: 108 }, 0.6); stn(0.42, 0.4); yield 0.26; run_(182, 0.2); yield 0.24; run_(146, 0.18, 'dash'); yield 0.22; still('tell_F', 3, false); yield 0.12;
    to(l[3], { x: 312, hx: 250 }, 0.34, eLin); to(l[3], { up: 3 }, 0.13, eOut); to(l[3], { up: 54 }, 0.2, eIO, 0.13); wsh('h', 0.42); yield 0.105;
    hurt(c, 1, 1); surge(P.x, 30, 18); play('flung'); k.cam.fast = 4; k.cam.hold = 236; go(278, 0.62, k.eLin); rise(-92, 0.34, k.eOut); chip(P.x, -2, 9, 1); yield 0.34; rise(0, 0.27, k.eIn); P.airborne = false; for (var i = 0; i < 5; i++) if (i !== 3) lift(l[i], 16, BASE[i].x + 34, 0.3); yield 0.03; plant(l[3], 324, 0.16); yield 0.17; thud(324, 0.8); yield 0.07;
    down(266, 0.3); shake(3); sfx('land', 0.8, 0.7); hd({ w: 0, x: 262, r: 10, y: -104 }, 0.8); yield 0.5; up_('rise'); yield 0.3; k.cam.hold = S.mid; yield 0.1;      // now it looks: was that something?
  });

  // ==== G: its Guard beats your Strike
  // You strike. The light goes narrow. It is its hands, on both sides; one slit is left in the world, and you are in it. It waits until you have understood.
  scene('G', 'lid', 'r', '', function* (c) {
    play('tell_S', 0.24, 0, 3); to(o, { white: 2.8 }, 0.8); o.slitx = 186; o.slit = 66; o.reach = 0; yield 0.18; run_(186, 0.18, 'dash'); sfx('dash', 1); yield 0.18; still('strike', 2, false); to(o, { reach: 1 }, 0.5, eOut); hd({ y: -330 }, 0.7, eIn); stn(0.34, 0.6); wsh('s', 0.4, 0.6); yield 0.3; still('guard', 0, false); at(186); P.drift = 0;
    to(o, { slit: 24, you: 0.9 }, 0.5, eIO); yield 0.4; P.flip = true; stn(0.3, 0.7); yield 0.16; to(o, { slit: 7, you: 1.25 }, 0.5, eIO); yield 0.24; P.flip = false; yield 0.3; sfx('silence', 1, 0.7); pose('guard', 1); yield 0.36;      // nothing at all, for as long as it likes
    o.slit = 0; o.crack = 15; o.norim = 1; pose('hit', 1); sfx('door_burst', 0.4, 1); stn(0.3, 1); hurt(c, 1, 1.4, 0); shake(9); k.hold(0.2); yield 0.05; to(o, { crack: 0 }, 0.13, eIn); yield 0.16;
    o.norim = 0; o.white = 1; o.you = 0.62; down(); at(184); P.flip = true; yield 0.24; o.slit = 0.5; o.reach = 1.05; hd({ y: HEAD.y }, 0.9, eOut); k.blood(P.x, -3, 4, -PI / 2);
    to(o, { slit: 92 }, 0.55, eIO); to(o, { reach: 0 }, 0.5, eIn, 0.3); yield 0.95; up_(); yield 0.35;
  });
  // The white ground you bring your sword down on is its hand. It lifts you up to have a look at you. It has seen enough. It throws you away.
  scene('G', 'palm', 'r', '', function* (c) {
    var a = enter('hand', { r: 92, s: 0.92, g: 0.04, sp: 0.8, x: 232, y: 66 }), ride = function () { P.y = min(0, a.sy + 2); at(a.sx); }, fly = { k: 0, x0: 0, y0: 0 }; own(1);
    play('leap', 0.12); hop(176, 34, 0.4); sfx('leap', 1.1, 0.6); yield 0.26; cut('axe', 0.13); yield 0.14; floor(); H.clang(S, 186, -4, 0.7); chip(182, -2, 8, 1); sfx('clang', 0.5); yield 0.16;
    to(a, { y: -4 }, 0.3, eOut); surge(176, 34, 40); shake(4); stn(0.4); play('crouchland', 0.2, 1, 2); yield 0.2; halt(); P.airborne = true;
    to(a, { y: -112, x: 204, g: 0.1 }, 0.66, eIO); to(o, { white: 0.5, glow: -150, you: 1.05 }, 0.6); hd({ x: 246, y: -170, r: 12, w: -16 }, 0.66); aside(-30); to(l[1], { x: 262, hx: 250 }, 0.5); yield* span(0.6, ride); look(); hd({ r: -10 }, 0.4, eIO, 0.1); yield* span(0.5, ride);      // its head on one side
    play('undone', 0.3, 0, 1); to(a, { r: 122, y: -92, x: 222, g: 0.36 }, 0.3, eIO); stn(0.6, 0.6); yield* span(0.36, ride);      // back it goes
    fly.x0 = P.x; fly.y0 = P.y; back(function (g, ox, fy) { var i, u, w, y, m, e = 138, b = beat() % 3; if (fly.k <= 0) return; for (y = fly.y0; y < 0; y += 2) { u = 1 - y / fly.y0; w = (1 + 5 * u) * fly.k | 0; m = fly.x0 + (e - fly.x0) * u; for (i = -w; i <= w; i++) if (rnd(i + 20, (y + i * 5 >> 4) + 40, b) < 0.45 + u * 0.55) fill(g, y < -50 + rnd(i + 20, b, 3) * 16 ? BONE : INK, m + i - ox, fy + y, 1, 2); } });
    to(a, { r: 36, x: 214, y: -112, g: 0.02, sp: 1.1 }, 0.07, eLin); play('flung'); fly.k = 1; wsh('h', 0.6); go(138, 0.07, k.eOut); rise(0, 0.07, k.eIn); P.airborne = false; to(o, { you: 0.62, white: 1 }, 0.08); yield 0.07;
    halt(); P.y = 0; at(138); pose('slam', 1); hurt(c, -1, 1.3, 5); k.hold(0.2); shake(10); (o.pits || (o.pits = [])).push([138, 17]); surge(138, 60, 30); chip(138, -2, 12, 1); chip(138, -2, 8, -1); puff(128, -80, true); puff(148, 80, true); sfx('land', 0.3, 1); sfx('door_burst', 0.5, 0.7); yield 0.05; fly.k = 0.6; yield 0.04; fly.k = 0.3; yield 0.04; fly.k = 0;
    play('flung'); hop(122, 22, 0.3); P.airborne = false; yield 0.31; halt(); P.y = 0; shake(3); sfx('land', 0.9, 0.7); puff(122, -40, true); to(a, { x: 330, y: -300, r: 60 }, 0.7, eIn); down(114, 0.2); yield 0.42; to(o, { glow: 0 }, 0.6); yield 0.1; hd({ y: -104, x: 200, r: 6 }, 0.6); yield 0.3; up_(); yield 0.35;
  });

  // ==== F: its Feint beats your Guard
  // You hold your guard up against a foot as big as a gate. It steps over you, very carefully, so as not to touch you. You turn round to look after it, and it is the other one.
  scene('F', 'over', 'r', '', function* (c) {
    play('tell_G', 0.2); l[3].hi = 0.6; lift(l[3], 92, 150, 0.55); to(l[3], { hx: 180 }, 0.9); lift(l[1], 0, 246, 0.5); hd({ y: -142, x: 226, r: 6 }, 0.6); stn(0.45, 0.4); yield 0.4; still('press', 1, false); yield 0.12; to(l[3], { x: 212 }, 0.8); to(l[3], { up: 66 }, 0.6); yield 0.6; to(l[3], { up: 0 }, 0.5, eOut); yield 0.12; brace(); yield 0.36;
    sfx('step', 0.4, 0.25); surge(212, 7, 12); yield 0.16; play('regard', 0.3, 0, 1); l[0].hi = 0.5; lift(l[0], 44, 122, 0.36); hd({ w: 26 }, 0.4); yield 0.42;      // not a sound. And behind you
    to(l[0], { x: 153, up: 10 }, 0.06, eIn); wsh('f', 0.6); yield 0.055; hurt(c, 1, 0.8, 5); line(140, -11, 176, -9, 2, 0.12, BONE); play('flung'); hop(199, 12, 0.13); P.airborne = false; yield 0.13; shake(4); chip(206, -10, 5, -1); stn(0.8, 0.8); halt(); P.y = 0; down(174, 0.3); yield 0.5; lift(l[0], 14, 138, 0.4); up_(); yield 0.4;
  });

  // ==== ties
  // The two smallest things in the picture meet: its point, and yours.
  scene('SS', 'points', 'x', '', function* (c) {
    var i; aside(); l[4].hi = 0.9; lift(l[4], 124, 200, 0.44); to(l[4], { hx: 170 }, 0.44); play('tell_S', 0.3, 0, 3); hd({ y: -136, r: 8 }, 0.5); yield 0.44; run_(172, 0.1, 'dash'); yield 0.1; still('slash2', 2, false); to(l[4], { up: 34, x: 190 }, 0.08, eIn); wsh('h', 0.5); yield 0.08;
    spark(189, -35, 22, -PI / 2, 5, 300, 23, 22); k.ring(189, -35, 46, 1, 0.3, 23, 4); k.hold(0.14); shake(6); sfx('clash_s', 0.5); sfx('clang', 0.6); surge(180, 62, 20); if (!c.won) c.fire(); for (i = 0; i < 6; i++) { yield 0.08; spark(189, -35, 4, -PI / 2, 5, 170, 23, 22); shake(2); to(l[4], { up: i & 1 ? 34 : 31 }, 0.06); }
    if (c.won === 'r') { hurt(c, -1, 0.9); to(l[4], { up: 0 }, 0.06, eIn); } else if (c.won) wound(c, 189, -35, -PI / 2, 0.8); play('skid'); go(126, 0.42, k.eOut); lift(l[4], 90, 262, 0.4, eOut); wsh('s', 0.7, 0.6); if (!c.won || c.won === 'p') { halt(); go(142, 0.34, k.eOut); } yield 0.42; plant(l[4], 254, 0.14); yield 0.14; thud(254, 0.7); up_('land'); yield 0.4;
  });
  // Neither of you strikes. It lays one finger on your guard, and it pushes you, quite gently, out of its way.
  scene('GG', 'finger', 'x', '', function* (c) {
    var a = enter('hand', { s: 0.98, g: 0.42, pt: 1, sp: 0.7, r: 60, x: 430, y: -200 }), b, x0; aside(); play('tell_G', 0.24); brace(); hd({ y: -164, x: 240, r: -16 }, 0.8); to(a, { x: 364, y: -92, r: 66 }, 0.7, eOut); yield 0.72; to(a, { x: 172 + a.x - a.ex, y: a.y - 16 - a.ey }, 0.3); yield 0.32;
    if (!c.won) c.fire(); spark(167, -11, 7, PI, 2, 140, 23, 22); sfx('clang', 1.3, 0.35); shake(1.5); yield 0.24; x0 = a.x; to(a, { x: x0 - 44 }, 1.0, eIO); play('lock', 0.2); P.flip = false; for (b = 0; b < 8; b++) { go(157 - 5.5 * (b + 1), 0.115, k.eLin); puff(P.x + 4, 18, false); if (b % 3 === 0) { stn(0.7, 0.35); shake(1.2); } yield 0.115; }
    if (c.won === 'r') { hurt(c, -1, 0.5, 2); play('hit', 0.3); to(a, { y: a.y - 40, pt: 0.5 }, 0.5, eOut); yield 0.3; }
    else if (c.won) {      // you let it slide past, and you are through it: the end of the splinter is off, and lies there
      play('crouchland', 0.08, 1, 2); to(a, { x: x0 - 66, y: a.y + 5 }, 0.14, eIn); yield 0.14; cut('slash2', 0.06); go(142, 0.06, k.eLin); yield 0.06; wound(c, 138, -20, -1.2, 1.1); line(118, -4, 158, -40, 4, 0.18, INK); chip(130, -14, 8, -1); a.brk = 8; to(a, { r: 84, x: x0 - 52, y: a.y - 40, pt: 0.8, g: 0.5 }, 0.24, eOver); to(a, { x: x0 + 60, y: -290 }, 0.5, eIn, 0.6); b = T;
      back(function (g, ox, fy) { var u = min(1, (T - b) / 0.46); R.PalePlace.put(g, 'splB', 136 - 14 * u - ox, fy - 26 - 150 * u * (1 - u) + 24 * u, 68 + 382 * u, 0.28, 20, 130); }); hd({ x: 262, r: 20, w: 24 }, 0.3, eOut); stn(0.5, 0.8); yield 0.46; sfx('land', 1.3, 0.4); yield 0.3; hd({ w: 0 }, 0.4);
    } else { to(a, { y: a.y - 40, pt: 0.5 }, 0.5, eOut); yield 0.3; } hd({ r: 6 }, 0.5); yield 0.35;
  });
  // It looks for you with its head along the ground, there and back like a bell. Each time you go through the hole.
  scene('FF', 'hoop', 'x', '', function* (c) {
    var i, sd; aside(); play('tell_F', 0.2, 0, 2); hd({ nx: 180, x: 292, y: -112, r: -30, w: 48, s: 0.8 }, 0.42, eIO); stn(0.4, 0.5); yield 0.2; run_(176, 0.2, 'dash'); yield 0.3;
    for (i = 0; i < 2; i++) {
      sd = i ? 1 : -1; h.loop = 2; hd({ wind: -sd * 1.5 }, 0.2); hd({ x: 180 + sd * 112 }, 0.8, eBell); hd({ r: sd * 30 }, 0.8, eBell); hd({ y: -50 }, 0.4, eOut); hd({ y: -98 }, 0.4, eIn, 0.4); wsh('h', 0.5 + i * 0.1, 0.9); yield 0.2; P.flip = i === 1; play('flip', 0.42, 1, 5); hop(182 - sd * 28, 18, 0.42); P.land = 'land'; yield 0.2; surge(180, 26, 30); shake(2); yield 0.3; h.loop = 0; P.flip = i === 0; yield 0.14;
    }
    yield 0.1; hd({ x: 206, y: -58, r: 0, w: 0, wind: 0 }, 0.3, eIn); yield 0.18; brace(); at(150); yield 0.13; shake(3); sfx('silence', 1, 0.7); yield 0.4;      // there you are
    if (c.won === 'r') { hd({ x: 188 }, 0.05, eIn); yield 0.05; hurt(c, -1, 0.8); play('flung'); hop(120, 16, 0.3); P.land = 'land'; hd({ x: 212 }, 0.4); } else if (c.won) { play('crouchland', 0.1, 1, 2); yield 0.16; hop(170, 30, 0.34); yield 0.1; cut('axe', 0.07); yield 0.07; wound(c, 180, -44, -0.5, 1.2); line(160, -66, 200, -20, 5, 0.2, INK, BONE); P.land = 'crouchland'; hd({ w: 540 }, 1.15, eOut); hd({ r: 34, x: 232, y: -86, wind: -0.8 }, 0.22, eOut); hd({ wind: 0 }, 0.6, eIO, 0.5); sfx('ring', 0.5, 0.8); yield 0.62; h.w = h.w - 540; h.tw = h.tw.filter(function (z) { return z.k !== 'w'; }); hd({ w: 0 }, 0.5); } else { c.fire(); sfx('lock', 0.6, 0.7); play('skid'); go(126, 0.4, k.eOut); }
    yield 0.6; up_('regard'); yield 0.2;
  });

  // ==== yours
  // S: it moves a foot to where you will look. You go through under it in one line, and nothing happens. Then the leg comes off, and with it the horizon.
  scene('S', 'horizon', 'p', '', function* (c) {
    var q = l[4], w = { k: 0 }; k.cam.hold = S.mid + 18; to(l[2], { x: 318, hx: 270 }, 0.5); play('iaidraw', 0.5, 0, 1); lift(q, 34, 232, 0.36); to(q, { hx: 214 }, 0.6); hd({ x: 214, w: 20 }, 0.5); yield 0.38; plant(q, 224, 0.12); yield 0.12; thud(224, 0.4); yield 0.28; o.tipx = 180;
    cut('iaidraw', 0.04); go(262, 0.09, k.eLin); sfx('screen_cut', 1); yield 0.05; line(150, -13, 268, -15, 4, 0.4, INK, INK); yield 0.05; halt(); at(262); back(function (g, ox, fy) { if (w.k < 1) fill(g, INK, 218 - ox, fy - 17, 12, 1 + w.k * 5); }); yield 0.52;      // nothing
    w.k = 1; q.off = { x: q.jf, a: q.ja }; wound(c, 224, -14, PI, 1); to(q, { up: 26, x: 250, hy: 262, hx: 262 }, 0.34, eIn); to(o, { tip: 13 }, 0.42, eIn); hd({ x: 244, y: -92, r: 34, w: 0 }, 0.5, eIn); to(l[1], { hy: 280 }, 0.4, eIn); stn(0.32, 1); wsh('h', 0.4); yield 0.1; still('skid', 0, true); go(258, 0.5, k.eOut); yield 0.3; thud(250, 1); yield 0.1;
    lift(l[2], 60, 268, 0.12); yield 0.12; plant(l[2], 252, 0.1); yield 0.1; thud(252, 0.7); to(o, { tip: -4 }, 0.26, eOut); to(o, { tip: 0 }, 0.4, eIO, 0.27); hd({ x: 214, y: -118, r: -10 }, 0.6, eOver); to(q, { up: 24, hy: 342, x: 236, hx: 220 }, 0.4); yield 0.42; to(q, { up: 0, x: q.off.x }, 0.2, eIO); yield 0.2; sfx('lock', 0.5, 0.6); still('regard', 0, true); k.cam.hold = S.mid; yield 0.35;
  });
  // S: you run up its leg with your sword in it.
  scene('S', 'runup', 'p', '', function* (c) {
    var q = l[3], n = 0, tr = [], i; play('tell_S', 0.2, 0, 3); lift(q, 50, 170, 0.32); to(q, { hx: 168 }, 0.45); yield 0.32; plant(q, 200, 0.12); yield 0.12; thud(200, 0.4); run_(192, 0.16, 'dash'); yield 0.16; sfx('cut_big', 0.9, 0.7);
    back(function (g, ox, fy) { var i, a, b, m; for (i = 0; i < tr.length; i++) { m = 1 + (i * 7 % 3); b = q.jy * tr[i]; a = q.jf + (q.jx - q.jf) * tr[i]; fill(g, INK, a - ox + 1 - m / 2, fy + b + o.rise + 2, m + 1, 5); } });
    play('sprint'); P.airborne = true; for (i = 0; i < l.length; i++) to(l[i], { hy: BASE[i].hy + 150 }, 0.9); to(o, { rise: 118, white: 2.1 }, 0.85); hd({ y: -262, x: 222, r: -20, w: 10 }, 0.8);
    function on(u) { var a = q.jx - q.jf, b = q.jy, z = M.hypot(a, b); at(q.jf + a * u + 9 * -b / z); P.y = b * u + 9 * a / z; P.flip = true; P.roll = M.atan2(-b, -a) * 180 / PI; tr.push(u); if (++n % 3 === 0) { spark(P.x - 8, P.y + o.rise + 5, 3, 1.2, 1, 190, 23, 21); } if (n % 9 === 0) sfx('step', 1.3 + n * 0.008, 0.6); if (n % 14 === 0) sfx('clash_s', 1.2, 0.3); }
    yield* span(0.95, function (p) { on(0.08 + 0.86 * p * (0.6 + 0.4 * p)); });
    P.flip = false; to(P, { roll: 0 }, 0.01); P.roll = 0; play('leap', 0.1); sfx('leap', 0.8); go(196, 0.34, k.eLin); rise(-286, 0.3, k.eOut); to(o, { rise: 168 }, 0.35); chip(q.jx, q.jy + o.rise, 7, -1); yield 0.2; cut('axe', 0.12); yield* k.slowmo(0.4, 0.2); yield 0.05;
    wound(c, 206, -262, 0.6, 1.1); line(180, -296 + o.rise, 226, -226 + o.rise, 5, 0.2, BONE); hd({ r: 46, w: 52, x: 246, y: -244 }, 0.16, eOut); yield 0.16;
    play('fall', 0.2); go(176, 0.5, k.eLin); rise(0, 0.5, k.eIn); P.airborne = true; to(o, { rise: 0, white: 1 }, 0.46, eIn); hd({ y: -128, x: 226, r: 30, w: 20 }, 0.6, eIn); for (i = 0; i < l.length; i++) to(l[i], { hy: BASE[i].hy }, 0.5); P.land = 'crouchland'; yield 0.52; P.y = 0; shake(4); to(q, { x: 128, hx: 148 }, 0.5); yield 0.2; hd({ r: -8, w: 0 }, 0.8, eOver); yield 0.42;
  });
  // G: it puts a foot down on you, slowly, as one puts out a candle. You hold it up. Then you let it have the ground beside you.
  scene('G', 'holdup', 'p', '', function* (c) {
    var q = l[3], i; q.hi = 0.9; play('tell_G', 0.25); lift(q, 116, 170, 0.6); to(q, { hx: 158 }, 0.6); hd({ x: 222, y: -132, r: -4 }, 0.6); yield 0.34; still('press', 1, false); yield 0.24; to(q, { up: 31, x: 169 }, 0.42, eIO); yield 0.4; k.hold(0.05);
    sfx('clang', 0.45); stn(0.4); spark(169, -30, 10, -PI / 2, 4, 200, 23, 22); shake(4); (o.pits || (o.pits = [])).push([158, 6]); surge(160, 26, 20); hd({ y: -108, s: 0.88 }, 0.9);
    for (i = 0; i < 7; i++) { o.pits[o.pits.length - 1][1] = 6 + i * 2.4; to(q, { up: 31 - i * 0.9 + (i & 1) * 1.5 }, 0.08); shake(1.4 + i * 0.35); spark(169, -29, 3, -PI / 2, 4, 150, 23, 22); chip(158 + (i & 1 ? 12 : -12), -2, 2, i & 1 ? 1 : -1); stn(0.42 + i * 0.05, 0.4); if (i === 3) pose('press', 2); yield 0.115; }
    play('heave', 0.2, 1, 3); yield 0.05; wound(c, 171, -30, -0.6, 1); to(q, { x: 214, up: 40 }, 0.16, eOut); to(q, { up: 0, x: 222 }, 0.16, eIn, 0.17); hd({ x: 240, y: -84, r: 36, w: 24 }, 0.34, eIn); to(o, { tip: 5 }, 0.3, eIn); go(148, 0.2, k.eOut); yield 0.33; thud(222, 1.1); to(o, { tip: 0 }, 0.5); yield 0.16; play('guard', 0.3, 1, 3); hd({ x: 214, y: -122, r: -4, w: 0 }, 0.7, eOver); yield 0.55;
  });
  // F: its hand comes down over you like a glass over a fly. It bends down to see. There is nothing; you are above it, and come through the hole in its head.
  scene('F', 'eye', 'p', '', function* (c) {
    var a = enter('hand', { front: 1, s: 0.82, g: 0.2, cup: 1, sp: 1, r: 0, x: 190, y: -380 }), i; play('tell_F', 0.2, 0, 3); hd({ x: 230, y: -140 }, 0.4); to(a, { y: -226, x: 170 }, 0.42, eOut); yield 0.44; to(a, { y: -146, x: 164 }, 0.09, eIn); wsh('h', 0.5); yield 0.09; thud(158, 0.9); to(a, { g: 0.3 }, 0.12); yield 0.1; P.hidden = true; puff(158, 0, true); puff(150, -60, true);
    yield 0.22; a.front = 0; hd({ v: 72, x: 184, y: -148, w: 0, r: 0, s: 0.86, nx: 280 }, 0.6); to(a, { y: -140 }, 0.3); yield 0.45; to(a, { x: 84, y: -210, g: 0, sp: 0.6 }, 0.5); stn(0.5, 0.4); yield 0.46;      // it looks; it lifts the hand; nothing
    to(a, { r: 34, x: 66 }, 0.4); h.loop = 1; yield 0.3; P.hidden = false; halt(); at(186); P.y = -262; P.airborne = true; P.flip = false; play('fall', 0.3); rise(-150, 0.2, k.eLin); wsh('f', 0.7); yield 0.13; cut('axe', 0.08); yield 0.08;
    wound(c, 200, -146, -0.4, 1); line(186, -176, 206, -118, 5, 0.2, BONE); hd({ r: 26, y: -160, x: 206 }, 0.12, eOut); yield 0.06; play('fall', 0.2); rise(0, 0.26, k.eIn); P.land = 'crouchland'; yield 0.18; h.loop = 0; yield 0.1; shake(3); surge(186, 16, 12); to(a, { y: -330, r: 40, x: 90 }, 0.5, eIn); hd({ v: 0, r: -30, w: 40, x: 226, y: -128 }, 0.5); yield 0.4; play('regard', 0.2, 0, 0); P.flip = false; yield 0.3;
  });

  // ==== the last blows of the fight. The white ground it throws up when it falls is so high that there is nothing left to measure it by.
  // When the white has sunk it kneels there, as large as it ever was.
  function* arrive(c) {
    var w = { k: 0 }, col = BONE, X0 = S.mid + 40, dn = false, i, q = S.fx.back;
    function white(g, ox, fy) {
      var u = w.k * 300, i, b = beat() % 3, im0 = sheet('bank')[b < 0 ? 0 : b].get(0), a; if (u > 2) { g.save(); g.beginPath(); g.rect(0, 0, 180, fy + 1); g.clip(); for (i = 0; i < 180; i += 5) { a = min(255, K.md(M.floor(i + ox * 0.45 + T * 10), 260)); g.drawImage(im0, a, 0, 5, 120, i, fy - u - 40, 5, 120); } if (u > 70) fill(g, col, 0, fy - u + 70, 180, u - 70); g.restore(); }
      if (h.alone && o.form === 5) { h.loop = h.v > 36 ? 1 : 0; head(LP, h); }
    }
    q.push(white); to(o, { you: 1, tip: 0, rise: 0 }, 1, eIO, 0.16); for (i = 0; i < l.length; i++) l[i].front = 0; h.tw = []; h.front = 0; h.alone = 1; hd({ x: X0 - 21, y: -6, s: 0.2, r: -90, v: 0, w: 0 }, 1.1, eIO, 0.12); look(); P.roll = 0;
    yield* span(0.28, function (p) { w.k = eOut(p); }); q.length = 0; q.push(white); halt(); P.flip = P.x > S.mid - 50; play('walk', 0.2); go(S.mid - 50, 0.86, k.eIO); yield 0.5;
    O.lone = false; O.dark = 1; V.x = V.px = X0; V.flip = true; V.sink = true; k.pose(V, 'c_fold', 3); yield* span(0.42, function (p) { V.y = 40 * (1 - eOut(p)); V.airborne = false; }); V.y = 0; P.flip = false; play('idle', 0.2); sfx('silence', 1, 0.5); yield 0.06;      // black comes up out of the black floor, under the ring
    R.Pale.form(S, 1); O.dark = 1; V.x = V.px = X0; V.flip = true; k.pose(V, 'c_fold', 3); o.lit = [0, 0, 0, 0, 0, 0]; k.cam.zf = 1; k.cam.hold = S.mid; h.bare = h.alone = h.loop = 0; delete o.white; yield 0.12;
    yield* span(0.95, function (p) { w.k = 1 - eIO(p); for (var j = 0; j < 6; j++) o.lit[j] = H.cl(p * 2.6 - j * 0.24, 0, 1); if (p > 0.4 && !dn) { dn = true; k.play(V, 'kneel', 0.5); } if (p > 0.66) O.dark = 0; }); w.k = 0; yield 0.25;
  }
  function fallen(i, sd, y, sec) { to(l[i], { hx: l[i].x + sd * 128, hy: y, own: 1 }, sec, eIn); }
  // S: one run, a leg, a leg, a leg, a leg. You put the sword away. Then all of it comes down, and the ring falls round you: you stand where the hole is.
  scene('S', 'fell', 'p', 'z', function* (c) {
    var i, X0 = [112, 138, 212, 254], I0 = [3, 0, 1, 4], cuts = []; play('tell_S', 0.2, 0, 3); hd({ y: -128, x: 196 }, 0.4); yield 0.24; run_(98, 0.16, 'dash'); yield 0.18; P.flip = false; play('iaidraw', 0.2, 0, 1); yield 0.2; back(function (g, ox, fy) { for (var j = 0; j < cuts.length; j++) if (l[I0[j]].hy > 300) fill(g, j === 1 || j === 2 ? BONE : INK, cuts[j] - ox - 7, fy - 14 - j * 2, 15, 2); });
    for (i = 0; i < 4; i++) { cut(i & 1 ? 'slash2' : 'strike', 0.05); go(X0[i] + 13, [0.09, 0.07, 0.13, 0.1][i], k.eLin); yield [0.08, 0.06, 0.12, 0.09][i]; cuts.push(X0[i]); line(X0[i] - 22, -12 - i * 2, X0[i] + 24, -16 - i * 2, 4, 0.2, i === 1 || i === 2 ? BONE : INK, i === 1 || i === 2 ? BONE : INK); spark(X0[i], -14, 9, -0.4, 1.4, 240, 23, 21); chip(X0[i], -14, 4, 1); sfx('cut_big', 1.1 - i * 0.12, 0.8); shake(2 + i); yield [0.05, 0.03, 0.05, 0.1][i]; }
    run_(188, 0.32, 'walk'); yield 0.32; look(); sfx('silence', 1); yield 0.36; hd({ r: -26, y: -118 }, 0.3); stn(0.4, 0.7); yield 0.24;
    fallen(3, -1, 46, 0.5); fallen(0, -1, 38, 0.62); yield 0.12; fallen(4, 1, 50, 0.5); fallen(1, 1, 40, 0.6); fallen(2, 1, 60, 0.6); for (i = 0; i < 4; i++) l[I0[i]].off = { x: l[I0[i]].jf, a: l[I0[i]].ja }; hd({ v: 70, y: -206, x: 190, r: 0, w: 0, nx: 262 }, 0.36, eOut); sfx('door_burst', 0.5, 0.8); yield 0.3; thud(80, 0.7); yield 0.1; thud(276, 0.7); h.loop = 1; play('regard', 0.4, 1, 1); hd({ y: -14 }, 0.2, eIn); wsh('h', 0.35); yield 0.2;
    c.fire(); wound(c, 190, -8, -PI / 2, 1.3); thud(190, 1.6); k.sfx('final_blow', 0.7, 1); shake(9); yield 0.56; yield* arrive(c);
  });
  // G: it puts all of its weight on you, one foot after another off the ground, until all of it stands on your sword. You do not give. So it is the one that comes down.
  scene('G', 'weight', 'p', 'z', function* (c) {
    var q = l[3], i, n = [0, 4, 1, 2]; q.hi = 0.9; play('tell_G', 0.2); lift(q, 110, 176, 0.45); to(q, { hx: 166 }, 0.5); yield 0.26; still('press', 1, false); yield 0.16; to(q, { up: 31, x: 169 }, 0.16, eIn); yield 0.16; sfx('clang', 0.4); stn(0.36); thud(160, 0.5); spark(169, -30, 14, -PI / 2, 4, 220, 23, 22); hd({ y: -100, x: 214, s: 0.95 }, 1.5); yield 0.25;
    for (i = 0; i < 4; i++) { l[n[i]].hi = 0.35; lift(l[n[i]], 46 + i * 9, l[n[i]].x + (n[i] === 0 ? -8 : 12), 0.5, eOut); o.pits[o.pits.length - 1][1] += 3.4; shake(2 + i * 0.7); stn(0.5 - i * 0.05, 0.7); chip(158 + (i & 1 ? 14 : -14), -2, 5, i & 1 ? 1 : -1); spark(169, -29, 6, -PI / 2, 4, 170, 23, 22); to(q, { up: 30 - i }, 0.1); if (i === 2) pose('press', 2); yield 0.27; }
    for (i = 0; i < 5; i++) { shake(1.6); yield 0.09; } sfx('silence', 1, 0.7); yield 0.2;
    play('heave', 0.24, 1, 3); yield 0.07; wound(c, 171, -30, -0.4, 1.4); k.sfx('final_blow', 0.75, 1); to(q, { x: 236, up: 34 }, 0.2, eOut); to(q, { up: 0, x: 262, hx: 330, hy: 60 }, 0.3, eIn, 0.2); to(o, { tip: 9 }, 0.36, eIn); o.tipx = 158; hd({ y: -150, x: 238, r: 40, nx: 330 }, 0.26, eOut); yield 0.22;
    fallen(0, -1, 40, 0.3); to(l[0], { up: 0 }, 0.3, eIn); fallen(1, 1, 50, 0.34); to(l[1], { up: 0, x: 250 }, 0.3, eIn); to(l[4], { up: 0, x: 286, hx: 380, hy: 60 }, 0.3, eIn); to(l[2], { up: 0, hy: 60, hx: 390 }, 0.3, eIn); yield 0.26; thud(256, 0.9); hd({ y: -62, x: 226, r: -6, w: 0, ny: -150, nx: 320 }, 0.22, eIn); h.front = 1; to(o, { tip: 0 }, 0.22, eIn); yield 0.21; thud(216, 1.6); shake(9); play('guard', 0.3, 1, 1); yield 0.6;      // eye to eye
    yield* arrive(c);
  });
  // F: it looks for you among its own legs. You have been round every one with its scarf in your hand. Then you pull.
  scene('F', 'thread', 'p', 'z', function* (c) {
    var pt = [], i, X0 = [[120, 0.24], [226, 0.38], [150, 0.28], [266, 0.4], [190, 0.26]], q = 0, tight = 0; l[3].front = l[4].front = 1; play('tell_F', 0.18, 0, 2); hd({ y: -104, x: 200, r: 10 }, 0.4); yield 0.3; run_(196, 0.18, 'dash'); yield 0.18; h.bare = 1; wsh('f', 1.2, 0.5);
    function red_(g, ox, fy) { var a = [h.kx + ox, h.ky - o.rise].concat(pt, [P.x - (P.flip ? -4 : 4), P.y - 15]), j, u, n, x, y, z, m; for (z = 0; z < 2; z++) for (j = 0; j + 3 < a.length; j += 2) { n = max(2, M.hypot(a[j + 2] - a[j], a[j + 3] - a[j + 1]) / 1.6 | 0); for (u = 0; u <= n; u++) { m = sin(u / n * PI) * (1 - tight); x = a[j] + (a[j + 2] - a[j]) * u / n - ox; y = a[j + 1] + (a[j + 3] - a[j + 1]) * u / n + fy + m * (5 + 3 * sin(T * 5 + u * 0.2 + j)); if (z) fill(g, Q.cloth[sin(u * 0.3 + j - T * 3) > -0.2 ? 4 : 2], x - 1, y - 1.5, 3, 3); else fill(g, INK, x - 2, y - 2.5, 5, 5); } } }
    back(red_); for (i = 0; i < 5; i++) { run_(X0[i][0], X0[i][1], i & 1 ? 'sprint' : 'dash', k.eIO); wsh('f', 1 + i * 0.1, 0.5); hd({ x: X0[i][0] + (i & 1 ? -30 : 34), r: i & 1 ? 16 : -16, w: i & 1 ? -30 : 30 }, 0.42); yield X0[i][1]; if (i < 4) pt.push(X0[i][0] + (i & 1 ? 2 : -2), -14 - i * 5); puff(P.x, 0, false); }
    look(); hd({ x: 206, y: -92, r: 0, w: 0 }, 0.4, eOut); yield 0.5; play('hurl', 0.3, 0, 1); yield 0.16; play('heave', 0.3, 1, 3); go(158, 0.3, k.eOut); wsh('s', 0.5); tight = 1;
    for (i = 0; i < 5; i++) { to(l[i], { x: 206 + [-8, 6, 14, -14, 12][i], up: 0 }, 0.24, eIn); to(l[i], { kn: l[i].kn * 0.5 }, 0.24); } yield* span(0.24, function (p) { var j, z = eIn(p); for (j = 0; j < pt.length; j += 2) { q = j % 4 ? 220 : 194; pt[j] += (q - pt[j]) * z; } });
    wound(c, 206, -22, -PI / 2, 1.3); k.sfx('final_blow', 0.8, 1); shake(6); yield 0.4; hd({ r: 22 }, 0.4); o.tipx = 206; to(o, { tip: 7 }, 0.6, eIn); for (i = 0; i < 5; i++) to(l[i], { hx: l[i].hx + 150, hy: 70 + i * 14 }, 0.62, eIn, 0.12); hd({ x: 262, y: -60, r: 70, ny: -120, nx: 360 }, 0.62, eIn, 0.14); stn(0.3, 1); yield 0.76; to(o, { tip: 0 }, 0.12); thud(256, 1.7); shake(9); play('regard', 0.3, 0, 0); yield 0.5;
    yield* arrive(c); 
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
