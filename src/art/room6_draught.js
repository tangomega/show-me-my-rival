// SHOW ME MY RIVAL - THE DRAUGHT (ROOMS.md): a gallery at the top of the world with its great window torn out, one mountain, one
// sun, and there is a wind. Drawn by "The classic pixel" (ART7.md): one pixel a unit, flat tones.
//
// How to read it at a glance:
//   whose     the sky. Violet is nobody's, a cold blue morning is yours, blood is its. Who takes the wind drags his sky across the
//             old one, edge first, from the side it blows from. He takes all four banners with it
//   how much  six candles: one goes out for each breath held, yours from the left, its from the right. The clouds stretch
// The turning point: the wall falls, and the sun it held back is enormous.
// Options: wind -1..1, side, pot 0..6, gust, blow, out, still (nothing moves), crack 0..1, turn (the wall goes, the sun swells),
// rush 0..1 with rd, rc (a blow drags bars of its colour through the sky), torn, fly, scrap (the ends), sweep (a banner goes by).
(function (R) {
  'use strict';
  var K = R.Art.kit6c, M = Math, Q = R.Pal.R7, cl = K.cl, sm = K.sm, num = K.num, half = K.half, rnd = K.rnd, B = K.buf, box = K.box, disc = K.disc;
  var N = Q.night, V = Q.violet, C = Q.cloth, S = Q.steel, W = Q.wood, BO = Q.bone, G = Q.gold, E = Q.ember, ST = Q.stone;
  var D = {}, SX = 122, SY = -88, SP = 0.06;                    // the sun: world x, y, parallax
  var POLE = [32, -44, 147, 236], CAND = [62, 73, 84, 95, 106, 117], CH = [10, 7, 12, 8, 13, 9], EYE = 88, X0 = -34, X1 = 214, TOP = -210;
  // three skies: bands from above, [sun, its rim], [rock lit, rock shaded, snow lit, snow shaded], [ridge, its lit slopes], cloud
  var SKY = [
    { band: [N[1], V[1], V[1], V[2], V[3]], sun: [G[4], E[3]], rock: [V[1], N[1], BO[2], V[2]], ridge: [N[0], N[1]], cloud: V[3], rag: [BO[3], S[3]] },
    { band: [N[2], N[3], S[2], S[3], S[3]], sun: [G[4], BO[4]], rock: [N[3], N[2], BO[4], S[2]], ridge: [N[0], N[2]], cloud: BO[4], rag: [G[4], BO[4]] },
    { band: [C[0], C[1], C[2], C[3], C[4]], sun: [G[4], E[3]], rock: [C[1], N[0], C[4], C[2]], ridge: [N[0], C[0]], cloud: C[4], rag: [C[4], E[3]] }];
  var BAND = [-158, -132, -104, -74];

  // ---------------------------------------------------------------- the wind. w = light things, wb = cloth, ph = distance blown, fl = flutter
  var Wd = { t: -1, w: 0, wb: 0, vb: 0, ph: 0, fl: 0, own: 0, lit: [1, 1, 1, 1, 1, 1], to: 0, from: 0, k: 1, d: 1, calm: 0 };
  function potOf(o) { return M.max(0, M.min(6, o.out !== undefined ? num(o.out) : o.pot === undefined ? num(o.count) * 2 : num(o.pot))); }
  function windStep(t, o) {
    // It blows from whoever holds it (o.side: where the Rival stands). o.blow: a blow sends it that way instead.
    var gust = cl(num(o.gust)), wind = M.max(-1, M.min(1, num(o.wind))), pot = potOf(o), still = num(o.still) > 0.5;
    var dir = (num(o.blow) || wind * (o.side || 1)) < 0 ? -1 : 1, to = still ? 0 : dir * (M.abs(wind) * (0.16 + pot * 0.11) * (1 - gust) + gust), dt = t - Wd.t, i, n, h, want;
    var snap = Wd.t < 0 || dt < 0 || dt > 0.5;
    if (dt === 0) return;
    Wd.t = t; want = wind > 0.05 ? 1 : wind < -0.05 ? 2 : 0;
    if (snap) { Wd.w = Wd.wb = to; Wd.vb = 0; Wd.own = wind; dt = 0; if (!Wd.ph) Wd.ph = 40; Wd.to = Wd.from = want; Wd.k = 1; Wd.calm = 0; }
    n = M.max(1, M.ceil(dt / 0.02)); h = dt / n;
    for (i = 0; i < n; i++) { Wd.w += (to - Wd.w) * M.min(1, h * (still ? 24 : 9)); Wd.vb += ((to - Wd.wb) * 46 - Wd.vb * (still ? 16 : 8)) * h; Wd.wb += Wd.vb * h; }
    Wd.own += (wind - Wd.own) * M.min(1, dt * 5);
    if (!still) { Wd.ph += dt * (Wd.w * 120 + (gust > 0.05 ? dir * gust * 160 : 0)); Wd.fl += dt * (0.7 + M.abs(Wd.w) * 2.6); }
    for (i = 0; i < 6; i++) { want = (wind < 0 ? 5 - i : i) < M.floor(pot + 0.01) ? 0 : 1; Wd.lit[i] = snap ? want : cl(Wd.lit[i] + (want > Wd.lit[i] ? 1 : -1) * dt * 5); }
    // the sky follows: nobody's sky only when it stays nobody's
    want = wind > 0.05 ? 1 : wind < -0.05 ? 2 : 0; Wd.calm = want ? 0 : Wd.calm + dt; if (Wd.k < 1 && !still) Wd.k = M.min(1, Wd.k + dt / 0.4);
    if (want !== Wd.to && !still && Wd.k >= 1 && (want || Wd.calm > 0.3)) { Wd.from = Wd.to; Wd.to = want; Wd.k = 0; Wd.d = Wd.w < 0 ? -1 : 1; }
  }

  // ================================================================ paint
  function skyP(k) { D.sky[k] = K.pic(X0, TOP, X1, 4, function (x, y) { var b = 0, L = SKY[k].band; while (b < 4 && y >= BAND[b]) b++; if (b < 4 && y >= BAND[b] - 6 && (x + y & 1) && (y >= BAND[b] - 3 || !(y & 1))) return L[b + 1]; return L[b]; }); }
  // A mountain is three or four big faces. steep: how far down it falls at 2:1 before it lies at 1:1
  function face(m, x, y, L) {
    var dx = x + 0.5 - m[0], d = y - m[1], st = m[2], w = d < st ? d / 2 : st / 2 + (d - st), a = M.abs(dx), z, lit, sn; if (d < 0 || a > w + 0.5) return 0;
    z = d < 22 ? d * 0.25 : d < 44 ? 5.5 - (d - 22) * 0.25 : (d - 44) * 0.5;      // the crease from the top, in even steps
    lit = dx > z; if (lit && d > st + 8 && dx > z + d * 0.42 && dx < z + d * 0.42 + (d - st - 8) * 0.4) lit = false; if (!lit && d > st + 2 && dx < -d * 0.42 && dx > -d * 0.42 - (d - st - 2) * 0.24) lit = true;
    sn = m[3] + (lit ? 1 : 0.5) * M.abs(K.mod(dx - m[0] + (lit ? 3 : 9), 18) - 9) * 1.5;
    return d < sn ? L[lit ? 2 : 3] : L[lit ? 0 : 1];
  }
  var RANGE = [[-8, -84, 10, 13], [184, -98, 16, 16], [146, -72, 8, 8], [66, -130, 38, 34]];
  function rangeP(k) { D.far[k] = K.pic(X0, -132, X1, 4, function (x, y) { var i, c; for (i = RANGE.length - 1; i >= 0; i--) { c = face(RANGE[i], x, y, SKY[k].rock); if (c) return c; } return 0; }); }
  var RIDGE = [-34, -44, -4, -59, 26, -44, 44, -53, 76, -37, 108, -53, 134, -40, 164, -55, 190, -42, 214, -54];
  function ridgeP(k) { D.mid[k] = K.pic(X0, -60, X1, 8, function (x, y) { var r = K.along(RIDGE, x), up = K.along(RIDGE, x + 1) > r; return y < r ? 0 : up && y < r + 7 ? SKY[k].ridge[1] : SKY[k].ridge[0]; }); }

  // ---- the wall: a flat dark field, the round frame of the window, and where it broke, whole blocks are missing
  var BLW = 14, BLH = 9;
  function gone(x, y) {
    var k = M.floor(-y / BLH), n, dx = x - 90, dy = y + 60; if (y > -16) return false;
    if (dx < 8) return y > -60 ? M.abs(dx) < 62 : dx * dx + dy * dy < 62 * 62;
    n = M.floor((x + (k & 1) * 7) / BLW); dx = (n + 0.5) * BLW - (k & 1) * 7 - 90; dy = -(k + 0.5) * BLH + 60; if (y > -60) return dx < 62 + (rnd(n, k, 42) - 0.5) * 16;
    return dx * dx + dy * dy < M.pow(64 + rnd(n, k, 41) * 20, 2) || dx > 4 && dx < 40 && y > -160 && y < -90;
  }
  function wall() {
    D.wall = K.pic(-54, -196, 234, 0, function (x, y) {
      var k, n, rx, ry, d; if (gone(x, y)) return 0;
      if (y > -16) return y < -14 ? ST[3] : y < -4 ? N[2] : N[1];
      d = y > -60 ? M.abs(x + 0.5 - 90) : M.sqrt((x + 0.5 - 90) * (x + 0.5 - 90) + (y + 60) * (y + 60));
      if (x < 98 && d < 76) return d < 64 ? ST[3] : d < 71 ? ST[2] : d < 73 ? N[0] : N[2];
      if (gone(x - 2, y) || gone(x, y - 2) && x > 98) return ST[2];
      k = M.floor(-y / BLH); ry = K.mod(-y, BLH); n = M.floor((x + (k & 1) * 7) / BLW); rx = K.mod(x + (k & 1) * 7, BLW);
      if (rnd(n, k, 77) < 0.2) return ry === 0 || rx === 0 ? N[0] : N[2];      // a few stones say the rest
      return N[1];
    });
  }
  function ledge() {                                            // the sill with the six candles
    D.ledge = K.pic(46, -23, 134, -10, function (x, y) { var a = M.abs(x + 0.5 - 90), i; if (y < -20) { return a < 42 ? (y === -23 ? BO[2] : ST[3]) : 0; } if (a > 38) return 0; if (y < -18) return N[0]; i = K.mod(x - 52, 19); return i === 0 ? N[0] : ST[2]; });
    var i, c = D.ledge; D.wax = [];
    for (i = 0; i < 6; i++) D.wax.push(K.pic(-3, -CH[i], 3, 1, function (x, y) { if (y === 0) return x > -3 && x < 2 ? W[4] : 0; if (x < -2 || x > 1) { return x === 2 && y > -CH[i] + 1 && y < -CH[i] + 5 && (i & 1) ? W[5] : 0; } return y === -CH[i] ? BO[4] : x > 0 ? W[4] : x < -1 ? BO[4] : BO[3]; }));
    return c;
  }
  function floorP() {
    D.floor = K.pic(-190, -13, 370, 56, function (x, y) { var q = K.slabs(x, y, EYE, 36); if (q.joint) return N[0]; return y < -11 ? ST[3] : M.abs(q.u - 20) < 40 + q.n * 14 && q.n < 4 ? ST[2] : N[2]; });
    // snow, once there is no wall: a few drifts, each one shape with a shaded side
    var DR = [-100, -8, 40, 8, -20, 2, 52, 9, 48, 14, 44, 8, 96, -9, 34, 5, 142, 6, 46, 9, 210, -7, 48, 8, 262, 8, 50, 10, 10, 34, 50, 10, 172, 34, 60, 12];
    D.snow = K.pic(-190, -13, 370, 56, function (x, y) { var i, a, b, z; for (i = 0; i < DR.length; i += 4) { a = (x - DR[i]) / DR[i + 2]; b = y - DR[i + 1]; if (a <= -1 || a >= 1) continue; z = -DR[i + 3] * 0.55 * M.sqrt(1 - a * a) * (1 - 0.3 * a); if (b < z || b > DR[i + 3] * 0.4 * (1 - a * a)) continue; return b < z + 2 ? BO[4] : a > 0.3 || b > 0 ? S[2] : S[3]; } return 0; });
  }
  // ---- banners: what the cloth is made of: 1 cloth, 2 hem, 3 the mark (a hood over a blade), 0 torn away
  var FLW = 90, FLH = 38, TEX = null, TONE = null;
  function cloths() {
    var k, x, y, e, d, mx, my, c; TEX = [];
    for (k = 0; k < 2; k++) {
      TEX.push(c = new Uint8Array(FLW * FLH));
      for (x = 0; x < FLW; x++) for (y = 0; y < FLH; y++) {
        my = M.abs(y - 18.5); e = FLW - 2 - M.max(0, 15 - my) * 1.5 - (y > 24 && y < 31 ? 9 : 0); if (x > e) continue;      // a swallowtail with one bite out of it
        mx = x - 30; d = M.sqrt(mx * mx + my * my); c[y * FLW + x] = y < 2 || y > FLH - 3 ? 2 : (d > 8 && d < 11.4 && mx < 4) || (my < 1.6 && mx > -5 && mx < 30) || (my < 6 && mx > 9 && mx < 12) ? 3 : 1;
      }
    }
    function p(a) { return a.map(function (i) { return B.c[i]; }); } B.begin();
    TONE = [[null, p([W[1], W[2], W[3]]), p([W[2], W[3], W[4]]), p([W[4], BO[3], BO[4]])], [null, p([C[1], C[2], C[3]]), p([C[0], C[1], C[2]]), p([E[3], E[3], G[4]])]];
  }
  // Cloth on a pole at (x, y) in the picture, blown along dir with force f 0..1; k: 0 yours, 1 its; z: size
  function flag(k, x, y, dir, f, z, ph) {
    var T = TEX[k], L = TONE[k], u, v, X = x, Y = y, th0 = 1.5 * M.pow(1 - M.min(1, f * 1.12), 1.35), th, w, s, t, c, a, i, h = FLH * z, n = FLW * z, step = 0.5, amp = 0.12 + 0.3 * f, fr = 0.104 / z, ca, was = -999, r;
    if (x < -100 || x > 280) return;
    for (u = 0; u < n; u += step) {
      s = u / n; w = M.sin(u * fr - ph * 3.4) + 0.3 * M.sin(u * fr * 2.3 - ph * 5.1 + 1); th = th0 * (1 - 0.16 * s) + amp * w * M.min(1, s * 3 + 0.12) + (f < 0.35 ? 0.45 * M.sin(u * 0.26 / z) * (1 - f / 0.35) : 0); ca = M.cos(th);
      X += dir * ca * step; Y += M.sin(th) * step * (0.65 + 0.45 * f); r = M.floor(X); if (r === was || r < 0 || r >= 180) continue; was = r; i = M.min(FLW - 1, u / z | 0);
      t = f < 0.35 && ca < 0.6 ? M.sin(u * 0.26 / z + 0.6) : M.cos(u * fr - ph * 3.4 + 0.5); a = t > 0.45 ? 2 : t < -0.35 ? 0 : 1;      // broad folds, three tones
      for (v = 0; v < h; v++) { c = T[(v / z | 0) * FLW + i]; if (c) B.dot(r, Y + v, L[c][a]); }
    }
  }
  D.sky = []; D.far = []; D.mid = [];
  var STEPS = [], i0; [skyP, rangeP, ridgeP].forEach(function (f) { for (i0 = 0; i0 < 3; i0++) STEPS.push(f.bind(null, i0)); }); STEPS.push(wall, ledge, floorP, cloths, near);
  var BUILD = K.painted(STEPS);
  function near() { D.near = K.pic(0, 0, 60, 48, function (x, y) { var a = x < 26 ? 14 - x * 0.25 | 0 : x < 44 ? 26 : 38; return y < a ? 0 : y < a + 1 && x < 44 ? ST[2] : N[0]; }); }      // two fallen stones in the corners

  // ================================================================ every frame
  // one whole sky with its mountain: bands, sun, clouds, peaks
  var CLOUD = [20, -146, 70, 6, 130, -166, 90, 8, 210, -122, 60, 5, 300, -150, 100, 7, 250, -96, 46, 4, 70, -110, 54, 4];
  function world(g, k, cx, fy, fly, swell, pot) {
    var L = SKY[k], x, y, r, i, j, w, h, q; K.put(g, D.sky[k], cx, fy, 0.03, 0, -fly * 0.6);
    r = M.round(15 + 37 * swell); x = SX - 24 * swell - cx * SP; y = fy + SY - 10 * swell; g.fillStyle = R.Pal.hex[L.sun[1]]; disc(g, x, y, r); g.fillStyle = R.Pal.hex[L.sun[0]]; disc(g, x, y, r - 2 - M.round(3 * swell));
    for (i = 0; i < CLOUD.length; i += 4) {                     // long flat bars, drawn out by the wind
      w = CLOUD[i + 2] * (0.7 + 0.12 * pot); h = CLOUD[i + 3]; q = K.mod(CLOUD[i] + Wd.ph * (0.12 + h * 0.02) - cx * 0.05 + 120, 400) - 160; y = fy + CLOUD[i + 1]; if (swell > 0.5 && i > 11) continue;
      box(g, q, y, w, 1, L.cloud); box(g, q + 8, y - 2, w * 0.6, 2, L.cloud); box(g, q + w * 0.25, y + 1, w * 0.6, h - 4, L.cloud); if (h > 5) box(g, q + 18, y - 4, w * 0.25, 2, L.cloud);
    }
    K.put(g, D.far[k], cx, fy, 0.1); K.put(g, D.mid[k], cx, fy, 0.2);
  }
  // The new sky comes in like a drawn curtain, its edge in long teeth
  var TOOTH = [0, 26, 10, 44, 20, 58, 30, 8, 38, 16, 50, 4];
  function skies(g, cx, fy, fly, swell, pot, h) {
    var i, e, n = TOOTH.length, y; if (Wd.k >= 1) { world(g, Wd.to, cx, fy, fly, swell, pot); return; }
    world(g, Wd.from, cx, fy, fly, swell, pot); g.save(); g.beginPath();
    for (i = 0; i < n; i++) { e = M.round(sm(0, 1, Wd.k) * 260 - TOOTH[i]); y = fy - 168 + i * 14; if (!i) y = -40; if (e > 0) g.rect(Wd.d > 0 ? 0 : 180 - e, y, e, i ? 14 : fy - 154 + 40); } g.rect(0, h + 40, 1, 1); g.clip();
    world(g, Wd.to, cx, fy, fly, swell, pot); g.restore();
  }
  function rush(g, o, fy) {                                     // the blow takes the sky with it
    var q = num(o.rush), i, x, y, w, h, d = o.rd < 0 ? -1 : 1, a = o.rc ? C[4] : BO[4], b = o.rc ? E[3] : G[4]; if (q <= 0 || q >= 1) return;
    for (i = 0; i < 8; i++) { h = [9, 3, 6, 2, 12, 3, 5, 2][i]; w = 90 + rnd(i, 1, 93) * 90; x = q * (420 + rnd(i, 2, 93) * 160) - w - rnd(i, 3, 93) * 60; y = fy - 58 - [84, 70, 52, 36, 18, 6, 64, 30][i]; if (d < 0) x = 180 - x - w; box(g, x, y, w, h, i & 1 ? b : a); box(g, d > 0 ? x - 26 : x + w, y + (h >> 2), 26, M.max(1, h >> 1), i & 1 ? b : a); }
  }
  // grass in the joints of the floor. Each blade is a line in even steps
  var TUFT = [-46, -12, 6, -12, 24, 9, 46, -12, 139, -12, 158, 7, 178, -12, 226, -12];
  function grass(cx, fy, t) {
    var i, j, k, x, y, w = Wd.w, X, l, b; for (i = 0; i < TUFT.length; i += 2) {
      x = TUFT[i] - cx * (1 + TUFT[i + 1] / EYE); y = fy + TUFT[i + 1]; if (x < -12 || x > 190) continue;
      for (j = 0; j < 4; j++) { l = 5 + (i + j * 3) % 4; b = w * 0.9 + (j - 1.5) * 0.22 + 0.12 * M.sin(t * (4 + M.abs(w) * 8) + i + j); X = x + j * 2; for (k = 0; k < l * (1 - 0.4 * M.abs(w)); k++) { X += b * k / l * 1.5; B.run(X, y - k, 1 + (M.abs(w) > 0.5 && k > 2 ? 1 : 0), B.c[j & 1 ? W[4] : W[3]]); } }
    }
  }
  // what the wind carries. set 0 behind the fighters, 1 in front of them
  function blown(t, cx, fy, top, set, o, turn) {
    var w = Wd.w, a = M.abs(w), gust = cl(num(o.gust)), h = 30 - top, i, k, x, y, len, L = SKY[Wd.to].rag, n, s, u, amp, X, e, pot = potOf(o), c, tt = num(o.still) > 0.5 ? Wd.ph * 0.01 : t;
    n = (set ? 6 : 12) + turn * (set ? 8 : 16) + a * 6; for (i = 0; i < n; i++) {      // snow: two units, or a dash
      k = i * 2 + set; s = 0.6 + rnd(k, 2, 111) * (set ? 1.4 : 0.8); x = K.mod(rnd(k, 1, 111) * 220 + Wd.ph * s - cx * (set ? 1.2 : 0.6), 220) - 20; y = fy + top + K.mod(rnd(k, 3, 111) * h + tt * (12 + 14 * s) * (1 - a * 0.55), h);
      if (set && y > fy - 50 && y < fy + 1) continue; B.run(x, y, 2 + a * 7 * s, B.c[set ? BO[4] : S[3]]); if (a < 0.3) B.run(x, y + 1, 2, B.c[set ? BO[4] : S[3]]);
    }
    n = (set ? 1 : 3) + a * (set ? 3 : 5); for (i = 0; i < n; i++) {      // rags that turn over
      k = i * 2 + set; x = K.mod(rnd(k, 1, 113) * 240 + Wd.ph * (0.9 + rnd(k, 2, 113) * 0.7) - cx * (set ? 1.2 : 0.8), 240) - 30; y = fy + top + K.mod(rnd(k, 3, 113) * h + tt * (9 + (k % 5) * 3) * (1 - a * 0.7), h);
      s = M.floor(tt * (6 + a * 8) + k * 2) & 3; c = B.c[L[k >> 1 & 1]]; if (s === 0) { B.run(x, y, 5, c); B.run(x + 1, y + 1, 4, c); } else if (s === 1) { B.run(x, y, 3, c); B.run(x + 1, y + 1, 3, c); B.run(x + 2, y + 2, 3, c); } else if (s === 2) { B.run(x + 1, y - 1, 2, c); B.run(x + 1, y, 2, c); B.run(x, y + 1, 2, c); B.run(x, y + 2, 2, c); } else { B.run(x + 2, y, 3, c); B.run(x + 1, y + 1, 3, c); B.run(x, y + 2, 3, c); }
    }
    // threads of air: one line each, one more for every breath that is held
    n = set ? (gust > 0.25 ? 1 + gust * 2 : 0) : pot * 0.8 + gust * 3; if (a < 0.1) n = 0;
    for (i = 0; i < n; i++) {
      k = i * 2 + set; s = 2 + rnd(k, 2, 112) * 1.4; len = M.round(40 + 60 * a * (0.4 + rnd(k, 4, 112)) + gust * 50); u = rnd(k, 1, 112) * 360 + Wd.ph * s; x = K.mod(u - cx * 0.8, 380) - 100; e = M.floor((u - cx * 0.8) / 380);
      y = top + 14 + K.mod(rnd(k, 3, 112) + e * 0.37, 1) * (h - 26); if (y > -58 && y < 6) y = -64 - K.mod(y, 44); amp = 2 + 5 * rnd(k, 6, 112); c = B.c[L[i & 1]];
      for (X = 0; X < len; X++) B.run(x + X, fy + y + M.round(amp * M.sin(X / len * 5 + t * 1.4 + k)), 1, c);
    }
  }
  function scrap(x, y, s, t, k) {                              // what the wind has of a body: a rag that turns over and gets smaller
    var r = (k ? 11 : 14) * (1 - s), f = M.sin(t * 9), i, L = TONE[k][1]; for (i = -r; i <= r; i++) B.run(x - r + M.abs(i) * 0.4 + f * i * 0.7, y + i * (0.35 + 0.5 * M.abs(f)), r * 2 - M.abs(i) * 0.9, L[f * i > 0 ? 2 : 1]);
  }
  var CRACK = [90, -122, 84, -132, 88, -142, 78, -152, 80, -166, 70, -180, 78, -152, 62, -156, 50, -168, 88, -142, 98, -150];

  function bg(g, t, cam, o) {
    var cx = num(cam && cam.x), fy0 = M.round(o.floorY - num(cam && cam.y)), top = num(o.top) - fy0, turn = cl(num(o.turn)), fly = num(o.fly), torn = num(o.torn), i, j, p, q, x, y, by, n, w, fy, a, own, f, up, h = num(o.bottom) || fy0 + 44, pot = potOf(o);
    if (typeof document === 'undefined') return; if (!BUILD.ready) BUILD.prime(); B.begin(); windStep(t, o); w = Wd.w; own = Wd.own; a = M.abs(w); g.imageSmoothingEnabled = false;
    R.Art.wind7 = num(R.Art.wind7) + w * 150;                   // both cloaks feel it
    fy = fy0 + M.round(fly * 46); skies(g, cx, fy, M.round(fly * 46), sm(0.15, 1, turn), pot, h); rush(g, o, fy);
    if (fly > 0) box(g, 0, fy + 4, 180, M.max(0, h - fy), SKY[Wd.to].ridge[0]);
    fy = fy0 + M.round(fly * 200);                              // o.fly: we are up there with it, and the ledge drops away
    if (turn < 1) {                                             // the wall goes: nine towers of it, one after the other, straight down; the parapet stays
      n = D.wall; if (turn <= 0) K.put(g, n, cx, fy, 0.55); else for (i = 0; i < 9; i++) { q = cl(turn * 1.7 - [0.5, 0.36, 0.2, 0.06, 0, 0.1, 0.26, 0.4, 0.6][i]); j = q > 0 ? 2 : 0; g.drawImage(n.cv, i * 32, 0, 32, 182, half(n.x + i * 32 - cx * 0.55 + q * w * 10), fy - 196 + M.round(j + q * q * 220), 32, 182); }
      q = num(o.crack); if (q > 0 && turn <= 0) for (i = 0; i < 20 * q; i += 2) if (i !== 10 && i !== 16) { x = CRACK[i]; y = CRACK[i + 1]; p = CRACK[i + 2] - x; f = CRACK[i + 3] - y; for (j = 0; j < 10; j++) box(g, x + p * j / 10 - cx * 0.55 - 1, fy + y + f * j / 10, 3, 2, N[0]); }
    }
    if (turn > 0) g.drawImage(D.wall.cv, 0, 180, 288, 16, half(-54 - cx * 0.55), fy - 16, 288, 16);
    K.ground(g, D.floor, cx, fy, EYE); if (turn > 0.7) K.ground(g, D.snow, cx, fy, EYE);
    // the poles, and the two cloths on each side: yours, its. o.torn: +1 its own go with it, -1 yours do
    by = M.max(-128, top + 14); x = cx * 0.8;
    for (i = 0; i < 4; i++) { q = POLE[i] - x; if (q > -6 && q < 186) { box(g, q - 1, fy + by, 3, -by - 12, N[0]); box(g, q, fy + by, 1, -by - 12, S[1]); box(g, q - 2, fy + by - 2, 5, 2, i < 2 ? W[4] : C[3]); box(g, q - 1, fy + by - 6, 3, 4, i < 2 ? W[4] : C[3]); box(g, q - 3, fy - 16, 7, 4, N[0]); } }
    f = M.abs(num(o.gust)) * 0.35; p = 0.34 + 0.11 * pot; if (num(o.still) > 0.5) f = 0;
    for (i = 0; i < 4; i++) {
      n = i < 2 ? 0 : 1; if (n ? torn > 0 : torn < 0) continue; up = 1;
      if (!torn) { if (n === 0 && own < 0 || n === 1 && own > 0) { up = 1 - M.abs(own) * 2; if (up < 0) { n = 1 - n; up = -up; } } }      // it takes the other's poles as well: his cloth comes down, the holder's goes up
      q = n ? -own : own; j = M.abs(Wd.wb) < 0.04 ? (n ? -1 : 1) : Wd.wb < 0 ? -1 : 1;
      flag(n, POLE[i] - x, fy + by + 1 + (1 - up) * 70, j, num(o.still) > 0.5 ? 0.05 : cl(q > 0.05 ? q * p + f + 0.1 * a : 0.06 + 0.24 * a + f * 0.6), 0.74, Wd.fl * 0.9 + i * 2);
    }
    if (torn && M.abs(torn) < 1) { q = M.abs(torn); n = torn > 0 ? 1 : 0; flag(n, POLE[n * 2] - x + q * (w < 0 ? -1 : 1) * 230, fy + by - q * 40, w < 0 ? -1 : 1, 0.9, 1, Wd.fl); }
    blown(t, cx, fy0, top, 0, o, turn); if (!fly) grass(cx, fy, t);
    if (o.scrap > 0 && o.scrap < 1) { q = o.scrap; scrap(o.sx - cx + (o.tx - o.sx) * q, fy0 + o.sy + (-52 - o.sy) * q - M.sin(q * 3.14) * 34, q, t, o.sc ? 1 : 0); }
    if (!(o.scrap > 0)) B.flush(g);
    x = cx * 0.66; K.put(g, D.ledge, cx, fy, 0.66);
    for (i = 0; i < 6; i++) {
      q = CAND[i] - x; y = fy - 23; g.drawImage(D.wax[i].cv, half(q - 3), y - CH[i], 6, CH[i] + 1); y -= CH[i]; box(g, q - 1, y - 1, 1, 2, N[0]); p = Wd.lit[i];
      if (p > 0.05) K.flame(g, q - 1, y, p > 0.7 ? 2 : p > 0.4 ? 1 : 0, w * 1.25, t, 40 + i, num(o.still) > 0.5);
      else for (n = 0; n < 3; n++) { p = K.mod(n * 5 + t * 9, 15); box(g, q - 1 + p * p * 0.12 * w + (M.floor(p / 4) & 1), y - 2 - p * (1 - 0.7 * a), 2, 2, p > 9 ? ST[3] : BO[2]); }      // smoke where a flame was, pulled out along the wind
    }
    if (o.scrap > 0) B.flush(g);
    if (fly > 0 && o.flier) { p = o.you; K.person(g, p.who, p.clip, K.frameOf(p), p.x - cx, fy, p.flip); if (!o.scrap) { p = o.flier; K.person(g, p.who, p.clip, K.frameOf(p), p.x - cx, fy0 + p.y, p.flip, 1, p.mask); } }
  }
  function fg(g, t, cam, o) {
    var cx = num(cam && cam.x), fy = M.round(o.floorY - num(cam && cam.y)), top = num(o.top) - fy, fly = num(o.fly) * 260, x, h = (num(o.bottom) || fy + 44) - fy, i;
    if (typeof document === 'undefined') return; if (!BUILD.ready) BUILD.prime(); B.begin(); g.imageSmoothingEnabled = false;
    blown(t, cx, fy, top, 1, o, cl(num(o.turn)));
    if (o.sweep > 0 && o.sweep < 1) flag(o.sc ? 1 : 0, o.sd > 0 ? -150 + o.sweep * 370 : 330 - o.sweep * 370, fy - 74, o.sd < 0 ? -1 : 1, 0.86, 1.72, t * 2.4);
    B.flush(g); for (i = 0; i < 2; i++) { x = (i ? 186 : -20) - cx * 1.3; if (x > 190 || x < -90) continue; g.save(); if (i) { g.translate(half(x), 0); g.scale(-1, 1); x = 0; } g.drawImage(D.near.cv, half(x) - (i ? 24 : 0), fy + h - 22 + fly, 60, 48); g.restore(); }
  }
  R.Art.ROOMS.draught = { bg: bg, fg: fg, prime: BUILD.prime, warm: BUILD.warm };

  // ================================================================ the light: the place is shown as it is painted, the bodies stand in the light of whoever holds the wind
  var PAL = N.slice(0, 4).concat(V.slice(1, 4), C.slice(0, 5), [E[3], G[3], G[4], BO[0], BO[2], BO[3], BO[4], S[1], S[2], S[3], S[5]], W.slice(1), [ST[2], ST[3], Q.teal[3]]);
  var BODY = [[0.94, 0.88, 0.98], [0.98, 1, 1.04], [1.02, 0.86, 0.86]], RIM = [[0.42, 0.24, 0.34], [0.36, 0.46, 0.54], [0.56, 0.16, 0.12]], LAMP = [[1, 0.6, 0.4], [1, 0.9, 0.62], [1, 0.36, 0.24]];
  R.Art.LIGHT6 = R.Art.LIGHT6 || {};
  R.Art.LIGHT6.draught = function (q, t, cx, fy, o) {
    var k = Wd.k > 0.5 ? Wd.to : Wd.from, sw = cl(num(o.turn));
    q.amb = [1.04, 1.04, 1.04]; q.body = BODY[k].slice(); q.sky = RIM[k].slice(); q.con = 1; q.pal = PAL;
    R.Lens7.light(SX - 24 * sw - cx * SP, fy + SY, 130 + 40 * sw, 0.4 + 0.15 * sw, LAMP[k], true, 0);
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
