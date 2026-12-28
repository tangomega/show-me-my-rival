// THE BLOOD MOON, the place (room id 'moon'): one bone moon, wider than the picture, a low black hill of white flowers, and nothing else.
// His body: moon_body.js. How he comes in and what he does while you think: moon_enter.js.
//
// ===== FOR WHOEVER MAKES THE MOVES =====
// Heights are free. k.hop / k.lift as high as you like: above 110 the camera goes up with the higher body by itself (S.st.rise) and the hill sinks out of the picture.
// Bodies are true pixels only down to zoom 1, so for "as far as the camera goes" there is a far view: the same two bodies, same clips, same x and y, drawn small (12 to 20 pixels)
// before the whole disc. In the far view the stage's own sparks, rings and blood have no place: use MK.flash and MK.streak, which are right in both views.
//
// S.o, the options. Set them, the place draws them, and what can move moves by itself:
//   sign   'S' | 'G' | 'F' | ''     the scar across the moon: what it shows now. A new one opens in half a second
//   cut    [{ k: 'S', side: 'p' | 'r' }, ...]   slabs cut off the moon, oldest first, up to five; none of them reaches the scar. 'p' yours: bone edge, left and above. 'r' his: blood edge, on the right. MK.slice does it for you
//   it follows whoever leaps up into the sky, so he stays black before white
//   the disc hangs a third of a picture off the middle, behind him: MK.disc = [column, row, radius] as it is now
//   tall   0..1    how tall he is (three moons: 1). He grows there in half a second. -1 is exactly your size
//   size   1       radius of the moon, 1 = wider than the picture.   high 0    pixels it stands higher.   Both are eased
//   line   null | { a: degrees, off: pixels from the middle, k: 0..1 how far the cut has run, gap: pixels the halves have slipped }     one cut straight across the moon (MK.line)
//   whole  true    from now on no slab comes off: the last blow cuts the moon itself (MK.line)
//   cloud  0..1    torn black clouds pass before the moon; 1 leaves a few rents.   Eased
//   side   1 | -1  which way the disc hangs; left out, it follows him
//   hush   0..1    the scar fades out (it always does far out: two specks need a clean moon)
//   mown   [[x0, x1], ...]      flowers cut down there, for good.   torn  [{ x, w }]   turf ripped open.   both: world x
//   far    0..1    0 as always .. 1 the whole disc and two specks. Eased by MK.far; farX = the world x in the middle
//   ties   true    the shadows are tied to their boots by threads.   shade 1   how long the shadows are (0 none)   wind 0.25   which way the flowers lean (-1..1)
// MK = R.MoonKit. x, y: world, y negative = up. a: a body (S.P, S.V). Generators are called with yield*:
//   *MK.leap(S, a, x, h, sec, q)    no weight: off the ground at once, long in the air, down in the last eighth. q: { up, air, land: clips, y1: height to end at (then he stays up there), loud }
//   *MK.meet(S, h, sec, gap)        both up to height h, face to face, gap (34) apart. They hang there. End it with MK.down
//   *MK.down(S, a, x, sec, clip)    from wherever he is straight down, landing at once
//   *MK.far(S, f, sec, x)           the camera goes out (f 1) or comes in (f 0). S.o.far = 1 and MK.jumpFar(S, 1, x) = there at once, a cut
//   MK.close(S, x, y, zoom)         a cut near, to two bodies that are up at height y. Back out with MK.jumpFar
//   MK.touch(S, x, force, petals)   a landing in the flowers: they lie down round x and get up again.   MK.gust(S, v)  one breath of wind over the hill, v -3..3
//   MK.scatter(S, x, y, n, dir, v)  n white petals from there; dir radians or null for all ways, v units a second
//   MK.mow(S, x0, x1, dir)          the flowers between are cut and fly.   MK.tear(S, x, w)  the turf breaks open
//   MK.slice(S, side, k)            the shown scar is cut out: a straight slab comes off the moon and hangs there.   *MK.line(S, a, off, sec, gap)  the cut across, then the halves slip
//   MK.flash(S, x, y, r)            steel on steel, a torn star, 0.12 s.   MK.streak(S, x0, y0, x1, y1, side, w)  a cut in the air; side 'r' blood, else ink with a bone core
//   MK.at(x, y)                     -> [column, row] where that point of the world is in the picture now (for things of your own in S.fx.back / front)
//   MK.speck(g, a, column, row, s)  one body drawn small at s (0.2 .. 1) of its size, if you want one somewhere else
// In the far view a body is seen before the disc between y -80 and -600 and within 280 of farX; above y -620 it stands black before black. Near, a leap of 60 to 200 stays before the moon.
// Do not: draw behind the bodies in white (the moon is white); set S.st.rise; hide the bodies yourself in the far view (it does that; a.gone = true hides one there).
(function (R) {
  'use strict';
  if (!R.Fort || !R.Grit || !R.Grit.place) return;
  var M = Math, PI = M.PI, RAD = PI / 180, F = R.Fort, G = R.Grit, KT = G.kit, P7 = R.Pal.R7, INK = KT.INK, W = 180, RAD0 = 106, h = KT.h, st = KT.st, fl = KT.fl, cl = KT.cl, md = KT.md, ROOM = null, MK = R.MoonKit = {};

  // ================================================================ the moon's own face, made once: 320 x 320 tones for the disc, and the three scars
  var TN = 320, TEX = null, SG = {}, SN = 128;
  // Quiet on purpose: two bodies and one black sign have to be found on it. Four great rings with low walls, one dry sea, two old cracks; no black, and dark tones only where the ball turns away
  function face() {
    var i, x, y, u, v, r, t, q, d, e, a, n, cr = [[0.5, -0.46, 0.27], [-0.6, 0.3, 0.24], [0.42, 0.62, 0.2], [-0.34, -0.7, 0.13], [0.86, 0.12, 0.1], [-0.16, 0.74, 0.07], [-0.88, -0.2, 0.06], [0.08, -0.86, 0.05]], sc = [[-0.72, -0.4, 1.9, 0.42, 0.5], [0.74, 0.34, 2.3, 0.36, -0.6]]; TEX = new Uint8Array(TN * TN);
    for (y = 0; y < TN; y++) for (x = 0; x < TN; x++) {
      u = (x + 0.5) / TN * 2 - 1; v = (y + 0.5) / TN * 2 - 1; r = u * u + v * v; if (r > 1.06) continue; t = 5;
      q = KT.big(u * 100 + 300, v * 100 + 300, 46) * 0.74 + KT.big(u * 100 + 900, v * 100 + 40, 17) * 0.26 + (fl(x, y) - 0.5) * 0.06 + M.max(0, r - 0.3) * 0.12; if (q > 0.6) t = 4;                      // the dry sea: one tone deeper, never behind the sign
      for (i = 0; i < sc.length; i++) { q = sc[i]; d = (u - q[0]) * M.cos(q[2]) + (v - q[1]) * M.sin(q[2]); e = -(u - q[0]) * M.sin(q[2]) + (v - q[1]) * M.cos(q[2]) + q[4] * d * d; if (M.abs(d) < q[3] && M.abs(e) < 0.004 + 0.006 * fl(x, y)) t = 3; else if (M.abs(d) < q[3] && e > 0 && e < 0.02) t = 6; }
      for (i = 0; i < cr.length; i++) {                         // a ring cut with a knife: its far wall white, its near wall in half shade
        q = cr[i]; d = M.hypot(u - q[0], v - q[1]); if (d > q[2] * 1.2) continue; e = d / q[2] + (fl(x * 2, y * 2 + i * 9) - 0.5) * (q[2] > 0.09 ? 0.12 : 0.3); a = d > 0 ? ((u - q[0]) * -0.62 + (v - q[1]) * -0.78) / d : 0;
        if (e > 1.1) continue; if (e > 0.93) t = a < 0.2 ? 6 : t; else if (e > 0.8) t = a > 0.35 ? 3 : a > -0.2 ? 4 : t; else t = a > 0.55 && e > 0.62 ? 4 : 5; break;
      }
      a = u * 0.8 - v * 0.3; if (r > 0.72 && a > 0.66 + (fl(x, y) - 0.5) * 0.2) t = M.max(2, t - 1); if (r > 0.88 && a > 0.78 + (fl(x, y) - 0.5) * 0.16) t = M.max(2, t - 1);                            // it is a ball: one flank lies in shade
      TEX[y * TN + x] = t;
    }
    // the scars, as distances: 128 is the edge, more is deeper in
    function seg(x, y, ax, ay, bx, by, w0, w1) { var dx = bx - ax, dy = by - ay, t0 = cl(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)); return w0 + (w1 - w0) * t0 - M.hypot(x - ax - dx * t0, y - ay - dy * t0); }
    var SH = { S: function (x, y) { return M.max(seg(x, y, -0.5, 0.5, 0.86, -0.86, 0.1, 0.02), seg(x, y, -0.62, 0.02, -0.02, 0.62, 0.05, 0.05), seg(x, y, -0.46, 0.46, -0.84, 0.84, 0.05, 0.09)); },
      G: function (x, y) { var ax = M.abs(x), w = y < 0 ? 0.62 : 0.62 * M.sqrt(M.max(0, 1 - M.pow(y / 0.86, 1.7))), i = M.min(w - ax, y + 0.72, 0.9 - y); return M.max(M.min(i, 0.13 - i) * 1.1, seg(x, y, 0, -0.6, 0, 0.6, 0.06, 0.03)); },
      F: function (x, y) { return M.min(0.8 - M.hypot(x + 0.04, y), M.hypot(x - 0.3, y + 0.1) - 0.62) * 0.8; } };
    for (n in SH) { SG[n] = new Uint8Array(SN * SN); for (y = 0; y < SN; y++) for (x = 0; x < SN; x++) SG[n][y * SN + x] = M.round(cl(128 + SH[n]((x + 0.5) / SN * 2 - 1, (y + 0.5) / SN * 2 - 1) * 900, 0, 255)); }
  }

  // ================================================================ the moon as it is now: painted pixel by pixel, so it can be cut, turned, slipped and any size
  // The pieces: straight cuts, as a sword makes them. Each slab stands off a little way in the sky and hangs there: at the end the moon is a cut stone. [direction, how far from the middle] of each side's first, second, third
  var CV = null, CG = null, IMG = null, U32 = null, IDX = null, KEY = '', HK = -1, CH = 0, LUT = [], SLOT = { p: [[-152, 0.73], [-104, 0.74], [166, 0.75], [-60, 0.8], [-180, 0.8]], r: [[-38, 0.62], [2, 0.6], [-76, 0.77], [-20, 0.8], [30, 0.8]] };
  function abgr(c) { var q = R.Pal.rgb[c]; return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; }
  function lut(hue) { if (!LUT[hue]) { LUT[hue] = new Uint32Array(12); KT.HUES[hue].forEach(function (c, i) { LUT[hue][i + 1] = abgr(c); }); LUT[hue][8] = abgr(P7.cloth[3]); LUT[hue][9] = abgr(P7.cloth[1]); LUT[hue][10] = abgr(P7.cloth[4]); } return LUT[hue]; }
  var CS = [];                                                      // the slices, ready for the brush
  function slices(o, t) {
    var n = { p: 0, r: 0 }, i, q, a, z, k; CS.length = 0; for (i = 0; o.cut && i < o.cut.length && i < 5; i++) {
      q = o.cut[i]; z = q.side === 'r' ? 'r' : 'p'; a = SLOT[z][n[z]++]; if (q.t0 === undefined || q.t0 > t) q.t0 = q.old ? t - 9 : t; k = t - q.t0; z = (i & 1 ? -1 : 1) * 0.055 * cl((k - 0.12) / 1.1);
      CS.push({ ct: a[1], c: M.cos(a[0] * RAD), s: M.sin(a[0] * RAD), him: q.side === 'r', run: cl(k / 0.09), off: k < 0.12 ? 0 : M.round(12 * (1 - M.pow(1 - cl((k - 0.12) / 0.6), 3)) + 3 * cl(k / 6)), rc: M.cos(z), rs: M.sin(z), k: k < 1.5 ? M.floor(k * 30) : 99, t: k });
    }
  }
  MK.wide = function (L, r) { return L && !(L.k < 1) ? (L.gap || 0) * 0.42 * r / RAD0 : 0; };      // half of how far the two halves stand apart
  // Blows run through it. MK.jolt(S, x, y, v, d): a ring goes out over its face from there, the whole disc jumps d's way and swells for a moment. A dash does not wipe it out either: its own face smears (A.rk)
  MK.jolt = function (S, x, y, v, d) { A.j = { t: 0, v: v || 1, d: d || 0, x: x, y: y }; };
  function moon(p, cx, cy, r) {
    var g = p.g, o = p.o, H = M.min(R.Engine.H, 480), v = p.v, key, i, x, y, dx, dy, d2, u, w, q, c, tn, a = A.turn, ca, sa, r2, y0, y1, h0, x0, x1, o0, S = G.stroke, FL = G.flake, sg, sk, k = TN / 2 / r, L = o.line, la, lb, ld, lk, lw, lg, W1 = A.j, wx, wy, wr, wa, rk = A.rk > 0.15 ? M.round(5 + 24 * A.rk) : 0, ru = A.ru, ed, out, k2, lo = 0, jx = v * 37, jy = v * 53, f, s, X, Y, au, av, kk, cd = A.cloud, cdx, thr, edge, ss;
    if (!CV) { CV = document.createElement('canvas'); CG = CV.getContext('2d'); }
    if (CV.height !== H) { CV.width = W; CV.height = H; IMG = CG.createImageData(W, H); U32 = new Uint32Array(IMG.data.buffer); IDX = new Uint8Array(W * H); KEY = ''; }
    slices(o, p.t); f = A.sg; key = [cx, cy, r, v, f.now, M.round(f.k * 40), M.round(f.old * 40), M.round(A.sgX * 50), M.round(A.hush * 20), CS.map(function (q) { return [q.k, q.off]; }).join(), rk, L ? [L.a, L.off, L.k, L.gap].join() : '', M.round(cd * 50), W1 || rk || cd > 0.02 ? p.t : 0].join('|');
    if (key !== KEY) {
      KEY = key; HK = -1; IDX.fill(0); ca = M.cos(a); sa = M.sin(a); y0 = M.max(0, M.floor(cy - r - 28)); y1 = M.min(H - 1, M.ceil(cy + r + 28)); cdx = M.floor(p.t * 14);
      if (L) { la = M.cos(L.a * RAD); lb = M.sin(L.a * RAD); ld = L.off || 0; lk = (L.k === undefined ? 1 : L.k); lg = lk >= 1 ? L.gap || 0 : 0; lo = MK.wide(L, r); }
      sg = SG[f.now] || SG[f.was]; sk = (SG[f.now] ? f.k : f.old) * cl(1 - FV.f * 2) * (1 - A.hush); ss = SN / 2 / (0.46 * r); if (W1) { au = MK.at(W1.x, W1.y); wx = au[0]; wy = au[1]; wr = W1.t * 430; wa = 6.5 * W1.v * (1 - W1.t / 0.5); }
      for (y = y0; y <= y1; y++) {
        dy = y - cy; h0 = CS.length ? r + 28 : r + 12; h0 = h0 * h0 - dy * dy; if (h0 <= 0 && !CS.length) continue; h0 = M.sqrt(M.max(h0, 0)); x0 = M.max(0, M.floor(cx - h0 - (W1 ? 20 : 0))); x1 = M.min(W - 1, M.ceil(cx + h0 + (W1 ? 20 : 0)));
        for (x = x0, o0 = y * W + x0; x <= x1; x++, o0++) {
          X = x - cx; Y = dy; q = (((Y | 0) + jy + 512) & 127) * 128 + (((X | 0) + jx + 512) & 127); s = S[q]; f = FL[q]; tn = -1; c = 0; ed = 0; out = 0;
          if (W1) { u = x - wx; w = y - wy; au = M.sqrt(u * u + w * w) + 0.01; q = wr * (0.93 + 0.0011 * S[(((M.atan2(w, u) * 20 | 0) + 512 & 127) * 128) + 40]) + (f - 128) * 0.05; av = 1 - M.abs(au - q) / 15; if (av > 0) { av *= wa; X -= u / au * av; Y -= w / au * av; out = s < 70 ? 0 : au < q ? av > 2.2 && f > 90 ? 1 : 0 : av > 2 + f * 0.012 ? 2 : 0; } }
          if (L && lk > 0) {                                       // one cut, all the way: beyond it the moon has slipped
            u = -lb * X + la * Y - ld; w = la * X + lb * Y; lw = 1.6 + f / 150 + lo; if (w < (lk * 2 - 1) * (r + 14)) { if (M.abs(u) < lw && X * X + Y * Y < (r + 10) * (r + 10)) { IDX[o0] = 1; continue; } if (M.abs(u) < lw + 1.4 && f > 60) c = 7; if (u > 0) { X -= la * lg - lb * lo; Y -= lb * lg + la * lo; } else { X -= lb * lo; Y += la * lo; } }
          }
          if (CS.length) {                                         // is it still on the moon, or on one of the slabs, or in a gap
            for (i = 0, kk = null; i < CS.length; i++) { q = CS[i]; au = q.c * X + q.s * Y - r * q.ct; if (q.run < 1) { av = -q.s * X + q.c * Y; if (M.abs(au) < 2.2 && av < (q.run * 2 - 1) * r) { tn = 0; break; } if (M.abs(au) < 4 && av < (q.run * 2 - 1) * r) c = 7; continue; } if (au > -(q.off > 1 ? 0 : 1)) { kk = q; break; } if (au > -2.4 - (f > 170 ? 1 : 0)) ed = q.him ? (f < 60 ? 9 : 8) : 7; }
            if (tn === 0) { if (X * X + Y * Y < (r + 8) * (r + 8)) IDX[o0] = 1; continue; }
            if (kk) {
              ed = 0; for (i = 0, tn = -2; i < CS.length; i++) {
                q = CS[i]; if (q.run < 1) continue; au = X - q.c * (q.off + r * 0.86); av = Y - q.s * (q.off + r * 0.86); u = au * q.rc + av * q.rs + q.c * r * 0.86; w = av * q.rc - au * q.rs + q.s * r * 0.86; if (u * u + w * w > r * r) continue; au = q.c * u + q.s * w - r * q.ct; if (au < 0) continue;
                for (av = 0, k2 = 0; k2 < i; k2++) if (CS[k2].c * u + CS[k2].s * w > r * CS[k2].ct) av = 1; if (av) continue; X = u; Y = w; tn = -1; if (au < 2.2 + (f > 190 ? 1 : 0)) ed = q.him ? (f < 60 ? 9 : 8) : 7; break;
              }
              if (tn === -2) { if (f > 251 && s > 128 && X * X + Y * Y < (r + 14) * (r + 14)) IDX[o0] = 4; continue; }
            }
          }
          d2 = X * X + Y * Y; thr = r + (f - 170) * 0.02 + (S[((Y * 3 | 0) + 512 & 127) * 128 + ((X * 3 | 0) + 512 & 127)] - 128) * 0.012;
          if (d2 > thr * thr) { if (d2 < (r + 9) * (r + 9) && f > 244 && s > 110) IDX[o0] = 4; continue; }      // torn, and a few flakes of it just outside
          if (rk) { if (ru) Y -= KT.md((Y | 0) + FL[(((X | 0) + 512 & 127) * 128)] , rk); else X -= KT.md((X | 0) + FL[(((Y | 0) + 512 & 127) * 128)], rk); s = FL[ru ? ((X | 0) + jx + 512 & 127) * 128 + ((Y / 9 | 0) + 512 & 127) : ((Y | 0) + jy + 512 & 127) * 128 + ((X / 9 | 0) + 512 & 127)]; }
          u = X * ca - Y * sa; w = X * sa + Y * ca; i = (((w * k + TN / 2) | 0) * TN + ((u * k + TN / 2) | 0)); tn = TEX[i] || 4;
          if (s > 234) tn = M.max(2, tn - 1); else if (s < 22) tn = tn < 5 ? tn + 1 : 6; if (d2 > (r - 3) * (r - 3) && f > 90) tn = 6;
          if (sg && sk > 0.01) {                                   // the scar it shows. It opens from one end to the other
            u = (X - r * A.sgX) * ss + SN / 2 + 0.5; w = (Y + r * A.sgY) * ss + SN / 2; if (u > 1 && w > 1 && u < SN - 2 && w < SN - 2) { i = sg[(w | 0) * SN + (u | 0)] - (1 - cl(sk * 2.4 - (u + SN - w) / SN * 0.7)) * 128 + (f - 128) * 0.22; if (i > 142) tn = s > 214 && i < 190 ? 1 : 0; else if (i > 122) tn = f > 120 ? 2 : 0; else if (i > 98) tn = 6; }
          }
          if (out) tn = out === 1 ? M.max(tn ? 3 : 0, tn - 1) : 6; if (c) tn = c - 1;
          if (cd > 0.02) { u = KT.big(x + cdx + 900, y * 3.4 + 200, 46) * 0.66 + KT.big(x + cdx * 1.7 + 300, y * 4 + 700, 15) * 0.34 + (s - 128) * 0.0011; w = 1 - cd * 0.72 + cl((y - cy) / r - 0.05) * 0.5; if (u > w) tn = 0; else if (u > w - 0.05) tn = s > 120 ? 1 : 2; else if (u > w - 0.08) tn = M.min(tn, 3); }
          IDX[o0] = ed && tn > 0 ? ed : tn + 1;
        }
      }
      CH = M.min(H, y1 + 1);
    }
    if (HK !== p.hue) { HK = p.hue; q = lut(p.hue); for (i = 0; i < CH * W; i++) U32[i] = q[IDX[i]]; for (; i < H * W; i++) U32[i] = 0; CG.putImageData(IMG, 0, 0); }
    g.drawImage(CV, 0, 0);
  }

  // ================================================================ the hill
  var FLW = [], BLADES = [], PET = [], FXS = [], PN = 0;
  (function () {
    var i, x, z; for (i = 0; i < 250; i++) { z = M.pow(h(i, 1, 61), 1.5); x = -40 + h(i, 2, 61) * 440; if (h(M.floor(x / 26), 3, 61) < 0.16 && z < 0.5) continue; FLW.push({ x: x, z: z, y: 3 + z * 96, s: z < 0.05 ? 0 : z < 0.24 ? 1 : 2, H: 5 + h(i, 4, 61) * 5 + z * 9, ph: h(i, 5, 61) * 6.28, b: 0, v: 0, k: i }); }
    for (i = 0; i < 34; i++) FLW.push({ x: -36 + i * 13 + h(i, 6, 61) * 9, z: 0, y: 0, s: 3, H: 6 + h(i, 7, 61) * 8, ph: i * 1.7, b: 0, v: 0, k: 300 + i });      // on the crest: black before the moon, a white head on each
    FLW.sort(function (a, b) { return a.y - b.y; }); for (i = 0; i < 230; i++) BLADES.push({ x: -44 + i * 1.95 + h(i, 8, 61) * 2, H: 1 + h(i, 9, 61) * h(i, 10, 61) * 7, k: i });
  })();
  function mown(o, x) { var i, q = o.mown; for (i = 0; q && i < q.length; i++) if (x > q[i][0] && x < q[i][1]) return true; return false; }
  function ripped(o, x) { var i, q = o.torn, d, m = 0; for (i = 0; q && i < q.length; i++) { d = 1 - M.abs(x - q[i].x) / (q[i].w || 14); if (d > m) m = d; } return m; }
  function crest(x) { return M.sin(x * 0.043) * 1.3 + M.sin(x * 0.12 + 1) * 0.9 - 0.6 + (x < 34 ? (34 - x) * (34 - x) * 0.012 : x > 326 ? (x - 326) * (x - 326) * 0.012 : 0); }
  var HEAD = [['11'], ['1.1', '.2.', '1.1'], ['.1.1.', '12121', '.121.', '..1..'], ['1.1', '111', '.2.']], HEAD2 = [['1'], ['.1.', '121', '.1.'], ['1..1.', '.1211', '1121.', '..1..'], ['.1.', '111', '.1.']];
  var HEAD3 = [['.', '1'], ['11.', '.21', '1..'], ['..1..', '11211', '.121.', '.1.1.'], ['1..', '111', '.21']], HS = [HEAD, HEAD2, HEAD3];
  function rect(g, x, y, w, q) { g.fillRect(M.round(x), M.round(y), w, q); }
  function flower(p, f, sx, sy, hi, lo, stem) {
    var g = p.g, b = f.b, H = f.H * (1 - M.min(0.72, M.abs(b) * 0.07)), i, u, x, y, l = HS[(p.v + f.k) % 3][f.s], r, c, w, X; if (H < 2) H = 2;
    g.fillStyle = stem; for (i = 0; i < H; i++) { u = i / H; rect(g, sx + b * u * u, sy - i, f.s === 2 ? 1 + (i & 1) * (u < 0.3 ? 1 : 0) : 1, 1); } x = M.round(sx + b); y = M.round(sy - H); w = l[0].length >> 1;
    if (f.s === 2) { g.fillStyle = stem; rect(g, x - w, y - 1, 6, 1); }
    for (r = 0; r < l.length; r++) for (c = 0; c < l[r].length; c++) { X = l[r].charAt(c); if (X === '.') continue; g.fillStyle = X === '1' ? hi : lo; g.fillRect(x - w + c, y - l.length + 1 + r, 1, 1); }
  }
  // Shadows. The light is behind them, so they come down the hill towards you: the body itself, upside down, long, in ink. Only the flowers show it: in it they are not lit
  function slant(a) { return (a.x - 180) * 0.0022; }
  function shadeAt(a) { return M.min(46, -a.y * 0.22); }
  function shadow(p, a, him) {
    var o = p.o, k = o.shade === undefined ? 1 : o.shade, g = p.g, L; if (!a || a.hidden || a.gone || !a.def || !a.def.hd || k < 0.05) return; L = k * (him ? 1.25 + 0.5 * M.max(0, R.MoonBody ? R.MoonBody.tall : 0) : 1.15);
    g.save(); g.translate(M.round(a.x - p.cx), p.fy + 2 + M.round(shadeAt(a))); g.transform(1, 0, -slant(a) * 60 * L / 60 - 0.0001 + (him ? -0.42 : 0.42) * 0.7, -L, 0, 0); try { R.Art.live7(g, a, 0, 0, p.t0, 1, INK); } catch (e) { /* the place is shown before the bodies are there */ } g.restore();
  }
  function shaded(p, x, y) {                                       // does this flower stand in one of the two?
    var S = MK.S, i, a, L, v, u, k = p.o.shade === undefined ? 1 : p.o.shade; if (!S || k < 0.05) return false;
    for (i = 0; i < 2; i++) { a = i ? S.V : S.P; if (a.hidden || a.gone) continue; L = k * (i ? 72 + 40 * M.max(0, R.MoonBody ? R.MoonBody.tall : 0) : 42); v = (y - 2 - shadeAt(a)) / L; if (v < 0 || v > 1) continue; u = x - a.x - (y - shadeAt(a)) * (slant(a) + (i ? 0.29 : -0.29)); if (M.abs(u) < (v < 0.3 ? 6 : v < 0.75 ? 9 : 6)) return true; }
    return false;
  }
  function ties(p, a, him) {                                       // the threads from his boots to the shadow that has to stay below
    var g = p.g, y = -a.y, i, j, n, x0, y0, x1, y1, u, w; if (a.hidden || a.gone || y < 3 || y > 170 || p.o.ties === false) return; n = him ? 3 : 2; g.fillStyle = R.Pal.hex[INK];
    for (j = 0; j < n; j++) { x0 = a.x - p.cx + (j - 1) * 4 * (him ? 1.3 : 1); y0 = p.fy + a.y - 1; x1 = a.x - p.cx + (j - 1) * 2; y1 = p.fy + 2; for (i = 0; i < y; i++) { u = i / y; w = M.sin(u * PI) * (M.sin(p.t * 3 + j * 2 + u * 4) * 3 + (a.vx || 0) * -0.05); if (h(i + (p.v * 7), j, 66) < (y - 60) / 130) continue; rect(g, x0 + (x1 - x0) * u + w, y0 + (y1 - y0) * u, u > 0.8 && j === 1 ? 2 : 1, 1); } }
  }

  // ================================================================ the far view
  var FV = { f: 0, x: 180, hold: undefined, hid: false };
  function scaleOf(f) { return 1 - 0.78 * f; }
  MK.at = function (x, y) { var f = FV.f, s = scaleOf(f), p = MK.view || { cx: x - 90, fy: 240 }, d = f > 0 ? f * cl((x - FV.x) * (x - FV.x) / 26000, 0, 1.7) * 60 : 0; return [(FV.x - p.cx) * (1 - f) + 90 * f + (x - FV.x) * s, p.fy + (y + d) * s]; };
  function dot(g, c, x, y, w, q) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x), M.round(y), w || 1, q || w || 1); }
  function ln(g, c, x0, y0, x1, y1, w) { var dx = x1 - x0, dy = y1 - y0, n = M.max(1, M.ceil(M.max(M.abs(dx), M.abs(dy)))), i; g.fillStyle = R.Pal.hex[c]; for (i = 0; i <= n; i++) g.fillRect(M.round(x0 + dx * i / n - (w - 1) / 2), M.round(y0 + dy * i / n - (w - 1) / 2), w, w); }
  // one body, small: its own bones and its own cloth, with a brush of one or two pixels
  MK.speck = function (g, a, X, Y, s) {
    var RG = R.Rig7, q, B, K, d = a.flip ? -1 : 1, him = a.who !== 'ash7', i, j, c, x, y, x0, x1, l0, l1, ly, w = s > 0.6 ? 3 : s > 0.36 ? 2 : 1, u = 0.10 * (1 - s) + s, HOOD, n; if (!RG || !a.def || !a.def.hd) return; try { RG.advance(a, MK.t0); } catch (e) { return; }
    q = RG.stateOf(a); B = RG.BODY[a.who]; K = RG.solve(q.tallP && him ? q.tallP : q.P, B); HOOD = him ? INK : P7.wood[3]; function px(k) { return X + d * k[0] * u; } function py(k) { return Y - k[1] * u; }
    function bone(p0, p1, c0, w0) { ln(g, c0, px(p0), py(p0), px(p1), py(p1), w0); }
    c = q.cloth.filter(function (z) { return z.q.id === 'scarf'; })[0]; if (c) { for (i = 1; i < c.N; i++) ln(g, P7.cloth[i > 6 ? 4 : 3], X + (c.x[i - 1] - a.x) * u, Y - (c.y[i - 1] + a.y) * u, X + (c.x[i] - a.x) * u, Y - (c.y[i] + a.y) * u, w > 1 ? 2 : 1); if (w === 1) dot(g, P7.cloth[4], X + (c.x[3] - a.x) * u, Y - (c.y[3] + a.y) * u, 2); }
    bone(K.hipF, K.knF, INK, w); bone(K.knF, K.ftF, INK, w); bone(K.hipN, K.kn, INK, w); bone(K.kn, K.ft, INK, w); bone(K.shF, K.elF, INK, w); bone(K.elF, K.handF, INK, w); bone(K.neck, K.hip, INK, M.max(2, M.round(9 * u)));
    c = q.cloth[0]; l0 = null; for (i = 1; i < c.N; i++) {        // the cloak: from one row of knots to the next
      x0 = 1e9; x1 = -1e9; y = 0; for (j = 0; j < c.C; j++) { x = X + (c.x[i * c.C + j] - a.x) * u; if (x < x0) x0 = x; if (x > x1) x1 = x; y += Y - (c.y[i * c.C + j] + a.y) * u; } y /= c.C; x = (x0 + x1) / 2; n = 0.5 + 0.55 * i / (c.N - 1); x0 = x + (x0 - x) * n; x1 = x + (x1 - x) * n;
      if (l0 !== null) { n = M.max(1, M.ceil(M.abs(y - ly))); g.fillStyle = R.Pal.hex[!him && i === 3 ? P7.wood[2] : INK]; for (j = 0; j <= n; j++) g.fillRect(M.round(l0 + (x0 - l0) * j / n), M.round(ly + (y - ly) * j / n), M.max(1, M.round(l1 - l0 + (x1 - x0 - l1 + l0) * j / n)), 1); } l0 = x0; l1 = x1; ly = y;
    }
    bone(K.sh, K.el, INK, w); bone(K.el, K.hand, INK, w); x0 = px(K.grip); y = py(K.grip); ln(g, INK, x0, y + (w > 1 ? 1 : 0), X + d * K.tip[0] * u, Y - K.tip[1] * u + (w > 1 ? 1 : 0), w); if (w > 1) ln(g, P7.bone[5], x0, y, X + d * K.tip[0] * u, Y - K.tip[1] * u, 1);
    x = M.round(px(K.head)); y = M.round(py(K.head)); n = M.max(3, M.round(11 * u)); i = n >> 1;      // the head: a hood that runs out behind into its point, and in it his mask or your dark
    for (j = 0; j < n; j++) { l0 = M.max(1, M.round(n * (j < n * 0.3 ? 0.5 + j / n * 1.4 : 1))); dot(g, INK, x - (l0 >> 1) - 1, y - i + j - 1, l0 + 2, 3); } for (j = 0; j < n; j++) { l0 = M.max(1, M.round(n * (j < n * 0.3 ? 0.5 + j / n * 1.4 : 1))); dot(g, HOOD, x - (l0 >> 1), y - i + j, l0, 1); }
    ln(g, HOOD, x - d * i, y - i + 1, x - d * (i + M.max(2, 7 * u)), y + M.round(2 * u), M.max(1, M.round(3 * u)));
    i = M.max(2, M.round(5.4 * u)); j = M.max(2, M.round(7 * u)); dot(g, him ? P7.bone[5] : INK, him ? x + (d > 0 ? 0 : 1 - i) : x + (d > 0 ? 0 : 1 - i), y - (j >> 1) + 1, i, j); if (him && s > 0.42) dot(g, INK, x + (d > 0 ? 1 : 0 - i + 2), y, i - 1, 1); if (!him && s > 0.42) dot(g, P7.bone[3], x + (d > 0 ? 1 : 1 - i), y + 1, i - 1, 2);
  };

  // ================================================================ what goes on by itself
  var A = { side: 1, hush: 0, sgX: -0.3, turn: 0, cloud: 0, size: 1, high: 0, sgY: 0.24, sg: { now: '', was: '', k: 0, old: 0 }, gust: 0, wind: 0.25, lt: -1, yp: 0, yv: 0, j: null, rk: 0, ru: false, fol: 0 };
  function fresh() { A.side = 1; A.hush = 0; A.turn = 0; A.cloud = 0; A.size = 1; A.high = 0; A.sg = { now: '', was: '', k: 0, old: 0 }; A.gust = 0; A.j = null; A.rk = A.fol = 0; PET.length = 0; FXS.length = 0; FV.f = 0; FV.hid = false; FV.hold = undefined; FLW.forEach(function (f) { f.b = f.v = 0; }); KEY = ''; if (R.MoonBody) { R.MoonBody.tall = 0; R.MoonBody.hover = 0; } }
  function step(p) {
    var o = p.o, S = MK.S, dt = p.t - A.lt, i, j, f, a, d, w, q, c, B = R.MoonBody, n; if (dt === 0) return; if (!(dt > 0) || dt > 0.5) dt = 0.016; A.lt = p.t; dt = M.min(dt, 0.05); function to(v, t, r) { return v + (t - v) * M.min(1, dt * r); }
    if (A.j && (A.j.t += dt) > 0.5) A.j = null; A.rk = M.max(0, A.rk - dt * 7);
    A.turn += dt * 0.0025; A.hush = to(A.hush, o.hush || 0, 12); if (A.hush < 0.02) A.hush = 0; A.cloud = to(A.cloud, o.cloud || 0, 1.4); A.size = to(A.size, o.size === undefined ? 1 : o.size, 2.4); A.high = to(A.high, o.high || 0, 2.4); A.wind = to(A.wind, o.wind === undefined ? 0.25 : o.wind, 1.5); A.gust *= 1 - M.min(1, dt * 1.6);
    q = A.sg; if ((o.sign || '') !== q.now) { q.was = q.now; q.old = q.k; q.now = o.sign || ''; q.k = 0; } if (q.now) q.k = R.Sign && R.Sign.shows(0.5) ? M.max(0, q.k - dt * 12) : M.min(1, q.k + dt * 2); q.old = M.max(0, q.old - dt * 4);
    if (B) { w = o.tall === undefined ? 0 : o.tall; if (M.abs(B.tall - w) > 0.004) B.tall += cl(w - B.tall, -dt * 2, dt * 2); else B.tall = w; if (S && S.busy) B.hover = M.max(0, B.hover - dt * 12); }
    c = S && S.kit && S.kit.cam;
    if (o.side) A.side = to(A.side, o.side, 1.6); else if (S && S.P && !S.busy && !S.over && !S.finish) A.side = to(A.side, S.V.x >= S.P.x ? 1 : -1, 1.6);
    if (S && S.st) {                                                // the camera: up with them; far out
      d = S.floor - 98; w = 0; if (!S.P.gone && (!S.P.hidden || FV.hid)) { n = S.P.y; w = M.max(w, -n - (n - A.yp) - d); A.yp = n; } if (!S.V.gone && (!S.V.hidden || FV.hid)) { n = S.V.y; w = M.max(w, -n - (n - A.yv) - d + 28 + 14 * (B ? M.max(0, B.tall) : 0)); A.yv = n; } w *= 1 - (o.far > 0 ? o.far : 0);
      n = M.max(S.P.gone || S.P.hidden && !FV.hid ? 0 : 46 - S.P.y, S.V.gone || S.V.hidden && !FV.hid ? 0 : 100 + 30 * (B ? B.tall : 0) - S.V.y) - (S.st.rise || 0) - 136; A.fol = to(A.fol, cl(n, 0, 112), n > A.fol ? 26 : 7);      // it goes up with him: whoever leaps stays before it
      S.st.rise = w - (S.st.rise || 0) < 60 ? w : to(S.st.rise || 0, w, 22);
      if (o.far > 0.01 !== FV.hid) {
        if (!FV.hid) { FV.hid = true; FV.x = o.farX === undefined ? S.mid : o.farX; FV.hold = c.hold; c.hold = FV.x; FV.was = [S.P.hidden, S.V.hidden]; S.P.gone = S.P.hidden; S.V.gone = S.V.hidden; }
        else { FV.hid = S.st.empty = false; c.hold = FV.hold === undefined ? null : FV.hold; S.P.hidden = !!S.P.gone; S.V.hidden = !!S.V.gone; S.P.gone = S.V.gone = false; }
      }
      if (FV.hid) { S.P.hidden = S.V.hidden = S.st.empty = true; if (!S.busy && !S.over && !S.finish) o.far = 0; if (c.zf > 1) c.zf = 1; }
    }
    FV.f = o.far > 0 ? o.far : 0;
    for (i = 0; i < FLW.length; i++) {                             // every flower is a spring: wind, a gust, a body going through, a landing
      f = FLW[i]; w = (A.wind * 3 + M.sin(p.t * 1.7 + f.x * 0.05 + f.ph * 0.4) * 1.1 + M.sin(p.t * 4.1 + f.ph) * 0.4 + A.gust * (3 + M.sin(p.t * 9 + f.x * 0.08) * 1.5)) * (0.6 + f.H * 0.05);
      if (S) for (j = 0; j < 2; j++) { a = j ? S.V : S.P; if (a.hidden || a.gone || a.y < -16) continue; d = f.x - a.x; if (M.abs(d) < 17) w += (d < 0 ? -1 : 1) * (1 - M.abs(d) / 17) * (j ? 3 : 6) * cl(1 - f.y / 30) + (a.vx || 0) * 0.03 * cl(1 - f.y / 24); }
      f.v += ((w - f.b) * 60 - f.v * 7) * dt; f.b += f.v * dt; if (f.b > 11) f.b = 11; if (f.b < -11) f.b = -11;
    }
    for (i = PET.length - 1; i >= 0; i--) { q = PET[i]; q.t += dt; if (q.t > q.l) { PET.splice(i, 1); continue; } q.vx += ((A.wind + A.gust) * 40 - q.vx) * dt * 1.1; q.vy += (24 - q.vy) * dt * 1.5; q.x += (q.vx + M.sin(p.t * 5 + q.k) * 14) * dt; q.y += q.vy * dt; if (q.y > 3 + q.k % 20) { q.y = 3 + q.k % 20; q.vx *= 0.5; } }
    for (i = FXS.length - 1; i >= 0; i--) { FXS[i].t += dt; if (FXS[i].t > FXS[i].l) FXS.splice(i, 1); }
    
  }
  var TOP = new Int16Array(W);

  // ================================================================ the place
  // It hangs behind HIM, he is black and needs it; the side where you stand is ink. When you two have changed sides it comes round, slowly, between the blows
  function moonAt(p) {
    var f = FV.f, up = MK.S && MK.S.st.rise || 0, y = p.fy - up, u = y - 240, j = A.j, e = j ? M.exp(-j.t * 8) * j.v : 0, r = M.round((RAD0 * A.size * (1 - f) + 81 * f) * (1 + 0.06 * e)); A.sgX = -0.27 * A.side * (1 - f);
    return MK.disc = [90 + M.round((A.side * 32 - (p.cx - 90) * 0.05) * (1 - f) + (j ? j.d * 8 * e * M.cos(j.t * 26) : 0)), M.round((y - 84 + (u < 0 ? u * -0.12 : 0) - A.fol + (up > 0 ? up * 0.05 : 0)) * (1 - f) + (y - 69) * f - A.high - (j ? 3 * e * M.sin(j.t * 30) : 0)), r];
  }
  function hill(p) {
    var g = p.g, o = p.o, f = FV.f, s = scaleOf(f), x, wx, y, d, c, i, q, z, b, m = p.m, H = R.Engine.H, dark, S = MK.S, B = R.Pal.hex;
    if (p.fy > H + 30 && f < 0.01) return;
    g.fillStyle = B[INK];
    for (x = 0; x < W; x++) {                                      // the crest, column by column: a torn black line against the moon
      if (f > 0) { wx = FV.x + (x - 90 * f - (FV.x - p.cx) * (1 - f)) / s; d = f * cl((wx - FV.x) * (wx - FV.x) / 26000, 0, 1.7) * 60; } else { wx = x + p.cx; d = 0; }
      y = p.fy + M.round((crest(wx) + d) * s + ripped(o, wx) * (3 + 3 * fl(wx | 0, 9)) * s + (fl((wx | 0) + p.v * 9, 40) > 0.8 ? -1 : 0)); if (y < H) g.fillRect(x, y, 1, H - y); TOP[x] = y;
    }
    if (f < 0.5) {
      i = -60 - md(p.cx, 60); g.save(); g.beginPath(); g.rect(0, p.fy + 1, W, H); g.clip(); g.globalAlpha = 1; g.drawImage(p.q.turf[p.v].get(p.hue), M.round(i), p.fy + 1); g.restore();
      if (o.torn) for (i = 0; i < o.torn.length; i++) { q = o.torn[i]; z = q.w || 14; for (d = -z; d < z; d += 2) { b = 1 - M.abs(d) / z; x = q.x + d - p.cx; rect2(g, INK, x, p.fy + 2, 2, 3 + b * 15 * (0.6 + h(d, i, 67))); if (h(d, i, 68) > 0.5) rect2(g, m[h(d, i, 69) > 0.5 ? 4 : 3], x, p.fy + 3 + b * 15 * h(d, i, 67), 2, 1); if (b < 0.35 && h(d, i, 70) > 0.4) { rect2(g, INK, x - 1, p.fy - 3 - h(d, i, 71) * 4, 4, 6); rect2(g, m[3], x, p.fy - 3 - h(d, i, 71) * 4, 2, 1); } } }
    }
    for (x = 0; x < W; x++) { b = fl((x + p.cx) * 0.5 + p.v * 31 | 0, 77); if (b > 0.42 && TOP[x] < H && (f < 0.05 || M.abs(x - 90) < 200 * s)) rect2(g, m[b > 0.7 ? 5 : 3], x, TOP[x] + 1, 1, b > 0.85 ? 2 : 1); }
    if (f < 0.02 && S && S.P) { shadow(p, S.V, true); shadow(p, S.P, false); }
    if (f < 0.02) { for (i = 0; i < FLW.length; i++) {
      q = FLW[i]; if (q.y > 0 === false) continue; x = q.x - p.cx; if (x < -8 || x > 188 || p.fy + q.y - q.H > H) continue; y = p.fy + q.y; if (ripped(o, q.x) > 0.1 && q.z < 0.3) continue; dark = shaded(p, q.x, q.y); c = q.z > 0.55 ? 1 : 0;
      if (mown(o, q.x) && q.z < 0.5) { rect2(g, m[dark ? 1 : 3], x, y - 2, 1, 2); continue; }
      flower(p, q, x, y, B[m[dark ? 2 : q.z > 0.75 ? 4 : c ? 5 : 6]], B[m[dark ? 1 : c ? 3 : 4]], B[m[dark ? 0 : q.s === 2 ? 2 : 3]]);
    } }
    else for (i = 0; i < FLW.length; i += 2) { q = FLW[i]; d = MK.at(q.x, 0); if (d[0] < 0 || d[0] > 179 || M.abs(d[0] - 90) > 220 * s) continue; y = d[1] + 1 + q.y * s * 0.8; rect2(g, m[(i + p.v) % 5 ? 5 : 4], d[0] + q.b * s, y, f < 0.5 ? 2 : 1, 1); }
  }
  function rect2(g, c, x, y, w, q) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x), M.round(y), M.max(1, M.round(w)), M.max(1, M.round(q))); }
  function room(x) { var S = MK.S, k = 1, i, a, d; if (S && S.P) for (i = 0; i < 2; i++) { a = i ? S.V : S.P; if (a.hidden || a.gone || a.y < -20) continue; d = M.abs(x - a.x); if (d < 20) k = M.min(k, 0.15 + 0.85 * cl((d - 10) / 10)); } return k; }      // the high grass leaves their legs free
  function before(p) {                                             // the crest's own grass and flowers stand before their boots
    var g = p.g, o = p.o, B = R.Pal.hex, i, q, x, m = p.m, b;
    if (FV.f < 0.02 && p.fy < R.Engine.H + 30) {
      g.fillStyle = B[INK]; for (i = 0; i < BLADES.length; i++) { q = BLADES[i]; x = q.x - p.cx; if (x < -3 || x > 183) continue; if (ripped(o, q.x) > 0.05) continue; b = mown(o, q.x) ? 1 : q.H * room(q.x); g.fillRect(M.round(x), M.round(p.fy + crest(q.x) - b), 1, M.ceil(b) + 1); if (b > 4) g.fillRect(M.round(x + (A.wind + A.gust) * 1.6), M.round(p.fy + crest(q.x) - b - 1), 1, 2); }
      for (i = 0; i < FLW.length; i++) { q = FLW[i]; if (q.s !== 3) continue; x = q.x - p.cx; if (x < -8 || x > 188 || ripped(o, q.x) > 0.05) continue; if (mown(o, q.x)) { rect2(g, INK, x, p.fy - 2, 1, 3); continue; }
        if (room(q.x) < 0.6) continue; b = q.b * 0.8; flower(p, q, x, p.fy + 1, B[INK], B[m[6]], B[INK]); }
    }
    for (i = 0; i < PET.length; i++) { q = PET[i]; x = MK.at(q.x, q.y); b = M.floor(p.t * 9 + q.k) % 3; rect2(g, q.y > 0 || (q.k + b) % 4 ? m[6] : INK, x[0], x[1], b === 1 && FV.f < 0.5 ? 2 : 1, b === 2 || FV.f > 0.5 ? 1 : b + 1); if (q.y < 0 && b < 2 && FV.f < 0.5) rect2(g, INK, x[0], x[1] + b + 1, 2 - (b === 0 ? 1 : 0), 1); }
    for (i = 0; i < FXS.length; i++) FXS[i].f(p, FXS[i]);
  }
  var BC = null;
  function specks(p) {
    var S = MK.S, i, a, q, g, s = scaleOf(FV.f); if (!S || FV.f < 0.02) return; for (i = 0; i < 2; i++) { a = (S.st.top === 'r') === (i === 1) ? S.V : S.P; if (a.gone) continue; q = MK.at(a.x, a.y); if (s < 0.42) { MK.speck(p.g, a, q[0], q[1], s + 0.08); continue; }
      if (!BC) { BC = document.createElement('canvas'); BC.width = BC.height = 260; } g = BC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 260, 260); try { R.Art.live7(g, a, 130, 190, p.t, 0, 0); } catch (e) { continue; } p.g.imageSmoothingEnabled = false; p.g.drawImage(BC, M.round(q[0] - 130 * s), M.round(q[1] - 190 * s), M.round(260 * s), M.round(260 * s)); }      // on the way out: the true body, smaller
  }
  function view(p) { p.t0 = p.t; MK.t0 = p.t; MK.view = { cx: p.cx, fy: p.fy, m: p.m, t: p.t }; }
  var place = G.place({
    id: 'moon', bounds: [0, 360], flakes: 15, wind: 0.3, snug: false,
    build: function (K) {
      face();
      return { turf: K.sheets(300, 170, function (x, y, v) {        // dry grass on a black slope: short strokes, close under the crest, fewer and darker further down
        var s = K.st(M.round(x * 0.9 + y * 0.5) + v * 31, y * 3 + v * 13), f = K.fl(x + v * 17, y * 2), n = K.big(x % 300, y * 3, 26); if (y < 4) return 0; if (y < 9) return s > 0.72 ? 4 : s > 0.55 ? 3 : 0; if (y < 60) return s > 0.8 + y * 0.003 + n * 0.1 ? (f > 0.6 ? 3 : 2) : s > 0.6 && n > 0.34 ? 1 : 0; return s > 0.94 ? 2 : s > 0.84 && n > 0.4 ? 1 : 0; }) };
    },
    back: function (p) { view(p); step(p); var q = moonAt(p), g = p.g; KT.fill(g, INK, 0, 0, W, R.Engine.H); moon(p, q[0], q[1], q[2]); var S = MK.S; if (S && S.P && FV.f < 0.02) { ties(p, S.V, true); ties(p, S.P, false); } },
    floor: function (p) { view(p); hill(p); },
    front: function (p) { view(p); specks(p); before(p); }
  });

  // ================================================================ tools for the moves
  MK.gust = function (S, v) { A.gust += v; };
  MK.scatter = function (S, x, y, n, dir, v) { var i, a, q; for (i = 0; i < n; i++) { PN++; a = dir === null || dir === undefined ? PI + h(PN, 1, 81) * PI : dir + (h(PN, 1, 81) - 0.5) * 1.3; q = (v || 90) * (0.3 + 0.9 * h(PN, 2, 81)); PET.push({ x: x + (h(PN, 3, 81) - 0.5) * 12, y: y - h(PN, 4, 81) * 6, vx: M.cos(a) * q, vy: M.sin(a) * q, t: 0, l: 1.2 + h(PN, 5, 81) * 1.8, k: PN % 97 }); } if (PET.length > 160) PET.splice(0, PET.length - 160); };
  MK.touch = function (S, x, force, petals) { var i, f, d; force = force || 1; for (i = 0; i < FLW.length; i++) { f = FLW[i]; d = f.x - x; if (M.abs(d) < 60 * force) f.v += (d < 0 ? -1 : 1) * (1 - M.abs(d) / (60 * force)) * 190 * force * (1 - f.z * 0.6); } if (petals !== 0) MK.scatter(S, x, -2, petals || M.round(9 * force), null, 70 + 50 * force); };
  MK.mow = function (S, x0, x1, dir) { var a = M.min(x0, x1), b = M.max(x0, x1), i, f; (S.o.mown = S.o.mown || []).push([a, b]); for (i = 0; i < FLW.length; i++) { f = FLW[i]; if (f.x > a && f.x < b && f.z < 0.5) MK.scatter(S, f.x, f.y - f.H, 1, dir > 0 ? -0.5 : PI + 0.5, 150); } };
  MK.tear = function (S, x, w) { (S.o.torn = S.o.torn || []).push({ x: x, w: w || 14 }); MK.touch(S, x, 1.2, 14); F.H.stone(S, x, -3, 9, 1); };
  MK.slice = function (S, side, k) { if (S.o.whole) { S.o.sign = ''; return; } (S.o.cut = S.o.cut || []).push({ k: k || S.o.sign || 'S', side: side === 'r' ? 'r' : 'p' }); S.o.sign = ''; };
  MK.line = function* (S, a, off, sec, gap) { var L = S.o.line = { a: a, off: off || 0, k: 0, gap: 0 }, t = 0; sec = sec || 0.2; while (t < sec) { yield 0.016; t += 0.016; L.k = M.min(0.999, t / sec); } L.k = 1; if (gap === 0) return; yield 0.16; t = 0; while (t < 0.5) { yield 0.016; t += 0.016; L.gap = M.round((gap === undefined ? 9 : gap) * (1 - M.pow(1 - M.min(1, t / 0.5), 3))); } };
  MK.far = function* (S, f, sec, x) { var a = S.o.far || 0, t = 0, u; if (x !== undefined) S.o.farX = x; sec = sec || 0.6; while (t < sec) { yield 0.016; t += 0.016; u = M.min(1, t / sec); S.o.far = a + (f - a) * u * u * (3 - 2 * u); } S.o.far = f; };
  MK.jumpFar = function (S, f, x) { if (x !== undefined) S.o.farX = x; S.o.far = f; };
  MK.close = function (S, x, y, z) { S.o.far = FV.f = 0; if (FV.hid) { FV.hid = S.st.empty = false; S.P.hidden = !!S.P.gone; S.V.hidden = !!S.V.gone; S.P.gone = S.V.gone = false; } A.yp = S.P.y; A.yv = S.V.y; S.st.rise = M.max(0, -y - S.floor + 98 + 24); F.H.jump(S, z || 1, x); };
  MK.leap = function* (S, a, x, h0, sec, q) {
    var k = S.kit, y1, up; q = q || {}; sec = sec || 1; y1 = q.y1 === undefined ? 0 : -M.abs(q.y1); up = sec * (y1 ? 1 : 0.4); k.halt(a); a.land = ''; k.play(a, q.up || 'leap', 0.09); if (!q.loud) MK.touch(S, a.x, 0.7, 5); k.go(a, x, sec, k.eLin); k.lift(a, y1 || -h0, up, k.eOut); a.airborne = false; if (S.fx) a.trail = 0; yield M.min(0.12, up); k.play(a, q.air || (a === S.V ? 'mn_float' : 'air')); yield up - M.min(0.12, up); if (y1) return;
    k.lift(a, -h0 * 0.94, sec * 0.47, k.eLin); a.airborne = false; yield sec * 0.47; k.lift(a, 0, sec * 0.13, k.eIn); a.airborne = false; yield sec * 0.13; k.halt(a); a.y = 0; k.play(a, q.land || 'land', 0.16); MK.touch(S, a.x, q.loud ? 1.6 : 1); if (q.loud) F.H.sfx('land', 0.7, q.loud);
  };
  MK.meet = function* (S, h0, sec, gap) {
    var k = S.kit, P = S.P, V = S.V, d = V.x >= P.x ? 1 : -1, m = (P.x + V.x) / 2, g = (gap || 34) / 2; sec = sec || 0.7; [P, V].forEach(function (a, i) { k.halt(a); a.land = ''; k.play(a, 'leap', 0.1); MK.touch(S, a.x, 0.8, 6); k.go(a, m + (i ? d : -d) * g, sec, k.eIO); k.lift(a, -h0, sec, k.eOut); a.airborne = false; }); yield 0.14; k.play(P, 'air'); k.play(V, 'mn_float'); yield sec - 0.14; P.flip = d < 0; V.flip = d > 0;
  };
  MK.down = function* (S, a, x, sec, clip) { var k = S.kit; sec = sec || 0.16; k.play(a, 'fall'); k.go(a, x === undefined ? a.x : x, sec, k.eIn); k.lift(a, 0, sec, k.eIn); a.airborne = false; yield sec; k.halt(a); a.y = 0; k.play(a, clip || 'land', 0.16); MK.touch(S, a.x, 1.2); };
  MK.flash = function (S, x, y, r) { FXS.push({ t: 0, l: 0.12, f: function (p, q) { var c = MK.at(x, y), i, a, n = 9, R0 = (r || 16) * (FV.f > 0.4 ? 0.7 : 1) * (q.t < 0.05 ? 1 : 0.7), l; for (i = 0; i < n; i++) { a = i / n * 6.28 + h(i, 1, 91) * 0.6; l = R0 * (i % 3 ? 0.45 : 1) * (0.7 + 0.5 * h(i, 2, 91)); ln(p.g, INK, c[0] + M.cos(a) * 2, c[1] + M.sin(a) * 2, c[0] + M.cos(a) * l * 1.15, c[1] + M.sin(a) * l * 1.15, FV.f > 0.4 ? 1 : 3); ln(p.g, P7.bone[5], c[0], c[1], c[0] + M.cos(a) * l, c[1] + M.sin(a) * l, 1); } dot(p.g, P7.bone[5], c[0] - 1, c[1] - 1, 3); } }); };
  MK.streak = function (S, x0, y0, x1, y1, side, w) { FXS.push({ t: 0, l: 0.2, f: function (p, q) { var a = MK.at(x0, y0), b = MK.at(x1, y1), i, n = 26, u, k = q.t / q.l, e; for (i = 0; i < n; i++) { u = i / n; if (u < k * 1.2 - 0.3 || h(i, p.v, 92) < k * 0.7) continue; e = M.max(1, M.round((w || 4) * (FV.f > 0.4 ? 0.5 : 1) * 4 * u * (1 - u))); ln(p.g, side === 'r' ? P7.cloth[i % 4 ? 3 : 1] : INK, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[0] + (b[0] - a[0]) * (u + 1 / n), a[1] + (b[1] - a[1]) * (u + 1 / n), e + (side === 'r' ? 0 : 1)); if (side !== 'r' && e > 1) ln(p.g, P7.bone[5], a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[0] + (b[0] - a[0]) * (u + 1 / n), a[1] + (b[1] - a[1]) * (u + 1 / n), 1); } } }); };

  // The ink of this room is the Nave's; only his cloak is told apart from his night: its lit folds are brushed grey, so the hood keeps its shape before the moon
  G.TEAR.moon = G.TEAR.ash; G.PLAIN.moon = 1; G.INKS.moon = function (c, l, f, s, e, w, him) { if (him && w === 'stone' && !e) return l > 0.9 ? (s > 60 ? P7.stone[4] : P7.steel[1]) : l > 0.7 ? (s > 110 ? P7.stone[4] : P7.steel[0]) : l > 0.5 ? (s > 150 ? P7.stone[3] : INK) : INK; return G.INKS.ash(c, l, f, s, e, w, him); };

  // ================================================================ the room
  F.room('moon', {
    name: 'THE BLOOD MOON', arena: function (o) {                       // when the stage wants the place to smear, the disc stays where it is: only its face is drawn out, the way the bodies go
      var Q = place(o), b = Q.back; Q.back = function (g, t, cam, op) { if (G.rush.k > 0) { A.rk = 1; A.ru = M.abs(G.rush.y) > M.abs(G.rush.x); G.rush.k = 0; } b(g, t, cam, op); }; return Q;
    }, ink: 'moon', who: R.Rig7.BODY.moon7 ? 'moon7' : 'r1', near: 74, far: 96, walk: R.Rig7.EXTRA.mn_walk ? 'mn_walk' : 'walk', walkSpeed: 26, mid: 180, span: [90, 270], music: 'moon',
    options: function () { return { sign: 'SGF'[Math.random() * 3 | 0], cut: [], tall: 0, size: 1, high: 0, line: null, whole: false, cloud: 0, hush: 0, mown: [], torn: [], far: 0, ties: true, shade: 1, wind: 0.25 }; },
    ready: function (S) { MK.S = S; fresh(); S.P.gone = S.V.gone = false; if (R.MoonLife) R.MoonLife.ready(S); },
    text: {
      look: '"IT ONLY LOOKS AT WHO IS WINNING."', says: '"STAND IN FRONT OF IT. PLEASE."',
      break: { act: 'STAY BESIDE HIM. LET IT LOOK.', after: ['THE CLOAK IS YOUR SIZE. NOBODY IS IN IT.', 'HIS SCARF IS ON THE ROAD.'] },
      letup: { act: 'STAND BETWEEN HIM AND THE MOON.', after: ['IN YOUR SHADOW HE CAN SLEEP.', 'BEHIND THE HILL IS A ROAD. NOBODY IS ON IT.'] },
      betray: { act: 'STAND IN FRONT. THEN STEP ASIDE.', after: ['HE IS GONE. HIS SHADOW STAYS.', 'SOMEBODY STANDS ON THE ROAD. HE THROWS NO SHADOW.'] }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
