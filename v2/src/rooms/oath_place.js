// SHOW ME MY RIVAL 2.0 - the Oath Hall: its words, its options, its place and the judge. Black on black, tiers of witnesses, and one pale stone hand as tall as the picture.
// Options (S.o), kept in line with the rule (oath.rule.js) by the hooks at the end of this file. The hand and the chalk follow them by themselves, eased, with their own sounds
//   fingers 0..3  his oath: so many stone fingers stand up, 0 is a fist     paid 0..3  how many of them are bright     py 0..3  your oath, pc your count     rc  his count (his oath in chalk is `fingers`)
//   crackP, crackR 0..1  a word is broken: a crack runs through all the strokes of that side (R: through the raised fingers too)
//   hand { y: 0 up .. 1 down on the floor, x: world x of its middle (180), k: 0 upright, 1 turned over as a falling palm, 2 a fist, open: 0..1 all five fingers spread (undefined: by itself), sit: 0..1 it lies open on its back like a throne (the entrance; somebody who stands in it: y -58) }
//        At y 1, k 1 the palm lies ON the bodies: it is drawn before them where it is nearer than they are, about 84 wide round hand.x, its top 26 above the floor, its fingers toward the eye
//   dust 0..1, chalk 0..1 how bright the chalk is, broken 0..3 what the verdicts have broken (1 floor, 2 a pillar down, 3 the roof open: a slit of light), dim 0..1 (all light goes, the hand last), hush 1: no sound of its own
//   lit 0..3 (undefined: all) how many stone fingers have light on them, for the entrance: 0 the hand is not seen at all
//   While sc.picking the place reads the living state (R.Scenes.nfight.F) and sets fingers, paid, py, pc, rc itself; at any other time a move may change them (B.mark does)
// Kit R.OathKit = B (y below: from the floor, up is negative)
//   B.show(S, n)            the hand shows n fingers (0..3), grinding            B.close(S)   a fist again
//   B.mark(S, side)         side 'p' or 'r': one more stroke is chalked. ONLY for deeds and kneel/lost: after a blow the hook `hit` does it by itself
//   yield* B.fall(S, x, { side, loss, fist })   it turns over, its shadow darkens the floor round x for a beat, it comes DOWN; 1.6 s; the blow lands 1.05 s after the call. Then it lies there (hand.y = 1). It does not touch the bodies: lay them flat yourself at 1.05 (or give hit: function, called in that moment)
//   yield* B.lift(S, sec)   up again and upright, over its old place (x 180)      B.point(S, side)   one finger points down at 'p' or 'r' (null: no more)
//   yield* B.verdict(S, r)  the whole judgement of a hand that is over (r.word, r.was2): `turn` plays it, nobody else needs to
//   yield* B.mountain(S, side)   the great one (loss 8): 1.7 s far outside, the hand comes out of the roof; ends in the hall again with the hand down on 'p' or 'r' (hand.y = 1) and the roof open. Both bodies are hidden while it runs, and are shown again; lay the loser flat at once after it
//   Which picture for which loss: he pays 4 a flick through a pillar, 6 a slap, 8 the mountain with an open palm. You pay 4 one finger presses you flat, 6 the fist twice, 8 the mountain with a fist. Both pay: one sweep there and back (from 6 together also a pillar and the roof)
//   B.wipe(S)               the chalk is wiped off (after a verdict, or when a new oath is sworn)
//   B.stand(S, n)           how it must be at the first moment of kneel / lost: puts the chalk of the last hand back (B.last = { oath, count, word }) and clears moves' leftovers
(function (R) {
  'use strict';
  var M = Math, F = R.Fort, H = F.H, B = R.OathKit = R.OathKit || {}, K = R.Grit.kit, fill = K.fill, h = R.Grit.h, ST = R.Grit.stain, PI = M.PI;
  // ================================================================ THE JUDGE: a hand of stone with real joints, laid out in space and carved anew for every picture (a small depth buffer; bones are tapered capsules, struck into facets).
  //   J = R.OathHand.   J.pose(): a pose   { w: [x, y, z] the wrist, a tipped toward the eye, b turned round itself, c turned in the picture, s size, f: [thumb, index, middle, ring, little] 0 straight .. 1 folded, spr spread, e: [x, y, z] where the arm comes from }
  //   space: x to the right, y up from the floor, z toward the eye; 0 0 0 is the floor under the bodies, at the middle of the picture. One unit is a pixel at z 0
  //   J.carve(pose, q, W, H, fy, t)   q: { up, paid, crack, lit, dark }      then J.lay(g, m, front)   front: only what is nearer than the bodies
  var FAR = 300, EYE = 90, W = 180, BH = 0, Z, T, ID, U, V, NL, cvB, cgB, imB, pxB, sig = 0, box = [0, 0, 0, 0], KN = [[25, 58], [8.6, 62], [-8, 60], [-23.6, 52]], BONE = [[30, 20, 15], [34, 22, 16], [31, 20, 15], [22, 7, 0]], RAD = [[10, 9, 8, 6.4], [10.4, 9.4, 8.4, 6.6], [10, 9, 8, 6.4], [9, 8, 7.4, 6]];
  function size(HH) { if (BH === HH) return; BH = HH; var n = W * HH; Z = new Float32Array(n); U = new Float32Array(n); V = new Float32Array(n); NL = new Float32Array(n); T = new Int8Array(n); ID = new Int8Array(n); cvB = document.createElement('canvas'); cvB.width = W; cvB.height = HH; cgB = cvB.getContext('2d'); imB = cgB.createImageData(W, HH); pxB = new Uint32Array(imB.data.buffer); }
  var FT = new Float32Array(4096); (function () { for (var i = 0; i < 4096; i++) FT[i] = h(i & 63, i >> 6, 5) - 0.5; })();
  var L0 = [-0.42, 0.62, 0.66], SEAM = 5, FY = 0;
  // a bone from a to b (points in space, radii in units), id its part, u0 how far along the part it begins, v0 how far across
  function bone(ax, ay, az, ra, bx, by, bz, rb, id, u0, v0, len, flat) {
    var ka = FAR / M.max(40, FAR - az), kb = FAR / M.max(40, FAR - bz), x0 = 90 + ax * ka, y0 = FY - EYE + (EYE - ay) * ka, x1 = 90 + bx * kb, y1 = FY - EYE + (EYE - by) * kb, dx = x1 - x0, dy = y1 - y0, dd = dx * dx + dy * dy || 1e-6, l = M.sqrt(dd), r0 = ra * ka, r1 = rb * kb, rm = M.max(r0, r1) + 1;
    var X0 = M.max(0, M.floor(M.min(x0, x1) - rm)), X1 = M.min(W - 1, M.ceil(M.max(x0, x1) + rm)), Y0 = M.max(0, M.floor(M.min(y0, y1) - rm)), Y1 = M.min(BH - 1, M.ceil(M.max(y0, y1) + rm)), x, y, px, py, t, r, ex, ey, d2, nz, z, o, sx = l > 0.5 ? dx / l : 0, sy = l > 0.5 ? dy / l : 1, zt = M.max(az + ra, bz + rb), ac, au, an, f, nx, ny, q;
    if (X1 < X0 || Y1 < Y0) return; if (X0 < box[0]) box[0] = X0; if (Y0 < box[1]) box[1] = Y0; if (X1 > box[2]) box[2] = X1; if (Y1 > box[3]) box[3] = Y1;
    for (y = Y0; y <= Y1; y++) for (o = y * W + X0, x = X0; x <= X1; x++, o++) {
      if (Z[o] >= zt) continue; px = x + 0.5 - x0; py = y + 0.5 - y0; t = (px * dx + py * dy) / dd; t = t < 0 ? 0 : t > 1 ? 1 : t; r = r0 + (r1 - r0) * t; ex = px - dx * t; ey = py - dy * t; d2 = (ex * ex + ey * ey) / (r * r); if (d2 >= 1 || id === 1 && ay + (by - ay) * t < 1 + (x * 7 % 5)) continue;
      nz = M.sqrt(1 - d2); z = az + (bz - az) * t + (ra + (rb - ra) * t) * nz; if (z <= Z[o]) continue;
      ac = (ex * -sy + ey * sx) / r; au = u0 + len * t; if (t === 0) au += (px * sx + py * sy) / ka; else if (t === 1) au += ((px - dx) * sx + (py - dy) * sy) / kb; nx = ex / r; ny = ey / r;
      // struck by a chisel: the round thing is a row of flat faces
      an = (ac * ac * ac * 0.9 + ac + 2) * 1.6 | 0; f = FT[((au + 80) / 8.5 + (an & 1) * 0.5 & 63) | (an + id * 7 & 63) << 6]; nx = nx * 0.72 - f * 0.3 * sy; ny = ny * 0.72 + f * 0.3 * sx;
      Z[o] = z; ID[o] = id; U[o] = au; V[o] = v0 + ac * (ra + rb) / 2; NL[o] = nx * L0[0] - ny * L0[1] + (0.28 + nz * 0.72) * L0[2] + f * (0.1 + 0.14 * M.min(1, l / 12)) - (flat || 0);
    }
  }
  function J3(p) {      // the turning: around itself, over toward the eye, in the picture
    var ca = M.cos(p.a), sa = M.sin(p.a), cb = M.cos(p.b || 0), sb = M.sin(p.b || 0), cc = M.cos(p.c || 0), sc = M.sin(p.c || 0), s = p.s, w = p.w;
    return function (sd, ln, nn, o, dir) { var x = -sd * cb + nn * sb, y = ln, z = sd * sb + nn * cb, y2 = y * ca - z * sa, z2 = y * sa + z * ca, x3 = x * cc + y2 * sc, y3 = -x * sc + y2 * cc; if (dir) { o[0] = x3; o[1] = y3; o[2] = z2; } else { o[0] = w[0] + x3 * s; o[1] = w[1] + y3 * s; o[2] = w[2] + z2 * s; } return o; };
  }
  var A_ = [0, 0, 0], B_ = [0, 0, 0], sv = 0;
  function carve(p, q, HH, fy) {
    size(HH); FY = fy; Z.fill(-1e6); ID.fill(-1); box = [W, HH, 0, 0]; var at = J3(p), s = p.s, i, j, k, sd, ln, nn, th, c, l, a, b, u, w = p.w, e = p.e, f = p.f, dx, dy, dz;
    function link(s0, l0, n0, r0, s1, l1, n1, r1, id, u0, v0, len) { at(s0, l0, n0, A_); at(s1, l1, n1, B_); bone(A_[0], A_[1], A_[2], r0 * s, B_[0], B_[1], B_[2], r1 * s, id, u0, v0, len); }
    // the arm, a band carved round the wrist
    if (e) { dx = w[0] - e[0]; dy = w[1] - e[1]; dz = w[2] - e[2]; l = M.sqrt(dx * dx + dy * dy + dz * dz) / s; at(9, -4, 0, A_); bone(e[0] - 9 * s, e[1], e[2], 25 * s, A_[0], A_[1], A_[2], 17 * s, 1, -l, 12, l); at(-9, -4, 0, A_); bone(e[0] + 9 * s, e[1], e[2], 25 * s, A_[0], A_[1], A_[2], 17 * s, 1, -l, -12, l); link(20, -9, 4, 10.5, -19, -9, 4, 10.5, 2, 0, 0, 40); link(19, -24, 3, 9, -18, -24, 3, 9, 2, 50, 0, 38); }
    // the palm
    for (i = 0; i < 4; i++) link(KN[i][0] * 0.62, 2, 0, 14, KN[i][0], KN[i][1] - 3, 0, 11.6, 0, 0, KN[i][0] * 0.9, 58); link(17, 4, 5, 13, 24, 26, 7, 13.5, 0, 0, 18, 24); link(-17, 6, 4, 12, -20, 32, 3, 11, 0, 0, -18, 28);
    // four fingers
    for (i = 0; i < 4; i++) { c = f[i + 1]; sd = KN[i][0]; ln = KN[i][1]; nn = 0; a = sd / 25 * (p.spr || 0) * (1 - c); th = 0; u = 0; for (j = 0; j < 3; j++) { l = BONE[i][j]; if (!l) break; th += c * [1.5, 1.72, 1.1][j] + (1 - c) * 0.05; k = M.cos(th) * l; dx = sd + M.sin(a) * k; dy = ln + M.cos(a) * k; dz = nn + M.sin(th) * l; link(sd, ln, nn, RAD[i][j], dx, dy, dz, RAD[i][j + 1], 10 + i, u, 0, l); sd = dx; ln = dy; nn = dz; u += l; } }
    // the thumb: beside the hand, or laid over what it holds down
    c = f[0]; sd = 21; ln = 14; nn = 6; u = 0; for (j = 0; j < 3; j++) { a = [[0.78, 0.6, 0.2], [0.42, 0.88, 0.2], [0.3, 0.94, 0.1]][j]; b = [[0.42, 0.52, 0.74], [-0.42, 0.72, 0.5], [-0.93, 0.3, 0.05]][j]; l = [27, 23, 19][j]; dx = sd + (a[0] + (b[0] - a[0]) * c) * l; dy = ln + (a[1] + (b[1] - a[1]) * c) * l; dz = nn + (a[2] + (b[2] - a[2]) * c) * l; link(sd, ln, nn, [12.5, 10.4, 9.4][j], dx, dy, dz, [10.4, 9.4, 7.4][j], 9, u, 0, l); sd = dx; ln = dy; nn = dz; u += l; }
    shade(p, q);
  }
  function zig(u, n, amp) { u /= n; var i = M.floor(u), k = u - i; return (h(i, n | 0, 31) * (1 - k) + h(i + 1, n | 0, 31) * k - 0.5) * amp; }
  function shade(p, q) {
    var x, y, o, i, l, u, v, id, z, n, s, t, up = q.up || 0, pd = q.paid || 0, cr = q.crack || 0, dk = q.dark || 0, vv = q.v || 0, a, b, st = p.s, S1 = M.max(2, M.round(3 * st)), S2 = M.max(3, M.round(4 * st)), e, lit = q.lit === undefined ? 9 : q.lit;
    for (y = box[1]; y <= box[3]; y++) for (x = box[0], o = y * W + x; x <= box[2]; x++, o++) {
      id = ID[o]; if (id < 0) { T[o] = -1; continue; } z = Z[o]; u = U[o]; v = V[o]; l = NL[o] - dk; i = id - 10;
      if (i >= 0 && i < 3) { if (i < up) l += i < pd ? 0.34 : -0.3; else l -= 0.1; } else if (id === 1) l -= 0.18 + M.max(0, -u - 20) * 0.006;
      // its own shadow falls down and to the right
      a = o - S2 * W - S1; if (a >= 0 && x >= S1 && ID[a] !== id && Z[a] > z + 3.4 * st) l -= 0.42; else { a = o - (S2 << 1) * W - (S1 << 1); if (a >= 0 && x >= S1 << 1 && ID[a] !== id && Z[a] > z + 9 * st) l -= 0.34; }
      s = K.st(M.round(u * 1.4 + v * 0.7) + id * 23 + vv * 41, M.round(v * 1.6 - u * 0.5) + id * 11 + 64); n = K.fl(M.round(u * 1.2) + id * 31 + vv * 17, M.round(v * 1.2) + 40); l += (s - 0.5) * 0.3;
      t = l > 0.94 ? 6 : l > 0.68 ? 5 : l > 0.42 ? 4 : l > 0.16 ? 3 : l > -0.04 ? 2 : l > -0.2 ? 1 : 0; if (n < 0.045 && t > 1) t -= 2;
      // where one part ends before another: a cut of ink
      e = z - SEAM * st; if (x > 0 && (a = ID[o - 1]) >= 0 && a !== id && Z[o - 1] < e || x < W - 1 && (a = ID[o + 1]) >= 0 && a !== id && Z[o + 1] < e || y > 0 && (a = ID[o - W]) >= 0 && a !== id && Z[o - W] < e || y < BH - 1 && (a = ID[o + W]) >= 0 && a !== id && Z[o + W] < e) t = 0;
      if (id !== 0 && x < W - 1 && ID[o + 1] >= 0 && ID[o + 1] !== id && ID[o + 1] !== 0) t = 0;
      // joints, nails, the lines of the palm, old damage
      if (i >= 0 || id === 9) { a = i >= 0 ? BONE[i] : [27, 23, 19]; b = a[0] + zig(v + 40, 5, 3); if (M.abs(u - b) < 0.7 * 1 && n > 0.25) t = M.max(0, t - 3); b = a[0] + a[1] + zig(v + 70, 5, 3); if (M.abs(u - b) < 0.7 && n > 0.25) t = M.max(0, t - 3); if (i === 3 && u > 25.5) t = s > 0.5 ? 3 : 1; }
      if (id === 0) { a = 30 + v * 0.35 + zig(v + 90, 6, 5); if (M.abs(u - a) < 0.8 && v < 20) t = M.max(0, t - 3); a = 44 - v * 0.2 + zig(v + 50, 7, 5); if (M.abs(u - a) < 0.8 && v > -26 && v < 16) t = M.max(0, t - 3); a = 13 - M.abs(u - 14) * 0.16 + zig(u + 20, 6, 4); if (M.abs(v - a) < 0.8 && u < 42) t = M.max(0, t - 3); a = -12 + u * 0.12 + zig(u + 60, 4, 7); if (M.abs(v - a) < 0.7 && u < 26) t = 0; }
      if (id === 2 && u < 50 && M.abs((u % 9) - 4.5) < 0.8) t = M.max(0, t - 2);
      if (cr > 0) { if (i >= 0 && i < up) { b = BONE[i][0] + BONE[i][1] + BONE[i][2]; a = zig(u + i * 40, 5, 9); if (u < b * M.min(1, cr * 1.6 - 0.5)) { if (M.abs(v - a) < 1.1) t = 0; else if (v - a > 0 && v - a < 2.2) t = 6; if (M.abs(v - u * 0.5 + 8 + i * 3) < 0.7 && v > a) t = 0; } } else if (id === 0) { a = -4 + zig(u + 11, 6, 16); if (u < 70 * M.min(1, cr * 1.4)) { if (M.abs(v - a) < 1.3) t = 0; else if (v - a > 0 && v - a < 2.6) t = 6; b = a + (u - 30) * 0.8 + zig(u, 5, 5); if (u > 30 && M.abs(v - b) < 0.8 || u > 36 && M.abs(v - a + (u - 36) * 0.9 + zig(u + 9, 5, 5)) < 0.8) t = 0; } } }
      if (lit < 9 && !(i >= 0 && i < lit)) t = lit <= 0 ? 0 : M.min(t, id === 0 && l > 0.5 ? 1 : 0);
      T[o] = t;
    }
  }
  function lay(g, col, front, far) {      // col: seven colours as numbers of a buffer. Nearer than the bodies: z above `far`
    var o, x, y; pxB.fill(0); for (y = box[1]; y <= box[3]; y++) for (x = box[0], o = y * W + x; x <= box[2]; x++, o++) if (T[o] >= 0 && (!front || Z[o] > far)) pxB[o] = col[T[o]]; if (g) { cgB.putImageData(imB, 0, 0); g.drawImage(cvB, 0, 0); }
  }

  // ================================================================ what moves by itself: one state, new for every fight
  var A = null, NONE = { y: 0, x: 180, k: 0 };
  function fresh() { A = { t: -1, f: [1, 1, 1, 1, 1], g: 0, k: 0, kk: 1, x: 180, pt: 0, ps: 1, sit: 0, ov: null, ow: 0, bits: [], mk: { p: [0, 0, 0, 0], r: [0, 0, 0, 0] }, key: '', v: -1, moan: 0, H: 0, lastF: -1, cr: 0, slit: 0, hot: 0, col: {} }; }
  fresh();
  function sfx(o, n, p, v) { if (!o.hush) H.sfx(n, p, v); }
  function bit(x, y, vx, vy, s, c, g) { A.bits.push({ x: x, y: y, vx: vx, vy: vy, s: s, c: c, g: g === undefined ? 260 : g, t: 0, n: A.bits.length * 7 + (A.t * 60 | 0) }); if (A.bits.length > 90) A.bits.shift(); }
  // stone breaks: n pieces round x y (picture units, from the middle and from the floor), power
  function burst(x, y, n, v, big) { for (var i = 0; i < n; i++) { var a = -PI * (0.1 + 0.8 * M.random()), q = v * (0.3 + 0.7 * M.random()); bit(x + (M.random() - 0.5) * 24, y, M.cos(a) * q, M.sin(a) * q, 1 + M.random() * (big || 3), i % 4 ? 3 + (i & 1) : i % 8 ? 6 : 0); } }
  function chalk(x, y, n) { for (var i = 0; i < n; i++) bit(x + M.random() * 8 - 4, y + M.random() * 18, (M.random() - 0.5) * 26, -8 - M.random() * 22, 1, 6, 46); }
  function near(v, to, d) { return v < to ? M.min(to, v + d) : M.max(to, v - d); }
  function live(o) { var sc = R.Scenes.nfight, q = sc && sc.picking && sc.F && sc.F.oath ? sc.F : null; if (!q || !sc.stage || sc.stage.o !== o) return; o.py = q.oath.p; o.pc = q.count.p; o.fingers = q.oath.r; o.rc = q.count.r; o.paid = M.min(o.fingers, o.rc); o.crackP = o.py && o.pc > o.py ? 1 : 0; o.crackR = o.fingers && o.rc > o.fingers ? 1 : 0; }

  // the postures. A pose as one row of numbers: w x y z, a b c, s, thumb index middle ring little, spr, e x y z
  function row(w, a, b, c, s, f, spr, e) { return [w[0], w[1], w[2], a, b, c, s, f[0], f[1], f[2], f[3], f[4], spr, e[0], e[1], e[2]]; }
  function mix(a, b, u) { var r = [], i; for (i = 0; i < 16; i++) r.push(a[i] + (b[i] - a[i]) * u); return r; }
  function unrow(q) { return { w: [q[0], q[1], q[2]], a: q[3], b: q[4], c: q[5], s: q[6], f: [q[7], q[8], q[9], q[10], q[11]], spr: q[12], e: [q[13], q[14], q[15]] }; }
  // x in the picture, from its middle, at the bodies' own size z
  var POSE = {
    up: function (x, z, f, g, S0, lift) { return row([x, 20 + lift, -78], 0, 0, 0, S0, f, 0.2 + 0.2 * g, [x * 0.8, -70, -84]); },
    palm0: function (x, z) { return row([x * 0.8, 112, -78], 0.82, 0, 0, 1.36, [0.05, 0.12, 0.08, 0.1, 0.16], 0.34, [x * 0.5, -40, -110]); },
    palm1: function (x, z) { return row([x, 23, -60], 1.5, 0, 0, 1.36, [0.05, 0.05, 0.05, 0.05, 0.05], 0.36, [x * 0.8, 10, -170]); },
    fist0: function (x, z) { return row([x * 0.8, 128, -60], 0.35, 0, 0, 1.36, [1, 1, 1, 1, 1], 0.2, [x * 0.5, -40, -110]); },
    fist1: function (x, z) { return row([x, 36, -62], 1.46, 0, 0, 1.36, [1, 1, 1, 1, 1], 0.2, [x * 0.8, 0, -170]); },
    point: function (x, z, d) { return row([x * 0.25, 128, -44], 0.15, 0, d * 2.36, 1.12, [0.9, 0, 1, 1, 1], 0.2, [x * 0.2, -20, -100]); },
    seat: function (x, z) { return row([x, 24, -66], 1.22, PI, 0, 1.36, [0.05, 0.3, 0.28, 0.3, 0.36], 0.42, [x, -30, -150]); }
  };
  function posture(o, z, H0, fy) {
    var q = o.hand || NONE, S0 = M.max(1, M.min(1.36, (A.pick - 28) / 128)), lift = M.max(0, fy - A.pick) * 0.42, x = (A.x - 180) * z, a = POSE.up((A.x - 180) * 0.9, z, A.f, A.g, S0, lift), c, u = A.k * A.k * (3 - 2 * A.k), y = q.y || 0;
    if (u > 0 || y > 0) { c = A.kk === 2 ? mix(POSE.fist0(x, z), POSE.fist1(x, z), y) : mix(POSE.palm0(x, z), POSE.palm1(x, z), y); a = mix(a, c, M.max(u, y)); }
    if (A.pt > 0) { u = A.pt * A.pt * (3 - 2 * A.pt); a = mix(a, POSE.point(A.ps * 33 * z, z, A.ps), u); }
    if (A.sit > 0) { u = A.sit * A.sit * (3 - 2 * A.sit); a = mix(a, POSE.seat(x, z), u); }
    if (A.ow > 0) a = mix(a, A.ov, A.ow);
    return a;
  }

  // ---------------------------------------------------------------- everything goes toward what the options say
  function step(o, t, z) {
    var dt = t - A.t, i, w, q, n, hnd = o.hand || NONE, moving = false; if (dt === 0) return; if (dt < 0 || dt > 0.3) dt = 0.016; A.t = t; live(o);
    var L = R.NightUI.layout(); A.pick = M.max(M.min(L.y - 47, 230), 120);
    n = (o.point || hnd.k || o.sit || hnd.sit) ? -1 : o.fingers; A.g = near(A.g, n > 0 ? 1 : 0, dt * 3);
    for (i = 0; i < 5; i++) { w = hnd.open !== undefined ? 1 - hnd.open : i === 0 ? 1 : i <= o.fingers ? 0 : 1; q = A.f[i]; if (q !== w) { moving = true; A.f[i] = near(q, w, dt * (w ? 4.2 : 2.6) * (0.35 + 0.9 * M.abs(M.sin(t * 21 + i)))); if (A.f[i] === w) { sfx(o, w ? 'land' : 'stone', w ? 0.5 : 0.75, 0.5); if (!w) for (n = 0; n < 5; n++) bit((1.5 - i) * -17 - 8 + n * 2, -A.pick * 0.55, (M.random() - 0.5) * 14, 0, 1 + (n & 1), 4); } } }
    if (moving && (A.moan -= dt) < 0) { A.moan = 0.24; sfx(o, 'stone', 0.34 + M.random() * 0.1, 0.5); }
    if (hnd.k) A.kk = hnd.k; A.k = near(A.k, hnd.k ? 1 : 0, dt * 1.7); A.x += (hnd.x - A.x) * M.min(1, dt * 9);
    if (o.point) A.ps = o.point === 'p' ? -1 : 1; A.pt = near(A.pt, o.point ? 1 : 0, dt * 2.6); A.sit = hnd.sit === undefined ? near(A.sit, 0, dt * 2) : hnd.sit;
    for (i = 0; i < 4; i++) { A.mk.p[i] = i < o.pc ? M.min(1, A.mk.p[i] + dt * 7) : 0; A.mk.r[i] = i < o.rc ? M.min(1, A.mk.r[i] + dt * 7) : 0; }
    A.slit = near(A.slit, o.broken >= 3 ? 1 : 0, dt * 3); if (o.dust > 0 && M.random() < o.dust * dt * 40) bit((M.random() - 0.5) * 150, -A.pick, 0, 10, 1 + (M.random() < 0.2 ? 1 : 0), M.random() < 0.5 ? 3 : 2, 120);
    if (o.broken >= 1 && M.random() < dt * 1.6) bit((M.random() - 0.5) * 170, -A.pick - 20, 0, 0, 1, 3, 90);      // since it broke, it goes on crumbling
    for (i = A.bits.length - 1; i >= 0; i--) { q = A.bits[i]; q.t += dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > 9 && q.vy > 0 && q.y < 14 && M.abs(q.x) < 90 && q.s > 1.6 && !q.hop) { q.hop = 1; q.vy *= -0.3; q.vx *= 0.5; } if (q.y > 120 || q.t > 3) A.bits.splice(i, 1); }
  }

  // ================================================================ the drawing
  function tier(x, y, v) {      // the witnesses: they stand in half rings round the hall, one above the other, each a slit of light, no more
    var i, b, k, c, u, n, hh, ax = M.abs(x), r, q; for (i = 0; i < 8; i++) {
      r = 66 + i * 33 + i * i; q = ax / (r * 1.12); if (q >= 1) continue; b = -r * 0.98 * M.sqrt(1 - q * q) + 6; k = b - y; if (k < 0 || k > 28) continue; q = 5.4 + (i % 3) * 0.7 + q * 2; if (k < 1.2) return K.st(x + v * 9, i * 17) > 0.42 ? 1 : -1; u = x / q + i * 0.37; c = M.floor(u); n = h(c, i, 51); if (n < 0.13) return -1;
      hh = 7 + 12 * h(c, i, 52) * h(c, i, 56) + 3 * ax / 130; k -= 3 * h(c, i, 57); if (k > hh + 2 || k < 2) return -1; u = (u - c - 0.5) * q - (h(c, i, 53) - 0.5) * 3; if (M.abs(u) > (k < hh * 0.72 && n > 0.62 ? 1.1 : 0.6)) return -1; if (K.fl(x + v * 29, y) < 0.14 || h(c, i, 54 + v) < 0.05) return -1;
      n = h(c, i, 55) - i * 0.03; return n > 0.9 ? 4 : n > 0.42 ? 3 : 2;
    }
    return -1;
  }
  var place = R.Grit.place({ id: 'oath', bounds: [-20, 380], flakes: 7, wind: 0, rush: function (p) { var m = p.m; return [m[0], m[1], m[0], m[2], m[4]]; },
    build: function (K) {
      return {
        crowd: K.sheets(260, 300, function (x, y, v) { return tier(x - 130, y - 296, v); }),
        // a pillar as wide as a house, black: only the side toward the hand has light on it
        pillar: K.sheets(40, 330, function (x, y, v) { var f = K.fl(x + v * 31, y), s = K.st(x * 2 + v * 19, y + v * 7), c = y % 47, w = 15 + (c < 4 ? 2 : 0) + (f - 0.5) * 2, u = x - 20; if (M.abs(u) > w) return -1; if (c < 1.3) return s > 0.5 ? 2 : 0; if (u > w - 3) return s > 0.42 ? (y > 200 ? 3 : 2) : 0; if (u > w - 7) return s > 0.72 ? 2 : 0; if (M.abs(u + 3) < 0.8 || M.abs(u - 4) < 0.8) return s > 0.7 ? 1 : 0; return s > 0.95 ? 1 : 0; }),
        // the floor, seen a little from above: slabs that run away to one point, lit where the hand stands
        floor: K.sheets(340, 44, function (x, y, v) {
          var u = x - 170, q = y - 32, k = (q + 90) / 90, X = u / k, z = 300 - 300 / k, s = K.st(M.round(X) + v * 23, M.round(z * 0.8) + v * 11), f = K.fl(x + v * 13, y * 2), a = M.abs(K.md(X + 22 + (M.floor(z / 34) & 1) * 22, 44) - 22), b = K.md(z, 34), d = M.sqrt(X * X * 0.55 + (z + 78) * (z + 78)), l = 1.05 - d / 128 + (s - 0.5) * 0.9 + (h(M.floor((X + 22 + (M.floor(z / 34) & 1) * 22) / 44), M.floor(z / 34), 61) - 0.5) * 0.34;
          if (y > 41) return s > 0.3 ? (M.abs(u) < 100 ? 5 : 3) : 4; if (a > 21.3 || b < 2.2) return 0; if (f < 0.05) return 0; return l > 0.9 ? 4 : l > 0.6 ? 3 : l > 0.32 ? 2 : l > 0.12 ? 1 : 0;
        }),
        // its front: one long block, the wall of chalk
        front: K.sheets(340, 36, function (x, y, v) { var s = K.st(x + v * 37, y * 2 + v * 5), f = K.fl(x + v * 7, y); if (y > 31) return y < 33 ? (s > 0.55 ? 2 : 0) : 0; if (M.abs(K.md(x + 30, 113) - 56) < 0.8) return 0; return f < 0.05 ? 0 : s > 0.93 ? 2 : s > 0.62 ? 1 : 0; }),
        // the floor it has broken through
        rubble: K.sheets(130, 34, function (x, y, v) { var i, u = x - 65, a = -1, q, w, t, b; for (i = 0; i < 11; i++) { q = (i - 5) * 11 + (h(i, 1, 71) - 0.5) * 7; w = 6 + 6 * h(i, 2, 71); b = 21 + 9 * h(i, 3, 71) - M.abs(q) * 0.08; t = b - 7 - 8 * h(i, 4, 71) * (1 - M.abs(q) / 90) + (u - q) * (h(i, 5, 71) - 0.5) * 1.3 + (K.fl(x + v * 11, y) - 0.5) * 2; if (M.abs(u - q) < w && y > t && y < b) a = y < t + 2 ? (K.st(x + v * 9, y) > 0.25 ? 5 : 3) : y < t + 4 ? 2 : K.st(x + v * 9, y * 2) > 0.8 ? 2 : 0; } return a; })
      };
    },
    back: function (p) { scale(p); step(p.o, p.t, p.Z); if (p.o.far) far(p); else hall(p); },
    floor: function (p) { if (p.o.far) return; ground(p); judge(p); after(p); },
    front: function (p) { scale(p); if (p.o.far) return; over(p); }
  });
  // how much larger the bodies are shown than the place (as in draught_place.js): X(world x) its column, Z that number
  function scale(p) { var q = R.Lens7.state(), z = p.Z = q.gl && !q.dead && q.sw > 90 && q.sw < 180 ? 180 / q.sw : 1; p.X = function (x) { return M.round(90 + (x - p.cx - 90) * z); }; p.mid = M.round(270 - 90 - p.cx); p.w = p.mid - 90; return p; }

  function hall(p) {
    var g = p.g, m = p.m, q = p.q, o = p.o, v = p.v, fy = p.fy, mid = p.mid, y, i, x, dm = o.dim || 0, n, top = fy - 330, a; fill(g, m[0], 0, 0, 180, fy + 400); if (dm > 0.92) return;
    if (dm < 0.6) { if (dm > 0.25) { g.save(); g.beginPath(); for (y = 0; y < 180; y += 3) if (h(y, 7, 80) > dm) g.rect(y, 0, 3, fy); g.clip(); } g.drawImage(q.crowd[v].get(p.hue), mid - 130, fy - 26 - 296); if (dm > 0.25) g.restore(); }
    // the roof is open: a slit of white, and what comes down through it
    if (A.slit > 0) { a = M.max(80, fy - 84); for (y = 0; y < a; y++) { n = y / a; x = mid + 47 - n * 13 + (h(y >> 3, 1, 81) - 0.5) * 3 + (h(y >> 1, 3, 81) - 0.5) * 1.5; n = (11 * M.pow(1 - n, 0.8) + (h(y >> 3, 2, 81) - 0.4) * 3) * A.slit; if (n < 0.6) continue; fill(g, m[3], x - n / 2 - 2, y, n + 4, 1); fill(g, m[6], x - n / 2, y, n, 1); } for (i = 0; i < 80 * A.slit; i++) { n = h(i, 2, 82); y = 40 + n * (fy - 60); fill(g, m[h(i, 4, 82) > 0.7 ? 3 : 2], mid + 36 + (h(i, 3 + v, 82) - 0.5) * (16 + 90 * n), y, 1, 5 + 14 * h(i, 5, 82)); } }
    if (dm > 0.5) return; for (i = 0; i < 2; i++) {      // two pillars. The right one can fall
      x = mid + (i ? 82 : -82); g.save(); if (i) { g.translate(x * 2, 0); g.scale(-1, 1); }
      if (i && o.broken >= 2) { g.beginPath(); for (y = 0; y < 330; y++) { a = 30 + h(y >> 2, 1, 83) * 10; if (y > 262 + 22 * h(y >> 1, 2, 83)) g.rect(x - 20, top + y, 40, 1); } for (n = 0; n < 40; n += 3) { a = 252 + 26 * h(n, 3, 83); g.rect(x - 20 + n, top + a, 3, 330 - a); a = 90 + 30 * h(n, 4, 83); g.rect(x - 20 + n, top, 3, a); } g.clip(); }
      g.drawImage(q.pillar[v].get(p.hue), x - 20, top + 6); g.restore();
    }
  }
  function ground(p) {
    var g = p.g, m = p.m, q = p.q, o = p.o, v = p.v, fy = p.fy, mid = p.mid, i, x, y, u, a, d, dm = o.dim || 0, sh = A.shade || 0; fill(g, m[0], 0, fy + 10, 180, 400);
    if (dm < 0.85) { g.drawImage(q.floor[v].get(p.hue), mid - 170, fy - 32); g.drawImage(q.front[v].get(p.hue), mid - 170, fy + 12); } if (dm > 0.45) for (i = 0; i < 150 * dm; i++) fill(g, m[0], h(i, 1, 79) * 200 - 20, fy - 32 + h(i, 2, 79 + v) * 42, 12 + 34 * h(i, 3, 79), 1);
    // steps down toward you, into the dark
    for (i = 0; i < 6; i++) { y = fy + 58 + i * 26; for (x = 0; x < 180; x += 5) if (h(x, i, 84 + v) > 0.35 + i * 0.1) fill(g, m[i < 2 ? 2 : 1], x, y + (h(x, i, 87) > 0.6 ? 1 : 0), 5, 1); }
    // cracks of the first verdict
    if (o.broken >= 1) for (i = 0; i < 5; i++) { x = mid + (i - 2) * 9; a = (i - 2) * 1.6; for (y = fy - 14; y < fy + 44; y++) { u = (y - fy + 14) / 26; x += a * 0.5 + (h(y >> 1, i, 85) - 0.5) * 3.4; fill(g, m[0], x, y, y < fy + 10 ? 2 : i === 2 ? 3 : 1, 1); if (y < fy + 12 && h(y, i, 86) > 0.4) fill(g, m[4], x + 2, y, 1, 1); if (y > fy + 12 && i !== 2 && i !== 4) break; } }
    if (o.broken >= 2) for (i = 0; i < 7; i++) lump(g, m, mid + 62 + i * 9 - (i & 1) * 5, fy - 20 + (i * 5) % 9, 6 + 6 * h(i, 1, 88), 5 + 5 * h(i, 2, 88), i + 3);
    // the shadow of what hangs over them
    if (sh > 0) { d = 74 * sh; for (y = -22; y < 11; y++) { u = d * M.sqrt(M.max(0, 1 - (y + 6) * (y + 6) / 320)) * (0.92 + 0.16 * h(y, v, 89)); fill(g, m[0], p.X(A.x) - u, fy + y, u * 2, 1); } }
    tally(p);
  }
  function lump(g, m, x, y, w, hh, n) { for (var i = 0; i < hh; i++) { var a = w * (0.7 + 0.3 * h(i, n, 90)) * (i < 2 ? 0.6 : 1); fill(g, i < 1 ? m[5] : i < 3 && h(i, n, 91) > 0.3 ? m[3] : m[h(i, n, 92) > 0.8 ? 1 : 0], x - a / 2 + (h(i, n, 93) - 0.5) * 2, y + i, a, 1); } }

  // ---------------------------------------------------------------- the two sums in chalk, on the front of the floor: cut empty when it is sworn, filled when it is kept
  function tally(p) { mark(p, 'p', p.mid - 76, p.o.py, p.o.pc, p.o.crackP || 0); mark(p, 'r', p.mid + 76 - (M.max(p.o.fingers, 1) - 1) * 13 - 5, p.o.fingers, p.o.rc, p.o.crackR || 0); }
  function mark(p, side, x, n, c, cr) {
    var g = p.g, m = p.m, y0 = p.fy + 15, i, y, a, s, X, k, HH = 25, br = p.o.chalk === undefined ? 1 : p.o.chalk, w, all = M.max(n, 0); if (br <= 0.05 || p.o.dim > 0.95) return;
    for (i = 0; i < n; i++) { X = x + i * 13; a = A.mk[side][i] || 0; fill(g, m[0], X - 2, y0 - 2, 10, HH + 4); for (y = 0; y < HH; y++) { s = K.fl(y * 3 + p.v * 13, i * 9 + (side === 'p' ? 0 : 40)); k = s > 0.75 ? 1 : 0; fill(g, m[br > 0.5 ? 4 : 2], X - 1 + k, y0 + y, 1, 1); fill(g, m[br > 0.5 ? 3 : 1], X + 6 - k, y0 + y, 1, 1); } fill(g, m[3], X, y0 - 1, 6, 1); fill(g, m[4], X, y0 + HH, 6, 1); if (a > 0) line(p, X, y0, HH, a, i, side, br); }
    for (i = n; i < c; i++) { k = A.mk[side][i] || 0; for (y = 0; y < (all * 13 + 8) * k; y++) { s = K.fl(y * 2 + p.v * 17, 77 + i); if (s > 0.12) fill(g, m[6], x - 6 + y, y0 + HH - 2 - y * (HH - 5) / (all * 13 + 8) - 1, 1, s > 0.6 ? 3 : 2); } }      // one too many goes right across them
    if (cr > 0) { w = all * 13 + 10; X = x - 7; y = y0 + 8; for (i = 0; i < w * cr; i++) { y += (h(i, side === 'p' ? 1 : 2, 94) - 0.48) * 3.4; y = M.max(y0 + 1, M.min(y0 + HH - 4, y)); fill(g, m[0], X + i, y - 1, 1, 5); if (h(i, 3, 94) > 0.35) fill(g, m[5], X + i, y + 4, 1, 1); if (i % 11 === 5) for (k = 0; k < 9; k++) fill(g, m[0], X + i + k * 0.5, y + (i % 2 ? k : -k), 2, 1); } }
  }
  function line(p, X, y0, HH, a, i, side, br) { var y, s, l = side === 'p' ? 0.09 : -0.05, f; for (y = -2; y < (HH + 3) * a; y++) { s = K.fl(y * 2 + p.v * 19, i * 23 + (side === 'p' ? 3 : 60)); f = K.st(y + i * 9, 31 + p.v); if (s < 0.05) continue; fill(p.g, p.m[br > 0.6 ? (f > 0.2 ? 6 : 5) : 4], X + 1 - (y - HH / 2) * l + (h(y >> 2, i, 95) - 0.5) * 1.4 - (s > 0.8 ? 1 : 0), y0 + y, 4 - (s < 0.2 ? 2 : 0), 1); } }

  // ---------------------------------------------------------------- the judge
  function abgr(c) { var q = R.Pal.rgb[c]; return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; }
  function colours(hue) { return A.col[hue] || (A.col[hue] = ST.HUES[hue].map(abgr)); }
  function judge(p) {
    var o = p.o, r, key, q, HH = R.Engine.H, dm = o.dim || 0, hnd = o.hand || NONE; if (o.lit === 0 && !A.slit || dm >= 1) { A.on = false; return; } A.on = true;
    r = posture(o, p.Z, HH, p.fy); r[0] += p.w; r[13] += p.w; A.row = r; key = p.v + '|' + p.fy + '|' + HH + '|' + o.fingers + o.paid + (o.crackR * 20 | 0) + '|' + o.lit + '|' + (dm * 20 | 0); for (q = 0; q < 16; q++) key += ',' + (r[q] * 50 | 0);
    if (key !== A.key) { A.key = key; carve(unrow(r), { up: hnd.k || o.point || A.ow > 0.4 ? 0 : o.fingers, paid: o.paid, crack: hnd.k || A.ow > 0.4 ? 0.5 : o.crackR, lit: o.lit, dark: M.max(0, dm - 0.45) * 1.3, v: p.v }, HH, p.fy); }
    lay(p.g, colours(p.hue), false, 0); A.shade = M.max(0, M.min(1, (r[3] - 0.45) * 1.6)) * (A.sit > 0 ? 0 : 1);
  }
  function after(p) {
    var g = p.g, m = p.m, i, q; if (A.on && (p.o.dim || 0) < 0.8) g.drawImage(p.q.rubble[p.v].get(p.hue), M.round(p.mid - 65 + (A.x - 180) * 0.72), p.fy - 36);
    for (i = 0; i < A.bits.length; i++) { q = A.bits[i]; piece(g, m, p.mid + q.x, p.fy + q.y, q); }
  }
  function piece(g, m, x, y, q) { var s = q.s; if (s < 1.8) fill(g, m[q.c], x, y, 1, 1); else { fill(g, m[0], x - s / 2 - 1, y - s / 2, s + 2, s + 1); fill(g, m[q.c], x - s / 2, y - s / 2, s, s * 0.6); } }
  // what is nearer than the bodies: the same picture of the hand, laid over them at the size the lens will show it
  function over(p) {
    var g = p.g, z = 1 / p.Z, r = A.row; if (!A.on || !r || A.sit > 0.3 || r[3] < 0.3 && r[2] < -20) return; g.save(); g.translate(90 - 90 * z, p.fy - p.fy * z); g.scale(z, z); lay(g, colours(p.hue), true, 4 + (r[4] > 2 ? 30 : 0)); g.restore();
  }

  // ================================================================ from very far: the fortress on its hill, and what comes out of the roof. o.far = { u 0..1, side, row, white, bits }
  function far(p) {
    var g = p.g, m = p.m, o = p.o, q = o.far, HH = R.Engine.H, gy = M.round(HH * 0.8), v = p.v, i, n, x, y, a, b, w, e = q.open || 0; if (q.white > 0) { fill(g, m[6], 0, 0, 180, HH); if (q.white > 1) { fill(g, m[0], 0, 0, 180, HH); } return; }
    fill(g, m[0], 0, 0, 180, HH);
    for (y = 0; y < gy + 14; y++) { a = 1 - (gy - y) / 170; for (x = -12; x < 180; x += 6) { n = x + (y >> 2) * 7 % 6; b = K.st((n >> 2) + v * 7, y + (x >> 5)) * 0.42 + K.big(n * 0.7 + p.t * 8, y * 2.2 + n * 0.2, 30) * 0.9 + a * 0.95 - 0.68; if (b > 0.24) fill(g, m[b > 0.96 ? 5 : b > 0.74 ? 4 : b > 0.52 ? 3 : b > 0.38 ? 2 : 1], n, y, 6, 1); } }
    for (x = 0; x < 180; x++) { y = gy + 8 + 12 * K.big(x, 4, 33) - 26 * M.exp(-(x - 90) * (x - 90) / 1900); fill(g, m[0], x, y - 1, 1, HH);  for (b = 6; b < HH - y; b += 5) if (h(x >> 1, b, 103 + v) > 0.86) fill(g, m[2], x, y + b, 3, 1); }
    if (q.row) carve(unrow(q.row), { up: 0, paid: 0, crack: 1, v: v }, HH, gy); if (q.row && !q.crush) { g.save(); g.beginPath(); g.rect(0, 0, 180, gy + 6); g.clip(); lay(g, colours(p.hue), false, 0); g.restore(); }
    // walls and towers, black, small lights; the roof stands open where the arm comes through
    w = [[-39, 20, 8], [-31, 13, 15], [-17, 25, 7], [-10, 15, 20], [9, 31, 6], [14, 14, 13], [26, 21, 6], [32, 9, 9]]; for (i = 0; i < w.length; i++) { a = w[i]; y = gy - 14 - a[1] * (1 - (q.crush || 0) * 0.8) + (h(i, 1, 104) - 0.5) * 7 * e; x = 90 + a[0] + (a[0] < -9 ? -1 : a[0] < 9 ? 0 : 1) * e * 4; fill(g, m[0], x, y, a[2], gy + 12 - y); for (b = 0; b < a[2]; b += 4) fill(g, m[0], x + b, y - 2, 2, 2); for (b = 0; b < a[2] / 4; b++) if (h(b, i, 106) > 0.35) fill(g, m[6], x + 2 + b * 4, y + 5 + 5 * h(b, i, 108), 1, 2); }
    if (q.row && q.crush) lay(g, colours(p.hue), false, 0);
    for (i = 0; i < A.bits.length; i++) { b = A.bits[i]; piece(g, m, 90 + b.x, gy + b.y, b); }
    if (q.ring > 0) for (i = 0; i < 80; i++) { a = q.ring * 130 * (0.8 + 0.3 * h(i, 1, 107)); x = 90 + (i / 40 - 1) * a; y = gy - 2 - 26 * h(i, 2, 107 + v) * M.sin(q.ring * PI) + 6 * M.abs(i / 40 - 1); fill(g, m[i % 3 ? 5 : 3], x, y, 3 + 6 * h(i, 3, 107), 2 + 3 * h(i, 4, 107)); }
  }

  // ================================================================ the kit
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e); }
  function at(S) { return S.st ? 1 : 0; }
  function crash(S, x, v) { var k = S.kit; k.shake(4 + v * 1.4); k.punch(0.12 + 0.02 * v); k.kick(0, 4 + v); burst(x - 180, 4, 14 + v * 5, 120 + v * 24, 2 + v * 0.6); k.puff(x - 34, -120, true); k.puff(x + 34, 120, true); sfx(S.o, 'final_blow', 0.55, 1); sfx(S.o, 'big_bell', 0.36, 0.5 + v * 0.06); sfx(S.o, 'thunder', 0.6, 0.5 + v * 0.06); try { if (R.Engine.buzz) R.Engine.buzz([40 + v * 13]); } catch (e) { /* no motor */ } }
  // its own way for a moment: to(S, a row of the pose, sec, ease), back(sec)
  function to(S, r, sec, ease) { var from = A.ow > 0 ? A.ov : A.row ? A.row.slice() : r, q = { u: 0 }; if (A.ow <= 0) { A.ov = from; A.ow = 1; } else from = A.ov.slice(); A.mv = q; q.go = R.Engine.co(function* () { tw(q, 'u', 1, sec, ease || 'io'); while (q.u < 1 && A.mv === q) { A.ov = mix(from, r, q.u); yield 0.001; } if (A.mv === q) A.ov = r; }); }
  function rest(sec) { A.mv = null; tw(A, 'ow', 0, sec, 'io'); }

  B.show = function (S, n) { S.o.fingers = n; };
  B.close = function (S) { S.o.fingers = 0; S.o.paid = 0; S.o.crackR = 0; };
  B.mark = function (S, side) {
    var o = S.o, x; if (side === 'p') { o.pc++; x = -76 + (M.min(o.pc, M.max(o.py, 1)) - 1) * 13; } else { o.rc++; o.paid = M.min(o.fingers, o.rc); x = 76 - (M.max(o.fingers, 1) - M.min(o.rc, M.max(o.fingers, 1))) * 13; }
    sfx(o, 'candle_out', 2.1, 0.7); sfx(o, 'tick', side === 'p' ? 1.9 : 1.5, 0.8); sfx(o, 'step', 1.7, 0.4); chalk(x, 15, 12); if (side === 'r' && o.rc <= o.fingers) chalk((1.6 - o.rc) * -16, -A.pick * 0.6, 8);
  };
  B.point = function (S, side) { S.o.point = side || null; sfx(S.o, 'stone', 0.5, 0.6); };
  B.fall = function* (S, x, q) {
    q = q || {}; var o = S.o, n = o.hand, L = q.loss || 2; n.k = q.fist ? 2 : 1; tw(n, 'x', x, 0.45, 'io'); sfx(o, 'stone', 0.32, 0.9); burst(0, -14, 8, 60, 2); yield 0.3; sfx(o, 'stone', 0.4, 0.7); yield 0.32; sfx(o, 'silence', 1, 0.6); yield 0.3;
    sfx(o, 'whoosh_f', 0.35, 1); tw(n, 'y', 1, 0.13, 'in'); yield 0.13; if (q.hit) q.hit(); crash(S, x, L); yield 0.1; n.y = 0.94; yield 0.05; tw(n, 'y', 1, 0.08, 'in'); yield 0.35;
  };
  B.lift = function* (S, sec) { var n = S.o.hand; sfx(S.o, 'stone', 0.4, 0.8); burst(n.x - 180, 2, 7, 60, 2); tw(n, 'y', 0, sec * 0.7, 'io'); yield sec * 0.55; n.k = 0; tw(n, 'x', 180, sec * 0.45, 'io'); yield sec * 0.45; };
  B.stand = function (S) { var L = B.last, o = S.o; if (L) { o.py = L.oath.p; o.fingers = L.oath.r; o.pc = L.count.p; o.rc = L.count.r; o.paid = M.min(o.fingers, o.rc); o.crackP = L.count.p === L.oath.p ? 0 : 1; o.crackR = L.count.r === L.oath.r ? 0 : 1; } o.point = null; o.dim = 0; o.far = null; };

  B.mountain = function* (S, side) {
    var o = S.o, k = S.kit, P = S.P, V = S.V, q, c = k.cam, s1 = side === 'p', y0 = R.Engine.H < 340 ? 1 : 1.2, ph = P.hidden, vh = V.hidden;
    sfx(o, 'stone', 0.25, 1); k.shake(4); o.dust = 1; yield 0.16; P.hidden = V.hidden = true; c.zf = 1; c.zt = 1; c.hold = c.foc = 180; c.punch = 0; A.bits.length = 0; q = o.far = { row: null, open: 0, crush: 0, ring: 0, white: 0 };
    sfx(o, 'silence', 1, 1); var fr = [0, 0, 0, 0, 0], op = [0, 0.1, 0.06, 0.1, 0.2], a = row([0, -190, -60], 0, 0, 0, y0, s1 ? [1, 1, 1, 1, 1] : op, 0.3, [0, -200, -60]), b = row([0, 92, -60], s1 ? 0.1 : -0.12, 0, 0, y0, s1 ? [1, 1, 1, 1, 1] : op, 0.36, [0, -90, -60]), d = s1 ? row([0, 8, 10], 1.7, 0, 0, y0 * 1.5, [1, 1, 1, 1, 1], 0.3, [0, 0, -160]) : row([0, 14, 0], 1.5, 0, 0, y0 * 1.6, [0, 0.04, 0.04, 0.04, 0.04], 0.42, [0, 0, -160]), t, u;
    q.row = a; yield 0.2; sfx(o, 'door_burst', 0.4, 1); sfx(o, 'thunder', 0.5, 0.9); burst(0, -22, 40, 190, 5); tw(q, 'open', 1, 0.2, 'out'); k.shake(4);
    for (t = 0; t < 0.62; t += 0.016) { u = t / 0.62; u = 1 - (1 - u) * (1 - u) * (1 - u); q.row = mix(a, b, u); if (M.random() < 0.35) burst(0, -30, 1, 90, 3); yield 0.016; }
    sfx(o, 'stone', 0.3, 0.8); a = mix(b, d, -0.09); for (t = 0; t < 0.3; t += 0.016) { u = t / 0.3; q.row = mix(b, a, u * u * (3 - 2 * u)); yield 0.016; } sfx(o, 'whoosh_f', 0.25, 1);
    for (t = 0; t < 0.15; t += 0.016) { u = t / 0.15; q.row = mix(a, d, u * u); yield 0.016; } q.row = d; q.crush = 1; k.shake(9); sfx(o, 'final_blow', 0.4, 1); sfx(o, 'big_bell', 0.3, 1); burst(0, -8, 40, 260, 6); tw(q, 'ring', 1, 0.34, 'out'); yield 0.2;
    q.white = 1; yield 0.05; q.white = 2; yield 0.06; o.far = null; A.bits.length = 0; P.hidden = ph; V.hidden = vh; o.broken = 3; A.slit = 1; o.dust = 0.7; o.hand.k = s1 ? 2 : 1; A.kk = o.hand.k; A.k = 1; o.hand.y = 1; o.hand.x = A.x = (s1 ? P : V).x; crash(S, o.hand.x, 6); c.hold = null; c.zf = 0; tw(o, 'dust', 0, 2.4, 'lin');
  };

  // ================================================================ the verdict
  function flat(S, a, on) { var k = S.kit; k.halt(a); a.free = true; if (on) { k.play(a, 'slam', 0.22); a.y = 0; a.white = 50; k.blood(a.x, -6, 5, -PI / 2); } }
  function* getup(S, a, sec) { S.kit.play(a, 'rise', sec); a.y = 0; a.airborne = false; yield sec; }
  function hop(S, a, x, hh, sec) { var k = S.kit; k.play(a, 'leap', sec * 0.5); k.hop(a, x, hh, sec); a.land = 'idle'; sfx(S.o, 'step', 0.9, 0.5); }
  function pick(S, a) { return a === S.P ? -1 : 1; }

  // one finger, bent under the thumb, and let go: he goes through a pillar
  function* flick(S, a, L) {
    var o = S.o, k = S.kit, d = pick(S, a), x = (a.x - 180), n = d < 0; function r(f, w, y) { return row([x - d * w, y, -34], 0, n ? PI : 0, d * 1.5, 1, [f ? 0.15 : 0.62, 0.95, f ? 0 : 0.8, 1, 1], 0.2, [x - d * 190, -40, -110]); }
    to(S, r(0, 126, 40), 0.5); sfx(o, 'stone', 0.4, 0.8); yield 0.2; k.play(a, 'guard', 0.3, 0, 1); a.flip = d > 0; yield 0.4; sfx(o, 'silence', 1, 0.5); to(S, r(0, 132, 42), 0.24); k.cam.zf = 1.2; yield 0.3;
    to(S, r(1, 112, 38), 0.05, 'out'); sfx(o, 'whoosh_f', 0.5, 1); yield 0.05; sfx(o, 'clash', 0.4, 1); sfx(o, 'final_blow', 0.8, 0.9); a.white = 60; k.shake(5); k.punch(0.16); a.free = true; k.play(a, 'flung'); burst(x, -26, 14, 150, 4); k.hold(0.1); a.trail = 0.5; k.cam.hold = 180; k.cam.zf = 1; k.go(a, 180 + d * 74, 0.12, k.eLin); k.lift(a, -20, 0.1); yield 0.12;
    if (d > 0) o.broken = M.max(o.broken, 2); burst(d * 82, -30, 34, 190, 6); burst(d * 78, -80, 20, 120, 7); sfx(o, 'door_burst', 0.5, 1); sfx(o, 'crack', 0.5, 1); k.shake(8); k.kick(d * 8, 0); k.halt(a); k.play(a, 'slamwall', 0.3); yield 0.5; rest(0.7); k.play(a, 'tumble', 0.3); k.lift(a, 0, 0.16, k.eIn); yield 0.2; sfx(o, 'land', 0.6, 0.8); k.puff(a.x, -d * 60, true); burst(d * 70, -90, 8, 40, 5); yield 0.4; a.trail = 0; yield* getup(S, a, 0.5);
  }
  // the palm, as on a fly
  function* swat(S, a, L) {
    var k = S.kit, b = a === S.P ? S.V : S.P, d = pick(S, a), o = S.o; k.play(a, 'guard', 0.4, 0, 1); a.free = b.free = true; k.cam.hold = 180; k.cam.zf = 1; hop(S, b, b.x - d * 14, 7, 0.26); yield* B.fall(S, a.x + d * 8, { loss: L, hit: function () { flat(S, a, true); o.broken = M.max(o.broken, 1); } });
    sfx(o, 'stone', 0.5, 0.9); for (var i = 0; i < 6; i++) { o.hand.x += i & 1 ? -5 : 5; if (i % 2 === 0) k.shake(2); yield 0.07; } yield 0.12; yield* B.lift(S, 0.62); yield 0.1; yield* getup(S, a, 0.5);      // it turns once, as you do with a fly
  }
  // one finger comes down on your head and goes on going down
  function* press(S, a, L) {
    var o = S.o, k = S.kit, d = pick(S, a), x = a.x - 180, i, r = function (y, z) { return row([x - 25, y, -14], 0.1, 0, PI + 0.2, 1.05, [0.9, 0, 1, 1, 1], 0.2, [x * 0.4, 250, -120]); }; k.cam.hold = 180; k.cam.zf = 1.1; to(S, r(236), 0.5); yield 0.3; k.play(a, 'idle', 0.2); yield 0.3; to(S, r(192), 0.24, 'in'); yield 0.22; sfx(o, 'land', 0.4, 1); k.shake(3); a.free = true; k.play(a, 'press', 0.4); yield 0.1; sfx(o, 'stone', 0.4, 1);
    for (i = 0; i < 3; i++) { to(S, r(176 - i * 17), 0.16, 'in'); k.play(a, i < 2 ? 'kneel' : 'slam', 0.24); yield 0.16; sfx(o, i < 2 ? 'crack' : 'final_blow', 0.6 - i * 0.1, 0.8); burst(x, 4, 7 + i * 5, 90 + i * 50, 3); k.shake(2 + i * 2.4); yield 0.12; } a.white = 40; o.broken = M.max(o.broken, 1); yield 0.45; to(S, r(236), 0.4); yield 0.3; rest(0.6); yield* getup(S, a, 0.55);
  }
  // the fist, twice: once to throw you up, once to put you back
  function* hammer(S, a, L) {
    var o = S.o, k = S.kit, d = pick(S, a), b = a === S.P ? S.V : S.P, n = o.hand; a.free = b.free = true; k.cam.hold = 180; k.cam.zf = 1; hop(S, b, b.x - d * 13, 7, 0.26); k.play(a, 'guard', 0.4, 0, 1);
    yield* B.fall(S, a.x - d * 34, { fist: true, loss: 2, hit: function () { k.play(a, 'launch', 0.3); k.go(a, a.x + d * 13, 0.7, k.eOut); k.lift(a, -92, 0.42, k.eOut); a.white = 30; o.broken = M.max(o.broken, 1); } });
    tw(n, 'y', 0, 0.2, 'out'); tw(n, 'x', a.x, 0.2, 'io'); k.play(a, 'flung'); yield 0.24; sfx(o, 'whoosh_f', 0.3, 1); tw(n, 'y', 1, 0.12, 'in'); yield 0.05; k.lift(a, 0, 0.07, k.eIn); yield 0.07; flat(S, a, true); crash(S, a.x, L); k.hold(0.12); yield 0.55; yield* B.lift(S, 0.6); yield* getup(S, a, 0.55);
  }
  // both lied: it wipes the floor with them, there and back
  function* sweep(S, L) {
    var o = S.o, k = S.kit, P = S.P, V = S.V, q = { x: 0 }, i, d, hit; function r(x, d) { return row([x, 42, -40], 1.2, -d * 1.2, d * 0.1, 1.3, [0.15, 0.08, 0.05, 0.08, 0.1], 0.12, [x - d * 90, 20, -150]); }
    P.free = V.free = true; k.cam.hold = 180; k.cam.zf = 1; k.play(P, 'guard', 0.4, 0, 1); k.play(V, 'guard', 0.4, 0, 1); to(S, r(-104, 1), 0.5); sfx(o, 'stone', 0.3, 1); yield 0.62; to(S, r(-112, 1), 0.16); yield 0.18; o.broken = M.max(o.broken, 1);
    for (i = 0; i < 2; i++) {
      d = i ? -1 : 1; hit = [0, 0]; q.x = -112; A.mv = null; A.ow = 1; sfx(o, 'whoosh_f', 0.3, 1); sfx(o, 'stone', 0.6, 1); if (i) { to(S, r(96, -1), 0.2); yield 0.21; A.mv = null; q.x = 96; } tw(q, 'x', 22 * d, i ? 0.36 : 0.42, 'io');
      while (q.x !== 22 * d) { A.ov = r(q.x, d); [P, V].forEach(function (a, j) { var X = 180 + q.x + d * (40 + 24 * (d > 0 ? j : 1 - j)); if ((X - a.x) * d >= 0) { if (!hit[j]) { hit[j] = 1; k.halt(a); k.play(a, 'flung'); a.white = 40; a.airborne = true; sfx(o, 'hit', 0.5, 1); sfx(o, 'clash', 0.45, 0.8); k.shake(5); k.hold(0.05); burst(a.x - 180, -20, 8, 130, 3); } a.x = a.px = M.max(116, M.min(244, X)); a.y = -12 - 9 * M.abs(M.sin(q.x * 0.08 + j)); } }); if (M.random() < 0.6) burst(q.x + d * 34, 4, 1, 90, 4); yield 0.001; }
      sfx(o, i ? 'final_blow' : 'land', 0.6, 1); k.shake(5 + L * 0.4); k.kick(d * 7, 0); burst(d * 60, 0, 12 + L * 2, 150, 5); if (L >= 6 && !i) { o.broken = 2; burst(82, -60, 24, 150, 6); sfx(o, 'door_burst', 0.6, 0.8); } [P, V].forEach(function (a, j) { k.play(a, i ? 'slam' : 'tumble', 0.3); k.lift(a, 0, 0.14, k.eIn); }); yield i ? 0.4 : 0.16;
    }
    [P, V].forEach(function (a) { a.airborne = false; a.y = 0; a.land = ''; }); rest(0.7); yield 0.3; k.play(P, 'rise', 0.55); yield 0.14; k.play(V, 'rise', 0.55); yield 0.42; hop(S, V, 214, 20, 0.34); yield 0.12; if (M.abs(P.x - 146) > 12) hop(S, P, 146, 12, 0.28); yield 0.3;
  }
  B.SEAT = -38;      // V.y (or P.y) of somebody who stands or kneels in the open palm at hand.sit 1
  B.verdict = function* (S, r) {
    var o = S.o, k = S.kit, P = S.P, V = S.V, st = S.st, sc = R.Scenes.nfight, w = r.word || { p: 0, r: 0 }, was = r.was2 || B.last, i, n, L = M.max(w.p, w.r), a; if (!was || !L) return;
    S.busy = true; S.pace = null; st.breathe(false); k.halt(P); k.halt(V); P.free = V.free = true; P.trail = V.trail = 0; k.face(P); k.face(V); k.play(P, 'idle', 0.2); k.play(V, 'idle', 0.2); if (sc) sc.wide = 1; o.hand = { y: 0, x: 180, k: 0 };
    try {
      // it reads: the hall goes dark, every stroke knocks once
      k.cam.hold = 180; k.cam.zf = 1.12; k.cam.fast = 6; tw(o, 'dim', 0.55, 0.3, 'out'); sfx(o, 'silence', 1, 0.8); yield 0.22; n = M.max(was.count.p, was.count.r); for (i = 0; i < n; i++) { if (i < was.count.p) { A.mk.p[i] = 0; chalk(-74 + i * 13, 15, 4); } if (i < was.count.r) { A.mk.r[i] = 0; chalk(76 - (M.max(was.oath.r, 1) - 1 - i) * 13, 15, 4); } sfx(o, 'big_bell', 1.5 + i * 0.1, 0.35); sfx(o, 'tick', 1, 0.9); yield 0.13; }
      if (was.count.p !== was.oath.p) { o.crackP = 0; tw(o, 'crackP', 1, 0.2, 'lin'); sfx(o, 'crack', 1.1, 0.9); } if (was.count.r !== was.oath.r) { o.crackR = 0; tw(o, 'crackR', 1, 0.26, 'lin'); sfx(o, 'crack', 0.7, 1); } yield 0.36; k.cam.zf = 1;
      a = w.p > w.r ? P : V; if (w.p && w.r) yield* sweep(S, w.p + w.r); else if (L >= 8) { yield* B.mountain(S, w.r >= w.p ? 'r' : 'p'); flat(S, a, true); P.free = V.free = true; k.cam.hold = 180; k.cam.zf = 1; tw(o, 'dim', 0, 0.8, 'lin'); yield 0.7; yield* B.lift(S, 0.7); yield* getup(S, a, 0.55); }
      else if (a === V) yield* (L >= 6 ? swat : flick)(S, V, L); else yield* (L >= 6 ? hammer : press)(S, P, L);
      tw(o, 'dim', 0, 0.5, 'lin'); B.wipe(S); k.play(P, 'idle', 0.2); k.play(V, 'idle', 0.2); yield 0.3;
    } finally { P.free = V.free = false; P.hidden = V.hidden = false; P.y = V.y = 0; P.airborne = V.airborne = false; P.down = V.down = false; o.hand = { y: 0, x: 180, k: 0 }; o.far = null; o.dim = 0; o.dust = 0; if (A.ow > 0) rest(0.4); k.cam.hold = null; k.cam.zf = 0; k.dark(0); if (sc) sc.wide = 0; }
    yield* S.settle(); S.busy = false; st.breathe(true);
  };
  // a new hand: the slate is wiped, the fist closes
  B.wipe = function (S) { var o = S.o; if (o.py || o.fingers) { sfx(o, 'whoosh_s', 1.6, 0.4); chalk(-64, 15, 16); chalk(64, 15, 16); } o.py = o.pc = o.fingers = o.rc = o.paid = 0; o.crackP = o.crackR = 0; };

  // ================================================================ the room
  F.room('oath', { phrases: false, name: 'THE OATH HALL', arena: place, who: R.Rig7.BODY.oath ? 'oath' : 'r1', span: [180, 180], mid: 180, music: 'room_oath', options: function () { return { fingers: 0, paid: 0, py: 0, pc: 0, rc: 0, crackP: 0, crackR: 0, hand: { y: 0, x: 180, k: 0 }, dust: 0, chalk: 1, broken: 0, dim: 0, hush: 0, point: null, far: null, lit: undefined }; }, text: {
    says: '"I KEPT COUNT."',
    break: { act: 'YOU PUT YOUR WEIGHT ON THE STONE.', after: ['THE HAND CLOSES.', 'NOBODY COUNTS IN HERE NOW.'] },
    letup: { act: 'YOU TAKE ONE BLOW OF IT ON YOURSELF.', after: ['THE HAND LETS HIM GO.', 'HE SALUTES. IT IS NOT FOR SHOW.'] },
    betray: { act: 'YOU SWEAR HIM PEACE. THEN YOU LET GO.', after: ['HE KEPT HIS WORD.', 'YOU KEPT HIS HAND.'] } } });
  F.on('oath', {
    floors: function (L, HH) { return [M.max(130, L.y - 47), M.min(HH - 66, L.y + 36)]; },      // the chalk must be seen while you choose
    start: function (S, F0) { var o = S.o; fresh(); B.last = null; o.py = F0.oath ? F0.oath.p : 0; o.fingers = F0.oath ? F0.oath.r : 0; o.pc = F0.count ? F0.count.p : 0; o.rc = F0.count ? F0.count.r : 0; o.paid = M.min(o.rc, o.fingers); if (o.crackP) o.crackP = 0; if (S.st) R.NightSets.place(S, S.mid, 33); },
    hit: function (S, F0, r) {
      var o = S.o, w = r.was2 || { oath: F0.oath, count: F0.count }; B.last = { oath: w.oath, count: w.count, word: r.word || null }; o.py = w.oath.p; o.fingers = w.oath.r; if (r.won) { o.pc = w.count.p - (r.won === 'p' ? 1 : 0); o.rc = w.count.r - (r.won === 'r' ? 1 : 0); B.mark(S, r.won); }
      o.pc = w.count.p; o.rc = w.count.r; o.paid = M.min(o.rc, o.fingers); if (o.pc > o.py) { if (!o.crackP) { tw(o, 'crackP', 1, 0.3, 'lin'); sfx(o, 'crack', 1.1, 0.8); } } else o.crackP = 0; if (o.rc > o.fingers) { if (!o.crackR) { tw(o, 'crackR', 1, 0.3, 'lin'); sfx(o, 'crack', 0.7, 0.9); } } else o.crackR = 0;
    },
    turn: function (S, F0, r) { if (r.word) return B.verdict(S, r); }
  });

  // the upper row: both sums, his with a small stone hand
  R.NightRooms.add('oath', { top: function (g, F, y, sc, U) {
    var S = R.Soot, i, q = F.oath || { p: 0, r: 0 }, c = F.count || { p: 0, r: 0 }; R.NightRooms.row(g, F, y, sc, U);
    function sum(x, d, n, k, a) { if (!n) { U.T(g, '?', x + d * 6, y + 4, S.DUST, 'center'); return; } var bad = k > n; for (i = 0; i < n; i++) { var X = x + d * i * 6 - (d < 0 ? 4 : 0); fill(g, S.DUST, X, y + 2, 4, 10); fill(g, i < k ? (bad ? S.DUST : a) : S.INK, X + (i < k ? 0 : 1), y + (i < k ? 2 : 3), i < k ? 4 : 2, i < k ? 10 : 8); } if (bad) for (i = 0; i < n * 6 + 4; i++) fill(g, S.WHITE, (d > 0 ? x - 2 : x - n * 6 - 2) + i, y + 11 - i * 9 / (n * 6 + 4), 1, 2); }
    sum(65, 1, q.p, c.p, S.WHITE); sum(118, -1, q.p ? q.r : 0, c.r, S.WHITE); fill(g, S.DUST, 91, y + 2, 1, 10);
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
