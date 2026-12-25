// SHOW ME MY RIVAL - rooms 1 and 6 (ROOMS.md 3, LOOK6.md, ART7.md "The classic pixel"): THE NAVE, a dusk church on the way
// to its great doors, and BLOOD MOON, a hill of white flowers under a moon with a sleeping face.
//
// Painted one pixel to a game unit, in flat shapes: a form has three tones, tones meet at a hard edge, nothing is made of
// noise. The eye stands 52 units above the floor: what has its foot on row y has the parallax 1 + y / 52, so walls, pews and
// flags are one room. Each room is built once, by a generator that yields between layers: R.Art.PLACE7.room_nave / room_moon,
// so place7idle('room_moon') can paint it ahead of time and prime() finishes it. Nothing is allocated in a frame.
// Colours and light: R.Art.LIGHT6 at the end of each part. The place is shown as it is painted; only the bodies are lit.
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, cos = M.cos, abs = M.abs, sqrt = M.sqrt, PI = M.PI, min = M.min, max = M.max, floor = M.floor, round = M.round;
  var Z = R.Art.paint7, Q = R.Pal.R7, HEX = R.Pal.hex, cl = Z.cl, smooth = Z.smooth, rnd = Z.rnd, half = Z.half;
  var N0 = Q.night[0], N1 = Q.night[1], C0 = Q.cloth[0], C1 = Q.cloth[1], C2 = Q.cloth[2], C3 = Q.cloth[3], C4 = Q.cloth[4];
  var G2 = Q.gold[2], G3 = Q.gold[3], G4 = Q.gold[4], G5 = Q.gold[5], B0 = Q.bone[0], B1 = Q.bone[1], B2 = Q.bone[2], B3 = Q.bone[3], B4 = Q.bone[4], B5 = Q.bone[5];
  var W1 = Q.wood[1], W2 = Q.wood[2], W3 = Q.wood[3], W4 = Q.wood[4], W5 = Q.wood[5], S1 = Q.stone[1], S2 = Q.stone[2], S3 = Q.stone[3];
  var V0 = Q.violet[0], V1 = Q.violet[1], V3 = Q.violet[3], E2 = Q.ember[2], E3 = Q.ember[3];
  var STEEL = Q.steel, W = 180, EYE = 52;

  function num(v, d) { return typeof v === 'number' && v === v ? v : d; }
  // ------------------------------------------------------------------------------------------------ brushes both rooms share
  function lay(x0, y0, w, h) { return { ox: x0, oy: y0, w: w, h: h, img: R.Pix.make(w, h), cv: null }; }       // one pixel to a unit
  function bake(l) { l.cv = R.Pix.toCanvas(l.img); l.img = null; return l; }
  function each(l, f) { Z.each(l, function (X, Y, v) { return f(X + 0.5, Y + 0.5, v); }); return l; }       // f sees the middle of the pixel
  function other(l, map) { var o = lay(l.ox, l.oy, l.w, l.h), i, c; for (i = 0; i < l.img.d.length; i++) { c = l.img.d[i]; o.img.d[i] = map[c] === undefined ? c : map[c]; } return o; }
  function copy(l) { return other(l, []); }
  function map() { var m = [], i; for (i = 0; i < arguments.length; i += 2) m[arguments[i]] = arguments[i + 1]; return m; }
  function rows(im, x, y, r, key) { var i, j, c; for (j = 0; j < r.length; j++) for (i = 0; i < r[j].length; i++) { c = key[r[j][i]]; if (c) im.d[(y + j) * im.w + x + i] = c; } }
  function at(g, l, x, y) { g.drawImage(l.cv, half(x) + l.ox, half(y) + l.oy, l.w, l.h); }
  function mod(v, p) { v %= p; return v < 0 ? v + p : v; }
  function tile(g, l, period, scroll, fy) { g.drawImage(l.cv, half(l.ox - mod(scroll, period)), half(fy + l.oy), l.w, l.h); }
  // a floor under the camera: one slanted picture gives every row its own parallax. cx may be taken modulo the pattern's period
  function ground(g, l, cx, fy) { g.save(); g.transform(1, 0, -cx / EYE, 1, -cx, fy); g.drawImage(l.cv, l.ox, l.oy, l.w, l.h); g.restore(); }
  var pu = 0, ps = 0, pv = 0;                                          // where a floor pixel lies: across, scale, depth
  function plane(x, y) { ps = 1 + y / EYE; pu = (x - 90) / ps + 90; pv = EYE / ps; }
  function onFloor(u, y, cx) { return (u - cx - 90) * (1 + y / EYE) + 90; }
  function pointed(x, y, hw, spring, R1) {                            // signed distance to a pointed arch, > 0 inside the opening
    x = abs(x); if (y > spring) return hw - x; y -= spring; var c = R1 - hw; return R1 - sqrt((x + c) * (x + c) + y * y);
  }
  function fill(g, c, x, y, w, h) { g.fillStyle = HEX[c]; g.fillRect(round(x), round(y), w, h); }
  function disc(g, c, x, y, r) { if (r < 1) return; g.fillStyle = HEX[c]; g.beginPath(); g.arc(round(x), round(y), r, 0, PI * 2); g.fill(); }
  function lamp(x, y, r, i, c, rim) { if (x > -r && x < W + r) R.Lens7.light(x, y, r, i, c, rim, 0); }        // for the bodies alone
  function flick(t, s) { return 0.9 + 0.1 * (floor(t * 7 + s) & 1); }
  function set3(a, r, g, b) { a[0] = r; a[1] = g; a[2] = b; }

  // ================================================================================================================
  // 1. THE NAVE. Lamp: the evening behind the glass, then the day behind the doors. Dark: plum. Accent: candle gold,
  //    which means ground that is banked.
  // ================================================================================================================
  var FAR = 92, BAY = 72, PEW = 24;                                    // periods of the aisle wall, the nave, the pews
  var PILLARS = [102, 174, 246, 318];                                  // world x of the piers the fight can pass; the one at 30 is the player's from the start
  var DOOR_L = 58, DOOR_HW = 34, DOOR_S = -72, DOOR_R = 56, SPR = -92; // the portal: half width, spring, radius of its arch; the spring of the nave
  var N = null, LIT = [1, 1, 0, 0, 0, 0], litT = -1;                   // LIT[0] stands at -42, LIT[1] at 30, then the four of PILLARS

  // --- the wall of the aisle: one tall window in every 46 units, a mourner in each half of it, and plain wall. Below the sill lies the light of it
  function pane(u, y, id) {                                            // y from the sill, up is negative
    var m = abs(u) - 7, h = -y, s = u < 0 ? 0 : 1, q;
    if (abs(u) < 1 && h < 50) return S1;
    q = sqrt(u * u + (h - 57) * (h - 57)); if (q < 5) return q < 3 ? G4 : C1;
    if (abs(m) < (h < 6 ? 5 : h < 30 ? 2 + (30 - h) * 0.1 : 0)) return (s ^ id) ? C1 : V0;       // a robe
    q = sqrt(m * m + (h - 33) * (h - 33)); if (q < 3.2) return (s ^ id) ? W4 : C1;                // and a bowed head
    if (h > 19 && h < 20 || h > 43 && h < 44) return C1;
    return h < 9 ? G3 : h < 27 ? C4 : h < 44 ? C3 : C2;
  }
  function aisle() {
    var l = lay(0, -184, W + FAR + 2, 184), sill = -52, B = [[2, -92, 9], [3, -88, 6], [48, -78, 7], [47, -74, 10], [47, -132, 8], [2, -140, 10]], i;
    each(l, function (x, y) {
      var i = floor(x / 46), u = x - i * 46 - 23, d = pointed(u, y - sill, 13, -48, 21), k;
      if (y < sill) { if (d > 0) return pane(u, y - sill, i & 1); return d > -2 ? S3 : d > -4 ? N1 : S1; }
      if (y < sill + 2) return S3; if (y < sill + 5) return S2;
      k = u - (y - sill) * 0.6; return k > -14 && k < 12 && abs(k + 1) > 1 ? V1 : V0;
    });
    for (i = 0; i < 12; i++) { var q = B[i % 6], x = q[0] + (i > 5 ? FAR : 0); Z.box(l, x, q[1], q[2], 3, S2); }        // a few stones, for all the others
    return l;
  }
  // --- the nave itself: arches over the fight, and the piers that carry them, each in three states
  function arches() {
    return each(lay(0, -184, W + BAY + 2, 184 + SPR), function (x, y) {
      var u = mod(x - 30 + 36, BAY) - 36, d = pointed(36 - abs(u), y, 27, SPR, 37);
      if (d > 0) return 0; if (d > -2) return S3; if (d > -5) return S2; if (d > -7) return N1;
      if (y > -146 && y < -142) return y < -145 ? S3 : S2; if (y < -146) return abs(u) < 5 ? S2 : N1;
      return abs(u) < 5 ? (u < -1 ? S3 : S2) : V0;
    });
  }
  function pierAt(u, y) {
    var a = abs(u), t;
    if (y < SPR + 3) return a < 12 ? S3 : 0; if (y < SPR + 6) return a < 10 ? S2 : 0; if (y < SPR + 8) return a < 9 ? N1 : 0;
    if (y > -3) return a < 12 ? S2 : 0; if (y > -8) return a < 10 ? (y < -7 ? S3 : S2) : 0; if (y > -10) return a < 9 ? N1 : 0;
    if (a > 8) return 0; t = u < -4 ? S3 : u < 3 ? S2 : S1; return t;
  }
  // how the stone breaks: rows of the gap's edges, set by hand (u from -8 to 7)
  var TOPB = [-60, -60, -57, -54, -54, -56, -59, -59, -53, -50, -50, -52, -56, -58, -58, -55], LOWB = [-13, -13, -16, -16, -14, -11, -11, -14, -18, -18, -15, -12, -12, -14, -14, -11];
  var BITE = [[-22, 3], [-24, 5], [-26, 7], [-28, 9], [-30, 9], [-32, 8], [-34, 6], [-36, 5], [-38, 2]], CRACK = [[2, -39], [1, -42], [2, -45], [4, -48], [3, -51], [2, -54], [3, -57]];
  function pier(k) {                                                   // k 0 whole, 1 bitten, 2 the middle of it is gone
    var l = lay(-13, SPR, 26, 92), i, q;
    each(l, function (u, y) {
      var c = pierAt(u, y), j = max(0, min(15, floor(u + 8)));
      if (k === 2 && c && abs(u) < 9) { if (y > TOPB[j] && y < LOWB[j]) return 0; if (y > TOPB[j] - 2 && y < TOPB[j]) return N1; if (y < LOWB[j] + 2 && y > LOWB[j]) return W4; }
      return c;
    });
    if (k === 1) {
      for (i = 0; i < BITE.length; i++) { q = BITE[i]; Z.box(l, 8 - q[1], q[0], q[1], 2, N1); Z.box(l, 7 - q[1], q[0], 1, 2, S3); }
      for (i = 0; i < CRACK.length; i++) Z.box(l, CRACK[i][0], CRACK[i][1] - 2, 1, 3, N0);
    }
    return l;
  }
  function warmed(p) {                                                 // the same pier in the light of its own candles: a hard round patch
    var l = copy(p), A = map(S1, W1, S2, W2, S3, W3), B = map(S1, W2, S2, W3, S3, W4);
    return each(l, function (u, y, v) { var d = sqrt(u * u + (y + 60) * (y + 60)); return v && d < 24 ? (d < 13 ? B[v] : A[v]) || v : undefined; });
  }
  function sunside(p) {                                                // and with the day on the side that faces the doors
    var l = lay(p.ox, p.oy, p.w, p.h), s = p.img.d, w = p.w;
    return each(l, function (u, y) { var x = floor(u) - p.ox, j = floor(y) - p.oy, k; if (!s[j * w + x]) return 0; for (k = 1; k < 7; k++) if (x + k >= w || !s[j * w + x + k]) break; return k < 3 ? G4 : k < 6 ? W4 : 0; });
  }
  function rubble() {
    var l = lay(-24, -12, 48, 16), P = [[-21, 3, 8, 5], [12, 3, 9, 6], [-14, 3, 12, 9], [4, 3, 10, 9], [-5, 3, 11, 12], [-19, 4, 5, 3], [16, 4, 7, 3], [-2, 4, 7, 4]];
    P.forEach(function (q, i) { var x = q[0], y = q[1], w = q[2], h = q[3]; Z.poly(l, [x, y, x + 1, y - h + 2, x + w * 0.5, y - h, x + w, y - h + 3, x + w + 1, y], i & 1 ? S1 : S2); Z.poly(l, [x + 1, y - h + 2, x + w * 0.5, y - h, x + w * 0.5 + 1, y - h + 1, x + 2, y - h + 4], S3); });
    return l;
  }
  var WICK = [-11, -4, -6, -6, 0, -8, 5, -6, 10, -4];                  // x and top of its five candles
  function corona() {                                                  // an iron ring of five candles that hangs on a pier; drawn from its middle
    var l = lay(-15, -9, 30, 17), i;
    Z.box(l, -13, 0, 26, 1, W3); Z.box(l, -14, 1, 28, 2, G2); Z.box(l, -13, 3, 26, 1, W2); Z.box(l, -9, 4, 18, 1, W1); Z.box(l, -4, 5, 8, 2, W1);
    for (i = 0; i < 5; i++) { Z.box(l, WICK[i * 2], WICK[i * 2 + 1], 2, 1 - WICK[i * 2 + 1], i & 1 ? W4 : W5); }
    return l;
  }
  var FW = 7, FH = 8;      // set by hand; it leans by whole pixels, more towards the tip
  function flames() {
    var im = R.Pix.make(FW * 3, FH * 5), s, k, y, x, c, dx, key = { o: G3, y: G5 };
    var F = [['..o..', '..o..', '.oyo.', '.oyo.', '.yyo.', '..y..'], ['.....', '..o..', '.oyo.', '.oyo.', '.oyy.', '..y..'], ['.o...', '..o..', '.oyo.', '.oyyo', '.oyy.', '..y..']];
    for (s = 0; s < 5; s++) for (k = 0; k < 3; k++) for (y = 0; y < 6; y++) for (x = 0; x < 5; x++) { c = key[F[k][y][x]]; dx = round((s - 2) * (5 - y) / 3); if (c && x + dx >= -1 && x + dx < 6) im.d[(s * FH + y + 2) * im.w + k * FW + x + dx + 1] = c; }
    return R.Pix.toCanvas(im);
  }
  function flame(g, x, y, s, i, t) { g.drawImage(N.fl, (floor(t * 7 + i * 1.7) % 3) * FW, s * FH, FW, FH, half(x) - 3, half(y) - FH, FW, FH); }

  // --- one row of pews, dark, just behind the fight
  function pews(day) {
    var l = lay(0, -24, W + PEW * 2, 20), i, x, a = day ? W2 : W1, b = day ? W4 : W2;
    Z.box(l, 0, -17, l.w, 2, a); Z.box(l, 0, -18, l.w, 1, b); Z.box(l, 0, -11, l.w, 2, a);
    for (i = 0; i < 10; i++) { x = i * PEW; Z.box(l, x + 2, -19, 5, 13, a); Z.box(l, x + 1, -12, 7, 6, a); Z.box(l, x + 2, -23, 5, 4, a); Z.box(l, x + 3, -24, 3, 1, b); Z.box(l, x + 2, -23, 1, 4, b); Z.box(l, x + 2, -19, 1, 7, b); }
    return l;
  }
  // --- the floor: broad flags, the long carpet, the windows lying on it. By day: a lane of sun from the doors, and the dark beside it
  function flags(day) {
    return each(lay(-8, -36, W + BAY * 2 + 16, 86), function (x, y) {
      var a, k, m, lane = day && y > -9 && y < 27; plane(x, y);
      k = mod(pu + (pv - EYE) * 0.9 + 14, BAY); k = !day && y > -30 && y < 31 && (k > 30 && k < 42 || k > 45 && k < 57);      // the light of a window: two long panes
      if (y > 5 && y < 22) {
        m = min(y - 5, 22 - y); if (m < 1) return N0; if (m < 3) return lane ? G4 : k ? G3 : G2; if (m < 4) return lane ? C2 : C0;
        a = abs(mod(pu, 36) - 18) + abs(y - 13.5) * 2; if (a < 5) return lane ? G4 : k ? G3 : G2; if (a < 13) return lane ? C2 : k ? C3 : C1; return lane ? C4 : k ? C4 : C2;
      }
      if (lane) { if (y < -8) return G4; a = mod(pu, 36); return a < 1 ? W2 : W3; }
      if (y < -30) return day ? W1 : V0; if (y > 34) return N1;
      if (abs(y + 20) < 0.6 || abs(y + 9) < 0.6) return day ? C0 : N1; m = y < -20 ? 0 : y < -9 ? 18 : 9; if (y > 22 && y < 23) return N0;
      if (y < 30 && mod(pu + m, 36) < 1 / ps) return day ? C0 : N1; return k ? C1 : day ? V0 : S1;
    });
  }

  // --- the end of the nave: a wall, a deep portal, two leaves of oak, and what is behind them
  function portal(u, y) { return pointed(u, y, DOOR_HW, DOOR_S, DOOR_R); }
  function endWall() {
    return each(lay(-DOOR_L, -184, 160, 185), function (u, y) {
      var d = portal(u, y), q, a, n;
      if (d > 0) return 0; if (d > -3) return S3; if (d > -6) return N1; if (d > -10) return S2; if (d > -12) return S3; if (d > -16) return N1; if (d > -18) return S2;
      q = sqrt(u * u + (y + 156) * (y + 156));
      if (q < 22) { if (q < 5) return G4; if (q < 7 || q > 19) return S3; a = mod(M.atan2(u, y + 156) / PI * 4 + 0.5, 1); n = floor(M.atan2(u, y + 156) / PI * 4 + 8.5) & 1; return a < 0.14 || a > 0.86 ? S1 : n ? C4 : C2; }       // a rose of eight petals
      if (q < 24) return N1;
      if (y > -126 && y < -122) return y < -125 ? S3 : S2;
      if (u < -46) return u < -54 ? S3 : u < -50 ? S2 : S1; if (y > -4) return S2; return u > 56 && u < 66 ? S2 : V0;
    });
  }
  function leaf() {                                                    // the left one, shut: hinge at x = 0, the seam at DOOR_HW
    return each(lay(0, -119, DOOR_HW, 120), function (x, y) {
      var i, q; if (portal(x - DOOR_HW, y) < 0) return 0;
      for (i = 0; i < 3; i++) { q = [-14, -46, -78][i]; if (abs(y - q) < 2 && x < 27) return y < q - 1 ? W3 : N1; }
      q = sqrt((x - 27) * (x - 27) + (y + 31) * (y + 31)); if (q < 4 && q > 2.2) return G3;
      return mod(x, 9) < 1 ? W1 : x > 33 ? W1 : W2;
    });
  }
  function outside() {                                                 // a low sun at the edge of the world
    return each(lay(-DOOR_HW, -119, DOOR_HW * 2, 119), function (x, y) {
      var d; if (portal(x, y) < 0) return 0; d = sqrt(x * x + (y + 30) * (y + 30));
      if (y > -8) return abs(x) < 6 + (y + 8) * 1.6 ? G4 : W2; if (y > -15 - 3 * sin(x * 0.12 + 1)) return C1;
      return d < 15 ? G5 : d < 26 ? G4 : d < 46 ? G3 : d < 66 ? C4 : C3;
    });
  }
  function nearPews() { var l = lay(0, 0, 40, 46), i, x; for (i = 0; i < 2; i++) { x = i * 20 + 3; Z.box(l, x, 8, 11, 38, N1); Z.box(l, x + 2, 1, 7, 8, N1); Z.box(l, x + 3, 0, 5, 1, W2); Z.box(l, x, 8, 2, 1, W2); Z.box(l, x + 9, 8, 2, 1, W2); } Z.box(l, 0, 16, 40, 3, N1); return l; }
  function* buildNave() {
    N = null; var e = { pier: [], warm: [], sun: [] }, a, i;
    a = aisle(); yield; e.aisle2 = bake(other(a, map(S1, W1, V0, W1, V1, W1, S2, W2, S3, W3, G4, C3, G3, C3, C4, C2, C3, C1, C2, C0, W4, C2, C1, N1))); e.aisle = bake(a); yield;
    e.arches = bake(arches()); yield;
    for (i = 0; i < 3; i++) { a = pier(i); e.sun.push(bake(sunside(a))); e.warm.push(bake(warmed(a))); e.pier.push(bake(a)); yield; }
    e.rub = bake(rubble()); e.cor = bake(corona()); e.fl = flames(); e.pews = [bake(pews(0)), bake(pews(1))]; yield; e.flags = bake(flags(0)); yield; e.flags2 = bake(flags(1)); yield;
    e.end = bake(endWall()); yield; e.leaf = bake(leaf()); e.out = bake(outside()); e.near = bake(nearPews()); N = e;
  }
  R.Art.PLACE7.room_nave = { build: buildNave, back: function () {}, front: function () {} };
  function nave() { if (!N) R.Art.place7prep('room_nave'); return N; }
  function openness(o) { return cl(max(num(o.doors, 0), num(o.turn, 0))); }

  // --- what the fight does to a pier, and keeps
  var woundT = [0, 0, 0, 0, 0], woundK = [0, 0, 0, 0, 0], vel = 0, lastX = 0, lastT = -9;
  function wound(g, e, i, x, k, fy, t, o, wind) {
    var u, j, a, b, r;
    if (k !== woundK[i]) { woundT[i] = k > woundK[i] ? t : -9; woundK[i] = k; }
    if (k > 1) {                                                       // its crown of candles lies in the rubble, still burning
      at(g, e.rub, x, fy); at(g, e.cor, x - 5, fy - 5);
      if (openness(o) < 0.6 && !o.snuffed) for (j = 0; j < 5; j += 2) flame(g, x - 4 + WICK[j * 2], fy - 5 + WICK[j * 2 + 1], wind, i * 3 + j, t);
    }
    u = t - woundT[i]; if (u < 0 || u > 0.8 || !k) return;
    for (j = 0; j < 7; j++) { r = (5 + j * 1.4) * (u < 0.1 ? u * 10 : 1 - (u - 0.1) / 0.7); disc(g, j & 1 ? S3 : S2, x + (j - 3) * (4 + u * 16) + (o.smashD || 1) * u * 24, fy - 6 - (j * 5 % 7) * 8 - u * 8, r); }
    for (j = 0; j < 9 && u < 0.75; j++) {                              // blocks thrown the way the body went
      a = x + (o.smashD || 1) * u * (30 + rnd(i, j, 205) * 150); b = -14 - rnd(j, i, 206) * 40 - u * (30 + rnd(j, i, 207) * 90) + 420 * u * u; if (b > 0) b = 0; r = 2 + j % 3;
      fill(g, S2, a, fy + b - r, r + 1, r); fill(g, S3, a, fy + b - r, r + 1, 1);
    }
  }
  function furrows(g, cx, fy, T) {                                     // where steel and heels were dragged down the carpet
    var i, a, b, j, y, x0, x1;
    if (T) for (i = 0; i + 1 < T.length; i += 2) { a = min(T[i], T[i + 1]); b = max(T[i], T[i + 1]); if (b - a < 1) continue; for (j = 0; j < 2; j++) { y = 9 + j * 5 + (i & 2) / 2; x0 = max(-2, onFloor(a + j * 6, y, cx)); x1 = min(W + 2, onFloor(b - j * 4, y, cx)); if (x1 > x0) fill(g, N1, x0, fy + y, round(x1 - x0), j ? 1 : 2); } }
  }
  function px(i) { return -42 + i * BAY; }
  function wall(g, e, cx, fy, day) { tile(g, day ? e.aisle2 : e.aisle, FAR, cx * 0.3 + 14, fy); ground(g, day ? e.flags2 : e.flags, mod(cx, BAY), fy); tile(g, e.pews[day], PEW, cx * 0.88, fy); }
  function naveBg(g, t, cam, o) {
    var e = nave(), cx = num(cam && cam.x, 0), fy = round(num(o.floorY, 172) - num(cam && cam.y, 0)), open = openness(o), end = cl(num(o.end, 0));
    var doorX = num(o.doorX, 360), sd = doorX - cx, passed = num(o.passed, 0), B = o.broken, i, k, x, u, a, j, dt = t - lastT, wind, w, r, f;
    if (dt > 0.004 || dt < 0) { if (dt > 0 && dt < 0.2) vel += (cl((cx - lastX) / dt / 300 * 0.5 + 0.5) * 2 - 1 - vel) * min(1, dt * 9); else vel = 0; lastX = cx; lastT = t; }
    for (i = 0; i < 6; i++) { a = o.snuffed ? 0 : i < 2 || passed > i - 2 ? 1 : 0; if (litT < 0 || t < litT || t - litT > 1) LIT[i] = a; else LIT[i] = a > LIT[i] ? min(1, LIT[i] + (t - litT) * 4) : max(0, LIT[i] - (t - litT) * 5); } litT = t;
    wind = max(0, min(4, round(2 - vel * 2.4 - (open > 0.5 ? 1 : 0))));
    f = open > 0.2 ? sd + 70 - (sd + 90) * cl((open - 0.2) * 1.4) : 999;     // the day comes down the nave: a hard edge that runs from the doors to the player
    if (f > 0) wall(g, e, cx, fy, 0);
    if (f < W) { g.save(); g.beginPath(); g.rect(max(0, round(f)), 0, W, 400); g.clip(); wall(g, e, cx, fy, 1); g.restore(); if (f > 1) { fill(g, G4, f, fy - 9, 3, 36); fill(g, W4, f, fy - 110, 2, 74); } }
    tile(g, e.arches, BAY, cx, fy);
    furrows(g, cx, fy, o.torn);
    for (i = 0; i < 6; i++) {
      x = px(i); if (x > doorX - DOOR_L - 12) break; x -= cx; k = B && i ? B[i - 1] | 0 : 0; if (x < -40 || x > W + 40) { if (i) woundK[i - 1] = k; continue; }
      at(g, LIT[i] > 0.3 && k < 2 ? e.warm[k] : e.pier[k], x, fy); if (x + 8 > f) at(g, e.sun[k], x, fy);
      if (k > 1) { wound(g, e, i - 1, x, k, fy, t, o, wind); continue; }
      at(g, e.cor, x, fy - 52);
      for (j = 0; j < 5; j++) if (LIT[i] > j * 0.18 + 0.05) flame(g, x + WICK[j * 2] + 1, fy - 52 + WICK[j * 2 + 1], wind, i * 5 + j, t); else if (LIT[i] > 0 && !(passed > i - 2)) fill(g, S3, x + WICK[j * 2], fy - 58 + WICK[j * 2 + 1] - (5 - LIT[i] * 5), 1, 4);       // blown out: a thread of smoke
      if (i) wound(g, e, i - 1, x, k, fy, t, o, wind);
    }
    if (sd - DOOR_L < W) {                                             // the end of the nave
      if (open > 0) at(g, e.out, sd, fy); else fill(g, G4, sd - 1, fy - 118, 2, 118);
      u = open * open * (3 - 2 * open); w = round(max(5, min(DOOR_HW - (open > 0 ? 1 : 0), DOOR_HW * cos(u * 1.42))));
      g.drawImage(e.leaf.cv, sd - DOOR_HW, fy - 119, w, 120); g.save(); g.translate(sd + DOOR_HW, 0); g.scale(-1, 1); g.drawImage(e.leaf.cv, 0, fy - 119, w, 120); g.restore();
      if (open > 0.02) { a = 119 - round(46 * w / DOOR_HW); fill(g, G4, sd - DOOR_HW + w - 1, fy - a, 1, a); fill(g, G4, sd + DOOR_HW - w, fy - a, 1, a); }
      at(g, e.end, sd, fy); if (open < 0.02) fill(g, G4, sd - 26, fy, 52, 1);
    }
    if (end > 0.03 && sd > -80 && sd < W + 80) { r = 60 * end; g.save(); g.beginPath(); g.rect(0, 0, W, fy - 9); g.clip(); disc(g, G3, sd, fy - 34, r * 1.36); disc(g, G4, sd, fy - 34, r * 1.18); disc(g, G5, sd, fy - 34, r); g.restore(); }       // the finisher: the doorway takes everything
  }
  function naveFg(g, t, cam, o) {
    var e = nave(), cx = num(cam && cam.x, 0), fy = round(num(o.floorY, 172) - num(cam && cam.y, 0)), open = openness(o), i, x, q, y, n;
    x = -mod(cx * 1.75, 120) - 30; for (i = 0; i < 3; i++) if (i * 120 + x < W) at(g, e.near, i * 120 + x, fy + 27);
    if (open > 0.3) { n = round(9 * open); for (i = 0; i < n; i++) {   // leaves on the wind through the doors, always toward the player
      x = 200 - mod(rnd(i, 2, 95) * 240 + t * (50 + i * 9) + cx, 240); q = rnd(i, 3, 95); y = fy + 14 - q * 128 + sin(t * (1.6 + q * 2) + i * 2.1) * 7;
      if (abs(x - 60) < 14 && y > fy - 50 && y < fy) continue; k2(g, i % 3 ? G3 : G4, x, y, floor(t * 6 + i) & 1);
    } }
  }
  function k2(g, c, x, y, a) { fill(g, c, x, y, a ? 3 : 2, a ? 1 : 2); }

  // --- its light: the evening from behind the glass, a crown of candles on every pier that is passed, and at last the day
  var NPAL = [N0, N1, C0, C1, C2, C3, C4, G2, G3, G4, G5, B1, B2, B3, B4, STEEL[0], STEEL[1], STEEL[2], STEEL[3], STEEL[4], STEEL[5], W1, W2, W3, W4, W5, S1, S2, S3, V0, V1, V3];
  var CAND = [1, 0.64, 0.28], DAY = [1, 0.8, 0.5];
  R.Art.LIGHT6.nave = function (q, t, cx, fy, o, st) {
    var open = openness(o), end = cl(num(o.end, 0)), sd = num(o.doorX, 360) - cx, i, x, f = num(o.flash, 0) * 0.4;
    set3(q.amb, 1 + f, 1 + f, 1 + f); set3(q.body, 0.86 + open * 0.1, 0.82 + open * 0.06, 0.92 - open * 0.08); set3(q.sky, 0.4 - open * 0.2, 0.26, 0.4 - open * 0.3);
    if (open > 0.2) lamp(min(sd, 290), fy - 46, 320, 0.9 * open + end, DAY, true);
    for (i = 0; i < 6; i++) { x = px(i) - cx; if (LIT[i] > 0.05 && x > -50 && x < W + 50) lamp(x, o.broken && i && o.broken[i - 1] > 1 ? fy - 8 : fy - 56, 66, 0.8 * LIT[i] * flick(t, i * 2) * (1 - open * 0.5), CAND, i > 0 && x > 0 && x < W); }
    if (abs(vel) > 0.6 && !(st && (st.cam.sh > 0 || st.cam.punch > 0.02))) { q.drag = max(q.drag, smooth(0.6, 1, abs(vel)) * 0.25); q.dragX = vel > 0 ? 1 : -1; q.dragY = 0; }          // the church runs past
    q.con = 1; q.pal = NPAL;
  };

  R.Art.ROOMS = R.Art.ROOMS || {};
  R.Art.ROOMS.nave = { bg: naveBg, fg: naveFg, prime: nave, warm: function (ms) { return R.Art.place7warm('room_nave', ms); }, pillars: PILLARS };

  // ================================================================================================================
  // 6. BLOOD MOON. A hill of white flowers under a sleeping face. Lamp: the moon. Dark: wine. Accent: the thin ring of fire
  //    in an open eye, which is the eclipse to come. The flowers are its other eyes: a bed of them opens with each lid.
  // ================================================================================================================
  var MR = 74, EYES = [[-34, -12, 21, 0], [34, -12, 21, 0], [0, -43, 17, 1]], STEPS = 6, EW = 50, EH = 34;      // eyes: x, y from the middle of the moon, half length, upright
  var STONE = [B1, B2, B3, B4], BURNT = map(B1, N0, B2, C0, B3, C1, B4, C2, C1, N0);
  var CRAT = [[-56, 30, 8], [50, 34, 9], [-22, 61, 7], [48, -46, 7], [-48, -46, 5], [26, 60, 4]];
  var O = null;

  function gs(x, y, w, h) { x /= w; y /= h; return M.exp(-x * x - y * y); }
  function cc(u, len) { u /= len; u = 1 - u * u; return u > 0 ? M.pow(u, 0.8) : 0; }
  function lidUp(e, u, q) { var c = cc(u, e[2]); return e[3] ? -7.5 * c * q : c * (5.4 - 14 * q); }          // edges of the opening at u along the eye
  function lidDn(e, u, q) { var c = cc(u, e[2]); return e[3] ? 7.5 * c * q : c * (5.4 + 1.6 * q); }
  function faceH(x, y) {                                               // a sleeping face as a smooth stone: no grain, only its large forms
    var r = sqrt(x * x + y * y), h, a = abs(x), v; h = 40 * sqrt(max(0, 1 - r * r / 5900));
    h += 9 * gs(a - 34, y + 12, 17, 10) + 6 * M.exp(-M.pow((y + 30 - (a - 30) * (a - 30) * 0.008) / 4.5, 2)) * smooth(6, 16, a) * smooth(62, 46, a) - 5 * gs(a - 12, y + 14, 7, 10);
    v = smooth(-26, 13, y) * smooth(22, 14, y); h += v * (6 + 7 * smooth(-16, 12, y)) * M.exp(-x * x / (12 + 16 * smooth(-10, 14, y)));
    h += 6 * gs(a - 32, y - 18, 18, 13) + 5 * gs(x, y - 29, 13, 3.4) + 6 * gs(x, y - 36, 10, 3.6) + 6 * gs(x, y - 52, 13, 8) - 3 * gs(x, y - 43, 9, 3); return h;
  }
  function calmed(l) {                                                 // every pixel sides with its neighbours: small islands go, edges get straight
    var s = l.img.d.slice(), w = l.w, h = l.h, n = new Uint8Array(128), x, y, i, j, c, b;
    for (y = 2; y < h - 2; y++) for (x = 2; x < w - 2; x++) { if (!(b = s[y * w + x])) continue; for (i = 0; i < 4; i++) n[STONE[i]] = 0; for (j = -2; j < 3; j++) for (i = -2; i < 3; i++) n[s[(y + j) * w + x + i]]++; for (i = 0; i < 4; i++) { c = STONE[i]; if (n[c] > n[b]) b = c; } l.img.d[y * w + x] = b; }
  }
  function moonL() {
    var l = lay(-MR - 1, -MR - 1, MR * 2 + 2, MR * 2 + 2), i;
    each(l, function (x, y) { if (x * x + y * y > MR * MR) return 0; var a = faceH(x + 0.8, y) - faceH(x - 0.8, y), b = faceH(x, y + 0.8) - faceH(x, y - 0.8), v; a /= 1.6; b /= 1.6; v = (0.45 * a + 0.55 * b + 0.72) / sqrt(1 + a * a + b * b); return STONE[v > 0.8 ? 2 : v > 0.5 ? 1 : 0]; });
    for (i = 0; i < 4; i++) calmed(l);
    CRAT.forEach(function (q) { Z.disc(l, q[0], q[1], q[2], function (X, Y, u, v) { return X * X + Y * Y > 5300 ? 0 : u * u + v * v > 0.62 ? (u + v > 0.2 ? B3 : B1) : B2; }); });
    Z.box(l, -13, 32, 26, 1, C1); Z.box(l, -15, 31, 3, 1, C1); Z.box(l, 12, 31, 3, 1, C1); Z.box(l, -6, 40, 12, 1, B1);       // lips, closed
    for (i = 0; i < 3; i++) shutLine(l, EYES[i], EYES[i][0], EYES[i][1]);
    return l;
  }
  function shutLine(l, e, X, Y) { var u, v; for (u = -e[2]; u <= e[2]; u++) { v = e[3] ? 0 : round(lidDn(e, u, 0)); if (e[3]) { Z.set(l, X, Y + u, B1); } else { Z.set(l, X + u, Y + v, C1); if (abs(u) < e[2] - 4) Z.set(l, X + u, Y + v + 1, C1); if (abs(u) < 17) Z.set(l, X + u, Y - round(11 * cc(u, 21)), B1); } } }
  function lids(src, i, k) {                                           // the skin round one eye with an opening in it; from the unbaked moon
    var e = EYES[i], up = e[3], w = up ? EH : EW, h = up ? EW : EH, l = lay(-w / 2, -h / 2, w, h), q = k / (STEPS - 1);
    return each(l, function (x, y) {
      var u = up ? y : x, v = up ? x : y, c = cc(u, e[2]), a = lidUp(e, u, q), b = lidDn(e, u, q), s = cc(u, e[2] + 2.4);
      if (!s || v < -12.5 * s || v > 10.5 * s) return 0; if (!c) return Z.get(src, floor(x) + e[0], floor(y) + e[1]);
      if (v > a && v < b) return b - a < 2 || v < a + 1.2 ? C1 : 0; if (v <= a && v > a - 1.6) return B4; if (v >= b && v < b + 1) return B1;
      return v <= a ? B3 : B2;
    });
  }
  function ball(i, dark) {
    var e = EYES[i], up = e[3], w = up ? EH : EW, h = up ? EW : EH;
    return each(lay(-w / 2, -h / 2, w, h), function (x, y) { var u = up ? y : x, v = up ? x : y, a = lidUp(e, u, 1) - 1, b = lidDn(e, u, 1) + 1; if (abs(u) > e[2] || v < a || v > b) return 0; if (dark) return v < a + 4 ? N0 : C1; return v < a + 4 || abs(u) > e[2] - 4 ? B2 : B4; });
  }
  function iris(dark) {                                                // a black sun with a thin ring of fire
    return each(lay(-9, -9, 18, 18), function (x, y) { var r = sqrt(x * x + y * y); if (r > 8) return 0; if (r > 7) return dark ? C3 : N0; if (r > 5.4) return dark ? G4 : C3; if (r > 4.2) return dark ? G4 : E3; return !dark && x < 0 && y < 0 && x > -3 && y > -3 ? B5 : N0; });
  }
  var FIRE = [2, 5, 9, 16, 9, 4, 3, 7, 12, 22, 13, 6, 3, 2, 6, 11, 7, 3, 4, 9, 18, 28, 16, 8, 4, 3, 7, 13, 8, 4];      // how far the corona reaches, all the way round
  function corona2() {
    return each(lay(-112, -112, 224, 224), function (x, y) {
      var r = sqrt(x * x + y * y) - MR, a, i, f; if (r < -2) return 0; a = mod(M.atan2(y, x) / PI / 2 * 30, 30); i = floor(a); f = a - i; f = FIRE[i] * (1 - f) + FIRE[(i + 1) % 30] * f;
      return r < 2 ? G4 : r < 2 + f * 0.35 ? E3 : r < 3 + f * 0.75 ? E2 : r < 5 + f * 1.2 ? C1 : 0;
    });
  }
  function limb(l, x, y, a, len, th, d, s, c) {                        // a bare tree, one slow stroke at a time
    var i, n = round(len), k; for (i = 0; i < n; i++) { x += cos(a); y -= sin(a); a += (rnd(i, d, s) - 0.5) * 0.2; k = max(1, round(th * (1 - 0.4 * i / n))); Z.box(l, x - k / 2, y, k, 1, c); }
    if (d) { limb(l, x, y, a + 0.5, len * 0.66, th * 0.5, d - 1, s + 31, c); limb(l, x, y, a - 0.5, len * 0.6, th * 0.5, d - 1, s + 57, c); }
  }
  var TUFT = [0, 0, 1, 3, 1, 0, 0, 0, 0, 2, 5, 3, 1, 0, 0, 0, 0, 0, 0, 1, 2, 0, 0, 3, 6, 4, 2, 0, 0, 0, 0, 0, 0, 0, 2, 4, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];      // the edge of a bed of grass
  function tuft(x) { return TUFT[mod(floor(x), 49)]; }
  function hill() {                                                    // the next hill, its lip against the moon, and two thin trees
    var l = lay(-24, -96, W + 48, 70);
    limb(l, 0, -44, 1.5, 17, 4, 3, 5, V0); limb(l, 176, -44, 1.66, 19, 4, 3, 21, V0);
    return each(l, function (x, y, v) { var e = y + 43 + 3 * sin(x / 44 + 0.4); return e < 0 ? v : e < 2 ? C1 : V0; });
  }
  function meadow() {                                                  // the crown of the hill in five flat bands. The middle one has been trodden
    return each(lay(-130, -42, W + 260, 92), function (x, y) {
      plane(x, y);
      if (y > 34 + sin(x / 23) * 2 - tuft(x + 20)) return N0; if (y > 13 + sin(x / 31) - tuft(x) * 0.8) return S1; if (y > -6 + sin(x / 19)) return S2;
      if (y > -20 + 2 * sin(x / 37 + 1) - tuft(x + 31)) return V0; if (y > -37 + 2 * sin(x / 29) - tuft(x + 9) * 0.6) return V1; return 0;
    });
  }
  // flowers, set by hand: three sizes, each a bud, half open, open with a dark eye
  var FC = 15, FK = { w: B4, b: B3, g: B1, r: C3, k: N0 }, BLOOM = [
    [['.w', '.b', '.g'], ['w.w', 'www', '.b.'], ['.w.w.', 'wwkww', '.wbw.', '..b..']],
    [['.w.', '.w.', 'wwb', 'wbb', '.g.'], ['.w.w.w.', '.wwwww.', '..wwb..', '...g...'], ['..ww.ww..', '.wwwwwww.', 'wwwrkrwww', '.bwwrwwb.', '..ww.ww..', '..b...b..']],
    [['..w..', '.ww..', '.wwb.', 'wwwb.', 'wwbb.', '.bb..', '..g..'], ['..w...w..', '.ww.w.ww.', '.wwwwwww.', '.wwwwwwb.', '..wwwbb..', '...bbb...', '....g....'], ['....ww.ww....', '...wwwwwww...', '.wwwwrrrwwww.', 'wwwwrkkkrwwww', 'bwwwrkkkrwwwb', '.bbwwrrrwwbb.', '...wwwbwww...', '..wwwb.bwww..', '..bbb...bbb..']]];
  function flowers(dark) {
    var im = R.Pix.make(FC * 3, FC * 3), z, k, r, key = dark ? { w: C4, b: C2, g: C1, r: G4, k: N0 } : FK;
    for (z = 0; z < 3; z++) for (k = 0; k < 3; k++) { r = BLOOM[z][k]; rows(im, k * FC + ((FC - r[0].length) >> 1), z * FC + ((FC - r.length) >> 1), r, key); }
    return R.Pix.toCanvas(im);
  }
  // beds of flowers: u, y, and which eye they wake with (0 left, 1 right, 2 the third, in front)
  var FL = [], BED = [[-52, -14, 0], [-16, -10, 0], [22, -12, 0], [90, -24, 2], [158, -12, 1], [196, -9, 1], [232, -14, 1], [-36, 24, 0], [18, 27, 0], [92, 30, 2], [160, 26, 1], [214, 24, 1]];
  function plant() {
    var OFF = [[-13, -2, 0], [-5, 1, 1], [4, -3, 0], [11, 2, 1], [0, 5, 0]], i, j, q, f, near; FL.length = 0;
    for (i = 0; i < BED.length; i++) { q = BED[i]; near = q[1] > 0; for (j = 0; j < (q[1] < -20 ? 3 : 5); j++) { f = OFF[(j + i) % 5]; FL.push({ u: q[0] + f[0] * (near ? 1.5 : 1.1), y: q[1] + f[1], h: (near ? 10 : 7) + (j * 5 + i * 3) % 5, z: q[1] < -20 ? 0 : f[2] + (near ? 1 : 0), n: q[2], s: i * 1.3 + j }); } }
    FL.sort(function (a, b) { return a.y - b.y; });
  }
  function brink() { var l = lay(0, 0, 58, 40); Z.poly(l, [0, 40, 0, 14, 6, 10, 9, 22, 15, 4, 17, 24, 24, 16, 27, 28, 36, 20, 38, 32, 50, 28, 58, 40], N0); Z.disc(l, 15, 5, 4, N0); Z.disc(l, 36, 20, 3, N0); return l; }
  function* buildMoon() {
    O = null; var e = { lids: [], ball: [], iris: [], fl: [] }, a, d, i, k, s;
    a = moonL(); yield; d = other(a, BURNT); each(d, function (x, y, v) { var r = sqrt(x * x + y * y); return v && r > MR - 2 ? G4 : v && r > MR - 5 ? E2 : undefined; });
    for (k = 0; k < 2; k++) for (i = 0; i < 3; i++) { e.ball.push(bake(ball(i, k))); for (s = 0; s < STEPS; s++) { var l = lids(a, i, s); e.lids.push(bake(k ? other(l, BURNT) : l)); } yield; }
    e.moon = [bake(a), bake(d)]; e.iris.push(bake(iris(0)), bake(iris(1))); e.fire = bake(corona2()); yield; e.hill = bake(hill()); yield;
    a = meadow(); e.mead = [null, bake(other(a, map(V1, C1, V0, C0, S2, W1, S1, C0)))]; e.mead[0] = bake(a); yield; e.fl.push(flowers(0), flowers(1)); plant(); e.brink = bake(brink()); O = e;
  }
  R.Art.PLACE7.room_moon = { build: buildMoon, back: function () {}, front: function () {} };
  function moon() { if (!O) R.Art.place7prep('room_moon'); return O; }

  function lidStep(i, t, o, end) {                                     // how far eye i is open, 0..STEPS-1, blinking now and then
    var q = cl(num(o.eyes, 0) - i), b; q = q * q * (3 - 2 * q); b = mod(t + i * 1.37, 5.3 + i * 1.7);
    if (q > 0.9 && b < 0.16) q = b < 0.05 || b > 0.11 ? 0.55 : 0.2; if (end > 0.3) q *= 1 - (end - 0.3) / 0.7; return round(q * (STEPS - 1));
  }
  function face(g, e, mx, my, t, o, dark, end) {
    var i, q, k, lk = cl(num(o.look, 0) * 0.5 + 0.5) * 2 - 1;
    at(g, e.moon[dark], mx, my);
    for (i = 0; i < 3; i++) {
      k = lidStep(i, t, o, end); if (!k) continue; q = EYES[i];
      at(g, e.ball[dark * 3 + i], mx + q[0], my + q[1]);
      at(g, e.iris[dark], mx + q[0] + round(lk * (i === 2 ? 1.5 : 8)), my + q[1] + (i === 2 ? 3 : 1)); at(g, e.lids[(dark * 3 + i) * STEPS + k], mx + q[0], my + q[1]);      // both look down at whoever moved
    }
  }
  function moonY(o, fy) {                                              // it hangs lower when the arena is short, so the eyes are never cut off
    var room = min(178, max(86, num(o.floorY, 172) - num(o.top, num(o.floorY, 172) - 138)));
    return fy - round(50 + min(52, room - 86) * 0.52 + max(0, room - 138) * 0.25);
  }
  function flower(g, e, f, cx, fy, t, o, end, dark) {
    var x = onFloor(f.u, f.y, cx), s, k, y; if (x < -12 || x > W + 12) return;
    k = cl(num(o.eyes, 0) - f.n) * (1 - end); k = k > 0.75 ? 2 : k > 0.25 ? 1 : 0; s = round(sin(t * 0.9 + f.u * 0.05 + f.s) * 1.2); y = round(fy + f.y - f.h);
    x = round(x); fill(g, dark ? C1 : f.y > 0 ? V1 : S3, x, y + (f.h >> 1), 1, f.h - (f.h >> 1)); fill(g, dark ? C1 : f.y > 0 ? V1 : S3, x + (s >> 1), y, 1, f.h >> 1);
    g.drawImage(e.fl[dark], k * FC, f.z * FC, FC, FC, x + s - 7, y - 7, FC, FC);
  }
  var STAR = [12, 14, 168, 8, 6, 52, 174, 60, 150, 22, 30, 4, 172, 98, 4, 92];
  function moonBg(g, t, cam, o) {
    var e = moon(), cx = min(66, max(-66, num(cam && cam.x, 0))), cy = num(cam && cam.y, 0), fy = round(num(o.floorY, 172) - cy), turn = cl(num(o.turn, 0)), end = cl(num(o.end, 0));
    var dark = turn > 0.5 ? 1 : 0, mx = half(90 - cx * 0.05), my = moonY(o, round(num(o.floorY, 172) - cy * 0.15)), i, x, y, a, b, w, r;
    fill(g, dark ? N0 : V0, 0, 0, W, 400); if (dark) { r = 1 + 0.02 * (floor(t * 5) & 1); g.drawImage(e.fire.cv, mx - 112 * r, my - 112 * r, 224 * r, 224 * r); } else { disc(g, C0, mx, my, MR + 26); disc(g, C1, mx, my, MR + 14); disc(g, C2, mx, my, MR + 5); }
    for (i = 0; i < STAR.length; i += 2) fill(g, dark ? C3 : B2, STAR[i], my - 86 + STAR[i + 1], 1, 1);
    if (turn < 1) face(g, e, mx, my, t, o, 0, end);
    if (turn > 0) {                                                    // the shadow slides across, and what it covers is already the other moon
      if (turn < 1) { g.save(); g.beginPath(); g.arc(mx - (1 - turn) * (MR * 2 + 3), my, MR + 1, 0, PI * 2); g.clip(); }
      face(g, e, mx, my, t, o, 1, end); if (turn < 1) g.restore();
    }
    b = num(o.cut, 0); if (b > 0.02) for (y = -MR + 5; y < MR - 5; y++) {      // the blow went on, across its face: light stands in the opening, and it closes
      if (abs(y) / (MR - 13) > b * 3) continue; w = max(1, round(b * 5 * (1 - abs(y) / MR))); a = mx + (num(o.cutD, 1) > 0 ? y : -y);
      fill(g, b > 0.6 ? G4 : E2, a - (w >> 1) - 1, my + y, w + 2, 1); fill(g, b > 0.45 ? B5 : E3, a - (w >> 1), my + y, w, 1);
    }
    g.drawImage(e.hill.cv, half(e.hill.ox - cx * 0.28), fy + e.hill.oy, e.hill.w, e.hill.h);
    ground(g, e.mead[dark], cx, fy);
    for (i = 0; i < FL.length; i++) flower(g, e, FL[i], cx, fy, t, o, end, dark);
    for (i = 0; i < 8; i++) {                                          // petals fall, or rise to it once it is dark
      a = mod(rnd(i, 1, 171) * 140 + t * (6 + i % 4 * 2), 140); x = mod(rnd(i, 2, 171) * 200 + sin(t * 0.7 + i) * 9 - cx * 0.5, 190) - 5; k2(g, dark ? E3 : B4, x, fy - (dark ? a : 140 - a), sin(t * 2 + i) > 0);
    }
  }
  function moonFg(g, t, cam, o) {
    var e = moon(), cx = min(66, max(-66, num(cam && cam.x, 0))), fy = round(num(o.floorY, 172) - num(cam && cam.y, 0));
    at(g, e.brink, -18 - cx * 0.9, fy + 20); g.save(); g.translate(half(W + 14 - cx * 0.9), 0); g.scale(-1, 1); g.drawImage(e.brink.cv, 0, fy + 22, 58, 40); g.restore();
  }

  // --- its light: the moon stands behind everything; in the eclipse only the ring is left, and every open eye is a lamp
  var MPAL = [N0, N1, C0, C1, C2, C3, C4, E2, E3, G4, B1, B2, B3, B4, B5, STEEL[0], STEEL[1], STEEL[2], STEEL[3], STEEL[4], STEEL[5], W1, W2, W3, W4, W5, S1, S2, S3, V0, V1, V3];
  var ROSE = [1, 0.84, 0.72], RING = [1, 0.36, 0.16];
  R.Art.LIGHT6.moon = function (q, t, cx, fy, o) {
    var k = cl(num(o.turn, 0)), end = cl(num(o.end, 0)), c = min(66, max(-66, cx)), x = 90 - c * 0.05, y = moonY(o, fy), i, a, n = num(o.eyes, 0) * (1 - end), d = 1 - 0.6 * end, f = num(o.flash, 0) * 0.4;
    set3(q.amb, (1 + f) * d, (1 + f) * d, (1 + f) * d); set3(q.body, 0.86, 0.8 - 0.1 * k, 0.9 - 0.18 * k); set3(q.sky, 0.6 + 0.3 * k, 0.5 - 0.2 * k, 0.55 - 0.4 * k);
    lamp(x, y + 10, 118, 0.5 * d, k > 0.5 ? RING : ROSE, true);
    if (k > 0.3) for (i = 0; i < 3; i++) { a = cl(n - i) * k; if (a > 0.05) lamp(x + EYES[i][0], y + EYES[i][1], 90, 0.8 * a, RING); }
    q.con = 1; q.pal = MPAL;
  };
  R.Art.ROOMS.moon = { bg: moonBg, fg: moonFg, prime: moon, warm: function (ms) { return R.Art.place7warm('room_moon', ms); } };

  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
