// SHOW ME MY RIVAL 2.0 - the garden: the body of the thing on the staircase. 89 petals, and one number that moves them all.
//   Petal n sits at the angle n x a, a little further out than the one before. a is the whole of its anatomy:
//     135 degrees      three eighths of a turn. The petals fall into line behind each other: eight blades. STRIKE
//     137.508 degrees  the golden angle, the one that never falls into line. No gap anywhere: a shield. GUARD
//     and a turn that is only nearly a fraction bends every line into a hook. FEINT
//   B = R.Garden.bloom()    B.x, B.y the middle of its head, B.rest [x, y] where its neck comes from    B.want(kind | 'N' | 'O', sec)  it opens into a blow, folds up, or opens all the way
//   B.at = { S, G, F, N, O } how far it is in each (their sum is 1)    B.spin    B.step(dt, t)    B.draw(b, t)    B.neck(b, t)    B.burst(k) petals torn off    B.stab {x, y, k} the arm that comes for you
(function (R) {
  'use strict';
  var M = Math, T = R.Garden, K = T.K, N = 89, PHI = 137.50776, RAD = M.PI / 180, KEYS = ['S', 'G', 'F', 'N', 'O'], cl = K.cl;
  T.PETALS = N; T.INKS = { S: 'rose', G: 'sea', F: 'butter', N: 'moss', O: 'linen' };
  // where petal n is in each form: x, y from the middle, way it points, length, width, bend, how much light
  var FORM = {
    S: function (n) { var a = n * 135 * RAD, r = 7 + n * 0.56; return [r * M.cos(a), r * M.sin(a), a, 13 + n * 0.16, 7.5 - n * 0.045, 0, 1]; },
    G: function (n) { var a = n * PHI * RAD, r = 4.35 * M.sqrt(n + 0.6); return [r * M.cos(a), r * M.sin(a), a, 6 + r * 0.17, 6 + r * 0.12, 0, 1]; },
    F: function (n) { var a = n * 72 * RAD + n * 2.5 * RAD, r = 6 + 4.9 * M.sqrt(n); return [r * M.cos(a), r * M.sin(a), a + 1.05, 13 + n * 0.09, 7 - n * 0.02, 0.9, 1]; },
    N: function (n) { var a = n * PHI * RAD, r = 2.1 * M.sqrt(n + 0.6); return [r * M.cos(a), r * M.sin(a), a, 7 + r * 0.2, 5, 0.25, 0.4]; },
    O: function (n) { var a = n * PHI * RAD, r = 6.4 * M.sqrt(n + 0.6); return [r * M.cos(a), r * M.sin(a), a, 10 + r * 0.24, 8 + r * 0.09, 0, 1]; }
  }, TAB = {};
  KEYS.forEach(function (k) { var i, l = []; for (i = 0; i < N; i++) l.push(FORM[k](i)); TAB[k] = l; }); T.FORM = FORM;
  function near(a, b) { b = (b - a) % (2 * M.PI); return b > M.PI ? b - 2 * M.PI : b < -M.PI ? b + 2 * M.PI : b; }

  // one petal: an ink edge, a light half, a dark half, a vein
  T.petal = function (b, x, y, a, L, W, bend, m, t, ink) {
    var l = [], r = [], c = [], i, u, w, q = a, px = x - M.cos(a) * L * 0.3, py = y - M.sin(a) * L * 0.3, n = L > 9 ? 6 : 4, s = L / n, dx, dy; if (L < 1.5 || W < 1) return;
    for (i = 0; i <= n; i++) { u = i / n; w = W / 2 * M.pow(M.sin(M.PI * M.min(1, 0.12 + u * 0.88)), 0.75) * (i === n ? 0 : 1); dx = M.cos(q); dy = M.sin(q); l.push(px - dy * w, py + dx * w); r.push(px + dy * w, py - dx * w); c.push(px, py); px += dx * s; py += dy * s; q += bend * s / 14; }
    function side(e, g) { var o = [], j, cx, cy; for (j = 0; j < c.length; j += 2) o.push(c[j], c[j + 1]); for (j = c.length - 2; j >= 0; j -= 2) { cx = e[j] - c[j]; cy = e[j + 1] - c[j + 1]; o.push(e[j] + cx * g, e[j + 1] + cy * g); } return o; }
    var out = [], j, dl; for (j = 0; j < l.length; j += 2) out.push(l[j], l[j + 1]); for (j = r.length - 2; j >= 0; j -= 2) out.push(r[j], r[j + 1]);
    // the edge: the same outline one pixel wider
    var mx = x + M.cos(a) * L * 0.2, my = y + M.sin(a) * L * 0.2, o2 = []; for (j = 0; j < out.length; j += 2) { dx = out[j] - mx; dy = out[j + 1] - my; dl = M.sqrt(dx * dx + dy * dy) || 1; o2.push(out[j] + dx / dl * 0.95, out[j + 1] + dy / dl * 0.95); }
    K.poly(b, o2, ink); var up = M.cos(a) - M.sin(a) * 0.2 > 0; K.poly(b, side(l, 0), m[cl(up ? t - 1 : t, 0, 6)]); K.poly(b, side(r, 0), m[cl(up ? t : t - 1, 0, 6)]);
  };

  T.bloom = function () {
    var B = { x: 90, y: 90, rest: [90, -60], at: { S: 0, G: 0, F: 0, N: 1, O: 0 }, to: 'N', sec: 0.4, u: 1, from: null, spin: 0, turn: 0, size: 1, loose: [], stab: null, hurt: 0, kind: 'N' }, P = [], i;
    for (i = 0; i < N; i++) P.push({ x: 0, y: 0, a: 0, L: 5, W: 4, b: 0, off: 0, vx: 0, vy: 0, ox: 0, oy: 0 });
    B.P = P;
    B.want = function (k, sec) { if (B.to === k && B.u >= 1) return; B.from = {}; KEYS.forEach(function (q) { B.from[q] = B.at[q]; }); B.to = k; B.sec = sec || 0.3; B.u = 0; };
    B.burst = function (k, n, vx, vy) { var j, p, i; for (j = 0; j < n; j++) { i = (N - 1 - (j * 3) % N + N) % N; p = P[i]; p.vx += (vx || 0) * 60 * (0.4 + K.h(i, j, 3)) + (K.h(i, j, 5) - 0.5) * 260; p.vy += (vy || 0) * 60 + (K.h(i, j, 6) - 0.6) * 240; } B.hurt = 0.35; };
    B.step = function (dt, t) {
      var k, j, i, p, q, e, w, x, y, a0, da, L, W_, bd, cs, sn, f = B.stab, ux; B.u = M.min(1, B.u + dt / B.sec); B.hurt = M.max(0, B.hurt - dt); B.turn += B.spin * dt;
      if (B.from) KEYS.forEach(function (q) { var g = q === B.to ? 1 : 0; B.at[q] = B.from[q] + (g - B.from[q]) * K.sm(B.u); });
      for (i = 0; i < N; i++) {
        p = P[i]; x = y = L = W_ = bd = 0; a0 = null; da = 0; w = 0;
        // the inner petals go first, the outer ones follow: it unfolds
        for (j = 0; j < 5; j++) { k = KEYS[j]; e = B.at[k]; if (e < 0.001) continue; q = TAB[k][i]; x += q[0] * e; y += q[1] * e; L += q[3] * e; W_ += q[4] * e; bd += q[5] * e; w += e; if (a0 === null) a0 = q[2]; else da += near(a0, q[2]) * e; }
        a0 = (a0 || 0) + da; cs = M.cos(B.turn); sn = M.sin(B.turn); ux = 1 + 0.03 * M.sin(t * 2.2 + i * 0.4);
        p.vx += (-p.ox * 90 - p.vx * 11) * dt; p.vy += (-p.oy * 90 - p.vy * 11) * dt; p.ox += p.vx * dt; p.oy += p.vy * dt;
        p.x = (x * cs - y * sn) * B.size * ux + p.ox; p.y = (x * sn + y * cs) * B.size * ux + p.oy; p.a = a0 + B.turn; p.L = L * M.sqrt(B.size); p.W = W_ * M.sqrt(B.size); p.b = bd; p.r = i / N;
      }
    };
    B.inks = function () { var a = B.at, k = 'N', m = 0.34, j; for (j = 0; j < 5; j++) if (a[KEYS[j]] > m) { m = a[KEYS[j]]; k = KEYS[j]; } return k; };
    B.draw = function (b, t) {
      var k = B.inks(), m = K.ink(T.INKS[k]), ink = m[0], i, p, tn, v = M.floor(t * 6) % 3, hot = B.hurt > 0.26 ? K.ink('linen') : m;
      for (i = N - 1; i >= 0; i--) { p = P[i]; tn = i > 70 ? 3 : i > 38 ? 4 : i > 14 ? 5 : 6; if (k === 'S') tn = i > 60 ? 5 : i > 24 ? 6 : 5; if (k === 'F') tn = i % 5 === 0 ? 6 : i > 50 ? 4 : 5; if (K.h(i, v, 31) < 0.12) tn--; if (B.hurt > 0.26) tn = 6; T.petal(b, B.x + p.x, B.y + p.y, p.a, p.L, p.W, p.b, hot, tn, ink); }
      // the eye: seeds, in the same spiral
      for (i = 0; i < 21; i++) { p = i * PHI * RAD - B.turn; tn = 1.35 * M.sqrt(i) * B.size; K.set(b, M.round(B.x + tn * M.cos(p)), M.round(B.y + tn * M.sin(p)), i % 3 ? ink : m[2]); }
    };
    return B;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
