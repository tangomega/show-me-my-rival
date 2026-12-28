// SHOW ME MY RIVAL 2.0 - the Liar in soot and bone, room VII NOTHING, and how he ends. The frame is liar_a.js, the look v2/LOOK.md.
// Everything that was drawn before has been rubbed out. What is left is a page, you, and one red line: he turns, and he is as thin as the paper. The line is the scarf, and the scarf is him.
//   In this room his body is not shown by the stage (V.alpha 0): him() below shows him, whole, turned by E.w, or as the line E.p (a list of points in the world).
//   In the fight that is read from his body (S.o.thread, src/liarwatch) he is never turned to us: man() draws him, one living line in the pose he stands in, as long as the thread that is left in him (E.f 0..1).
//   There E.p is a shape on its way from or to man() (E.m 0..1 how far he is himself again). L.seven is what the scenes of that fight borrow from here.
//   S.o.E = { w: how much of him is turned to us -1..1, p: null | [[x, y] ..], off: a scene draws him itself, back: behind you, vib: how hard the line shakes, mask: { x, y, w, s } | null }
(function (R) {
  'use strict';
  if (!R.Liar7) return;
  var M = Math, PI = M.PI, G = R.Grit, K = G.kit, H = R.Fort.H, L = R.Liar7, ST = G.stain, P7 = R.Pal.R7, INK = P7.night[0], RED = P7.cloth, BONE = P7.bone, h = G.h, cl = H.cl, sfx = H.sfx, N = 64, OC = {}, SS = null;
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e || 'io'); }
  function q2(v) { return M.round(v * 2) / 2; }
  function box(g, c, x, y, w, q) { g.fillStyle = R.Pal.hex[c]; g.fillRect(q2(x), q2(y), M.max(0.5, q2(w)), M.max(0.5, q2(q))); }
  function mix(a, b, u) { return a + (b - a) * u; }

  // ---------------------------------------------------------------- a body as a sheet of paper: turned, cut, folded
  function sheet(S, a, blank, mode, col) {                                         // his picture as he stands now, 260 x 200 about his feet (130, 170), twice as dense
    var q = OC[a === S.P ? 'p' : a === S.V ? 'v' : 'x'], g, al = a.alpha; if (!q) { q = OC[a === S.P ? 'p' : a === S.V ? 'v' : 'x'] = document.createElement('canvas'); q.width = 520; q.height = 400; q.g = q.getContext('2d'); }
    g = q.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 520, 400); g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false; a.alpha = 1; R.Art.live7(g, a, 130, 170, S.st.clock, mode || 0, col); a.alpha = al;
    if (blank && a.eyeX !== undefined) { var x = 130 + (a.flip ? -1 : 1) * (a.eyeX - 4), y = 169 - a.eyeY, i; for (i = -6; i < 7; i++) box(g, INK, x - M.sqrt(40 - i * i), y + i, 2 * M.sqrt(40 - i * i), 1); }
    return q;
  }
  // x, y: his feet on the screen; w: -1..1; r: turned in the plane; s: size; clip: [x0, y0, x1, y1] of the sheet; sk: leaning
  function paper(g, q, x, y, w, o) {
    var c = o && o.clip || [0, 0, 260, 200], s = o && o.s || 1; if (M.abs(w) < 0.03) return; g.save(); g.imageSmoothingEnabled = false; g.translate(q2(x), q2(y)); if (o && o.r) g.rotate(o.r); if (o && o.sk) g.transform(1, 0, o.sk, 1, 0, 0); g.scale(w * s, s * (o && o.sy || 1));
    g.drawImage(q, c[0] * 2, c[1] * 2, (c[2] - c[0]) * 2, (c[3] - c[1]) * 2, c[0] - 130, c[1] - 170, c[2] - c[0], c[3] - c[1]); g.restore();
  }
  // a line drawn with a wide dry brush, three drawings of it. p: points of the world
  function line(S, g, ox, fy, p, th, ramp, vib, part) {      // part: 1 only what goes left, -1 only what goes right (a turn before you, a turn behind you)

    var t = S.st.clock, b = M.floor(t * 6) % 3, i, j, n, m = 0, a, z, u, x, y, d, k, nx, ny, w; ramp = ramp || RED; th = th || 2.5;
    if (S.o.thread && ramp === RED && th < 4.5) { thread(g, p, ox, fy, th * 0.66, t, vib, part); return; }
    for (k = 0; k < 2; k++) for (i = 0, m = 0; i + 1 < p.length; i++) {
      a = p[i]; z = p[i + 1]; d = M.hypot(z[0] - a[0], z[1] - a[1]); if (d > 400) continue; if (part && (z[0] - a[0]) * part > 0) { m += 9; continue; } n = M.max(1, M.ceil(d / 1.5)); nx = -(z[1] - a[1]) / (d || 1); ny = (z[0] - a[0]) / (d || 1);
      for (j = 0; j < n; j++, m++) {
        u = (i + j / n) / (p.length - 1); w = th * (0.6 + 0.4 * M.sin(PI * cl(u * 1.15 + 0.1, 0, 1))) * (0.75 + 0.5 * h(m >> 2, b, 31)); y = vib ? M.sin(u * PI * 3) * M.sin(t * 95) * vib * M.sin(u * PI) : 0; x = a[0] + (z[0] - a[0]) * j / n + nx * y - ox; y = fy + a[1] + (z[1] - a[1]) * j / n + ny * y;
        if (!k) { box(g, INK, x - w / 2 - 0.5, y - w / 2 - 0.5, w + 1, w + 1); if (h(m, b, 32) < 0.05) box(g, INK, x + (h(m, b, 33) - 0.5) * 8, y + (h(m, b, 34) - 0.5) * 8, 1.5, 1); } else if (h(m, b, 35) > 0.07) box(g, ramp[h(m >> 1, b, 36) > 0.3 ? 3 : 4], x - w / 2, y - w / 2, w, w);
      }
    }
  }
  // The thread itself: thin, thick where it bends, dry at its ends, and it throws the narrowest of shadows on the page. No edge: nothing else here is red
  function thread(g, p, ox, fy, th, t, vib, part, ink) {
    var n = p.length, b = M.floor(t * 6) % 3, i, j, k, c, m = 0, a, q, r, e, u, v, x, y, w, l, f; if (n < 2) return; ink = ink || RED;
    for (k = 0; k < 2; k++) for (i = 0, m = 0; i + 1 < n; i++) {
      q = p[i]; r = p[i + 1]; if (part && (r[0] - q[0]) * part > 0) { m += 5; continue; } a = p[i ? i - 1 : 0]; e = p[i + 2 < n ? i + 2 : n - 1]; l = M.hypot(r[0] - q[0], r[1] - q[1]); if (l > 400) continue; c = M.max(1, M.ceil(l / 0.7)); g.fillStyle = R.Pal.hex[k ? ink[4] : BONE[3]];
      for (j = 0; j < c; j++, m++) {
        v = j / c; u = (i + v) / (n - 1); w = th * (0.5 + 0.5 * M.min(1, u * 9, (1 - u) * 9)) * (0.8 + 0.4 * h(m >> 3, b, 31)); f = vib ? M.sin(u * PI * 3) * M.sin(t * 95) * vib * M.sin(u * PI) : 0;
        x = 0.5 * (2 * q[0] + (r[0] - a[0]) * v + (2 * a[0] - 5 * q[0] + 4 * r[0] - e[0]) * v * v + (3 * q[0] - a[0] - 3 * r[0] + e[0]) * v * v * v) - ox + (l ? (q[1] - r[1]) / l * f : 0);
        y = 0.5 * (2 * q[1] + (r[1] - a[1]) * v + (2 * a[1] - 5 * q[1] + 4 * r[1] - e[1]) * v * v + (3 * q[1] - a[1] - 3 * r[1] + e[1]) * v * v * v) + fy + (l ? (r[0] - q[0]) / l * f : 0);
        if (!k) { if (h(m >> 2, b, 37) > 0.3) g.fillRect(q2(x - w / 2 + 1), q2(y - w / 2 + 1), q2(w) || 0.5, q2(w) || 0.5); }
        else if (h(m >> 1, b, 35) > 0.03) g.fillRect(q2(x - w / 2), q2(y - w / 2), M.max(0.5, q2(w)), M.max(0.5, q2(w)));
      }
    }
  }
  // He himself, whole, with one stroke that is never lifted: from the point of his blade over the hand and the neck down his back, round his hips, down and up the one leg, down the other and away behind him along the ground.
  // What is cut off is gone: first the end that trails, then the blade, then the hand and the leg he can spare. His back, his hips and his front foot stay to the last. -> { p: N points, m: where his mask hangs, h: his hips, f: his front foot }
  function P7X(t) { return M.sin(t * 1.3) * 0.8; }
  function man(S) {
    var a = S.V, q = R.Rig7.stateOf(a).P, d = a.flip ? -1 : 1, t = S.st.clock, f = S.o.E && S.o.E.f !== undefined ? S.o.E.f : 1, read = a.clip === 'rk_watch', l = [], c = [0], i, j, s, o = [], x0, x1, A, B, u, k, z = a.watch && read ? a.watch.hip : null, two = S.o.E && S.o.E.two && z ? S.o.E.two : null, cu;
    function at(n) { return [a.x + d * q[n] * 1.12, a.y - q[n + 1] * 1.24]; } function go(x, y) { l.push([x, y]); }      // a line is taller than a man
    var H0 = at(0), nk = at(2), F1 = at(5), F2 = at(7), hd = at(11), ang = q[14] * PI / 180, by, kn, bl = 34, arm;
    if (z) {                                                             // while you read him: the three weights of src/watch/watch_body.js, plainer than a body could show them. Back, down, forward
      H0 = [a.x + d * (z.F * 13 - z.S * 12) + P7X(t), -24 + z.G * 12 + z.F * 3 + z.S * 2]; nk = [a.x + d * (1 + z.F * 21 - z.S * 14) + P7X(t) * 1.6, -44 + z.G * 11.5 + z.F * 6 + z.S * 2 + M.sin(t * 2.1) * 0.7]; F1 = [a.x + d * (7 + z.S * 7 + z.G * 14 + z.F * 19), -z.S * 5]; F2 = [a.x - d * (7 + z.S * 6 + z.G * 14 + z.F * 13), 0];
      hd = [nk[0] + d * (15 - z.F * 3), nk[1] + 11 - z.S * 3]; ang += (z.S * 24 - z.F * 14 + 14) * PI / 180;
    }
    if (two) {                                                         // he lies back: his foot and his sword have stories of their own, the shapes that they have in all the rooms
      u = two.u; k = two.say.foot; j = { S: [13, -17], G: [17, 0], F: [34, 0] }[k]; F1 = [mix(F1[0], a.x + d * j[0], u), mix(F1[1], j[1], u)]; k = two.say.sword; j = { S: [-4, 13, 152], G: [15, -1, 90], F: [-11, -8, 206] }[k];
      hd = [mix(hd[0], nk[0] + d * j[0], u), mix(hd[1], nk[1] - j[1], u)]; ang = mix(ang, j[2] * PI / 180, u);
    }
    k = M.sin(t * 2.1) * 0.8; by = (H0[0] - (nk[0] + F1[0]) / 2) * 0.35;
    go(hd[0] + M.cos(ang) * d * bl, hd[1] - M.sin(ang) * bl); go(hd[0] + M.cos(ang) * d * 17, hd[1] - M.sin(ang) * 17 + M.sin(t * 3) * 0.7); go(hd[0], hd[1]); arm = [(hd[0] + nk[0]) / 2 - d * 1.5, (hd[1] + nk[1]) / 2 + 6]; go(arm[0], arm[1]);
    go(nk[0], nk[1] + 3); go(nk[0] - d * 2 + by, nk[1] * 0.62 + H0[1] * 0.38 + k); go(H0[0] - d * 2 + by * 0.7, nk[1] * 0.22 + H0[1] * 0.78);
    go(H0[0] - d * 4.5, H0[1]); go(H0[0], H0[1] + 3.6); go(H0[0] + d * 4.5, H0[1]); go(H0[0], H0[1] - 3.6); go(H0[0] - d * 4, H0[1] + 0.6); go(H0[0] + d * 1.5, H0[1] + 3.4);      // once round his hips
    u = z ? z.G : 0; cu = l.length; kn = [mix(H0[0], F1[0], 0.55 + u * 0.15) + d * (5 + (z ? z.F * 4 : 0)), mix(H0[1], F1[1], 0.42) - 1 - u * 9]; go(kn[0], kn[1]); go(F1[0] + d * 1.5, F1[1] - 6); go(F1[0] + d * 2, F1[1] - 2); go(F1[0] + d * 9, F1[1] - 0.8); go(F1[0] - d * 2, F1[1] - 1.4); go(F1[0] - d * 2, F1[1] - 6); go(kn[0] - d * 4.5, kn[1] + 4); cu = l.slice(cu); go(H0[0] - d * 1, H0[1] + 4.5);
    kn = [mix(H0[0], F2[0], 0.5 + u * 0.2) + d * (1.5 - u * 3), mix(H0[1], F2[1], 0.5) - u * 9]; go(kn[0], kn[1]); go(F2[0] + d, F2[1] - 3); u = 78 * cl((f - 0.3) / 0.7, 0, 1);
    for (i = 0; i <= 8; i++) go(F2[0] - d * (4 + i * u / 8), M.min(-0.5, F2[1] - 1 - M.abs(M.sin(i * 1.1 - t * 2.4)) * (0.6 + i * 1.1) * (u / 78)));
    for (i = 1; i < l.length; i++) c.push(c[i - 1] + M.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]));
    A = f > 0.55 ? 0 : f > 0.2 ? c[2] * (0.55 - f) / 0.35 : c[2] + (c[4] - c[2]) * (0.2 - f) / 0.2; k = l.length - 10; B = f < 0.3 ? c[k] - (c[k] - c[k - 2]) * 0.55 * (0.3 - f) / 0.3 : c[c.length - 1];
    for (i = 0, j = 0; i < N; i++) { s = mix(A, B, i / (N - 1)); while (j < l.length - 2 && c[j + 1] < s) j++; x0 = l[j]; x1 = l[j + 1]; u = c[j + 1] > c[j] ? (s - c[j]) / (c[j + 1] - c[j]) : 0; o.push([mix(x0[0], x1[0], u) + M.sin(t * 5 - i * 0.45) * 0.35, mix(x0[1], x1[1], u)]); }
    return { p: o, m: [nk[0] + d * 1.5, nk[1] - 7 + M.sin(t * 2.1) * 0.5], h: H0, f: F1, d: d, foot: cu, sword: l.slice(0, 3) };
  }
  // The same face from very near, cut and inked by hand: a torn edge, a dry shadow, three drawings. y0, x0: the middle; A, H: half as wide, half as high
  function rows(g, x, y, x0, x1, y0, y1, f) {                          // f(i, j) -> a colour or -1; what lies side by side in one colour is drawn at once
    var i, j, c, q, n; x = M.round(x); y = M.round(y); x0 = M.floor(x0); x1 = M.ceil(x1); y1 = M.ceil(y1);
    for (j = M.floor(y0); j <= y1; j++) for (i = x0, q = -1, n = x0; i <= x1 + 1; i++) { c = i > x1 ? -1 : f(i, j); if (c !== q) { if (q >= 0) { g.fillStyle = R.Pal.hex[q]; g.fillRect(x + n, y + j, i - n, 1); } q = c; n = i; } }
  }
  function near(g, x, y, w, s, back, t) {
    var A = M.max(1, M.abs(w) * 5 * s), B = 7 * s, v = M.floor(t * 6) % 3, side = w < 0 ? -1 : 1, thin = M.min(1, A / 11);
    rows(g, x, y, -A - 6, A + 6, -B - 5, B + 5, function (i, j) {
      var a = i / A, b = j / B, e = 1 - M.pow(M.abs(b), b > 0 ? 1.9 : 2.7), hw, d, st, u, q, c; if (e < 0) { e = 0; } hw = A * M.sqrt(e); st = K.st(i * 2 + 300 + v * 17, j * 2 + 300 + v * 31); q = K.big(j + 200 + v * 3, i > 0 ? 7 : 31, 7);
      d = hw - M.abs(i) + ((q - 0.5) * 5 + (h(j >> 1, v, i > 0 ? 3 : 4) - 0.5) * 3) * thin; if (M.abs(b) > 0.86) d = M.min(d, (B - M.abs(j)) + (K.big(i + 90 + v * 5, 3, 6) - 0.5) * 6);
      if (d < -1 - 3 * K.big(j + 50, i > 0 ? 2 : 5, 11)) return -1; if (d < 1.2 * thin) return st > 0.86 ? BONE[2] : INK;
      if (A < 5) return st > 0.7 ? BONE[3] : BONE[5];
      u = (M.abs(a) - 0.46) / 0.34; c = M.abs(u) < 1 - 0.12 * h(j, v, 8) ? j + s * 0.9 + s * 1.15 * (1 - u * u) - s * 0.75 * (0.5 - u * 0.5) + (h(i >> 1, v, 9) - 0.5) * 1.5 : 99; q = 2.9 * (1 - u * u * 0.75);      // two long narrow bows: thick in the middle, dry at the ends. A mask, not a face
      if (back) {
        if (M.abs(c) < q) return st > 0.85 ? BONE[4] : BONE[5]; e = a * a * 1.5 + b * b * 1.35 + (K.big(i + 90, j + 90 + v * 4, 9) - 0.5) * 0.22; if (e > 1) return st > 0.72 ? BONE[3] : st > 0.4 ? BONE[2] : BONE[1];
        return e > 0.78 && st > 0.45 || st > 0.93 ? P7.stone[3] : e < 0.3 || st < 0.5 ? INK : P7.stone[1];
      }
      if (M.abs(c) < q) return INK;
      if (M.abs(j - 4.1 * s - (h(i >> 2, v, 12) - 0.5) * 1.4) < 0.9 && M.abs(a) < 0.2 && h(i >> 1, v, 13) > 0.2) return BONE[1];
      if (M.abs(i - side * A * 0.5 - (h(j >> 2, 1, 14) - 0.5) * 6 + (j + B) * 0.24) < 1 && j < -s * 2.4) return h(j >> 1, v, 16) > 0.2 ? INK : BONE[2];      // an old crack in the brow
      u = a * side + b * 0.12 + (K.big(i + 60, j + 90, 12) - 0.5) * 0.35; if (u > 0.62) return st > 0.8 ? BONE[5] : st > 0.35 ? BONE[2] : BONE[3]; if (u > 0.44) return st > 0.55 ? BONE[3] : BONE[5]; return st > 0.965 ? BONE[3] : BONE[5];
    });
  }
  // One finger, arm or blade of a hand drawn very large. p: [[x, y, half thick] ..], c: three colours, dark to light. The light comes from above
  function limb(g, x, y, p, c, t, seed) {
    var v = M.floor(t * 6) % 3, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; p.forEach(function (q) { x0 = M.min(x0, q[0] - q[2]); x1 = M.max(x1, q[0] + q[2]); y0 = M.min(y0, q[1] - q[2]); y1 = M.max(y1, q[1] + q[2]); }); seed = seed || 0;
    rows(g, x, y, x0 - 4, x1 + 4, y0 - 4, y1 + 4, function (i, j) {
      var k, a, b, dx, dy, u, d, e = 99, o = 0, st; for (k = 0; k + 1 < p.length; k++) { a = p[k]; b = p[k + 1]; dx = b[0] - a[0]; dy = b[1] - a[1]; u = cl(((i - a[0]) * dx + (j - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); d = M.hypot(i - a[0] - dx * u, j - a[1] - dy * u); a = mix(a[2], b[2], u); if (d - a < e) { e = d - a; o = (j - p[k][1] - dy * u) / a; } }
      if (e > 4) return -1; st = K.st(i * 2 + 300 + seed * 13 + v * 17, j * 2 + 300 + v * 31); e += (K.big(i + 90 + seed * 7, j + 90 + v * 4, 5) - 0.5) * 2.6; if (e > 1.6) return -1; if (e > -1) return st > 0.9 ? c[0] : INK;
      o += (st - 0.5) * 0.7; return o > 0.45 ? c[0] : o > 0 ? c[1] : c[2];
    });
  }
  // his face by itself, any size, turned by w; at w 0 it is a line
  function face(g, x, y, w, s, back, t) {
    var n = M.round(14 * s), i, j, hw, v, a = M.max(0.5, M.abs(w) * 5 * s), side = w < 0 ? -1 : 1; if (t !== undefined && s > 2) { near(g, x, y, w, s, back, t); return; }
    function half(k) { v = i / k; return a * M.pow(M.max(0, 1 - M.pow(M.abs(v), v > 0 ? 1.9 : 2.7)), 0.5); }
    for (i = -n / 2 - 1; i <= n / 2 + 1; i += 0.5) { hw = half(n / 2 + 1); box(g, INK, x - hw - 1, y + i, hw * 2 + 2, 0.5); }
    for (i = -n / 2; i <= n / 2; i += 0.5) { hw = half(n / 2); if (hw < 0.3) continue; box(g, back ? BONE[2] : BONE[5], x - hw, y + i, hw * 2, 0.5); if (a > 1.5) { j = hw * (0.3 + 0.3 * h(i >> 1, 1, 41)); box(g, back ? BONE[1] : BONE[3], side > 0 ? x + hw - j : x - hw, y + i, j, 0.5); } }
    if (a < 1.6) return; hw = a * 0.52; for (i = -1; i < 2; i += 2) for (j = 0; j < hw; j += 0.5) { v = j / hw - 0.5; box(g, back ? BONE[5] : INK, x + i * a * 0.44 + (j - hw / 2), y - s * 1.1 + v * i * s * 1.2, 0.5, M.max(0.5, s * 0.8)); }      // two narrow cuts; from behind, the day comes through them
    if (back) return; box(g, BONE[2], x - 0.3 * s * side, y + s * 0.4, M.max(0.5, 0.6 * s), 1.8 * s); box(g, BONE[1], x - a * 0.22, y + 4 * s, a * 0.44, M.max(0.5, 0.5 * s));
  }

  // ---------------------------------------------------------------- what the line can be. Every shape is N points, from the foot to the head, so that each can become each
  function shape(f) { var a = [], i; for (i = 0; i < N; i++) a.push(f(i / (N - 1), i)); return a; }
  function stand(x, lean, top) { return shape(function (u) { return [x + (lean || 0) * u * u, -(top || 54) * u]; }); }
  function rod(x0, y0, x1, y1) { return shape(function (u) { return [mix(x0, x1, u), mix(y0, y1, u)]; }); }
  function zig(x0, y0, x1, y1, amp, n) { return shape(function (u) { var t = u * n, k = M.abs((t % 1) * 2 - 1) * 2 - 1, a = M.atan2(y1 - y0, x1 - x0); return [mix(x0, x1, u) - M.sin(a) * k * amp, mix(y0, y1, u) + M.cos(a) * k * amp]; }); }
  function coil(x, y, r, n, up, a0) { return shape(function (u) { var a = (a0 || 0) + u * n * 2 * PI; return [x + M.cos(a) * r, y - up * u + M.sin(a) * r * 0.28]; }); }      // round something, from its feet up
  function roll(x, y, r, n, a0) { return shape(function (u) { var a = (a0 || 0) + u * n * 2 * PI; return [x + M.cos(a) * r * (1 - u * 0.85), y + M.sin(a) * r * (1 - u * 0.85)]; }); }      // a scroll seen from its end
  function self(x) { return SS && SS.o.thread ? man(SS).p : stand(x); }      // how he stands before he becomes something else
  function to(E, p, sec, e) { E.a = E.p || self(E.x || 0); E.m = 0; E.b = p; E.u = 0; E.p = E.a; tw(E, 'u', 1, sec, e); }
  function flow(E) { if (!E.b) return; var u = E.u, a = E.a, b = E.b; E.p = a.map(function (q, i) { return [mix(q[0], b[i][0], u), mix(q[1], b[i][1], u)]; }); if (u >= 1) { E.p = b; E.a = E.b = null; } }

  // ---------------------------------------------------------------- the room
  function home(S, E, sec, e) { if (!S.o.thread) { to(E, stand(S.V.x), sec, e); return; } if (!E.p) return; E.fn = E.a = E.b = null; E.m = 0.001; tw(E, 'm', 1, sec, e || 'io'); }      // he is himself again
  function state(S) { SS = S; N = S.o.thread ? 64 : 34; return S.o.E || (S.o.E = { hp: L.state(S.o).hp.r, w: 0, p: null, off: false, back: false, vib: 0, mask: null, hang: 1 }); }
  // He lies back: the red runs out of him, and he is a black line. It is all in the one part that tells the truth, thick, and it flies from there. two: { say, true: foot | sword | sign, u: 0..1 }
  var BLACK = [INK, INK, INK, INK, INK];
  function drained(S, g, ox, fy, two, z, q, t) {
    var n = M.ceil(two.u * N), up = two.true !== 'foot', l = up ? q.slice(N - n) : q.slice(0, n), r, i, x, y; if (l.length > 1) thread(g, l, ox, fy, 2.7, t, 0, 0, BLACK); if (two.u > 0.35) thread(g, ringOf(z.h[0], z.h[1], 4), ox, fy, 2.7, t, 0, 0, BLACK); if (two.true === 'sign' || two.u < 0.3) return;
    r = z[two.true]; thread(g, r, ox, fy, 5.4, t, 0); thread(g, r, ox, fy, 4, t, 0); x = up ? r[1][0] : z.f[0] - z.d * 3; y = up ? r[1][1] : z.f[1] - 6; l = []; for (i = 0; i < 9; i++) l.push([x + z.d * i * 2.6, y + i * (up ? 0.6 : -0.5) + M.sin(t * 10 - i * 0.9) * i * 0.45]); thread(g, l, ox, fy, 3, t, 0);
    if (!up && two.say.foot === 'G') for (i = -1; i < 2; i += 2) thread(g, [[z.f[0] + i * 11, -1], [z.f[0] + i * 16, -4], [z.f[0] + i * 19, -8]], ox, fy, 1.8, t, 0, 0, BLACK); if (two.say.foot === 'F') thread(g, [[z.f[0] - z.d * 10, 2], [z.f[0] - z.d * 24, 3]], ox, fy, 1.6, t, 0, 0, BLACK);
  }
  function him(S, g, ox, fy, part) {
    var E = state(S), V = S.V, t = S.o.thread ? S.st.clock : S.o.S.t, w = E.w, x = V.x, y = V.y, u, q, d = V.flip ? -1 : 1, mx, my, z; if (E.off) return;
    if (S.o.thread) {
      z = !E.p || E.m > 0 ? man(S) : null; q = E.p ? E.m > 0 ? E.p.map(function (p, i) { return [mix(p[0], z.p[i][0], E.m), mix(p[1], z.p[i][1], E.m)]; }) : E.p : z.p; thread(g, q, ox, fy, (E.th || 3) * (0.5 + 0.12 * (E.f === undefined ? 1 : E.f)), t, E.vib, part); if (part < 0) return;
      if (z && !(E.m < 0.8 && E.p)) thread(g, ringOf(z.h[0], z.h[1], 4), ox, fy, 1.8, t, 0); if (E.two && z) drained(S, g, ox, fy, E.two, z, q, t);      // his hips: the one place where it goes round twice
      mx = q[N - 1][0]; my = q[N - 1][1] - 2; x = E.mask ? E.mask.x : E.p ? mx : 0; y = E.mask ? E.mask.y : E.p ? my : 0; u = E.p ? E.m || 0 : 1; if (z) { x = mix(x, z.m[0], u); y = mix(y, z.m[1], u); }
      face(g, x - ox, fy + y, E.mask ? mix(E.mask.w, d * 0.95 * (E.nod === undefined ? 1 : E.nod), u) : d * 0.95 * (E.nod === undefined ? 1 : E.nod), E.mask ? mix(E.mask.s || 1, 0.95, u) : 0.95); return;
    }
    if (E.p) { line(S, g, ox, fy, E.p, E.th || 3, RED, E.vib, part); if (part < 0) return; q = E.p[N - 1]; mx = q[0]; my = q[1] - 2; }
    else if (M.abs(w) < 0.13) { q = shape(function (u) { return [x + M.sin(t * 1.9 - u * 2.6) * 2.4 * u + M.sin(t * 4.7 + u * 7) * 0.7, y - 55 * u]; }); line(S, g, ox, fy, q, 3, RED, E.vib); }
    else paper(g, sheet(S, V, E.hang > 0.3), x - ox, fy + y, w);
    if (E.mask) face(g, E.mask.x - ox, fy + E.mask.y, E.mask.w, E.mask.s || 1); else if (E.p) face(g, mx - ox, fy + my, 0.9, 0.9);
    else if (E.hang > 0.3 || M.abs(w) < 0.13) face(g, x + d * (4 + 9 * E.hang) * (M.abs(w) < 0.13 ? 1 : M.max(0.4, M.abs(w))) + M.sin(t * 1.4) * 1.6 - ox, fy + y - 48 + M.sin(t * 2.1) * 2, M.cos(t * 0.8) * 0.25 + 0.8, 1);
  }
  function keep(S) {                                                    // the stage shows you; he is shown by us
    var st = S.st, E = state(S); if (S.busy || st.nil && st.nil.S === S && st.nil.f === st.front) return;
    function mine() { if (S.o.room === 7 && S.o.E === E && !S.o.deed) return true; S.V.alpha = 1; if (st.front === f) st.front = null; if (st.behind === b) st.behind = null; st.nil = null; return false; }
    function b(g, ox, fy) { if (mine() && (E.back || E.ring)) him(S, g, ox, fy, E.ring ? -1 : 0); } function f(g, ox, fy) { if (mine() && !E.back) him(S, g, ox, fy, E.ring ? 1 : 0); }
    st.nil = { S: S, f: f }; st.front = f; st.behind = b;
  }
  function pack(p, d) { var r = {}, k; for (k in p) r[k] = p[k]; r.q = d.q; return r; }
  var LEFT = [      // what has been rubbed out, in the order in which even the traces go: f(x, y) -> how far from the pencil's line. x from the left edge of the page, y up from the ground
    function (x, y) { return M.abs(M.hypot(x - 96, y - 66) - 62); },                                                                                       // a low sun
    function (x, y) { return y < 20 ? 9 : M.min(M.abs(x - 40 - M.sin(y / 30) * 3), M.abs(x - 262 + M.sin(y / 23) * 4), M.abs(y - 190 + 24 * M.sin((x - 40) / 222 * PI))); },      // a cloth between two ropes
    function (x, y) { if (x < 176 || x > 268 || y < 60 || y > 180) return 9; x = K.md(x - 176, 30); y = K.md(y - 60, 40); return x > 21 || y > 29 ? M.min(M.abs(x - 21), M.abs(y - 29)) + 1 : M.min(x, 20 - x, y, 28 - y, M.abs(x - 10)); },      // windows
    function (x, y) { return y < 58 ? 9 : M.min(M.abs(x - 128), M.abs(x - 141), M.abs(x - 170), M.abs(x - 183 + y * 0.04)); },                                      // strings
    function (x, y) { if (y > 46) return 9; var r = M.floor(y / 15), u = K.md(x + r * 9, 19) - 9.5; return M.abs(M.hypot(u, (y - r * 15) * 1.1) - 7.5); },                  // rows of heads
    function (x, y) { return M.min(M.abs(M.max(M.abs(x - 150) - 92, M.abs(y - 128) - 78)), M.abs(M.hypot(x - 178, y - 142) - 27)); }                                 // your button, and the hole in it
  ];
  // The page has been torn out, from corner to corner. What is left of it is one white wedge with a hard edge, and you two stand on it; where it has gone it is black, and there the other rooms are still faintly scratched.
  // They go out one after the other as his health goes, and the white takes a little more of the black. o.slide: how far the tear is pushed aside; o.jolt: until then (o.S.t) the page lies the other way round, a hit
  var PW = 420, PH = 330, AT = [[-4, 62], [44, -14], [-98, 22], [-34, 10], [0, 84], [-44, 26]];      // AT: where in the black each trace is
  function torn(x) { return 52 + M.max(0, x - 24) * 1.18 + (K.big(x + 90, 3, 15) - 0.5) * 11 + (h((x + 300) / 5 | 0, 8, 6) - 0.5) * 9; }      // x of the world -> how high the paper is there
  // Pieces of the earlier rooms, torn into the empty page by your cuts, the last one on top. o.pieces: [{ c: [drawings of it], k: 0..1 how far it is open, x, y: where it was cut open, r: how large, w: S a cut from edge to edge, G burst open, F a ring, s: seed }]
  // Behind him it stays paper: he is only a line, and nothing may make it hard to read. o.sheetAt: x of that paper
  function hole7(g, q, cx, fy, e) {
    var x = q.x - cx, y = fy + q.y, i, a, w, r = q.r * q.k + (e || 0), n; g.beginPath();
    if (q.w === 'S') { for (n = -1; n < 2; n += 2) for (i = -13; i < 14; i++) { a = i * n * 24; w = (r * 0.8 * (0.8 + 0.4 * h(i, n + q.s, 61)) + 5 * h(i, n, 62)) * n; g.lineTo(q2(x + w - a * 0.55), q2(y + a)); } }
    else { n = q.w === 'G' ? 26 : 34; for (i = 0; i < n; i++) { a = i / n * 2 * PI; w = r * (q.w === 'G' ? (i & 1 ? 0.78 : 1.25) * (0.8 + 0.4 * h(i, q.s, 63)) : 1 + 0.12 * (h(i, q.s, 64) - 0.5)); g.lineTo(q2(x + M.cos(a) * w), q2(y + M.sin(a) * w * 0.95)); } } g.closePath();
  }
  function pieces(p) {
    var g = p.g, V = p.o.sheetAt, i, l = p.o.pieces; for (i = 0; i < l.length; i++) if (l[i].k > 0.01) {
      var q = l[i], c = q.c[p.v % q.c.length]; g.save(); hole7(g, q, p.cx, p.fy, 3); g.fillStyle = R.Pal.hex[INK]; g.fill(); hole7(g, q, p.cx, p.fy, 1.5); g.fillStyle = R.Pal.hex[BONE[5]]; g.fill(); hole7(g, q, p.cx, p.fy, 0); g.clip(); g.imageSmoothingEnabled = false;
      box(g, INK, 0, 0, 180, 700); g.drawImage(c, -p.cx, p.fy - 330); g.drawImage(c, 0, 0, 26, 390, -26 - p.cx, p.fy - 330, 26, 390); g.drawImage(c, 154, 0, 26, 390, 180 - p.cx, p.fy - 330, 26, 390); g.restore();
    }
    if (V === undefined || V === null || !l.length || l[l.length - 1].k < 0.3) return; g.save(); g.beginPath(); for (i = 0; i < 46; i++) { var a = i / 46 * 2 * PI, w = 0.86 + 0.16 * h(i, 1, 65) + 0.12 * h(i >> 2, 2, 66) + 0.03 * h(i, p.v, 67); g.lineTo(q2(V - p.cx + M.cos(a) * 47 * w), q2(M.min(p.fy + 1, p.fy - 36 + M.sin(a) * 50 * w))); } g.closePath(); g.lineWidth = 3; g.strokeStyle = R.Pal.hex[INK]; g.stroke(); g.fillStyle = R.Pal.hex[BONE[5]]; g.fill(); g.clip(); g.drawImage(p.q.page[p.v].get(p.hue), V - 150 - p.cx, p.fy + 12 - PH); g.restore();
  }
  // the page may hold a piece of any of them, so its palette holds the inks of all
  if (G.color) G.color('liar', { by: function (o) { var n = o.room || 1; return n === 7 ? ['liar7', 'liar1', 'liar2', 'liar3', 'liar4', 'liar5', 'liar6'] : ['liar' + n].concat(o.rip ? ['liar' + o.rip.to] : []); } });
  L.room(7, {
    near: 60, far: 70,
    build: function (K) {
      return {
        page: K.sheets(PW, PH, function (x, y, v) {                   // its left end is 60 left of the world's 0, its foot is the ground
          var e = torn(x - 60) - (PH - 12 - y), f = K.fl(x + v * 40, y + v * 9), s = K.st(x + v * 17, y + v * 29), u; if (y > PH - 6 + K.big(x, v * 7, 9) * 5) return -1; e += (f - 0.5) * 3;
          if (e < -9) return -1; if (e < -1.5) { u = K.big(x + 40, 5, 23) * 9; return -e < u ? (s > 0.6 ? 2 : f > 0.55 ? 4 : 3) : -1; }                  // the ply under it, grey, torn a little further
          if (e < 1.5) return f > 0.3 ? 5 : 3; if (e < 9 && s > 0.5 + e * 0.045) return 4;
          u = K.big(x + 40, y * 0.8, 46); return s > 0.985 - M.max(0, u - 0.6) * 0.3 ? 4 : e < 30 && s < 0.4 - e * 0.012 ? 5 : 6;
        }),
        dark: K.sheets(PW, PH, function (x, y, v) { var s = K.st(x + v * 11, y + v * 23), r = K.big(x, y, 40); return s > 0.93 - r * 0.12 ? 1 : 0; }),
        left: LEFT.map(function (f, i) { return K.sheet(300, 250, function (x, y) { var d = f(x - AT[i][0] + K.big(x, y, 13) * 3, 250 - y - AT[i][1] - K.big(y, x, 11) * 3), s = K.st(x + i * 31, y), r = K.big(x + i * 70, y, 24); return d < 1.2 && r < 0.7 && s > 0.3 ? (s > 0.72 ? 3 : 2) : -1; }); }),
        ground: K.sheets(PW, 84, function (x, y, v) { var s = K.st(M.round(x * 0.5) + v * 31, y * 5 + v * 13), f = K.fl(x + v * 21, y), a = 5 - 2.4 * M.abs((x - 150) / 210); if (y < 11) return (11 - y) / a + (f - 0.5) * 0.7 > 1 ? -1 : s > 0.92 ? 4 : s > 0.84 ? 2 : 0; if (y < 17) return s > 0.94 ? 3 : 0; return K.st(M.round(x * 0.35) + v * 5, y * 3) > 0.9 + (y - 17) * 0.0015 ? (y < 40 ? 2 : 1) : 0; })
      };
    },
    back: function (p) {
      var S = p.o.S, E = p.o.E, i, g = p.g, k = S && E ? (E.hp - S.hp.r) / (E.hp || 1) : 0, s = p.o.slide === undefined ? k * 40 : p.o.slide, x = -60 - p.cx, j = p.v, m = S && p.o.jolt > S.t; if (m) { g.save(); g.translate(180 - 2 * p.cx, 0); g.scale(-1, 1); }
      g.drawImage(p.q.dark[j].get(p.hue), x, p.fy + 12 - PH);
      for (i = 0; i < 6; i++) if (k < (i + 1) / 7 && !(p.o.bare > i)) g.drawImage(p.q.left[i].get(p.hue), x + (j === i % 3 ? 1 : 0), p.fy - 250 + (j === 2 ? 1 : 0));      // one trace after the other goes, as his health does
      g.drawImage(p.q.page[j].get(p.hue), M.round(x - s), p.fy + 12 - PH); if (m) g.restore();
    },
    floor: function (p) { var c = p.o.cut || 0, x = -60 - p.cx; if (!p.o.noline) p.g.drawImage(p.q.ground[p.v].get(p.hue), x, p.fy - 10 + c); if (p.o.pieces) pieces(p); },
    tick: function (S, dt) {
      var E = state(S), s = S.o.S, V = S.V, a, w; if (S.o.deed) return; keep(S); V.alpha = 0; if (E.fn) E.p = E.fn(); else flow(E); E.vib = M.max(0, E.vib - dt * E.vib * 3.2 - dt); if (S.busy) return;
      E.off = E.back = false; E.mask = null; if (E.p) E.p = null;
      if (s.pick) { w = 1; a = 9; } else { a = M.sin(s.t * 0.62 + 0.4); w = a * a * a * (0.35 + 0.65 * s.hp.r); a = 5; } if (s.hit && s.t - s.hit.t < 0.3) E.vib = M.max(E.vib, 3);
      E.w += (w - E.w) * M.min(1, dt * a); E.hang += ((s.pick ? 0 : 1) - E.hang) * M.min(1, dt * a);
    }
  });

  // ---------------------------------------------------------------- the blows. In all of them d is the way from the winner to the loser
  function add(cell, id, who, fl, fn) {
    L.add([7], cell, id, who, fl, function* (c, A, Z, d, S) { var E = state(S); clean(E); S.V.alpha = 0; tw(E, 'hang', 0, 0.1); try { yield* fn(c, S, E, S.kit, A, Z, d); } finally { clean(E); S.P.alpha = 1; } });
  }
  function clean(E) { E.off = E.back = E.ring = false; E.two = null; E.m = 0; E.nod = 1; E.p = E.a = E.b = E.fn = E.mask = null; E.th = 3; E.u = 0; }
  function own(V) { var q; if (!(SS && SS.o.thread)) return { x: V.x, y: -50, w: 0.9, s: 1 }; q = man(SS); return { x: q.m[0], y: q.m[1], w: q.d * 0.95, s: 1 }; }      // where his mask is now
  function whole(E, sec) { if (SS && SS.o.thread) { home(SS, E, sec || 0.2); return; } clean(E); E.w = 0.05; tw(E, 'w', 1, sec || 0.2, 'out'); }
  function thin(E, sec) { tw(E, 'w', 0, sec || 0.12, 'in'); }
  function draw(S, f, back) { S.fx[back ? 'back' : 'front'].push(f); }
  function wipe(S, own) { var q = S.fx; q.own = q.own || own; q.back.length = q.front.length = 0; if (q.own) q.front.push(function (g, ox, fy) { him(S, g, ox, fy); }); }      // own: a scene outside of a blow, where the room's own hand is still

  function shot(S, z, x) { var m = S.kit.cam; S.P.free = S.V.free = true; m.zf = m.zt = z; m.hold = m.foc = x; m.look = 0; m.fast = 9; }      // a cut: from this picture on the eye is here. out(): the whole page again
  function out(S, x) { shot(S, 1, x === undefined ? 90 : x); S.P.free = S.V.free = false; }
  // A hit in this room: the page snaps over and lies the other way round, and a black fold runs through it from edge to edge, through the place where it hit. Four pictures, then it lies as before.
  // a: how the fold lies (0 flat .. 1.57 upright). No star
  function land(c, S, d, a, y) {
    var f = R.Art.fx7, o = f && f.hit, x = c.L.x; if (f) f.hit = function () {}; try { H.land(c, S, d); } finally { if (f) f.hit = o; } fold(S, x, y === undefined ? c.L.y - 24 : y, d, a);
  }
  function fold(S, x, y, d, a, still) {
    var o = S.o, t1 = o.S.t + 0.13, m = M.tan(a === undefined ? 0.35 : a) * d; if (M.abs(a) > 0.9) x += d * 24;      // an upright fold stands behind who is hit, never in him
    if (!still) o.jolt = t1;
    draw(S, function (g, ox, fy) { var X, u, w, n = -1e9, q; if (o.S.t > t1) return; for (X = -230; X < 230; X += 2) { u = M.abs(X) / 230; w = 9 * (1 - u) * (1 - u) + 1; q = X * m + (h((X + 400) / 14 | 0, 1, 51) - 0.5) * 9 * (0.3 + u); if (M.abs(q) > 230) continue; if (M.abs(m) > 1 && n > -1e8) box(g, INK, x + X - ox - w / 3, fy + y + M.min(q, n), 2 + w * 0.7, M.abs(q - n) + 1); else box(g, INK, x + X - ox, fy + y + q - w / 2, 2, w); n = q; } }, true);
  }

  // He lies down and is the ground, the whole page long. You stand on a string, and he plucks it.
  add('S', 'pluck', 'r', '', function* (c, S, E, k, V, P, d) {
    var x0 = V.x - d * 60, x1 = P.x + d * 110, m; H.near(S, 1); thin(E); k.play(P, 'dash', 0.2); k.go(P, P.x - d * 16, 0.2, k.eOut); sfx('whoosh_f', 1.2, 0.5); yield 0.16; k.play(P, 'thrust', 0.2, 0, 1);
    E.p = self(V.x); E.mask = own(V); to(E, rod(x0, -1.5, x1, -1.5), 0.24, 'in'); tw(E.mask, 'x', P.x + d * 44, 0.24, 'in'); tw(E.mask, 'y', -7, 0.24, 'in'); yield 0.24;      // your thrust meets nobody
    sfx('string', 0.5, 0.8); k.shake(3); E.vib = 4; k.puff(P.x + d * 60, 60, false); yield 0.2; k.play(P, 'land', 0.3, 0, 1); yield 0.22; sfx('string', 0.7, 0.4); m = P.x; shot(S, 1.7, m + d * 10);
    function bow(y, w) { return shape(function (u) { var x = mix(x0, x1, u), a = (x - m) / w; return [x, -1.5 + y * M.exp(-a * a)]; }); }
    to(E, bow(17, 34), 0.3, 'out'); P.sink = true; k.lift(P, 14, 0.3, k.eOut); sfx('yank', 0.6, 0.8); yield 0.36; P.sink = false;
    to(E, bow(-58, 30), 0.05, 'in'); sfx('string', 1.4); sfx('cut_big', 1.1, 0.7); k.lift(P, -30, 0.05); yield 0.05; land(c, S, d, 1.35); E.vib = 15; yield 0.03; out(S); k.play(P, 'flung'); P.airborne = true; P.trail = 0.4; k.go(P, m + d * 20, 0.95, k.eLin); k.lift(P, -128, 0.4, k.eOut); k.puff(m - 9, -80, true); k.puff(m + 9, 80, true); tw(E.mask, 'y', -30, 0.12); yield 0.09;
    to(E, bow(0, 30), 0.1); E.vib = 13; tw(E.mask, 'y', -7, 0.25, 'in'); yield 0.32; home(S, E, 0.3, 'in'); tw(E.mask, 'x', V.x, 0.3); tw(E.mask, 'y', -50, 0.3); k.lift(P, 0, 0.36, k.eIn); yield 0.24; k.play(P, 'slam', 0.4, 0, 3); yield 0.12; P.airborne = false; P.y = 0; k.shake(4); sfx('land', 0.6); k.puff(P.x, 70, true); whole(E, 0.25); k.play(V, 'bow'); yield 0.75; k.play(P, 'getup7', 0.8, 2, 6); yield 0.6;
  });

  // Your cut goes through him, and now there are two of him. Two lines and a face for a screw: he is a pair of scissors, and you stand between the blades.
  add('G', 'shears', 'r', '', function* (c, S, E, k, V, P, d) {
    var a = { o: 0, y: 26, x: V.x, r: 0 }, x; H.near(S, 1.2, (P.x + V.x) / 2); thin(E, 0.1); k.play(P, 'dash', 0.14); P.trail = 0.2; k.go(P, V.x - d * -34, 0.14, k.eIn); yield 0.07; k.cut(P, 'strike', 0.08); yield 0.08; x = V.x; sfx('clash_s', 1.5, 0.6); sfx('screen_cut', 1.2, 0.5); k.line(x + d * 12, -20, x - d * 16, -36, 3, 0.16, 23, 23); k.hold(0.06); E.off = true;
    draw(S, function (g, ox, fy) {
      var i, s, r, q, n; for (i = -1; i < 2; i += 2) {
        if (a.r < 1) { r = a.r; q = -27 + i * mix(14, 0, r); s = mix(PI / 2, 0, r); n = 13 + 26 * r; line(S, g, ox, fy, [[a.x + i * 4 * (1 - r) - M.cos(s) * n, q - M.sin(s) * n], [a.x + i * 4 * (1 - r) + M.cos(s) * n, q + M.sin(s) * n]], 3); continue; }
        s = i * a.o; q = [a.x + d * 70 * M.cos(s), -a.y + 70 * M.sin(s)]; r = [a.x - d * 24 * M.cos(s), -a.y - 24 * M.sin(s)]; line(S, g, ox, fy, [r, [a.x, -a.y], q], 4); line(S, g, ox, fy, roll(r[0] - d * 8, r[1] - 5 * i, 8, 1).map(function (p) { p[0] = r[0] - d * 8 + (p[0] - r[0] + d * 8); return p; }).slice(0, 1).concat(ringOf(r[0] - d * 7, r[1] - 3 * i, 8)), 3);
      }
      face(g, a.x - ox, fy - a.y, 0.9, a.r < 1 ? 0.9 : 1.1);
    });
    k.play(P, 'lowguard', 0.2); yield 0.24; tw(a, 'r', 1, 0.22, 'in'); k.play(P, 'idle', 0.2); yield 0.23; sfx('draw', 1.2, 0.8); shot(S, 1.35, P.x - d * 14); tw(a, 'o', 0.62, 0.24, 'out'); tw(a, 'x', P.x - d * 34, 0.3, 'out'); k.play(P, 'guard', 0.14, 0, 1); yield 0.36;      // it opens, and it is wide
    tw(a, 'o', 0.05, 0.07, 'in'); tw(a, 'x', P.x - d * 30, 0.07, 'in'); yield 0.065; shot(S, 1.6, P.x - d * 12); sfx('clash_s', 0.7); land(c, S, d, 1.1); k.line(P.x - d * 30, -30, P.x + d * 60, -24, 5, 0.22, 23, 23); k.play(P, 'swept', 0.2); sfx('draw', 1.8, 0.7); yield 0.07; out(S); k.go(P, P.x + d * 44, 0.5, k.eOut); k.hop(P, P.x + d * 44, 20, 0.46); k.play(P, 'whirl', 0.46); P.land = 'crouchland'; yield 0.16;
    tw(a, 'o', 0.4, 0.12); yield 0.14; tw(a, 'o', 0.05, 0.08); sfx('clash_s', 1.3, 0.6); yield 0.14; tw(a, 'o', 0.4, 0.12); yield 0.14; tw(a, 'o', 0.05, 0.08); sfx('clash_s', 1.5, 0.4); yield 0.2;      // twice more, at nothing, pleased with himself
    V.x = V.px = a.x; E.off = false; wipe(S); E.p = rod(a.x - d * 24, -a.y, a.x + d * 60, -a.y); home(S, E, 0.22, 'in'); yield 0.24; whole(E); k.play(V, 'idle'); yield 0.3;
  });
  function ringOf(x, y, r) { var a = [], i; for (i = 0; i < 9; i++) a.push([x + M.cos(i * PI / 4) * r, y + M.sin(i * PI / 4) * r * 0.8]); return a; }

  // You hold your Guard before you. He does not look at it: he takes you by the edge, turns you, and you are as thin as he is.
  add('F', 'turned', 'r', '', function* (c, S, E, k, V, P, d) {
    var u = { w: 1, r: 0, x: P.x, y: 0, th: 0 }; k.play(P, 'guard', 0.2, 0, 1); tw(E, 'w', 1, 0.1); k.play(V, 'walk'); k.go(V, P.x - d * 38, 0.5, k.eIO); H.near(S, 1.45, P.x - d * 18); sfx('step', 0.8, 0.5); yield 0.26; sfx('step', 0.86, 0.5); yield 0.26;
    k.play(V, 'catch', 0.2, 0, 1); yield 0.2; P.alpha = 0; sfx('tick', 0.7); shot(S, 1.75, P.x - d * 14);
    draw(S, function (g, ox, fy) { if (M.abs(u.w) > 0.11) paper(g, sheet(S, P), u.x - ox, fy + u.y, u.w, { r: u.r }); else line(S, g, ox, fy, [[u.x + M.sin(u.r) * 0, u.y], [u.x + M.sin(u.r) * 40, u.y - M.cos(u.r) * 40]], 2.4, P7.wood); });
    tw(u, 'w', 0.3, 0.18); yield 0.22; tw(u, 'w', 0.7, 0.12); yield 0.14; tw(u, 'w', 0, 0.16, 'in'); sfx('curtain', 1.6, 0.5); yield 0.2; k.play(V, 'fold'); yield 0.36;      // you, seen from the side. He lets go of you with two fingers
    k.cut(V, 'kick', 0.1); yield 0.1; land(c, S, d, -1.15); yield 0.07; u.th = PI / 2; out(S); P.alpha = 0; sfx('whoosh_s', 1.5); tw(u, 'x', cl(P.x + d * 36, 34, 146), 1.05, 'out'); tw(u, 'y', -64, 0.3, 'out'); S.fx.hook = function (dt) { if (S.fx.fl) { u.th += dt * 8; u.w = M.cos(u.th); u.r = d * 0.5 * M.sin(u.th * 0.6); } }; S.fx.fl = 1; yield 0.32;
    tw(u, 'y', -34, 0.3); yield 0.3; tw(u, 'y', -2, 0.32); sfx('whoosh_f', 0.8, 0.3); k.play(V, 'idle', 0.3); yield 0.33; S.fx.fl = 0; u.w = 0; tw(u, 'r', d * PI / 2, 0.14, 'in'); yield 0.18; sfx('tick', 0.5); yield 0.22;      // down like a leaf, and flat
    P.x = P.px = u.x; u.r = 0; u.w = 0.1; k.play(P, 'skid'); tw(u, 'w', 1, 0.16, 'back'); sfx('leap', 1.3, 0.5); yield 0.17; P.alpha = 1; wipe(S); k.play(P, 'stagger', 0.5); yield 0.4;
  });

  // He winds himself round you to make you dizzy, nearer and nearer, his face goes round with him. One cut goes through every turn of him.
  add('S', 'unwound', 'p', '', function* (c, S, E, k, P, V, d) {
    var a = { r: 40, a: d > 0 ? 0 : PI, up: 40, n: 0.6 }, x = P.x, bits = [], t = 0, i; H.near(S, 1.35, x + d * 8); thin(E, 0.1); yield 0.1; shot(S, 1.3, x + d * 14); E.p = self(V.x); E.a = null; to(E, coil(x, -3, 40, a.n, 40, a.a), 0.16, 'in'); sfx('whoosh_f', 0.8, 0.6); k.play(P, 'guard', 0.14, 0, 1); yield 0.17;
    E.fn = function () { var q = coil(x, -3, a.r, a.n, a.up, a.a); E.mask = { x: q[N - 1][0], y: q[N - 1][1] - 3, w: M.cos(a.a + a.n * 6.28) * 0.9, s: 0.9 }; return q; }; E.ring = true; tw(a, 'a', a.a + d * 15, 0.85, 'lin'); tw(a, 'n', 4, 0.6); tw(a, 'r', 17, 0.85, 'in');
    for (i = 0; i < 4; i++) { P.flip = !P.flip; sfx('whoosh_f', 0.9 + i * 0.15, 0.4); yield 0.17; } P.flip = d < 0; k.play(P, 'spincut', 0.2, 0, 2); shot(S, 1.7, x + d * 6); yield 0.17;
    E.fn = null; E.ring = false; E.off = true; bits = shape(function (u, i) { return i; }).slice(0, N > 40 ? N - 6 : N - 3).filter(function (i) { return i % (N > 40 ? 6 : 3) === 0; }).map(function (i) { var q = E.p.slice(i, i + (N > 40 ? 7 : 4)), s = q[1][0] < x ? -1 : 1; return { q: q, vx: s * (50 + 90 * h(i, 1, 61)), vy: -60 - 120 * h(i, 2, 61), x: s * 13, y: -4, f: 0 }; });
    V.x = V.px = x + d * 24; k.cut(P, 'spin', 0.01); k.arc(P, 0, 34, 1); sfx('screen_cut', 1.1); land(c, S, d, 0.12); k.line(x - 52, -20, x + 52, -26, 4, 0.2, 23, 23);
    draw(S, function (g, ox, fy) { bits.forEach(function (b) { line(S, g, ox, fy, b.q.map(function (p) { return [p[0] + b.x, M.min(-1, mix(p[1] + b.y, -1.5, b.f))]; }), 2.6); }); if (E.mask) face(g, E.mask.x - ox, fy + E.mask.y, E.mask.w, 1); });
    E.mask = { x: x + d * 20, y: -40, w: 0.9, s: 1 }; tw(E.mask, 'x', x + d * 66, 0.6, 'out'); tw(E.mask, 'y', -5, 0.6, 'in'); yield 0.07; out(S);
    S.fx.hook = function (dt) { bits.forEach(function (b) { if (t < 9) { b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.q[1][1] + b.y > -2) { b.vy = 0; b.vx *= 0.8; b.f = M.min(1, b.f + dt * 8); b.y = -2 - b.q[1][1]; } } }); }; yield 0.7; k.play(P, 'idle', 0.3); yield 0.2;
    V.x = V.px = x + d * 66; t = 9; bits.forEach(function (b, i) { b.f = 1; tw(b, 'x', V.x - b.q[1][0], 0.2 + i * 0.03, 'in'); }); for (i = 0; i < 4; i++) { sfx('string', 0.8 + i * 0.12, 0.35); yield 0.13; }      // the pieces come back to the face like hair to a comb
    E.off = false; wipe(S); E.p = zig(V.x - 9, -1, V.x + 9, -3, 2, 5); to(E, zig(V.x, 0, V.x, -54, 4, 6), 0.22, 'out'); tw(E.mask, 'y', -52, 0.2, 'out'); yield 0.24; home(S, E, 0.2); E.vib = 5; yield 0.3;
  });

  // He makes himself a lance. It meets your Guard and folds up against it like a rule, all of him, down to the length of a hand: then you let him go.
  add('G', 'rule', 'p', '', function* (c, S, E, k, P, V, d) {
    var x = P.x + d * 17, y = -21, X; H.near(S, 1.25, (P.x + V.x) / 2 - d * 4); thin(E, 0.1); yield 0.08; E.p = self(V.x); to(E, rod(V.x + d * 24, y - 3, V.x - d * 12, y), 0.18); k.play(P, 'guard', 0.2, 0, 1); sfx('draw', 1.4, 0.6); yield 0.2; to(E, rod(V.x + d * 34, y - 4, V.x + d * 4, y), 0.2, 'out'); yield 0.24;
    to(E, rod(x + d * 56, y, x, y), 0.07, 'in'); sfx('whoosh_s', 1.4); yield 0.065; k.play(P, 'parry', 0.2, 0, 1); H.clang(S, x, y, 0.8, H.rad(d, 0.5)); to(E, zig(x + d * 34, y, x, y, 13, 5), 0.11, 'out'); k.go(P, P.x - d * 7, 0.2); k.shake(3); for (X = 0; X < 4; X++) { sfx('tick', 1.6 - X * 0.2, 0.8); yield 0.028; } shot(S, 1.75, x + d * 6); to(E, zig(x + d * 17, y, x, y, 17, 5), 0.3); E.mask = { x: x - d * 1, y: y, w: 0.35, s: 1 }; sfx('string', 1.7, 0.5); yield 0.42;
    k.play(P, 'pushaside', 0.18, 0, 2); yield 0.07; V.x = V.px = x + d * 10; land(c, S, d, 0.7, -10); yield 0.07; out(S); X = x + d * 74; E.mask = null; to(E, rod(X + d * 10, -34, X - d * 40, -26), 0.12, 'out'); sfx('string', 0.6); k.spark(x, y, 12, H.rad(d, 0), 1, 260, 23, 22); yield 0.12; to(E, rod(X, 0, X - d * 16, -55), 0.09, 'in'); yield 0.09;      // he goes into the ground at the far side of the page, and trembles
    V.x = V.px = X; E.vib = 12; sfx('string', 0.9); sfx('stone', 1.2, 0.5); k.shake(3); k.puff(X, d * 40, true); yield 0.3; k.play(P, 'idle', 0.3); E.vib = 8; yield 0.3; home(S, E, 0.3); yield 0.34;
  });

  // He is all Guard, flat and wide. You go round him: from the side there is nothing there. So you take the edge, and roll him up like a carpet.
  add('F', 'carpet', 'p', '', function* (c, S, E, k, P, V, d) {
    var u = { k: 0, r: 0 }, x = V.x, q; H.near(S, 1.3, x - d * 6); tw(E, 'w', 1.1, 0.1); k.play(V, 'guard', 0.16, 0, 1); yield 0.16; S.st.top = 'r'; k.play(P, 'sprint'); k.go(P, x + d * 40, 0.44, k.eLin); sfx('dash', 1.2, 0.6); yield 0.44; S.st.top = 'p'; P.flip = d > 0; k.play(P, 'pushaside', 0.14, 0, 1); sfx('tick', 0.8); yield 0.12; E.off = true;
    draw(S, function (g, ox, fy) {
      if (u.r) return; var e = mix(38, -30, u.k), l = 130 + (d > 0 ? -45 : -e), i, R0 = 3 + u.k * 5, X = x + d * (e + 34 * u.k), z; if (S.o.thread) {      // where he is only the line it is wound up into a spring, with his mask on top
        z = man(S); if (u.k < 0.96) line(S, g, ox, fy, z.p.map(function (p) { var t = p[0] + d * 34 * u.k; return [d > 0 ? M.min(X, t) : M.max(X, t), p[1]]; }), 3);
        line(S, g, ox, fy, shape(function (v) { return [X + M.sin(v * PI * 13 + u.k * 9) * R0 * 1.4, -1 - 56 * v]; }), 3); face(g, mix(z.m[0] + d * 34 * u.k, X, cl(u.k * 1.5, 0, 1)) - ox, fy + mix(z.m[1], -63, cl(u.k * 1.5, 0, 1)), z.d * 0.95 * M.cos(u.k * 9), 0.95); return;
      }
      paper(g, sheet(S, V), x + d * 34 * u.k - ox, fy, 1, { clip: d > 0 ? [l, 0, 130 + e, 200] : [l, 0, 175, 200] });
      box(g, INK, X - R0 - 0.5 - ox, fy - 61, R0 * 2 + 1, 61); for (i = 0; i < 9; i++) { box(g, RED[i & 1 ? 2 : 3], X - R0 + K.md(i * 7 + u.k * 60, R0 * 2 - 1) - ox, fy - 58 + i * 6.4, 1.5 + h(i, 1, 71) * 2, 6); } box(g, BONE[4], X + (d > 0 ? -R0 : R0 - 1) - ox, fy - 58, 1, 54); line(S, g, ox, fy, roll(X, -61, R0, 2, u.k * 9).map(function (p) { return [p[0], -61 + (p[1] + 61) * 0.4]; }), 1.4);
    });
    k.play(P, 'sprint'); shot(S, 1.5, x - d * 2); P.x = x + d * 60; k.go(P, x + d * 26, 0.42, k.eIn); tw(u, 'k', 1, 0.42, 'in'); P.flip = d > 0; sfx('curtain', 1.2, 0.8); yield 0.42; k.go(P, x - d * 30, 0.3, k.eIO); yield 0.3; P.flip = d < 0; k.play(P, 'bigboot', 0.2, 0, 1); sfx('step', 0.6); yield 0.17; k.cut(P, 'kick', 0.07); yield 0.07;
    V.x = V.px = x + d * 4; land(c, S, d, 0.3); yield 0.07; out(S); u.r = 1; E.w = 0; wipe(S); E.off = false; E.th = 2.6; u.x = x + d * 4; u.a = 0; E.fn = function () { return roll(u.x, -11, 11, 3.4, u.a); }; tw(u, 'x', x + d * 40, 0.6, 'out'); tw(u, 'a', d * 13, 0.6, 'out'); E.mask = { x: x, y: -58, w: 0.8, s: 1 }; tw(E.mask, 'x', x + d * 30, 0.6, 'out'); tw(E.mask, 'y', -6, 0.6, 'in'); sfx('shove', 0.8); sfx('whoosh_s', 0.7); yield 0.62;
    q = u.x; E.fn = null; to(E, rod(q - d * 14, -1.5, q + d * 46, -1.5), 0.22, 'out'); sfx('curtain', 1.6, 0.7); k.play(P, 'idle', 0.3); yield 0.4; V.x = V.px = q + d * 6; home(S, E, 0.26, 'in'); tw(E.mask, 'x', V.x, 0.26); tw(E.mask, 'y', -52, 0.26); yield 0.28; E.vib = 4; yield 0.2;      // rolled out again, and up
  });

  // ---------------------------------------------------------------- how you get here, and the blow in the cloth
  function show(S, n, g, t, cx, fy, now) {                              // the picture of a room, without colour; now: as it is, else as it was half-way through its fight
    var d = L.rooms[n], s = S.o.S, o = {}, i; if (!d || !d.back) throw 0; L.sheets(d); if (G.lay) G.lay('liar' + n, 'back'); for (i in S.o) o[i] = S.o[i]; o.rip = null; o.room = n;
    if (!now) { o.E = null; o.bare = 0; o.S = {}; for (i in s) o.S[i] = s[i]; o.S.hp = { p: 1, r: n === 7 ? 1 : 0.6 }; o.S.pick = o.S.hit = null; o.S.room = n; }
    i = { g: g, t: t, cx: cx, cy: 0, fy: fy, o: o, hue: 0, m: ST.HUES[0], v: M.floor(t * 6) % 3, q: d.q, K: K, wind: 0 }; g.save(); box(g, INK, 0, 0, 180, 700); d.back(i); if (d.floor) d.floor(i); if (d.front) d.front(i); g.restore();
  }
  function other(S, n, v) {                                             // the same as a card: 180 x 260, the ground at 200
    var q = document.createElement('canvas'), g, i; q.width = 180; q.height = 260; g = q.getContext('2d'); g.imageSmoothingEnabled = false;
    try { show(S, n, g, 3 + v / 6, 0, 200); } catch (e) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; box(g, INK, 0, 0, 180, 260); for (i = 0; i < 150; i++) box(g, ST.HUES[0][n === 7 ? 5 : 1 + (i + n) % 5], 12 + h(i, n, 81) * 110, 10 + h(i, n, 82) * 180, 20 + 50 * h(i, n, 83), 2 + h(i, n, 84) * 7); }
    return q;
  }
  function tall(S, n, v) { var q = document.createElement('canvas'), g; q.width = 180; q.height = 390; g = q.getContext('2d'); g.imageSmoothingEnabled = false; show(S, n, g, 3 + v / 6, 0, 330); return q; }      // the same, as high as the highest picture
  // The sixth picture is a board, and it turns: once, faster, and when it stands edge-on to us it is a red line. That is him; the rest of the world is not there.
  L.room(7, {
    enter: function* (S) {
      var k = S.kit, P = S.P, V = S.V, E, a = { r: 0, y: 0, k: 1 }, im = [], i; for (i = 0; i < 3; i++) im.push(other(S, 6, i)); L.go(S, 7); E = state(S); clean(E); E.off = true; E.w = 0; V.alpha = 0; wipe(S, 1); S.o.bare = 0; S.o.noline = true; P.flip = false; k.play(P, 'idle'); V.x = V.px = 90 + 30; k.go(P, 60, 0.3); H.near(S, 1, 90);
      draw(S, function (g, ox, fy) {
        var w = M.cos(a.r), v = M.floor(S.st.clock * 6) % 3, x = mix(90, V.x, 1 - a.k) - ox, W = 100 * w; if (a.k <= 0) return; if (M.abs(w) < 0.045) { line(S, g, ox, fy, rod(x + ox, 60 * a.k, x + ox, -56 - 200 * a.k), 2 + 2 * a.k); return; }
        box(g, INK, x - M.abs(W) - 2, 0, M.abs(W) * 2 + 4, fy + 70); g.save(); g.translate(x, fy - 200 * 1.1); g.scale(w * 1.1, 1.1); if (w < 0) { for (i = 0; i < 60; i++) box(g, ST.HUES[0][h(i, 1, 91) > 0.5 ? 1 : 2], -86 + 172 * h(i, 2, 91) * 0.7, 260 * h(i, 3, 91), 20 + 30 * h(i, 4, 91), 2); box(g, ST.HUES[0][3], -90, 90, 180, 7); box(g, ST.HUES[0][3], -4, 0, 8, 260); } else g.drawImage(im[v], -90, 0); g.restore();
        box(g, BONE[4], x + (M.sin(a.r) > 0 ? 1 : -1) * M.abs(W), 0, 1.5, fy + 68);
      }, true);
      if (S.o.thread) {      // the same, for a fight that does not wait
        sfx('door_burst', 0.6, 0.5); k.play(P, 'skid', 0.2); tw(a, 'r', 0.35, 0.2, 'out'); yield 0.22; sfx('curtain', 0.6); tw(a, 'r', PI * 2.5, 0.85, 'in'); for (i = 0; i < 3; i++) { yield [0.4, 0.22, 0.15][i]; k.play(P, i & 1 ? 'idle' : 'skid', 0.2); sfx('whoosh_s', 0.7 + i * 0.25, 0.7); }
        yield 0.09; sfx('silence', 1, 0.8); a.r = PI / 2; yield 0.24; tw(a, 'k', 0, 0.2, 'in'); yield 0.21; wipe(S); E.off = false; E.vib = 12; sfx('string', 0.6); S.o.noline = false; k.shake(3); k.puff(V.x, 0, true); yield 0.22; tw(E, 'hang', 0, 0.2); tw(E, 'w', 0.3, 0.3); k.play(V, 'idle'); k.play(P, 'idle'); yield 0.15; return;
      }
      sfx('door_burst', 0.6, 0.5); tw(a, 'r', 0.35, 0.4, 'out'); yield 0.5; sfx('curtain', 0.6); tw(a, 'r', PI * 2.5, 1.25, 'in'); for (i = 0; i < 4; i++) { yield [0.52, 0.3, 0.2, 0.16][i]; k.play(P, i & 1 ? 'idle' : 'skid', 0.2); sfx('whoosh_s', 0.7 + i * 0.2, 0.7); }
      yield 0.08; sfx('silence', 1, 0.8); a.r = PI / 2; yield 0.42; tw(a, 'k', 0, 0.3, 'in'); yield 0.31; wipe(S); E.off = false; E.vib = 12; sfx('string', 0.6); S.o.noline = false; k.shake(3); k.puff(90, 0, true); yield 0.5; tw(E, 'w', 1, 0.3); tw(E, 'hang', 0, 0.2); k.play(V, 'bow'); yield 0.7; k.play(V, 'idle'); k.play(P, 'idle'); tw(E, 'w', 0.3, 0.4); yield 0.3;
    },
    // lost: you cut the line in two, and it is only a line. Behind you somebody unfolds, once, twice, and he is as high as the page.
    // won: you catch the line and fold him: in half, in half, in half, and put your foot on what is left.
    wrapped: function* (S, res, api) {
      var k = S.kit, P = S.P, V = S.V, E = state(S), d = V.x > P.x ? 1 : -1, x, u, i, q, y; clean(E); wipe(S, 1); tw(E, 'hang', 0, 0.1); thin(E, 0.2); k.face(P, V.x); H.near(S, 1.3, 90); yield 0.25; E.p = stand(V.x);
      if (res.won !== 'p') {
        x = V.x; k.play(P, 'tell_S', 0.25, 0, 3); yield 0.3; k.go(P, x - d * 32, 0.12, k.eIn); k.cut(P, 'strike', 0.11); P.trail = 0.1; yield 0.11; sfx('screen_cut', 1.3); k.hold(0.05); E.off = true; u = { a: 0, b: 0, y: -54, n: 0 };
        draw(S, function (g, ox, fy) { var c = u.a; line(S, g, ox, fy, [[x - d * 2, 0], [x - d * 2 + d * 26 * c, -26 * (1 - c) - 1]], 3); line(S, g, ox, fy, [[x + d * 4 * c, mix(-30, -1, u.b)], [x + d * (2 + 30 * u.b), mix(-54, -2, u.b)]], 3); if (u.n < 9) face(g, x + d * 12 * u.b - ox, fy + u.y, 1 - u.b * 0.3, 1); });
        tw(u, 'b', 1, 0.3, 'in'); tw(u, 'y', -4, 0.34, 'in'); yield 0.2; tw(u, 'a', 1, 0.25, 'in'); sfx('string', 0.5, 0.4); yield 0.3; k.play(P, 'stand', 0.4); H.near(S, 1, 90); sfx('silence', 1, 0.7); yield 0.75;      // that was all of him. Quiet
        q = { s: 0, w: 0, h: 0, r: 0 }; y = P.x - d * 42; V.flip = d < 0; k.play(V, 'stand'); u.n = 9;
        draw(S, function (g, ox, fy) { var i = q.s, W = [5, 5, 19, 19, 0][i], T = [6, 26, 26, 104, 0][i]; if (i === 4) { paper(g, sheet(S, V), y - ox, fy, q.w, { s: 1.95 }); return; } box(g, INK, y - W - 1.5 - ox, fy - T - 1.5, W * 2 + 3, T + 2); box(g, BONE[5], y - W - ox, fy - T, W * 2, T); for (var j = 1; j < 5; j++) box(g, BONE[3], y - W + h(j, i, 95) * W - ox, fy - T + T * j / 5, W, 0.5 + T / 60); box(g, RED[3], y - W - ox, fy - T, 2, T); }, true);
        for (i = 1; i < 4; i++) { q.s = i; sfx('curtain', 1.7 - i * 0.3, 0.7); k.shake(i * 0.6); yield 0.2; } V.flip = d < 0; q.s = 4; q.w = 0.1; tw(q, 'w', 1, 0.2, 'out'); sfx('door_burst', 0.8, 0.5); yield 0.45; k.play(P, 'turnaway', 0.2, 0, 1); yield 0.18; P.flip = d > 0; k.play(P, 'stagger', 0.3, 0, 1); k.play(V, 'tell_S', 0.24, 0, 3); yield 0.34;
        k.cut(V, 'strike', 0.08); yield 0.08; api.hit(); fold(S, P.x, -30, d, 0.6); P.hurt = 0.3; k.hold(0.16); k.shake(8); sfx('cut_big', 0.6); k.line(P.x - d * 40, -70, P.x + d * 50, -4, 7, 0.3, 23, 23); k.blood(P.x, -22, 14, H.rad(d, 0.4)); k.play(P, 'flung'); k.hop(P, P.x + d * 34, 34, 0.5); P.land = 'tumble'; yield 0.52; k.shake(3); yield 0.3; tw(q, 'w', 0, 0.16, 'in'); sfx('curtain', 1.4, 0.6); yield 0.17; wipe(S); k.play(P, 'rise', 0.5); yield 0.35;
        wipe(S); clean(E); E.w = 0; V.x = V.px = P.x > 90 ? P.x - 66 : P.x + 66; k.face(V, P.x); k.face(P, V.x); E.vib = 9; sfx('string', 0.8, 0.7); yield 0.4;
      } else {
        x = P.x + d * 21; k.play(P, 'guard', 0.2, 0, 1); to(E, rod(V.x + d * 40, -30, V.x - d * 14, -24), 0.2); yield 0.24; to(E, rod(x + d * 48, -24, x - d * 6, -20), 0.09, 'in'); sfx('whoosh_s', 1.3); yield 0.05; k.play(P, 'catch', 0.24, 0, 2); yield 0.04; sfx('lock', 0.9); k.hold(0.08); E.vib = 14; H.near(S, 1.6, x + d * 6); yield 0.3; E.vib = 12; sfx('string', 1.1, 0.6); yield 0.25;      // you have him. He does not like it
        function folded(n, w, y) { return shape(function (u) { var t = u * n, a = (t % 1), i = M.floor(t), z = i & 1 ? 1 - a : a; if (u >= 1) { z = n & 1 ? 1 : 0; i = n - 1; } return [x - w / 2 + w * z, y - i * 2.6]; }); }
        E.mask = { x: x, y: -44, w: 0.9, s: 1 }; for (i = 0; i < 3; i++) { k.play(P, i & 1 ? 'catch' : 'graspwrist', 0.2, 1, 2); to(E, folded([2, 4, 8][i], [30, 17, 9][i], -18 + i), 0.13, 'in'); tw(E.mask, 'w', [0.7, 0.4, 0.12][i], 0.13); tw(E.mask, 'y', [-36, -32, -30][i], 0.13); yield 0.13; sfx('guard_break', 1.2 + i * 0.25, 0.7); k.shake(1.5); E.vib = 1; yield 0.2; }
        k.play(P, 'offhand', 0.3, 0, 1); x = P.x + d * 14; to(E, folded(8, 9, -2), 0.24, 'in'); tw(E.mask, 'x', x, 0.24); tw(E.mask, 'y', -26, 0.24, 'in'); H.near(S, 1.2, x); yield 0.4; shot(S, 1.5, x - d * 4); k.play(P, 'axe', 0.36, 0, 2); yield 0.34;      // laid down, neatly. And the heel
        E.mask.y = -4; E.mask.x = x + d * 13; V.x = V.px = x; api.hit(); fold(S, x, -2, d, -1.2); to(E, folded(8, 13, 0).map(function (p) { return [p[0], p[1] * 0.25 - 1]; }), 0.04); k.hold(0.13); k.shake(6); k.ring(x, -2, 34, 0.3, 0.24, 23, 4); k.puff(x - 8, -80, true); k.puff(x + 8, 80, true); sfx('stone', 0.7); sfx('hit', 0.6); yield 0.55;
        k.play(P, 'idle', 0.3); out(S); V.x = V.px = x + d * 48; to(E, zig(V.x - 5, 0, V.x + 3, -40, 9, 5), 0.34, 'out'); tw(E.mask, 'x', V.x + d * 6, 0.34); tw(E.mask, 'y', -44, 0.34, 'out'); sfx('string', 0.7, 0.8); yield 0.5; E.vib = 4; to(E, zig(V.x, 0, V.x, -54, 3, 5), 0.2); yield 0.35;      // he comes up creased
      }
      clean(E);
    }
  });
  // What the scenes of the fight that is read from his body borrow from here (src/liarwatch/liar_watch_z_last.js)
  L.seven = { N: N, state: state, him: him, man: man, thread: thread, line: line, paper: paper, sheet: sheet, face: face, rows: rows, box: box, h: h, mix: mix, tw: tw, shape: shape, rod: rod, zig: zig, coil: coil, roll: roll, to: to, home: home, own: own, clean: clean, draw: draw, wipe: wipe, shot: shot, out: out, fold: fold, torn: torn, other: other, tall: tall, ring: ringOf, self: self, rig: hand };
/*ENDS*/
  // ---------------------------------------------------------------- a stage is won. He falls, and he stays down, for as long as it takes to believe it. Then the cut that beat him goes on, through the wall,
  // the light and the ground: it was a picture, and he stands in the next one and bows. o.size: how far the cut goes on
  L.on('won', function* (S, o) {
    var k = S.kit, P = S.P, V = S.V, z = o.size || 0, b = o.blow || 'S', n = M.min(7, (o.n || S.o.room) + 1), u = { k: 0 }, d = V.x > P.x ? 1 : -1, x, i;
    if (S.o.room === 7) { wipe(S, 1); clean(state(S)); state(S).w = 1; state(S).hang = 0; } H.near(S, 1.25); V.flip = d > 0; k.play(V, 'death', 0.8); sfx('land', 0.6); yield 0.7; k.play(P, 'stand', 0.4); sfx('silence', 1, 0.8); yield 0.8 + z * 0.3; if (S.o.room >= n) return; x = V.x;
    draw(S, function (g, ox, fy) {
      var i, j, a, q, K1 = u.k * (170 + 60 * z), w = 2 + 2 * u.k; if (S.o.room === n || S.o.rip && S.o.rip.k > 0.12) return;
      if (b === 'S') { q = []; for (j = -12; j < 13; j++) q.push([x + j / 12 * K1 * 0.62 + (h(j, 0, 5) - 0.5) * 9, -20 + j / 12 * K1]); line(S, g, ox, fy, q, w, BONE); }
      else if (b === 'G') for (i = 0; i < 9 + 3 * z; i++) { a = i * 2.4; q = []; for (j = 0; j < 6; j++) q.push([x + M.cos(a + (h(i, j, 6) - 0.5) * 0.5) * j * K1 / 5, -20 + M.sin(a + (h(i, j, 7) - 0.5) * 0.5) * j * K1 / 5]); line(S, g, ox, fy, q, w, BONE); }
      else for (i = 0; i <= z + 1; i++) { q = []; for (j = 0; j < 40 * u.k; j++) q.push([x + M.cos(j / 6.2 + i) * (34 + i * 26 + h(j, i, 8) * 5), -34 + M.sin(j / 6.2 + i) * (34 + i * 26 + h(j, i, 9) * 5)]); if (q.length > 1) line(S, g, ox, fy, q, w, BONE); }
    });
    H.near(S, 1); for (i = 1; i < 4; i++) { tw(u, 'k', i / 3, 0.09, 'out'); sfx('crack', 0.7 + i * 0.15); k.shake(i * (0.8 + z * 0.5)); if (i === 2) { k.play(P, 'skid', 0.2); P.flip = !P.flip; } yield 0.26 - i * 0.04; } P.flip = d < 0; yield 0.2;
    if (o.hold) { yield 0.7; return; }                                         // a room of the six comes back next: he stays down under the crack, and it opens on that room
    if (L.rooms[n] && L.rooms[n].enter) {                                  // the picture heals behind him as he gets up, and the next room comes as only it can
      yield 0.25; H.loose(S, 1); k.play(V, 'rise', 0.5); tw(u, 'k', 0, 0.45, 'in'); sfx('crack', 1.6, 0.5); yield 0.5; S.fx.front.length = S.fx.back.length = 0; yield* S.settle(); yield* L.rooms[n].enter(S); if (S.o.room !== n) L.go(S, n); yield 0.4; return;
    }
    V.sink = P.sink = true; k.lift(V, 250, 0.7, k.eIn); k.lift(P, 26, 0.3, k.eIn); k.play(P, 'fall'); sfx('door_burst', 0.7 - z * 0.15, 0.8); if (z > 0.6) sfx('thunder', 0.6, 0.7); k.shake(4 + 3 * z);
    yield* L.tear(S, n, { x: x, y: -20, way: { S: 'cut', G: 'burst', F: 'ring' }[b], sec: 0.75 }); P.sink = V.sink = false; V.airborne = false; k.halt(V); P.y = -14; k.lift(P, 0, 0.14, k.eIn); yield 0.14; k.play(P, 'land'); k.puff(P.x, 40, true);
    if (n === 7) { wipe(S, 1); clean(state(S)); state(S).w = 1; state(S).hang = 0; } V.y = 0; V.x = V.px = P.x + d * 62; V.flip = d > 0; k.play(V, 'bow'); yield 0.9;
  });

  function hood(g, X, Y, r, low, t) {                                   // his black head and shoulders, torn out of ink: where the ground is black, too, the tear shows pale
    var v = M.floor(t * 6) % 3; rows(g, X, Y, -r - 14, r + 14, -r * 0.8, low, function (i, j) {
      var p = j < r * 0.4 ? r * 0.62 * M.sqrt(1 - M.min(1, j * j / r / r / 0.53)) : 0, s, e; if (j > r * 0.3) p = M.max(p, M.min(r * 1.05, r * 0.42 + (j - r * 0.3) * 1.1)); s = K.st(i + 300 + v * 17, j + 300 + v * 31);
      e = p - M.abs(i) + (K.big(j + 200 + v * 2, i > 0 ? 3 : 9, 26) - 0.5) * 12 + (s - 0.5) * 9; return e < -5 ? -1 : e < 0 ? (s > 0.62 ? INK : -1) : e < 3 && s > 0.5 ? (i < 0 ? BONE[3] : BONE[1]) : s > 0.975 ? P7.steel[1] : INK;
    });
  }

  // The end of him. You go round to the side of it: seven painted cards and a card with a mask on. One finger. Then his face, which was as thin as a plate, and behind it nothing.
  // once it has been seen a tap makes it run; at the end of the fight that is read from his body it always does
  function hurry(S, o) { var n = o.taps(), t = 9, r = 0; S.fx.hook = function () { var now = R.Engine.real; if ((o.again || o.end && !o.asking) && o.taps() > n) { r = now + 1.1; S.kit.ts(4); } else if (r && now > r) { r = 0; S.kit.ts(1); } n = o.taps(); }; void t; }
  L.on('unmask', function* (S, o) {
    var k = S.kit, P = S.P, V = S.V, E, C = [], i, H0 = o && o.end, q = H0 ? 0.56 : 1, a = { C: C, n: 6, k: 0, r: 0, w: 1, o: 0, s: 7, x: 90, y: -58, f: 0, z: 1 }, v = { w: 1, r: 0, b: 1, h: H0 ? 0 : 1, u: 0 }; if (S.o.room !== 7) L.go(S, 7); E = state(S); V.alpha = 0; clean(E); wipe(S, 1); E.w = 1; E.hang = 0; E.off = !!H0; V.flip = true; if (o.taps) hurry(S, o);
    draw(S, function (g, ox, fy) { if (E.off && v.b && v.h > 0) paper(g, sheet(S, V), V.x - ox, fy, v.w, { r: v.r, clip: [0, 0, 260, v.h < 1 ? 108 + 64 * v.h : 200] }); });
    if (H0) {                                                          // the mask hangs in the air, and one last end of him hangs on it. Nobody is there: so it lets down a last picture, of himself, like a blind, and the red is his scarf again
      V.x = V.px = H0.h; k.play(V, 'stand'); P.free = V.free = true; H.near(S, 1.3, H0.h - 6); i = V.eyeY || 50; tw(H0, 'x', V.x - 4, 0.5); tw(H0, 'y', -49, 0.5); H0.w = -0.95; tw(H0, 'w', 0.8, 0.5);
      draw(S, function (g, ox, fy) { if (v.u < 1) line(S, g, ox, fy, shape(function (u) { var z = cl(v.u * 2 - u, 0, 1), t = S.st.clock; return [mix(H0.x + M.sin(t * 2 - u * 4) * 3 * u, V.x + 8 * M.cos(u * 14), z), mix(H0.y + 7 + 26 * u * cl(v.u * 5 + H0.t, 0, 1), -39 + 3 * M.sin(u * 14), z)]; }), 3); if (v.h < 1) face(g, H0.x - ox, fy + H0.y, H0.w, 0.95); });
      H0.t = 0; tw(H0, 't', 1, 0.3, 'out'); k.play(P, 'walk'); P.flip = P.x > 58; k.go(P, 58, 0.62, k.eLin); yield 0.22; tw(v, 'u', 1, 0.45, 'io'); sfx('string', 0.5, 0.5); yield 0.2; tw(v, 'h', 1, 0.28, 'in'); sfx('curtain', 0.8, 0.9); yield 0.3; k.shake(2); sfx('land', 1.4, 0.4); P.flip = false; k.play(P, 'stand', 0.2); H.near(S, 1, 90); yield 0.2; k.go(V, 122, 0.3);
    } else { P.flip = false; H.near(S, 1, 90); k.go(P, 58, 0.4); k.go(V, 122, 0.4); k.play(V, 'kneel', 0.5); k.play(P, 'stand', 0.4); } sfx('silence', 1, 0.8);
    for (i = 0; i < 7; i++) { C.push({ q: H0 ? tall(S, i + 1, 1) : other(S, i + 1, 1), x: 90, w: 1, h: 1.1, y: 0, r: 0 }); yield 0.1 * q; } E.off = true;
    draw(S, function (g, ox, fy) { var i, c, m; for (i = 6; i >= a.n; i--) { c = C[i]; if (c.y > 199) continue; g.save(); g.translate(c.x - ox, fy + c.y); g.rotate(c.r); g.transform(c.w, 0.2 * (1 - c.w), 0, c.h, 0, 0); if (H0) { m = M.round(200 + 130 * cl((c.h - 0.5) / 0.6, 0, 1)); box(g, INK, -93, -m - 3, 186, m + 63); g.drawImage(c.q, 0, 330 - m, 180, m + 60, -90, -m, 180, m + 60); } else { box(g, INK, -93, -203, 186, 266); g.drawImage(c.q, -90, -200); } g.restore(); g.save(); g.translate(c.x - ox, fy + c.y); g.rotate(c.r); g.transform(1, 0, 0, c.h, 0, 0); if (c.w < 0.9) box(g, BONE[3], -90 * c.w - 2, -203 - 24 * (1 - c.w), 2, 262); g.restore(); } }, true);
    S.o.noline = true; S.o.bare = 9; k.play(V, 'stand', 0.5); for (i = 5; i >= 0; i--) { a.n = i; sfx('type', 1.4 - i * 0.12, 0.8); yield 0.1 * q; } yield 0.25 * q; sfx('curtain', 0.5); C.forEach(function (c, i) { tw(c, 'x', 42 + i * 17, 1.1 * q); tw(c, 'w', 0.16, 1.1 * q); tw(c, 'h', 0.5, 1.1 * q); tw(c, 'y', -27, 1.1 * q); }); k.play(P, 'walk'); P.flip = true; k.go(P, 15, 1.1 * q, k.eLin); k.go(V, 166, 1.1 * q); tw(v, 'w', 0.4, 1.1 * q); yield 1.15 * q; P.flip = false; k.play(P, 'stand', 0.2); yield 0.4 * q;
    k.play(P, 'pushaside', 0.5 * q, 0, 1); yield 0.45 * q; for (i = 0; i < 7; i++) { tw(C[i], 'r', 1.32 - i * 0.03, 0.5, 'in'); tw(C[i], 'x', C[i].x + 14, 0.5, 'in'); tw(C[i], 'y', -8, 0.5, 'in'); sfx('guard_break', 1.3 - i * 0.12, 0.7); k.shake(1 + i * 0.4); yield 0.2 * q; } k.play(P, 'stand', 0.4); yield 0.2 * q;
    tw(v, 'r', 0.3, 0.25, 'out'); sfx('stone', 0.6); k.shake(4); yield 0.3 * q; tw(v, 'r', -0.16, 0.4 * q); yield 0.4 * q; tw(v, 'r', 0, 0.4 * q); C.forEach(function (c, i) { tw(c, 'y', 200, 0.6 + i * 0.06, 'in'); }); sfx('whoosh_s', 0.4, 0.6); yield 0.7 * q;      // he sways. He stands. He is the last one
    draw(S, function (g, ox, fy) {
      var X = mix(V.x, a.x, a.k) - ox, Y = fy + mix(-49, a.y, a.k), s = mix(1, a.s, a.k), i, r = 95 * a.k * (1 - a.o), p; if (a.k <= 0) return; if (r > 3) hood(g, X, Y, r, 130 * a.k * (1 - a.o), S.st.clock);
      p = shape(function (u) { var c = u * 7.4 + 0.4, w = 1 - a.f, z = u > 0.8 ? (u - 0.8) * 5 : 0; return [X + ox + (M.cos(c) * 34 + z * 16) * w * a.k + a.f * (M.sin(u * 23) * 20 * a.z * (1 - u * 0.5)), (Y - fy + 56 + M.sin(c) * 11 + z * 54 + M.sin(S.st.clock * 2 + u * 5) * 1.5) * w - a.f * (2 + 7 * M.abs(M.sin(u * 9)))]; }); if (a.k > 0.9 && a.z > 0.02) line(S, g, ox, fy, p, mix(11, 5, a.f));
      if (a.w > 0.015 && M.abs(M.cos(a.r)) > 0.03) face(g, X, Y, M.cos(a.r) * a.w, s, M.cos(a.r) < 0, S.st.clock); else { for (i = -7 * s; i < 7 * s; i++) { r = h(i >> 2, M.floor(S.st.clock * 6) % 3, 15); box(g, INK, X - 2 - (r > 0.7 ? 1 : 0), Y + i, 4 + (r < 0.3 ? 1 : 0), 1); if (r > 0.12 && M.abs(i) < 6.6 * s) box(g, r > 0.8 ? BONE[3] : BONE[5], X - 1, Y + i, r > 0.55 ? 2 : 1, 1); } }
    });
    tw(a, 'k', 1, 0.7 * q); sfx('whoosh_f', 0.4, 0.6); yield 0.4 * q; v.b = 0; P.alpha = 0; yield 0.9 * q; sfx('mask_off', 0.7); tw(a, 'r', PI / 2, 1.7 * q); yield 1.7 * q; sfx('silence', 1, 1); yield H0 ? 0.7 : 0.8;      // edge-on. That was all his face ever was
    tw(a, 'o', 1, 0.35, 'in'); sfx('candle_out', 0.6); tw(a, 'r', PI * 0.86, 0.9 * q); yield 1.3 * q;
    k.play(P, 'stand'); P.x = P.px = 52; tw(a, 'f', 1, 0.6, 'in'); sfx('curtain', 0.7, 0.7); yield 0.15; tw(a, 's', 1, 0.6); tw(a, 'x', 124, 0.6); tw(a, 'y', -4, 0.6, 'in'); tw(a, 'r', PI * 0.58, 0.6); yield 0.22; P.alpha = 1; yield 0.38; sfx('glass_clink', 0.7); S.o.noline = false; k.puff(90, 10, false); if (H0) yield 0.25; else { yield 0.5; k.play(P, 'walk'); k.go(P, 68, 0.4, k.eLin); yield 0.4; k.play(P, 'lookhands7', 1.4, 0, 2); yield 0.9; }
    if (o && o.record && o.record.length) yield* made(S, a, o);
  });

  // What he was made of. The red line that is left of him gets up and draws: one stroke for each of your six endings. A kill is hacked, a mercy is one quiet line, a betrayal is two that cross.
  // It draws a hood, a cloak, an arm and a blade: you. Then it puts his face on, and what your last blow was happens to the drawing. o: { record: [S|G|F ..], names: [room or null ..], blow, taps(), text: { a, b } if the caller shows the two lines itself }
  var STROKES = [[[-16, 0], [-15, 14], [-10, 34]], [[19, 0], [18, 18], [10, 35]], [[-9, 33], [-13, 42], [-9, 52], [0, 59], [9, 53], [11, 43], [9, 34]], [[-16, 1], [-7, 4], [2, 0], [10, 4], [19, 1]], [[8, 32], [1, 23], [-15, 25]], [[-13, 21], [-17, 29], [-15, 26], [-38, 47]]];
  var ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'], DID = { S: 'YOU KILLED HIM', G: 'YOU SPARED HIM', F: 'YOU BETRAYED HIM' }, LAST = { S: 'YOU CUT WHAT YOU WERE', G: 'YOU WEAR WHAT YOU DID', F: 'WHAT YOU DID WALKS BEHIND YOU' };
  function along(p, u) { var i, d = [], sum = 0, q; for (i = 0; i + 1 < p.length; i++) { q = M.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); d.push(q); sum += q; } u *= sum; for (i = 0; i < d.length - 1 && u > d[i]; i++) u -= d[i]; q = d[i] ? cl(u / d[i], 0, 1) : 0; return [mix(p[i][0], p[i + 1][0], q), mix(p[i][1], p[i + 1][1], q)]; }
  function* made(S, a, o) {
    var k = S.kit, P = S.P, F = { x: 120, s: 2, sy: 1, fall: 0, nod: 0, to: 0, arm: 0 }, PEN = { on: 0, i: 0 }, B = STROKES.map(function () { return { u: 0 }; }), T = o.text || { a: null, b: null }, W = { sl: 0, cut: 0, ink: 0 }, i, w, blow = o.blow || 'S', rec = o.record;
    function pt(i, u) { var q = along(STROKES[i], u), c, z; if (i === 5 && F.arm) { c = q[0] + 13; z = q[1] - 21; q = [-13 + c * M.cos(F.arm) - z * M.sin(F.arm), M.max(1, 21 + c * M.sin(F.arm) + z * M.cos(F.arm))]; } return [F.x + q[0] * F.s + M.sin(S.st.clock * 1.7 + q[1] * 0.05) * q[1] * 0.03, -q[1] * F.s * F.sy]; }
    function stroke(i) {                                                 // -> lists of points; a mercy is one, a betrayal two, a kill three
      var out = [], n = 16, c = rec[i] === 'S' ? 3 : rec[i] === 'F' ? 2 : 1, j, m, u, q, l, g0, z = F.fall * F.fall, e = B[i].u; if (e <= 0) return out;
      for (j = 0; j < c; j++) {
        l = []; for (m = 0; m <= n; m++) {
          u = m / n; if (c === 3) { u = (j + u * 1.16 - 0.08) / 3; } if (u > e || u < 0) { if (u > e) break; continue; } q = pt(i, u); g0 = c === 3 ? (h(j, i, 71) - 0.5) * 11 : 0;
          if (c === 2) { q[0] += (j ? -1 : 1) * M.sin(u * 9 + i) * 4.5; q[1] += (j ? 1 : -1) * M.cos(u * 9 + i) * 2.5; } else if (c === 3) { q[0] += g0 + (m & 1 ? 1.5 : -1.5); q[1] += g0 * (u - 0.5); }
          if (z) { q[0] += (h(i, j, 72) - 0.4) * 54 * z; q[1] = mix(q[1], -2 - 3 * h(i, j, 73) - 4 * M.abs(M.sin(u * 7 + i)), z); }
          l.push(q);
        }
        if (l.length > 1) out.push(l);
      } return out;
    }
    function neck(u) { var d = P.flip ? 1 : -1, y = -(P.eyeY || 38) + 9, t = S.st.clock, v = u < 0.45 ? u / 0.45 : 1, c = v * 2 * PI * 1.5, z = u < 0.45 ? 0 : (u - 0.45) / 0.55; return [P.x + M.cos(c) * 7 * (1 - z) + d * (4 * z + 44 * z), y + M.sin(c) * 2.5 + z * (3 + 9 * M.sin(t * 5 - z * 5) * z)]; }
    // the ink that runs up inside the red: from here on it is a body, black and torn as his was
    var EL = [[0, -16], [14, -15], [34, -9.5], [42, -13], [52, -9], [59, -1]], ER = [[0, 19], [18, 18], [35, 10], [43, 11], [53, 8.5], [59, 1]];
    function at(e, y) { var i; for (i = 0; i + 1 < e.length; i++) if (y <= e[i + 1][0]) return mix(e[i][1], e[i + 1][1], (y - e[i][0]) / (e[i + 1][0] - e[i][0])); return 0; }
    function body(g, ox, fy) {
      var sy = F.s * F.sy, v = M.floor(S.st.clock * 6) % 3, top = 59 * sy, up = W.ink * (top + 14); if (W.ink < 0.02 || sy < 0.1) return;
      rows(g, F.x - ox, fy, -20 * F.s, 22 * F.s, -top, 0, function (i, j) {
        var y = -j / sy, x = i / F.s, l = at(EL, y), r = at(ER, y), e = M.min(x - l, r - x) * F.s, st = K.st(i + 300 + v * 17, j + 300 + v * 31), u; if (-j > up - 14 * K.big(i + 90, 5 + v, 8)) return -1;
        e += (K.big(j + 200 + v * 2, i > 0 ? 3 : 9, 9) - 0.5) * 5; if (e < 0) return -1; if (e < 2) return st > 0.6 ? P7.stone[1] : INK; u = K.big(i + 80, j * 0.5 + 300, 13); if (y < 34 && u > 0.66 && st > 0.5) return P7.stone[1]; return st > 0.965 ? P7.stone[2] : INK;      // folds in the cloak, scratched out of the black
      });
    }
    S.fx.front.unshift(body);                                            // under the mask, which was here before it
    draw(S, function (g, ox, fy) {
      var i, m, l, q; for (i = 0; i < 6; i++) stroke(i).forEach(function (l, j) { if (F.to > 0) l = l.map(function (q, m) { var n = neck((i + m / l.length) / 6); return [mix(q[0], n[0], F.to), mix(q[1], n[1], F.to)]; }); line(S, g, ox, fy, l, F.to > 0 ? mix(4, 5, F.to) : rec[i] === 'G' ? 5 : rec[i] === 'F' ? 2.5 : 4); });
      if (PEN.on) { q = hand(P, 11); m = pt(PEN.i, B[PEN.i].u); thread(g, shape(function (u) { return [mix(q[0], m[0], u), mix(q[1], m[1], u) + 14 * M.sin(u * PI)]; }), ox, fy, 1.2, S.st.clock, 1); }      // it hangs on your hand: you are drawing this
      if (W.cut) { q = sheet(S, P); paper(g, q, P.x - ox, fy, 1, { clip: [0, 155, 260, 200] }); paper(g, q, P.x + W.sl - ox, fy - W.sl * 0.2, 1, { clip: [0, 0, 260, 154] }); }      // you, too
      if (o.text) return;                                                // the scene writes them below the picture
      function say(t, y, c) { if (t) R.Font.draw(g, t, 90, fy + y, c, { align: 'center' }); }
      if (T.a) say(T.a, 26, P7.stone[4] || BONE[3]); if (T.b) say(T.b, 40, BONE[5]);
    });
    function* hold(sec) { var t0 = S.st.clock, n = o.taps ? o.taps() : 0; while (S.st.clock - t0 < sec) { if (o.taps && o.taps() > n && S.st.clock - t0 > 0.15) return; yield 0.001; } }
    P.free = S.V.free = true; k.play(P, 'stand', 0.2); if (!o.end) { P.flip = true; k.play(P, 'walk'); k.go(P, 32, 0.6, k.eLin); sfx('whoosh_f', 0.4, 0.5); yield 0.6; P.flip = false; k.play(P, 'stand', 0.2); yield 0.25; }
    if (!o.end) {
      for (i = 0; i < 6; i++) {
        tw(a, 'z', 1 - (i + 1) / 6, 0.3); tw(B[i], 'u', 1, rec[i] === 'S' ? 0.14 : rec[i] === 'G' ? 0.5 : 0.32, rec[i] === 'S' ? 'lin' : 'io'); T.a = ROMAN[i] + (o.names && o.names[i] ? '  ' + o.names[i] : ''); T.b = DID[rec[i]];
        sfx({ S: 'cut_big', G: 'seal', F: 'whoosh_f' }[rec[i]], 0.6 + i * 0.09, 0.8); k.shake(rec[i] === 'S' ? 3 : 1); yield* hold(0.85);
      }
      T.a = T.b = null; yield 0.25; sfx('glass_clink', 0.6); tw(a, 'x', F.x - 5, 0.5); tw(a, 'y', -87, 0.5, 'out'); tw(a, 'r', 0.5, 0.5); tw(a, 's', 2, 0.5); tw(W, 'ink', 1, 0.7, 'out'); yield 0.55; k.shake(3); sfx('mask_off', 1.3); k.play(P, 'guard', 0.3, 0, 1); yield 0.9;      // it has a face now, and it is your hood
    } else {      // the fight that is read from his body
    // Six pictures of what you did, as large as the page and in its colour, each quicker than the one before; and in each of them there is the red. Then the page again, and the six pieces of red have become somebody
    yield* deeds(S, rec, o.names || []); P.x = P.px = 32; P.flip = false; k.play(P, 'stand', 0.01); tw(a, 'z', 0, 0.2); for (i = 0; i < 6; i++) tw(B[i], 'u', 1, 0.2 + i * 0.03, 'out'); sfx('silence', 1, 1); yield 0.4;
    // It has your outline. Then it has a face, and then it does what you do: you lift your sword, and it lifts its own, a little later
    sfx('glass_clink', 0.6); tw(a, 'x', F.x - 5, 0.4); tw(a, 'y', -87, 0.4, 'out'); tw(a, 'r', 0.5, 0.4); tw(a, 's', 2, 0.4); tw(W, 'ink', 1, 0.6, 'out'); yield 0.42; k.shake(3); sfx('mask_off', 1.3); tw(F, 'arm', 1.95, 0.25, 'in'); yield 0.4;
    H.near(S, 1.12, 84); k.play(P, 'tell_S', 0.4, 0, 3); sfx('draw', 1, 0.6); yield 0.26; tw(F, 'arm', -0.12, 0.36); sfx('draw', 0.5, 0.8); yield 0.6; k.play(P, 'stand', 0.36); yield 0.2; tw(F, 'arm', 1.95, 0.36); tw(F, 'x', F.x - 9, 0.4, 'lin'); tw(a, 'x', a.x - 9, 0.4, 'lin'); sfx('step', 0.5, 0.7); yield 0.45;
    H.near(S, 1, 90); tw(F, 'arm', 0, 0.4);
    }
    if (o.ask) { T.b = null; o.asking = true; blow = yield* o.ask(); yield 0.05; o.asking = false; }
    var z = o.end ? 0.6 : 1;
    if (blow === 'S') {                                                  // red: you cut the drawing, and it was a drawing of you
      k.play(P, 'tell_S', 0.35, 0, 3); yield 0.45 * z; k.cut(P, 'strike', 0.11); k.go(P, 58, 0.1, k.eIn); yield 0.11; sfx('final_blow', 0.7); sfx('screen_cut', 0.6); k.line(-20, -20, 200, -84, 4, 0.25, 23, 23); k.shake(6); k.hold(0.18); yield 0.35;
      tw(W, 'ink', 0, 0.6, 'in'); tw(F, 'fall', 1, 0.7, 'in'); tw(a, 'r', 1.3, 0.6); tw(a, 's', 1, 0.6); tw(a, 'x', 150, 0.7); tw(a, 'y', -4, 0.7, 'in'); sfx('curtain', 0.6, 0.7); yield 0.8 * z; sfx('glass_clink', 0.8); k.play(P, 'stand', 0.4); yield 0.9 * z;
      sfx('silence', 1, 1); W.cut = 1; P.alpha = 0; shot(S, 2, P.x + 12); yield 0.5 * z; sfx('cut_big', 1.5, 0.5); k.line(P.x - 30, -14, P.x + 34, -18, 1.5, 0.2, 23, 23); tw(W, 'sl', 11, 1.1 * z, 'io'); yield 1.5 * z; shot(S, 1, 90); yield 0.2;
    } else if (blow === 'G') {                                           // gold: you give it your hand, and it goes round your neck. He is always where the red is
      k.play(P, 'sheathe7', 0.7 * z); yield 0.7 * z; k.walk(P, 48); yield 0.3; k.halt(P); k.play(P, 'offhand', 0.5, 0, 2); yield 0.7 * z; tw(W, 'ink', 0, 0.6, 'in'); tw(F, 'to', 1, 0.9, 'io'); sfx('curtain', 0.9, 0.7); sfx('heal', 0.7); if (o.end) H.near(S, 1.45, 72); tw(a, 'y', -4, 0.5, 'in'); tw(a, 'r', PI * 0.58, 0.5); tw(a, 's', 1, 0.5); yield 0.5; sfx('glass_clink', 0.7); yield 0.6 * z; k.play(P, 'lookhands7', 0.8, 0, 2); yield 0.9 * z;
      k.play(P, 'walk'); k.go(P, 92, 1.3 * z, k.eLin); for (i = 0; i < 4; i++) { sfx('step', 0.8, 0.5); yield 0.33 * z; } k.play(P, 'stand', 0.3); yield 0.3 * z;
    } else {                                                             // violet: you turn your back on it, and it lies down at your feet like a shadow. And then it gets up
      P.flip = true; k.play(P, 'stand', 0.3); yield 0.5 * z; tw(F, 'sy', -0.24, 0.5 * z, 'in'); tw(a, 'y', 21, 0.5 * z, 'in'); sfx('curtain', 0.5, 0.6); yield 0.6 * z; k.play(P, 'walk'); k.go(P, 22, 1.3 * z, k.eLin); tw(F, 'x', 100, 1.3 * z, 'lin'); tw(a, 'x', 95, 1.3 * z, 'lin'); for (i = 0; i < 4; i++) { sfx('step', 0.8, 0.5); yield 0.33 * z; }
      k.play(P, 'stand', 0.3); sfx('silence', 1, 1); yield 0.6 * z; tw(F, 'sy', 1.12, 1.5 * z); tw(a, 'y', -98, 1.5 * z); tw(a, 'r', 0.35, 1.5 * z); sfx('whoosh_f', 0.35, 0.6); yield 1.6 * z; tw(F, 'x', 84, 0.5); tw(a, 'x', 79, 0.5); sfx('tick', 0.6); yield 0.6;
    }
    T.b = LAST[blow]; if (!o.end) { yield* hold(3); yield 0.3; return; } yield* hold(1.1); T.b = null; yield* throne(S, a.C, blow, T, hold, o);
  }
  // What you did, six times. Nobody writes it: S he comes apart along the red, G the red goes from your hand to his, F he looks the other way, and the red comes out of him in front
  function* deeds(S, rec, names) {
    var k = S.kit, A = k.actor(S.P.who, 0, false), B = k.actor(S.V.who, 0, true), q = { i: -1, u: 0, sl: 0, l: 0 }, D = [0.8, 0.68, 0.57, 0.47, 0.39, 0.5], i, c;
    S.fx.front.push(function (g, ox, fy) {
      if (q.i < 0) return; var c = rec[q.i], m = ST.HUES[c === 'S' ? 1 : c === 'G' ? 2 : 3], d = q.i & 1 ? -1 : 1, n = q.i, e = rec.slice(0, n).filter(function (x) { return x === c; }).length, z = [1, 1.9, 0.62, 1.4, 2.3, 0.85][e], s = 2.6 * z * (1 + 0.05 * q.u), y = fy - 38 + 31 * s, X = function (x) { return 90 + d * (x - 90) * (0.45 + 0.55 * z); }, l, w = d, j, Y, v = M.floor(S.st.clock * 12) % 3, him = e & 1 ? m[5] : INK, on = e & 1 ? INK : m[4];      // e: how often you have done this before. The same deed is never the same picture
      box(g, on, -10, 0, 200, fy + 200); for (j = 0; j < 46; j++) { Y = h(j, n, 91) * (fy + 150); box(g, m[on === INK ? j % 3 ? 1 : 2 : j % 3 ? 3 : 5], h(j, n, 92) * 200 - 20, Y, 30 + 60 * h(j, n, 93), 1 + 2 * h(j, v, 94)); } rows(g, 90, y - 6, -100, 100, 0, 240, function (x, z) { return z > (K.big(x + 200, n * 7 + 3, 12) - 0.5) * 9 + 4 ? on === INK ? m[4] : INK : -1; });
      if (c === 'S') { l = sheet(S, B, 0, 1, him); paper(g, l, X(122), y, w, { s: s, clip: [0, 143, 260, 200] }); paper(g, l, X(122 + q.sl), y - q.sl * 0.5, w, { s: s, r: d * q.sl * 0.012, clip: [0, 0, 260, 143] }); paper(g, sheet(S, A), X(46), y + 10, w, { s: s }); l = [[X(90 - 70 / z), -38 - 58 * z], [X(90 + 86 / z), -38 + 34 * z]]; }
      else if (c === 'G') { s *= 0.86; y -= 8; paper(g, sheet(S, B, 0, 1, him), X(150), y, w, { s: s }); paper(g, sheet(S, A), X(24), y + 6, w, { s: s }); l = shape(function (u) { return [mix(X(24) + d * 13 * s, X(150) - d * 9 * s, u), y - fy - mix(24, 20, u) * s + 16 * z * M.sin(u * PI)]; }); }
      else { paper(g, sheet(S, A), X(38), y + 10, w, { s: s * 1.12 }); paper(g, sheet(S, B, 0, 1, him), X(106), y, w, { s: s }); l = [[X(60), y - fy - 24 * s], [X(126), y - fy - 25 * s], [X(90 + 90 / z), y - fy - 15 * s]]; }
      if (l.length === 2) l = rod(l[0][0], l[0][1], l[1][0], l[1][1]); if (l.length === 3) { j = l; l = shape(function (u) { return u < 0.5 ? [mix(j[0][0], j[1][0], u * 2), mix(j[0][1], j[1][1], u * 2)] : [mix(j[1][0], j[2][0], u * 2 - 1), mix(j[1][1], j[2][1], (u * 2 - 1) * (u * 2 - 1))]; }); }
      line(S, g, 0, fy, l.slice(0, M.max(2, q.l * N | 0)), c === 'G' ? 5 : 8); if (names[n]) { box(g, INK, 0, 22, 180, 17); R.Font.draw(g, ROMAN[n] + '  ' + names[n], 90, 27, BONE[5], { align: 'center' }); }
    });
    S.fx.hook = (function (f) { return function (dt) { if (f) f(dt); k.step(A, dt); k.step(B, dt); }; })(S.fx.hook); H.near(S, 1, 90); S.P.alpha = 0;
    for (i = 0; i < 6; i++) {
      c = rec[i]; q.i = i; q.u = q.sl = q.l = 0; tw(q, 'u', 1, D[i], 'lin'); B.flip = c !== 'F'; k.play(A, { S: 'strike', G: 'offhand', F: 'thrust' }[c], 0.12, 0, c === 'G' ? 2 : 3); k.play(B, { S: 'stand', G: 'kneel', F: 'stand' }[c], 0.01); tw(q, 'l', 1, c === 'G' ? 0.22 : 0.09, c === 'G' ? 'io' : 'in');
      sfx({ S: 'cut_big', G: 'seal', F: 'whoosh_f' }[c], 0.6 + i * 0.09, 0.8); sfx('string', 0.5 * M.pow(1.122, [0, 2, 3, 5, 7, 12][i]), 0.6); yield 0.09; if (c !== 'G') { k.shake(4); k.play(B, 'gutted', 0.16, 0, 1); if (c === 'S') tw(q, 'sl', 16, D[i], 'out'); } yield D[i] - 0.09;
    }
    q.i = -1; S.P.alpha = 1;
  }
  // The first picture of the next one who comes here: you, on what you have become. The chair is made of the seven pictures, the steps of what was rubbed out, and he who sits on it has been waiting for a while. Steps are heard, and he lifts his head
  function* throne(S, C, blow, T, hold, o) {
    var k = S.kit, P = S.P, t = { k: 0, sl: 9, g: 0, up: 0, x: 0 }, Y = 40, i, F0 = S.fx, q0, cv; k.black(1); sfx('candle_out', 0.6); yield 0.1; F0.front.length = F0.back.length = 0; P.alpha = 0; P.free = true; k.halt(P); P.x = P.px = 90; P.y = 0; P.flip = true; k.play(P, 'le_throne', 0.01, 0, 0); S.o.bare = 9; S.o.slide = -34; S.o.noline = true; shot(S, 1, 90); yield 0.05;
    F0.back.push(function (g, ox, fy) {
      var i, j, c, z, v = M.floor(S.st.clock * 6) % 3; for (j = 0; j < 7; j++) { i = [0, 6, 1, 5, 2, 4, 3][j]; c = C[i]; z = cl(t.k * 9 - j, 0, 1); if (z <= 0) continue; g.save(); g.translate(q2(90 + (i - 3) * 9 - ox), q2(fy - Y - 6 + (1 - z) * 20)); g.rotate((i - 3) * 0.27 * z); g.imageSmoothingEnabled = false; box(g, BONE[2], -21, -108 + M.abs(i - 3) * 9, 42, 110); box(g, INK, -20, -107 + M.abs(i - 3) * 9, 40, 110); g.drawImage(c.q, 36, 170, 108, 160, -18, -105 + M.abs(i - 3) * 9, 36, 104); g.restore(); }      // the back of it
      rows(g, 90 - ox, fy, -36, 36, -Y - 84, -Y, function (x, y) { var n = y + Y + 84, r = 23 + n * 0.09 - 9 * M.max(0, 1 - n / 7), e = r - M.abs(x) + (K.big(y + 300 + v * 3, x > 0 ? 17 : 41, 8) - 0.5) * 5, s = K.st(x + 300 + v * 17, y + 400 + v * 31); return e < 0 || t.k < 0.95 ? -1 : e < 1.6 ? BONE[4] : s > 0.97 ? P7.stone[1] : INK; });      // and the black in the middle, where he sits
      rows(g, 90 - ox, fy, -90, 90, -Y - 4, 34, function (x, y) { var e = (y < -Y + 6 ? 30 : y < -24 ? 26 : y < -14 ? 42 : y < -4 ? 58 : 78) - M.abs(x) + (K.big(y + 200 + v * 3, x > 0 ? 7 : 31, 7) - 0.5) * 4, s = K.st(x + 300 + v * 17, y + 300 + v * 31), n = y === -Y - 4 || y === -24 || y === -14 || y === -4; if (e < 0) return -1; if (e < 1.5) return BONE[2]; return n && s > 0.25 ? BONE[4] : s > 0.95 ? P7.stone[2] : INK; });
    });
    function body(g, ox, fy) { var q = sheet(S, P), y = fy - Y + 5; if (blow === 'S') { paper(g, q, 90 - ox, y, 1, { s: 1.9, clip: [0, 156, 260, 200] }); paper(g, q, 90 - t.sl - ox, y - t.sl * 0.25, 1, { s: 1.9, clip: [0, 0, 260, 155] }); } else paper(g, q, 90 - ox, y, 1, { s: 1.9 }); }
    if (blow === 'F') F0.back.push(function (g, ox, fy) {                  // it stands behind the chair, and its hand is on your shoulder
      var y = -Y - 96 - 3 * t.up, x = 108; if (t.g < 0.02) return; rows(g, x - ox, fy, -34, 34, y - 22, -Y, function (i, j) { var n = j - y, r = n < 0 ? 19 * M.sqrt(M.max(0, 1 - n * n / 440)) : n < 20 ? 19 - n * 0.12 : M.min(32, 16 + (n - 20) * 0.8), s = K.st(i + 300, j + 300 + M.floor(S.st.clock * 6) % 3 * 31), e = r - M.abs(i) + (K.big(j + 200, i > 0 ? 3 : 9, 9) - 0.5) * 4; return e < 0 || -j < (1 - t.g) * 160 ? -1 : e < 1.5 ? BONE[2] : s > 0.97 ? P7.stone[2] : INK; });
      line(S, g, ox, fy, shape(function (u) { var a = PI * (1.05 + 0.95 * u * 1.05); return [x + 21 * M.cos(a), y + 6 + 27 * M.sin(a)]; }).slice(0, M.max(2, N * t.g | 0)), 3.4); if (t.g > 0.9) face(g, x - 4 - ox, fy + y + 4, -0.8, 2, false, S.st.clock);
    });
    F0.front.push(function (g, ox, fy) {
      var h0, q, i, y; body(g, ox, fy); q = RG.stateOf(P).P; h0 = [90 - q[2] * 1.9, -Y + 5 - q[3] * 1.9];
      if (blow === 'S') for (i = 0; i < 4; i++) { y = -Y + 5 - 13 * 1.9 + (i & 1 ? 1 : -1); if (t.g * 4 > i) line(S, g, ox, fy, [[104 - i * 9, y + 6], [101 - i * 9 - t.sl * 0.5, y], [99 - i * 9 - t.sl, y - 6]], 2.2); }      // sewn together again with red
      if (blow === 'G') { line(S, g, ox, fy, shape(function (u) { var c = u * 9; return u < 0.35 ? [h0[0] + 9 * M.cos(u * 36), h0[1] + 3 * M.sin(u * 36) - 3] : [h0[0] + mix(8, 74, (u - 0.35) / 0.65), mix(h0[1], 2, M.min(1, (u - 0.35) * 1.9)) + 3 * M.sin(c * 2 - S.st.clock * 2) * u]; }).slice(0, M.max(2, N * t.g | 0)), 4.4); face(g, 90 - (P.eyeX || 5) * 1.9 + 3 - ox, fy - Y + 5 - (P.eyeY || 28) * 1.9, t.eye > 0.5 ? 0.97 : -0.85, 1.55, false, S.st.clock); }
      if (blow === 'F' && t.g > 0.95) { for (i = 0; i < 3; i++) line(S, g, ox, fy, [[109, h0[1] + 1], [103 - i, h0[1] - 2 + i * 3], [96 - i, h0[1] + 1 + i * 3.4]], 2.4); }
    });
    F0.front.push(function (g, ox, fy) {                                 // and it is you it looks at: whoever holds this page
      var e = t.eye, x = 90 - (P.eyeX || 5) * 1.9, y = fy - Y + 5 - (P.eyeY || 28) * 1.9, i; if (e < 0.05 || blow === 'G') return; rows(g, x + 2 - ox, y, -9, 9, -7, 8, function (i, j) { return i * i / 64 + j * j / 49 > 1 ? -1 : INK; }); for (i = 0; i < 2; i++) box(g, BONE[5], x - 2.5 + i * 6 - ox, y - 1.5 * e, 2.5, 3 * e);
    });
    k.black(0); sfx('stone', 0.4, 0.7); t.eye = 0; tw(t, 'k', 1, 0.5, 'lin'); H.near(S, 1.14, 90); for (i = 0; i < 7; i++) { sfx('type', 0.7 + i * 0.07, 0.6); yield 0.065; } tw(t, 'g', 1, 0.5); if (blow === 'S') for (i = 0; i < 4; i++) { tw(t, 'sl', 6 - i * 2 + 1.5, 0.1, 'back'); sfx('string', 0.7 + i * 0.14, 0.6); k.shake(1); yield 0.13; } else { sfx(blow === 'G' ? 'curtain' : 'whoosh_f', 0.5, 0.7); yield 0.52; }
    sfx('step', 1.15, 0.4); yield 0.3; k.play(P, 'le_throne', 0.4, 0, 2); tw(t, 'up', 1, 0.4); sfx('draw', 0.5, 0.5); yield 0.4; shot(S, 1.5, 90); tw(t, 'eye', 1, 0.12, 'out'); sfx('tick', 0.5, 0.9); T.b = null; yield* hold(0.9); if (o.leave) { o.leave(blow); yield function () { return false; }; }      // somebody is coming in. The picture stays until the next one takes its place (o.leave)
  }

  // ================================================================ the fortress. He kneels: and his shadow stands up behind him, twice his height, and takes the red with it.
  var RG = R.Rig7, GREY = null, OVER = { h: [-0.4, 11.2], n: [0.8, 20.2], b: -0.4, f: [4, 0], g: [-4, 0], a: [-3, 9.4], l: 0, in: 2, s: 205, o: [5, 9.6], r: 0 }, W = null;
  function pose(n, dur, o, l) { RG.clip(n, dur, o); RG.POSE.player[n] = l.map(function (q) { var r = {}, k; for (k in OVER) r[k] = OVER[k]; for (k in q) r[k] = q[k]; return r; }); RG.POSE.rival[n] = RG.POSE.rival.stand.slice(0, 1); }
  pose('le_away', [300, 120, 700], { quiet: true, fast: 0.1 }, [{ of: 1 }, { o: [-6, 22], of: 1, r: -4 }, { o: [-13.4, 21.4], of: 1, r: -6 }]);
  pose('le_empty', [500, 900, 900], { quiet: true, fast: 0.2 }, [{ in: 1, o: [13, 16], of: 1 }, { in: 1, a: [7.6, 14], o: [9.6, 13.8], fg: 1, r: -28 }, { in: 1, a: [7, 12], o: [9.6, 14.6], fg: 1, r: -34 }]);
  pose('le_throne', [700, 300, 900], { quiet: true, fast: 0.1 }, [{ h: [-3, 5.6], n: [0.6, 14.6], b: -1.4, f: [8.4, -5], g: [5, -5], a: [8, 10], s: -88, o: [7, 11.6], in: 1, of: 1, r: -30 }, { h: [-3, 5.6], n: [-0.6, 15.4], b: -0.6, f: [8.4, -5], g: [5, -5], a: [8, 10.4], s: -88, o: [7, 12], in: 1, of: 1, r: -12 }, { h: [-3.4, 5.6], n: [-2.4, 16], f: [8.4, -5], g: [5, -5], a: [7.8, 10.8], s: -88, o: [6.8, 12.4], in: 1, of: 1, r: 4 }]);
  function gun(g, x, y, d) { box(g, INK, x - (d < 0 ? 8 : 0), y - 1.5, 8, 2.5); box(g, INK, x - 1, y, 2.5, 4); box(g, BONE[4], x + d * 4 - 1, y - 1.5, 2, 0.5); }
  function hand(a, i) { var q = RG.stateOf(a).P; return [a.x + (a.flip ? -1 : 1) * q[i], a.y - q[i + 1]]; }
  function hang(S) {                                                    // this scene's own drawings, as long as this fight is on the stage
    var st = S.st, q = S.fx = { back: [], front: [] }, X = S.kit.actor('r1', S.V.x, S.V.flip), i; if (!GREY) { GREY = new Uint8Array(256); for (i = 0; i < 256; i++) GREY[i] = i; RED.forEach(function (c, i) { GREY[c] = P7.stone[M.min(P7.stone.length - 1, i)]; }); }
    function run(l) { return function (g, ox, fy) { if (S.fx !== q || R.Scenes.nfight.stage !== S) { st.behind = st.front = st.each = null; S.V.map7 = null; return; } l.forEach(function (f) { f(g, ox, fy); }); }; }
    st.behind = run(q.back); st.front = run(q.front); W = { X: X, x: S.V.x + 14, s: 1.9, sy: 0, red: 0, lean: 0, cut: 0, dy: 0, tail: 0, head: 1, lit: 0 }; S.kit.play(X, 'stand'); st.each = function (dt) { S.kit.step(X, dt); };
    function draw(g, ox, fy, over) {                                    // over: what is left of the scarf lies on the ground, not behind it
      var m, a, w = W, low = w.cut > 0.5 || w.sy < 0.3 && w.red === 1, d = X.flip ? -1 : 1, p, y = (9 - (X.eyeY || 50)) * w.s * w.sy, x = w.x + d * ((X.eyeX || 6) - 4) * w.s - w.lean * y; if (w.sy < 0.02 || over && !low) return; p = over ? 0 : sheet(S, X, 0, 2, BONE[3]);
      if (over) p = 0; else if (!w.cut) {      // the head by itself, so that it can be shaken
        if (w.head > 0.97) paper(g, p, w.x - ox, fy, w.s, { s: 1, sy: w.s * w.sy, sk: -w.lean }); else {
          m = 179 - (X.eyeY || 50); a = d * ((X.eyeX || 6) - 5); paper(g, p, w.x - ox, fy, w.s, { s: 1, sy: w.s * w.sy, sk: -w.lean, clip: [0, m, 260, 200] }); paper(g, p, w.x + w.s * a * (1 - w.head) - d * 5 * (1 - w.head) - ox, fy, w.s * w.head, { sy: w.s * w.sy, sk: -w.lean, clip: [0, 0, 260, m + 1] }); } } else { paper(g, p, w.x - ox, fy, w.s, { sy: w.s * (1 - w.dy), clip: [0, 143, 260, 200] }); paper(g, p, w.x + d * w.cut * 40 - ox, fy + w.cut * 34, w.s, { sy: w.s, r: d * w.cut * 1.3, clip: [0, 0, 260, 143] }); } y = mix(y, -3, w.cut); x -= d * w.cut * 44;
      if (w.red > 0 && low === !!over) line(S, g, ox, fy, shape(function (u) { var t = S.st.clock; return [mix(mix(x + M.cos(u * 9) * 7, x - d * (u - 0.4) * 76, cl(u * 2.5 - 0.6, 0, 1)), S.V.x, (1 - w.red) * u), mix(y + M.sin(u * 9) * 3 + (u > 0.3 ? M.sin(t * 2.6 - u * 6) * 9 * u + 16 * u * (1 + w.tail * 3) : 0), -26, (1 - w.red) * u)]; }).map(function (q) { q[1] = low ? -2.5 - 5 * M.abs(M.sin(q[0] * 0.21)) : M.min(-2, q[1]); return q; }), 5, low && ST.hue === 1 ? [0, 0, 0, RED[0], RED[1]] : RED);
    }
    q.back.push(function (g, ox, fy) {                                   // the piece that was torn out of the page lies on the ground before you. Your shadow falls on it, long. His does not: it is standing up
      var v = M.floor(S.st.clock * 6) % 3, l = W.lit; if (l < 0.02) return; rows(g, 0, fy, 0, 180, 9, 92, function (i, j) {
        var x = i + ox, n = j + (1 - l) * 90, e = M.min(84 - (torn(x) - 52) * 0.62 - n + 2, n - 13 - K.big(x + 90, 5 + v, 9) * 4, x + 18), t = K.st(x + 300 + v * 17, j + 300 + v * 29), u; if (e < 0) return -1; if (e < 2 && t > 0.3) return BONE[2]; u = M.abs(x - S.P.x + (j - 9) * 0.42 + (K.big(j + 60, v + 3, 7) - 0.5) * 7) - (j < 52 ? 6 + j * 0.08 : 11 - M.pow(M.abs(j - 62) / 13, 2) * 6);
        return u < 0 && j < 79 ? (t > 0.95 ? BONE[1] : INK) : t > 0.96 ? BONE[2] : e < 9 && t > 0.7 ? BONE[3] : BONE[5];
      });
    });
    q.back.push(draw); q.front.push(function (g, ox, fy) { draw(g, ox, fy, 1); });
    return W;
  }
  // His hand and yours, as large as the page. Each lies on a torn strip of it: x 0..180, y from the floor's row
  var SKIN = [BONE[3], BONE[4], BONE[5]], CLOTH = [P7.wood[1], P7.wood[2], P7.wood[4]], SOOT = [INK, INK, P7.stone[2]], IRON = [BONE[2], BONE[5], BONE[5]];
  function strip(g, y0, y1, t, c) { var v = M.floor(t * 6) % 3; rows(g, 0, 0, -20, 200, y0 - 8, y1 + 8, function (i, j) { var a = y0 - (i - 90) * 0.07 + (K.big(i + 90, 3 + v, 9) - 0.5) * 9, b = y1 - (i - 90) * 0.1 + (K.big(i + 90, 13 + v, 7) - 0.5) * 9, e = M.min(j - a, b - j), s = K.st(i + 300 + v * 17, j + 300 + v * 29); return e < 0 ? (e > -3 && s > 0.75 ? c[4] : INK) : e < 6 && s > 0.62 ? c[4] : s > 0.96 ? c[4] : c[5]; }); }
  function black(g, fy) { box(g, INK, -20, 0, 230, fy + 90); }
  function mark(g, x, y, p, w, c) { var i; for (i = 0; i + 1 < p.length; i++) seam(g, x + p[i][0], y + p[i][1], x + p[i + 1][0], y + p[i + 1][1], w, c); }
  function seam(g, x0, y0, x1, y1, w, c) { var n = M.ceil(M.hypot(x1 - x0, y1 - y0)), i; g.fillStyle = R.Pal.hex[c]; for (i = 0; i <= n; i++) if (h(i >> 1, n, 77) > 0.12) g.fillRect(M.round(mix(x0, x1, i / (n || 1))), M.round(mix(y0, y1, i / (n || 1))), 1, M.max(1, M.round(w * (0.6 + 0.8 * h(i >> 2, n, 78))))); }
  function sleeve(g, x, y, t, c, s) { limb(g, x, y, [[-34 * s, 9, 21], [16 * s, 1, 17]], c, t, 2); limb(g, x, y, [[17 * s, -13, 4], [20 * s, 14, 4]], c === CLOTH ? [P7.wood[0], P7.wood[1], P7.wood[2]] : SOOT, t, 3); }
  function shake(g, fy, q, t) {                                          // the clasp: yours pale, his black, his thumb on top and his fingers all round. It goes up and down
    var y = fy - 148 + q.y, i, x = 88; black(g, fy); strip(g, fy - 206, fy - 96, t, ST.HUES[2]); sleeve(g, 6, y + 4, t, CLOTH, 1); sleeve(g, 176, y - 2, t, SOOT, -1);
    limb(g, x, y, [[62, 0, 13], [22, 0, 15]], SOOT, t, 4); limb(g, x, y, [[-60, 5, 12], [-22, 2, 15], [6, 1, 14]], SKIN, t, 5); for (i = 0; i < 4; i++) limb(g, x, y, [[10 - i * 2, -10 + i * 8, 5], [26 - i * 2, -8 + i * 8, 4.5]], SKIN, t, 6 + i);      // your fingers go round his hand
    for (i = 3; i >= 0; i--) limb(g, x, y, [[16 - i * 2, 11 + i * 2, 5], [-4 - i * 3, 17 + i * 1.5 - q.t * 2, 5], [-20 - i * 2 + q.t * 3, 8 + i * 3 - q.t * 3, 4]], SOOT, t, 11 + i); limb(g, x, y, [[-34, -10, 7], [-14, -15, 6], [4, -12, 5]], SKIN, t, 16); limb(g, x, y, [[28, -11, 8], [6, -20 + q.t, 6], [-14, -13 + q.t * 2, 5]], SOOT, t, 17); mark(g, x, y, [[-13, -14], [-9, -16], [-6, -16]], 2, BONE[4]);
  }
  function blade(g, x, y, t, s) { limb(g, x, y, [[-70 * s, 0, 4], [-2 * s, 0, 5]], IRON, t, 20); limb(g, x, y, [[0, -11, 3.5], [0, 11, 3.5]], [P7.steel[0], P7.steel[1], BONE[2]], t, 21); limb(g, x, y, [[4 * s, 0, 4.5], [33 * s, 0, 4.5]], CLOTH, t, 22); limb(g, x, y, [[37 * s, 0, 5], [38 * s, 0, 5]], [P7.steel[0], P7.steel[1], BONE[2]], t, 23); }
  function steal(g, fy, q, t) {                                          // below: the sword at your belt, and two black fingers and a thumb that draw it out, very politely
    var x = 62 + q.s * 118, y = fy - 38 - q.s * 6, i, r = cl(q.t * 1.5, 0, 1); strip(g, fy - 80, fy + 6, t, ST.HUES[2]); blade(g, x, y, t, 1); limb(g, 0, fy, [[-8, -72, 26], [2, -36, 26], [-6, 4, 28]], CLOTH, t, 30); limb(g, 0, y, [[-20, 6 + q.s * 6, 10], [44, q.s * 6, 9]], [INK, P7.steel[1], P7.steel[2]], t, 31); limb(g, 0, y, [[44, q.s * 6 - 9, 4], [44, q.s * 6 + 9, 4]], IRON, t, 37);      // the scabbard
    x += 26 + (1 - r) * 100; limb(g, x, y, [[130, -20, 20], [62, -12, 15], [40, -6, 13]], SOOT, t, 32); for (i = 0; i < 2; i++) limb(g, x, y, [[40, -14 + i * 9, 6], [16, -17 + i * 7, 5], [-6 + i * 5, -6 + i * 2, 4.5]], SOOT, t, 33 + i); limb(g, x, y, [[42, 5, 7], [20, 14, 5.5], [2, 8, 4.5]], SOOT, t, 36);
  }
  function empty(g, fy, q, t) {                                          // your hand alone, open, and slowly it closes on nothing
    var y = fy - 104, x = 84, u = cl((t - q.t0 - 1) / 2.2, 0, 1), c = u * u * (3 - 2 * u) * 0.8, i, b, w = M.sin(t * 1.3) * 0.6; black(g, fy); strip(g, fy - 172, fy - 44, t, ST.HUES[0]); sleeve(g, x - 74, y + 16, t, CLOTH, 1);
    limb(g, x, y, [[-52, 14, 12], [-18, 11, 17], [8, 9, 16]], SKIN, t, 40); for (i = 0; i < 4; i++) { b = [14 - M.abs(i - 1.2) * 2, -4 + i * 8]; limb(g, x, y, [[b[0], b[1], 6], [b[0] + 25 - c * 5, b[1] - 7 + i * 2.5 - c * 15 + w, 5.4], [b[0] + 45 - c * 34, b[1] - 9 + i * 4 - c * 30 + w * 2, 4.4]], SKIN, t, 41 + i); }
    limb(g, x, y, [[-22, 0, 8], [-10, -20, 7], [4 + c * 6, -34 + c * 14, 5]], SKIN, t, 46); mark(g, x, y, [[-14, 4], [-6, 12], [-6, 22]], 2, BONE[1]); mark(g, x, y, [[-2, 6], [8, 10], [12, 18]], 1, BONE[2]);
  }
  function rest(S) { var w = W; w.head = 1; w.tail = 0; S.kit.play(w.X, 'stand'); tw(w, 'lit', 0, 0.35, 'in'); tw(w, 'x', 138, 0.4); return w; }      // the deed begins: it stops its games
  function go(S, z, x) { H.near(S, z, x === undefined ? 90 : x); }
  R.Fort.on('liar', {
    kneel: function* (S) {
      var k = S.kit, P = S.P, V = S.V, w; S.o.deed = true; S.o.noline = false; V.alpha = P.alpha = 1; V.map7 = null; w = hang(S); k.go(P, 50, 0.4); k.go(V, 98, 0.4); P.flip = false; V.flip = w.X.flip = true; w.x = 138; k.play(V, 'kneel', 0.5); k.play(P, 'idle', 0.3); go(S, 1.2, 80); sfx('land', 0.6); yield 0.6; if (S.o.room !== 7) yield* L.tear(S, 7, { x: 98, y: -20, way: 'ring', sec: 0.6 }); S.o.bare = 9; yield 0.5;      // whichever picture it was: under it is nothing
     
      sfx('curtain', 0.35, 0.9); go(S, 1); w.red = 0.02; tw(w, 'sy', 1, 1.3); yield 0.5; V.map7 = GREY; tw(w, 'red', 1, 0.8); sfx('whoosh_f', 0.5, 0.5); yield 0.9; tw(w, 'lean', 0.12, 0.7); tw(w, 'lit', 1, 0.5, 'out'); sfx('curtain', 1.3, 0.4); yield 0.4;
    },
    // It does not keep still while he says it: it pats his head, and at "I never lied to you" it stands up straight behind him, a hand on its heart, and shakes its head. Then it bends down and has a long look at you, and waves; and again.
    wait: function (S, dt) {
      var w = W, t, u, X, l = 0.12, x = 134; if (!w || !S.fx) return; t = w.t = (w.t || 0) + dt; X = w.X; u = t < 2.7 ? t : 2.7 + K.md(t - 2.7, 11.5);
      function act(n, f) { if (w.does !== n) { w.does = n; S.kit.play(X, R.Rig7.POSE.rival[f] ? f : 'stand'); H.sfx('tick', 0.4, 0.3); } }
      w.head = 1; if (u < 0.7) act('a', 'stand'); else if (u < 2.4) { act('b', 'lf_pat'); x = 130; l = 0.05; }
      else if (u < 5.6) { act('c', 'lf_me'); l = 0.02 + 0.05 * M.sin((u - 2.8) * 5.6); if (u > 2.8 && u < 5.4) { w.head = M.cos((u - 2.8) * 5.6); w.head = (w.head < 0 ? -1 : 1) * M.max(0.62, M.abs(w.head)); } w.tail = 0.25 * M.sin(u * 5.6); }
      else if (u < 6.2) act('d', 'stand'); else if (u < 9.4) { act('e', 'lf_peer'); l = 0.2 + 0.03 * M.sin(u * 2.3); x = 124; } else if (u < 10.6) { act('f', 'stand'); l = 0; } else if (u < 12.3) { act('g', 'lf_wave'); l = 0.05 * M.sin(u * 7); } else act('h', 'stand');
      if (u >= 5.6) w.tail = 0; w.lean += (l - w.lean) * M.min(1, dt * 7); w.x += (x - w.x) * M.min(1, dt * 4);
    },
    // red. You cut the one that kneels: two sheets of paper. Nothing in the red but paper. His shadow bows to you, turns to go, and only then it has been cut, too.
    break: function* (S) {
      var k = S.kit, P = S.P, V = S.V, w = rest(S), u = { a: 0, b: 0 }, i; tw(w, 'lean', 0.05, 0.3); k.play(P, 'tell_S', 0.4, 0, 3); shot(S, 1.5, 78); yield 0.5; P.trail = 0.1; k.go(P, V.x - 42, 0.12, k.eIn); k.cut(P, 'strike', 0.11); yield 0.11; P.trail = 0; sfx('cut_big', 0.7); sfx('screen_cut', 0.8); shot(S, 1.8, V.x - 16); fold(S, V.x, -24, 1, -0.4, 1); k.line(V.x - 34, -14, V.x + 44, -34, 4, 0.2, 23, 23); k.shake(5); k.hold(0.16); V.alpha = 0;
      S.fx.front.push(function (g, ox, fy) { var q = sheet(S, V); paper(g, q, V.x + u.b * 6 - ox, fy, 1, { sy: 1 - 0.94 * u.b, clip: [0, 148, 260, 200] }); paper(g, q, V.x + 4 + 26 * u.a - ox, fy - 3 - 30 * M.sin(u.a * PI) - 12 * u.a, M.cos(u.a * 11), { r: u.a * 1.6, sy: 1 - 0.5 * u.a, clip: [0, 0, 260, 148] }); });
      yield 0.12; ST.pour('break', V.x, -20, 1.5); tw(u, 'a', 1, 1.7, 'out'); yield 0.4; sfx('curtain', 1.8, 0.6); tw(u, 'b', 1, 0.7, 'in'); yield 0.75; k.play(P, 'stand', 0.4); out(S); yield 0.5;      // it flutters. It does not bleed
      k.play(w.X, 'bow'); sfx('bow', 0.7, 0.6); yield 1; k.play(w.X, 'walk'); w.X.flip = false; for (i = 0; i < 3; i++) { sfx('step', 0.4, 0.7); tw(w, 'x', w.x + 4, 0.32, 'lin'); yield 0.34; } k.play(w.X, 'stand', 0.2); sfx('silence', 1, 0.9); yield 0.5;
      sfx('cut_big', 0.5, 0.8); fold(S, w.x, -50, 1, -0.35, 1); k.line(w.x - 70, -34, w.x + 60, -62, 3, 0.2, 23, 23); w.cut = 0.03; k.shake(3); yield 0.6; tw(w, 'cut', 1, 0.9, 'in'); yield 0.55; tw(w, 'dy', 0.97, 0.7, 'in'); tw(w, 'tail', 1, 0.5); sfx('deathblow', 0.6, 0.7); yield 0.5; k.shake(5); sfx('land', 0.4); yield 1;
    },
    // gold. You give him your hand, and the whole picture turns to gold. It is too much gold: it tears like wrapping paper. Under it he has gone, and so has your sword.
    letup: function* (S) {
      var k = S.kit, P = S.P, V = S.V, w = rest(S), u = { k: 0, g: 0 }, q = { on: 0, y: 0, t: 0, c: 1, s: 0, m: 5 }, i; tw(w, 'lean', 0, 0.6); k.play(P, 'sheathe7', 0.8); yield 0.6; k.walk(P, V.x - 40); yield 0.3; k.halt(P); k.go(P, V.x - 38, 0.1); k.play(P, 'offhand', 0.6, 0, 2); k.play(V, 'takehand', 0.6, 0, 2); go(S, 1); yield 0.55;
      S.fx.front.push(function (g, ox, fy) { if (q.on === 1) { shake(g, fy, q, S.st.clock); steal(g, fy, q, S.st.clock); } else if (q.on === 2) empty(g, fy, q, S.st.clock); });
      shot(S, 1, 90); q.on = 1; sfx('heal', 0.8); ST.pour('letup', V.x - 17, -22, 2.2); yield 0.3; tw(q, 't', 1, 0.5); for (i = 0; i < 4; i++) { tw(q, 'y', i & 1 ? -7 : 9, 0.13); sfx('clank', 1.4 + i * 0.1, 0.3); yield 0.17; if (i === 1) { sfx('draw', 1.5, 0.5); tw(q, 's', 1, 0.8, 'in'); } } tw(q, 'y', 0, 0.14); yield 0.55;      // above he shakes your hand, warmly, and once too often. Below is his other hand
      q.on = 0; k.play(P, 'offhand', 1, 2, 5); k.play(V, 'takehand', 1, 2, 5); yield 0.55;
      S.fx.back.unshift(function (g, ox, fy) { var i, a, s, c = u.k * u.k * 170 + 2; if (!u.k) return; g.save(); g.beginPath(); for (s = -1; s < 2; s += 2) for (i = -14; i < 15; i++) { a = i * s * 21; g.lineTo(q2(90 - a * 0.5 + s * -c * (0.8 + 0.5 * h(i, s, 5))), q2(fy - 60 + a)); } g.closePath(); g.lineWidth = 5; g.strokeStyle = R.Pal.hex[ST.HUES[2][6]]; g.stroke(); g.clip(); try { show(S, S.o.room, g, S.st.clock, ox, fy, 1); } finally { g.restore(); } });
      S.fx.front.unshift(function (g, ox, fy) { var i, y; if (u.k > 0 && u.k < 1) for (i = 0; i < 26; i++) { y = h(i, 1, 6) * 260 + u.k * 90 * h(i, 3, 6); box(g, ST.HUES[2][3 + (i & 3)], 90 + (h(i, 2, 6) - 0.5) * 300 * u.k + M.sin(u.k * 9 + i) * 6, y, 3 + 9 * M.abs(M.sin(u.k * 14 + i)), 3 + h(i, 4, 6) * 9); } if (u.g) paper(g, sheet(S, V), V.x + u.g * 20 - ox, fy, 1 - u.g, {}); if (u.s) { i = [w.x + (w.X.flip ? -15 : 15), -62]; line(S, g, ox, fy, [i, [i[0] - 44, i[1] - 34]], 2.5, BONE); } });
      sfx('screen_cut', 0.6); sfx('curtain', 1.4); k.shake(4); u.g = 0.01; V.alpha = 0; tw(u, 'k', 1, 0.9, 'in'); yield 0.3; tw(u, 'g', 0.99, 0.35); w.X.flip = false; k.play(w.X, 'walk'); u.s = 1; k.play(P, 'le_empty'); yield 0.6; ST.set('', 0);
      for (i = 0; i < 4; i++) { sfx('step', 0.4, 0.7 - i * 0.08); tw(w, 'x', w.x + (i === 1 ? 9 : 22), 0.44, 'lin'); if (i === 1) { sfx('draw', 1.4, 0.3); k.play(w.X, 'taunt2', 0.44); } if (i === 2) k.play(w.X, 'walk'); yield 0.44; }      // your sword on his shoulder. He waves with it
      q.on = 2; q.c = 0; q.t0 = S.st.clock; sfx('silence', 1, 1); yield 0.7;      // your hand. It is still held out
    },
    // violet. He puts his little gun down before you and believes you. You help him up, you say it is over, you walk away, and you do what he does.
    betray: function* (S) {
      var k = S.kit, P = S.P, V = S.V, w = rest(S), a = { x: V.x - 10, y: -3, on: 1, hole: 0, sy: 1, f: 0 }, i, q; tw(w, 'lean', 0, 0.5); yield 0.02; tw(w, 'x', 152, 2);
      S.fx.front.push(function (g, ox, fy) {
        var q; if (a.on === 1) gun(g, a.x - ox, fy + a.y, 1); else if (a.on === 2) { q = hand(P, 16); gun(g, q[0] - (a.f ? 3 : 0) - ox, fy + q[1] + (a.f ? -1 : 0), a.f ? (P.flip ? 1 : -1) : P.flip ? -1 : 1); }
        if (a.hole) { q = sheet(S, V); q.g.globalCompositeOperation = 'destination-out'; K.torn(q.g, 130, 139, 5.5); q.g.fill(); q.g.globalCompositeOperation = 'source-over'; q.g.lineWidth = 1.5; q.g.strokeStyle = R.Pal.hex[INK]; q.g.stroke(); paper(g, q, V.x - ox, fy, 1, { sy: a.sy }); }
      });
      sfx('clank', 1.3, 0.6); tw(a, 'x', P.x + 15, 0.6, 'out'); yield 0.8; k.play(P, 'sheathe7', 0.7); yield 0.6; k.play(P, 'offhand', 0.5, 0, 1); a.on = 2; sfx('tick', 0.8); yield 0.35; k.walk(P, V.x - 40); yield 0.35; k.halt(P); k.play(V, 'takehand', 0.8, 0, 4); k.play(P, 'offhand', 0.7, 1, 5); yield 0.8; k.play(V, 'stand', 0.3); k.play(w.X, 'bow', 1.2); yield 0.4;      // even his shadow bows
      P.flip = true; k.walk(P, 34); q = (P.x - 34) / 40; for (i = 0; i < 3; i++) { sfx('step', 0.8, 0.6); yield q / 3; } k.play(V, 'bow', 0.6, 0, 1); k.play(P, 'le_away'); a.f = 1; sfx('silence', 1, 0.9); shot(S, 2, P.x + 14); yield 0.55; shot(S, 1.35, 68); yield 0.3;      // first the little gun over your shoulder, then where it points
      sfx('final_blow', 1.3); sfx('clang', 0.5, 0.8); k.shake(6); q = hand(P, 16); k.spark(q[0] + 9, q[1] - 1, 14, 0, 0.5, 300, 23, 22); fold(S, V.x, -28, 1, 0.05, 1); k.line(q[0] + 8, q[1] - 1, V.x, -28, 2, 0.14, 23, 23); k.hold(0.14); V.alpha = 0; a.hole = 1; k.play(V, 'stand'); yield 0.12; ST.pour('betray', V.x, -28, 1.3); yield 0.5; shot(S, 1.9, V.x + 4); k.play(V, 'lookhands7', 0.9, 0, 2); yield 1.2; out(S);      // he looks at the hole. One sees the wall through it
      tw(a, 'sy', 0.03, 0.5, 'in'); sfx('curtain', 0.8, 0.8); yield 0.35; k.play(w.X, 'kneel', 0.5); yield 0.35; tw(w, 'sy', 0.025, 0.9, 'in'); sfx('whoosh_f', 0.4, 0.6); yield 0.6; a.on = 1; a.x = hand(P, 16)[0]; a.y = -18; tw(a, 'y', -3, 0.25, 'in'); k.play(P, 'le_away', 0.3, 0, 0); yield 0.26; sfx('clank', 0.8, 0.6); yield 1;
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
