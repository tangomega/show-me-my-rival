// SHOW ME MY RIVAL - the weight of a blow in the seventh fight (ART7.md, "Blows"): short drawn sequences for the peaks,
// smears and stretch, broken ground, chips, dust that rolls, light that waits for a blow and answers it, a place that runs past.
//
// Paints with the brushes of fx7.js into the same buffer, so there is no canvas in here. An event keeps a seed and its birth;
// every frame works out where its pieces are. Two clocks, as in fx7: loose things hang in a hit stop, light and shapes go on.
//
//   bind(api) -> H          the calls a phrase may use (ART7.md)      peak(mode, bg)  the stage's impact(): true = taken over
//   blow / steel / land     what the stage and fx7 report             wind, begin, choose    before a blow, a new exchange, the player's turn
//   frame(g, h, ox, fy, n)  a drawing instead of the scene, or false  under / over / lights  from fx7's floor, front and lights
//   form                    from rig7: the stretch of a body         owns, lone, shades   for fx7: whose steel it is; the two as cut shapes
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, P = R.Pal, R7 = P.R7, BW = 360, B = null, T, X = null, E = null, st = null;
  var K = R7.cloth, G = R7.gold, O = R7.bone, S = R7.steel, N = R7.night, V = R7.violet, C = R7.ember;
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function eO(p) { p = 1 - cl(p); return 1 - p * p * p; }
  function now() { return R.Engine ? R.Engine.real : 0; }
  function brush() { if (!B && R.Art.fx7 && R.Art.fx7.brush) { B = R.Art.fx7.brush; T = B.TONE; } return B; }

  // ================================================================ a polygon with a hand's edge
  var NX = new Float32Array(160), NY = new Float32Array(160), nn = 0, HIT = new Float32Array(24), HN = new Float32Array(256);
  (function () { var k, s = 77; for (k = 0; k < 256; k++) { s = M.imul(s ^ (s >>> 13), 1540483477) + 12345 | 0; HN[k] = ((s ^ (s >>> 15)) >>> 0) / 4294967296; } })();
  function pt(x, y) { if (nn < 160) { NX[nn] = x; NY[nn++] = y; } }
  function fill(c, rough, seed) {            // even-odd rows. rough: how far the ink runs past its line, in fine pixels
    var y, y0 = 1e9, y1 = -1e9, k, j, n, a, b, t, h = B.height();
    for (k = 0; k < nn; k++) { if (NY[k] < y0) y0 = NY[k]; if (NY[k] > y1) y1 = NY[k]; }
    y0 = M.max(0, M.ceil(y0)); y1 = M.min(h - 1, M.floor(y1));
    for (y = y0; y <= y1; y++) {
      n = 0;
      for (k = 0, j = nn - 1; k < nn; j = k++) if (NY[k] <= y !== NY[j] <= y && n < 24) { t = NX[k] + (NX[j] - NX[k]) * (y - NY[k]) / (NY[j] - NY[k]); for (a = n++; a > 0 && HIT[a - 1] > t; a--) HIT[a] = HIT[a - 1]; HIT[a] = t; }
      for (k = 0; k + 1 < n; k += 2) { a = HIT[k]; b = HIT[k + 1]; if (rough) { t = (y & 7) / 8; j = y >> 3; a += (HN[(j * 7 + seed) & 255] * (1 - t) + HN[(j * 7 + 7 + seed) & 255] * t - 0.5) * rough * 2 + (HN[(y * 5 + seed) & 255] > 0.8 ? rough * 0.5 : 0); b += (HN[(j * 11 + seed + 90) & 255] * (1 - t) + HN[(j * 11 + 101 + seed) & 255] * t - 0.5) * rough * 2; } B.hs(M.round(a), M.round(b), y, c); }
    }
    nn = 0;
  }
  function wash(c) { var y, h = B.height(); for (y = 0; y < h; y++) B.hs(0, BW, y, c); }
  function box(x0, y0, x1, y1, w0, w1, c) {  // a stroke with two clean ends, w0 wide here and w1 there, at any angle
    var dx = x1 - x0, dy = y1 - y0, l = M.sqrt(dx * dx + dy * dy) || 1; dx /= l * 2; dy /= l * 2;
    nn = 0; pt(x0 - dy * w0, y0 + dx * w0); pt(x1 - dy * w1, y1 + dx * w1); pt(x1 + dy * w1, y1 - dx * w1); pt(x0 + dy * w0, y0 - dx * w0); fill(c, 0, 0);
  }

  // ================================================================ where the steel is: fills bx by (grip) ex ey (point), world units
  var bx = 0, by = 0, ex = 0, ey = 0, mvx = 0, mvy = 0;
  function steelOf(a) {
    var s = a.rig7, h, d = a.flip ? -1 : 1, r, x, y;
    if (s && s.hn > 0 && a.def && a.def.hd) {
      h = s.hist; r = h[2] * PI / 180; bx = a.x + d * h[0]; by = a.y - h[1]; ex = bx + d * M.cos(r) * h[3]; ey = by - M.sin(r) * h[3];
      if (s.hn > 2) { r = h[12] * PI / 180; x = a.x + d * (h[10] + M.cos(r) * h[13]); y = a.y - h[11] - M.sin(r) * h[13]; mvx = ex - x; mvy = ey - y; } else mvx = mvy = 0;
    } else { bx = a.x + d * 9; by = a.y - 24; ex = bx + d * 26; ey = by - 6; mvx = d * 9; mvy = 2; }
  }

  // ================================================================ what has just been struck
  var I = { x: 90, y: -24, d: 1, pw: 1, m: 'S', win: null, fatal: false, ang: 0, t: -9, both: false }, ctx = null;
  function tell(x, y, d, pw, m, win, fatal, both) {
    I.x = x; I.y = y; I.d = d; I.pw = pw; I.m = m || 'S'; I.win = win; I.fatal = fatal; I.t = now(); I.both = both;
    I.ang = d > 0 ? 0 : PI;
    if (win) { steelOf(win); if (I.m === 'F' || M.abs(mvx) + M.abs(mvy) < 7) { mvx = ex - bx; mvy = ey - by; } if (mvx * d < 0) mvx = -mvx; mvx += d * 9; I.ang = M.atan2(mvy * 0.8, mvx); }
  }
  function moveOf(col) { return col === 28 || col === 27 || col === 26 ? 'G' : col === 30 || col === 29 || col === 31 ? 'F' : 'S'; }

  // ================================================================ the drawings
  // ink, paper, accent, deep: one palette for each of the three blows and one for steel on steel. The ground is always the dark one: what moves is the shape, not the brightness of the screen
  var PAL = { S: [N[0], O[5], K[4], K[1]], G: [N[0], S[5], N[4], N[2]], F: [V[0], O[5], V[3], V[1]], X: [G[0], G[5], G[3], G[1]], D: [N[0], S[4], R7.teal[2], R7.teal[1]] }, PK = {};
  var Q = { on: false, want: null, t0: 0, n: 0, i: -1, seed: 1, kind: ['', '', '', '', ''], pol: [0, 0, 0, 0, 0], ms: [0, 0, 0, 0, 0], tot: 0, x: 0, y: 0, d: 1, a: 0, m: 'S', win: null, lose: null, w: 1, dim: false, key: 1 };
  // Two bags of compositions, one for steel on steel and one for a blow that lands. A bag is emptied before anything in it comes back.
  var SEQ = { X: ['edge', 'under', 'hilts', 'eyes', 'gap', 'strokes', 'slit', 'shadow', 'place'], H: ['ink', 'cut', 'line', 'weight', 'point', 'feet', 'brow', 'fan', 'fall', 'place2'] };
  var OLD = { close: 'under', burst: 'point', lines: 'line', pane: 'gap', blades: 'edge', hole: 'line' };      // names that phrases may still use
  var BAG = { X: [], H: [] }, lastK = '', swaps = new Float64Array(4), swi = 0, dimAt = -9;
  function draw1(b, seed) {                  // next out of the bag; a fresh bag never opens with what closed the last
    var g = BAG[b], s = SEQ[b], k, j, t;
    if (!g.length) { for (k = 0; k < s.length; k++) g.push(s[k]); for (k = g.length - 1; k > 0; k--) { j = B.rn(k, seed) * (k + 1) | 0; t = g[k]; g[k] = g[j]; g[j] = t; } if (g[g.length - 1].slice(0, 5) === lastK.slice(0, 5)) { t = g[0]; g[0] = g[g.length - 1]; g[g.length - 1] = t; } }
    return (lastK = g.pop());
  }
  function swapped(t) { swaps[swi = (swi + 1) & 3] = t; }
  function mayFlash(t) { var k, n = 0; for (k = 0; k < 4; k++) if (swaps[k] > 0 && t - swaps[k] < 1.05 && t - swaps[k] > 0.05) n++; return n + 2 <= 3; }      // a drawing is two changes, in and out: never more than three in any second

  function compose() {                       // what is wanted becomes one or two drawings, on the first frame it is seen
    var o = Q.want, fresh = now() - I.t < 0.05, W1, w, k, t = 0, b;
    Q.want = null; Q.on = true; Q.t0 = now(); Q.i = -1; Q.seed = (Q.seed * 5 + 37) & 4095; Q.key = (Q.key + 8) & 0xffff;
    W1 = o.win || (fresh && I.win) || (st.top === 'r' ? X.V : X.P); Q.win = W1; Q.lose = W1 === X.P ? X.V : X.P;
    Q.d = o.d || (fresh ? I.d : Q.lose.x < W1.x ? -1 : 1);
    if (!fresh) { steelOf(W1); I.ang = Q.d > 0 ? -0.18 : PI + 0.18; I.both = !!(ctx && ctx.clash); I.m = moveOf(X.col()); I.fatal = false; I.pw = 1.3; }
    Q.x = o.x !== undefined ? o.x : fresh ? I.x : (X.P.x + X.V.x) / 2; Q.y = o.y !== undefined ? o.y : fresh ? I.y : (X.P.y + X.V.y) / 2 - 25; Q.a = o.ang !== undefined ? o.ang : I.ang;
    Q.m = o.m || (I.both ? 'X' : I.m); w = Q.w = o.w !== undefined ? o.w : I.fatal ? 2 : I.pw >= 1.25 ? 1 : 0; b = Q.m === 'X' ? 'X' : 'H';
    Q.dim = X.calm || st.act === 4;
    if (Q.dim) { if (Q.t0 - dimAt < 1.1) { Q.on = false; return; } dimAt = Q.t0; Q.m = 'D'; } else if (w < 2 && !mayFlash(Q.t0)) { Q.on = false; return; }
    Q.n = w === 2 && !Q.dim && !o.kind ? 2 : 1; for (k = 0; k < Q.n; k++) { Q.kind[k] = o.kind ? OLD[o.kind] || o.kind : draw1(b, Q.seed + k); if (!DRAW[Q.kind[k]]) Q.kind[k] = 'ink'; Q.pol[k] = 0; Q.ms[k] = w === 2 ? 0.12 : w ? 0.115 : 0.085; t += Q.ms[k]; }
    Q.tot = t; X.hold(M.min(0.3, t + 0.05)); swapped(Q.t0); swapped(Q.t0 + t);
  }
  // the scene's place for a few hundredths of a second. true: it is drawn
  function frame(g, h, ox, fy, frozenN, mid) {
    var t, i, y;
    if (!X || !brush() || (!Q.want && !Q.on)) return false;
    if (Q.want) compose(); if (!Q.on) return false;
    t = now() - Q.t0; if (t < -0.01 || t >= Q.tot - 0.004) { Q.on = false; return false; }
    for (i = 0; i < Q.n - 1 && t >= Q.ms[i] - 0.004; i++) t -= Q.ms[i]; Q.i = i;
    if (!PK[Q.m]) PK[Q.m] = PAL[Q.m].map(function (c) { return B.pack(c); });
    // a composed picture has its own camera (look.whole): the two stand in the middle of it, twice as near if they fit
    GH = h; ZM = Q.win.hidden || Q.lose.hidden || M.abs(X.P.x - X.V.x) < 74 ? 2 : 1; MX = Q.win.hidden ? Q.lose.x : Q.lose.hidden ? Q.win.x : (X.P.x + X.V.x) / 2; if (!(M.abs(Q.x - MX) < 60)) Q.x = MX;
    y = M.max(Q.win.hidden ? -999 : Q.win.y, Q.lose.hidden ? -999 : Q.lose.y); if (y < -900) y = 0; TY = h - 14 - y * ZM; CX = (90 + (Q.x - MX) * ZM) * 2; CY = (TY + Q.y * ZM) * 2; if (CY < 60) CY = 60;
    B.tick(st, frozenN); B.open(h); wash(PK[Q.m][0]); DRAW[Q.kind[i]](g, PAL[Q.m], PK[Q.m], Q.a, Q.seed * 7 + i * 131, eO(t / (Q.ms[i] * 0.8))); flat = 2; return true;
  }
  var FY = 0, OX = 0, GH = 0, ZM = 2, MX = 90, TY = 160, CX = 0, CY = 0, flat = 0;
  // one body as ink, feet where they are in the world: dark with a few shapes of light, lit from the contact. solid: one colour
  function man(g, a, x, y, dark, light, mid, thr, solid) {
    var q = R.Art.ink7, l;
    if (!a || a.hidden) return;
    if (solid) { X.body(g, a, x, y, 1, solid, solid === N[0] ? 1 : 23); return; }
    if (q) { q.dark = dark; q.light = light; q.mid = mid; q.thr = thr; l = Q.x - a.x; q.lx = M.abs(l) < 5 ? -Q.d : l > 0 ? 1 : -1; q.ly = -0.5; }
    X.body(g, a, x, y, 4, (dark + light * 131 + mid * 17171 + (thr * 50 | 0)) % 65521 + (Q.key << 16 >>> 4), dark === N[0] ? 1 : 23);
  }
  function near2(g) { g.save(); g.translate(90, TY); g.scale(ZM, ZM); g.translate(-MX, 0); }                       // the world, as the drawing sees it
  function both(g, pal, c) { near2(g); if (c) { man(g, Q.lose, Q.lose.x, Q.lose.y, 0, 0, 0, 0, c); man(g, Q.win, Q.win.x, Q.win.y, 0, 0, 0, 0, c); } else { man(g, Q.lose, Q.lose.x, Q.lose.y, pal[0], pal[2], pal[3], 0.55); rimmed(g, Q.win, pal[0]); man(g, Q.win, Q.win.x, Q.win.y, pal[0], pal[1], pal[2], 0.34); } g.restore(); }
  function rimmed(g, a, c) { if (!a || a.hidden) return; man(g, a, a.x + 0.5, a.y, 0, 0, 0, 0, c); man(g, a, a.x - 0.5, a.y, 0, 0, 0, 0, c); man(g, a, a.x, a.y - 0.5, 0, 0, 0, 0, c); }
  function flecks(x, y, a, r0, r1, n, s, c) {        // what flies off the end of the brush: slivers, big ones few
    var k, t, r, l, w; for (k = 0; k < n; k++) { t = a + (B.rn(k, s) - 0.5) * 1.5 + (B.rn(k, s + 4) > 0.8 ? PI : 0); r = r0 + (r1 - r0) * B.rn(k, s + 1); w = M.pow(B.rn(k, s + 2), 3); l = 4 + 26 * w; box(x + M.cos(t) * r, y + M.sin(t) * r, x + M.cos(t) * (r + l), y + M.sin(t) * (r + l), 0.6 + 6 * w, 0, c); }
  }
  function pull(x, y, a, L, b, s, c, end) {  // one pull of a loaded brush: every bristle starts, dries and lifts on its own. end: how far it has come, 0..1
    var i, k, u, w, n, ca = M.cos(a), sa = M.sin(a), X1, Y1, bow;
    for (k = -b; k <= b; k += 0.75) {
      n = HN[(k * 4 + s) & 255];
      for (i = -L; i < L; i += 0.75) {
        u = (i + L) / (2 * L); if (u > end) break; if (u < 0.1 * n || u > 0.66 + 0.4 * n) continue; w = b * (0.3 + 0.7 * M.sin(PI * M.pow(u, 0.7))); if (k > w || k < -w) continue;
        if ((M.abs(k) > w * 0.6 || n > 0.7) && HN[(k * 4 + s + 57 * ((u * 13 + n * 5) | 0)) & 255] < (u - 0.25) * 0.9) continue; bow = 24 * M.sin((u - 0.5) * 2.4); X1 = x + ca * i - sa * (k + bow); Y1 = y + sa * i + ca * (k + bow); B.px(X1, Y1, c);
      }
    }
  }
  function clipSide(g, a, side, slip) {      // one side of the line of the cut, in units
    var x = CX / 2, y = CY / 2, ca = M.cos(a), sa = M.sin(a), k = 400 * side;
    g.beginPath(); g.moveTo(x - ca * 400, y - sa * 400); g.lineTo(x + ca * 400, y + sa * 400); g.lineTo(x + ca * 400 - sa * k, y + sa * 400 + ca * k); g.lineTo(x - ca * 400 - sa * k, y - sa * 400 + ca * k); g.closePath(); g.clip(); g.translate(ca * slip, sa * slip);
  }
  // a figure of points given in a frame of its own: at x, y, turned by a, scaled, mirrored by f
  function fig(p, x, y, a, z, f, c) { var i, ca = M.cos(a) * z, sa = M.sin(a) * z; nn = 0; for (i = 0; i < p.length; i += 2) pt(x + ca * p[i] - sa * p[i + 1] * f, y + sa * p[i] + ca * p[i + 1] * f); fill(c, 0, 0); }
  function bar(x, y, a, l0, l1, off, w0, w1, c) { var ca = M.cos(a), sa = M.sin(a); box(x + ca * l0 - sa * off, y + sa * l0 + ca * off, x + ca * l1 - sa * off, y + sa * l1 + ca * off, w0, w1, c); }
  function limbs(g, a, x, solid) {           // a body seen from the ground: wide feet, a small far head
    var i, y = TY, sx, sy;
    if (!a || a.hidden) return;
    for (i = 0; i < 9; i++) { sx = 3.1 - 0.25 * i; sy = 2.9 - 0.2 * i; g.save(); g.beginPath(); g.rect(0, y - 10 * sy, 180, 10 * sy + 0.5); g.clip(); g.translate(90 + x * sx, y + i * 10 * sy); g.scale(sx, sy); man(g, a, 0, 0, 0, 0, 0, 0, solid); g.restore(); y -= 10 * sy; }
  }
  var FIST = [-26, -20, -14, -27, 20, -27, 29, -18, 30, 12, 20, 24, -16, 25, -27, 14], GUARD = [-9, -58, 0, -66, 8, -56, 6, -16, 12, 0, 6, 16, 8, 56, 0, 66, -9, 58, -7, 14, -7, -14];
  var LID = [-62, -4, -30, 9, 0, 13, 30, 9, 62, -8, 34, 18, 4, 25, -28, 20], HOOD = [-15, 0, -14, -13, -8, -24, 0, -30, 8, -24, 14, -13, 15, 0, 24, 8, 27, 40, -27, 40, -24, 8], FACE = [-7, 1, -6, -10, 0, -18, 6, -10, 7, 1, 4, 7, -4, 7];
  var HOUSE = [-44, 0, 44, 0, 44, 52, 56, 52, 0, 104, -56, 52, -44, 52], DROP = [0, -13, 4, 0, 3, 5, 0, 7, -3, 5, -4, 0], PALM = [-54, -120, 60, -120, 58, 8, 40, 30, -34, 34, -56, 10];
  function hilt(x, y, a, k, f, steel, wrap, hand, line) {      // a sword at the height of its guard, and the two hands on it
    var i, j, o; bar(x, y, a, 0, 420, 0, 24, 18, steel); bar(x, y, a, 20, 400, f * 5, 5, 3, line);
    bar(x, y, a, -4, -190, 0, 17, 15, wrap); fig(GUARD, x, y, a, 1, 1, steel);
    for (j = 0; j < 2; j++) { o = -40 - j * 58; fig(FIST, x + M.cos(a) * o, y + M.sin(a) * o, a, 1.05, f, hand); for (i = 0; i < 3; i++) bar(x, y, a, o + 14 - i * 13, o + 11 - i * 13, f * 2, 0, 0, line); for (i = 0; i < 4; i++) { bar(x, y, a, o + 20 - i * 13 + 6, o + 20 - i * 13 - 5, f * -19, 7, 7, line); if (i) bar(x, y, a, o + 27.5 - i * 13, o + 26 - i * 13, f * 1, 40, 36, k[0]); } }
  }
  var DRAW = {
    // ---- steel on steel
    edge: function (g, pal, k, a, s, u) {    // so near that a blade is a landscape: the point of the one bites into the edge of the other
      var f = Q.d, x = 180 - 26 * f, y = GH + 14, d = 5 * u, i;
      nn = 0; pt(180 - 260, y + 78); pt(180 + 260, y - 78); pt(180 + 260, y + 90); pt(180 - 260, y + 250); fill(k[3], 0, 0);
      nn = 0; pt(180 - 260, y + 78); pt(180 + 260, y - 78); pt(180 + 260, y - 34); pt(180 - 260, y + 128); fill(k[2], 0, 0); box(180 - 260, y + 80, 180 + 260, y - 76, 5, 5, k[1]);
      y = y - (x - 180) * 0.3; nn = 0; pt(x - 16, y - 8); pt(x + 18, y - 14); pt(x + 3, y + 22 + d); fill(k[0], 0, 0);                                         // the notch
      nn = 0; pt(x, y + 13 + d); pt(x + f * 44, -40); pt(x + f * 190, -40); fill(k[1], 0, 0); nn = 0; pt(x + f * 5, y + 2 + d); pt(x + f * 100, -40); pt(x + f * 190, -40); fill(k[2], 0, 0); nn = 0; pt(x + f * 16, y - 14 + d); pt(x + f * 140, -40); pt(x + f * 190, -40); fill(k[3], 0, 0);
      for (i = 0; i < 5; i++) { a = -PI / 2 - f * (0.35 + 0.28 * i); y = GH + 14 - (x - 180) * 0.3; d = 16 + (50 + 60 * B.rn(i, s)) * u; bar(x, y, a, d, d + 12 + 22 * B.rn(i, s + 1), 0, 2 + 5 * B.rn(i, s + 2), 0, k[1]); }
      B.flush(g);
    },
    under: function (g, pal, k, a, s, u) {   // from the floor between their feet
      var x = M.max(9, M.min(16, M.abs(X.P.x - X.V.x) / 3)), d = X.P.x < X.V.x ? 1 : -1, y = M.min(0, M.max(X.P.y, X.V.y)); TY = GH - 6; y = 0;
      nn = 0; pt(180, GH * 2 + 40); pt(-60, -10); pt(130 - 20 * u, -10); fill(k[3], 0, 0); nn = 0; pt(180, GH * 2 + 40); pt(420, -10); pt(230 + 20 * u, -10); fill(k[3], 0, 0); nn = 0; pt(180, GH * 2 + 30); pt(130 - 20 * u, -10); pt(230 + 20 * u, -10); fill(k[2], 0, 0); nn = 0; pt(180, GH * 1.6); pt(168 - 8 * u, -10); pt(192 + 8 * u, -10); fill(k[1], 0, 0);
      B.flush(g); limbs(g, X.V, d * x * 1.25, pal[0]); limbs(g, X.P, -d * x * 1.25, pal[0]);
      B.open(GH); nn = 0; pt(-10, GH * 2 - 16); pt(370, GH * 2 - 10); pt(370, GH * 2 + 4); pt(-10, GH * 2 + 4); fill(k[0], 0, 0); B.flush(g);
    },
    hilts: function (g, pal, k, a, s, u) {   // guard against guard, four hands
      var f = Q.d; hilt(176 + f * (16 - 6 * u), GH + 26, -PI / 2 + f * 0.62, k, -f, k[2], k[3], k[3], k[2]); hilt(184 - f * (16 - 6 * u), GH + 34, -PI / 2 - f * 0.62, k, f, k[1], k[2], k[2], k[1]);
      B.flush(g);
    },
    eyes: function (g, pal, k, a, s, u) {    // two brows and a blade between them. His eyes are shut, yours are not there
      var i, y = GH, x, t;
      nn = 0; pt(-10, -10); pt(370, -10); pt(370, y - 46); pt(-10, y + 14); fill(k[3], 0, 0); nn = 0; pt(46, y * 0.26); pt(150, y * 0.17); pt(330, y * 0.22); pt(318, y - 38); pt(66, y + 2); fill(k[2], 0, 0);
      fig(LID, 118, y * 0.52, -0.15, 1, 1, k[0]); fig(LID, 264, y * 0.40, -0.15, 0.94, 1, k[0]); nn = 0; pt(196, y * 0.42); pt(205, y - 40); pt(182, y - 26); fill(k[1], 0, 0);
      nn = 0; pt(-10, GH * 2 + 4); pt(-10, y + 92); pt(60, y + 58); pt(180, y + 38); pt(300, y + 34); pt(370, y + 52); pt(370, GH * 2 + 4); fill(k[3], 0, 0);                       // the brim
      nn = 0; pt(30, GH * 2 + 4); pt(44, y + 128); pt(104, y + 84); pt(190, y + 64); pt(280, y + 66); pt(334, y + 96); pt(346, GH * 2 + 4); fill(k[0], 0, 0);
      box(44, y + 130, 104, y + 85, 1, 4, k[2]); box(104, y + 85, 190, y + 65, 4, 4, k[2]); box(190, y + 65, 280, y + 67, 4, 1, k[2]);
      t = 60 * u; box(110 + t, y + 142, 250 + t, y + 120, 0, 0, k[1]); box(132 + t * 0.6, y + 146, 176 + t * 0.6, y + 139, 3, 7, k[1]); box(176 + t * 0.6, y + 139, 214 + t * 0.6, y + 133, 7, 2, k[1]);                    // what the steel throws into the dark of it
      nn = 0; pt(-10, y + 36); pt(370, y - 24); pt(370, y - 2); pt(-10, y + 62); fill(k[1], 0, 0); box(-10, y + 56, 370, y - 7, 8, 7, k[0]); box(-10, y + 58, 370, y - 5, 3, 3, k[2]); B.flush(g);
    },
    gap: function (g, pal, k, a, s, u) {     // nobody is drawn, only what is left between the two
      var l = (90 + (M.min(X.P.x, X.V.x) - MX) * ZM) * 2, r = (90 + (M.max(X.P.x, X.V.x) - MX) * ZM) * 2, f = TY * 2 + 3;
      nn = 0; pt(l - 16, f); pt(l - 26, CY + 30); pt(l - 8, CY - 60); pt(l + 10, -6); pt(r - 10, -6); pt(r + 8, CY - 60); pt(r + 26, CY + 30); pt(r + 16, f); fill(k[2], 0, 0);
      nn = 0; pt(CX - 20 - 20 * u, f); pt(CX - 8, CY); pt(CX - 14 - 22 * u, -6); pt(CX + 14 + 22 * u, -6); pt(CX + 8, CY); pt(CX + 20 + 20 * u, f); fill(k[1], 0, 0);
      B.flush(g); both(g, pal, pal[0]);
    },
    strokes: function (g, pal, k, a, s, u) { // no bodies: two blows as one hand would write them, and where they stop each other
      var i, f = Q.d, x = 180, y = GH - 6;
      pull(x + f * 84, y - 56, f > 0 ? PI - 0.58 : 0.58, 168, 30, s, k[2], 1); pull(x - f * 80, y + 58, f > 0 ? -0.62 : PI + 0.62, 160, 26, s + 9, k[1], 1);
      nn = 0; pt(x - 34, y - 46); pt(x - 8, y - 20); pt(x + 5, y - 58 - 30 * u); pt(x + 13, y - 14); pt(x + 40, y + 6); pt(x + 16, y + 18); pt(x + 28, y + 58 + 22 * u); pt(x, y + 24); pt(x - 26, y + 34); pt(x - 15, y + 4); fill(k[0], 2, s);
      for (i = 0; i < 12; i++) { a = (i & 1 ? -1 : 1) * PI / 2 + (B.rn(i, s) - 0.5) * 1.1; r = 40 + 110 * u * B.rn(i, s + 1); B.disc(x + M.cos(a) * r, y + M.sin(a) * r, 1 + 6 * M.pow(B.rn(i, s + 2), 3), 1 + 6 * M.pow(B.rn(i, s + 2), 3), k[i % 3 ? 1 : 2]); } B.flush(g); var r;
    },
    slit: function (g, pal, k, a, s, u) {    // a door ajar, lying on its side: one hand's breadth of light, and the two pass through it
      var y = M.min(CY, GH * 1.5), h = 26 + 16 * u; nn = 0; pt(-10, y - h - 8); pt(370, y - h + 6); pt(370, y + h - 4); pt(-10, y + h + 6); fill(k[2], 0, 0); nn = 0; pt(-10, y - 5); pt(CX, y - 9); pt(370, y - 4); pt(370, y + 5); pt(CX, y + 9); pt(-10, y + 6); fill(k[1], 0, 0);
      B.flush(g); both(g, pal, pal[0]);
    },
    shadow: function (g, pal, k, a, s, u) {  // only the floor, and what falls on it
      var i, h = GH * 2, y; nn = 0; pt(90, -6); pt(270, -6); pt(350, h * 0.6); pt(300, h + 6); pt(50, h + 6); pt(10, h * 0.6); fill(k[3], 0, 0); nn = 0; pt(130, -6); pt(232, -6); pt(272, h * 0.66); pt(232, h + 6); pt(124, h + 6); pt(84, h * 0.66); fill(k[2], 0, 0);
      for (i = 0; i < 6; i++) { y = 14 + i * i * 13; box(0, y, 360, y, 1 + i * 0.4, 1 + i * 0.4, k[0]); } for (i = -4; i < 5; i++) box(180 + i * 40, -4, 180 + i * 100, h + 4, 1, 3, k[0]); B.flush(g);
      g.save(); g.translate(90, 12); g.transform(ZM * 1.05, 0, Q.d * -0.22, -ZM * 1.25, 0, 0); g.translate(-MX, 0); man(g, Q.lose, Q.lose.x, M.min(0, Q.lose.y), 0, 0, 0, 0, pal[0]); man(g, Q.win, Q.win.x, M.min(0, Q.win.y), 0, 0, 0, 0, pal[0]); g.restore();
    },
    place: function (g, pal, k, a, s, u) { FACT[st.act] ? FACT[st.act](g, pal, k, s, u) : FACT[1](g, pal, k, s, u); },
    place2: function (g, pal, k, a, s, u) { FACT[st.act] ? FACT[st.act](g, pal, k, s, u) : FACT[1](g, pal, k, s, u); },

    // ---- a blow that lands
    ink: function (g, pal, k, a, s, u) {     // one stroke, two bodies made of three lights
      pull(CX - M.cos(a) * 26, CY - M.sin(a) * 26, a, 210, 17, s, k[2], 0.45 + 0.6 * u); flecks(CX, CY, a, 60, 100 + 90 * u, 7, s, k[2]); B.flush(g); both(g, pal);
    },
    cut: function (g, pal, k, a, s, u) {     // the picture itself is cut in two, slips, and is dark where it was light
      var ca = M.cos(a), sa = M.sin(a), j, x, y, slip = 2 + 7 * u, e = Q.d > 0 ? -1 : 1;
      nn = 0; pt(CX - ca * 700, CY - sa * 700); for (j = -9; j <= 9; j++) { x = j * 42; y = (B.rn(j, s) - 0.5) * 3; pt(CX + ca * x - sa * y, CY + sa * x + ca * y); } pt(CX + ca * 700, CY + sa * 700); pt(CX + ca * 700 - sa * 700 * e, CY + sa * 700 + ca * 700 * e); pt(CX - ca * 700 - sa * 700 * e, CY - sa * 700 + ca * 700 * e); fill(k[3], 0, 0); B.flush(g);
      g.save(); clipSide(g, a, e, -Q.d * slip * 0.5); both(g, pal, pal[0]); g.restore();
      g.save(); clipSide(g, a, -e, Q.d * slip * 0.5); near2(g); man(g, Q.lose, Q.lose.x, Q.lose.y, 0, 0, 0, 0, pal[2]); rimmed(g, Q.win, pal[0]); man(g, Q.win, Q.win.x, Q.win.y, 0, 0, 0, 0, pal[1]); g.restore(); g.restore();
      B.open(GH); box(CX - ca * 460, CY - sa * 460, CX + ca * 30, CY + sa * 30, 1, 6, k[1]); box(CX + ca * 30, CY + sa * 30, CX + ca * 460, CY + sa * 460, 6, 0, k[1]); B.flush(g);
    },
    line: function (g, pal, k, a, s, u) {    // one line from edge to edge. He is on it
      var ca = M.cos(a), sa = M.sin(a); wash(k[3]); B.flush(g); near2(g); man(g, Q.lose, Q.lose.x, Q.lose.y, 0, 0, 0, 0, pal[0]); g.restore();
      B.open(GH); box(CX - ca * 460, CY - sa * 460, CX + ca * 10, CY + sa * 10, 11, 5, k[1]); box(CX + ca * 10, CY + sa * 10, CX + ca * 500 * u, CY + sa * 500 * u, 5, 0, k[1]);
      box(CX + ca * 6 - sa * 12, CY + sa * 6 + ca * 12, CX + ca * (90 + 130 * u) - sa * 34, CY + sa * (90 + 130 * u) + ca * 34, 4, 0, k[2]); box(CX + ca * 6 + sa * 12, CY + sa * 6 - ca * 12, CX + ca * (60 + 120 * u) + sa * 40, CY + sa * (60 + 120 * u) - ca * 40, 4, 0, k[2]); B.flush(g);
    },
    weight: function (g, pal, k, a, s, u) {  // the blow as a mass: it hangs over what is left of the light
      var j, y = CY - 20 + 26 * u; nn = 0; pt(-10, y - 30); pt(370, y - 30); pt(370, GH * 2 + 4); pt(-10, GH * 2 + 4); fill(k[2], 0, 0); B.flush(g); both(g, pal, pal[0]);
      B.open(GH); nn = 0; pt(-10, -6); pt(370, -6); pt(370, y - 56); for (j = 11; j >= -1; j--) pt(j * 34, y - 56 + 44 * M.pow(M.max(0, 1 - M.abs(j * 34 - CX) / 230), 1.6)); pt(-10, y - 56); fill(k[0], 5, s);
      box(-10, y - 86, CX, y - 58, 1, 5, k[3]); box(CX, y - 58, 370, y - 90, 5, 1, k[3]); box(-10, y - 150, CX, y - 118, 1, 3, k[3]); box(CX, y - 118, 370, y - 156, 3, 1, k[3]); B.flush(g);
    },
    point: function (g, pal, k, a, s, u) {   // what the one who is struck sees
      var x = 180, y = GH + 4, z = 0.8 + 0.35 * u, f = Q.d;
      fig(HOOD, x + f * 60, y - 52, f * 0.08, 4.4, 1, k[3]); nn = 0; pt(x + f * 60 - 100, y - 20); pt(x + f * 60 + 100, y - 20); pt(x + f * 60 + 190, GH * 2 + 4); pt(x + f * 60 - 190, GH * 2 + 4); fill(k[3], 0, 0); fig(FACE, x + f * 60, y - 60, f * 0.08, 4.6, 1, k[0]);
      nn = 0; pt(x + f * 74, y - 6); pt(x + f * 52, y - 30); pt(x + f * 34, y - 14); pt(x + f * 50, y + 14); fill(k[2], 0, 0); bar(x + f * 34, y - 6, f > 0 ? 0.785 : 2.356, -44, 44, 0, 10, 10, k[1]);                       // the hand and the guard, far behind the point
      nn = 0; pt(x + f * 46, y - 18); pt(x + f * 34, y - 6); pt(x - f * 88 * z, y + 118 * z); pt(x - f * 150 * z, y + 172 * z); pt(x - f * 96 * z, y + 64 * z); fill(k[1], 0, 0);
      nn = 0; pt(x + f * 40, y - 12); pt(x - f * 150 * z, y + 172 * z); pt(x - f * 88 * z, y + 118 * z); pt(x + f * 34, y - 6); fill(k[2], 0, 0); B.flush(g);
    },
    feet: function (g, pal, k, a, s, u) {    // the ear on the floor
      var j, x, y, r, h = GH * 2, f = 128;
      wash(k[3]); nn = 0; pt(110 + Q.d * 90, f * 2); pt(250 + Q.d * 90, f * 2); pt(300 + Q.d * 90, -6); pt(60 + Q.d * 90, -6); fill(k[2], 0, 0); nn = 0; pt(-10, f * 2); pt(370, f * 2); pt(370, h + 4); pt(-10, h + 4); fill(k[0], 0, 0); B.flush(g);
      g.save(); g.translate(90, f + 1); g.scale(3, 3); g.translate(-(MX * 0.4 + Q.lose.x * 0.6), 0); man(g, Q.win, Q.win.x, M.min(0, Q.win.y), 0, 0, 0, 0, pal[0]); man(g, Q.lose, Q.lose.x, M.min(0, Q.lose.y) - 4 * u, 0, 0, 0, 0, pal[0]); g.restore(); B.open(GH);
      for (j = 0; j < 7; j++) { y = B.rn(j, s); x = 180 + Q.d * (-90 + 210 * B.rn(j, s + 1)) * (0.7 + u * 0.4); r = (4 + 26 * y * y) * (0.7 + 0.3 * u); y = f * 2 + 6 + 78 * y; B.disc(x, y, r, r * 0.24, k[2]); if (r > 9) B.disc(x - r * 0.2, y - r * 0.06, r * 0.5, r * 0.06, k[1]); }
      x = 180 + Q.d * 70; for (j = 0; j < 3; j++) fig(DROP, x + Q.d * (j * 44 - 20), 60 + j * 62 + 60 * u, 0, 3.2 - j * 0.6, 1, k[1]); B.flush(g);
    },
    brow: function (g, pal, k, a, s, u) {    // the face of the one it reached
      var x = 180, y = GH + 6, f = Q.d, j, px, py, q = 0.16 * f; 
      if (Q.lose === X.V) {                  // porcelain, and the gold that will hold it together already running into the crack
        fig(HOOD, x, y + 60, q, 8.2, 1, k[3]); nn = 0; for (j = 0; j < 22; j++) { a = j / 22 * 2 * PI; px = M.cos(a) * 104 * (M.sin(a) > 0 ? 1 - 0.25 * M.sin(a) : 1); py = M.sin(a) * 146; pt(x + px * M.cos(q) - py * M.sin(q), y + px * M.sin(q) + py * M.cos(q)); } fill(B.pack(O[2]), 0, 0); nn = 0; pt(x + f * 40, y - 136); pt(x + f * 104, y - 40); pt(x + f * 78, y + 90); pt(x + f * 20, y + 130); pt(x + f * 52, y + 20); fill(B.pack(O[1]), 0, 0);
        fig(LID, x - 46, y - 8 - 7 * f, q, 0.62, 1, k[0]); fig(LID, x + 46, y - 8 + 7 * f, q, 0.62, 1, k[0]); nn = 0; pt(x + f * 2, y - 14); pt(x + 12 - f * 6, y + 44); pt(x - 12 - f * 6, y + 44); fill(B.pack(O[1]), 0, 0); bar(x - f * 14, y + 88, q, -24, 24, 0, 3, 3, k[0]);
        px = x + f * 30; py = y - 150; for (j = 0; j < 8 && j / 8 < u + 0.15; j++) { a = x + f * (30 - 14 * j + 26 * (B.rn(j, s) - 0.5) * 2); d = y - 150 + 34 * (j + 1); box(px, py, a, d, 9 - j, 8 - j, k[0]); box(px, py, a, d, 5 - j * 0.5, 4.5 - j * 0.5, T.N[j < 3 ? 1 : 2]); if (j % 3 === 1) box(px, py, px + f * 46 * (B.rn(j, s + 3) + 0.4), py + 22, 4, 0, T.N[2]); px = a; py = d; }
      } else {                               // a hood thrown back, and nothing in it but the shine of the blow
        q = 0.34 * f; fig(HOOD, x, y + 40, q, 8.6, 1, k[3]); fig(HOOD, x - f * 5, y + 50, q, 7.4, 1, k[2]); fig(FACE, x - f * 6, y + 20, q, 9.4, 1, k[0]); bar(x - f * 6, y - 12, q + 0.1, -34 - 20 * u, 34 + 10 * u, 0, 0, 6, k[1]);
      }
      B.flush(g); var d;
    },
    fan: function (g, pal, k, a, s, u) {     // one blow, and every moment of it
      var j, w = Q.win; B.flush(g); near2(g); man(g, Q.lose, Q.lose.x + Q.d * 5 * u, Q.lose.y, pal[0], pal[2], pal[3], 0.45);
      for (j = 3; j >= 0; j--) { if (j > 3 * u + 0.6) continue; g.save(); g.translate(w.x - Q.d * j * 15, w.y); g.rotate(-Q.d * j * 0.2); if (j) man(g, w, 0, 0, 0, 0, 0, 0, pal[j === 1 ? 2 : 3]); else { g.translate(-w.x, -w.y); rimmed(g, w, pal[0]); man(g, w, w.x, w.y, pal[0], pal[1], pal[2], 0.32); } g.restore(); } g.restore();
    },
    fall: function (g, pal, k, a, s, u) {    // everybody has gone. There is one who falls, and there is the floor
      var h = GH * 2, f = Q.d; wash(k[3]); nn = 0; pt(-10, h - 46); pt(370, h - 46); pt(370, h + 4); pt(-10, h + 4); fill(k[2], 0, 0); B.disc(180 + f * 20, h - 22, 60 + 40 * u, 5 + 4 * u, k[0]); B.flush(g);
      g.save(); g.translate(90, 62 + 16 * u); g.scale(2, 2); g.rotate(f * (1.5 + 0.25 * u)); man(g, Q.lose, 0, 26, 0, 0, 0, 0, pal[0]); g.translate(f * -0.5, -0.5); man(g, Q.lose, 0, 26, pal[0], pal[1], pal[2], 0.7); g.restore();
    }
  };
  // the impossible fact of each place, for as long as a blow lasts
  function tiny(g, pal, y, c) { g.save(); g.translate(90 - MX, y - M.max(X.P.y, X.V.y)); if (c) { man(g, Q.lose, Q.lose.x, Q.lose.y, 0, 0, 0, 0, c); man(g, Q.win, Q.win.x, Q.win.y, 0, 0, 0, 0, c); } else { man(g, Q.lose, Q.lose.x, Q.lose.y, pal[2], pal[1], pal[2], 0.8); rimmed(g, Q.win, pal[0]); man(g, Q.win, Q.win.x, Q.win.y, pal[1], pal[1], pal[1], 0.3); } g.restore(); }
  function hand7(x, y, z, k, c, line, s) {   // a hand that hangs down out of the picture
    var i, a; fig(PALM, x, y, 0, z, 1, c); for (i = 0; i < 4; i++) { a = PI / 2 + (i - 1.5) * -0.13; bar(x + (-42 + i * 27) * z, y + (18 + (i % 3 ? 8 : 0)) * z, a, 0, 46 * z, 0, 24 * z, 21 * z, c); bar(x + (-42 + i * 27) * z, y + (18 + (i % 3 ? 8 : 0)) * z, a, 40 * z, (i === 3 ? 70 : 88) * z, 0, 21 * z, 14 * z, c); bar(x + (-42 + i * 27) * z, y + 18 * z, a, 42 * z, 43 * z, 0, 24 * z, 24 * z, line); }
    bar(x - 50 * z, y - 20 * z, 2.2, 0, 60 * z, 0, 28 * z, 16 * z, c);
  }
  var FACT = {
    1: function (g, pal, k, s, u) {          // all of them are you, and they have turned round
      var r, i, z, x, y; for (r = 0; r < 5; r++) { z = 0.62 + r * r * 0.2; y = 70 + r * r * 13 + r * 14; for (i = -7; i < 8; i++) { x = 180 + (i + (r & 1) * 0.5) * 50 * z; if (x < -90 || x > 450 || r < 4 && M.abs(x - 180) < 40 + r * 22) continue; fig(HOOD, x, y, 0, z * 0.86 + 0.02, 1, k[0]); fig(HOOD, x, y + 1.5 * z, 0, z * 0.8, 1, k[3]); fig(FACE, x, y - z, 0, z * 0.95, 1, k[0]); if (B.rn(i + 9 * r, s) < 0.35 + 0.65 * u) { bar(x, y - 8 * z, PI / 2, 0, 9 * z, 0, 3 * z, 5 * z, k[r > 2 ? 1 : 2]); } } if (r === 2) { nn = 0; pt(168, -6); pt(192, -6); pt(262, GH * 2 + 4); pt(98, GH * 2 + 4); fill(k[2], 0, 0); B.flush(g); tiny(g, pal, 126, pal[0]); B.open(GH); } } B.flush(g);
    },
    2: function (g, pal, k, s, u) {          // the sea has stopped over them
      var i, h = GH * 2, x, y; nn = 0; pt(370, h - 44); pt(300, h - 60); pt(262, h - 130); pt(250, 170); pt(206, 122); pt(140, 108); pt(84, 128 + 8 * u); pt(50, 168 + 16 * u); pt(46, 120); pt(20, 60); pt(-10, 30); pt(-10, -6); pt(370, -6); fill(k[3], 0, 0);
      nn = 0; pt(250, 170); pt(206, 122); pt(140, 108); pt(84, 128 + 8 * u); pt(50, 168 + 16 * u); pt(74, 118 + 6 * u); pt(136, 92); pt(212, 106); pt(262, 158); pt(276, h - 130); pt(262, h - 130); fill(k[1], 0, 0);
      for (i = 0; i < 16; i++) { x = 130 + (i % 8) * 30; y = 10 + (i >> 3) * 34 + 16 * B.rn(i, s); nn = 0; box(x, -6, x, y + 22, 17, 17, k[0]); bar(x, y + 8, PI / 2, 0, 6, B.rn(i, s + 1) > 0.5 ? 4 : -4, 4, 4, k[1]); if (B.rn(i, s + 2) > 0.5) bar(x, y - 6, PI / 2, 0, 6, 3, 4, 4, k[2]); }
      for (i = 0; i < 9; i++) fig(DROP, 20 + 240 * B.rn(i, s + 4), 170 + 130 * B.rn(i, s + 5), 0, 0.5 + 0.9 * B.rn(i, s + 6), 1, k[2]); B.hs(0, 360, h - 44, k[2]); B.hs(0, 360, h - 43, k[2]); B.flush(g); tiny(g, pal, GH - 22);
    },
    3: function (g, pal, k, s, u) {          // the hole that was cut for you stands as you stand
      B.hs(0, 360, GH * 2 - 20, k[3]); B.flush(g); g.save(); g.translate(90, GH - 10); g.scale(2.6, 2.6); man(g, X.P, 0, 0, 0, 0, 0, 0, pal[1]); g.restore(); tiny(g, pal, GH - 14, pal[0]); g.save(); g.translate(90 - MX, GH - 14 - M.max(X.P.y, X.V.y)); man(g, X.V, X.V.x, X.V.y, pal[2], pal[1], pal[2], 0.7); g.restore();
    },
    4: function (g, pal, k, s, u) {          // somebody very large, looking away
      B.disc(180, 130, 150, 160, k[3]); nn = 0; pt(-10, GH * 2 + 4); pt(-10, 270); pt(60, 236); pt(180, 250); pt(300, 236); pt(370, 270); pt(370, GH * 2 + 4); fill(k[3], 0, 0); box(180, -10, 196, 250, 1, 3, k[0]); box(60, 236, 180, 252, 1, 3, k[0]); box(180, 252, 300, 236, 3, 1, k[0]); B.flush(g); tiny(g, pal, GH - 16);
    },
    5: function (g, pal, k, s, u) {          // the house swings, and somebody is at home
      var a = Q.d * (0.1 + 0.16 * u), x = 180 + Q.d * 30 * u, y = -30, i, w; box(180, -40, x, y + 4, 12, 12, k[2]); fig(HOUSE, x, y, a, 2.3, 1, k[3]); nn = 0; w = 2.3; bar(x, y, a + PI / 2, 52 * w, 104 * w, 0, 112 * w, 2, k[2]);
      bar(x, y, a + PI / 2, 20 * w, 38 * w, 18 * w, 16 * w, 16 * w, k[1]); bar(x, y, a + PI / 2, 20 * w, 38 * w, 18 * w, 2, 2, k[3]); bar(x, y, a + PI / 2, 6 * w, 38 * w, -20 * w, 17 * w, 17 * w, k[0]); bar(x, y, a, 28 * w, 38 * w, 108 * w * 0.8, 24, 24, k[3]);
      for (i = 0; i < 3; i++) { y = GH * 2 - 40 + i * 12; nn = 0; pt(-10, y + 22); pt(90, y + 6); pt(180, y); pt(270, y + 6); pt(370, y + 22); pt(370, y + 27); pt(270, y + 11); pt(180, y + 5); pt(90, y + 11); pt(-10, y + 27); fill(k[i ? 3 : 2], 0, 0); } B.flush(g); tiny(g, pal, GH - 19);
    },
    6: function (g, pal, k, s, u) {          // and that hand has strings
      var i, x, y, a; hand7(226, -84, 1.5, k, k[3], k[0], s); for (i = 0; i < 4; i++) box(147 + i * 22, -6, 163 + i * 11, 96 + 8 * u, 1.4, 1.4, k[1]); bar(180, 118 + 8 * u, PI / 2, -120, -40, 0, 34, 44, k[2]); hand7(180, 118 + 8 * u, 0.5, k, k[2], k[0], s);
      for (i = 0; i < 4; i++) { a = i < 2 ? Q.win : Q.lose; x = (90 + a.x - MX) * 2 + (i & 1 ? 9 : -9); y = (GH - 22 + a.y - M.max(X.P.y, X.V.y)) * 2 - (i & 1 ? 62 : 84); box(159 + i * 13, 166 + 8 * u, x, y, 1, 1, k[1]); } B.hs(0, 360, GH * 2 - 44, k[2]); B.hs(0, 360, GH * 2 - 43, k[2]); B.flush(g); tiny(g, pal, GH - 22);
    },
    7: function (g, pal, k, s, u) {          // in one glass the two of you, in the next a chair, in the others somebody has drawn the curtain
      var i, j, x, w = 62, y0 = 40, y1 = GH * 2 - 40; for (i = -2; i < 3; i++) { x = 180 + i * 86; w = i ? 62 : 84; box(x, y0 - 6, x, y1 + 6, w + 10, w + 10, k[2]); box(x, y0, x, y1, w, w, k[i === 1 ? 1 : i ? 3 : 0]); if (i && i !== 1) for (j = -3; j < 4; j++) box(x + j * 9, y0, x + j * 9 + (B.rn(j + i * 9, s) - 0.5) * 7, y1, 1, 3, k[0]); }
      x = 266; box(x - 13, y1 - 96, x - 13, y1 - 6, 5, 5, k[0]); box(x - 13, y1 - 46, x + 14, y1 - 46, 6, 6, k[0]); box(x + 14, y1 - 46, x + 14, y1 - 6, 5, 5, k[0]); box(x - 13, y1 - 80, x - 13, y1 - 60, 5, 5, k[3]); B.hs(0, 360, y1 + 12, k[3]); B.flush(g);
      g.save(); g.beginPath(); g.rect(69, y0 / 2, 42, (y1 - y0) / 2); g.clip(); tiny(g, pal, y1 / 2 - 4); g.restore();
    }
  };

  // ================================================================ what is thrown, broken and pushed
  // stone, slate, page, water, plank, plank, glass: half width and depth of a plate, how high it jumps, what lies under it
  var MAT = {
    1: { w: 9, z: 5, up: 8, tone: [R7.stone[4], R7.stone[3], R7.stone[1]], hot: 0 }, 2: { w: 7, z: 4, up: 10, tone: [S[3], S[2], S[0]], hot: 0 }, 3: { w: 8, z: 4, up: 12, tone: [O[3], O[1], R7.wood[0]], hot: 0 }, 4: { w: 0, z: 0, up: 0, tone: [R7.teal[3], R7.teal[2], R7.teal[0]], hot: 0 },
    5: { w: 13, z: 3, up: 9, tone: [R7.bronze[3], R7.bronze[2], R7.bronze[0]], hot: 1 }, 6: { w: 14, z: 3, up: 8, tone: [R7.wood[4], R7.wood[3], R7.wood[1]], hot: 0 }, 7: { w: 8, z: 5, up: 11, tone: [S[4], R7.teal[2], R7.teal[0]], hot: 0 }
  };
  var EN = 18, ei = 0, ev = [], k0, ice0 = 0, skip = 0, choosing = false, thin = 0, gust = 0, gustD = 1, gx = 90, lastR = 0;
  for (k0 = 0; k0 < EN; k0++) ev.push({ k: '', on: false, x: 0, y: 0, d: 1, pw: 1, a: 0, n: 0, seed: 0, t0: 0, i0: 0, c: 0, lie: 0, run: 0, old: 0 });
  function add(k, x, y, d, pw) {
    var e = ev[ei = (ei + 1) % EN]; e.k = k; e.on = true; e.x = x; e.y = y; e.d = d < 0 ? -1 : 1; e.pw = pw; e.a = 0; e.n = 0; e.seed = (e.seed * 3 + 71 * ei + 13) & 0xffff; e.t0 = st.clock; e.i0 = B ? B.ice() : 0; e.c = 0; e.lie = e.run = 0; e.old = 0; return e;
  }
  function clear() { var k; for (k = 0; k < EN; k++) ev[k].on = false; Q.on = false; Q.want = null; gust = 0; dimT = dimK = 0; dragT = 0; flat = 0; }
  function age() {                           // once a frame, before anything of ours is drawn
    var k, e, i = B.ice(), t = now(), r = t - lastR; lastR = t; r = M.min(0.05, M.max(0, r)); if (flat > 0) flat--;
    thin = cl(thin + (choosing ? r * 5 : -1)); gust *= M.max(0, 1 - 3.2 * r); if (gust < 0.02) gust = 0; if (R.Art.wind7 !== undefined || gust) R.Art.wind7 = gustD * gust * 170;
    if (dimT > 0) { dimT -= r; dimK += (dimW - dimK) * M.min(1, r * 22); if (dimT <= 0) dimW = 0; } else dimK *= M.max(0, 1 - 5.5 * r); if (dimK < 0.01) dimK = 0;
    for (k = 0; k < EN; k++) { e = ev[k]; if (!e.on) continue; e.lie = st.clock - e.t0 + (i - e.i0) * 0.1; e.run = st.clock - e.t0 + (i - e.i0) * 0.8; if (e.old > 0) { e.old += r; if (e.old > 0.4) e.on = false; } if (e.lie > 9) e.on = false; }
  }
  function lying(e) { return e.k === 'slab' || e.k === 'chips' || e.k === 'gash'; }
  function quietOf(e, k, i) { return thin > 0 && B.rn(i, e.seed + 77) < thin; }      // the player's turn: what flies is gone within a fifth of a second

  function slabs(e, fy) {                    // plates jump one after the other along the line of the cut, fall, and never lie quite true again
    var q = MAT[e.act] || MAT[1], k, n = e.n, u, h, x, y, w, z, tl, s = e.seed, sink = e.old > 0 ? 1 - e.old / 0.4 : 1, c0 = B.pack(q.tone[0]), c1 = B.pack(q.tone[1]), c2 = B.pack(q.tone[2]), hi = B.act(e.act).dust[0], ink = B.pack(N[0]), r, d = e.d, x0, x1, y0, y1, o, lf;
    // the crack that runs ahead of them
    x0 = (e.x - OX) * 2; y0 = fy * 2 + 9; o = eO(e.lie / 0.1); for (k = 0; k < n * 2; k++) { if (k / (n * 2) > o) break; x1 = x0 + d * (12 + 9 * B.rn(k, s)); y1 = fy * 2 + 9 + (B.rn(k, s + 1) - 0.5) * 15; B.seg(x0, y0, x1, y1, 3.4 * (1 - k / n / 2) * sink, 2.6 * (1 - k / n / 2) * sink, ink); if (B.rn(k, s + 2) > 0.55) B.seg(x1, y1, x1 + d * 13 * (B.rn(k, s + 3) + 0.2), y1 + (B.rn(k, s + 4) - 0.35) * 22, 1.6 * sink, 1, ink); x0 = x1; y0 = y1; }
    for (k = n - 1; k >= 0; k--) {
      u = e.lie - k * 0.028; if (u <= 0) continue; r = 0.55 + 0.95 * B.rn(k, s + 5); w = q.w * 1.15 * r * (1.15 - 0.09 * k); z = q.z * 1.25 * (1 + 0.9 * B.rn(k, s + 6)); lf = (B.rn(k, s + 11) > 0.3 ? 1 : -1) * d; x = (e.x + d * (5 + k * q.w * 1.05) - OX) * 2; y = fy * 2 + 9 + (B.rn(k, s + 7) - 0.5) * 14; if (x < -40 || x > BW + 40) continue;
      h = q.up * 2.2 * (B.rn(k, s + 13) < 0.25 ? 0.15 : 0.5 + 0.8 * B.rn(k, s + 8)) * (0.6 + 0.5 * e.pw) * (1 - 0.65 * k / n); u = u < 0.06 ? u / 0.06 : u < 0.46 ? 1 - M.pow((u - 0.06) / 0.4, 2) : 0; if (u === 0) { r = e.lie - k * 0.028 - 0.46; u = r < 0.1 ? 0.14 * M.sin(r / 0.1 * PI) : 0; }
      tl = (4 + 6 * B.rn(k, s + 9) + h * (0.25 + 0.75 * B.rn(k, s + 12)) * u) * sink; h = h * u * sink; o = (B.rn(k, s + 10) - 0.5) * 7;      // the near edge to the blow stands higher than the far one
      nn = 0; pt(x - w * 1.08, y - z * 0.4); pt(x + w * 0.9 + o, y - z * 0.62); pt(x + w * 1.08, y + z * 0.6); pt(x - w * 0.9 + o, y + z * 0.7); fill(q.hot && e.lie < 1.6 ? T.E[e.lie < 0.3 ? 1 : e.lie < 0.8 ? 3 : 4] : ink, 0, 0);
      x0 = lf > 0 ? tl : 0; x1 = lf > 0 ? 0 : tl;
      nn = 0; pt(x - w * 0.9 + o, y + z * 0.5 - h - x0); pt(x + w, y + z * 0.45 - h - x1); pt(x + w, y + z * 0.45 - h - x1 + 8); pt(x - w * 0.7 + o, y + z * 0.5 - h - x0 + 9); fill(c2, 0, 0);
      nn = 0; pt(x - w, y - z * 0.5 - h - x0); pt(x + w * 0.9 + o, y - z * 0.55 - h - x1); pt(x + w, y + z * 0.45 - h - x1); pt(x - w * 0.9 + o, y + z * 0.5 - h - x0); fill(k & 1 ? c1 : c0, 0, 0);
      B.seg(x - w * 0.9 + o, y + z * 0.5 - h - x0, x + w, y + z * 0.45 - h - x1, 1, 1, u > 0.2 || e.act === 7 ? hi : c0); if (lf > 0) B.seg(x - w, y - z * 0.5 - h - x0, x - w * 0.9 + o, y + z * 0.5 - h - x0, 1, 1, hi); else B.seg(x + w * 0.9 + o, y - z * 0.55 - h - x1, x + w, y + z * 0.45 - h - x1, 1, 1, hi);
    }
  }
  function chips(e, fy, front) {             // few big, many small. They have weight: out along the blow, a bounce, and there they lie
    var A = B.act(e.act), q = MAT[e.act] || MAT[1], k, s = e.seed + 40, a, v, f, x, y, r, t, w, z = e.old > 0 ? 1 - e.old / 0.4 : 1, c0 = B.pack(q.tone[0]), c1 = B.pack(q.tone[2]), hi = A.dust[0], u, b;
    for (k = 0; k < e.n; k++) {
      f = 1 + 15 * B.rn(k, s); if (f > 9 !== front) continue; b = B.rn(k, s + 1); r = (1.3 + 6.5 * b * b * b) * z; if (r < 0.7) continue;
      a = (e.d > 0 ? -0.62 : PI + 0.62) + (B.rn(k, s + 2) - 0.5) * 1.25; v = (90 + 190 * B.rn(k, s + 3)) * (0.7 + 0.35 * e.pw) * (1.15 - 0.5 * b); B.ball(e.x + e.d * 10 * B.rn(k, s + 4), e.y, M.cos(a) * v, M.sin(a) * v, 620, e.lie, f, 0.36);
      if (!B.at.down && quietOf(e, 0, k)) continue; x = (B.at.x - OX) * 2; y = (fy + B.at.y) * 2; if (x < -9 || x > BW + 9) continue;
      if (q.w === 0) { if (!B.at.down) { B.seg(x - B.at.vx * 0.02, y - B.at.vy * 0.02, x, y, 1, r > 3 ? 3 : 2, c0); B.px(x, y - 1, hi); } else if (B.at.down < 0.4) B.loop(x, y, 2 + 34 * B.at.down, 0.3, 1, B.al(hi, 200 * (1 - B.at.down / 0.4) | 0), B.al(c0, 160 * (1 - B.at.down / 0.4) | 0), B.at.down * 2, k); continue; }
      t = B.at.down ? B.rn(k, s + 5) * 0.7 : B.rn(k, s + 5) * 6 + e.lie * (7 + 9 * B.rn(k, s + 6)) * e.d; w = B.at.down ? 0.55 : 0.55 + 0.45 * M.abs(M.sin(t * 0.8)); u = M.cos(t) * r; v = M.sin(t) * r;
      if (e.act === 3) { a = M.max(1, r | 0); for (t = 0; t < a; t++) B.hs(x - a / 2 | 0, (x + a / 2 | 0) + 1, (y | 0) - t, t > a / 2 ? c0 : c1); continue; }      // his world breaks into squares
      if (r > 2.6 && B.at.down) B.hs(x - r | 0, x + r + 2 | 0, y + 1 | 0, c1);
      B.tri(x + u, y + v * w, x - v * 0.8 - u * 0.5, y + u * w - v * 0.4, x - u, y - v * w, c0); B.tri(x + u, y + v * w, x - u, y - v * w, x + v * 0.7, y - u * w * 0.8, c1); if (r > 3) B.seg(x + u, y + v * w, x - v * 0.8 - u * 0.5, y + u * w - v * 0.4, 1, 1, hi);
    }
  }
  // dust as a thing with a front: a few rolling heads that climb over each other, thin, and come to rest
  function wall(e, fy, front) {
    var A = B.act(e.act), c = A.dust, u = e.lie / (0.75 + 0.3 * e.pw), k, m, q, x, y, r, s = e.seed + (front ? 9 : 0), X0 = e.x + e.d * (7 + (46 + 40 * e.pw) * (1 - M.exp(-3.4 * e.lie))), t, o, j, H2 = (front ? 5 : 11) * (0.55 + 0.6 * e.pw);
    if (u >= 1) return;
    if (A.water || A.wet) { u = M.min(1, u * 1.5); H2 *= 0.8; if (u >= 1) return; }      // a sheet of water falls sooner than dust does
    if (A.up) { u = M.min(1, u * 1.35); H2 *= 0.62; if (u >= 1) return; }                 // soot: low, and soon gone up
    // one cut shape with a rolling back: lobes climb over its front and slide away behind it. It thins until it is tufts
    t = cl((u - 0.3) / 0.7); r = H2 * 2.1 * M.pow(cl(u * 7), 0.6) * (1 - 0.72 * u) * (1 - cl(thin)); m = (50 + 80 * eO(u * 1.4)) * (front ? 0.7 : 1) * (0.7 + 0.4 * e.pw); y = fy * 2 + (front ? 15 : 7);
    x = (X0 - OX) * 2;
    for (o = 0; o < (u < 0.3 ? 3 : 2); o++) {                // shade, body, and the light on the shoulders of the first lobes: three flat shapes, each cut from the same line
      nn = 0; q = o === 2 ? 0.55 * (1 - u) : 1 - 0.05 * o; pt(x - e.d * o * 3, y + 1 - (o === 2 ? r * 0.3 : 0));
      for (k = 0; k <= 34; k++) { j = k / 34 * q; pt(x - e.d * (j * m + o * 3), M.min(y + 1, y - crest(j, u, s, r, t) + (o ? 1.5 + r * 0.16 * o : 0))); }
      if (o === 2) for (k = 12; k >= 0; k--) { j = k / 12 * q; pt(x - e.d * (j * m + 4), M.min(y + 1, y - crest(j, u, s, r, t) * 0.62 + 2 + r * 0.1)); } else pt(x - e.d * m, y + 1);
      fill(B.al(o === 2 ? c[u < 0.2 ? 2 : 3] : o ? c[4] : c[5], 235 * (1 - u * u) * (o === 2 ? 1 - u * 3 : 1) | 0), 0, 0);
    }
    if (A.water || A.wet) for (k = 0; k < 16; k++) { o = B.rn(k, s + 3); j = o * 0.7; q = crest(j, u, s, r, t) + 26 * u * (1 - u) * B.rn(k, s + 4) + 2; if (quietOf(e, 0, k) || u > 0.6 + 0.4 * o) continue; B.hs(x - e.d * (j * m - 9 * u) | 0, (x - e.d * (j * m - 9 * u) | 0) + (k & 3 ? 1 : 3), y - q | 0, c[k & 1 ? 0 : 1]); }
    if (A.up) for (k = 0; k < 9; k++) { o = B.rn(k, s + 3); B.hs(x - e.d * m * o | 0, (x - e.d * m * o | 0) + 3, y - r - 60 * u * B.rn(k, s + 4) | 0, c[k & 1 ? 2 : 4]); }
  }
  function crest(j, u, s, r, t) {            // how high it stands j of the way back
    var a = j * 15 - u * 13 + s, l = M.abs(M.sin(a * 0.5)), q = 0.5 + 0.5 * M.sin(a * 0.31 + s);
    return r * (M.pow(M.min(1, j * 9), 0.5) * M.pow(1 - j, 0.75) * (0.5 + 0.62 * l) * (0.75 + 0.45 * q) - t * (0.25 + 0.5 * (1 - l)) + 0.02);
  }
  function scraps(e, fy) {                   // pieces of his mantle: they fall like cloth, one fold after another, long after the blow
    var A = B.act(e.act), k, s = e.seed + 60, t, x, y, a, w, c0 = B.pack(A.thread[0]), c1 = B.pack(A.thread[1]), f, l, j;
    for (k = 0; k < e.n; k++) {
      if (quietOf(e, 0, k)) continue; t = e.lie - 0.02 * k; l = 1.5 + 0.8 * B.rn(k, s); if (t < 0 || t > l) continue; f = (1 - M.exp(-3 * t)) / 3; a = t * (2.6 + 2 * B.rn(k, s + 1)) + k * 2;
      x = (e.x + e.d * (70 + 90 * B.rn(k, s + 2)) * f + M.sin(a) * 6 * cl(t * 2) - OX) * 2; y = (fy + e.y - (110 + 110 * B.rn(k, s + 3)) * f + 25 * t * t * 0.8 + 16 * t + M.abs(M.cos(a)) * 3) * 2; if (y > fy * 2 + 10) y = fy * 2 + 10;
      w = (4 + 5 * B.rn(k, s + 4)) * (t > l - 0.2 ? (l - t) / 0.2 : 1); j = M.cos(a) * 0.9; f = M.sin(a * 1.3 + k); a = M.cos(j) * w; l = M.sin(j) * w;
      nn = 0; pt(x - a, y - l); pt(x, y - 2.4 * f - 1); pt(x + 1, y + 3.4 - f); pt(x - a + 1.5, y - l + 4); fill(c0, 0, 0); nn = 0; pt(x, y - 2.4 * f - 1); pt(x + a, y + l * 0.6); pt(x + a * 0.7, y + l * 0.6 + 4); pt(x + 1, y + 3.4 - f); fill(c1, 0, 0);
    }
  }
  function falling(e, fy) {                  // the place lets go of a little of itself: grit in threads from above, rain that was held up, ash, glass
    var A = B.act(e.act), c = A.dust, k, j, s = e.seed + 80, t, x, y, u = e.lie - 0.12, v;
    if (u < 0) return;
    for (k = 0; k < e.n; k++) {
      x = (e.x + (B.rn(k, s) - 0.5) * 150 - OX) * 2; t = u - 0.3 * B.rn(k, s + 1); if (t < 0) continue;
      for (j = 0; j < 9; j++) { v = t - j * 0.035 - 0.05 * B.rn(j, s + k); if (v < 0 || quietOf(e, 0, k * 9 + j)) continue; y = A.up ? fy * 2 - 40 * v - 90 * v * v * B.rn(j, s + 3) : (20 + 40 * B.rn(k, s + 2)) + 330 * v * v; if (y > fy * 2 + 4 || y < 0) continue; t === t && B.px(x + (B.rn(j, s + k + 5) - 0.5) * 9 * (0.4 + v * 2), y, B.al(c[j & 1 ? 3 : 2], 230 - j * 14)); if (j < 2) B.px(x + (B.rn(j, s + k + 5) - 0.5) * 9 * (0.4 + v * 2), y - 1, B.al(c[2], 200)); }
    }
  }
  function veinY(e, k) { return k * 2.6 + (B.rn(k, e.seed + 30) - 0.5) * 8; }
  function vein(e, x, y, w, a, b, th, c) {   // a crack: nine short lines, never straight, thickest a third of the way along, nearer to us as it goes
    var k, u, v, i, p; for (k = 0; k < 9; k++) { u = k / 9; v = (k + 1) / 9; if (v < a || u > b) continue; i = M.max(u, a); p = M.min(v, b); B.seg(x + e.d * w * i, y + veinY(e, k) + (veinY(e, k + 1) - veinY(e, k)) * (i - u) * 9, x + e.d * w * p, y + veinY(e, k) + (veinY(e, k + 1) - veinY(e, k)) * (p - u) * 9, th * M.sin(PI * M.pow(i * 0.96 + 0.02, 0.6)) + 0.4, th * M.sin(PI * M.pow(p * 0.96 + 0.02, 0.6)) + 0.3, c); }
  }
  function gash(e, fy) {                     // the line of the cut goes on in the floor. It glows, and cools from its ends
    var t = e.lie, w = e.n * 2 * eO(t / 0.07), x = (e.x - OX) * 2, y = fy * 2 + 7, d = e.d, sl = 0.07, z = e.old > 0 ? 1 - e.old / 0.4 : 1, A = B.act(e.act), h, k, r, c = T.N;
    if (A.water) { if (t < 0.7) for (k = 0; k < 3; k++) B.half(x, y + k * 5, d, sl, w * (1 - k * 0.2), t, t + 0.2 * (1 - t), 1, 2.2 * (0.7 - t), B.al(k ? A.dust[2] : A.dust[0], 220 * (1 - t / 0.7) | 0)); return; }
    vein(e, x, y, w, 0, 1, 4.6 * z, B.pack(N[0])); vein(e, x + 1, y + 3, w, 0.1, 0.9, 1.4 * z, A.dust[4]);
    for (k = 1; k < 8; k += 2) { r = B.rn(k, e.seed); h = k / 9; B.seg(x + d * w * h, y + veinY(e, k) , x + d * (w * h + 8 + 14 * r), y + veinY(e, k) + (k & 2 ? -6 : 8) * (0.6 + r), 2 * z, 1, B.pack(N[0])); }
    h = t / 1.5; if (h < 1 && thin < 1) {
      h = M.max(h, thin); k = 1 - h; vein(e, x, y, w, 0.03 + 0.25 * h, 1 - 0.45 * h, 2.6 * k + 0.5, h < 0.2 ? c[2] : h < 0.5 ? T.E[2] : h < 0.75 ? T.E[3] : T.E[4]); if (h < 0.45) vein(e, x, y, w, 0.08 + 0.4 * h, 0.9 - 0.9 * h, 1.4 * (1 - h * 2), h < 0.12 ? c[0] : c[1]);
      for (k = 0; k < 6; k++) { r = B.rn(k, e.seed + 5); if (t < 0.9 * r) continue; r = t - 0.9 * r; if (r > 0.5) continue; B.px(x + d * w * B.rn(k, e.seed + 6) + M.sin(t * 9 + k) * 3, y - 90 * r * (0.5 + B.rn(k, e.seed + 7)), T.E[r < 0.25 ? 1 : 2]); }
    }
  }
  function edge(e, fy) {                     // steel that has met steel stays hot where it was touched
    var u = e.run / 0.26, k, a, l, x0, y0, x1, y1, m, dx, dy, w = (0.3 + 0.12 * e.pw) * (1 - 0.5 * u), c;
    if (u >= 1) return;
    for (k = 0; k < 2; k++) { a = k ? X.V : X.P; if (a.hidden || !a.def || !a.def.hd) continue; steelOf(a); dx = ex - bx; dy = ey - by; l = dx * dx + dy * dy || 1; if (e.c === 0) { m = cl(((e.x - bx) * dx + (e.y - by) * dy) / l); if (k) e.a = M.max(0.25, m); else e.m = M.max(0.25, m); if (k) e.c = 1; } m = k ? e.a : e.m;
      x0 = M.max(0.12, m - w); x1 = M.min(0.98, m + w); y0 = (fy + by + dy * x0) * 2; y1 = (fy + by + dy * x1) * 2; x0 = (bx + dx * x0 - OX) * 2; x1 = (bx + dx * x1 - OX) * 2; c = u < 0.2 ? 0 : u < 0.5 ? 1 : 2; l = M.sqrt(l) || 1; B.half(x0, y0, (x1 - x0) / (l = M.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)) || 1), (y1 - y0) / l, l, 0, 0.5, 1, 4 * (1 - u) + 1, u < 0.5 ? T.N[c + 1] : T.E[2]); if (u < 0.6) B.half(x0, y0, (x1 - x0) / l, (y1 - y0) / l, l, 0.2, 0.5, 0.8, 2 * (1 - u), T.N[0]); }
  }
  function under(fy, ox) {
    var k, e; if (!X || !brush()) return; age(); FY = fy; OX = ox;
    for (k = 0; k < EN; k++) { e = ev[(ei + 1 + k) % EN]; if (!e.on) continue; if (e.k === 'gash') gash(e, fy); else if (e.k === 'slab') slabs(e, fy); }
    for (k = 0; k < EN; k++) { e = ev[k]; if (!e.on) continue; if (e.k === 'wall') wall(e, fy, false); else if (e.k === 'chips') chips(e, fy, false); }
  }
  function over(fy, ox) {
    var k, e; if (!X || !B) return; FY = fy; OX = ox;
    if (!choosing && !X.off()) { follow(X.P, TRK[0]); follow(X.V, TRK[1]); crescent(X.P, TRK[0]); crescent(X.V, TRK[1]); }
    for (k = 0; k < EN; k++) { e = ev[k]; if (!e.on) continue; if (e.k === 'wall') { if (e.act === 4 || e.act === 2) wall(e, fy, true); } else if (e.k === 'chips') chips(e, fy, true); else if (e.k === 'rags') scraps(e, fy); else if (e.k === 'fall') falling(e, fy); else if (e.k === 'edge' && thin === 0) edge(e, fy); }
  }

  // ================================================================ light, and the place that runs past
  var dimT = 0, dimK = 0, dimW = 0, dragT = 0, drag = 0, dragA = 0, dragD = 0;
  var LAMP = { S: [1, 0.42, 0.3], G: [0.55, 0.78, 1], F: [0.8, 0.45, 1], X: [1, 0.78, 0.4] };
  function lights(ox, fy, frozenN) {
    var L = R.Lens7, q = L.look, k, e, u, a, v, b, j; if (!X || !B) return;
    if (flat === 2) { q.flat = 1; q.whole = 1; q.grain = 0; q.vig = 0; flat = 1; return; }
    if (dimK > 0 && L.hush) L.hush(dimK);
    for (k = 0; k < EN; k++) { e = ev[k]; if (!e.on || thin > 0) continue;
      if (e.k === 'lamp') { u = e.run / (0.16 + 0.16 * e.pw); if (u < 1) L.light(e.x - ox, fy + e.y, 54 + 52 * e.pw, (0.55 + 0.75 * e.pw) * e.dim * M.pow(1 - u, 1.6), LAMP[e.m] || LAMP.S, e.pw > 0.7); }
      else if (e.k === 'gash' && e.lie < 1.2 && e.act !== 4) L.light(e.x + e.d * e.n * 0.4 - ox, fy + 2, 40, 0.8 * (1 - e.lie / 1.2), LAMP.X);
      else if (e.k === 'edge' && e.run < 0.26) L.light(e.x - ox, fy + e.y, 34, 0.7 * (1 - e.run / 0.26), LAMP.X);
    }
    // the place smears behind a dash, a chase or a fall. A stop, or the end of it, brings every row back
    v = 0; if (dragT > 0) { v = 1; dragT -= frozenN ? 0 : 0.0167; } else for (k = 0; k < 2; k++) { a = k ? X.V : X.P; if (a.hidden || !(a.md > 0)) continue; b = M.abs(a.vx); if (b > 300 && a.mt < a.md && M.abs(a.mx1 - a.mx0) > 52) { u = cl((b - 260) / 420); if (u > v) { v = u; dragD = a.vx > 0 ? 0 : PI; } } else if (a.yt < a.yd && a.my0 - a.my1 < -44 && a.yt > a.yd * 0.35) { v = M.max(v, 0.7); dragD = PI / 2; } }
    if (frozenN > 1 || choosing) v = 0; drag += (v - drag) * (v > drag ? 0.7 : 0.42); if (drag < 0.04) drag = 0;
    if (drag > 0) { q.dragX = M.cos(dragD); q.dragY = M.sin(dragD); q.drag = drag; }
    if (gust > 0.04) { q.gust = gust * gustD; }
  }

  // ================================================================ the path of the point: one slim crescent, pointed at both ends, a white edge and the colour of the move
  // The point is noted in the world, frame by frame (rig7: s.hist). Where the steel stops, its tail runs up to it and is gone in three frames, also when the world stands still.
  var TN = 8, TRK = [track(), track()];
  function track() { return { p: new Float32Array(TN * 5), n: 0, clk: -1, fast: -9, who: null, fl: false }; }
  var TX = new Float32Array(44), TY2 = new Float32Array(44), UX = new Float32Array(44), UY = new Float32Array(44);
  function follow(a, q) {
    var s = a.rig7, h, p = q.p, i, d = a.flip ? -1 : 1, r, dx, dy;
    if (!s || a.hidden || !(s.hn > 0) || !a.def || !a.def.hd) { q.n = 0; return; } if (st.clock === q.clk) return; if (st.clock < q.clk || q.who !== a.who || q.fl !== a.flip) q.n = 0;
    q.clk = st.clock; q.who = a.who; q.fl = a.flip; h = s.hist; for (i = TN * 5 - 1; i > 4; i--) p[i] = p[i - 5]; r = h[2] * PI / 180;
    p[0] = a.x + d * h[0]; p[1] = a.y - h[1]; p[2] = M.atan2(-M.sin(r), d * M.cos(r)); p[3] = h[3]; p[4] = h[4] === 1 && s.fi >= a.def.contact - 1 ? 1 : 0; if (q.n < TN) q.n++;
    if (q.n > 1 && M.abs(p[0] - p[5]) + M.abs(p[1] - p[6]) > 40) q.n = 1;
    if (q.n > 1 && p[4]) { dx = p[0] + M.cos(p[2]) * p[3] - p[5] - M.cos(p[7]) * p[8]; dy = p[1] + M.sin(p[2]) * p[3] - p[6] - M.sin(p[7]) * p[8]; if (dx * dx + dy * dy > 60) q.fast = now(); }
  }
  function crescent(a, q) {
    var e = (now() - q.fast) / 0.052, p = q.p, k, i, m, n = 0, da, u, o, x, y, c, s, len = 0, turn = 0, way = 0, W1, col = moveOf(ctx ? a === X.P ? ctx.cp : ctx.cr : 0), z = T[col], lim;
    if (!(e >= 0 && e < 0.98) || q.n < 2) return; lim = (ctx && ctx.W === a && ctx.pow >= 1.05 ? 2.3 : 1.75) * (1 - 0.6 * e);
    for (k = 0; k < q.n - 1 && turn < lim; k++) {
      o = k * 5; if (!p[o + 4] && !p[o + 9]) break; da = (p[o + 7] - p[o + 2]) % (2 * PI); if (da > PI) da -= 2 * PI; else if (da < -PI) da += 2 * PI; if (way && da * way < -0.04) break; if (M.abs(da) > 0.1) way = da; m = M.max(1, M.ceil(M.abs(da) / 0.16));
      for (i = k ? 1 : 0; i <= m && n < 44 && turn < lim; i++) {
        u = i / m; c = M.cos(p[o + 2] + da * u); s = M.sin(p[o + 2] + da * u); y = p[o + 3] + (p[o + 8] - p[o + 3]) * u; x = p[o] + (p[o + 5] - p[o]) * u + c * y; y = p[o + 1] + (p[o + 6] - p[o + 1]) * u + s * y;
        if (n) { len += M.sqrt((x - TX[n - 1]) * (x - TX[n - 1]) + (y - TY2[n - 1]) * (y - TY2[n - 1])); turn += M.abs(da) / m; } TX[n] = x; TY2[n] = y; UX[n] = c; UY[n++] = s;
      }
    }
    if (n < 4 || len < 24 || turn < 0.5) return; W1 = (ctx && ctx.W === a && ctx.pow >= 1.05 ? 6.5 : 4) * M.min(1, len / 60) * (1 - 0.7 * e);
    rib(n, W1, 1, z[3]); rib(n, W1 * 0.55, 1, z[2]); rib(n, W1 * 0.22 + 0.25, 0.8, z[0]);
  }
  function rib(n, w, to, c) {                // between the path and a line that leaves it and comes back
    var k, u; nn = 0; n = M.max(3, n * to | 0); for (k = 0; k < n; k++) pt((TX[k] - OX) * 2, (FY + TY2[k]) * 2); for (k = n - 1; k >= 0; k--) { u = w * M.sin(PI * M.pow(k / (n - 1), 0.62)); pt((TX[k] - UX[k] * u - OX) * 2, (FY + TY2[k] - UY[k] * u) * 2); } fill(c, 0, 0);
  }
  function owns(x) { var k, a; if (!X) return false; for (k = 0; k < 2; k++) { a = k ? X.V : X.P; if (a.rig7 && !a.hidden && M.abs(a.x - x) < 12) return true; } return false; }

  // ================================================================ both gone out of the picture, and their steel still meets: at each meeting they stand there for a moment, two cut shapes with one side lit
  var shT = -9, sxP = 0, sxV = 0, wasOut = false;
  function out() { return X && X.P.hidden && X.V.hidden && !X.off(); }
  function lone() { return now() - shT < 0.3 && now() >= shT; }
  function shades(g, ox, fy) {
    var t, k, a, r, q = R.Art.ink7; if (!out() || !brush()) { wasOut = false; return; }
    if (wasOut && M.abs(X.P.x - sxP) > 5 && M.abs(X.V.x - sxV) > 5) { shT = now(); R.Art.fx7.clash((X.P.x + X.V.x) / 2, X.P.y * 0.7 - 24, 0.5, X.P.x < X.V.x ? 1 : -1, false, 22, st); }
    wasOut = true; sxP = X.P.x; sxV = X.V.x; t = now() - shT; if (t > 0.3 || !R.Art.live7) return;
    for (k = 0; k < 2; k++) { a = k ? X.V : X.P; if (!a.def || !a.def.hd) continue; r = k ? K : R7.wood; if (t < 0.075) { q.dark = r[k ? 1 : 2]; q.light = O[5]; q.mid = r[3]; q.thr = 0.8; q.lx = X.P.x < X.V.x === !k ? 1 : -1; q.ly = -0.5; } R.Art.live7(g, a, a.x - ox, fy + a.y, st.clock, t < 0.075 ? 4 : 1, t < 0.075 ? 70000 + (shT * 50 & 0xffff) : r[k ? 1 : 2]); }
  }

  // stretch along the way it goes, squash where it lands. Fills F and returns it, or null for a body at rest
  var F = { a: 1, b: 0, c: 0, d: 1, py: 0 };
  function form(a, s, clock) {
    var v, dt, k, x, y, sq;
    if (s.fc === undefined) { s.fc = clock; s.fy = a.y; s.vy = 0; s.sq = 0; s.sx = 0; s.fly = false; }
    dt = clock - s.fc; if (dt > 0.0005) { v = dt > 0.1 ? 0 : (a.y - s.fy) / dt; s.vy = v; s.sx = dt > 0.1 ? 0 : a.vx || 0; if (s.fly && a.y >= -0.5) { s.sq = s.fall > 150 ? 1 : 0.4; s.fly = false; } if (a.y < -6) { s.fly = true; s.fall = M.max(v, (s.fall || 0) * 0.9); } else if (!s.fly) s.fall = 0; if (s.sq > 0) s.sq -= dt * 9; s.fc = clock; s.fy = a.y; }
    if (a.hurt > 0 || a.calm || s.hist[4] === 1 && a.def.contact >= 0 && a.t >= a.pre && a.pre > 0) return null;                    // steel must land where it is drawn
    sq = s.sq; if (sq > 0.05) { sq = M.min(1, sq); F.a = 1 + 0.12 * sq; F.b = F.c = 0; F.d = 1 - 0.15 * sq; F.py = 0; return F; }
    x = s.sx; y = s.vy; v = M.sqrt(x * x + y * y); if (v < 280 || a.down) return null; k = M.min(0.2, (v - 280) * 0.0005); x /= v; y /= v;
    F.a = 1 + k * x * x - k * 0.45 * y * y; F.d = 1 + k * y * y - k * 0.45 * x * x; F.b = F.c = k * 1.45 * x * y; F.py = a.y < -4 ? -24 : 0; return F;
  }

  // ================================================================ what the stage and fx7 report. Small blows get little, so that the peak has room
  // the lamps of a flurry share one second of light: the first is full, the ones on its heels only touch the bodies
  var lampAt = -9, lampK = 1;
  function lamp(x, y, pw, m, plate) {
    var q = R.Engine.real - lampAt; lampK = q < 0 || q > 1.05 ? 1 : q < 0.02 ? lampK : 0.3; if (lampK === 1) lampAt = R.Engine.real; if (Q.on || Q.want || plate) lampK = M.min(lampK, 0.35); else if (lampK === 1 && pw > 0.6) { swapped(lampAt); swapped(lampAt + 0.1); } pw = M.min(1.6, pw) * (st.act === 4 ? 0.6 : 1) * (X.calm ? 0.5 : 1) * lampK; var e = add('lamp', x, y, 1, pw); e.dim = lampK * (st.act === 4 ? 0.5 : 1); e.m = m; return e;
  }
  function shock(x, d, pw) { gust = M.min(1.4, M.max(gust, pw * 0.8)); gustD = d; gx = x; }
  function doChips(x, y, d, pw, n) { var e = add('chips', x, y, d, pw); e.n = n || 3 + pw * 5 | 0; e.act = st.act; }
  function doSlabs(x, d, pw) { var e; if (st.act === 4) { doWall(x, d, pw); return; } e = add('slab', x, 0, d, pw); e.act = st.act; e.n = 3 + M.round(pw * 2.4); }
  function doWall(x, d, pw) { add('wall', x, 0, d, pw).act = st.act; }
  function doGash(x, d, n) { var e = add('gash', x, 0, d, 1); e.n = n; e.act = st.act; }
  function doAfter(x, y, d, pw) { var e = add('rags', x, y, d, pw); e.act = st.act; e.n = 2 + pw * 2 | 0; e = add('fall', x, 0, d, pw); e.act = st.act; e.n = 3 + pw * 3 | 0; }
  function blow(c, how, d, pw, y, col) {
    var m, L = c.L; if (!X || !brush()) return; m = moveOf(col); tell(L.x - d * 4, y, d, pw, m, c.W, c.fatal, false); TRK[0].fast = TRK[1].fast = -9; dimW = 0; dimT = 0;
    lamp(L.x - d * 6, y, pw, m); if (how === 'slam') { doSlabs(L.x - d * 4, d, pw); doWall(L.x + 6, 1, pw * 0.9); doWall(L.x - 6, -1, pw * 0.6); doChips(L.x, -3, d, pw, 5 + pw * 7 | 0); shock(L.x, d, 0.5 + pw * 0.4); }
    else if (pw >= 1.05) { if (m === 'S') doGash(L.x - d * 20, d, 44 + 26 * pw | 0); else if (m === 'G') doSlabs(L.x + d * 4, d, pw * 0.75); else doWall(L.x + d * 4, d, pw); doChips(L.x, m === 'F' ? y : -3, d, pw, 4 + pw * 4 | 0); shock(L.x, d, pw * 0.75); } else if (pw > 0.6) doChips(L.x - d * 3, -4, d, pw * 0.8, 3);
    if (pw >= 1.05) doAfter(L.x, y, d, pw);
    if (pw >= 1.15 && !Q.want && !c.nopeak && st.act !== 4) Q.want = NONE;
  }
  function steel(x, y, big, d, parry) {      // fx7.clash
    if (!X || !brush()) return; if (big >= 0.5) { tell(x, y, d, big, 'G', st.top === 'r' ? X.V : X.P, false, !parry); } add('edge', x, y, d, big).act = st.act; if (big >= 0.5) lamp(x, y, big * 0.8, 'X', big >= 1.15); if (big >= 1) { shock(x, d, big * 0.5); if (big >= 1.15 && !Q.want && st.act !== 4) Q.want = NONE; }
  }
  function land(a) { var h; if (!X || !brush()) return; h = (a.mh || 0) + M.max(0, -(a.my0 || 0)); if (h < 34) return; h = M.min(1.2, h / 62); doWall(a.x + 5, 1, h); doWall(a.x - 5, -1, h * 0.75); if (h > 0.8) doChips(a.x, -2, a.vx < 0 ? -1 : 1, 0.6, 4); }
  var dimL = -9;
  function wind(a, lead) { if (!X || !ctx || ctx.done || a !== ctx.W || ctx.clash || ctx.pow < 1.05 || !(lead > 0.055) || M.abs(R.Engine.real - dimL) < 1.4) return; dimL = R.Engine.real; dimW = (ctx.fatal ? 0.62 : 0.42) * (st.act === 4 || X.calm ? 0.4 : 1); dimT = lead + 0.05; }
  function begin(c) { var k; ctx = c; choosing = false; thin = 0; for (k = 0; k < EN; k++) if (ev[k].on && lying(ev[k]) && !ev[k].old) ev[k].old = 0.001; }
  function choose(on) { var k; if (!on && choosing) for (k = 0; k < EN; k++) if (ev[k].on && !lying(ev[k])) ev[k].on = false;      // what the pause swept away does not come back
    choosing = on; if (on) { gust = 0; dimT = dimK = dragT = 0; Q.on = false; Q.want = null; } }
  function peak(mode, bg) {
    if (!X || !brush()) return false; if (mode !== 1) return false; if (bg !== 1) { swapped(now()); swapped(now() + 0.05); return false; }
    if (!Q.want) Q.want = NONE; return true;
  }
  var NONE = {};
  function bind(api) {
    var o = api; X = o; st = o.st; clear(); Q.seed = Math.random() * 4096 | 0; BAG.X.length = BAG.H.length = 0; TRK[0].n = TRK[1].n = 0;
    try { o.calm = !!(R.Save && R.Save.data && R.Save.data.settings && R.Save.data.settings.calm) || !!(typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { o.calm = false; }
    function dir(d) { return d || (o.V.x < o.P.x ? -1 : 1) * (st.top === 'r' ? -1 : 1); }
    function lost() { return st.top === 'r' ? o.P : o.V; }
    function on() { return X === o && !!brush() && !o.off(); }
    return {
      peak: function (q) { if (on()) Q.want = typeof q === 'string' ? { kind: q } : q || NONE; },
      slabs: function (x, d, pw) { if (on()) doSlabs(x === undefined ? lost().x : x, dir(d), pw || 1); },
      chips: function (x, y, d, pw) { if (on()) doChips(x === undefined ? lost().x : x, y || -3, dir(d), pw || 1); },
      dust: function (x, d, pw) { if (on()) { x = x === undefined ? lost().x : x; if (d) doWall(x, d, pw || 1); else { doWall(x + 5, 1, pw || 1); doWall(x - 5, -1, (pw || 1) * 0.75); } } },
      gash: function (x, d, n) { if (on()) { d = dir(d); doGash(x === undefined ? lost().x - d * 20 : x, d, n || 60); } },
      after: function (x, d, pw) { if (on()) doAfter(x === undefined ? lost().x : x, lost().y - 24, dir(d), pw || 1); },
      lamp: function (x, y, pw, m) { if (on()) lamp(x === undefined ? lost().x : x, y === undefined ? lost().y - 24 : y, pw || 1, m || moveOf(o.col())); },
      hush: function (sec, k) { if (on()) { dimT = sec || 0.2; dimW = k || 0.45; } },
      hot: function (x, y, pw) { if (on()) add('edge', x === undefined ? (o.P.x + o.V.x) / 2 : x, y === undefined ? (o.P.y + o.V.y) / 2 - 26 : y, 1, pw || 1).act = st.act; },
      speed: function (sec, d, down) { if (on()) { dragT = sec || 0.2; dragD = down ? PI / 2 : dir(d) > 0 ? 0 : PI; } },
      gust: function (d, pw) { if (on()) shock(lost().x, dir(d), pw || 1); }
    };
  }
  R.Art = R.Art || {};
  R.Art.hit7 = { bind: bind, peak: peak, blow: blow, steel: steel, land: land, wind: wind, begin: begin, choose: choose, clear: clear, frame: frame, under: under, over: over, lights: lights, form: form, owns: owns, lone: lone, shades: shades,
    _q: Q, _ev: ev, _seq: SEQ, _swaps: swaps };
})(globalThis.RIVAL = globalThis.RIVAL || {});
