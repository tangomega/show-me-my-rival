// SHOW ME MY RIVAL - Fig7: the player and his Rival as bodies in space for Cam7. A pose is a small set of numbers; keys are played with
// long holds and short moves, never evenly. Cloth hangs from the shoulders and the belt and is thrown about by what the body does.
//   var a = R.Fig7.make('ash'), b = R.Fig7.make('spared'); a.set(pose); a.cloth(dt, wind, floor); a.draw(cam)
// Pose, in body units (a standing body is about 52 high), f forward, u up, r to his right:
//   x y z where he stands, yaw 0 = looks along x; hy hip height, hf hr hip moved; le bow, si side bow, tw shoulders turned (+ right one back)
//   hd [yaw, pitch] of the head; g [f, u, r] the sword hand; az el the blade (0 0 = ahead, 90 = up); eg turns its edge
//   L R feet [f, r, up, turned out]; th 1 = both hands on the hilt; o [f, u, r] the other hand; ey eyes 0 shut .. 1; fist 1 = the free hand is closed
(function (R) {
  'use strict';
  var M = Math, D = M.PI / 180, V = R.Cam7.V, add = V.add, sub = V.sub, norm = V.norm, cross = V.cross, dot = V.dot, mix = V.mix, len = V.len, Q = R.Pal.R7, C = R.Pal.C;
  var NI = Q.night, WO = Q.wood, BO = Q.bone, ST = Q.steel, SN = Q.stone;
  var BASE = { x: 0, y: 0, z: 0, yaw: 0, hy: 25, hf: 0, hr: 0, le: 8, si: 0, tw: 0, hd: [0, 0], g: [11, 30, 3], az: 0, el: 50, eg: 0, L: [6, -4, 0, -10], R: [-6, 4, 0, 40], th: 1, o: [6, 24, -8], ey: 1, fist: 1, bl: 1, cl: 0 };
  var KEYS = Object.keys(BASE);
  function pose(p, from) { var o = {}, k; from = from || BASE; for (k in BASE) { var v = p[k] === undefined ? from[k] : p[k]; o[k] = v.length ? v.slice() : v; if (v.length && v.length < BASE[k].length) while (o[k].length < BASE[k].length) o[k].push(from[k][o[k].length]); } return o; }
  function lerp(a, b, t) { var o = {}, i, k, v; for (i = 0; i < KEYS.length; i++) { k = KEYS[i]; if (a[k].length) { v = []; for (var j = 0; j < a[k].length; j++) v.push(a[k][j] + (b[k][j] - a[k][j]) * t); o[k] = v; } else o[k] = a[k] + (b[k] - a[k]) * t; } return o; }
  var EASE = { lin: function (t) { return t; }, in: function (t) { return t * t * t; }, out: function (t) { t = 1 - t; return 1 - t * t * t; }, io: function (t) { return t * t * (3 - 2 * t); }, snap: function (t) { return t < 0.5 ? 8 * t * t * t * t : 1 - M.pow(1 - t, 3) * 4 * 0.5 * 2 * (1 - t); } };
  // keys: [frame it is reached, pose, how many frames it travels before that, ease]. Between two travels the pose is held.
  function at(keys, f) { var i, k, p = keys[0][1], t; for (i = 1; i < keys.length; i++) { k = keys[i]; if (f >= k[0]) { p = k[1]; continue; } t = k[2] ? (f - (k[0] - k[2])) / k[2] : 0; if (t <= 0) return p; return lerp(p, k[1], EASE[k[3] || 'in'](t)); } return p; }

  function ik(a, b, l1, l2, pole) {      // the joint between a and b
    var d = sub(b, a), L = M.min(len(d), (l1 + l2) * 0.998), u = norm(d), x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = M.sqrt(M.max(0, l1 * l1 - x * x)), p = sub(pole, [u[0] * dot(pole, u), u[1] * dot(pole, u), u[2] * dot(pole, u)]);
    return [add(add(a, u, x), norm(p), h), add(a, u, L)];
  }
  var RAG = (function () { var p = [0, 0.02, 0.09, 0.10, 0.13, 0, 0.27, 0.08, 0.31, 0, 0.44, 0.13, 0.49, 0.01, 0.63, 0.09, 0.68, 0, 0.82, 0.12, 0.87, 0, 1.01, 0.05]; return function (u) { for (var i = 2; i < p.length; i += 2) if (u <= p[i]) return p[i - 1] + (p[i + 1] - p[i - 1]) * (u - p[i - 2]) / (p[i] - p[i - 2]); return 0; }; })();

  // ---------------------------------------------------------------- cloth: columns x rows of points, the first row is pinned
  function Cloth(nc, nr, drop, wide, ring) {
    var n = nc * nr, i, self = { nc: nc, nr: nr, p: [], q: [], ring: ring, drop: drop, wide: wide, fresh: true };
    for (i = 0; i < n; i++) { self.p.push([0, 0, 0]); self.q.push([0, 0, 0]); } return self;
  }
  function step(c, pins, out, caps, dt, wind, floor, t) {
    var nc = c.nc, nr = c.nr, i, j, k, a, b, d, L, s, rest = c.drop / (nr - 1), p = c.p, q = c.q, v, w, r, m, it, n;
    if (c.fresh) { for (j = 0; j < nr; j++) for (i = 0; i < nc; i++) { p[j * nc + i] = add(add(pins[i], out[i], j * c.wide), [0, -1, 0], j * rest); q[j * nc + i] = p[j * nc + i].slice(); } c.fresh = false; }
    if (!c.free) for (i = 0; i < nc; i++) { p[i] = pins[i].slice(); q[i] = pins[i].slice(); }
    for (j = c.free ? 0 : 1; j < nr; j++) for (i = 0; i < nc; i++) {
      k = j * nc + i; a = p[k]; b = q[k]; v = [(a[0] - b[0]) * 0.985, (a[1] - b[1]) * 0.985, (a[2] - b[2]) * 0.985]; L = len(v); if (L > c.top) v = [v[0] * c.top / L, v[1] * c.top / L, v[2] * c.top / L];
      w = wind(a, t); m = 0.05 * (0.6 + 0.4 * M.sin(i * 1.9 + j * 0.7 + t * 9)); q[k] = a; p[k] = [a[0] + v[0] + (w[0] * dt - v[0]) * m, a[1] + v[1] + (w[1] * dt - v[1]) * m - 330 * dt * dt, a[2] + v[2] + (w[2] * dt - v[2]) * m];
    }
    for (it = 0; it < 7; it++) {
      for (j = 1; j < nr; j++) for (i = 0; i < nc; i++) {
        k = j * nc + i; a = p[k]; b = p[k - nc]; d = sub(a, b); L = len(d) || 1; s = (L - rest) / L * (j === 1 && !c.free ? 1 : 0.5); a[0] -= d[0] * s; a[1] -= d[1] * s; a[2] -= d[2] * s; if (j > 1 || c.free) { b[0] += d[0] * s; b[1] += d[1] * s; b[2] += d[2] * s; }
        n = i + 1 < nc ? k + 1 : c.ring ? j * nc : -1; if (n >= 0) { b = p[n]; d = sub(a, b); L = len(d) || 1; r = len(sub(pins[i], pins[(i + 1) % nc])) + c.wide * j * c.fan[i]; s = (L - r) / L * 0.5 * (L > r ? 1 : 0.5); a[0] -= d[0] * s; a[1] -= d[1] * s; a[2] -= d[2] * s; b[0] += d[0] * s; b[1] += d[1] * s; b[2] += d[2] * s; }
      }
      for (j = c.free ? 0 : 1; j < nr; j++) for (i = 0; i < nc; i++) {
        a = p[j * nc + i]; for (k = 0; k < caps.length; k++) { b = caps[k]; d = sub(b[2], b[0]); L = dot(d, d) || 1; s = dot(sub(a, b[0]), d) / L; s = s < 0 ? 0 : s > 1 ? 1 : s; w = add(b[0], d, s); r = b[1] + (b[3] - b[1]) * s + 0.7; d = sub(a, w); L = len(d); if (L < r && L > 0.01) { a[0] = w[0] + d[0] * r / L; a[1] = w[1] + d[1] * r / L; a[2] = w[2] + d[2] * r / L; } }
        if (a[1] < floor + 0.5) { a[1] = floor + 0.5; q[j * nc + i][0] += (a[0] - q[j * nc + i][0]) * 0.4; q[j * nc + i][2] += (a[2] - q[j * nc + i][2]) * 0.4; }
      }
    }
  }
  function paintCloth(cam, c, fn, inner, id, bias) {
    var nc = c.nc, nr = c.nr, p = c.p, N = [], i, j, k, l, r, u, d, n, a, b, e, f, cols = c.ring ? nc : nc - 1, U = function (i) { return i / cols; }, W = function (j) { return j / (nr - 1); };
    for (j = 0; j < nr; j++) for (i = 0; i < nc; i++) { l = i > 0 ? i - 1 : c.ring ? nc - 1 : i; r = i < nc - 1 ? i + 1 : c.ring ? 0 : i; u = j > 0 ? j - 1 : j; d = j < nr - 1 ? j + 1 : j; N.push(norm(cross(sub(p[d * nc + i], p[u * nc + i]), sub(p[j * nc + r], p[j * nc + l])))); }
    for (j = 0; j < nr - 1; j++) for (i = 0; i < cols; i++) { k = j * nc + i; n = i + 1 < nc ? k + 1 : j * nc; a = p[k]; b = p[n]; e = p[n + nc]; f = p[k + nc];
      cam.tri(a, f, b, fn, id, inner, [U(i), W(j), U(i), W(j + 1), U(i + 1), W(j)], N[k], N[k + nc], N[n], bias); cam.tri(b, f, e, fn, id, inner, [U(i + 1), W(j), U(i), W(j + 1), U(i + 1), W(j + 1)], N[n], N[k + nc], N[n + nc], bias); }
  }

  // ---------------------------------------------------------------- how the two are dressed
  function band(m, n, dark) { return function (t, s, d) { var q = (t * n + s * 0.35) % 1; return q < 0.2 && q >= 0 ? dark : d > 0.42 ? m[2] : d > -0.12 ? m[1] : m[0]; }; }
  var steel = [ST[2], ST[3], ST[5], ST[4]], linen = [BO[2], BO[3], BO[5]], pale = [BO[1], BO[3], BO[4]];
  var LOOK = {
    ash: { id: 40, k: 0.95, sleeve: [NI[1], NI[2], NI[3]], shirt: [NI[1], NI[2], NI[3]], fore: band(linen, 5, BO[1]), leg: [SN[1], SN[2], SN[3]], shin: band([WO[1], WO[2], WO[3]], 5, WO[0]), boot: [WO[0], WO[1], WO[2]], hand: pale, belt: [WO[1], WO[3], WO[4]],
      wrap: function (t, s, d) { return (M.floor(t * 9 + M.abs(s) * 1.2) & 1) ? WO[1] : d > 0.3 ? WO[4] : WO[2]; }, guard: [ST[1], ST[2], ST[3]], blade: 32, bw: 1.35,
      cape: function (u, v, d) { if (v > 1 - RAG(u)) return 0; return v > 0.9 - RAG(u) ? WO[1] : d > 0.35 ? WO[4] : d > -0.2 ? WO[3] : WO[2]; }, capeIn: WO[1], capeL: 27, skirt: function (u, v, d) { if (v > 1 - RAG(u) * 0.8) return 0; return v > 0.82 ? NI[1] : d > 0.4 ? NI[3] : d > -0.15 ? NI[2] : NI[1]; }, skirtIn: NI[0], skirtL: 12 },
    spared: { id: 80, k: 1.14, sleeve: [C.dustBrown, C.parchment, C.bone], shirt: [NI[1], NI[2], NI[3]], fore: band(linen, 6, C.parchment), leg: [C.dustBrown, C.parchment, C.bone], shin: band(linen, 6, C.parchment), boot: [WO[0], WO[1], WO[2]], hand: linen, belt: [WO[1], WO[2], WO[3]],
      wrap: function (t, s, d) { return t * 8 % 1 < 0.22 ? C.dustBrown : d > 0.2 ? BO[5] : BO[3]; }, guard: [WO[1], WO[3], WO[4]], blade: 40, bw: 1.5,
      cape: function (u, v, d) { if (v > 1 - RAG(u)) return 0; if (u > 0.2 && u < 0.34 && v > 0.45 && v < 0.6) return C.dustBrown; return d > 0.35 ? BO[4] : d > -0.05 ? C.bone : d > -0.45 ? C.parchment : C.dustBrown; }, capeIn: SN[2], capeL: 39, skirt: function (u, v, d) { if (v > 1 - RAG(u) * 0.8) return 0; return v > 0.86 ? C.dustBrown : d > 0.4 ? C.bone : d > -0.15 ? C.parchment : C.dustBrown; }, skirtIn: SN[2], skirtL: 17 }
  };
  // a face on an egg: f u r in -1..1
  // the Rival has no human face: a plain mask without a mouth, S.crack 0..1 opens it from the brow down, and with S.mask false there is only light
  function faceSpared(s) {
    var LT = Q.gold;
    return function (f, u, r, d, inside) {
      var a = M.abs(r), e = s.P.ey, k, z; if (inside) return 0;
      if (!s.mask) return f < -0.05 ? WO[1] : a > 0.78 || u < -0.86 ? LT[4] : BO[5];
      if (f < 0.12 || u > 0.6 + 0.16 * M.abs(((r * 3.1 + 9) % 1) - 0.5) - a * 0.18 || a > 0.88 && u > -0.1) return d > 0.55 ? WO[3] : WO[1];
      z = -0.36 + 0.12 * M.abs((u * 2.3 + 9) % 1 - 0.5) * (M.floor(u * 2.3 + 9) & 1 ? 2 : -2); k = 0.62 - u;
      if (s.crack > 0 && k < s.crack * 1.35 && M.abs(r - z) < 0.1 * (1 - k / (s.crack * 1.35)) + 0.045) return M.abs(r - z) < 0.06 * (1 - k / (s.crack * 1.35)) ? LT[4] : NI[0];
      if (s.crack > 0.6 && u < 0.36 && u > 0.29 && r > z - 0.34 && r < z) return NI[0];
      if (a > 0.15 && a < 0.66 && M.abs(u - 0.05 - (a - 0.4) * 0.16) < 0.03 + 0.055 * e) return NI[0];
      if (a < 0.05 && u < 0.02 && u > -0.34) return BO[3];
      if (M.abs(u - 0.29 - (a - 0.3) * 0.1) < 0.03 && a > 0.12 && a < 0.64) return BO[2];
      if (u < -0.62) return BO[3];
      return d > 0.05 ? BO[5] : d > -0.35 ? BO[4] : BO[3];
    };
  }
  function faceAsh(s) {
    return function (f, u, r, d, inside) {
      var x, a = M.abs(r), e = s.P.ey; if (inside) return 0; if (f < 0.1) return WO[0];
      if (M.abs(u - 0.05) < 0.11 && a > 0.16 && a < 0.62) { x = 0.045 + 0.05 * e + (a - 0.16) * 0.09; if (u > x) return u < x + 0.055 ? WO[0] : BO[1]; if (u > 0.045 - 0.08 * e) return M.abs(a - 0.36) < 0.085 ? NI[0] : BO[5]; }
      if (M.abs(u - 0.2 - (a - 0.14) * 0.24) < 0.045 && a > 0.12 && a < 0.62) return WO[1];
      if (r > 0 && r < 0.12 && u < 0.05 && u > -0.28) return BO[2]; if (M.abs(u + 0.52) < 0.035 && a < 0.2) return BO[1];
      return u > 0.46 ? BO[1] : d > 0.1 ? BO[3] : BO[2];
    };
  }
  function hood(f, u, r, d, inside) { var o = f > 0.2 && M.pow((u + 0.08) / 0.78, 2) + M.pow(r / 0.66, 2); if (inside) return WO[0]; if (o !== false && o < 1) return 0; if (o !== false && o < 1.32) return d > 0.1 ? WO[5] : WO[3]; if (f < 0.35 && M.abs(r) < 0.05 && u > -0.9) return WO[1]; if (f < 0.1 && M.abs(M.abs(r) - 0.42 - u * 0.25) < 0.05 && u < 0.35) return WO[2]; return d > 0.38 ? WO[4] : d > -0.15 ? WO[3] : WO[2]; }

  function make(who) {
    var L = LOOK[who], k = L.k, S = { P: pose({}), who: who, mask: true, crack: 0, look: 0, hide: false }, cape = Cloth(11, 9, L.capeL * k, 0.9 * k, false), skirt = Cloth(14, 5, L.skirtL * k, 0.9 * k, true), J = {}, i, face = who === 'ash' ? faceAsh(S) : faceSpared(S), time = 0;
    cape.fan = []; for (i = 0; i < 11; i++) cape.fan.push(0.28); skirt.fan = []; for (i = 0; i < 14; i++) skirt.fan.push(0.42);
    cape.top = 6; skirt.top = 2.2; S.J = J; S.k = k; S.L = L;
    // joints out of the numbers
    S.set = function (P) {
      var c = M.cos(P.yaw * D), s = M.sin(P.yaw * D), F = [c, 0, s], Rr = [-s, 0, c], O = [P.x, P.y, P.z], UP = [0, 1, 0], a, b, U, SF, SR, tw, ch, e, d, h, q, x;
      function loc(f, u, r) { return add(add(add(O, F, f * k), UP, u * k), Rr, r * k); }
      S.P = P; J.F = F; J.Rr = Rr; J.hip = loc(P.hf, P.hy, P.hr);
      a = P.le * D; b = P.si * D; U = norm(add(add([0, M.cos(a) * M.cos(b), 0], F, M.sin(a)), Rr, M.sin(b))); J.U = U; tw = P.tw * D; SF = norm(add([F[0] * M.cos(tw), 0, F[2] * M.cos(tw)], Rr, M.sin(tw))); SR = norm(cross(SF, U)); SF = norm(cross(U, SR)); J.SF = SF; J.SR = SR;
      J.belly = add(J.hip, U, 7 * k); J.chest = add(add(J.hip, U, 13 * k), SF, 0.8 * k); J.neck = add(J.hip, U, 18.6 * k); J.shR = add(add(J.hip, U, 16 * k), SR, 6.6 * k); J.shL = add(add(J.hip, U, 16 * k), SR, -6.6 * k);
      a = P.yaw * D + P.hd[0] * D + tw * 0.4; h = P.hd[1] * D + P.le * D * -0.35; J.hf = norm([M.cos(a) * M.cos(h), M.sin(h), M.sin(a) * M.cos(h)]); q = norm(add([0, 1, 0], U, 0.5)); J.hr = norm(cross(J.hf, q)); J.hu = cross(J.hr, J.hf); J.head = add(add(J.neck, U, 1.2 * k), J.hu, 4.6 * k); J.head = add(J.head, J.hf, 1 * k);
      a = P.yaw * D + P.az * D; e = P.el * D; d = [M.cos(a) * M.cos(e), M.sin(e), M.sin(a) * M.cos(e)]; J.bd = d; x = norm(cross(d, [-M.sin(a), 0, M.cos(a)])); q = cross(d, x); J.bw = norm(add([x[0] * M.cos(P.eg * D), x[1] * M.cos(P.eg * D), x[2] * M.cos(P.eg * D)], q, M.sin(P.eg * D)));
      J.grip = loc(P.g[0], P.g[1], P.g[2]);
      // the hand cannot be further away than the arm is long
      q = sub(J.grip, J.shR); if (len(q) > 19.2 * k) J.grip = add(J.shR, norm(q), 19.2 * k); J.tip = add(J.grip, d, L.blade * P.bl * k); J.root = add(J.grip, d, 2.6 * k); J.pom = add(J.grip, d, -6.4 * k);
      x = add(add([0, -0.8, 0], SF, -0.55), SR, 0.5); q = ik(J.shR, J.grip, 10 * k, 9.8 * k, x); J.elR = q[0]; J.haR = q[1];
      h = mix(loc(P.o[0], P.o[1], P.o[2]), add(J.grip, d, -3.6 * k), P.th); x = add(add([0, -0.8, 0], SF, -0.55), SR, -0.5); q = ik(J.shL, h, 10 * k, 9.8 * k, x); J.elL = q[0]; J.haL = q[1];
      ['L', 'R'].forEach(function (n) { var f = P[n], sd = n === 'L' ? -1 : 1, w = add(J.hip, Rr, sd * 3.3 * k), an = loc(f[0], f[2] + 2.2, f[1]), t = P.yaw * D + f[3] * D, r = ik(w, an, 12.6 * k, 12.4 * k, add(F, Rr, sd * 0.25 + f[3] * 0.006)); J['hp' + n] = w; J['kn' + n] = r[0]; J['an' + n] = r[1]; r = add(r[1], [M.cos(t), 0, M.sin(t)], 6.2 * k); r[1] = M.max(P.y + 1.1, r[1] - (f[2] > 1 ? 2.4 : 1.1) * k); J['to' + n] = r; });
    };
    function pins() {
      var a, i, o = [], n = [], x; for (i = 0; i < 11; i++) { a = (-118 + 236 * i / 10) * D; x = add(add([0, 0, 0], J.SF, -M.cos(a)), J.SR, M.sin(a)); o.push(add(add(add(J.hip, J.U, (17.6 - M.abs(M.sin(a)) * 1.2) * k), J.SF, -M.cos(a) * 4.6 * k), J.SR, M.sin(a) * 7.6 * k)); n.push(x); }
      return [o, n];
    }
    function belt() { var a, i, o = [], n = [], x; for (i = 0; i < 14; i++) { a = i / 14 * 2 * M.PI; x = add(add([0, 0, 0], J.F, -M.cos(a)), J.Rr, M.sin(a)); o.push(add(add(add(J.hip, J.U, 2 * k), J.F, -M.cos(a) * 4.7 * k), J.Rr, M.sin(a) * 5.4 * k)); n.push(x); } return [o, n]; }
    S.fresh = function () { cape.fresh = skirt.fresh = true; };
    S.cloth = function (dt, wind, floor) {
      var n = 3, i, p = pins(), b = belt(), legs = [[J.hpL, 4.2 * k, J.knL, 3.4 * k], [J.knL, 3 * k, J.anL, 2.2 * k], [J.hpR, 4.2 * k, J.knR, 3.4 * k], [J.knR, 3 * k, J.anR, 2.2 * k]], tor = [[J.hip, 5 * k, J.chest, 6 * k]];
      for (i = 0; i < n; i++) { time += dt / n; if (P0(S)) step(cape, p[0], p[1], tor.concat(legs), dt / n, wind, floor || 0, time); step(skirt, b[0], b[1], legs, dt / n, wind, floor || 0, time); }
    };
    function P0(S) { return S.P.cl < 0.5; }
    S.cape = cape;
    function fist(cam, c, w, d, m, id) {      // four fingers and a thumb round the hilt; w: where the wrist is
      var p = sub(w, c), q, i, o, r = 0.82 * k; p = norm(sub(p, [d[0] * dot(p, d), d[1] * dot(p, d), d[2] * dot(p, d)])); q = cross(d, p);
      function g(a, b, e) { return add(add(add(c, p, a * k), q, b * k), d, e * k); }
      cam.cone(g(1.5, 0.3, -1.2), 1.5 * k, g(1.5, 0.3, 1.2), 1.5 * k, m, id); for (i = 0; i < 4; i++) { o = (i - 1.5) * 1.35; cam.cone(g(1.2, 1.3, o), r, g(-1.1, 1.5, o), r, m, id + 1 + (i & 1)); cam.cone(g(-1.1, 1.5, o), r, g(-1.5, -0.4, o), r * 0.95, m, id + 1 + (i & 1)); } cam.cone(g(1.1, -1.3, 0.4), r * 1.1, g(-0.4, -1.5, 2.2), r, m, id + 3);
    }
    S.draw = function (cam) {
      var id = L.id, h, a, i, P = S.P, u; if (S.hide) return;
      ['L', 'R'].forEach(function (n, i) { var b = id + 1 + i * 3; cam.cone(J['hp' + n], 4.1 * k, J['kn' + n], 3 * k, L.leg, b); cam.cone(J['kn' + n], 2.9 * k, J['an' + n], 2 * k, L.shin, b + 1); cam.cone(J['an' + n], 2.1 * k, J['to' + n], 1.35 * k, L.boot, b + 2); cam.cone(add(J['an' + n], J.U, 0.2 * k), 2.3 * k, add(J['an' + n], sub(J['kn' + n], J['an' + n]), 0.2), 2.5 * k, L.boot, b + 2); });
      cam.cone(J.hip, 4.7 * k, J.belly, 4.5 * k, L.shirt, id + 7); cam.cone(J.belly, 4.5 * k, J.chest, 5.6 * k, L.shirt, id + 7); cam.cone(add(J.shL, J.SR, 2.2 * k), 3.7 * k, add(J.shR, J.SR, -2.2 * k), 3.7 * k, L.shirt, id + 7); cam.cone(add(J.hip, J.U, 1.4 * k), 5 * k, add(J.hip, J.U, 3.2 * k), 4.9 * k, L.belt, id + 8);
      cam.cone(add(J.neck, J.U, -1.4 * k), 2.2 * k, add(J.neck, J.U, 2.4 * k), 1.9 * k, who === 'ash' ? pale : [NI[0], NI[1], NI[2]], id + 9);
      ['L', 'R'].forEach(function (n, i) { var b = id + 12 + i * 8, e = J['el' + n], w = J['ha' + n], g = i ? J.grip : J.haL, wr = add(w, norm(sub(e, w)), 2.6 * k); cam.cone(J['sh' + n], 3.3 * k, e, 2.4 * k, L.sleeve, b); cam.cone(e, 2.3 * k, wr, 1.55 * k, L.fore, b + 1); if (i || P.th > 0.6) fist(cam, g, wr, J.bd, L.hand, b + 2); else if (P.fist > 0.5) cam.cone(w, 2 * k, wr, 1.6 * k, L.hand, b + 2); else hand(cam, w, wr, b + 2); });
      if (P.bl > 0.05) { u = J.bw; cam.cone(J.pom, 1.25 * k, add(J.pom, J.bd, 0.6 * k), 1.25 * k, L.guard, id + 28); cam.cone(add(J.pom, J.bd, 0.6 * k), 0.85 * k, J.root, 0.85 * k, L.wrap, id + 29); cam.cone(add(J.root, u, -3.6 * k), 0.75 * k, add(J.root, u, 3.6 * k), 0.75 * k, L.guard, id + 30); cam.blade(add(J.root, J.bd, 0.6 * k), J.tip, u, L.bw * k, steel, id + 31); }
      paintCloth(cam, skirt, L.skirt, L.skirtIn, id + 10); if (P.cl < 0.5) paintCloth(cam, cape, L.cape, L.capeIn, id + 11, 1.3);
      cam.egg({ o: J.head, f: J.hf, u: J.hu, r: J.hr, s: [4.3 * k, 5.4 * k, 3.9 * k] }, face, id + 32);
      if (who === 'ash') { if (!S.bare) { cam.egg({ o: add(add(J.head, J.hf, -0.9 * k), J.hu, 0.3 * k), f: J.hf, u: J.hu, r: J.hr, s: [6 * k, 6.9 * k, 5.6 * k] }, hood, id + 33); cam.cone(add(add(J.head, J.hf, -3.6 * k), J.hu, 3.4 * k), 3 * k, add(add(J.head, J.hf, -7.4 * k), J.hu, 2.6 * k), 0.8 * k, [WO[2], WO[3], WO[4]], id + 33); } else hair(cam, J, k, id + 33); }
      else hair(cam, J, k, id + 33);
    };
    function hand(cam, w, wr, id) { var d = norm(sub(w, wr)), s = norm(cross(d, [0, 1, 0.01])), i, b; cam.cone(wr, 1.5 * k, w, 1.7 * k, L.hand, id); for (i = 0; i < 4; i++) { b = add(w, s, (i - 1.5) * 1.1 * k); cam.cone(b, 0.75 * k, add(add(b, d, (4.2 - M.abs(i - 1.4) * 0.5) * k), s, (i - 1.5) * 0.4 * k), 0.6 * k, L.hand, id + 1 + (i & 1)); } cam.cone(add(w, s, -1.6 * k), 0.8 * k, add(add(w, s, -3.2 * k), d, 1.8 * k), 0.65 * k, L.hand, id + 3); }
    var LOCK = [[-0.2, 0.9, 0.3, -1.4, 0.9, 0.5], [-0.5, 0.7, -0.4, -1.7, 0.4, -0.6], [-0.7, 0.3, 0.2, -1.8, -0.3, 0.3], [0.45, 0.75, -0.3, 1.15, 0.35, -0.55], [0.5, 0.78, 0.25, 1.2, 0.42, 0.35], [-0.5, 0.2, -0.7, -1.2, -0.5, -0.9], [-0.5, 0.2, 0.7, -1.2, -0.5, 0.95], [-0.6, -0.2, 0, -1.4, -0.8, 0.1], [0.1, 0.95, -0.1, -0.7, 1.25, -0.2]];
    function hair(cam, J, k, id) { var i, q, m = [WO[0], WO[1], WO[3]], s = [4.4 * k, 5.5 * k, 4 * k]; for (i = 0; i < LOCK.length; i++) { q = LOCK[i]; cam.cone(add(add(add(J.head, J.hf, q[0] * s[0]), J.hu, q[1] * s[1]), J.hr, q[2] * s[2]), 1.9 * k, add(add(add(J.head, J.hf, q[3] * s[0]), J.hu, q[4] * s[1]), J.hr, q[5] * s[2]), 0.35 * k, m, id); } }
    S.set(S.P); return S;
  }
  // the way of a blade between two moments: a flat ribbon, broad at the front and gone at the back. list: [root, tip] from old to new
  function trail(cam, list, cols, id, from) { var i, a, b, n = list.length - 1, w; for (i = 0; i < n; i++) { a = list[i]; b = list[i + 1]; w = function (t) { return 1 - (1 - (from || 0.35)) * M.pow(t, 0.6); }; quad(cam, mix(a[0], a[1], w(i / n)), a[1], mix(b[0], b[1], w((i + 1) / n)), b[1], cols, i / n, (i + 1) / n, id); } }
  function quad(cam, a, b, c, d, cols, t0, t1, id) { function fn(u, v) { return u > 0.82 ? cols[2] : u > 0.4 || v > 0.75 ? cols[1] : cols[0]; } cam.tri(a, b, c, fn, id, fn, [0, t0, 1, t0, 0, t1]); cam.tri(b, d, c, fn, id, fn, [1, t0, 1, t1, 0, t1]); }
  R.Fig7 = { make: make, pose: pose, lerp: lerp, at: at, trail: trail, BASE: BASE, EASE: EASE };
})(globalThis.RIVAL = globalThis.RIVAL || {});
